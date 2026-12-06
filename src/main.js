import './styles/main.css';
import { loadConfig, saveConfig, resetConfig } from './modules/config.js';
import { FILTERS, getFilterById, renderFilteredViewport } from './modules/filters.js';
import { RetroAudio } from './modules/audio.js';
import { RetroMusicPlayer } from './modules/musicPlayer.js';
import { CameraManager } from './modules/camera.js';
import { GestureController } from './modules/gestures.js';
import { LDRManager } from './modules/ldr.js';
import { ProManager } from './modules/pro.js';
import { StickerEditor } from './modules/stickerEditor.js';
import {
  isCloudinaryConfigured,
  fetchGuestbookComments,
  addGuestbookComment,
  uploadPhotoToCloudinary
} from './modules/cloud.js';
import {
  PRINT_TEMPLATES,
  createComposedSourceCanvas,
  renderStage,
  renderCompositeRaw
} from './modules/renderer.js';
import { UIManager } from './modules/ui.js';

const STAGE_W = 1280;
const STAGE_H = 720;

const stageCanvas = document.getElementById('stageCanvas');
const stageCtx = stageCanvas.getContext('2d');
const webcamVideo = document.getElementById('webcamVideo');
const remoteVideo = document.getElementById('remoteVideo');
const playerVizCanvas = document.getElementById('playerVizCanvas');

let config = loadConfig();
const audio = new RetroAudio(() => config.soundEnabled);
const camera = new CameraManager(webcamVideo);

const pro = new ProManager({
  onStatusChange: (isPro) => {
    if (isPro) audio.playComplete();
    syncProButtons();
    if (stickerEditor && !stickerEditor.modalEl.classList.contains('hidden')) {
      stickerEditor._renderPanel();
      stickerEditor.renderPreview();
    }
    syncHud();
  }
});
window.openKandraPro = () => pro.openModal();

const stickerEditor = new StickerEditor({
  proManager: pro,
  onApply: ({ dataUrl, layout }) => {
    state.currentResultDataUrl = dataUrl;
    state.currentResultLayout = layout;
    state.currentResultCloudUrl = '';
    if (ui.el.resultPreviewImg) ui.el.resultPreviewImg.src = dataUrl;
    if (ui.el.resultLayoutSelect) ui.el.resultLayoutSelect.value = layout;
    if (state.gallery[0] && state.gallery[0].filename === state.currentFilename) {
      state.gallery[0].dataUrl = dataUrl;
      refreshGalleryUI();
    }
    audio.playLockComplete();
  }
});

let mediaRecorder = null;
let recordedChunks = [];

const state = {
  inputMode: 'gesture',
  phase: 'IDLE',
  currentFilterIdx: 0,
  frames: [],
  activeFrame: null,
  backgroundCanvas: null,
  rawCompositeCanvas: null,
  currentResultDataUrl: '',
  currentResultCloudUrl: '',
  currentRecapUrl: '',
  currentRecapExt: 'mp4',
  currentRecapMime: 'video/mp4',
  currentResultLayout: config.printLayout,
  currentFilename: '',
  shootingFrameIdx: -1,
  countdownTimerMs: 0,
  lastCountdownTick: 0,
  flashAlpha: 0,
  isRecordingRecap: false,
  cameraBooted: false,
  gallery: [],
  remoteHud: null,

  isMouseDragging: false,
  dragStart: { x: 0, y: 0 }
};

function isLdrGuest() {
  return Boolean(ldr && ldr.isActive && ldr.role === 'guest');
}

function setupBootLogoFallback() {
  const logoImg = document.getElementById('xpBrandLogoImg');
  const logoBox = document.getElementById('xpLogoImgBox');
  const fallbackEl = document.getElementById('xpFallbackEmblem');
  if (!logoImg || !logoBox || !fallbackEl) return;

  logoImg.onerror = () => {
    logoBox.classList.add('hidden');
    fallbackEl.classList.remove('hidden');
  };
  logoImg.onload = () => {
    logoBox.classList.remove('hidden');
    fallbackEl.classList.add('hidden');
  };
}

function currentFilter() {
  return FILTERS[state.currentFilterIdx] || FILTERS[0];
}

function getAvailableFilterIndices() {
  if (pro.isProActive()) return FILTERS.map((_, i) => i);
  return FILTERS.map((f, i) => (!f.isPro ? i : -1)).filter((i) => i >= 0);
}

function selectFilterByIndex(idx) {
  const f = FILTERS[idx];
  if (!f) return false;
  if (f.isPro && !pro.requirePro(`Filter "${f.name}" adalah koleksi eksklusif Kandra Pro (18+ filter retro).`)) {
    return false;
  }
  state.currentFilterIdx = idx;
  if (state.activeFrame) state.activeFrame.filterId = f.id;
  audio.playPinch();
  syncHud();
  return true;
}

// =========================================================
// INJEKSI TOMBOL TAHAP 2 (PRO BADGE, PICKER 18 FILTER, STUDIO STIKER)
// =========================================================
let proTopBtn = null;
let filterPickerModal = null;

function syncProButtons() {
  if (!proTopBtn) return;
  if (pro.isProActive()) {
    proTopBtn.textContent = '★ PRO AKTIF';
    proTopBtn.className = 'win-btn btn-ldr';
  } else {
    proTopBtn.textContent = '★ PRO 5K';
    proTopBtn.className = 'win-btn btn-support';
  }
}

