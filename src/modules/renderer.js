import {
  getFilterById,
  renderFilteredViewport,
  drawQuadRetroFrameChrome,
  getFrameCorners,
  traceQuadPath,
  bilerpQuad,
  drawCover
} from './filters.js';
import { BRAND_INFO } from './config.js';

export const PRINT_TEMPLATES = [
  { id: 'xp-viewer', name: 'XP Picture Viewer', isPro: false },
  { id: 'polaroid-4r', name: 'Polaroid 4R', isPro: false },
  { id: 'borderless', name: 'Full Borderless', isPro: false },
  { id: 'coquette-ribbon', name: 'Coquette Ribbon ★', isPro: true },
  { id: 'film-35mm', name: 'Film 35mm Cinema ★', isPro: true },
  { id: 'y2k-chrome', name: 'Y2K Chrome Cyber ★', isPro: true },
  { id: 'pixel-arcade', name: 'Pixel Arcade 8-Bit ★', isPro: true },
  { id: 'magazine-cover', name: 'Magazine Cover ★', isPro: true }
];

export const STRIP_TEMPLATES = [
  { id: 'strip-xp', name: 'XP Photo Strip', isPro: false },
  { id: 'strip-classic-white', name: 'Classic 4-Cut Putih', isPro: false },
  { id: 'strip-noir', name: 'Midnight Noir Strip', isPro: false },
  { id: 'strip-coquette', name: 'Coquette Ribbon Strip ★', isPro: true },
  { id: 'strip-film35', name: 'Film 35mm Roll Strip ★', isPro: true },
  { id: 'strip-y2k', name: 'Y2K Chrome Strip ★', isPro: true },
  { id: 'strip-arcade', name: 'Pixel Arcade Strip ★', isPro: true },
  { id: 'strip-grid-2x2', name: 'Photobox Grid 2×2 / 2×3 ★', isPro: true }
];

export const BG_PATTERNS = [
  { id: 'bliss-xp', name: 'Bliss XP', swatch: 'linear-gradient(#3e8ed0 55%, #4f9c3e 56%)', isPro: false },
  { id: 'cream-paper', name: 'Cream Paper', swatch: '#faf8f3', isPro: false },
  { id: 'midnight-dark', name: 'Midnight', swatch: '#0f172a', isPro: false },
  { id: 'baby-blue', name: 'Baby Blue', swatch: '#dbeafe', isPro: false },
  { id: 'gingham-pink', name: 'Gingham Pink', swatch: 'repeating-linear-gradient(45deg,#fbcfe8,#fbcfe8 6px,#fff1f2 6px,#fff1f2 12px)', isPro: true },
  { id: 'gingham-matcha', name: 'Gingham Matcha', swatch: 'repeating-linear-gradient(45deg,#d9f99d,#d9f99d 6px,#f7fee7 6px,#f7fee7 12px)', isPro: true },
  { id: 'polka-cream', name: 'Polka Cream', swatch: 'radial-gradient(#f59e0b 2px, #fefce8 2px)', isPro: true },
  { id: 'polka-cherry', name: 'Polka Cherry', swatch: 'radial-gradient(#e11d48 2px, #ffe4e6 2px)', isPro: true },
  { id: 'checker-y2k', name: 'Checker Y2K', swatch: 'conic-gradient(#111827 90deg,#e2e8f0 90deg 180deg,#111827 180deg 270deg,#e2e8f0 270deg)', isPro: true },
  { id: 'pastel-aura', name: 'Pastel Aura', swatch: 'linear-gradient(135deg,#fbcfe8,#c7d2fe,#bae6fd)', isPro: true },
  { id: 'starry-night', name: 'Starry Night', swatch: 'linear-gradient(180deg,#0f172a,#312e81)', isPro: true },
  { id: 'sakura-mist', name: 'Sakura Mist', swatch: 'linear-gradient(135deg,#ffe4e6,#fbcfe8,#fdf2f8)', isPro: true },
  { id: 'retro-grid', name: 'Synth Grid', swatch: 'linear-gradient(180deg,#1e1b4b,#581c87)', isPro: true },
  { id: 'coquette-lace', name: 'Rose Stripes', swatch: 'repeating-linear-gradient(90deg,#fff1f2,#fff1f2 8px,#fecdd3 8px,#fecdd3 16px)', isPro: true },
  { id: 'sunset-peach', name: 'Peach Sunset', swatch: 'linear-gradient(135deg,#fed7aa,#fda4af,#c4b5fd)', isPro: true },
  { id: 'dark-chrome', name: 'Dark Chrome', swatch: 'linear-gradient(135deg,#1f2937,#475569,#0f172a)', isPro: true }
];

let persistentComposedCanvas = null;

export function getComposedSourceCanvas() {
  return persistentComposedCanvas;
}

// Koordinat kotak kamera tiap peserta LDR (dipakai seragam untuk render & pemetaan gestur jari 1:1)
export function getParticipantTileRect(slotIndex, totalParticipants, ldrLayout, width, height) {
  const total = Math.max(1, Number(totalParticipants) || 1);
  if (total <= 1) {
    return { x: 0, y: 0, w: width, h: height };
  }

  const forceGrid2x2 = ldrLayout === 'grid-2x2';
  const forceGrid3x2 = ldrLayout === 'grid-3x2';
  const useGrid = total >= 3 || forceGrid2x2 || forceGrid3x2;

  if (!useGrid && total === 2) {
    if (ldrLayout === 'split-v') {
      const halfH = Math.floor(height / 2);
      return slotIndex === 0
        ? { x: 0, y: 0, w: width, h: halfH }
        : { x: 0, y: halfH, w: width, h: height - halfH };
    }
    if (ldrLayout === 'pip') {
      const pw = Math.round(width * 0.34);
      const ph = Math.round(height * 0.38);
      return slotIndex === 0
        ? { x: 0, y: 0, w: width, h: height }
        : { x: width - pw - 24, y: 24, w: pw, h: ph };
    }
    const halfW = Math.floor(width / 2);
    return slotIndex === 0
      ? { x: 0, y: 0, w: halfW, h: height }
      : { x: halfW, y: 0, w: width - halfW, h: height };
  }

  const cols = forceGrid3x2 || total > 4 ? 3 : 2;
  const rows = 2;
  const gap = 5;
  const tileW = Math.floor((width - gap * (cols - 1)) / cols);
  const tileH = Math.floor((height - gap * (rows - 1)) / rows);
  const idx = Math.max(0, Math.min(cols * rows - 1, slotIndex));
  const col = idx % cols;
  const row = Math.floor(idx / cols);
  const dx = col * (tileW + gap);
  const dy = row * (tileH + gap);
  const dw = col === cols - 1 ? width - dx : tileW;
  const dh = row === rows - 1 ? height - dy : tileH;
  return { x: dx, y: dy, w: dw, h: dh };
}

