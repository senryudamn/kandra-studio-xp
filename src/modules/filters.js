export const FILTERS = [
  {
    id: 'win98',
    name: 'Win98 Classic',
    titleText: 'photo_view.exe',
    chrome: 'win98',
    cssFilter: 'contrast(1.12) saturate(1.15)'
  },
  {
    id: 'camcorder',
    name: 'DV Camcorder 99',
    titleText: 'REC • HANDYCAM DV',
    chrome: 'camcorder',
    cssFilter: 'contrast(1.18) saturate(0.88) sepia(0.22)'
  },
  {
    id: 'paint_lime',
    name: 'MS Paint Acid',
    titleText: 'untitled.bmp - Paint',
    chrome: 'paint',
    cssFilter: 'contrast(1.25) saturate(1.5) hue-rotate(48deg)'
  },
  {
    id: 'y2k_digicam',
    name: 'Y2K Digicam',
    titleText: 'DSC_0042.JPG',
    chrome: 'digicam',
    cssFilter: 'brightness(1.08) contrast(1.16) saturate(1.25) hue-rotate(-10deg)'
  },
  {
    id: 'gameboy',
    name: 'Pocket 8-Bit',
    titleText: 'GB_CAM.ROM',
    chrome: 'pixel',
    cssFilter: 'grayscale(1) contrast(1.5)'
  },
  {
    id: 'thermal',
    name: 'Thermal IR',
    titleText: 'THERMAL_SCAN.SYS',
    chrome: 'terminal',
    cssFilter: 'grayscale(1) contrast(1.35)'
  },
  {
    id: 'cyber_crt',
    name: 'Cyber CRT',
    titleText: 'CRT_LINK://NODE_01',
    chrome: 'crt',
    cssFilter: 'contrast(1.22) saturate(1.45) hue-rotate(-25deg)'
  },
  {
    id: 'kodak_98',
    name: 'Kodak Film 98',
    titleText: 'ROLL_35MM_EXP24',
    chrome: 'film',
    cssFilter: 'sepia(0.36) contrast(1.12) brightness(1.04) saturate(1.18)'
  },
  {
    id: 'manga_bw',
    name: 'Halftone Manga',
    titleText: 'INK_PANEL.TIF',
    chrome: 'manga',
    cssFilter: 'grayscale(1) contrast(1.75) brightness(1.05)'
  },
  {
    id: 'vaporwave',
    name: 'Vapor Sunset',
    titleText: 'MacOS_9.pict',
    chrome: 'macos',
    cssFilter: 'contrast(1.1) saturate(1.55) hue-rotate(285deg)'
  },
  {
    id: 'xray_invert',
    name: 'X-Ray Negative',
    titleText: 'LAB_NEG_09.RAW',
    chrome: 'terminal',
    cssFilter: 'invert(0.95) contrast(1.25) hue-rotate(180deg)'
  },
  {
    id: 'dream_bloom',
    name: 'Dreamy Y2K',
    titleText: 'kawaii_cam.html',
    chrome: 'pinkos',
    cssFilter: 'brightness(1.12) contrast(0.95) saturate(1.32) sepia(0.14)'
  }
];

const fxCanvas = document.createElement('canvas');
const fxCtx = fxCanvas.getContext('2d', { willReadFrequently: true });

export function getFilterById(id) {
  return FILTERS.find((f) => f.id === id) || FILTERS[0];
}

export function drawCover(ctx, source, x, y, w, h) {
  const srcW = source.videoWidth || source.width;
  const srcH = source.videoHeight || source.height;
  if (!srcW || !srcH) return;

  const srcRatio = srcW / srcH;
  const dstRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) / 2;
  }
  ctx.drawImage(source, sx, sy, sw, sh, x, y, w, h);
}

