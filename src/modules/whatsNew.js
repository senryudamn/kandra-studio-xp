export const RELEASE_STORAGE_KEY = 'kandra_release_seen_version_v1';

export const CURRENT_RELEASE = {
  version: '2.6.0',
  dateLabel: 'Desember 2026',
  title: 'Update Studio v2.6: +8 Bingkai & +6 Filter Retro Baru',
  subtitle:
    'Koleksi bingkai dan filter terbaru terinspirasi estetika OS jadul, CRT anime, kamera instan, dan piringan vinyl. Semua 100% GRATIS.',
  frames: [
    {
      kind: 'frame',
      id: 'ms-paint-studio',
      stripId: 'strip-ms-paint',
      name: 'MS Paint Canvas 98',
      badge: 'PAINT',
      desc: 'Jendela Paint klasik lengkap toolbar 16-alat & 28 palet warna.'
    },
    {
      kind: 'frame',
      id: 'bsod-glitch-os',
      stripId: 'strip-bsod-glitch',
      name: 'BSOD Glitch Desktop',
      badge: '0x0D1',
      desc: 'Padang Bliss XP, panel fatal error 0x00000D1 & kursor pixel.'
    },
    {
      kind: 'frame',
      id: 'paprika-anime',
      stripId: 'strip-paprika-anime',
      name: 'Paprika Dream CRT',
      badge: 'CRT-JP',
      desc: 'Merah-kobalt katakana vertikal & jendela pemutar media.'
    },
    {
      kind: 'frame',
      id: 'vinyl-polaroid-stack',
      stripId: 'strip-vinyl-polaroid',
      name: 'Vinyl Polaroid Stack',
      badge: '33⅓ LP',
      desc: 'Piringan hitam 33⅓ RPM mengintip di balik kartu Polaroid.'
    },
    {
      kind: 'frame',
      id: 'cam-eject-strip',
      stripId: 'strip-cam-eject',
      name: 'Camera Eject Airmail',
      badge: 'EJECT',
      desc: 'Kamera instan atas mengeluarkan strip kertas grid & pos.'
    },
    {
      kind: 'frame',
      id: 'crt-retro-tv',
      stripId: 'strip-crt-tv',
      name: 'Retro Walnut TV',
      badge: 'CH-03',
      desc: 'Kabinet televisi kayu antika dengan antena V & dial putar.'
    },
    {
      kind: 'frame',
      id: 'mp3-wheel-player',
      stripId: 'strip-mp3-wheel',
      name: 'MP3 Click-Wheel',
      badge: 'PLAYER',
      desc: 'Pemutar musik metalik 2005 dengan layar LCD di atas roda.'
    },
    {
      kind: 'frame',
      id: 'doodle-cat-sketch',
      stripId: 'strip-doodle-sketch',
      name: 'Sketchbook Kucing Ink',
      badge: 'CAT',
      desc: 'Kertas catatan sky-cream dengan coretan kucing & not musik.'
    }
  ],
  filters: [
    {
      kind: 'filter',
      id: 'paprika-dream',
      name: 'Paprika CRT',
      badge: 'DREAM',
      desc: 'Warna jenuh khas anime 2006 dengan scanline & kilau merah-biru.'
    },
    {
      kind: 'filter',
      id: 'bsod-crash',
      name: 'BSOD 0x0D1',
      badge: '0x0D1',
      desc: 'Duotone biru fatal-error Windows dengan kontras teks terminal.'
    },
    {
      kind: 'filter',
      id: 'ms-paint-16',
      name: 'Paint 16-Color',
      badge: '16BIT',
      desc: 'Dithering Bayer 16 warna ikonik ala ekspor gambar Windows 98.'
    },
    {
      kind: 'filter',
      id: 'y2k-clamshell',
      name: 'Clamshell 2004',
      badge: '2004',
      desc: "Lensa CMOS HP lipat tahun 2004 sejuk + stempel tanggal '04 VGA."
    },
    {
      kind: 'filter',
      id: 'midnight-flash',
      name: 'Night Flash',
      badge: 'FLASH',
      desc: 'Kontras flash kamera saku malam hari yang tegas & bersih.'
    },
    {
      kind: 'filter',
      id: 'manga-halftone',
      name: 'Zine Halftone',
      badge: 'ZINE',
      desc: 'Titik raster cetak koran / zine hitam-putih bertekstur tajam.'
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
