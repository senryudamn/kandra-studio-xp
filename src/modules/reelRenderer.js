export const REEL_CANVAS_W = 1200;
export const REEL_CANVAS_H = 800;
export const MIN_REEL_PHOTOS = 2;
export const MAX_REEL_PHOTOS = 24;
export const MAX_REEL_DURATION_MS = 15000;
export const REEL_MOSAIC_GRID = { cols: 24, rows: 30 };

export const REEL_ASPECT_PRESETS = [
  {
    id: 'ig-portrait',
    label: 'IG Carousel Portrait (4:5)',
    badge: '4:5 IG',
    width: 1080,
    height: 1350,
    defaultTilePx: 45
  },
  {
    id: 'ig-square',
    label: 'IG Carousel Square (1:1)',
    badge: '1:1 IG',
    width: 1080,
    height: 1080,
    defaultTilePx: 45
  },
  {
    id: 'tiktok-9-16',
    label: 'TikTok / IG Reels / Shorts (9:16)',
    badge: '9:16',
    width: 1080,
    height: 1920,
    defaultTilePx: 45
  },
  {
    id: 'classic-3-2',
    label: 'Klasik Foto / Street Reel (3:2)',
    badge: '3:2',
    width: 1200,
    height: 800,
    defaultTilePx: 40
  },
  {
    id: 'youtube-16-9',
    label: 'Landscape / YouTube (16:9)',
    badge: '16:9',
    width: 1280,
    height: 720,
    defaultTilePx: 40
  }
];

export const REEL_GRID_SIZES = [
  { id: '36', label: 'Halus (36 px)', px: 36 },
  { id: '45', label: 'Standar IG (45 px)', px: 45 },
  { id: '54', label: 'Besar (54 px)', px: 54 }
];

export function getAspectPreset(aspectId) {
  return REEL_ASPECT_PRESETS.find((p) => p.id === aspectId) || REEL_ASPECT_PRESETS[0];
}

export function computeSquareGridLayout(innerW, innerH, tileSizePx = 45) {
  const safeW = Math.max(100, Number(innerW) || 1080);
  const safeH = Math.max(100, Number(innerH) || 1350);
  const targetPx = Math.max(18, Math.min(120, Number(tileSizePx) || 45));
  const cols = Math.max(12, Math.round(safeW / targetPx));
  const cellSize = safeW / cols;
  const rows = Math.max(8, Math.ceil(safeH / cellSize));
  return { cols, rows, cellSize };
}

export function isCarouselVideoStyle(styleId, paperOutputMode = 'carousel') {
  if (styleId === 'pixel-grid-mosaic') return true;
  if (styleId === 'paper-stamp-cutout') return paperOutputMode === 'carousel';
  return false;
}

export const REEL_CUTOUT_SHAPES = [
  { id: 'auto', label: 'Bergantian Tiap Foto (Otomatis)' },
  { id: 'stamp', label: 'Perangko Bergigi' },
  { id: 'cat-pixel', label: 'Kucing Duduk Piksel' },
  { id: 'butterfly-pixel', label: 'Kupu-Kupu Piksel' },
  { id: 'cat-moon-pixel', label: 'Kucing & Bulan Sabit Piksel' },
  { id: 'spiral', label: 'Spiral Piksel & Kilau' },
  { id: 'maple', label: 'Daun Maple Terbang' },
  { id: 'hare', label: 'Kelinci Piksel' },
  { id: 'heart-pixel', label: 'Hati & Kilau Piksel' },
  { id: 'star-arch', label: 'Jendela Lengkung & Bintang' },
  { id: 'keyhole-scrap', label: 'Lubang Kunci Antik (Pinterest)' },
  { id: 'ticket-stub', label: 'Karcis Bioskop Retro (Pinterest)' },
  { id: 'puzzle-piece', label: 'Keping Puzzle Kolase (Pinterest)' }
];

const CUTOUT_CYCLE_ORDER = [
  'stamp',
  'cat-pixel',
  'butterfly-pixel',
  'cat-moon-pixel',
  'spiral',
  'maple',
  'hare',
  'heart-pixel',
  'star-arch',
  'keyhole-scrap',
  'ticket-stub',
  'puzzle-piece'
];

export function resolveSlideCutoutShape(cutoutShape = 'auto', slideIdx = 0) {
  if (cutoutShape && cutoutShape !== 'auto' && CUTOUT_CYCLE_ORDER.includes(cutoutShape)) {
    return cutoutShape;
  }
  const idx = ((Number(slideIdx) || 0) % CUTOUT_CYCLE_ORDER.length + CUTOUT_CYCLE_ORDER.length) % CUTOUT_CYCLE_ORDER.length;
  return CUTOUT_CYCLE_ORDER[idx];
}

export const REEL_ZINE_LAYOUTS = [
  { id: 'auto', label: 'Bergantian Tiap Foto (Otomatis)' },
  { id: 'triptych', label: '3-Panel Filmstrip & Anamorphic Flare' },
  { id: 'search-pill', label: 'Kapsul Pencarian & Grid Blur' },
  { id: 'risograph-split', label: 'Kolase Risograph Split Asimetris' },
  { id: 'solar-petal', label: 'Solarized & Sobekan Kelopak Krem' }
];

const ZINE_LAYOUT_ORDER = ['triptych', 'search-pill', 'risograph-split', 'solar-petal'];

export function resolveSlideZineLayout(zineLayout = 'auto', slideIdx = 0) {
  if (zineLayout && zineLayout !== 'auto' && ZINE_LAYOUT_ORDER.includes(zineLayout)) {
    return zineLayout;
  }
  const idx = ((Number(slideIdx) || 0) % ZINE_LAYOUT_ORDER.length + ZINE_LAYOUT_ORDER.length) % ZINE_LAYOUT_ORDER.length;
  return ZINE_LAYOUT_ORDER[idx];
}

export const REEL_STYLES = [
  {
    id: 'droste-pip',
    name: 'Frame-in-Frame Droste',
    shortName: 'Droste PiP',
    badge: 'REEL 01',
    desc: 'Zoom-out patah-patah (stop-motion): foto mengecil bertahap masuk ke 4 sudut kotak target.',
    usesTargetBox: true,
    usesCutout: false,
    usesCutoutShape: false,
    usesZineControls: false,
    usesAccent: false,
    supportsVideo: false,
    defaultSettings: {
      frameColor: '#E84A27',
      accentColor: '#E84A27',
      borderThickness: 'thick',
      slideMs: 1150,
      drosteSteps: 7,
      fitMode: 'cover',
      randomSpeed: 0.8,
      cutoutShape: 'auto',
      paperTexture: 'linen',
      paperBadgeMode: 'auto',
      paperOutputMode: 'carousel',
      zineLayout: 'auto',
      zineQueryText: 'hyperbl00m // kenangan.kdr',
      poeticNote: ''
    }
  },
  {
    id: 'pixel-grid-mosaic',
    name: 'Carousel Pixel Bleed & Grid',
    shortName: 'Carousel Grid',
    badge: 'REEL 02',
    desc: 'Carousel panorama (foto/MP4) dengan garis milimeter simetris & mosaik pixel bleed di batas slide.',
    usesTargetBox: false,
    usesCutout: false,
    usesCutoutShape: false,
    usesZineControls: false,
    usesAccent: false,
    supportsVideo: true,
    defaultSettings: {
      frameColor: '#111318',
      accentColor: '#F59E0B',
      borderThickness: 'none',
      slideMs: 1350,
      fitMode: 'cover',
      randomSpeed: 0.8,
      cutoutShape: 'auto',
      paperTexture: 'linen',
      paperBadgeMode: 'auto',
      paperOutputMode: 'carousel',
      zineLayout: 'auto',
      zineQueryText: 'hyperbl00m // kenangan.kdr',
      poeticNote: ''
    }
  },
  {
    id: 'paper-stamp-cutout',
    name: 'Scrapbook & Cutout Kertas',
    shortName: 'Cutout Scrapbook',
    badge: 'REEL 03',
    desc: 'Gabungan kertas linen lusuh/origami & lubang foto timbal-balik dengan 12+ pola piksel dan bentuk unik Pinterest.',
    usesTargetBox: false,
    usesCutout: false,
    usesCutoutShape: true,
    usesZineControls: false,
    usesAccent: false,
    supportsVideo: true,
    defaultSettings: {
      frameColor: '#EAEAE6',
      accentColor: '#FACC15',
      borderThickness: 'none',
      slideMs: 1350,
      fitMode: 'cover',
      randomSpeed: 0.8,
      cutoutShape: 'auto',
      paperTexture: 'linen',
      paperBadgeMode: 'auto',
      paperOutputMode: 'carousel',
      zineLayout: 'auto',
      zineQueryText: 'hyperbl00m // kenangan.kdr',
      poeticNote: ''
    }
  },
  {
    id: 'hyperbloom-zine',
    name: 'Hyperbloom Mixed-Media Zine',
    shortName: 'Hyperbloom Zine',
    badge: 'REEL 04',
    desc: 'Zine eksperimental: filmstrip 3-panel & flare anamorfik, kapsul search bar, risograph & kelopak sobek.',
    usesTargetBox: false,
    usesCutout: false,
    usesCutoutShape: false,
    usesZineControls: true,
    usesAccent: false,
    supportsVideo: false,
    defaultSettings: {
      frameColor: '#111318',
      accentColor: '#FACC15',
      borderThickness: 'none',
      slideMs: 1100,
      fitMode: 'cover',
      randomSpeed: 0.8,
      cutoutShape: 'auto',
      paperTexture: 'linen',
      paperBadgeMode: 'auto',
      paperOutputMode: 'single',
      zineLayout: 'auto',
      zineQueryText: 'hyperbl00m // kenangan.kdr',
      poeticNote: ''
    }
  }
];

export const REEL_FRAME_COLORS = [
  { id: 'terracotta', name: 'Merah Oranye', hex: '#E84A27' },
  { id: 'cream', name: 'Kertas Krem', hex: '#F3EFE2' },
  { id: 'matte-black', name: 'Hitam Matte', hex: '#111318' },
  { id: 'pure-white', name: 'Putih Bersih', hex: '#FFFFFF' },
  { id: 'xp-blue', name: 'Biru XP', hex: '#0058E6' },
  { id: 'emerald', name: 'Hijau Zamrud', hex: '#166534' }
];

export const REEL_BORDER_THICKNESSES = [
  { id: 'none', label: 'Tanpa Bingkai', ratio: 0 },
  { id: 'thin', label: 'Tipis', ratio: 0.015 },
  { id: 'medium', label: 'Sedang', ratio: 0.032 },
  { id: 'thick', label: 'Tebal', ratio: 0.052 }
];

const STYLE_TRANSITION_RATIO = {
  'droste-pip': 0.68,
  'pixel-grid-mosaic': 0.62,
  'paper-stamp-cutout': 0.28,
  'hyperbloom-zine': 0.26
};

export function getStyleMeta(styleId) {
  return REEL_STYLES.find((s) => s.id === styleId) || REEL_STYLES[0];
}

export function getStyleDefaultSettings(styleId) {
  return { ...getStyleMeta(styleId).defaultSettings };
}

export function getBorderThicknessPx(thicknessId, canvasW = REEL_CANVAS_W) {
  const found = REEL_BORDER_THICKNESSES.find((t) => t.id === thicknessId);
  if (!found || found.ratio <= 0) return 0;
  return Math.max(4, Math.round(canvasW * found.ratio));
}

export function clampNormBox(box = {}) {
  const cx = Number.isFinite(Number(box.cx)) ? Number(box.cx) : 0.5;
  const cy = Number.isFinite(Number(box.cy)) ? Number(box.cy) : 0.5;
  const scale = Number.isFinite(Number(box.scale)) ? Number(box.scale) : 0.28;
  return {
    cx: Math.max(0.15, Math.min(0.85, cx)),
    cy: Math.max(0.15, Math.min(0.85, cy)),
    scale: Math.max(0.16, Math.min(0.55, scale))
  };
}

export function boxToNormCorners(box = {}) {
  const safe = clampNormBox(box);
  const hw = safe.scale * 0.5;
  const hh = safe.scale * 0.5;
  const x0 = Math.max(0, safe.cx - hw);
  const x1 = Math.min(1, safe.cx + hw);
  const y0 = Math.max(0, safe.cy - hh);
  const y1 = Math.min(1, safe.cy + hh);
  return [
    { x: x0, y: y0 },
    { x: x1, y: y0 },
    { x: x1, y: y1 },
    { x: x0, y: y1 }
  ];
}

export function clampNormCorners(corners, fallbackBox) {
  if (!Array.isArray(corners) || corners.length !== 4) {
    return boxToNormCorners(fallbackBox);
  }
  return corners.map((pt, idx) => {
    const def = boxToNormCorners(fallbackBox)[idx];
    const x = Number.isFinite(Number(pt?.x)) ? Number(pt.x) : def.x;
    const y = Number.isFinite(Number(pt?.y)) ? Number(pt.y) : def.y;
    return {
      x: Math.max(0, Math.min(1, x)),
      y: Math.max(0, Math.min(1, y))
    };
  });
}

