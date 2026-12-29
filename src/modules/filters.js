export const FILTERS = [
  // ==================== 6 FILTER GRATIS ====================
  {
    id: 'xp-classic',
    name: 'XP Classic',
    badge: 'XP',
    isPro: false,
    chromeStyle: 'xp',
    accent: '#2478f8',
    cssFilter: 'contrast(1.04) saturate(1.08)',
    effect: 'none'
  },
  {
    id: 'bw-noir',
    name: 'Noir B&W',
    badge: 'B&W',
    isPro: false,
    chromeStyle: 'classic',
    accent: '#64748b',
    cssFilter: 'grayscale(1) contrast(1.28) brightness(1.03)',
    effect: 'grain'
  },
  {
    id: 'vintage-90s',
    name: 'Vintage 90s',
    badge: '90s',
    isPro: false,
    chromeStyle: 'classic',
    accent: '#b45309',
    cssFilter: 'sepia(0.36) contrast(1.08) saturate(0.92) brightness(1.04)',
    effect: 'warm-grain'
  },
  {
    id: 'cyber-vhs',
    name: 'VHS Camcorder',
    badge: 'VHS',
    isPro: false,
    chromeStyle: 'vhs',
    accent: '#ef4444',
    cssFilter: 'contrast(1.14) saturate(1.22) hue-rotate(-6deg)',
    effect: 'vhs'
  },
  {
    id: 'warm-kodak',
    name: 'Kodak Gold',
    badge: 'FILM',
    isPro: false,
    chromeStyle: 'film',
    accent: '#d97706',
    cssFilter: 'sepia(0.18) saturate(1.24) contrast(1.06) brightness(1.05)',
    effect: 'vignette'
  },
  {
    id: 'soft-pastel',
    name: 'Soft Pastel',
    badge: 'AIRY',
    isPro: false,
    chromeStyle: 'dreamy',
    accent: '#60a5fa',
    cssFilter: 'brightness(1.1) contrast(0.94) saturate(1.14)',
    effect: 'pastel'
  },

  // ==================== 12 FILTER PRO ====================
  {
    id: 'digicam-2006',
    name: 'Digicam 2006',
    badge: 'CCD',
    isPro: false,
    chromeStyle: 'digicam',
    accent: '#94a3b8',
    cssFilter: 'contrast(1.18) saturate(1.18) brightness(1.07)',
    effect: 'digicam'
  },
  {
    id: 'coquette-blush',
    name: 'Coquette Blush',
    badge: 'BOW',
    isPro: false,
    chromeStyle: 'coquette',
    accent: '#f472b6',
    cssFilter: 'brightness(1.08) saturate(1.16) contrast(0.98) hue-rotate(-8deg)',
    effect: 'coquette'
  },
  {
    id: 'disposable-cam',
    name: 'Disposable 35mm',
    badge: '35MM',
    isPro: false,
    chromeStyle: 'film',
    accent: '#eab308',
    cssFilter: 'contrast(1.15) saturate(1.12) sepia(0.14) hue-rotate(6deg)',
    effect: 'disposable'
  },
  {
    id: 'y2k-chrome',
    name: 'Y2K Chrome',
    badge: 'Y2K',
    isPro: false,
    chromeStyle: 'y2k',
    accent: '#38bdf8',
    cssFilter: 'contrast(1.22) saturate(1.26) hue-rotate(12deg) brightness(1.04)',
    effect: 'y2k'
  },
  {
    id: 'crt-neon',
    name: 'CRT Neon',
    badge: 'CRT',
    isPro: false,
    chromeStyle: 'arcade',
    accent: '#a855f7',
    cssFilter: 'contrast(1.26) saturate(1.45) hue-rotate(-14deg)',
    effect: 'crt'
  },
  {
    id: 'dreamy-soft',
    name: 'Dreamy Angel',
    badge: 'GLOW',
    isPro: false,
    chromeStyle: 'dreamy',
    accent: '#f9a8d4',
    cssFilter: 'brightness(1.12) contrast(0.92) saturate(1.12)',
    effect: 'dreamy'
  },
  {
    id: 'matcha-film',
    name: 'Matcha Kyoto',
    badge: 'SAGE',
    isPro: false,
    chromeStyle: 'matcha',
    accent: '#65a30d',
    cssFilter: 'sepia(0.16) hue-rotate(34deg) saturate(0.95) contrast(1.05) brightness(1.04)',
    effect: 'warm-grain'
  },
  {
    id: 'thermal-cam',
    name: 'Thermal Heat',
    badge: 'HEAT',
    isPro: false,
    chromeStyle: 'vhs',
    accent: '#f97316',
    cssFilter: 'contrast(1.2)',
    effect: 'thermal'
  },
  {
    id: 'sunset-vapor',
    name: 'Vaporwave',
    badge: 'VAPOR',
    isPro: false,
    chromeStyle: 'arcade',
    accent: '#ec4899',
    cssFilter: 'contrast(1.16) saturate(1.38) hue-rotate(-24deg)',
    effect: 'vapor'
  },
  {
    id: 'midnight-blue',
    name: 'Midnight Tokyo',
    badge: 'BLUE',
    isPro: false,
    chromeStyle: 'digicam',
    accent: '#2563eb',
    cssFilter: 'contrast(1.16) saturate(1.14) hue-rotate(18deg) brightness(0.96)',
    effect: 'midnight'
  },
  {
    id: 'pixel-gameboy',
    name: 'Pixel Pocket',
    badge: '8BIT',
    isPro: false,
    chromeStyle: 'arcade',
    accent: '#84cc16',
    cssFilter: 'contrast(1.25)',
    effect: 'pixel-gb'
  },
  {
    id: 'cherry-soda',
    name: 'Cherry Soda',
    badge: 'POP',
    isPro: false,
    chromeStyle: 'coquette',
    accent: '#e11d48',
    cssFilter: 'contrast(1.14) saturate(1.36) hue-rotate(-10deg) brightness(1.03)',
    effect: 'cherry'
  },
  {
    id: 'paprika-dream',
    name: 'Paprika CRT',
    badge: 'DREAM',
    isPro: false,
    chromeStyle: 'arcade',
    accent: '#ef4444',
    cssFilter: 'contrast(1.22) saturate(1.42) brightness(1.03)',
    effect: 'paprika'
  },
  {
    id: 'bsod-crash',
    name: 'BSOD 0x0D1',
    badge: '0x0D1',
    isPro: false,
    chromeStyle: 'retro',
    accent: '#0000aa',
    cssFilter: 'contrast(1.22)',
    effect: 'bsod'
  },
  {
    id: 'ms-paint-16',
    name: 'Paint 16-Color',
    badge: '16BIT',
    isPro: false,
    chromeStyle: 'retro',
    accent: '#0284c7',
    cssFilter: 'contrast(1.16) saturate(1.22)',
    effect: 'mspaint16'
  },
  {
    id: 'y2k-clamshell',
    name: 'Clamshell 2004',
    badge: '2004',
    isPro: false,
    chromeStyle: 'retro',
    accent: '#64748b',
    cssFilter: 'contrast(1.08) saturate(0.88) hue-rotate(-14deg) brightness(1.06)',
    effect: 'clamshell'
  },
  {
    id: 'midnight-flash',
    name: 'Night Flash',
    badge: 'FLASH',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#1e293b',
    cssFilter: 'contrast(1.28) saturate(0.92) brightness(0.98)',
    effect: 'midnight-flash'
  },
  {
    id: 'manga-halftone',
    name: 'Zine Halftone',
    badge: 'ZINE',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#18181b',
    cssFilter: 'grayscale(1) contrast(1.42)',
    effect: 'halftone-bw'
  },

  // ==================== +6 FILTER PINTEREST (v2.7) ====================
  {
    id: 'ccd-neon-night',
    name: 'CCD Neon Flash',
    badge: 'NEON',
    isPro: false,
    chromeStyle: 'digicam',
    accent: '#0284c7',
    cssFilter: 'contrast(1.26) saturate(1.38) brightness(1.06)',
    effect: 'ccd-neon'
  },
  {
    id: 'tungsten-35mm',
    name: 'Tungsten 35mm',
    badge: '35MM',
    isPro: false,
    chromeStyle: 'film',
    accent: '#d97706',
    cssFilter: 'sepia(0.28) contrast(1.08) saturate(1.16) brightness(1.03) hue-rotate(-6deg)',
    effect: 'tungsten'
  },
  {
    id: 'cool-ccd-lcd',
    name: 'Cool Cyan LCD',
    badge: 'LCD',
    isPro: false,
    chromeStyle: 'y2k',
    accent: '#06b6d4',
    cssFilter: 'contrast(1.18) saturate(0.96) brightness(1.02) hue-rotate(8deg)',
    effect: 'cool-lcd'
  },
  {
    id: 'violet-booth',
    name: 'Violet Booth 00s',
    badge: '00s',
    isPro: false,
    chromeStyle: 'dreamy',
    accent: '#a855f7',
    cssFilter: 'brightness(1.08) contrast(0.94) saturate(1.18) hue-rotate(-14deg)',
    effect: 'violet-booth'
  },
  {
    id: 'silver-gelatin',
    name: 'Silver Gelatin',
    badge: 'SILVER',
    isPro: false,
    chromeStyle: 'classic',
    accent: '#64748b',
    cssFilter: 'grayscale(1) contrast(1.42) brightness(1.05)',
    effect: 'silver-bw'
  },
  {
    id: 'halation-amber',
    name: 'Cine Halation',
    badge: '800T',
    isPro: false,
    chromeStyle: 'film',
    accent: '#ea580c',
    cssFilter: 'contrast(1.18) saturate(1.24) brightness(1.02)',
    effect: 'halation'
  },
  {
    id: 'word-mosaic',
    name: 'Word Mosaic 99',
    badge: 'TYPE',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#f472b6',
    cssFilter: 'contrast(1.14) saturate(0.95)',
    effect: 'word-mosaic'
  },

  // ==================== +4 GEOMETRIC ART PROCEDURAL FILTERS (v3.0) ====================
  {
    id: 'sobel-contour',
    name: 'Contour Atlas',
    badge: 'CONT',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#ff9f89',
    cssFilter: 'grayscale(1) contrast(1.22)',
    effect: 'sobel-contour'
  },
  {
    id: 'delaunay-portrait',
    name: 'Delaunay Portrait',
    badge: 'MESH',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#a78bfa',
    cssFilter: 'contrast(1.18) saturate(1.1)',
    effect: 'delaunay-portrait'
  },
  {
    id: 'cobalt-dither',
    name: 'Dither Cobalt',
    badge: 'COBT',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#1b3fe0',
    cssFilter: 'contrast(1.32)',
    effect: 'cobalt-dither'
  },
  {
    id: 'edge-architecture',
    name: 'Edge Architecture',
    badge: 'ARCH',
    isPro: false,
    chromeStyle: 'noir',
    accent: '#f5f4f0',
    cssFilter: 'grayscale(1) contrast(1.36)',
    effect: 'edge-architecture'
  }
];

export function getFilterById(id) {
  return FILTERS.find((f) => f.id === id) || FILTERS[0];
}

// =========================================================
// GEOMETRI BINGKAI BEBAS 4 SUDUT (TRAPESIUM / POLIGON)
// =========================================================
export function bilerpQuad(corners, u, v) {
  const [tl, tr, br, bl] = corners;
  const topX = tl.x + (tr.x - tl.x) * u;
  const topY = tl.y + (tr.y - tl.y) * u;
  const botX = bl.x + (br.x - bl.x) * u;
  const botY = bl.y + (br.y - bl.y) * u;
  return {
    x: topX + (botX - topX) * v,
    y: topY + (botY - topY) * v
  };
}

