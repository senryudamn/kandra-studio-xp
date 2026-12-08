import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  BRAND_INFO,
  DEFAULT_CONFIG,
  loadConfig,
  resetConfig as resetStoredConfig,
  saveConfig
} from '../modules/config.js';
import {
  FILTERS,
  getFilterById,
  getFrameCorners,
  renderFilteredViewport
} from '../modules/filters.js';
import { CameraManager } from '../modules/camera.js';
import { GestureController } from '../modules/gestures.js';
import {
  PRINT_TEMPLATES,
  STRIP_CAM_RECT,
  STRIP_TEMPLATES,
  buildFinalPrintCanvas,
  buildLiveFrameBase,
  createComposedSourceCanvas,
  getParticipantTileRect,
  renderCompositeRaw,
  renderStage
} from '../modules/renderer.js';
import {
  CUSTOM_BLANK_FRAME_ID,
  CUSTOM_BLANK_STRIP_ID,
  DEFAULT_CUSTOM_FRAME_CONFIG,
  FRAME_SIZE_PRESETS,
  FrameCameraFocus
} from '../modules/frameSlotEngine.js';
import { RetroAudio } from '../modules/audio.js';
import { RetroMusicPlayer, RETRO_TRACKS } from '../modules/musicPlayer.js';
import {
  addGuestbookComment,
  fetchGuestbookComments,
  uploadPhotoToCloudinary
} from '../modules/cloud.js';
import { LDRManager } from '../modules/ldr.js';
import { ProManager, TRAKTEER_TIP_URL, TRAKTEER_URL } from '../modules/pro.js';
import { StickerEditor } from '../modules/stickerEditor.js';

const STAGE_W = 1280;
const STAGE_H = 720;
const MAX_LDR_FREE = 2;
const MAX_LDR_PRO = 6;

