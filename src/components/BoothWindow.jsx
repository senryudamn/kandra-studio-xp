import { useRef } from 'react';
import { BRAND_INFO } from '../modules/config.js';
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
  const uploadPhotosInputRef = useRef(null);
  const uploadBgInputRef = useRef(null);

  if (!winState.open || winState.minimized) return null;

  const isStrip = hud.boothMode === 'strip';
  const isFreeform = hud.boothMode === 'freeform';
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
      label: hud.hasActiveFrame
        ? `Filter ◇: ${hud.filterName}`
        : `Filter Awal: ${hud.baseFilterName || hud.filterName}`,
      onClick: () => actions.openModal('filterPicker'),
      disabled: hud.isShooting
    },
    {
      id: 'frame',
      icon: 'ico-gallery',
      label: `Bingkai: ${activeFrameMeta.name.replace(' ★', '')}`,
      onClick: () => actions.openModal('framePicker'),
      disabled: hud.isShooting
    },
    ...(!hud.isLdrGuest
      ? [
          {
            id: 'upload-photo',
            icon: 'ico-upload',
            label: isLiveFrame ? `Upload Foto #${activeSlotIdx + 1}` : 'Upload Foto',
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
            label: hud.liveZoomMode === 'focus' ? 'Lihat Penuh' : `Zoom #${activeSlotIdx + 1}`,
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
            label: 'Kunci ◇ [L]',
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
            label: 'Batal ◇ [Z]',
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
          ? `Foto Ulang #${activeSlotIdx + 1} [Space]`
          : `Foto #${activeSlotIdx + 1} [Space]`
        : 'Ambil Foto [Space]',
      variant: 'primary',
      onClick: actions.triggerShootNow,
      disabled: isFreeform && hud.frameCount === 0 && !hud.hasActiveFrame && !hud.isLdrGuest
    },
    ...(isLiveFrame && filledSlotCount > 0 && !hud.isLdrGuest
      ? [
          {
            id: 'finish',
            icon: 'ico-download',
            label: `✓ Selesai (${filledSlotCount}/${slotCount})`,
            variant: 'primary',
            onClick: actions.finalizeLiveFrameSession,
            disabled: hud.isShooting
          }
        ]
      : []),
    {
      id: 'reset',
      icon: 'ico-reset',
      label: 'Reset',
      onClick: actions.resetSession,
      disabled: false
    }
  ];

  return (
    <section
      id="winBooth"
      className="xp-window main-booth-window"
      style={{ zIndex: winState.z }}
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
      <div className="xp-titlebar">
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-kandra-mark" />
          </svg>
          <span className="titlebar-text">Kandra_Studio.exe</span>
          <span className={`status-pill ${hud.isLdrActive ? 'status-pill-ldr' : ''}`}>
            {hud.statusBadge}
          </span>
        </div>

        <div className="titlebar-controls">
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
            <span>Gestur</span>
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
            <span>Mouse</span>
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
            <span>Demo</span>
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
                <option value="frame">Mode: Bingkai Live (+◇)</option>
                <option value="strip">Mode: Foto Strip Live (+◇)</option>
              </select>

              {isFreeform && (
                <>
                  <label className="sr-only" htmlFor="hudMaxFramesSelect">
                    Target Maksimal Bingkai
                  </label>
                  <select
                    id="hudMaxFramesSelect"
                    className="hud-select"
                    value={String(config.maxFrames)}
                    onChange={(e) => actions.setTargetMaxFrames(e.target.value)}
                  >
                    {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => (
                      <option key={n} value={String(n)}>
                        Target: {n} Bingkai
                      </option>
                    ))}
                  </select>
                </>
              )}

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
                title="Lihat & pilih desain bingkai visual (semua 24 bingkai preset gratis)"
              >
                <img
                  src={frameThumbUrl}
                  alt=""
                  className="h-4 w-5 rounded-[1px] border border-slate-500 object-cover"
                />
                <span>Bingkai ({activeFrameList.length})</span>
              </button>

              {isUsingCustomBlank && (
                <button
                  type="button"
                  className="win-btn btn-support"
                  onClick={() => actions.openCustomBlankBuilder(activeFrameId)}
                  title="Edit desain, warna, ukuran & emote bingkai kosongan Pro"
                >
                  <span>✎ Edit Kanvas Pro</span>
                </button>
              )}

              {/* Virtual Background Kamera AI (Hapus Latar Belakang Ruangan seperti Zoom!) */}
              <button
                type="button"
                className={`win-btn ${customBgPreviewUrl ? 'active' : ''}`}
                onClick={() => uploadBgInputRef.current?.click()}
                title="Hapus latar belakang ruangan di belakang tubuhmu (seperti Zoom) & ganti dengan foto pilihanmu"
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
                <span>
                  {virtualBgState?.status === 'loading'
                    ? 'Memuat AI BG...'
                    : customBgPreviewUrl
                      ? 'Ganti BG Zoom'
                      : 'BG Kamera (Zoom)'}
                </span>
              </button>

              <button
                type="button"
                className={`win-btn ${virtualBgState?.blurActive ? 'active' : ''}`}
                onClick={actions.toggleVirtualBgBlur}
                title="Buramkan latar belakang ruangan di belakang tubuhmu (Bokeh seperti Zoom)"
              >
                <span>Blur BG</span>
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

              {/* Pengatur Ukuran Output Bingkai (GRATIS untuk semua bingkai) */}
              <label className="sr-only" htmlFor="hudFrameSizeSelect">
                Ukuran Output Bingkai
              </label>
              <select
                id="hudFrameSizeSelect"
                className="hud-select"
                value={frameOutputSize?.presetId || 'auto'}
                onChange={(e) => actions.updateFrameOutputSize({ presetId: e.target.value })}
                title="Atur ukuran hasil cetak bingkai secara bebas (Gratis)"
              >
                {FRAME_SIZE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>

              {frameOutputSize?.presetId === 'custom-px' && (
                <div className="inline-flex items-center gap-1 rounded border border-[#7f9db9] bg-white px-1.5 py-0.5 font-mono text-[10px]">
                  <input
                    type="number"
                    min="360"
                    max="3000"
                    step="20"
                    aria-label="Lebar bingkai px"
                    className="w-12 border-none bg-transparent text-center font-bold text-[#0f172a] outline-none"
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
                    className="w-12 border-none bg-transparent text-center font-bold text-[#0f172a] outline-none"
                    value={frameOutputSize.height}
                    onChange={(e) =>
                      actions.updateFrameOutputSize({ height: Number(e.target.value) || 1600 })
                    }
                  />
                  <span className="text-slate-500">px</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="booth-toolbar-group ml-auto">
          <button
            type="button"
            className={`win-btn btn-ldr ${hud.isLdrActive ? 'active' : ''}`}
            onClick={() => actions.openModal('ldr')}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <span>LDR Bareng</span>
          </button>

          <button
            type="button"
            className="win-btn"
            onClick={() => actions.openModal('gallery')}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span>Galeri ({galleryCount})</span>
          </button>

          <button
            type="button"
            className="win-btn"
            onClick={() => actions.openModal('setup')}
            aria-label="Buka Pengaturan Kamera dan Gestur"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-setup" />
            </svg>
            <span className="hidden lg:inline">Atur</span>
          </button>

          <button
            type="button"
            className={`win-btn ${isPro ? 'btn-primary' : 'btn-support'}`}
            onClick={() => actions.openProModal('')}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span>{isPro ? 'Pro Aktif' : 'Kandra Pro'}</span>
          </button>
        </div>
      </div>

      {/* Stage Kamera & Canvas Live 60FPS */}
      <div className="stage-wrapper">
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
                    {isDone ? `✓ Foto #${i + 1}` : `Foto #${i + 1}`}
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
                ↑ Upload Galeri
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
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
              <span className="font-bold text-[#a7f432]">{hud.prompt}</span>
              <span className="shrink-0 text-[#93c5fd]">
                Filter Awal: <strong>{hud.baseFilterName || hud.filterName}</strong>
                {hud.hasActiveFrame && (
                  <>
                    {' '}
                    | ◇: <strong className="text-[#a7f432]">{hud.filterName}</strong>
                  </>
                )}{' '}
                | Bingkai:{' '}
                <strong>{activeFrameMeta.name.replace(' ★', '')}</strong> |{' '}
                {isLiveFrame
                  ? `Slot: ${filledSlotCount}/${slotCount}`
                  : `${hud.frameCount}/${hud.maxFrames}`}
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
          <span className="hidden sm:inline">Kendali: </span>
          {hud.isDemoMode ? 'Demo Cam' : hud.inputMode === 'gesture' ? 'Gestur Offline' : 'Mouse / Sentuh'}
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