export function computeCoverRect(srcW, srcH, dstX, dstY, dstW, dstH) {
  const safeSrcW = Math.max(1, Number(srcW) || 1);
  const safeSrcH = Math.max(1, Number(srcH) || 1);
  const srcAspect = safeSrcW / safeSrcH;
  const dstAspect = Math.max(0.01, dstW / Math.max(1, dstH));

  let sx = 0;
  let sy = 0;
  let sw = safeSrcW;
  let sh = safeSrcH;

  if (srcAspect > dstAspect) {
    sw = Math.round(safeSrcH * dstAspect);
    sx = Math.round((safeSrcW - sw) * 0.5);
  } else if (srcAspect < dstAspect) {
    sh = Math.round(safeSrcW / dstAspect);
    sy = Math.round((safeSrcH - sh) * 0.5);
  }

  return { sx, sy, sw, sh, dx: dstX, dy: dstY, dw: dstW, dh: dstH };
}

export function computeContainRect(srcW, srcH, dstX, dstY, dstW, dstH) {
  const safeSrcW = Math.max(1, Number(srcW) || 1);
  const safeSrcH = Math.max(1, Number(srcH) || 1);
  const scale = Math.min(dstW / safeSrcW, dstH / safeSrcH);
  const dw = Math.max(1, Math.round(safeSrcW * scale));
  const dh = Math.max(1, Math.round(safeSrcH * scale));
  const dx = Math.round(dstX + (dstW - dw) * 0.5);
  const dy = Math.round(dstY + (dstH - dh) * 0.5);

  return { sx: 0, sy: 0, sw: safeSrcW, sh: safeSrcH, dx, dy, dw, dh };
}

export function computeReelTimeline(photoCount, slideMs = 1100, styleId = 'droste-pip') {
  const count = Math.floor(Number(photoCount) || 0);
  if (count < MIN_REEL_PHOTOS) {
    return {
      valid: false,
      photoCount: count,
      segmentMs: 0,
      holdMs: 0,
      transitionMs: 0,
      totalMs: 0
    };
  }

  let segmentMs = Math.max(700, Math.min(MAX_REEL_DURATION_MS, Math.round(Number(slideMs) || 1100)));
  if (!isCarouselVideoStyle(styleId) && count * segmentMs > MAX_REEL_DURATION_MS) {
    segmentMs = Math.max(450, Math.floor(MAX_REEL_DURATION_MS / count));
  }
  const ratio = STYLE_TRANSITION_RATIO[styleId] ?? 0.54;
  const rawTrans = Math.round(segmentMs * ratio);
  const transitionMs = Math.max(200, Math.min(Math.floor(segmentMs * 0.72), rawTrans));
  const holdMs = Math.max(150, segmentMs - transitionMs);

  return {
    valid: true,
    photoCount: count,
    segmentMs,
    holdMs,
    transitionMs,
    totalMs: count * segmentMs
  };
}

export function sampleTimelineAt(timeline, timeMs = 0) {
  if (!timeline?.valid || timeline.totalMs <= 0 || timeline.photoCount < MIN_REEL_PHOTOS) {
    return {
      segmentIdx: 0,
      nextIdx: 0,
      localMs: 0,
      inTransition: false,
      transProgress: 0
    };
  }

  const safeTime = ((Number(timeMs) || 0) % timeline.totalMs + timeline.totalMs) % timeline.totalMs;
  const segmentIdx = Math.min(timeline.photoCount - 1, Math.floor(safeTime / timeline.segmentMs));
  const nextIdx = (segmentIdx + 1) % timeline.photoCount;
  const localMs = safeTime - segmentIdx * timeline.segmentMs;
  const inTransition = localMs >= timeline.holdMs;
  const transProgress = inTransition
    ? Math.max(0, Math.min(1, (localMs - timeline.holdMs) / Math.max(1, timeline.transitionMs)))
    : 0;

  return {
    segmentIdx,
    nextIdx,
    localMs,
    inTransition,
    transProgress
  };
}

function easeInOutCubic(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Discrete stepped stop-motion progress ("patah-patah" IG cadence) for REEL 01 transitions.
 * Holds identical values inside each quantization bucket (~7-9 FPS feel) and jumps immediately
 * onto the first shrink keyframe after hold ends.
 */
export function computeSteppedProgress(t, steps = 7) {
  const x = Math.max(0, Math.min(1, Number(t) || 0));
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const count = Math.max(2, Math.round(Number(steps) || 7));
  const idx = Math.min(count - 1, Math.floor(x * count));
  return (idx + 1) / (count + 1);
}

/**
 * Computes continuous horizontal camera offset across interconnected carousel slides.
 */
export function computeCarouselScrollX(timeline, timeMs = 0, slideWidth = REEL_CANVAS_W) {
  if (!timeline?.valid || timeline.photoCount < MIN_REEL_PHOTOS) return 0;
  const sample = sampleTimelineAt(timeline, timeMs);
  const base = sample.segmentIdx * slideWidth;
  if (!sample.inTransition) return base;
  return base + easeInOutCubic(sample.transProgress) * slideWidth;
}

export function extractGalleryPhotoSources(galleryItems = []) {
  if (!Array.isArray(galleryItems)) return [];
  const results = [];

  for (let i = 0; i < galleryItems.length; i += 1) {
    const item = galleryItems[i];
    if (!item) continue;
    const baseLabel = `${item.filterName || 'Sesi'} (${item.timestamp || i + 1})`;
    const raw = item.rawComposite;

    const stripPhotos = Array.isArray(raw?._stripData?.photos)
      ? raw._stripData.photos.filter(Boolean)
      : [];
    if (stripPhotos.length > 0) {
      stripPhotos.forEach((canvas, idx) => {
        results.push({
          id: `${item.id || `gal-${i}`}-strip-${idx}`,
          label: `${baseLabel} #${idx + 1}`,
          canvas
        });
      });
      continue;
    }

    const slotPhotos = Array.isArray(raw?._slotPhotos)
      ? raw._slotPhotos.filter(Boolean)
      : [];
    if (slotPhotos.length > 0) {
      slotPhotos.forEach((canvas, idx) => {
        results.push({
          id: `${item.id || `gal-${i}`}-slot-${idx}`,
          label: `${baseLabel} #${idx + 1}`,
          canvas
        });
      });
      continue;
    }

    if (raw && typeof raw.width === 'number' && typeof raw.height === 'number' && raw.width > 0) {
      results.push({
        id: `${item.id || `gal-${i}`}-raw`,
        label: baseLabel,
        canvas: raw
      });
      continue;
    }

    if (typeof item.dataUrl === 'string' && item.dataUrl.trim()) {
      results.push({
        id: `${item.id || `gal-${i}`}-img`,
        label: baseLabel,
        dataUrl: item.dataUrl.trim()
      });
    }
  }

  return results;
}

function getSourceImage(photo) {
  if (photo?.video) {
    const v = photo.video;
    if (typeof v.readyState !== 'number' || v.readyState >= 2) {
      return v;
    }
  }
  return photo?.canvas || photo?.image || null;
}

function getSourceDims(img) {
  if (!img) return { w: 1080, h: 1350 };
  return {
    w: Math.max(1, img.naturalWidth || img.videoWidth || img.width || 1080),
    h: Math.max(1, img.naturalHeight || img.videoHeight || img.height || 1350)
  };
}

function getStyleFilterCss(styleId) {
  if (styleId === 'droste-pip') return 'contrast(1.07) saturate(1.1) sepia(0.08)';
  if (styleId === 'pixel-grid-mosaic') return 'contrast(1.1) saturate(1.12)';
  return 'contrast(1.06) saturate(1.08)';
}

export function computeTargetRectPx(normBox, innerRect) {
  const box = clampNormBox(normBox);
  const w = Math.max(40, Math.round(innerRect.w * box.scale));
  const h = Math.max(27, Math.round(innerRect.h * box.scale));
  const rawX = Math.round(innerRect.x + innerRect.w * box.cx - w * 0.5);
  const rawY = Math.round(innerRect.y + innerRect.h * box.cy - h * 0.5);
  const x = Math.max(innerRect.x + 4, Math.min(innerRect.x + innerRect.w - w - 4, rawX));
  const y = Math.max(innerRect.y + 4, Math.min(innerRect.y + innerRect.h - h - 4, rawY));
  return { x, y, w, h };
}

export function computeTargetQuadPx(cornersOrPhoto, innerRect) {
  const normCorners = Array.isArray(cornersOrPhoto)
    ? clampNormCorners(cornersOrPhoto)
    : clampNormCorners(cornersOrPhoto?.targetCorners, cornersOrPhoto?.targetBox);
  return normCorners.map((pt) => ({
    x: innerRect.x + innerRect.w * pt.x,
    y: innerRect.y + innerRect.h * pt.y
  }));
}

function rectToQuad(rect) {
  return [
    { x: rect.x, y: rect.y },
    { x: rect.x + rect.w, y: rect.y },
    { x: rect.x + rect.w, y: rect.y + rect.h },
    { x: rect.x, y: rect.y + rect.h }
  ];
}

function bilerpPoint(quad, u, v) {
  const [tl, tr, br, bl] = quad;
  const topX = tl.x + (tr.x - tl.x) * u;
  const topY = tl.y + (tr.y - tl.y) * u;
  const botX = bl.x + (br.x - bl.x) * u;
  const botY = bl.y + (br.y - bl.y) * u;
  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v
  };
}

function solveQuadHomography(quad) {
  const [p0, p1, p2, p3] = quad;
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;

  let g = 0;
  let h = 0;
  if (Math.abs(dx3) > 1e-6 || Math.abs(dy3) > 1e-6) {
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-6) return null;
    g = (dx3 * dy2 - dx2 * dy3) / det;
    h = (dx1 * dy3 - dx3 * dy1) / det;
  }

  return {
    a: p1.x - p0.x + g * p1.x,
    b: p3.x - p0.x + h * p3.x,
    c: p0.x,
    d: p1.y - p0.y + g * p1.y,
    e: p3.y - p0.y + h * p3.y,
    f: p0.y,
    g,
    h
  };
}

function projectQuadPoint(quad, homography, u, v) {
  if (homography) {
    const w = homography.g * u + homography.h * v + 1;
    if (w > 0.05) {
      return {
        x: (homography.a * u + homography.b * v + homography.c) / w,
        y: (homography.d * u + homography.e * v + homography.f) / w
      };
    }
  }
  return bilerpPoint(quad, u, v);
}

export function computeTargetQuadInQuad(photo, outerQuad) {
  const normCorners = clampNormCorners(photo?.targetCorners, photo?.targetBox);
  const homography = solveQuadHomography(outerQuad);
  return normCorners.map((pt) => projectQuadPoint(outerQuad, homography, pt.x, pt.y));
}

function lerpQuad(quadA, quadB, t) {
  return quadA.map((pa, idx) => ({
    x: pa.x + (quadB[idx].x - pa.x) * t,
    y: pa.y + (quadB[idx].y - pa.y) * t
  }));
}

function zoomQuadAround(quad, cx, cy, zoom) {
  return quad.map((pt) => ({
    x: cx + (pt.x - cx) * zoom,
    y: cy + (pt.y - cy) * zoom
  }));
}

function traceQuadClip(ctx, quad) {
  ctx.beginPath();
  ctx.moveTo(quad[0].x, quad[0].y);
  ctx.lineTo(quad[1].x, quad[1].y);
  ctx.lineTo(quad[2].x, quad[2].y);
  ctx.lineTo(quad[3].x, quad[3].y);
  ctx.closePath();
}

function drawTexturedTriangle(ctx, img, sx0, sy0, sx1, sy1, sx2, sy2, p0, p1, p2) {
  const du1 = sx1 - sx0;
  const dv1 = sy1 - sy0;
  const du2 = sx2 - sx0;
  const dv2 = sy2 - sy0;
  const det = du1 * dv2 - du2 * dv1;
  if (Math.abs(det) < 1e-5) return;

  const a = ((p1.x - p0.x) * dv2 - (p2.x - p0.x) * dv1) / det;
  const b = ((p1.y - p0.y) * dv2 - (p2.y - p0.y) * dv1) / det;
  const c = ((p2.x - p0.x) * du1 - (p1.x - p0.x) * du2) / det;
  const d = ((p2.y - p0.y) * du1 - (p1.y - p0.y) * du2) / det;
  const e = p0.x - a * sx0 - c * sy0;
  const f = p0.y - b * sx0 - d * sy0;

  // Pad triangle clip slightly from centroid to eliminate subpixel cracks between adjacent triangles
  const cx = (p0.x + p1.x + p2.x) / 3;
  const cy = (p0.y + p1.y + p2.y) / 3;
  const padPt = (p) => {
    const dx = p.x - cx;
    const dy = p.y - cy;
    const len = Math.hypot(dx, dy) || 1;
    return { x: p.x + (dx / len) * 0.75, y: p.y + (dy / len) * 0.75 };
  };
  const q0 = padPt(p0);
  const q1 = padPt(p1);
  const q2 = padPt(p2);

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(q0.x, q0.y);
  ctx.lineTo(q1.x, q1.y);
  ctx.lineTo(q2.x, q2.y);
  ctx.closePath();
  ctx.clip();
  ctx.transform(a, b, c, d, e, f);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}

