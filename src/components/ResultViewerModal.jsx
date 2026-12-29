import { useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { FRAME_SIZE_PRESETS } from '../modules/frameSlotEngine.js';
import { GlareHover, TiltedCard } from './reactbits/TiltedCard.jsx';

const PUBLISH_DESTINATIONS = [
  {
    id: 'ig-feed-4x5',
    badge: 'IG 4:5',
    label: 'IG Feed Portrait',
    dim: '1080 × 1350',
    presetId: 'ig-feed-4x5',
    captionTag: '#KandraStudio #PhotoboothID'
  },
  {
    id: 'ig-story-9x16',
    badge: 'STORY',
    label: 'IG Story / Reels',
    dim: '1080 × 1920',
    presetId: 'ig-story-9x16',
    captionTag: '#KandraReels #StoryTime'
  },
  {
    id: 'auto',
    badge: 'ASLI',
    label: 'TikTok / Rasio Asli',
    dim: 'Auto HD',
    presetId: 'auto',
    captionTag: '#KandraAtelier #DigitalCraft'
  },
  {
    id: 'print-4r',
    badge: '4R',
    label: 'Cetak 4R / Lab',
    dim: '1200 × 1800',
    presetId: 'print-4r',
    captionTag: '#4RPrint #KandraMemories'
  }
];

export function ResultViewerModal({
  open,
  resultState,
  frameOutputSize = { presetId: 'auto', width: 1200, height: 1600 },
  onClose,
  onDownloadPng,
  onOpenStickerStudio,
  onUpdateFrameOutputSize,
  onGenerateCloudQr,
  onPrint,
  onRetake
}) {
  const { t, tr } = useI18n();
  const [copyNote, setCopyNote] = useState('');
  const [captionCopied, setCaptionCopied] = useState(false);

  if (!open) return null;

  const activeDest =
    PUBLISH_DESTINATIONS.find((d) => d.presetId === (frameOutputSize?.presetId || 'auto')) ||
    PUBLISH_DESTINATIONS[2];

  const suggestedCaption = `Captured on Kandra Studio Atelier · Filter: ${resultState.filterUsed || 'Retro'} ${activeDest.captionTag}`;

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

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(suggestedCaption);
      setCaptionCopied(true);
      window.setTimeout(() => setCaptionCopied(false), 2000);
    } catch {
      setCaptionCopied(false);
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
            <span className="titlebar-text">{t('result.title')}</span>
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
          {/* Kolom Kiri: Preview Hasil Foto */}
          <div className="result-preview-stage flex flex-col items-center justify-center rounded-[4px] border border-slate-700 bg-[#0b0f17] p-3">
            {resultState.imageDataUrl && (
              <TiltedCard maxTilt={5} className="max-w-full">
                <GlareHover className="rounded-[3px] shadow-2xl">
                  <img
                    src={resultState.imageDataUrl}
                    alt="Hasil foto Kandra Studio XP"
                    className="max-h-[62vh] w-auto rounded-[3px] object-contain"
                  />
                </GlareHover>
              </TiltedCard>
            )}
          </div>

          {/* Kolom Kanan: Hub Tujuan Ekspor, Stiker, QR, Caption & Cetak */}
          <div className="flex flex-col gap-3">
            <div className="rounded-[4px] border border-[#95bdee] bg-[#eef4ff] p-2.5 text-[11.5px] leading-snug text-[#0f172a]">
              <strong>{t('result.ready')}</strong> Filter:{' '}
              <span className="font-mono font-bold text-[#0a246a]">{resultState.filterUsed}</span>
            </div>

            {/* 01 / TUJUAN PUBLIKASI */}
            <div className="result-dest-box">
              <p className="result-section-label">01 / {tr('TUJUAN PUBLIKASI (RESIZE INSTAN)')}</p>
              <div className="result-dest-grid">
                {PUBLISH_DESTINATIONS.map((dest) => {
                  const selected = (frameOutputSize?.presetId || 'auto') === dest.presetId;
                  return (
                    <button
                      key={dest.id}
                      type="button"
                      className={`result-dest-card ${selected ? 'is-active' : ''}`}
                      onClick={() => onUpdateFrameOutputSize?.({ presetId: dest.presetId })}
                    >
                      <span className="result-dest-badge">{dest.badge}</span>
                      <strong>{tr(dest.label)}</strong>
                      <span>{dest.dim}</span>
                    </button>
                  );
                })}
              </div>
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
              <span>{t('result.downloadPng')}</span>
            </button>

            {/* SECONDARY ACTIONS */}
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <button
                type="button"
                onClick={onOpenStickerStudio}
                className="win-btn btn-support min-h-[40px]"
              >
                <span>{t('result.stickers')}</span>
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
                <span>{resultState.isUploadingCloud ? 'QR...' : t('result.makeQr')}</span>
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
                      {t('common.copy')}
                    </button>
                  </div>
                )}
                {copyNote && <p className="mt-1 font-bold text-green-800">{copyNote}</p>}
              </div>
            )}

            {/* CAPTION SIAP TEMPEL */}
            <div className="result-caption-box">
              <div className="result-caption-head">
                <span>02 / CAPTION READY</span>
                <button type="button" className="win-btn text-[10px]" onClick={handleCopyCaption}>
                  {captionCopied ? tr('Tersalin!') : t('common.copy')}
                </button>
              </div>
              <p className="result-caption-text">{suggestedCaption}</p>
            </div>

            {/* PENGATUR UKURAN OUTPUT DETAIL */}
            <div className="flex flex-col gap-2 rounded-[4px] border border-[#aca899] bg-white p-2.5">
              <label className="text-[11px] font-bold text-[#0a246a]" htmlFor="resultSizeSelect">
                Ukuran Output Detail (Gratis, Bebas Atur):
              </label>
              <select
                id="resultSizeSelect"
                className="win-input w-full text-xs"
                value={frameOutputSize?.presetId || 'auto'}
                onChange={(e) => onUpdateFrameOutputSize?.({ presetId: e.target.value })}
              >
                {FRAME_SIZE_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>

              {frameOutputSize?.presetId === 'custom-px' && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <label className="flex flex-col gap-0.5 text-[10px] font-bold text-slate-700">
                    Lebar (px)
                    <input
                      type="number"
                      min="360"
                      max="3000"
                      step="20"
                      className="win-input text-xs"
                      value={frameOutputSize.width}
                      onChange={(e) =>
                        onUpdateFrameOutputSize?.({ width: Number(e.target.value) || 1200 })
                      }
                    />
                  </label>
                  <label className="flex flex-col gap-0.5 text-[10px] font-bold text-slate-700">
                    Tinggi (px)
                    <input
                      type="number"
                      min="360"
                      max="3600"
                      step="20"
                      className="win-input text-xs"
                      value={frameOutputSize.height}
                      onChange={(e) =>
                        onUpdateFrameOutputSize?.({ height: Number(e.target.value) || 1600 })
                      }
                    />
                  </label>
                </div>
              )}
            </div>

            {/* AKSI TAMBAHAN: VIDEO RECAP, CETAK 4R & AMBIL FOTO BARU */}
            <div className="grid grid-cols-2 gap-2 rounded-[4px] border border-[#aca899] bg-[#f4f2ea] p-2.5">
              {resultState.recapUrl && (
                <a
                  href={resultState.recapUrl}
                  download={`Kandra_Recap_${Date.now()}.${resultState.recapExt}`}
                  className="win-btn min-h-[38px]"
                >
                  <svg className="ico" aria-hidden="true">
                    <use href="#ico-video" />
                  </svg>
                  <span>Video Recap</span>
                </a>
              )}

              <button
                type="button"
                onClick={onPrint}
                className={`win-btn min-h-[38px] ${resultState.recapUrl ? '' : 'col-span-2'}`}
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-print" />
                </svg>
                <span>{t('result.print4r')}</span>
              </button>

              <button type="button" onClick={onRetake} className="win-btn col-span-2 min-h-[40px] font-bold">
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-new" />
                </svg>
                <span>{t('result.retake')}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
