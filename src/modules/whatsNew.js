export const RELEASE_STORAGE_KEY = 'kandra_release_seen_version_v1';

export const CURRENT_RELEASE = {
  version: '3.0.0',
  dateLabel: '29 Desember 2026',
  title: 'Update v3.0: Atelier Studio OS (Easy/Pro), +4 Filter Geometri Prosedural, Galeri Preset & Export Hub',
  subtitle:
    'Kini hadir antarmuka Studio Atelier berpresisi tinggi (mode EASY untuk 1-klik ROLL acak gaya, dan mode PRO 3-kolom bernomor), 4 filter geometri prosedural (Sobel Contour Atlas, Delaunay Portrait, Dither Cobalt, Edge Architecture), inspeksi Compare Source & Edge Map, serta tetap mendukung Mode Desktop XP & Kalender Event Otomatis.',
  features: [
    {
      id: 'atelier-easy-pro',
      badge: 'STUDIO v3.0',
      name: 'Workspace Atelier Noir + Mode EASY & PRO',
      desc: 'Layar kerja bersih bebas tumpang tindih dengan toggle 1-klik EASY (dock cepat + tombol ROLL) dan PRO (panel parameter kiri-kanan bernomor), plus tombol pindah ke Desktop XP klasik kapan saja.'
    },
    {
      id: 'procedural-geometric-filters',
      badge: 'GEOMETRI',
      name: '4 Filter Prosedural: Contour, Delaunay, Cobalt Dither & Arch',
      desc: 'Terinspirasi instrumen visual arsitektural: Contour Atlas (Sobel), Delaunay Portrait mesh, Floyd-Steinberg Dither Cobalt, Edge Architecture + mode Compare Asli & Edge Map.'
    },
    {
      id: 'event-calendar-auto',
      badge: 'KALENDER EVENT',
      name: 'Kalender Hari Besar + Tema & Bingkai Otomatis',
      desc: 'Website otomatis mengaktifkan tema & bingkai eksklusif saat mendekati Natal, Tahun Baru, Ramadhan, Idul Fitri, Idul Adha, HUT RI, atau Halloween, dan menguncinya setelah selesai.'
    },
    {
      id: 'i18n-reels-v2',
      badge: '5 BAHASA & REELS',
      name: 'Multi-Bahasa (ID/EN/JA/KO/ZH) + Kandra Reels 15 Detik',
      desc: 'Ganti bahasa website instan lewat Language Bar, dukungan 24 foto & durasi hingga 15 detik di Kandra Reels, serta ritme Droste patah-patah 7 langkah.'
    }
  ],
  frames: [
    {
      kind: 'frame',
      id: 'event-natal-plaid',
      stripId: 'strip-event-natal',
      name: 'Tartan Cozy Natal (Event)',
      badge: 'NATAL',
      desc: 'Plaid burgundy-cemara hangat, ranting pinus holly & renda emas Natal.'
    },
    {
      kind: 'frame',
      id: 'event-tahun-baru-fireworks',
      stripId: 'strip-event-tahun-baru',
      name: 'Midnight Fireworks Tahun Baru (Event)',
      badge: 'NEW YEAR',
      desc: 'Langit malam kembang api emas & Polaroid bertape Tahun Baru.'
    },
    {
      kind: 'frame',
      id: 'event-ramadhan-arch',
      stripId: 'strip-event-ramadhan',
      name: 'Lentera Fanous Ramadhan (Event)',
      badge: 'RAMADHAN',
      desc: 'Lengkung ogee sage-emas & lentera gantung bercahaya Ramadhan.'
    },
    {
      kind: 'frame',
      id: 'event-idul-fitri-ketupat',
      stripId: 'strip-event-idul-fitri',
      name: 'Ketupat Heritage Lebaran (Event)',
      badge: 'LEBARAN',
      desc: 'Anyaman ketupat zamrud berlian & renda suci Idul Fitri.'
    },
    {
      kind: 'frame',
      id: 'event-idul-adha-mubarak',
      stripId: 'strip-event-idul-adha',
      name: 'Mozaik Lentera Idul Adha (Event)',
      badge: 'IDUL ADHA',
      desc: 'Bingkai mozaik teal tembaga & lentera gantung Idul Adha.'
    },
    {
      kind: 'frame',
      id: 'event-hut-ri-merdeka',
      stripId: 'strip-event-hut-ri',
      name: 'Sinar Poster HUT RI (Event)',
      badge: '17 AGS',
      desc: 'Sinar mentari Merah Putih vintage, awan mega & stempel Merdeka.'
    },
    {
      kind: 'frame',
      id: 'event-halloween-spooky',
      stripId: 'strip-event-halloween',
      name: 'Spooky Polaroid Halloween (Event)',
      badge: 'SPOOKY',
      desc: 'Checker gelap oranye, jaring laba-laba sudut & labu Halloween.'
    }
  ],
  filters: [
    {
      kind: 'filter',
      id: 'ccd-neon-night',
      name: 'CCD Neon Flash',
      badge: 'NEON',
      desc: 'Flash langsung berkarakter malam hari dengan bayangan kobalt pekat & pop magenta.'
    },
    {
      kind: 'filter',
      id: 'tungsten-35mm',
      name: 'Tungsten 35mm',
      badge: '35MM',
      desc: 'Nada warna kulit hangat amber/okre dengan hitam matte sinematik.'
    },
    {
      kind: 'filter',
      id: 'cool-ccd-lcd',
      name: 'Cool Cyan LCD',
      badge: 'LCD',
      desc: 'Semburat cyan sejuk ala layar kamera saku 2005 dengan penanda OSD 104-0372.'
    },
    {
      kind: 'filter',
      id: 'violet-booth',
      name: 'Violet Booth 00s',
      badge: '00s',
      desc: 'Nuansa ungu lembut & highlight mawar mengkilap khas photobooth 2000an.'
    },
    {
      kind: 'filter',
      id: 'silver-gelatin',
      name: 'Silver Gelatin',
      badge: 'SILVER',
      desc: 'Monokrom kontras tajam dengan tone perak-slate bersih untuk foto strip.'
    },
    {
      kind: 'filter',
      id: 'halation-amber',
      name: 'Cine Halation',
      badge: '800T',
      desc: 'Split-tone teal dingin berpadu cahaya bocor oranye-amber khas film malam.'
    }
  ]
};

