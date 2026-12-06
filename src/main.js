import './styles/main.css';
import { loadConfig, saveConfig, resetConfig } from './modules/config.js';
import {
  FILTERS,
  getFilterById,
  renderFilteredViewport,
  drawQuadRetroFrameChrome,
  getFrameCorners,
  getFrameInnerCorners,
  getQuadBounds,
  traceQuadPath
} from './modules/filters.js';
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
  STRIP_CAM_RECT,
  PRINT_TEMPLATES,
  STRIP_TEMPLATES,
  getParticipantTileRect,
  createComposedSourceCanvas,
  renderStage,
  renderCompositeRaw
} from './modules/renderer.js';
import { UIManager } from './modules/ui.js';

const STAGE_W = 1280;
const STAGE_H = 720;
const MAX_LDR_FREE = 2;
const MAX_LDR_PRO = 6;
const CLIENT_ID = crypto.randomUUID().slice(0, 8);

const stageCanvas = document.getElementById('stageCanvas');
const stageCtx = stageCanvas.getContext('2d');
const webcamVideo = document.getElementById('webcamVideo');
const remoteVideo = document.getElementById('remoteVideo');
const playerVizCanvas = document.getElementById('playerVizCanvas');

let config = loadConfig();
const audio = new RetroAudio(() => config.soundEnabled);
const camera = new CameraManager(webcamVideo);

function isProLdrLayout(layout) {
  return layout === 'grid-2x2' || layout === 'grid-3x2';
}

const pro = new ProManager({
  onStatusChange: (isPro) => {
    if (isPro) audio.playComplete();
    syncProButtons();
    if (typeof ldr !== 'undefined' && ldr) {
      ldr.setMaxParticipants?.(isPro ? MAX_LDR_PRO : MAX_LDR_FREE);
    }
    if (stickerEditor && !stickerEditor.modalEl.classList.contains('hidden')) {
      stickerEditor._renderPanel();
      stickerEditor.renderPreview();
    }
    syncHud();
  }
});
window.openKandraPro = () => pro.openModal();

function getMaxLdrParticipants() {
  return pro.isProActive() ? MAX_LDR_PRO : MAX_LDR_FREE;
}

const stickerEditor = new StickerEditor({
  proManager: pro,
  onApply: ({ dataUrl, layout }) => {
    state.currentResultDataUrl = dataUrl;
    state.currentResultLayout = layout;
    if (layout && layout.startsWith('strip-')) {
      state.stripThemeId = layout;
      if (hudStripThemeSelect) hudStripThemeSelect.value = layout;
    }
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
  boothMode: 'freeform', // 'freeform' | 'strip'
  stripCols: 2, // Lebar: 1..3 (mentok 2 jika stripRows === 3)
  stripRows: 2, // Panjang: 1..3 (mentok 2 jika stripCols === 3)
  stripThemeId: 'strip-xp',
  phase: 'IDLE',
  currentFilterIdx: 0,
  frames: [],
  activeFrame: null,
  remoteActiveFrames: {},
  guestSlotMap: {},
  myGuestSlot: 1,
  remoteTotalParticipants: 2,
  stripPhotos: [],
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
  lastGuestSyncAt: 0,

  isMouseDragging: false,
  dragCornerIdx: -1,
  isMovingFrame: false,
  dragStart: { x: 0, y: 0 },
  dragOriginCorners: null
};

function injectCompactHudStyles() {
  if (document.getElementById('kandra-compact-hud-css')) return;
  const style = document.createElement('style');
  style.id = 'kandra-compact-hud-css';
  style.textContent = `
    .stage-hud-bottom {
      gap: 5px !important;
      padding: 6px 10px 8px !important;
    }
    .hud-guide-text {
      font-size: 11px !important;
      padding: 4px 10px !important;
    }
    .hud-quick-actions {
      gap: 5px !important;
      flex-wrap: wrap !important;
      justify-content: center !important;
    }
    .hud-quick-actions .win-btn {
      padding: 4px 8px !important;
      font-size: 10.5px !important;
      min-height: 27px !important;
    }
    .hud-strip-group {
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }
    .hud-strip-group.hidden {
      display: none !important;
    }
  `;
  document.head.appendChild(style);
}

function isLdrGuest() {
  return Boolean(ldr && ldr.isActive && ldr.role === 'guest');
}

function getEffectiveBoothMode() {
  return isLdrGuest() ? state.remoteHud?.boothMode || 'freeform' : state.boothMode;
}

function getEffectiveMaxFrames() {
  if (getEffectiveBoothMode() === 'strip') return 6;
  return isLdrGuest() ? Number(state.remoteHud?.maxFrames || config.maxFrames) : config.maxFrames;
}

function getActiveClampRect() {
  if (getEffectiveBoothMode() === 'strip') {
    return {
      x: STRIP_CAM_RECT.x + 8,
      y: STRIP_CAM_RECT.y + 8,
      w: STRIP_CAM_RECT.w - 16,
      h: STRIP_CAM_RECT.h - 16
    };
  }
  return { x: 14, y: 14, w: STAGE_W - 28, h: STAGE_H - 28 };
}

function getMyActiveTileRect() {
  const isStrip = getEffectiveBoothMode() === 'strip';
  const baseRect = isStrip ? STRIP_CAM_RECT : { x: 0, y: 0, w: STAGE_W, h: STAGE_H };

  if (!ldr || !ldr.isActive) {
    return isStrip ? baseRect : null;
  }

  if (ldr.role === 'host' || ldr.role === 'solo-test') {
    const total = Math.max(2, Math.min(ldr.getParticipantCount(), getMaxLdrParticipants()));
    const effLayout = !pro.isProActive() && isProLdrLayout(ldr.layout) ? 'split-h' : ldr.layout;
    const sub = getParticipantTileRect(0, total, effLayout, baseRect.w, baseRect.h);
    return { x: baseRect.x + sub.x, y: baseRect.y + sub.y, w: sub.w, h: sub.h };
  }

  const total = Math.max(2, state.remoteTotalParticipants || 2);
  const sub = getParticipantTileRect(state.myGuestSlot || 1, total, ldr.layout, baseRect.w, baseRect.h);
  return { x: baseRect.x + sub.x, y: baseRect.y + sub.y, w: sub.w, h: sub.h };
}

function makeRectCorners(x, y, width, height) {
  const hw = width * 0.5;
  const hh = height * 0.5;
  const clamp = getActiveClampRect();
  const pts = [
    { x: x - hw, y: y - hh },
    { x: x + hw, y: y - hh },
    { x: x + hw, y: y + hh },
    { x: x - hw, y: y + hh }
  ];
  return pts.map((p) => ({
    x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, p.x)),
    y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, p.y))
  }));
}

function syncFrameMetaFromCorners(frame) {
  const [tl, tr, br, bl] = frame.corners;
  frame.x = (tl.x + tr.x + br.x + bl.x) * 0.25;
  frame.y = (tl.y + tr.y + br.y + bl.y) * 0.25;
  frame.width = (Math.hypot(tr.x - tl.x, tr.y - tl.y) + Math.hypot(br.x - bl.x, br.y - bl.y)) * 0.5;
  frame.height = (Math.hypot(bl.x - tl.x, bl.y - tl.y) + Math.hypot(br.x - tr.x, br.y - tr.y)) * 0.5;
  frame.angle = Math.atan2(tr.y - tl.y, tr.x - tl.x);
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

function getLocalSourceAspect() {
  const vw = webcamVideo.videoWidth || 1280;
  const vh = webcamVideo.videoHeight || 720;
  return vw / Math.max(1, vh);
}

function serializeFrame(frame, holdProgress = 0) {
  return {
    corners: frame.corners.map((p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 })),
    x: frame.x,
    y: frame.y,
    width: frame.width,
    height: frame.height,
    angle: frame.angle,
    filterId: frame.filterId,
    holdProgress
  };
}

