import { getApps, getApp, initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, onSnapshot } from 'firebase/firestore';

export const TRAKTEER_URL = 'https://trakteer.id/kandrastudioxp';
export const TRAKTEER_TIP_URL = 'https://trakteer.id/kandrastudioxp/tip';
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

function randomIndex(max) {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function generateSessionCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'KDR-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[randomIndex(chars.length)];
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

export class ProManager {
  constructor({ onStatusChange } = {}) {
    this.onStatusChange = onStatusChange || (() => {});
    this.sessionCode = this._loadOrCreateSessionCode();
    this.activePass = this._loadStoredPass();
    this.unsubscribe = null;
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
    this.modalHandler?.onOpen?.({
      reason: this.contextReason,
      sessionCode: this.sessionCode,
      isPro: this.isProActive(),
      activePass: this.activePass,
      remainingText: this.getRemainingText()
    });
    if (this.isProActive()) {
      this.verifyStoredPass();
    } else {
      this._startRealtimeWatch(this.sessionCode);
    }
  }

  closeModal() {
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
  }

  _syncModalState() {
    this.modalHandler?.onSync?.({
      reason: this.contextReason,
      sessionCode: this.sessionCode,
      isPro: this.isProActive(),
      activePass: this.activePass,
      remainingText: this.getRemainingText()
    });
  }
}