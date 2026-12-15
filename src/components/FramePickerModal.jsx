import { useMemo, useState } from 'react';
import { isNewReleaseItem } from '../modules/whatsNew.js';
import {
  PRINT_TEMPLATES,
  STRIP_TEMPLATES,
  renderTemplatePreviewDataUrl
} from '../modules/renderer.js';
import {
  CUSTOM_BLANK_FRAME_ID,
  CUSTOM_BLANK_STRIP_ID,
  getTemplateSlotCount
} from '../modules/frameSlotEngine.js';

export function FramePickerModal({
  open,
  mode = 'freeform',
  activeTemplateId,
  rawComposite = null,
  customFrameConfig = null,
  stripCols = 2,
  stripRows = 2,
  isPro = false,
  onSelectTemplate,
  onOpenCustomBlankBuilder,
  onClose
}) {
  const [searchText, setSearchText] = useState('');

  const isStrip = mode === 'strip';
  const templates = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  const customBlankId = isStrip ? CUSTOM_BLANK_STRIP_ID : CUSTOM_BLANK_FRAME_ID;

  const filteredTemplates = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return templates;
    return templates.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.desc && t.desc.toLowerCase().includes(q))
    );
  }, [templates, searchText]);

  if (!open) return null;

  return (
    <div
      id="framePickerModal"
      className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/82 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Visual Desain Bingkai"
    >
      <div className="xp-window w-full max-w-[900px] max-h-[90dvh] flex flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span className="titlebar-text">
              Pilih Desain Bingkai ({templates.length} Gaya GRATIS + 1 Kanvas Kosongan Pro)
            </span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup pemilih bingkai"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        {/* Sub-header info + pencarian */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#aca899] bg-[#eef4ff] px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#15803d] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
              SEMUA {templates.length} BINGKAI GRATIS!
            </span>
            <span className="font-mono text-[10.5px] font-semibold text-[#0a246a]">
              Pilih bingkai → langsung tampil &amp; auto-zoom per slot saat foto
            </span>
          </div>
          <input
            type="text"
            className="win-input w-full sm:w-52 text-xs"
            placeholder="Cari bingkai (struk, koran...)"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {/* Grid Kartu Bingkai */}
        <div className="grid grid-cols-2 gap-3 overflow-y-auto bg-[#ece9d8] p-3 sm:grid-cols-3 md:grid-cols-4">
          {/* KARTU KHUSUS PRO: BINGKAI KOSONGAN BEBAS EDIT */}
          <button
            type="button"
            onClick={() => {
              if (typeof onOpenCustomBlankBuilder === 'function') {
                onOpenCustomBlankBuilder(customBlankId);
              } else {
                const ok = onSelectTemplate(customBlankId);
                if (ok !== false) onClose();
              }
            }}
            className={`group relative flex flex-col gap-2 rounded-[5px] border-2 p-2 text-left transition-all ${
              activeTemplateId === customBlankId
                ? 'border-[#d97706] bg-[#fef3c7] shadow-md'
                : 'border-dashed border-[#d97706] bg-[#fffbeb] hover:border-[#b45309]'
            }`}
          >
            <div className="relative flex h-36 w-full flex-col items-center justify-center gap-1.5 overflow-hidden rounded-[3px] border border-amber-400 bg-gradient-to-br from-slate-900 via-indigo-950 to-amber-950 p-2 text-center">
              <span className="font-mono text-2xl font-bold text-[#fcd34d]">✦</span>
              <span className="font-mono text-[11px] font-bold text-white">
                KANVAS KOSONGAN
              </span>
              <span className="text-[9.5px] text-amber-200">
                Bebas atur ukuran, warna, slot &amp; emote
              </span>
              <span className="absolute top-1.5 right-1.5 rounded bg-[#fcd34d] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-[#1c1917] shadow">
                {isPro ? 'PRO AKTIF ★' : 'PRO ★'}
              </span>
            </div>
            <div className="flex flex-col gap-0.5 px-0.5">
              <span className="font-mono text-[11px] font-bold leading-tight text-[#92400e]">
                Bingkai Kustom Bebas ★
              </span>
              <span className="text-[10.5px] leading-snug text-amber-900">
                Desain bingkaimu sendiri dari nol (warna, ukuran, emote &amp; layout).
              </span>
            </div>
          </button>

          {/* SELURUH BINGKAI PRESET (100% GRATIS) */}
          {filteredTemplates.map((tpl) => {
            const isSelected = tpl.id === activeTemplateId;
            const thumbUrl = renderTemplatePreviewDataUrl(tpl.id, isStrip, rawComposite, customFrameConfig);
            const cleanName = tpl.name.replace(/\s*★/g, '');
            const slotCount = getTemplateSlotCount(tpl.id, {
              isStrip,
              cols: stripCols,
              rows: stripRows,
              customFrameConfig
            });

            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  const ok = onSelectTemplate(tpl.id);
                  if (ok !== false) onClose();
                }}
                className={`group relative flex flex-col gap-2 rounded-[5px] border-2 p-2 text-left transition-all ${
                  isSelected
                    ? 'border-[#0058e6] bg-[#dbeafe] shadow-md'
                    : 'border-[#aca899] bg-white hover:border-[#2563eb] hover:bg-[#f8fafc]'
                }`}
              >
                <div className="relative flex h-36 w-full items-center justify-center overflow-hidden rounded-[3px] border border-slate-300 bg-[#0f172a] p-1.5">
                  <img
                    src={thumbUrl}
                    alt={`Pratinjau desain ${cleanName}`}
                    className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  <span className="absolute top-1.5 right-1.5 rounded bg-emerald-600 px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                    {slotCount} FOTO
                  </span>
                  {isSelected ? (
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#1d4ed8] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                      AKTIF
                    </span>
                  ) : isNewReleaseItem('frame', tpl.id) ? (
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#dc2626] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                      BARU
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-col gap-0.5 px-0.5">
                  <span className="font-mono text-[11px] font-bold leading-tight text-[#0f172a]">
                    {cleanName}
                  </span>
                  {tpl.desc && (
                    <span className="text-[10.5px] leading-snug text-slate-600">
                      {tpl.desc}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