function sendGuestFrameEvent(type, extra = {}) {
  if (!isLdrGuest() || !ldr.isConnected) return;
  ldr.sendData({ type, senderId: CLIENT_ID, ...extra });
}

function ensureGuestSlot(senderId) {
  if (!senderId) return 1;
  if (!state.guestSlotMap[senderId]) {
    const used = new Set(Object.values(state.guestSlotMap));
    let slot = 1;
    while (used.has(slot) && slot < MAX_LDR_PRO) slot += 1;
    state.guestSlotMap[senderId] = slot;
  }
  return state.guestSlotMap[senderId];
}

function broadcastSlotsFromHost() {
  if (!ldr.isConnected || ldr.role !== 'host') return;
  const maxP = getMaxLdrParticipants();
  const total = Math.min(ldr.getParticipantCount(), maxP);
  const effLayout = !pro.isProActive() && isProLdrLayout(ldr.layout) ? 'split-h' : ldr.layout;
  ldr.sendData({
    type: 'SYNC_SLOTS',
    slots: state.guestSlotMap,
    totalParticipants: total,
    layout: effLayout,
    boothMode: state.boothMode,
    maxFrames: config.maxFrames,
    stripCols: state.stripCols,
    stripRows: state.stripRows,
    stripThemeId: state.stripThemeId
  });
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
  if (state.activeFrame) {
    state.activeFrame.filterId = f.id;
    if (isLdrGuest()) {
      sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(state.activeFrame, 0) });
    }
  } else if (isLdrGuest() && getEffectiveBoothMode() === 'strip') {
    sendGuestFrameEvent('GUEST_STRIP_FILTER', { filterId: f.id });
  }
  audio.playPinch();
  syncHud();
  return true;
}

let proTopBtn = null;
let filterPickerModal = null;
let hudMaxFramesSelect = null;
let hudBoothModeSelect = null;
let hudStripGroup = null;
let hudStripColsSelect = null;
let hudStripRowsSelect = null;
let hudStripThemeSelect = null;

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

// Batas saling kunci Lebar × Panjang: maksimal 3×2 atau 2×3 (tidak pernah 3×3)
function setStripGridSize(nextCols, nextRows, changedAxis) {
  if (isLdrGuest()) return;
  let cols = Math.max(1, Math.min(3, Number(nextCols) || 1));
  let rows = Math.max(1, Math.min(3, Number(nextRows) || 1));

  if (changedAxis === 'cols' && cols === 3 && rows > 2) {
    rows = 2;
  } else if (changedAxis === 'rows' && rows === 3 && cols > 2) {
    cols = 2;
  } else if (cols === 3 && rows === 3) {
    rows = 2;
  }

  state.stripCols = cols;
  state.stripRows = rows;
  state.stripPhotos = [];
  audio.playClick();
  syncQuickSelectors();
  broadcastSlotsFromHost();
  syncHud();
}

function setStripTheme(themeId) {
  if (isLdrGuest()) return;
  const tpl = STRIP_TEMPLATES.find((t) => t.id === themeId);
  if (!tpl) return;
  if (tpl.isPro && !pro.requirePro(`Tema Foto Strip "${tpl.name}" khusus Kandra Pro (24 Jam).`)) {
    if (hudStripThemeSelect) hudStripThemeSelect.value = state.stripThemeId;
    return;
  }
  state.stripThemeId = tpl.id;
  audio.playClick();
  broadcastSlotsFromHost();
  syncHud();
}

function syncQuickSelectors() {
  const mode = getEffectiveBoothMode();
  const busy = state.phase === 'FRAME_COUNTDOWN' || state.phase === 'STRIP_COUNTDOWN';
  const locked = isLdrGuest() || busy;

  if (hudBoothModeSelect) {
    hudBoothModeSelect.value = mode;
    hudBoothModeSelect.disabled = locked;
  }

  if (hudMaxFramesSelect) {
    hudMaxFramesSelect.classList.toggle('hidden', mode === 'strip');
    hudMaxFramesSelect.value = String(config.maxFrames);
    hudMaxFramesSelect.disabled = locked;
  }

  if (hudStripGroup) {
    hudStripGroup.classList.toggle('hidden', mode !== 'strip');
  }

  // Perbarui opsi Lebar (mentok 2 kalau Panjang = 3) dan Panjang (mentok 2 kalau Lebar = 3)
  if (hudStripColsSelect && hudStripRowsSelect) {
    const maxCols = state.stripRows >= 3 ? 2 : 3;
    const maxRows = state.stripCols >= 3 ? 2 : 3;

    hudStripColsSelect.innerHTML = Array.from({ length: maxCols }, (_, i) => i + 1)
      .map((n) => `<option value="${n}">L:${n}</option>`)
      .join('');
    hudStripColsSelect.value = String(Math.min(state.stripCols, maxCols));
    hudStripColsSelect.disabled = locked;

    hudStripRowsSelect.innerHTML = Array.from({ length: maxRows }, (_, i) => i + 1)
      .map((n) => `<option value="${n}">P:${n}</option>`)
      .join('');
    hudStripRowsSelect.value = String(Math.min(state.stripRows, maxRows));
    hudStripRowsSelect.disabled = locked;
  }

  if (hudStripThemeSelect) {
    hudStripThemeSelect.value = state.stripThemeId;
    hudStripThemeSelect.disabled = locked;
  }
}

function setBoothMode(nextMode) {
  if (isLdrGuest()) return;
  const normalized = nextMode === 'strip' ? 'strip' : 'freeform';
  if (state.boothMode === normalized) return;

  abortRecapRecording();
  state.boothMode = normalized;
  state.phase = 'IDLE';
  state.frames = [];
  state.activeFrame = null;
  state.remoteActiveFrames = {};
  state.stripPhotos = [];
  state.countdownTimerMs = 0;
  gesture.resetHold();

  audio.playClick();
  syncQuickSelectors();
  broadcastSlotsFromHost();
  syncHud();
}

function setTargetMaxFrames(nextCount) {
  if (isLdrGuest()) return;
  const clamped = Math.max(1, Math.min(6, Number(nextCount) || 1));
  config = saveConfig({ ...config, maxFrames: clamped });
  ui.syncConfig(config);
  syncQuickSelectors();

  if (state.boothMode === 'freeform' && state.phase !== 'FRAME_COUNTDOWN' && state.phase !== 'RESULT') {
    if (state.frames.length > clamped) {
      state.frames = state.frames.slice(0, clamped);
    }
    if (state.frames.length >= clamped) {
      state.activeFrame = null;
      state.remoteActiveFrames = {};
      gesture.notifyFrameLocked();
      if (state.phase === 'IDLE' && state.frames.length > 0) {
        state.phase = 'BG_COUNTDOWN';
        state.countdownTimerMs = config.countdownSec * 1000;
        state.lastCountdownTick = config.countdownSec + 1;
        startRecapRecording();
      }
    }
  }
  audio.playClick();
  broadcastSlotsFromHost();
  syncHud();
}

