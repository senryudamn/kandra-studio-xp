import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { useWindowDrag } from '../hooks/useWindowDrag.js';
import { BRAND_INFO, UI_THEMES } from '../modules/config.js';
import { PRINT_TEMPLATES, STRIP_TEMPLATES, renderTemplatePreviewDataUrl } from '../modules/renderer.js';
import {
  CUSTOM_BLANK_FRAME_ID,
  CUSTOM_BLANK_STRIP_ID,
  FRAME_SIZE_PRESETS
} from '../modules/frameSlotEngine.js';
import { Dock } from './reactbits/Dock.jsx';

const STRIP_GRID_OPTIONS = [
  { value: '1x3', label: '1×3 Klasik (3 Pose)', cols: 1, rows: 3 },
  { value: '1x2', label: '1×2 Duet (2 Pose)', cols: 1, rows: 2 },
  { value: '1x1', label: '1×1 Single (1 Pose)', cols: 1, rows: 1 },
  { value: '2x2', label: '2×2 Grid (4 Pose)', cols: 2, rows: 2 },
  { value: '2x3', label: '2×3 Strip (6 Pose)', cols: 2, rows: 3 },
  { value: '3x2', label: '3×2 Wide (6 Pose)', cols: 3, rows: 2 }
];

export function BoothWindow({
  winState,
  hud,
  config,
  isPro,
  customFrameConfig,
  frameOutputSize,
  customBgPreviewUrl,
  virtualBgState,
  stageCanvasRef,
  galleryCount,
  actions
}) {
  const { t, tr } = useI18n();
  const uploadPhotosInputRef = useRef(null);
  const uploadBgInputRef = useRef(null);
  const toolsPopoverRef = useRef(null);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const { windowRef, dragStyle, handleTitlebarPointerDown } = useWindowDrag({
    onFocus: () => actions.focusWindow('booth')
  });

  useEffect(() => {
    if (!toolsMenuOpen) return undefined;
    const onPointerDown = (ev) => {
      if (toolsPopoverRef.current && !toolsPopoverRef.current.contains(ev.target)) {
        setToolsMenuOpen(false);
      }
    };
    const onKeyDown = (ev) => {
      if (ev.key === 'Escape') setToolsMenuOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [toolsMenuOpen]);

  if (!winState.open || winState.minimized) return null;

  const activeThemeMeta =
    UI_THEMES.find((t) => t.id === (config?.uiTheme || 'xp')) || UI_THEMES[0];
  const hasActiveAdvanceTool = Boolean(
    customBgPreviewUrl ||
      virtualBgState?.blurActive ||
      (frameOutputSize?.presetId && frameOutputSize.presetId !== 'auto')
  );

  const isStrip = hud.boothMode === 'strip';
  const isLiveFrame = hud.boothMode === 'frame' || hud.boothMode === 'strip';
  const curGridVal = `${hud.stripCols}x${hud.stripRows}`;

  const activeFrameId = isStrip ? hud.stripThemeId : config.printLayout || 'xp-viewer';
  const isUsingCustomBlank =
    activeFrameId === CUSTOM_BLANK_FRAME_ID || activeFrameId === CUSTOM_BLANK_STRIP_ID;
  const activeFrameList = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  const activeFrameMeta = isUsingCustomBlank
    ? { id: activeFrameId, name: 'Bingkai Kustom Pro ★' }
    : activeFrameList.find((t) => t.id === activeFrameId) || activeFrameList[0];
  const frameThumbUrl = renderTemplatePreviewDataUrl(
    activeFrameMeta.id,
    isStrip,
    null,
    customFrameConfig
  );

  const slotCount = Math.max(1, hud.slotCount || 1);
  const activeSlotIdx = Math.max(0, Math.min(slotCount - 1, hud.activeSlotIdx || 0));
  const slotFilledFlags = Array.isArray(hud.slotFilledFlags)
    ? hud.slotFilledFlags
    : Array(slotCount).fill(false);
  const activeSlotFilled = Boolean(slotFilledFlags[activeSlotIdx]);
  const filledSlotCount = hud.filledSlotCount || 0;

  const dockItems = [
    {
      id: 'filter',
      icon: 'ico-filter',
      label: `${hud.filterLocked ? tr('[Terkunci] ') : ''}${
        hud.hasActiveFrame
          ? tr(`Filter ◇: ${hud.filterName}`)
          : tr(`Filter Awal: ${hud.baseFilterName || hud.filterName}`)
      }`,
      onClick: () => actions.openModal('filterPicker'),
      disabled: hud.isShooting
    },
    {
      id: 'frame',
      icon: 'ico-gallery',
      label: tr(`Bingkai: ${activeFrameMeta.name.replace(' ★', '')}`),
      onClick: () => actions.openModal('framePicker'),
      disabled: hud.isShooting
    },
    ...(!hud.isLdrGuest
      ? [
          {
            id: 'upload-photo',
            icon: 'ico-upload',
            label: isLiveFrame ? tr(`Upload Foto #${activeSlotIdx + 1}`) : t('booth.uploadPhoto'),
            onClick: () => uploadPhotosInputRef.current?.click(),
            disabled: hud.isShooting
          }
        ]
      : []),
    ...(isLiveFrame && slotCount > 1
      ? [
          {
            id: 'zoom',
            icon: 'ico-fullscreen',
            label: hud.liveZoomMode === 'focus' ? t('booth.viewFull') : `Zoom #${activeSlotIdx + 1}`,
            onClick: actions.toggleLiveZoomMode,
            disabled: hud.isShooting
          }
        ]
      : []),
    ...(hud.hasActiveFrame
      ? [
          {
            id: 'lock',
            icon: 'ico-lock',
            label: t('booth.lockDiamond'),
            variant: 'primary',
            onClick: actions.lockActiveFrame,
            disabled: hud.isShooting
          }
        ]
      : []),
    ...(hud.hasActiveFrame || (hud.activeSlotAirCount || 0) > 0
      ? [
          {
            id: 'undo',
            icon: 'ico-undo',
            label: t('booth.undoDiamond'),
            kbd: 'Z',
            onClick: actions.undoLastFrame,
            disabled: hud.isShooting
          }
        ]
      : []),
    {
      id: 'shoot',
      icon: 'ico-shutter',
      label: isLiveFrame
        ? activeSlotFilled
          ? tr(`Foto Ulang #${activeSlotIdx + 1}`)
          : tr(`Foto #${activeSlotIdx + 1}`)
        : t('booth.takePhoto'),
      kbd: 'Space',
      variant: 'primary',
      onClick: actions.triggerShootNow,
      disabled: hud.isShooting && !hud.isLdrGuest
    },
    ...(isLiveFrame && filledSlotCount > 0 && !hud.isLdrGuest
      ? [
          {
            id: 'finish',
            icon: 'ico-download',
            label: tr(`✓ Selesai (${filledSlotCount}/${slotCount})`),
            variant: 'primary',
            onClick: actions.finalizeLiveFrameSession,
            disabled: hud.isShooting
          }
        ]
      : []),
    {
      id: 'reset',
      icon: 'ico-reset',
      label: t('common.reset'),
      onClick: actions.resetSession,
      disabled: false
    }
  ];

  return (
    <section
      id="winBooth"
      ref={windowRef}
      className="xp-window main-booth-window"
      style={{ zIndex: winState.z, ...dragStyle }}
      onMouseDown={() => actions.focusWindow('booth')}
      aria-label="Photobooth Kandra Studio"
    >
      {/* Hidden File Inputs: Upload Foto ke Slot & Upload Foto Latar Belakang */}
      <input
        ref={uploadPhotosInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(ev) => {
          if (ev.target.files?.length) {
            actions.uploadPhotosToSlots(ev.target.files);
          }
          ev.target.value = '';
        }}
      />
      <input
        ref={uploadBgInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(ev) => {
          const f = ev.target.files?.[0];
          if (f) actions.uploadCustomBackground(f);
          ev.target.value = '';
        }}
      />

      {/* Baris 1: Titlebar Murni */}
      <div className="xp-titlebar" onPointerDown={handleTitlebarPointerDown}>
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-kandra-mark" />
          </svg>
          <span className="titlebar-text">Kandra_Studio.exe</span>
          <span className={`status-pill ${hud.isLdrActive ? 'status-pill-ldr' : ''}`}>
            {hud.statusBadge}
          </span>
        </div>

        <div
          className="titlebar-controls"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="xp-ctrl-btn"
            onClick={() => actions.minimizeWindow('booth')}
            title="Minimize"
            aria-label="Perkecil jendela Kandra Studio"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-min" />
            </svg>
          </button>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={() => actions.closeWindow('booth')}
            title="Tutup"
            aria-label="Tutup jendela Kandra Studio"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>
      </div>

      {/* Baris 2: Toolbar Studio Terpisah */}
      <div className="booth-toolbar" role="toolbar" aria-label="Alat Kandra Studio">
        <div className="booth-toolbar-group">
          <button
            type="button"
            className={`win-btn ${hud.inputMode === 'gesture' && !hud.isDemoMode ? 'active' : ''}`}
            onClick={() => actions.setInputMode('gesture')}
            title="Kendali dengan sensor tangan"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gesture" />
            </svg>
            <span>{t('booth.gesture')}</span>
          </button>

          <button
            type="button"
            className={`win-btn ${hud.inputMode === 'mouse' && !hud.isDemoMode ? 'active' : ''}`}
            onClick={() => actions.setInputMode('mouse')}
            title="Kendali memakai mouse atau sentuhan"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-mouse" />
            </svg>
            <span>{t('booth.mouse')}</span>
          </button>

          <button
            type="button"
            className={`win-btn ${hud.cameraFacing === 'environment' && !hud.isDemoMode ? 'active' : ''}`}
            onClick={actions.toggleCameraFacing}
            title="Pilih Kamera Depan (Selfie) atau Kamera Belakang (HP / Tablet)"
            aria-label={
              hud.cameraFacing === 'environment'
                ? 'Kamera Belakang aktif, klik untuk pindah ke Kamera Depan'
                : 'Kamera Depan aktif, klik untuk pindah ke Kamera Belakang'
            }
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-cam-flip" />
            </svg>
            <span>{hud.cameraFacing === 'environment' ? t('booth.rearCam') : t('booth.frontCam')}</span>
          </button>

          <button
            type="button"
            className={`win-btn ${hud.isDemoMode ? 'active' : ''}`}
            onClick={actions.toggleDemoCam}
            title="Kamera virtual untuk uji coba filter tanpa webcam"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-democam" />
            </svg>
            <span>{t('booth.demo')}</span>
          </button>
        </div>

        <span className="hidden h-5 w-px bg-[#aca899] md:inline-block" aria-hidden="true" />

        <div className="booth-toolbar-group">
          {!hud.isLdrGuest && (
            <>
              <label className="sr-only" htmlFor="hudBoothModeSelect">
                Pilih Mode Photobooth
              </label>
              <select
                id="hudBoothModeSelect"
                className="hud-select"
                value={hud.boothMode === 'strip' ? 'strip' : 'frame'}
                onChange={(e) => actions.setBoothMode(e.target.value)}
                title="Gestur Udara (◇) & Mouse aktif langsung di kedua mode ini!"
              >
                <option value="frame">{t('booth.modeFrame')}</option>
                <option value="strip">{t('booth.modeStrip')}</option>
              </select>

              {isStrip && !isUsingCustomBlank && (
                <>
                  <label className="sr-only" htmlFor="hudStripGridSelect">
                    Pilih Susunan Foto Strip
                  </label>
                  <select
                    id="hudStripGridSelect"
                    className="hud-select"
                    value={curGridVal}
                    onChange={(e) => {
                      const picked = STRIP_GRID_OPTIONS.find((o) => o.value === e.target.value);
                      if (picked) actions.setStripGridSize(picked.cols, picked.rows);
                    }}
                  >
                    {STRIP_GRID_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </>
              )}

              {/* Tombol Visual Pilih Bingkai */}
              <button
                type="button"
                id="btnOpenFramePickerTop"
                className="win-btn"
                onClick={() => actions.openModal('framePicker')}
                title={`Lihat & pilih desain bingkai visual (semua ${PRINT_TEMPLATES.length} bingkai preset gratis)`}
              >
                <img
                  src={frameThumbUrl}
                  alt=""
                  className="h-4 w-5 rounded-[1px] border border-slate-500 object-cover"
                />
                <span>{tr(`Bingkai (${activeFrameList.length})`)}</span>
              </button>

              <button
                type="button"
                id="btnToggleFilterLock"
                aria-pressed={Boolean(hud.filterLocked)}
                className={`win-btn ${hud.filterLocked ? 'btn-primary active' : ''}`}
                onClick={actions.toggleFilterLock}
                title="Kunci filter aktif agar tidak berubah saat tangan orang lain masuk kamera"
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-lock" />
                </svg>
                <span>{hud.filterLocked ? t('booth.filterLocked') : t('booth.lockFilter')}</span>
              </button>

              {isUsingCustomBlank && (
                <button
                  type="button"
                  className="win-btn btn-support"
                  onClick={() => actions.openCustomBlankBuilder(activeFrameId)}
                  title="Edit desain, warna, ukuran & emote bingkai kosongan Pro"
                >
                  <span>{t('booth.editCanvasPro')}</span>
                </button>
              )}
            </>
          )}
        </div>

        <div className="booth-toolbar-group ml-auto">
          <div className="booth-tools-wrap" ref={toolsPopoverRef}>
            <button
              type="button"
              id="btnBoothToolsPopover"
              className={`win-btn ${toolsMenuOpen || hasActiveAdvanceTool ? 'active' : ''}`}
              aria-expanded={toolsMenuOpen}
              aria-haspopup="dialog"
              onClick={() => setToolsMenuOpen((v) => !v)}
              title="Latar Virtual Kamera (BG Zoom), Blur BG, Ukuran Output Bingkai & Pengaturan"
            >
              {customBgPreviewUrl ? (
                <img
                  src={customBgPreviewUrl}
                  alt=""
                  className="h-4 w-4 rounded-[2px] border border-slate-400 object-cover"
                />
              ) : (
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-image-bg" />
                </svg>
              )}
              <span>{t('booth.toolsBg')}</span>
              {hasActiveAdvanceTool && (
                <span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
              )}
            </button>

            {toolsMenuOpen && (
              <div className="booth-tools-popover" role="dialog" aria-label="Alat Lanjutan & Latar Virtual">
                {!hud.isLdrGuest && (
                  <>
                    <div className="text-[10.5px] font-bold tracking-wide uppercase opacity-80">
                      {t('booth.virtualBgTitle')}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        className={`win-btn flex-1 ${customBgPreviewUrl ? 'active' : ''}`}
                        onClick={() => uploadBgInputRef.current?.click()}
                      >
                        <svg className="ico" aria-hidden="true">
                          <use href="#ico-image-bg" />
                        </svg>
                        <span>
                          {virtualBgState?.status === 'loading'
                            ? t('booth.loadingBg')
                            : customBgPreviewUrl
                              ? t('booth.changeBg')
                              : t('booth.chooseBg')}
                        </span>
                      </button>

                      <button
                        type="button"
                        className={`win-btn ${virtualBgState?.blurActive ? 'active' : ''}`}
                        onClick={actions.toggleVirtualBgBlur}
                      >
                        <span>{virtualBgState?.blurActive ? '✓ Blur BG' : 'Blur BG'}</span>
                      </button>

                      {(customBgPreviewUrl || virtualBgState?.blurActive) && (
                        <button
                          type="button"
                          className="win-btn btn-danger"
                          onClick={actions.clearCustomBackground}
                          title="Matikan latar virtual & kembali ke latar asli kamera"
                        >
                          <span>✕ BG</span>
                        </button>
                      )}
                    </div>

                    <hr className="border-t border-black/15" />

                    <div className="text-[10.5px] font-bold tracking-wide uppercase opacity-80">
                      {t('booth.outputSizeTitle')}
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="sr-only" htmlFor="hudFrameSizeSelect">
                        Ukuran Output Bingkai
                      </label>
                      <select
                        id="hudFrameSizeSelect"
                        className="hud-select w-full"
                        value={frameOutputSize?.presetId || 'auto'}
                        onChange={(e) => actions.updateFrameOutputSize({ presetId: e.target.value })}
                      >
                        {FRAME_SIZE_PRESETS.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.label}
                          </option>
                        ))}
                      </select>

                      {frameOutputSize?.presetId === 'custom-px' && (
                        <div className="inline-flex items-center justify-between gap-1 rounded border border-[#7f9db9] bg-white px-2 py-1 font-mono text-[10.5px] text-[#0f172a]">
                          <input
                            type="number"
                            min="360"
                            max="3000"
                            step="20"
                            aria-label="Lebar bingkai px"
                            className="w-16 border-none bg-transparent text-center font-bold text-[#0f172a] outline-none"
                            value={frameOutputSize.width}
                            onChange={(e) =>
                              actions.updateFrameOutputSize({ width: Number(e.target.value) || 1200 })
                            }
                          />
                          <span>×</span>
                          <input
                            type="number"
                            min="360"
                            max="3600"
                            step="20"
                            aria-label="Tinggi bingkai px"
                            className="w-16 border-none bg-transparent text-center font-bold text-[#0f172a] outline-none"
                            value={frameOutputSize.height}
                            onChange={(e) =>
                              actions.updateFrameOutputSize({ height: Number(e.target.value) || 1600 })
                            }
                          />
                          <span className="text-slate-500">px</span>
                        </div>
                      )}
                    </div>

                    <hr className="border-t border-black/15" />
                  </>
                )}

                <button
                  type="button"
                  className="win-btn w-full justify-center"
                  onClick={() => {
                    setToolsMenuOpen(false);
                    actions.openModal('setup');
                  }}
                >
                  <svg className="ico" aria-hidden="true">
                    <use href="#ico-setup" />
                  </svg>
                  <span>{t('booth.openSetup')}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            id="btnToolbarTheme"
            className="win-btn"
            onClick={actions.toggleThemeMenu}
            title={`Ganti tema tampilan studio (aktif: ${activeThemeMeta.name})`}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-palette" />
            </svg>
            <span className="hidden sm:inline">{activeThemeMeta.shortName}</span>
          </button>

          <button
            type="button"
            className={`win-btn btn-ldr ${hud.isLdrActive ? 'active' : ''}`}
            onClick={() => actions.openModal('ldr')}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <span>{t('booth.ldr')}</span>
          </button>

          <button
            type="button"
            className="win-btn"
            onClick={() => actions.openModal('gallery')}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span>{tr(`Galeri (${galleryCount})`)}</span>
          </button>

          <button
            type="button"
            className={`win-btn ${isPro ? 'btn-primary' : 'btn-support'}`}
            onClick={() => actions.openProModal('')}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span>{isPro ? t('desktop.proActive') : t('desktop.pro')}</span>
          </button>
        </div>
      </div>

      {/* Stage Kamera & Canvas Live 60FPS */}
      <div className="stage-wrapper">
        <div className="stage-canvas-box">
          <canvas
            id="stageCanvas"
            ref={stageCanvasRef}
            width={1280}
            height={720}
            onPointerDown={actions.onStagePointerDown}
            onPointerMove={actions.onStagePointerMove}
            onWheel={actions.onStageWheel}
            style={{ cursor: isLiveFrame ? 'pointer' : 'crosshair' }}
          />
        </div>

        <div className="stage-hud-bottom">
          {/* Bar Navigasi Slot Bebas (Pindah Foto #1..#5 / Upload Foto / Hapus Slot) */}
          {isLiveFrame && !hud.isLdrGuest && (
            <div
              className="flex flex-wrap items-center justify-center gap-1.5 px-2"
              role="group"
              aria-label="Navigasi Slot Foto"
            >
              {Array.from({ length: slotCount }, (_, i) => {
                const isActive = i === activeSlotIdx;
                const isDone = Boolean(slotFilledFlags[i]);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={hud.isShooting}
                    onClick={() => actions.selectActiveSlot(i)}
                    className={`rounded-[3px] border px-2.5 py-1 font-mono text-[10.5px] font-bold transition-all ${
                      isActive
                        ? 'border-[#a7f432] bg-[#a7f432] text-[#0f172a] shadow'
                        : isDone
                          ? 'border-[#38bdf8] bg-[#0c4a6e]/90 text-white hover:bg-[#0284c7]'
                          : 'border-slate-500 bg-slate-900/85 text-slate-200 hover:border-white'
                    }`}
                  >
                    {isDone ? tr(`✓ Foto #${i + 1}`) : tr(`Foto #${i + 1}`)}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={hud.isShooting}
                onClick={() => uploadPhotosInputRef.current?.click()}
                className="rounded-[3px] border border-emerald-400 bg-emerald-950/90 px-2.5 py-1 font-mono text-[10.5px] font-bold text-emerald-200 hover:bg-emerald-800"
                title="Upload 1 atau beberapa foto sekaligus dari galeri ke dalam slot bingkai"
              >
                {t('booth.uploadGallery')}
              </button>

              {activeSlotFilled && !hud.isShooting && (
                <button
                  type="button"
                  onClick={actions.clearActiveSlotPhoto}
                  className="rounded-[3px] border border-rose-400 bg-rose-950/90 px-2 py-1 font-mono text-[10px] font-bold text-rose-200 hover:bg-rose-800"
                  title="Kosongkan slot aktif ini untuk foto ulang"
                >
                  ↺ Hapus #{activeSlotIdx + 1}
                </button>
              )}
            </div>
          )}

          <div className="hud-guide-text" role="status" aria-live="polite">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-x-4 gap-y-1 text-[10.5px] font-mono">
              <span className="font-bold text-[#a7f432] break-words leading-snug">{tr(hud.prompt)}</span>
              <span className="inline-flex flex-wrap items-center gap-1 rounded-[3px] border border-slate-700 bg-slate-900/90 px-2 py-0.5 text-[#bae6fd] break-words">
                <span>
                  Filter: <strong className="text-white">{hud.baseFilterName || hud.filterName}</strong>
                </span>
                {hud.hasActiveFrame && (
                  <>
                    <span className="opacity-50">|</span>
                    <span>
                      ◇: <strong className="text-[#a7f432]">{hud.filterName}</strong>
                    </span>
                  </>
                )}
                <span className="opacity-50">|</span>
                <span>
                  {tr(`Bingkai: ${activeFrameMeta.name.replace(' ★', '')}`)}
                </span>
                <span className="opacity-50">|</span>
                <span>
                  {isLiveFrame
                    ? `Slot ${filledSlotCount}/${slotCount}`
                    : `${hud.frameCount}/${hud.maxFrames}`}
                </span>
              </span>
            </div>
          </div>

          <div className="hud-quick-actions">
            <Dock items={dockItems} />
          </div>
        </div>
      </div>

      {/* Status bar Windows XP dengan pintasan IG, TikTok & Saweria */}
      <div className="os-statusbar">
        <span className="truncate">
          <span className="hidden sm:inline">{t('booth.controlLabel')}</span>
          {hud.isDemoMode ? 'Demo Cam' : hud.inputMode === 'gesture' ? t('booth.gestureOffline') : t('booth.mouseTouch')}
        </span>
        <div className="flex shrink-0 items-center gap-3">
          <a
            href={BRAND_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-[#0f3a8a] no-underline hover:underline"
          >
            IG: {BRAND_INFO.instagramHandle}
          </a>
          <a
            href={BRAND_INFO.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline font-bold text-[#0f3a8a] no-underline hover:underline"
          >
            TikTok: {BRAND_INFO.tiktokHandle}
          </a>
        </div>
        <span className="shrink-0">{hud.fps} FPS</span>
      </div>
    </section>
  );
}
