import { useEffect } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { BRAND_INFO } from '../modules/config.js';
import { TRAKTEER_URL } from '../modules/pro.js';

function triggerDownload(url, filename) {
  if (!url) return;
  const link = document.createElement('a');
  link.href = url;
  link.download = filename || `Kandra_Reels_${Date.now()}.webm`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function ReelThankYouModal({ open, exportResult, saweriaQrUrl, onClose }) {
  const { t, tr } = useI18n();
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (ev) => {
      if (ev.key === 'Escape') {
        ev.preventDefault();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !exportResult) return null;

  const slides = Array.isArray(exportResult.slides) && exportResult.slides.length > 1
    ? exportResult.slides
    : null;

  const handleDownloadAll = () => {
    if (!slides) {
      triggerDownload(exportResult.url, exportResult.filename);
      return;
    }
    slides.forEach((slide, idx) => {
      window.setTimeout(() => {
        triggerDownload(slide.url, slide.filename);
      }, idx * 240);
    });
  };

  return (
    <div
      id="reelThankYouModal"
      className="modal-backdrop z-[260]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reelThankYouTitle"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose?.();
      }}
    >
      <div className="xp-window modal-window w-full max-w-[510px] max-h-[92dvh] flex flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-reel" />
            </svg>
            <span id="reelThankYouTitle" className="titlebar-text">
              {slides
                ? tr(`${slides.length} Video Carousel Selesai Diekspor - Kandra Reels`)
                : tr('Video Selesai Diekspor - Kandra Reels')}
            </span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup pop-up ucapan terima kasih"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="modal-body flex flex-col gap-3 bg-[#ece9d8] p-3.5 overflow-y-auto">
          <div className="rounded-[4px] border-2 border-[#15803d] bg-[#dcfce7] p-3 text-[#14532d]">
            <div className="font-mono text-xs font-extrabold uppercase tracking-wide">
              {t('thankyou.heading')}
            </div>
            <p className="mt-1 text-xs leading-relaxed">
              {slides ? (
                <>
                  <strong>{slides.length} video</strong> gaya <strong>{exportResult.styleName}</strong> selesai dibuat saling terhubung (bebas watermark) dan siap diunggah berurutan ke carousel Instagram.
                </>
              ) : (
                <>
                  Video <strong>{exportResult.styleName}</strong> ({exportResult.photoCount} foto, bebas watermark) sudah selesai dirender dan siap disimpan ke perangkatmu.
                </>
              )}
            </p>

            {slides && (
              <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {slides.map((s) => (
                  <button
                    key={s.filename}
                    type="button"
                    onClick={() => triggerDownload(s.url, s.filename)}
                    className="win-btn min-h-[38px] text-[11px] font-bold"
                  >
                    <svg className="ico" aria-hidden="true">
                      <use href="#ico-download" />
                    </svg>
                    <span>Slide #{s.slideNumber}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadAll}
                className="win-btn btn-primary min-h-[44px] flex-1 text-xs font-bold"
              >
                <svg className="ico" aria-hidden="true">
                  <use href="#ico-download" />
                </svg>
                <span>
                  {slides ? tr(`Unduh Semua (${slides.length} Video Terpisah)`) : t('thankyou.downloadVideo')}
                </span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="win-btn min-h-[44px] px-4 text-xs font-bold"
              >
                {t('thankyou.makeAgain')}
              </button>
            </div>
          </div>

          <div className="saweria-card flex-col sm:flex-row items-center sm:items-start rounded-[4px] border border-[#95bdee] bg-white p-3">
            {saweriaQrUrl && (
              <img
                src={saweriaQrUrl}
                alt="QR Code Trakteer Kandra Studio"
                width={116}
                height={116}
                className="saweria-qr shrink-0"
              />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-2 text-center sm:text-left">
              <h3 className="text-sm font-bold text-[#0a246a]">
                {t('thankyou.supportTitle')}
              </h3>
              <p className="text-xs leading-relaxed text-slate-700 break-words">
                Semua gaya video di Kandra Reels gratis tanpa watermark. Kalau fitur ini membantu karyamu, kamu bisa traktir kreator ({BRAND_INFO.creatorHandle}) lewat Trakteer secara sukarela, tanpa paksaan.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <a
                  href={TRAKTEER_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="win-btn btn-support min-h-[44px] flex-1 text-xs font-bold no-underline inline-flex items-center justify-center gap-1.5"
                >
                  <svg className="ico" aria-hidden="true">
                    <use href="#ico-trakteer" />
                  </svg>
                  <span>{t('thankyou.supportBtn')}</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="win-btn min-h-[44px] px-3.5 text-xs"
                >
                  {t('thankyou.later')}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
