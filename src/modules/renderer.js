import {
  getFilterById,
  renderFilteredViewport,
  drawRetroFrameChrome,
  drawCover
} from './filters.js';
import { BRAND_INFO } from './config.js';

function drawSourceInRect(ctx, source, x, y, w, h, mirror, brightnessBoost = 1) {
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
  remoteSource,
  width,
  height,
  mirrorLocal,
  brightnessBoost = 1,
  ldrActive = false,
  ldrLayout = 'split-h'
}) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d');

  if (!ldrActive || !remoteSource) {
    drawSourceInRect(ctx, localSource, 0, 0, width, height, mirrorLocal, brightnessBoost);
    return c;
  }

  if (ldrLayout === 'split-v') {
    const halfH = Math.floor(height / 2);
    drawSourceInRect(ctx, localSource, 0, 0, width, halfH, mirrorLocal, brightnessBoost);
    drawSourceInRect(ctx, remoteSource, 0, halfH, width, height - halfH, true, 1);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, halfH - 3, width, 6);
  } else if (ldrLayout === 'pip') {
    drawSourceInRect(ctx, localSource, 0, 0, width, height, mirrorLocal, brightnessBoost);
    const pw = Math.round(width * 0.34);
    const ph = Math.round(height * 0.38);
    const px = width - pw - 24;
    const py = 24;

    ctx.fillStyle = '#c8c8c8';
    ctx.fillRect(px - 6, py - 24, pw + 12, ph + 30);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(px - 4, py - 22, pw + 8, 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText('PARTNER_CAM.LIVE', px + 2, py - 8);
    drawSourceInRect(ctx, remoteSource, px, py, pw, ph, true, 1);
  } else {
    const halfW = Math.floor(width / 2);
    drawSourceInRect(ctx, localSource, 0, 0, halfW, height, mirrorLocal, brightnessBoost);
    drawSourceInRect(ctx, remoteSource, halfW, 0, width - halfW, height, true, 1);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(halfW - 3, 0, 6, height);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(16, 16, 178, 26);
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 16, 178, 26);
  ctx.fillStyle = '#5eead4';
  ctx.font = 'bold 12px "Space Mono", monospace';
  ctx.fillText('LDR DUO • CONNECTED', 26, 33);

  return c;
}

function drawWaitingPlaceholder(ctx, ix, iy, iw, ih, frameIndex, filterName) {
  ctx.save();
  ctx.fillStyle = 'rgba(245, 240, 224, 0.72)';
  ctx.fillRect(ix, iy, iw, ih);

  ctx.strokeStyle = 'rgba(110, 120, 130, 0.25)';
  ctx.lineWidth = 1;
  const step = 18;
  for (let gx = ix; gx < ix + iw; gx += step) {
    ctx.beginPath();
    ctx.moveTo(gx, iy);
    ctx.lineTo(gx, iy + ih);
    ctx.stroke();
  }
  for (let gy = iy; gy < iy + ih; gy += step) {
    ctx.beginPath();
    ctx.moveTo(ix, gy);
    ctx.lineTo(ix + iw, gy);
    ctx.stroke();
  }

  ctx.fillStyle = '#1c2430';
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`FRAME #${frameIndex + 1} • LOCKED`, ix + iw / 2, iy + ih / 2 - 10);
  ctx.font = '12px "Space Mono", monospace';
  ctx.fillStyle = '#3f4a5a';
  ctx.fillText(filterName, ix + iw / 2, iy + ih / 2 + 12);
  ctx.restore();
}

