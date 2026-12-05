import { getApps, getApp, initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, onSnapshot } from 'firebase/firestore';

const SAWERIA_URL = 'https://saweria.co/Imammajid';
const SESSION_CODE_KEY = 'kandra_pro_session_code_v1';
const ACTIVE_PASS_KEY = 'kandra_pro_active_pass_v1';

const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env.VITE_FIREBASE_APP_ID || '').trim()
};

function getDb() {
  if (!firebaseConfig.apiKey || !firebaseConfig.projectId) return null;
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return getFirestore(app);
}

function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'KDR-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function formatRemaining(ms) {
  if (ms <= 0) return 'Habis';
  const totalMin = Math.ceil(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h > 0 ? `${h} jam ${m} menit` : `${m} menit`;
}

function injectProStyles() {
  if (document.getElementById('kandra-pro-styles')) return;
  const style = document.createElement('style');
  style.id = 'kandra-pro-styles';
  style.textContent = `
    .pro-backdrop {
      position: fixed; inset: 0; z-index: 150;
      background: rgba(8, 12, 22, 0.82);
      display: flex; align-items: center; justify-content: center;
      padding: 12px; backdrop-filter: blur(4px);
    }
    .pro-backdrop.hidden { display: none !important; }
    .pro-card {
      width: min(460px, 100%); max-height: 92dvh; overflow-y: auto;
      background: linear-gradient(180deg, #1b2234 0%, #101522 100%);
      color: #f8fafc; border: 2px solid #f59e0b; border-radius: 14px;
      padding: 18px; box-shadow: 0 18px 46px rgba(0,0,0,0.6);
      font-family: 'Tahoma', system-ui, sans-serif;
      display: flex; flex-direction: column; gap: 13px;
    }
    .pro-top {
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 10px 12px; border-radius: 10px;
      background: rgba(245, 158, 11, 0.14); border: 1px solid rgba(245, 158, 11, 0.45);
    }
    .pro-top-title { font-weight: 800; font-size: 14px; color: #fde68a; }
    .pro-top-sub { font-size: 11px; color: #cbd5e1; margin-top: 2px; }
    .pro-close {
      padding: 6px 12px; border-radius: 999px; border: 1px solid rgba(255,255,255,0.4);
      background: transparent; color: #fff; font-size: 11px; font-weight: 700; cursor: pointer;
    }
    .pro-eyebrow {
      font-family: 'Space Mono', monospace; font-size: 10.5px;
      letter-spacing: 1px; color: #fbbf24; font-weight: 700;
    }
    .pro-heading { font-size: 20px; font-weight: 800; line-height: 1.25; }
    .pro-desc { font-size: 12.5px; color: #cbd5e1; line-height: 1.5; }
    .pro-perks {
      padding-left: 18px; display: flex; flex-direction: column; gap: 6px;
      font-size: 12.5px; color: #f1f5f9; line-height: 1.45;
    }
    .pro-code-box {
      border: 1.5px dashed rgba(251, 191, 36, 0.65); border-radius: 10px;
      padding: 12px 14px; background: rgba(0, 0, 0, 0.32);
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
    }
    .pro-code-label { font-family: 'Space Mono', monospace; font-size: 11px; color: #cbd5e1; }
    .pro-code-val {
      font-family: 'Space Mono', monospace; font-size: 20px; font-weight: 800;
      letter-spacing: 2px; color: #a7f432;
    }
    .pro-steps {
      padding-left: 18px; display: flex; flex-direction: column; gap: 6px;
      font-size: 12px; color: #e2e8f0; line-height: 1.5;
    }
    .pro-cta {
      width: 100%; padding: 13px 14px; border: none; border-radius: 999px;
      background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
      color: #ffffff; font-family: 'Space Mono', monospace; font-size: 12px;
      font-weight: 800; cursor: pointer; text-align: center;
      box-shadow: 0 6px 20px rgba(234, 88, 12, 0.42);
    }
    .pro-cta:hover { filter: brightness(1.08); }
    .pro-status {
      font-family: 'Space Mono', monospace; font-size: 11px; text-align: center;
      padding: 8px 10px; border-radius: 8px;
      background: rgba(15, 23, 42, 0.85); color: #93c5fd;
    }
    .pro-status.ok { background: rgba(22, 101, 52, 0.45); color: #86efac; }
    .pro-status.err { background: rgba(153, 27, 27, 0.45); color: #fca5a5; }
    .pro-accordion {
      border-top: 1px solid rgba(255,255,255,0.12); padding-top: 10px;
      display: flex; flex-direction: column; gap: 8px;
    }
    .pro-details summary {
      cursor: pointer; font-size: 12px; color: #fde68a; font-weight: 700;
      padding: 4px 0;
    }
    .pro-inline-form {
      display: flex; gap: 6px; margin-top: 8px;
    }
    .pro-inline-form input {
      flex: 1; min-width: 0; padding: 8px 10px; border-radius: 6px;
      border: 1px solid #475569; background: #0f172a; color: #fff;
      font-family: 'Space Mono', monospace; font-size: 12px; text-transform: uppercase;
    }
    .pro-inline-form button, .pro-mini-btn {
      padding: 8px 12px; border-radius: 6px; border: 1px solid #fbbf24;
      background: #292524; color: #fde68a; font-family: 'Space Mono', monospace;
      font-size: 11px; font-weight: 700; cursor: pointer; white-space: nowrap;
    }
    .pro-active-banner {
      padding: 14px; border-radius: 10px; text-align: center;
      background: rgba(22, 163, 74, 0.2); border: 1.5px solid #4ade80;
      display: flex; flex-direction: column; gap: 6px;
    }
  `;
  document.head.appendChild(style);
}

