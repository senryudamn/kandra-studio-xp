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

export function renderFilteredViewport(ctx, source, x, y, w, h, filter, timeSec = 0) {
  if (!source || w <= 0 || h <= 0) return;
  const f = filter || FILTERS[0];

  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (f.effect === 'thermal' || f.effect === 'pixel-gb') {
    renderPixelOrThermal(ctx, source, x, y, w, h, f.effect);
  } else {
    ctx.filter = f.cssFilter || 'none';
    drawCover(ctx, source, x, y, w, h);
    ctx.filter = 'none';
  }

  if (f.effect === 'vhs' || f.effect === 'crt') {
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

export function drawQuadRetroFrameChrome(ctx, corners, filter, opts = {}) {
  const { isActive = false, isShooting = false, lockProgress = 0, indexLabel = '#1' } = opts;
  const f = filter || FILTERS[0];
  const style = f.chromeStyle || 'xp';
  const { bodyFill, borderStroke, barStart, barEnd, titleColor } = getChromePalette(style);
  const { padU, padV, barV, topLen, innerCorners } = getFrameInnerCorners(corners);

  ctx.save();
  ctx.lineJoin = 'round';
  ctx.shadowColor = isShooting
    ? 'rgba(167, 244, 50, 0.65)'
    : isActive
      ? 'rgba(36, 120, 248, 0.45)'
      : 'rgba(0, 0, 0, 0.44)';
  ctx.shadowBlur = isShooting ? 22 : 14;
  ctx.shadowOffsetY = 5;

  // 1. Bodi poligon luar (trapesium / segi empat bebas)
  traceQuadPath(ctx, corners);
  ctx.fillStyle = bodyFill;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // 2. Title bar mengikuti kemiringan sisi atas bingkai
  const tbPadU = padU * 0.55;
  const tbPadV = padV * 0.55;
  const titleBarQuad = [
    bilerpQuad(corners, tbPadU, tbPadV),
    bilerpQuad(corners, 1 - tbPadU, tbPadV),
    bilerpQuad(corners, 1 - tbPadU, barV),
    bilerpQuad(corners, tbPadU, barV)
  ];

  const barGrad = ctx.createLinearGradient(
    titleBarQuad[0].x,
    titleBarQuad[0].y,
    titleBarQuad[1].x,
    titleBarQuad[1].y
  );
  barGrad.addColorStop(0, barStart);
  barGrad.addColorStop(1, barEnd);

  traceQuadPath(ctx, titleBarQuad);
  ctx.fillStyle = barGrad;
  ctx.fill();

  // 3. Teks judul & tombol tutup mini yang ikut melentur dan ter-clip rapi di dalam title bar
  const topAngle = Math.atan2(
    titleBarQuad[1].y - titleBarQuad[0].y,
    titleBarQuad[1].x - titleBarQuad[0].x
  );

  ctx.save();
  traceQuadPath(ctx, titleBarQuad);
  ctx.clip();

  const textAnchor = bilerpQuad(corners, tbPadU + 0.025, (tbPadV + barV) * 0.52);
  ctx.save();
  ctx.translate(textAnchor.x, textAnchor.y);
  ctx.rotate(topAngle);
  ctx.fillStyle = titleColor;
  ctx.font = 'bold 11px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const maxChars = Math.max(5, Math.floor((topLen - 42) / 7));
  const label = `${indexLabel} ${f.name.toUpperCase()}${f.isPro ? ' ★' : ''}`;
  ctx.fillText(label.slice(0, maxChars), 0, 0);
  ctx.restore();

  if (topLen >= 72) {
    const closeAnchor = bilerpQuad(corners, 1 - tbPadU, (tbPadV + barV) * 0.5);
    ctx.save();
    ctx.translate(closeAnchor.x, closeAnchor.y);
    ctx.rotate(topAngle);
    ctx.fillStyle = style === 'coquette' ? '#ec4899' : '#d4321c';
    ctx.fillRect(-19, -7.5, 15, 15);
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-19, -7.5, 15, 15);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(style === 'coquette' ? '♡' : '×', -11.5, 0.5);
    ctx.restore();
  }
  ctx.restore();

  // 4. Progress bar kunci gestur tepat di bawah titlebar
  if (isActive && lockProgress > 0.02) {
    const endU = tbPadU + (1 - tbPadU * 2) * Math.min(1, lockProgress);
    const progQuad = [
      bilerpQuad(corners, tbPadU, barV),
      bilerpQuad(corners, endU, barV),
      bilerpQuad(corners, endU, barV + padV * 0.45),
      bilerpQuad(corners, tbPadU, barV + padV * 0.45)
    ];
    traceQuadPath(ctx, progQuad);
    ctx.fillStyle = '#a7f432';
    ctx.fill();
  }

  // 5. Garis bingkai luar
  traceQuadPath(ctx, corners);
  ctx.strokeStyle = isShooting ? '#a7f432' : isActive ? '#38bdf8' : borderStroke;
  ctx.lineWidth = isShooting || isActive ? 3 : 2.2;
  ctx.stroke();

  ctx.restore();
  return { innerCorners, bounds: getQuadBounds(innerCorners) };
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