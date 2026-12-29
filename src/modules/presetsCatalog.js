import { isTemplateAvailableForDate } from './eventCalendar.js';

export const LOOK_CATEGORIES = [
  { id: 'all', label: 'Semua', badge: 'ALL' },
  { id: 'geometric', label: 'Geometri & Garis', badge: 'GEO' },
  { id: 'dither', label: 'Dither & Cetak', badge: 'PRT' },
  { id: 'retro', label: 'Aksara & Retro', badge: 'Y2K' },
  { id: 'event', label: 'Event Musiman', badge: 'EVT' }
];

export const STUDIO_LOOK_PRESETS = [
  {
    id: '001-polar-contour',
    code: '001',
    name: 'Contour Atlas',
    category: 'geometric',
    filterId: 'sobel-contour',
    frameId: 'borderless',
    stripId: 'strip-classic-white',
    boothMode: 'frame',
    accentHex: '#ff9f89',
    desc: 'Ekstraksi kontur topografi Sobel di atas kanvas gelap presisi.'
  },
  {
    id: '002-solar-cobalt',
    code: '002',
    name: 'Solar Cobalt',
    category: 'dither',
    filterId: 'cobalt-dither',
    frameId: 'every-moment',
    stripId: 'strip-every-moment',
    boothMode: 'frame',
    accentHex: '#1b3fe0',
    desc: 'Dither halftone Floyd-Steinberg biru kobalt & putih tajam.'
  },
  {
    id: '003-delaunay-iris',
    code: '003',
    name: 'Delaunay Iris',
    category: 'geometric',
    filterId: 'delaunay-portrait',
    frameId: 'blueprint-mech',
    stripId: 'strip-blueprint',
    boothMode: 'frame',
    accentHex: '#a78bfa',
    desc: 'Jaring triangulasi titik fitur terang-gelap & simpul cahaya.'
  },
  {
    id: '004-edge-arch',
    code: '004',
    name: 'Ortho Architecture',
    category: 'geometric',
    filterId: 'edge-architecture',
    frameId: 'newspaper-edition',
    stripId: 'strip-newspaper',
    boothMode: 'frame',
    accentHex: '#f5f4f0',
    desc: 'Kotak analisis tepi arsitektural, koordinat sumbu & monokrom.'
  },
  {
    id: '005-word-mosaic-99',
    code: '005',
    name: 'Potret Aksara 99',
    category: 'retro',
    filterId: 'word-mosaic',
    frameId: 'zine-riso',
    stripId: 'strip-scrapbook',
    boothMode: 'frame',
    accentHex: '#f472b6',
    desc: 'Siluet wajah terbentuk dari kepadatan tipografi kertas arsip.'
  },
  {
    id: '006-zine-halftone',
    code: '006',
    name: 'Carbon Halftone',
    category: 'dither',
    filterId: 'manga-halftone',
    frameId: 'receipt-lyfe',
    stripId: 'strip-receipt',
    boothMode: 'frame',
    accentHex: '#18181b',
    desc: 'Titik cetak koran risograph hitam-krem pada bingkai struk.'
  },
  {
    id: '007-xp-luna-classic',
    code: '007',
    name: 'XP Picture Classic',
    category: 'retro',
    filterId: 'xp-classic',
    frameId: 'xp-viewer',
    stripId: 'strip-xp',
    boothMode: 'frame',
    accentHex: '#0058e6',
    desc: 'Tampilan ikonik Windows XP Viewer & warna jernih klasik.'
  },
  {
    id: '008-digicam-06',
    code: '008',
    name: 'CCD Flash 2006',
    category: 'retro',
    filterId: 'digicam-2006',
    frameId: 'puffy-digicam',
    stripId: 'strip-puffy-digicam',
    boothMode: 'frame',
    accentHex: '#ff7b00',
    desc: 'Kilau flash kamera saku 2006 lengkap dengan stempel tanggal oranye.'
  },
  {
    id: '009-vhs-camcorder',
    code: '009',
    name: 'VHS Magnetic Tape',
    category: 'retro',
    filterId: 'cyber-vhs',
    frameId: 'cassette-jcard',
    stripId: 'strip-vhs-sleeve',
    boothMode: 'strip',
    accentHex: '#ef4444',
    desc: 'Scanline kaset pita VHS & foto strip bergaya camcorder.'
  },
  {
    id: '010-silver-gelatin',
    code: '010',
    name: 'Silver Darkroom',
    category: 'dither',
    filterId: 'silver-gelatin',
    frameId: 'film-35mm',
    stripId: 'strip-film35',
    boothMode: 'strip',
    accentHex: '#94a3b8',
    desc: 'Kontras perak film 35mm hitam putih ala kamar gelap.'
  },
  {
    id: '011-cine-halation',
    code: '011',
    name: 'Cine 800T Amber',
    category: 'retro',
    filterId: 'halation-amber',
    frameId: 'polaroid-4r',
    stripId: 'strip-vinyl-polaroid',
    boothMode: 'frame',
    accentHex: '#ea580c',
    desc: 'Pendar halation sinema malam hangat pada kartu Polaroid.'
  },
  {
    id: '012-coquette-bow',
    code: '012',
    name: 'Coquette Gingham',
    category: 'retro',
    filterId: 'coquette-blush',
    frameId: 'scallop-gingham',
    stripId: 'strip-scallop-gingham',
    boothMode: 'strip',
    accentHex: '#f472b6',
    desc: 'Rona pastel merah muda & renda kotak manis untuk 4-cut strip.'
  },
  {
    id: '013-y2k-chrome',
    code: '013',
    name: 'Y2K Ice Chrome',
    category: 'geometric',
    filterId: 'y2k-chrome',
    frameId: 'aero-mediaplayer',
    stripId: 'strip-aero-mediaplayer',
    boothMode: 'frame',
    accentHex: '#38bdf8',
    desc: 'Kilau metalik Frutiger Aero & refraksi es cyan awal 2000-an.'
  },
  {
    id: '014-paint-16bit',
    code: '014',
    name: 'MS Paint 16-Color',
    category: 'dither',
    filterId: 'ms-paint-16',
    frameId: 'crimson-stamp-grid',
    stripId: 'strip-crimson-stamp-grid',
    boothMode: 'frame',
    accentHex: '#0284c7',
    desc: 'Kuantisasi 16 warna Bayer dither ala kanvas grafis klasik.'
  },
  {
    id: '015-matcha-kyoto',
    code: '015',
    name: 'Kyoto Sage Print',
    category: 'retro',
    filterId: 'matcha-film',
    frameId: 'borderless',
    stripId: 'strip-classic-white',
    boothMode: 'strip',
    accentHex: '#65a30d',
    desc: 'Nada hijau tenang film Jepang berpadu strip putih bersih.'
  },
  {
    id: '016-pixel-pocket',
    code: '016',
    name: 'GamePocket Matrix',
    category: 'dither',
    filterId: 'pixel-gameboy',
    frameId: 'pixel-arcade',
    stripId: 'strip-arcade',
    boothMode: 'frame',
    accentHex: '#84cc16',
    desc: 'Layar piksel konsol genggam 8-bit monokrom kehijauan.'
  },
  {
    id: '017-bsod-telemetry',
    code: '017',
    name: 'BSOD Matrix 0x0D1',
    category: 'geometric',
    filterId: 'bsod-crash',
    frameId: 'blueprint-mech',
    stripId: 'strip-blueprint',
    boothMode: 'frame',
    accentHex: '#2563eb',
    desc: 'Layar biru diagnostik & garis cetak biru presisi.'
  },
  {
    id: '018-thermal-heat',
    code: '018',
    name: 'Thermal Telemetry',
    category: 'geometric',
    filterId: 'thermal-cam',
    frameId: 'crt-retro-tv',
    stripId: 'strip-crt-tv',
    boothMode: 'frame',
    accentHex: '#f97316',
    desc: 'Peta panas spektral inframerah bercontrast tinggi.'
  },
  {
    id: '019-event-natal',
    code: '019',
    name: 'Tartan Cozy Natal',
    category: 'event',
    filterId: 'tungsten-35mm',
    frameId: 'event-natal-plaid',
    stripId: 'strip-event-natal',
    boothMode: 'frame',
    accentHex: '#8b1e24',
    eventId: 'natal',
    desc: 'Kehangatan tungsten & bingkai plaid eksklusif Hari Raya Natal.'
  },
  {
    id: '020-event-tahun-baru',
    code: '020',
    name: 'Midnight Fireworks',
    category: 'event',
    filterId: 'ccd-neon-night',
    frameId: 'event-tahun-baru-fireworks',
    stripId: 'strip-event-tahun-baru',
    boothMode: 'frame',
    accentHex: '#d4af37',
    eventId: 'tahun-baru',
    desc: 'Kilau malam pesta kembang api emas Malam Tahun Baru.'
  },
  {
    id: '021-event-ramadhan',
    code: '021',
    name: 'Lentera Ramadhan',
    category: 'event',
    filterId: 'warm-kodak',
    frameId: 'event-ramadhan-arch',
    stripId: 'strip-event-ramadhan',
    boothMode: 'frame',
    accentHex: '#2e6b5e',
    eventId: 'ramadhan',
    desc: 'Nuansa emas teduh dengan bingkai lengkung Fanous Ramadhan.'
  },
  {
    id: '022-event-lebaran',
    code: '022',
    name: 'Ketupat Zamrud',
    category: 'event',
    filterId: 'soft-pastel',
    frameId: 'event-idul-fitri-ketupat',
    stripId: 'strip-event-idul-fitri',
    boothMode: 'strip',
    accentHex: '#15803d',
    eventId: 'idul-fitri',
    desc: 'Cahaya cerah hari kemenangan & bingkai anyaman ketupat.'
  },
  {
    id: '023-event-hutri',
    code: '023',
    name: 'Sinar Merdeka 45',
    category: 'event',
    filterId: 'cherry-soda',
    frameId: 'event-hut-ri-merdeka',
    stripId: 'strip-event-hut-ri',
    boothMode: 'frame',
    accentHex: '#a91d22',
    eventId: 'hut-ri',
    desc: 'Merah-putih membara dengan poster sunburst Kemerdekaan RI.'
  },
  {
    id: '024-event-halloween',
    code: '024',
    name: 'Spooky Retro Night',
    category: 'event',
    filterId: 'crt-neon',
    frameId: 'event-halloween-spooky',
    stripId: 'strip-event-halloween',
    boothMode: 'frame',
    accentHex: '#e86a17',
    eventId: 'halloween',
    desc: 'Kontras CRT neon misterius & bingkai jaring labu Halloween.'
  }
];