function mountStage2Controls() {
  const boothControls = document.querySelector('.main-booth-window .titlebar-controls');
  if (boothControls && !document.getElementById('btnOpenKandraProTop')) {
    proTopBtn = document.createElement('button');
    proTopBtn.id = 'btnOpenKandraProTop';
    proTopBtn.type = 'button';
    proTopBtn.addEventListener('click', () => pro.openModal());
    boothControls.prepend(proTopBtn);
    syncProButtons();
  }

  const quickActions = document.querySelector('.hud-quick-actions');
  if (quickActions && !document.getElementById('btnOpenFilterPicker')) {
    const pickerBtn = document.createElement('button');
    pickerBtn.id = 'btnOpenFilterPicker';
    pickerBtn.type = 'button';
    pickerBtn.className = 'win-btn';
    pickerBtn.textContent = `✦ Filter (${FILTERS.length})`;
    pickerBtn.addEventListener('click', openFilterPicker);
    quickActions.prepend(pickerBtn);
  }

  const resultActions = document.querySelector('.result-actions');
  if (resultActions && !document.getElementById('btnOpenStickerStudio')) {
    const studioBtn = document.createElement('button');
    studioBtn.id = 'btnOpenStickerStudio';
    studioBtn.type = 'button';
    studioBtn.className = 'win-btn btn-support full-width';
    studioBtn.textContent = '✦ Hias Stiker (126+), Bingkai & Watermark';
    studioBtn.addEventListener('click', () => {
      if (!state.rawCompositeCanvas) return;
      stickerEditor.open({
        rawComposite: state.rawCompositeCanvas,
        config,
        layout: state.currentResultLayout
      });
    });
    resultActions.prepend(studioBtn);
  }

  if (ui.el.resultLayoutSelect) {
    ui.el.resultLayoutSelect.innerHTML = PRINT_TEMPLATES.map(
      (t) => `<option value="${t.id}">${t.name}</option>`
    ).join('');
    ui.el.resultLayoutSelect.value = state.currentResultLayout;
  }
}

function openFilterPicker() {
  if (!filterPickerModal) {
    filterPickerModal = document.createElement('div');
    filterPickerModal.className = 'modal-backdrop hidden';
    filterPickerModal.style.zIndex = '130';
    filterPickerModal.innerHTML = `
      <div class="xp-window modal-window" style="max-width:580px;">
        <div class="xp-titlebar">
          <div class="titlebar-left"><span class="titlebar-text">✦ Pilih Filter & Gaya Bingkai (${FILTERS.length} Koleksi)</span></div>
          <div class="titlebar-controls">
            <button type="button" id="btnCloseFilterPicker" class="xp-ctrl-btn xp-ctrl-close">×</button>
          </div>
        </div>
        <div class="modal-body" id="filterPickerBody" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:8px;"></div>
      </div>
    `;
    document.body.appendChild(filterPickerModal);
    filterPickerModal.querySelector('#btnCloseFilterPicker').addEventListener('click', () => {
      filterPickerModal.classList.add('hidden');
    });
    filterPickerModal.addEventListener('click', (ev) => {
      if (ev.target === filterPickerModal) filterPickerModal.classList.add('hidden');
    });
  }

  const isPro = pro.isProActive();
  const body = filterPickerModal.querySelector('#filterPickerBody');
  body.innerHTML = FILTERS.map((f, idx) => {
    const active = idx === state.currentFilterIdx;
    const locked = f.isPro && !isPro;
    return `
      <button type="button" data-fidx="${idx}" class="win-btn ${active ? 'btn-primary' : ''}" style="justify-content:space-between;padding:9px 8px;border-left:5px solid ${f.accent};">
        <span style="overflow:hidden;text-overflow:ellipsis;">${f.name}</span>
        <span style="font-size:9px;padding:1px 4px;border-radius:3px;background:${locked ? '#f59e0b' : 'rgba(0,0,0,0.16)'};color:${locked ? '#111' : 'inherit'};">${locked ? 'PRO' : f.badge}</span>
      </button>
    `;
  }).join('');

  body.querySelectorAll('button[data-fidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.fidx);
      if (selectFilterByIndex(idx)) {
        filterPickerModal.classList.add('hidden');
      }
    });
  });

  filterPickerModal.classList.remove('hidden');
}

async function ensureCameraStarted() {
  if (state.cameraBooted && camera.isReady) return;
  await camera.startWebcam({
    deviceId: config.cameraDeviceId,
    resolution: config.cameraResolution
  });
  state.cameraBooted = true;
  const devices = await camera.listVideoDevices();
  ui.populateCameraDevices(devices, config.cameraDeviceId);
  ui.setModeButtons(state.inputMode, camera.isDemoMode, ldr.isActive);
  syncHud();
}

