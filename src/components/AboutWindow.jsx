import { useI18n } from '../hooks/useI18n.jsx';
import { useWindowDrag } from '../hooks/useWindowDrag.js';
import { BRAND_INFO } from '../modules/config.js';
import { FILTERS } from '../modules/filters.js';
import { PRINT_TEMPLATES, STRIP_TEMPLATES } from '../modules/renderer.js';
import { CountUp } from './reactbits/CountUp.jsx';

export function AboutWindow({
  winState,
  onFocus,
  onMinimize,
  onClose,
  onLaunchBooth,
  onOpenComments,
  onOpenLdr,
  onOpenPro,
  onOpenSupport
}) {
  const { t, tr } = useI18n();
  const { windowRef, dragStyle, handleTitlebarPointerDown } = useWindowDrag({ onFocus });
  if (!winState.open || winState.minimized) return null;

  return (
    <section
      id="winAbout"
      ref={windowRef}
      className="xp-window win-about"
      style={{ zIndex: winState.z, ...dragStyle }}
      onMouseDown={onFocus}
      aria-label="Tentang Kandra Studio"
    >
      <div className="xp-titlebar" onPointerDown={handleTitlebarPointerDown}>
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-notepad" />
          </svg>
          <span className="titlebar-text">Tentang_Kandra.txt - Notepad</span>
        </div>
        <div
          className="titlebar-controls"
          onPointerDown={(e) => e.stopPropagation()}
          onMouseDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="xp-ctrl-btn"
            onClick={onMinimize}
            title="Minimize"
            aria-label="Perkecil Tentang Kandra"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-min" />
            </svg>
          </button>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            title="Tutup"
            aria-label="Tutup Tentang Kandra"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>
      </div>

      <div className="about-body">
        <div className="about-hero">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <span className="about-hero-badge mb-0">{BRAND_INFO.personalBadge}</span>
            <a
              href={BRAND_INFO.creatorInstagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-[3px] border border-white/40 bg-white/15 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white transition-colors hover:bg-white/25"
            >
              IG: {BRAND_INFO.creatorHandle} ↗
            </a>
          </div>
          <h1>Kandra Studio XP: Retro Gesture Photobooth</h1>
          <p>
            Photobooth bergaya Windows XP langsung di browser, dirancang &amp; dibuat oleh{' '}
            <a
              href={BRAND_INFO.creatorInstagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold underline decoration-[#a7f432] underline-offset-2 text-white"
            >
              {BRAND_INFO.creatorHandle}
            </a>
            . Bisa foto pakai gestur tangan offline, pilih {PRINT_TEMPLATES.length} bingkai unik &amp;{' '}
            {STRIP_TEMPLATES.length} tema Foto Strip, hingga foto bareng LDR real-time.
          </p>
        </div>

        <h2 className="font-mono text-xs font-bold uppercase tracking-wide text-[#0a246a]">
          {tr('Cara Pakai dalam 3 Langkah')}
        </h2>

        <div className="about-grid">
          <div className="about-card flex flex-col gap-1.5">
            <span className="inline-block w-fit rounded bg-[#e0ebff] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0f3a8a]">
              01
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">{tr('Kontrol Gestur & Mouse')}</h3>
            <p className="text-[12px] leading-relaxed text-slate-700">
              Di Mode Bingkai Live &amp; Foto Strip: bentuk wajik (◇) atau seret di slot buat bingkai udara, jepit jari (🤏) ganti filter, &amp; tahan telapak tangan (🖐️) untuk foto.
            </p>
          </div>

          <div className="about-card flex flex-col gap-1.5">
            <span className="inline-block w-fit rounded bg-[#e0ebff] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0f3a8a]">
              02
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">{tr('Pilih Filter & Desain Bingkai')}</h3>
            <p className="text-[12px] leading-relaxed text-slate-700">
              Pilih dari <CountUp to={FILTERS.length} /> filter Y2K/VHS/Digicam dan lihat langsung pratinjau visual{' '}
              {PRINT_TEMPLATES.length} bingkai &amp; {STRIP_TEMPLATES.length} tema Photo Strip.
            </p>
          </div>

          <div className="about-card flex flex-col gap-1.5">
            <span className="inline-block w-fit rounded bg-[#e0ebff] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0f3a8a]">
              LANGKAH 03
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">Pose &amp; Hias <CountUp to={126} /> Stiker</h3>
            <p className="text-[12px] leading-relaxed text-slate-700">
              Jepret foto, hias di Sticker Studio dengan 126 ilustrasi vektor, lalu unduh PNG, cetak 4R, atau scan QR ke HP.
            </p>
          </div>

          <div className="about-card flex flex-col gap-1.5">
            <span className="inline-block w-fit rounded bg-[#ccfbf1] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0f766e]">
              LDR
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">{tr('Foto Bareng Jarak Jauh')}</h3>
            <p className="text-[12px] leading-relaxed text-slate-700">
              Bagikan kode atau link room ke teman (2 orang gratis, hingga 6 orang di Kandra Pro) dalam 1 frame live P2P.
            </p>
          </div>
        </div>

        <div className="rounded-[4px] border border-[#95bdee] bg-[#eef4ff] px-3 py-2 text-[11.5px] leading-relaxed text-[#0f172a]">
          <strong>Jaminan Privasi 100% Lokal:</strong> Deteksi gestur MediaPipe &amp; penyusunan foto diproses langsung di browser Anda (tidak pernah disimpan ke server).
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-6">
          <button
            type="button"
            className="xp-cta-primary sm:col-span-4 min-h-[42px]"
            onClick={onLaunchBooth}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-kandra-mark" />
            </svg>
            <span>{tr('Buka Kandra Photobooth Sekarang')}</span>
          </button>

          <button
            type="button"
            className="win-btn btn-ldr sm:col-span-2 min-h-[42px]"
            onClick={onOpenLdr}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <span>{t('booth.ldr')}</span>
          </button>

          <button
            type="button"
            className="win-btn sm:col-span-2 min-h-[38px]"
            onClick={onOpenComments}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-comment" />
            </svg>
            <span>{t('desktop.guestbook')}</span>
          </button>

          <button
            type="button"
            className="win-btn btn-support sm:col-span-2 min-h-[38px]"
            onClick={onOpenPro}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span>{t('desktop.pro')}</span>
          </button>

          <button
            type="button"
            className="win-btn sm:col-span-2 min-h-[38px]"
            onClick={onOpenSupport}
          >
            {tr('Traktir Kopi')}
          </button>
        </div>
      </div>
    </section>
  );
}
