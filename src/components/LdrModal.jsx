import { useEffect, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { DecryptedText } from './reactbits/DecryptedText.jsx';
import { Stepper } from './reactbits/Stepper.jsx';

const LDR_LAYOUT_OPTIONS = [
  { id: 'split-h', label: 'Split Kiri & Kanan (Gratis)' },
  { id: 'split-v', label: 'Split Atas & Bawah (Gratis)' },
  { id: 'pip', label: 'Picture in Picture (Gratis)' },
  { id: 'grid-2x2', label: 'Squad Grid 2×2 — 4 Orang ★ PRO' },
  { id: 'grid-3x2', label: 'Squad Grid 3×2 — 6 Orang ★ PRO' }
];

export function LdrModal({
  open,
  ldrState,
  isPro,
  onClose,
  onCreateRoom,
  onJoinRoom,
  onSetLayout,
  onStartSoloTest,
  onDisconnect
}) {
  const { tr } = useI18n();
  const [joinInput, setJoinInput] = useState(ldrState.prefillCode || '');
  const [copyFeedback, setCopyFeedback] = useState('');

  useEffect(() => {
    if (ldrState.prefillCode) {
      setJoinInput(ldrState.prefillCode);
    }
  }, [ldrState.prefillCode]);

  if (!open) return null;

  const activeStep = ldrState.isActive
    ? 2
    : ldrState.prefillCode || joinInput.length >= 4
      ? 1
      : 0;

  const handleCopyInvite = async () => {
    if (!ldrState.inviteUrl) return;
    try {
      await navigator.clipboard.writeText(ldrState.inviteUrl);
      setCopyFeedback('Link undangan berhasil disalin!');
      window.setTimeout(() => setCopyFeedback(''), 2500);
    } catch {
      setCopyFeedback('Salin link langsung dari kotak di sebelah.');
    }
  };

  return (
    <div id="ldrModal" className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Foto Bareng Jarak Jauh LDR">
      <div className="xp-window modal-window modal-ldr">
        <div className="xp-titlebar">
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-ldr" />
            </svg>
            <span className="titlebar-text">Foto Bareng LDR — Peer-to-Peer Live</span>
          </div>
          <button
            type="button"
            className="xp-ctrl-btn xp-ctrl-close"
            onClick={onClose}
            aria-label="Tutup mode foto bareng LDR"
          >
            <svg className="ico" aria-hidden="true">
              <use href="#ico-close" />
            </svg>
          </button>
        </div>

        <div className="modal-body flex flex-col gap-3">
          <Stepper
            steps={['Buat / Kode Room', 'Kamera Aktif', 'Foto Bareng']}
            currentStep={activeStep}
          />

          {/* Banner Khusus Deep Link ?room=KDR-XXXX */}
          {ldrState.autoInviteBanner && !ldrState.isActive && (
            <div className="rounded-[4px] border-2 border-[#15803d] bg-[#dcfce7] p-3 text-[#14532d]">
              <p className="text-xs font-bold">{ldrState.autoInviteBanner}</p>
              <button
                type="button"
                onClick={() => onJoinRoom(joinInput || ldrState.prefillCode)}
                className="xp-cta-primary mt-2 w-full"
              >
                Aktifkan Kamera &amp; Gabung Room {joinInput || ldrState.prefillCode}
              </button>
            </div>
          )}

          <div
            role="status"
            aria-live="polite"
            className="rounded-[3px] border border-[#95bdee] bg-[#0f172a] px-3 py-2 font-mono text-[11.5px] text-[#93c5fd]"
          >
            {ldrState.statusText}
          </div>

          <div className="ldr-grid">
            {/* Kolom Host */}
            <div className="ldr-card">
              <h3>A. Jadi Host (Buat Room Baru)</h3>
              <p className="tiny-text">
                Kapasitas saat ini: <strong>{isPro ? 'Hingga 6 Orang (Pro)' : '2 Orang (Gratis)'}</strong>
              </p>

              <button
                type="button"
                onClick={onCreateRoom}
                className="win-btn btn-ldr full-width"
              >
                {tr('Buat Room LDR Baru')}
              </button>

              {ldrState.roomCode && ldrState.role === 'host' && (
                <div className="mt-2 flex flex-col gap-2 rounded-[4px] border border-slate-300 bg-white p-2.5">
                  <div className="text-center font-mono text-base font-bold text-[#0a246a]">
                    Kode Room:{' '}
                    <DecryptedText text={ldrState.roomCode} revealKey={ldrState.roomCode} speed={25} />
                  </div>

                  {ldrState.inviteQrUrl && (
                    <img
                      src={ldrState.inviteQrUrl}
                      alt={`QR undangan room ${ldrState.roomCode}`}
                      className="mx-auto h-[136px] w-[136px] border border-slate-300 p-1"
                    />
                  )}

                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      readOnly
                      aria-label="Link undangan room LDR"
                      value={ldrState.inviteUrl}
                      className="win-input flex-1 text-[10px]"
                    />
                    <button type="button" onClick={handleCopyInvite} className="win-btn btn-primary">
                      {tr('Salin Link')}
                    </button>
                  </div>
                  {copyFeedback && <div className="text-[11px] font-bold text-green-800">{copyFeedback}</div>}
                </div>
              )}

              <label className="mt-2 flex flex-col gap-1 text-[11px] font-bold text-slate-800">
                Susunan Kamera Bareng:
                <select
                  className="win-input"
                  value={ldrState.layout}
                  onChange={(e) => onSetLayout(e.target.value)}
                >
                  {LDR_LAYOUT_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="mt-2 border-t border-slate-300 pt-2">
                <div className="tiny-text mb-1 font-bold text-slate-700">Coba Sendiri (Tanpa Teman):</div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => onStartSoloTest(2)} className="win-btn">
                    Simulasi 2 Cam
                  </button>
                  <button type="button" onClick={() => onStartSoloTest(4)} className="win-btn">
                    4 Cam ★
                  </button>
                  <button type="button" onClick={() => onStartSoloTest(6)} className="win-btn">
                    6 Cam ★
                  </button>
                </div>
              </div>
            </div>

            {/* Kolom Guest */}
            <div className="ldr-card">
              <h3>B. Gabung Room Teman</h3>
              <p className="tiny-text">
                Masukkan kode Room dari Host (contoh: <strong>KDR-XXXX</strong>), lalu izinkan akses kamera.
              </p>

              <label className="sr-only" htmlFor="ldrJoinCodeInput">
                Kode Room LDR
              </label>
              <input
                id="ldrJoinCodeInput"
                type="text"
                className="win-input w-full uppercase"
                placeholder="Contoh: KDR-7A9B"
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
              />

              <button
                type="button"
                onClick={() => onJoinRoom(joinInput)}
                className="win-btn btn-primary full-width"
              >
                {tr('Gabung ke Room Sekarang')}
              </button>

              {ldrState.isActive && (
                <button
                  type="button"
                  onClick={onDisconnect}
                  className="win-btn btn-danger full-width mt-2"
                >
                  {tr('Putuskan Koneksi LDR')}
                </button>
              )}

              <div className="mt-auto rounded-[3px] border border-slate-300 bg-slate-50 p-2 text-[10.5px] leading-relaxed text-slate-700">
                Video langsung terkirim Peer-to-Peer antar browser tanpa disimpan ke server mana pun.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