function drawSourceInRect(ctx, source, x, y, w, h, mirror, brightnessBoost = 1) {
  if (!source) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  if (brightnessBoost !== 1) {
    ctx.filter = `brightness(${brightnessBoost})`;
  }

  if (mirror) {
    ctx.translate(x + w, y);
    ctx.scale(-1, 1);
    drawCover(ctx, source, 0, 0, w, h);
  } else {
    drawCover(ctx, source, x, y, w, h);
  }

  ctx.filter = 'none';
  ctx.restore();
}

export function createComposedSourceCanvas({
  localSource,
  remoteSources = [],
  remoteSource = null,
  width,
  height,
  mirrorLocal,
  brightnessBoost = 1,
  ldrActive = false,
  ldrRole = null,
  ldrLayout = 'split-h'
}) {
  if (
    !persistentComposedCanvas ||
    persistentComposedCanvas.width !== width ||
    persistentComposedCanvas.height !== height
  ) {
    persistentComposedCanvas = document.createElement('canvas');
    persistentComposedCanvas.width = width;
    persistentComposedCanvas.height = height;
  }

  const c = persistentComposedCanvas;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, width, height);

  const remotes =
    remoteSources.length > 0 ? remoteSources : remoteSource ? [remoteSource] : [];

  if (ldrActive && ldrRole === 'guest' && remotes[0]) {
    drawSourceInRect(ctx, remotes[0], 0, 0, width, height, false, 1);
    return c;
  }

  if (!ldrActive || remotes.length === 0) {
    drawSourceInRect(ctx, localSource, 0, 0, width, height, mirrorLocal, brightnessBoost);
    return c;
  }

  const allSources = [
    { src: localSource, mirror: mirrorLocal, boost: brightnessBoost },
    ...remotes.slice(0, 5).map((src) => ({
      src,
      mirror: !(src instanceof HTMLCanvasElement),
      boost: 1
    }))
  ];

  const forceGrid2x2 = ldrLayout === 'grid-2x2';
  const forceGrid3x2 = ldrLayout === 'grid-3x2';
  const useGrid = allSources.length >= 3 || forceGrid2x2 || forceGrid3x2;

  let badgeText = 'LDR DUO • CONNECTED';

  if (!useGrid && allSources.length === 2) {
    const [p1, p2] = allSources;
    const r0 = getParticipantTileRect(0, 2, ldrLayout, width, height);
    const r1 = getParticipantTileRect(1, 2, ldrLayout, width, height);

    if (ldrLayout === 'split-v') {
      drawSourceInRect(ctx, p1.src, r0.x, r0.y, r0.w, r0.h, p1.mirror, p1.boost);
      drawSourceInRect(ctx, p2.src, r1.x, r1.y, r1.w, r1.h, p2.mirror, p2.boost);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, r0.h - 3, width, 6);
    } else if (ldrLayout === 'pip') {
      drawSourceInRect(ctx, p1.src, r0.x, r0.y, r0.w, r0.h, p1.mirror, p1.boost);
      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(r1.x - 6, r1.y - 24, r1.w + 12, r1.h + 30);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(r1.x - 4, r1.y - 22, r1.w + 8, 20);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px "Space Mono", monospace';
      ctx.fillText('PARTNER_CAM.LIVE', r1.x + 2, r1.y - 8);
      drawSourceInRect(ctx, p2.src, r1.x, r1.y, r1.w, r1.h, p2.mirror, p2.boost);
    } else {
      drawSourceInRect(ctx, p1.src, r0.x, r0.y, r0.w, r0.h, p1.mirror, p1.boost);
      drawSourceInRect(ctx, p2.src, r1.x, r1.y, r1.w, r1.h, p2.mirror, p2.boost);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r0.w - 3, 0, 6, height);
    }
  } else {
    const cols = forceGrid3x2 || allSources.length > 4 ? 3 : 2;
    const rows = 2;
    const totalSlots = cols * rows;

    badgeText = `LDR GRID ${cols}×${rows} (${allSources.length}/${totalSlots}) • LIVE`;

    for (let i = 0; i < totalSlots; i += 1) {
      const r = getParticipantTileRect(i, Math.max(allSources.length, totalSlots), ldrLayout, width, height);
      if (i < allSources.length) {
        const item = allSources[i];
        drawSourceInRect(ctx, item.src, r.x, r.y, r.w, r.h, item.mirror, item.boost);
      } else {
        ctx.fillStyle = '#111827';
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = 'rgba(94, 234, 212, 0.28)';
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x + 12, r.y + 12, r.w - 24, r.h - 24);
        ctx.fillStyle = 'rgba(203, 213, 225, 0.62)';
        ctx.font = 'bold 14px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`SLOT #${i + 1} • MENUNGGU TEMAN`, r.x + r.w / 2, r.y + r.h / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
    }
  }

  ctx.save();
  ctx.font = 'bold 12px "Space Mono", monospace';
  const badgeW = Math.max(178, ctx.measureText(badgeText).width + 24);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(16, 16, badgeW, 26);
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 16, badgeW, 26);
  ctx.fillStyle = '#5eead4';
  ctx.fillText(badgeText, 26, 33);
  ctx.restore();

  return c;
}

function drawQuadWaitingPlaceholder(ctx, innerCorners, bounds, frameIndex, filterName) {
  ctx.save();
  traceQuadPath(ctx, innerCorners);
  ctx.clip();

  ctx.fillStyle = 'rgba(245, 240, 224, 0.74)';
  ctx.fillRect(bounds.x, bounds.y, bounds.w, bounds.h);

  ctx.strokeStyle = 'rgba(110, 120, 130, 0.25)';
  ctx.lineWidth = 1;
  const step = 18;
  for (let gx = bounds.x; gx < bounds.x + bounds.w; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, bounds.y);
    ctx.lineTo(gx, bounds.y + bounds.h);
    ctx.stroke();
  }
  for (let gy = bounds.y; gy < bounds.y + bounds.h; gy += step) {
    ctx.beginPath();
    ctx.moveTo(bounds.x, gy);
    ctx.lineTo(bounds.x + bounds.w, gy);
    ctx.stroke();
  }

  ctx.fillStyle = '#1c2430';
  ctx.font = 'bold 13px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`FRAME #${frameIndex + 1} • LOCKED`, bounds.cx, bounds.cy - 9);
  ctx.font = '11px "Space Mono", monospace';
  ctx.fillStyle = '#3f4a5a';
  ctx.fillText(filterName, bounds.cx, bounds.cy + 11);
  ctx.restore();
}

