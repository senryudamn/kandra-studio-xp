import { useI18n } from '../hooks/useI18n.jsx';
import { BRAND_INFO, UI_THEMES } from '../modules/config.js';
import { SUPPORTED_LANGUAGES } from '../modules/i18n.js';
import { PRINT_TEMPLATES } from '../modules/renderer.js';
import { FILTERS, getFilterThumbnailDataUrl } from '../modules/filters.js';
import { isNewReleaseItem } from '../modules/whatsNew.js';
import { TRAKTEER_URL } from '../modules/pro.js';
import { AnimatedList } from './reactbits/AnimatedList.jsx';
import { CountUp } from './reactbits/CountUp.jsx';
import { PixelTransition } from './reactbits/PixelTransition.jsx';
import { TiltedCard } from './reactbits/TiltedCard.jsx';

export function SetupModal({ open, config, onClose, onUpdateConfig, onResetConfig }) {
  const { t, tr } = useI18n();
  if (!open) return null;

  const freeLayouts = PRINT_TEMPLATES.filter((t) => !t.isPro);
  const validIds = freeLayouts.map((t) => t.id);
  const currentPrintLayout = validIds.includes(config.printLayout) ? config.printLayout : 'xp-viewer';

  return (
    <div id="setupModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Pengaturan Control Panel">
      <div className="xp-window modal-window modal-setup">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-setup" />
            </svg>
            <span className="titlebar-text">{t('setup.title')}</span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup pengaturan"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="modal-body form-grid">
          <div className="form-group">
            <label htmlFor="cfgUiLanguage">{t('setup.language')}</label>
            <select
              id="cfgUiLanguage"
              className="win-input"
              value={config.language || 'id'}
              onChange={(e) => onUpdateConfig({ language: e.target.value })}
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nativeName} ({l.code})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgUiTheme">{t('setup.theme')}</label>
            <select
              id="cfgUiTheme"
              className="win-input"
              value={config.uiTheme || 'atelier-noir'}
              onChange={(e) => onUpdateConfig({ uiTheme: e.target.value })}
            >
              {UI_THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgWorkspaceMode">{tr('Mode Ruang Kerja')}</label>
            <select
              id="cfgWorkspaceMode"
              className="win-input"
              value={config.workspaceMode || 'atelier'}
              onChange={(e) => onUpdateConfig({ workspaceMode: e.target.value })}
            >
              <option value="atelier">Atelier Studio v3.0 (Modern Editorial)</option>
              <option value="xp">Kandra Studio XP OS (Desktop Retro)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgStudioTier">{tr('Tingkat Kontrol Atelier')}</label>
            <select
              id="cfgStudioTier"
              className="win-input"
              value={config.studioTier || 'pro'}
              onChange={(e) => onUpdateConfig({ studioTier: e.target.value })}
            >
              <option value="pro">PRO (Panel Parameter 01 - 06 Lengkap)</option>
              <option value="easy">EASY (Fokus ROLL + 1-Klik Kamera)</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgPrintLayout">{t('setup.defaultFrame')}</label>
            <select
              id="cfgPrintLayout"
              className="win-input"
              value={currentPrintLayout}
              onChange={(e) => onUpdateConfig({ printLayout: e.target.value })}
            >
              {freeLayouts.map((tpl) => (
                <option key={tpl.id} value={tpl.id}>
                  {tpl.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgCameraFacing">{t('setup.cameraFacing')}</label>
            <select
              id="cfgCameraFacing"
              className="win-input"
              value={config.cameraFacing === 'environment' ? 'environment' : 'user'}
              onChange={(e) => onUpdateConfig({ cameraFacing: e.target.value })}
            >
              <option value="user">{tr('Kamera Depan (Selfie)')}</option>
              <option value="environment">{tr('Kamera Belakang (HP / Tablet)')}</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgCountdown">{t('setup.countdown')}</label>
            <select
              id="cfgCountdown"
              className="win-input"
              value={String(config.countdownSec)}
              onChange={(e) => onUpdateConfig({ countdownSec: Number(e.target.value) })}
            >
              {[3, 5, 7, 10].map((s) => (
                <option key={s} value={String(s)}>
                  {s} Detik
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="cfgLockHoldMs">Durasi Tahan Tangan Kunci ({config.lockHoldMs} ms)</label>
            <input
              id="cfgLockHoldMs"
              type="range"
              min={800}
              max={3500}
              step={100}
              value={config.lockHoldMs}
              onChange={(e) => onUpdateConfig({ lockHoldMs: Number(e.target.value) })}
            />
          </div>

          <div className="form-group checkbox-group">
            <label className="inline-flex items-center gap-2 font-normal text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={config.mirrorCamera !== false}
                onChange={(e) => onUpdateConfig({ mirrorCamera: e.target.checked })}
              />
              {t('setup.mirror')}
            </label>

            <label className="inline-flex items-center gap-2 font-normal text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={Number(config.brightnessBoost) > 1.02 || config.brightnessBoost === true}
                onChange={(e) => onUpdateConfig({ brightnessBoost: e.target.checked ? 1.14 : 1.0 })}
              />
              {t('setup.bright')}
            </label>

            <label className="inline-flex items-center gap-2 font-normal text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={config.soundEnabled !== false}
                onChange={(e) => onUpdateConfig({ soundEnabled: e.target.checked })}
              />
              {t('setup.sound')}
            </label>

            <label className="inline-flex items-center gap-2 font-normal text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={config.showWatermark !== false}
                onChange={(e) => onUpdateConfig({ showWatermark: e.target.checked })}
              />
              {t('setup.watermark')}
            </label>

            <label className="inline-flex items-center gap-2 font-normal text-slate-800 cursor-pointer">
              <input
                type="checkbox"
                checked={config.recordRecap !== false}
                onChange={(e) => onUpdateConfig({ recordRecap: e.target.checked })}
              />
              {t('setup.recap')}
            </label>
          </div>

          <div className="form-group col-span-full flex flex-wrap justify-between gap-2 pt-2 border-t border-slate-300">
            <button type="button" onClick={onResetConfig} className="win-btn">
              {t('setup.resetAll')}
            </button>
            <button type="button" onClick={onClose} className="win-btn btn-primary min-w-[110px]">
              {t('common.save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SupportModal({ open, saweriaQrUrl, onClose, onOpenPro }) {
  const { tr } = useI18n();
  if (!open) return null;

  return (
    <div id="supportModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Dukung Kandra Studio">
      <div className="xp-window modal-window modal-support">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span className="titlebar-text">Dukung Kandra Studio</span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup jendela dukungan Trakteer"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="modal-body flex flex-col gap-3 overflow-x-hidden">
          <div className="saweria-card flex-col sm:flex-row items-center sm:items-start">
            {saweriaQrUrl && (
              <img src={saweriaQrUrl} alt="QR Code Trakteer Kandra Studio" className="saweria-qr" />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2 text-center sm:text-left">
              <h3 className="text-sm font-bold text-[#0a246a]">{tr('Dukung Kandra Studio XP!')}</h3>
              <p className="text-xs leading-relaxed text-slate-700 break-words">
                Follow{' '}
                <a
                  href={BRAND_INFO.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#1d4ed8] underline"
                >
                  IG {BRAND_INFO.instagramHandle}
                </a>{' '}
                &amp;{' '}
                <a
                  href={BRAND_INFO.tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-[#1d4ed8] underline"
                >
                  TikTok {BRAND_INFO.tiktokHandle}
                </a>{' '}
                atau scan QR Trakteer untuk traktir &amp; bantu Kandra Studio tetap gratis!
              </p>
              <a
                href={TRAKTEER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="win-btn btn-support min-h-[38px] w-full text-xs"
              >
                {tr('Buka Halaman Trakteer')}
              </a>
              <button
                type="button"
                onClick={onOpenPro}
                className="win-btn btn-primary min-h-[38px] w-full text-xs"
              >
                {tr('Aktifkan Kandra Pro (24 Jam)')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FilterPickerModal({
  open,
  activeFilterIndex,
  isEditingAirFrame = false,
  baseFilterName = '',
  filterLocked = false,
  onToggleFilterLock,
  isPro,
  onSelectFilter,
  onClose
}) {
  const { tr } = useI18n();
  if (!open) return null;

  const activeFilter = FILTERS[activeFilterIndex] || FILTERS[0];
  const activeThumbUrl = getFilterThumbnailDataUrl(activeFilter);

  return (
    <div
      id="kandraFilterPickerModal"
      className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/80 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Filter Kandra Studio"
    >
      <div className="xp-window w-full max-w-[700px] max-h-[88dvh] flex flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-filter" />
            </svg>
            <span className="titlebar-text">
              {isEditingAirFrame
                ? `Pilih Filter Bingkai Tambahan ◇ (${FILTERS.length} Koleksi)`
                : `Pilih Filter Awal / Latar (${FILTERS.length} Koleksi)`}
            </span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup daftar filter"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="border-b border-[#aca899] bg-[#eef4ff] px-3 py-2 flex flex-wrap items-center justify-between gap-2">
          <PixelTransition triggerKey={activeFilter.id} pixelColor={activeFilter.accent} gridSize={6} durationMs={220}>
            <div className="flex items-center gap-2 rounded bg-white px-2.5 py-1 border border-slate-300">
              {activeThumbUrl ? (
                <img
                  src={activeThumbUrl}
                  alt=""
                  className="h-7 w-11 rounded-[2px] border border-slate-400 object-cover"
                />
              ) : (
                <span
                  className="inline-block h-4 w-4 rounded-full border border-slate-700"
                  style={{ backgroundColor: activeFilter.accent }}
                />
              )}
              <span className="font-mono text-xs font-bold text-[#0a246a]">
                {isEditingAirFrame
                  ? `Bingkai ◇: ${activeFilter.name} (Filter Awal "${baseFilterName}" tetap)`
                  : `Aktif: ${activeFilter.name} (${activeFilter.badge})`}
              </span>
            </div>
          </PixelTransition>

          <div className="flex items-center gap-2">
            {typeof onToggleFilterLock === 'function' && (
              <button
                type="button"
                id="btnModalFilterLock"
                aria-pressed={Boolean(filterLocked)}
                onClick={onToggleFilterLock}
                className={`win-btn min-h-[34px] px-2.5 font-mono text-[10.5px] font-bold ${
                  filterLocked ? 'btn-primary' : ''
                }`}
                title="Kunci filter agar tidak berubah saat kamera menangkap gestur tangan orang lain"
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-lock" />
                </svg>
                <span>{filterLocked ? tr('Filter Terkunci') : tr('Kunci Filter')}</span>
              </button>
            )}
            <span className="rounded bg-[#15803d] px-2 py-1 font-mono text-[10px] font-bold text-white">
              {tr(`SEMUA ${FILTERS.length} GRATIS`)}
            </span>
          </div>
        </div>

        <div className="overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 bg-[#ece9d8]">
          {FILTERS.map((f, idx) => {
            const isSelected = idx === activeFilterIndex;
            const locked = f.isPro && !isPro;
            const thumbUrl = getFilterThumbnailDataUrl(f);
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  const ok = onSelectFilter(f.id);
                  if (ok) onClose();
                }}
                className={`flex flex-col justify-between gap-1.5 rounded-[4px] border-2 p-2 text-left font-mono text-[11px] font-bold transition-colors ${
                  isSelected
                    ? 'border-[#0058e6] bg-[#dbeafe] text-[#0a246a]'
                    : 'border-[#aca899] bg-white text-slate-900 hover:border-[#2563eb]'
                }`}
              >
                {thumbUrl ? (
                  <img
                    src={thumbUrl}
                    alt={`Contoh efek filter ${f.name}`}
                    className="h-16 w-full rounded-[2px] border border-slate-400 object-cover bg-slate-900"
                  />
                ) : (
                  <div
                    className="h-16 w-full rounded-[2px] border border-slate-400"
                    style={{ backgroundColor: f.accent }}
                  />
                )}
                <div className="flex items-center justify-between gap-1 w-full">
                  <span className="leading-snug truncate">{f.name}</span>
                  <span className="flex items-center gap-1 shrink-0">
                    {isNewReleaseItem('filter', f.id) && (
                      <span className="rounded bg-[#dc2626] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                        BARU
                      </span>
                    )}
                    <span
                      className={`rounded px-1.5 py-0.5 text-[9px] font-extrabold ${
                        locked
                          ? 'bg-[#fcd34d] text-[#1c1917]'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {locked ? 'PRO' : f.badge}
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GalleryModal({ open, items, onClose, onSelectItem }) {
  const { t } = useI18n();
  if (!open) return null;

  return (
    <div id="galleryModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Galeri Sesi Foto">
      <div className="xp-window modal-window modal-gallery">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span className="titlebar-text">
              C:\Kandra_Studio\Sesi_Foto\ (<CountUp to={items.length} /> Foto)
            </span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup galeri foto"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <AnimatedList
            items={items}
            getKey={(item) => item.id}
            className="gallery-grid"
            emptyContent={
              <p className="col-span-full py-6 text-center font-mono text-xs text-slate-600">
                Belum ada foto tersimpan di sesi ini. Yuk buka Kandra Studio dan mulai jepret!
              </p>
            }
            renderItem={(item) => (
              <TiltedCard maxTilt={4}>
                <button
                  type="button"
                  onClick={() => onSelectItem(item)}
                  className="w-full rounded-[4px] border border-[#aca899] bg-white p-2 text-left shadow-xs hover:border-[#0058e6]"
                >
                  <img
                    src={item.dataUrl}
                    alt={`Hasil foto filter ${item.filterName}`}
                    className="h-36 w-full rounded-[2px] bg-slate-900 object-contain"
                  />
                  <div className="mt-1.5 flex items-center justify-between text-[10.5px] font-mono text-slate-700">
                    <strong className="truncate">{item.filterName}</strong>
                    <span>{item.timestamp}</span>
                  </div>
                </button>
              </TiltedCard>
            )}
          />
        </div>
      </div>
    </div>
  );
}