function syncResultLayoutDropdown(isStrip) {
  if (!ui.el.resultLayoutSelect) return;
  const list = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  ui.el.resultLayoutSelect.innerHTML = list
    .map((t) => `<option value="${t.id}">${t.name}</option>`)
    .join('');
  ui.el.resultLayoutSelect.value = state.currentResultLayout;
}

function mountStage2Controls() {
  injectCompactHudStyles();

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

  // Grup kontrol khusus Mode Foto Strip (Lebar, Panjang, Tema Strip)
  if (quickActions && !document.getElementById('hudStripGroup')) {
    hudStripGroup = document.createElement('span');
    hudStripGroup.id = 'hudStripGroup';
    hudStripGroup.className = 'hud-strip-group hidden';

    hudStripColsSelect = document.createElement('select');
    hudStripColsSelect.id = 'hudStripColsSelect';
    hudStripColsSelect.className = 'win-btn';
    hudStripColsSelect.title = 'Lebar Grid Strip (Kolom: 1–3, mentok 2 bila Panjang 3)';
    hudStripColsSelect.addEventListener('change', (ev) => {
      setStripGridSize(ev.target.value, state.stripRows, 'cols');
    });

    hudStripRowsSelect = document.createElement('select');
    hudStripRowsSelect.id = 'hudStripRowsSelect';
    hudStripRowsSelect.className = 'win-btn';
    hudStripRowsSelect.title = 'Panjang Grid Strip (Baris: 1–3, mentok 2 bila Lebar 3)';
    hudStripRowsSelect.addEventListener('change', (ev) => {
      setStripGridSize(state.stripCols, ev.target.value, 'rows');
    });

    hudStripThemeSelect = document.createElement('select');
    hudStripThemeSelect.id = 'hudStripThemeSelect';
    hudStripThemeSelect.className = 'win-btn';
    hudStripThemeSelect.title = 'Pilih Tema Foto Strip (12 Tema Unik)';
    hudStripThemeSelect.innerHTML = STRIP_TEMPLATES.map(
      (t) => `<option value="${t.id}">Tema: ${t.name}</option>`
    ).join('');
    hudStripThemeSelect.addEventListener('change', (ev) => {
      setStripTheme(ev.target.value);
    });

    hudStripGroup.append(hudStripColsSelect, hudStripRowsSelect, hudStripThemeSelect);
    quickActions.prepend(hudStripGroup);
  }

  if (quickActions && !document.getElementById('hudMaxFramesSelect')) {
    hudMaxFramesSelect = document.createElement('select');
    hudMaxFramesSelect.id = 'hudMaxFramesSelect';
    hudMaxFramesSelect.className = 'win-btn';
    hudMaxFramesSelect.title = 'Atur jumlah target bingkai pada Mode Bingkai Bebas';
    hudMaxFramesSelect.innerHTML = [1, 2, 3, 4, 5, 6]
      .map((n) => `<option value="${n}">Target: ${n} Bingkai</option>`)
      .join('');
    hudMaxFramesSelect.addEventListener('change', (ev) => {
      setTargetMaxFrames(ev.target.value);
    });
    quickActions.prepend(hudMaxFramesSelect);
  }

  if (quickActions && !document.getElementById('hudBoothModeSelect')) {
    hudBoothModeSelect = document.createElement('select');
    hudBoothModeSelect.id = 'hudBoothModeSelect';
    hudBoothModeSelect.className = 'win-btn btn-ldr';
    hudBoothModeSelect.title = 'Pilih Mode Bingkai Bebas atau Mode Foto Strip';
    hudBoothModeSelect.innerHTML = `
      <option value="freeform">Mode: Bingkai Bebas (◇)</option>
      <option value="strip">Mode: Foto Strip</option>
    `;
    hudBoothModeSelect.value = state.boothMode;
    hudBoothModeSelect.addEventListener('change', (ev) => {
      setBoothMode(ev.target.value);
    });
    quickActions.prepend(hudBoothModeSelect);
  }

  // Pastikan saat modal hasil ditutup lewat tombol X, gestur langsung bisa dipakai lagi
  const btnCloseRes = document.getElementById('btnCloseResult');
  if (btnCloseRes) {
    btnCloseRes.addEventListener('click', () => {
      if (state.phase === 'RESULT') {
        resetSession();
      }
    });
  }

  syncQuickSelectors();

  const resultActions = document.querySelector('.result-actions');
  if (resultActions && !document.getElementById('btnOpenStickerStudio')) {
    const studioBtn = document.createElement('button');
    studioBtn.id = 'btnOpenStickerStudio';
    studioBtn.type = 'button';
    studioBtn.className = 'win-btn btn-support full-width';
    studioBtn.textContent = '✦ Hias Stiker (126+), Tema Bingkai & Watermark';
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

  syncResultLayoutDropdown(false);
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
  const allowed = getAvailableFilterIndices();
  const pos = allowed.indexOf(state.currentFilterIdx);
  const nextIdx = allowed[(pos + 1) % allowed.length];
  state.currentFilterIdx = nextIdx;
  if (state.activeFrame) {
    state.activeFrame.filterId = currentFilter().id;
    if (isLdrGuest()) {
      sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(state.activeFrame, 0) });
    }
  } else if (isLdrGuest() && getEffectiveBoothMode() === 'strip') {
    sendGuestFrameEvent('GUEST_STRIP_FILTER', { filterId: currentFilter().id });
  }
  audio.playPinch();
  syncHud();
}

function spawnFrame(rect) {
  const maxF = getEffectiveMaxFrames();
  const currentCount = isLdrGuest() ? Number(state.remoteHud?.customFrameCount || 0) : state.frames.length;
  const activePhase = isLdrGuest() ? state.remoteHud?.phase || 'IDLE' : state.phase;
  if (currentCount >= maxF) return;
  if (activePhase === 'FRAME_COUNTDOWN' || activePhase === 'STRIP_COUNTDOWN' || activePhase === 'RESULT') return;

  const corners =
    Array.isArray(rect.corners) && rect.corners.length === 4
      ? rect.corners.map((p) => ({ x: p.x, y: p.y }))
      : makeRectCorners(rect.x, rect.y, rect.width || 220, rect.height || 160);

  const frame = {
    id: crypto.randomUUID(),
    corners,
    x: rect.x,
    y: rect.y,
    width: rect.width || 220,
    height: rect.height || 160,
    angle: rect.angle || 0,
    filterId: currentFilter().id,
    snapshotCanvas: null
  };
  syncFrameMetaFromCorners(frame);
  state.activeFrame = frame;
  audio.playSpawn();

  if (isLdrGuest()) {
    sendGuestFrameEvent('GUEST_FRAME_SPAWN', { frame: serializeFrame(frame, 0) });
  }
  syncHud();
}