function isAxisAlignedRectQuad(quad) {
  const [tl, tr, br, bl] = quad;
  return (
    Math.abs(tl.y - tr.y) < 0.75 &&
    Math.abs(bl.y - br.y) < 0.75 &&
    Math.abs(tl.x - bl.x) < 0.75 &&
    Math.abs(tr.x - br.x) < 0.75 &&
    tr.x > tl.x + 1 &&
    bl.y > tl.y + 1
  );
}

let cachedDonorCanvas = null;
const staticImageCache = typeof WeakMap !== 'undefined' ? new WeakMap() : null;

function getStagedSourceCanvas(photo, img, w, h, fitMode, filterCss, matteColor) {
  if (typeof document === 'undefined' || !img) return null;
  const sw = Math.max(1, Math.round(w));
  const sh = Math.max(1, Math.round(h));

  if (!photo?.isVideo && staticImageCache && typeof img === 'object') {
    const key = `${sw}x${sh}:${fitMode}:${filterCss}:${matteColor}`;
    const entry = staticImageCache.get(img);
    if (entry && entry.key === key) return entry.canvas;
    const c = document.createElement('canvas');
    c.width = sw;
    c.height = sh;
    const cctx = c.getContext('2d');
    if (cctx) {
      drawPhotoInRect(cctx, img, { x: 0, y: 0, w: sw, h: sh }, { fitMode, matteColor, filterCss, skipCache: true });
      staticImageCache.set(img, { key, canvas: c });
      return c;
    }
  }

  if (!cachedDonorCanvas) cachedDonorCanvas = document.createElement('canvas');
  if (cachedDonorCanvas.width !== sw || cachedDonorCanvas.height !== sh) {
    cachedDonorCanvas.width = sw;
    cachedDonorCanvas.height = sh;
  }
  const dctx = cachedDonorCanvas.getContext('2d');
  if (!dctx) return null;
  drawPhotoInRect(dctx, img, { x: 0, y: 0, w: sw, h: sh }, { fitMode, matteColor, filterCss, skipCache: true });
  return cachedDonorCanvas;
}

export function drawPhotoInQuad(
  ctx,
  img,
  quad,
  { fitMode = 'cover', matteColor = '#111318', filterCss = 'none', isVideo = false, steps = 6, refW = 0, refH = 0 } = {}
) {
  if (!img || !Array.isArray(quad) || quad.length !== 4) return;
  const [tl, tr, br, bl] = quad;
  const avgW = Math.max(8, (Math.hypot(tr.x - tl.x, tr.y - tl.y) + Math.hypot(br.x - bl.x, br.y - bl.y)) * 0.5);
  const avgH = Math.max(8, (Math.hypot(bl.x - tl.x, br.y - tl.y) + Math.hypot(br.x - tr.x, br.y - tr.y)) * 0.5);
  const frameW = refW > 0 ? Math.max(8, Math.round(refW)) : Math.round(avgW);
  const frameH = refH > 0 ? Math.max(8, Math.round(refH)) : Math.round(avgH);

  // Use pre-filtered source staged at exact reference canvas framing (refW x refH) so nested
  // images never re-crop or drift when placed inside quads of different aspect ratios.
  let drawImg = img;
  let spec;
  const cachedSrc = !isVideo
    ? getStagedSourceCanvas({ isVideo: false }, img, frameW, frameH, fitMode, filterCss, matteColor)
    : null;
  if (cachedSrc) {
    drawImg = cachedSrc;
    spec = { sx: 0, sy: 0, sw: cachedSrc.width, sh: cachedSrc.height, dx: 0, dy: 0, dw: cachedSrc.width, dh: cachedSrc.height };
  } else {
    const dims = getSourceDims(img);
    spec =
      fitMode === 'contain'
        ? computeContainRect(dims.w, dims.h, 0, 0, frameW, frameH)
        : computeCoverRect(dims.w, dims.h, 0, 0, frameW, frameH);
  }

  if (isAxisAlignedRectQuad(quad)) {
    const qw = Math.max(1, tr.x - tl.x);
    const qh = Math.max(1, bl.y - tl.y);
    ctx.save();
    ctx.beginPath();
    ctx.rect(tl.x, tl.y, qw, qh);
    ctx.clip();
    if (fitMode === 'contain' && !cachedSrc) {
      ctx.fillStyle = matteColor;
      ctx.fillRect(tl.x, tl.y, qw, qh);
    }
    if (!cachedSrc && 'filter' in ctx && filterCss !== 'none') {
      ctx.filter = filterCss;
    }
    const dx = tl.x + ((spec.dx ?? 0) / frameW) * qw;
    const dy = tl.y + ((spec.dy ?? 0) / frameH) * qh;
    const dw = ((spec.dw ?? frameW) / frameW) * qw;
    const dh = ((spec.dh ?? frameH) / frameH) * qh;
    ctx.drawImage(drawImg, spec.sx, spec.sy, spec.sw, spec.sh, dx, dy, dw, dh);
    ctx.restore();
    return;
  }

  ctx.save();
  traceQuadClip(ctx, quad);
  ctx.clip();
  if (fitMode === 'contain' && !cachedSrc) {
    ctx.fillStyle = matteColor;
    ctx.fillRect(
      Math.min(tl.x, tr.x, br.x, bl.x) - 2,
      Math.min(tl.y, tr.y, br.y, bl.y) - 2,
      Math.max(tl.x, tr.x, br.x, bl.x) - Math.min(tl.x, tr.x, br.x, bl.x) + 4,
      Math.max(tl.y, tr.y, br.y, bl.y) - Math.min(tl.y, tr.y, br.y, bl.y) + 4
    );
  }
  if (!cachedSrc && 'filter' in ctx && filterCss !== 'none') {
    ctx.filter = filterCss;
  }

  const targetQuad =
    fitMode === 'contain' && !cachedSrc
      ? [
          { x: spec.dx / frameW, y: spec.dy / frameH },
          { x: (spec.dx + spec.dw) / frameW, y: spec.dy / frameH },
          { x: (spec.dx + spec.dw) / frameW, y: (spec.dy + spec.dh) / frameH },
          { x: spec.dx / frameW, y: (spec.dy + spec.dh) / frameH }
        ]
      : [
          { x: 0, y: 0 },
          { x: 1, y: 0 },
          { x: 1, y: 1 },
          { x: 0, y: 1 }
        ];
  const homography = solveQuadHomography(quad);

  for (let iv = 0; iv < steps; iv += 1) {
    const tv0 = iv / steps;
    const tv1 = (iv + 1) / steps;
    const sy0 = spec.sy + spec.sh * tv0;
    const sy1 = spec.sy + spec.sh * tv1;
    const u0x0 = targetQuad[0].x + (targetQuad[3].x - targetQuad[0].x) * tv0;
    const v0y0 = targetQuad[0].y + (targetQuad[3].y - targetQuad[0].y) * tv0;
    const u1x1 = targetQuad[0].x + (targetQuad[3].x - targetQuad[0].x) * tv1;
    const v1y1 = targetQuad[0].y + (targetQuad[3].y - targetQuad[0].y) * tv1;
    const uw = targetQuad[1].x - targetQuad[0].x;
    const vh = targetQuad[2].y - targetQuad[1].y;
    for (let iu = 0; iu < steps; iu += 1) {
      const tu0 = iu / steps;
      const tu1 = (iu + 1) / steps;
      const sx0 = spec.sx + spec.sw * tu0;
      const sx1 = spec.sx + spec.sw * tu1;

      const p00 = projectQuadPoint(quad, homography, u0x0 + uw * tu0, v0y0);
      const p10 = projectQuadPoint(quad, homography, u0x0 + uw * tu1, v0y0);
      const p11 = projectQuadPoint(quad, homography, u1x1 + uw * tu1, v1y1);
      const p01 = projectQuadPoint(quad, homography, u1x1 + uw * tu0, v1y1);

      drawTexturedTriangle(ctx, drawImg, sx0, sy0, sx1, sy0, sx0, sy1, p00, p10, p01);
      drawTexturedTriangle(ctx, drawImg, sx1, sy0, sx1, sy1, sx0, sy1, p10, p11, p01);
    }
  }
  ctx.restore();
}

