import { useMemo, useState } from 'react';
import {
  PRINT_TEMPLATES,
  STRIP_TEMPLATES,
  renderTemplatePreviewDataUrl
} from '../modules/renderer.js';

export function FramePickerModal({
  open,
  mode = 'freeform', // 'freeform' | 'strip'
  activeTemplateId,
  rawComposite = null,
  isPro = false,
  onSelectTemplate,
  onClose
}) {
  const [filterTab, setFilterTab] = useState('all'); // 'all' | 'free' | 'pro'

  const isStrip = mode === 'strip';
  const templates = isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;

  const filteredTemplates = useMemo(() => {
    if (filterTab === 'free') return templates.filter((t) => !t.isPro);
    if (filterTab === 'pro') return templates.filter((t) => t.isPro);
    return templates;
  }, [templates, filterTab]);

  if (!open) return null;

  return (
    <div
      id="framePickerModal"
      className="fixed inset-0 z-[132] flex items-center justify-center bg-slate-950/82 p-3"
      role="dialog"
      aria-modal="true"
      aria-label="Galeri Visual Desain Bingkai"
    >
      <div className="xp-window w-full max-w-[880px] max-h-[90dvh] flex flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span className="titlebar-text">
              Pilih Desain {isStrip ? `Foto Strip (${templates.length} Tema)` : `Bingkai (${templates.length} Gaya)`} — Pratinjau Visual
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

        {/* Sub-header filter tabs */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#aca899] bg-[#eef4ff] px-3 py-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterTab('all')}
              className={`win-btn min-h-[34px] ${filterTab === 'all' ? 'active btn-primary' : ''}`}
            >
              Semua ({templates.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('free')}
              className={`win-btn min-h-[34px] ${filterTab === 'free' ? 'active btn-primary' : ''}`}
            >
              Gratis ({templates.filter((t) => !t.isPro).length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab('pro')}
              className={`win-btn min-h-[34px] ${filterTab === 'pro' ? 'active btn-support' : ''}`}
            >
              Koleksi Pro ({templates.filter((t) => t.isPro).length})
            </button>
          </div>
          <span className="font-mono text-[10.5px] font-bold text-[#0a246a]">
            {rawComposite ? 'Pratinjau menggunakan foto Anda' : 'Pratinjau langsung desain bingkai'}
          </span>
        </div>

        {/* Visual Frame Cards Grid */}
        <div className="grid grid-cols-2 gap-3 overflow-y-auto bg-[#ece9d8] p-3 sm:grid-cols-3 md:grid-cols-4">
          {filteredTemplates.map((tpl) => {
            const isSelected = tpl.id === activeTemplateId;
            const locked = tpl.isPro && !isPro;
            const thumbUrl = renderTemplatePreviewDataUrl(tpl.id, isStrip, rawComposite);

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
                    alt={`Pratinjau desain ${tpl.name}`}
                    className="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                  {locked && (
                    <span className="absolute top-1.5 right-1.5 rounded bg-[#fcd34d] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-[#1c1917] shadow">
                      PRO ★
                    </span>
                  )}
                  {isSelected && (
                    <span className="absolute top-1.5 left-1.5 rounded bg-[#1d4ed8] px-1.5 py-0.5 font-mono text-[9px] font-extrabold text-white shadow">
                      AKTIF
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-0.5 px-0.5">
                  <span className="font-mono text-[11px] font-bold leading-tight text-[#0f172a]">
                    {tpl.name}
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
