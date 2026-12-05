import QRCode from 'qrcode';
import { BRAND_INFO } from './config.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export class UIManager {
  constructor(callbacks) {
    this.cb = callbacks;
    this.topZ = 45;

    this.el = {
      // Desktop Windows
      winAbout: document.getElementById('winAbout'),
      winBooth: document.getElementById('winBooth'),
      winPlayer: document.getElementById('winPlayer'),
      winComments: document.getElementById('winComments'),

      // Desktop Icons
      iconOpenBooth: document.getElementById('iconOpenBooth'),
      iconOpenAbout: document.getElementById('iconOpenAbout'),
      iconOpenComments: document.getElementById('iconOpenComments'),
      iconOpenPlayer: document.getElementById('iconOpenPlayer'),
      iconOpenSaweria: document.getElementById('iconOpenSaweria'),

      // Window Controls
      btnMinAbout: document.getElementById('btnMinAbout'),
      btnCloseAbout: document.getElementById('btnCloseAbout'),
      btnLaunchBoothFromAbout: document.getElementById('btnLaunchBoothFromAbout'),
      btnLaunchLdrFromAbout: document.getElementById('btnLaunchLdrFromAbout'),
      btnOpenCommentsFromAbout: document.getElementById('btnOpenCommentsFromAbout'),

      btnMinPlayer: document.getElementById('btnMinPlayer'),
      btnClosePlayer: document.getElementById('btnClosePlayer'),
      playerTrackTitle: document.getElementById('playerTrackTitle'),
      playerTrackMeta: document.getElementById('playerTrackMeta'),
      btnPlayerPrev: document.getElementById('btnPlayerPrev'),
      btnPlayerPlay: document.getElementById('btnPlayerPlay'),
      playerPlayIcon: document.getElementById('playerPlayIcon'),
      playerPlayLabel: document.getElementById('playerPlayLabel'),
      btnPlayerNext: document.getElementById('btnPlayerNext'),
      playerVolRange: document.getElementById('playerVolRange'),
      playerVolVal: document.getElementById('playerVolVal'),

      btnMinComments: document.getElementById('btnMinComments'),
      btnCloseComments: document.getElementById('btnCloseComments'),
      commentForm: document.getElementById('commentForm'),
      cmtName: document.getElementById('cmtName'),
      cmtFilter: document.getElementById('cmtFilter'),
      cmtMessage: document.getElementById('cmtMessage'),
      cmtAttachPhotoWrap: document.getElementById('cmtAttachPhotoWrap'),
      cmtAttachPhoto: document.getElementById('cmtAttachPhoto'),
      btnSubmitComment: document.getElementById('btnSubmitComment'),
      commentsList: document.getElementById('commentsList'),
      commentsStatusBar: document.getElementById('commentsStatusBar'),
      commentsCountLabel: document.getElementById('commentsCountLabel'),

      btnMinBooth: document.getElementById('btnMinBooth'),
      btnCloseBooth: document.getElementById('btnCloseBooth'),

      // Start Menu & Taskbar & Tray
      xpStartMenu: document.getElementById('xpStartMenu'),
      btnStartMenu: document.getElementById('btnStartMenu'),
      startOpenBooth: document.getElementById('startOpenBooth'),
      startOpenAbout: document.getElementById('startOpenAbout'),
      startOpenPlayer: document.getElementById('startOpenPlayer'),
      startOpenComments: document.getElementById('startOpenComments'),
      startOpenSetup: document.getElementById('startOpenSetup'),
      startOpenSaweria: document.getElementById('startOpenSaweria'),
      startRestartXp: document.getElementById('startRestartXp'),

      taskBtnAbout: document.getElementById('taskBtnAbout'),
      taskBtnBooth: document.getElementById('taskBtnBooth'),
      taskBtnComments: document.getElementById('taskBtnComments'),
      taskBtnPlayer: document.getElementById('taskBtnPlayer'),

      btnTrayMusic: document.getElementById('btnTrayMusic'),
      btnTrayVolume: document.getElementById('btnTrayVolume'),
      trayVolumeIcon: document.getElementById('trayVolumeIcon'),
      trayVolumePopup: document.getElementById('trayVolumePopup'),
      trayVolSlider: document.getElementById('trayVolSlider'),
      trayVolPercent: document.getElementById('trayVolPercent'),
      trayMuteCheck: document.getElementById('trayMuteCheck'),
      trayClock: document.getElementById('trayClock'),

      // Photobooth HUD
      statusBadge: document.getElementById('statusBadge'),
      ldrBadge: document.getElementById('ldrBadge'),
      hudPrompt: document.getElementById('hudPrompt'),
      activeFilterLabel: document.getElementById('activeFilterLabel'),
      statusLeft: document.getElementById('statusLeft'),
      statusRight: document.getElementById('statusRight'),
      galleryCount: document.getElementById('galleryCount'),

      btnModeGesture: document.getElementById('btnModeGesture'),
      btnModeMouse: document.getElementById('btnModeMouse'),
      btnToggleDemo: document.getElementById('btnToggleDemo'),
      btnOpenLdr: document.getElementById('btnOpenLdr'),
      btnOpenGallery: document.getElementById('btnOpenGallery'),
      btnOpenSetup: document.getElementById('btnOpenSetup'),
      btnOpenSupport: document.getElementById('btnOpenSupport'),
      btnFullscreen: document.getElementById('btnFullscreen'),

      btnCycleFilter: document.getElementById('btnCycleFilter'),
      btnLockFrame: document.getElementById('btnLockFrame'),
      btnUndoFrame: document.getElementById('btnUndoFrame'),
      btnShootNow: document.getElementById('btnShootNow'),
      btnResetSession: document.getElementById('btnResetSession'),

      // Result Modal
      resultModal: document.getElementById('resultModal'),
      resultPreviewImg: document.getElementById('resultPreviewImg'),
      resultLayoutSelect: document.getElementById('resultLayoutSelect'),
      resultFilename: document.getElementById('resultFilename'),
      btnCloseResult: document.getElementById('btnCloseResult'),
      btnDownloadPng: document.getElementById('btnDownloadPng'),
      btnDownloadRecap: document.getElementById('btnDownloadRecap'),
      btnRecapLabel: document.getElementById('btnRecapLabel'),
      btnUploadCloud: document.getElementById('btnUploadCloud'),
      btnPrint4R: document.getElementById('btnPrint4R'),
      btnWriteCommentAfter: document.getElementById('btnWriteCommentAfter'),
      btnNewSession: document.getElementById('btnNewSession'),
      cloudQrBox: document.getElementById('cloudQrBox'),
      cloudQrImg: document.getElementById('cloudQrImg'),
      cloudQrStatus: document.getElementById('cloudQrStatus'),
      resultSaweriaQr: document.getElementById('resultSaweriaQr'),
      resultSaweriaLink: document.getElementById('resultSaweriaLink'),

      // LDR Modal
      ldrModal: document.getElementById('ldrModal'),
      btnCloseLdr: document.getElementById('btnCloseLdr'),
      ldrStatusBanner: document.getElementById('ldrStatusBanner'),
      btnLdrCreate: document.getElementById('btnLdrCreate'),
      ldrHostInfo: document.getElementById('ldrHostInfo'),
      ldrRoomCodeDisplay: document.getElementById('ldrRoomCodeDisplay'),
      btnLdrCopyLink: document.getElementById('btnLdrCopyLink'),
      ldrInviteQr: document.getElementById('ldrInviteQr'),
      ldrJoinInput: document.getElementById('ldrJoinInput'),
      btnLdrJoin: document.getElementById('btnLdrJoin'),
      ldrLayoutSelect: document.getElementById('ldrLayoutSelect'),
      btnLdrSoloTest: document.getElementById('btnLdrSoloTest'),
      btnLdrDisconnect: document.getElementById('btnLdrDisconnect'),

      // Setup Modal
      setupModal: document.getElementById('setupModal'),
      setupForm: document.getElementById('setupForm'),
      btnCloseSetup: document.getElementById('btnCloseSetup'),
      btnResetConfig: document.getElementById('btnResetConfig'),
      cfgCameraDevice: document.getElementById('cfgCameraDevice'),
      cfgResolution: document.getElementById('cfgResolution'),
      cfgBrightness: document.getElementById('cfgBrightness'),
      valBrightness: document.getElementById('valBrightness'),
      cfgGestureConf: document.getElementById('cfgGestureConf'),
      valGestureConf: document.getElementById('valGestureConf'),
      cfgPinchSens: document.getElementById('cfgPinchSens'),
      valPinchSens: document.getElementById('valPinchSens'),
      cfgCountdown: document.getElementById('cfgCountdown'),
      cfgMaxFrames: document.getElementById('cfgMaxFrames'),
      cfgPrintLayout: document.getElementById('cfgPrintLayout'),
      cfgMirror: document.getElementById('cfgMirror'),
      cfgSound: document.getElementById('cfgSound'),
      cfgAutoPrint: document.getElementById('cfgAutoPrint'),
      cfgRecordRecap: document.getElementById('cfgRecordRecap'),
      cfgShowWatermark: document.getElementById('cfgShowWatermark'),

      // Support & Gallery Modals
      supportModal: document.getElementById('supportModal'),
      btnCloseSupport: document.getElementById('btnCloseSupport'),
      modalSaweriaQr: document.getElementById('modalSaweriaQr'),
      modalSaweriaLink: document.getElementById('modalSaweriaLink'),

      galleryModal: document.getElementById('galleryModal'),
      galleryGrid: document.getElementById('galleryGrid'),
      btnCloseGallery: document.getElementById('btnCloseGallery'),

      printImage: document.getElementById('printImage')
    };

    this.bindEvents();
    this.startTrayClock();
    this.syncSaweriaQR();
  }

  startTrayClock() {
    const tick = () => {
      const now = new Date();
      this.el.trayClock.textContent = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      });
    };
    tick();
    setInterval(tick, 15000);
  }

  bringToFront(winEl) {
    this.topZ += 1;
    winEl.style.zIndex = String(this.topZ);
  }

  openWindow(name) {
    const map = {
      about: { win: this.el.winAbout, task: this.el.taskBtnAbout },
      booth: { win: this.el.winBooth, task: this.el.taskBtnBooth },
      player: { win: this.el.winPlayer, task: this.el.taskBtnPlayer },
      comments: { win: this.el.winComments, task: this.el.taskBtnComments }
    };
    const item = map[name];
    if (!item) return;

    item.win.classList.remove('hidden');
    item.task.classList.remove('hidden');
    item.task.classList.add('active');
    this.bringToFront(item.win);
    this.closePopups();
    this.cb.onWindowStateChange?.(name, true);
  }

  minimizeWindow(name) {
    const map = {
      about: { win: this.el.winAbout, task: this.el.taskBtnAbout },
      booth: { win: this.el.winBooth, task: this.el.taskBtnBooth },
      player: { win: this.el.winPlayer, task: this.el.taskBtnPlayer },
      comments: { win: this.el.winComments, task: this.el.taskBtnComments }
    };
    const item = map[name];
    if (!item) return;
    item.win.classList.add('hidden');
    item.task.classList.remove('active');
    this.cb.onWindowStateChange?.(name, false);
  }

  closeWindow(name) {
    const map = {
      about: { win: this.el.winAbout, task: this.el.taskBtnAbout },
      booth: { win: this.el.winBooth, task: this.el.taskBtnBooth },
      player: { win: this.el.winPlayer, task: this.el.taskBtnPlayer },
      comments: { win: this.el.winComments, task: this.el.taskBtnComments }
    };
    const item = map[name];
    if (!item) return;
    item.win.classList.add('hidden');
    item.task.classList.add('hidden');
    item.task.classList.remove('active');
    this.cb.onWindowStateChange?.(name, false);
  }

  toggleTaskWindow(name) {
    const map = {
      about: this.el.winAbout,
      booth: this.el.winBooth,
      player: this.el.winPlayer,
      comments: this.el.winComments
    };
    const win = map[name];
    if (!win) return;
    if (win.classList.contains('hidden')) this.openWindow(name);
    else this.minimizeWindow(name);
  }

  isBoothVisible() {
    return !this.el.winBooth.classList.contains('hidden');
  }

  closePopups() {
    this.el.xpStartMenu.classList.add('hidden');
    this.el.trayVolumePopup.classList.add('hidden');
    this.el.btnStartMenu.setAttribute('aria-expanded', 'false');
  }

  bindEvents() {
    const e = this.el;

    // Fokus jendela saat diklik
    [e.winAbout, e.winBooth, e.winPlayer, e.winComments].forEach((w) => {
      w.addEventListener('pointerdown', () => this.bringToFront(w));
    });

    // Tutup Start Menu & Volume Popup saat klik area luar
    document.addEventListener('pointerdown', (ev) => {
      if (!e.xpStartMenu.contains(ev.target) && !e.btnStartMenu.contains(ev.target)) {
        e.xpStartMenu.classList.add('hidden');
        e.btnStartMenu.setAttribute('aria-expanded', 'false');
      }
      if (!e.trayVolumePopup.contains(ev.target) && !e.btnTrayVolume.contains(ev.target)) {
        e.trayVolumePopup.classList.add('hidden');
      }
    });

    // Desktop shortcuts
    e.iconOpenBooth.addEventListener('click', () => this.openWindow('booth'));
    e.iconOpenAbout.addEventListener('click', () => this.openWindow('about'));
    e.iconOpenPlayer.addEventListener('click', () => this.openWindow('player'));
    e.iconOpenComments.addEventListener('click', () => {
      this.openWindow('comments');
      this.cb.onLoadComments();
    });
    e.iconOpenSaweria.addEventListener('click', () => {
      this.closePopups();
      e.supportModal.classList.remove('hidden');
    });

    // About window actions
    e.btnMinAbout.addEventListener('click', () => this.minimizeWindow('about'));
    e.btnCloseAbout.addEventListener('click', () => this.closeWindow('about'));
    e.btnLaunchBoothFromAbout.addEventListener('click', () => this.openWindow('booth'));
    e.btnLaunchLdrFromAbout.addEventListener('click', () => {
      this.openWindow('booth');
      this.openLdrModal();
    });
    e.btnOpenCommentsFromAbout.addEventListener('click', () => {
      this.openWindow('comments');
      this.cb.onLoadComments();
    });

    // Booth window controls
    e.btnMinBooth.addEventListener('click', () => this.minimizeWindow('booth'));
    e.btnCloseBooth.addEventListener('click', () => this.closeWindow('booth'));

    // Player window controls
    e.btnMinPlayer.addEventListener('click', () => this.minimizeWindow('player'));
    e.btnClosePlayer.addEventListener('click', () => this.closeWindow('player'));
    e.btnPlayerPlay.addEventListener('click', () => this.cb.onPlayerToggle());
    e.btnPlayerNext.addEventListener('click', () => this.cb.onPlayerNext());
    e.btnPlayerPrev.addEventListener('click', () => this.cb.onPlayerPrev());
    e.playerVolRange.addEventListener('input', () => {
      this.cb.onVolumeChange(Number(e.playerVolRange.value) / 100);
    });

    // Comments Explorer window
    e.btnMinComments.addEventListener('click', () => this.minimizeWindow('comments'));
    e.btnCloseComments.addEventListener('click', () => this.closeWindow('comments'));
    e.commentForm.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      await this.cb.onSubmitComment({
        name: e.cmtName.value,
        filterUsed: e.cmtFilter.value,
        message: e.cmtMessage.value,
        attachPhoto: !e.cmtAttachPhotoWrap.classList.contains('hidden') && e.cmtAttachPhoto.checked
      });
    });

    // Start menu
    e.btnStartMenu.addEventListener('click', () => {
      const opening = e.xpStartMenu.classList.toggle('hidden') === false;
      e.btnStartMenu.setAttribute('aria-expanded', String(opening));
      e.trayVolumePopup.classList.add('hidden');
    });
    e.startOpenBooth.addEventListener('click', () => this.openWindow('booth'));
    e.startOpenAbout.addEventListener('click', () => this.openWindow('about'));
    e.startOpenPlayer.addEventListener('click', () => this.openWindow('player'));
    e.startOpenComments.addEventListener('click', () => {
      this.openWindow('comments');
      this.cb.onLoadComments();
    });
    e.startOpenSetup.addEventListener('click', () => {
      this.closePopups();
      this.cb.onRefreshCameras();
      e.setupModal.classList.remove('hidden');
    });
    e.startOpenSaweria.addEventListener('click', () => {
      this.closePopups();
      e.supportModal.classList.remove('hidden');
    });
    e.startRestartXp.addEventListener('click', () => {
      this.closePopups();
      this.cb.onReplayXpBoot();
    });

    // Taskbar tabs
    e.taskBtnAbout.addEventListener('click', () => this.toggleTaskWindow('about'));
    e.taskBtnBooth.addEventListener('click', () => this.toggleTaskWindow('booth'));
    e.taskBtnPlayer.addEventListener('click', () => this.toggleTaskWindow('player'));
    e.taskBtnComments.addEventListener('click', () => {
      this.toggleTaskWindow('comments');
      if (!e.winComments.classList.contains('hidden')) this.cb.onLoadComments();
    });

    // System Tray Volume & Music
    e.btnTrayMusic.addEventListener('click', () => this.toggleTaskWindow('player'));
    e.btnTrayVolume.addEventListener('click', () => {
      e.trayVolumePopup.classList.toggle('hidden');
      e.xpStartMenu.classList.add('hidden');
    });
    e.trayVolSlider.addEventListener('input', () => {
      this.cb.onVolumeChange(Number(e.trayVolSlider.value) / 100);
    });
    e.trayMuteCheck.addEventListener('change', () => {
      this.cb.onMuteChange(e.trayMuteCheck.checked);
    });

    // Photobooth toolbar buttons
    e.btnModeGesture.addEventListener('click', () => this.cb.onSetInputMode('gesture'));
    e.btnModeMouse.addEventListener('click', () => this.cb.onSetInputMode('mouse'));
    e.btnToggleDemo.addEventListener('click', () => this.cb.onToggleDemoCam());
    e.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());

    e.btnCycleFilter.addEventListener('click', () => this.cb.onCycleFilter());
    e.btnLockFrame.addEventListener('click', () => this.cb.onLockFrame());
    e.btnUndoFrame.addEventListener('click', () => this.cb.onUndoFrame());
    e.btnShootNow.addEventListener('click', () => this.cb.onShootNow());
    e.btnResetSession.addEventListener('click', () => this.cb.onResetSession());

    // Result Modal
    e.btnCloseResult.addEventListener('click', () => this.closeResult());
    e.btnNewSession.addEventListener('click', () => {
      this.closeResult();
      this.cb.onResetSession();
    });
    e.resultLayoutSelect.addEventListener('change', (ev) => {
      this.cb.onChangeResultLayout(ev.target.value);
    });
    e.btnDownloadPng.addEventListener('click', () => this.cb.onDownloadResult());
    e.btnDownloadRecap.addEventListener('click', () => this.cb.onDownloadRecap());
    e.btnUploadCloud.addEventListener('click', () => this.cb.onUploadCloudinary());
    e.btnPrint4R.addEventListener('click', () => this.cb.onPrintResult());
    e.btnWriteCommentAfter.addEventListener('click', () => {
      this.closeResult();
      this.openWindow('comments');
      this.cb.onLoadComments();
      e.cmtAttachPhotoWrap.classList.remove('hidden');
      e.cmtName.focus();
    });

    // LDR Modal
    e.btnOpenLdr.addEventListener('click', () => this.openLdrModal());
    e.btnCloseLdr.addEventListener('click', () => e.ldrModal.classList.add('hidden'));
    e.btnLdrCreate.addEventListener('click', () => this.cb.onLdrCreateRoom());
    e.btnLdrJoin.addEventListener('click', () => this.cb.onLdrJoinRoom(e.ldrJoinInput.value));
    e.btnLdrCopyLink.addEventListener('click', () => this.cb.onLdrCopyInvite());
    e.ldrLayoutSelect.addEventListener('change', (ev) => this.cb.onLdrChangeLayout(ev.target.value));
    e.btnLdrSoloTest.addEventListener('click', () => this.cb.onLdrSoloTest());
    e.btnLdrDisconnect.addEventListener('click', () => this.cb.onLdrDisconnect());

    // Support Modal
    e.btnOpenSupport.addEventListener('click', () => e.supportModal.classList.remove('hidden'));
    e.btnCloseSupport.addEventListener('click', () => e.supportModal.classList.add('hidden'));

    // Setup Modal
    e.btnOpenSetup.addEventListener('click', () => {
      this.cb.onRefreshCameras();
      e.setupModal.classList.remove('hidden');
    });
    e.btnCloseSetup.addEventListener('click', () => e.setupModal.classList.add('hidden'));
    e.btnResetConfig.addEventListener('click', () => this.cb.onResetConfig());

    e.cfgBrightness.addEventListener('input', () => {
      e.valBrightness.textContent = `${Math.round(Number(e.cfgBrightness.value) * 100)}%`;
    });
    e.cfgGestureConf.addEventListener('input', () => {
      e.valGestureConf.textContent = Number(e.cfgGestureConf.value).toFixed(2);
    });
    e.cfgPinchSens.addEventListener('input', () => {
      e.valPinchSens.textContent = Number(e.cfgPinchSens.value).toFixed(3);
    });

    e.setupForm.addEventListener('submit', (ev) => {
      ev.preventDefault();
      this.cb.onSaveConfig({
        cameraDeviceId: e.cfgCameraDevice.value,
        cameraResolution: e.cfgResolution.value,
        brightnessBoost: Number(e.cfgBrightness.value) || 1.0,
        gestureConfidence: Number(e.cfgGestureConf.value) || 0.62,
        pinchSensitivity: Number(e.cfgPinchSens.value) || 0.048,
        countdownSec: Number(e.cfgCountdown.value) || 5,
        maxFrames: Number(e.cfgMaxFrames.value) || 6,
        printLayout: e.cfgPrintLayout.value,
        mirrorCamera: e.cfgMirror.checked,
        soundEnabled: e.cfgSound.checked,
        autoPrint: e.cfgAutoPrint.checked,
        recordRecap: e.cfgRecordRecap.checked,
        showWatermark: e.cfgShowWatermark.checked
      });
      e.setupModal.classList.add('hidden');
    });

    // Gallery Modal
    e.btnOpenGallery.addEventListener('click', () => {
      this.cb.onRefreshGallery();
      e.galleryModal.classList.remove('hidden');
    });
    e.btnCloseGallery.addEventListener('click', () => e.galleryModal.classList.add('hidden'));
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }

  openLdrModal(prefillCode = '') {
    if (prefillCode) this.el.ldrJoinInput.value = prefillCode;
    this.el.ldrModal.classList.remove('hidden');
  }

  syncVolumeUI(vol, muted) {
    const pct = Math.round(vol * 100);
    this.el.trayVolSlider.value = String(pct);
    this.el.trayVolPercent.textContent = muted ? 'MUTE' : `${pct}%`;
    this.el.trayMuteCheck.checked = muted;
    this.el.playerVolRange.value = String(pct);
    this.el.playerVolVal.textContent = muted ? 'MUTE' : `${pct}%`;

    const useEl = this.el.trayVolumeIcon.querySelector('use');
    if (useEl) {
      useEl.setAttribute('href', muted || pct === 0 ? '#ico-volume-mute' : '#ico-volume');
    }
  }

  syncPlayerUI({ isPlaying, track }) {
    this.el.playerTrackTitle.textContent = track.title;
    this.el.playerTrackMeta.textContent = isPlaying ? 'PLAYING' : 'PAUSED';
    this.el.playerPlayLabel.textContent = isPlaying ? 'PAUSE' : 'PLAY BGM';
    const useEl = this.el.playerPlayIcon.querySelector('use');
    if (useEl) useEl.setAttribute('href', isPlaying ? '#ico-pause' : '#ico-play');
  }

  renderComments({ source, statusMessage, items }) {
    this.el.commentsCountLabel.textContent = `${items.length} catatan`;
    this.el.commentsStatusBar.textContent =
      statusMessage ||
      (source === 'firebase'
        ? 'Cloud Sync: Firebase Firestore Aktif'
        : 'Mode Lokal — .env.local belum terbaca');

    const grid = this.el.commentsList;
    grid.innerHTML = '';

    if (items.length === 0) {
      grid.innerHTML =
        '<p class="muted-text">Folder masih kosong. Jadilah pengunjung pertama yang meninggalkan komentar setelah berfoto di Kandra Studio!</p>';
      return;
    }

    items.forEach((item) => {
      const card = document.createElement('article');
      card.className = 'comment-card';
      const photoHtml = item.photoUrl
        ? `<img class="comment-photo" src="${escapeHtml(item.photoUrl)}" alt="Foto ${escapeHtml(item.name)}" loading="lazy" />`
        : '';
      card.innerHTML = `
        <div class="comment-card-head">
          <span class="comment-author">${escapeHtml(item.name)}</span>
          <span class="comment-filter-tag">${escapeHtml(item.filterUsed)}</span>
        </div>
        ${photoHtml}
        <p class="comment-text">${escapeHtml(item.message)}</p>
        <span class="comment-date">${escapeHtml(item.createdAtText)}</span>
      `;
      grid.appendChild(card);
    });
  }

  clearCommentForm() {
    this.el.cmtMessage.value = '';
    this.el.cmtAttachPhotoWrap.classList.add('hidden');
  }

  setCommentSubmitting(isBusy) {
    this.el.btnSubmitComment.disabled = isBusy;
  }

  async populateCameraDevices(devices, selectedId) {
    const sel = this.el.cfgCameraDevice;
    sel.innerHTML = '<option value="">Kamera Default Otomatis</option>';
    devices.forEach((d) => {
      const opt = document.createElement('option');
      opt.value = d.deviceId;
      opt.textContent = d.label;
      if (d.deviceId === selectedId) opt.selected = true;
      sel.appendChild(opt);
    });
  }

  async syncSaweriaQR() {
    const cleanUrl = BRAND_INFO.saweriaUrl;
    this.el.resultSaweriaLink.href = cleanUrl;
    this.el.modalSaweriaLink.href = cleanUrl;
    try {
      const qrDataUrl = await QRCode.toDataURL(cleanUrl, {
        width: 200,
        margin: 1,
        color: { dark: '#111318', light: '#ffffff' }
      });
      this.el.resultSaweriaQr.src = qrDataUrl;
      this.el.modalSaweriaQr.src = qrDataUrl;
    } catch {
      // Abaikan
    }
  }

  syncConfig(cfg) {
    const e = this.el;
    e.cfgResolution.value = cfg.cameraResolution;
    e.cfgBrightness.value = cfg.brightnessBoost;
    e.valBrightness.textContent = `${Math.round(cfg.brightnessBoost * 100)}%`;
    e.cfgGestureConf.value = cfg.gestureConfidence;
    e.valGestureConf.textContent = Number(cfg.gestureConfidence).toFixed(2);
    e.cfgPinchSens.value = cfg.pinchSensitivity;
    e.valPinchSens.textContent = Number(cfg.pinchSensitivity).toFixed(3);
    e.cfgCountdown.value = cfg.countdownSec;
    e.cfgMaxFrames.value = cfg.maxFrames;
    e.cfgPrintLayout.value = cfg.printLayout;
    e.cfgMirror.checked = cfg.mirrorCamera;
    e.cfgSound.checked = cfg.soundEnabled;
    e.cfgAutoPrint.checked = cfg.autoPrint;
    e.cfgRecordRecap.checked = cfg.recordRecap;
    e.cfgShowWatermark.checked = cfg.showWatermark;
    this.syncVolumeUI(cfg.masterVolume, cfg.isMuted);
  }

  setModeButtons(inputMode, isDemoCam, isLdrActive) {
    this.el.btnModeGesture.classList.toggle('active', inputMode === 'gesture');
    this.el.btnModeMouse.classList.toggle('active', inputMode === 'mouse');
    this.el.btnToggleDemo.classList.toggle('active', isDemoCam);
    this.el.btnOpenLdr.classList.toggle('active', isLdrActive);
    this.el.ldrBadge.classList.toggle('hidden', !isLdrActive);
  }

  setLdrStatus(text) {
    this.el.ldrStatusBanner.textContent = `Status: ${text}`;
  }

  async showLdrHostRoom(roomCode, inviteUrl) {
    this.el.ldrRoomCodeDisplay.textContent = roomCode;
    this.el.ldrHostInfo.classList.remove('hidden');
    this.el.btnLdrDisconnect.classList.remove('hidden');
    try {
      this.el.ldrInviteQr.src = await QRCode.toDataURL(inviteUrl, { width: 160, margin: 1 });
    } catch {
      // Abaikan
    }
  }

  setLdrConnectedUI(isConnected, roomLabel = '') {
    this.el.btnLdrDisconnect.classList.toggle('hidden', !isConnected);
    this.el.ldrBadge.classList.toggle('hidden', !isConnected);
    if (isConnected) this.el.ldrBadge.textContent = `LDR: ${roomLabel}`;
    else this.el.ldrHostInfo.classList.add('hidden');
  }

  updateHud({ statusBadge, prompt, filterName, frameCount, maxFrames, hasActiveFrame, isShooting }) {
    this.el.statusBadge.textContent = statusBadge;
    this.el.hudPrompt.textContent = prompt;
    this.el.activeFilterLabel.textContent = filterName;
    this.el.statusLeft.textContent = `Frames: ${frameCount} / ${maxFrames} | KANDRA STUDIO XP`;

    this.el.btnLockFrame.disabled = !hasActiveFrame || isShooting;
    this.el.btnUndoFrame.disabled = frameCount === 0 || isShooting;
    this.el.btnShootNow.disabled = frameCount === 0 || isShooting;
  }

  updateFps(fps) {
    this.el.statusRight.textContent = `FPS: ${fps}`;
  }

  showResult(dataUrl, layout, filename, hasRecapVideo, recapExt = 'mp4') {
    this.el.resultPreviewImg.src = dataUrl;
    this.el.resultLayoutSelect.value = layout;
    this.el.resultFilename.textContent = `${filename} — Viewer`;
    this.el.btnDownloadRecap.classList.toggle('hidden', !hasRecapVideo);
    if (this.el.btnRecapLabel) {
      this.el.btnRecapLabel.textContent = `Download Video Recap (.${recapExt})`;
    }
    this.el.cloudQrBox.classList.add('hidden');
    this.el.resultModal.classList.remove('hidden');
  }

  async showCloudSoftcopyQR(url, message) {
    this.el.cloudQrBox.classList.remove('hidden');
    this.el.cloudQrStatus.textContent = message;
    if (url) {
      this.el.cloudQrImg.src = await QRCode.toDataURL(url, { width: 120, margin: 1 });
      this.el.cloudQrImg.classList.remove('hidden');
    } else {
      this.el.cloudQrImg.classList.add('hidden');
    }
  }

  closeResult() {
    this.el.resultModal.classList.add('hidden');
  }

  triggerPrint(dataUrl) {
    if (window.electronAPI && typeof window.electronAPI.silentPrint === 'function') {
      window.electronAPI.silentPrint(dataUrl);
      return;
    }
    this.el.printImage.src = dataUrl;
    setTimeout(() => window.print(), 140);
  }

  renderGallery(items, onDownload, onDelete) {
    this.el.galleryCount.textContent = String(items.length);
    const grid = this.el.galleryGrid;
    grid.innerHTML = '';

    if (items.length === 0) {
      grid.innerHTML = '<p class="muted-text">Belum ada foto di sesi ini. Mulai berpose untuk mengisi galeri!</p>';
      return;
    }

    items.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'gallery-card';
      card.innerHTML = `
        <img src="${item.dataUrl}" alt="${escapeHtml(item.filename)}" />
        <div class="gallery-card-meta">
          <span>${escapeHtml(item.filename)}</span>
          <span>${escapeHtml(item.time)}</span>
        </div>
        <div class="gallery-card-actions">
          <button class="win-btn btn-primary" data-dl>
            <svg class="ico"><use href="#ico-download" /></svg>
            <span>Download</span>
          </button>
          <button class="win-btn btn-danger" data-del>
            <svg class="ico"><use href="#ico-close" /></svg>
            <span>Hapus</span>
          </button>
        </div>
      `;
      card.querySelector('[data-dl]').addEventListener('click', () => onDownload(item));
      card.querySelector('[data-del]').addEventListener('click', () => onDelete(item.id));
      grid.appendChild(card);
    });
  }
}