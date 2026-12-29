import { useI18n } from '../hooks/useI18n.jsx';

export function ManualModal({ open, onClose, onSwitchWorkspace }) {
  const { lang, tr } = useI18n();
  if (!open) return null;

  return (
    <div
      id="manualModal"
      className="modal-backdrop atelier-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Teknis & Privasi Kandra Studio"
      onClick={(ev) => {
        if (ev.target === ev.currentTarget) onClose?.();
      }}
    >
      <div className="atelier-modal-shell atelier-manual-modal">
        <div className="atelier-modal-head">
          <div>
            <p className="atelier-eyebrow">02 / MANUAL, PIPELINE &amp; PRIVASI</p>
            <h2 className="atelier-modal-title">
              {tr('Panduan Atelier & Jaminan Privasi Lokal')}
            </h2>
          </div>
          <button
            type="button"
            className="atelier-btn atelier-btn-ghost"
            onClick={onClose}
            aria-label="Tutup panduan"
          >
            ✕
          </button>
        </div>

        <div className="atelier-manual-grid">
          <section className="atelier-manual-card">
            <h3>01. {tr('Mode Easy vs Mode Pro')}</h3>
            <p>
              {tr(
                'Mode Easy fokus pada 1 klik ROLL resep visual dan tombol aksi mengambang di bawah panggung. Mode Pro membuka panel parameter bernomor 01 sampai 06 di sisi kiri dan kanan untuk mengatur gestur udara, format strip, filter prosedural, serta kalender event.'
              )}
            </p>
          </section>

          <section className="atelier-manual-card">
            <h3>02. {tr('Inspeksi Visual & Shaders')}</h3>
            <p>
              {tr(
                'Gunakan Compare Source untuk memeriksa gambar kamera mentah sebelum diproses, dan aktifkan Edge Map untuk memvisualisasikan peta tepi gradien Sobel yang menggerakkan filter Contour Atlas, Delaunay Portrait, Cobalt Dither, dan Edge Blueprint.'
              )}
            </p>
          </section>

          <section className="atelier-manual-card">
            <h3>03. {tr('Gestur Udara & Pintasan Keyboard')}</h3>
            <ul>
              <li><code>Space</code>: {tr('Ambil foto / mulai hitung mundur')}</li>
              <li><code>L</code>: {tr('Kunci bingkai udara ◇ atau finalisasi sesi')}</li>
              <li><code>Z</code> / <code>Esc</code>: {tr('Batalkan bingkai udara terakhir')}</li>
              <li><code>F</code>: {tr('Ganti filter cepat')}</li>
              <li><code>1 - 6</code>: {tr('Fokus langsung ke slot foto tertentu')}</li>
            </ul>
          </section>

          <section className="atelier-manual-card is-highlight">
            <h3>04. {tr('Privasi 100% Lokal di Browser')}</h3>
            <p>
              {tr(
                'Seluruh pemrosesan kamera, deteksi tangan MediaPipe, filter prosedural, serta rendering Kandra Reels MP4/Carousel berjalan langsung di perangkat Anda tanpa mengunggah foto secara diam-diam. Foto hanya diunggah ke cloud sementara apabila Anda secara eksplisit menekan tombol Buat QR HP.'
              )}
            </p>
          </section>
        </div>

        <div className="atelier-manual-footer">
          <button
            type="button"
            className="atelier-btn atelier-btn-outline"
            onClick={() => {
              onClose?.();
              onSwitchWorkspace?.('xp');
            }}
          >
            {tr('Beralih ke Klasik XP OS')}
          </button>
          <button
            type="button"
            className="atelier-btn atelier-btn-primary"
            onClick={onClose}
          >
            {tr('Kembali ke Studio')}
          </button>
        </div>
      </div>
    </div>
  );
}
