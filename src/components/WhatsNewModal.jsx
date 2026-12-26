import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { UI_THEMES } from '../modules/config.js';
import { isTemplateAvailableForDate } from '../modules/eventCalendar.js';
import { CURRENT_RELEASE } from '../modules/whatsNew.js';
import { renderFilterPreviewDataUrl, renderTemplatePreviewDataUrl } from '../modules/renderer.js';

export function WhatsNewModal({
  open,
  currentUiTheme = 'xp',
  onSelectUiTheme,
  onClose,
  onTryItem,
  onOpenStudio,
  onOpenReels,
  onOpenCalendar
}) {
  const { t, tr } = useI18n();
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const previews = useMemo(() => {
    if (!open) return { frames: {}, filters: {} };
    const frames = {};
    const filters = {};
    CURRENT_RELEASE.frames.forEach((item) => {
      frames[item.id] = renderTemplatePreviewDataUrl(item.id, false);
    });
    CURRENT_RELEASE.filters.forEach((item) => {
      filters[item.id] = renderFilterPreviewDataUrl(item.id);
    });
    return { frames, filters };
  }, [open]);

  if (!open) return null;

  const features = Array.isArray(CURRENT_RELEASE.features) ? CURRENT_RELEASE.features : [];
  const showFeatures = activeTab === 'all' || activeTab === 'features';
  const showFrames = activeTab === 'all' || activeTab === 'frames';
  const showFilters = activeTab === 'all' || activeTab === 'filters';

  return (
    <div
      className="modal-backdrop z-[245]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsNewModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="xp-window modal-window max-w-[860px] flex flex-col max-h-[90dvh]">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-kandra-mark" />
            </svg>
            <span id="whatsNewModalTitle" className="titlebar-text">
              Pemberitahuan Update Studio - WhatsNew_v{CURRENT_RELEASE.version}.txt
            </span>
          </div>
          <div className="titlebar-controls">
            <button
              type="button"
              className="xp-ctrl-btn xp-ctrl-close"
              onClick={onClose}
              aria-label="Tutup pemberitahuan update"
            >
              <svg className="ico" aria-hidden="true">
                <use href="#ico-close" />
              </svg>
            </button>
          </div>
        </div>

        <div className="modal-body flex-1 bg-[#ece9d8] space-y-4">
          <div className="border-2 border-[#003c9d] bg-[#ffffff] p-3.5 shadow-[inset_0_1px_0_#ffffff]">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block px-2 py-0.5 text-[10px] font-mono font-bold tracking-wider uppercase bg-[#0058e6] text-white border border-[#003c9d]">
                  UPDATE v{CURRENT_RELEASE.version}
                </span>
                <span className="inline-block px-2 py-0.5 text-[10px] font-mono font-bold bg-[#15803d] text-white">
                  100% GRATIS
                </span>
              </div>
              <span className="text-[11px] font-mono text-[#475569]">{CURRENT_RELEASE.dateLabel}</span>
            </div>
            <h2 className="text-[15px] sm:text-[17px] font-bold text-[#0a246a] leading-snug">
              {CURRENT_RELEASE.title}
            </h2>
            <p className="text-[12px] text-[#334155] mt-1 leading-relaxed">
              {CURRENT_RELEASE.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter kategori update">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`win-btn ${activeTab === 'all' ? 'btn-primary active' : ''}`}
              onClick={() => setActiveTab('all')}
            >
              Semua ({CURRENT_RELEASE.frames.length + CURRENT_RELEASE.filters.length + features.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'features'}
              className={`win-btn ${activeTab === 'features' ? 'btn-primary active' : ''}`}
              onClick={() => setActiveTab('features')}
            >
              +{features.length} Fitur Baru
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'frames'}
              className={`win-btn ${activeTab === 'frames' ? 'btn-primary active' : ''}`}
              onClick={() => setActiveTab('frames')}
            >
              +{CURRENT_RELEASE.frames.length} Bingkai Baru
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'filters'}
              className={`win-btn ${activeTab === 'filters' ? 'btn-primary active' : ''}`}
              onClick={() => setActiveTab('filters')}
            >
              +{CURRENT_RELEASE.filters.length} Filter Baru
            </button>
          </div>

          {showFeatures && features.length > 0 && (
            <section aria-labelledby="whatsNewFeaturesHeading" className="space-y-2">
              <div className="flex items-center justify-between border-b border-[#aca899] pb-1">
                <h3 id="whatsNewFeaturesHeading" className="text-[12.5px] font-mono font-bold text-[#0a246a] uppercase">
                  Fitur &amp; Peningkatan Baru ({features.length})
                </h3>
                <span className="text-[11px] font-mono text-[#475569]">Langsung aktif di Studio</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {features.map((feat) => (
                  <article
                    key={feat.id}
                    className="bg-[#ffffff] border border-[#7f9db9] p-2.5 flex flex-col gap-1.5 shadow-[1px_1px_0_#ffffff]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#0f766e] text-white">
                        {feat.badge}
                      </span>
                      <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#15803d] text-white">
                        BARU
                      </span>
                    </div>
                    <h4 className="text-[12.5px] font-bold text-[#0a246a] leading-snug">{feat.name}</h4>
                    <p className="text-[11px] text-[#334155] leading-relaxed flex-1">{feat.desc}</p>
                    {feat.id === 'skin-switcher' && onSelectUiTheme && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        {UI_THEMES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => onSelectUiTheme(t.id)}
                            className={`win-btn text-[10px] py-1 px-2 ${
                              currentUiTheme === t.id ? 'btn-primary active' : ''
                            }`}
                          >
                            {t.shortName}
                          </button>
                        ))}
                      </div>
                    )}
                    {feat.id === 'kandra-reels-app' || feat.id === 'reels-merged-zine' ? (
                      onOpenReels && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenReels();
                            }}
                            className="win-btn btn-primary text-[10.5px] py-1 px-2.5 font-bold"
                          >
                            {t('start.openReels')}
                          </button>
                        </div>
                      )
                    ) : null}
                    {feat.id === 'event-calendar-auto' && onOpenCalendar && (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenCalendar();
                          }}
                          className="win-btn btn-primary text-[10.5px] py-1 px-2.5 font-bold"
                        >
                          {tr('Buka Kalender Event')}
                        </button>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </section>
          )}

          {showFrames && (
            <section aria-labelledby="whatsNewFramesHeading" className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#aca899] pb-1">
                <h3 id="whatsNewFramesHeading" className="text-[12.5px] font-mono font-bold text-[#0a246a] uppercase">
                  Bingkai &amp; Tema Foto Strip Baru ({CURRENT_RELEASE.frames.length})
                </h3>
                <span className="text-[11px] font-mono text-[#475569]">Tersedia di 1-4 Foto &amp; Strip</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {CURRENT_RELEASE.frames.map((item) => (
                  <article
                    key={item.id}
                    className="bg-[#f7f5ed] border border-[#8b8778] p-2.5 flex flex-col gap-2 shadow-[1px_1px_0_#ffffff]"
                  >
                    <button
                      type="button"
                      onClick={() => onTryItem({ ...item, targetMode: 'frame' })}
                      className="w-full aspect-[1140/1660] bg-[#141820] border border-[#64748b] overflow-hidden cursor-pointer block focus:outline-2 focus:outline-[#0058e6]"
                      aria-label={`Pratinjau bingkai ${item.name}`}
                    >
                      <img
                        src={previews.frames[item.id]}
                        alt={`Pratinjau bingkai ${item.name}`}
                        className="w-full h-full object-contain"
                      />
                    </button>

                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#0a246a] text-white">
                          {item.badge}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#dc2626] text-white">
                          BARU
                        </span>
                      </div>
                      <h4 className="text-[12.5px] font-bold text-[#0f172a] leading-tight mt-0.5">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-[#475569] leading-snug flex-1">{item.desc}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                      {(() => {
                        const avail = isTemplateAvailableForDate(item.id, new Date());
                        if (!avail.unlocked) {
                          return (
                            <button
                              type="button"
                              className="win-btn col-span-2 justify-center text-[10.5px]"
                              onClick={() => {
                                onClose();
                                onOpenCalendar?.();
                              }}
                            >
                              Terkunci (Cek Kalender Event)
                            </button>
                          );
                        }
                        return (
                          <>
                            <button
                              type="button"
                              className="win-btn justify-center text-[11px]"
                              onClick={() => onTryItem({ ...item, targetMode: 'frame' })}
                            >
                              Bingkai
                            </button>
                            <button
                              type="button"
                              className="win-btn btn-primary active justify-center text-[11px]"
                              onClick={() => onTryItem({ ...item, targetMode: 'strip' })}
                            >
                              Strip
                            </button>
                          </>
                        );
                      })()}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {showFilters && (
            <section aria-labelledby="whatsNewFiltersHeading" className="space-y-2.5">
              <div className="flex items-center justify-between border-b border-[#aca899] pb-1">
                <h3 id="whatsNewFiltersHeading" className="text-[12.5px] font-mono font-bold text-[#0a246a] uppercase">
                  Filter Kamera Baru ({CURRENT_RELEASE.filters.length})
                </h3>
                <span className="text-[11px] font-mono text-[#475569]">Klik untuk langsung coba</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {CURRENT_RELEASE.filters.map((item) => (
                  <article
                    key={item.id}
                    className="bg-[#f7f5ed] border border-[#8b8778] p-2.5 flex flex-col gap-2 shadow-[1px_1px_0_#ffffff]"
                  >
                    <button
                      type="button"
                      onClick={() => onTryItem({ ...item, targetMode: 'filter' })}
                      className="w-full aspect-[3/2] bg-[#141820] border border-[#64748b] overflow-hidden cursor-pointer block focus:outline-2 focus:outline-[#0058e6]"
                      aria-label={`Pratinjau filter ${item.name}`}
                    >
                      <img
                        src={previews.filters[item.id]}
                        alt={`Pratinjau filter ${item.name}`}
                        className="w-full h-full object-cover"
                      />
                    </button>

                    <div className="flex-1 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#1e293b] text-white">
                          {item.badge}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 bg-[#0058e6] text-white">
                          BARU
                        </span>
                      </div>
                      <h4 className="text-[12.5px] font-bold text-[#0f172a] leading-tight mt-0.5">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-[#475569] leading-snug flex-1">{item.desc}</p>
                    </div>

                    <button
                      type="button"
                      className="win-btn btn-primary active w-full justify-center text-[11px]"
                      onClick={() => onTryItem({ ...item, targetMode: 'filter' })}
                    >
                      {tr('Coba Filter Ini')}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className="modal-footer flex flex-wrap items-center justify-between gap-2 bg-[#d6d3ce] border-t border-[#aca899] px-3 py-2.5">
          <span className="text-[11px] font-mono text-[#334155]">
            Tampil otomatis hanya saat ada update baru. Buka lagi lewat Menu Start.
          </span>
          <div className="flex items-center gap-2 ml-auto">
            <button type="button" className="win-btn" onClick={onOpenStudio}>
              {t('start.openBooth')}
            </button>
            <button type="button" className="win-btn btn-primary active" onClick={onClose}>
              {tr('Mengerti & Tutup')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