function drawActiveQuadOverlay(ctx, frame, liveSourceCanvas, holdProgress, indexLabel, timeSec) {
  const filter = getFilterById(frame.filterId);
  const corners = getFrameCorners(frame);

  const { innerCorners, bounds } = drawQuadRetroFrameChrome(ctx, corners, filter, {
    isActive: true,
    lockProgress: holdProgress,
    indexLabel
  });

  ctx.save();
  traceQuadPath(ctx, innerCorners);
  ctx.clip();
  renderFilteredViewport(
    ctx,
    liveSourceCanvas,
    bounds.x,
    bounds.y,
    bounds.w,
    bounds.h,
    filter,
    timeSec
  );
  ctx.restore();

  ctx.save();
  traceQuadPath(ctx, innerCorners);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.stroke();

  corners.forEach((pt) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(pt.x - 6, pt.y - 6, 12, 12);
    ctx.fillStyle = '#a7f432';
    ctx.fillRect(pt.x - 4, pt.y - 4, 8, 8);
  });

  if (holdProgress > 0.08) {
    const badgePt = bilerpQuad(innerCorners, 0.5, 0.86);
    ctx.fillStyle = 'rgba(10, 14, 22, 0.82)';
    ctx.fillRect(badgePt.x - 86, badgePt.y - 12, 172, 24);
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(badgePt.x - 86, badgePt.y - 12, 172, 24);
    ctx.fillStyle = '#a7f432';
    ctx.font = 'bold 12px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`HOLD STEADY ${Math.round(holdProgress * 100)}%`, badgePt.x, badgePt.y);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

function drawHandMarkers(ctx, mappedHands, W, H, hasActive) {
  if (!mappedHands || mappedHands.length === 0) return;
  ctx.save();
  const keyTips = [4, 8, 12, 16, 20];
  mappedHands.forEach((hand) => {
    const thumb = hand[4];
    const index = hand[8];
    ctx.strokeStyle = hasActive ? 'rgba(167, 244, 50, 0.72)' : 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 1.5;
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
      const isCornerFinger = tipIdx === 4 || tipIdx === 8;

      ctx.strokeStyle = isCornerFinger ? '#a7f432' : 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = isCornerFinger ? 2.2 : 1.2;
      const r = isCornerFinger ? 8 : 5;
      ctx.strokeRect(px - r, py - r, r * 2, r * 2);

      if (isCornerFinger) {
        ctx.fillStyle = '#a7f432';
        ctx.fillRect(px - 2, py - 2, 4, 4);
      }
    });
  });
  ctx.restore();
}

