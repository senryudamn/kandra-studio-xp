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
  createComposedSourceCanvas,
  getParticipantTileRect,
  renderCompositeRaw,
  renderStage
} from '../modules/renderer.js';
import { RetroAudio } from '../modules/audio.js';
import { RetroMusicPlayer, RETRO_TRACKS } from '../modules/musicPlayer.js';
import {
  addGuestbookComment,
  fetchGuestbookComments,
  uploadPhotoToCloudinary
} from '../modules/cloud.js';
import { LDRManager } from '../modules/ldr.js';
import { ProManager, SAWERIA_URL } from '../modules/pro.js';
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
    framePicker: false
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

  const [hud, setHud] = useState({
    statusBadge: 'IDLE',
    prompt: 'Arahkan 2 tangan membentuk wajik (◇) atau seret pakai mouse untuk buat bingkai.',
    filterName: FILTERS[0].name,
    filterIndex: 0,
    frameCount: 0,
    maxFrames: DEFAULT_CONFIG.maxFrames,
    hasActiveFrame: false,
    isShooting: false,
    boothMode: 'freeform',
    stripCols: 1,
    stripRows: 3,
    stripThemeId: 'strip-xp',
    showStripGuide: true,
    inputMode: 'gesture',
    isDemoMode: false,
    isLdrActive: false,
    isLdrGuest: false,
    fps: 0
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
    phase: 'IDLE', // IDLE | BG_COUNTDOWN | FRAME_COUNTDOWN | STRIP_COUNTDOWN | RESULT
    boothMode: 'freeform',
    stripCols: 1,
    stripRows: 3,
    stripThemeId: 'strip-xp',
    stripPhotos: [],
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

      let badge = `${camera?.isDemoMode ? 'DEMO CAM' : 'WEBCAM LIVE'}${proTag}`;
      let prompt =
        s.boothMode === 'strip'
          ? s.inputMode === 'gesture' && !camera?.isDemoMode
            ? `Mode Strip ${s.stripCols}×${s.stripRows} (${totalStrip} Pose) • Tahan 🖐️ telapak tangan untuk mulai • Jepit 🤏 ganti filter.`
            : `Mode Strip ${s.stripCols}×${s.stripRows} (${totalStrip} Pose) • Pilih tema & filter, lalu klik Mulai Foto [Space].`
          : `Buat bingkai (wajik ◇ dengan 2 tangan / seret mouse, target ${configRef.current.maxFrames} bingkai).`;

      let frameCount = s.boothMode === 'strip' ? s.stripPhotos.length : s.frames.length;
      let maxFrames = s.boothMode === 'strip' ? totalStrip : configRef.current.maxFrames;
      let isShooting = s.phase === 'FRAME_COUNTDOWN' || s.phase === 'STRIP_COUNTDOWN';
      let filterName = fNow.name;

      if (guest) {
        const rh = s.remoteHud;
        const isStrip = mode === 'strip';
        isShooting = rh?.phase === 'FRAME_COUNTDOWN' || rh?.phase === 'STRIP_COUNTDOWN';
        badge = rh?.badge || 'LDR GUEST • LIVE';
        frameCount = rh?.frameCount ?? 0;
        maxFrames = rh?.maxFrames ?? configRef.current.maxFrames;
        filterName = s.activeFrame ? getFilterById(s.activeFrame.filterId).name : rh?.filterName || fNow.name;
        prompt = s.activeFrame
          ? 'Bingkai aktif! Geser 4 sudut jari • Jepit [F] ganti filter • Tahan [L] untuk kunci.'
          : isStrip
            ? rh?.prompt || 'Foto Strip LDR aktif! Tahan 🖐️ / tunggu host mulai foto • Jepit 🤏 [F] ganti filter.'
            : rh?.prompt || 'Terhubung ke Room! Bentuk wajik (◇) atau seret mouse untuk bikin bingkai.';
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
        prompt = 'Foto selesai! Hias dengan 126 stiker, ganti tema, cetak 4R, atau buat QR HP.';
      } else if (ldr?.isActive) {
        const maxP = getMaxLdrParticipants();
        const total = Math.min(ldr.getParticipantCount(), maxP);
        badge = `LDR ${total}/${maxP}${proTag}`;
        prompt =
          s.boothMode === 'strip'
            ? `LDR Strip ${s.stripCols}×${s.stripRows} (${total}/${maxP}) • Atur filter & tema, lalu tahan 🖐️ atau klik Mulai Foto.`
            : `Mode LDR (${total}/${maxP}) aktif! Semua device bisa ikut bikin bingkai bareng.`;
      }

      const key = `${badge}|${prompt}|${filterName}|${frameCount}|${maxFrames}|${Boolean(s.activeFrame)}|${isShooting}|${mode}|${s.stripCols}|${s.stripRows}|${s.stripThemeId}|${s.showStripGuide}|${s.inputMode}|${Boolean(camera?.isDemoMode)}|${Boolean(ldr?.isActive)}|${guest}`;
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
          isLdrGuest: guest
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

    let raw;
    let chosenLayout;
    if (isStrip) {
      raw = document.createElement('canvas');
      raw.width = 960;
      raw.height = 1280;
      raw._stripData = {
        isStrip: true,
        photos: [...s.stripPhotos],
        cols: s.stripCols,
        rows: s.stripRows
      };
      chosenLayout = s.stripThemeId || 'strip-xp';
    } else {
      raw = renderCompositeRaw(s.backgroundCanvas, s.frames);
      chosenLayout = cfg.printLayout || 'xp-viewer';
    }

    s.rawCompositeCanvas = raw;
    s.phase = 'RESULT';

    sysRef.current.stickerEditor?.resetStickers?.();
    const printedCanvas = buildFinalPrintCanvas(raw, cfg, chosenLayout, { isPro });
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
  }, [currentFilter, stopRecapRecording, syncHud]);

  const captureSnapshot = useCallback(
    (liveSourceCanvas) => {
      const s = rt.current;
      const audio = sysRef.current.audio;
      const cfg = configRef.current;
      if (!liveSourceCanvas) return;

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
        bg.getContext('2d').drawImage(liveSourceCanvas, 0, 0, STAGE_W, STAGE_H);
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
    [currentFilter, finishSession, syncHud]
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
        if (getEffectiveBoothMode() === 'strip') return;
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
        if (getEffectiveBoothMode() === 'strip') return;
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
        if (getEffectiveBoothMode() !== 'strip') return;
        const s = rt.current;
        if (isLdrGuest()) {
          if ((s.remoteHud?.phase || 'IDLE') !== 'IDLE') return;
          sendGuestFrameEvent('GUEST_SHOOT_NOW');
          audio.playLockComplete();
          showToast('🖐️ Gestur diterima! Memulai Foto Strip...');
          return;
        }
        if (s.phase !== 'IDLE') return;
        s.frames = [];
        s.activeFrame = null;
        s.phase = 'STRIP_COUNTDOWN';
        s.stripPhotos = [];
        // Jeda ~3 detik agar pengguna sempat menurunkan tangan setelah menahan telapak terbuka
        s.countdownTimerMs = Math.min(Math.max(configRef.current.countdownSec * 1000, 2600), 3200);
        s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
        audio.playLockComplete();
        startRecapRecording();
        showToast('🖐️ Foto Strip dimulai! Turunkan tangan & bersiap pose #1.');
        syncHud();
      },
      onLockFrame: () => {
        if (getEffectiveBoothMode() === 'strip') return;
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
              if (s.boothMode === 'strip') {
                s.phase = 'STRIP_COUNTDOWN';
                s.stripPhotos = [];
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

    // Pre-generate Saweria QR
    QRCode.toDataURL(SAWERIA_URL, {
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
        const canUseGestures =
          effectiveMode === 'strip' ? activePhase === 'IDLE' : curCount < maxF || Boolean(s.activeFrame);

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
          activeFrame: effectiveMode === 'strip' ? null : s.activeFrame,
          lockHoldMs: configRef.current.lockHoldMs,
          palmHoldMs: 1350,
          boothMode: effectiveMode,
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
          s.phase === 'BG_COUNTDOWN' || s.phase === 'FRAME_COUNTDOWN' || s.phase === 'STRIP_COUNTDOWN';
        const anyActive = Boolean(s.activeFrame) || Object.keys(s.remoteActiveFrames).length > 0;

        if (!guestMode && isCountdownPhase && (!anyActive || s.phase === 'STRIP_COUNTDOWN')) {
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

        const ctx = stageCanvasRef.current.getContext('2d');
        renderStage(ctx, {
          width: STAGE_W,
          height: STAGE_H,
          boothMode: guestMode ? 'freeform' : s.boothMode,
          isGuestMirrorOnly: guestMode,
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
          phase: guestMode ? 'IDLE' : s.phase,
          shootingFrameIdx: guestMode ? -1 : s.shootingFrameIdx,
          countdownValue: guestMode ? 0 : countdownValue,
          flashAlpha: guestMode ? 0 : s.flashAlpha,
          holdProgress: guestMode ? 0 : holdProgress,
          spawnProgress: allowGestures && effectiveMode !== 'strip' ? spawnProgress : 0,
          diamondCenter: allowGestures && effectiveMode !== 'strip' ? diamondCenter : null,
          palmProgress: allowGestures && effectiveMode === 'strip' ? palmProgress : 0,
          palmCenter: allowGestures && effectiveMode === 'strip' ? palmCenter : null,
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
          setWindows((prev) => ({
            ...prev,
            booth: { ...prev.booth, open: true, minimized: false, z: ++rt.current.zCounter },
            about: { ...prev.about, minimized: true }
          }));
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

  // Actions exposed to React UI
  const focusWindow = useCallback((id) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], open: true, minimized: false, z: ++rt.current.zCounter }
    }));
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
      return {
        ...prev,
        [id]: { ...w, open: true, minimized: false, z: ++rt.current.zCounter }
      };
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
      rt.current.boothMode = nextMode === 'strip' ? 'strip' : 'freeform';
      rt.current.phase = 'IDLE';
      rt.current.frames = [];
      rt.current.activeFrame = null;
      rt.current.remoteActiveFrames = {};
      rt.current.stripPhotos = [];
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
      broadcastSlotsFromHost();
      syncHud();
    },
    setStripTheme: (themeId) => {
      const found = STRIP_TEMPLATES.find((t) => t.id === themeId);
      if (found?.isPro && !sysRef.current.pro?.requirePro(`Tema "${found.name}" khusus Kandra Pro (24 Jam).`)) {
        return false;
      }
      rt.current.stripThemeId = themeId;
      broadcastSlotsFromHost();
      syncHud();
      return true;
    },
    setPrintLayoutPreference: (layoutId) => {
      const found = PRINT_TEMPLATES.find((t) => t.id === layoutId);
      if (found?.isPro && !sysRef.current.pro?.requirePro(`Bingkai "${found.name}" khusus Kandra Pro (24 Jam).`)) {
        return false;
      }
      const next = { ...configRef.current, printLayout: layoutId };
      setConfig(next);
      saveConfig(next);
      syncHud();
      return true;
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
      s.backgroundCanvas = null;
      s.shootingFrameIdx = -1;
      s.countdownTimerMs = 0;
      s.lastCountdownTick = 99;
      s.flashAlpha = 0;
      s.remoteActiveFrames = {};
      s.lastHudKey = '';
      abortRecapRecording();
      syncHud();
    },
    triggerShootNow: () => {
      const s = rt.current;
      if (isLdrGuest()) {
        sendGuestFrameEvent('GUEST_SHOOT_NOW');
        return;
      }
      if (s.phase === 'BG_COUNTDOWN' || s.phase === 'FRAME_COUNTDOWN' || s.phase === 'STRIP_COUNTDOWN') {
        s.countdownTimerMs = 120;
        return;
      }
      if (s.boothMode === 'strip') {
        s.frames = [];
        s.activeFrame = null;
        s.phase = 'STRIP_COUNTDOWN';
        s.stripPhotos = [];
      } else {
        if (s.frames.length === 0 && !s.activeFrame) {
          showToast('Buat minimal 1 bingkai terlebih dahulu (seret di kamera atau bentuk ◇).');
          return;
        }
        if (s.activeFrame && s.frames.length < getEffectiveMaxFrames()) {
          s.frames.push({ ...s.activeFrame, snapshotCanvas: null });
          s.activeFrame = null;
        }
        s.phase = 'BG_COUNTDOWN';
      }
      s.countdownTimerMs = Math.min(configRef.current.countdownSec * 1000, 1800);
      s.lastCountdownTick = Math.ceil(s.countdownTimerMs / 1000) + 1;
      startRecapRecording();
      syncHud();
    },
    openStickerStudio: () => {
      if (!rt.current.rawCompositeCanvas) return;
      sysRef.current.stickerEditor?.open({
        rawComposite: rt.current.rawCompositeCanvas,
        config: configRef.current,
        layout: resultState.layout
      });
    },
    changeResultLayout: (layout) => {
      const raw = rt.current.rawCompositeCanvas;
      if (!raw) return false;
      const isPro = Boolean(sysRef.current.pro?.isProActive());
      const tpl = [...PRINT_TEMPLATES, ...STRIP_TEMPLATES].find((t) => t.id === layout);
      if (tpl?.isPro && !sysRef.current.pro?.requirePro(`Tema "${tpl.name}" khusus Kandra Pro.`)) {
        return false;
      }
      const nextCanvas = buildFinalPrintCanvas(raw, configRef.current, layout, { isPro });
      const dataUrl = nextCanvas.toDataURL('image/png');
      setResultState((prev) => ({ ...prev, layout, imageDataUrl: dataUrl }));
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
        if (!res?.ok || !res?.url) {
          setResultState((prev) => ({
            ...prev,
            isUploadingCloud: false,
            cloudStatusText: res?.reason || 'Cloudinary belum dikonfigurasi (.env).'
          }));
          return;
        }
        const qr = await QRCode.toDataURL(res.url, { width: 150, margin: 1 });
        setResultState((prev) => ({
          ...prev,
          isUploadingCloud: false,
          cloudQrUrl: qr,
          cloudShareUrl: res.url,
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
        pro._setStatus(`Kode ${pro.sessionCode} tersalin! Tempel di kolom Pesan Saweria & bayar min. Rp5.000.`, 'ok');
      } catch {
        pro._setStatus(`Ketik kode ${pro.sessionCode} di kolom Pesan Saweria & bayar min. Rp5.000.`);
      }
      pro._startRealtimeWatch(pro.sessionCode);
      window.open(SAWERIA_URL, '_blank', 'noopener');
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
      if (activePhase === 'FRAME_COUNTDOWN' || activePhase === 'STRIP_COUNTDOWN' || activePhase === 'RESULT') return;
      if (getEffectiveBoothMode() === 'strip') return;

      const curCount = isLdrGuest() ? Number(s.remoteHud?.customFrameCount || 0) : s.frames.length;
      const maxF = getEffectiveMaxFrames();
      if (curCount >= maxF && !s.activeFrame) return;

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
      if (key === 'l' || key === 'enter') actions.lockActiveFrame();
      if (key === 'z' || key === 'escape') actions.undoLastFrame();
      if (key === 'r') actions.resetSession();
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
    rawCompositeCanvas: rt.current.rawCompositeCanvas,
    actions
  };
}
