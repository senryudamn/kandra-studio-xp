import { useMemo, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import {
  LOOK_CATEGORIES,
  filterLookPresetsByCategory,
  getAvailableLookPresets
} from '../modules/presetsCatalog.js';
import { getFilterById } from '../modules/filters.js';

export function LookGalleryModal({
  open,
  activeLookId = '',
  onClose,
  onApplyLook,
  onRollRandom
}) {
  const { tr } = useI18n();
  const [categoryId, setCategoryId] = useState('all');
  const now = useMemo(() => new Date(), [open]);

  const items = useMemo(() => {
    const allLooks = getAvailableLookPresets(now, { includeLocked: true });
    return filterLookPresetsByCategory(allLooks, categoryId);
  }, [categoryId, now]);

  if (!open) return null;

  return (
    <div
      id="lookGalleryModal"
      className="modal-backdrop atelier-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="1 Sumber, Multi Dunia - Galeri Look Preset"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose?.();
      }}
    >
      <div className="atelier-modal-shell atelier-gallery-modal">
        <div className="atelier-modal-head">
          <div>
            <p className="atelier-eyebrow">01 / LOOK PRESETS CATALOG ({items.length})</p>
            <h2 className="atelier-modal-title">
              {tr('1 Sumber, Multi Dunia')}
            </h2>
            <p className="atelier-modal-sub">
              {tr(
                'Pilih resep gaya siap pakai untuk langsung mengganti filter prosedural, format bingkai, dan komposisi studio dalam 1 klik.'
              )}
            </p>
          </div>
          <div className="atelier-modal-head-actions">
            <button
              type="button"
              className="atelier-btn atelier-btn-accent"
              onClick={() => {
                onRollRandom?.();
              }}
            >
              {tr('ROLL Acak')}
            </button>
            <button
              type="button"
              className="atelier-btn atelier-btn-ghost"
              onClick={onClose}
              aria-label="Tutup galeri preset"
            >
              ✕
            </button>
          </div>
        </div>

        <div className="atelier-cat-bar" role="tablist" aria-label="Kategori Look Preset">
          {LOOK_CATEGORIES.map((cat) => {
            const active = categoryId === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`atelier-cat-pill ${active ? 'is-active' : ''}`}
                onClick={() => setCategoryId(cat.id)}
              >
                {tr(cat.label)}
              </button>
            );
          })}
        </div>

        <div className="atelier-look-grid">
          {items.map((look) => {
            const filter = getFilterById(look.filterId);
            const unlocked = !look.locked;
            const isActive = activeLookId === look.id;
            const accent = look.accentHex || filter.accent || '#ff9f89';
            const swatches = ['#141416', accent, filter.accent || '#ffffff'];

            return (
              <article
                key={look.id}
                className={`atelier-look-card ${isActive ? 'is-active' : ''} ${unlocked ? '' : 'is-locked'}`}
              >
                <div
                  className="atelier-look-swatch"
                  style={{
                    background: `radial-gradient(circle at 22% 24%, ${accent}38, transparent 58%), linear-gradient(135deg, ${swatches[0]} 0%, #0b0b0b 75%)`,
                    borderColor: unlocked ? `${accent}55` : '#262626'
                  }}
                >
                  <div className="atelier-look-swatch-top">
                    <span className="atelier-look-code">#{look.code}</span>
                    <span className="atelier-look-mode">
                      {look.boothMode === 'strip' ? 'STRIP' : 'FRAME'}
                    </span>
                  </div>

                  <div className="atelier-look-palettes" aria-hidden="true">
                    {swatches.map((hex, idx) => (
                      <span
                        key={`${look.id}-sw-${idx}`}
                        className="atelier-look-dot"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>

                <div className="atelier-look-body">
                  <div className="atelier-look-title-row">
                    <h3>{look.name}</h3>
                    {!unlocked && (
                      <span className="atelier-badge-lock">
                        {look.event?.name || 'SEASONAL'}
                      </span>
                    )}
                    {unlocked && look.eventId && (
                      <span className="atelier-badge-event">EVENT</span>
                    )}
                  </div>
                  <p className="atelier-look-desc">{look.desc}</p>
                  <div className="atelier-look-meta">
                    <span>FILTER: {filter.name}</span>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked}
                    className={`atelier-btn w-full ${isActive ? 'atelier-btn-primary' : 'atelier-btn-outline'}`}
                    onClick={() => {
                      const ok = onApplyLook?.(look);
                      if (ok) onClose?.();
                    }}
                  >
                    {!unlocked
                      ? tr('Terkunci di luar periode event')
                      : isActive
                        ? tr('Sedang Aktif')
                        : `${tr('Terapkan Gaya')} ↗`}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