const CLIENT_ID =
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `kdr-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

function isProLdrLayout(layout) {
  return layout === 'grid-2x2' || layout === 'grid-3x2';
}

function isCustomBlankTemplate(id) {
  return id === CUSTOM_BLANK_FRAME_ID || id === CUSTOM_BLANK_STRIP_ID;
}

function extractCloudShareUrl(res) {
  if (typeof res === 'string' && res.trim()) return res.trim();
  if (res && typeof res === 'object') {
    if (typeof res.url === 'string' && res.url.trim()) return res.url.trim();
    if (typeof res.secure_url === 'string' && res.secure_url.trim()) return res.secure_url.trim();
  }
  return '';
}

function loadImageFileToCanvas(file, maxDim = 1600) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('File gambar kosong.'));
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak didukung.'));
      img.onload = () => {
        const sw = img.naturalWidth || img.width || 1080;
        const sh = img.naturalHeight || img.height || 1080;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const cw = Math.max(120, Math.round(sw * scale));
        const ch = Math.max(120, Math.round(sh * scale));
        const c = document.createElement('canvas');
        c.width = cw;
        c.height = ch;
        c.getContext('2d').drawImage(img, 0, 0, cw, ch);
        resolve(c);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Menjaga z-index seluruh jendela desktop selalu di rentang 20..36 agar TIDAK PERNAH menutupi modal (z>=200) atau taskbar (z=80)!
function bringWindowToFront(prevWindows, targetId, { forceOpen = true } = {}) {
  const target = prevWindows[targetId];
  if (!target) return prevWindows;

  const entries = Object.entries(prevWindows);
  const maxZ = Math.max(...entries.map(([, w]) => w.z || 20));
  const alreadyTopAndOpen =
    target.open && !target.minimized && target.z === maxZ && maxZ <= 42;
  if (alreadyTopAndOpen && forceOpen) {
    return prevWindows;
  }

  const ordered = entries
    .filter(([k]) => k !== targetId)
    .sort((a, b) => (a[1].z || 20) - (b[1].z || 20));

  const next = {};
  ordered.forEach(([k, w], idx) => {
    next[k] = { ...w, z: 22 + idx * 2 };
  });
  next[targetId] = {
    ...target,
    open: forceOpen ? true : target.open,
    minimized: forceOpen ? false : target.minimized,
    z: 22 + ordered.length * 2
  };
  return next;
}

function normalizeCornerRect(corners) {
  const xs = corners.map((p) => p.x);
  const ys = corners.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    x: (minX + maxX) * 0.5,
    y: (minY + maxY) * 0.5,
    width: Math.max(80, maxX - minX),
    height: Math.max(70, maxY - minY)
  };
}

function pointInPolygon(pt, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-6) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

export function useBoothEngine() {
  const stageCanvasRef = useRef(null);
  const webcamVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const visualizerCanvasRef = useRef(null);

  const [config, setConfig] = useState(() => loadConfig());
  const configRef = useRef(config);
  configRef.current = config;

  const [bootState, setBootState] = useState({
    stage: 'loading', // 'loading' | 'welcome' | 'done'
    statusText: 'Menyiapkan Kandra Studio XP & 18 filter retro...'
  });

  const [windows, setWindows] = useState(() => {
    const narrowDesktop = typeof window !== 'undefined' && window.innerWidth < 1140;
    return {
      about: { open: true, minimized: false, z: 24 },
      player: { open: !narrowDesktop, minimized: false, z: 26 },
      comments: { open: false, minimized: false, z: 22 },
      booth: { open: false, minimized: false, z: 40 }
    };
  });
  const windowsRef = useRef(windows);
  windowsRef.current = windows;

  const [modals, setModals] = useState({
    result: false,
    ldr: false,
    setup: false,
    support: false,
    gallery: false,
    filterPicker: false,
    framePicker: false,
    customFrameBuilder: false
  });
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');
  const [printUrl, setPrintUrl] = useState('');

  const [proState, setProState] = useState({
    isOpen: false,
    reason: '',
    sessionCode: '',
    isPro: false,
    activePass: null,
    remainingText: '',
    status: null
  });

  const [customFrameConfig, setCustomFrameConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('kandra_custom_blank_frame_v1');
      if (saved) return { ...DEFAULT_CUSTOM_FRAME_CONFIG, ...JSON.parse(saved) };
    } catch {
      // Ignore storage error
    }
    return { ...DEFAULT_CUSTOM_FRAME_CONFIG };
  });
  const customFrameConfigRef = useRef(customFrameConfig);
  customFrameConfigRef.current = customFrameConfig;

  const [frameOutputSize, setFrameOutputSize] = useState({
    presetId: 'auto',
    width: 1200,
    height: 1600
  });
  const frameOutputSizeRef = useRef(frameOutputSize);
  frameOutputSizeRef.current = frameOutputSize;

  const [customBgPreviewUrl, setCustomBgPreviewUrl] = useState('');

  const [hud, setHud] = useState({
    statusBadge: 'IDLE',
    prompt: 'Pilih bingkai lalu klik Foto [Space] — klik kotak slot mana saja untuk pindah & zoom fokus!',
    filterName: FILTERS[0].name,
    filterIndex: 0,
    frameCount: 0,
    maxFrames: DEFAULT_CONFIG.maxFrames,
    hasActiveFrame: false,
    isShooting: false,
    boothMode: 'frame', // 'frame' (Bingkai Live Auto-Zoom) | 'strip' (Strip Live Auto-Zoom) | 'freeform' (Gestur Trapesium ◇)
    stripCols: 1,
    stripRows: 3,
    stripThemeId: 'strip-xp',
    showStripGuide: true,
    inputMode: 'gesture',
    isDemoMode: false,
    isLdrActive: false,
    isLdrGuest: false,
    fps: 0,
    liveFrameMode: true,
    liveZoomMode: 'focus', // 'focus' | 'overview'
    activeSlotIdx: 0,
    slotCount: 1,
    slotFilledFlags: [false],
    filledSlotCount: 0
  });

  const [playerState, setPlayerState] = useState({
    isPlaying: false,
    trackIndex: 0,
    trackTitle: RETRO_TRACKS[0]?.title || 'XP Breeze',
    volume: config.masterVolume,
    isMuted: config.isMuted
  });

  const [ldrState, setLdrState] = useState({
    isActive: false,
    role: null,
    roomCode: '',
    inviteUrl: '',
    inviteQrUrl: '',
    prefillCode: '',
    autoInviteBanner: '',
    statusText: 'Pilih Buat Room atau masukkan kode undangan teman untuk mulai foto bareng.',
    peersCount: 1,
    maxParticipants: MAX_LDR_FREE,
    layout: 'split-h',
    soloTestCount: 0
  });

  const [saweriaQrUrl, setSaweriaQrUrl] = useState('');

  const [resultState, setResultState] = useState({
    imageDataUrl: '',
    recapUrl: '',
    recapExt: 'webm',
    layout: 'xp-viewer',
    isStrip: false,
    filterUsed: FILTERS[0].name,
    cloudQrUrl: '',
    cloudShareUrl: '',
    isUploadingCloud: false,
    cloudStatusText: ''
  });

  const [galleryItems, setGalleryItems] = useState([]);
  const [commentsState, setCommentsState] = useState({
    items: [],
    loading: true,
    source: 'firebase'
  });

  // 60fps imperative engine state (never triggers per-frame React re-render)
  const rt = useRef({
    zCounter: 45,
    phase: 'IDLE', // IDLE | BG_COUNTDOWN | FRAME_COUNTDOWN | STRIP_COUNTDOWN | SLOT_COUNTDOWN | RESULT
    boothMode: 'frame',
    stripCols: 1,
    stripRows: 3,
    stripThemeId: 'strip-xp',
    stripPhotos: [],
    liveZoomMode: 'focus', // 'focus' | 'overview'
    activeSlotIdx: 0,
    liveSlotPhotos: [],
    liveFrameBase: null,
    liveFrameBaseKey: '',
    lastLiveTransform: null,
    frameCameraFocus: new FrameCameraFocus(),
    customBuilderTargetId: CUSTOM_BLANK_FRAME_ID,
    customBgCanvas: null,
    customBgRev: 0,
    inputMode: 'gesture',
    filterIndex: 0,
    frames: [],
    activeFrame: null,
    remoteActiveFrames: {},
    guestSlotMap: {},
    myGuestSlot: 1,
    remoteTotalParticipants: 1,
    remoteHud: null,
    backgroundCanvas: null,
    shootingFrameIdx: -1,
    countdownTimerMs: 0,
    lastCountdownTick: 99,
    flashAlpha: 0,
    isMouseDragging: false,
    dragCornerIdx: -1,
    isMovingFrame: false,
    dragStart: null,
    dragOriginCorners: null,
    lastGuestSyncAt: 0,
    isRecordingRecap: false,
    mediaRecorder: null,
    recapChunks: [],
    rawCompositeCanvas: null,
    resultBlobUrl: '',
    showStripGuide: true,
    lastHudKey: '',
    lastToastTimer: 0
  });

  const sysRef = useRef({
    audio: null,
    camera: null,
    gesture: null,
    musicPlayer: null,
    pro: null,
    ldr: null,
    stickerEditor: null
  });

  const showToast = useCallback((text) => {
    setToastMsg(text);
    if (rt.current.lastToastTimer) window.clearTimeout(rt.current.lastToastTimer);
    rt.current.lastToastTimer = window.setTimeout(() => setToastMsg(''), 3200);
  }, []);

  const currentFilter = useCallback(() => FILTERS[rt.current.filterIndex] || FILTERS[0], []);

  const isLdrGuest = useCallback(() => {
    const ldr = sysRef.current.ldr;
    return Boolean(ldr?.isConnected && ldr?.role === 'guest');
  }, []);

  const getEffectiveBoothMode = useCallback(() => {
    if (isLdrGuest() && rt.current.remoteHud?.boothMode) {
      return rt.current.remoteHud.boothMode;
    }
    return rt.current.boothMode;
  }, [isLdrGuest]);

  const getMaxLdrParticipants = useCallback(() => {
    return sysRef.current.pro?.isProActive() ? MAX_LDR_PRO : MAX_LDR_FREE;
  }, []);

  const getEffectiveMaxFrames = useCallback(() => {
    if (isLdrGuest() && rt.current.remoteHud?.maxFrames) {
      return Number(rt.current.remoteHud.maxFrames);
    }
    if (rt.current.boothMode === 'strip') {
      return Math.max(4, configRef.current.maxFrames);
    }
    return configRef.current.maxFrames;
  }, [isLdrGuest]);

  const getActiveLiveTemplateId = useCallback(() => {
    const mode = getEffectiveBoothMode();
    if (mode === 'strip') return rt.current.stripThemeId || 'strip-xp';
    return configRef.current.printLayout || 'xp-viewer';
  }, [getEffectiveBoothMode]);

  const getOutputSizeOptions = useCallback(() => {
    const sz = frameOutputSizeRef.current;
    if (!sz || sz.presetId === 'auto') {
      return { targetWidth: 0, targetHeight: 0 };
    }
    if (sz.presetId === 'custom-px') {
      return {
        targetWidth: Math.max(360, Math.min(3000, Number(sz.width) || 1200)),
        targetHeight: Math.max(360, Math.min(3600, Number(sz.height) || 1600))
      };
    }
    const preset = FRAME_SIZE_PRESETS.find((p) => p.id === sz.presetId);
    return {
      targetWidth: preset?.width || 0,
      targetHeight: preset?.height || 0
    };
  }, []);

  const ensureLiveFrameBase = useCallback(
    (forceResetPhotos = false) => {
      const s = rt.current;
      const mode = getEffectiveBoothMode();
      const isStrip = mode === 'strip';
      const templateId = getActiveLiveTemplateId();
      const isPro = Boolean(sysRef.current.pro?.isProActive());
      const customKey = isCustomBlankTemplate(templateId)
        ? JSON.stringify(customFrameConfigRef.current)
        : '';
      const key = `${mode}|${templateId}|${s.stripCols}x${s.stripRows}|${isPro ? 'pro' : 'free'}|${configRef.current.showWatermark !== false}|bg:${s.customBgRev}|${customKey}`;

      if (!forceResetPhotos && s.liveFrameBase && s.liveFrameBaseKey === key) {
        return s.liveFrameBase;
      }

      const base = buildLiveFrameBase({
        templateId,
        isStrip,
        cols: s.stripCols,
        rows: s.stripRows,
        config: configRef.current,
        customFrameConfig: customFrameConfigRef.current,
        customBgImage: s.customBgCanvas || null,
        isPro
      });

      const slotLen = Math.max(1, base.slots.length);
      const prevLen = s.liveSlotPhotos.length;
      const prevTemplate = s.liveFrameBaseKey.split('|')[1] || '';
      if (forceResetPhotos || prevLen !== slotLen || prevTemplate !== templateId) {
        if (!forceResetPhotos && prevLen > 0) {
          s.liveSlotPhotos = Array.from({ length: slotLen }, (_, i) => s.liveSlotPhotos[i] || null);
        } else {
          s.liveSlotPhotos = Array(slotLen).fill(null);
        }
        s.activeSlotIdx = Math.min(s.activeSlotIdx, slotLen - 1);
        s.frameCameraFocus.reset();
      }

      s.liveFrameBase = base;
      s.liveFrameBaseKey = key;
      return base;
    },
    [getActiveLiveTemplateId, getEffectiveBoothMode]
  );

  const getActiveClampRect = useCallback(() => {
    if (getEffectiveBoothMode() === 'strip') {
      return {
        x: STRIP_CAM_RECT.x + 8,
        y: STRIP_CAM_RECT.y + 8,
        w: STRIP_CAM_RECT.w - 16,
        h: STRIP_CAM_RECT.h - 16
      };
    }
    return { x: 18, y: 18, w: STAGE_W - 36, h: STAGE_H - 36 };
  }, [getEffectiveBoothMode]);

  const makeRectCorners = useCallback(
    (x, y, width, height) => {
      const clamp = getActiveClampRect();
      const hw = width * 0.5;
      const hh = height * 0.5;
      return [
        { x: x - hw, y: y - hh },
        { x: x + hw, y: y - hh },
        { x: x + hw, y: y + hh },
        { x: x - hw, y: y + hh }
      ].map((p) => ({
        x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, p.x)),
        y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, p.y))
      }));
    },
    [getActiveClampRect]
  );

  const serializeFrame = useCallback((frame, holdProgress = 0) => {
    if (!frame) return null;
    const corners = getFrameCorners(frame);
    return {
      x: frame.x,
      y: frame.y,
      width: frame.width,
      height: frame.height,
      angle: frame.angle || 0,
      corners: corners.map((c) => ({ x: Math.round(c.x), y: Math.round(c.y) })),
      filterId: frame.filterId,
      holdProgress
    };
  }, []);

  const sendGuestFrameEvent = useCallback((type, extra = {}) => {
    const ldr = sysRef.current.ldr;
    if (!ldr || !ldr.isConnected || ldr.role !== 'guest') return;
    ldr.sendData({ type, senderId: CLIENT_ID, ...extra });
  }, []);

  const syncHud = useCallback(
    (syncOpts = {}) => {
      const s = rt.current;
      const { camera, ldr, pro } = sysRef.current;
      const guest = isLdrGuest();
      const mode = getEffectiveBoothMode();
      const totalStrip = s.stripCols * s.stripRows;
      const fNow = currentFilter();
      const proTag = pro?.isProActive() ? ' • PRO' : '';

      const liveFrameMode = !guest && (mode === 'frame' || mode === 'strip');
      const liveSlotsCount = Math.max(1, s.liveFrameBase?.slots?.length || (mode === 'strip' ? totalStrip : 1));
      const slotFilledFlags = Array.from({ length: liveSlotsCount }, (_, i) => Boolean(s.liveSlotPhotos[i]));
      const filledSlotCount = slotFilledFlags.filter(Boolean).length;
      const safeActiveSlot = Math.max(0, Math.min(liveSlotsCount - 1, s.activeSlotIdx || 0));

      let badge = `${camera?.isDemoMode ? 'DEMO CAM' : 'WEBCAM LIVE'}${proTag}`;
      let prompt = liveFrameMode
        ? filledSlotCount >= liveSlotsCount
          ? `Semua ${liveSlotsCount} foto terisi! Klik nomor slot untuk foto ulang, atau klik Selesai & Simpan [Enter].`
          : `Fokus FOTO #${safeActiveSlot + 1}/${liveSlotsCount}${slotFilledFlags[safeActiveSlot] ? ' (terisi — klik Foto untuk ulang)' : ''} • Klik kotak/nomor slot lain untuk pindah • [Space] atau 🖐️ jepret.`
        : `Mode Gestur Udara: bentuk wajik (◇) dengan 2 tangan / seret mouse (target ${configRef.current.maxFrames} bingkai).`;

      let frameCount = liveFrameMode ? filledSlotCount : s.frames.length;
      let maxFrames = liveFrameMode ? liveSlotsCount : configRef.current.maxFrames;
      let isShooting =
        s.phase === 'FRAME_COUNTDOWN' || s.phase === 'STRIP_COUNTDOWN' || s.phase === 'SLOT_COUNTDOWN';
      let filterName = fNow.name;

      if (guest) {
        const rh = s.remoteHud;
        const isLiveRemote = mode === 'frame' || mode === 'strip';
        isShooting =
          rh?.phase === 'FRAME_COUNTDOWN' ||
          rh?.phase === 'STRIP_COUNTDOWN' ||
          rh?.phase === 'SLOT_COUNTDOWN';
        badge = rh?.badge || 'LDR GUEST • LIVE';
        frameCount = rh?.frameCount ?? 0;
        maxFrames = rh?.maxFrames ?? configRef.current.maxFrames;
        filterName = s.activeFrame ? getFilterById(s.activeFrame.filterId).name : rh?.filterName || fNow.name;
        prompt = s.activeFrame
          ? 'Bingkai aktif! Geser 4 sudut jari • Jepit [F] ganti filter • Tahan [L] untuk kunci.'
          : isLiveRemote
            ? rh?.prompt || 'Terhubung ke Room LDR! Lihat slot aktif di layar • Tahan 🖐️ atau tekan [Space] untuk jepret.'
            : rh?.prompt || 'Terhubung ke Room! Bentuk wajik (◇) atau seret mouse untuk bikin bingkai.';
      } else if (s.phase === 'SLOT_COUNTDOWN') {
        badge = `FOTO #${safeActiveSlot + 1}/${liveSlotsCount}`;
        prompt = `Siap pose di FOTO #${safeActiveSlot + 1} (${Math.ceil(s.countdownTimerMs / 1000)}d) • Filter: ${fNow.name}`;
      } else if (s.phase === 'STRIP_COUNTDOWN') {
        badge = `STRIP ${s.stripPhotos.length + 1}/${totalStrip}`;
        prompt = `Siap pose Strip #${s.stripPhotos.length + 1} (${Math.ceil(s.countdownTimerMs / 1000)}d) • Filter: ${fNow.name}`;
      } else if (s.activeFrame) {
        prompt = 'Atur 4 sudut bingkai • Jepit jari / [F] ganti filter • Tahan 2 detik / [L] kunci • [Z] batal.';
      } else if (s.phase === 'BG_COUNTDOWN') {
        badge = 'BG COUNTDOWN';
        prompt =
          s.frames.length >= configRef.current.maxFrames
            ? `Target ${configRef.current.maxFrames} bingkai siap! Pose latar belakang (${Math.ceil(s.countdownTimerMs / 1000)}d).`
            : `Siap foto latar (${Math.ceil(s.countdownTimerMs / 1000)}d) atau tambah bingkai (${s.frames.length}/${configRef.current.maxFrames}).`;
      } else if (s.phase === 'FRAME_COUNTDOWN') {
        badge = `SHOOTING #${s.shootingFrameIdx + 1}`;
        const curFrame = s.frames[s.shootingFrameIdx];
        const fName = curFrame ? getFilterById(curFrame.filterId).name : fNow.name;
        prompt = `Pose di dalam BINGKAI #${s.shootingFrameIdx + 1} (${fName})!`;
      } else if (s.phase === 'RESULT') {
        badge = 'SELESAI';
        prompt = 'Foto selesai! Hias dengan 126 stiker, ganti bingkai/ukuran, cetak 4R, atau buat QR HP.';
      } else if (ldr?.isActive) {
        const maxP = getMaxLdrParticipants();
        const total = Math.min(ldr.getParticipantCount(), maxP);
        badge = `LDR ${total}/${maxP}${proTag}`;
        prompt = liveFrameMode
          ? `LDR Bingkai Live (${total}/${maxP}) • Fokus FOTO #${safeActiveSlot + 1}/${liveSlotsCount} • Klik slot mana saja untuk pindah.`
          : `Mode LDR (${total}/${maxP}) aktif! Semua device bisa ikut bikin bingkai bareng.`;
      }

      const filledKey = slotFilledFlags.map((v) => (v ? '1' : '0')).join('');
      const key = `${badge}|${prompt}|${filterName}|${frameCount}|${maxFrames}|${Boolean(s.activeFrame)}|${isShooting}|${mode}|${s.stripCols}|${s.stripRows}|${s.stripThemeId}|${configRef.current.printLayout}|${s.showStripGuide}|${s.inputMode}|${Boolean(camera?.isDemoMode)}|${Boolean(ldr?.isActive)}|${guest}|${liveFrameMode}|${s.liveZoomMode}|${safeActiveSlot}|${filledKey}`;
      if (key !== s.lastHudKey) {
        s.lastHudKey = key;
        setHud((prev) => ({
          ...prev,
          statusBadge: badge,
          prompt,
          filterName,
          filterIndex: s.filterIndex,
          frameCount,
          maxFrames,
          hasActiveFrame: Boolean(s.activeFrame),
          isShooting,
          boothMode: mode,
          stripCols: s.stripCols,
          stripRows: s.stripRows,
          stripThemeId: s.stripThemeId,
          showStripGuide: s.showStripGuide,
          inputMode: s.inputMode,
          isDemoMode: Boolean(camera?.isDemoMode),
          isLdrActive: Boolean(ldr?.isActive),
          isLdrGuest: guest,
          liveFrameMode,
          liveZoomMode: s.liveZoomMode,
          activeSlotIdx: safeActiveSlot,
          slotCount: liveSlotsCount,
          slotFilledFlags,
          filledSlotCount
        }));
      }

      if (ldr?.isConnected && ldr?.role === 'host') {
        const maxP = getMaxLdrParticipants();
        const total = Math.min(ldr.getParticipantCount(), maxP);
        ldr.sendData({
          type: 'SYNC_HOST_HUD',
          badge,
          prompt,
          filterName: fNow.name,
          frameCount,
          customFrameCount: s.frames.length,
          maxFrames,
          boothMode: s.boothMode,
          stripCols: s.stripCols,
          stripRows: s.stripRows,
          stripThemeId: s.stripThemeId,
          totalParticipants: total,
          phase: s.phase,
          countdownTick: syncOpts.countdownTick || 0,
          shutter: Boolean(syncOpts.shutter)
        });
      }
    },
    [currentFilter, getEffectiveBoothMode, getMaxLdrParticipants, isLdrGuest]
  );

  const broadcastSlotsFromHost = useCallback(() => {
    const ldr = sysRef.current.ldr;
    if (!ldr?.isConnected || ldr.role !== 'host') return;
    const maxP = getMaxLdrParticipants();
    const total = Math.min(ldr.getParticipantCount(), maxP);
    const effLayout =
      !sysRef.current.pro?.isProActive() && isProLdrLayout(ldr.layout) ? 'split-h' : ldr.layout;
    ldr.sendData({
      type: 'SYNC_SLOTS',
      slots: rt.current.guestSlotMap,
      totalParticipants: total,
      layout: effLayout,
      boothMode: rt.current.boothMode,
      stripCols: rt.current.stripCols,
      stripRows: rt.current.stripRows,
      stripThemeId: rt.current.stripThemeId
    });
  }, [getMaxLdrParticipants]);

  const ensureGuestSlot = useCallback(
    (senderId) => {
      const s = rt.current;
      if (s.guestSlotMap[senderId] !== undefined) return s.guestSlotMap[senderId];
      const used = Object.values(s.guestSlotMap);
      const maxSlots = getMaxLdrParticipants() - 1;
      for (let i = 1; i <= maxSlots; i += 1) {
        if (!used.includes(i)) {
          s.guestSlotMap[senderId] = i;
          return i;
        }
      }
      const next = (used.length % Math.max(1, maxSlots)) + 1;
      s.guestSlotMap[senderId] = next;
      return next;
    },
    [getMaxLdrParticipants]
  );

  const startRecapRecording = useCallback(() => {
    const canvas = stageCanvasRef.current;
    if (!configRef.current.recordRecap || rt.current.isRecordingRecap) return;
    if (typeof MediaRecorder === 'undefined' || !canvas?.captureStream) return;
    try {
      const stream = canvas.captureStream(30);
      const mimeTypes = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const chosen = mimeTypes.find((m) => MediaRecorder.isTypeSupported(m));
      const recorder = new MediaRecorder(stream, chosen ? { mimeType: chosen } : undefined);
      rt.current.recapChunks = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) rt.current.recapChunks.push(ev.data);
      };
      recorder.start(400);
      rt.current.mediaRecorder = recorder;
      rt.current.isRecordingRecap = true;
    } catch {
      rt.current.isRecordingRecap = false;
    }
  }, []);

  const abortRecapRecording = useCallback(() => {
    const s = rt.current;
    if (!s.isRecordingRecap || !s.mediaRecorder) return;
    try {
      if (s.mediaRecorder.state !== 'inactive') s.mediaRecorder.stop();
    } catch {
      // Ignore
    }
    s.isRecordingRecap = false;
    s.mediaRecorder = null;
    s.recapChunks = [];
  }, []);

  const stopRecapRecording = useCallback(() => {
    const s = rt.current;
    if (!s.isRecordingRecap || !s.mediaRecorder) return Promise.resolve('');
    return new Promise((resolve) => {
      const recorder = s.mediaRecorder;
      const cleanup = () => {
        const mime = recorder.mimeType || 'video/webm';
        const blob = new Blob(s.recapChunks, { type: mime });
        s.isRecordingRecap = false;
        s.mediaRecorder = null;
        s.recapChunks = [];
        if (blob.size < 1000) return resolve('');
        if (s.resultBlobUrl) {
          try {
            URL.revokeObjectURL(s.resultBlobUrl);
          } catch {
            // Ignore
          }
        }
        const url = URL.createObjectURL(blob);
        s.resultBlobUrl = url;
        resolve(url);
      };
      recorder.onstop = cleanup;
      try {
        recorder.stop();
      } catch {
        resolve('');
      }
    });
  }, []);

  const finishSession = useCallback(async () => {
    const s = rt.current;
    const cfg = configRef.current;
    const isPro = Boolean(sysRef.current.pro?.isProActive());
    const recapUrl = await stopRecapRecording();
    const isStrip = s.boothMode === 'strip';
    const isLiveFrame = s.boothMode === 'frame' || s.boothMode === 'strip';
    const { targetWidth, targetHeight } = getOutputSizeOptions();

    let raw;
    let chosenLayout;
    if (isStrip) {
      raw = document.createElement('canvas');
      raw.width = 960;
      raw.height = 1280;
      const stripList = s.liveSlotPhotos.some(Boolean) ? [...s.liveSlotPhotos] : [...s.stripPhotos];
      raw._stripData = {
        isStrip: true,
        photos: stripList,
        cols: s.stripCols,
        rows: s.stripRows
      };
      chosenLayout = s.stripThemeId || 'strip-xp';
    } else if (isLiveFrame) {
      const filled = [...s.liveSlotPhotos];
      const firstPhoto = filled.find(Boolean);
      raw = document.createElement('canvas');
      raw.width = firstPhoto?.width || STAGE_W;
      raw.height = firstPhoto?.height || STAGE_H;
      if (firstPhoto) {
        raw.getContext('2d').drawImage(firstPhoto, 0, 0, raw.width, raw.height);
      }
      raw._slotPhotos = filled;
      chosenLayout = cfg.printLayout || 'xp-viewer';
    } else {
      raw = renderCompositeRaw(s.backgroundCanvas, s.frames);
      chosenLayout = cfg.printLayout || 'xp-viewer';
    }

    s.rawCompositeCanvas = raw;
    s.phase = 'RESULT';

    sysRef.current.stickerEditor?.resetStickers?.();
    const printedCanvas = buildFinalPrintCanvas(raw, cfg, chosenLayout, {
      isPro,
      customFrameConfig: customFrameConfigRef.current,
      customBgImage: s.customBgCanvas || null,
      targetWidth,
      targetHeight
    });
    const dataUrl = printedCanvas.toDataURL('image/png');
    const ext = 'webm';
    const fName = currentFilter().name;

    setResultState({
      imageDataUrl: dataUrl,
      recapUrl,
      recapExt: ext,
      layout: chosenLayout,
      isStrip,
      filterUsed: fName,
      cloudQrUrl: '',
      cloudShareUrl: '',
      isUploadingCloud: false,
      cloudStatusText: ''
    });

    setGalleryItems((prev) => [
      {
        id: `ses-${Date.now()}`,
        dataUrl,
        recapUrl,
        recapExt: ext,
        filterName: fName,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      },
      ...prev
    ]);

    setModals((prev) => ({ ...prev, result: true }));
    sysRef.current.audio?.playComplete?.();
    syncHud();
  }, [currentFilter, getOutputSizeOptions, stopRecapRecording, syncHud]);

  const captureSnapshot = useCallback(
    (liveSourceCanvas) => {
      const s = rt.current;
      const audio = sysRef.current.audio;
      const cfg = configRef.current;
      if (!liveSourceCanvas) return;

      // MODE BINGKAI LIVE & FOTO STRIP LIVE: jepret tepat ke activeSlotIdx lalu auto-zoom ke slot kosong berikutnya
      if (s.phase === 'SLOT_COUNTDOWN') {
        const base = ensureLiveFrameBase();
        const totalSlots = Math.max(1, base.slots.length);
        const idx = Math.max(0, Math.min(totalSlots - 1, s.activeSlotIdx));
        const slot = base.slots[idx] || { w: 960, h: 720 };
        const filter = currentFilter();

        const aspect = slot.w / Math.max(1, slot.h);
        const shotW = aspect >= 1 ? 1080 : Math.round(1080 * aspect);
        const shotH = aspect >= 1 ? Math.round(1080 / aspect) : 1080;
        const shotCanvas = document.createElement('canvas');
        shotCanvas.width = Math.max(320, shotW);
        shotCanvas.height = Math.max(320, shotH);
        const sCtx = shotCanvas.getContext('2d');
        renderFilteredViewport(
          sCtx,
          liveSourceCanvas,
          0,
          0,
          shotCanvas.width,
          shotCanvas.height,
          filter,
          performance.now() / 1000
        );

        s.liveSlotPhotos[idx] = shotCanvas;
        if (s.boothMode === 'strip') {
          s.stripPhotos = [...s.liveSlotPhotos];
        }

        s.flashAlpha = 0.88;
        audio?.playShutter?.();
        s.phase = 'IDLE';

        let nextEmpty = -1;
        for (let step = 1; step <= totalSlots; step += 1) {
          const cand = (idx + step) % totalSlots;
          if (!s.liveSlotPhotos[cand]) {
            nextEmpty = cand;
            break;
          }
        }

        if (nextEmpty >= 0) {
          s.activeSlotIdx = nextEmpty;
          s.liveZoomMode = 'focus';
          showToast(`Foto #${idx + 1} tersimpan! Fokus otomatis berpindah ke Foto #${nextEmpty + 1}.`);
        } else {
          s.liveZoomMode = totalSlots > 1 ? 'overview' : 'focus';
          showToast(
            totalSlots > 1
              ? `Semua ${totalSlots} foto terisi! Klik slot mana saja untuk foto ulang, atau klik Selesai & Simpan.`
              : 'Foto tersimpan di bingkai! Klik Foto Ulang atau klik Selesai & Simpan.'
          );
        }

        syncHud({ shutter: true });
        return;
      }

      if (s.boothMode === 'strip' && s.phase === 'STRIP_COUNTDOWN') {
        const filter = currentFilter();
        const { x: cx, y: cy, w: cw, h: ch } = STRIP_CAM_RECT;
        const shotCanvas = document.createElement('canvas');
        shotCanvas.width = 900;
        shotCanvas.height = Math.round((900 * ch) / cw);
        const sCtx = shotCanvas.getContext('2d');
        sCtx.drawImage(liveSourceCanvas, cx, cy, cw, ch, 0, 0, shotCanvas.width, shotCanvas.height);

        const filteredShot = document.createElement('canvas');
        filteredShot.width = shotCanvas.width;
        filteredShot.height = shotCanvas.height;
        const fsCtx = filteredShot.getContext('2d');
        renderFilteredViewport(fsCtx, shotCanvas, 0, 0, filteredShot.width, filteredShot.height, filter, performance.now() / 1000);

        s.stripPhotos.push(filteredShot);
        s.flashAlpha = 0.88;
        audio?.playShutter?.();
        syncHud({ shutter: true });

        const targetTotal = s.stripCols * s.stripRows;
        if (s.stripPhotos.length >= targetTotal) {
          s.phase = 'RESULT';
          finishSession();
        } else {
          s.countdownTimerMs = cfg.countdownSec * 1000;
          s.lastCountdownTick = cfg.countdownSec + 1;
          syncHud();
        }
        return;
      }

      if (s.phase === 'BG_COUNTDOWN') {
        const bg = document.createElement('canvas');
        bg.width = STAGE_W;
        bg.height = STAGE_H;
        const bgCtx = bg.getContext('2d');
        if (s.customBgCanvas) {
          const srcW = s.customBgCanvas.width;
          const srcH = s.customBgCanvas.height;
          const srcR = srcW / srcH;
          const dstR = STAGE_W / STAGE_H;
          let sx = 0; let sy = 0; let sw = srcW; let sh = srcH;
          if (srcR > dstR) { sw = srcH * dstR; sx = (srcW - sw) * 0.5; }
          else { sh = srcW / dstR; sy = (srcH - sh) * 0.5; }
          bgCtx.drawImage(s.customBgCanvas, sx, sy, sw, sh, 0, 0, STAGE_W, STAGE_H);
        } else {
          bgCtx.drawImage(liveSourceCanvas, 0, 0, STAGE_W, STAGE_H);
        }
        s.backgroundCanvas = bg;
        s.flashAlpha = 0.85;
        audio?.playShutter?.();
        syncHud({ shutter: true });

        if (s.frames.length > 0) {
          s.phase = 'FRAME_COUNTDOWN';
          s.shootingFrameIdx = 0;
          s.countdownTimerMs = cfg.countdownSec * 1000;
          s.lastCountdownTick = cfg.countdownSec + 1;
          syncHud();
        } else {
          finishSession();
        }
        return;
      }

      if (s.phase === 'FRAME_COUNTDOWN') {
        const frame = s.frames[s.shootingFrameIdx];
        if (frame) {
          const filter = getFilterById(frame.filterId);
          const xs = getFrameCorners(frame).map((c) => c.x);
          const ys = getFrameCorners(frame).map((c) => c.y);
          const minX = Math.max(0, Math.min(...xs));
          const maxX = Math.min(STAGE_W, Math.max(...xs));
          const minY = Math.max(0, Math.min(...ys));
          const maxY = Math.min(STAGE_H, Math.max(...ys));
          const bw = Math.max(24, maxX - minX);
          const bh = Math.max(24, maxY - minY);

          const snap = document.createElement('canvas');
          snap.width = Math.round(bw);
          snap.height = Math.round(bh);
          const scCtx = snap.getContext('2d');
          renderFilteredViewport(
            scCtx,
            liveSourceCanvas,
            0,
            0,
            snap.width,
            snap.height,
            filter,
            performance.now() / 1000,
            { srcX: minX, srcY: minY, srcW: bw, srcH: bh }
          );
          frame.snapshotCanvas = snap;
        }

        s.flashAlpha = 0.85;
        audio?.playShutter?.();
        syncHud({ shutter: true });

        if (s.shootingFrameIdx + 1 < s.frames.length) {
          s.shootingFrameIdx += 1;
          s.countdownTimerMs = cfg.countdownSec * 1000;
          s.lastCountdownTick = cfg.countdownSec + 1;
          syncHud();
        } else {
          finishSession();
        }
      }
    },
    [currentFilter, ensureLiveFrameBase, finishSession, showToast, syncHud]
  );

  // Initialize subsystems once after DOM refs mount
  useEffect(() => {
    const audio = new RetroAudio(() => configRef.current.soundEffects !== false);
    const camera = new CameraManager(webcamVideoRef.current);
    const musicPlayer = new RetroMusicPlayer(visualizerCanvasRef.current, (st) => {
      setPlayerState({
        isPlaying: st.isPlaying,
        trackIndex: st.trackIndex,
        trackTitle: st.trackTitle,
        volume: st.volume,
        isMuted: st.isMuted
      });
    });

    const pro = new ProManager({
      onStatusChange: (isPro, pass) => {
        sysRef.current.ldr?.setMaxParticipants?.(isPro ? MAX_LDR_PRO : MAX_LDR_FREE);
        setProState((prev) => ({
          ...prev,
          isPro,
          activePass: pass,
          remainingText: pro.getRemainingText()
        }));
        setLdrState((prev) => ({
          ...prev,
          maxParticipants: isPro ? MAX_LDR_PRO : MAX_LDR_FREE
        }));
        syncHud();
      }
    });

    pro.setModalHandler({
      onOpen: (snapshot) => {
        setProState((prev) => ({ ...prev, isOpen: true, ...snapshot }));
      },
      onClose: () => {
        setProState((prev) => ({ ...prev, isOpen: false }));
      },
      onStatus: (status) => {
        setProState((prev) => ({ ...prev, status }));
      },
      onSync: (snapshot) => {
        setProState((prev) => ({ ...prev, ...snapshot }));
      }
    });

    const stickerEditor = new StickerEditor({
      proManager: pro,
      onApply: ({ dataUrl, layout }) => {
        setResultState((prev) => ({ ...prev, imageDataUrl: dataUrl, layout }));
        setGalleryItems((prev) => {
          if (prev.length === 0) return prev;
          const [first, ...rest] = prev;
          return [{ ...first, dataUrl }, ...rest];
        });
      }
    });

    const gesture = new GestureController({
      onSpawnFrame: (meta) => {
        if (getEffectiveBoothMode() !== 'freeform') return;
        const s = rt.current;
        if (s.activeFrame) return;
        const maxF = getEffectiveMaxFrames();
        const curCount = isLdrGuest() ? Number(s.remoteHud?.customFrameCount || 0) : s.frames.length;
        if (curCount >= maxF) return;

        const filter = currentFilter();
        const corners = makeRectCorners(meta.x, meta.y, meta.width || 240, meta.height || 180);
        s.activeFrame = {
          ...meta,
          corners,
          filterId: filter.id,
          ownerId: CLIENT_ID,
          ownerLabel: 'KAMU'
        };
        if (isLdrGuest()) {
          sendGuestFrameEvent('GUEST_FRAME_SPAWN', { frame: serializeFrame(s.activeFrame, 0) });
        }
        audio.playClick();
        syncHud();
      },
      onUpdateActiveFrame: (meta) => {
        if (getEffectiveBoothMode() !== 'freeform') return;
        const s = rt.current;
        if (!s.activeFrame) return;
        const corners = Array.isArray(meta.corners)
          ? meta.corners
          : makeRectCorners(meta.x, meta.y, meta.width || 240, meta.height || 180);
        s.activeFrame.corners = corners;
        Object.assign(s.activeFrame, normalizeCornerRect(corners));
        if (isLdrGuest()) {
          const now = performance.now();
          if (now - s.lastGuestSyncAt >= 35) {
            s.lastGuestSyncAt = now;
            sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(s.activeFrame, 0) });
          }
        }
      },
      onPinchFilter: () => {
        const avail = FILTERS.filter((f) => pro.isProActive() || !f.isPro);
        const curIdx = avail.findIndex((f) => f.id === currentFilter().id);
        const nextF = avail[(curIdx + 1) % avail.length] || FILTERS[0];
        const globalIdx = FILTERS.findIndex((f) => f.id === nextF.id);
        rt.current.filterIndex = Math.max(0, globalIdx);
        if (rt.current.activeFrame) {
          rt.current.activeFrame.filterId = nextF.id;
          if (isLdrGuest()) {
            sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(rt.current.activeFrame, 0) });
          }
        } else if (isLdrGuest() && getEffectiveBoothMode() === 'strip') {
          sendGuestFrameEvent('GUEST_STRIP_FILTER', { filterId: nextF.id });
        }
        audio.playPinch();
        syncHud();
      },
      onStripPalmShutter: () => {
        const mode = getEffectiveBoothMode();
        if (mode !== 'strip' && mode !== 'frame') return;
        const s = rt.current;
        if (isLdrGuest()) {
          if ((s.remoteHud?.phase || 'IDLE') !== 'IDLE') return;
          sendGuestFrameEvent('GUEST_SHOOT_NOW');
          audio.playLockComplete();
          showToast('🖐️ Gestur diterima! Memulai hitung mundur foto...');
          return;
        }
        if (s.phase !== 'IDLE') return;
        ensureLiveFrameBase();
        s.liveZoomMode = 'focus';
        s.phase = 'SLOT_COUNTDOWN';
        s.countdownTimerMs = Math.min(Math.max(configRef.current.countdownSec * 1000, 2400), 3200);
        s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
        audio.playLockComplete();
        startRecapRecording();
        showToast(`🖐️ Siap pose untuk FOTO #${s.activeSlotIdx + 1}!`);
        syncHud();
      },
      onLockFrame: () => {
        if (getEffectiveBoothMode() !== 'freeform') return;
        const s = rt.current;
        if (!s.activeFrame) return;
        const maxF = getEffectiveMaxFrames();
        if (isLdrGuest()) {
          const payload = serializeFrame(s.activeFrame, 0);
          s.activeFrame = null;
          sendGuestFrameEvent('GUEST_FRAME_LOCK', { frame: payload });
          audio.playLockComplete();
          syncHud();
          return;
        }
        if (s.frames.length < maxF) {
          s.frames.push({ ...s.activeFrame, snapshotCanvas: null });
          s.activeFrame = null;
          audio.playLockComplete();
          if (s.boothMode === 'freeform') {
            if (s.phase === 'IDLE') {
              s.phase = 'BG_COUNTDOWN';
              s.countdownTimerMs = configRef.current.countdownSec * 1000;
              s.lastCountdownTick = configRef.current.countdownSec + 1;
              startRecapRecording();
            } else if (s.frames.length >= maxF) {
              s.countdownTimerMs = Math.min(s.countdownTimerMs, 2600);
            }
          }
          syncHud();
        }
      }
    });

    const ldr = new LDRManager(remoteVideoRef.current, {
      onStatus: (statusText) => {
        setLdrState((prev) => ({ ...prev, statusText }));
      },
      onRoomCreated: async (roomCode) => {
        const url = new URL(window.location.href);
        url.searchParams.set('room', roomCode);
        const inviteUrl = url.toString();
        let inviteQrUrl = '';
        try {
          inviteQrUrl = await QRCode.toDataURL(inviteUrl, { width: 160, margin: 1 });
        } catch {
          // Ignore QR failure
        }
        setLdrState((prev) => ({
          ...prev,
          isActive: true,
          role: 'host',
          roomCode,
          inviteUrl,
          inviteQrUrl
        }));
        syncHud();
      },
      onConnected: (roomCode) => {
        const role = ldr.role;
        setLdrState((prev) => ({
          ...prev,
          isActive: true,
          role,
          roomCode,
          autoInviteBanner: ''
        }));
        if (role === 'host') {
          broadcastSlotsFromHost();
        } else {
          sendGuestFrameEvent('GUEST_JOIN_HELLO');
          window.setTimeout(() => sendGuestFrameEvent('GUEST_JOIN_HELLO'), 1200);
        }
        syncHud();
      },
      onDisconnected: () => {
        rt.current.remoteActiveFrames = {};
        rt.current.guestSlotMap = {};
        rt.current.remoteHud = null;
        rt.current.myGuestSlot = 1;
        setLdrState((prev) => ({
          ...prev,
          isActive: false,
          role: null,
          roomCode: '',
          inviteUrl: '',
          inviteQrUrl: '',
          peersCount: 1,
          soloTestCount: 0,
          statusText: 'Koneksi LDR selesai. Pilih Buat Room atau Gabung Room untuk sesi baru.'
        }));
        syncHud();
      },
      onPeersChange: (peersCount) => {
        setLdrState((prev) => ({ ...prev, peersCount }));
        if (ldr.role === 'host') broadcastSlotsFromHost();
        syncHud();
      },
      onMessage: (msg) => {
        const s = rt.current;
        if (!msg || !msg.type) return;
        if (msg.type === 'SYNC_SLOTS' && ldr.role === 'guest') {
          if (msg.slots && msg.slots[CLIENT_ID]) {
            s.myGuestSlot = Number(msg.slots[CLIENT_ID]);
          }
          s.remoteTotalParticipants = Number(msg.totalParticipants || 2);
          if (msg.layout) {
            ldr.setLayout(msg.layout);
            setLdrState((p) => ({ ...p, layout: msg.layout, peersCount: s.remoteTotalParticipants }));
          }
        } else if (msg.type === 'SYNC_HOST_HUD' && ldr.role === 'guest') {
          s.remoteHud = msg;
          if (msg.totalParticipants) s.remoteTotalParticipants = Number(msg.totalParticipants);
          if (msg.stripCols) s.stripCols = Number(msg.stripCols);
          if (msg.stripRows) s.stripRows = Number(msg.stripRows);
          if (msg.stripThemeId) s.stripThemeId = msg.stripThemeId;
          if (msg.countdownTick > 0) audio.playCountdown(msg.countdownTick);
          if (msg.shutter) {
            s.flashAlpha = 0.85;
            audio.playShutter();
          }
          syncHud();
        } else if (ldr.role === 'host') {
          if (msg.type === 'GUEST_JOIN_HELLO' && msg.senderId) {
            ensureGuestSlot(msg.senderId);
            broadcastSlotsFromHost();
            syncHud();
          } else if (
            s.boothMode !== 'strip' &&
            (msg.type === 'GUEST_FRAME_SPAWN' || msg.type === 'GUEST_FRAME_UPDATE') &&
            msg.senderId &&
            msg.frame
          ) {
            if (s.phase === 'FRAME_COUNTDOWN' || s.phase === 'STRIP_COUNTDOWN' || s.phase === 'RESULT') return;
            if (s.frames.length >= getEffectiveMaxFrames()) return;
            const slot = ensureGuestSlot(msg.senderId);
            s.remoteActiveFrames[msg.senderId] = {
              ...msg.frame,
              ownerId: msg.senderId,
              ownerLabel: `TEMAN ${slot}`,
              updatedAt: performance.now()
            };
            if (msg.type === 'GUEST_FRAME_SPAWN') audio.playClick();
          } else if (s.boothMode !== 'strip' && msg.type === 'GUEST_FRAME_LOCK' && msg.senderId && msg.frame) {
            delete s.remoteActiveFrames[msg.senderId];
            if (s.frames.length < getEffectiveMaxFrames()) {
              s.frames.push({
                ...msg.frame,
                ownerId: msg.senderId,
                ownerLabel: `TEMAN ${ensureGuestSlot(msg.senderId)}`,
                snapshotCanvas: null
              });
              audio.playLockComplete();
              if (s.boothMode === 'freeform' && s.phase === 'IDLE') {
                s.phase = 'BG_COUNTDOWN';
                s.countdownTimerMs = configRef.current.countdownSec * 1000;
                s.lastCountdownTick = configRef.current.countdownSec + 1;
                startRecapRecording();
              }
              syncHud();
            }
          } else if (msg.type === 'GUEST_FRAME_CANCEL' && msg.senderId) {
            delete s.remoteActiveFrames[msg.senderId];
            syncHud();
          } else if (msg.type === 'GUEST_FRAME_UNDO') {
            if (s.frames.length > 0) {
              s.frames.pop();
              syncHud();
            }
          } else if (msg.type === 'GUEST_STRIP_FILTER' && msg.filterId) {
            const idx = FILTERS.findIndex((f) => f.id === msg.filterId);
            if (idx >= 0) {
              s.filterIndex = idx;
              audio.playPinch();
              syncHud();
            }
          } else if (msg.type === 'GUEST_SHOOT_NOW') {
            if (s.phase === 'IDLE' || s.phase === 'BG_COUNTDOWN') {
              if (s.boothMode === 'frame' || s.boothMode === 'strip') {
                ensureLiveFrameBase();
                s.liveZoomMode = 'focus';
                s.phase = 'SLOT_COUNTDOWN';
              } else {
                s.phase = 'BG_COUNTDOWN';
              }
              s.countdownTimerMs = configRef.current.countdownSec * 1000;
              s.lastCountdownTick = configRef.current.countdownSec + 1;
              startRecapRecording();
              syncHud();
            }
          }
        }
      }
    });

    sysRef.current = { audio, camera, gesture, musicPlayer, pro, ldr, stickerEditor };

    // Apply initial config to audio engines
    audio.setMasterVolume(configRef.current.masterVolume);
    audio.setMuted(configRef.current.isMuted);
    musicPlayer.setVolume(configRef.current.masterVolume);
    musicPlayer.setMuted(configRef.current.isMuted);

    // Pre-generate Trakteer QR
    QRCode.toDataURL(TRAKTEER_URL, {
      width: 200,
      margin: 1,
      color: { dark: '#111318', light: '#ffffff' }
    })
      .then(setSaweriaQrUrl)
      .catch(() => {});

    // Init MediaPipe Hands offline
    gesture.init({
      gestureConfidence: configRef.current.gestureConfidence,
      pinchSensitivity: configRef.current.pinchSensitivity
    });

    // Fetch comments
    fetchGuestbookComments().then((res) => {
      setCommentsState({
        items: res?.items || [],
        loading: false,
        source: res?.source || 'local'
      });
    });

    // Main 60fps RAF loop
    let rafId = 0;
    let lastTime = performance.now();
    let fpsFrames = 0;
    let fpsLastCheck = performance.now();

    const loop = (now) => {
      const dtMs = Math.min(60, now - lastTime);
      lastTime = now;
      const timeSec = now / 1000;

      musicPlayer.renderVisualizer();

      const boothWin = windowsRef.current.booth;
      const isBoothVisible = Boolean(boothWin?.open && !boothWin?.minimized);

      if (isBoothVisible && camera.isReady && stageCanvasRef.current) {
        fpsFrames += 1;
        if (now - fpsLastCheck >= 600) {
          const nextFps = Math.round((fpsFrames * 1000) / (now - fpsLastCheck));
          setHud((prev) => (prev.fps === nextFps ? prev : { ...prev, fps: nextFps }));
          fpsFrames = 0;
          fpsLastCheck = now;
        }

        const localSource = camera.getSource(timeSec);
        const rawRemoteSources = ldr.getRemoteSources(timeSec);
        const remoteSources =
          ldr.role === 'host' && !pro.isProActive()
            ? rawRemoteSources.slice(0, MAX_LDR_FREE - 1)
            : rawRemoteSources;
        const effectiveLdrLayout =
          ldr.role === 'host' && !pro.isProActive() && isProLdrLayout(ldr.layout)
            ? 'split-h'
            : ldr.layout;

        const liveSourceCanvas = createComposedSourceCanvas({
          localSource,
          remoteSources,
          width: STAGE_W,
          height: STAGE_H,
          mirrorLocal: !camera.isDemoMode && configRef.current.mirrorCamera,
          brightnessBoost: configRef.current.brightnessBoost,
          ldrActive: ldr.isActive,
          ldrRole: ldr.role,
          ldrLayout: effectiveLdrLayout,
          ldrRoomCode: ldr.roomCode
        });

        const s = rt.current;
        const guestMode = isLdrGuest();
        const effectiveMode = getEffectiveBoothMode();
        const activePhase = guestMode ? s.remoteHud?.phase || 'IDLE' : s.phase;
        const curCount = guestMode ? Number(s.remoteHud?.customFrameCount || 0) : s.frames.length;
        const maxF = getEffectiveMaxFrames();
        const isLiveFrame = effectiveMode === 'frame' || effectiveMode === 'strip';
        const canUseGestures = isLiveFrame
          ? activePhase === 'IDLE'
          : curCount < maxF || Boolean(s.activeFrame);

        if (canUseGestures && s.inputMode === 'gesture' && !camera.isDemoMode) {
          gesture.processVideoFrame(webcamVideoRef.current);
        }

        const allowGestures =
          canUseGestures &&
          s.inputMode === 'gesture' &&
          !camera.isDemoMode &&
          !s.isMouseDragging &&
          s.dragCornerIdx < 0 &&
          !s.isMovingFrame &&
          (activePhase === 'IDLE' || (effectiveMode === 'freeform' && activePhase === 'BG_COUNTDOWN'));

        const localTotal = ldr.role === 'guest' ? Math.max(2, s.remoteTotalParticipants) : ldr.getParticipantCount();
        const slotIdx = ldr.role === 'guest' ? s.myGuestSlot : 0;
        const clampRect = getActiveClampRect();
        const tileRect = ldr.isActive
          ? getParticipantTileRect(slotIdx, localTotal, ldr.layout, STAGE_W, STAGE_H)
          : clampRect;

        let sourceAspect = 16 / 9;
        if (!camera.isDemoMode && webcamVideoRef.current?.videoWidth) {
          sourceAspect = webcamVideoRef.current.videoWidth / webcamVideoRef.current.videoHeight;
        }

        const { mappedHands, holdProgress, spawnProgress, diamondCenter, palmProgress, palmCenter } = gesture.update({
          dtMs,
          stageW: STAGE_W,
          stageH: STAGE_H,
          mirrorCamera: configRef.current.mirrorCamera,
          activeFrame: isLiveFrame ? null : s.activeFrame,
          lockHoldMs: configRef.current.lockHoldMs,
          palmHoldMs: 1350,
          boothMode: isLiveFrame ? 'strip' : 'freeform',
          allowGestures,
          tileRect,
          clampRect,
          sourceAspect
        });

        if (!guestMode) {
          for (const sid of Object.keys(s.remoteActiveFrames)) {
            if (now - (s.remoteActiveFrames[sid]?.updatedAt || 0) > 12000) {
              delete s.remoteActiveFrames[sid];
            }
          }
        }

        let countdownValue = 0;
        const isCountdownPhase =
          s.phase === 'BG_COUNTDOWN' ||
          s.phase === 'FRAME_COUNTDOWN' ||
          s.phase === 'STRIP_COUNTDOWN' ||
          s.phase === 'SLOT_COUNTDOWN';
        const anyActive = Boolean(s.activeFrame) || Object.keys(s.remoteActiveFrames).length > 0;

        if (!guestMode && isCountdownPhase && (!anyActive || s.phase === 'STRIP_COUNTDOWN' || s.phase === 'SLOT_COUNTDOWN')) {
          s.countdownTimerMs -= dtMs;
          countdownValue = Math.max(0, Math.ceil(s.countdownTimerMs / 1000));
          if (countdownValue > 0 && countdownValue < s.lastCountdownTick) {
            s.lastCountdownTick = countdownValue;
            audio.playCountdown(countdownValue);
            syncHud({ countdownTick: countdownValue });
          }
          if (s.countdownTimerMs <= 0) {
            captureSnapshot(liveSourceCanvas);
          }
        }

        if (s.flashAlpha > 0) {
          s.flashAlpha = Math.max(0, s.flashAlpha - dtMs * 0.0038);
        }

        let liveBase = null;
        let liveTransform = null;
        if (!guestMode && isLiveFrame) {
          liveBase = ensureLiveFrameBase();
          liveTransform = s.frameCameraFocus.step({
            dtMs,
            stageW: STAGE_W,
            stageH: STAGE_H,
            frameW: liveBase.width,
            frameH: liveBase.height,
            slots: liveBase.slots,
            activeSlotIdx: s.activeSlotIdx,
            zoomMode: s.liveZoomMode
          });
          s.lastLiveTransform = liveTransform;
        } else {
          s.lastLiveTransform = null;
        }

        const ctx = stageCanvasRef.current.getContext('2d');
        renderStage(ctx, {
          width: STAGE_W,
          height: STAGE_H,
          boothMode: guestMode ? 'freeform' : s.boothMode,
          isGuestMirrorOnly: guestMode,
          liveFrameMode: !guestMode && isLiveFrame,
          liveFrameCanvas: liveBase?.canvas || null,
          liveFrameSlots: liveBase?.slots || [],
          liveFrameTransform: liveTransform,
          liveSlotPhotos: s.liveSlotPhotos,
          activeSlotIdx: s.activeSlotIdx,
          liveZoomMode: s.liveZoomMode,
          liveSourceCanvas,
          customBgImage: guestMode ? null : s.customBgCanvas,
          backgroundCanvas: guestMode ? null : s.backgroundCanvas,
          frames: guestMode ? [] : s.frames,
          activeFrame: guestMode ? null : s.activeFrame,
          remoteActiveFrames: guestMode ? [] : Object.values(s.remoteActiveFrames),
          stripPhotos: guestMode ? [] : s.stripPhotos,
          stripCols: s.stripCols,
          stripRows: s.stripRows,
          stripThemeId: s.stripThemeId,
          activeFilterId: currentFilter().id,
          phase: guestMode ? 'IDLE' : s.phase,
          shootingFrameIdx: guestMode ? -1 : s.shootingFrameIdx,
          countdownValue: guestMode ? 0 : countdownValue,
          flashAlpha: guestMode ? 0 : s.flashAlpha,
          holdProgress: guestMode ? 0 : holdProgress,
          spawnProgress: allowGestures && !isLiveFrame ? spawnProgress : 0,
          diamondCenter: allowGestures && !isLiveFrame ? diamondCenter : null,
          palmProgress: allowGestures && isLiveFrame ? palmProgress : 0,
          palmCenter: allowGestures && isLiveFrame ? palmCenter : null,
          showStripGuide: s.showStripGuide,
          mappedHands: allowGestures ? mappedHands : [],
          isRecordingRecap: guestMode ? false : s.isRecordingRecap,
          timeSec
        });
      }

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    // Boot splash + ?room= deep linking
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t1 = window.setTimeout(
      () =>
        setBootState({
          stage: 'loading',
          statusText: 'Menyiapkan sensor tangan offline, 126 stiker & mode Foto Bareng...'
        }),
      reduced ? 60 : 380
    );
    const t2 = window.setTimeout(
      () => {
        setBootState({ stage: 'welcome', statusText: 'Selamat Datang di Kandra Studio XP' });
        audio.playXpChime();
      },
      reduced ? 120 : 860
    );
    const t3 = window.setTimeout(
      () => {
        setBootState({ stage: 'done', statusText: '' });
        const params = new URLSearchParams(window.location.search);
        const inviteRoom = params.get('room')?.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
        if (inviteRoom) {
          setWindows((prev) => {
            const raised = bringWindowToFront(prev, 'booth', { forceOpen: true });
            return { ...raised, about: { ...raised.about, minimized: true } };
          });
          setLdrState((prev) => ({
            ...prev,
            prefillCode: inviteRoom,
            autoInviteBanner: `Link undangan room ${inviteRoom} siap! Klik tombol hijau di bawah untuk nyalakan kamera & langsung gabung.`
          }));
          setModals((prev) => ({ ...prev, ldr: true }));
        }
      },
      reduced ? 220 : 1480
    );

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      musicPlayer.pause();
      camera.stop();
      ldr.disconnect();
    };
  }, [
    broadcastSlotsFromHost,
    captureSnapshot,
    currentFilter,
    ensureGuestSlot,
    ensureLiveFrameBase,
    getActiveClampRect,
    getEffectiveBoothMode,
    getEffectiveMaxFrames,
    isLdrGuest,
    makeRectCorners,
    sendGuestFrameEvent,
    serializeFrame,
    startRecapRecording,
    syncHud
  ]);

  // Actions exposed to React UI (z-index selalu dinormalisasi di 22..36 agar tak pernah menutupi modal!)
  const focusWindow = useCallback((id) => {
    setWindows((prev) => bringWindowToFront(prev, id, { forceOpen: true }));
  }, []);

  const minimizeWindow = useCallback((id) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], minimized: true }
    }));
  }, []);

  const closeWindow = useCallback((id) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: false }
    }));
  }, []);

  const toggleWindowFromTaskbar = useCallback((id) => {
    setWindows((prev) => {
      const w = prev[id];
      if (!w) return prev;
      if (w.open && !w.minimized) {
        return { ...prev, [id]: { ...w, minimized: true } };
      }
      return bringWindowToFront(prev, id, { forceOpen: true });
    });
  }, []);

  const ensureCameraStarted = useCallback(async () => {
    const cam = sysRef.current.camera;
    if (!cam || cam.isReady) return true;
    const res = await cam.startWebcam();
    if (!res.ok) {
      cam.startDemoMode();
      showToast('Webcam tidak terdeteksi / ditolak. Menggunakan Virtual Demo Cam.');
    }
    syncHud();
    return true;
  }, [syncHud, showToast]);

  const openBoothStudio = useCallback(async () => {
    setStartMenuOpen(false);
    focusWindow('booth');
    await ensureCameraStarted();
  }, [ensureCameraStarted, focusWindow]);

  const actions = {
    openWindow: (id) => {
      setStartMenuOpen(false);
      if (id === 'booth') return openBoothStudio();
      focusWindow(id);
      return Promise.resolve();
    },
    minimizeWindow,
    closeWindow,
    focusWindow,
    toggleWindowFromTaskbar,
    toggleStartMenu: () => {
      setVolumeOpen(false);
      setStartMenuOpen((v) => !v);
    },
    closeStartMenu: () => setStartMenuOpen(false),
    toggleVolumePopup: () => {
      setStartMenuOpen(false);
      setVolumeOpen((v) => !v);
    },
    openModal: (name) => {
      setStartMenuOpen(false);
      setModals((prev) => ({ ...prev, [name]: true }));
    },
    closeModal: (name) => {
      setModals((prev) => ({ ...prev, [name]: false }));
      if (name === 'result' && rt.current.phase === 'RESULT') {
        rt.current.phase = 'IDLE';
        syncHud();
      }
    },
    setInputMode: async (mode) => {
      await ensureCameraStarted();
      if (mode === 'gesture' && sysRef.current.camera?.isDemoMode) {
        const res = await sysRef.current.camera.startWebcam();
        if (!res.ok) {
          rt.current.inputMode = 'mouse';
          showToast('Kamera fisik belum aktif, beralih ke Mode Mouse.');
          syncHud();
          return;
        }
      }
      rt.current.inputMode = mode;
      sysRef.current.audio?.playClick();
      syncHud();
    },
    toggleDemoCam: () => {
      const cam = sysRef.current.camera;
      if (!cam) return;
      if (cam.isDemoMode) {
        cam.startWebcam().then((res) => {
          if (!res.ok) showToast('Kamera asli tidak tersedia.');
          syncHud();
        });
      } else {
        cam.startDemoMode();
        rt.current.inputMode = 'mouse';
        showToast('Virtual Demo Cam aktif (bisa tes filter & Photo Strip langsung).');
        syncHud();
      }
    },
    setBoothMode: (nextMode) => {
      if (isLdrGuest()) return;
      const valid = nextMode === 'strip' || nextMode === 'freeform' ? nextMode : 'frame';
      rt.current.boothMode = valid;
      rt.current.phase = 'IDLE';
      rt.current.frames = [];
      rt.current.activeFrame = null;
      rt.current.remoteActiveFrames = {};
      rt.current.stripPhotos = [];
      rt.current.liveSlotPhotos = [];
      rt.current.activeSlotIdx = 0;
      rt.current.liveZoomMode = 'focus';
      rt.current.liveFrameBaseKey = '';
      rt.current.frameCameraFocus.reset();
      if (valid === 'frame' || valid === 'strip') {
        ensureLiveFrameBase(true);
      }
      sysRef.current.gesture?.resetHold();
      abortRecapRecording();
      broadcastSlotsFromHost();
      syncHud();
    },
    toggleStripGuide: () => {
      rt.current.showStripGuide = !rt.current.showStripGuide;
      sysRef.current.audio?.playClick();
      syncHud();
    },
    setStripGridSize: (cols, rows) => {
      const c = Math.max(1, Math.min(3, Number(cols) || 1));
      const maxR = c === 3 ? 2 : 3;
      const r = Math.max(1, Math.min(maxR, Number(rows) || 1));
      rt.current.stripCols = c;
      rt.current.stripRows = r;
      rt.current.stripPhotos = [];
      rt.current.liveSlotPhotos = [];
      rt.current.activeSlotIdx = 0;
      rt.current.liveZoomMode = 'focus';
      rt.current.liveFrameBaseKey = '';
      if (rt.current.boothMode === 'strip') {
        ensureLiveFrameBase(true);
      }
      broadcastSlotsFromHost();
      syncHud();
    },
    // SEMUA 24 Tema Strip GRATIS — hanya Bingkai Kosongan Kustom yang Pro!
    setStripTheme: (themeId) => {
      if (
        isCustomBlankTemplate(themeId) &&
        !sysRef.current.pro?.requirePro(
          'Bingkai Kosongan Kustom (bebas edit ukuran, warna, desain & emote) khusus Kandra Pro (24 Jam).'
        )
      ) {
        return false;
      }
      rt.current.stripThemeId = themeId;
      rt.current.boothMode = 'strip';
      rt.current.phase = 'IDLE';
      rt.current.liveZoomMode = 'focus';
      rt.current.liveFrameBaseKey = '';
      ensureLiveFrameBase(false);
      broadcastSlotsFromHost();
      syncHud();
      return true;
    },
    // SEMUA 24 Bingkai Preset GRATIS — langsung tampil di layar kamera & auto-zoom slot #1!
    setPrintLayoutPreference: (layoutId) => {
      if (
        isCustomBlankTemplate(layoutId) &&
        !sysRef.current.pro?.requirePro(
          'Bingkai Kosongan Kustom (bebas edit ukuran, warna, desain & emote) khusus Kandra Pro (24 Jam).'
        )
      ) {
        return false;
      }
      const next = { ...configRef.current, printLayout: layoutId };
      configRef.current = next;
      setConfig(next);
      saveConfig(next);
      if (rt.current.boothMode !== 'frame') {
        rt.current.boothMode = 'frame';
      }
      rt.current.phase = 'IDLE';
      rt.current.liveZoomMode = 'focus';
      rt.current.activeSlotIdx = 0;
      rt.current.liveFrameBaseKey = '';
      ensureLiveFrameBase(true);
      syncHud();
      return true;
    },
    selectActiveSlot: (idx) => {
      const s = rt.current;
      if (s.phase === 'SLOT_COUNTDOWN') return;
      const base = ensureLiveFrameBase();
      const total = Math.max(1, base.slots.length);
      const nextIdx = Math.max(0, Math.min(total - 1, Number(idx) || 0));
      s.activeSlotIdx = nextIdx;
      s.liveZoomMode = 'focus';
      sysRef.current.audio?.playClick();
      syncHud();
    },
    toggleLiveZoomMode: () => {
      const s = rt.current;
      s.liveZoomMode = s.liveZoomMode === 'focus' ? 'overview' : 'focus';
      sysRef.current.audio?.playClick();
      syncHud();
    },
    clearActiveSlotPhoto: () => {
      const s = rt.current;
      if (s.phase === 'SLOT_COUNTDOWN') return;
      const idx = s.activeSlotIdx;
      if (s.liveSlotPhotos[idx]) {
        s.liveSlotPhotos[idx] = null;
        if (s.boothMode === 'strip') s.stripPhotos = [...s.liveSlotPhotos];
        s.liveZoomMode = 'focus';
        sysRef.current.audio?.playClick();
        showToast(`Foto #${idx + 1} dihapus. Siap ambil ulang!`);
        syncHud();
      }
    },
    finalizeLiveFrameSession: () => {
      const s = rt.current;
      if (s.phase === 'SLOT_COUNTDOWN') return;
      if (!s.liveSlotPhotos.some(Boolean)) {
        showToast('Ambil minimal 1 foto dulu sebelum menyimpan!');
        return;
      }
      finishSession();
    },
    openCustomBlankBuilder: (targetId) => {
      if (
        !sysRef.current.pro?.requirePro(
          'Bingkai Kosongan Kustom (bebas edit ukuran, warna, desain, layout & emote) adalah fitur eksklusif Kandra Pro (24 Jam).'
        )
      ) {
        return false;
      }
      rt.current.customBuilderTargetId =
        targetId || (rt.current.boothMode === 'strip' ? CUSTOM_BLANK_STRIP_ID : CUSTOM_BLANK_FRAME_ID);
      setModals((prev) => ({ ...prev, framePicker: false, customFrameBuilder: true }));
      return true;
    },
    saveCustomFrameConfig: (nextCustomCfg) => {
      const merged = { ...DEFAULT_CUSTOM_FRAME_CONFIG, ...nextCustomCfg };
      customFrameConfigRef.current = merged;
      setCustomFrameConfig(merged);
      try {
        localStorage.setItem('kandra_custom_blank_frame_v1', JSON.stringify(merged));
      } catch {
        // Ignore storage error
      }
      const targetId = rt.current.customBuilderTargetId || CUSTOM_BLANK_FRAME_ID;
      setModals((prev) => ({ ...prev, customFrameBuilder: false }));

      if (modals.result && rt.current.rawCompositeCanvas) {
        actions.changeResultLayout(targetId);
      } else if (targetId === CUSTOM_BLANK_STRIP_ID || rt.current.boothMode === 'strip') {
        rt.current.stripThemeId = CUSTOM_BLANK_STRIP_ID;
        rt.current.boothMode = 'strip';
        rt.current.liveFrameBaseKey = '';
        ensureLiveFrameBase(true);
        syncHud();
      } else {
        const next = { ...configRef.current, printLayout: CUSTOM_BLANK_FRAME_ID };
        configRef.current = next;
        setConfig(next);
        saveConfig(next);
        rt.current.boothMode = 'frame';
        rt.current.liveFrameBaseKey = '';
        ensureLiveFrameBase(true);
        syncHud();
      }
      showToast('✦ Bingkai Kosongan Kustom Pro diterapkan langsung ke layar!');
    },
    updateFrameOutputSize: (partial) => {
      const next = { ...frameOutputSizeRef.current, ...partial };
      if (partial.presetId && partial.presetId !== 'auto' && partial.presetId !== 'custom-px') {
        const found = FRAME_SIZE_PRESETS.find((p) => p.id === partial.presetId);
        if (found) {
          next.width = found.width;
          next.height = found.height;
        }
      }
      frameOutputSizeRef.current = next;
      setFrameOutputSize(next);

      const raw = rt.current.rawCompositeCanvas;
      if (raw && resultState.imageDataUrl) {
        const isPro = Boolean(sysRef.current.pro?.isProActive());
        const { targetWidth, targetHeight } = getOutputSizeOptions();
        const nextCanvas = buildFinalPrintCanvas(raw, configRef.current, resultState.layout, {
          isPro,
          customFrameConfig: customFrameConfigRef.current,
          customBgImage: rt.current.customBgCanvas || null,
          targetWidth,
          targetHeight
        });
        setResultState((prev) => ({
          ...prev,
          imageDataUrl: nextCanvas.toDataURL('image/png'),
          cloudQrUrl: '',
          cloudShareUrl: '',
          cloudStatusText: ''
        }));
      }
    },
    setTargetMaxFrames: (n) => {
      const next = Math.max(1, Math.min(10, Number(n) || 6));
      const updated = { ...configRef.current, maxFrames: next };
      setConfig(updated);
      saveConfig(updated);
      syncHud();
    },
    selectFilterById: (id) => {
      const f = getFilterById(id);
      if (f.isPro && !sysRef.current.pro?.requirePro(`Filter "${f.name}" khusus pengguna Kandra Pro.`)) {
        return false;
      }
      const idx = FILTERS.findIndex((item) => item.id === f.id);
      rt.current.filterIndex = Math.max(0, idx);
      if (rt.current.activeFrame) {
        rt.current.activeFrame.filterId = f.id;
        if (isLdrGuest()) {
          sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(rt.current.activeFrame, 0) });
        }
      } else if (isLdrGuest() && getEffectiveBoothMode() === 'strip') {
        sendGuestFrameEvent('GUEST_STRIP_FILTER', { filterId: f.id });
      }
      sysRef.current.audio?.playPinch();
      syncHud();
      return true;
    },
    cycleFilter: () => {
      const avail = FILTERS.filter((f) => sysRef.current.pro?.isProActive() || !f.isPro);
      const cur = avail.findIndex((f) => f.id === currentFilter().id);
      const nextF = avail[(cur + 1) % avail.length] || FILTERS[0];
      return actions.selectFilterById(nextF.id);
    },
    lockActiveFrame: () => {
      const s = rt.current;
      if (!s.activeFrame) return;
      if (isLdrGuest()) {
        const payload = serializeFrame(s.activeFrame, 0);
        s.activeFrame = null;
        sendGuestFrameEvent('GUEST_FRAME_LOCK', { frame: payload });
        sysRef.current.audio?.playLockComplete();
        syncHud();
        return;
      }
      const maxF = getEffectiveMaxFrames();
      if (s.frames.length < maxF) {
        s.frames.push({ ...s.activeFrame, snapshotCanvas: null });
        s.activeFrame = null;
        sysRef.current.audio?.playLockComplete();
        if (s.boothMode === 'freeform' && s.phase === 'IDLE') {
          s.phase = 'BG_COUNTDOWN';
          s.countdownTimerMs = configRef.current.countdownSec * 1000;
          s.lastCountdownTick = configRef.current.countdownSec + 1;
          startRecapRecording();
        }
        syncHud();
      }
    },
    undoLastFrame: () => {
      const s = rt.current;
      if (isLdrGuest()) {
        if (s.activeFrame) {
          s.activeFrame = null;
          sendGuestFrameEvent('GUEST_FRAME_CANCEL');
        } else {
          sendGuestFrameEvent('GUEST_FRAME_UNDO');
        }
        syncHud();
        return;
      }
      if (s.activeFrame) {
        s.activeFrame = null;
      } else if (s.frames.length > 0) {
        s.frames.pop();
      }
      sysRef.current.audio?.playClick();
      syncHud();
    },
    uploadPhotosToSlots: async (fileList) => {
      const files = Array.from(fileList || []).filter((f) => f && f.type?.startsWith('image/'));
      if (files.length === 0) return;

      const s = rt.current;
      try {
        // Jika sedang di mode Gestur Udara tanpa bingkai, pindah otomatis ke mode Bingkai Live agar langsung masuk ke bingkai!
        if (s.boothMode === 'freeform') {
          s.boothMode = 'frame';
          s.phase = 'IDLE';
          s.liveFrameBaseKey = '';
        }

        const base = ensureLiveFrameBase();
        const totalSlots = Math.max(1, base.slots.length);
        const loadedCanvases = [];
        for (const f of files.slice(0, totalSlots)) {
          const c = await loadImageFileToCanvas(f, 1600);
          loadedCanvases.push(c);
        }

        const filter = currentFilter();
        const applyFilterToCanvas = (src) => {
          if (!filter || filter.id === 'xp-classic') return src;
          const out = document.createElement('canvas');
          out.width = src.width;
          out.height = src.height;
          renderFilteredViewport(out.getContext('2d'), src, 0, 0, out.width, out.height, filter, 0);
          return out;
        };

        if (loadedCanvases.length === 1) {
          const idx = Math.max(0, Math.min(totalSlots - 1, s.activeSlotIdx));
          s.liveSlotPhotos[idx] = applyFilterToCanvas(loadedCanvases[0]);
          let nextEmpty = -1;
          for (let step = 1; step <= totalSlots; step += 1) {
            const cand = (idx + step) % totalSlots;
            if (!s.liveSlotPhotos[cand]) {
              nextEmpty = cand;
              break;
            }
          }
          if (nextEmpty >= 0) {
            s.activeSlotIdx = nextEmpty;
            s.liveZoomMode = 'focus';
          } else {
            s.liveZoomMode = totalSlots > 1 ? 'overview' : 'focus';
          }
          showToast(`Foto berhasil dimasukkan ke Slot #${idx + 1}!`);
        } else {
          const startIdx = loadedCanvases.length >= totalSlots ? 0 : Math.max(0, s.activeSlotIdx);
          loadedCanvases.forEach((cnv, offset) => {
            const slotIdx = (startIdx + offset) % totalSlots;
            s.liveSlotPhotos[slotIdx] = applyFilterToCanvas(cnv);
          });
          const firstEmpty = s.liveSlotPhotos.findIndex((p) => !p);
          if (firstEmpty >= 0) {
            s.activeSlotIdx = firstEmpty;
            s.liveZoomMode = 'focus';
          } else {
            s.liveZoomMode = totalSlots > 1 ? 'overview' : 'focus';
          }
          showToast(`${loadedCanvases.length} foto berhasil dimasukkan ke bingkai!`);
        }

        if (s.boothMode === 'strip') {
          s.stripPhotos = [...s.liveSlotPhotos];
        }
        sysRef.current.audio?.playLockComplete?.();
        syncHud();
      } catch (err) {
        showToast(err?.message || 'Gagal memuat foto yang diunggah.');
      }
    },
    uploadCustomBackground: async (file) => {
      if (!file) return;
      try {
        const bgCanvas = await loadImageFileToCanvas(file, 1920);
        rt.current.customBgCanvas = bgCanvas;
        rt.current.customBgRev += 1;
        rt.current.liveFrameBaseKey = '';

        // Buat thumbnail kecil untuk indikator UI
        const thumb = document.createElement('canvas');
        thumb.width = 96;
        thumb.height = 96;
        const tCtx = thumb.getContext('2d');
        const sr = bgCanvas.width / bgCanvas.height;
        let sx = 0; let sy = 0; let sw = bgCanvas.width; let sh = bgCanvas.height;
        if (sr > 1) { sw = bgCanvas.height; sx = (bgCanvas.width - sw) * 0.5; }
        else { sh = bgCanvas.width; sy = (bgCanvas.height - sh) * 0.5; }
        tCtx.drawImage(bgCanvas, sx, sy, sw, sh, 0, 0, 96, 96);
        setCustomBgPreviewUrl(thumb.toDataURL('image/jpeg', 0.8));

        if (rt.current.boothMode === 'frame' || rt.current.boothMode === 'strip') {
          ensureLiveFrameBase(false);
        }

        // Jika Result Viewer sedang terbuka, langsung perbarui hasil foto dengan latar baru
        const raw = rt.current.rawCompositeCanvas;
        if (raw && resultState.imageDataUrl) {
          const isPro = Boolean(sysRef.current.pro?.isProActive());
          const { targetWidth, targetHeight } = getOutputSizeOptions();
          const nextCanvas = buildFinalPrintCanvas(raw, configRef.current, resultState.layout, {
            isPro,
            customFrameConfig: customFrameConfigRef.current,
            customBgImage: bgCanvas,
            targetWidth,
            targetHeight
          });
          setResultState((prev) => ({
            ...prev,
            imageDataUrl: nextCanvas.toDataURL('image/png'),
            cloudQrUrl: '',
            cloudShareUrl: '',
            cloudStatusText: ''
          }));
        }

        sysRef.current.audio?.playLockComplete?.();
        showToast('Foto latar belakang berhasil diterapkan!');
        syncHud();
      } catch (err) {
        showToast(err?.message || 'Gagal memuat foto latar belakang.');
      }
    },
    clearCustomBackground: () => {
      rt.current.customBgCanvas = null;
      rt.current.customBgRev += 1;
      rt.current.liveFrameBaseKey = '';
      setCustomBgPreviewUrl('');

      if (rt.current.boothMode === 'frame' || rt.current.boothMode === 'strip') {
        ensureLiveFrameBase(false);
      }

      const raw = rt.current.rawCompositeCanvas;
      if (raw && resultState.imageDataUrl) {
        const isPro = Boolean(sysRef.current.pro?.isProActive());
        const { targetWidth, targetHeight } = getOutputSizeOptions();
        const nextCanvas = buildFinalPrintCanvas(raw, configRef.current, resultState.layout, {
          isPro,
          customFrameConfig: customFrameConfigRef.current,
          customBgImage: null,
          targetWidth,
          targetHeight
        });
        setResultState((prev) => ({
          ...prev,
          imageDataUrl: nextCanvas.toDataURL('image/png'),
          cloudQrUrl: '',
          cloudShareUrl: '',
          cloudStatusText: ''
        }));
      }

      sysRef.current.audio?.playClick?.();
      showToast('Latar belakang dikembalikan ke desain bawaan bingkai.');
      syncHud();
    },
    resetSession: () => {
      const s = rt.current;
      if (isLdrGuest()) {
        s.activeFrame = null;
        sendGuestFrameEvent('GUEST_FRAME_CANCEL');
        syncHud();
        return;
      }
      s.phase = 'IDLE';
      s.frames = [];
      s.activeFrame = null;
      s.stripPhotos = [];
      s.liveSlotPhotos = [];
      s.activeSlotIdx = 0;
      s.liveZoomMode = 'focus';
      s.backgroundCanvas = null;
      s.shootingFrameIdx = -1;
      s.countdownTimerMs = 0;
      s.lastCountdownTick = 99;
      s.flashAlpha = 0;
      s.remoteActiveFrames = {};
      s.lastHudKey = '';
      if (s.boothMode === 'frame' || s.boothMode === 'strip') {
        ensureLiveFrameBase(true);
      }
      abortRecapRecording();
      syncHud();
    },
    triggerShootNow: () => {
      const s = rt.current;
      if (isLdrGuest()) {
        sendGuestFrameEvent('GUEST_SHOOT_NOW');
        return;
      }
      if (
        s.phase === 'BG_COUNTDOWN' ||
        s.phase === 'FRAME_COUNTDOWN' ||
        s.phase === 'STRIP_COUNTDOWN' ||
        s.phase === 'SLOT_COUNTDOWN'
      ) {
        s.countdownTimerMs = 120;
        return;
      }
      if (s.boothMode === 'frame' || s.boothMode === 'strip') {
        ensureLiveFrameBase();
        s.liveZoomMode = 'focus';
        s.phase = 'SLOT_COUNTDOWN';
        s.countdownTimerMs = Math.max(1200, configRef.current.countdownSec * 1000);
        s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
        startRecapRecording();
        syncHud();
        return;
      }
      if (s.frames.length === 0 && !s.activeFrame) {
        showToast('Buat minimal 1 bingkai terlebih dahulu (seret di kamera atau bentuk ◇).');
        return;
      }
      if (s.activeFrame && s.frames.length < getEffectiveMaxFrames()) {
        s.frames.push({ ...s.activeFrame, snapshotCanvas: null });
        s.activeFrame = null;
      }
      s.phase = 'BG_COUNTDOWN';
      s.countdownTimerMs = Math.min(configRef.current.countdownSec * 1000, 1800);
      s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
      startRecapRecording();
      syncHud();
    },
    openStickerStudio: () => {
      if (!rt.current.rawCompositeCanvas) return;
      const { targetWidth, targetHeight } = getOutputSizeOptions();
      sysRef.current.stickerEditor?.open({
        rawComposite: rt.current.rawCompositeCanvas,
        config: configRef.current,
        layout: resultState.layout,
        customFrameConfig: customFrameConfigRef.current,
        customBgImage: rt.current.customBgCanvas || null,
        targetWidth,
        targetHeight
      });
    },
    changeResultLayout: (layout) => {
      const raw = rt.current.rawCompositeCanvas;
      if (!raw) return false;
      const isPro = Boolean(sysRef.current.pro?.isProActive());
      if (
        isCustomBlankTemplate(layout) &&
        !sysRef.current.pro?.requirePro(
          'Bingkai Kosongan Kustom (bebas edit ukuran, warna, desain & emote) khusus Kandra Pro (24 Jam).'
        )
      ) {
        return false;
      }
      const { targetWidth, targetHeight } = getOutputSizeOptions();
      const nextCanvas = buildFinalPrintCanvas(raw, configRef.current, layout, {
        isPro,
        customFrameConfig: customFrameConfigRef.current,
        customBgImage: rt.current.customBgCanvas || null,
        targetWidth,
        targetHeight
      });
      const dataUrl = nextCanvas.toDataURL('image/png');
      setResultState((prev) => ({
        ...prev,
        layout,
        imageDataUrl: dataUrl,
        cloudQrUrl: '',
        cloudShareUrl: '',
        cloudStatusText: ''
      }));
      return true;
    },
    generateCloudQr: async () => {
      if (!resultState.imageDataUrl) return;
      setResultState((prev) => ({
        ...prev,
        isUploadingCloud: true,
        cloudStatusText: 'Mengunggah foto ke Cloudinary...'
      }));
      try {
        const res = await uploadPhotoToCloudinary(resultState.imageDataUrl);
        const shareUrl = extractCloudShareUrl(res);
        if (!shareUrl) {
          setResultState((prev) => ({
            ...prev,
            isUploadingCloud: false,
            cloudStatusText: res?.reason || 'Cloudinary belum dikonfigurasi (.env).'
          }));
          return;
        }
        const qr = await QRCode.toDataURL(shareUrl, { width: 180, margin: 1 });
        setResultState((prev) => ({
          ...prev,
          isUploadingCloud: false,
          cloudQrUrl: qr,
          cloudShareUrl: shareUrl,
          cloudStatusText: 'Scan QR di HP untuk menyimpan foto resolusi penuh!'
        }));
      } catch (err) {
        setResultState((prev) => ({
          ...prev,
          isUploadingCloud: false,
          cloudStatusText: `Gagal unggah: ${err.message}`
        }));
      }
    },
    openGalleryItem: (item) => {
      setResultState({
        imageDataUrl: item.dataUrl,
        recapUrl: item.recapUrl || '',
        recapExt: item.recapExt || 'webm',
        layout: 'xp-viewer',
        isStrip: false,
        filterUsed: item.filterName || 'XP Classic',
        cloudQrUrl: '',
        cloudShareUrl: '',
        isUploadingCloud: false,
        cloudStatusText: ''
      });
      setModals((prev) => ({ ...prev, gallery: false, result: true }));
    },
    triggerPrint: (url) => {
      const target = url || resultState.imageDataUrl;
      if (!target) return;
      setPrintUrl(target);
      window.setTimeout(() => window.print(), 120);
    },
    createLdrRoom: async () => {
      await ensureCameraStarted();
      const cam = sysRef.current.camera;
      const stream = cam?.stream || stageCanvasRef.current?.captureStream?.(30);
      sysRef.current.ldr?.createRoom(stream, () => stageCanvasRef.current?.captureStream?.(25));
      focusWindow('booth');
    },
    joinLdrRoom: async (code) => {
      await ensureCameraStarted();
      const cam = sysRef.current.camera;
      const stream = cam?.stream || stageCanvasRef.current?.captureStream?.(30);
      sysRef.current.ldr?.joinRoom(code, stream);
      focusWindow('booth');
    },
    startSoloTest: async (n = 2) => {
      if (n > 2 && !sysRef.current.pro?.requirePro('Simulasi Squad 3–6 kamera khusus Kandra Pro.')) {
        return;
      }
      await ensureCameraStarted();
      sysRef.current.ldr?.startSoloTest(n);
      setLdrState((prev) => ({ ...prev, soloTestCount: n, isActive: true }));
      focusWindow('booth');
      syncHud();
    },
    setLdrLayout: (layout) => {
      if (isProLdrLayout(layout) && !sysRef.current.pro?.requirePro(`Layout "${layout}" khusus Kandra Pro.`)) {
        return;
      }
      sysRef.current.ldr?.setLayout(layout);
      setLdrState((prev) => ({ ...prev, layout }));
      broadcastSlotsFromHost();
    },
    disconnectLdr: () => {
      sysRef.current.ldr?.disconnect();
    },
    updateConfig: (partial) => {
      const next = { ...configRef.current, ...partial };
      setConfig(next);
      saveConfig(next);
      sysRef.current.audio?.setMasterVolume(next.masterVolume);
      sysRef.current.audio?.setMuted(next.isMuted);
      sysRef.current.musicPlayer?.setVolume(next.masterVolume);
      sysRef.current.musicPlayer?.setMuted(next.isMuted);
      sysRef.current.gesture?.init({
        gestureConfidence: next.gestureConfidence,
        pinchSensitivity: next.pinchSensitivity
      });
      syncHud();
    },
    resetConfig: () => {
      const fresh = resetStoredConfig();
      setConfig(fresh);
      sysRef.current.audio?.setMasterVolume(fresh.masterVolume);
      sysRef.current.audio?.setMuted(fresh.isMuted);
      sysRef.current.musicPlayer?.setVolume(fresh.masterVolume);
      sysRef.current.musicPlayer?.setMuted(fresh.isMuted);
      syncHud();
    },
    openProModal: (reason = '') => sysRef.current.pro?.openModal(reason),
    closeProModal: () => sysRef.current.pro?.closeModal(),
    proOpenSaweria: async () => {
      const pro = sysRef.current.pro;
      if (!pro) return;
      try {
        await navigator.clipboard.writeText(pro.sessionCode);
        pro._setStatus(`Kode ${pro.sessionCode} tersalin! Tempel di kolom Pesan Dukungan Trakteer (min. Rp5.000).`, 'ok');
      } catch {
        pro._setStatus(`Ketik kode ${pro.sessionCode} di kolom Pesan Dukungan Trakteer (min. Rp5.000).`);
      }
      pro._startRealtimeWatch(pro.sessionCode);
      window.open(TRAKTEER_TIP_URL, '_blank', 'noopener');
    },
    proCheckPayment: () => sysRef.current.pro?.checkCodeOnce(sysRef.current.pro.sessionCode),
    proClaimCode: (code) => sysRef.current.pro?.checkCodeOnce(code),
    proClaimPromo: (code) => sysRef.current.pro?.claimPromoCode(code),
    submitComment: async ({ name, message }) => {
      const cleanName = (name || '').trim();
      const cleanMsg = (message || '').trim();
      if (!cleanName || !cleanMsg) {
        return { ok: false, error: 'Nama dan pesan komentar wajib diisi terlebih dahulu.' };
      }
      await addGuestbookComment({
        name: cleanName,
        filterUsed: currentFilter().name,
        message: cleanMsg
      });
      const res = await fetchGuestbookComments();
      setCommentsState({
        items: res?.items || [],
        loading: false,
        source: res?.source || 'local'
      });
      sysRef.current.audio?.playClick();
      return { ok: true };
    },
    togglePlay: () => sysRef.current.musicPlayer?.toggle(),
    nextTrack: () => sysRef.current.musicPlayer?.next(),
    prevTrack: () => sysRef.current.musicPlayer?.prev(),
    setVolume: (vol) => {
      const v = Math.max(0, Math.min(1, Number(vol)));
      actions.updateConfig({ masterVolume: v, isMuted: false });
    },
    toggleMute: () => {
      actions.updateConfig({ isMuted: !configRef.current.isMuted });
    },
    onStagePointerDown: (ev) => {
      const canvas = stageCanvasRef.current;
      if (!canvas) return;
      const s = rt.current;
      const activePhase = isLdrGuest() ? s.remoteHud?.phase || 'IDLE' : s.phase;
      if (
        activePhase === 'FRAME_COUNTDOWN' ||
        activePhase === 'STRIP_COUNTDOWN' ||
        activePhase === 'SLOT_COUNTDOWN' ||
        activePhase === 'RESULT'
      ) {
        return;
      }

      const rect = canvas.getBoundingClientRect();
      const stageRatio = STAGE_W / STAGE_H;
      const rectRatio = rect.width / rect.height;
      let drawW = rect.width;
      let drawH = rect.height;
      let ox = 0;
      let oy = 0;
      if (rectRatio > stageRatio) {
        drawW = rect.height * stageRatio;
        ox = (rect.width - drawW) * 0.5;
      } else {
        drawH = rect.width / stageRatio;
        oy = (rect.height - drawH) * 0.5;
      }
      const rawPt = {
        x: ((ev.clientX - rect.left - ox) * STAGE_W) / drawW,
        y: ((ev.clientY - rect.top - oy) * STAGE_H) / drawH
      };

      // Mode Bingkai Live / Strip Live: klik langsung kotak slot mana saja di bingkai untuk pindah & auto-zoom!
      if (!isLdrGuest() && (getEffectiveBoothMode() === 'frame' || getEffectiveBoothMode() === 'strip')) {
        if (s.lastLiveTransform) {
          const hitIdx = s.lastLiveTransform.hitTestSlot(rawPt.x, rawPt.y);
          if (hitIdx >= 0) {
            s.activeSlotIdx = hitIdx;
            s.liveZoomMode = 'focus';
            sysRef.current.audio?.playClick();
            syncHud();
          }
        }
        return;
      }

      const curCount = isLdrGuest() ? Number(s.remoteHud?.customFrameCount || 0) : s.frames.length;
      const maxF = getEffectiveMaxFrames();
      if (curCount >= maxF && !s.activeFrame) return;
      if (
        getEffectiveBoothMode() === 'strip' &&
        (rawPt.x < STRIP_CAM_RECT.x ||
          rawPt.x > STRIP_CAM_RECT.x + STRIP_CAM_RECT.w ||
          rawPt.y < STRIP_CAM_RECT.y ||
          rawPt.y > STRIP_CAM_RECT.y + STRIP_CAM_RECT.h)
      ) {
        return;
      }

      const clamp = getActiveClampRect();
      const pt = {
        x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, rawPt.x)),
        y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, rawPt.y))
      };

      if (s.activeFrame) {
        const corners = getFrameCorners(s.activeFrame);
        for (let i = 0; i < 4; i += 1) {
          if (Math.hypot(pt.x - corners[i].x, pt.y - corners[i].y) <= 28) {
            s.dragCornerIdx = i;
            return;
          }
        }
        if (pointInPolygon(pt, corners)) {
          s.isMovingFrame = true;
          s.dragStart = pt;
          s.dragOriginCorners = corners.map((p) => ({ ...p }));
          return;
        }
      }

      if (curCount >= maxF) return;
      s.isMouseDragging = true;
      s.dragStart = pt;
      const filter = currentFilter();
      s.activeFrame = {
        x: pt.x,
        y: pt.y,
        width: 180,
        height: 130,
        angle: 0,
        corners: makeRectCorners(pt.x, pt.y, 180, 130),
        filterId: filter.id,
        ownerId: CLIENT_ID,
        ownerLabel: 'KAMU'
      };
      if (isLdrGuest()) {
        sendGuestFrameEvent('GUEST_FRAME_SPAWN', { frame: serializeFrame(s.activeFrame, 0) });
      }
      sysRef.current.audio?.playClick();
      syncHud();
    },
    onStagePointerMove: (ev) => {
      const s = rt.current;
      const canvas = stageCanvasRef.current;
      if (!s.activeFrame || !canvas) return;
      const rect = canvas.getBoundingClientRect();
      const stageRatio = STAGE_W / STAGE_H;
      const rectRatio = rect.width / rect.height;
      let drawW = rect.width;
      let drawH = rect.height;
      let ox = 0;
      let oy = 0;
      if (rectRatio > stageRatio) {
        drawW = rect.height * stageRatio;
        ox = (rect.width - drawW) * 0.5;
      } else {
        drawH = rect.width / stageRatio;
        oy = (rect.height - drawH) * 0.5;
      }
      const rawPt = {
        x: ((ev.clientX - rect.left - ox) * STAGE_W) / drawW,
        y: ((ev.clientY - rect.top - oy) * STAGE_H) / drawH
      };
      const clamp = getActiveClampRect();
      const pt = {
        x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, rawPt.x)),
        y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, rawPt.y))
      };

      let changed = false;
      if (s.dragCornerIdx >= 0) {
        s.activeFrame.corners[s.dragCornerIdx] = pt;
        Object.assign(s.activeFrame, normalizeCornerRect(s.activeFrame.corners));
        changed = true;
      } else if (s.isMovingFrame && s.dragOriginCorners) {
        const dx = pt.x - s.dragStart.x;
        const dy = pt.y - s.dragStart.y;
        s.activeFrame.corners = s.dragOriginCorners.map((c) => ({
          x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, c.x + dx)),
          y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, c.y + dy))
        }));
        Object.assign(s.activeFrame, normalizeCornerRect(s.activeFrame.corners));
        changed = true;
      } else if (s.isMouseDragging) {
        const x0 = Math.min(s.dragStart.x, pt.x);
        const x1 = Math.max(s.dragStart.x, pt.x);
        const y0 = Math.min(s.dragStart.y, pt.y);
        const y1 = Math.max(s.dragStart.y, pt.y);
        const w = Math.max(150, Math.min(clamp.w, x1 - x0));
        const h = Math.max(130, Math.min(clamp.h, y1 - y0));
        const cx = (s.dragStart.x + pt.x) * 0.5;
        const cy = (s.dragStart.y + pt.y) * 0.5;
        s.activeFrame.corners = makeRectCorners(cx, cy, w, h);
        Object.assign(s.activeFrame, normalizeCornerRect(s.activeFrame.corners));
        changed = true;
      }

      if (changed && isLdrGuest()) {
        const now = performance.now();
        if (now - s.lastGuestSyncAt >= 35) {
          s.lastGuestSyncAt = now;
          sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(s.activeFrame, 0) });
        }
      }
    },
    onStagePointerUp: () => {
      const s = rt.current;
      const wasEditing = s.dragCornerIdx >= 0 || s.isMovingFrame || s.isMouseDragging;
      s.dragCornerIdx = -1;
      s.isMovingFrame = false;
      s.dragOriginCorners = null;
      if (s.isMouseDragging) {
        s.isMouseDragging = false;
        if (s.activeFrame && s.activeFrame.width < 155 && s.activeFrame.height < 135) {
          s.activeFrame.corners = makeRectCorners(s.activeFrame.x, s.activeFrame.y, 280, 200);
          Object.assign(s.activeFrame, normalizeCornerRect(s.activeFrame.corners));
        }
      }
      if (wasEditing && isLdrGuest() && s.activeFrame) {
        sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(s.activeFrame, 0) });
      }
    },
    onStageWheel: (ev) => {
      const s = rt.current;
      if (!s.activeFrame) return;
      ev.preventDefault();
      const clamp = getActiveClampRect();
      const delta = ev.deltaY > 0 ? 0.06 : -0.06;
      const cos = Math.cos(delta);
      const sin = Math.sin(delta);
      const cx = s.activeFrame.x;
      const cy = s.activeFrame.y;
      s.activeFrame.corners = s.activeFrame.corners.map((p) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        return {
          x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, cx + dx * cos - dy * sin)),
          y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, cy + dx * sin + dy * cos))
        };
      });
      Object.assign(s.activeFrame, normalizeCornerRect(s.activeFrame.corners));
      if (isLdrGuest()) {
        sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(s.activeFrame, 0) });
      }
    }
  };

  // Global keyboard shortcuts & pointerup release when dragging frame outside canvas
  useEffect(() => {
    const onPointerUp = () => actions.onStagePointerUp();
    const onKey = (ev) => {
      const b = windowsRef.current.booth;
      if (!b?.open || b?.minimized) return;
      const tag = ev.target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const key = ev.key.toLowerCase();
      if (key === 'f') actions.cycleFilter();
      if (key === 'l') actions.lockActiveFrame();
      if (key === 'enter') {
        if (rt.current.boothMode === 'frame' || rt.current.boothMode === 'strip') {
          actions.finalizeLiveFrameSession();
        } else {
          actions.lockActiveFrame();
        }
      }
      if (key === 'z' || key === 'escape') actions.undoLastFrame();
      if (key === 'r') actions.resetSession();
      if (key >= '1' && key <= '6' && (rt.current.boothMode === 'frame' || rt.current.boothMode === 'strip')) {
        actions.selectActiveSlot(Number(key) - 1);
      }
      if (ev.code === 'Space') {
        ev.preventDefault();
        actions.triggerShootNow();
      }
    };
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKey);
    };
  });

  return {
    refs: { stageCanvasRef, webcamVideoRef, remoteVideoRef, visualizerCanvasRef },
    BRAND_INFO,
    bootState,
    windows,
    modals,
    startMenuOpen,
    volumeOpen,
    toastMsg,
    printUrl,
    config,
    proState,
    hud,
    playerState,
    ldrState,
    saweriaQrUrl,
    resultState,
    galleryItems,
    commentsState,
    customFrameConfig,
    frameOutputSize,
    customBgPreviewUrl,
    rawCompositeCanvas: rt.current.rawCompositeCanvas,
    actions
  };
}