export function resolveLookAvailability(look, now = new Date()) {
  if (!look) return { unlocked: false, look: null, event: null };
  if (!look.eventId) return { unlocked: true, look, event: null };
  const avail = isTemplateAvailableForDate(look.frameId, now);
  return {
    unlocked: Boolean(avail.unlocked),
    look,
    event: avail.event || null
  };
}

export function getAvailableLookPresets(now = new Date(), { includeLocked = false } = {}) {
  return STUDIO_LOOK_PRESETS.map((look) => {
    const { unlocked, event } = resolveLookAvailability(look, now);
    return { ...look, locked: !unlocked, event };
  }).filter((item) => (includeLocked ? true : !item.locked));
}

export function filterLookPresetsByCategory(presets = STUDIO_LOOK_PRESETS, categoryId = 'all') {
  let list = presets;
  let cat = categoryId;
  if (typeof presets === 'string') {
    cat = presets;
    list = STUDIO_LOOK_PRESETS;
  }
  const safeList = Array.isArray(list) ? list : STUDIO_LOOK_PRESETS;
  if (!cat || cat === 'all') return safeList;
  return safeList.filter((p) => p.category === cat);
}

export function getLookPresetById(id) {
  return STUDIO_LOOK_PRESETS.find((p) => p.id === id) || STUDIO_LOOK_PRESETS[0];
}

export function rollRandomLook({ currentLookId = '', now = new Date() } = {}) {
  const pool = getAvailableLookPresets(now, { includeLocked: false });
  const candidates = pool.filter((p) => p.id !== currentLookId);
  const finalPool = candidates.length > 0 ? candidates : pool;
  if (finalPool.length === 0) return STUDIO_LOOK_PRESETS[0];
  const idx = Math.floor(Math.random() * finalPool.length);
  return finalPool[idx];
}