function lockActiveFrame() {
  if (!state.activeFrame) return;

  if (isLdrGuest()) {
    const payload = serializeFrame(state.activeFrame, 1);
    state.activeFrame = null;
    gesture.notifyFrameLocked();
    audio.playLockComplete();
    sendGuestFrameEvent('GUEST_FRAME_LOCK', { frame: payload });
    syncHud();
    return;
  }

  const maxF = getEffectiveMaxFrames();
  if (state.frames.length >= maxF) return;

  state.frames.push({
    ...state.activeFrame,
    corners: state.activeFrame.corners.map((p) => ({ ...p }))
  });
  state.activeFrame = null;
  gesture.notifyFrameLocked();
  audio.playLockComplete();

  // Pada Mode Bingkai Bebas, mulai hitung mundur BG; pada Mode Foto Strip, tetap di IDLE agar bebas tambah bingkai lalu klik Mulai Foto
  if (state.boothMode === 'freeform') {
    state.phase = 'BG_COUNTDOWN';
    state.countdownTimerMs = config.countdownSec * 1000;
    state.lastCountdownTick = config.countdownSec + 1;
    startRecapRecording();
  }
  syncHud();
}

function undoLastFrame() {
  if (isLdrGuest()) {
    if (state.activeFrame) {
      state.activeFrame = null;
      gesture.notifyFrameLocked();
      sendGuestFrameEvent('GUEST_FRAME_CANCEL');
    } else {
      sendGuestFrameEvent('GUEST_FRAME_UNDO');
    }
    syncHud();
    return;
  }

  if (state.phase === 'FRAME_COUNTDOWN' || state.phase === 'STRIP_COUNTDOWN') return;
  if (state.activeFrame) state.activeFrame = null;
  else state.frames.pop();

  gesture.notifyFrameLocked();

  if (state.boothMode === 'freeform') {
    if (state.frames.length === 0) {
      abortRecapRecording();
      state.phase = 'IDLE';
      state.countdownTimerMs = 0;
    } else {
      state.countdownTimerMs = config.countdownSec * 1000;
    }
  }
  syncHud();
}

function resetSession() {
  if (isLdrGuest()) {
    state.activeFrame = null;
    gesture.resetHold();
    sendGuestFrameEvent('GUEST_FRAME_CANCEL');
    syncHud();
    return;
  }

  abortRecapRecording();
  state.phase = 'IDLE';
  state.frames = [];
  state.activeFrame = null;
  state.remoteActiveFrames = {};
  state.stripPhotos = [];
  state.backgroundCanvas = null;
  state.rawCompositeCanvas = null;
  state.currentResultCloudUrl = '';
  state.shootingFrameIdx = -1;
  state.countdownTimerMs = 0;
  gesture.resetHold();
  syncQuickSelectors();
  syncHud();
}

function triggerShootNow() {
  if (isLdrGuest()) {
    sendGuestFrameEvent('GUEST_SHOOT_NOW');
    return;
  }

  if (state.boothMode === 'strip') {
    if (state.phase === 'STRIP_COUNTDOWN') return;
    // Kunci bingkai aktif terakhir jika ada sebelum mulai memotret strip
    if (state.activeFrame && state.frames.length < 6) {
      state.frames.push({
        ...state.activeFrame,
        corners: state.activeFrame.corners.map((p) => ({ ...p }))
      });
      state.activeFrame = null;
    }
    state.remoteActiveFrames = {};
    state.stripPhotos = [];
    state.phase = 'STRIP_COUNTDOWN';
    state.countdownTimerMs = config.countdownSec * 1000;
    state.lastCountdownTick = config.countdownSec + 1;
    startRecapRecording();
    syncQuickSelectors();
    syncHud();
    return;
  }

  if (state.frames.length === 0) return;
  if (state.phase === 'FRAME_COUNTDOWN') return;

  state.activeFrame = null;
  state.remoteActiveFrames = {};
  gesture.notifyFrameLocked();
  state.phase = 'BG_COUNTDOWN';
  state.countdownTimerMs = 2200;
  state.lastCountdownTick = 3;
  startRecapRecording();
  syncHud();
}