export const NEW_FRAME_ID_SET = new Set([
  ...CURRENT_RELEASE.frames.map((item) => item.id),
  ...CURRENT_RELEASE.frames.map((item) => item.stripId)
]);

export const NEW_FILTER_ID_SET = new Set(CURRENT_RELEASE.filters.map((item) => item.id));

export function isNewReleaseItem(kind, id) {
  if (!id) return false;
  return kind === 'filter' ? NEW_FILTER_ID_SET.has(id) : NEW_FRAME_ID_SET.has(id);
}

function getSafeStorage(explicitStorage = undefined) {
  if (explicitStorage !== undefined) return explicitStorage;
  try {
    return typeof globalThis !== 'undefined' && globalThis.localStorage ? globalThis.localStorage : null;
  } catch {
    return null;
  }
}

export function getSeenReleaseVersion(storage = getSafeStorage()) {
  if (!storage || typeof storage.getItem !== 'function') return '';
  try {
    return storage.getItem(RELEASE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function hasUnseenRelease(release = CURRENT_RELEASE, storage = getSafeStorage()) {
  return getSeenReleaseVersion(storage) !== release.version;
}

export function markReleaseSeen(version = CURRENT_RELEASE.version, storage = getSafeStorage()) {
  if (!storage || typeof storage.setItem !== 'function') return version;
  try {
    storage.setItem(RELEASE_STORAGE_KEY, version);
  } catch {
    // Abaikan jika penyimpanan lokal dibatasi browser
  }
  return version;
}