export function renderFilteredViewport(ctx, source, x, y, w, h, filter, timeSec) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (filter.id === 'gameboy' || filter.id === 'thermal') {
    const lowW = filter.id === 'gameboy' ? 96 : 128;
    const lowH = Math.max(54, Math.round((lowW * h) / w));
    if (fxCanvas.width !== lowW || fxCanvas.height !== lowH) {
      fxCanvas.width = lowW;
      fxCanvas.height = lowH;
    }

    fxCtx.filter = 'none';
    drawCover(fxCtx, source, 0, 0, lowW, lowH);
    const imgData = fxCtx.getImageData(0, 0, lowW, lowH);
    const d = imgData.data;

    if (filter.id === 'gameboy') {
      const pal = [
        [15, 56, 15],
        [48, 98, 48],
        [139, 172, 15],
        [155, 188, 15]
      ];
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        const idx = lum < 64 ? 0 : lum < 128 ? 1 : lum < 192 ? 2 : 3;
        d[i] = pal[idx][0];
        d[i + 1] = pal[idx][1];
        d[i + 2] = pal[idx][2];
      }
    } else {
      for (let i = 0; i < d.length; i += 4) {
        const t = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
        let r = 0;
        let g = 0;
        let b = 0;
        if (t < 0.33) {
          const k = t / 0.33;
          r = 20 + k * 90;
          g = 10;
          b = 90 + k * 140;
        } else if (t < 0.66) {
          const k = (t - 0.33) / 0.33;
          r = 110 + k * 145;
          g = 10 + k * 110;
          b = 230 - k * 210;
        } else {
          const k = (t - 0.66) / 0.34;
          r = 255;
          g = 120 + k * 135;
          b = 20 + k * 210;
        }
        d[i] = r;
        d[i + 1] = g;
        d[i + 2] = b;
      }
    }

    fxCtx.putImageData(imgData, 0, 0);
    ctx.imageSmoothingEnabled = filter.id !== 'gameboy';
    ctx.drawImage(fxCanvas, x, y, w, h);
    ctx.imageSmoothingEnabled = true;
  } else {
    ctx.filter = filter.cssFilter || 'none';
    drawCover(ctx, source, x, y, w, h);
    ctx.filter = 'none';
  }

  if (filter.id === 'camcorder' || filter.id === 'cyber_crt') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let sy = y; sy < y + h; sy += 4) {
      ctx.fillRect(x, sy, w, 1.5);
    }
  }

  if (filter.id === 'camcorder') {
    const blink = Math.floor(timeSec * 2) % 2 === 0;
    ctx.font = 'bold 13px "Space Mono", monospace';
    ctx.fillStyle = blink ? '#ff3b3b' : 'rgba(255,59,59,0.25)';
    ctx.fillText('● REC', x + 10, y + 20);
    ctx.fillStyle = '#ffffff';
    const ts = new Date().toLocaleTimeString('id-ID', { hour12: false });
    ctx.fillText(`SP ${ts}`, x + 10, y + h - 10);
  }

  if (filter.id === 'y2k_digicam' || filter.id === 'kodak_98') {
    const now = new Date();
    const yr = String(now.getFullYear()).slice(-2);
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const dy = String(now.getDate()).padStart(2, '0');
    const stamp = `'${yr} ${mo} ${dy}`;
    ctx.font = 'bold 14px "VT323", monospace';
    ctx.fillStyle = filter.id === 'kodak_98' ? '#ff9933' : '#7ef9ff';
    ctx.fillText(stamp, x + w - 68, y + h - 10);
  }

  if (filter.id === 'manga_bw') {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
    for (let gx = x + 4; gx < x + w; gx += 8) {
      for (let gy = y + 4; gy < y + h; gy += 8) {
        ctx.fillRect(gx, gy, 2, 2);
      }
    }
  }

  if (filter.id === 'dream_bloom') {
    const grad = ctx.createRadialGradient(
      x + w / 2, y + h / 2, w * 0.15,
      x + w / 2, y + h / 2, w * 0.72
    );
    grad.addColorStop(0, 'rgba(255, 210, 235, 0.08)');
    grad.addColorStop(1, 'rgba(255, 130, 195, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, w, h);
  }

  ctx.restore();
}

