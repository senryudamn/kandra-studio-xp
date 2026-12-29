import {
  bilerpQuad,
  drawCover,
  drawQuadRetroFrameChrome,
  getFilterById,
  renderFilteredViewport,
  traceQuadPath
} from './filters.js';

// =========================================================
// 1. KONSTANTA & PRESET UKURAN BINGKAI (GRATIS UNTUK SEMUA)
// =========================================================
export const CUSTOM_BLANK_FRAME_ID = 'custom-pro-blank';
export const CUSTOM_BLANK_STRIP_ID = 'strip-custom-pro-blank';

export const FRAME_SIZE_PRESETS = [
  { id: 'auto', label: 'Ukuran Bawaan Bingkai', width: 0, height: 0 },
  { id: '4r-portrait', label: 'Cetak 4R Vertikal (1200×1800)', width: 1200, height: 1800 },
  { id: '4r-landscape', label: 'Cetak 4R Lanskap (1800×1200)', width: 1800, height: 1200 },
  { id: 'story-9x16', label: 'Story / Reels 9:16 (1080×1920)', width: 1080, height: 1920 },
  { id: 'feed-4x5', label: 'Feed IG 4:5 (1080×1350)', width: 1080, height: 1350 },
  { id: 'square-1x1', label: 'Square 1:1 (1440×1440)', width: 1440, height: 1440 },
  { id: 'strip-2x6', label: 'Photobox 2×6 (900×2400)', width: 900, height: 2400 },
  { id: 'custom-px', label: 'Ukuran Kustom (px)...', width: 1200, height: 1600 }
];

export const DEFAULT_CUSTOM_FRAME_CONFIG = {
  width: 1200,
  height: 1600,
  cols: 2,
  rows: 2,
  layoutPreset: 'grid', // 'grid' | 'asymmetric-5' | 'hero-top-3'
  bgType: 'solid', // 'solid' | 'gradient' | 'dots' | 'grid-paper' | 'checker'
  bgColor: '#fffdf7',
  bgColor2: '#dbeafe',
  frameBorderColor: '#0058e6',
  frameBorderWidth: 12,
  slotBorderColor: '#1e293b',
  slotBorderWidth: 4,
  slotRadius: 18,
  slotGap: 24,
  outerPadding: 54,
  headerText: 'KANDRA CUSTOM STUDIO',
  footerText: 'Bingkai Kustom Kandra Studio XP',
  textColor: '#0f172a',
  decorations: []
};

export const CUSTOM_EMOTE_PALETTE = [
  '✨', '🎀', '🌸', '💖', '⭐', '🦋', '🍓', '🍒',
  '👑', '🎂', '🎞️', '📷', '🎧', '💿', '🌈', '☁️',
  '🌙', '🧸', '🍀', '🔥', '⚡', '💌', '🎵', '🫧'
];

// =========================================================
// 2. HELPER PEREKAMAN SLOT 1:1 OTOMATIS & BENTUK CLIP
// =========================================================
export function resetRecordedSlots(canvas) {
  if (canvas) canvas._slotRects = [];
}

export function recordFrameSlot(canvas, rect) {
  if (!canvas) return;
  if (!Array.isArray(canvas._slotRects)) canvas._slotRects = [];
  canvas._slotRects.push({
    x: Number(rect.x) || 0,
    y: Number(rect.y) || 0,
    w: Math.max(10, Number(rect.w) || 100),
    h: Math.max(10, Number(rect.h) || 100),
    radius: Number(rect.radius) || 0,
    shape: rect.shape || 'rect',
    wavyAmp: Number(rect.wavyAmp) || 14,
    wavyLobesX: Number(rect.wavyLobesX) || 5,
    wavyLobesY: Number(rect.wavyLobesY) || 6,
    slotFilter: rect.slotFilter || null,
    slotIndex: typeof rect.slotIndex === 'number' ? rect.slotIndex : canvas._slotRects.length
  });
}

