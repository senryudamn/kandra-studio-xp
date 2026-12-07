import { BRAND_INFO } from '../modules/config.js';
import { PRINT_TEMPLATES, STRIP_TEMPLATES, renderTemplatePreviewDataUrl } from '../modules/renderer.js';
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
  stageCanvasRef,
  galleryCount,
  actions
}) {
  if (!winState.open || winState.minimized) return null;

  const isStrip = hud.boothMode === 'strip';
  const curGridVal = `${hud.stripCols}x${hud.stripRows}`;

  const activeFrameId = isStrip ? hud.stripThemeId : config.printLayout || 'xp-viewer';
  const activeFrameList = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  const activeFrameMeta = activeFrameList.find((t) => t.id === activeFrameId) || activeFrameList[0];
  const frameThumbUrl = renderTemplatePreviewDataUrl(activeFrameMeta.id, isStrip);

  const dockItems = [
    {
      id: 'filter',
      icon: 'ico-filter',
      label: `Filter: ${hud.filterName}`,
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
    ...(hud.hasActiveFrame
      ? [
          {
            id: 'lock',
            icon: 'ico-lock',
            label: 'Kunci [L]',
            variant: 'primary',
            onClick: actions.lockActiveFrame,
            disabled: hud.isShooting
          }
        ]
      : []),
    ...(!isStrip
      ? [
          {
            id: 'undo',
            icon: 'ico-undo',
            label: 'Undo [Z]',
            onClick: actions.undoLastFrame,
            disabled: hud.isShooting || (!hud.hasActiveFrame && hud.frameCount === 0 && !hud.isLdrGuest)
          }
        ]
      : []),
    {
      id: 'shoot',
      icon: 'ico-shutter',
      label: isStrip ? 'Mulai Foto Strip [Space]' : 'Ambil Foto [Space]',
      variant: 'primary',
      onClick: actions.triggerShootNow,
      disabled: !isStrip && hud.frameCount === 0 && !hud.hasActiveFrame && !hud.isLdrGuest
    },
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

      {/* Baris 2: Toolbar Studio Terpisah dengan Pemisah Visual */}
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
            title="Buat & geser bingkai memakai mouse atau sentuhan"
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
            <span>Demo Cam</span>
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
                value={hud.boothMode}
                onChange={(e) => actions.setBoothMode(e.target.value)}
              >
                <option value="freeform">Mode: Bingkai Bebas</option>
                <option value="strip">Mode: Foto Strip 4-Cut</option>
              </select>

              {!isStrip ? (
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
              ) : (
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

                  <button
                    type="button"
                    id="btnToggleStripGuide"
                    className={`win-btn ${hud.showStripGuide ? 'active' : ''}`}
                    aria-pressed={Boolean(hud.showStripGuide)}
                    onClick={actions.toggleStripGuide}
                    title="Tampilkan atau sembunyikan garis panduan crop di viewfinder"
                  >
                    <span>Panduan</span>
                  </button>
                </>
              )}

              {/* Tombol Visual Bingkai (selalu tampil dengan thumbnail mini nyata!) */}
              <button
                type="button"
                id="btnOpenFramePickerTop"
                className="win-btn"
                onClick={() => actions.openModal('framePicker')}
                title="Lihat & pilih desain bingkai visual"
              >
                <img
                  src={frameThumbUrl}
                  alt=""
                  className="h-4 w-5 rounded-[1px] border border-slate-500 object-cover"
                />
                <span>Pilih Bingkai ({activeFrameList.length})</span>
              </button>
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
        />

        <div className="stage-hud-bottom">
          <div className="hud-guide-text" role="status" aria-live="polite">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono">
              <span className="font-bold text-[#a7f432]">{hud.prompt}</span>
              <span className="text-[#93c5fd] shrink-0">
                Filter: <strong>{hud.filterName}</strong> | {isStrip ? 'Tema' : 'Bingkai'}:{' '}
                <strong>{activeFrameMeta.name.replace(' ★', '')}</strong> |{' '}
                {isStrip ? `Pose: ${hud.frameCount}/${hud.maxFrames}` : `${hud.frameCount}/${hud.maxFrames}`}
              </span>
            </div>
          </div>

          <div className="hud-quick-actions">
            <Dock items={dockItems} />
          </div>
        </div>
      </div>

      {/* Status bar Windows XP */}
      <div className="os-statusbar">
        <span className="truncate">
          <span className="hidden sm:inline">Kendali: </span>
          {hud.isDemoMode ? 'Demo Cam' : hud.inputMode === 'gesture' ? 'Gestur Offline' : 'Mouse / Sentuh'}
        </span>
        <a
          id="statusCenter"
          href={BRAND_INFO.creatorInstagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 font-bold text-[#0f3a8a] no-underline hover:underline"
        >
          <span className="hidden sm:inline">Created by </span>IG: {BRAND_INFO.creatorHandle}
        </a>
        <span className="shrink-0">{hud.fps} FPS</span>
      </div>
    </section>
  );
}