function captureSnapshot(liveSourceCanvas) {
  audio.playShutter();
  state.flashAlpha = 0.92;

  // Mode Foto Strip: rekam pose beruntun lengkap dengan seluruh bingkai trapesium yang dibuat di dalam kamera strip
  if (state.phase === 'STRIP_COUNTDOWN') {
    const baseFilter = currentFilter();
    const snap = document.createElement('canvas');
    snap.width = 960;
    snap.height = 540;
    const sCtx = snap.getContext('2d');
    const nowSec = performance.now() / 1000;

    renderFilteredViewport(sCtx, liveSourceCanvas, 0, 0, snap.width, snap.height, baseFilter, nowSec);

    // Proyeksikan bingkai-bingkai trapesium yang dibuat di STRIP_CAM_RECT ke kanvas pose strip
    state.frames.forEach((frame, idx) => {
      const ff = getFilterById(frame.filterId);
      const mappedCorners = getFrameCorners(frame).map((pt) => ({
        x: ((pt.x - STRIP_CAM_RECT.x) / STRIP_CAM_RECT.w) * snap.width,
        y: ((pt.y - STRIP_CAM_RECT.y) / STRIP_CAM_RECT.h) * snap.height
      }));
      const { innerCorners, bounds } = drawQuadRetroFrameChrome(sCtx, mappedCorners, ff, {
        indexLabel: `#${idx + 1}`
      });
      sCtx.save();
      traceQuadPath(sCtx, innerCorners);
      sCtx.clip();
      renderFilteredViewport(sCtx, liveSourceCanvas, bounds.x, bounds.y, bounds.w, bounds.h, ff, nowSec);
      sCtx.restore();

      sCtx.save();
      traceQuadPath(sCtx, innerCorners);
      sCtx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
      sCtx.lineWidth = 1.4;
      sCtx.stroke();
      sCtx.restore();
    });

    state.stripPhotos.push(snap);

    const targetPoses = state.stripCols * state.stripRows;
    if (state.stripPhotos.length < targetPoses) {
      state.countdownTimerMs = config.countdownSec * 1000;
      state.lastCountdownTick = config.countdownSec + 1;
      syncHud({ shutter: true });
    } else {
      syncHud({ shutter: true });
      finishSession();
    }
    return;
  }

  if (state.phase === 'BG_COUNTDOWN') {
    if (!state.isRecordingRecap) startRecapRecording();
    state.backgroundCanvas = document.createElement('canvas');
    state.backgroundCanvas.width = STAGE_W;
    state.backgroundCanvas.height = STAGE_H;
    state.backgroundCanvas.getContext('2d').drawImage(liveSourceCanvas, 0, 0);

    state.activeFrame = null;
    state.remoteActiveFrames = {};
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

    const corners = getFrameCorners(frame);
    const { innerCorners } = getFrameInnerCorners(corners);
    const bounds = getQuadBounds(innerCorners);

    const innerW = Math.max(80, bounds.w);
    const innerH = Math.max(80, bounds.h);
    const upScale = Math.min(2, Math.max(1, 380 / Math.min(innerW, innerH)));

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
  const isStrip = state.boothMode === 'strip';

  state.phase = 'RESULT';
  state.shootingFrameIdx = -1;
  state.currentResultCloudUrl = '';
  stickerEditor.resetStickers();

  if (isStrip) {
    const base = document.createElement('canvas');
    base.width = 900;
    base.height = 1800;
    base._stripData = {
      isStrip: true,
      photos: [...state.stripPhotos],
      cols: state.stripCols,
      rows: state.stripRows,
      filterName: currentFilter().name
    };
    state.rawCompositeCanvas = base;
    state.currentResultLayout = state.stripThemeId || 'strip-xp';
  } else {
    state.rawCompositeCanvas = renderCompositeRaw(state.backgroundCanvas, state.frames);
    if (!state.currentResultLayout || state.currentResultLayout.startsWith('strip-')) {
      state.currentResultLayout = config.printLayout || 'xp-viewer';
    }
  }

  syncResultLayoutDropdown(isStrip);

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const prefix = isStrip
    ? `${ldr.isActive ? 'KANDRA_LDR_STRIP' : 'KANDRA_STRIP'}_${state.stripCols}x${state.stripRows}`
    : ldr.isActive
      ? 'KANDRA_LDR'
      : 'KANDRA';
  state.currentFilename = `${prefix}_${ts}.png`;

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
  syncQuickSelectors();
  syncHud();
}

function updateResultPreview(layout) {
  if (!state.rawCompositeCanvas) return;
  const isStrip = Boolean(state.rawCompositeCanvas?._stripData?.isStrip);
  const catalog = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  const tpl = catalog.find((t) => t.id === layout);
  if (tpl?.isPro && !pro.requirePro(`Template bingkai "${tpl.name}" khusus Kandra Pro (24 Jam).`)) {
    if (ui.el.resultLayoutSelect) ui.el.resultLayoutSelect.value = state.currentResultLayout;
    return;
  }
  state.currentResultLayout = layout;
  if (isStrip) {
    state.stripThemeId = layout;
    if (hudStripThemeSelect) hudStripThemeSelect.value = layout;
  }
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

const musicPlayer = new RetroMusicPlayer(playerVizCanvas, (pState) => {
  ui.syncPlayerUI(pState);
});

const ldr = new LDRManager(remoteVideo, {
  onStatus: (text) => ui.setLdrStatus(text),
  onRoomCreated: (code) => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(code)}`;
    ui.showLdrHostRoom(code, inviteUrl);
    ui.setModeButtons(state.inputMode, camera.isDemoMode, true);
    syncHud();
  },
  onConnected: (code) => {
    audio.playConnected();
    state.remoteHud = null;
    state.remoteActiveFrames = {};
    ui.setLdrConnectedUI(true, code);
    ui.setModeButtons(state.inputMode, camera.isDemoMode, true);
    if (ldr.role === 'host') {
      ldr.sendData({ type: 'SET_LAYOUT', layout: ldr.layout });
      broadcastSlotsFromHost();
    } else {
      sendGuestFrameEvent('GUEST_JOIN_HELLO');
      setTimeout(() => sendGuestFrameEvent('GUEST_JOIN_HELLO'), 1200);
    }
    syncQuickSelectors();
    syncHud();
  },
  onDisconnected: () => {
    state.remoteHud = null;
    state.remoteActiveFrames = {};
    state.guestSlotMap = {};
    state.activeFrame = null;
    ui.setLdrConnectedUI(false);
    ui.setModeButtons(state.inputMode, camera.isDemoMode, false);
    syncQuickSelectors();
    syncHud();
  },
  onPeersChange: () => {
    if (ldr.role === 'host') {
      const maxAllowed = getMaxLdrParticipants();
      if (ldr.getParticipantCount() > maxAllowed) {
        ldr.rejectExcessPeers?.(maxAllowed);
        ui.setLdrStatus(
          'Mode LDR Gratis maksimal 2 orang. Aktifkan Kandra Pro (24 Jam) untuk foto bareng 3–6 orang!'
        );
        pro.openModal(
          'LDR berdua tetap GRATIS! Untuk mengajak orang ke-3 sampai ke-6 dalam satu room, aktifkan Kandra Pro (24 Jam).'
        );
      }
      if (ldr.isConnected) {
        ldr.sendData({ type: 'SET_LAYOUT', layout: ldr.layout });
        broadcastSlotsFromHost();
      }
    }
    syncHud();
  },
  onMessage: (msg) => {
    if (!msg || !msg.type) return;

    if (msg.type === 'SET_LAYOUT') {
      ldr.layout = msg.layout;
      if (ui.el.ldrLayoutSelect) ui.el.ldrLayoutSelect.value = msg.layout;
    } else if (msg.type === 'SYNC_SLOTS' && ldr.role === 'guest') {
      if (msg.slots && msg.slots[CLIENT_ID]) {
        state.myGuestSlot = Number(msg.slots[CLIENT_ID]);
      }
      state.remoteTotalParticipants = Number(msg.totalParticipants || 2);
      if (msg.layout) {
        ldr.layout = msg.layout;
        if (ui.el.ldrLayoutSelect) ui.el.ldrLayoutSelect.value = msg.layout;
      }
      if (msg.stripCols) state.stripCols = Number(msg.stripCols);
      if (msg.stripRows) state.stripRows = Number(msg.stripRows);
      if (msg.stripThemeId) state.stripThemeId = msg.stripThemeId;
      state.remoteHud = {
        ...(state.remoteHud || {}),
        boothMode: msg.boothMode || 'freeform',
        maxFrames: msg.maxFrames || config.maxFrames
      };
      syncQuickSelectors();
      syncHud();
    } else if (msg.type === 'SYNC_HOST_HUD' && ldr.role === 'guest') {
      state.remoteHud = msg;
      if (msg.totalParticipants) state.remoteTotalParticipants = Number(msg.totalParticipants);
      if (msg.stripCols) state.stripCols = Number(msg.stripCols);
      if (msg.stripRows) state.stripRows = Number(msg.stripRows);
      if (msg.stripThemeId) state.stripThemeId = msg.stripThemeId;
      if (msg.phase === 'FRAME_COUNTDOWN' || msg.phase === 'STRIP_COUNTDOWN' || msg.phase === 'RESULT') {
        state.activeFrame = null;
      }
      if (msg.countdownTick > 0) audio.playCountdown(msg.countdownTick);
      if (msg.shutter) audio.playShutter();
      syncQuickSelectors();
      syncHud();
    } else if (msg.type === 'SHARE_RESULT' && msg.dataUrl) {
      audio.playComplete();
      state.currentResultDataUrl = msg.dataUrl;
      state.currentFilename = msg.filename || 'KANDRA_LDR.png';
      ui.showResult(state.currentResultDataUrl, config.printLayout, state.currentFilename, false);
    }

    // Semua Guest bisa membuat & mengunci bingkai baik di Mode Bingkai Bebas maupun Mode Foto Strip
    if (ldr.role === 'host') {
      if (msg.type === 'GUEST_JOIN_HELLO' && msg.senderId) {
        ensureGuestSlot(msg.senderId);
        broadcastSlotsFromHost();
        syncHud();
      } else if ((msg.type === 'GUEST_FRAME_SPAWN' || msg.type === 'GUEST_FRAME_UPDATE') && msg.senderId && msg.frame) {
        if (state.phase === 'FRAME_COUNTDOWN' || state.phase === 'STRIP_COUNTDOWN' || state.phase === 'RESULT') return;
        if (state.frames.length >= getEffectiveMaxFrames()) return;
        const slot = ensureGuestSlot(msg.senderId);
        state.remoteActiveFrames[msg.senderId] = {
          ...msg.frame,
          ownerLabel: `TEMAN #${slot}`,
          updatedAt: performance.now()
        };
        if (msg.type === 'GUEST_FRAME_SPAWN') audio.playSpawn();
      } else if (msg.type === 'GUEST_FRAME_CANCEL' && msg.senderId) {
        delete state.remoteActiveFrames[msg.senderId];
      } else if (msg.type === 'GUEST_FRAME_LOCK' && msg.senderId && msg.frame) {
        delete state.remoteActiveFrames[msg.senderId];
        if (state.phase === 'FRAME_COUNTDOWN' || state.phase === 'STRIP_COUNTDOWN' || state.phase === 'RESULT') return;
        if (state.frames.length >= getEffectiveMaxFrames()) return;
        state.frames.push({
          id: crypto.randomUUID(),
          corners: msg.frame.corners.map((p) => ({ x: p.x, y: p.y })),
          x: msg.frame.x,
          y: msg.frame.y,
          width: msg.frame.width,
          height: msg.frame.height,
          angle: msg.frame.angle || 0,
          filterId: msg.frame.filterId || currentFilter().id,
          snapshotCanvas: null
        });
        audio.playLockComplete();
        if (state.boothMode === 'freeform') {
          state.phase = 'BG_COUNTDOWN';
          state.countdownTimerMs = config.countdownSec * 1000;
          state.lastCountdownTick = config.countdownSec + 1;
          startRecapRecording();
        }
        syncHud();
      } else if (msg.type === 'GUEST_FRAME_UNDO') {
        undoLastFrame();
      } else if (msg.type === 'GUEST_STRIP_FILTER' && msg.filterId && state.boothMode === 'strip') {
        const idx = FILTERS.findIndex((f) => f.id === msg.filterId);
        if (idx >= 0) {
          state.currentFilterIdx = idx;
          audio.playPinch();
          syncHud();
        }
      } else if (msg.type === 'GUEST_SHOOT_NOW') {
        triggerShootNow();
      }
    }
  }
});