export class ProManager {
  constructor({ onStatusChange } = {}) {
    this.onStatusChange = onStatusChange || (() => {});
    this.sessionCode = this._loadOrCreateSessionCode();
    this.activePass = this._loadStoredPass();
    this.unsubscribe = null;
    this.modalEl = null;
    this.contextReason = '';

    injectProStyles();
    this._mountModal();
    this.verifyStoredPass();
  }

  _loadOrCreateSessionCode() {
    try {
      const existing = localStorage.getItem(SESSION_CODE_KEY);
      if (existing && /^KDR-[A-Z0-9]{6}$/.test(existing)) return existing;
    } catch {
      // Abaikan
    }
    const next = generateSessionCode();
    try {
      localStorage.setItem(SESSION_CODE_KEY, next);
    } catch {
      // Abaikan
    }
    return next;
  }

  _loadStoredPass() {
    try {
      const raw = localStorage.getItem(ACTIVE_PASS_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && Number(parsed.expiresAtMs) > Date.now()) {
        return parsed;
      }
      localStorage.removeItem(ACTIVE_PASS_KEY);
    } catch {
      // Abaikan
    }
    return null;
  }

  _saveActivePass(pass) {
    this.activePass = pass;
    try {
      localStorage.setItem(ACTIVE_PASS_KEY, JSON.stringify(pass));
    } catch {
      // Abaikan
    }
    this._syncModalState();
    this.onStatusChange(this.isProActive(), pass);
  }

  isProActive() {
    if (!this.activePass) return false;
    if (Date.now() >= Number(this.activePass.expiresAtMs)) {
      this.activePass = null;
      try {
        localStorage.removeItem(ACTIVE_PASS_KEY);
      } catch {
        // Abaikan
      }
      this.onStatusChange(false, null);
      return false;
    }
    return true;
  }

  getRemainingText() {
    if (!this.isProActive()) return '';
    return formatRemaining(Number(this.activePass.expiresAtMs) - Date.now());
  }

  async verifyStoredPass() {
    if (!this.activePass || this.activePass.source === 'promo') return;
    await this.checkCodeOnce(this.activePass.code, true);
  }

  requirePro(reason = 'Fitur ini khusus pengguna Kandra Pro (24 Jam).') {
    if (this.isProActive()) return true;
    this.openModal(reason);
    return false;
  }

  openModal(reason = '') {
    this.contextReason = reason;
    this._syncModalState();
    this.modalEl.classList.remove('hidden');
    if (!this.isProActive()) {
      this._startRealtimeWatch(this.sessionCode);
    }
  }

  closeModal() {
    this.modalEl.classList.add('hidden');
    this._stopRealtimeWatch();
  }