function renderStripLiveStage(ctx, state) {
  const {
    width: W,
    height: H,
    liveSourceCanvas,
    stripPhotos = [],
    stripTargetCount = 4,
    activeFilterId = 'xp-classic',
    phase,
    countdownValue,
    flashAlpha,
    mappedHands,
    isRecordingRecap,
    timeSec
  } = state;

  const filter = getFilterById(activeFilterId);
  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, H);

  // Area kiri: Kamera live 16:9 utuh dengan bingkai gaya XP + filter live
  const camX = 18;
  const camY = 58;
  const camW = 948;
  const camH = 533;

  // Jendela XP pembungkus kamera strip
  ctx.fillStyle = '#ece9d8';
  ctx.fillRect(camX - 6, camY - 34, camW + 12, camH + 42);
  ctx.strokeStyle = '#003c9d';
  ctx.lineWidth = 3;
  ctx.strokeRect(camX - 6, camY - 34, camW + 12, camH + 42);

  const tbGrad = ctx.createLinearGradient(camX, camY - 32, camX + camW, camY - 32);
  tbGrad.addColorStop(0, '#0058e6');
  tbGrad.addColorStop(1, '#3b82f6');
  ctx.fillStyle = tbGrad;
  ctx.fillRect(camX - 4, camY - 32, camW + 8, 28);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px "Space Mono", monospace';
  ctx.fillText(
    `PHOTO_STRIP_CAM.EXE — FILTER: ${filter.name.toUpperCase()} (${stripPhotos.length}/${stripTargetCount} POSE)`,
    camX + 8,
    camY - 13
  );

  if (liveSourceCanvas) {
    renderFilteredViewport(ctx, liveSourceCanvas, camX, camY, camW, camH, filter, timeSec);
  }
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(camX, camY, camW, camH);

  // Panel kanan: Live Preview Foto Strip Vertikal
  const railX = 992;
  const railY = 24;
  const railW = 268;
  const railH = H - 108;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#faf8f3';
  ctx.fillRect(railX, railY, railW, railH);
  ctx.restore();

  ctx.strokeStyle = '#0058e6';
  ctx.lineWidth = 3;
  ctx.strokeRect(railX, railY, railW, railH);

  ctx.fillStyle = '#0058e6';
  ctx.fillRect(railX + 2, railY + 2, railW - 4, 30);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`STRIP PREVIEW (${stripTargetCount} POSE)`, railX + railW / 2, railY + 21);

  const count = Math.max(2, Math.min(6, stripTargetCount));
  const padX = 14;
  const topStart = railY + 42;
  const footerH = 42;
  const availH = railH - 42 - footerH;
  const gap = 8;
  const slotW = railW - padX * 2;
  const slotH = Math.floor((availH - gap * (count - 1)) / count);

  for (let i = 0; i < count; i += 1) {
    const sy = topStart + i * (slotH + gap);
    const sx = railX + padX;
    const isCurrent = phase === 'STRIP_COUNTDOWN' && i === stripPhotos.length;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx, sy, slotW, slotH);

    if (stripPhotos[i]) {
      drawCover(ctx, stripPhotos[i], sx, sy, slotW, slotH);
    } else if (isCurrent && liveSourceCanvas) {
      renderFilteredViewport(ctx, liveSourceCanvas, sx, sy, slotW, slotH, filter, timeSec);
    } else {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(sx, sy, slotW, slotH);
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`POSE #${i + 1}`, sx + slotW / 2, sy + slotH / 2);
      ctx.textBaseline = 'alphabetic';
    }

    ctx.strokeStyle = isCurrent ? '#a7f432' : stripPhotos[i] ? '#0058e6' : '#475569';
    ctx.lineWidth = isCurrent ? 3 : 1.5;
    ctx.strokeRect(sx, sy, slotW, slotH);
  }

  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 11px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KANDRA STUDIO XP', railX + railW / 2, railY + railH - 16);
  ctx.textAlign = 'left';

  if (mappedHands && mappedHands.length > 0 && phase !== 'STRIP_COUNTDOWN') {
    drawHandMarkers(ctx, mappedHands, W, H, false);
  }

  if (isRecordingRecap) {
    const blink = Math.floor(timeSec * 2.5) % 2 === 0;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 22, 0.78)';
    ctx.fillRect(camX + camW - 140, camY + 12, 128, 26);
    ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(camX + camW - 124, camY + 25, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText('REC RECAP', camX + camW - 112, camY + 29);
    ctx.restore();
  }

  if (phase === 'STRIP_COUNTDOWN' && countdownValue > 0) {
    const cx = camX + camW / 2;
    const badgeY = camY + camH - 86;
    const poseLabel = `POSE FOTO STRIP #${stripPhotos.length + 1} / ${count}`;

    ctx.save();
    ctx.font = 'bold 15px "Space Mono", monospace';
    const labelW = ctx.measureText(poseLabel).width + 28;
    ctx.fillStyle = 'rgba(12, 16, 24, 0.86)';
    ctx.fillRect(cx - labelW / 2, badgeY - 82, labelW, 28);
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(cx - labelW / 2, badgeY - 82, labelW, 28);

    ctx.fillStyle = '#a7f432';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(poseLabel, cx, badgeY - 68);

    ctx.fillStyle = 'rgba(12, 16, 24, 0.84)';
    ctx.beginPath();
    ctx.arc(cx, badgeY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px "Space Mono", monospace';
    ctx.fillText(String(countdownValue), cx, badgeY + 2);
    ctx.restore();
  }

  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function renderStage(ctx, state) {
  if (state.boothMode === 'strip' && !state.isGuestMirrorOnly) {
    renderStripLiveStage(ctx, state);
    return;
  }

  const {
    width: W,
    height: H,
    liveSourceCanvas,
    backgroundCanvas,
    frames,
    activeFrame,
    remoteActiveFrames = [],
    phase,
    shootingFrameIdx,
    countdownValue,
    flashAlpha,
    holdProgress,
    mappedHands,
    isRecordingRecap,
    timeSec
  } = state;

  ctx.clearRect(0, 0, W, H);

  if (phase === 'FRAME_COUNTDOWN' && backgroundCanvas) {
    ctx.drawImage(backgroundCanvas, 0, 0, W, H);
  } else if (liveSourceCanvas) {
    ctx.drawImage(liveSourceCanvas, 0, 0, W, H);
  }

  // Render semua bingkai terkunci
  frames.forEach((frame, idx) => {
    const filter = getFilterById(frame.filterId);
    const isCurrentlyShooting = phase === 'FRAME_COUNTDOWN' && idx === shootingFrameIdx;
    const corners = getFrameCorners(frame);

    const { innerCorners, bounds } = drawQuadRetroFrameChrome(ctx, corners, filter, {
      isShooting: isCurrentlyShooting,
      indexLabel: `#${idx + 1}`
    });

    if (frame.snapshotCanvas) {
      ctx.save();
      traceQuadPath(ctx, innerCorners);
      ctx.clip();
      ctx.drawImage(frame.snapshotCanvas, bounds.x, bounds.y, bounds.w, bounds.h);
      ctx.restore();
    } else if (isCurrentlyShooting && liveSourceCanvas) {
      ctx.save();
      traceQuadPath(ctx, innerCorners);
      ctx.clip();
      renderFilteredViewport(
        ctx,
        liveSourceCanvas,
        bounds.x,
        bounds.y,
        bounds.w,
        bounds.h,
        filter,
        timeSec
      );
      ctx.restore();
    } else {
      drawQuadWaitingPlaceholder(ctx, innerCorners, bounds, idx, filter.name);
    }

    ctx.save();
    traceQuadPath(ctx, innerCorners);
    ctx.strokeStyle = isCurrentlyShooting ? '#a7f432' : 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = isCurrentlyShooting ? 2 : 1.2;
    ctx.stroke();
    ctx.restore();
  });

  // Render bingkai aktif milik semua Guest LDR (real-time)
  if (remoteActiveFrames.length > 0 && liveSourceCanvas) {
    remoteActiveFrames.forEach((rf) => {
      drawActiveQuadOverlay(
        ctx,
        rf,
        liveSourceCanvas,
        rf.holdProgress || 0,
        rf.ownerLabel || 'TEMAN',
        timeSec
      );
    });
  }

  // Render bingkai aktif milik Host
  if (activeFrame && liveSourceCanvas) {
    drawActiveQuadOverlay(ctx, activeFrame, liveSourceCanvas, holdProgress, 'NEW', timeSec);
  }

  if (mappedHands && mappedHands.length > 0 && phase !== 'FRAME_COUNTDOWN') {
    drawHandMarkers(ctx, mappedHands, W, H, Boolean(activeFrame));
  }

  if (isRecordingRecap) {
    const blink = Math.floor(timeSec * 2.5) % 2 === 0;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 22, 0.75)';
    ctx.fillRect(W - 146, 16, 130, 26);
    ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(W - 130, 29, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText('REC RECAP', W - 118, 33);
    ctx.restore();
  }

  if ((phase === 'BG_COUNTDOWN' || phase === 'FRAME_COUNTDOWN') && countdownValue > 0) {
    ctx.save();
    const badgeY = H - 148;
    const phaseLabel =
      phase === 'BG_COUNTDOWN'
        ? 'POSE LATAR BELAKANG'
        : `POSE BINGKAI #${shootingFrameIdx + 1}`;

    ctx.font = 'bold 15px "Space Mono", monospace';
    const labelW = ctx.measureText(phaseLabel).width + 28;
    ctx.fillStyle = 'rgba(12, 16, 24, 0.84)';
    ctx.fillRect(W / 2 - labelW / 2, badgeY - 82, labelW, 28);
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(W / 2 - labelW / 2, badgeY - 82, labelW, 28);

    ctx.fillStyle = '#a7f432';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(phaseLabel, W / 2, badgeY - 68);

    ctx.fillStyle = 'rgba(12, 16, 24, 0.82)';
    ctx.beginPath();
    ctx.arc(W / 2, badgeY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px "Space Mono", monospace';
    ctx.fillText(String(countdownValue), W / 2, badgeY + 2);
    ctx.restore();
  }

  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function renderCompositeRaw(backgroundCanvas, frames) {
  const out = document.createElement('canvas');
  out.width = backgroundCanvas.width;
  out.height = backgroundCanvas.height;
  const ctx = out.getContext('2d');

  ctx.drawImage(backgroundCanvas, 0, 0);

  frames.forEach((frame, idx) => {
    const filter = getFilterById(frame.filterId);
    const corners = getFrameCorners(frame);

    const { innerCorners, bounds } = drawQuadRetroFrameChrome(ctx, corners, filter, {
      indexLabel: `#${idx + 1}`
    });

    if (frame.snapshotCanvas) {
      ctx.save();
      traceQuadPath(ctx, innerCorners);
      ctx.clip();
      ctx.drawImage(frame.snapshotCanvas, bounds.x, bounds.y, bounds.w, bounds.h);
      ctx.restore();
    }

    ctx.save();
    traceQuadPath(ctx, innerCorners);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  });

  return out;
}

// =========================================================
// 16 POLA LATAR, 8 TEMPLATE CETAK & 8 BINGKAI FOTO STRIP
// =========================================================
function drawBackgroundPattern(ctx, w, h, patternId = 'bliss-xp') {
  ctx.save();
  if (patternId === 'cream-paper') {
    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(0, 0, w, h);
  } else if (patternId === 'midnight-dark') {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
  } else if (patternId === 'baby-blue') {
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, 0, w, h);
  } else if (patternId === 'gingham-pink' || patternId === 'gingham-matcha') {
    const base = patternId === 'gingham-pink' ? '#fff1f5' : '#f7fee7';
    const stripe =
      patternId === 'gingham-pink' ? 'rgba(244, 114, 182, 0.24)' : 'rgba(132, 204, 22, 0.22)';
    const step = 44;
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = stripe;
    for (let x = 0; x < w; x += step * 2) ctx.fillRect(x, 0, step, h);
    for (let y = 0; y < h; y += step * 2) ctx.fillRect(0, y, w, step);
  } else if (patternId === 'polka-cream' || patternId === 'polka-cherry') {
    ctx.fillStyle = patternId === 'polka-cream' ? '#fefce8' : '#ffe4e6';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle =
      patternId === 'polka-cream' ? 'rgba(245, 158, 11, 0.28)' : 'rgba(225, 29, 72, 0.24)';
    const gap = 46;
    for (let row = 0, y = 18; y < h + gap; row += 1, y += gap) {
      for (let x = row % 2 === 0 ? 18 : 18 + gap / 2; x < w + gap; x += gap) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (patternId === 'checker-y2k') {
    const s = 48;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const dark = ((x / s) + (y / s)) % 2 === 0;
        ctx.fillStyle = dark ? '#18181b' : '#f4f4f5';
        ctx.fillRect(x, y, s, s);
      }
    }
  } else if (patternId === 'pastel-aura') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fbcfe8');
    g.addColorStop(0.5, '#c7d2fe');
    g.addColorStop(1, '#bae6fd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (patternId === 'starry-night') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#090d1e');
    g.addColorStop(1, '#312e81');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    for (let i = 0; i < 85; i += 1) {
      const sx = (i * 197) % w;
      const sy = (i * 131) % h;
      const r = (i % 3) + 1.2;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (patternId === 'sakura-mist') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#ffe4e6');
    g.addColorStop(0.55, '#fbcfe8');
    g.addColorStop(1, '#fdf2f8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (patternId === 'retro-grid') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1e1b4b');
    g.addColorStop(1, '#581c87');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x < w; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (patternId === 'coquette-lace') {
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = 'rgba(251, 113, 133, 0.16)';
    for (let x = 0; x < w; x += 48) {
      ctx.fillRect(x, 0, 22, h);
    }
  } else if (patternId === 'sunset-peach') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#fed7aa');
    g.addColorStop(0.5, '#fda4af');
    g.addColorStop(1, '#c4b5fd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else if (patternId === 'dark-chrome') {
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#111827');
    g.addColorStop(0.5, '#334155');
    g.addColorStop(1, '#090d14');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  } else {
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#3e8ed0');
    bg.addColorStop(0.58, '#87c5eb');
    bg.addColorStop(0.6, '#4f9c3e');
    bg.addColorStop(1, '#2c6b26');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
}

function drawMiniCornerBow(ctx, x, y, scale = 1, color = '#f472b6') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#9d174d';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-24, -18, -32, 16, 0, 4);
  ctx.bezierCurveTo(32, 16, 24, -18, 0, 0);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-4, 4);
  ctx.lineTo(-16, 26);
  ctx.lineTo(-6, 22);
  ctx.lineTo(0, 6);
  ctx.lineTo(6, 22);
  ctx.lineTo(16, 26);
  ctx.lineTo(4, 4);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 2, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#fbcfe8';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function buildPhotoStripCanvas(stripData, layout, footerTitle, footerSub, watermarkLine, studioOptions = {}) {
  const photos = stripData.photos || [];
  const count = Math.max(1, photos.length);
  const bgChoice = studioOptions.bgPatternId;

  const isGrid2Col = layout === 'strip-grid-2x2' && count >= 2;
  const cols = isGrid2Col ? 2 : 1;
  const rows = isGrid2Col ? Math.ceil(count / 2) : count;

  const slotW = isGrid2Col ? 640 : 760;
  const slotH = isGrid2Col ? 420 : 455;
  const gapX = 28;
  const gapY = layout === 'strip-film35' ? 32 : 26;
  const padX = layout === 'strip-film35' ? 96 : 64;
  const headerH = layout === 'strip-xp' ? 116 : 92;
  const footerH = 164;

  const out = document.createElement('canvas');
  out.width = padX * 2 + cols * slotW + (cols - 1) * gapX;
  out.height = headerH + rows * slotH + (rows - 1) * gapY + footerH;
  const ctx = out.getContext('2d');

  // Pilih latar default yang serasi bila pengguna belum mengganti pola latar
  let effectiveBg = bgChoice;
  if (!effectiveBg || effectiveBg === 'bliss-xp') {
    if (layout === 'strip-classic-white') effectiveBg = 'cream-paper';
    else if (layout === 'strip-noir') effectiveBg = 'midnight-dark';
    else if (layout === 'strip-coquette') effectiveBg = 'gingham-pink';
    else if (layout === 'strip-y2k') effectiveBg = 'pastel-aura';
    else if (layout === 'strip-arcade') effectiveBg = 'retro-grid';
    else if (layout === 'strip-grid-2x2') effectiveBg = 'cream-paper';
    else effectiveBg = 'bliss-xp';
  }

  if (layout === 'strip-film35') {
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, out.width, out.height);
  } else {
    drawBackgroundPattern(ctx, out.width, out.height, effectiveBg);
  }

  const darkTheme =
    layout === 'strip-noir' ||
    layout === 'strip-film35' ||
    layout === 'strip-arcade' ||
    ['midnight-dark', 'starry-night', 'retro-grid', 'dark-chrome'].includes(effectiveBg);

  // Ornamen bingkai luar per gaya strip
  if (layout === 'strip-xp') {
    const mx = 22;
    const my = 20;
    ctx.fillStyle = '#ece9d8';
    ctx.fillRect(mx, my, out.width - mx * 2, out.height - my * 2);
    ctx.strokeStyle = '#003c9d';
    ctx.lineWidth = 6;
    ctx.strokeRect(mx, my, out.width - mx * 2, out.height - my * 2);

    const bar = ctx.createLinearGradient(mx, my, out.width - mx, my);
    bar.addColorStop(0, '#0058e6');
    bar.addColorStop(1, '#3b82f6');
    ctx.fillStyle = bar;
    ctx.fillRect(mx + 3, my + 3, out.width - mx * 2 - 6, 62);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.fillText(`★ ${footerTitle.slice(0, 22)} — PHOTO_STRIP.EXE`, mx + 22, my + 42);

    // Tombol close merah XP di kanan atas
    ctx.fillStyle = '#d4321c';
    ctx.fillRect(out.width - mx - 54, my + 14, 38, 38);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(out.width - mx - 54, my + 14, 38, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×', out.width - mx - 35, my + 42);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-film35') {
    // Lubang sproket rol film vertikal kiri & kanan
    ctx.fillStyle = '#f8fafc';
    for (let sy = 44; sy < out.height - 44; sy += 74) {
      ctx.beginPath();
      ctx.roundRect(22, sy, 44, 38, 6);
      ctx.roundRect(out.width - 66, sy, 44, 38, 6);
      ctx.fill();
    }
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`◀ KANDRA PORTRA 400  •  ${footerTitle} ▶`, out.width / 2, 56);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-coquette') {
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, out.width - 48, out.height - 48);
    ctx.setLineDash([12, 10]);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(38, 38, out.width - 76, out.height - 76);
    ctx.setLineDash([]);
    ctx.fillStyle = '#9d174d';
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`♡  ${footerTitle}  ♡`, out.width / 2, 68);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-y2k') {
    const metal = ctx.createLinearGradient(0, 0, out.width, out.height);
    metal.addColorStop(0, 'rgba(248,250,252,0.88)');
    metal.addColorStop(0.5, 'rgba(148,163,184,0.75)');
    metal.addColorStop(1, 'rgba(226,232,240,0.88)');
    ctx.fillStyle = metal;
    ctx.fillRect(24, 24, out.width - 48, out.height - 48);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 24, out.width - 48, out.height - 48);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(42, 38, out.width - 84, 42);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`✦ ${footerTitle} // STRIP.RAW ✦`, out.width / 2, 66);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-arcade') {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.9)';
    ctx.fillRect(22, 22, out.width - 44, out.height - 44);
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 6;
    ctx.strokeRect(22, 22, out.width - 44, out.height - 44);
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 36, out.width - 72, out.height - 72);

    ctx.fillStyle = '#a7f432';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`1UP • ${footerTitle} • HI-SCORE`, out.width / 2, 68);
    ctx.textAlign = 'left';
  } else {
    ctx.strokeStyle = darkTheme ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.16)';
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 22, out.width - 44, out.height - 44);
    ctx.fillStyle = darkTheme ? '#e2e8f0' : '#1e293b';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`✦ ${footerTitle} ✦`, out.width / 2, 60);
    ctx.textAlign = 'left';
  }

  // Gambar setiap slot foto di dalam strip
  for (let i = 0; i < count; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const sx = padX + col * (slotW + gapX);
    const sy = headerH + row * (slotH + gapY);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx, sy, slotW, slotH);
    ctx.restore();

    drawCover(ctx, photos[i], sx, sy, slotW, slotH);

    // Bingkai tiap kotak foto
    ctx.strokeStyle =
      layout === 'strip-coquette'
        ? '#f472b6'
        : layout === 'strip-arcade'
          ? '#38bdf8'
          : layout === 'strip-xp'
            ? '#003c9d'
            : layout === 'strip-film35'
              ? '#57534e'
              : darkTheme
                ? '#e2e8f0'
                : '#111827';
    ctx.lineWidth = layout === 'strip-coquette' ? 6 : 4;
    ctx.strokeRect(sx, sy, slotW, slotH);

    if (layout === 'strip-coquette') {
      drawMiniCornerBow(ctx, sx + 10, sy + 10, 1.05, '#f472b6');
      drawMiniCornerBow(ctx, sx + slotW - 10, sy + 10, 1.05, '#f472b6');
    } else if (layout === 'strip-film35') {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 17px "Space Mono", monospace';
      ctx.fillText(`0${i + 1}A`, sx + 10, sy + slotH + 22);
    }
  }

  // Footer strip (judul, subjudul & watermark/tanggal)
  const footCenterY = out.height - footerH / 2;
  ctx.textAlign = 'center';

  if (layout === 'strip-y2k') {
    const bx = out.width / 2 - 96;
    const by = out.height - footerH + 18;
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < 26; i += 1) {
      const bw = i % 3 === 0 ? 5 : 2;
      ctx.fillRect(bx + i * 7.5, by, bw, 36);
    }
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.fillText(footerSub, out.width / 2, by + 68);
    if (watermarkLine) {
      ctx.font = '18px "Space Mono", monospace';
      ctx.fillText(watermarkLine, out.width / 2, by + 100);
    }
  } else {
    ctx.fillStyle =
      layout === 'strip-coquette'
        ? '#9d174d'
        : layout === 'strip-film35'
          ? '#f59e0b'
          : layout === 'strip-arcade'
            ? '#a7f432'
            : layout === 'strip-xp'
              ? '#0a246a'
              : darkTheme
                ? '#ffffff'
                : '#111827';
    ctx.font =
      layout === 'strip-coquette'
        ? 'italic bold 36px Georgia, serif'
        : 'bold 34px "Space Mono", monospace';
    ctx.fillText(footerTitle, out.width / 2, footCenterY - 12);

    ctx.fillStyle =
      layout === 'strip-coquette'
        ? '#be185d'
        : layout === 'strip-film35'
          ? '#fde68a'
          : layout === 'strip-arcade'
            ? '#f472b6'
            : layout === 'strip-xp'
              ? '#334155'
              : darkTheme
                ? '#cbd5e1'
                : '#475569';
    ctx.font = '20px "Space Mono", monospace';
    ctx.fillText(footerSub, out.width / 2, footCenterY + 24);

    if (watermarkLine) {
      ctx.font = '17px "Space Mono", monospace';
      ctx.fillText(watermarkLine, out.width / 2, footCenterY + 54);
    }
  }

  ctx.textAlign = 'left';

  if (typeof studioOptions.drawStickers === 'function') {
    studioOptions.drawStickers(ctx, out.width, out.height);
  }
  return out;
}

