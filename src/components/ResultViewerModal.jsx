import { useState } from 'react';
import {
  PRINT_TEMPLATES,
  STRIP_TEMPLATES,
  renderTemplatePreviewDataUrl
} from '../modules/renderer.js';
import { GlareHover, TiltedCard } from './reactbits/TiltedCard.jsx';

export function ResultViewerModal({
  open,
  resultState,
  rawComposite = null,
  onClose,
  onDownloadPng,
  onOpenStickerStudio,
  onOpenVisualFramePicker,
  onGenerateCloudQr,
  onChangeLayout,
  onPrint,
  onRetake
}) {
  const [copyNote, setCopyNote] = useState('');

  if (!open) return null;

  const layoutOptions = resultState.isStrip ? STRIP_TEMPLATES : PRINT_TEMPLATES;
  const activeOptionValid = layoutOptions.some((o) => o.id === resultState.layout);
  const selectedLayoutValue = activeOptionValid ? resultState.layout : layoutOptions[0].id;
  const quickFrames = layoutOptions.slice(0, 6);

  const handleCopyLink = async () => {
    if (!resultState.cloudShareUrl) return;
    try {
      await navigator.clipboard.writeText(resultState.cloudShareUrl);
      setCopyNote('Link foto berhasil disalin!');
      window.setTimeout(() => setCopyNote(''), 2500);
    } catch {
      setCopyNote('Salin link secara manual dari kotak link.');
    }
  };

  return (
    <div id="resultModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-label="XP Picture Viewer">
      <div className="xp-window modal-window modal-result">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-gallery" />
            </svg>
            <span className="titlebar-text">XP Picture Viewer — Hasil Sesi Foto</span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup XP Picture Viewer"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="modal-body result-body">
          {/* Kolom Kiri: Preview Fisik */}
          <div className="result-preview-stage flex flex-col items-center justify-center rounded-[4px] border border-slate-700 bg-[#0b0f17] p-3">
            {resultState.imageDataUrl && (
              <TiltedCard maxTilt={5} className="max-w-full">
                <GlareHover className="rounded-[3px] shadow-2xl">
                  <img
                    src={resultState.imageDataUrl}
                    alt="Hasil foto Kandra Studio XP"
                    className="max-h-[58vh] w-auto rounded-[3px] object-contain"
                  />
                </GlareHover>
              </TiltedCard>
            )}
          </div>

          {/* Kolom Kanan: Hierarki Aksi Terstruktur + Kartu Visual Pilih Bingkai */}
          <div className="flex flex-col gap-3">
            <div className="rounded-[4px] border border-[#95bdee] bg-[#eef4ff] p-2.5 text-[11.5px] leading-snug text-[#0f172a]">
              <strong>Foto Siap Disimpan!</strong> Filter:{' '}
              <span className="font-mono font-bold text-[#0a246a]">{resultState.filterUsed}</span>
            </div>

            {/* PRIMARY CTA */}
            <button
              type="button"
              onClick={onDownloadPng}
              className="xp-cta-primary w-full justify-center py-2.5 text-[12.5px]"
            >
              <svg className="ico" aria-hidden="true">
                <use href="#ico-download" />
              </svg>
              <span>Unduh Foto Hasil (PNG)</span>
            </button>

            {/* SECONDARY ACTIONS */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onOpenStickerStudio}
                className="win-btn btn-support min-h-[40px]"
              >
                <span>✦ Hias Stiker &amp; Bingkai</span>
              </button>

              <button
                type="button"
                onClick={onGenerateCloudQr}
                disabled={resultState.isUploadingCloud}
                className="win-btn btn-ldr min-h-[40px]"
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-cloud" />
                </svg>
                <span>{resultState.isUploadingCloud ? 'Membuat QR...' : 'Buat QR Simpan HP'}</span>
              </button>
            </div>

            {/* Cloud QR Output */}
            {(resultState.cloudQrUrl || resultState.cloudStatusText) && (
              <div className="rounded-[4px] border border-slate-300 bg-white p-2.5 text-center text-[11px] text-slate-700">
                {resultState.cloudQrUrl && (
                  <img
                    src={resultState.cloudQrUrl}
                    alt="QR Code unduh foto ke HP"
                    className="mx-auto mb-2 h-[120px] w-[120px] border border-slate-300 p-1"
                  />
                )}
                <p>{resultState.cloudStatusText}</p>
                {resultState.cloudShareUrl && (
                  <div className="mt-2 flex gap-1.5">
                    <input
                      type="text"
                      readOnly
                      aria-label="Link foto Cloudinary"
                      value={resultState.cloudShareUrl}
                      className="win-input flex-1 text-[10px]"
                    />
                    <button type="button" onClick={handleCopyLink} className="win-btn">
                      Salin
                    </button>
                  </div>
                )}
                {copyNote && <p className="mt-1 font-bold text-green-800">{copyNote}</p>}
              </div>
            )}

            {/* VISUAL FRAME PICKER QUICK STRIP + FULL MODAL */}
            <div className="rounded-[4px] border border-[#aca899] bg-[#f4f2ea] p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#0a246a]">
                  Pilih Desain Bingkai ({layoutOptions.length} Gaya):
                </span>
                <button
                  type="button"
                  onClick={onOpenVisualFramePicker}
                  className="win-btn btn-primary text-[10.5px]"
                >
                  Lihat Semua ({layoutOptions.length})
                </button>
              </div>

              {/* Strip kartu preview mini nyata */}
              <div className="grid grid-cols-3 gap-1.5">
                {quickFrames.map((tpl) => {
                  const thumb = renderTemplatePreviewDataUrl(tpl.id, resultState.isStrip, rawComposite);
                  const active = tpl.id === selectedLayoutValue;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onChangeLayout(tpl.id)}
                      className={`flex flex-col items-center gap-1 rounded-[3px] border p-1 text-center transition-colors ${
                        active
                          ? 'border-[#0058e6] bg-[#dbeafe] text-[#0a246a]'
                          : 'border-slate-300 bg-white text-slate-800 hover:border-[#2563eb]'
                      }`}
                    >
                      <img
                        src={thumb}
                        alt={tpl.name}
                        className="h-14 w-full rounded-[2px] bg-[#0f172a] object-contain"
                      />
                      <span className="w-full truncate font-mono text-[9.5px] font-bold">
                        {tpl.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <label className="sr-only" htmlFor="resultLayoutSelect">
                Dropdown Tema Cetak
              </label>
              <select
                id="resultLayoutSelect"
                className="win-input w-full"
                value={selectedLayoutValue}
                onChange={(e) => onChangeLayout(e.target.value)}
              >
                {layoutOptions.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))}
              </select>

              <div className="grid grid-cols-2 gap-1.5 pt-1">
                {resultState.recapUrl && (
                  <a
                    href={resultState.recapUrl}
                    download={`Kandra_Recap_${Date.now()}.${resultState.recapExt}`}
                    className="win-btn"
                  >
                    <svg className="ico" aria-hidden="true">
                      <use href="#ico-video" />
                    </svg>
                    <span>Video Recap</span>
                  </a>
                )}

                <button type="button" onClick={onPrint} className="win-btn">
                  <svg className="ico" aria-hidden="true">
                    <use href="#ico-print" />
                  </svg>
                  <span>Cetak 4R</span>
                </button>

                <button type="button" onClick={onRetake} className="win-btn col-span-2">
                  <svg className="ico" aria-hidden="true">
                    <use href="#ico-new" />
                  </svg>
                  <span>Ambil Foto Baru</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