  _stopRealtimeWatch() {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  _startRealtimeWatch(code) {
    this._stopRealtimeWatch();
    const db = getDb();
    if (!db) return;

    const ref = doc(db, 'pro_passes', code);
    this.unsubscribe = onSnapshot(
      ref,
      (snap) => {
        if (!snap.exists()) return;
        const d = snap.data();
        const expiresAtMs = Number(d.expiresAtMs || 0);
        if (d.active && expiresAtMs > Date.now()) {
          this._saveActivePass({
            code,
            expiresAtMs,
            donatorName: d.donatorName || 'Supporter',
            source: 'saweria'
          });
          this._setStatus('Pembayaran terdeteksi! Kandra Pro (24 Jam) otomatis AKTIF.', 'ok');
          this._stopRealtimeWatch();
        }
      },
      () => {
        // Diamkan error snapshot agar tombol cek manual tetap bisa dipakai
      }
    );
  }

  async checkCodeOnce(rawCode, silent = false) {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      if (!silent) this._setStatus('Masukkan kode terlebih dahulu (contoh: KDR-P4CT3F).', 'err');
      return false;
    }
    const db = getDb();
    if (!db) {
      if (!silent) this._setStatus('Firebase belum terhubung. Cek koneksi internet.', 'err');
      return false;
    }

    if (!silent) this._setStatus(`Memeriksa kode ${code}...`);
    try {
      const snap = await getDoc(doc(db, 'pro_passes', code));
      if (!snap.exists()) {
        if (!silent) {
          this._setStatus(
            `Kode ${code} belum aktif. Jika baru bayar di Saweria, tunggu 5 detik lalu cek lagi.`,
            'err'
          );
        }
        return false;
      }
      const d = snap.data();
      const expiresAtMs = Number(d.expiresAtMs || 0);
      if (!d.active || expiresAtMs <= Date.now()) {
        if (!silent) this._setStatus(`Masa aktif 24 jam kode ${code} sudah berakhir.`, 'err');
        return false;
      }

      this._saveActivePass({
        code,
        expiresAtMs,
        donatorName: d.donatorName || 'Supporter',
        source: 'saweria'
      });
      if (!silent) this._setStatus(`Berhasil! Kandra Pro aktif (${this.getRemainingText()}).`, 'ok');
      return true;
    } catch (err) {
      if (!silent) this._setStatus(`Gagal memeriksa kode: ${err.message}`, 'err');
      return false;
    }
  }

  async claimPromoCode(rawPromo) {
    const code = (rawPromo || '').trim().toUpperCase();
    if (!code) {
      this._setStatus('Masukkan kode promo terlebih dahulu.', 'err');
      return false;
    }
    const db = getDb();
    if (!db) {
      this._setStatus('Firebase belum terhubung.', 'err');
      return false;
    }

    this._setStatus(`Memeriksa kode promo ${code}...`);
    try {
      const snap = await getDoc(doc(db, 'promo_codes', code));
      if (!snap.exists()) {
        this._setStatus(`Kode promo "${code}" tidak ditemukan.`, 'err');
        return false;
      }
      const d = snap.data();
      if (!d.active) {
        this._setStatus(`Kode promo "${code}" sudah tidak aktif.`, 'err');
        return false;
      }
      if (d.expiresAtMs && Number(d.expiresAtMs) <= Date.now()) {
        this._setStatus(`Kode promo "${code}" sudah kedaluwarsa.`, 'err');
        return false;
      }
      const hours = Number(d.durationHours || 24);
      this._saveActivePass({
        code,
        expiresAtMs: Date.now() + hours * 60 * 60 * 1000,
        donatorName: 'Promo VIP',
        source: 'promo'
      });
      this._setStatus(`Promo ${code} aktif selama ${hours} jam!`, 'ok');
      return true;
    } catch (err) {
      this._setStatus(`Gagal memeriksa promo: ${err.message}`, 'err');
      return false;
    }
  }

  _setStatus(text, type = '') {
    const el = this.modalEl?.querySelector('#proStatusMsg');
    if (!el) return;
    el.textContent = text;
    el.className = `pro-status ${type}`;
    el.classList.remove('hidden');
  }

  _syncModalState() {
    if (!this.modalEl) return;
    const isPro = this.isProActive();
    const activeBox = this.modalEl.querySelector('#proActiveBox');
    const paySection = this.modalEl.querySelector('#proPaySection');
    const reasonEl = this.modalEl.querySelector('#proContextReason');

    this.modalEl.querySelector('#proCodeText').textContent = this.sessionCode;
    reasonEl.textContent =
      this.contextReason ||
      'Traktiranmu bantu Kandra Studio terus nambah stiker, bingkai, & server baru.';

    if (isPro) {
      activeBox.classList.remove('hidden');
      paySection.classList.add('hidden');
      this.modalEl.querySelector('#proActiveInfo').textContent =
        `Kode: ${this.activePass.code} • Sisa waktu: ${this.getRemainingText()}`;
    } else {
      activeBox.classList.add('hidden');
      paySection.classList.remove('hidden');
    }
  }