const gesture = new GestureController({
  onSpawnFrame: (rect) => spawnFrame(rect),
  onUpdateActiveFrame: (rect) => {
    if (!state.activeFrame || state.isMouseDragging || state.dragCornerIdx >= 0 || state.isMovingFrame) {
      return;
    }
    if (Array.isArray(rect.corners) && rect.corners.length === 4) {
      state.activeFrame.corners = rect.corners.map((p) => ({ ...p }));
      syncFrameMetaFromCorners(state.activeFrame);
    } else {
      Object.assign(state.activeFrame, rect);
    }

    if (isLdrGuest()) {
      const now = performance.now();
      if (now - state.lastGuestSyncAt >= 38) {
        state.lastGuestSyncAt = now;
        const hp = Math.min(1, gesture.holdMs / Math.max(500, config.lockHoldMs));
        sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(state.activeFrame, hp) });
      }
    }
  },
  onPinchFilter: () => cycleFilter(),
  onLockFrame: () => lockActiveFrame()
});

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
    await ensureCameraStarted();
    let selectedLayout = ui.el.ldrLayoutSelect ? ui.el.ldrLayoutSelect.value : ldr.layout;
    if (isProLdrLayout(selectedLayout) && !pro.isProActive()) {
      if (
        !pro.requirePro(
          'Layout Grid 2×2 & 3×2 (3–6 orang) khusus Kandra Pro (24 Jam). Untuk LDR berdua (Gratis), pilih Split atau PiP.'
        )
      ) {
        selectedLayout = 'split-h';
        if (ui.el.ldrLayoutSelect) ui.el.ldrLayoutSelect.value = 'split-h';
        return;
      }
    }
    ldr.setMaxParticipants?.(getMaxLdrParticipants());
    ldr.setLayout(selectedLayout);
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
    if (isProLdrLayout(layout)) {
      if (
        !pro.requirePro(
          'Layout Grid 2×2 & 3×2 untuk LDR 3–6 orang membutuhkan Kandra Pro (24 Jam). LDR berdua (Split & PiP) tetap GRATIS!'
        )
      ) {
        if (ui.el.ldrLayoutSelect) ui.el.ldrLayoutSelect.value = ldr.layout;
        return;
      }
    }
    ldr.setLayout(layout);
    broadcastSlotsFromHost();
    syncHud();
  },
  onLdrSoloTest: async () => {
    await ensureCameraStarted();
    const layout = ui.el.ldrLayoutSelect ? ui.el.ldrLayoutSelect.value : ldr.layout;
    if (isProLdrLayout(layout)) {
      if (
        !pro.requirePro(
          'Simulasi Grid 2×2 & 3×2 (4–6 orang) khusus Kandra Pro (24 Jam). Simulasi berdua (Split & PiP) tetap GRATIS!'
        )
      ) {
        if (ui.el.ldrLayoutSelect) ui.el.ldrLayoutSelect.value = 'split-h';
        return;
      }
    }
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
    syncQuickSelectors();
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
    broadcastSlotsFromHost();
    syncHud();
  },
  onResetConfig: () => {
    config = resetConfig();
    audio.setMasterVolume(config.masterVolume);
    audio.setMuted(config.isMuted);
    musicPlayer.setVolume(config.masterVolume);
    musicPlayer.setMuted(config.isMuted);
    ui.syncConfig(config);
    syncQuickSelectors();
    gesture.setCalibration({
      gestureConfidence: config.gestureConfidence,
      pinchSensitivity: config.pinchSensitivity
    });
    syncHud();
  },
  onRefreshGallery: refreshGalleryUI
});

