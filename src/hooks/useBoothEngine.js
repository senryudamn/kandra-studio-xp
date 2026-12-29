import { useCallback, useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  BRAND_INFO,
  DEFAULT_CONFIG,
  UI_THEMES,
  loadConfig,
  resetConfig as resetStoredConfig,
  saveConfig
} from '../modules/config.js';
import { getLanguageMeta, normalizeLanguage } from '../modules/i18n.js';
import {
  FILTERS,
  getFilterById,
  getFrameCorners,
  renderFilteredViewport
} from '../modules/filters.js';
import {
  STUDIO_LOOK_PRESETS,
  getLookPresetById,
  rollRandomLook as pickRandomLookPreset
} from '../modules/presetsCatalog.js';
import { CameraManager } from '../modules/camera.js';
import { VirtualBackgroundEngine } from '../modules/virtualBackground.js';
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
  FrameCameraFocus,
  compositeSlotWithAirFrames,
  normCornersToRect,
  rectCornersToNorm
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
import { hasUnseenRelease, markReleaseSeen } from '../modules/whatsNew.js';
import { parseSpotifyUrl } from '../modules/spotifyQr.js';
import {
  getActiveEventForDate,
  isTemplateAvailableForDate,
  isThemeUnlockedForDate,
  resolveAutoEventTheme
} from '../modules/eventCalendar.js';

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
    statusText: `Menyiapkan Kandra Studio XP & ${FILTERS.length} filter retro...`
  });

  const [windows, setWindows] = useState(() => ({
    about: { open: false, minimized: false, z: 24 },
    player: { open: false, minimized: false, z: 26 },
    comments: { open: false, minimized: false, z: 22 },
    reels: { open: false, minimized: false, z: 23 },
    calendar: { open: false, minimized: false, z: 25 },
    booth: { open: true, minimized: false, z: 34 }
  }));
  const [activeEvent, setActiveEvent] = useState(() => getActiveEventForDate(new Date()));
  const windowsRef = useRef(windows);
  windowsRef.current = windows;

  const [modals, setModals] = useState({
    result: false,
    reelThankYou: false,
    ldr: false,
    setup: false,
    support: false,
    gallery: false,
    filterPicker: false,
    framePicker: false,
    lookGallery: false,
    manual: false,
    customFrameBuilder: false,
    whatsNew: false
  });
  const modalsRef = useRef(modals);
  modalsRef.current = modals;
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [volumeOpen, setVolumeOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [languageMenuOpen, setLanguageMenuOpen] = useState(false);
  const startMenuOpenRef = useRef(startMenuOpen);
  startMenuOpenRef.current = startMenuOpen;
  const volumeOpenRef = useRef(volumeOpen);
  volumeOpenRef.current = volumeOpen;
  const themeMenuOpenRef = useRef(themeMenuOpen);
  themeMenuOpenRef.current = themeMenuOpen;
  const languageMenuOpenRef = useRef(languageMenuOpen);
  languageMenuOpenRef.current = languageMenuOpen;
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
  const proOpenRef = useRef(proState.isOpen);
  proOpenRef.current = proState.isOpen;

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
  const [virtualBgState, setVirtualBgState] = useState({
    status: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
    blurActive: false
  });

  const [hud, setHud] = useState({
    statusBadge: 'IDLE',
    prompt: 'Pilih bingkai lalu klik Foto [Space] — klik kotak slot mana saja untuk pindah & zoom fokus!',
    baseFilterName: FILTERS[0].name,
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
    cameraFacing: config.cameraFacing === 'environment' ? 'environment' : 'user',
    isLdrActive: false,
    isLdrGuest: false,
    fps: 0,
    liveFrameMode: true,
    liveZoomMode: 'focus', // 'focus' | 'overview'
    activeSlotIdx: 0,
    slotCount: 1,
    slotFilledFlags: [false],
    filledSlotCount: 0,
    activeSlotAirCount: 0,
    filterLocked: false,
    inspectMode: 'normal',
    activeLookId: ''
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
    slotAirFrames: [],
    slotBgCanvas: null,
    pointerDownOrigin: null,
    liveFrameBase: null,
    liveFrameBaseKey: '',
    lastLiveTransform: null,
    frameCameraFocus: new FrameCameraFocus(),
    customBuilderTargetId: CUSTOM_BLANK_FRAME_ID,
    customBgCanvas: null,
    customBgRev: 0,
    inputMode: 'gesture',
    filterIndex: 0,
    airFrameFilterIndex: 1,
    filterLocked: false,
    inspectMode: 'normal',
    activeLookId: '',
    lastFilterLockToastAt: 0,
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
  const actionsRef = useRef({});

  const sysRef = useRef({
    audio: null,
    camera: null,
    gesture: null,
    musicPlayer: null,
    pro: null,
    ldr: null,
    stickerEditor: null,
    virtualBg: null
  });

  const showToast = useCallback((text) => {
    setToastMsg(text);
    if (rt.current.lastToastTimer) window.clearTimeout(rt.current.lastToastTimer);
    rt.current.lastToastTimer = window.setTimeout(() => setToastMsg(''), 3200);
  }, []);

  const currentFilter = useCallback(() => FILTERS[rt.current.filterIndex] || FILTERS[0], []);

  const pickInitialAirFrameFilter = useCallback(() => {
    const s = rt.current;
    let idx = Number.isInteger(s.airFrameFilterIndex) ? s.airFrameFilterIndex : 1;
    if (idx === s.filterIndex || idx < 0 || idx >= FILTERS.length) {
      idx = (s.filterIndex + 1) % FILTERS.length;
    }
    s.airFrameFilterIndex = idx;
    return FILTERS[idx] || FILTERS[0];
  }, []);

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
      const spotifyKey = `${configRef.current.spotifySong?.url || ''}|${configRef.current.spotifySong?.title || ''}`;
      const key = `${mode}|${templateId}|${s.stripCols}x${s.stripRows}|${isPro ? 'pro' : 'free'}|${configRef.current.showWatermark !== false}|${customKey}|${spotifyKey}`;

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

      if (forceResetPhotos || s.slotAirFrames.length !== slotLen || prevTemplate !== templateId) {
        s.slotAirFrames = Array.from({ length: slotLen }, () => []);
        s.activeFrame = null;
        s.slotBgCanvas = null;
      }

      s.liveFrameBase = base;
      s.liveFrameBaseKey = key;
      return base;
    },
    [getActiveLiveTemplateId, getEffectiveBoothMode]
  );

  const getActiveSlotScreenRect = useCallback(() => {
    const s = rt.current;
    const base = s.liveFrameBase;
    const tr = s.lastLiveTransform;
    const sl = base?.slots?.[s.activeSlotIdx];
    if (sl && tr) {
      return {
        x: tr.drawX + sl.x * tr.scale,
        y: tr.drawY + sl.y * tr.scale,
        w: Math.max(80, sl.w * tr.scale),
        h: Math.max(80, sl.h * tr.scale)
      };
    }
    return { x: 260, y: 70, w: 760, h: 500 };
  }, []);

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

      const liveFrameMode = !guest;
      const liveSlotsCount = Math.max(1, s.liveFrameBase?.slots?.length || (mode === 'strip' ? totalStrip : 1));
      const slotFilledFlags = Array.from({ length: liveSlotsCount }, (_, i) => Boolean(s.liveSlotPhotos[i]));
      const filledSlotCount = slotFilledFlags.filter(Boolean).length;
      const safeActiveSlot = Math.max(0, Math.min(liveSlotsCount - 1, s.activeSlotIdx || 0));
      const activeAirList = Array.isArray(s.slotAirFrames[safeActiveSlot]) ? s.slotAirFrames[safeActiveSlot] : [];
      const activeSlotAirCount = activeAirList.length;

      let badge = `${camera?.isDemoMode ? 'DEMO CAM' : 'WEBCAM LIVE'}${proTag}`;
      const isCompactTouch = typeof window !== 'undefined' && window.innerWidth < 640;
      let prompt =
        activeSlotAirCount > 0
          ? isCompactTouch
            ? `Slot #${safeActiveSlot + 1} punya ${activeSlotAirCount} bingkai udara ◇ • Tap Foto untuk mulai!`
            : `Slot #${safeActiveSlot + 1} punya ${activeSlotAirCount} bingkai udara ◇ • Bentuk ◇ untuk tambah, [Z] hapus, atau [Space] / 🖐️ mulai foto!`
          : filledSlotCount >= liveSlotsCount
            ? isCompactTouch
              ? `Semua ${liveSlotsCount} foto terisi! Tap slot untuk ulang atau ketuk Selesai.`
              : `Semua ${liveSlotsCount} foto terisi! Klik slot untuk foto ulang / buat bingkai ◇, atau klik Selesai [Enter].`
            : isCompactTouch
              ? `Fokus FOTO #${safeActiveSlot + 1}/${liveSlotsCount} • Seret di slot buat bingkai ◇ atau tap Foto!`
              : `Fokus FOTO #${safeActiveSlot + 1}/${liveSlotsCount} • Bentuk wajik ◇ / seret di slot buat bingkai udara, atau [Space] / 🖐️ langsung foto!`;

      let frameCount = filledSlotCount;
      let maxFrames = liveSlotsCount;
      let isShooting =
        s.phase === 'SLOT_COUNTDOWN' ||
        s.phase === 'SLOT_BG_COUNTDOWN' ||
        s.phase === 'SLOT_FRAME_COUNTDOWN' ||
        s.phase === 'FRAME_COUNTDOWN' ||
        s.phase === 'STRIP_COUNTDOWN';
      const baseFilterName = fNow.name;
      const activeAirFilterIdx = s.activeFrame
        ? Math.max(0, FILTERS.findIndex((f) => f.id === s.activeFrame.filterId))
        : s.filterIndex;
      let filterName = s.activeFrame ? getFilterById(s.activeFrame.filterId).name : baseFilterName;

      if (guest) {
        const rh = s.remoteHud;
        isShooting =
          rh?.phase === 'SLOT_COUNTDOWN' ||
          rh?.phase === 'SLOT_BG_COUNTDOWN' ||
          rh?.phase === 'SLOT_FRAME_COUNTDOWN' ||
          rh?.phase === 'FRAME_COUNTDOWN' ||
          rh?.phase === 'STRIP_COUNTDOWN';
        badge = rh?.badge || 'LDR GUEST • LIVE';
        frameCount = rh?.frameCount ?? 0;
        maxFrames = rh?.maxFrames ?? configRef.current.maxFrames;
        filterName = s.activeFrame ? getFilterById(s.activeFrame.filterId).name : rh?.filterName || fNow.name;
        prompt = s.activeFrame
          ? isCompactTouch
            ? 'Bingkai udara aktif! Geser 4 sudut, ganti filter, atau ketuk Kunci ◇.'
            : 'Bingkai udara aktif! Geser 4 sudut jari • Jepit [F] ganti filter • Tahan [L] untuk kunci.'
          : rh?.prompt ||
            (isCompactTouch
              ? 'Terhubung ke Room LDR! Tap Foto untuk jepret bareng.'
              : 'Terhubung ke Room LDR! Bentuk ◇ buat bingkai udara, atau tahan 🖐️ / [Space] untuk jepret.');
      } else if (s.phase === 'SLOT_COUNTDOWN') {
        badge = `FOTO #${safeActiveSlot + 1}/${liveSlotsCount}`;
        prompt = `Siap pose di FOTO #${safeActiveSlot + 1} (${Math.ceil(s.countdownTimerMs / 1000)}d) • Filter: ${fNow.name}`;
      } else if (s.phase === 'SLOT_BG_COUNTDOWN') {
        badge = `LATAR #${safeActiveSlot + 1}`;
        prompt = `Pose LATAR BELAKANG Slot #${safeActiveSlot + 1} (${Math.ceil(s.countdownTimerMs / 1000)}d) sebelum masuk ke ${activeSlotAirCount} bingkai ◇!`;
      } else if (s.phase === 'SLOT_FRAME_COUNTDOWN') {
        const curAf = activeAirList[s.shootingFrameIdx];
        const afName = curAf ? getFilterById(curAf.filterId).name : fNow.name;
        badge = `BINGKAI #${s.shootingFrameIdx + 1}`;
        prompt = `Pose di dalam BINGKAI UDARA #${s.shootingFrameIdx + 1} pada Slot #${safeActiveSlot + 1} (${afName})!`;
      } else if (s.activeFrame) {
        prompt = isCompactTouch
          ? `Bingkai udara di Slot #${safeActiveSlot + 1}! Geser sudut, ganti filter, atau ketuk Kunci ◇.`
          : `Bingkai udara di Slot #${safeActiveSlot + 1}! Gerakkan 4 sudut • Jepit 🤏 / [F] ganti filter • Tahan 2d / [L] kunci • [Z] batal.`;
      } else if (s.phase === 'RESULT') {
        badge = 'SELESAI';
        prompt = 'Foto selesai! Hias dengan 126 stiker, atur ukuran cetak, unduh PNG, atau buat QR HP.';
      } else if (ldr?.isActive) {
        const maxP = getMaxLdrParticipants();
        const total = Math.min(ldr.getParticipantCount(), maxP);
        badge = `LDR ${total}/${maxP}${proTag}`;
        prompt = isCompactTouch
          ? `LDR Live (${total}/${maxP}) • Fokus FOTO #${safeActiveSlot + 1}/${liveSlotsCount} • Tap Foto bareng!`
          : `LDR Live (${total}/${maxP}) • Fokus FOTO #${safeActiveSlot + 1}/${liveSlotsCount} • Bentuk ◇ buat bingkai udara atau [Space] foto bareng!`;
      }

      const cameraFacing =
        camera?.facingMode || (configRef.current.cameraFacing === 'environment' ? 'environment' : 'user');
      const filledKey = slotFilledFlags.map((v) => (v ? '1' : '0')).join('');
      const inspectMode = s.inspectMode || 'normal';
      const activeLookId = s.activeLookId || '';
      const key = `${badge}|${prompt}|${baseFilterName}|${filterName}|${activeAirFilterIdx}|${Boolean(s.filterLocked)}|${inspectMode}|${activeLookId}|${frameCount}|${maxFrames}|${Boolean(s.activeFrame)}|${activeSlotAirCount}|${isShooting}|${mode}|${s.stripCols}|${s.stripRows}|${s.stripThemeId}|${configRef.current.printLayout}|${s.showStripGuide}|${s.inputMode}|${Boolean(camera?.isDemoMode)}|${cameraFacing}|${Boolean(ldr?.isActive)}|${guest}|${liveFrameMode}|${s.liveZoomMode}|${safeActiveSlot}|${filledKey}`;
      if (key !== s.lastHudKey) {
        s.lastHudKey = key;
        setHud((prev) => ({
          ...prev,
          statusBadge: badge,
          prompt,
          baseFilterName,
          filterName,
          filterIndex: activeAirFilterIdx,
          frameCount,
          maxFrames,
          hasActiveFrame: Boolean(s.activeFrame),
          activeSlotAirCount,
          isShooting,
          boothMode: mode,
          stripCols: s.stripCols,
          stripRows: s.stripRows,
          stripThemeId: s.stripThemeId,
          showStripGuide: s.showStripGuide,
          inputMode: s.inputMode,
          isDemoMode: Boolean(camera?.isDemoMode),
          cameraFacing,
          isLdrActive: Boolean(ldr?.isActive),
          isLdrGuest: guest,
          filterLocked: Boolean(s.filterLocked),
          inspectMode,
          activeLookId,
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
        layout: chosenLayout,
        rawComposite: raw,
        frameOutputSize: { ...frameOutputSizeRef.current },
        filterName: fName,
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      },
      ...prev.slice(0, 23)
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

      const finalizeCapturedSlotCanvas = (idx, shotCanvas, totalSlots) => {
        s.liveSlotPhotos[idx] = shotCanvas;
        if (s.boothMode === 'strip') {
          s.stripPhotos = [...s.liveSlotPhotos];
        }
        s.slotAirFrames[idx] = [];
        s.slotBgCanvas = null;
        s.shootingFrameIdx = -1;
        s.activeFrame = null;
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
          showToast(`Foto #${idx + 1} tersimpan pas di bingkai! Fokus pindah ke Foto #${nextEmpty + 1}.`);
        } else {
          s.liveZoomMode = totalSlots > 1 ? 'overview' : 'focus';
          showToast(
            totalSlots > 1
              ? `Semua ${totalSlots} foto terisi! Klik slot mana saja untuk foto ulang, atau klik Selesai & Simpan.`
              : 'Foto tersimpan pas di bingkai! Klik Foto Ulang atau klik Selesai & Simpan.'
          );
        }
        syncHud({ shutter: true });
      };

      const makeSlotDim = (slot) => {
        const aspect = (slot?.w || 960) / Math.max(1, slot?.h || 720);
        const w = aspect >= 1 ? 1080 : Math.round(1080 * aspect);
        const h = aspect >= 1 ? Math.round(1080 / aspect) : 1080;
        return { w: Math.max(320, w), h: Math.max(320, h) };
      };

      // A. Jepret langsung 1 slot penuh (tanpa bingkai udara)
      if (s.phase === 'SLOT_COUNTDOWN') {
        const base = ensureLiveFrameBase();
        const totalSlots = Math.max(1, base.slots.length);
        const idx = Math.max(0, Math.min(totalSlots - 1, s.activeSlotIdx));
        const { w: shotW, h: shotH } = makeSlotDim(base.slots[idx]);
        const filter = currentFilter();

        const shotCanvas = document.createElement('canvas');
        shotCanvas.width = shotW;
        shotCanvas.height = shotH;
        renderFilteredViewport(
          shotCanvas.getContext('2d'),
          liveSourceCanvas,
          0,
          0,
          shotW,
          shotH,
          filter,
          performance.now() / 1000
        );

        s.flashAlpha = 0.88;
        audio?.playShutter?.();
        finalizeCapturedSlotCanvas(idx, shotCanvas, totalSlots);
        return;
      }

      // B. Jepret latar belakang slot (saat ada 1+ bingkai udara ◇ di dalam slot aktif)
      if (s.phase === 'SLOT_BG_COUNTDOWN') {
        const base = ensureLiveFrameBase();
        const totalSlots = Math.max(1, base.slots.length);
        const idx = Math.max(0, Math.min(totalSlots - 1, s.activeSlotIdx));
        const { w: shotW, h: shotH } = makeSlotDim(base.slots[idx]);
        const filter = currentFilter();

        const bgCanvas = document.createElement('canvas');
        bgCanvas.width = shotW;
        bgCanvas.height = shotH;
        renderFilteredViewport(
          bgCanvas.getContext('2d'),
          liveSourceCanvas,
          0,
          0,
          shotW,
          shotH,
          filter,
          performance.now() / 1000
        );

        s.slotBgCanvas = bgCanvas;
        s.flashAlpha = 0.85;
        audio?.playShutter?.();

        const airList = Array.isArray(s.slotAirFrames[idx]) ? s.slotAirFrames[idx] : [];
        if (airList.length > 0) {
          s.phase = 'SLOT_FRAME_COUNTDOWN';
          s.shootingFrameIdx = 0;
          s.countdownTimerMs = Math.max(1400, cfg.countdownSec * 1000);
          s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
          syncHud({ shutter: true });
        } else {
          finalizeCapturedSlotCanvas(idx, bgCanvas, totalSlots);
        }
        return;
      }

      // C. Jepret setiap bingkai udara (trapesium ◇) di dalam slot aktif lalu komposit 1:1 pas di bingkai!
      if (s.phase === 'SLOT_FRAME_COUNTDOWN') {
        const base = ensureLiveFrameBase();
        const totalSlots = Math.max(1, base.slots.length);
        const idx = Math.max(0, Math.min(totalSlots - 1, s.activeSlotIdx));
        const airList = Array.isArray(s.slotAirFrames[idx]) ? s.slotAirFrames[idx] : [];
        const curAf = airList[s.shootingFrameIdx];

        if (curAf) {
          const ff = getFilterById(curAf.filterId);
          const bgW = s.slotBgCanvas?.width || 1080;
          const bgH = s.slotBgCanvas?.height || 1080;
          const corners = normCornersToRect(curAf.normCorners, { x: 0, y: 0, w: bgW, h: bgH });
          const xs = corners.map((p) => p.x);
          const ys = corners.map((p) => p.y);
          const bw = Math.max(180, Math.round(Math.max(...xs) - Math.min(...xs)));
          const bh = Math.max(160, Math.round(Math.max(...ys) - Math.min(...ys)));

          const snap = document.createElement('canvas');
          snap.width = bw;
          snap.height = bh;
          renderFilteredViewport(
            snap.getContext('2d'),
            liveSourceCanvas,
            0,
            0,
            bw,
            bh,
            ff,
            performance.now() / 1000
          );
          curAf.snapshotCanvas = snap;
        }

        s.flashAlpha = 0.85;
        audio?.playShutter?.();

        if (s.shootingFrameIdx + 1 < airList.length) {
          s.shootingFrameIdx += 1;
          s.countdownTimerMs = Math.max(1400, cfg.countdownSec * 1000);
          s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
          syncHud({ shutter: true });
        } else {
          const finalSlotCanvas = s.slotBgCanvas
            ? compositeSlotWithAirFrames(s.slotBgCanvas, airList, {
                templateId: getActiveLiveTemplateId(),
                customFrameConfig: customFrameConfigRef.current
              })
            : liveSourceCanvas;
          finalizeCapturedSlotCanvas(idx, finalSlotCanvas, totalSlots);
        }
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
    [currentFilter, ensureLiveFrameBase, finishSession, getActiveLiveTemplateId, showToast, syncHud]
  );

  // Initialize subsystems once after DOM refs mount
  useEffect(() => {
    const audio = new RetroAudio(() => configRef.current.soundEnabled !== false);
    const camera = new CameraManager(webcamVideoRef.current);
    const virtualBg = new VirtualBackgroundEngine({
      onStatusChange: ({ status, message }) => {
        setVirtualBgState((prev) => ({ ...prev, status }));
        if (status === 'loading') {
          showToast('Menyiapkan AI hapus latar kamera (seperti Zoom)...');
        } else if (status === 'ready') {
          showToast('✓ Latar virtual Zoom aktif! Belakang tubuhmu otomatis diganti.');
        } else if (status === 'error') {
          showToast(`AI latar virtual gagal dimuat: ${message}`);
        }
      }
    });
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
        const s = rt.current;
        if (s.activeFrame || s.phase !== 'IDLE') return;
        const idx = s.activeSlotIdx;
        if (!Array.isArray(s.slotAirFrames[idx])) s.slotAirFrames[idx] = [];
        if (s.slotAirFrames[idx].length >= 6) return;

        const slotRect = getActiveSlotScreenRect();
        const rawCorners = Array.isArray(meta.corners)
          ? meta.corners
          : makeRectCorners(meta.x, meta.y, meta.width || 180, meta.height || 140);
        const normCorners = rectCornersToNorm(rawCorners, slotRect);

        s.liveZoomMode = 'focus';
        const initAirFilter = pickInitialAirFrameFilter();
        s.activeFrame = {
          normCorners,
          corners: rawCorners,
          filterId: initAirFilter.id,
          ownerId: CLIENT_ID,
          ownerLabel: 'KAMU'
        };
        if (isLdrGuest()) {
          sendGuestFrameEvent('GUEST_FRAME_SPAWN', {
            frame: { normCorners, filterId: s.activeFrame.filterId }
          });
        }
        audio.playClick();
        showToast(`◇ Bingkai udara aktif di Slot #${idx + 1}! Tahan 2d atau klik Kunci [L].`);
        syncHud();
      },
      onUpdateActiveFrame: (meta) => {
        const s = rt.current;
        if (!s.activeFrame) return;
        const slotRect = getActiveSlotScreenRect();
        const corners = Array.isArray(meta.corners)
          ? meta.corners
          : makeRectCorners(meta.x, meta.y, meta.width || 180, meta.height || 140);
        s.activeFrame.corners = corners;
        s.activeFrame.normCorners = rectCornersToNorm(corners, slotRect);
        if (isLdrGuest()) {
          const now = performance.now();
          if (now - s.lastGuestSyncAt >= 35) {
            s.lastGuestSyncAt = now;
            sendGuestFrameEvent('GUEST_FRAME_UPDATE', {
              frame: { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId }
            });
          }
        }
      },
      onPinchFilter: () => {
        if (rt.current.filterLocked) {
          const nowMs = performance.now();
          if (nowMs - (rt.current.lastFilterLockToastAt || 0) > 2500) {
            rt.current.lastFilterLockToastAt = nowMs;
            showToast('Filter terkunci! Matikan Kunci Filter jika ingin ganti lewat gestur.');
          }
          return;
        }
        // Semua filter 100% GRATIS!
        // Saat bingkai tambahan (◇) aktif -> HANYA ganti filter bingkai tambahan; filter awal/latar TETAP!
        if (rt.current.activeFrame) {
          const curAirIdx = Math.max(
            0,
            FILTERS.findIndex((f) => f.id === rt.current.activeFrame.filterId)
          );
          const nextAirIdx = (curAirIdx + 1) % FILTERS.length;
          const nextAirF = FILTERS[nextAirIdx] || FILTERS[0];
          rt.current.airFrameFilterIndex = nextAirIdx;
          rt.current.activeFrame.filterId = nextAirF.id;
          if (isLdrGuest()) {
            sendGuestFrameEvent('GUEST_FRAME_UPDATE', {
              frame: { normCorners: rt.current.activeFrame.normCorners, filterId: nextAirF.id }
            });
          }
        } else {
          // Belum ada bingkai tambahan aktif -> ubah filter awal/latar
          const nextBaseIdx = (rt.current.filterIndex + 1) % FILTERS.length;
          const nextBaseF = FILTERS[nextBaseIdx] || FILTERS[0];
          rt.current.filterIndex = nextBaseIdx;
          if (isLdrGuest()) {
            sendGuestFrameEvent('GUEST_STRIP_FILTER', { filterId: nextBaseF.id });
          }
        }
        audio.playPinch();
        syncHud();
      },
      onStripPalmShutter: () => {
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
        const idx = s.activeSlotIdx;
        const airList = Array.isArray(s.slotAirFrames[idx]) ? s.slotAirFrames[idx] : [];
        s.liveZoomMode = 'focus';
        s.phase = airList.length > 0 ? 'SLOT_BG_COUNTDOWN' : 'SLOT_COUNTDOWN';
        s.countdownTimerMs = Math.min(Math.max(configRef.current.countdownSec * 1000, 2400), 3200);
        s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
        audio.playLockComplete();
        startRecapRecording();
        showToast(
          airList.length > 0
            ? `🖐️ Mulai foto Slot #${idx + 1} (Latar + ${airList.length} bingkai ◇)!`
            : `🖐️ Siap pose untuk FOTO #${idx + 1}!`
        );
        syncHud();
      },
      onLockFrame: () => {
        const s = rt.current;
        if (!s.activeFrame) return;
        const idx = s.activeSlotIdx;
        if (isLdrGuest()) {
          const payload = { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId };
          s.activeFrame = null;
          sendGuestFrameEvent('GUEST_FRAME_LOCK', { frame: payload });
          audio.playLockComplete();
          syncHud();
          return;
        }
        if (!Array.isArray(s.slotAirFrames[idx])) s.slotAirFrames[idx] = [];
        if (s.slotAirFrames[idx].length < 6) {
          s.slotAirFrames[idx].push({
            normCorners: s.activeFrame.normCorners.map((c) => ({ ...c })),
            filterId: s.activeFrame.filterId,
            snapshotCanvas: null
          });
          s.activeFrame = null;
          audio.playLockComplete();
          showToast(
            `✓ Bingkai udara #${s.slotAirFrames[idx].length} terkunci di Slot #${idx + 1}! Tekan [Space] / 🖐️ untuk foto.`
          );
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
            (msg.type === 'GUEST_FRAME_SPAWN' || msg.type === 'GUEST_FRAME_UPDATE') &&
            msg.senderId &&
            msg.frame
          ) {
            if (s.phase !== 'IDLE') return;
            const slot = ensureGuestSlot(msg.senderId);
            s.remoteActiveFrames[msg.senderId] = {
              ...msg.frame,
              ownerId: msg.senderId,
              ownerLabel: `TEMAN ${slot}`,
              updatedAt: performance.now()
            };
            if (msg.type === 'GUEST_FRAME_SPAWN') audio.playClick();
          } else if (msg.type === 'GUEST_FRAME_LOCK' && msg.senderId && msg.frame) {
            delete s.remoteActiveFrames[msg.senderId];
            const idx = s.activeSlotIdx;
            if (!Array.isArray(s.slotAirFrames[idx])) s.slotAirFrames[idx] = [];
            if (s.slotAirFrames[idx].length < 6 && Array.isArray(msg.frame.normCorners)) {
              s.slotAirFrames[idx].push({
                normCorners: msg.frame.normCorners.map((c) => ({ ...c })),
                filterId: msg.frame.filterId || currentFilter().id,
                snapshotCanvas: null
              });
              audio.playLockComplete();
              syncHud();
            }
          } else if (msg.type === 'GUEST_FRAME_CANCEL' && msg.senderId) {
            delete s.remoteActiveFrames[msg.senderId];
            syncHud();
          } else if (msg.type === 'GUEST_FRAME_UNDO') {
            const idx = s.activeSlotIdx;
            if (Array.isArray(s.slotAirFrames[idx]) && s.slotAirFrames[idx].length > 0) {
              s.slotAirFrames[idx].pop();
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

    sysRef.current = { audio, camera, gesture, musicPlayer, pro, ldr, stickerEditor, virtualBg };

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
      const rawGapMs = Math.max(0, now - lastTime);
      const timerDtMs = Math.min(1200, rawGapMs);
      const rawDtMs = Math.min(250, rawGapMs);
      const dtMs = Math.min(60, rawGapMs);
      lastTime = now;
      const timeSec = now / 1000;

      musicPlayer.renderVisualizer();

      const boothWin = windowsRef.current.booth;
      const isAtelierWorkspace = (configRef.current.workspaceMode || 'atelier') === 'atelier';
      const isBoothVisible = isAtelierWorkspace || Boolean(boothWin?.open && !boothWin?.minimized);

      if (isBoothVisible && camera.isReady && stageCanvasRef.current) {
        fpsFrames += 1;
        if (now - fpsLastCheck >= 600) {
          const nextFps = Math.round((fpsFrames * 1000) / (now - fpsLastCheck));
          setHud((prev) => (prev.fps === nextFps ? prev : { ...prev, fps: nextFps }));
          fpsFrames = 0;
          fpsLastCheck = now;
        }

        const rawLocalSource = camera.getSource(timeSec);
        const mirrorLocal =
          !camera.isDemoMode && camera.facingMode !== 'environment' && configRef.current.mirrorCamera;
        const localSource = virtualBg.isActive()
          ? virtualBg.processFrame(rawLocalSource, { nowMs: now, mirrorLocal })
          : rawLocalSource;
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
          mirrorLocal,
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
        // 1. Bangun bingkai live & hitung transformasi auto-zoom SEBELUM gestur agar koordinat tangan 1:1 tepat di dalam slot aktif!
        let liveBase = null;
        let liveTransform = null;
        if (!guestMode) {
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

        const slotScreenRect = getActiveSlotScreenRect();
        const curSlotAir = Array.isArray(s.slotAirFrames[s.activeSlotIdx])
          ? s.slotAirFrames[s.activeSlotIdx]
          : [];
        const canUseGestures = activePhase === 'IDLE';

        if (canUseGestures && s.inputMode === 'gesture' && !camera.isDemoMode) {
          gesture.processVideoFrame(webcamVideoRef.current);
        }

        const allowGestures =
          canUseGestures &&
          s.inputMode === 'gesture' &&
          !camera.isDemoMode &&
          !s.isMouseDragging &&
          s.dragCornerIdx < 0 &&
          !s.isMovingFrame;

        const localTotal = ldr.role === 'guest' ? Math.max(2, s.remoteTotalParticipants) : ldr.getParticipantCount();
        const myLdrSlot = ldr.role === 'guest' ? s.myGuestSlot : 0;
        const clampRect = guestMode ? { x: 18, y: 18, w: STAGE_W - 36, h: STAGE_H - 36 } : slotScreenRect;
        let tileRect = clampRect;
        if (ldr.isActive) {
          const sub = getParticipantTileRect(myLdrSlot, Math.max(2, localTotal), effectiveLdrLayout, clampRect.w, clampRect.h);
          tileRect = { x: clampRect.x + sub.x, y: clampRect.y + sub.y, w: sub.w, h: sub.h };
        }

        let sourceAspect = 16 / 9;
        if (!camera.isDemoMode && webcamVideoRef.current?.videoWidth) {
          sourceAspect = webcamVideoRef.current.videoWidth / webcamVideoRef.current.videoHeight;
        }

        const activeScreenCorners =
          s.activeFrame && Array.isArray(s.activeFrame.normCorners)
            ? normCornersToRect(s.activeFrame.normCorners, slotScreenRect)
            : null;

        const { mappedHands, holdProgress, spawnProgress, diamondCenter, palmProgress, palmCenter } = gesture.update({
          dtMs: rawDtMs,
          stageW: STAGE_W,
          stageH: STAGE_H,
          mirrorCamera: camera.facingMode !== 'environment' && configRef.current.mirrorCamera,
          activeFrame: s.activeFrame,
          activeFrameCorners: activeScreenCorners,
          lockHoldMs: configRef.current.lockHoldMs,
          palmHoldMs: 1250,
          canSpawnAirFrame: curSlotAir.length < 6,
          allowBasePinch: curSlotAir.length === 0 && !s.filterLocked,
          enablePalmShutter: true,
          allowGestures,
          filterLocked: Boolean(s.filterLocked),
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
          s.phase === 'SLOT_COUNTDOWN' ||
          s.phase === 'SLOT_BG_COUNTDOWN' ||
          s.phase === 'SLOT_FRAME_COUNTDOWN';

        if (!guestMode && isCountdownPhase) {
          s.countdownTimerMs -= timerDtMs;
          countdownValue = Math.max(0, Math.ceil(s.countdownTimerMs / 1000));
          if (countdownValue > 0 && countdownValue < s.lastCountdownTick) {
            s.lastCountdownTick = countdownValue;
            audio.playCountdown(countdownValue);
            syncHud({ countdownTick: countdownValue });
          }
          if (s.countdownTimerMs <= 0) {
            const captureSource =
              ldr.isActive
                ? createComposedSourceCanvas({
                    localSource,
                    remoteSources,
                    width: STAGE_W,
                    height: STAGE_H,
                    mirrorLocal,
                    brightnessBoost: configRef.current.brightnessBoost,
                    ldrActive: ldr.isActive,
                    ldrRole: ldr.role,
                    ldrLayout: effectiveLdrLayout,
                    ldrRoomCode: ldr.roomCode,
                    showHud: false
                  })
                : liveSourceCanvas;
            captureSnapshot(captureSource);
          }
        }

        if (s.flashAlpha > 0) {
          s.flashAlpha = Math.max(0, s.flashAlpha - rawDtMs * 0.0038);
        }

        const ctx = stageCanvasRef.current.getContext('2d');
        renderStage(ctx, {
          width: STAGE_W,
          height: STAGE_H,
          boothMode: guestMode ? 'freeform' : s.boothMode,
          isGuestMirrorOnly: guestMode,
          liveFrameMode: !guestMode,
          liveFrameCanvas: liveBase?.canvas || null,
          liveFrameSlots: liveBase?.slots || [],
          liveFrameTransform: liveTransform,
          liveSlotPhotos: s.liveSlotPhotos,
          slotAirFrames: s.slotAirFrames,
          slotBgCanvas: s.slotBgCanvas,
          activeSlotIdx: s.activeSlotIdx,
          liveZoomMode: s.liveZoomMode,
          liveSourceCanvas,
          backgroundCanvas: guestMode ? null : s.backgroundCanvas,
          frames: guestMode ? [] : s.frames,
          activeFrame: guestMode ? null : s.activeFrame,
          remoteActiveFrames: guestMode ? [] : Object.values(s.remoteActiveFrames),
          stripPhotos: guestMode ? [] : s.stripPhotos,
          stripCols: s.stripCols,
          stripRows: s.stripRows,
          stripThemeId: s.stripThemeId,
          activeFilterId: currentFilter().id,
          activeTemplateId: getActiveLiveTemplateId(),
          customFrameConfig: customFrameConfigRef.current,
          phase: guestMode ? 'IDLE' : s.phase,
          shootingFrameIdx: guestMode ? -1 : s.shootingFrameIdx,
          countdownValue: guestMode ? 0 : countdownValue,
          flashAlpha: guestMode ? 0 : s.flashAlpha,
          holdProgress: guestMode ? 0 : holdProgress,
          spawnProgress: allowGestures ? spawnProgress : 0,
          diamondCenter: allowGestures ? diamondCenter : null,
          palmProgress: allowGestures ? palmProgress : 0,
          palmCenter: allowGestures ? palmCenter : null,
          showStripGuide: s.showStripGuide,
          mappedHands: allowGestures ? mappedHands : [],
          isRecordingRecap: guestMode ? false : s.isRecordingRecap,
          inspectMode: s.inspectMode || 'normal',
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
            return raised.about?.open ? { ...raised, about: { ...raised.about, minimized: true } } : raised;
          });
          setLdrState((prev) => ({
            ...prev,
            prefillCode: inviteRoom,
            autoInviteBanner: `Link undangan room ${inviteRoom} siap! Klik tombol hijau di bawah untuk nyalakan kamera & langsung gabung.`
          }));
          setModals((prev) => ({ ...prev, ldr: true }));
        } else if (hasUnseenRelease()) {
          setModals((prev) => ({ ...prev, whatsNew: true }));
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
      virtualBg.dispose();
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
    getActiveLiveTemplateId,
    getActiveSlotScreenRect,
    getEffectiveBoothMode,
    getEffectiveMaxFrames,
    isLdrGuest,
    makeRectCorners,
    pickInitialAirFrameFilter,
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
    const res = await cam.startWebcam({
      facingMode: configRef.current.cameraFacing === 'environment' ? 'environment' : 'user',
      resolution: configRef.current.cameraResolution
    });
    if (!res.ok) {
      cam.startDemoMode();
      showToast('Webcam tidak terdeteksi / ditolak. Menggunakan Virtual Demo Cam.');
    }
    syncHud();
    return true;
  }, [syncHud, showToast]);

  // Sinkronkan tema event otomatis sesuai kalender nasional/Islami & matikan tema/bingkai kadaluarsa
  useEffect(() => {
    const syncEventCalendar = () => {
      const now = new Date();
      const curCfg = configRef.current;
      const resolution = resolveAutoEventTheme({
        now,
        currentUiTheme: curCfg.uiTheme || 'xp',
        preferredBaseTheme: curCfg.preferredBaseTheme || 'xp',
        lastAutoEventKey: curCfg.lastAutoEventKey || '',
        dismissedEventKey: curCfg.dismissedEventKey || ''
      });
      setActiveEvent(resolution.activeEvent || null);

      const patch = {};
      if (resolution.uiTheme !== curCfg.uiTheme) {
        patch.uiTheme = resolution.uiTheme;
      }
      if (resolution.lastAutoEventKey !== (curCfg.lastAutoEventKey || '')) {
        patch.lastAutoEventKey = resolution.lastAutoEventKey;
      }
      if (!resolution.activeEvent && curCfg.dismissedEventKey) {
        patch.dismissedEventKey = '';
      }

      // Kunci & reset bingkai eksklusif jika event telah lewat
      if (curCfg.printLayout && !isTemplateAvailableForDate(curCfg.printLayout, now).unlocked) {
        patch.printLayout = 'xp-viewer';
      }
      if (rt.current.stripThemeId && !isTemplateAvailableForDate(rt.current.stripThemeId, now).unlocked) {
        rt.current.stripThemeId = 'strip-xp';
        rt.current.liveFrameBaseKey = '';
      }

      if (Object.keys(patch).length > 0) {
        const next = saveConfig({ ...curCfg, ...patch });
        configRef.current = next;
        setConfig(next);
        if (typeof document !== 'undefined' && patch.uiTheme) {
          document.documentElement.dataset.uiTheme = patch.uiTheme;
        }
        if (resolution.autoActivated && resolution.activeEvent) {
          showToast(
            `Mode Event Aktif: ${resolution.activeEvent.name} - tema & bingkai eksklusif terbuka!`
          );
        } else if (resolution.expiredChanged) {
          showToast('Periode event berakhir - tema & bingkai eksklusif otomatis dinonaktifkan.');
        }
      }
    };

    syncEventCalendar();
    const id = window.setInterval(syncEventCalendar, 60000);
    return () => window.clearInterval(id);
  }, [showToast]);

  // Sinkronkan atribut tema global & nyalakan kamera studio saat selesai boot
  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.dataset.uiTheme = config.uiTheme || 'xp';
    }
  }, [config.uiTheme]);

  useEffect(() => {
    if (bootState.stage !== 'done') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('room')) return;
    if (windowsRef.current.booth?.open && !windowsRef.current.booth?.minimized) {
      void ensureCameraStarted();
    }
  }, [bootState.stage, ensureCameraStarted]);

  const openBoothStudio = useCallback(async () => {
    setStartMenuOpen(false);
    setVolumeOpen(false);
    setThemeMenuOpen(false);
    setLanguageMenuOpen(false);
    focusWindow('booth');
    await ensureCameraStarted();
  }, [ensureCameraStarted, focusWindow]);

  const actions = {
    openWindow: (id) => {
      setStartMenuOpen(false);
      setVolumeOpen(false);
      setThemeMenuOpen(false);
      setLanguageMenuOpen(false);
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
      setThemeMenuOpen(false);
      setLanguageMenuOpen(false);
      setStartMenuOpen((v) => !v);
    },
    closeStartMenu: () => setStartMenuOpen(false),
    toggleVolumePopup: () => {
      setStartMenuOpen(false);
      setThemeMenuOpen(false);
      setLanguageMenuOpen(false);
      setVolumeOpen((v) => !v);
    },
    toggleThemeMenu: () => {
      setStartMenuOpen(false);
      setVolumeOpen(false);
      setLanguageMenuOpen(false);
      setThemeMenuOpen((v) => !v);
    },
    closeThemeMenu: () => setThemeMenuOpen(false),
    toggleLanguageMenu: () => {
      setStartMenuOpen(false);
      setVolumeOpen(false);
      setThemeMenuOpen(false);
      setLanguageMenuOpen((v) => !v);
    },
    closeLanguageMenu: () => setLanguageMenuOpen(false),
    setLanguage: (langCode) => {
      const valid = normalizeLanguage(langCode);
      setLanguageMenuOpen(false);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = valid;
      }
      actions.updateConfig({ language: valid });
      const meta = getLanguageMeta(valid);
      showToast(`Bahasa tampilan: ${meta.nativeName}.`);
      return true;
    },
    setUiTheme: (themeId) => {
      const valid = UI_THEMES.find((t) => t.id === themeId) || UI_THEMES[0];
      const now = new Date();
      if (!isThemeUnlockedForDate(valid.id, now)) {
        setThemeMenuOpen(false);
        showToast(`Tema ${valid.name} hanya aktif saat periode event berlangsung.`);
        return false;
      }
      setThemeMenuOpen(false);
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.uiTheme = valid.id;
      }
      const curActive = getActiveEventForDate(now);
      const patch = { uiTheme: valid.id };
      if (!valid.isEventTheme) {
        patch.preferredBaseTheme = valid.id;
        patch.dismissedEventKey = curActive?.instanceKey || '';
      } else {
        patch.dismissedEventKey = '';
      }
      actions.updateConfig(patch);
      showToast(`Tema tampilan aktif: ${valid.name}.`);
      return true;
    },
    cycleUiTheme: () => {
      const unlocked = UI_THEMES.filter((t) => isThemeUnlockedForDate(t.id, new Date()));
      const cur = configRef.current.uiTheme || 'xp';
      const idx = unlocked.findIndex((t) => t.id === cur);
      const next = unlocked[(idx + 1) % Math.max(1, unlocked.length)] || UI_THEMES[0];
      actions.setUiTheme(next.id);
    },
    activateEventBundle: (ev) => {
      if (!ev) return;
      const now = new Date();
      const active = getActiveEventForDate(now);
      if (!active || active.id !== ev.id) {
        showToast(`Event ${ev.name} sedang di luar periode aktifnya.`);
        return;
      }
      actions.setUiTheme(ev.themeId);
      if (rt.current.boothMode === 'strip' && ev.stripId) {
        actions.setStripTheme(ev.stripId);
      } else if (ev.frameId) {
        actions.setPrintLayoutPreference(ev.frameId);
      }
      actions.openWindow('booth');
      showToast(`Tema & bingkai eksklusif ${ev.name} aktif di studio!`);
    },
    openModal: (name) => {
      setStartMenuOpen(false);
      setVolumeOpen(false);
      setThemeMenuOpen(false);
      setLanguageMenuOpen(false);
      setModals((prev) => ({ ...prev, [name]: true }));
    },
    closeModal: (name) => {
      if (name === 'whatsNew') markReleaseSeen();
      setModals((prev) => ({ ...prev, [name]: false }));
      if (name === 'result' && rt.current.phase === 'RESULT') {
        rt.current.phase = 'IDLE';
        syncHud();
      }
    },
    openWhatsNew: () => {
      setStartMenuOpen(false);
      setModals((prev) => ({ ...prev, whatsNew: true }));
    },
    openStudioFromWhatsNew: async () => {
      markReleaseSeen();
      setModals((prev) => ({ ...prev, whatsNew: false }));
      await openBoothStudio();
    },
    tryReleaseFeature: async (item) => {
      if (!item) return;
      markReleaseSeen();
      setStartMenuOpen(false);
      setModals((prev) => ({ ...prev, whatsNew: false, framePicker: false }));
      focusWindow('booth');
      await ensureCameraStarted();
      if (item.targetMode === 'strip' && item.stripId) {
        actions.setStripTheme(item.stripId);
      } else if (item.targetMode === 'frame' && item.id) {
        actions.setPrintLayoutPreference(item.id);
      } else if (item.targetMode === 'filter' && item.id) {
        actions.selectFilterById(item.id);
      }
      showToast(`${item.name} aktif di studio — siap berpose!`);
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
        cam
          .startWebcam({
            facingMode: configRef.current.cameraFacing === 'environment' ? 'environment' : 'user',
            resolution: configRef.current.cameraResolution
          })
          .then((res) => {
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
    setCameraFacing: async (nextFacing) => {
      const wanted = nextFacing === 'environment' ? 'environment' : 'user';
      const cam = sysRef.current.camera;
      if (!cam) return false;
      const res = await cam.startWebcam({
        facingMode: wanted,
        resolution: configRef.current.cameraResolution
      });
      if (!res.ok) {
        showToast('Kamera tidak tersedia atau izin kamera ditolak.');
        syncHud();
        return false;
      }
      const actual = res.facingMode === 'environment' ? 'environment' : 'user';
      const updated = saveConfig({ ...configRef.current, cameraFacing: actual });
      configRef.current = updated;
      setConfig(updated);
      if (wanted === 'environment' && !res.matchedRequested) {
        showToast('Kamera belakang tidak terdeteksi di perangkat ini — memakai kamera utama.');
      } else {
        showToast(
          actual === 'environment'
            ? '✓ Kamera Belakang aktif (tanpa efek cermin).'
            : '✓ Kamera Depan (Selfie) aktif.'
        );
      }
      sysRef.current.audio?.playClick?.();
      syncHud();
      return true;
    },
    toggleCameraFacing: async () => {
      const currentFacing =
        sysRef.current.camera?.facingMode ||
        (configRef.current.cameraFacing === 'environment' ? 'environment' : 'user');
      const nextFacing = currentFacing === 'environment' ? 'user' : 'environment';
      return actions.setCameraFacing(nextFacing);
    },
    setBoothMode: (nextMode) => {
      if (isLdrGuest()) return;
      const valid = nextMode === 'strip' ? 'strip' : 'frame';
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
    // SEMUA Tema Strip GRATIS — hanya Bingkai Kosongan Kustom yang Pro, & Bingkai Event mengikuti Kalender!
    setStripTheme: (themeId) => {
      const eventAvail = isTemplateAvailableForDate(themeId, new Date());
      if (!eventAvail.unlocked) {
        showToast(
          `Bingkai eksklusif ${eventAvail.event?.name || 'event'} terkunci (hanya tersedia saat periode event).`
        );
        return false;
      }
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
    // SEMUA Bingkai Preset GRATIS — langsung tampil di layar kamera & auto-zoom slot #1!
    setPrintLayoutPreference: (layoutId) => {
      const eventAvail = isTemplateAvailableForDate(layoutId, new Date());
      if (!eventAvail.unlocked) {
        showToast(
          `Bingkai eksklusif ${eventAvail.event?.name || 'event'} terkunci (hanya tersedia saat periode event).`
        );
        return false;
      }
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
      if (s.phase !== 'IDLE') return;
      const base = ensureLiveFrameBase();
      const total = Math.max(1, base.slots.length);
      const nextIdx = Math.max(0, Math.min(total - 1, Number(idx) || 0));
      s.activeFrame = null;
      s.activeSlotIdx = nextIdx;
      s.liveZoomMode = 'focus';
      sysRef.current.gesture?.resetHold?.();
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
      configRef.current = updated;
      setConfig(updated);
      saveConfig(updated);
      syncHud();
    },
    setSpotifySong: ({ url = '', title = '' } = {}) => {
      const parsed = parseSpotifyUrl(url);
      const nextSpotify = {
        url: parsed.valid ? parsed.normalizedUrl : '',
        title: parsed.valid && parsed.normalizedUrl ? String(title || '').trim().slice(0, 90) : ''
      };
      const updated = { ...configRef.current, spotifySong: nextSpotify };
      configRef.current = updated;
      setConfig(updated);
      saveConfig(updated);
      if (rt.current.phase === 'IDLE') {
        ensureLiveFrameBase();
      }
      if (rt.current.rawCompositeCanvas && resultState.imageDataUrl) {
        const isPro = Boolean(sysRef.current.pro?.isProActive());
        const { targetWidth, targetHeight } = getOutputSizeOptions();
        const nextCanvas = buildFinalPrintCanvas(
          rt.current.rawCompositeCanvas,
          updated,
          resultState.layout,
          {
            isPro,
            customFrameConfig: customFrameConfigRef.current,
            targetWidth,
            targetHeight
          }
        );
        setResultState((prev) => ({
          ...prev,
          imageDataUrl: nextCanvas.toDataURL('image/png'),
          cloudQrUrl: '',
          cloudShareUrl: '',
          cloudStatusText: ''
        }));
      }
    },
    selectFilterById: (id) => {
      const f = getFilterById(id);
      const idx = Math.max(0, FILTERS.findIndex((item) => item.id === f.id));
      if (rt.current.activeFrame) {
        // Sedang mengedit bingkai tambahan (◇) -> HANYA ubah filter bingkai tambahan, filter awal tetap!
        rt.current.airFrameFilterIndex = idx;
        rt.current.activeFrame.filterId = f.id;
        if (isLdrGuest()) {
          sendGuestFrameEvent('GUEST_FRAME_UPDATE', {
            frame: { normCorners: rt.current.activeFrame.normCorners, filterId: f.id }
          });
        }
      } else {
        // Tidak ada bingkai tambahan aktif -> ubah filter awal/latar
        rt.current.filterIndex = idx;
        if (isLdrGuest()) {
          sendGuestFrameEvent('GUEST_STRIP_FILTER', { filterId: f.id });
        }
      }
      sysRef.current.audio?.playPinch();
      syncHud();
      return true;
    },
    cycleFilter: () => {
      if (rt.current.activeFrame) {
        const curAirIdx = Math.max(
          0,
          FILTERS.findIndex((item) => item.id === rt.current.activeFrame.filterId)
        );
        const nextAirIdx = (curAirIdx + 1) % FILTERS.length;
        return actions.selectFilterById(FILTERS[nextAirIdx].id);
      }
      const nextIdx = (rt.current.filterIndex + 1) % FILTERS.length;
      return actions.selectFilterById(FILTERS[nextIdx].id);
    },
    toggleFilterLock: () => {
      const nextLocked = !rt.current.filterLocked;
      rt.current.filterLocked = nextLocked;
      sysRef.current.audio?.playPinch?.();
      showToast(
        nextLocked
          ? 'Filter dikunci. Gestur tangan orang lain tidak akan mengganti filter.'
          : 'Kunci filter dibuka. Gestur jepit kembali aktif.'
      );
      syncHud();
      return nextLocked;
    },
    setInspectMode: (mode) => {
      const target = mode === 'compare' || mode === 'edge-map' ? mode : 'normal';
      const next = rt.current.inspectMode === target && target !== 'normal' ? 'normal' : target;
      rt.current.inspectMode = next;
      sysRef.current.audio?.playClick?.();
      syncHud();
      return next;
    },
    setWorkspaceMode: (mode) => {
      const next = mode === 'xp' ? 'xp' : 'atelier';
      actions.updateConfig({ workspaceMode: next });
      showToast(next === 'xp' ? 'Mode Desktop XP OS diaktifkan.' : 'Mode Atelier Studio diaktifkan.');
      return next;
    },
    setStudioTier: (tier) => {
      const next = tier === 'easy' ? 'easy' : 'pro';
      actions.updateConfig({ studioTier: next });
      sysRef.current.audio?.playClick?.();
      return next;
    },
    applyLookPreset: (lookInput) => {
      const look = typeof lookInput === 'string' ? getLookPresetById(lookInput) : lookInput;
      if (!look) return false;
      const targetStripId = look.stripThemeId || look.stripId || 'strip-noir';
      const targetFrameId = look.printLayout || look.frameId || 'polaroid-4r';
      const templateToCheck = look.boothMode === 'strip' ? targetStripId : targetFrameId;
      const avail = isTemplateAvailableForDate(templateToCheck, new Date());
      if (!avail.unlocked) {
        showToast(
          `Look ${look.name || look.title} (${avail.event?.name || 'Musiman'}) terkunci di luar periode event.`
        );
        return false;
      }

      const targetFilter = getFilterById(look.filterId);
      const filterIdx = Math.max(0, FILTERS.findIndex((f) => f.id === targetFilter.id));
      rt.current.filterIndex = filterIdx;
      rt.current.inspectMode = 'normal';
      rt.current.activeLookId = look.id;

      if (look.boothMode === 'strip') {
        rt.current.boothMode = 'strip';
        rt.current.stripCols = Math.max(1, Math.min(3, Number(look.stripCols) || 1));
        rt.current.stripRows = Math.max(1, Math.min(3, Number(look.stripRows) || 3));
        rt.current.stripThemeId = targetStripId;
      } else {
        rt.current.boothMode = 'frame';
        const nextCfg = saveConfig({
          ...configRef.current,
          printLayout: targetFrameId
        });
        configRef.current = nextCfg;
        setConfig(nextCfg);
      }

      rt.current.phase = 'IDLE';
      rt.current.liveZoomMode = 'focus';
      rt.current.activeSlotIdx = 0;
      rt.current.liveFrameBaseKey = '';
      rt.current.frameCameraFocus.reset();
      ensureLiveFrameBase(true);
      broadcastSlotsFromHost();
      sysRef.current.audio?.playPinch?.();
      showToast(`Resep #${look.code} "${look.name || look.title}" diterapkan!`);
      syncHud();
      return true;
    },
    rollRandomLook: () => {
      const picked = pickRandomLookPreset({
        now: new Date(),
        currentLookId: rt.current.activeLookId || ''
      });
      if (!picked || STUDIO_LOOK_PRESETS.length === 0) return null;
      actions.applyLookPreset(picked);
      return picked;
    },
    lockActiveFrame: () => {
      const s = rt.current;
      if (!s.activeFrame) return;
      if (isLdrGuest()) {
        const payload = { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId };
        s.activeFrame = null;
        sysRef.current.gesture?.notifyFrameLocked?.();
        sendGuestFrameEvent('GUEST_FRAME_LOCK', { frame: payload });
        sysRef.current.audio?.playLockComplete();
        syncHud();
        return;
      }
      const idx = s.activeSlotIdx;
      if (!Array.isArray(s.slotAirFrames[idx])) s.slotAirFrames[idx] = [];
      if (s.slotAirFrames[idx].length < 6) {
        s.slotAirFrames[idx].push({
          normCorners: s.activeFrame.normCorners.map((c) => ({ ...c })),
          filterId: s.activeFrame.filterId,
          snapshotCanvas: null
        });
        s.activeFrame = null;
        sysRef.current.gesture?.notifyFrameLocked?.();
        sysRef.current.audio?.playLockComplete();
        showToast(`✓ Bingkai udara #${s.slotAirFrames[idx].length} dikunci di Slot #${idx + 1}!`);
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
      const idx = s.activeSlotIdx;
      if (s.activeFrame) {
        s.activeFrame = null;
        sysRef.current.gesture?.resetHold?.();
      } else if (Array.isArray(s.slotAirFrames[idx]) && s.slotAirFrames[idx].length > 0) {
        s.slotAirFrames[idx].pop();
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
        const bgCanvas = await loadImageFileToCanvas(file, 1600);
        rt.current.customBgCanvas = bgCanvas;
        rt.current.customBgRev += 1;

        // Buat thumbnail kecil untuk indikator tombol di toolbar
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
        setVirtualBgState((prev) => ({ ...prev, blurActive: false }));

        // Aktifkan AI Hapus Latar Kamera (seperti Zoom)
        const vb = sysRef.current.virtualBg;
        if (vb) {
          vb.setBackground(bgCanvas);
          if (vb.status === 'ready') {
            showToast('✓ Latar virtual Zoom diganti! Belakang tubuhmu langsung berubah.');
          }
        }
        sysRef.current.audio?.playLockComplete?.();
        syncHud();
      } catch (err) {
        showToast(err?.message || 'Gagal memuat foto latar belakang.');
      }
    },
    toggleVirtualBgBlur: () => {
      const vb = sysRef.current.virtualBg;
      if (!vb) return;
      const nextBlur = !vb.blurMode;
      if (nextBlur) {
        rt.current.customBgCanvas = null;
        setCustomBgPreviewUrl('');
        vb.setBlurMode(true);
        setVirtualBgState((prev) => ({ ...prev, blurActive: true }));
        if (vb.status === 'ready') {
          showToast('✓ Efek Blur Latar (Bokeh Zoom) aktif!');
        }
      } else {
        vb.clearBackground();
        setVirtualBgState((prev) => ({ ...prev, blurActive: false }));
        showToast('Efek Blur Latar dimatikan.');
      }
      sysRef.current.audio?.playClick?.();
      syncHud();
    },
    clearCustomBackground: () => {
      rt.current.customBgCanvas = null;
      rt.current.customBgRev += 1;
      setCustomBgPreviewUrl('');
      setVirtualBgState((prev) => ({ ...prev, blurActive: false }));
      sysRef.current.virtualBg?.clearBackground();
      sysRef.current.audio?.playClick?.();
      showToast('Latar virtual kamera dimatikan (kembali ke latar asli).');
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
      s.slotAirFrames = [];
      s.slotBgCanvas = null;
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
        s.phase === 'SLOT_COUNTDOWN' ||
        s.phase === 'SLOT_BG_COUNTDOWN' ||
        s.phase === 'SLOT_FRAME_COUNTDOWN'
      ) {
        s.countdownTimerMs = 120;
        return;
      }
      ensureLiveFrameBase();
      const idx = s.activeSlotIdx;
      if (!Array.isArray(s.slotAirFrames[idx])) s.slotAirFrames[idx] = [];

      // Kunci otomatis bingkai udara yang masih terbuka sebelum mulai hitung mundur
      if (s.activeFrame && s.slotAirFrames[idx].length < 6) {
        s.slotAirFrames[idx].push({
          normCorners: s.activeFrame.normCorners.map((c) => ({ ...c })),
          filterId: s.activeFrame.filterId,
          snapshotCanvas: null
        });
        s.activeFrame = null;
        sysRef.current.gesture?.notifyFrameLocked?.();
      }

      const airList = s.slotAirFrames[idx];
      s.liveZoomMode = 'focus';
      s.slotBgCanvas = null;
      s.shootingFrameIdx = -1;
      airList.forEach((af) => {
        af.snapshotCanvas = null;
      });

      s.phase = airList.length > 0 ? 'SLOT_BG_COUNTDOWN' : 'SLOT_COUNTDOWN';
      s.countdownTimerMs = Math.max(1200, configRef.current.countdownSec * 1000);
      s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
      startRecapRecording();
      syncHud();
    },
    openStickerStudio: () => {
      if (!rt.current.rawCompositeCanvas) {
        showToast('Ambil foto terlebih dahulu sebelum menghias stiker.');
        return;
      }
      const { targetWidth, targetHeight } = getOutputSizeOptions();
      sysRef.current.stickerEditor?.open({
        rawComposite: rt.current.rawCompositeCanvas,
        config: configRef.current,
        layout: resultState.layout,
        customFrameConfig: customFrameConfigRef.current,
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
      rt.current.rawCompositeCanvas = item.rawComposite || null;
      if (item.frameOutputSize) {
        frameOutputSizeRef.current = item.frameOutputSize;
        setFrameOutputSize(item.frameOutputSize);
      }
      setResultState({
        imageDataUrl: item.dataUrl,
        recapUrl: item.recapUrl || '',
        recapExt: item.recapExt || 'webm',
        layout: item.layout || 'xp-viewer',
        isStrip: Boolean(item.layout && item.layout.startsWith('strip-')),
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
      const vb = sysRef.current.virtualBg;
      const stream =
        (vb?.isActive() ? vb.getStream(24) : null) ||
        cam?.stream ||
        stageCanvasRef.current?.captureStream?.(30);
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
      sysRef.current.gesture?.setCalibration?.({
        gestureConfidence: next.gestureConfidence,
        pinchSensitivity: next.pinchSensitivity
      });
      if ('cameraFacing' in partial && !sysRef.current.camera?.isDemoMode) {
        actions.setCameraFacing(next.cameraFacing);
        return;
      }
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
      if (activePhase !== 'IDLE') return;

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

      if (!isLdrGuest() && s.lastLiveTransform) {
        const hitIdx = s.lastLiveTransform.hitTestSlot(rawPt.x, rawPt.y);
        if (hitIdx < 0) return;

        // Klik slot lain -> langsung pindah & auto-zoom ke slot tersebut
        if (hitIdx !== s.activeSlotIdx) {
          s.activeFrame = null;
          s.activeSlotIdx = hitIdx;
          s.liveZoomMode = 'focus';
          sysRef.current.gesture?.resetHold?.();
          sysRef.current.audio?.playClick();
          syncHud();
          return;
        }

        // Jika sedang overview, klik slot aktif -> zoom fokus dulu
        if (s.liveZoomMode === 'overview' && !s.activeFrame) {
          s.liveZoomMode = 'focus';
          sysRef.current.audio?.playClick();
          syncHud();
          return;
        }
      }

      const slotRect = getActiveSlotScreenRect();
      const pt = {
        x: Math.max(slotRect.x + 6, Math.min(slotRect.x + slotRect.w - 6, rawPt.x)),
        y: Math.max(slotRect.y + 6, Math.min(slotRect.y + slotRect.h - 6, rawPt.y))
      };

      // Edit bingkai udara aktif (geser 4 sudut atau pindah posisi)
      if (s.activeFrame && Array.isArray(s.activeFrame.normCorners)) {
        const corners = normCornersToRect(s.activeFrame.normCorners, slotRect);
        for (let i = 0; i < 4; i += 1) {
          if (Math.hypot(pt.x - corners[i].x, pt.y - corners[i].y) <= 26) {
            s.dragCornerIdx = i;
            s.activeFrame.corners = corners;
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

      // Mulai tarik kotak bingkai udara baru dengan mouse/sentuh tepat di dalam slot aktif!
      const idx = s.activeSlotIdx;
      const curAirCount = Array.isArray(s.slotAirFrames[idx]) ? s.slotAirFrames[idx].length : 0;
      if (curAirCount >= 6) return;

      s.isMouseDragging = true;
      s.dragStart = pt;
      s.pointerDownOrigin = pt;
      const initW = Math.min(140, slotRect.w * 0.45);
      const initH = Math.min(110, slotRect.h * 0.45);
      const initCorners = [
        { x: Math.max(slotRect.x + 4, pt.x - initW * 0.5), y: Math.max(slotRect.y + 4, pt.y - initH * 0.5) },
        { x: Math.min(slotRect.x + slotRect.w - 4, pt.x + initW * 0.5), y: Math.max(slotRect.y + 4, pt.y - initH * 0.5) },
        { x: Math.min(slotRect.x + slotRect.w - 4, pt.x + initW * 0.5), y: Math.min(slotRect.y + slotRect.h - 4, pt.y + initH * 0.5) },
        { x: Math.max(slotRect.x + 4, pt.x - initW * 0.5), y: Math.min(slotRect.y + slotRect.h - 4, pt.y + initH * 0.5) }
      ];
      const initAirFilter = pickInitialAirFrameFilter();
      s.activeFrame = {
        corners: initCorners,
        normCorners: rectCornersToNorm(initCorners, slotRect),
        filterId: initAirFilter.id,
        ownerId: CLIENT_ID,
        ownerLabel: 'KAMU'
      };
      if (isLdrGuest()) {
        sendGuestFrameEvent('GUEST_FRAME_SPAWN', {
          frame: { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId }
        });
      }
      sysRef.current.audio?.playClick();
      syncHud();
    },
    onStagePointerMove: (ev) => {
      const s = rt.current;
      const canvas = stageCanvasRef.current;
      if (!s.activeFrame || !canvas) return;
      if (s.dragCornerIdx < 0 && !s.isMovingFrame && !s.isMouseDragging) return;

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

      const slotRect = getActiveSlotScreenRect();
      const pt = {
        x: Math.max(slotRect.x + 4, Math.min(slotRect.x + slotRect.w - 4, rawPt.x)),
        y: Math.max(slotRect.y + 4, Math.min(slotRect.y + slotRect.h - 4, rawPt.y))
      };

      let corners = normCornersToRect(s.activeFrame.normCorners, slotRect);
      let changed = false;

      if (s.dragCornerIdx >= 0) {
        corners[s.dragCornerIdx] = pt;
        changed = true;
      } else if (s.isMovingFrame && s.dragOriginCorners) {
        const dx = pt.x - s.dragStart.x;
        const dy = pt.y - s.dragStart.y;
        corners = s.dragOriginCorners.map((c) => ({
          x: Math.max(slotRect.x + 4, Math.min(slotRect.x + slotRect.w - 4, c.x + dx)),
          y: Math.max(slotRect.y + 4, Math.min(slotRect.y + slotRect.h - 4, c.y + dy))
        }));
        changed = true;
      } else if (s.isMouseDragging) {
        const x0 = Math.min(s.dragStart.x, pt.x);
        const x1 = Math.max(s.dragStart.x, pt.x);
        const y0 = Math.min(s.dragStart.y, pt.y);
        const y1 = Math.max(s.dragStart.y, pt.y);
        const w = Math.max(96, Math.min(slotRect.w - 8, x1 - x0));
        const h = Math.max(84, Math.min(slotRect.h - 8, y1 - y0));
        const cx = (s.dragStart.x + pt.x) * 0.5;
        const cy = (s.dragStart.y + pt.y) * 0.5;
        const hw = w * 0.5;
        const hh = h * 0.5;
        corners = [
          { x: Math.max(slotRect.x + 4, cx - hw), y: Math.max(slotRect.y + 4, cy - hh) },
          { x: Math.min(slotRect.x + slotRect.w - 4, cx + hw), y: Math.max(slotRect.y + 4, cy - hh) },
          { x: Math.min(slotRect.x + slotRect.w - 4, cx + hw), y: Math.min(slotRect.y + slotRect.h - 4, cy + hh) },
          { x: Math.max(slotRect.x + 4, cx - hw), y: Math.min(slotRect.y + slotRect.h - 4, cy + hh) }
        ];
        changed = true;
      }

      if (changed) {
        s.activeFrame.corners = corners;
        s.activeFrame.normCorners = rectCornersToNorm(corners, slotRect);
        if (isLdrGuest()) {
          const now = performance.now();
          if (now - s.lastGuestSyncAt >= 35) {
            s.lastGuestSyncAt = now;
            sendGuestFrameEvent('GUEST_FRAME_UPDATE', {
              frame: { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId }
            });
          }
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
        const slotRect = getActiveSlotScreenRect();
        if (s.activeFrame && Array.isArray(s.activeFrame.normCorners)) {
          const corners = normCornersToRect(s.activeFrame.normCorners, slotRect);
          const spanW = Math.max(...corners.map((p) => p.x)) - Math.min(...corners.map((p) => p.x));
          const spanH = Math.max(...corners.map((p) => p.y)) - Math.min(...corners.map((p) => p.y));
          // Pastikan kotak cukup proporsional jika hanya klik cepat
          if (spanW < 100 && spanH < 90 && s.pointerDownOrigin) {
            const w = Math.min(220, slotRect.w * 0.56);
            const h = Math.min(165, slotRect.h * 0.46);
            const cx = Math.max(slotRect.x + w * 0.5 + 4, Math.min(slotRect.x + slotRect.w - w * 0.5 - 4, s.pointerDownOrigin.x));
            const cy = Math.max(slotRect.y + h * 0.5 + 4, Math.min(slotRect.y + slotRect.h - h * 0.5 - 4, s.pointerDownOrigin.y));
            const box = [
              { x: cx - w * 0.5, y: cy - h * 0.5 },
              { x: cx + w * 0.5, y: cy - h * 0.5 },
              { x: cx + w * 0.5, y: cy + h * 0.5 },
              { x: cx - w * 0.5, y: cy + h * 0.5 }
            ];
            s.activeFrame.corners = box;
            s.activeFrame.normCorners = rectCornersToNorm(box, slotRect);
          }
        }
      }
      s.pointerDownOrigin = null;

      if (wasEditing && isLdrGuest() && s.activeFrame) {
        sendGuestFrameEvent('GUEST_FRAME_UPDATE', {
          frame: { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId }
        });
      }
    },
    onStageWheel: (ev) => {
      const s = rt.current;
      if (!s.activeFrame || !Array.isArray(s.activeFrame.normCorners)) return;
      ev.preventDefault();
      const slotRect = getActiveSlotScreenRect();
      const corners = normCornersToRect(s.activeFrame.normCorners, slotRect);
      const delta = ev.deltaY > 0 ? 0.06 : -0.06;
      const cos = Math.cos(delta);
      const sin = Math.sin(delta);
      const cx = (corners[0].x + corners[1].x + corners[2].x + corners[3].x) * 0.25;
      const cy = (corners[0].y + corners[1].y + corners[2].y + corners[3].y) * 0.25;
      const rotated = corners.map((p) => {
        const dx = p.x - cx;
        const dy = p.y - cy;
        return {
          x: Math.max(slotRect.x + 4, Math.min(slotRect.x + slotRect.w - 4, cx + dx * cos - dy * sin)),
          y: Math.max(slotRect.y + 4, Math.min(slotRect.y + slotRect.h - 4, cy + dx * sin + dy * cos))
        };
      });
      s.activeFrame.corners = rotated;
      s.activeFrame.normCorners = rectCornersToNorm(rotated, slotRect);
      if (isLdrGuest()) {
        sendGuestFrameEvent('GUEST_FRAME_UPDATE', {
          frame: { normCorners: s.activeFrame.normCorners, filterId: s.activeFrame.filterId }
        });
      }
    }
  };

  actionsRef.current = actions;

  // Global keyboard shortcuts & pointerup release when dragging frame outside canvas
  useEffect(() => {
    const onPointerUp = () => actionsRef.current.onStagePointerUp?.();
    const onKey = (ev) => {
      const m = modalsRef.current || {};
      const modalOrder = [
        'reelThankYou',
        'whatsNew',
        'customFrameBuilder',
        'framePicker',
        'filterPicker',
        'support',
        'setup',
        'ldr',
        'gallery',
        'result'
      ];
      const topModal = modalOrder.find((name) => Boolean(m[name]));
      const stickerOpen = Boolean(sysRef.current.stickerEditor?.isOpen?.());
      const anyModalOpen = stickerOpen || Boolean(proOpenRef.current) || Boolean(topModal);

      if (ev.key === 'Escape') {
        if (stickerOpen) {
          ev.preventDefault();
          sysRef.current.stickerEditor?.close?.();
          return;
        }
        if (proOpenRef.current) {
          ev.preventDefault();
          actionsRef.current.closeProModal?.();
          return;
        }
        if (topModal) {
          ev.preventDefault();
          actionsRef.current.closeModal?.(topModal);
          return;
        }
        if (
          startMenuOpenRef.current ||
          volumeOpenRef.current ||
          themeMenuOpenRef.current ||
          languageMenuOpenRef.current
        ) {
          ev.preventDefault();
          setStartMenuOpen(false);
          setVolumeOpen(false);
          setThemeMenuOpen(false);
          setLanguageMenuOpen(false);
          return;
        }
      }

      if (anyModalOpen) return;

      const b = windowsRef.current.booth;
      const r = windowsRef.current.reels;
      if (!b?.open || b?.minimized) return;
      if (r?.open && !r?.minimized && (r.z || 0) > (b.z || 0)) return;
      const tag = ev.target?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      const key = ev.key.toLowerCase();
      if (key === 'f') actionsRef.current.cycleFilter?.();
      if (key === 'l') actionsRef.current.lockActiveFrame?.();
      if (key === 'enter') {
        if (rt.current.boothMode === 'frame' || rt.current.boothMode === 'strip') {
          actionsRef.current.finalizeLiveFrameSession?.();
        } else {
          actionsRef.current.lockActiveFrame?.();
        }
      }
      if (key === 'z' || key === 'escape') actionsRef.current.undoLastFrame?.();
      if (key === 'r') actionsRef.current.resetSession?.();
      if (key >= '1' && key <= '6' && (rt.current.boothMode === 'frame' || rt.current.boothMode === 'strip')) {
        actionsRef.current.selectActiveSlot?.(Number(key) - 1);
      }
      if (ev.code === 'Space') {
        ev.preventDefault();
        actionsRef.current.triggerShootNow?.();
      }
    };
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  return {
    refs: { stageCanvasRef, webcamVideoRef, remoteVideoRef, visualizerCanvasRef },
    BRAND_INFO,
    bootState,
    windows,
    modals,
    startMenuOpen,
    volumeOpen,
    themeMenuOpen,
    languageMenuOpen,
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
    virtualBgState,
    activeEvent,
    rawCompositeCanvas: rt.current.rawCompositeCanvas,
    actions
  };
}