function startRecapRecording() {
  if (!config.recordRecap || state.isRecordingRecap) return;
  if (typeof MediaRecorder === 'undefined' || !stageCanvas.captureStream) return;

  recordedChunks = [];
  const stream = stageCanvas.captureStream(24);
  const candidates = [
    'video/mp4;codecs=avc1.4d0028',
    'video/mp4;codecs=avc1.42E01F',
    'video/mp4;codecs=avc1',
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    ''
  ];

  for (const mimeType of candidates) {
    if (mimeType && !MediaRecorder.isTypeSupported(mimeType)) continue;
    try {
      const options = { videoBitsPerSecond: 3500000 };
      if (mimeType) options.mimeType = mimeType;

      const recorder = new MediaRecorder(stream, options);
      const actualMime = recorder.mimeType || mimeType || 'video/mp4';

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
      };

      recorder.start(250);
      mediaRecorder = recorder;
      state.currentRecapMime = actualMime;
      state.currentRecapExt = actualMime.includes('webm') ? 'webm' : 'mp4';
      state.isRecordingRecap = true;
      return;
    } catch {
      // Coba kandidat codec berikutnya
    }
  }

  state.isRecordingRecap = false;
}

function abortRecapRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.onstop = null;
    mediaRecorder.ondataavailable = null;
    try {
      mediaRecorder.stop();
    } catch {
      // Abaikan
    }
  }
  mediaRecorder = null;
  recordedChunks = [];
  state.isRecordingRecap = false;
}

function stopRecapRecording() {
  return new Promise((resolve) => {
    if (!mediaRecorder || mediaRecorder.state === 'inactive') {
      state.isRecordingRecap = false;
      resolve('');
      return;
    }
    const activeRecorder = mediaRecorder;
    activeRecorder.onstop = () => {
      state.isRecordingRecap = false;
      mediaRecorder = null;
      if (state.currentRecapUrl) URL.revokeObjectURL(state.currentRecapUrl);
      if (recordedChunks.length > 0) {
        const blobType = state.currentRecapMime || 'video/mp4';
        const blob = new Blob(recordedChunks, { type: blobType });
        state.currentRecapUrl = URL.createObjectURL(blob);
        resolve(state.currentRecapUrl);
      } else {
        resolve('');
      }
    };
    activeRecorder.stop();
  });
}

function cycleFilter() {
  if (isLdrGuest()) return;
  const allowed = getAvailableFilterIndices();
  const pos = allowed.indexOf(state.currentFilterIdx);
  const nextIdx = allowed[(pos + 1) % allowed.length];
  state.currentFilterIdx = nextIdx;
  if (state.activeFrame) state.activeFrame.filterId = currentFilter().id;
  audio.playPinch();
  syncHud();
}

function spawnFrame(rect) {
  if (isLdrGuest()) return;
  if (state.frames.length >= config.maxFrames) return;
  if (state.phase === 'FRAME_COUNTDOWN' || state.phase === 'RESULT') return;

  state.activeFrame = {
    id: crypto.randomUUID(),
    x: rect.x,
    y: rect.y,
    width: rect.width,
    height: rect.height,
    angle: rect.angle || 0,
    filterId: currentFilter().id,
    snapshotCanvas: null
  };
  audio.playSpawn();
  syncHud();
}

function lockActiveFrame() {
  if (isLdrGuest()) return;
  if (!state.activeFrame) return;
  if (state.frames.length >= config.maxFrames) return;

  state.frames.push({ ...state.activeFrame });
  state.activeFrame = null;
  audio.playLockComplete();

  state.phase = 'BG_COUNTDOWN';
  state.countdownTimerMs = config.countdownSec * 1000;
  state.lastCountdownTick = config.countdownSec + 1;

  startRecapRecording();
  syncHud();
}

function undoLastFrame() {
  if (isLdrGuest()) return;
  if (state.phase === 'FRAME_COUNTDOWN') return;
  if (state.activeFrame) state.activeFrame = null;
  else state.frames.pop();

  if (state.frames.length === 0) {
    abortRecapRecording();
    state.phase = 'IDLE';
    state.countdownTimerMs = 0;
  } else {
    state.countdownTimerMs = config.countdownSec * 1000;
  }
  syncHud();
}

function resetSession() {
  if (isLdrGuest()) return;
  abortRecapRecording();
  state.phase = 'IDLE';
  state.frames = [];
  state.activeFrame = null;
  state.backgroundCanvas = null;
  state.rawCompositeCanvas = null;
  state.currentResultCloudUrl = '';
  state.shootingFrameIdx = -1;
  state.countdownTimerMs = 0;
  gesture.resetHold();
  syncHud();
}

function triggerShootNow() {
  if (isLdrGuest()) return;
  if (state.frames.length === 0) return;
  if (state.phase === 'FRAME_COUNTDOWN') return;

  state.activeFrame = null;
  state.phase = 'BG_COUNTDOWN';
  state.countdownTimerMs = 2200;
  state.lastCountdownTick = 3;
  startRecapRecording();
  syncHud();
}