function syncHud(syncOpts = {}) {
  const mode = getEffectiveBoothMode();
  const btnShoot = document.getElementById('btnShootNow');
  const btnLock = document.getElementById('btnLockFrame');
  const btnUndo = document.getElementById('btnUndoFrame');

  if (isLdrGuest()) {
    const rh = state.remoteHud;
    const isStrip = mode === 'strip';
    const isBusy = rh?.phase === 'FRAME_COUNTDOWN' || rh?.phase === 'STRIP_COUNTDOWN';
    const guestPrompt = state.activeFrame
      ? 'Bingkaimu aktif! Gerakkan 4 jari buat trapesium / PINCH [F] ganti filter / Tahan 2d [L] kunci.'
      : isStrip
        ? rh?.prompt || 'Mode Foto Strip LDR! Bentuk ◇ buat bingkai atau klik Mulai Foto [Space].'
        : rh?.prompt || 'Terhubung ke Room! Bentuk DIAMOND (◇) atau seret mouse untuk ikut bikin bingkai.';

    ui.updateHud({
      statusBadge: rh?.badge || 'LDR GUEST • LIVE',
      prompt: guestPrompt,
      filterName: state.activeFrame ? getFilterById(state.activeFrame.filterId).name : rh?.filterName || currentFilter().name,
      frameCount: rh?.frameCount ?? 0,
      maxFrames: rh?.maxFrames ?? config.maxFrames,
      hasActiveFrame: Boolean(state.activeFrame),
      isShooting: isBusy
    });

    if (btnLock) btnLock.disabled = isBusy || !state.activeFrame;
    if (btnUndo) btnUndo.disabled = isBusy || (!state.activeFrame && !(rh?.customFrameCount > 0));
    if (btnShoot) btnShoot.disabled = isBusy || (!isStrip && !(rh?.frameCount > 0));
    return;
  }

  const proTag = pro.isProActive() ? ' • PRO' : '';
  const totalStrip = state.stripCols * state.stripRows;
  let badge = `${camera.isDemoMode ? 'DEMO CAM' : 'WEBCAM LIVE'}${proTag}`;
  let prompt =
    state.boothMode === 'strip'
      ? `FOTO STRIP ${state.stripCols}×${state.stripRows} (${totalStrip} Pose) • Bentuk ◇ / tarik mouse buat bingkai tambahan, lalu klik Mulai Foto [Space].`
      : `Bentuk DIAMOND (◇) untuk buat bingkai trapesium (target ${config.maxFrames} bingkai) — atau tarik dengan mouse.`;

  if (state.phase === 'STRIP_COUNTDOWN') {
    badge = `STRIP ${state.stripPhotos.length + 1}/${totalStrip}`;
    prompt = `Pose untuk FOTO STRIP #${state.stripPhotos.length + 1} (${Math.ceil(state.countdownTimerMs / 1000)}d) — Filter: ${currentFilter().name}!`;
  } else if (state.activeFrame) {
    prompt = 'Gerakkan 4 ujung jari buat bentuk trapesium / PINCH [F] ganti filter / Tahan 2d [L] kunci / [Z] batal.';
  } else if (state.phase === 'BG_COUNTDOWN') {
    badge = 'BG COUNTDOWN';
    if (state.frames.length >= config.maxFrames) {
      prompt = `Target ${config.maxFrames} bingkai tercapai! Siap pose LATAR BELAKANG (${Math.ceil(state.countdownTimerMs / 1000)}d)!`;
    } else {
      prompt = `Pose LATAR BELAKANG (${Math.ceil(state.countdownTimerMs / 1000)}d) — atau bentuk DIAMOND (◇) untuk tambah bingkai (${state.frames.length}/${config.maxFrames}).`;
    }
  } else if (state.phase === 'FRAME_COUNTDOWN') {
    badge = `SHOOTING #${state.shootingFrameIdx + 1}`;
    prompt = `Pose di dalam BINGKAI #${state.shootingFrameIdx + 1} (${getFilterById(state.frames[state.shootingFrameIdx].filterId).name})!`;
  } else if (state.phase === 'RESULT') {
    badge = 'SESSION DONE';
    prompt = 'Foto selesai! Hias dengan 126 stiker unik, ganti tema bingkai, atau unduh PNG & MP4.';
  } else if (ldr.isActive) {
    const maxP = getMaxLdrParticipants();
    const total = Math.min(ldr.getParticipantCount(), maxP);
    badge = `LDR ${total}/${maxP}${proTag}`;
    prompt =
      state.boothMode === 'strip'
        ? `LDR Strip ${state.stripCols}×${state.stripRows} (${total}/${maxP})! Semua device bisa bikin bingkai ◇ lalu klik Mulai Foto.`
        : `Mode LDR (${total}/${maxP}) Aktif! Semua device bisa ikut bentuk DIAMOND (◇) untuk bikin bingkai bareng.`;
  }

  const isShootingNow = state.phase === 'FRAME_COUNTDOWN' || state.phase === 'STRIP_COUNTDOWN';
  ui.updateHud({
    statusBadge: badge,
    prompt,
    filterName: currentFilter().name,
    frameCount: state.boothMode === 'strip' ? state.stripPhotos.length : state.frames.length,
    maxFrames: state.boothMode === 'strip' ? totalStrip : config.maxFrames,
    hasActiveFrame: Boolean(state.activeFrame),
    isShooting: isShootingNow
  });

  if (btnShoot && state.boothMode === 'strip') {
    btnShoot.disabled = state.phase === 'STRIP_COUNTDOWN';
  }
  if (btnLock && state.boothMode === 'strip') {
    btnLock.disabled = state.phase === 'STRIP_COUNTDOWN' || !state.activeFrame;
  }
  if (btnUndo && state.boothMode === 'strip') {
    btnUndo.disabled = state.phase === 'STRIP_COUNTDOWN' || (!state.activeFrame && state.frames.length === 0);
  }

  if (ldr.isConnected && ldr.role === 'host') {
    const maxP = getMaxLdrParticipants();
    const total = Math.min(ldr.getParticipantCount(), maxP);
    ldr.sendData({
      type: 'SYNC_HOST_HUD',
      badge,
      prompt,
      filterName: currentFilter().name,
      frameCount: state.boothMode === 'strip' ? state.stripPhotos.length : state.frames.length,
      customFrameCount: state.frames.length,
      maxFrames: state.boothMode === 'strip' ? totalStrip : config.maxFrames,
      boothMode: state.boothMode,
      stripCols: state.stripCols,
      stripRows: state.stripRows,
      stripThemeId: state.stripThemeId,
      totalParticipants: total,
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

  return { x, y };
}

stageCanvas.addEventListener('pointerdown', (ev) => {
  const activePhase = isLdrGuest() ? state.remoteHud?.phase || 'IDLE' : state.phase;
  if (activePhase === 'FRAME_COUNTDOWN' || activePhase === 'STRIP_COUNTDOWN' || activePhase === 'RESULT') return;

  const currentCount = isLdrGuest() ? Number(state.remoteHud?.customFrameCount || 0) : state.frames.length;
  const maxF = getEffectiveMaxFrames();
  if (currentCount >= maxF && !state.activeFrame) return;

  const rawPt = getCanvasCoords(ev);
  const clamp = getActiveClampRect();

  // Pada Mode Foto Strip, klik hanya berlaku di dalam area jendela kamera kiri
  if (
    getEffectiveBoothMode() === 'strip' &&
    (rawPt.x < STRIP_CAM_RECT.x ||
      rawPt.x > STRIP_CAM_RECT.x + STRIP_CAM_RECT.w ||
      rawPt.y < STRIP_CAM_RECT.y ||
      rawPt.y > STRIP_CAM_RECT.y + STRIP_CAM_RECT.h)
  ) {
    return;
  }

  const pt = {
    x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, rawPt.x)),
    y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, rawPt.y))
  };

  if (state.activeFrame) {
    const corners = getFrameCorners(state.activeFrame);
    for (let i = 0; i < 4; i += 1) {
      if (Math.hypot(pt.x - corners[i].x, pt.y - corners[i].y) <= 28) {
        state.dragCornerIdx = i;
        return;
      }
    }
    if (pointInPolygon(pt, corners)) {
      state.isMovingFrame = true;
      state.dragStart = pt;
      state.dragOriginCorners = corners.map((p) => ({ ...p }));
      return;
    }
  }

  if (currentCount >= maxF) return;
  state.isMouseDragging = true;
  state.dragStart = pt;
  spawnFrame({ x: pt.x, y: pt.y, width: 180, height: 130, angle: 0 });
});

