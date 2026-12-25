export const RELEASE_STORAGE_KEY = 'kandra_release_seen_version_v1';

export const CURRENT_RELEASE = {
  version: '2.8.0',
  dateLabel: '26 Desember 2026',
  title: 'Update v2.8: Kalender Event Otomatis, +7 Tema & Bingkai Musiman, Kandra Reels v2',
  subtitle:
    'Kini dilengkapi Kalender Event Nasional & Islami yang otomatis mengaktifkan tema website & bingkai eksklusif saat mendekati hari besar (dan otomatis terkunci saat berakhir), plus gabungan Kandra Reels 13 bentuk piksel Pinterest, filter Potret Aksara Word Mosaic 99, & perbaikan Tanpa Bingkai.',
  features: [
    {
      id: 'event-calendar-auto',
      badge: 'KALENDER EVENT',
      name: 'Kalender Hari Besar + Tema & Bingkai Otomatis',
      desc: 'Website otomatis memakai tema musiman saat mendekati Natal, Tahun Baru, Ramadhan, Idul Fitri, Idul Adha, HUT RI, atau Halloween, lalu otomatis nonaktif beserta bingkai eksklusifnya setelah event lewat.'
    },
    {
      id: 'reels-merged-zine',
      badge: 'KANDRA REELS',
      name: 'Cutout Scrapbook 13 Pola Pinterest + Hyperbloom Zine',
      desc: 'Gabungan REEL 03 & REEL 05 dengan 13 bentuk piksel (termasuk Kucing Piksel, Kupu-Kupu, Bulan Sabit, Lubang Kunci, Karcis, Puzzle), dukungan MP4 carousel, Zine Hyperbloom, serta fix tepi putih Tanpa Bingkai.'
    },
    {
      id: 'word-mosaic-calligram',
      badge: 'FILTER BARU',
      name: 'Potret Aksara Word Mosaic 99 + Kunci Filter',
      desc: 'Filter Word Mosaic 99 kini membentuk siluet wajah manusia langsung dari ketebalan teks pada kertas buku vintage, lengkap dengan pengunci filter anti-gestur nyasar.'
    },
    {
      id: 'zero-border-fix',
      badge: 'PERBAIKAN',
      name: 'Perbaikan Tepi Putih Mode Tanpa Bingkai',
      desc: 'Memperbaiki garis batas putih yang muncul di mode Droste PiP saat memilih Ketebalan Tanpa Bingkai agar foto tampil penuh tanpa bingkai.'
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