function captureSnapshot(liveSourceCanvas) {
  audio.playShutter();
  state.flashAlpha = 0.92;

  if (state.phase === 'BG_COUNTDOWN') {
    if (!state.isRecordingRecap) startRecapRecording();
    state.backgroundCanvas = document.createElement('canvas');
    state.backgroundCanvas.width = STAGE_W;
    state.backgroundCanvas.height = STAGE_H;
    state.backgroundCanvas.getContext('2d').drawImage(liveSourceCanvas, 0, 0);

    state.activeFrame = null;
    state.phase = 'FRAME_COUNTDOWN';
    state.shootingFrameIdx = 0;
    state.countdownTimerMs = config.countdownSec * 1000;
    state.lastCountdownTick = config.countdownSec + 1;
    syncHud({ shutter: true });
    return;
  }

  if (state.phase === 'FRAME_COUNTDOWN') {
    const frame = state.frames[state.shootingFrameIdx];
    const filter = getFilterById(frame.filterId);

    const innerW = Math.max(80, frame.width - 12);
    const innerH = Math.max(80, frame.height - 36);
    const upScale = Math.min(2, Math.max(1, 360 / Math.min(innerW, innerH)));

    const snap = document.createElement('canvas');
    snap.width = Math.round(innerW * upScale);
    snap.height = Math.round(innerH * upScale);
    const sCtx = snap.getContext('2d');
    renderFilteredViewport(
      sCtx,
      liveSourceCanvas,
      0,
      0,
      snap.width,
      snap.height,
      filter,
      performance.now() / 1000
    );
    frame.snapshotCanvas = snap;

    if (state.shootingFrameIdx + 1 < state.frames.length) {
      state.shootingFrameIdx += 1;
      state.countdownTimerMs = config.countdownSec * 1000;
      state.lastCountdownTick = config.countdownSec + 1;
      syncHud({ shutter: true });
    } else {
      syncHud({ shutter: true });
      finishSession();
    }
  }
}

async function handleCloudinaryUpload() {
  if (!state.currentResultDataUrl) return;
  if (!isCloudinaryConfigured()) {
    await ui.showCloudSoftcopyQR(
      '',
      'Cloudinary belum diatur di .env.local / Cloudflare. Pakai tombol Download PNG dulu ya!'
    );
    return;
  }
  try {
    await ui.showCloudSoftcopyQR('', 'Mengunggah foto ke Cloudinary...');
    const url = await uploadPhotoToCloudinary(state.currentResultDataUrl, state.currentFilename);
    state.currentResultCloudUrl = url;
    await ui.showCloudSoftcopyQR(url, 'Berhasil! Scan QR ini dengan kamera HP untuk unduh foto.');
  } catch (err) {
    await ui.showCloudSoftcopyQR('', err.message);
  }
}

async function finishSession() {
  const recapUrl = await stopRecapRecording();
  state.phase = 'RESULT';
  state.shootingFrameIdx = -1;
  state.rawCompositeCanvas = renderCompositeRaw(state.backgroundCanvas, state.frames);
  state.currentResultLayout = config.printLayout;
  state.currentResultCloudUrl = '';
  stickerEditor.resetStickers();

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  state.currentFilename = `${ldr.isActive ? 'KANDRA_LDR' : 'KANDRA'}_${ts}.png`;

  updateResultPreview(state.currentResultLayout);
  audio.playComplete();

  state.gallery.unshift({
    id: crypto.randomUUID(),
    filename: state.currentFilename,
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    dataUrl: state.currentResultDataUrl
  });
  refreshGalleryUI();
  ui.showResult(
    state.currentResultDataUrl,
    state.currentResultLayout,
    state.currentFilename,
    Boolean(recapUrl),
    state.currentRecapExt
  );

  if (ldr.isConnected && ldr.role === 'host') {
    ldr.sendData({
      type: 'SHARE_RESULT',
      filename: state.currentFilename,
      dataUrl: state.currentResultDataUrl
    });
  }

  if (config.autoPrint) ui.triggerPrint(state.currentResultDataUrl);
  syncHud();
}

function updateResultPreview(layout) {
  if (!state.rawCompositeCanvas) return;
  const tpl = PRINT_TEMPLATES.find((t) => t.id === layout);
  if (tpl?.isPro && !pro.requirePro(`Template bingkai "${tpl.name}" khusus Kandra Pro (24 Jam).`)) {
    if (ui.el.resultLayoutSelect) ui.el.resultLayoutSelect.value = state.currentResultLayout;
    return;
  }
  state.currentResultLayout = layout;
  stickerEditor.layout = layout;
  const printCanvas = stickerEditor.buildFinalCanvas(state.rawCompositeCanvas, config, layout);
  state.currentResultDataUrl = printCanvas.toDataURL('image/png');
  ui.el.resultPreviewImg.src = state.currentResultDataUrl;
}

function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

function refreshGalleryUI() {
  ui.renderGallery(
    state.gallery,
    (item) => downloadDataUrl(item.dataUrl, item.filename),
    (id) => {
      state.gallery = state.gallery.filter((x) => x.id !== id);
      refreshGalleryUI();
    }
  );
}

// Retro Music Player (Gimmick XP)
const musicPlayer = new RetroMusicPlayer(playerVizCanvas, (pState) => {
  ui.syncPlayerUI(pState);
});