function traceLocalWavyCloudRect(ctx, x, y, w, h, amp = 12, lobesX = 5, lobesY = 6) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  for (let i = 0; i < lobesX; i += 1) {
    const x0 = x + (w * i) / lobesX;
    const x1 = x + (w * (i + 1)) / lobesX;
    const mid = (x0 + x1) * 0.5;
    const dir = i % 2 === 0 ? -amp : amp * 0.45;
    ctx.quadraticCurveTo(mid, y + dir, x1, y);
  }
  for (let i = 0; i < lobesY; i += 1) {
    const y0 = y + (h * i) / lobesY;
    const y1 = y + (h * (i + 1)) / lobesY;
    const mid = (y0 + y1) * 0.5;
    const dir = i % 2 === 0 ? amp : -amp * 0.45;
    ctx.quadraticCurveTo(x + w + dir, mid, x + w, y1);
  }
  for (let i = lobesX; i > 0; i -= 1) {
    const x0 = x + (w * i) / lobesX;
    const x1 = x + (w * (i - 1)) / lobesX;
    const mid = (x0 + x1) * 0.5;
    const dir = i % 2 === 1 ? amp : -amp * 0.45;
    ctx.quadraticCurveTo(mid, y + h + dir, x1, y + h);
  }
  for (let i = lobesY; i > 0; i -= 1) {
    const y0 = y + (h * i) / lobesY;
    const y1 = y + (h * (i - 1)) / lobesY;
    const mid = (y0 + y1) * 0.5;
    const dir = i % 2 === 1 ? -amp : amp * 0.45;
    ctx.quadraticCurveTo(x + dir, mid, x, y1);
  }
  ctx.closePath();
}

function traceSlotClipPath(ctx, sl, sx, sy, sw, sh, scale) {
  if (sl.shape === 'wavy') {
    traceLocalWavyCloudRect(
      ctx,
      sx,
      sy,
      sw,
      sh,
      (sl.wavyAmp || 12) * scale,
      sl.wavyLobesX || 5,
      sl.wavyLobesY || 6
    );
    return;
  }
  const sr = (sl.radius || 0) * scale;
  ctx.beginPath();
  if (sr > 0) ctx.roundRect(sx, sy, sw, sh, sr);
  else ctx.rect(sx, sy, sw, sh);
}

// =========================================================
// 3. HITUNG JUMLAH SLOT BINGKAI
// =========================================================
export function getCustomBlankSlotLayout(customFrameConfig = DEFAULT_CUSTOM_FRAME_CONFIG) {
  const cfg = { ...DEFAULT_CUSTOM_FRAME_CONFIG, ...customFrameConfig };
  const W = Math.max(600, Math.min(2400, Number(cfg.width) || 1200));
  const H = Math.max(600, Math.min(2800, Number(cfg.height) || 1600));
  const pad = Math.max(20, Math.min(140, Number(cfg.outerPadding) || 54));
  const gap = Math.max(8, Math.min(64, Number(cfg.slotGap) || 24));
  const r = Math.max(0, Math.min(80, Number(cfg.slotRadius) || 18));
  const headH = cfg.headerText?.trim() ? 104 : pad;
  const footH = cfg.footerText?.trim() ? 104 : pad;
  const innerW = W - pad * 2;
  const innerH = H - headH - footH;
  const slots = [];

  if (cfg.layoutPreset === 'asymmetric-5') {
    const leftW = Math.round((innerW - gap) * 0.47);
    const rightW = innerW - gap - leftW;
    const miniH = Math.round((innerH - gap * 2) / 3);
    const tallH = Math.round((innerH - gap) / 2);
    for (let i = 0; i < 3; i += 1) {
      slots.push({ x: pad, y: headH + i * (miniH + gap), w: leftW, h: miniH, radius: r });
    }
    slots.push({ x: pad + leftW + gap, y: headH, w: rightW, h: tallH, radius: r });
    slots.push({ x: pad + leftW + gap, y: headH + tallH + gap, w: rightW, h: tallH, radius: r });
  } else if (cfg.layoutPreset === 'hero-top-3') {
    const topH = Math.round((innerH - gap) * 0.56);
    const botH = innerH - gap - topH;
    const halfW = Math.round((innerW - gap) / 2);
    slots.push({ x: pad, y: headH, w: innerW, h: topH, radius: r });
    slots.push({ x: pad, y: headH + topH + gap, w: halfW, h: botH, radius: r });
    slots.push({ x: pad + halfW + gap, y: headH + topH + gap, w: halfW, h: botH, radius: r });
  } else {
    const c = Math.max(1, Math.min(3, Number(cfg.cols) || 2));
    const maxR = c === 3 ? 2 : 3;
    const rw = Math.max(1, Math.min(maxR, Number(cfg.rows) || 2));
    const sw = (innerW - gap * (c - 1)) / c;
    const sh = (innerH - gap * (rw - 1)) / rw;
    for (let rr = 0; rr < rw; rr += 1) {
      for (let cc = 0; cc < c; cc += 1) {
        slots.push({
          x: pad + cc * (sw + gap),
          y: headH + rr * (sh + gap),
          w: sw,
          h: sh,
          radius: r
        });
      }
    }
  }
  return { width: W, height: H, slots };
}

