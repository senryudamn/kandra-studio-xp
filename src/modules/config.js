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

export const DEFAULT_CONFIG = {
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