export function drawRetroFrameChrome(ctx, w, h, filter, options = {}) {
  const { isActive = false, isShooting = false, lockProgress = 0, indexLabel = '' } = options;
  const x = -w / 2;
  const y = -h / 2;
  const titleH = 26;
  const pad = 6;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 6;

  const bodyColors = {
    win98: '#c8c8c8',
    paint: '#d6e8c8',
    camcorder: '#1b1d22',
    digicam: '#d7dde6',
    pixel: '#8bac0f',
    terminal: '#0c1117',
    crt: '#181426',
    film: '#161412',
    manga: '#ffffff',
    macos: '#dcdcdc',
    pinkos: '#ffd6eb'
  };
  ctx.fillStyle = bodyColors[filter.chrome] || '#c8c8c8';
  ctx.fillRect(x, y, w, h);
  ctx.restore();

  ctx.lineWidth = isShooting ? 4 : 2;
  if (isShooting) {
    ctx.strokeStyle = '#a7f432';
  } else if (isActive) {
    ctx.strokeStyle = '#ffffff';
  } else {
    ctx.strokeStyle = '#262b33';
  }
  ctx.strokeRect(x, y, w, h);

  const barColors = {
    win98: ['#0a246a', '#3a6ea5'],
    paint: ['#206a29', '#54b435'],
    camcorder: ['#111318', '#252932'],
    digicam: ['#2b3b52', '#526b8f'],
    pixel: ['#0f380f', '#306230'],
    terminal: ['#052e16', '#15803d'],
    crt: ['#581c87', '#db2777'],
    film: ['#241c15', '#423326'],
    manga: ['#111111', '#111111'],
    macos: ['#a8a8a8', '#e8e8e8'],
    pinkos: ['#db2777', '#f472b6']
  };
  const [c1, c2] = barColors[filter.chrome] || ['#0a246a', '#3a6ea5'];
  const barGrad = ctx.createLinearGradient(x, y, x + w, y);
  barGrad.addColorStop(0, c1);
  barGrad.addColorStop(1, c2);
  ctx.fillStyle = barGrad;
  ctx.fillRect(x + 2, y + 2, w - 4, titleH - 2);

  ctx.fillStyle = filter.chrome === 'macos' ? '#111111' : '#ffffff';
  ctx.font = 'bold 12px "Space Mono", monospace';
  ctx.textBaseline = 'middle';
  const label = indexLabel ? `${indexLabel} • ${filter.titleText}` : filter.titleText;
  ctx.fillText(label.slice(0, 28), x + 9, y + titleH / 2 + 1);

  const btnSize = 14;
  const btnY = y + 6;
  ['_', '□', '×'].forEach((sym, i) => {
    const bx = x + w - 8 - (3 - i) * (btnSize + 3);
    ctx.fillStyle = '#d4d4d4';
    ctx.fillRect(bx, btnY, btnSize, btnSize);
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, btnY, btnSize, btnSize);
    ctx.fillStyle = '#111111';
    ctx.font = 'bold 10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(sym, bx + btnSize / 2, btnY + btnSize / 2 + 1);
  });
  ctx.textAlign = 'left';

  if (lockProgress > 0.01) {
    ctx.save();
    ctx.strokeStyle = '#7cff3a';
    ctx.lineWidth = 5;
    const perim = (w + h) * 2;
    ctx.setLineDash([perim * lockProgress, perim]);
    ctx.strokeRect(x - 2, y - 2, w + 4, h + 4);
    ctx.restore();
  }

  return {
    ix: x + pad,
    iy: y + titleH + 4,
    iw: w - pad * 2,
    ih: h - titleH - pad - 4
  };
}