function drawPhotoInRect(
  ctx,
  img,
  rect,
  {
    fitMode = 'cover',
    matteColor = '#111318',
    filterCss = 'none',
    zoom = 1,
    originX = null,
    originY = null,
    isVideo = false,
    skipCache = false
  } = {}
) {
  if (!img) return;
  let drawImg = img;
  let drawSpec;

  const cachedSrc =
    !skipCache && !isVideo
      ? getStagedSourceCanvas(
          { isVideo: false },
          img,
          Math.max(64, Math.round(rect.w)),
          Math.max(64, Math.round(rect.h)),
          fitMode,
          filterCss,
          matteColor
        )
      : null;

  if (cachedSrc) {
    drawImg = cachedSrc;
    drawSpec = {
      sx: 0,
      sy: 0,
      sw: cachedSrc.width,
      sh: cachedSrc.height,
      dx: rect.x,
      dy: rect.y,
      dw: rect.w,
      dh: rect.h
    };
  } else {
    const dims = getSourceDims(img);
    drawSpec =
      fitMode === 'contain'
        ? computeContainRect(dims.w, dims.h, rect.x, rect.y, rect.w, rect.h)
        : computeCoverRect(dims.w, dims.h, rect.x, rect.y, rect.w, rect.h);
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(rect.x, rect.y, rect.w, rect.h);
  ctx.clip();

  if (fitMode === 'contain' && !cachedSrc) {
    ctx.fillStyle = matteColor;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
  }

  if (zoom !== 1) {
    const cx = originX ?? rect.x + rect.w * 0.5;
    const cy = originY ?? rect.y + rect.h * 0.5;
    ctx.translate(cx, cy);
    ctx.scale(zoom, zoom);
    ctx.translate(-cx, -cy);
  }

  if (!cachedSrc && 'filter' in ctx && filterCss !== 'none') {
    ctx.filter = filterCss;
  }

  ctx.drawImage(
    drawImg,
    drawSpec.sx,
    drawSpec.sy,
    drawSpec.sw,
    drawSpec.sh,
    drawSpec.dx,
    drawSpec.dy,
    drawSpec.dw,
    drawSpec.dh
  );
  ctx.restore();
}

function drawOuterFrame(ctx, canvasW, canvasH, frameColor, borderPx) {
  if (borderPx <= 0) return;
  ctx.save();
  ctx.fillStyle = frameColor || '#E84A27';
  ctx.fillRect(0, 0, canvasW, borderPx);
  ctx.fillRect(0, canvasH - borderPx, canvasW, borderPx);
  ctx.fillRect(0, borderPx, borderPx, canvasH - borderPx * 2);
  ctx.fillRect(canvasW - borderPx, borderPx, borderPx, canvasH - borderPx * 2);
  ctx.restore();
}

function hash2D(c, r, seed = 17) {
  const n = Math.sin((c + 1) * 127.1 + (r + 1) * 311.7 + seed * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Draws a photo into destQuad while persisting previous shrunk photos inside its 4-corner target quad.
 * Recursively keeps nested shrunk photos visible (depth <= 2) so no shrunk photo ever vanishes.
 */
function drawDrostePhotoWithInset(ctx, photos, idx, destQuad, opts, depth = 0) {
  const count = photos.length;
  if (count === 0) return;
  const safeIdx = ((idx % count) + count) % count;
  const photo = photos[safeIdx];
  drawPhotoInQuad(ctx, getSourceImage(photo), destQuad, {
    ...opts,
    isVideo: Boolean(photo?.isVideo),
    steps: depth === 0 ? 7 : depth === 1 ? 5 : 4
  });

  if (count >= 2 && depth < 3) {
    const prevIdx = (safeIdx - 1 + count) % count;
    const insetQuad = computeTargetQuadInQuad(photo, destQuad);
    drawDrostePhotoWithInset(ctx, photos, prevIdx, insetQuad, opts, depth + 1);
    if (opts.borderPx > 0) {
      ctx.save();
      traceQuadClip(ctx, insetQuad);
      ctx.strokeStyle = 'rgba(0,0,0,0.28)';
      ctx.lineWidth = Math.max(3, Math.round(7 / (depth + 1)));
      ctx.stroke();
      ctx.strokeStyle = opts.frameColor;
      ctx.lineWidth = Math.max(1.5, Math.round(4 / (depth + 1)));
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.save();
      traceQuadClip(ctx, insetQuad);
      ctx.strokeStyle = 'rgba(0,0,0,0.22)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }
  }
}

/**
 * REEL 01: Locked-scale 4-corner optical Droste pull-back with persistent landed inset.
 */
function renderDrosteTransition(ctx, photos, currIdx, nextIdx, innerRect, t, opts) {
  const u = computeSteppedProgress(t, opts.drosteSteps ?? 7);
  const outerQuad = rectToQuad(innerRect);
  const nextPhoto = photos[nextIdx];
  const nextTargetQuad = computeTargetQuadInQuad(nextPhoto, outerQuad);
  const targetCx = (nextTargetQuad[0].x + nextTargetQuad[1].x + nextTargetQuad[2].x + nextTargetQuad[3].x) * 0.25;
  const targetCy = (nextTargetQuad[0].y + nextTargetQuad[1].y + nextTargetQuad[2].y + nextTargetQuad[3].y) * 0.25;
  const targetSpanW = Math.max(
    40,
    Math.hypot(nextTargetQuad[1].x - nextTargetQuad[0].x, nextTargetQuad[1].y - nextTargetQuad[0].y)
  );
  const targetRatio = Math.max(0.10, Math.min(0.85, targetSpanW / Math.max(1, innerRect.w)));
  const maxStartZoom = Math.min(2.6, Math.max(1.4, (innerRect.w / targetSpanW) * 0.48));
  const nextZoom = Math.pow(maxStartZoom, 1 - u);

  drawPhotoInRect(ctx, getSourceImage(nextPhoto), innerRect, {
    ...opts,
    isVideo: Boolean(nextPhoto?.isVideo),
    zoom: nextZoom,
    originX: targetCx,
    originY: targetCy
  });

  // Exponential geometric shrink step: equal perceptual ratio per stop-motion click (~72% -> 56% -> 44% -> 34%...)
  const currScale = Math.pow(targetRatio, u);
  const geomLerp = (1 - currScale) / Math.max(1e-4, 1 - targetRatio);
  const zoomedTargetQuad = zoomQuadAround(nextTargetQuad, targetCx, targetCy, nextZoom);
  const pipQuad = lerpQuad(outerQuad, zoomedTargetQuad, geomLerp);

  drawDrostePhotoWithInset(ctx, photos, currIdx, pipQuad, opts, 0);
  if (opts.borderPx > 0) {
    ctx.save();
    traceQuadClip(ctx, pipQuad);
    ctx.strokeStyle = 'rgba(0,0,0,0.32)';
    ctx.lineWidth = Math.max(4, Math.round(9 * u));
    ctx.stroke();
    ctx.strokeStyle = opts.frameColor;
    ctx.lineWidth = Math.max(2, Math.round(5 * u));
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    traceQuadClip(ctx, pipQuad);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

export function computeTileSourceSlice(fullSpec, normSlice = { u0: 0, v0: 0, u1: 1, v1: 1 }) {
  const u0 = Math.max(0, Math.min(1, Number(normSlice.u0) || 0));
  const v0 = Math.max(0, Math.min(1, Number(normSlice.v0) || 0));
  const u1 = Math.max(u0 + 0.01, Math.min(1, Number(normSlice.u1) ?? 1));
  const v1 = Math.max(v0 + 0.01, Math.min(1, Number(normSlice.v1) ?? 1));
  return {
    sx: Math.round(fullSpec.sx + fullSpec.sw * u0),
    sy: Math.round(fullSpec.sy + fullSpec.sh * v0),
    sw: Math.max(1, Math.round(fullSpec.sw * (u1 - u0))),
    sh: Math.max(1, Math.round(fullSpec.sh * (v1 - v0)))
  };
}

function drawPhotoTileSlice(ctx, img, tileRect, normSlice, targetW, targetH, { filterCss = 'none', alpha = 1 } = {}) {
  if (!img || alpha <= 0.01) return;
  const dims = getSourceDims(img);
  const full = computeCoverRect(dims.w, dims.h, 0, 0, targetW, targetH);
  const slice = computeTileSourceSlice(full, normSlice);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  if ('filter' in ctx) ctx.filter = filterCss;
  ctx.drawImage(img, slice.sx, slice.sy, slice.sw, slice.sh, tileRect.x, tileRect.y, tileRect.w, tileRect.h);
  ctx.restore();
}

function getBleedSpanCols(cols) {
  return Math.max(6, Math.round(cols * 0.75));
}

export function isRightEdgeMosaicCol(col, cols = REEL_MOSAIC_GRID.cols) {
  const span = getBleedSpanCols(cols);
  return col >= Math.max(0, cols - span) && col < cols;
}

/**
 * Crisp binary A/B blink state (0 = show Image A underneath, 1 = show opaque Image B tile).
 * Uses dual-harmonic asynchronous triggers per square with zero translucent opacity gradient.
 * randomSpeed === 0 keeps mosaic static (1).
 */
export function computeMosaicTileAlpha(
  baseNoise,
  timeMs = 0,
  phase = 0,
  randomSpeed = 0.8,
  freqJitter = 1.0
) {
  const spd = Math.max(0, Number(randomSpeed) || 0);
  if (spd === 0) return 1;
  const tSec = Math.max(0, Number(timeMs) || 0) / 1000;
  const w = 2.2 * spd * Math.max(0.35, Number(freqJitter) || 1);
  const stepWave = Math.sin(tSec * w + phase) + 0.45 * Math.sin(tSec * (w * 1.618034) + phase * 1.93);
  return stepWave >= -0.05 ? 1 : 0;
}

/**
 * REEL 02: Panorama square millimeter grid + 3/4 mosaic zone:
 * - Left 1/4: 100% clean
 * - Inner 1/4 (25%..50%): subtle sparse sprinkle strictly at top OR bottom edge
 * - Right 1/2 (50%..100%): full-height broken abstract A/B scatter
 */
function drawPixelGridSingleSlide(ctx, photos, slideIdx, slideRect, timeMs, opts) {
  const { cols, rows, cellSize } = computeSquareGridLayout(slideRect.w, slideRect.h, opts.tileSizePx);
  const count = photos.length;
  const safeIdx = Math.max(0, Math.min(count - 1, slideIdx));
  const photo = photos[safeIdx];
  const nextPhoto = safeIdx < count - 1 ? photos[safeIdx + 1] : null;
  const bleedSpan = getBleedSpanCols(cols);
  const quarterStartCol = Math.max(0, cols - bleedSpan);
  const halfStartCol = Math.floor(cols * 0.5);
  const randomSpeed = opts.randomSpeed ?? 0.8;

  drawPhotoInRect(ctx, getSourceImage(photo), slideRect, {
    ...opts,
    isVideo: Boolean(photo?.isVideo)
  });

  if (nextPhoto) {
    const seamSeed = safeIdx * 37 + 19;
    const nextImg = getSourceImage(nextPhoto);
    // Stage donor image/video frame ONCE so 100+ tile draws blit instantaneously with zero per-tile shader lag
    const stagedDonor = getStagedSourceCanvas(
      nextPhoto,
      nextImg,
      slideRect.w,
      slideRect.h,
      opts.fitMode,
      opts.filterCss,
      opts.matteColor
    );
    const cornerBandRows = Math.max(2, Math.floor(rows * 0.24));
    const innerUsesTop = safeIdx % 2 === 0;
    const halfColsSpan = Math.max(1, cols - halfStartCol - 1);

    for (let r = 0; r < rows; r += 1) {
      for (let c = quarterStartCol; c < cols; c += 1) {
        const inInnerQuarter = c < halfStartCol;
        if (inInnerQuarter) {
          const inAllowedCorner = innerUsesTop ? r < cornerBandRows : r >= rows - cornerBandRows;
          if (!inAllowedCorner) continue;
        }

        const distRight = cols - 1 - c;
        const fineNoise = hash2D(c, r, seamSeed + 11);
        const clusterNoise = hash2D(Math.floor(c / 2), Math.floor(r / 2), seamSeed + 5);
        const breakupNoise = hash2D(c * 2 + (r % 2), r * 2 + (c % 2), seamSeed + 83);
        const mixed = fineNoise * 0.78 + clusterNoise * 0.22;

        if (inInnerQuarter) {
          // Sparse delicate corner accent in the 25%..50% quarter
          if (mixed < 0.64) continue;
        } else {
          // Full vertical height, airy scattered mosaic across the right 50%..100%
          const normDistHalf = Math.min(1, distRight / halfColsSpan);
          const threshold = 0.30 + Math.pow(normDistHalf, 0.74) * 0.34;
          if (mixed < threshold) continue;
          if (clusterNoise > 0.86 && breakupNoise < 0.38) continue;
        }

        const phase = hash2D(c, r, seamSeed + 307) * Math.PI * 2;
        const freqJitter = 0.55 + 1.2 * hash2D(c, r, seamSeed + 211);
        const tileState = computeMosaicTileAlpha(mixed, timeMs, phase, randomSpeed, freqJitter);
        if (tileState === 0) continue;

        const donorCol = Math.max(
          0,
          Math.min(cols - 1, Math.min(cols - 1, c - quarterStartCol) + (Math.floor(hash2D(c, r, seamSeed + 13) * 3) - 1))
        );
        const donorRow = Math.max(
          0,
          Math.min(rows - 1, r + (Math.floor(hash2D(r, c, seamSeed + 17) * 3) - 1))
        );

        const tileX = Math.round(slideRect.x + c * cellSize);
        const tileY = Math.round(slideRect.y + r * cellSize);
        const tileW = Math.ceil(cellSize);
        const tileH = Math.ceil(cellSize);

        if (stagedDonor) {
          const srcX = Math.min(stagedDonor.width - tileW, Math.max(0, Math.round(donorCol * cellSize)));
          const srcY = Math.min(stagedDonor.height - tileH, Math.max(0, Math.round(donorRow * cellSize)));
          ctx.drawImage(stagedDonor, srcX, srcY, tileW, tileH, tileX, tileY, tileW, tileH);
        } else {
          drawPhotoTileSlice(
            ctx,
            nextImg,
            { x: tileX, y: tileY, w: tileW, h: tileH },
            {
              u0: donorCol / cols,
              v0: donorRow / rows,
              u1: (donorCol + 1) / cols,
              v1: (donorRow + 1) / rows
            },
            slideRect.w,
            slideRect.h,
            { ...opts, alpha: 1 }
          );
        }
      }
    }
  }

  // Topmost symmetric millimeter grid overlay (low 25% opacity so it joins seamlessly slide 1..N)
  ctx.save();
  ctx.strokeStyle = 'rgba(17, 24, 39, 0.25)';
  ctx.lineWidth = 1;
  for (let c = 1; c < cols; c += 1) {
    const gx = Math.round(slideRect.x + c * cellSize) + 0.5;
    ctx.beginPath();
    ctx.moveTo(gx, slideRect.y);
    ctx.lineTo(gx, slideRect.y + slideRect.h);
    ctx.stroke();
  }
  for (let r = 1; r < rows; r += 1) {
    const gy = Math.round(slideRect.y + r * cellSize) + 0.5;
    ctx.beginPath();
    ctx.moveTo(slideRect.x, gy);
    ctx.lineTo(slideRect.x + slideRect.w, gy);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Renders one individual interconnected carousel slide (1 of N exported slide videos).
 */
export function renderCarouselSlideFrame(ctx, state = {}) {
  const {
    photos = [],
    slideIdx = 0,
    styleId = 'pixel-grid-mosaic',
    frameColor = '#111318',
    accentColor = '#F59E0B',
    borderThickness = 'none',
    fitMode = 'cover',
    tileSizePx = 45,
    randomSpeed = 0.8,
    cutoutShape = 'auto',
    paperTexture = 'linen',
    paperBadgeMode = 'auto',
    poeticNote = '',
    timeMs = 0,
    canvasW = 1080,
    canvasH = 1350
  } = state;

  const borderPx = getBorderThicknessPx(borderThickness, canvasW);
  const innerRect = {
    x: borderPx,
    y: borderPx,
    w: Math.max(100, canvasW - borderPx * 2),
    h: Math.max(100, canvasH - borderPx * 2)
  };
  const safeIdx = Math.max(0, Math.min(Math.max(0, photos.length - 1), Math.floor(Number(slideIdx) || 0)));

  ctx.save();
  ctx.fillStyle = borderPx > 0 ? frameColor : '#111318';
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.restore();

  if (photos.length > 0) {
    const drawOpts = {
      fitMode,
      matteColor: borderPx > 0 ? frameColor : '#111318',
      filterCss: getStyleFilterCss(styleId),
      frameColor,
      accentColor,
      borderPx,
      tileSizePx,
      randomSpeed,
      cutoutShape,
      paperTexture,
      paperBadgeMode,
      poeticNote
    };
    ctx.save();
    ctx.beginPath();
    ctx.rect(innerRect.x, innerRect.y, innerRect.w, innerRect.h);
    ctx.clip();
    if (styleId === 'paper-stamp-cutout') {
      renderPaperCutoutDualPanel(ctx, photos[safeIdx], innerRect, safeIdx, drawOpts, 1, timeMs);
    } else {
      drawPixelGridSingleSlide(ctx, photos, safeIdx, innerRect, timeMs, drawOpts);
    }
    ctx.restore();
  }

  drawOuterFrame(ctx, canvasW, canvasH, frameColor, borderPx);
  return {
    slideIdx: safeIdx,
    hasLeftBridge: false,
    hasRightBridge: styleId === 'pixel-grid-mosaic' && safeIdx < photos.length - 1
  };
}

/**
 * Connected panoramic carousel swipe simulation across all slides.
 */
function renderPixelGridCarousel(ctx, photos, timeline, timeMs, innerRect, opts) {
  const slideW = innerRect.w;
  const camX = computeCarouselScrollX(timeline, timeMs, slideW);
  const count = photos.length;

  ctx.save();
  ctx.beginPath();
  ctx.rect(innerRect.x, innerRect.y, innerRect.w, innerRect.h);
  ctx.clip();

  const startSlide = Math.floor(camX / slideW);
  for (let sIdx = startSlide; sIdx <= startSlide + 1; sIdx += 1) {
    const wrappedIdx = ((sIdx % count) + count) % count;
    const worldX = innerRect.x + sIdx * slideW - camX;
    drawPixelGridSingleSlide(
      ctx,
      photos,
      wrappedIdx,
      { x: worldX, y: innerRect.y, w: slideW, h: innerRect.h },
      timeMs,
      opts
    );
  }
  ctx.restore();
}

// ==================== REEL 03: DUAL-PANEL FOLDED PAPER & CUTOUT SHAPES ====================

const HARE_PIXEL_ROWS = [
  '............##.##...',
  '...........###.##...',
  '..........#######...',
  '..........########..',
  '......##########....',
  '..##############....',
  '#################...',
  '##..###########.###.',
  '....####.....##..##.',
  '...###........##....',
  '..###...............',
  '.##.................'
];

const SPIRAL_PIXEL_ROWS = [
  '..#..............#.',
  '.###............###',
  '..#...#########..#.',
  '.....#.........#...',
  '....#..#######..#..',
  '....#.#.......#.#..',
  '....#.#.#####.#.#..',
  '....#.#.#...#.#.#..',
  '....#.#.#.#.#.#.#..',
  '....#.#.#...#.#.#..',
  '....#.#.#####.#.#..',
  '....#.#.......#.#..',
  '....#..#########...',
  '....#..............',
  '.#...############..',
  '###..............#.',
  '.#................#'
];

const HEART_PIXEL_ROWS = [
  '.#....###...###....#.',
  '###..#####.#####..###',
  '.#..#############..#.',
  '....#############....',
  '....#############....',
  '.....###########.....',
  '......#########......',
  '.......#######.......',
  '..#.....#####.....#..',
  '.###.....###.....###.',
  '..#.......#.......#..'
];

const MAPLE_SCATTER_LAYOUT = [
  { nx: -0.36, ny: -0.24, r: 0.145, rot: -0.45 },
  { nx: -0.14, ny: -0.30, r: 0.115, rot: 0.35 },
  { nx: 0.11, ny: -0.26, r: 0.155, rot: -0.22 },
  { nx: 0.35, ny: -0.22, r: 0.13, rot: 0.52 },
  { nx: -0.28, ny: -0.02, r: 0.165, rot: 0.18 },
  { nx: -0.02, ny: -0.05, r: 0.135, rot: -0.58 },
  { nx: 0.23, ny: 0.02, r: 0.16, rot: 0.41 },
  { nx: -0.39, ny: 0.22, r: 0.12, rot: -0.32 },
  { nx: -0.13, ny: 0.24, r: 0.15, rot: 0.28 },
  { nx: 0.12, ny: 0.27, r: 0.125, rot: -0.48 },
  { nx: 0.37, ny: 0.21, r: 0.14, rot: 0.19 },
  { nx: 0.0, ny: 0.34, r: 0.095, rot: 0.62 }
];

function parseHexRgb(hex, fallback = [243, 239, 226]) {
  const clean = String(hex || '').replace('#', '');
  if (clean.length !== 6) return fallback;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (!Number.isFinite(r) || !Number.isFinite(g) || !Number.isFinite(b)) return fallback;
  return [r, g, b];
}

function addPixelGridSubpath(ctx, rows, cx, cy, cellSize) {
  const rowCount = rows.length;
  const colCount = rows[0].length;
  const startX = cx - (colCount * cellSize) / 2;
  const startY = cy - (rowCount * cellSize) / 2;
  for (let r = 0; r < rowCount; r += 1) {
    const line = rows[r];
    let runStart = -1;
    for (let c = 0; c <= colCount; c += 1) {
      const filled = c < colCount && line[c] === '#';
      if (filled && runStart === -1) {
        runStart = c;
      } else if (!filled && runStart !== -1) {
        const rx = startX + runStart * cellSize;
        const ry = startY + r * cellSize;
        ctx.rect(rx - 0.15, ry - 0.15, (c - runStart) * cellSize + 0.65, cellSize + 0.65);
        runStart = -1;
      }
    }
  }
}

function addMapleLeafSubpath(ctx, cx, cy, radius, angle) {
  // Iconic 5-lobed palmate maple leaf with deep U-sinuses & slender stem
  const pts = [
    [0, -1.0],
    [0.12, -0.68],
    [0.24, -0.74],
    [0.16, -0.44],
    [0.22, -0.26],
    [0.52, -0.50],
    [0.44, -0.34],
    [0.84, -0.44],
    [0.64, -0.18],
    [0.74, -0.06],
    [0.36, 0.04],
    [0.66, 0.18],
    [0.46, 0.28],
    [0.54, 0.42],
    [0.24, 0.36],
    [0.05, 0.32],
    [0.035, 0.96],
    [-0.035, 0.96],
    [-0.05, 0.32],
    [-0.24, 0.36],
    [-0.54, 0.42],
    [-0.46, 0.28],
    [-0.66, 0.18],
    [-0.36, 0.04],
    [-0.74, -0.06],
    [-0.64, -0.18],
    [-0.84, -0.44],
    [-0.44, -0.34],
    [-0.52, -0.50],
    [-0.22, -0.26],
    [-0.16, -0.44],
    [-0.24, -0.74],
    [-0.12, -0.68]
  ];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i < pts.length; i += 1) {
    const px = pts[i][0] * radius;
    const py = pts[i][1] * radius;
    const wx = cx + px * cos - py * sin;
    const wy = cy + px * sin + py * cos;
    if (i === 0) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.closePath();
}

function addSerratedStampSubpath(ctx, cx, cy, w, h) {
  const x0 = cx - w / 2;
  const y0 = cy - h / 2;
  const teethX = Math.max(10, Math.round(w / 22));
  const teethY = Math.max(8, Math.round(h / 22));
  const toothDepth = Math.max(4, Math.min(9, Math.min(w, h) * 0.028));

  ctx.moveTo(x0, y0);
  for (let i = 0; i < teethX; i += 1) {
    const sx = x0 + (i / teethX) * w;
    const ex = x0 + ((i + 1) / teethX) * w;
    ctx.lineTo((sx + ex) * 0.5, y0 - toothDepth);
    ctx.lineTo(ex, y0);
  }
  for (let i = 0; i < teethY; i += 1) {
    const sy = y0 + (i / teethY) * h;
    const ey = y0 + ((i + 1) / teethY) * h;
    ctx.lineTo(x0 + w + toothDepth, (sy + ey) * 0.5);
    ctx.lineTo(x0 + w, ey);
  }
  for (let i = teethX; i > 0; i -= 1) {
    const sx = x0 + (i / teethX) * w;
    const ex = x0 + ((i - 1) / teethX) * w;
    ctx.lineTo((sx + ex) * 0.5, y0 + h + toothDepth);
    ctx.lineTo(ex, y0 + h);
  }
  for (let i = teethY; i > 0; i -= 1) {
    const sy = y0 + (i / teethY) * h;
    const ey = y0 + ((i - 1) / teethY) * h;
    ctx.lineTo(x0 - toothDepth, (sy + ey) * 0.5);
    ctx.lineTo(x0, ey);
  }
  ctx.closePath();
}

function addArchAndStarsSubpath(ctx, cx, cy, panelW, panelH, scaleMul) {
  const aw = Math.min(panelW * 0.34, panelH * 0.58) * scaleMul;
  const ah = Math.min(panelH * 0.72, aw * 1.38);
  const left = cx - aw / 2;
  const right = cx + aw / 2;
  const top = cy - ah / 2;
  const bottom = cy + ah / 2;
  const archR = aw * 0.5;
  const archJoinY = top + archR;

  ctx.moveTo(left, bottom);
  ctx.lineTo(left, archJoinY);
  const steps = 16;
  for (let i = 0; i <= steps; i += 1) {
    const theta = Math.PI + (i / steps) * Math.PI;
    ctx.lineTo(cx + Math.cos(theta) * archR, archJoinY + Math.sin(theta) * archR);
  }
  ctx.lineTo(right, bottom);
  ctx.closePath();

  // Twin accent 4-point stars flanking the cathedral arch
  const starR = aw * 0.22;
  const starOffsets = [
    [cx - aw * 0.92, cy - ah * 0.14],
    [cx + aw * 0.92, cy + ah * 0.12]
  ];
  for (const [sx, sy] of starOffsets) {
    for (let i = 0; i < 8; i += 1) {
      const r = i % 2 === 0 ? starR : starR * 0.34;
      const ang = (i / 8) * Math.PI * 2 - Math.PI / 2;
      const px = sx + Math.cos(ang) * r;
      const py = sy + Math.sin(ang) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
}

const CAT_PIXEL_ROWS = [
  '..##.......##....',
  '..###.....###....',
  '..####...####....',
  '..###########....',
  '.#############...',
  '.#############...',
  '###############..',
  '.#############...',
  '..###########....',
  '....#######......',
  '..#########......',
  '.##########....##',
  '###########....##',
  '###########....##',
  '.##########....##',
  '..#########...###',
  '..#########..###.',
  '..#############..',
  '..############...',
  '..####....####...'
];

const BUTTERFLY_PIXEL_ROWS = [
  '.....#.........#.....',
  '......#.......#......',
  '.####..#.....#..####.',
  '######..#...#..######',
  '#######..#.#..#######',
  '########.###.########',
  '########.###.########',
  '.#######.###.#######.',
  '..######.###.######..',
  '..#####..###..#####..',
  '.######..###..######.',
  '.######...#...######.',
  '..####....#....####..',
  '...##...........##...'
];

const CAT_MOON_PIXEL_ROWS = [
  '......###..........',
  '....####.....#.....',
  '...####.....###....',
  '..####.......#.....',
  '.####..............',
  '.###......#..#.....',
  '####......####.....',
  '####.....######....',
  '####.....######....',
  '####......####.....',
  '.####.....#####....',
  '.#####...######.##.',
  '..##############...',
  '...############....',
  '....##########.....',
  '......#####.##.....',
  '............##.....',
  '...........###.....',
  '..........###......'
];

const PIXEL_CUTOUT_SHAPE_SET = new Set([
  'spiral',
  'hare',
  'heart-pixel',
  'cat-pixel',
  'butterfly-pixel',
  'cat-moon-pixel'
]);

function addKeyholeSubpath(ctx, cx, cy, panelW, panelH, scaleMul) {
  const headR = Math.min(panelW * 0.20, panelH * 0.24) * scaleMul;
  const headCy = cy - headR * 0.45;
  const neckHalfW = headR * 0.56;
  const footHalfW = headR * 0.96;
  const neckY = headCy + Math.sqrt(Math.max(1, headR * headR - neckHalfW * neckHalfW));
  const footY = cy + headR * 1.48;
  const startAngle = Math.asin(neckHalfW / headR) + Math.PI * 0.5;
  const endAngle = Math.PI * 2.5 - Math.asin(neckHalfW / headR);

  ctx.arc(cx, headCy, headR, startAngle, endAngle, false);
  ctx.lineTo(cx + footHalfW, footY);
  ctx.lineTo(cx - footHalfW, footY);
  ctx.closePath();
}

function addTicketStubSubpath(ctx, cx, cy, panelW, panelH, scaleMul) {
  const bw = Math.min(panelW * 0.56, panelH * 0.96) * scaleMul;
  const bh = Math.min(panelH * 0.68, bw * 0.58);
  const x0 = cx - bw / 2;
  const y0 = cy - bh / 2;
  const x1 = cx + bw / 2;
  const y1 = cy + bh / 2;
  const ch = Math.max(8, bh * 0.14);
  const biteR = Math.max(10, bh * 0.20);

  ctx.moveTo(x0 + ch, y0);
  ctx.lineTo(x1 - ch, y0);
  ctx.lineTo(x1, y0 + ch);
  ctx.lineTo(x1, cy - biteR);
  // Right semi-circular ticket punch notch
  const steps = 12;
  for (let i = 0; i <= steps; i += 1) {
    const a = -Math.PI * 0.5 - (i / steps) * Math.PI;
    ctx.lineTo(x1 + Math.cos(a) * biteR, cy + Math.sin(a) * biteR);
  }
  ctx.lineTo(x1, y1 - ch);
  ctx.lineTo(x1 - ch, y1);
  ctx.lineTo(x0 + ch, y1);
  ctx.lineTo(x0, y1 - ch);
  ctx.lineTo(x0, cy + biteR);
  // Left semi-circular ticket punch notch
  for (let i = 0; i <= steps; i += 1) {
    const a = Math.PI * 0.5 - (i / steps) * Math.PI;
    ctx.lineTo(x0 + Math.cos(a) * biteR, cy + Math.sin(a) * biteR);
  }
  ctx.lineTo(x0, y0 + ch);
  ctx.closePath();
}

function addPuzzlePieceSubpath(ctx, cx, cy, panelW, panelH, scaleMul) {
  const s = Math.min(panelW * 0.36, panelH * 0.54) * scaleMul;
  const h = s * 0.5;
  const neck = s * 0.14;
  const tabR = s * 0.17;
  const push = s * 0.24;

  ctx.moveTo(cx - h, cy - h);
  // Top edge outward knob
  ctx.lineTo(cx - neck, cy - h);
  ctx.lineTo(cx - tabR, cy - h - push * 0.55);
  ctx.lineTo(cx, cy - h - push);
  ctx.lineTo(cx + tabR, cy - h - push * 0.55);
  ctx.lineTo(cx + neck, cy - h);
  ctx.lineTo(cx + h, cy - h);

  // Right edge outward knob
  ctx.lineTo(cx + h, cy - neck);
  ctx.lineTo(cx + h + push * 0.55, cy - tabR);
  ctx.lineTo(cx + h + push, cy);
  ctx.lineTo(cx + h + push * 0.55, cy + tabR);
  ctx.lineTo(cx + h, cy + neck);
  ctx.lineTo(cx + h, cy + h);

  // Bottom edge inward socket
  ctx.lineTo(cx + neck, cy + h);
  ctx.lineTo(cx + tabR, cy + h - push * 0.55);
  ctx.lineTo(cx, cy + h - push);
  ctx.lineTo(cx - tabR, cy + h - push * 0.55);
  ctx.lineTo(cx - neck, cy + h);
  ctx.lineTo(cx - h, cy + h);

  // Left edge inward socket
  ctx.lineTo(cx - h, cy + neck);
  ctx.lineTo(cx - h + push * 0.55, cy + tabR);
  ctx.lineTo(cx - h + push, cy);
  ctx.lineTo(cx - h + push * 0.55, cy - tabR);
  ctx.lineTo(cx - h, cy - neck);
  ctx.closePath();
}

function traceCutoutShapePath(ctx, shapeId, panelRect, scaleMul = 1) {
  const cx = panelRect.x + panelRect.w * 0.5;
  const cy = panelRect.y + panelRect.h * 0.5;
  const pw = panelRect.w;
  const ph = panelRect.h;

  ctx.beginPath();
  if (shapeId === 'stamp') {
    const bw = Math.min(pw * 0.54, ph * 0.94) * scaleMul;
    const bh = Math.min(ph * 0.72, bw * 0.80);
    addSerratedStampSubpath(ctx, cx, cy, bw, bh);
    return;
  }

  if (shapeId === 'cat-pixel') {
    const cell = Math.max(4, Math.min(pw * 0.56, ph * 0.82) / CAT_PIXEL_ROWS.length * scaleMul);
    addPixelGridSubpath(ctx, CAT_PIXEL_ROWS, cx, cy, cell);
    return;
  }

  if (shapeId === 'butterfly-pixel') {
    const cell = Math.max(4, Math.min(pw * 0.70, ph * 0.82) / BUTTERFLY_PIXEL_ROWS[0].length * scaleMul);
    addPixelGridSubpath(ctx, BUTTERFLY_PIXEL_ROWS, cx, cy, cell);
    return;
  }

  if (shapeId === 'cat-moon-pixel') {
    const cell = Math.max(4, Math.min(pw * 0.62, ph * 0.84) / CAT_MOON_PIXEL_ROWS.length * scaleMul);
    addPixelGridSubpath(ctx, CAT_MOON_PIXEL_ROWS, cx, cy, cell);
    return;
  }

  if (shapeId === 'spiral') {
    const cell = Math.max(4, Math.min(pw * 0.62, ph * 0.78) / SPIRAL_PIXEL_ROWS[0].length * scaleMul);
    addPixelGridSubpath(ctx, SPIRAL_PIXEL_ROWS, cx, cy, cell);
    return;
  }

  if (shapeId === 'hare') {
    const cell = Math.max(4, Math.min(pw * 0.68, ph * 0.82) / HARE_PIXEL_ROWS[0].length * scaleMul);
    addPixelGridSubpath(ctx, HARE_PIXEL_ROWS, cx, cy, cell);
    return;
  }

  if (shapeId === 'heart-pixel') {
    const cell = Math.max(4, Math.min(pw * 0.66, ph * 0.78) / HEART_PIXEL_ROWS[0].length * scaleMul);
    addPixelGridSubpath(ctx, HEART_PIXEL_ROWS, cx, cy, cell);
    return;
  }

  if (shapeId === 'maple') {
    const unit = Math.min(pw, ph) * scaleMul;
    for (const item of MAPLE_SCATTER_LAYOUT) {
      addMapleLeafSubpath(
        ctx,
        cx + item.nx * pw,
        cy + item.ny * ph,
        item.r * unit,
        item.rot
      );
    }
    return;
  }

  if (shapeId === 'keyhole-scrap') {
    addKeyholeSubpath(ctx, cx, cy, pw, ph, scaleMul);
    return;
  }

  if (shapeId === 'ticket-stub') {
    addTicketStubSubpath(ctx, cx, cy, pw, ph, scaleMul);
    return;
  }

  if (shapeId === 'puzzle-piece') {
    addPuzzlePieceSubpath(ctx, cx, cy, pw, ph, scaleMul);
    return;
  }

  addArchAndStarsSubpath(ctx, cx, cy, pw, ph, scaleMul);
}

const NOSTALGIA_DEFAULT_NOTES = [
  'after the quiet rain',
  'morning light stayed',
  'the sky mourned softly',
  'stillness on the wire'
];

function drawFoldedPaperSurface(ctx, panelRect, paperHex, paperTexture = 'linen', slideIdx = 0) {
  const fallbackRgb = paperTexture === 'linen' ? [234, 234, 230] : [243, 239, 226];
  const [pr, pg, pb] = parseHexRgb(paperHex, fallbackRgb);
  ctx.save();
  ctx.fillStyle = paperHex || (paperTexture === 'linen' ? '#EAEAE6' : '#F3EFE2');
  ctx.fillRect(panelRect.x, panelRect.y, panelRect.w, panelRect.h);

  // Directional soft paper crease & corner aging sheen
  if (typeof ctx.createLinearGradient === 'function') {
    const sheen = ctx.createLinearGradient(
      panelRect.x,
      panelRect.y,
      panelRect.x + panelRect.w,
      panelRect.y + panelRect.h
    );
    if (paperTexture === 'linen') {
      sheen.addColorStop(0, `rgba(${Math.max(0, pr - 34)}, ${Math.max(0, pg - 34)}, ${Math.max(0, pb - 36)}, 0.34)`);
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.08)');
      sheen.addColorStop(1, `rgba(${Math.max(0, pr - 26)}, ${Math.max(0, pg - 26)}, ${Math.max(0, pb - 28)}, 0.24)`);
    } else {
      sheen.addColorStop(0, `rgba(${Math.min(255, pr + 10)}, ${Math.min(255, pg + 10)}, ${Math.min(255, pb + 8)}, 0.42)`);
      sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0)');
      sheen.addColorStop(1, `rgba(${Math.max(0, pr - 26)}, ${Math.max(0, pg - 26)}, ${Math.max(0, pb - 28)}, 0.28)`);
    }
    ctx.fillStyle = sheen;
    ctx.fillRect(panelRect.x, panelRect.y, panelRect.w, panelRect.h);
  }

  // Organic woven textile fibers (in linen mode) + aged archival paper flecks
  if (paperTexture === 'linen') {
    ctx.fillStyle = `rgba(${Math.max(0, pr - 62)}, ${Math.max(0, pg - 62)}, ${Math.max(0, pb - 64)}, 0.055)`;
    const weaveStep = Math.max(4, Math.round(panelRect.w * 0.0045));
    for (let i = 0; i < 160; i += 1) {
      const fx = panelRect.x + Math.floor((hash2D(i, slideIdx + 3, 2.7) * panelRect.w) / weaveStep) * weaveStep;
      const fy = panelRect.y + hash2D(i, slideIdx + 11, 5.9) * panelRect.h;
      const len = 8 + hash2D(i, slideIdx + 19, 1.3) * 24;
      if (i % 2 === 0) ctx.fillRect(fx, fy, 1, len);
      else ctx.fillRect(fx, fy, len, 1);
    }
  }

  ctx.fillStyle = `rgba(${Math.max(0, pr - 68)}, ${Math.max(0, pg - 68)}, ${Math.max(0, pb - 72)}, 0.10)`;
  const speckCount = 68;
  for (let i = 0; i < speckCount; i += 1) {
    const fx = hash2D(i, slideIdx + 11, 3.7);
    const fy = hash2D(i, slideIdx + 29, 7.1);
    const sz = 1 + Math.floor(hash2D(i, 47, 1.3) * 2.0);
    ctx.fillRect(panelRect.x + fx * panelRect.w, panelRect.y + fy * panelRect.h, sz, sz);
  }

  // Horizontal fold crease across vertical midpoint (+ vertical fold in origami mode)
  const midX = Math.round(panelRect.x + panelRect.w * 0.5);
  const midY = Math.round(panelRect.y + panelRect.h * 0.5);
  if (paperTexture === 'linen') {
    ctx.fillStyle = `rgba(${Math.max(0, pr - 98)}, ${Math.max(0, pg - 98)}, ${Math.max(0, pb - 102)}, 0.36)`;
    ctx.fillRect(panelRect.x, midY - 1, panelRect.w, 2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.44)';
    ctx.fillRect(panelRect.x, midY + 1, panelRect.w, 1.5);
  } else {
    ctx.fillStyle = `rgba(${Math.max(0, pr - 72)}, ${Math.max(0, pg - 72)}, ${Math.max(0, pb - 76)}, 0.16)`;
    ctx.fillRect(midX - 1.5, panelRect.y, 3, panelRect.h);
    ctx.fillRect(panelRect.x, midY - 1.5, panelRect.w, 3);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
    ctx.fillRect(midX + 1.5, panelRect.y, 1.8, panelRect.h);
    ctx.fillRect(panelRect.x, midY + 1.5, panelRect.w, 1.8);
  }
  ctx.restore();
}

function drawVintagePaperDateStamp(ctx, topRect, slideIdx) {
  const day = String(14 + ((slideIdx * 3) % 15)).padStart(2, '0');
  const hour = String(8 + ((slideIdx * 5) % 13)).padStart(2, '0');
  const min = String(12 + ((slideIdx * 17) % 45)).padStart(2, '0');
  const stampText = `${day}.12  ${hour}:${min}`;
  const fontSize = Math.max(11, Math.round(topRect.w * 0.024));
  const sx = topRect.x + topRect.w * 0.042;
  const sy = topRect.y + topRect.h - Math.max(14, topRect.h * 0.075);

  ctx.save();
  ctx.font = `700 ${fontSize}px "Courier New", monospace`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(15, 10, 4, 0.28)';
  ctx.fillText(stampText, sx + 1, sy + 1);
  ctx.fillStyle = '#FACC15';
  ctx.fillText(stampText, sx, sy);
  ctx.restore();
}

function renderPaperCutoutDualPanel(ctx, photo, innerRect, slideIdx, opts, scaleMul = 1, timeMs = 0) {
  const resolvedShape = resolveSlideCutoutShape(opts.cutoutShape, slideIdx);
  const paperTexture = opts.paperTexture || 'linen';
  const paperBadgeMode = opts.paperBadgeMode || 'auto';
  const paperColor = opts.frameColor || (paperTexture === 'linen' ? '#EAEAE6' : '#F3EFE2');
  const img = getSourceImage(photo);
  const focus = photo?.focusPoint || { cx: 0.5, cy: 0.5 };
  const rotationDeg = photo?.rotationDeg || 0;

  const topH = Math.floor(innerRect.h * 0.5);
  const topRect = { x: innerRect.x, y: innerRect.y, w: innerRect.w, h: topH };
  const botRect = {
    x: innerRect.x,
    y: innerRect.y + topH,
    w: innerRect.w,
    h: innerRect.h - topH
  };

  const isPixelShape = PIXEL_CUTOUT_SHAPE_SET.has(resolvedShape);
  const subtleZoom = (paperTexture === 'linen' ? 1.56 : 1.18) + 0.04 * Math.sin((timeMs / 1000) * 1.4 + slideIdx);

  const rawNote = typeof opts.poeticNote === 'string' ? opts.poeticNote : '';
  const displayNote = (paperBadgeMode === 'auto' || paperBadgeMode === 'both') && rawNote !== 'off'
    ? (rawNote.trim().length > 0
      ? rawNote.trim()
      : (slideIdx % 2 === 0 || slideIdx === 2
        ? NOSTALGIA_DEFAULT_NOTES[slideIdx % NOSTALGIA_DEFAULT_NOTES.length]
        : ''))
    : '';

  const topShapeRect = displayNote
    ? { x: topRect.x, y: topRect.y, w: topRect.w, h: Math.round(topRect.h * 0.90) }
    : topRect;
  const topScaleMul = displayNote ? scaleMul * 0.92 : scaleMul;

  // --- TOP HALF: Folded / linen paper + raised/recessed photo cutout window ---
  drawFoldedPaperSurface(ctx, topRect, paperColor, paperTexture, slideIdx);

  if (paperTexture === 'linen') {
    // Soft outer bottom-right drop shadow onto linen sheet (ranwillow_ scrapbook tactile lift)
    ctx.save();
    ctx.translate(Math.max(3, Math.round(innerRect.w * 0.004)), Math.max(4, Math.round(innerRect.w * 0.005)));
    traceCutoutShapePath(ctx, resolvedShape, topShapeRect, topScaleMul);
    ctx.fillStyle = 'rgba(20, 18, 15, 0.24)';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  traceCutoutShapePath(ctx, resolvedShape, topShapeRect, topScaleMul);
  ctx.clip();
  drawPhotoInRect(ctx, img, topRect, {
    fitMode: opts.fitMode,
    matteColor: paperColor,
    filterCss: paperTexture === 'linen' ? 'contrast(1.12) saturate(1.16) sepia(0.08)' : 'contrast(1.12) saturate(1.12)',
    focus,
    rotationDeg,
    zoom: subtleZoom,
    originX: topRect.x + focus.cx * topRect.w,
    originY: topRect.y + focus.cy * topRect.h,
    isVideo: Boolean(photo?.isVideo)
  });
  if (!isPixelShape && paperTexture !== 'linen') {
    ctx.strokeStyle = 'rgba(20, 14, 8, 0.34)';
    ctx.lineWidth = Math.max(2, Math.round(innerRect.w * 0.004));
    traceCutoutShapePath(ctx, resolvedShape, topShapeRect, topScaleMul);
    ctx.stroke();
  }
  ctx.restore();

  if (paperBadgeMode === 'timestamp' || paperBadgeMode === 'both') {
    drawVintagePaperDateStamp(ctx, topRect, slideIdx);
  }

  if (displayNote) {
    const noteY = topRect.y + topRect.h - Math.max(15, topH * 0.055);
    const noteFontPx = Math.max(12, Math.round(innerRect.w * 0.024));
    ctx.save();
    ctx.font = `400 ${noteFontPx}px "Helvetica Neue", "Arial", sans-serif`;
    ctx.fillStyle = 'rgba(42, 44, 46, 0.84)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayNote, topRect.x + topRect.w * 0.5, noteY, topRect.w * 0.84);
    ctx.restore();
  }

  // --- BOTTOM HALF: Wide nostalgic film shot + inverse folded paper cutout ---
  drawPhotoInRect(ctx, img, botRect, {
    fitMode: opts.fitMode,
    matteColor: '#111318',
    filterCss: paperTexture === 'linen' ? 'contrast(1.14) saturate(1.12) sepia(0.10)' : 'contrast(1.12) saturate(1.12)',
    focus,
    rotationDeg,
    isVideo: Boolean(photo?.isVideo)
  });

  if (paperTexture === 'linen') {
    // Subtle analog film grain shimmer across wide shot
    ctx.save();
    const grainSeed = Math.floor(timeMs / 90) + slideIdx * 19;
    ctx.fillStyle = 'rgba(255, 250, 235, 0.06)';
    for (let i = 0; i < 42; i += 1) {
      const gx = botRect.x + hash2D(i, grainSeed, 2.3) * botRect.w;
      const gy = botRect.y + hash2D(i, grainSeed, 5.7) * botRect.h;
      ctx.fillRect(gx, gy, 2, 2);
    }
    ctx.restore();
  }

  if (isPixelShape) {
    ctx.save();
    ctx.translate(Math.max(2, Math.round(innerRect.w * 0.0025)), Math.max(2, Math.round(innerRect.w * 0.0025)));
    traceCutoutShapePath(ctx, resolvedShape, botRect, scaleMul);
    ctx.fillStyle = 'rgba(15, 10, 5, 0.28)';
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  traceCutoutShapePath(ctx, resolvedShape, botRect, scaleMul);
  ctx.clip();
  drawFoldedPaperSurface(ctx, botRect, paperColor, paperTexture, slideIdx);
  if (!isPixelShape && paperTexture !== 'linen') {
    ctx.strokeStyle = 'rgba(25, 18, 10, 0.32)';
    ctx.lineWidth = Math.max(2, Math.round(innerRect.w * 0.0038));
    traceCutoutShapePath(ctx, resolvedShape, botRect, scaleMul);
    ctx.stroke();
  }
  ctx.restore();

  // Crisp center fold hairline between top and bottom panel
  ctx.save();
  ctx.fillStyle = 'rgba(18, 15, 12, 0.24)';
  ctx.fillRect(innerRect.x, topRect.y + topRect.h - 1, innerRect.w, 2);
  ctx.restore();
}

function renderPaperCutoutCarousel(ctx, photos, timeline, timeMs, innerRect, opts) {
  const count = photos.length;
  if (count === 0) return;
  if (count === 1) {
    renderPaperCutoutDualPanel(ctx, photos[0], innerRect, 0, opts, 1, timeMs);
    return;
  }
  const scrollSlides = computeCarouselScrollX(timeline, timeMs);
  const slideW = innerRect.w;
  const camX = scrollSlides * slideW;
  ctx.save();
  ctx.beginPath();
  ctx.rect(innerRect.x, innerRect.y, innerRect.w, innerRect.h);
  ctx.clip();
  const startSlide = Math.floor(camX / slideW);
  for (let sIdx = startSlide; sIdx <= startSlide + 1; sIdx += 1) {
    const wrappedIdx = ((sIdx % count) + count) % count;
    const worldX = innerRect.x + sIdx * slideW - camX;
    renderPaperCutoutDualPanel(
      ctx,
      photos[wrappedIdx],
      { x: worldX, y: innerRect.y, w: slideW, h: innerRect.h },
      wrappedIdx,
      opts,
      1,
      timeMs
    );
  }
  ctx.restore();
}

// ==================== REEL 04: HYPERBLOOM MIXED-MEDIA ZINE (DhNup2cCFh4) ====================

function addOrganicTornPetalSubpath(ctx, cx, cy, rx, ry, angle, seed) {
  const steps = 22;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  for (let i = 0; i < steps; i += 1) {
    const theta = (i / steps) * Math.PI * 2;
    const jag = 0.78 + hash2D(i, seed, 9.4) * 0.42;
    const lx = Math.cos(theta) * rx * jag;
    const ly = Math.sin(theta) * ry * jag;
    const wx = cx + lx * cos - ly * sin;
    const wy = cy + lx * sin + ly * cos;
    if (i === 0) ctx.moveTo(wx, wy);
    else ctx.lineTo(wx, wy);
  }
  ctx.closePath();
}

function drawFloralBokehCluster(ctx, cx, cy, radius, seed) {
  ctx.save();
  const petals = 8;
  for (let i = 0; i < petals; i += 1) {
    const ang = (i / petals) * Math.PI * 2 + seed * 0.7;
    const dist = radius * (0.28 + 0.58 * hash2D(i, seed, 2.1));
    const px = cx + Math.cos(ang) * dist;
    const py = cy + Math.sin(ang) * dist;
    const pr = radius * (0.22 + 0.16 * hash2D(i, seed, 8.3));
    if (typeof ctx.createRadialGradient === 'function') {
      const glow = ctx.createRadialGradient(px, py, pr * 0.08, px, py, pr);
      glow.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
      glow.addColorStop(0.55, 'rgba(250, 204, 21, 0.68)');
      glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = glow;
    } else {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.65)';
    }
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderHyperbloomZinePanel(ctx, photo, innerRect, slideIdx, timeMs, opts, flashBoost = 0) {
  const layoutId = resolveSlideZineLayout(opts.zineLayout, slideIdx);
  const img = getSourceImage(photo);
  const focus = photo?.focusPoint || { cx: 0.5, cy: 0.5 };
  const rotationDeg = photo?.rotationDeg || 0;
  const breath = 1 + 0.025 * Math.sin((timeMs / 1000) * 3.1 + slideIdx);

  if (layoutId === 'triptych') {
    // 3-tier filmstrip separated by crisp white horizontal bars + bottom anamorphic flare (Slide 7)
    const gap = Math.max(7, Math.round(innerRect.w * 0.011));
    const stripH = Math.floor((innerRect.h - gap * 2) / 3);
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(innerRect.x, innerRect.y, innerRect.w, innerRect.h);
    ctx.restore();

    const tiers = [
      {
        y: innerRect.y,
        h: stripH,
        zoom: 1.04 * breath,
        filterCss: 'contrast(1.18) saturate(1.15) hue-rotate(-14deg)'
      },
      {
        y: innerRect.y + stripH + gap,
        h: stripH,
        zoom: 1.56 * breath,
        filterCss: 'brightness(1.18) contrast(1.26) saturate(1.18)'
      },
      {
        y: innerRect.y + (stripH + gap) * 2,
        h: innerRect.h - (stripH + gap) * 2,
        zoom: 2.38 * breath,
        filterCss: 'contrast(1.24) saturate(1.38) brightness(1.06)'
      }
    ];

    tiers.forEach((tier, ti) => {
      const tRect = { x: innerRect.x, y: tier.y, w: innerRect.w, h: tier.h };
      drawPhotoInRect(ctx, img, tRect, {
        fitMode: opts.fitMode,
        matteColor: '#0B0D10',
        filterCss: tier.filterCss,
        focus,
        rotationDeg,
        zoom: tier.zoom,
        originX: innerRect.x + focus.cx * innerRect.w,
        originY: tRect.y + focus.cy * tRect.h,
        isVideo: Boolean(photo?.isVideo)
      });

      if (ti === 0) {
        // Subtle green botanical corner shadows & rainbow edge prism
        ctx.save();
        ctx.fillStyle = 'rgba(22, 101, 52, 0.24)';
        ctx.beginPath();
        addOrganicTornPetalSubpath(ctx, tRect.x + tRect.w * 0.9, tRect.y + tRect.h * 0.52, tRect.w * 0.16, tRect.h * 0.36, 0.4, 3);
        ctx.fill();
        ctx.restore();
      } else if (ti === 1) {
        // High-key blown-out ivory botanical sky cutouts on left
        ctx.save();
        ctx.fillStyle = 'rgba(255, 250, 240, 0.92)';
        ctx.beginPath();
        addOrganicTornPetalSubpath(ctx, tRect.x + tRect.w * 0.08, tRect.y + tRect.h * 0.42, tRect.w * 0.14, tRect.h * 0.42, -0.25, 11);
        ctx.fill();
        ctx.fillStyle = 'rgba(249, 115, 22, 0.18)';
        ctx.fillRect(tRect.x, tRect.y, tRect.w, tRect.h);
        ctx.restore();
      } else if (ti === 2) {
        // Extreme macro horizontal white anamorphic lens flare + chromatic tint
        ctx.save();
        const flareY = tRect.y + tRect.h * 0.48;
        const flareX = tRect.x + Math.max(0.2, Math.min(0.8, focus.cx)) * tRect.w;
        if (typeof ctx.createLinearGradient === 'function') {
          const beam = ctx.createLinearGradient(tRect.x, flareY, tRect.x + tRect.w, flareY);
          beam.addColorStop(0, 'rgba(139, 92, 246, 0.24)');
          beam.addColorStop(0.5, 'rgba(255, 255, 255, 0.96)');
          beam.addColorStop(1, 'rgba(34, 211, 238, 0.24)');
          ctx.fillStyle = beam;
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        }
        ctx.fillRect(tRect.x, flareY - Math.max(5, tRect.h * 0.03), tRect.w, Math.max(10, tRect.h * 0.06));
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(flareX, flareY, Math.max(16, tRect.h * 0.18), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    });
  } else if (layoutId === 'search-pill') {
    // Editorial Search-Pill Collage over blurred mosaic thumbnails + curling shadow (Slide 3)
    ctx.save();
    ctx.fillStyle = '#F6F7F9';
    ctx.fillRect(innerRect.x, innerRect.y, innerRect.w, innerRect.h);

    const gridCols = 3;
    const gridRows = 4;
    const gGap = Math.max(6, Math.round(innerRect.w * 0.014));
    const cellW = (innerRect.w - gGap * (gridCols + 1)) / gridCols;
    const cellH = (innerRect.h - gGap * (gridRows + 1)) / gridRows;
    for (let r = 0; r < gridRows; r += 1) {
      for (let c = 0; c < gridCols; c += 1) {
        const cr = {
          x: innerRect.x + gGap + c * (cellW + gGap),
          y: innerRect.y + gGap + r * (cellH + gGap),
          w: cellW,
          h: cellH
        };
        drawPhotoInRect(ctx, img, cr, {
          fitMode: 'cover',
          matteColor: '#FFFFFF',
          filterCss: 'blur(3px) saturate(1.35) brightness(1.08)',
          focus: { cx: 0.25 + c * 0.25, cy: 0.2 + r * 0.2 },
          zoom: 1.3 + ((r + c) % 2) * 0.35
        });
      }
    }

    // Backlit dark curling organic ink-wash tendrils behind portrait (soft luminous halo)
    ctx.globalAlpha = 0.34;
    ctx.fillStyle = '#29170b';
    ctx.beginPath();
    addOrganicTornPetalSubpath(
      ctx,
      innerRect.x + innerRect.w * 0.38,
      innerRect.y + innerRect.h * 0.44,
      innerRect.w * 0.22,
      innerRect.h * 0.08,
      -0.42,
      slideIdx + 7
    );
    ctx.fill();
    ctx.beginPath();
    addOrganicTornPetalSubpath(
      ctx,
      innerRect.x + innerRect.w * 0.64,
      innerRect.y + innerRect.h * 0.54,
      innerRect.w * 0.18,
      innerRect.h * 0.07,
      0.55,
      slideIdx + 13
    );
    ctx.fill();
    ctx.globalAlpha = 1;

    // Sharp portrait hero card cropped at lower center (peeking cleanly out of collage)
    const pW = innerRect.w * 0.48;
    const pH = innerRect.h * 0.34;
    const pRect = {
      x: innerRect.x + (innerRect.w - pW) * 0.5,
      y: innerRect.y + innerRect.h - pH - innerRect.h * 0.04,
      w: pW,
      h: pH
    };
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fillRect(pRect.x + 6, pRect.y + 8, pRect.w, pRect.h);
    drawPhotoInRect(ctx, img, pRect, {
      fitMode: opts.fitMode,
      matteColor: '#111318',
      filterCss: 'contrast(1.16) saturate(1.22)',
      focus,
      rotationDeg,
      zoom: 1.35 * breath
    });

    // Floating crisp white pill browser/search bar (top-center like "Hsh//20/:...")
    const pillW = innerRect.w * 0.84;
    const pillH = Math.max(46, Math.round(innerRect.w * 0.095));
    const pillX = innerRect.x + (innerRect.w - pillW) * 0.5;
    const pillY = innerRect.y + innerRect.h * 0.17;
    const rad = pillH * 0.5;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(pillX + 2, pillY + 6, pillW, pillH, rad);
    else ctx.rect(pillX + 2, pillY + 6, pillW, pillH);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') ctx.roundRect(pillX, pillY, pillW, pillH, rad);
    else ctx.rect(pillX, pillY, pillW, pillH);
    ctx.fill();

    // 4-color puzzle glyph inside pill left
    const glyphCx = pillX + pillH * 0.52;
    const glyphCy = pillY + pillH * 0.5;
    const q = pillH * 0.15;
    const dots = [
      [-q * 0.65, -q * 0.65, '#2563EB'],
      [q * 0.65, -q * 0.65, '#EF4444'],
      [-q * 0.65, q * 0.65, '#FACC15'],
      [q * 0.65, q * 0.65, '#22C55E']
    ];
    for (const [dx, dy, col] of dots) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(glyphCx + dx, glyphCy + dy, q * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    const qText = (opts.zineQueryText && opts.zineQueryText.trim()) || 'hyperbl00m // kenangan.kdr';
    const fontSize = Math.max(15, Math.round(pillH * 0.34));
    ctx.font = `600 ${fontSize}px "Arial", sans-serif`;
    ctx.fillStyle = '#111827';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(qText, pillX + pillH * 1.0, pillY + pillH * 0.52, pillW - pillH * 1.9);

    // Microphone icon inside pill right
    const micX = pillX + pillW - pillH * 0.52;
    ctx.fillStyle = '#111827';
    ctx.fillRect(micX - q * 0.35, glyphCy - q * 0.9, q * 0.7, q * 1.2);
    ctx.fillRect(micX - q * 0.12, glyphCy + q * 0.45, q * 0.24, q * 0.5);
    ctx.restore();
  } else if (layoutId === 'risograph-split') {
    // Hard-edge asymmetrical diptych + translucent dual-tone risograph screenprint layers (Slide 4 & Slide 6)
    const leftW = Math.round(innerRect.w * 0.40);
    const leftRect = { x: innerRect.x, y: innerRect.y, w: leftW, h: innerRect.h };
    const rightRect = { x: innerRect.x + leftW, y: innerRect.y, w: innerRect.w - leftW, h: innerRect.h };

    // Left panel: Silkscreen risograph overprint using photo crops at two ink angles (crimson + cobalt + gold grain)
    drawPhotoInRect(ctx, img, leftRect, {
      fitMode: opts.fitMode,
      matteColor: '#991B1B',
      filterCss: 'contrast(1.85) saturate(2.3) hue-rotate(-32deg)',
      focus,
      zoom: 1.55 * breath
    });
    ctx.save();
    ctx.beginPath();
    ctx.rect(leftRect.x, leftRect.y, leftRect.w, leftRect.h);
    ctx.clip();
    ctx.globalAlpha = 0.42;
    drawPhotoInRect(ctx, img, leftRect, {
      fitMode: opts.fitMode,
      matteColor: '#1E3A8A',
      filterCss: 'contrast(1.9) saturate(1.9) hue-rotate(155deg)',
      focus: { cx: 1 - focus.cx, cy: focus.cy },
      zoom: 2.15 * breath
    });
    // Translucent halftone risograph dots & ink wash
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = '#FACC15';
    for (let r = 0; r < 14; r += 1) {
      for (let c = 0; c < 6; c += 1) {
        if ((r + c) % 2 === 0) {
          ctx.beginPath();
          ctx.arc(
            leftRect.x + (c + 0.5) * (leftRect.w / 6),
            leftRect.y + (r + 0.5) * (leftRect.h / 14),
            Math.max(2, leftRect.w * 0.012),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }
    ctx.restore();

    // Right panel: Vivid high-contrast full color pop-art photo + luminous botanical accents
    drawPhotoInRect(ctx, img, rightRect, {
      fitMode: opts.fitMode,
      matteColor: '#0F172A',
      filterCss: 'contrast(1.28) saturate(1.52)',
      focus,
      rotationDeg,
      zoom: breath
    });
    drawFloralBokehCluster(
      ctx,
      rightRect.x + rightRect.w * 0.78,
      rightRect.y + rightRect.h * 0.16,
      Math.min(rightRect.w, rightRect.h) * 0.15,
      slideIdx + 3
    );
    ctx.save();
    ctx.fillStyle = 'rgba(239, 68, 68, 0.85)';
    ctx.fillRect(innerRect.x + leftW - 2, innerRect.y, 4, innerRect.h);
    ctx.restore();
  } else {
    // Solarized vibrant photo + double-exposed luminous torn petal light leaks & floral glow (Slide 1 & 2)
    drawPhotoInRect(ctx, img, innerRect, {
      fitMode: opts.fitMode,
      matteColor: '#1E1B4B',
      filterCss: 'contrast(1.30) saturate(1.50)',
      focus,
      rotationDeg,
      zoom: breath,
      isVideo: Boolean(photo?.isVideo)
    });

    ctx.save();
    // Prismatic rainbow flare band along left edge
    if (typeof ctx.createLinearGradient === 'function') {
      const prism = ctx.createLinearGradient(innerRect.x, 0, innerRect.x + innerRect.w * 0.1, 0);
      prism.addColorStop(0, 'rgba(239, 68, 68, 0.45)');
      prism.addColorStop(0.5, 'rgba(250, 204, 21, 0.25)');
      prism.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = prism;
      ctx.fillRect(innerRect.x, innerRect.y, innerRect.w * 0.1, innerRect.h);
    }

    // 3 cascading translucent cream torn-petal light-leak cutouts along right diagonal (lets photo breathe through softly)
    const petals = [
      { cx: 0.34, cy: 0.23, rx: 0.065, ry: 0.055, rot: -0.35 },
      { cx: 0.62, cy: 0.44, rx: 0.105, ry: 0.08, rot: 0.28 },
      { cx: 0.72, cy: 0.69, rx: 0.115, ry: 0.09, rot: -0.22 }
    ];
    petals.forEach((p, pi) => {
      const px = innerRect.x + p.cx * innerRect.w;
      const py = innerRect.y + p.cy * innerRect.h;
      ctx.fillStyle = 'rgba(254, 249, 231, 0.72)';
      ctx.beginPath();
      addOrganicTornPetalSubpath(ctx, px, py, p.rx * innerRect.w, p.ry * innerRect.h, p.rot, slideIdx + pi + 2);
      ctx.fill();
    });

    drawFloralBokehCluster(
      ctx,
      innerRect.x + innerRect.w * 0.26,
      innerRect.y + innerRect.h * 0.62,
      Math.min(innerRect.w, innerRect.h) * 0.16,
      slideIdx + 12
    );
    ctx.restore();
  }

  if (flashBoost > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${flashBoost.toFixed(2)})`;
    ctx.fillRect(innerRect.x, innerRect.y, innerRect.w, innerRect.h);
    ctx.restore();
  }
}

export function renderReelFrame(ctx, state = {}) {
  const {
    photos = [],
    styleId = 'droste-pip',
    frameColor = '#E84A27',
    accentColor = '#166534',
    borderThickness = 'thick',
    fitMode = 'cover',
    tileSizePx = 45,
    randomSpeed = 0.8,
    cutoutShape = 'auto',
    paperTexture = 'linen',
    paperBadgeMode = 'auto',
    paperOutputMode = 'carousel',
    zineLayout = 'auto',
    zineQueryText = 'hyperbl00m // kenangan.kdr',
    poeticNote = '',
    drosteSteps = 7,
    slideMs = 1100,
    timeMs = 0,
    canvasW = REEL_CANVAS_W,
    canvasH = REEL_CANVAS_H
  } = state;

  const borderPx = getBorderThicknessPx(borderThickness, canvasW);
  const innerRect = {
    x: borderPx,
    y: borderPx,
    w: Math.max(100, canvasW - borderPx * 2),
    h: Math.max(100, canvasH - borderPx * 2)
  };

  ctx.save();
  ctx.fillStyle = borderPx > 0 ? frameColor : '#111318';
  ctx.fillRect(0, 0, canvasW, canvasH);
  ctx.restore();

  const timeline = computeReelTimeline(photos.length, slideMs, styleId);
  if (!timeline.valid) {
    const onlyPhoto = photos[0];
    if (onlyPhoto) {
      if (styleId === 'paper-stamp-cutout') {
        renderPaperCutoutDualPanel(ctx, onlyPhoto, innerRect, 0, {
          fitMode,
          frameColor,
          cutoutShape,
          paperTexture,
          paperBadgeMode,
          poeticNote
        }, 1, timeMs);
      } else if (styleId === 'hyperbloom-zine') {
        renderHyperbloomZinePanel(ctx, onlyPhoto, innerRect, 0, timeMs, {
          fitMode,
          frameColor,
          zineLayout,
          zineQueryText
        }, 0);
      } else {
        drawPhotoInRect(ctx, getSourceImage(onlyPhoto), innerRect, {
          fitMode,
          matteColor: borderPx > 0 ? frameColor : '#111318',
          filterCss: getStyleFilterCss(styleId)
        });
      }
    }
    drawOuterFrame(ctx, canvasW, canvasH, frameColor, borderPx);
    return { segmentIdx: 0, nextIdx: 0, inTransition: false };
  }

  const sample = sampleTimelineAt(timeline, timeMs);
  const currPhoto = photos[sample.segmentIdx];
  const drawOpts = {
    fitMode,
    matteColor: borderPx > 0 ? frameColor : '#111318',
    filterCss: getStyleFilterCss(styleId),
    frameColor,
    accentColor,
    borderPx,
    refW: innerRect.w,
    refH: innerRect.h,
    tileSizePx,
    randomSpeed,
    cutoutShape,
    paperTexture,
    paperBadgeMode,
    paperOutputMode,
    zineLayout,
    zineQueryText,
    poeticNote,
    drosteSteps
  };

  if (styleId === 'pixel-grid-mosaic') {
    renderPixelGridCarousel(ctx, photos, timeline, timeMs, innerRect, drawOpts);
  } else if (styleId === 'paper-stamp-cutout') {
    if (paperOutputMode === 'carousel') {
      renderPaperCutoutCarousel(ctx, photos, timeline, timeMs, innerRect, drawOpts);
    } else {
      const useNext = sample.inTransition && sample.transProgress >= 0.45;
      const activeIdx = useNext ? sample.nextIdx : sample.segmentIdx;
      const activePhoto = photos[activeIdx] || currPhoto;
      const popScale = sample.inTransition
        ? (sample.transProgress < 0.45 ? 0.94 : 1.04)
        : 1;
      renderPaperCutoutDualPanel(ctx, activePhoto, innerRect, activeIdx, drawOpts, popScale, timeMs);
    }
  } else if (styleId === 'hyperbloom-zine') {
    const useNext = sample.inTransition && sample.transProgress >= 0.4;
    const activeIdx = useNext ? sample.nextIdx : sample.segmentIdx;
    const activePhoto = photos[activeIdx] || currPhoto;
    const flashBoost = sample.inTransition && sample.transProgress >= 0.25 && sample.transProgress <= 0.55 ? 0.32 : 0;
    renderHyperbloomZinePanel(ctx, activePhoto, innerRect, activeIdx, timeMs, drawOpts, flashBoost);
  } else if (!sample.inTransition) {
    drawDrostePhotoWithInset(ctx, photos, sample.segmentIdx, rectToQuad(innerRect), drawOpts, 0);
  } else {
    renderDrosteTransition(
      ctx,
      photos,
      sample.segmentIdx,
      sample.nextIdx,
      innerRect,
      sample.transProgress,
      drawOpts
    );
  }

  drawOuterFrame(ctx, canvasW, canvasH, frameColor, borderPx);
  return {
    segmentIdx: sample.segmentIdx,
    nextIdx: sample.nextIdx,
    inTransition: sample.inTransition
  };
}