// LDR Manager (hingga 6 orang via Host-Relay stageCanvas)
const ldr = new LDRManager(remoteVideo, {
  onStatus: (text) => ui.setLdrStatus(text),
  onRoomCreated: (code) => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}`;
    ui.showLdrHostRoom(code, inviteUrl);
  },
  onConnected: (code) => {
    audio.playConnected();
    state.remoteHud = null;
    ui.setLdrConnectedUI(true, code);
    ui.setModeButtons(state.inputMode, camera.isDemoMode, true);
    if (ldr.role === 'host') {
      ldr.sendData({ type: 'SET_LAYOUT', layout: ldr.layout });
    }
    syncHud();
  },
  onDisconnected: () => {
    state.remoteHud = null;
    ui.setLdrConnectedUI(false);
    ui.setModeButtons(state.inputMode, camera.isDemoMode, false);
    syncHud();
  },
  onPeersChange: () => {
    if (ldr.role === 'host' && ldr.isConnected) {
      ldr.sendData({ type: 'SET_LAYOUT', layout: ldr.layout });
    }
    syncHud();
  },
  onMessage: (msg) => {
    if (!msg || !msg.type) return;
    if (msg.type === 'SET_LAYOUT') {
      ldr.layout = msg.layout;
      if (ui.el.ldrLayoutSelect) ui.el.ldrLayoutSelect.value = msg.layout;
    } else if (msg.type === 'SYNC_HOST_HUD' && ldr.role === 'guest') {
      state.remoteHud = msg;
      if (msg.countdownTick > 0) audio.playCountdown(msg.countdownTick);
      if (msg.shutter) audio.playShutter();
      syncHud();
    } else if (msg.type === 'SHARE_RESULT' && msg.dataUrl) {
      audio.playComplete();
      state.currentResultDataUrl = msg.dataUrl;
      state.currentFilename = msg.filename || 'KANDRA_LDR.png';
      ui.showResult(state.currentResultDataUrl, config.printLayout, state.currentFilename, false);
    }
  }
});

// Gesture Controller
const gesture = new GestureController({
  onSpawnFrame: (rect) => spawnFrame(rect),
  onUpdateActiveFrame: (rect) => {
    if (isLdrGuest() || !state.activeFrame || state.isMouseDragging) return;
    Object.assign(state.activeFrame, rect);
  },
  onPinchFilter: () => cycleFilter(),
  onLockFrame: () => lockActiveFrame()
});

// UI Manager
const ui = new UIManager({
  onWindowStateChange: (name, isOpen) => {
    audio.playClick();
    if (name === 'booth' && isOpen) {
      ensureCameraStarted();
    }
  },
  onPlayerToggle: () => musicPlayer.toggle(),
  onPlayerNext: () => musicPlayer.next(),
  onPlayerPrev: () => musicPlayer.prev(),
  onVolumeChange: (vol) => {
    config = saveConfig({ ...config, masterVolume: vol, isMuted: vol === 0 ? true : false });
    audio.setMasterVolume(vol);
    audio.setMuted(config.isMuted);
    musicPlayer.setVolume(vol);
    musicPlayer.setMuted(config.isMuted);
    ui.syncVolumeUI(vol, config.isMuted);
  },
  onMuteChange: (muted) => {
    config = saveConfig({ ...config, isMuted: muted });
    audio.setMuted(muted);
    musicPlayer.setMuted(muted);
    ui.syncVolumeUI(config.masterVolume, muted);
  },
  onLoadComments: async () => {
    const res = await fetchGuestbookComments();
    ui.renderComments(res);
  },
  onSubmitComment: async ({ name, filterUsed, message, attachPhoto }) => {
    ui.setCommentSubmitting(true);
    try {
      let photoUrl = '';
      if (attachPhoto && state.currentResultDataUrl) {
        if (state.currentResultCloudUrl) {
          photoUrl = state.currentResultCloudUrl;
        } else if (isCloudinaryConfigured()) {
          photoUrl = await uploadPhotoToCloudinary(state.currentResultDataUrl, state.currentFilename);
          state.currentResultCloudUrl = photoUrl;
        }
      }
      await addGuestbookComment({ name, filterUsed, message, photoUrl });
      audio.playLockComplete();
      ui.clearCommentForm();
      const res = await fetchGuestbookComments();
      ui.renderComments(res);
    } catch (err) {
      alert(err.message || 'Gagal menyimpan komentar.');
    } finally {
      ui.setCommentSubmitting(false);
    }
  },
  onReplayXpBoot: () => runXpBootAnimation(),

  onSetInputMode: (mode) => {
    state.inputMode = mode;
    ui.setModeButtons(state.inputMode, camera.isDemoMode, ldr.isActive);
    syncHud();
  },
  onToggleDemoCam: async () => {
    if (camera.isDemoMode) {
      await camera.startWebcam({
        deviceId: config.cameraDeviceId,
        resolution: config.cameraResolution
      });
    } else {
      camera.startDemoMode();
    }
    ui.setModeButtons(state.inputMode, camera.isDemoMode, ldr.isActive);
    syncHud();
  },
  onCycleFilter: cycleFilter,
  onLockFrame: lockActiveFrame,
  onUndoFrame: undoLastFrame,
  onShootNow: () => triggerShootNow(),
  onResetSession: resetSession,
  onChangeResultLayout: updateResultPreview,
  onDownloadResult: () => downloadDataUrl(state.currentResultDataUrl, state.currentFilename),
  onDownloadRecap: () => {
    if (state.currentRecapUrl) {
      downloadDataUrl(
        state.currentRecapUrl,
        state.currentFilename.replace(/\.png$/i, `_recap.${state.currentRecapExt}`)
      );
    }
  },
  onUploadCloudinary: handleCloudinaryUpload,
  onPrintResult: () => ui.triggerPrint(state.currentResultDataUrl),

  onLdrCreateRoom: async () => {
    if (
      !pro.requirePro(
        'Buat Room LDR hingga 6 orang membutuhkan Kandra Pro (24 Jam). Teman yang diundang tetap gratis!'
      )
    ) {
      return;
    }
    await ensureCameraStarted();
    const selectedLayout = ui.el.ldrLayoutSelect ? ui.el.ldrLayoutSelect.value : ldr.layout;
    ldr.setLayout(selectedLayout);
    // Stream langsung stageCanvas agar seluruh device tamu melihat bingkai & timer Host secara real-time
    ldr.createRoom(camera.getActiveStream(), () => {
      return stageCanvas && stageCanvas.captureStream
        ? stageCanvas.captureStream(24)
        : camera.getActiveStream();
    });
  },
  onLdrJoinRoom: async (code) => {
    await ensureCameraStarted();
    ldr.joinRoom(code, camera.getActiveStream());
  },
  onLdrCopyInvite: async () => {
    if (!ldr.roomCode) return;
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(ldr.roomCode)}`;
    try {
      await navigator.clipboard.writeText(inviteUrl);
      ui.setLdrStatus(`Link undangan Room ${ldr.roomCode} berhasil disalin!`);
    } catch {
      ui.setLdrStatus(`Salin manual kode ini: ${ldr.roomCode}`);
    }
  },
  onLdrChangeLayout: (layout) => {
    ldr.setLayout(layout);
    syncHud();
  },
  onLdrSoloTest: async () => {
    await ensureCameraStarted();
    const layout = ui.el.ldrLayoutSelect ? ui.el.ldrLayoutSelect.value : ldr.layout;
    ldr.setLayout(layout);
    const demoCount = layout === 'grid-3x2' ? 6 : layout === 'grid-2x2' ? 4 : 2;
    ldr.startSoloTest(demoCount);
    ui.el.ldrModal.classList.add('hidden');
  },
  onLdrDisconnect: () => ldr.disconnect(),

  onRefreshCameras: async () => {
    const devices = await camera.listVideoDevices();
    ui.populateCameraDevices(devices, config.cameraDeviceId);
  },
  onSaveConfig: async (nextCfg) => {
    if (nextCfg.showWatermark === false && !pro.isProActive()) {
      nextCfg.showWatermark = true;
      pro.openModal('Menghapus watermark membutuhkan Kandra Pro (24 Jam).');
    }

    const camChanged =
      nextCfg.cameraDeviceId !== config.cameraDeviceId ||
      nextCfg.cameraResolution !== config.cameraResolution;

    config = saveConfig({ ...config, ...nextCfg });
    ui.syncConfig(config);
    gesture.setCalibration({
      gestureConfidence: config.gestureConfidence,
      pinchSensitivity: config.pinchSensitivity
    });

    if (camChanged && state.cameraBooted && !camera.isDemoMode) {
      await camera.startWebcam({
        deviceId: config.cameraDeviceId,
        resolution: config.cameraResolution
      });
    }
    syncHud();
  },
  onResetConfig: () => {
    config = resetConfig();
    audio.setMasterVolume(config.masterVolume);
    audio.setMuted(config.isMuted);
    musicPlayer.setVolume(config.masterVolume);
    musicPlayer.setMuted(config.isMuted);
    ui.syncConfig(config);
    gesture.setCalibration({
      gestureConfidence: config.gestureConfidence,
      pinchSensitivity: config.pinchSensitivity
    });
    syncHud();
  },
  onRefreshGallery: refreshGalleryUI
});

