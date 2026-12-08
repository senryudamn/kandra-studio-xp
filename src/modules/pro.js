import { getApps, getApp, initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, onSnapshot } from 'firebase/firestore';

export const TRAKTEER_URL = 'https://trakteer.id/kandrastudioxp';
export const TRAKTEER_TIP_URL = 'https://trakteer.id/kandrastudioxp/tip';
export const SAWERIA_URL = TRAKTEER_URL;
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
  const existing = document.getElementById('kandra-pro-styles');
  if (existing) existing.remove();

  const style = document.createElement('style');
  style.id = 'kandra-pro-styles';
  style.textContent = `
    .pro-xp-backdrop {
      position: fixed;
      inset: 0;
      z-index: 150;
      background: rgba(8, 12, 18, 0.78);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 12px;
    }
    .pro-xp-backdrop.hidden {
      display: none !important;
    }
    .pro-xp-window {
      width: min(500px, 100%);
      max-height: 92dvh;
    }
    .pro-xp-body {
      padding: 14px;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      background: #f9f7ef;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .pro-xp-hero {
      background: linear-gradient(135deg, #0b2459 0%, #1c4ea8 100%);
      color: #ffffff;
      padding: 14px;
      border-radius: 4px;
      border: 1px solid #081b44;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .pro-xp-badge {
      align-self: flex-start;
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 10px;
      font-weight: 700;
      color: #0b192c;
      background: #a7f432;
      padding: 2px 8px;
    }
    .pro-xp-hero h2 {
      font-family: 'Trebuchet MS', var(--font-ui, Tahoma, sans-serif);
      font-size: 19px;
      line-height: 1.25;
      color: #ffffff;
    }
    .pro-xp-hero p {
      font-size: 12px;
      line-height: 1.5;
      color: #e2ecff;
    }
    .pro-xp-card {
      background: #ffffff;
      border: 1px solid #c5c1b0;
      border-radius: 4px;
      padding: 11px 12px;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .pro-xp-card-title {
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 11px;
      font-weight: 700;
      color: #0a246a;
      border-bottom: 1px solid #e5e1d0;
      padding-bottom: 5px;
    }
    .pro-xp-perks {
      padding-left: 17px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 12px;
      line-height: 1.48;
      color: #242b35;
    }
    .pro-xp-code-box {
      background: #111827;
      border: 2px inset #7f9db9;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .pro-xp-code-meta {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }
    .pro-xp-code-label {
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 10px;
      color: #93c5fd;
      letter-spacing: 0.5px;
    }
    .pro-xp-code-val {
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 19px;
      font-weight: 700;
      letter-spacing: 1.8px;
      color: #a7f432;
      user-select: text;
    }
    .pro-xp-steps {
      padding-left: 18px;
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 12px;
      line-height: 1.5;
      color: #2c3440;
    }
    .pro-xp-steps code {
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 11px;
      background: #e0ecff;
      color: #0a246a;
      padding: 1px 5px;
      border: 1px solid #93c5fd;
      border-radius: 2px;
      font-weight: 700;
    }
    .pro-xp-cta {
      width: 100%;
      padding: 10px 14px;
      border-radius: 4px;
      border: 1px solid #b45309;
      background: linear-gradient(180deg, #fcd34d 0%, #f59e0b 68%, #d97706 100%);
      color: #1c1917;
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 11.5px;
      font-weight: 700;
      cursor: pointer;
      box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.55), 0 2px 5px rgba(0, 0, 0, 0.22);
    }
    .pro-xp-cta:hover {
      filter: brightness(1.07);
    }
    .pro-xp-cta:active {
      filter: brightness(0.96);
    }
    .pro-xp-status {
      padding: 8px 10px;
      border: 2px inset #9a9a9a;
      background: #0f172a;
      color: #93c5fd;
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 11px;
      line-height: 1.45;
      text-align: center;
    }
    .pro-xp-status.ok {
      background: #ecfdf5;
      border-color: #16a34a;
      color: #166534;
    }
    .pro-xp-status.err {
      background: #fef2f2;
      border-color: #dc2626;
      color: #991b1b;
    }
    .pro-xp-accordion {
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .pro-xp-details {
      background: #d6dff7;
      border: 1px solid #7f9db9;
      border-radius: 5px 5px 2px 2px;
      overflow: hidden;
    }
    .pro-xp-details summary {
      background: linear-gradient(90deg, #ffffff 0%, #c6d3f7 100%);
      color: #0f3a8a;
      font-size: 12px;
      font-weight: 700;
      padding: 7px 10px;
      cursor: pointer;
      list-style: none;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .pro-xp-details summary::-webkit-details-marker {
      display: none;
    }
    .pro-xp-details summary::after {
      content: '▾';
      font-size: 12px;
      color: #0f3a8a;
      transition: transform 0.15s ease;
    }
    .pro-xp-details[open] summary::after {
      transform: rotate(180deg);
    }
    .pro-xp-details-body {
      padding: 9px 10px;
      background: #eef3ff;
      border-top: 1px solid #b5c7ee;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .pro-xp-inline-form {
      display: flex;
      gap: 6px;
      align-items: stretch;
    }
    .pro-xp-inline-form .win-input {
      flex: 1;
      min-width: 0;
      text-transform: uppercase;
      user-select: text;
    }
    .pro-xp-active-banner {
      background: #ecfdf5;
      border: 2px solid #22c55e;
      border-radius: 4px;
      padding: 14px;
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 7px;
    }
    .pro-xp-active-title {
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 15px;
      font-weight: 700;
      color: #15803d;
    }
    .pro-xp-active-info {
      font-family: var(--font-mono, 'Space Mono', monospace);
      font-size: 11.5px;
      color: #0f172a;
      background: #ffffff;
      border: 1px solid #bbf7d0;
      padding: 6px 8px;
      user-select: text;
    }
    @media (max-width: 600px) {
      .pro-xp-backdrop {
        padding: 8px;
      }
      .pro-xp-body {
        padding: 10px;
        gap: 10px;
      }
      .pro-xp-code-val {
        font-size: 16px;
      }
      .pro-xp-window .os-statusbar span:last-child {
        display: none;
      }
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
    this.modalHandler = null;
    this.contextReason = '';
    this.lastStatus = null;

    this.verifyStoredPass();
  }

  setModalHandler(handler) {
    this.modalHandler = handler;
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
      const code = typeof parsed?.code === 'string' ? parsed.code.trim().toUpperCase() : '';
      const expiresAtMs = Number(parsed?.expiresAtMs || 0);
      if (code && Number.isFinite(expiresAtMs) && expiresAtMs > Date.now()) {
        return { ...parsed, code, expiresAtMs };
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

  _clearActivePass() {
    this.activePass = null;
    try {
      localStorage.removeItem(ACTIVE_PASS_KEY);
    } catch {
      // Abaikan
    }
    this._syncModalState();
    this.onStatusChange(false, null);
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
    if (!this.activePass) return;
    const db = getDb();
    if (!db) return;

    const code = String(this.activePass.code || '').trim().toUpperCase();
    if (!code) {
      this._clearActivePass();
      return;
    }

    try {
      if (this.activePass.source === 'promo') {
        const snap = await getDoc(doc(db, 'promo_codes', code));
        if (!snap.exists()) {
          this._clearActivePass();
          return;
        }
        const d = snap.data();
        const promoExpired = d.expiresAtMs && Number(d.expiresAtMs) <= Date.now();
        if (!d.active || promoExpired) {
          this._clearActivePass();
          return;
        }
        let maxAllowedMs = Date.now() + Number(d.durationHours || 24) * 60 * 60 * 1000;
        if (d.expiresAtMs) {
          maxAllowedMs = Math.min(maxAllowedMs, Number(d.expiresAtMs));
        }
        if (Number(this.activePass.expiresAtMs) > maxAllowedMs) {
          this._saveActivePass({ ...this.activePass, expiresAtMs: maxAllowedMs });
        }
        return;
      }

      const snap = await getDoc(doc(db, 'pro_passes', code));
      if (!snap.exists()) {
        this._clearActivePass();
        return;
      }
      const d = snap.data();
      const serverExpires = Number(d.expiresAtMs || 0);
      if (!d.active || serverExpires <= Date.now()) {
        this._clearActivePass();
        return;
      }
      if (serverExpires !== Number(this.activePass.expiresAtMs)) {
        this._saveActivePass({
          code,
          expiresAtMs: serverExpires,
          donatorName: d.donatorName || 'Supporter',
          source: 'trakteer'
        });
      }
    } catch {
      // Jika sedang error jaringan sesaat, jangan langsung mencabut pass yang sah
    }
  }

  requirePro(reason = 'Fitur ini khusus pengguna Kandra Pro (24 Jam).') {
    if (this.isProActive()) return true;
    this.openModal(reason);
    return false;
  }

  openModal(reason = '') {
    this.contextReason = reason;
    this._syncModalState();
    if (this.modalHandler?.onOpen) {
      this.modalHandler.onOpen({
        reason: this.contextReason,
        sessionCode: this.sessionCode,
        isPro: this.isProActive(),
        activePass: this.activePass,
        remainingText: this.getRemainingText()
      });
    } else {
      if (!this.modalEl) {
        injectProStyles();
        this._mountModal();
        this._syncModalState();
      }
      this.modalEl.classList.remove('hidden');
    }
    if (this.isProActive()) {
      this.verifyStoredPass();
    } else {
      this._startRealtimeWatch(this.sessionCode);
    }
  }

  closeModal() {
    this.modalEl?.classList.add('hidden');
    this.modalHandler?.onClose?.();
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
            source: 'trakteer'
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
            `Kode ${code} belum aktif. Jika baru traktir di Trakteer, tunggu 5 detik lalu cek lagi.`,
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
        source: 'trakteer'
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
      let expiresAtMs = Date.now() + hours * 60 * 60 * 1000;
      if (d.expiresAtMs) {
        expiresAtMs = Math.min(expiresAtMs, Number(d.expiresAtMs));
      }
      this._saveActivePass({
        code,
        expiresAtMs,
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
    this.lastStatus = { text, type };
    this.modalHandler?.onStatus?.(this.lastStatus);
    const el = this.modalEl?.querySelector('#proStatusMsg');
    if (!el) return;
    el.textContent = text;
    el.className = `pro-xp-status ${type}`;
    el.classList.remove('hidden');
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  _syncModalState() {
    this.modalHandler?.onSync?.({
      reason: this.contextReason,
      sessionCode: this.sessionCode,
      isPro: this.isProActive(),
      activePass: this.activePass,
      remainingText: this.getRemainingText()
    });
    if (!this.modalEl) return;
    const isPro = this.isProActive();
    const activeBox = this.modalEl.querySelector('#proActiveBox');
    const paySection = this.modalEl.querySelector('#proPaySection');
    const reasonEl = this.modalEl.querySelector('#proContextReason');

    this.modalEl.querySelector('#proCodeText').textContent = this.sessionCode;
    this.modalEl.querySelectorAll('[data-pro-code-mirror]').forEach((node) => {
      node.textContent = this.sessionCode;
    });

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
    const existing = document.getElementById('kandraProModal');
    if (existing) existing.remove();

    const wrap = document.createElement('div');
    wrap.id = 'kandraProModal';
    wrap.className = 'pro-xp-backdrop hidden';
    wrap.innerHTML = `
      <div class="xp-window pro-xp-window" role="dialog" aria-modal="true" aria-label="Kandra Studio Pro">
        <div class="xp-titlebar">
          <div class="titlebar-left">
            <span class="titlebar-text">★ Kandra_Pro_Pass.exe — Aktivasi 24 Jam</span>
          </div>
          <div class="titlebar-controls">
            <button type="button" class="xp-ctrl-btn xp-ctrl-close" id="btnCloseProModal" title="Tutup" aria-label="Tutup jendela Kandra Pro">×</button>
          </div>
        </div>

        <div class="pro-xp-body">
          <div id="proActiveBox" class="pro-xp-active-banner hidden">
            <div class="pro-xp-active-title">★ KANDRA PRO AKTIF (24 JAM)</div>
            <div id="proActiveInfo" class="pro-xp-active-info"></div>
            <div class="tiny-text">Semua fitur Pro termasuk LDR Squad 3–6 Orang (Grid 2×2 &amp; 3×2), 18 Filter, 126+ Stiker, 8 Bingkai, 16 Latar, dan Hapus Watermark siap dipakai!</div>
            <button type="button" class="win-btn btn-primary" id="btnDoneProModal">Lanjut ke Kandra Studio</button>
          </div>

          <div id="proPaySection" style="display:flex; flex-direction:column; gap:11px;">
            <div class="pro-xp-hero">
              <span class="pro-xp-badge">KANDRA STUDIO • PRO PASS 24 JAM</span>
              <h2>Dukung Kandra Studio, dapat Pro 24 Jam</h2>
              <p id="proContextReason"></p>
            </div>

            <div class="pro-xp-card">
              <div class="pro-xp-card-title">FITUR YANG TERBUKA DI MODE PRO</div>
              <ul class="pro-xp-perks">
                <li><strong>LDR Squad 3–6 Orang + Grid 2×2 &amp; 3×2</strong> (LDR berdua tetap GRATIS!)</li>
                <li><strong>Hapus / kustom Watermark</strong> &amp; teks judul pada hasil foto HD</li>
                <li><strong>126+ Stiker &amp; Ornamen lengkap</strong> (pita, bunga, Y2K, couple, foto mini pasangan)</li>
                <li><strong>Bingkai Kosongan Kustom</strong> (atur ukuran, warna, slot &amp; emote bebas — 18 Filter &amp; 24 Bingkai Preset GRATIS!)</li>
              </ul>
            </div>

            <div class="pro-xp-code-box">
              <div class="pro-xp-code-meta">
                <span class="pro-xp-code-label">KODE AKTIVASI KAMU</span>
                <span class="pro-xp-code-val" id="proCodeText">KDR-XXXXXX</span>
              </div>
              <button type="button" class="win-btn" id="btnCopySessionCode">Salin Kode</button>
            </div>

            <div class="pro-xp-card">
              <div class="pro-xp-card-title">CARA AKTIVASI OTOMATIS VIA TRAKTEER</div>
              <ol class="pro-xp-steps">
                <li>Klik tombol di bawah — kode otomatis disalin &amp; halaman <strong>Trakteer</strong> terbuka.</li>
                <li><strong>Tempel (Paste)</strong> kode <code data-pro-code-mirror></code> di kolom <strong>Pesan Dukungan</strong> Trakteer, lalu bayar minimal <strong>Rp5.000</strong>.</li>
                <li>Kembali ke jendela ini — <strong>Kandra Pro (24 Jam)</strong> aktif otomatis dalam 2–5 detik.</li>
              </ol>
            </div>

            <button type="button" class="pro-xp-cta" id="btnOpenSaweriaPro">
              ★ SALIN KODE &amp; BUKA TRAKTEER (MIN. RP5.000)
            </button>

            <button type="button" class="win-btn full-width" id="btnRecheckPayment" style="min-height: 36px; font-weight: 700;">
              Cek Status Pembayaran
            </button>

            <div class="tiny-text" style="color: #334155;">
              Privasi aman: foto &amp; video diproses lokal di browser Anda, tidak pernah diunggah ke server kami.
            </div>

            <div id="proStatusMsg" class="pro-xp-status hidden"></div>

            <div class="pro-xp-accordion">
              <details class="pro-xp-details">
                <summary>Sudah punya kode?</summary>
                <div class="pro-xp-details-body">
                  <div class="tiny-text">Masukkan kode <strong>KDR-XXXXXX</strong> yang sudah kamu aktifkan sebelumnya.</div>
                  <div class="pro-xp-inline-form">
                    <input id="inputClaimCode" class="win-input" type="text" placeholder="KDR-XXXXXX" maxlength="12" />
                    <button type="button" class="win-btn btn-primary" id="btnClaimCode">Aktifkan</button>
                  </div>
                </div>
              </details>

              <details class="pro-xp-details">
                <summary>Punya kode promo?</summary>
                <div class="pro-xp-details-body">
                  <div class="tiny-text">Punya kode promo VIP dari Kandra Studio? Klaim di sini.</div>
                  <div class="pro-xp-inline-form">
                    <input id="inputPromoCode" class="win-input" type="text" placeholder="KODE PROMO..." maxlength="24" />
                    <button type="button" class="win-btn btn-ldr" id="btnClaimPromo">Klaim</button>
                  </div>
                </div>
              </details>

              <details class="pro-xp-details">
                <summary>Sudah bayar tapi belum terbuka?</summary>
                <div class="pro-xp-details-body">
                  <span class="tiny-text">
                    Pastikan nominal minimal <strong>Rp5.000</strong> dan kode <strong data-pro-code-mirror></strong> tertulis di kolom Pesan Dukungan Trakteer, lalu klik tombol <strong>Cek Status Pembayaran</strong> di atas.
                  </span>
                </div>
              </details>
            </div>
          </div>
        </div>

        <div class="os-statusbar">
          <span>Trakteer Auto-Unlock • Min. Rp5.000</span>
          <span>Masa Aktif: 24 Jam</span>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    this.modalEl = wrap;

    wrap.querySelector('#btnCloseProModal').addEventListener('click', () => this.closeModal());
    wrap.querySelector('#btnDoneProModal').addEventListener('click', () => this.closeModal());
    wrap.addEventListener('click', (ev) => {
      if (ev.target === wrap) this.closeModal();
    });

    wrap.querySelector('#btnCopySessionCode').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(this.sessionCode);
        this._setStatus(`Kode ${this.sessionCode} berhasil disalin ke clipboard!`, 'ok');
      } catch {
        this._setStatus(`Salin manual kode ini: ${this.sessionCode}`);
      }
    });

    wrap.querySelector('#btnOpenSaweriaPro').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(this.sessionCode);
        this._setStatus(
          `Kode ${this.sessionCode} tersalin! Tempel di kolom Pesan Dukungan Trakteer & bayar min. Rp5.000.`,
          'ok'
        );
      } catch {
        this._setStatus(
          `Ketik kode ${this.sessionCode} di kolom Pesan Dukungan Trakteer & bayar min. Rp5.000.`
        );
      }
      this._startRealtimeWatch(this.sessionCode);
      window.open(TRAKTEER_TIP_URL, '_blank', 'noopener');
    });

    const inputClaim = wrap.querySelector('#inputClaimCode');
    const triggerClaim = () => this.checkCodeOnce(inputClaim.value);
    wrap.querySelector('#btnClaimCode').addEventListener('click', triggerClaim);
    inputClaim.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') triggerClaim();
    });

    const inputPromo = wrap.querySelector('#inputPromoCode');
    const triggerPromo = () => this.claimPromoCode(inputPromo.value);
    wrap.querySelector('#btnClaimPromo').addEventListener('click', triggerPromo);
    inputPromo.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') triggerPromo();
    });

    wrap.querySelector('#btnRecheckPayment').addEventListener('click', () => {
      this.checkCodeOnce(this.sessionCode);
    });
  }
}