export function traceQuadPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0].x, pts[0].y);
  ctx.lineTo(pts[1].x, pts[1].y);
  ctx.lineTo(pts[2].x, pts[2].y);
  ctx.lineTo(pts[3].x, pts[3].y);
  ctx.closePath();
}

export function getFrameCorners(frame) {
  if (frame && Array.isArray(frame.corners) && frame.corners.length === 4) {
    return frame.corners;
  }
  const hw = (frame?.width || 240) * 0.5;
  const hh = (frame?.height || 180) * 0.5;
  const cos = Math.cos(frame?.angle || 0);
  const sin = Math.sin(frame?.angle || 0);
  const cx = frame?.x || 0;
  const cy = frame?.y || 0;
  return [
    { x: cx + (-hw * cos - -hh * sin), y: cy + (-hw * sin + -hh * cos) },
    { x: cx + (hw * cos - -hh * sin), y: cy + (hw * sin + -hh * cos) },
    { x: cx + (hw * cos - hh * sin), y: cy + (hw * sin + hh * cos) },
    { x: cx + (-hw * cos - hh * sin), y: cy + (-hw * sin + hh * cos) }
  ];
}

export function getQuadBounds(pts) {
  const xs = pts.map((p) => p.x);
  const ys = pts.map((p) => p.y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  return {
    x: minX,
    y: minY,
    w: Math.max(12, maxX - minX),
    h: Math.max(12, maxY - minY),
    cx: (pts[0].x + pts[1].x + pts[2].x + pts[3].x) * 0.25,
    cy: (pts[0].y + pts[1].y + pts[2].y + pts[3].y) * 0.25
  };
}

export function getFrameInnerCorners(corners) {
  const [tl, tr, br, bl] = corners;
  const topLen = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const botLen = Math.hypot(br.x - bl.x, br.y - bl.y);
  const leftLen = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const rightLen = Math.hypot(br.x - tr.x, br.y - tr.y);

  const avgW = Math.max(80, (topLen + botLen) * 0.5);
  const avgH = Math.max(80, (leftLen + rightLen) * 0.5);

  const padU = Math.min(0.06, 6 / avgW);
  const padV = Math.min(0.055, 6 / avgH);
  const barV = Math.min(0.24, Math.max(padV + 0.08, 30 / avgH));

  return {
    padU,
    padV,
    barV,
    topLen,
    innerCorners: [
      bilerpQuad(corners, padU, barV + padV * 0.45),
      bilerpQuad(corners, 1 - padU, barV + padV * 0.45),
      bilerpQuad(corners, 1 - padU, 1 - padV),
      bilerpQuad(corners, padU, 1 - padV)
    ]
  };
}

export function drawCover(ctx, rawSource, dx, dy, dw, dh) {
  const source = rawSource?.canvas || rawSource;
  if (!source) return;
  const sw = source.videoWidth || source.naturalWidth || source.width || 0;
  const sh = source.videoHeight || source.naturalHeight || source.height || 0;
  if (!sw || !sh || dw <= 0 || dh <= 0) return;

  const srcRatio = sw / sh;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (srcRatio > dstRatio) {
    sWidth = sh * dstRatio;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / dstRatio;
    sy = (sh - sHeight) / 2;
  }

  ctx.drawImage(source, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

let fxScratchCanvas = null;
function getScratchCanvas(w, h) {
  if (!fxScratchCanvas) fxScratchCanvas = document.createElement('canvas');
  if (fxScratchCanvas.width !== w || fxScratchCanvas.height !== h) {
    fxScratchCanvas.width = w;
    fxScratchCanvas.height = h;
  }
  return fxScratchCanvas;
}

function drawTinySparkle(ctx, x, y, r, color = 'rgba(255,255,255,0.88)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.24;
    const a = (i * Math.PI) / 4;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function renderPixelOrThermal(ctx, source, x, y, w, h, mode) {
  const smallW = mode === 'pixel-gb' ? 76 : 112;
  const smallH = Math.max(48, Math.round((smallW * h) / Math.max(1, w)));
  const scratch = getScratchCanvas(smallW, smallH);
  const sCtx = scratch.getContext('2d', { willReadFrequently: true });

  drawCover(sCtx, source, 0, 0, smallW, smallH);
  const img = sCtx.getImageData(0, 0, smallW, smallH);
  const d = img.data;

  if (mode === 'pixel-gb') {
    const palette = [
      [15, 56, 15],
      [48, 98, 48],
      [139, 172, 15],
      [155, 188, 15]
    ];
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const idx = lum < 64 ? 0 : lum < 128 ? 1 : lum < 192 ? 2 : 3;
      const col = palette[idx];
      d[i] = col[0];
      d[i + 1] = col[1];
      d[i + 2] = col[2];
    }
  } else {
    for (let i = 0; i < d.length; i += 4) {
      const t = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      let r = 0;
      let g = 0;
      let b = 0;
      if (t < 0.25) {
        r = 20 + t * 240;
        g = 12;
        b = 95 + t * 420;
      } else if (t < 0.55) {
        const u = (t - 0.25) / 0.3;
        r = 80 + u * 165;
        g = 12 + u * 55;
        b = 200 - u * 160;
      } else if (t < 0.82) {
        const u = (t - 0.55) / 0.27;
        r = 245;
        g = 67 + u * 165;
        b = 40 - u * 25;
      } else {
        const u = (t - 0.82) / 0.18;
        r = 255;
        g = 232 + u * 23;
        b = 15 + u * 225;
      }
      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
  }

  sCtx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = mode !== 'pixel-gb';
  ctx.drawImage(scratch, 0, 0, smallW, smallH, x, y, w, h);
  ctx.imageSmoothingEnabled = true;
}

const PAINT_16_PALETTE = [
  [0, 0, 0],
  [128, 128, 128],
  [128, 0, 0],
  [128, 128, 0],
  [0, 128, 0],
  [0, 128, 128],
  [0, 0, 128],
  [128, 0, 128],
  [255, 255, 255],
  [192, 192, 192],
  [255, 0, 0],
  [255, 255, 0],
  [0, 255, 0],
  [0, 255, 255],
  [0, 0, 255],
  [255, 0, 255]
];

const BAYER_4X4 = [
  [-6, 2, -4, 4],
  [6, -2, 8, 0],
  [-3, 5, -5, 3],
  [7, -1, 5, -7]
];

function nearestPaint16Color(r, g, b) {
  let best = PAINT_16_PALETTE[0];
  let bestDist = Infinity;
  for (let i = 0; i < PAINT_16_PALETTE.length; i += 1) {
    const p = PAINT_16_PALETTE[i];
    const dr = r - p[0];
    const dg = g - p[1];
    const db = b - p[2];
    const dist = dr * dr + dg * dg + db * db;
    if (dist < bestDist) {
      bestDist = dist;
      best = p;
    }
  }
  return best;
}

function renderRetroQuantizedFilter(ctx, source, x, y, w, h, mode) {
  const targetW = Math.max(96, Math.min(mode === 'halftone-bw' ? 220 : 192, Math.round(w * 0.42)));
  const targetH = Math.max(72, Math.round((targetW * h) / Math.max(1, w)));
  const scratch = getScratchCanvas(targetW, targetH);
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  sctx.clearRect(0, 0, targetW, targetH);
  drawCover(sctx, source, 0, 0, targetW, targetH);
  const img = sctx.getImageData(0, 0, targetW, targetH);
  const data = img.data;

  for (let py = 0; py < targetH; py += 1) {
    for (let px = 0; px < targetW; px += 1) {
      const idx = (py * targetW + px) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

      if (mode === 'bsod') {
        const scan = py % 2 === 0 ? 0.94 : 1.05;
        const v = Math.min(1, Math.max(0, lum * scan));
        if (v < 0.28) {
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 112;
        } else if (v < 0.56) {
          data[idx] = 0;
          data[idx + 1] = 24;
          data[idx + 2] = 178;
        } else if (v < 0.78) {
          data[idx] = 74;
          data[idx + 1] = 144;
          data[idx + 2] = 248;
        } else {
          data[idx] = 236;
          data[idx + 1] = 244;
          data[idx + 2] = 255;
        }
      } else if (mode === 'mspaint16') {
        const d = BAYER_4X4[py & 3][px & 3] * 3.2;
        const c = nearestPaint16Color(
          Math.min(255, Math.max(0, r + d)),
          Math.min(255, Math.max(0, g + d)),
          Math.min(255, Math.max(0, b + d))
        );
        data[idx] = c[0];
        data[idx + 1] = c[1];
        data[idx + 2] = c[2];
      } else if (mode === 'halftone-bw') {
        const cellX = (px % 4) - 1.5;
        const cellY = (py % 4) - 1.5;
        const dist = Math.hypot(cellX, cellY) / 2.2;
        const tone = Math.min(1, Math.max(0, (lum - 0.14) * 1.28));
        const isPaper = tone > dist;
        data[idx] = isPaper ? 248 : 18;
        data[idx + 1] = isPaper ? 247 : 20;
        data[idx + 2] = isPaper ? 242 : 24;
      }
    }
  }

  sctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = mode !== 'mspaint16';
  ctx.drawImage(scratch, x, y, w, h);
  ctx.restore();
}

const WORD_MOSAIC_TOKENS = [
  'kisah',
  'senyap',
  'dalam',
  'cahaya',
  'bayang',
  'wajah',
  'rindu',
  'pelan',
  'waktu',
  'tinta',
  'garis',
  'jejak',
  'diam',
  'nyata',
  'malam',
  'rasa',
  'sunyi',
  'hening',
  'aksara',
  'lalu',
  'kata',
  'tatap',
  'mimpi',
  'ruang'
];

function sampleNormLuminanceGrid(source, cols, rows) {
  const count = cols * rows;
  const lumGrid = new Float32Array(count);

  if (typeof document === 'undefined') {
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const nx = (c + 0.5) / cols;
        const ny = (r + 0.5) / rows;
        const headDist = Math.hypot((nx - 0.5) * 1.45, ny - 0.44);
        lumGrid[r * cols + c] = headDist < 0.28 ? 0.14 : 0.9;
      }
    }
    return lumGrid;
  }

  const scratch = getScratchCanvas(cols, rows);
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  if (!sctx) {
    lumGrid.fill(0.5);
    return lumGrid;
  }
  sctx.clearRect(0, 0, cols, rows);
  drawCover(sctx, source, 0, 0, cols, rows);
  const pixelData = sctx.getImageData(0, 0, cols, rows).data;

  // Adaptive 4th-96th percentile luminance normalization so silhouettes separate cleanly in any lighting
  const hist = new Uint32Array(256);
  for (let i = 0; i < count; i += 1) {
    const p = i * 4;
    const raw = Math.round(0.299 * pixelData[p] + 0.587 * pixelData[p + 1] + 0.114 * pixelData[p + 2]);
    const clamped = raw < 0 ? 0 : raw > 255 ? 255 : raw;
    lumGrid[i] = clamped;
    hist[clamped] += 1;
  }

  const loTarget = Math.max(1, Math.floor(count * 0.04));
  const hiTarget = Math.max(loTarget + 1, Math.floor(count * 0.96));
  let cum = 0;
  let loVal = 20;
  let hiVal = 235;
  let foundLo = false;
  for (let b = 0; b < 256; b += 1) {
    cum += hist[b];
    if (!foundLo && cum >= loTarget) {
      loVal = b;
      foundLo = true;
    }
    if (cum >= hiTarget) {
      hiVal = b;
      break;
    }
  }
  const span = Math.max(28, hiVal - loVal);

  const normalized = new Float32Array(count);
  for (let i = 0; i < count; i += 1) {
    const t = Math.max(0, Math.min(1, (lumGrid[i] - loVal) / span));
    const s = t * t * (3 - 2 * t);
    normalized[i] = s * 0.65 + t * 0.35;
  }

  // Emphasize local silhouette contours (hairline, eyes, jaw, collar)
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const idx = r * cols + c;
      const center = normalized[idx];
      const right = c + 1 < cols ? normalized[idx + 1] : center;
      const down = r + 1 < rows ? normalized[idx + cols] : center;
      const edge = Math.min(0.28, Math.max(Math.abs(center - right), Math.abs(center - down)) * 0.72);
      lumGrid[idx] = Math.max(0, Math.min(1, center - edge));
    }
  }
  return lumGrid;
}

