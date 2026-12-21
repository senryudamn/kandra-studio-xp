export const RELEASE_STORAGE_KEY = 'kandra_release_seen_version_v1';

export const CURRENT_RELEASE = {
  version: '2.7.0',
  dateLabel: 'Desember 2026',
  title: 'Update Studio v2.7: Ganti Tema OS, +6 Bingkai, +6 Filter & Kamera Belakang',
  subtitle:
    'Semua pembaruan terbaru kini tergabung: 4 tema tampilan web (XP / Darkroom / Coquette / Aero), +6 bingkai Pinterest, +6 filter kamera, kontrol studio lebih ringkas, serta kamera belakang HP.',
  features: [
    {
      id: 'skin-switcher',
      badge: '4 TEMA WEB',
      name: 'Ganti Tema Tampilan (XP / Darkroom / Coquette / Aero)',
      desc: 'Ubah suasana web kapan saja! Pilih Darkroom Mode saat foto di tempat redup agar wajah tak tersilaukan layar, Coquette Pastel, Frutiger Aero, atau XP Luna klasik.'
    },
    {
      id: 'rear-camera',
      badge: 'KAMERA HP',
      name: 'Pilih Kamera Depan / Belakang',
      desc: 'Tukar ke kamera belakang langsung dari toolbar studio atau menu Pengaturan — otomatis tanpa efek cermin.'
    },
    {
      id: 'ui-clean-capture',
      badge: 'STUDIO RINGKAS',
      name: 'Masuk Studio Lebih Cepat + Hasil Foto Bersih',
      desc: 'Website langsung membuka photobooth, toolbar atas lebih ringkas & nyaman di HP, hasil jepretan murni bebas label HUD, serta Escape menutup modal.'
    }
  ],
  frames: [
    {
      kind: 'frame',
      id: 'frutiger-aqua',
      stripId: 'strip-frutiger-aqua',
      name: 'Frutiger Aero Aqua',
      badge: 'AERO',
      desc: 'Gradasi kaca cyan-lime 2007 lengkap buih sabun & kapsul gel mengkilap.'
    },
    {
      kind: 'frame',
      id: 'liquid-chrome',
      stripId: 'strip-liquid-chrome',
      name: 'Liquid Chrome Y2K',
      badge: 'CHROME',
      desc: 'Foil perak metalik cair Y2K, halftone dot mesh & mini QR cyber.'
    },
    {
      kind: 'frame',
      id: 'aero-mediaplayer',
      stripId: 'strip-aero-mediaplayer',
      name: 'XP Media Player 10',
      badge: 'WMP10',
      desc: 'Skin pemutar video klasik biru metalik lengkap tombol play & seekbar.'
    },
    {
      kind: 'frame',
      id: 'scallop-gingham',
      stripId: 'strip-scallop-gingham',
      name: 'Scallop Gingham Bow',
      badge: 'GINGHAM',
      desc: 'Pola kotak gingham lilac-pink lembut, tepi renda & pita satin coquette.'
    },
    {
      kind: 'frame',
      id: 'puffy-digicam',
      stripId: 'strip-puffy-digicam',
      name: 'Digicam Bezel Puffy',
      badge: 'DIGICAM',
      desc: 'Bodi kamera saku titanium, jendela bidik & OSD layar LCD 104-0372.'
    },
    {
      kind: 'frame',
      id: 'crimson-stamp-grid',
      stripId: 'strip-crimson-stamp-grid',
      name: 'Stamp Wax Seal 2×2',
      badge: 'WAX SEAL',
      desc: 'Kolase 4 foto perangko merah bergigi berhias segel lilin klasik.'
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