stageCanvas.addEventListener('pointermove', (ev) => {
  if (!state.activeFrame) return;
  const rawPt = getCanvasCoords(ev);
  const clamp = getActiveClampRect();
  const pt = {
    x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, rawPt.x)),
    y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, rawPt.y))
  };

  let changed = false;
  if (state.dragCornerIdx >= 0) {
    state.activeFrame.corners[state.dragCornerIdx] = { x: pt.x, y: pt.y };
    syncFrameMetaFromCorners(state.activeFrame);
    changed = true;
  } else if (state.isMovingFrame && state.dragOriginCorners) {
    const dx = pt.x - state.dragStart.x;
    const dy = pt.y - state.dragStart.y;
    state.activeFrame.corners = state.dragOriginCorners.map((c) => ({
      x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, c.x + dx)),
      y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, c.y + dy))
    }));
    syncFrameMetaFromCorners(state.activeFrame);
    changed = true;
  } else if (state.isMouseDragging) {
    const x0 = Math.min(state.dragStart.x, pt.x);
    const x1 = Math.max(state.dragStart.x, pt.x);
    const y0 = Math.min(state.dragStart.y, pt.y);
    const y1 = Math.max(state.dragStart.y, pt.y);

    const w = Math.max(150, Math.min(clamp.w, x1 - x0));
    const h = Math.max(130, Math.min(clamp.h, y1 - y0));
    const cx = (state.dragStart.x + pt.x) * 0.5;
    const cy = (state.dragStart.y + pt.y) * 0.5;

    state.activeFrame.corners = makeRectCorners(cx, cy, w, h);
    syncFrameMetaFromCorners(state.activeFrame);
    changed = true;
  }

  if (changed && isLdrGuest()) {
    const now = performance.now();
    if (now - state.lastGuestSyncAt >= 35) {
      state.lastGuestSyncAt = now;
      sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(state.activeFrame, 0) });
    }
  }
});

window.addEventListener('pointerup', () => {
  const wasEditing = state.dragCornerIdx >= 0 || state.isMovingFrame || state.isMouseDragging;
  state.dragCornerIdx = -1;
  state.isMovingFrame = false;
  state.dragOriginCorners = null;

  if (state.isMouseDragging) {
    state.isMouseDragging = false;
    if (state.activeFrame && state.activeFrame.width < 155 && state.activeFrame.height < 135) {
      state.activeFrame.corners = makeRectCorners(state.activeFrame.x, state.activeFrame.y, 280, 200);
      syncFrameMetaFromCorners(state.activeFrame);
    }
  }

  if (wasEditing && isLdrGuest() && state.activeFrame) {
    sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(state.activeFrame, 0) });
  }
});

stageCanvas.addEventListener(
  'wheel',
  (ev) => {
    if (!state.activeFrame) return;
    ev.preventDefault();
    const clamp = getActiveClampRect();
    const delta = ev.deltaY > 0 ? 0.06 : -0.06;
    const cos = Math.cos(delta);
    const sin = Math.sin(delta);
    const cx = state.activeFrame.x;
    const cy = state.activeFrame.y;

    state.activeFrame.corners = state.activeFrame.corners.map((p) => {
      const dx = p.x - cx;
      const dy = p.y - cy;
      return {
        x: Math.max(clamp.x, Math.min(clamp.x + clamp.w, cx + dx * cos - dy * sin)),
        y: Math.max(clamp.y, Math.min(clamp.y + clamp.h, cy + dx * sin + dy * cos))
      };
    });
    syncFrameMetaFromCorners(state.activeFrame);
    if (isLdrGuest()) {
      sendGuestFrameEvent('GUEST_FRAME_UPDATE', { frame: serializeFrame(state.activeFrame, 0) });
    }
  },
  { passive: false }
);

window.addEventListener('keydown', (ev) => {
  if (!ui.isBoothVisible()) return;
  if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT' || ev.target.tagName === 'TEXTAREA') return;
  const key = ev.key.toLowerCase();
  if (key === 'f') cycleFilter();
  if (key === 'l' || key === 'enter') lockActiveFrame();
  if (key === 'z' || key === 'escape') undoLastFrame();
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
      mirrorLocal: !camera.isDemoMode && config.mirrorCamera,
      brightnessBoost: config.brightnessBoost,
      ldrActive: ldr.isActive,
      ldrRole: ldr.role,
      ldrLayout: effectiveLdrLayout,
      ldrRoomCode: ldr.roomCode
    });

    const guestMode = isLdrGuest();
    const activePhase = guestMode ? state.remoteHud?.phase || 'IDLE' : state.phase;
    const currentCount = guestMode ? Number(state.remoteHud?.customFrameCount || 0) : state.frames.length;
    const maxF = getEffectiveMaxFrames();

    const canAddMoreFrames = currentCount < maxF || Boolean(state.activeFrame);

    if (canAddMoreFrames && state.inputMode === 'gesture' && !camera.isDemoMode) {
      gesture.processVideoFrame(webcamVideo);
    }

    const allowGestures =
      canAddMoreFrames &&
      state.inputMode === 'gesture' &&
      !camera.isDemoMode &&
      !state.isMouseDragging &&
      state.dragCornerIdx < 0 &&
      !state.isMovingFrame &&
      (activePhase === 'IDLE' || activePhase === 'BG_COUNTDOWN');

    const { mappedHands, holdProgress, spawnProgress, diamondCenter } = gesture.update({
      dtMs,
      stageW: STAGE_W,
      stageH: STAGE_H,
      mirrorCamera: config.mirrorCamera,
      activeFrame: state.activeFrame,
      lockHoldMs: config.lockHoldMs,
      allowGestures,
      tileRect: getMyActiveTileRect(),
      clampRect: getActiveClampRect(),
      sourceAspect: getLocalSourceAspect()
    });

    if (!guestMode) {
      for (const sid of Object.keys(state.remoteActiveFrames)) {
        if (now - (state.remoteActiveFrames[sid]?.updatedAt || 0) > 12000) {
          delete state.remoteActiveFrames[sid];
        }
      }
    }

    let countdownValue = 0;
    const isCountdownPhase =
      state.phase === 'BG_COUNTDOWN' ||
      state.phase === 'FRAME_COUNTDOWN' ||
      state.phase === 'STRIP_COUNTDOWN';
    const anyActiveFrame =
      Boolean(state.activeFrame) || Object.keys(state.remoteActiveFrames).length > 0;

    if (!guestMode && isCountdownPhase && (!anyActiveFrame || state.phase === 'STRIP_COUNTDOWN')) {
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
      boothMode: guestMode ? 'freeform' : state.boothMode,
      isGuestMirrorOnly: guestMode,
      liveSourceCanvas,
      backgroundCanvas: guestMode ? null : state.backgroundCanvas,
      frames: guestMode ? [] : state.frames,
      activeFrame: guestMode ? null : state.activeFrame,
      remoteActiveFrames: guestMode ? [] : Object.values(state.remoteActiveFrames),
      stripPhotos: guestMode ? [] : state.stripPhotos,
      stripCols: state.stripCols,
      stripRows: state.stripRows,
      stripThemeId: state.stripThemeId,
      activeFilterId: currentFilter().id,
      phase: guestMode ? 'IDLE' : state.phase,
      shootingFrameIdx: guestMode ? -1 : state.shootingFrameIdx,
      countdownValue: guestMode ? 0 : countdownValue,
      flashAlpha: guestMode ? 0 : state.flashAlpha,
      holdProgress: guestMode ? 0 : holdProgress,
      spawnProgress: allowGestures ? spawnProgress : 0,
      diamondCenter: allowGestures ? diamondCenter : null,
      mappedHands: allowGestures ? mappedHands : [],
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

  setBootStatus('Menyiapkan MediaPipe Hands, 126 Stiker & 12 Tema Foto Strip...');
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
  syncQuickSelectors();
  ui.syncPlayerUI(musicPlayer.getState());
  ldr.setMaxParticipants?.(getMaxLdrParticipants());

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