export function renderStage(ctx, state) {
  const {
    width: W,
    height: H,
    liveSourceCanvas,
    backgroundCanvas,
    frames,
    activeFrame,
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

  frames.forEach((frame, idx) => {
    const filter = getFilterById(frame.filterId);
    const isCurrentlyShooting = phase === 'FRAME_COUNTDOWN' && idx === shootingFrameIdx;

    ctx.save();
    ctx.translate(frame.x, frame.y);
    ctx.rotate(frame.angle);

    const { ix, iy, iw, ih } = drawRetroFrameChrome(ctx, frame.width, frame.height, filter, {
      isShooting: isCurrentlyShooting,
      indexLabel: `#${idx + 1}`
    });

    if (frame.snapshotCanvas) {
      ctx.drawImage(frame.snapshotCanvas, ix, iy, iw, ih);
    } else if (isCurrentlyShooting && liveSourceCanvas) {
      renderFilteredViewport(ctx, liveSourceCanvas, ix, iy, iw, ih, filter, timeSec);
    } else {
      drawWaitingPlaceholder(ctx, ix, iy, iw, ih, idx, filter.name);
    }

    ctx.restore();
  });

  if (activeFrame && liveSourceCanvas) {
    const filter = getFilterById(activeFrame.filterId);
    ctx.save();
    ctx.translate(activeFrame.x, activeFrame.y);
    ctx.rotate(activeFrame.angle);

    const { ix, iy, iw, ih } = drawRetroFrameChrome(
      ctx,
      activeFrame.width,
      activeFrame.height,
      filter,
      {
        isActive: true,
        lockProgress: holdProgress,
        indexLabel: 'NEW'
      }
    );

    renderFilteredViewport(ctx, liveSourceCanvas, ix, iy, iw, ih, filter, timeSec);

    if (holdProgress > 0.08) {
      ctx.fillStyle = 'rgba(10, 14, 22, 0.78)';
      ctx.fillRect(ix + iw / 2 - 86, iy + ih - 32, 172, 24);
      ctx.fillStyle = '#a7f432';
      ctx.font = 'bold 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`HOLD STEADY ${Math.round(holdProgress * 100)}%`, ix + iw / 2, iy + ih - 20);
      ctx.textAlign = 'left';
    }

    ctx.restore();
  }

  if (mappedHands && mappedHands.length > 0 && phase !== 'FRAME_COUNTDOWN') {
    ctx.save();
    const keyTips = [4, 8, 12, 16, 20];
    mappedHands.forEach((hand) => {
      // Garis penghubung halus antara ujung ibu jari (#4) & telunjuk (#8)
      const thumb = hand[4];
      const index = hand[8];
      ctx.strokeStyle = activeFrame ? 'rgba(167, 244, 50, 0.7)' : 'rgba(255, 255, 255, 0.35)';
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
    ctx.fillStyle = 'rgba(12, 16, 24, 0.78)';
    ctx.beginPath();
    ctx.arc(W / 2, badgeY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 46px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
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
    ctx.save();
    ctx.translate(frame.x, frame.y);
    ctx.rotate(frame.angle);

    const { ix, iy, iw, ih } = drawRetroFrameChrome(ctx, frame.width, frame.height, filter, {
      indexLabel: `#${idx + 1}`
    });

    if (frame.snapshotCanvas) {
      ctx.drawImage(frame.snapshotCanvas, ix, iy, iw, ih);
    }
    ctx.restore();
  });

  return out;
}

export function buildFinalPrintCanvas(rawComposite, config, layoutOverride) {
  const layout = layoutOverride || config.printLayout;
  const nowStr = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  if (layout === 'borderless') {
    const out = document.createElement('canvas');
    out.width = rawComposite.width;
    out.height = rawComposite.height;
    const ctx = out.getContext('2d');
    ctx.drawImage(rawComposite, 0, 0);

    if (config.showWatermark) {
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(24, out.height - 54, 380, 32);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px "Space Mono", monospace';
      ctx.fillText(`${BRAND_INFO.watermarkText} • ${nowStr}`, 36, out.height - 33);
    }
    return out;
  }

  if (layout === 'polaroid-4r') {
    const out = document.createElement('canvas');
    out.width = 1800;
    out.height = 1200;
    const ctx = out.getContext('2d');

    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(0, 0, out.width, out.height);

    const padX = 72;
    const padTop = 64;
    const imgW = out.width - padX * 2;
    const imgH = 930;

    ctx.fillStyle = '#111';
    ctx.fillRect(padX - 4, padTop - 4, imgW + 8, imgH + 8);
    drawCover(ctx, rawComposite, padX, padTop, imgW, imgH);

    ctx.fillStyle = '#151922';
    ctx.font = 'bold 42px "Space Mono", monospace';
    ctx.fillText(BRAND_INFO.brandName.toUpperCase(), padX, 1085);

    ctx.fillStyle = '#576070';
    ctx.font = '24px "Space Mono", monospace';
    ctx.fillText(BRAND_INFO.eventSubtitle, padX, 1130);

    if (config.showWatermark) {
      ctx.textAlign = 'right';
      ctx.fillText(`${BRAND_INFO.watermarkText} • ${nowStr}`, out.width - padX, 1130);
      ctx.textAlign = 'left';
    }
    return out;
  }

  const out = document.createElement('canvas');
  out.width = 1500;
  out.height = 1000;
  const ctx = out.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, out.height);
  bg.addColorStop(0, '#3e8ed0');
  bg.addColorStop(0.58, '#87c5eb');
  bg.addColorStop(0.6, '#4f9c3e');
  bg.addColorStop(1, '#2c6b26');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, out.width, out.height);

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
  ctx.fillText('kandra_studio.jpg — Windows Picture Viewer', wx + 20, wy + 34);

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
  ctx.fillText(BRAND_INFO.eventSubtitle, imgX, wy + wh - 22);
  ctx.textAlign = 'right';
  const rightMeta = config.showWatermark ? `${BRAND_INFO.watermarkText} • ${nowStr}` : nowStr;
  ctx.fillText(rightMeta, imgX + imgW, wy + wh - 22);
  ctx.textAlign = 'left';

  return out;
}