export function buildFinalPrintCanvas(rawComposite, config, layoutOverride, studioOptions = {}) {
  const isStrip = Boolean(rawComposite?._stripData?.isStrip);
  const layout = layoutOverride || (isStrip ? 'strip-xp' : config.printLayout || 'xp-viewer');
  const isPro = Boolean(studioOptions.isPro);
  const hideWatermark = isPro && Boolean(studioOptions.hideWatermark);
  const showDate = studioOptions.showDate !== false;

  const customTitle = isPro && studioOptions.customTitle ? studioOptions.customTitle.trim() : '';
  const customSubtitle =
    isPro && studioOptions.customSubtitle ? studioOptions.customSubtitle.trim() : '';

  const nowStr = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const footerTitle = customTitle || BRAND_INFO.brandName.toUpperCase();
  const footerSub = customSubtitle || BRAND_INFO.eventSubtitle;
  const wmParts = [];
  if (!hideWatermark && config.showWatermark !== false) wmParts.push(BRAND_INFO.watermarkText);
  if (showDate) wmParts.push(nowStr);
  const watermarkLine = wmParts.join(' • ');

  if (isStrip) {
    return buildPhotoStripCanvas(
      rawComposite._stripData,
      layout.startsWith('strip-') ? layout : 'strip-xp',
      footerTitle,
      footerSub,
      watermarkLine,
      studioOptions
    );
  }

  const out = document.createElement('canvas');
  let ctx;

  if (layout === 'borderless') {
    out.width = rawComposite.width;
    out.height = rawComposite.height;
    ctx = out.getContext('2d');
    ctx.drawImage(rawComposite, 0, 0);

    if (customTitle) {
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(24, 24, Math.min(out.width - 48, customTitle.length * 14 + 34), 38);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 20px "Space Mono", monospace';
      ctx.fillText(customTitle, 38, 49);
    }

    if (watermarkLine) {
      ctx.font = 'bold 16px "Space Mono", monospace';
      const wmW = ctx.measureText(watermarkLine).width + 28;
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(24, out.height - 54, wmW, 32);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(watermarkLine, 38, out.height - 33);
    }
  } else if (layout === 'polaroid-4r') {
    out.width = 1800;
    out.height = 1200;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'cream-paper');

    const padX = 72;
    const padTop = 64;
    const imgW = out.width - padX * 2;
    const imgH = 925;

    ctx.fillStyle = '#111111';
    ctx.fillRect(padX - 4, padTop - 4, imgW + 8, imgH + 8);
    drawCover(ctx, rawComposite, padX, padTop, imgW, imgH);

    const darkBg = ['midnight-dark', 'starry-night', 'retro-grid', 'dark-chrome'].includes(
      studioOptions.bgPatternId
    );
    ctx.fillStyle = darkBg ? '#f8fafc' : '#151922';
    ctx.font = 'bold 42px "Space Mono", monospace';
    ctx.fillText(footerTitle, padX, 1085);

    ctx.fillStyle = darkBg ? '#cbd5e1' : '#576070';
    ctx.font = '24px "Space Mono", monospace';
    ctx.fillText(footerSub, padX, 1130);

    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillText(watermarkLine, out.width - padX, 1130);
      ctx.textAlign = 'left';
    }
  } else if (layout === 'coquette-ribbon') {
    out.width = 1600;
    out.height = 1120;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'gingham-pink');

    const mx = 74;
    const my = 62;
    const cw = out.width - mx * 2;
    const ch = out.height - my * 2;

    ctx.save();
    ctx.shadowColor = 'rgba(157, 23, 77, 0.25)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#fff9fb';
    ctx.fillRect(mx, my, cw, ch);
    ctx.restore();

    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 4;
    ctx.strokeRect(mx + 14, my + 14, cw - 28, ch - 28);
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 2;
    ctx.strokeRect(mx + 24, my + 24, cw - 48, ch - 48);
    ctx.setLineDash([]);

    const imgX = mx + 52;
    const imgY = my + 56;
    const imgW = cw - 104;
    const imgH = ch - 196;
    drawCover(ctx, rawComposite, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#fbcfe8';
    ctx.lineWidth = 6;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    drawMiniCornerBow(ctx, imgX + 8, imgY + 8, 1.35, '#f472b6');
    drawMiniCornerBow(ctx, imgX + imgW - 8, imgY + 8, 1.35, '#f472b6');

    ctx.fillStyle = '#9d174d';
    ctx.font = 'italic bold 38px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`♡  ${footerTitle}  ♡`, out.width / 2, my + ch - 82);

    ctx.fillStyle = '#be185d';
    ctx.font = '20px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, out.width / 2, my + ch - 42);
    ctx.textAlign = 'left';
  } else if (layout === 'film-35mm') {
    out.width = 1600;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#121212';
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.fillStyle = '#f8fafc';
    for (let sx = 34; sx < out.width - 34; sx += 76) {
      ctx.fillRect(sx, 26, 42, 54);
      ctx.fillRect(sx, out.height - 80, 42, 54);
    }

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px "Space Mono", monospace';
    ctx.fillText(`◀ 35A  KANDRA PORTRA 400  •  ${footerTitle}`, 44, 114);
    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillText(watermarkLine, out.width - 44, out.height - 96);
      ctx.textAlign = 'left';
    }

    const imgX = 48;
    const imgY = 132;
    const imgW = out.width - 96;
    const imgH = out.height - 262;
    drawCover(ctx, rawComposite, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 3;
    ctx.strokeRect(imgX, imgY, imgW, imgH);
  } else if (layout === 'y2k-chrome') {
    out.width = 1600;
    out.height = 1100;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'pastel-aura');

    const pad = 68;
    const cw = out.width - pad * 2;
    const ch = out.height - pad * 2;

    const metal = ctx.createLinearGradient(pad, pad, pad + cw, pad + ch);
    metal.addColorStop(0, '#f8fafc');
    metal.addColorStop(0.35, '#94a3b8');
    metal.addColorStop(0.65, '#e2e8f0');
    metal.addColorStop(1, '#475569');
    ctx.fillStyle = metal;
    ctx.fillRect(pad, pad, cw, ch);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(pad, pad, cw, ch);

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(pad + 18, pad + 18, cw - 36, 48);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.fillText(`✦ ${footerTitle} // Y2K.RAW`, pad + 34, pad + 50);

    const imgX = pad + 26;
    const imgY = pad + 82;
    const imgW = cw - 52;
    const imgH = ch - 178;
    drawCover(ctx, rawComposite, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    const bx = pad + cw - 190;
    const by = pad + ch - 72;
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < 24; i += 1) {
      const bw = i % 3 === 0 ? 5 : 2;
      ctx.fillRect(bx + i * 7, by, bw, 46);
    }

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px "Space Mono", monospace';
    ctx.fillText(footerSub, imgX, pad + ch - 46);
    if (watermarkLine) {
      ctx.font = '17px "Space Mono", monospace';
      ctx.fillText(watermarkLine, imgX, pad + ch - 20);
    }
  } else if (layout === 'pixel-arcade') {
    out.width = 1600;
    out.height = 1100;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'retro-grid');

    const pad = 64;
    const cw = out.width - pad * 2;
    const ch = out.height - pad * 2;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(pad, pad, cw, ch);

    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 6;
    ctx.strokeRect(pad + 6, pad + 6, cw - 12, ch - 12);
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 3;
    ctx.strokeRect(pad + 18, pad + 18, cw - 36, ch - 36);

    ctx.fillStyle = '#a7f432';
    ctx.font = 'bold 26px "Space Mono", monospace';
    ctx.fillText(`1UP  ${footerTitle}`, pad + 38, pad + 62);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f472b6';
    ctx.fillText('HI-SCORE 999999', pad + cw - 38, pad + 62);
    ctx.textAlign = 'left';

    const imgX = pad + 36;
    const imgY = pad + 84;
    const imgW = cw - 72;
    const imgH = ch - 168;
    drawCover(ctx, rawComposite, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 19px "Space Mono", monospace';
    ctx.fillText('PRESS START TO REMEMBER', imgX, pad + ch - 34);
    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#a7f432';
      ctx.fillText(watermarkLine, imgX + imgW, pad + ch - 34);
      ctx.textAlign = 'left';
    }
  } else if (layout === 'magazine-cover') {
    out.width = 1400;
    out.height = 1750;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'midnight-dark');

    drawCover(ctx, rawComposite, 0, 0, out.width, out.height);

    const topGrad = ctx.createLinearGradient(0, 0, 0, 380);
    topGrad.addColorStop(0, 'rgba(0,0,0,0.62)');
    topGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, out.width, 380);

    const botGrad = ctx.createLinearGradient(0, out.height - 340, 0, out.height);
    botGrad.addColorStop(0, 'rgba(0,0,0,0)');
    botGrad.addColorStop(1, 'rgba(0,0,0,0.74)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, out.height - 340, out.width, 340);

    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 10;
    ctx.strokeRect(26, 26, out.width - 52, out.height - 52);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 148px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(footerTitle.slice(0, 12), out.width / 2, 195);

    ctx.font = 'bold 26px "Space Mono", monospace';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('EXCLUSIVE PHOTOBOOTH EDITION', out.width / 2, 246);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(footerSub.slice(0, 34), 64, out.height - 122);

    if (watermarkLine) {
      ctx.font = 'bold 22px "Space Mono", monospace';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(watermarkLine, 64, out.height - 72);
    }
  } else {
    out.width = 1500;
    out.height = 1000;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'bliss-xp');

    const wx = 70;
    const wy = 56;
    const ww = out.width - 140;
    const wh = out.height - 112;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#ece9d8';
    ctx.fillRect(wx, wy, ww, wh);
    ctx.restore();

    ctx.strokeStyle = '#003c9d';
    ctx.lineWidth = 4;
    ctx.strokeRect(wx, wy, ww, wh);

    const barGrad = ctx.createLinearGradient(wx, wy, wx + ww, wy);
    barGrad.addColorStop(0, '#0058e6');
    barGrad.addColorStop(1, '#2f83ff');
    ctx.fillStyle = barGrad;
    ctx.fillRect(wx + 4, wy + 4, ww - 8, 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Space Mono", monospace';
    const winTitle = customTitle
      ? `${customTitle} — Windows Picture Viewer`
      : 'kandra_studio.jpg — Windows Picture Viewer';
    ctx.fillText(winTitle, wx + 20, wy + 34);

    const imgX = wx + 18;
    const imgY = wy + 62;
    const imgW = ww - 36;
    const imgH = wh - 122;
    drawCover(ctx, rawComposite, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#4a4a4a';
    ctx.lineWidth = 2;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#20242c';
    ctx.font = 'bold 17px "Space Mono", monospace';
    ctx.fillText(footerSub, imgX, wy + wh - 22);
    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillText(watermarkLine, imgX + imgW, wy + wh - 22);
      ctx.textAlign = 'left';
    }
  }

  if (typeof studioOptions.drawStickers === 'function') {
    studioOptions.drawStickers(ctx, out.width, out.height);
  }

  return out;
}