function syncHud(syncOpts = {}) {
  // Jika perangkat ini adalah Tamu LDR, tampilkan panduan & status langsung dari Host
  if (isLdrGuest()) {
    const rh = state.remoteHud;
    ui.updateHud({
      statusBadge: rh?.badge || 'LDR GUEST • LIVE',
      prompt:
        rh?.prompt ||
        'Terhubung ke Room Host! Lihat bingkai & timer di layar — siapkan pose terbaikmu.',
      filterName: rh?.filterName || currentFilter().name,
      frameCount: rh?.frameCount ?? 0,
      maxFrames: rh?.maxFrames ?? config.maxFrames,
      hasActiveFrame: false,
      isShooting: true
    });
    return;
  }

  const proTag = pro.isProActive() ? ' • PRO' : '';
  let badge = `${camera.isDemoMode ? 'DEMO CAM' : 'WEBCAM LIVE'}${proTag}`;
  let prompt = 'Bentuk DIAMOND dengan kedua tangan untuk membuat bingkai — atau klik & tarik dengan mouse.';

  if (state.activeFrame) {
    prompt = 'Tarik & putar bingkai dengan ujung jari / PINCH atau [F] ganti filter / Tahan 2 detik atau [L] kunci.';
  } else if (state.phase === 'BG_COUNTDOWN') {
    badge = 'BG COUNTDOWN';
    prompt = `Pose untuk LATAR BELAKANG! (${Math.ceil(state.countdownTimerMs / 1000)}d) — atau gambar bingkai tambahan.`;
  } else if (state.phase === 'FRAME_COUNTDOWN') {
    badge = `SHOOTING #${state.shootingFrameIdx + 1}`;
    prompt = `Pose di dalam BINGKAI #${state.shootingFrameIdx + 1} (${getFilterById(state.frames[state.shootingFrameIdx].filterId).name})!`;
  } else if (state.phase === 'RESULT') {
    badge = 'SESSION DONE';
    prompt = 'Foto selesai! Hias dengan 126 stiker unik, ganti bingkai, atau unduh PNG & MP4.';
  } else if (ldr.isActive) {
    const total = ldr.getParticipantCount();
    badge = `LDR ${total}/6${proTag}`;
    prompt = `Mode LDR (${total}/6 orang) Aktif! Bingkai & timer yang kamu buat langsung tampil di semua device temanmu.`;
  }

  ui.updateHud({
    statusBadge: badge,
    prompt,
    filterName: currentFilter().name,
    frameCount: state.frames.length,
    maxFrames: config.maxFrames,
    hasActiveFrame: Boolean(state.activeFrame),
    isShooting: state.phase === 'FRAME_COUNTDOWN'
  });

  // Kirim status HUD + bunyi countdown/shutter ke seluruh perangkat tamu LDR
  if (ldr.isConnected && ldr.role === 'host') {
    ldr.sendData({
      type: 'SYNC_HOST_HUD',
      badge,
      prompt,
      filterName: currentFilter().name,
      frameCount: state.frames.length,
      maxFrames: config.maxFrames,
      phase: state.phase,
      countdownTick: syncOpts.countdownTick || 0,
      shutter: Boolean(syncOpts.shutter)
    });
  }
}