  _mountModal() {
    const wrap = document.createElement('div');
    wrap.id = 'kandraProModal';
    wrap.className = 'pro-backdrop hidden';
    wrap.innerHTML = `
      <div class="pro-card" role="dialog" aria-modal="true" aria-label="Kandra Studio Pro">
        <div class="pro-top">
          <div>
            <div class="pro-top-title">Kandra Studio Pro Pass (24 Jam)</div>
            <div class="pro-top-sub">LDR hingga 6 orang • Stiker • Bingkai & Filter Pro • Tanpa Watermark</div>
          </div>
          <button type="button" class="pro-close" id="btnCloseProModal">TUTUP</button>
        </div>

        <div id="proActiveBox" class="pro-active-banner hidden">
          <div style="font-weight:800; color:#86efac; font-size:15px;">★ KANDRA PRO AKTIF</div>
          <div id="proActiveInfo" style="font-family:'Space Mono',monospace; font-size:11.5px; color:#e2e8f0;"></div>
          <div style="font-size:11.5px; color:#cbd5e1;">Semua fitur Pro termasuk Host LDR 6 Orang siap digunakan!</div>
        </div>

        <div id="proPaySection" style="display:flex; flex-direction:column; gap:12px;">
          <div class="pro-eyebrow">✦ KANDRA STUDIO • PRO 24 JAM</div>
          <div class="pro-heading">Dukung Kandra Studio, dapat Pro 24 Jam</div>
          <p id="proContextReason" class="pro-desc"></p>

          <ul class="pro-perks">
            <li><strong>Buat Room LDR hingga 6 Orang</strong> (teman yang diundang tetap gratis)</li>
            <li><strong>Hapus / kustom Watermark</strong> pada hasil foto HD</li>
            <li><strong>Koleksi Stiker & Ornamen lengkap</strong> (pita, bunga, Y2K, couple, foto mini)</li>
            <li><strong>Semua Filter Retro & Bingkai Eksklusif</strong> tanpa batas</li>
          </ul>

          <div class="pro-code-box">
            <span class="pro-code-label">KODE KAMU</span>
            <span class="pro-code-val" id="proCodeText">KDR-XXXXXX</span>
          </div>

          <ol class="pro-steps">
            <li>Tekan tombol di bawah — kode otomatis disalin & halaman <strong>Saweria</strong> terbuka.</li>
            <li><strong>Tempel (Paste)</strong> kode <code>${this.sessionCode}</code> di kolom <strong>Pesan</strong> Saweria, lalu bayar minimal <strong>Rp5.000</strong>.</li>
            <li>Kembali ke halaman ini — <strong>Kandra Pro (24 Jam)</strong> terbuka otomatis dalam beberapa detik.</li>
          </ol>

          <button type="button" class="pro-cta" id="btnOpenSaweriaPro">
            SALIN KODE & DUKUNG DI SAWERIA (MIN. RP5.000)
          </button>

          <div id="proStatusMsg" class="pro-status hidden"></div>

          <div class="pro-accordion">
            <details class="pro-details">
              <summary>Sudah punya kode?</summary>
              <div class="pro-inline-form">
                <input id="inputClaimCode" type="text" placeholder="KDR-XXXXXX" maxlength="12" />
                <button type="button" id="btnClaimCode">Aktifkan</button>
              </div>
            </details>

            <details class="pro-details">
              <summary>Punya kode promo?</summary>
              <div class="pro-inline-form">
                <input id="inputPromoCode" type="text" placeholder="Kode promo..." maxlength="24" />
                <button type="button" id="btnClaimPromo">Klaim</button>
              </div>
            </details>

            <details class="pro-details">
              <summary>Sudah bayar tapi belum terbuka?</summary>
              <div style="margin-top:8px; display:flex; flex-direction:column; gap:8px; font-size:11.5px; color:#cbd5e1;">
                <span>Pastikan nominal minimal Rp5.000 dan kode <strong>${this.sessionCode}</strong> tertulis di kolom Pesan Saweria.</span>
                <button type="button" class="pro-mini-btn" id="btnRecheckPayment">
                  Cek Ulang Status Pembayaran
                </button>
              </div>
            </details>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    this.modalEl = wrap;

    wrap.querySelector('#btnCloseProModal').addEventListener('click', () => this.closeModal());
    wrap.addEventListener('click', (ev) => {
      if (ev.target === wrap) this.closeModal();
    });

    wrap.querySelector('#btnOpenSaweriaPro').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(this.sessionCode);
        this._setStatus(
          `Kode ${this.sessionCode} tersalin! Tempel di kolom Pesan Saweria & bayar min. Rp5.000.`,
          'ok'
        );
      } catch {
        this._setStatus(
          `Ketik kode ${this.sessionCode} di kolom Pesan Saweria & bayar min. Rp5.000.`
        );
      }
      this._startRealtimeWatch(this.sessionCode);
      window.open(SAWERIA_URL, '_blank', 'noopener');
    });

    wrap.querySelector('#btnClaimCode').addEventListener('click', () => {
      const val = wrap.querySelector('#inputClaimCode').value;
      this.checkCodeOnce(val);
    });

    wrap.querySelector('#btnClaimPromo').addEventListener('click', () => {
      const val = wrap.querySelector('#inputPromoCode').value;
      this.claimPromoCode(val);
    });

    wrap.querySelector('#btnRecheckPayment').addEventListener('click', () => {
      this.checkCodeOnce(this.sessionCode);
    });
  }
}