export function getTemplateSlotCount(templateId, { isStrip = false, cols = 2, rows = 2, customFrameConfig } = {}) {
  if (templateId === CUSTOM_BLANK_FRAME_ID || templateId === CUSTOM_BLANK_STRIP_ID) {
    return getCustomBlankSlotLayout(customFrameConfig).slots.length;
  }
  if (templateId === 'receipt-lyfe' || templateId === 'strip-receipt') return 5;
  if (templateId === 'every-moment' || templateId === 'crimson-stamp-grid') return 4;
  if (templateId === 'strip-every-moment') return 6;
  if (templateId === 'newspaper-edition') return 2;
  if (templateId === 'strip-newspaper') return Math.max(2, Math.min(3, cols * rows));
  if (templateId === 'comic-hero') return 2;
  if (isStrip) return Math.max(1, Math.min(6, cols * rows));
  return 1;
}

// =========================================================
// 4. MESIN KAMERA AUTO-ZOOM & FOKUS MULUS KE SLOT AKTIF
// =========================================================
export class FrameCameraFocus {
  constructor() {
    this.curScale = 1;
    this.curCx = 0.5;
    this.curCy = 0.5;
    this.initialized = false;
  }

  reset() {
    this.initialized = false;
  }

  step({
    dtMs = 16,
    stageW,
    stageH,
    frameW,
    frameH,
    slots = [],
    activeSlotIdx = 0,
    zoomMode = 'focus'
  }) {
    const safeTop = 18;
    const safeBottom = 22;
    const availW = Math.max(200, stageW - 44);
    const availH = Math.max(200, stageH - safeTop - safeBottom);

    const baseScale = Math.min(availW / frameW, availH / frameH);

    let targetScale = baseScale;
    let targetCx = 0.5;
    let targetCy = 0.5;

    const slot = slots[activeSlotIdx];
    if (zoomMode === 'focus' && slot && slots.length > 1) {
      const slotScale = Math.min((availW * 0.58) / slot.w, (availH * 0.74) / slot.h);
      targetScale = Math.max(baseScale * 1.18, Math.min(baseScale * 2.95, slotScale));
      targetCx = (slot.x + slot.w * 0.5) / frameW;
      targetCy = (slot.y + slot.h * 0.5) / frameH;
    }

    const alpha = this.initialized ? 1 - Math.exp(-dtMs / 130) : 1;
    this.curScale += (targetScale - this.curScale) * alpha;
    this.curCx += (targetCx - this.curCx) * alpha;
    this.curCy += (targetCy - this.curCy) * alpha;
    this.initialized = true;

    const viewCenterX = stageW * 0.5;
    const viewCenterY = safeTop + availH * 0.5;
    const drawW = frameW * this.curScale;
    const drawH = frameH * this.curScale;
    const drawX = viewCenterX - this.curCx * drawW;
    const drawY = viewCenterY - this.curCy * drawH;

    return {
      scale: this.curScale,
      drawX,
      drawY,
      drawW,
      drawH,
      hitTestSlot(stageX, stageY) {
        const fx = (stageX - drawX) / this.scale;
        const fy = (stageY - drawY) / this.scale;
        for (let i = 0; i < slots.length; i += 1) {
          const sl = slots[i];
          if (fx >= sl.x && fx <= sl.x + sl.w && fy >= sl.y && fy <= sl.y + sl.h) {
            return i;
          }
        }
        return -1;
      }
    };
  }
}

