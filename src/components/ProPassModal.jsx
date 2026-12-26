import { useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { FILTERS } from '../modules/filters.js';
import { PRINT_TEMPLATES, STRIP_TEMPLATES } from '../modules/renderer.js';
import { CountUp } from './reactbits/CountUp.jsx';
import { Stepper } from './reactbits/Stepper.jsx';

export function ProPassModal({
  proState,
  onClose,
  onOpenSaweria,
  onCheckPayment,
  onClaimCode,
  onClaimPromo
}) {
  const { tr } = useI18n();
  const [claimCode, setClaimCode] = useState('');
  const [promoCode, setPromoCode] = useState('');

  if (!proState.isOpen) return null;

  const isPro = proState.isPro;
  const activeStep = isPro ? 2 : proState.status ? 1 : 0;

  return (
    <div
      id="kandraProModalReact"
      className="fixed inset-0 z-[250] flex items-center justify-center bg-slate-950/80 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Kandra Studio Pro 24 Jam"
    >
      <div className="xp-window w-full max-w-[540px] max-h-[92dvh] flex flex-col">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-support" />
            </svg>
            <span className="titlebar-text">Kandra_Pro_Pass.exe — Aktivasi 24 Jam</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="xp-ctrl-btn xp-ctrl-close"
            aria-label="Tutup jendela Kandra Pro"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto bg-[#ece9d8] p-3.5 flex flex-col gap-3">
          <Stepper
            steps={['Salin & Traktir', 'Cek Status', 'Pro Aktif']}
            currentStep={activeStep}
          />

          {proState.reason && !isPro && (
            <div className="rounded-[4px] border border-amber-700 bg-amber-100 px-3 py-2 text-xs font-semibold text-amber-950">
              {proState.reason}
            </div>
          )}

          {isPro ? (
            <div className="rounded-[5px] border-2 border-[#15803d] bg-[#dcfce7] p-3.5 text-center flex flex-col gap-2 text-[#14532d]">
              <div className="font-mono text-sm font-bold">★ KANDRA PRO AKTIF (24 JAM)</div>
              <div className="text-xs font-semibold">{proState.remainingText}</div>
              <p className="text-[11px] leading-relaxed">
                Seluruh <CountUp to={STRIP_TEMPLATES.length} /> tema Strip, <CountUp to={126} /> stiker, Bingkai Kosongan Kustom, LDR Squad hingga{' '}
                <CountUp to={6} /> kamera, dan opsi hapus watermark siap digunakan.
              </p>
              <button type="button" onClick={onClose} className="xp-cta-primary mx-auto mt-1">
                {tr('Lanjut ke Studio')}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-1.5 rounded-[4px] border border-[#95bdee] bg-white p-2.5 text-[11px] font-semibold text-slate-800">
                <div>✓ LDR Squad 3–6 Kamera (Grid 2×2 &amp; 3×2)</div>
                <div>✓ 126 Stiker Vektor + Upload Stiker Foto</div>
                <div>✓ <strong>Bingkai Kosongan Kustom</strong> (warna, ukuran &amp; emote bebas)</div>
                <div>✓ Bebas Watermark ({FILTERS.length} Filter &amp; {PRINT_TEMPLATES.length} Bingkai GRATIS!)</div>
              </div>

              <div className="rounded-[4px] border border-[#003c9d] bg-white p-3 text-center">
                <div className="font-mono text-[10.5px] font-bold uppercase text-slate-600">
                  Kode Unik Sesi Anda (Tempel di Pesan Dukungan Trakteer)
                </div>
                <div className="mt-1 font-mono text-2xl font-extrabold tracking-widest text-[#0a246a]">
                  {proState.sessionCode}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={onOpenSaweria}
                  className="win-btn btn-support min-h-[44px] w-full whitespace-normal text-center leading-snug px-4 py-2.5 text-xs font-bold"
                >
                  ★ SALIN KODE &amp; TRAKTIR (MIN. RP5.000)
                </button>

                <button
                  type="button"
                  onClick={onCheckPayment}
                  className="win-btn btn-primary min-h-[42px] w-full text-xs"
                >
                  Cek Status Pembayaran Sekarang
                </button>
              </div>

              <div className="rounded-[3px] border border-slate-300 bg-[#f8fafc] px-2.5 py-1.5 text-[10.5px] text-slate-700">
                <strong>Privasi 100% Aman:</strong> Semua foto diproses lokal di perangkat Anda. Dukungan Trakteer terverifikasi otomatis lewat webhook kode sesi tanpa login akun.
              </div>

              {proState.status?.text && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`rounded-[3px] border px-3 py-2 text-center font-mono text-[11px] ${
                    proState.status.type === 'ok'
                      ? 'border-green-700 bg-green-50 text-green-900'
                      : proState.status.type === 'err'
                        ? 'border-red-700 bg-red-50 text-red-900'
                        : 'border-slate-600 bg-slate-900 text-sky-200'
                  }`}
                >
                  {proState.status.text}
                </div>
              )}

              <div className="flex flex-col gap-2">
                <details className="rounded-[4px] border border-[#7f9db9] bg-[#eef4ff]">
                  <summary className="cursor-pointer px-3 py-2 font-mono text-xs font-bold text-[#0f3a8a]">
                    Sudah pernah aktif? Masukkan kode KDR-XXXXXX
                  </summary>
                  <div className="flex gap-2 p-2.5 pt-0">
                    <input
                      type="text"
                      className="win-input flex-1 uppercase"
                      placeholder="KDR-XXXXXX"
                      value={claimCode}
                      onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                    />
                    <button
                      type="button"
                      onClick={() => onClaimCode(claimCode)}
                      className="win-btn btn-primary"
                    >
                      Aktifkan
                    </button>
                  </div>
                </details>

                <details className="rounded-[4px] border border-[#7f9db9] bg-[#eef4ff]">
                  <summary className="cursor-pointer px-3 py-2 font-mono text-xs font-bold text-[#0f3a8a]">
                    Punya kode promo VIP?
                  </summary>
                  <div className="flex gap-2 p-2.5 pt-0">
                    <input
                      type="text"
                      className="win-input flex-1 uppercase"
                      placeholder="KODE PROMO"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    />
                    <button
                      type="button"
                      onClick={() => onClaimPromo(promoCode)}
                      className="win-btn btn-ldr"
                    >
                      Klaim
                    </button>
                  </div>
                </details>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