function getCanvasCoords(ev) {
  const rect = stageCanvas.getBoundingClientRect();
  const stageRatio = STAGE_W / STAGE_H;
  const rectRatio = rect.width / rect.height;

  let drawW = rect.width;
  let drawH = rect.height;
  let offsetX = 0;
  let offsetY = 0;

  if (rectRatio > stageRatio) {
    drawW = rect.height * stageRatio;
    offsetX = (rect.width - drawW) / 2;
  } else {
    drawH = rect.width / stageRatio;
    offsetY = (rect.height - drawH) / 2;
  }

  const x = ((ev.clientX - rect.left - offsetX) * STAGE_W) / drawW;
  const y = ((ev.clientY - rect.top - offsetY) * STAGE_H) / drawH;

  return {
    x: Math.max(0, Math.min(STAGE_W, x)),
    y: Math.max(0, Math.min(STAGE_H, y))
  };
}

stageCanvas.addEventListener('pointerdown', (ev) => {
  if (isLdrGuest()) return;
  if (state.phase === 'FRAME_COUNTDOWN' || state.phase === 'RESULT') return;
  if (state.frames.length >= config.maxFrames) return;

  const pt = getCanvasCoords(ev);
  state.isMouseDragging = true;
  state.dragStart = pt;
  spawnFrame({ x: pt.x, y: pt.y, width: 180, height: 130, angle: 0 });
});

stageCanvas.addEventListener('pointermove', (ev) => {
  if (isLdrGuest() || !state.isMouseDragging || !state.activeFrame) return;
  const pt = getCanvasCoords(ev);
  const dx = pt.x - state.dragStart.x;
  const dy = pt.y - state.dragStart.y;

  state.activeFrame.x = (state.dragStart.x + pt.x) / 2;
  state.activeFrame.y = (state.dragStart.y + pt.y) / 2;
  state.activeFrame.width = Math.max(170, Math.min(STAGE_W - 24, Math.abs(dx)));
  state.activeFrame.height = Math.max(145, Math.min(STAGE_H - 24, Math.abs(dy)));
});

window.addEventListener('pointerup', () => {
  if (!state.isMouseDragging) return;
  state.isMouseDragging = false;
  if (state.activeFrame && state.activeFrame.width < 175 && state.activeFrame.height < 150) {
    state.activeFrame.width = 320;
    state.activeFrame.height = 220;
  }
});

stageCanvas.addEventListener(
  'wheel',
  (ev) => {
    if (isLdrGuest() || !state.activeFrame) return;
    ev.preventDefault();
    const delta = ev.deltaY > 0 ? 0.06 : -0.06;
    state.activeFrame.angle = Math.max(-1.22, Math.min(1.22, state.activeFrame.angle + delta));
  },
  { passive: false }
);

window.addEventListener('keydown', (ev) => {
  if (!ui.isBoothVisible() || isLdrGuest()) return;
  if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT' || ev.target.tagName === 'TEXTAREA') return;
  const key = ev.key.toLowerCase();
  if (key === 'f') cycleFilter();
  if (key === 'l' || key === 'enter') lockActiveFrame();
  if (key === 'z') undoLastFrame();
  if (key === 'r') resetSession();
  if (ev.code === 'Space') {
    ev.preventDefault();
    triggerShootNow();
  }
});

// Main Render Loop (60 FPS)
let lastTime = performance.now();
let fpsFrames = 0;
let fpsLastCheck = performance.now();

