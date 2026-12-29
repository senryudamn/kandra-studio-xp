import { useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { SUPPORTED_LANGUAGES } from '../modules/i18n.js';
import { FILTERS } from '../modules/filters.js';
import { STUDIO_LOOK_PRESETS, getLookPresetById } from '../modules/presetsCatalog.js';
import { ReelsWindow } from './ReelsWindow.jsx';

const PRO_QUICK_FILTERS = [
  'sobel-contour',
  'delaunay-portrait',
  'cobalt-dither',
  'edge-architecture',
  'word-mosaic',
  'silver-gelatin',
  'midnight-blue',
  'digicam-2006',
  'halation-amber',
  'xp-classic'
];

export function AtelierWorkspace({
  activeView = 'booth',
  onChangeView,
  config,
  hud,
  proState,
  activeEvent,
  galleryCount = 0,
  galleryItems = [],
  commentsCount = 0,
  customBgPreviewUrl = '',
  virtualBgState = { status: 'idle', blurActive: false },
  stageCanvasRef,
  actions,
  onReelsExportComplete
}) {
  const { lang, t, tr } = useI18n();
  const uploadRef = useRef(null);
  const bgUploadRef = useRef(null);
  const [easyCalloutOpen, setEasyCalloutOpen] = useState(true);
  const [langDropdownOpen, setLangDropdownOpen] = useState(false);

  const [openSections, setOpenSections] = useState({
    s1: true,
    s2: true,
    s3: true,
    s4: false,
    s5: true,
    s6: true
  });

  const studioTier = config?.studioTier === 'easy' ? 'easy' : 'pro';
  const activeLook = hud.activeLookId ? getLookPresetById(hud.activeLookId) : null;
  const quickFilters = PRO_QUICK_FILTERS.map((id) => FILTERS.find((f) => f.id === id)).filter(Boolean);
  const currentFilterObj = FILTERS[hud.filterIndex] || FILTERS[0];
  const currentLangObj =
    SUPPORTED_LANGUAGES.find((l) => l.id === lang) || SUPPORTED_LANGUAGES[0];

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div
      id="atelierShell"
      className={`atelier-shell ${studioTier === 'easy' ? 'is-easy' : 'is-pro'} ${activeView === 'reels' ? 'is-reels' : 'is-booth'}`}
    >
      {/* Hidden input files */}
      <input
        ref={uploadRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          actions.uploadPhotosToSlots?.(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={bgUploadRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) actions.setCustomBackgroundFile?.(f);
          e.target.value = '';
        }}
      />

      {/* TOP ARCHITECTURAL HEADER */}
      <header className="atelier-topbar">
        <div className="atelier-brand-group">
          <div className="atelier-brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="atelier-brand-svg">
              <path
                d="M5 4v16M5 12l7.5-8M11 10.5L19 20M14 4h5v5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="square"
              />
            </svg>
          </div>
          <div className="atelier-brand-copy">
            <span className="atelier-brand-wordmark">Kandra Studio</span>
            <span className="atelier-brand-edition">ATELIER v3.0</span>
          </div>

          <nav className="atelier-module-tabs" aria-label="Pilih modul studio">
            <button
              type="button"
              id="btnAtelierTabBooth"
              className={`atelier-tab-btn ${activeView === 'booth' ? 'is-active' : ''}`}
              onClick={() => onChangeView?.('booth')}
            >
              BOOTH
            </button>
            <button
              type="button"
              id="btnAtelierTabReels"
              className={`atelier-tab-btn ${activeView === 'reels' ? 'is-active' : ''}`}
              onClick={() => onChangeView?.('reels')}
            >
              REELS
            </button>
          </nav>

          {activeEvent && (
            <button
              type="button"
              className="atelier-event-pill"
              onClick={() => actions.activateEventBundle?.(activeEvent)}
              title={activeEvent.name}
            >
              <span className="atelier-event-dot" style={{ backgroundColor: activeEvent.accentHex }} />
              <span>{activeEvent.shortName || activeEvent.name}</span>
            </button>
          )}
        </div>

        <div className="atelier-top-controls">
          {activeView === 'booth' && (
            <div className="atelier-tier-switch" role="group" aria-label="Mode Easy atau Pro">
              <button
                type="button"
                id="btnTierEasy"
                className={`atelier-tier-btn ${studioTier === 'easy' ? 'is-active' : ''}`}
                onClick={() => actions.setStudioTier?.('easy')}
              >
                EASY
              </button>
              <button
                type="button"
                id="btnTierPro"
                className={`atelier-tier-btn ${studioTier === 'pro' ? 'is-active' : ''}`}
                onClick={() => actions.setStudioTier?.('pro')}
              >
                PRO
              </button>
            </div>
          )}

          {/* Language Switcher */}
          <div className="atelier-lang-wrap">
            <button
              type="button"
              id="btnTrayLanguage"
              className="atelier-btn atelier-btn-ghost atelier-btn-compact"
              onClick={() => setLangDropdownOpen((v) => !v)}
              title={t('lang.tooltip')}
            >
              <span>{currentLangObj.code}</span>
            </button>
            {langDropdownOpen && (
              <div className="atelier-lang-popover" role="menu">
                {SUPPORTED_LANGUAGES.map((langItem) => (
                  <button
                    key={langItem.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={lang === langItem.id}
                    className={`atelier-lang-item ${lang === langItem.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setLangDropdownOpen(false);
                      actions.setLanguage?.(langItem.id);
                    }}
                  >
                    <span className="atelier-lang-code">{langItem.code}</span>
                    <span>{langItem.nativeName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            id="btnOpenLookGallery"
            className="atelier-btn atelier-btn-ghost atelier-btn-compact"
            onClick={() => actions.openModal?.('lookGallery')}
          >
            {tr('Galeri')} ({STUDIO_LOOK_PRESETS.length})
          </button>

          <button
            type="button"
            id="btnOpenManual"
            className="atelier-btn atelier-btn-ghost atelier-btn-compact"
            onClick={() => actions.openModal?.('manual')}
          >
            {tr('Panduan')}
          </button>

          <button
            type="button"
            id="btnSwitchToXp"
            className="atelier-btn atelier-btn-ghost atelier-btn-compact"
            onClick={() => actions.setWorkspaceMode?.('xp')}
            title="Switch to classic Windows XP Desktop OS"
          >
            XP OS
          </button>

          {activeView === 'booth' && (
            <>
              <button
                type="button"
                className="atelier-btn atelier-btn-outline atelier-btn-compact"
                onClick={() => uploadRef.current?.click()}
              >
                + UPLOAD
              </button>

              <button
                type="button"
                id="btnAtelierSaveExport"
                className="atelier-btn atelier-btn-primary atelier-btn-compact"
                onClick={() => {
                  if (hud.filledSlotCount > 0) {
                    actions.finalizeLiveFrameSession?.();
                  } else {
                    actions.triggerShootNow?.();
                  }
                }}
              >
                {hud.filledSlotCount > 0
                  ? `${tr('Simpan & Bagikan')} ↗`
                  : tr('Ambil Foto')}
              </button>
            </>
          )}
        </div>
      </header>

      {/* MAIN BODY */}
      {activeView === 'reels' ? (
        <main className="atelier-reels-host">
          <ReelsWindow
            embedded={true}
            winState={{ open: true, minimized: false, z: 30 }}
            galleryItems={galleryItems}
            onFocus={() => {}}
            onMinimize={() => onChangeView?.('booth')}
            onClose={() => onChangeView?.('booth')}
            onExportComplete={onReelsExportComplete}
          />
        </main>
      ) : (
        <div className="atelier-main">
          {/* LEFT SIDEBAR: 01 INPUT & 02 FORMASI (PRO ONLY) */}
          {studioTier === 'pro' && (
            <aside className="atelier-sidebar atelier-sidebar-left" aria-label="Panel input dan bingkai">
              {/* 01 / INPUT & KONEKSI */}
              <div className="atelier-accordion">
                <button
                  type="button"
                  className="atelier-acc-header"
                  onClick={() => toggleSection('s1')}
                  aria-expanded={openSections.s1}
                >
                  <span>01 / {tr('KAMERA & INPUT')}</span>
                  <span>{openSections.s1 ? '−' : '+'}</span>
                </button>
                {openSections.s1 && (
                  <div className="atelier-acc-body">
                    <div className="atelier-chip-grid-2">
                      <button
                        type="button"
                        className={`atelier-chip ${hud.inputMode === 'gesture' ? 'is-active' : ''}`}
                        onClick={() => actions.setInputMode?.('gesture')}
                      >
                        {t('booth.gesture')} ◇
                      </button>
                      <button
                        type="button"
                        className={`atelier-chip ${hud.inputMode === 'mouse' ? 'is-active' : ''}`}
                        onClick={() => actions.setInputMode?.('mouse')}
                      >
                        {t('booth.mouse')}
                      </button>
                    </div>

                    <div className="atelier-chip-grid-3">
                      <button
                        type="button"
                        className={`atelier-chip ${!hud.isDemoMode && hud.cameraFacing !== 'environment' ? 'is-active' : ''}`}
                        onClick={() => actions.setCameraFacing?.('user')}
                      >
                        {t('booth.frontCam')}
                      </button>
                      <button
                        type="button"
                        className={`atelier-chip ${!hud.isDemoMode && hud.cameraFacing === 'environment' ? 'is-active' : ''}`}
                        onClick={() => actions.setCameraFacing?.('environment')}
                      >
                        {t('booth.rearCam')}
                      </button>
                      <button
                        type="button"
                        className={`atelier-chip ${hud.isDemoMode ? 'is-active' : ''}`}
                        onClick={() => actions.toggleDemoCam?.()}
                      >
                        {t('booth.demo')}
                      </button>
                    </div>

                    <div className="atelier-chip-grid-2">
                      <button
                        type="button"
                        className={`atelier-chip ${virtualBgState.blurActive ? 'is-active' : ''}`}
                        onClick={() => actions.toggleVirtualBgBlur?.()}
                      >
                        AI Blur BG
                      </button>
                      <button
                        type="button"
                        className={`atelier-chip ${customBgPreviewUrl ? 'is-active' : ''}`}
                        onClick={() => bgUploadRef.current?.click()}
                      >
                        {customBgPreviewUrl ? tr('Ganti BG') : 'Upload BG'}
                      </button>
                    </div>

                    {(customBgPreviewUrl || virtualBgState.blurActive) && (
                      <button
                        type="button"
                        className="atelier-btn atelier-btn-ghost w-full"
                        onClick={() => actions.clearCustomBackground?.()}
                      >
                        {tr('Reset Latar Virtual')}
                      </button>
                    )}

                    <button
                      type="button"
                      className={`atelier-btn w-full ${hud.isLdrActive ? 'atelier-btn-accent' : 'atelier-btn-outline'}`}
                      onClick={() => actions.openModal?.('ldr')}
                    >
                      {hud.isLdrActive ? `LDR LIVE ROOM` : `${t('booth.ldr')} (P2P)`}
                    </button>
                  </div>
                )}
              </div>

              {/* 02 / FORMASI & BINGKAI */}
              <div className="atelier-accordion">
                <button
                  type="button"
                  className="atelier-acc-header"
                  onClick={() => toggleSection('s2')}
                  aria-expanded={openSections.s2}
                >
                  <span>02 / {tr('BINGKAI & FORMASI')}</span>
                  <span>{openSections.s2 ? '−' : '+'}</span>
                </button>
                {openSections.s2 && (
                  <div className="atelier-acc-body">
                    <div className="atelier-chip-grid-2">
                      <button
                        type="button"
                        className={`atelier-chip ${hud.boothMode !== 'strip' ? 'is-active' : ''}`}
                        onClick={() => actions.setBoothMode?.('frame')}
                      >
                        {tr('Bingkai Single')}
                      </button>
                      <button
                        type="button"
                        className={`atelier-chip ${hud.boothMode === 'strip' ? 'is-active' : ''}`}
                        onClick={() => actions.setBoothMode?.('strip')}
                      >
                        {tr('Foto Strip')}
                      </button>
                    </div>

                    {hud.boothMode === 'strip' && (
                      <div className="atelier-chip-grid-2">
                        {[
                          [1, 3],
                          [2, 2],
                          [2, 3],
                          [3, 2]
                        ].map(([cols, rows]) => {
                          const selected = hud.stripCols === cols && hud.stripRows === rows;
                          return (
                            <button
                              key={`${cols}x${rows}`}
                              type="button"
                              className={`atelier-chip ${selected ? 'is-active' : ''}`}
                              onClick={() => actions.setStripGridSize?.(cols, rows)}
                            >
                              Grid {cols}×{rows}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <button
                      type="button"
                      className="atelier-btn atelier-btn-outline w-full"
                      onClick={() => actions.openModal?.('framePicker')}
                    >
                      {tr('Pilih 45+ Bingkai & Strip')}
                    </button>

                    <div className="atelier-slot-row" role="group" aria-label="Slot foto">
                      {Array.from({ length: Math.max(1, hud.slotCount || 1) }).map((_, idx) => {
                        const active = hud.activeSlotIdx === idx;
                        const filled = Boolean(hud.slotFilledFlags?.[idx]);
                        return (
                          <button
                            key={`slot-pill-${idx}`}
                            type="button"
                            className={`atelier-slot-pill ${active ? 'is-active' : ''} ${filled ? 'is-filled' : ''}`}
                            onClick={() => actions.selectActiveSlot?.(idx)}
                          >
                            #{idx + 1}{filled ? ' ✓' : ''}
                          </button>
                        );
                      })}
                    </div>

                    <div className="atelier-chip-grid-2">
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.toggleLiveZoomMode?.()}
                      >
                        {hud.liveZoomMode === 'overview' ? tr('Fokus Slot') : t('booth.viewFull')}
                      </button>
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.clearActiveSlotPhoto?.()}
                      >
                        {tr('Hapus Slot')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </aside>
          )}

          {/* CENTER STAGE */}
          <main className="atelier-stage-col">
            {/* Telemetry + Inspection Strip */}
            <div className="atelier-stage-strip">
              <div className="atelier-stage-meta">
                <span className="atelier-status-dot" />
                <span className="atelier-meta-tag">{hud.statusBadge}</span>
                <span className="atelier-meta-divider">/</span>
                <span className="atelier-meta-filter">
                  {activeLook ? `#${activeLook.code} ${activeLook.name}` : hud.filterName}
                </span>
                {hud.fps > 0 && <span className="atelier-meta-fps">{hud.fps} FPS</span>}
              </div>

              <div className="atelier-inspect-group">
                <button
                  type="button"
                  id="btnAtelierRoll"
                  className="atelier-btn atelier-btn-accent atelier-btn-compact"
                  onClick={() => actions.rollRandomLook?.()}
                  title="Acak kombinasi filter & bingkai secara artistik"
                >
                  ROLL
                </button>

                <button
                  type="button"
                  id="btnCompareSource"
                  className={`atelier-btn atelier-btn-compact ${hud.inspectMode === 'compare' ? 'atelier-btn-primary' : 'atelier-btn-ghost'}`}
                  aria-pressed={hud.inspectMode === 'compare'}
                  onClick={() => actions.setInspectMode?.('compare')}
                >
                  {tr('Compare')}
                </button>

                <button
                  type="button"
                  id="btnEdgeMap"
                  className={`atelier-btn atelier-btn-compact ${hud.inspectMode === 'edge-map' ? 'atelier-btn-primary' : 'atelier-btn-ghost'}`}
                  aria-pressed={hud.inspectMode === 'edge-map'}
                  onClick={() => actions.setInspectMode?.('edge-map')}
                >
                  Edge Map
                </button>

                <button
                  type="button"
                  id="btnToggleFilterLock"
                  className={`atelier-btn atelier-btn-compact ${hud.filterLocked ? 'atelier-btn-primary' : 'atelier-btn-ghost'}`}
                  aria-pressed={hud.filterLocked}
                  onClick={() => actions.toggleFilterLock?.()}
                >
                  {hud.filterLocked ? '🔒' : '🔓'} {hud.filterLocked ? t('booth.filterLocked') : t('booth.lockFilter')}
                </button>

                {(hud.hasActiveFrame || hud.activeSlotAirCount > 0) && (
                  <>
                    <button
                      type="button"
                      className="atelier-btn atelier-btn-ghost atelier-btn-compact"
                      onClick={() => actions.undoLastFrame?.()}
                    >
                      {t('booth.undoDiamond')}
                    </button>
                    {hud.hasActiveFrame && (
                      <button
                        type="button"
                        className="atelier-btn atelier-btn-accent atelier-btn-compact"
                        onClick={() => actions.lockActiveFrame?.()}
                      >
                        {t('booth.lockDiamond')}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Canvas Viewport on Subtle Drafting Grid */}
            <div className="atelier-drafting-grid">
              <div className="atelier-canvas-frame">
                <canvas
                  id="stageCanvas"
                  ref={stageCanvasRef}
                  width={1280}
                  height={720}
                  onPointerDown={actions.onStagePointerDown}
                  onPointerMove={actions.onStagePointerMove}
                  onWheel={actions.onStageWheel}
                />
              </div>

              {hud.inspectMode !== 'normal' && (
                <div className="atelier-inspect-banner">
                  <span>
                    {hud.inspectMode === 'compare'
                      ? 'INSPECTION // RAW SOURCE CAMERA'
                      : 'INSPECTION // SOBEL GRADIENT EDGE MAP'}
                  </span>
                  <button
                    type="button"
                    className="atelier-btn atelier-btn-ghost atelier-btn-compact"
                    onClick={() => actions.setInspectMode?.('normal')}
                  >
                    {tr('Kembali Normal')}
                  </button>
                </div>
              )}

              {/* EASY MODE FLOATING CALLOUT + DOCK */}
              {studioTier === 'easy' && (
                <div className="atelier-easy-wrap">
                  {easyCalloutOpen && (
                    <div className="atelier-easy-callout" role="note">
                      <span>
                        {tr(
                          'Klik ROLL untuk acak gaya artistik, pilih 35 filter prosedural, atau langsung Ambil Foto!'
                        )}
                      </span>
                      <button
                        type="button"
                        aria-label="Tutup tips"
                        onClick={() => setEasyCalloutOpen(false)}
                      >
                        ✕
                      </button>
                    </div>
                  )}

                  <div className="atelier-easy-dock">
                    <button
                      type="button"
                      className="atelier-btn atelier-btn-accent"
                      onClick={() => actions.rollRandomLook?.()}
                    >
                      ROLL
                    </button>
                    <button
                      type="button"
                      className="atelier-btn atelier-btn-outline"
                      onClick={() => actions.openModal?.('filterPicker')}
                    >
                      Filter: {currentFilterObj?.name}
                    </button>
                    <button
                      type="button"
                      className="atelier-btn atelier-btn-outline"
                      onClick={() => actions.openModal?.('framePicker')}
                    >
                      {tr('Bingkai')}
                    </button>
                    <button
                      type="button"
                      className="atelier-btn atelier-btn-primary"
                      disabled={hud.isShooting}
                      onClick={() => actions.triggerShootNow?.()}
                    >
                      {hud.isShooting ? '...' : t('booth.takePhoto')}
                    </button>
                    {hud.filledSlotCount > 0 && (
                      <button
                        type="button"
                        className="atelier-btn atelier-btn-accent"
                        onClick={() => actions.finalizeLiveFrameSession?.()}
                      >
                        {tr('Selesai')} ↗
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="atelier-prompt-bar">
              <span>{tr(hud.prompt)}</span>
            </div>
          </main>

          {/* RIGHT SIDEBAR: 03 SHADER & FILTER, 04 AUDIO & SETUP, 05 EVENT, 06 EXPORT (PRO ONLY) */}
          {studioTier === 'pro' && (
            <aside className="atelier-sidebar atelier-sidebar-right" aria-label="Panel shader dan ekspor">
              {/* 03 / PROCEDURAL FILTERS */}
              <div className="atelier-accordion">
                <button
                  type="button"
                  className="atelier-acc-header"
                  onClick={() => toggleSection('s3')}
                  aria-expanded={openSections.s3}
                >
                  <span>03 / {tr('SHADER & FILTER')} ({FILTERS.length})</span>
                  <span>{openSections.s3 ? '−' : '+'}</span>
                </button>
                {openSections.s3 && (
                  <div className="atelier-acc-body">
                    <div className="atelier-filter-list">
                      {quickFilters.map((f) => {
                        const isSel = currentFilterObj?.id === f.id;
                        return (
                          <button
                            key={f.id}
                            type="button"
                            className={`atelier-filter-pill ${isSel ? 'is-active' : ''}`}
                            onClick={() => actions.selectFilterById?.(f.id)}
                          >
                            <span
                              className="atelier-filter-dot"
                              style={{ backgroundColor: f.accent }}
                            />
                            <span className="atelier-filter-name">{f.name}</span>
                            <span className="atelier-filter-badge">{f.badge}</span>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      className="atelier-btn atelier-btn-outline w-full"
                      onClick={() => actions.openModal?.('filterPicker')}
                    >
                      {tr('Semua 35 Filter Visual')} ↗
                    </button>
                  </div>
                )}
              </div>

              {/* 04 / SOUND, SETUP & TOOLS */}
              <div className="atelier-accordion">
                <button
                  type="button"
                  className="atelier-acc-header"
                  onClick={() => toggleSection('s4')}
                  aria-expanded={openSections.s4}
                >
                  <span>04 / {tr('AUDIO, KONFIG & ALAT')}</span>
                  <span>{openSections.s4 ? '−' : '+'}</span>
                </button>
                {openSections.s4 && (
                  <div className="atelier-acc-body">
                    <div className="atelier-chip-grid-2">
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.openWindow?.('player')}
                      >
                        {t('nav.player')} XP
                      </button>
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.openModal?.('setup')}
                      >
                        {t('start.setup')}
                      </button>
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.openWindow?.('comments')}
                      >
                        {t('nav.comments')} ({commentsCount})
                      </button>
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.openModal?.('gallery')}
                      >
                        {tr('Album')} ({galleryCount})
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 05 / SEASONAL EVENT CALENDAR */}
              <div className="atelier-accordion">
                <button
                  type="button"
                  className="atelier-acc-header"
                  onClick={() => toggleSection('s5')}
                  aria-expanded={openSections.s5}
                >
                  <span>05 / {tr('KALENDER EVENT')}</span>
                  <span>{openSections.s5 ? '−' : '+'}</span>
                </button>
                {openSections.s5 && (
                  <div className="atelier-acc-body">
                    {activeEvent ? (
                      <div className="atelier-event-card">
                        <div className="atelier-event-card-head">
                          <span
                            className="atelier-event-dot"
                            style={{ backgroundColor: activeEvent.accentHex }}
                          />
                          <strong>{activeEvent.name}</strong>
                        </div>
                        <p>{activeEvent.headline}</p>
                        <button
                          type="button"
                          className="atelier-btn atelier-btn-accent w-full"
                          onClick={() => actions.activateEventBundle?.(activeEvent)}
                        >
                          {tr('Aktifkan Tema & Bingkai')}
                        </button>
                      </div>
                    ) : (
                      <p className="atelier-muted-note">
                        {tr(
                          'Belum ada hari besar nasional aktif hari ini. Tema event akan menyala otomatis saat mendekati tanggal.'
                        )}
                      </p>
                    )}

                    <button
                      type="button"
                      className="atelier-btn atelier-btn-outline w-full"
                      onClick={() => actions.openWindow?.('calendar')}
                    >
                      {t('nav.calendar')} &amp; {tr('Jadwal Event')}
                    </button>
                  </div>
                )}
              </div>

              {/* 06 / CAPTURE, EXPORT & SUPPORT */}
              <div className="atelier-accordion atelier-accordion-export">
                <button
                  type="button"
                  className="atelier-acc-header"
                  onClick={() => toggleSection('s6')}
                  aria-expanded={openSections.s6}
                >
                  <span>06 / {tr('EKSPOR & DUKUNGAN')}</span>
                  <span>{openSections.s6 ? '−' : '+'}</span>
                </button>
                {openSections.s6 && (
                  <div className="atelier-acc-body">
                    <button
                      type="button"
                      className="atelier-btn atelier-btn-primary w-full"
                      disabled={hud.isShooting}
                      onClick={() => actions.triggerShootNow?.()}
                    >
                      {hud.isShooting ? 'COUNTDOWN...' : `${t('booth.takePhoto')} [Space]`}
                    </button>

                    <button
                      type="button"
                      className="atelier-btn atelier-btn-outline w-full"
                      disabled={hud.isShooting}
                      onClick={() => actions.finalizeLiveFrameSession?.()}
                    >
                      {tr('Selesai & Ekspor')} ({hud.filledSlotCount}/{hud.slotCount}) ↗
                    </button>

                    <div className="atelier-chip-grid-2">
                      <button
                        type="button"
                        className="atelier-chip"
                        onClick={() => actions.openWhatsNew?.()}
                      >
                        v3.0 Update
                      </button>
                      <button
                        type="button"
                        className="atelier-chip atelier-chip-support"
                        onClick={() => actions.openModal?.('support')}
                      >
                        Trakteer ♥
                      </button>
                    </div>

                    <button
                      type="button"
                      className="atelier-btn atelier-btn-ghost w-full"
                      onClick={() => actions.openProModal?.('Atelier Studio Pass')}
                    >
                      {proState?.isPro ? 'Kandra Pro Aktif' : 'Kandra Pro (Opsional)'}
                    </button>
                  </div>
                )}
              </div>
            </aside>
          )}
        </div>
      )}

      {/* MINIMAL ATELIER FOOTER */}
      <footer className="atelier-footer">
        <span>Kandra Studio Atelier v3.0 · 35 Shaders · 45 Frames · 100% Browser-Local</span>
        <div className="atelier-footer-links">
          <button type="button" onClick={() => actions.openModal?.('manual')}>
            {tr('Privasi & Panduan')}
          </button>
          <button type="button" onClick={() => actions.openWindow?.('about')}>
            {t('nav.about')}
          </button>
          <button type="button" onClick={() => actions.openModal?.('support')}>
            Trakteer
          </button>
          <button type="button" onClick={() => actions.setWorkspaceMode?.('xp')}>
            XP OS Mode
          </button>
        </div>
      </footer>
    </div>
  );
}
