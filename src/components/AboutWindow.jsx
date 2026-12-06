import { BRAND_INFO } from '../modules/config.js';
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
  if (!winState.open || winState.minimized) return null;

  return (
    <section
      id="winAbout"
      className="xp-window win-about"
      style={{ zIndex: winState.z }}
      onMouseDown={onFocus}
      aria-label="Tentang Kandra Studio"
    >
      <div className="xp-titlebar">
        <div className="titlebar-left">
          <svg className="ico" aria-hidden="true">
            <use href="#ico-notepad" />
          </svg>
          <span className="titlebar-text">Tentang_Kandra.txt - Notepad</span>
        </div>
        <div className="titlebar-controls">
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
          <div className="about-hero-badge">{BRAND_INFO.personalBadge}</div>
          <h1>Kandra Studio XP: Retro Gesture Photobooth</h1>
          <p>
            Photobooth bergaya Windows XP langsung di browser. Bisa foto pakai gestur tangan tanpa sentuh layar,
            pilih 14 desain bingkai unik &amp; 16 tema Foto Strip, hingga foto bareng jarak jauh (LDR) real-time.
          </p>
        </div>

        <h2 className="font-mono text-xs font-bold uppercase tracking-wide text-[#0a246a]">
          Cara Pakai dalam 3 Langkah
        </h2>

        <div className="about-grid">
          <div className="about-card flex flex-col gap-1.5">
            <span className="inline-block w-fit rounded bg-[#e0ebff] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0f3a8a]">
              LANGKAH 01
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">Buat Bingkai Tangan / Mouse</h3>
            <p className="text-[12px] leading-relaxed text-slate-700">
              Arahkan kedua tangan membentuk wajik (◇) atau cukup seret mouse di layar kamera untuk membuat bingkai foto.
            </p>
          </div>

          <div className="about-card flex flex-col gap-1.5">
            <span className="inline-block w-fit rounded bg-[#e0ebff] px-2 py-0.5 font-mono text-[10px] font-bold text-[#0f3a8a]">
              LANGKAH 02
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">Pilih Filter &amp; Desain Bingkai</h3>
            <p className="text-[12px] leading-relaxed text-slate-700">
              Pilih dari <CountUp to={18} /> filter Y2K/VHS/Digicam dan lihat langsung pratinjau visual 14 bingkai &amp; 16 tema Photo Strip.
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
              FITUR LDR
            </span>
            <h3 className="text-[13px] font-bold text-slate-900">Foto Bareng Jarak Jauh</h3>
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
            <span>Buka Kandra Photobooth Sekarang</span>
          </button>

          <button
            type="button"
            className="win-btn btn-ldr sm:col-span-2 min-h-[42px]"
            onClick={onOpenLdr}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <span>Foto Bareng LDR</span>
          </button>

          <button
            type="button"
            className="win-btn sm:col-span-2 min-h-[38px]"
            onClick={onOpenComments}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-comment" />
            </svg>
            <span>Buku Tamu</span>
          </button>

          <button
            type="button"
            className="win-btn btn-support sm:col-span-2 min-h-[38px]"
            onClick={onOpenPro}
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span>Kandra Pro</span>
          </button>

          <button
            type="button"
            className="win-btn sm:col-span-2 min-h-[38px]"
            onClick={onOpenSupport}
          >
            Traktir Kopi
          </button>
        </div>
      </div>
    </section>
  );
}