// =========================================================
// 5. RENDERER BINGKAI KOSONGAN KUSTOM (PRO ★) + CUSTOM BG
// =========================================================
export function renderCustomBlankFrame(
  out,
  { photos = [], customFrameConfig = {}, customBgImage = null, watermark = '' }
) {
  const cfg = { ...DEFAULT_CUSTOM_FRAME_CONFIG, ...customFrameConfig };
  const layout = getCustomBlankSlotLayout(cfg);
  out.width = layout.width;
  out.height = layout.height;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // 1. Latar Belakang (Foto Upload Kustom atau Pola Warna)
  if (customBgImage) {
    drawCover(ctx, customBgImage, 0, 0, out.width, out.height);
  } else if (cfg.bgType === 'gradient') {
    const g = ctx.createLinearGradient(0, 0, out.width, out.height);
    g.addColorStop(0, cfg.bgColor);
    g.addColorStop(1, cfg.bgColor2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, out.width, out.height);
  } else {
    ctx.fillStyle = cfg.bgColor;
    ctx.fillRect(0, 0, out.width, out.height);
    if (cfg.bgType === 'dots') {
      ctx.fillStyle = cfg.bgColor2;
      for (let y = 24; y < out.height; y += 40) {
        for (let x = 24; x < out.width; x += 40) {
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (cfg.bgType === 'grid-paper') {
      ctx.strokeStyle = cfg.bgColor2;
      ctx.lineWidth = 2;
      for (let x = 0; x < out.width; x += 42) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, out.height);
        ctx.stroke();
      }
      for (let y = 0; y < out.height; y += 42) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(out.width, y);
        ctx.stroke();
      }
    } else if (cfg.bgType === 'checker') {
      const s = 48;
      ctx.fillStyle = cfg.bgColor2;
      for (let y = 0; y < out.height; y += s) {
        for (let x = 0; x < out.width; x += s) {
          if (((x / s) + (y / s)) % 2 === 0) ctx.fillRect(x, y, s, s);
        }
      }
    }
  }

  // 2. Garis Bingkai Luar
  if (cfg.frameBorderWidth > 0) {
    ctx.strokeStyle = cfg.frameBorderColor;
    ctx.lineWidth = cfg.frameBorderWidth;
    const inset = cfg.frameBorderWidth * 0.5 + 10;
    ctx.strokeRect(inset, inset, out.width - inset * 2, out.height - inset * 2);
  }

  // 3. Header Teks Kustom
  if (cfg.headerText?.trim()) {
    ctx.save();
    if (customBgImage) {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.fillRect(out.width * 0.12, 26, out.width * 0.76, 56);
    }
    ctx.fillStyle = cfg.textColor;
    ctx.font = 'bold 34px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.headerText.trim(), out.width * 0.5, 56);
    ctx.restore();
  }

  // 4. Slot Foto + Rekam koordinat otomatis
  layout.slots.forEach((sl, idx) => {
    recordFrameSlot(out, { ...sl, slotIndex: idx });
    const src = photos[idx] || null;
    ctx.save();
    ctx.beginPath();
    if (sl.radius > 0) ctx.roundRect(sl.x, sl.y, sl.w, sl.h, sl.radius);
    else ctx.rect(sl.x, sl.y, sl.w, sl.h);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.clip();
    if (src) {
      drawCover(ctx, src, sl.x, sl.y, sl.w, sl.h);
    }
    ctx.restore();

    if (cfg.slotBorderWidth > 0) {
      ctx.save();
      ctx.strokeStyle = cfg.slotBorderColor;
      ctx.lineWidth = cfg.slotBorderWidth;
      ctx.beginPath();
      if (sl.radius > 0) ctx.roundRect(sl.x, sl.y, sl.w, sl.h, sl.radius);
      else ctx.rect(sl.x, sl.y, sl.w, sl.h);
      ctx.stroke();
      ctx.restore();
    }
  });

  // 5. Footer Teks Kustom
  if (cfg.footerText?.trim() || watermark) {
    ctx.save();
    if (customBgImage) {
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.fillRect(out.width * 0.1, out.height - 84, out.width * 0.8, 68);
    }
    ctx.fillStyle = cfg.textColor;
    ctx.textAlign = 'center';
    ctx.font = 'bold 22px "Space Mono", monospace';
    if (cfg.footerText?.trim()) {
      ctx.fillText(cfg.footerText.trim(), out.width * 0.5, out.height - 56);
    }
    if (watermark) {
      ctx.globalAlpha = 0.78;
      ctx.font = '15px "Space Mono", monospace';
      ctx.fillText(watermark, out.width * 0.5, out.height - 26);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  // 6. Emote / Ornamen Kustom Pengguna Pro
  if (Array.isArray(cfg.decorations)) {
    cfg.decorations.forEach((dec) => {
      ctx.save();
      ctx.translate(dec.x * out.width, dec.y * out.height);
      ctx.rotate(((dec.rotation || 0) * Math.PI) / 180);
      ctx.font = `${Math.round(dec.size || 72)}px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(dec.symbol || '✨', 0, 0);
      ctx.restore();
    });
  }

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  return out;
}

// =========================================================
// 6. RESIZE HASIL KE UKURAN KUSTOM PENGGUNA (DENGAN CUSTOM BG)
// =========================================================
export function resizeCanvasToTargetSize(
  sourceCanvas,
  targetWidth,
  targetHeight,
  padColor = '#0b0f17',
  customBgImage = null
) {
  const tw = Math.round(Number(targetWidth) || 0);
  const th = Math.round(Number(targetHeight) || 0);
  if (tw < 240 || th < 240) return sourceCanvas;
  if (sourceCanvas.width === tw && sourceCanvas.height === th) return sourceCanvas;

  const out = document.createElement('canvas');
  out.width = tw;
  out.height = th;
  const ctx = out.getContext('2d');

  if (customBgImage) {
    drawCover(ctx, customBgImage, 0, 0, tw, th);
  } else {
    ctx.fillStyle = padColor;
    ctx.fillRect(0, 0, tw, th);
  }

  const pad = customBgImage ? Math.round(Math.min(tw, th) * 0.04) : 0;
  const availW = tw - pad * 2;
  const availH = th - pad * 2;
  const scale = Math.min(availW / sourceCanvas.width, availH / sourceCanvas.height);
  const dw = sourceCanvas.width * scale;
  const dh = sourceCanvas.height * scale;
  const dx = (tw - dw) * 0.5;
  const dy = (th - dh) * 0.5;

  if (customBgImage) {
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 24;
    ctx.drawImage(sourceCanvas, dx, dy, dw, dh);
    ctx.restore();
  } else {
    ctx.drawImage(sourceCanvas, dx, dy, dw, dh);
  }
  return out;
}

// =========================================================
// 7. HELPER KOMPOSITING & RENDER LIVE INTERACTIVE FRAME STAGE + GESTUR UDARA (◇)
// =========================================================
export function normCornersToRect(normCorners, rect) {
  if (!Array.isArray(normCorners) || normCorners.length !== 4) {
    return [
      { x: rect.x + rect.w * 0.2, y: rect.y + rect.h * 0.2 },
      { x: rect.x + rect.w * 0.8, y: rect.y + rect.h * 0.2 },
      { x: rect.x + rect.w * 0.8, y: rect.y + rect.h * 0.8 },
      { x: rect.x + rect.w * 0.2, y: rect.y + rect.h * 0.8 }
    ];
  }
  return normCorners.map((c) => ({
    x: rect.x + c.u * rect.w,
    y: rect.y + c.v * rect.h
  }));
}

export function rectCornersToNorm(corners, rect) {
  const rw = Math.max(1, rect.w);
  const rh = Math.max(1, rect.h);
  return corners.map((p) => ({
    u: Math.max(0.01, Math.min(0.99, (p.x - rect.x) / rw)),
    v: Math.max(0.01, Math.min(0.99, (p.y - rect.y) / rh))
  }));
}

// Gabungkan latar slot + seluruh bingkai udara (trapesium) tepat 1:1 & seragam dengan tema bingkai terpilih!
export function compositeSlotWithAirFrames(slotBgCanvas, airFrames = [], frameOpts = {}) {
  const { templateId = 'xp-viewer', customFrameConfig = null } = frameOpts;
  const out = document.createElement('canvas');
  out.width = slotBgCanvas.width;
  out.height = slotBgCanvas.height;
  const ctx = out.getContext('2d');
  ctx.drawImage(slotBgCanvas, 0, 0, out.width, out.height);

  const slotRect = { x: 0, y: 0, w: out.width, h: out.height };
  airFrames.forEach((af, idx) => {
    const ff = getFilterById(af.filterId);
    const corners = normCornersToRect(af.normCorners, slotRect);
    const { innerCorners, bounds, traceInnerPath, innerStrokeColor } = drawQuadRetroFrameChrome(
      ctx,
      corners,
      ff,
      {
        indexLabel: `#${idx + 1}`,
        templateId,
        customFrameConfig
      }
    );
    const clipInner = traceInnerPath || ((c) => traceQuadPath(c, innerCorners));

    if (af.snapshotCanvas) {
      ctx.save();
      clipInner(ctx);
      ctx.clip();
      drawCover(ctx, af.snapshotCanvas, bounds.x, bounds.y, bounds.w, bounds.h);
      ctx.restore();
    }
    ctx.save();
    clipInner(ctx);
    ctx.strokeStyle = innerStrokeColor || 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();
  });

  return out;
}

function drawSlotAirFrameOverlay(ctx, corners, filter, liveSourceCanvas, opts = {}) {
  const {
    isActive = false,
    isShooting = false,
    holdProgress = 0,
    indexLabel = 'NEW',
    snapshotCanvas = null,
    waitingMode = false,
    templateId = 'xp-viewer',
    customFrameConfig = null,
    filterRenderOpts = {},
    timeSec = 0
  } = opts;

  const { innerCorners, bounds, traceInnerPath, innerStrokeColor } = drawQuadRetroFrameChrome(
    ctx,
    corners,
    filter,
    {
      isActive,
      isShooting,
      lockProgress: holdProgress,
      indexLabel,
      templateId,
      customFrameConfig
    }
  );
  const clipInner = traceInnerPath || ((c) => traceQuadPath(c, innerCorners));

  ctx.save();
  clipInner(ctx);
  ctx.clip();
  if (snapshotCanvas) {
    drawCover(ctx, snapshotCanvas, bounds.x, bounds.y, bounds.w, bounds.h);
  } else if (waitingMode && !isShooting) {
    ctx.fillStyle = 'rgba(245, 240, 224, 0.78)';
    ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);
    ctx.fillStyle = '#1c2430';
    ctx.font = 'bold 12px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`BINGKAI ${indexLabel} • SIAP`, bounds.cx, bounds.cy);
  } else if (liveSourceCanvas) {
    renderFilteredViewport(
      ctx,
      liveSourceCanvas,
      bounds.x,
      bounds.y,
      bounds.w,
      bounds.h,
      filter,
      timeSec,
      filterRenderOpts
    );
  }
  ctx.restore();

  ctx.save();
  clipInner(ctx);
  ctx.strokeStyle = isShooting
    ? '#a7f432'
    : isActive
      ? 'rgba(56, 189, 248, 0.85)'
      : innerStrokeColor || 'rgba(15, 23, 42, 0.5)';
  ctx.lineWidth = isActive || isShooting ? 2 : 1.5;
  ctx.stroke();

  if (isActive) {
    corners.forEach((pt) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(pt.x - 6, pt.y - 6, 12, 12);
      ctx.fillStyle = '#a7f432';
      ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
    });

    if (holdProgress > 0.08) {
      const badgePt = bilerpQuad(innerCorners, 0.5, 0.86);
      ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
      ctx.fillRect(badgePt.x - 78, badgePt.y - 12, 156, 24);
      ctx.strokeStyle = '#a7f432';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(badgePt.x - 78, badgePt.y - 12, 156, 24);
      ctx.fillStyle = '#a7f432';
      ctx.font = 'bold 11.5px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`TAHAN ${Math.round(holdProgress * 100)}%`, badgePt.x, badgePt.y);
      ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}

function drawInteractiveHandHud(
  ctx,
  mappedHands,
  W,
  H,
  hasActive,
  spawnProgress,
  diamondCenter,
  palmProgress,
  palmCenter
) {
  if (!mappedHands || mappedHands.length === 0) return;
  ctx.save();
  const keyTips = [4, 8, 12, 16, 20];
  mappedHands.forEach((hand) => {
    const thumb = hand[4];
    const index = hand[8];
    ctx.strokeStyle = hasActive ? 'rgba(167, 244, 50, 0.82)' : 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1.6;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(thumb.x * W, thumb.y * H);
    ctx.lineTo(index.x * W, index.y * H);
    ctx.stroke();
    ctx.setLineDash([]);

    keyTips.forEach((tipIdx) => {
      const pt = hand[tipIdx];
      const px = pt.x * W;
      const py = pt.y * H;
      const isCorner = tipIdx === 4 || tipIdx === 8;
      ctx.strokeStyle = isCorner ? '#a7f432' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = isCorner ? 2.2 : 1.2;
      const r = isCorner ? 7 : 4.5;
      ctx.strokeRect(px - r, py - r, r * 2, r * 2);
      if (isCorner) {
        ctx.fillStyle = '#a7f432';
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }
    });
  });

  if (!hasActive && spawnProgress > 0.08 && diamondCenter) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(diamondCenter.x, diamondCenter.y, 26, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      diamondCenter.x,
      diamondCenter.y,
      26,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, spawnProgress)
    );
    ctx.stroke();

    ctx.fillStyle = '#a7f432';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('◇ BINGKAI UDARA', diamondCenter.x, diamondCenter.y - 34);
    ctx.textAlign = 'left';
  }

  if (!hasActive && palmProgress > 0.08 && palmCenter) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(palmCenter.x, palmCenter.y, 30, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(
      palmCenter.x,
      palmCenter.y,
      30,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, palmProgress)
    );
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11.5px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`🖐️ FOTO ${Math.round(palmProgress * 100)}%`, palmCenter.x, palmCenter.y - 38);
    ctx.textAlign = 'left';
  }

  ctx.restore();
}

