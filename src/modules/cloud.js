import { getApps, getApp, initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  limit,
  serverTimestamp
} from 'firebase/firestore';

const OLD_LOCAL_KEY = 'kandra_guestbook_local_v1';
const LOCAL_COMMENTS_KEY = 'kandra_guestbook_local_v2';

// Hapus cache lama yang masih menyimpan 2 komentar contoh bawaan
try {
  localStorage.removeItem(OLD_LOCAL_KEY);
} catch {
  // Abaikan
}

const firebaseConfig = {
  apiKey: (import.meta.env?.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain: (import.meta.env?.VITE_FIREBASE_AUTH_DOMAIN || '').trim(),
  projectId: (import.meta.env?.VITE_FIREBASE_PROJECT_ID || '').trim(),
  storageBucket: (import.meta.env?.VITE_FIREBASE_STORAGE_BUCKET || '').trim(),
  messagingSenderId: (import.meta.env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '').trim(),
  appId: (import.meta.env?.VITE_FIREBASE_APP_ID || '').trim()
};

const cloudinaryCloudName = (import.meta.env?.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
const cloudinaryUploadPreset = (import.meta.env?.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();

let db = null;

export function isFirebaseConfigured() {
  return Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
}

export function isCloudinaryConfigured() {
  return Boolean(cloudinaryCloudName && cloudinaryUploadPreset);
}

function getDb() {
  if (!isFirebaseConfigured()) return null;
  if (!db) {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    db = getFirestore(app);
  }
  return db;
}

function loadLocalComments() {
  try {
    const raw = localStorage.getItem(LOCAL_COMMENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalComment(item) {
  const list = loadLocalComments();
  const next = [item, ...list].slice(0, 40);
  localStorage.setItem(LOCAL_COMMENTS_KEY, JSON.stringify(next));
  return next;
}

export async function fetchGuestbookComments() {
  const firestore = getDb();
  if (!firestore) {
    return {
      source: 'local',
      statusMessage: 'Mode Lokal — .env.local belum terbaca (cek nama file & restart npm run dev)',
      items: loadLocalComments()
    };
  }

  try {
    const q = query(
      collection(firestore, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    const items = snap.docs.map((doc) => {
      const d = doc.data();
      let dateStr = 'Baru saja';
      if (d.createdAt && typeof d.createdAt.toDate === 'function') {
        dateStr = d.createdAt.toDate().toLocaleString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      return {
        id: doc.id,
        name: d.name || 'Pengunjung',
        filterUsed: d.filterUsed || 'Win98 Classic',
        message: d.message || '',
        photoUrl: d.photoUrl || '',
        createdAtText: dateStr
      };
    });

    return {
      source: 'firebase',
      statusMessage: 'Cloud Sync: Firebase Firestore Aktif',
      items
    };
  } catch (err) {
    console.error('Firebase Firestore Read Error:', err);
    return {
      source: 'error',
      statusMessage: `Firebase Error: ${err.code || err.message}`,
      items: []
    };
  }
}

export async function addGuestbookComment({ name, filterUsed, message, photoUrl = '' }) {
  const cleanName = (name || '').trim().slice(0, 28) || 'Pengunjung';
  const cleanMsg = (message || '').trim().slice(0, 220);
  if (!cleanMsg) throw new Error('Pesan komentar tidak boleh kosong.');

  const nowStr = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const firestore = getDb();
  if (!firestore) {
    saveLocalComment({
      id: crypto.randomUUID(),
      name: cleanName,
      filterUsed,
      message: cleanMsg,
      photoUrl,
      createdAtText: nowStr
    });
    return { source: 'local' };
  }

  await addDoc(collection(firestore, 'comments'), {
    name: cleanName,
    filterUsed,
    message: cleanMsg,
    photoUrl,
    createdAt: serverTimestamp()
  });
  return { source: 'firebase' };
}

export function extractCloudShareUrl(uploadResult) {
  if (typeof uploadResult === 'string') {
    const trimmed = uploadResult.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : '';
  }
  if (uploadResult && uploadResult.ok && typeof uploadResult.url === 'string') {
    return uploadResult.url.trim();
  }
  return '';
}

export async function uploadPhotoToCloudinary(dataUrl, options = {}) {
  const cloudName = (options.cloudName ?? cloudinaryCloudName).trim();
  const uploadPreset = (options.uploadPreset ?? cloudinaryUploadPreset).trim();
  const fetchFn = options.fetchImpl || globalThis.fetch;

  if (!cloudName || !uploadPreset) {
    return {
      ok: false,
      reason: 'Cloudinary belum diatur di file .env.local / Cloudflare Pages.'
    };
  }

  const formData = new FormData();
  formData.append('file', dataUrl);
  formData.append('upload_preset', uploadPreset);

  const res = await fetchFn(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    { method: 'POST', body: formData }
  );

  if (!res.ok) {
    const errText = await res.text();
    let cleanMsg = errText;
    try {
      const parsed = JSON.parse(errText);
      cleanMsg = parsed?.error?.message || errText;
    } catch {
      // Gunakan raw error text bila bukan JSON
    }
    throw new Error(`Upload Cloudinary gagal (${res.status}): ${cleanMsg}`);
  }

  const data = await res.json();
  if (!data?.secure_url) {
    return {
      ok: false,
      reason: 'Cloudinary tidak mengembalikan URL foto yang valid.'
    };
  }

  return { ok: true, url: data.secure_url };
}