function renderWordMosaicFilter(ctx, source, x, y, w, h) {
  const sampleCols = Math.max(36, Math.min(84, Math.round(w / 8)));
  const sampleRows = Math.max(24, Math.min(64, Math.round(h / 9)));
  const lumGrid = sampleNormLuminanceGrid(source, sampleCols, sampleRows);

  ctx.save();
  // Clean warm archival paper backdrop (silhouette formed purely by ink weight & typography)
  ctx.fillStyle = '#f7f4eb';
  ctx.fillRect(x, y, w, h);

  const padX = Math.max(4, w * 0.025);
  const topHeaderH = h >= 110 ? Math.max(11, Math.min(18, h * 0.042)) : 0;
  if (topHeaderH > 0) {
    const hdrFontPx = Math.max(6, Math.round(topHeaderH * 0.56));
    ctx.font = `italic 500 ${hdrFontPx}px "Georgia", "Times New Roman", serif`;
    ctx.fillStyle = '#2d3138';
    ctx.globalAlpha = 0.56;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('Potret Aksara', x + padX, y + topHeaderH * 0.52);
    ctx.textAlign = 'right';
    ctx.font = `600 ${Math.max(5.5, hdrFontPx - 0.5)}px "Courier New", monospace`;
    ctx.fillText('KANDRA 99', x + w - padX, y + topHeaderH * 0.52);
  }

  const contentTop = y + topHeaderH + Math.max(2, h * 0.01);
  const contentBottom = y + h - Math.max(3, h * 0.015);
  const usableH = Math.max(16, contentBottom - contentTop);
  const usableW = Math.max(20, w - padX * 2);

  const lineCount = Math.max(12, Math.min(42, Math.round(usableH / Math.max(6.2, h >= 180 ? 11.5 : 6.4))));
  const lineH = usableH / lineCount;
  const baseFontPx = Math.max(5.4, Math.min(15.5, lineH * 0.88));
  const avgCharW = baseFontPx * 0.47;

  const sampleAtNorm = (nx, ny) => {
    const c = Math.max(0, Math.min(sampleCols - 1, Math.floor(nx * sampleCols)));
    const r = Math.max(0, Math.min(sampleRows - 1, Math.floor(ny * sampleRows)));
    return lumGrid[r * sampleCols + c];
  };

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  let tokenCursor = 0;
  for (let row = 0; row < lineCount; row += 1) {
    const cy = contentTop + (row + 0.5) * lineH;
    const ny = (cy - y) / Math.max(1, h);
    let cursorX = x + padX + ((row % 3) - 1) * (baseFontPx * 0.25);
    const maxX = x + w - padX;
    let iterGuard = 0;

    while (cursorX < maxX - baseFontPx * 0.4 && iterGuard < 140) {
      iterGuard += 1;
      const word = WORD_MOSAIC_TOKENS[(tokenCursor + row * 5) % WORD_MOSAIC_TOKENS.length];
      tokenCursor += 1;
      const estW = word.length * avgCharW;
      const wordSpan = Math.max(estW, baseFontPx * 1.2);

      const nxStart = Math.max(0, Math.min(1, (cursorX - x) / Math.max(1, w)));
      const nxMid = Math.max(0, Math.min(1, (cursorX + wordSpan * 0.5 - x) / Math.max(1, w)));
      const nxEnd = Math.max(0, Math.min(1, (cursorX + wordSpan - x) / Math.max(1, w)));
      const l1 = sampleAtNorm(nxStart, ny);
      const l2 = sampleAtNorm(nxMid, ny);
      const l3 = sampleAtNorm(nxEnd, ny);
      const lum = Math.min(l2, (l1 + l2 * 2 + l3) * 0.25);
      const darkness = Math.max(0, Math.min(1, 1 - lum));

      let weight = 400;
      let inkHex = '#2a2e36';
      let alpha = 0.14 + darkness * 0.36;
      let fontScale = 0.96;

      if (darkness >= 0.58) {
        weight = darkness >= 0.78 ? 800 : 700;
        inkHex = '#090b10';
        alpha = Math.min(0.98, 0.72 + (darkness - 0.58) * 0.65);
        fontScale = 1.06 + (darkness - 0.58) * 0.24;
      } else if (darkness >= 0.28) {
        weight = 600;
        inkHex = '#14171f';
        alpha = 0.34 + ((darkness - 0.28) / 0.3) * 0.36;
        fontScale = 1.02;
      }

      const fontPx = Math.max(5, Math.round(baseFontPx * fontScale * 10) / 10);
      ctx.font = `italic ${weight} ${fontPx}px "Georgia", "Times New Roman", serif`;
      ctx.fillStyle = inkHex;
      ctx.globalAlpha = alpha;

      const measuredW = typeof ctx.measureText === 'function'
        ? ctx.measureText(word).width
        : word.length * fontPx * 0.46;
      const drawW = Math.min(maxX - cursorX, measuredW);
      if (drawW <= baseFontPx * 0.5) break;

      ctx.fillText(word, cursorX, cy, Math.max(4, maxX - cursorX));

      // Double-strike deep shadow ink pass for hair, eyes, eyebrows & lips
      if (darkness >= 0.72) {
        ctx.globalAlpha = Math.min(0.75, alpha * 0.62);
        ctx.fillText(word, cursorX + 0.55, cy + 0.35, Math.max(4, maxX - cursorX));
      }

      cursorX += measuredW + Math.max(1.8, avgCharW * 0.42);
    }
  }

  if (usableW > 140) {
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(x + padX, y + h - 4, usableW, 1);
  }
  ctx.restore();
}