export function renderInteractiveFrameOverlay(
  ctx,
  {
    width: W,
    height: H,
    frameCanvas,
    slots = [],
    transform,
    liveSourceCanvas,
    customBgImage = null,
    slotPhotos = [],
    slotAirFrames = [],
    activeFrame = null,
    remoteActiveFrames = [],
    slotBgCanvas = null,
    shootingFrameIdx = -1,
    activeSlotIdx = 0,
    activeFilterId = 'xp-classic',
    activeTemplateId = 'xp-viewer',
    customFrameConfig = null,
    phase = 'IDLE',
    countdownValue = 0,
    zoomMode = 'focus',
    holdProgress = 0,
    spawnProgress = 0,
    diamondCenter = null,
    palmProgress = 0,
    palmCenter = null,
    mappedHands = [],
    flashAlpha = 0,
    isRecordingRecap = false,
    inspectMode = 'normal',
    timeSec = 0
  }
) {
  const filter = getFilterById(activeFilterId);
  const filterRenderOpts =
    inspectMode === 'compare'
      ? { compareRaw: true }
      : inspectMode === 'edge-map'
        ? { edgeMapOnly: true }
        : {};
  const { drawX, drawY, drawW, drawH, scale } = transform;

  // Latar studio gelap atau foto latar upload pengguna
  if (customBgImage) {
    drawCover(ctx, customBgImage, 0, 0, W, H);
    ctx.fillStyle = 'rgba(9, 13, 22, 0.48)';
    ctx.fillRect(0, 0, W, H);
  } else {
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 80, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, '#172033');
    bg.addColorStop(1, '#090d16');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);
  }

  // Gambar bingkai asli (base frame) dengan bayangan ringan bebas GPU/CPU blur 60fps
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
  ctx.fillRect(drawX + 6, drawY + 8, drawW, drawH);
  ctx.drawImage(frameCanvas, drawX, drawY, drawW, drawH);
  ctx.restore();

  const isAnyCountdown =
    phase === 'SLOT_COUNTDOWN' || phase === 'SLOT_BG_COUNTDOWN' || phase === 'SLOT_FRAME_COUNTDOWN';

  // Gambar setiap slot di atas bingkai (termasuk bingkai udara ◇ di dalam slot aktif!)
  slots.forEach((sl, idx) => {
    const sx = drawX + sl.x * scale;
    const sy = drawY + sl.y * scale;
    const sw = sl.w * scale;
    const sh = sl.h * scale;
    const slotRect = { x: sx, y: sy, w: sw, h: sh };
    const isActive = idx === activeSlotIdx;
    const captured = slotPhotos[idx] || null;
    const airList = Array.isArray(slotAirFrames[idx]) ? slotAirFrames[idx] : [];
    const hasAirFramesHere = airList.length > 0 || (isActive && Boolean(activeFrame));

    const showLiveCam =
      isActive &&
      Boolean(liveSourceCanvas) &&
      (isAnyCountdown || hasAirFramesHere || !captured || zoomMode === 'focus');

    ctx.save();
    traceSlotClipPath(ctx, sl, sx, sy, sw, sh, scale);
    ctx.clip();

    // 1. Lapisan dasar slot
    if (isActive && phase === 'SLOT_FRAME_COUNTDOWN' && slotBgCanvas) {
      drawCover(ctx, slotBgCanvas, sx, sy, sw, sh);
    } else if (showLiveCam) {
      if (sl.slotFilter) ctx.filter = sl.slotFilter;
      renderFilteredViewport(ctx, liveSourceCanvas, sx, sy, sw, sh, filter, timeSec, filterRenderOpts);
      ctx.filter = 'none';
    } else if (captured) {
      if (sl.slotFilter) ctx.filter = sl.slotFilter;
      drawCover(ctx, captured, sx, sy, sw, sh);
      ctx.filter = 'none';
      if (zoomMode === 'focus' && slots.length > 1 && !isActive) {
        ctx.fillStyle = 'rgba(8, 12, 22, 0.28)';
        ctx.fillRect(sx, sy, sw, sh);
      }
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = `bold ${Math.max(12, Math.round(18 * scale))}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`FOTO #${idx + 1}`, sx + sw * 0.5, sy + sh * 0.5 - 10);
      ctx.font = `${Math.max(10, Math.round(12 * scale))}px "Space Mono", monospace`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('Klik / Upload Foto', sx + sw * 0.5, sy + sh * 0.5 + 14);
    }

    // 2. Bingkai udara terkunci (trapesium ◇) di dalam slot ini!
    if (airList.length > 0 && (isActive || !captured)) {
      airList.forEach((af, k) => {
        const ff = getFilterById(af.filterId);
        const corners = normCornersToRect(af.normCorners, slotRect);
        const isCurrentlyShooting = isActive && phase === 'SLOT_FRAME_COUNTDOWN' && k === shootingFrameIdx;
        drawSlotAirFrameOverlay(ctx, corners, ff, liveSourceCanvas, {
          isActive: false,
          isShooting: isCurrentlyShooting,
          indexLabel: `#${k + 1}`,
          snapshotCanvas: af.snapshotCanvas || null,
          waitingMode: isActive && phase === 'SLOT_FRAME_COUNTDOWN',
          templateId: activeTemplateId,
          customFrameConfig,
          filterRenderOpts,
          timeSec
        });
      });
    }

    // 3. Bingkai udara aktif teman LDR & milikmu sendiri di dalam slot aktif
    if (isActive && liveSourceCanvas) {
      remoteActiveFrames.forEach((rf) => {
        if (!Array.isArray(rf.normCorners)) return;
        const ff = getFilterById(rf.filterId);
        const corners = normCornersToRect(rf.normCorners, slotRect);
        drawSlotAirFrameOverlay(ctx, corners, ff, liveSourceCanvas, {
          isActive: true,
          holdProgress: rf.holdProgress || 0,
          indexLabel: rf.ownerLabel || 'TEMAN',
          templateId: activeTemplateId,
          customFrameConfig,
          filterRenderOpts,
          timeSec
        });
      });

      if (activeFrame && Array.isArray(activeFrame.normCorners)) {
        const ff = getFilterById(activeFrame.filterId);
        const corners = normCornersToRect(activeFrame.normCorners, slotRect);
        drawSlotAirFrameOverlay(ctx, corners, ff, liveSourceCanvas, {
          isActive: true,
          holdProgress,
          indexLabel: 'NEW',
          templateId: activeTemplateId,
          customFrameConfig,
          filterRenderOpts,
          timeSec
        });
      }
    }

    ctx.restore();

    // Sorotan tepi slot
    ctx.save();
    traceSlotClipPath(ctx, sl, sx, sy, sw, sh, scale);
    ctx.strokeStyle = isActive
      ? '#a7f432'
      : captured
        ? 'rgba(56, 189, 248, 0.85)'
        : 'rgba(255, 255, 255, 0.32)';
    ctx.lineWidth = isActive ? 4 : 2;
    ctx.stroke();

    const airBadge = airList.length > 0 ? ` +${airList.length}◇` : '';
    const pillText = isActive
      ? `● FOTO #${idx + 1}${airBadge}${captured && !hasAirFramesHere ? ' (ULANG)' : ''}`
      : captured
        ? `✓ #${idx + 1}`
        : `#${idx + 1}${airBadge}`;
    ctx.font = 'bold 11px "Space Mono", monospace';
    const pw = ctx.measureText(pillText).width + 16;
    ctx.fillStyle = isActive ? '#a7f432' : captured ? 'rgba(14, 116, 144, 0.9)' : 'rgba(15, 23, 42, 0.84)';
    ctx.fillRect(sx + 8, sy + 8, pw, 22);
    ctx.fillStyle = isActive ? '#0f172a' : '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, sx + 16, sy + 19);

    // Hitung mundur di tengah slot aktif
    if (isActive && countdownValue > 0) {
      const subLabel =
        phase === 'SLOT_BG_COUNTDOWN'
          ? `POSE LATAR SLOT #${idx + 1}`
          : phase === 'SLOT_FRAME_COUNTDOWN'
            ? `POSE BINGKAI #${shootingFrameIdx + 1} (SLOT #${idx + 1})`
            : `POSE FOTO #${idx + 1}`;
      ctx.font = 'bold 13px "Space Mono", monospace';
      const lw = ctx.measureText(subLabel).width + 24;
      const cx = sx + sw * 0.5;
      const cy = sy + sh * 0.5;

      ctx.fillStyle = 'rgba(10, 14, 22, 0.86)';
      ctx.fillRect(cx - lw * 0.5, cy - 82, lw, 26);
      ctx.strokeStyle = '#a7f432';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(cx - lw * 0.5, cy - 82, lw, 26);
      ctx.fillStyle = '#a7f432';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(subLabel, cx, cy - 69);

      ctx.fillStyle = 'rgba(10, 14, 22, 0.82)';
      ctx.beginPath();
      ctx.arc(cx, cy, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a7f432';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 44px "Space Mono", monospace';
      ctx.fillText(String(countdownValue), cx, cy + 2);
    }
    ctx.restore();
  });

  // Pelacak jari & cincin progres ◇ / 🖐️ di atas kanvas
  if (mappedHands && mappedHands.length > 0 && phase !== 'SLOT_FRAME_COUNTDOWN') {
    drawInteractiveHandHud(
      ctx,
      mappedHands,
      W,
      H,
      Boolean(activeFrame),
      spawnProgress,
      diamondCenter,
      palmProgress,
      palmCenter
    );
  }

  if (isRecordingRecap) {
    const blink = Math.floor(timeSec * 2.5) % 2 === 0;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 22, 0.78)';
    ctx.fillRect(W - 144, 14, 128, 25);
    ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(W - 128, 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText('REC RECAP', W - 116, 30);
    ctx.restore();
  }

  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}