function loop(now) {
  const dtMs = Math.min(60, now - lastTime);
  lastTime = now;
  const timeSec = now / 1000;

  musicPlayer.renderVisualizer();

  if (ui.isBoothVisible() && camera.isReady) {
    fpsFrames += 1;
    if (now - fpsLastCheck >= 600) {
      ui.updateFps(Math.round((fpsFrames * 1000) / (now - fpsLastCheck)));
      fpsFrames = 0;
      fpsLastCheck = now;
    }

    const localSource = camera.getSource(timeSec);
    const remoteSources = ldr.getRemoteSources(timeSec);

    const liveSourceCanvas = createComposedSourceCanvas({
      localSource,
      remoteSources,
      width: STAGE_W,
      height: STAGE_H,
      mirrorLocal: !camera.isDemoMode && config.mirrorCamera,
      brightnessBoost: config.brightnessBoost,
      ldrActive: ldr.isActive,
      ldrRole: ldr.role,
      ldrLayout: ldr.layout
    });

    const guestMode = isLdrGuest();

    if (!guestMode && state.inputMode === 'gesture' && !camera.isDemoMode) {
      gesture.processVideoFrame(webcamVideo);
    }

    const allowGestures =
      !guestMode &&
      state.inputMode === 'gesture' &&
      !camera.isDemoMode &&
      !state.isMouseDragging &&
      (state.phase === 'IDLE' || state.phase === 'BG_COUNTDOWN');

    const { mappedHands, holdProgress } = gesture.update({
      dtMs,
      stageW: STAGE_W,
      stageH: STAGE_H,
      mirrorCamera: config.mirrorCamera,
      activeFrame: guestMode ? null : state.activeFrame,
      lockHoldMs: config.lockHoldMs,
      allowGestures
    });

    let countdownValue = 0;
    if (!guestMode && (state.phase === 'BG_COUNTDOWN' || state.phase === 'FRAME_COUNTDOWN') && !state.activeFrame) {
      state.countdownTimerMs -= dtMs;
      countdownValue = Math.max(0, Math.ceil(state.countdownTimerMs / 1000));

      if (countdownValue > 0 && countdownValue < state.lastCountdownTick) {
        state.lastCountdownTick = countdownValue;
        audio.playCountdown(countdownValue);
        syncHud({ countdownTick: countdownValue });
      }

      if (state.countdownTimerMs <= 0) {
        captureSnapshot(liveSourceCanvas);
      }
    }

    if (state.flashAlpha > 0) {
      state.flashAlpha = Math.max(0, state.flashAlpha - dtMs * 0.0038);
    }

    renderStage(stageCtx, {
      width: STAGE_W,
      height: STAGE_H,
      liveSourceCanvas,
      backgroundCanvas: guestMode ? null : state.backgroundCanvas,
      frames: guestMode ? [] : state.frames,
      activeFrame: guestMode ? null : state.activeFrame,
      phase: guestMode ? 'IDLE' : state.phase,
      shootingFrameIdx: guestMode ? -1 : state.shootingFrameIdx,
      countdownValue: guestMode ? 0 : countdownValue,
      flashAlpha: guestMode ? 0 : state.flashAlpha,
      holdProgress: guestMode ? 0 : holdProgress,
      mappedHands: guestMode ? [] : mappedHands,
      isRecordingRecap: guestMode ? false : state.isRecordingRecap,
      timeSec
    });
  }

  requestAnimationFrame(loop);
}

// =========================================================
// WINDOWS XP BOOT SEQUENCE
// =========================================================
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function setBootStatus(text) {
  const el = document.getElementById('xpBootStatus');
  if (el) el.textContent = text;
}

async function runXpBootAnimation() {
  const bootScreen = document.getElementById('xpBootScreen');
  const bootStage = document.getElementById('xpBootStage');
  const welcomeStage = document.getElementById('xpWelcomeStage');
  if (!bootScreen || !bootStage || !welcomeStage) return;

  bootScreen.style.display = 'block';
  bootScreen.classList.remove('xp-fade-out');
  bootStage.classList.remove('stage-out');
  welcomeStage.classList.remove('stage-in');

  setBootStatus('Memuat Desktop Kandra Studio XP & 18 filter retro...');
  await sleep(500);

  setBootStatus('Menyiapkan MediaPipe Hands, 126 Stiker & Mode LDR...');
  await sleep(550);

  setBootStatus('Menghubungkan folder Komentar Pengunjung...');
  await sleep(500);

  bootStage.classList.add('stage-out');
  await sleep(220);
  welcomeStage.classList.add('stage-in');
  audio.playXpChime();
  await sleep(750);

  bootScreen.classList.add('xp-fade-out');
  setTimeout(() => {
    bootScreen.style.display = 'none';
  }, 560);
}

async function boot() {
  setupBootLogoFallback();
  mountStage2Controls();

  audio.setMasterVolume(config.masterVolume);
  audio.setMuted(config.isMuted);
  musicPlayer.setVolume(config.masterVolume);
  musicPlayer.setMuted(config.isMuted);
  ui.syncConfig(config);
  ui.syncPlayerUI(musicPlayer.getState());

  if (window.innerWidth <= 960) {
    ui.closeWindow('player');
  }

  gesture.init({
    gestureConfidence: config.gestureConfidence,
    pinchSensitivity: config.pinchSensitivity
  });

  fetchGuestbookComments().then((res) => ui.renderComments(res));

  requestAnimationFrame(loop);
  await runXpBootAnimation();

  const params = new URLSearchParams(window.location.search);
  const inviteRoom = params.get('room');
  if (inviteRoom) {
    ui.openWindow('booth');
    ui.openLdrModal(inviteRoom);
  }
}

boot();