function renderSobelEdgeField(ctx, source, x, y, w, h, variant = 'edge-map') {
  const sampleCols = Math.max(40, Math.min(64, Math.round(w / 6)));
  const sampleRows = Math.max(30, Math.min(48, Math.round(h / 6)));
  const lumGrid = sampleNormLuminanceGrid(source, sampleCols, sampleRows);
  const cellW = w / sampleCols;
  const cellH = h / sampleRows;

  ctx.save();
  if (variant === 'edge-map') {
    ctx.fillStyle = '#0b0b0b';
    ctx.fillRect(x, y, w, h);
    // Faint architectural graph grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    const step = Math.max(20, Math.round(w / 10));
    for (let gx = x + step; gx < x + w; gx += step) {
      ctx.beginPath();
      ctx.moveTo(gx, y);
      ctx.lineTo(gx, y + h);
      ctx.stroke();
    }
    for (let gy = y + step; gy < y + h; gy += step) {
      ctx.beginPath();
      ctx.moveTo(x, gy);
      ctx.lineTo(x + w, gy);
      ctx.stroke();
    }
  } else if (variant === 'sobel-contour') {
    ctx.fillStyle = '#121214';
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 0.24;
    ctx.filter = 'grayscale(1) contrast(1.25)';
    drawCover(ctx, source, x, y, w, h);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
  } else if (variant === 'delaunay-portrait') {
    ctx.fillStyle = '#121117';
    ctx.fillRect(x, y, w, h);
    ctx.globalAlpha = 0.34;
    ctx.filter = 'contrast(1.18) saturate(0.85)';
    drawCover(ctx, source, x, y, w, h);
    ctx.filter = 'none';
    ctx.globalAlpha = 1;
  } else if (variant === 'edge-architecture') {
    ctx.filter = 'grayscale(1) contrast(1.38)';
    drawCover(ctx, source, x, y, w, h);
    ctx.filter = 'none';
    ctx.fillStyle = 'rgba(11, 11, 11, 0.22)';
    ctx.fillRect(x, y, w, h);
  }

  const featurePts = [];
  const baseRects = [];
  const accentRects = [];
  const cw = Math.max(1.4, cellW * 0.72);
  const ch = Math.max(1.4, cellH * 0.72);

  for (let r = 1; r < sampleRows - 1; r += 1) {
    for (let c = 1; c < sampleCols - 1; c += 1) {
      const gx =
        -lumGrid[(r - 1) * sampleCols + (c - 1)] +
        lumGrid[(r - 1) * sampleCols + (c + 1)] -
        2 * lumGrid[r * sampleCols + (c - 1)] +
        2 * lumGrid[r * sampleCols + (c + 1)] -
        lumGrid[(r + 1) * sampleCols + (c - 1)] +
        lumGrid[(r + 1) * sampleCols + (c + 1)];
      const gy =
        -lumGrid[(r - 1) * sampleCols + (c - 1)] -
        2 * lumGrid[(r - 1) * sampleCols + c] -
        lumGrid[(r - 1) * sampleCols + (c + 1)] +
        lumGrid[(r + 1) * sampleCols + (c - 1)] +
        2 * lumGrid[(r + 1) * sampleCols + c] +
        lumGrid[(r + 1) * sampleCols + (c + 1)];
      const mag = Math.hypot(gx, gy);
      const px = x + (c + 0.5) * cellW;
      const py = y + (r + 0.5) * cellH;

      if (variant === 'sobel-contour') {
        const lum = lumGrid[r * sampleCols + c];
        const band = Math.abs(((lum * 8) % 1) - 0.5);
        if (band < 0.085 || mag > 0.42) {
          if (mag > 0.55) accentRects.push(px, py);
          else baseRects.push(px, py);
        }
      } else if (mag > 0.34) {
        if (variant === 'edge-map') {
          if (mag > 0.72) accentRects.push(px, py);
          else baseRects.push(px, py);
        } else if ((r + c) % 2 === 0 && featurePts.length < 110) {
          featurePts.push({ x: px, y: py, mag });
        }
      }
    }
  }

  if (baseRects.length > 0) {
    ctx.fillStyle = variant === 'sobel-contour' ? 'rgba(245, 244, 240, 0.78)' : '#f2f2f2';
    ctx.beginPath();
    for (let i = 0; i < baseRects.length; i += 2) {
      ctx.rect(baseRects[i], baseRects[i + 1], cw, ch);
    }
    ctx.fill();
  }
  if (accentRects.length > 0) {
    ctx.fillStyle = '#ff9f89';
    ctx.beginPath();
    for (let i = 0; i < accentRects.length; i += 2) {
      ctx.rect(accentRects[i], accentRects[i + 1], cw, ch);
    }
    ctx.fill();
  }

  if (variant === 'delaunay-portrait' && featurePts.length > 2) {
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.62)';
    ctx.lineWidth = 1;
    const maxDist = Math.max(24, Math.min(w, h) * 0.19);
    for (let i = 0; i < featurePts.length; i += 1) {
      const a = featurePts[i];
      let links = 0;
      for (let j = i + 1; j < featurePts.length && links < 3; j += 1) {
        const b = featurePts[j];
        const d = Math.hypot(b.x - a.x, b.y - a.y);
        if (d > 8 && d < maxDist) {
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
          links += 1;
        }
      }
      ctx.fillStyle = i % 5 === 0 ? '#ff9f89' : '#f5f4f0';
      ctx.beginPath();
      ctx.arc(a.x, a.y, i % 5 === 0 ? 2.8 : 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  if (variant === 'edge-architecture') {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
    ctx.lineWidth = 1;
    featurePts.slice(0, 32).forEach((pt, idx) => {
      const s = 4 + (idx % 3) * 4;
      ctx.strokeRect(pt.x - s, pt.y - s, s * 2, s * 2);
      if (idx % 4 === 0) {
        ctx.beginPath();
        ctx.moveTo(pt.x - s - 6, pt.y);
        ctx.lineTo(pt.x + s + 6, pt.y);
        ctx.stroke();
      }
    });
    if (w >= 140) {
      ctx.fillStyle = '#ffffff';
      ctx.font = `bold ${Math.max(8, Math.round(w * 0.025))}px "Space Mono", monospace`;
      ctx.fillText('A-01 // EDGE FIELD', x + 10, y + 18);
      ctx.fillText(`${Math.round(w)}x${Math.round(h)}`, x + w - 68, y + h - 10);
    }
  }

  ctx.restore();
}

function renderCobaltDitherFilter(ctx, source, x, y, w, h) {
  const dw = Math.max(48, Math.min(240, Math.round(w / 3)));
  const dh = Math.max(36, Math.min(240, Math.round(h / 3)));

  if (typeof document === 'undefined') {
    ctx.save();
    ctx.fillStyle = '#1b3fe0';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#f5f4f0';
    ctx.fillRect(x + w * 0.25, y + h * 0.2, w * 0.5, h * 0.6);
    ctx.restore();
    return;
  }

  const scratch = getScratchCanvas(dw, dh);
  const sctx = scratch.getContext('2d', { willReadFrequently: true });
  if (!sctx) {
    drawCover(ctx, source, x, y, w, h);
    return;
  }
  sctx.clearRect(0, 0, dw, dh);
  drawCover(sctx, source, 0, 0, dw, dh);
  const img = sctx.getImageData(0, 0, dw, dh);
  const data = img.data;
  const lum = new Float32Array(dw * dh);
  for (let i = 0; i < dw * dh; i += 1) {
    const p = i * 4;
    lum[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }
  for (let py = 0; py < dh; py += 1) {
    for (let px = 0; px < dw; px += 1) {
      const idx = py * dw + px;
      const oldVal = lum[idx];
      const newVal = oldVal >= 122 ? 255 : 0;
      const err = oldVal - newVal;
      if (px + 1 < dw) lum[idx + 1] += err * (7 / 16);
      if (py + 1 < dh) {
        if (px > 0) lum[idx + dw - 1] += err * (3 / 16);
        lum[idx + dw] += err * (5 / 16);
        if (px + 1 < dw) lum[idx + dw + 1] += err * (1 / 16);
      }
      const p = idx * 4;
      if (newVal === 255) {
        data[p] = 245;
        data[p + 1] = 244;
        data[p + 2] = 240;
      } else {
        data[p] = 27;
        data[p + 1] = 63;
        data[p + 2] = 224;
      }
    }
  }
  sctx.putImageData(img, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(scratch, x, y, w, h);
  ctx.restore();
}

export function renderFilteredViewport(ctx, source, x, y, w, h, filter, timeSec = 0, options = {}) {
  if (!source || w <= 0 || h <= 0) return;
  const f = filter || FILTERS[0];

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (options?.compareRaw) {
    ctx.filter = 'none';
    drawCover(ctx, source, x, y, w, h);
    ctx.restore();
    return;
  }

  if (options?.edgeMapOnly) {
    renderSobelEdgeField(ctx, source, x, y, w, h, 'edge-map');
    ctx.restore();
    return;
  }

  if (f.effect === 'thermal' || f.effect === 'pixel-gb') {
    renderPixelOrThermal(ctx, source, x, y, w, h, f.effect);
  } else if (f.effect === 'bsod' || f.effect === 'mspaint16' || f.effect === 'halftone-bw') {
    renderRetroQuantizedFilter(ctx, source, x, y, w, h, f.effect);
  } else if (f.effect === 'word-mosaic') {
    renderWordMosaicFilter(ctx, source, x, y, w, h);
  } else if (
    f.effect === 'sobel-contour' ||
    f.effect === 'delaunay-portrait' ||
    f.effect === 'edge-architecture'
  ) {
    renderSobelEdgeField(ctx, source, x, y, w, h, f.effect);
  } else if (f.effect === 'cobalt-dither') {
    renderCobaltDitherFilter(ctx, source, x, y, w, h);
  } else {
    ctx.filter = f.cssFilter || 'none';
    drawCover(ctx, source, x, y, w, h);
    ctx.filter = 'none';
  }

  if (f.effect === 'paprika') {
    if (x >= 0 && y >= 0 && w >= 12 && h >= 12) {
      ctx.globalAlpha = 0.18;
      ctx.drawImage(ctx.canvas, x, y, w, h, x - 3, y, w, h);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(220, 38, 38, 0.18)';
    ctx.fillRect(x, y, w, h * 0.08);
    ctx.fillStyle = 'rgba(29, 78, 216, 0.2)';
    ctx.fillRect(x, y + h * 0.92, w, h * 0.08);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.14)';
    for (let sy = y; sy < y + h; sy += 4) {
      ctx.fillRect(x, sy, w, 1.5);
    }
  } else if (f.effect === 'clamshell') {
    const bloom = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.38,
      w * 0.05,
      x + w * 0.5,
      y + h * 0.45,
      w * 0.72
    );
    bloom.addColorStop(0, 'rgba(224, 242, 254, 0.16)');
    bloom.addColorStop(1, 'rgba(30, 41, 59, 0.18)');
    ctx.fillStyle = bloom;
    ctx.fillRect(x, y, w, h);
    if (w >= 140) {
      ctx.fillStyle = 'rgba(255, 166, 0, 0.9)';
      ctx.font = `bold ${Math.max(10, Math.round(w * 0.032))}px "Space Mono", monospace`;
      ctx.textAlign = 'right';
      ctx.fillText("'04 VGA", x + w - 10, y + h - 10);
      ctx.textAlign = 'left';
    }
  } else if (f.effect === 'midnight-flash') {
    const flash = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.42,
      w * 0.1,
      x + w * 0.5,
      y + h * 0.5,
      w * 0.78
    );
    flash.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    flash.addColorStop(0.55, 'rgba(15, 23, 42, 0)');
    flash.addColorStop(1, 'rgba(2, 6, 23, 0.46)');
    ctx.fillStyle = flash;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'vhs' || f.effect === 'crt') {
    ctx.fillStyle = f.effect === 'crt' ? 'rgba(168, 85, 247, 0.14)' : 'rgba(0, 12, 30, 0.1)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let sy = y; sy < y + h; sy += 4) {
      ctx.fillRect(x, sy, w, 1.5);
    }
    if (f.effect === 'vhs') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.font = `bold ${Math.max(10, Math.round(h * 0.055))}px "Space Mono", monospace`;
      ctx.fillText('PLAY ▶', x + 10, y + 20);
      ctx.fillText('SP 00:14:28', x + 10, y + h - 10);
    }
  } else if (f.effect === 'digicam') {
    const flash = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.35,
      w * 0.05,
      x + w * 0.5,
      y + h * 0.45,
      w * 0.65
    );
    flash.addColorStop(0, 'rgba(255, 252, 240, 0.18)');
    flash.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = flash;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#ff7b00';
    ctx.shadowColor = 'rgba(255, 80, 0, 0.85)';
    ctx.shadowBlur = 4;
    ctx.font = `bold ${Math.max(10, Math.round(h * 0.06))}px "Space Mono", monospace`;
    ctx.textAlign = 'right';
    ctx.fillText("'06 12 06", x + w - 10, y + h - 10);
    ctx.textAlign = 'left';
    ctx.shadowBlur = 0;
  } else if (f.effect === 'coquette') {
    const blush = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      w * 0.12,
      x + w * 0.5,
      y + h * 0.5,
      w * 0.7
    );
    blush.addColorStop(0, 'rgba(255, 235, 244, 0.12)');
    blush.addColorStop(1, 'rgba(244, 114, 182, 0.22)');
    ctx.fillStyle = blush;
    ctx.fillRect(x, y, w, h);
    drawTinySparkle(ctx, x + w - 18, y + 18, 7, 'rgba(255,255,255,0.92)');
    drawTinySparkle(ctx, x + 20, y + h - 18, 5, 'rgba(255,228,242,0.9)');
  } else if (f.effect === 'dreamy' || f.effect === 'pastel') {
    ctx.fillStyle =
      f.effect === 'dreamy' ? 'rgba(255, 224, 240, 0.16)' : 'rgba(219, 234, 254, 0.14)';
    ctx.fillRect(x, y, w, h);
    if (f.effect === 'dreamy') {
      const pulse = 0.75 + Math.sin(timeSec * 3) * 0.25;
      drawTinySparkle(ctx, x + w * 0.18, y + h * 0.22, 6 * pulse);
      drawTinySparkle(ctx, x + w * 0.84, y + h * 0.76, 7 * pulse);
    }
  } else if (f.effect === 'y2k') {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
    grad.addColorStop(1, 'rgba(192, 132, 252, 0.2)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    drawTinySparkle(ctx, x + w - 20, y + 20, 8, '#e0f2fe');
  } else if (f.effect === 'vapor') {
    const grad = ctx.createLinearGradient(x, y, x, y + h);
    grad.addColorStop(0, 'rgba(139, 92, 246, 0.22)');
    grad.addColorStop(1, 'rgba(236, 72, 153, 0.24)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'midnight') {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
    grad.addColorStop(1, 'rgba(37, 99, 235, 0.22)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'cherry') {
    const grad = ctx.createLinearGradient(x, y, x + w, y + h);
    grad.addColorStop(0, 'rgba(225, 29, 72, 0.14)');
    grad.addColorStop(1, 'rgba(251, 113, 133, 0.18)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
    drawTinySparkle(ctx, x + 22, y + 22, 7, '#ffe4e6');
  } else if (
    f.effect === 'disposable' ||
    f.effect === 'vignette' ||
    f.effect === 'warm-grain' ||
    f.effect === 'grain'
  ) {
    if (f.effect === 'disposable') {
      ctx.fillStyle = 'rgba(34, 197, 94, 0.08)';
      ctx.fillRect(x, y, w, h);
    }
    const vig = ctx.createRadialGradient(
      x + w / 2,
      y + h / 2,
      Math.min(w, h) * 0.34,
      x + w / 2,
      y + h / 2,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'ccd-neon') {
    const flash = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.44,
      w * 0.08,
      x + w * 0.5,
      y + h * 0.5,
      w * 0.78
    );
    flash.addColorStop(0, 'rgba(255, 244, 255, 0.16)');
    flash.addColorStop(0.55, 'rgba(236, 72, 153, 0.09)');
    flash.addColorStop(1, 'rgba(7, 26, 74, 0.54)');
    ctx.fillStyle = flash;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'tungsten') {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
    ctx.fillRect(x, y, w, h);
    const vig = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      Math.min(w, h) * 0.35,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.74
    );
    vig.addColorStop(0, 'rgba(28, 25, 23, 0.04)');
    vig.addColorStop(1, 'rgba(28, 25, 23, 0.3)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'cool-lcd') {
    ctx.fillStyle = 'rgba(6, 182, 212, 0.14)';
    ctx.fillRect(x, y, w, h);
    if (w >= 160) {
      ctx.strokeStyle = 'rgba(103, 232, 249, 0.85)';
      ctx.lineWidth = 1.6;
      const b = 12;
      ctx.beginPath();
      ctx.moveTo(x + 12, y + 12 + b);
      ctx.lineTo(x + 12, y + 12);
      ctx.lineTo(x + 12 + b, y + 12);
      ctx.moveTo(x + w - 12 - b, y + h - 12);
      ctx.lineTo(x + w - 12, y + h - 12);
      ctx.lineTo(x + w - 12, y + h - 12 - b);
      ctx.stroke();
      ctx.fillStyle = 'rgba(165, 243, 252, 0.9)';
      ctx.font = `bold ${Math.max(9, Math.round(w * 0.028))}px "Space Mono", monospace`;
      ctx.fillText('104-0372', x + 14, y + h - 12);
    }
  } else if (f.effect === 'violet-booth') {
    const halo = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.45,
      w * 0.1,
      x + w * 0.5,
      y + h * 0.5,
      w * 0.72
    );
    halo.addColorStop(0, 'rgba(244, 114, 182, 0.14)');
    halo.addColorStop(1, 'rgba(126, 34, 206, 0.24)');
    ctx.fillStyle = halo;
    ctx.fillRect(x, y, w, h);
    drawTinySparkle(ctx, x + w - 20, y + 20, 6, 'rgba(243, 232, 255, 0.92)');
  } else if (f.effect === 'silver-bw') {
    ctx.fillStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.fillRect(x, y, w, h);
    const vig = ctx.createRadialGradient(
      x + w * 0.5,
      y + h * 0.5,
      Math.min(w, h) * 0.36,
      x + w * 0.5,
      y + h * 0.5,
      Math.max(w, h) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(15, 23, 42, 0.34)');
    ctx.fillStyle = vig;
    ctx.fillRect(x, y, w, h);
  } else if (f.effect === 'halation') {
    const leak = ctx.createLinearGradient(x, y, x + w * 0.42, y);
    leak.addColorStop(0, 'rgba(234, 88, 12, 0.3)');
    leak.addColorStop(0.55, 'rgba(249, 115, 22, 0.08)');
    leak.addColorStop(1, 'rgba(14, 116, 144, 0.12)');
    ctx.fillStyle = leak;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

function getChromePalette(style) {
  let bodyFill = '#ece9d8';
  let borderStroke = '#003c9d';
  let barStart = '#0058e6';
  let barEnd = '#2f83ff';
  let titleColor = '#ffffff';

  if (style === 'coquette') {
    bodyFill = '#fff5f8';
    borderStroke = '#f472b6';
    barStart = '#f472b6';
    barEnd = '#fbcfe8';
    titleColor = '#831843';
  } else if (style === 'digicam') {
    bodyFill = '#d4d8df';
    borderStroke = '#334155';
    barStart = '#334155';
    barEnd = '#64748b';
  } else if (style === 'y2k') {
    bodyFill = '#e2e8f0';
    borderStroke = '#0284c7';
    barStart = '#0ea5e9';
    barEnd = '#c084fc';
  } else if (style === 'vhs') {
    bodyFill = '#1e293b';
    borderStroke = '#ef4444';
    barStart = '#111827';
    barEnd = '#991b1b';
  } else if (style === 'film') {
    bodyFill = '#1c1917';
    borderStroke = '#d97706';
    barStart = '#292524';
    barEnd = '#78350f';
  } else if (style === 'arcade') {
    bodyFill = '#0f172a';
    borderStroke = '#a855f7';
    barStart = '#6d28d9';
    barEnd = '#db2777';
  } else if (style === 'dreamy') {
    bodyFill = '#fdf4ff';
    borderStroke = '#c084fc';
    barStart = '#a78bfa';
    barEnd = '#f9a8d4';
  } else if (style === 'matcha') {
    bodyFill = '#f7fee7';
    borderStroke = '#4d7c0f';
    barStart = '#4d7c0f';
    barEnd = '#84cc16';
  } else if (style === 'classic') {
    bodyFill = '#d4d0c8';
    borderStroke = '#334155';
    barStart = '#0a246a';
    barEnd = '#4a77c5';
  }

  return { bodyFill, borderStroke, barStart, barEnd, titleColor };
}

function traceQuadWavyPath(ctx, corners, lobesX = 5, lobesY = 5, ampPx = 6) {
  const edges = [
    { a: corners[0], b: corners[1], lobes: lobesX },
    { a: corners[1], b: corners[2], lobes: lobesY },
    { a: corners[2], b: corners[3], lobes: lobesX },
    { a: corners[3], b: corners[0], lobes: lobesY }
  ];

  // Cek arah putaran poligon (shoelace) agar normal luar selalu mengarah keluar
  let area2 = 0;
  for (let i = 0; i < 4; i += 1) {
    const p1 = corners[i];
    const p2 = corners[(i + 1) % 4];
    area2 += p1.x * p2.y - p2.x * p1.y;
  }
  const sign = area2 >= 0 ? 1 : -1;

  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y);

  edges.forEach(({ a, b, lobes }) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    // Normal keluar pada koordinat layar (y ke bawah)
    const nx = (dy / len) * sign;
    const ny = (-dx / len) * sign;
    const localAmp = Math.min(ampPx, len / (lobes * 2.6));

    for (let i = 0; i < lobes; i += 1) {
      const t0 = i / lobes;
      const t1 = (i + 1) / lobes;
      const tm = (t0 + t1) * 0.5;
      const dir = i % 2 === 0 ? localAmp : -localAmp * 0.45;
      const cx = a.x + dx * tm + nx * dir;
      const cy = a.y + dy * tm + ny * dir;
      const ex = a.x + dx * t1;
      const ey = a.y + dy * t1;
      ctx.quadraticCurveTo(cx, cy, ex, ey);
    }
  });

  ctx.closePath();
}

function traceQuadNotchedPath(ctx, corners, notchPx = 10) {
  const pts = corners;
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const l1 = Math.max(1, Math.hypot(v1x, v1y));
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const l2 = Math.max(1, Math.hypot(v2x, v2y));
    const d = Math.min(notchPx, l1 * 0.18, l2 * 0.18);

    const pIn = { x: curr.x + (v1x / l1) * d, y: curr.y + (v1y / l1) * d };
    const pOut = { x: curr.x + (v2x / l2) * d, y: curr.y + (v2y / l2) * d };

    if (i === 0) ctx.moveTo(pIn.x, pIn.y);
    else ctx.lineTo(pIn.x, pIn.y);

    // Lekukan sudut tiket ke arah dalam
    const ctrlX = curr.x + (v1x / l1 + v2x / l2) * d * 0.55;
    const ctrlY = curr.y + (v1y / l1 + v2y / l2) * d * 0.55;
    ctx.quadraticCurveTo(ctrlX, ctrlY, pOut.x, pOut.y);
  }
  ctx.closePath();
}

function traceQuadRoundedPath(ctx, corners, radPx = 16) {
  const pts = corners;
  ctx.beginPath();
  for (let i = 0; i < 4; i += 1) {
    const prev = pts[(i + 3) % 4];
    const curr = pts[i];
    const next = pts[(i + 1) % 4];
    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const l1 = Math.max(1, Math.hypot(v1x, v1y));
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const l2 = Math.max(1, Math.hypot(v2x, v2y));
    const d = Math.min(radPx, l1 * 0.22, l2 * 0.22);

    const pIn = { x: curr.x + (v1x / l1) * d, y: curr.y + (v1y / l1) * d };
    const pOut = { x: curr.x + (v2x / l2) * d, y: curr.y + (v2y / l2) * d };

    if (i === 0) ctx.moveTo(pIn.x, pIn.y);
    else ctx.lineTo(pIn.x, pIn.y);
    ctx.quadraticCurveTo(curr.x, curr.y, pOut.x, pOut.y);
  }
  ctx.closePath();
}

function drawMiniBunnyAccent(ctx, x, y, angle, scale = 0.72) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#fffdf8';
  ctx.strokeStyle = '#3f2e21';
  ctx.lineWidth = 2.2;

  // Telinga kiri & kanan
  ctx.beginPath();
  ctx.ellipse(-6, -15, 4.2, 10, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(6, -15, 4.2, 10, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Kepala bundar
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mata & hidung mungil
  ctx.fillStyle = '#3f2e21';
  ctx.beginPath();
  ctx.arc(-4.2, -1.5, 1.5, 0, Math.PI * 2);
  ctx.arc(4.2, -1.5, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f472b6';
  ctx.beginPath();
  ctx.arc(0, 1.5, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawQuadScallopedLace(ctx, corners, color = '#efe4c8') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.8;
  for (let e = 0; e < 4; e += 1) {
    const a = corners[e];
    const b = corners[(e + 1) % 4];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(4, Math.floor(len / 18));
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    for (let i = 0; i < steps; i += 1) {
      const t = (i + 0.5) / steps;
      const px = a.x + (b.x - a.x) * t;
      const py = a.y + (b.y - a.y) * t;
      ctx.beginPath();
      ctx.arc(px, py, 5.2, ang + Math.PI, ang, false);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawQuadWashiTape(ctx, anchorPt, angle, color = 'rgba(251, 146, 60, 0.78)') {
  ctx.save();
  ctx.translate(anchorPt.x, anchorPt.y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.fillRect(-20, -6, 40, 12);
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 4]);
  ctx.strokeRect(-18, -4, 36, 8);
  ctx.setLineDash([]);
  ctx.restore();
}

function resolveTemplateAirFrameTheme(templateId, customFrameConfig = null) {
  const id = String(templateId || 'xp-viewer');

  if (id === 'custom-pro-blank' || id === 'strip-custom-pro-blank') {
    const cfg = customFrameConfig || {};
    return {
      variant: 'custom',
      bodyFill: cfg.bgColor || '#fffdf7',
      borderStroke: cfg.frameBorderColor || '#0058e6',
      innerStroke: cfg.slotBorderColor || '#1e293b',
      accentFill: cfg.frameBorderColor || '#0058e6',
      textColor: cfg.textColor || '#0f172a',
      slotRadius: Math.min(24, Number(cfg.slotRadius) || 12)
    };
  }

  if (id === 'wavy-botanical' || id === 'strip-wavy-mascot') {
    return {
      variant: 'wavy-bunny',
      bodyFill: '#f7ebd6',
      borderStroke: '#3f2e21',
      innerStroke: '#3f2e21',
      accentFill: '#5e3c24',
      textColor: '#3f2818',
      font: 'italic bold 11px Georgia, serif'
    };
  }

  if (id === 'rad-doodle' || id === 'strip-rad-doodle') {
    return {
      variant: 'wavy-doodle',
      bodyFill: '#facc15',
      borderStroke: '#1e3a8a',
      innerStroke: '#1e3a8a',
      accentFill: '#1e3a8a',
      textColor: '#ffffff',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'polaroid-4r' || id === 'strip-classic-white') {
    return {
      variant: 'polaroid',
      bodyFill: '#faf8f3',
      borderStroke: '#d6d3c8',
      innerStroke: '#1e293b',
      accentFill: '#111827',
      textColor: '#151922',
      font: 'bold 11px "Space Mono", monospace'
    };
  }

  if (id === 'newspaper-edition' || id === 'strip-newspaper') {
    return {
      variant: 'newspaper',
      bodyFill: '#f5f2ea',
      borderStroke: '#18181b',
      innerStroke: '#18181b',
      accentFill: '#141414',
      textColor: '#f5f2ea',
      font: 'bold 10.5px Georgia, serif'
    };
  }

  if (id === 'receipt-lyfe' || id === 'strip-receipt') {
    return {
      variant: 'receipt',
      bodyFill: '#ecece8',
      borderStroke: '#18181b',
      innerStroke: '#18181b',
      accentFill: '#18181b',
      textColor: '#111827',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'theater-ticket' || id === 'strip-theater') {
    return {
      variant: 'theater',
      bodyFill: '#f8efe2',
      outerRim: '#5b0e14',
      borderStroke: '#991b1b',
      innerStroke: '#7f1d1d',
      accentFill: '#991b1b',
      textColor: '#991b1b',
      font: 'italic bold 11px Georgia, serif'
    };
  }

  if (id === 'every-moment' || id === 'strip-every-moment') {
    return {
      variant: 'cobalt',
      bodyFill: '#1d4ed8',
      bodyFill2: '#2563eb',
      borderStroke: '#93c5fd',
      innerStroke: '#ffffff',
      accentFill: '#0f2e6e',
      textColor: '#ffffff',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'wedding-lace' || id === 'strip-wedding-lace') {
    return {
      variant: 'lace',
      bodyFill: '#1a3528',
      borderStroke: '#efe4c8',
      innerStroke: '#efe4c8',
      accentFill: '#efe4c8',
      textColor: '#f7f1de',
      font: 'italic bold 11px Georgia, serif'
    };
  }

  if (id === 'boarding-pass' || id === 'strip-boarding') {
    return {
      variant: 'boarding',
      bodyFill: '#fafaf9',
      borderStroke: '#7f1d28',
      innerStroke: '#0f172a',
      accentFill: '#7f1d28',
      textColor: '#ffffff',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'airplane-red' || id === 'strip-airplane-red') {
    return {
      variant: 'airplane-red',
      bodyFill: '#fafaf9',
      borderStroke: '#18181b',
      innerStroke: '#18181b',
      accentFill: '#dc2626',
      textColor: '#ffffff',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'pixel-arcade' || id === 'strip-arcade') {
    return {
      variant: 'arcade',
      bodyFill: '#111827',
      borderStroke: '#facc15',
      innerStroke: '#a7f432',
      accentFill: '#b91c1c',
      textColor: '#fde047',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'y2k-pop' || id === 'strip-y2k') {
    return {
      variant: 'y2k',
      bodyFill: '#0f2f73',
      borderStroke: '#7dd3fc',
      innerStroke: '#38bdf8',
      accentFill: '#0284c7',
      textColor: '#e0f2fe',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'comic-hero' || id === 'strip-comic-hero') {
    return {
      variant: 'comic',
      bodyFill: '#8b0f17',
      borderStroke: '#090d16',
      innerStroke: '#facc15',
      accentFill: '#facc15',
      textColor: '#090d16',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'film-35mm' || id === 'strip-film35') {
    return {
      variant: 'film35',
      bodyFill: '#141414',
      borderStroke: '#44403c',
      innerStroke: '#57534e',
      accentFill: '#f59e0b',
      textColor: '#f59e0b',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'mac-aqua' || id === 'strip-mac-aqua') {
    return {
      variant: 'mac-aqua',
      bodyFill: '#e5e7eb',
      borderStroke: '#64748b',
      innerStroke: '#475569',
      accentFill: '#cbd5e1',
      textColor: '#0f172a',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'postage-airmail' || id === 'strip-postage') {
    return {
      variant: 'postage',
      bodyFill: '#fffdf7',
      borderStroke: '#dc2626',
      innerStroke: '#1e3a8a',
      accentFill: '#1e3a8a',
      textColor: '#1e3a8a',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'blueprint-mech' || id === 'strip-blueprint') {
    return {
      variant: 'blueprint',
      bodyFill: '#0c4a6e',
      borderStroke: '#38bdf8',
      innerStroke: '#bae6fd',
      accentFill: '#0369a1',
      textColor: '#e0f2fe',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'tarot-gold' || id === 'strip-tarot') {
    return {
      variant: 'tarot',
      bodyFill: '#090d16',
      borderStroke: '#f59e0b',
      innerStroke: '#fde68a',
      accentFill: '#f59e0b',
      textColor: '#fde68a',
      font: 'italic bold 11px Georgia, serif'
    };
  }

  if (id === 'magazine-cover') {
    return {
      variant: 'magazine',
      bodyFill: '#ffffff',
      borderStroke: '#e2e8f0',
      innerStroke: '#0f172a',
      accentFill: '#111827',
      textColor: '#0f172a',
      font: 'bold 11px Georgia, serif'
    };
  }

  if (id === 'cassette-jcard' || id === 'strip-vhs-sleeve') {
    return {
      variant: 'vhs',
      bodyFill: '#18181b',
      borderStroke: '#ef4444',
      innerStroke: '#facc15',
      accentFill: '#ef4444',
      textColor: '#facc15',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'album-vinyl' || id === 'strip-noir') {
    return {
      variant: 'noir',
      bodyFill: '#0f172a',
      borderStroke: '#94a3b8',
      innerStroke: '#e2e8f0',
      accentFill: '#1e293b',
      textColor: '#f8fafc',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'zine-riso' || id === 'strip-scrapbook' || id === 'strip-cafe-kraft') {
    return {
      variant: 'scrapbook',
      bodyFill: id === 'strip-cafe-kraft' ? '#e7d5bc' : '#fef3c7',
      borderStroke: '#78350f',
      innerStroke: '#451a03',
      accentFill: '#d97706',
      textColor: '#451a03',
      font: 'italic bold 11px Georgia, serif'
    };
  }

  if (id === 'strip-handheld') {
    return {
      variant: 'handheld',
      bodyFill: '#d4d4d8',
      borderStroke: '#374151',
      innerStroke: '#8bac0f',
      accentFill: '#374151',
      textColor: '#a7f432',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'ms-paint-studio' || id === 'strip-ms-paint') {
    return {
      variant: 'mspaint',
      bodyFill: '#c0c0c0',
      borderStroke: '#404040',
      innerStroke: '#808080',
      accentFill: '#000080',
      textColor: '#ffffff',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'bsod-glitch-os' || id === 'strip-bsod-glitch') {
    return {
      variant: 'bsod',
      bodyFill: '#0000aa',
      borderStroke: '#ffffff',
      innerStroke: '#93c5fd',
      accentFill: '#000080',
      textColor: '#ffffff',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'paprika-anime' || id === 'strip-paprika-anime') {
    return {
      variant: 'paprika',
      bodyFill: '#1d4ed8',
      borderStroke: '#dc2626',
      innerStroke: '#f87171',
      accentFill: '#dc2626',
      textColor: '#ffffff',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'vinyl-polaroid-stack' || id === 'strip-vinyl-polaroid') {
    return {
      variant: 'polaroid',
      bodyFill: '#f8f6f0',
      borderStroke: '#18181b',
      innerStroke: '#18181b',
      accentFill: '#dc2626',
      textColor: '#18181b',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'cam-eject-strip' || id === 'strip-cam-eject') {
    return {
      variant: 'postage',
      bodyFill: '#f5efe6',
      borderStroke: '#b91c1c',
      innerStroke: '#1e3a8a',
      accentFill: '#dc2626',
      textColor: '#1e293b',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'crt-retro-tv' || id === 'strip-crt-tv') {
    return {
      variant: 'crt-tv',
      bodyFill: '#785a40',
      borderStroke: '#292018',
      innerStroke: '#d6d3d1',
      accentFill: '#44403c',
      textColor: '#fef3c7',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'mp3-wheel-player' || id === 'strip-mp3-wheel') {
    return {
      variant: 'mp3-wheel',
      bodyFill: '#e5e7eb',
      borderStroke: '#4b5563',
      innerStroke: '#1e293b',
      accentFill: '#3b82f6',
      textColor: '#0f172a',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  if (id === 'doodle-cat-sketch' || id === 'strip-doodle-sketch') {
    return {
      variant: 'wavy-doodle',
      bodyFill: '#dbeafe',
      borderStroke: '#111827',
      innerStroke: '#111827',
      accentFill: '#111827',
      textColor: '#111827',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'frutiger-aqua' || id === 'strip-frutiger-aqua') {
    return {
      variant: 'aero',
      bodyFill: '#dff6ff',
      borderStroke: '#0284c7',
      innerStroke: '#38bdf8',
      accentFill: '#65a30d',
      textColor: '#0c4a6e',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'liquid-chrome' || id === 'strip-liquid-chrome') {
    return {
      variant: 'y2k',
      bodyFill: '#e2e8f0',
      borderStroke: '#475569',
      innerStroke: '#94a3b8',
      accentFill: '#0f172a',
      textColor: '#0f172a',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'aero-mediaplayer' || id === 'strip-aero-mediaplayer') {
    return {
      variant: 'xp',
      bodyFill: '#dbeafe',
      borderStroke: '#1e40af',
      barStart: '#1d4ed8',
      barEnd: '#60a5fa',
      innerStroke: '#1e3a8a',
      textColor: '#ffffff',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'scallop-gingham' || id === 'strip-scallop-gingham') {
    return {
      variant: 'coquette',
      bodyFill: '#fdf2f8',
      borderStroke: '#db2777',
      innerStroke: '#f472b6',
      accentFill: '#f472b6',
      textColor: '#831843',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'puffy-digicam' || id === 'strip-puffy-digicam') {
    return {
      variant: 'digicam',
      bodyFill: '#d1d5db',
      borderStroke: '#374151',
      innerStroke: '#06b6d4',
      accentFill: '#0f172a',
      textColor: '#0f172a',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'crimson-stamp-grid' || id === 'strip-crimson-stamp-grid') {
    return {
      variant: 'postage',
      bodyFill: '#f4efe6',
      borderStroke: '#8c161e',
      innerStroke: '#8c161e',
      accentFill: '#8c161e',
      textColor: '#8c161e',
      font: 'bold 10.5px "Space Mono", monospace'
    };
  }

  if (id === 'borderless') {
    return {
      variant: 'borderless',
      bodyFill: 'rgba(255, 255, 255, 0.92)',
      borderStroke: '#ffffff',
      innerStroke: 'rgba(255, 255, 255, 0.85)',
      accentFill: '#0f172a',
      textColor: '#ffffff',
      font: 'bold 10px "Space Mono", monospace'
    };
  }

  // Default: XP Picture Viewer / XP Photo Strip
  return {
    variant: 'xp',
    bodyFill: '#ece9d8',
    borderStroke: '#003c9d',
    barStart: '#0058e6',
    barEnd: '#3b82f6',
    innerStroke: '#003c9d',
    textColor: '#ffffff',
    font: 'bold 11px "Space Mono", monospace'
  };
}

export function drawQuadRetroFrameChrome(ctx, corners, filter, opts = {}) {
  const {
    isActive = false,
    isShooting = false,
    lockProgress = 0,
    indexLabel = '#1',
    templateId = null,
    customFrameConfig = null
  } = opts;
  const f = filter || FILTERS[0];
  const theme = resolveTemplateAirFrameTheme(templateId || 'xp-viewer', customFrameConfig);
  const variant = theme.variant;

  const [tl, tr, br, bl] = corners;
  const topLen = Math.hypot(tr.x - tl.x, tr.y - tl.y);
  const botLen = Math.hypot(br.x - bl.x, br.y - bl.y);
  const leftLen = Math.hypot(bl.x - tl.x, bl.y - tl.y);
  const rightLen = Math.hypot(br.x - tr.x, br.y - tr.y);
  const avgW = Math.max(80, (topLen + botLen) * 0.5);
  const avgH = Math.max(80, (leftLen + rightLen) * 0.5);
  const topAngle = Math.atan2(tr.y - tl.y, tr.x - tl.x);
  const botAngle = Math.atan2(br.y - bl.y, br.x - bl.x);
  const labelText = `${indexLabel} ${f.name.toUpperCase()}`;

  // Tentukan padding & innerCorners sesuai gaya bingkai yang dipilih (sambil 100% mempertahankan trapesium tangan!)
  let padL = Math.min(0.08, 10 / avgW);
  let padR = Math.min(0.08, 10 / avgW);
  let padT = Math.min(0.11, 14 / avgH);
  let padB = Math.min(0.10, 12 / avgH);

  if (variant === 'xp' || variant === 'mac-aqua') {
    padL = Math.min(0.06, 6 / avgW);
    padR = padL;
    padT = Math.min(0.24, Math.max(0.11, 30 / avgH));
    padB = Math.min(0.055, 6 / avgH);
  } else if (variant === 'polaroid') {
    padL = Math.min(0.075, 11 / avgW);
    padR = padL;
    padT = Math.min(0.075, 11 / avgH);
    padB = Math.min(0.24, Math.max(0.14, 34 / avgH));
  } else if (variant === 'wavy-bunny' || variant === 'wavy-doodle') {
    padL = Math.min(0.09, 13 / avgW);
    padR = padL;
    padT = Math.min(0.14, Math.max(0.09, 20 / avgH));
    padB = Math.min(0.15, Math.max(0.10, 22 / avgH));
  } else if (variant === 'film35') {
    padL = Math.min(0.06, 8 / avgW);
    padR = padL;
    padT = Math.min(0.18, Math.max(0.12, 24 / avgH));
    padB = padT;
  } else if (variant === 'airplane-red') {
    padL = Math.min(0.06, 8 / avgW);
    padR = Math.min(0.14, Math.max(0.09, 20 / avgW));
    padT = Math.min(0.13, Math.max(0.08, 18 / avgH));
    padB = Math.min(0.08, 10 / avgH);
  } else if (variant === 'borderless') {
    padL = Math.min(0.025, 3 / avgW);
    padR = padL;
    padT = Math.min(0.025, 3 / avgH);
    padB = padT;
  } else {
    padL = Math.min(0.075, 10 / avgW);
    padR = padL;
    padT = Math.min(0.16, Math.max(0.10, 22 / avgH));
    padB = Math.min(0.085, 10 / avgH);
  }

  const innerCorners = [
    bilerpQuad(corners, padL, padT),
    bilerpQuad(corners, 1 - padR, padT),
    bilerpQuad(corners, 1 - padR, 1 - padB),
    bilerpQuad(corners, padL, 1 - padB)
  ];

  // Fungsi clip/stroke dalam yang seragam dengan bentuk bingkai terpilih
  const traceInnerPath = (c) => {
    if (variant === 'wavy-bunny' || variant === 'wavy-doodle') {
      traceQuadWavyPath(c, innerCorners, 5, 4, Math.min(6, avgW * 0.022));
    } else if (variant === 'cobalt' || variant === 'custom') {
      const r = variant === 'cobalt' ? Math.min(18, avgW * 0.06) : Math.min(18, (theme.slotRadius || 10) * 0.6);
      if (r > 2) traceQuadRoundedPath(c, innerCorners, r);
      else traceQuadPath(c, innerCorners);
    } else {
      traceQuadPath(c, innerCorners);
    }
  };

  // Fungsi bentuk bodi luar yang seragam dengan bingkai terpilih
  const traceOuterPath = (c) => {
    if (variant === 'wavy-bunny' || variant === 'wavy-doodle') {
      traceQuadWavyPath(c, corners, 5, 4, Math.min(7, avgW * 0.026));
    } else if (variant === 'theater') {
      traceQuadNotchedPath(c, corners, Math.min(12, avgW * 0.045));
    } else if (variant === 'cobalt') {
      traceQuadRoundedPath(c, corners, Math.min(20, avgW * 0.07));
    } else if (variant === 'custom' && (theme.slotRadius || 0) > 2) {
      traceQuadRoundedPath(c, corners, Math.min(20, theme.slotRadius * 0.7));
    } else {
      traceQuadPath(c, corners);
    }
  };

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.shadowColor = isShooting
    ? 'rgba(167, 244, 50, 0.65)'
    : isActive
      ? 'rgba(56, 189, 248, 0.50)'
      : 'rgba(0, 0, 0, 0.44)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 1. Gambar bodi luar poligon tangan sesuai tema bingkai
  if (variant === 'theater') {
    traceQuadPath(ctx, corners);
    ctx.fillStyle = theme.outerRim;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    const cardQuad = [
      bilerpQuad(corners, 0.03, 0.03),
      bilerpQuad(corners, 0.97, 0.03),
      bilerpQuad(corners, 0.97, 0.97),
      bilerpQuad(corners, 0.03, 0.97)
    ];
    traceQuadNotchedPath(ctx, cardQuad, Math.min(11, avgW * 0.04));
    ctx.fillStyle = theme.bodyFill;
    ctx.fill();
    ctx.strokeStyle = theme.borderStroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else {
    traceOuterPath(ctx);
    if (variant === 'cobalt') {
      const cg = ctx.createLinearGradient(tl.x, tl.y, br.x, br.y);
      cg.addColorStop(0, theme.bodyFill);
      cg.addColorStop(1, theme.bodyFill2);
      ctx.fillStyle = cg;
    } else {
      ctx.fillStyle = theme.bodyFill;
    }
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  // 2. Detail dekorasi khas per tema bingkai di atas poligon 4 sudut tangan
  if (variant === 'xp') {
    const tbPadU = padL * 0.55;
    const tbPadV = padB * 0.55;
    const titleBarQuad = [
      bilerpQuad(corners, tbPadU, tbPadV),
      bilerpQuad(corners, 1 - tbPadU, tbPadV),
      bilerpQuad(corners, 1 - tbPadU, padT - tbPadV * 0.5),
      bilerpQuad(corners, tbPadU, padT - tbPadV * 0.5)
    ];
    const barGrad = ctx.createLinearGradient(
      titleBarQuad[0].x,
      titleBarQuad[0].y,
      titleBarQuad[1].x,
      titleBarQuad[1].y
    );
    barGrad.addColorStop(0, theme.barStart);
    barGrad.addColorStop(1, theme.barEnd);
    traceQuadPath(ctx, titleBarQuad);
    ctx.fillStyle = barGrad;
    ctx.fill();

    ctx.save();
    traceQuadPath(ctx, titleBarQuad);
    ctx.clip();
    const textAnchor = bilerpQuad(corners, tbPadU + 0.025, padT * 0.52);
    ctx.translate(textAnchor.x, textAnchor.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxChars = Math.max(5, Math.floor((topLen - 40) / 7));
    ctx.fillText(labelText.slice(0, maxChars), 0, 0);
    ctx.restore();

    if (topLen >= 72) {
      const closeAnchor = bilerpQuad(corners, 1 - tbPadU, padT * 0.5);
      ctx.save();
      ctx.translate(closeAnchor.x, closeAnchor.y);
      ctx.rotate(topAngle);
      ctx.fillStyle = '#d4321c';
      ctx.fillRect(-19, -7.5, 15, 15);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1;
      ctx.strokeRect(-19, -7.5, 15, 15);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('×', -11.5, 0.5);
      ctx.restore();
    }
  } else if (variant === 'mac-aqua') {
    const barQuad = [
      bilerpQuad(corners, 0.02, 0.02),
      bilerpQuad(corners, 0.98, 0.02),
      bilerpQuad(corners, 0.98, padT * 0.92),
      bilerpQuad(corners, 0.02, padT * 0.92)
    ];
    traceQuadPath(ctx, barQuad);
    ctx.fillStyle = '#d1d5db';
    ctx.fill();
    const dots = ['#ef4444', '#f59e0b', '#22c55e'];
    const dotOrigin = bilerpQuad(corners, 0.06, padT * 0.48);
    ctx.save();
    ctx.translate(dotOrigin.x, dotOrigin.y);
    ctx.rotate(topAngle);
    dots.forEach((dc, di) => {
      ctx.beginPath();
      ctx.arc(di * 13, 0, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = dc;
      ctx.fill();
    });
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const maxChars = Math.max(5, Math.floor((topLen - 64) / 7));
    ctx.fillText(labelText.slice(0, maxChars), 44, 0);
    ctx.restore();
  } else if (variant === 'wavy-bunny') {
    // Teks header & footer tipis bergaya Kelinci Awan Organik + kelinci kecil di pojok
    const midTop = bilerpQuad(corners, 0.5, padT * 0.52);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`"${labelText}"`, 0, 0, Math.max(40, topLen * 0.72));
    ctx.restore();

    const midBot = bilerpQuad(corners, 0.5, 1 - padB * 0.48);
    ctx.save();
    ctx.translate(midBot.x, midBot.y);
    ctx.rotate(botAngle);
    ctx.fillStyle = theme.accentFill;
    ctx.font = 'bold 9.5px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KANDRA MOMENTS', 0, 0, Math.max(40, botLen * 0.72));
    ctx.restore();

    const bunnyPos = bilerpQuad(corners, padL + 0.04, padT + 0.02);
    drawMiniBunnyAccent(ctx, bunnyPos.x, bunnyPos.y, topAngle, Math.min(0.82, Math.max(0.48, avgW / 320)));
  } else if (variant === 'wavy-doodle') {
    const midTop = bilerpQuad(corners, 0.5, padT * 0.52);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = theme.accentFill;
    ctx.fillRect(-Math.min(72, topLen * 0.36), -7, Math.min(144, topLen * 0.72), 14);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`★ ${labelText} ★`, 0, 0, Math.max(40, topLen * 0.68));
    ctx.restore();
  } else if (variant === 'polaroid') {
    // Caption rapi di dagu putih bawah khas Polaroid
    const midBot = bilerpQuad(corners, 0.5, 1 - padB * 0.46);
    ctx.save();
    ctx.translate(midBot.x, midBot.y);
    ctx.rotate(botAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 0, 0, Math.max(40, botLen * 0.82));
    ctx.restore();
  } else if (variant === 'film35') {
    // Lubang sprocket 35mm di tepi atas & bawah trapesium
    const holes = Math.max(4, Math.min(9, Math.floor(topLen / 28)));
    ctx.save();
    ctx.fillStyle = '#f8fafc';
    for (let h = 0; h < holes; h += 1) {
      const u = (h + 0.5) / holes;
      const pTop = bilerpQuad(corners, u, padT * 0.46);
      ctx.save();
      ctx.translate(pTop.x, pTop.y);
      ctx.rotate(topAngle);
      ctx.fillRect(-6, -4, 12, 8);
      ctx.restore();

      const pBot = bilerpQuad(corners, u, 1 - padB * 0.46);
      ctx.save();
      ctx.translate(pBot.x, pBot.y);
      ctx.rotate(botAngle);
      ctx.fillRect(-6, -4, 12, 8);
      ctx.restore();
    }
    const codePos = bilerpQuad(corners, 0.5, 1 - padB * 0.14);
    ctx.translate(codePos.x, codePos.y);
    ctx.rotate(botAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`◀ ${labelText} ▶`, 0, 0, Math.max(40, botLen * 0.8));
    ctx.restore();
  } else if (variant === 'lace') {
    drawQuadScallopedLace(ctx, corners, theme.borderStroke);
    const midTop = bilerpQuad(corners, 0.5, padT * 0.52);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`♡ ${labelText} ♡`, 0, 0, Math.max(40, topLen * 0.78));
    ctx.restore();
  } else if (variant === 'airplane-red') {
    // Pita merah vertikal di sisi kanan trapesium
    const bandQuad = [
      bilerpQuad(corners, 1 - padR * 0.85, 0.02),
      bilerpQuad(corners, 0.99, 0.02),
      bilerpQuad(corners, 0.99, 0.98),
      bilerpQuad(corners, 1 - padR * 0.85, 0.98)
    ];
    traceQuadPath(ctx, bandQuad);
    ctx.fillStyle = theme.accentFill;
    ctx.fill();

    const midTop = bilerpQuad(corners, 0.45, padT * 0.54);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = '#18181b';
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`✈ ${labelText}`, 0, 0, Math.max(40, topLen * 0.7));
    ctx.restore();
  } else if (variant === 'vhs') {
    const stripes = ['#ef4444', '#f97316', '#facc15', '#14b8a6'];
    stripes.forEach((sc, si) => {
      const v0 = 0.02 + si * 0.014;
      const sq = [
        bilerpQuad(corners, 0.02, v0),
        bilerpQuad(corners, 0.98, v0),
        bilerpQuad(corners, 0.98, v0 + 0.011),
        bilerpQuad(corners, 0.02, v0 + 0.011)
      ];
      traceQuadPath(ctx, sq);
      ctx.fillStyle = sc;
      ctx.fill();
    });
    const midTop = bilerpQuad(corners, 0.5, padT * 0.78);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`VHS • ${labelText}`, 0, 0, Math.max(40, topLen * 0.8));
    ctx.restore();
  } else if (variant === 'scrapbook') {
    const midTop = bilerpQuad(corners, 0.5, padT * 0.54);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = theme.textColor;
    ctx.font = theme.font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(labelText, 0, 0, Math.max(40, topLen * 0.72));
    ctx.restore();
    drawQuadWashiTape(ctx, bilerpQuad(corners, 0.08, 0.04), topAngle - 0.35, 'rgba(244,114,182,0.72)');
    drawQuadWashiTape(ctx, bilerpQuad(corners, 0.92, 0.96), botAngle - 0.32, 'rgba(56,189,248,0.72)');
  } else if (variant === 'borderless') {
    if (isActive || isShooting) {
      const pTop = bilerpQuad(corners, 0.5, 0.08);
      ctx.save();
      ctx.translate(pTop.x, pTop.y);
      ctx.rotate(topAngle);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.75)';
      ctx.fillRect(-58, -9, 116, 18);
      ctx.fillStyle = '#ffffff';
      ctx.font = theme.font;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(labelText, 0, 0, 108);
      ctx.restore();
    }
  } else {
    // Header strip bergaya untuk Newspaper, Receipt, Theater, Cobalt, Boarding, Arcade, Y2K, Comic, Blueprint, Tarot, Postage, Magazine, Noir, Handheld, Custom
    const useSolidBar = [
      'newspaper',
      'boarding',
      'arcade',
      'comic',
      'y2k',
      'blueprint',
      'handheld',
      'mspaint',
      'bsod',
      'paprika',
      'crt-tv',
      'mp3-wheel',
      'custom'
    ].includes(variant);
    if (useSolidBar) {
      const barQuad = [
        bilerpQuad(corners, padL * 0.65, padB * 0.45),
        bilerpQuad(corners, 1 - padR * 0.65, padB * 0.45),
        bilerpQuad(corners, 1 - padR * 0.65, padT * 0.88),
        bilerpQuad(corners, padL * 0.65, padT * 0.88)
      ];
      traceQuadPath(ctx, barQuad);
      ctx.fillStyle = theme.accentFill;
      ctx.fill();
    }

    const midTop = bilerpQuad(corners, 0.5, padT * 0.52);
    ctx.save();
    ctx.translate(midTop.x, midTop.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = variant === 'custom' ? '#ffffff' : theme.textColor;
    ctx.font = theme.font || 'bold 10.5px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const prefix =
      variant === 'receipt'
        ? '♥ '
        : variant === 'tarot'
          ? '✦ '
          : variant === 'blueprint'
            ? 'CAD // '
            : variant === 'boarding'
              ? '✈ '
              : '';
    ctx.fillText(`${prefix}${labelText}`, 0, 0, Math.max(40, topLen * 0.82));
    ctx.restore();

    if (variant === 'receipt' || variant === 'boarding') {
      const d1 = bilerpQuad(corners, padL, 1 - padB * 0.45);
      const d2 = bilerpQuad(corners, 1 - padR, 1 - padB * 0.45);
      ctx.save();
      ctx.strokeStyle = theme.borderStroke;
      ctx.lineWidth = 1.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(d1.x, d1.y);
      ctx.lineTo(d2.x, d2.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (variant === 'tarot' || variant === 'postage') {
      const innerRim = [
        bilerpQuad(corners, 0.035, 0.035),
        bilerpQuad(corners, 0.965, 0.035),
        bilerpQuad(corners, 0.965, 0.965),
        bilerpQuad(corners, 0.035, 0.965)
      ];
      ctx.save();
      traceQuadPath(ctx, innerRim);
      ctx.strokeStyle = theme.innerStroke;
      ctx.lineWidth = 1.4;
      if (variant === 'postage') ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  // 3. Progress bar kunci gestur tepat di bawah header saat menahan 2 detik
  if (isActive && lockProgress > 0.02) {
    const endU = padL + (1 - padL - padR) * Math.min(1, lockProgress);
    const progQuad = [
      bilerpQuad(corners, padL, padT * 0.86),
      bilerpQuad(corners, endU, padT * 0.86),
      bilerpQuad(corners, endU, padT * 0.98),
      bilerpQuad(corners, padL, padT * 0.98)
    ];
    traceQuadPath(ctx, progQuad);
    ctx.fillStyle = '#a7f432';
    ctx.fill();
  }

  // 4. Garis tepi luar mengikuti bentuk tema bingkai terpilih
  if (variant !== 'theater') {
    traceOuterPath(ctx);
    ctx.strokeStyle = isShooting ? '#a7f432' : isActive ? '#38bdf8' : theme.borderStroke;
    ctx.lineWidth = isShooting || isActive ? 3 : variant === 'wavy-doodle' || variant === 'comic' ? 3.2 : 2.2;
    ctx.stroke();
  }

  ctx.restore();
  return {
    innerCorners,
    bounds: getQuadBounds(innerCorners),
    traceInnerPath,
    innerStrokeColor: theme.innerStroke || theme.borderStroke
  };
}

// Kompatibilitas bila ada pemanggilan lama berbentuk persegi panjang
export function drawRetroFrameChrome(ctx, w, h, filter, opts = {}) {
  const left = -w / 2;
  const top = -h / 2;
  const corners = [
    { x: left, y: top },
    { x: left + w, y: top },
    { x: left + w, y: top + h },
    { x: left, y: top + h }
  ];
  const { bounds } = drawQuadRetroFrameChrome(ctx, corners, filter, opts);
  return { ix: bounds.x, iy: bounds.y, iw: bounds.w, ih: bounds.h };
}

/**
 * Draws a bright balanced studio portrait + color scene onto a canvas context
 * so every filter preview clearly shows skin tones, sky, shadows, and highlights.
 */
export function drawFilterPreviewSampleScene(ctx, w = 120, h = 78) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, w, h);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(0.58, '#fde68a');
  sky.addColorStop(1, '#1e293b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Studio sun / bokeh highlight
  ctx.fillStyle = 'rgba(255, 250, 230, 0.85)';
  ctx.beginPath();
  ctx.arc(w * 0.8, h * 0.24, Math.min(w, h) * 0.14, 0, Math.PI * 2);
  ctx.fill();

  // Foreground hill / studio backdrop
  ctx.fillStyle = '#0f766e';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.72);
  ctx.lineTo(w * 0.42, h * 0.52);
  ctx.lineTo(w, h * 0.68);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Silhouette + portrait shoulders & face for natural skin-tone & contrast check
  ctx.fillStyle = '#1e1b4b';
  ctx.beginPath();
  ctx.arc(w * 0.46, h * 0.96, w * 0.24, Math.PI, 0);
  ctx.fill();

  // Coral blazer accent + pastel collar
  ctx.fillStyle = '#e84a27';
  ctx.beginPath();
  ctx.arc(w * 0.46, h * 0.98, w * 0.18, Math.PI, 0);
  ctx.fill();

  // Hair shadow & warm skin-tone face
  ctx.fillStyle = '#171717';
  ctx.beginPath();
  ctx.arc(w * 0.46, h * 0.43, Math.min(w, h) * 0.185, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#f3bfa0';
  ctx.beginPath();
  ctx.arc(w * 0.46, h * 0.47, Math.min(w, h) * 0.145, 0, Math.PI * 2);
  ctx.fill();

  // Color reference chips at bottom-left for neon/mono/warm check
  const chips = ['#ef4444', '#facc15', '#22c55e', '#3b82f6'];
  const cw = Math.max(6, Math.round(w * 0.065));
  chips.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(6 + i * (cw + 2), h - cw - 5, cw, cw);
  });
  ctx.restore();
}

export function renderFilterThumbnailToCtx(ctx, source, w = 120, h = 78, filter) {
  renderFilteredViewport(ctx, source, 0, 0, w, h, filter || FILTERS[0], 0.35);
}

let cachedSampleCanvas = null;
const cachedFilterThumbs = new Map();

export function getFilterThumbnailDataUrl(filter, w = 120, h = 78) {
  if (typeof document === 'undefined') return '';
  const f = filter || FILTERS[0];
  const key = `${f.id}:${w}x${h}`;
  if (cachedFilterThumbs.has(key)) return cachedFilterThumbs.get(key);

  if (!cachedSampleCanvas || cachedSampleCanvas.width !== w || cachedSampleCanvas.height !== h) {
    cachedSampleCanvas = document.createElement('canvas');
    cachedSampleCanvas.width = w;
    cachedSampleCanvas.height = h;
    const sCtx = cachedSampleCanvas.getContext('2d');
    if (sCtx) drawFilterPreviewSampleScene(sCtx, w, h);
  }

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const oCtx = out.getContext('2d');
  if (oCtx) {
    renderFilterThumbnailToCtx(oCtx, cachedSampleCanvas, w, h, f);
  }
  const url = out.toDataURL('image/jpeg', 0.82);
  cachedFilterThumbs.set(key, url);
  return url;
}