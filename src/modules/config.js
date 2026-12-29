const STORAGE_KEY = 'kandra_studio_personal_config_v4';

export const BRAND_INFO = {
  brandName: 'Kandra Studio',
  eventSubtitle: 'INTERACTIVE RETRO BOOTH',
  watermarkText: 'KANDRA STUDIO • @KANDRASTUDIO.XP',
  creatorHandle: '@imam_maajiid',
  creatorInstagramUrl: 'https://www.instagram.com/imam_maajiid/',
  instagramHandle: '@kandrastudio.xp',
  instagramUrl: 'https://www.instagram.com/kandrastudio.xp/',
  tiktokHandle: '@kandrastudioxp',
  tiktokUrl: 'https://www.tiktok.com/@kandrastudioxp?lang=id-ID',
  trakteerUrl: 'https://trakteer.id/kandrastudioxp',
  trakteerTipUrl: 'https://trakteer.id/kandrastudioxp/tip',
  saweriaUrl: 'https://trakteer.id/kandrastudioxp'
};

export const UI_THEMES = [
  { id: 'atelier-noir', name: 'Atelier Noir', shortName: 'Noir 01', desc: 'Studio arsitektural obsidian & serif kontras tinggi', swatch: '#0b0b0b', isEventTheme: false },
  { id: 'xp', name: 'XP Luna 2003', shortName: 'XP Luna', desc: 'Klasik Windows XP biru-krem ikonik', swatch: '#0058e6', isEventTheme: false },
  { id: 'darkroom', name: 'Darkroom Studio', shortName: 'Darkroom', desc: 'Mode gelap anti-silau untuk selfie malam', swatch: '#0f172a', isEventTheme: false },
  { id: 'coquette', name: 'Coquette Pastel', shortName: 'Coquette', desc: 'Merah muda lembut & krem pastel manis', swatch: '#db2777', isEventTheme: false },
  { id: 'aero', name: 'Frutiger Aero', shortName: 'Aero 07', desc: 'Kaca cyan mengkilap ala 2007', swatch: '#0284c7', isEventTheme: false },
  { id: 'event-natal', name: 'Natal Vintage Cozy', shortName: 'Tema Natal', desc: 'Tema musiman Hari Raya Natal (burgundy-cemara & emas)', swatch: '#8b1e24', isEventTheme: true, eventId: 'natal' },
  { id: 'event-tahun-baru', name: 'Tahun Baru Midnight Gold', shortName: 'Tahun Baru', desc: 'Tema musiman malam Tahun Baru obsidian & emas', swatch: '#d4af37', isEventTheme: true, eventId: 'tahun-baru' },
  { id: 'event-ramadhan', name: 'Ramadhan Kareem Sage', shortName: 'Ramadhan', desc: 'Tema musiman Ramadhan sage-gading & lentera', swatch: '#2e6b5e', isEventTheme: true, eventId: 'ramadhan' },
  { id: 'event-idul-fitri', name: 'Idul Fitri Ketupat Zamrud', shortName: 'Idul Fitri', desc: 'Tema musiman Lebaran hijau ketupat & emas', swatch: '#15803d', isEventTheme: true, eventId: 'idul-fitri' },
  { id: 'event-idul-adha', name: 'Idul Adha Mubarak Teal', shortName: 'Idul Adha', desc: 'Tema musiman Idul Adha teal-tembaga', swatch: '#d97706', isEventTheme: true, eventId: 'idul-adha' },
  { id: 'event-hut-ri', name: 'HUT RI 17 Agustus', shortName: 'HUT RI', desc: 'Tema musiman Kemerdekaan Merah Putih Nusantara', swatch: '#a91d22', isEventTheme: true, eventId: 'hut-ri' },
  { id: 'event-halloween', name: 'Halloween Spooky Night', shortName: 'Halloween', desc: 'Tema musiman Halloween gelap & oranye labu', swatch: '#e86a17', isEventTheme: true, eventId: 'halloween' }
];

export const DEFAULT_CONFIG = {
  language: 'id', // 'id' | 'en' | 'ja' | 'ko' | 'zh'
  workspaceMode: 'atelier', // 'atelier' (geometric-art studio) | 'xp' (classic XP desktop)
  studioTier: 'pro', // 'easy' | 'pro'
  uiTheme: 'atelier-noir', // 'atelier-noir' | 'xp' | 'darkroom' | 'coquette' | 'aero' | 'event-*'
  preferredBaseTheme: 'atelier-noir',
  lastAutoEventKey: '',
  dismissedEventKey: '',
  countdownSec: 5,
  lockHoldMs: 2000,
  maxFrames: 6,
  printLayout: 'xp-viewer', // 'xp-viewer' | 'polaroid-4r' | 'borderless'
  mirrorCamera: true,
  soundEnabled: true,
  masterVolume: 0.6,
  isMuted: false,
  autoPrint: false,
  recordRecap: true,
  showWatermark: true,
  cameraDeviceId: '',
  cameraFacing: 'user', // 'user' | 'environment'
  cameraResolution: '720p', // '720p' | '1080p'
  brightnessBoost: 1.0,
  gestureConfidence: 0.62,
  pinchSensitivity: 0.048,
  spotifySong: { url: '', title: '' }
};

export function loadConfig() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return { ...DEFAULT_CONFIG };
    const rawParsed = JSON.parse(saved);
    const merged = {
      ...DEFAULT_CONFIG,
      ...rawParsed,
      spotifySong: {
        ...DEFAULT_CONFIG.spotifySong,
        ...(rawParsed?.spotifySong || {})
      }
    };
    if (!merged.printLayout || merged.printLayout === 'retro-os') {
      merged.printLayout = 'xp-viewer';
    }
    return merged;
  } catch {
    return { ...DEFAULT_CONFIG };
  }
}

export function saveConfig(nextConfig) {
  const merged = { ...DEFAULT_CONFIG, ...nextConfig };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // Abaikan jika storage terbatas
  }
  return merged;
}

export function resetConfig() {
  localStorage.removeItem(STORAGE_KEY);
  return { ...DEFAULT_CONFIG };
}