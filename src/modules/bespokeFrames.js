import { drawCover } from './filters.js';
import { recordFrameSlot, resetRecordedSlots } from './frameSlotEngine.js';

export function getPhotoAt(photos, idx, strictSlots = false) {
  if (!Array.isArray(photos) || photos.length === 0) return null;
  if (strictSlots) return photos[idx] || null;
  if (idx < photos.length) return photos[idx] || null;
  const nonNull = photos.filter(Boolean);
  if (nonNull.length === 0) return null;
  return nonNull[idx % nonNull.length];
}

export function traceWavyCloudRect(ctx, x, y, w, h, amp = 9, lobesX = 5, lobesY = 6) {
  ctx.beginPath();
  ctx.moveTo(x, y);

  // Top edge
  for (let i = 0; i < lobesX; i += 1) {
    const x0 = x + (w * i) / lobesX;
    const x1 = x + (w * (i + 1)) / lobesX;
    const mid = (x0 + x1) * 0.5;
    const dir = i % 2 === 0 ? -amp : amp * 0.45;
    ctx.quadraticCurveTo(mid, y + dir, x1, y);
  }
  // Right edge
  for (let i = 0; i < lobesY; i += 1) {
    const y0 = y + (h * i) / lobesY;
    const y1 = y + (h * (i + 1)) / lobesY;
    const mid = (y0 + y1) * 0.5;
    const dir = i % 2 === 0 ? amp : -amp * 0.45;
    ctx.quadraticCurveTo(x + w + dir, mid, x + w, y1);
  }
  // Bottom edge
  for (let i = lobesX; i > 0; i -= 1) {
    const x0 = x + (w * i) / lobesX;
    const x1 = x + (w * (i - 1)) / lobesX;
    const mid = (x0 + x1) * 0.5;
    const dir = i % 2 === 1 ? amp : -amp * 0.45;
    ctx.quadraticCurveTo(mid, y + h + dir, x1, y + h);
  }
  // Left edge
  for (let i = lobesY; i > 0; i -= 1) {
    const y0 = y + (h * i) / lobesY;
    const y1 = y + (h * (i - 1)) / lobesY;
    const mid = (y0 + y1) * 0.5;
    const dir = i % 2 === 1 ? -amp : amp * 0.45;
    ctx.quadraticCurveTo(x + dir, mid, x, y1);
  }
  ctx.closePath();
}

export function traceTicketCornerRect(ctx, x, y, w, h, cut = 14) {
  ctx.beginPath();
  ctx.moveTo(x + cut, y);
  ctx.lineTo(x + w - cut, y);
  ctx.arc(x + w, y, cut, Math.PI, Math.PI * 0.5, true);
  ctx.lineTo(x + w, y + h - cut);
  ctx.arc(x + w, y + h, cut, -Math.PI * 0.5, Math.PI, true);
  ctx.lineTo(x + cut, y + h);
  ctx.arc(x, y + h, cut, 0, -Math.PI * 0.5, true);
  ctx.lineTo(x, y + cut);
  ctx.arc(x, y, cut, Math.PI * 0.5, 0, true);
  ctx.closePath();
}

export function drawScallopedLaceRect(ctx, x, y, w, h, color = '#efe4c8', loopR = 11) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(x, y, w, h);

  const step = loopR * 1.75;
  for (let px = x + step * 0.5; px <= x + w - step * 0.4; px += step) {
    ctx.beginPath();
    ctx.arc(px, y, loopR, Math.PI, 0, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px, y + h, loopR, 0, Math.PI, false);
    ctx.stroke();
  }
  for (let py = y + step * 0.5; py <= y + h - step * 0.4; py += step) {
    ctx.beginPath();
    ctx.arc(x, py, loopR, Math.PI * 0.5, Math.PI * 1.5, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w, py, loopR, -Math.PI * 0.5, Math.PI * 0.5, false);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDelicateBow(ctx, cx, cy, scale = 1, color = '#efe4c8', stroke = '#1e293b') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-18, -14, -22, 10, 0, 2);
  ctx.bezierCurveTo(22, 10, 18, -14, 0, 0);
  ctx.moveTo(0, 2);
  ctx.lineTo(-10, 18);
  ctx.moveTo(0, 2);
  ctx.lineTo(10, 18);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 1, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = stroke;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawQrMatrix(ctx, x, y, size, color = '#111827') {
  ctx.save();
  ctx.fillStyle = color;
  const cells = 7;
  const cs = size / cells;
  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const isCorner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      if (isCorner || ((r * 7 + c * 11 + r * c) % 3 === 0)) {
        ctx.fillRect(x + c * cs, y + r * cs, cs - 0.8, cs - 0.8);
      }
    }
  }
  ctx.restore();
}

export function drawEightPointStar(ctx, cx, cy, outerR, color = '#ffffff') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? outerR : outerR * 0.28;
    const px = cx + Math.cos(angle) * r;
    const py = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawClippedPhoto(ctx, photo, x, y, w, h, shapeFn, filterStr = null, zoomCrop = 1, slotMeta = null) {
  if (ctx && ctx.canvas) {
    recordFrameSlot(ctx.canvas, {
      x,
      y,
      w,
      h,
      radius: slotMeta?.radius || 0,
      shape: slotMeta?.shape || 'rect',
      wavyAmp: slotMeta?.wavyAmp || 12,
      wavyLobesX: slotMeta?.wavyLobesX || 5,
      wavyLobesY: slotMeta?.wavyLobesY || 6,
      slotFilter: filterStr || null
    });
  }
  ctx.save();
  shapeFn();
  ctx.clip();
  if (filterStr) ctx.filter = filterStr;
  if (photo) {
    if (zoomCrop > 1.01) {
      const sw = photo.width / zoomCrop;
      const sh = photo.height / zoomCrop;
      const sx = (photo.width - sw) * 0.5;
      const sy = (photo.height - sh) * 0.42;
      const tmp = document.createElement('canvas');
      tmp.width = Math.max(40, Math.round(w));
      tmp.height = Math.max(40, Math.round(h));
      tmp.getContext('2d').drawImage(photo, sx, sy, sw, sh, 0, 0, tmp.width, tmp.height);
      ctx.drawImage(tmp, x, y, w, h);
    } else {
      drawCover(ctx, photo, x, y, w, h);
    }
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x - 28, y - 28, w + 56, h + 56);
  }
  ctx.filter = 'none';
  ctx.restore();
}

function drawSlotByShape(ctx, photo, x, y, w, h, radius = 0, borderCol = null, borderW = 3, filterStr = null) {
  drawClippedPhoto(
    ctx,
    photo,
    x,
    y,
    w,
    h,
    () => {
      ctx.beginPath();
      if (radius > 0) ctx.roundRect(x, y, w, h, radius);
      else ctx.rect(x, y, w, h);
    },
    filterStr,
    1,
    { radius, shape: 'rect' }
  );
  if (borderCol && borderW > 0) {
    ctx.save();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = borderW;
    ctx.beginPath();
    if (radius > 0) ctx.roundRect(x, y, w, h, radius);
    else ctx.rect(x, y, w, h);
    ctx.stroke();
    ctx.restore();
  }
}

export function drawBarcode(ctx, cx, y, w, h, color = '#111827') {
  ctx.save();
  ctx.fillStyle = color;
  let x = cx - w / 2;
  let i = 0;
  while (x < cx + w / 2 - 4) {
    const bw = i % 5 === 0 ? 6 : i % 3 === 0 ? 3.5 : 2;
    ctx.fillRect(x, y, bw, h);
    x += bw + (i % 2 === 0 ? 3.5 : 5);
    i += 1;
  }
  ctx.restore();
}

// 1. KORAN EDISI KHUSUS (Ref #1: Photolookup Semarang Newspaper Editorial)
export function renderNewspaperEditorial(out, { photos, isStrip, cols = 1, rows = 2, title, sub, watermark, strictSlots = false }) {
  out.width = 1200;
  out.height = 1600;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#f5f2ea';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.fillStyle = 'rgba(120, 95, 65, 0.06)';
  for (let i = 0; i < 220; i += 1) {
    ctx.fillRect((i * 197) % out.width, (i * 313) % out.height, 4, 2);
  }

  const m = 48;
  const cw = out.width - m * 2;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 4;
  ctx.strokeRect(m, m, cw, out.height - m * 2);

  // Top Masthead Bar
  ctx.fillStyle = '#18181b';
  ctx.fillRect(m + 14, m + 16, 86, 48);
  ctx.fillStyle = '#f5f2ea';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KDR', m + 57, m + 48);

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('BREAKING', m + 112, m + 34);
  ctx.fillText('NEWS', m + 112, m + 54);

  ctx.font = 'italic bold 36px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Kandra Gazette', out.width / 2, m + 48);

  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('SPECIAL ISSUE', out.width - m - 110, m + 36);
  ctx.fillText('EDITION NO. 01', out.width - m - 110, m + 56);
  ctx.fillRect(out.width - m - 92, m + 16, 78, 48);
  ctx.fillStyle = '#f5f2ea';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText('2026', out.width - m - 53, m + 46);

  // Subhead strip
  ctx.fillStyle = '#18181b';
  ctx.fillRect(m + 14, m + 74, cw - 28, 3);
  ctx.fillRect(m + 14, m + 104, cw - 28, 2);
  ctx.font = 'bold 13px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(sub.slice(0, 26).toUpperCase(), m + 18, m + 94);
  ctx.textAlign = 'right';
  ctx.fillText('ARCHIVAL STUDIO PRINT', out.width - m - 18, m + 94);

  // Giant Slab Headline (auto-scaled so full studio name never clips)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#141414';
  const headline = (title || 'KANDRA STUDIO').slice(0, 18).toUpperCase();
  let headSize = 104;
  ctx.font = `900 ${headSize}px "Bahnschrift", Georgia, serif`;
  while (headSize > 56 && ctx.measureText(headline).width > cw - 84) {
    headSize -= 4;
    ctx.font = `900 ${headSize}px "Bahnschrift", Georgia, serif`;
  }
  ctx.fillText(headline, out.width / 2, m + 204);

  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.fillText('THE HEARTBEAT OF RETRO MEMORIES & TIMELESS STUDIO FRAMES', out.width / 2, m + 230);

  // HERO PHOTO (Top Giant Window)
  const hx = m + 38;
  const hy = m + 250;
  const hw = cw - 76;
  const hh = 685;
  drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), hx, hy, hw, hh, 0, '#18181b', 3, 'contrast(1.06) saturate(0.95)');

  // Dark Ticker Strip below Hero
  ctx.fillStyle = '#141414';
  ctx.fillRect(hx, hy + hh, hw, 34);
  ctx.fillStyle = '#f5f2ea';
  ctx.font = 'bold 13px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('↘  VOL. I  •  FRONT PAGE MOMENT', hx + 12, hy + hh + 22);
  ctx.textAlign = 'right';
  ctx.fillText(watermark || 'KANDRA STUDIO XP', hx + hw - 12, hy + hh + 22, hw * 0.56);

  // Lower Editorial Columns + Inset Photo(s)
  const lowY = hy + hh + 56;
  const lowH = out.height - m - lowY - 22;

  // Left Column: Article Lines + Etched Landmark Sketch Card
  const lx = hx;
  const lw = 290;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#18181b';
  ctx.font = 'italic bold 16px Georgia, serif';
  ctx.fillText('Retro Capture Report:', lx, lowY + 14);
  ctx.fillStyle = 'rgba(24,24,27,0.6)';
  for (let r = 0; r < 5; r += 1) {
    ctx.fillRect(lx, lowY + 26 + r * 14, lw - (r % 2) * 32, 5);
  }
  const skY = lowY + 106;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(lx, skY, lw, 165);
  ctx.fillStyle = '#e7e2d5';
  ctx.fillRect(lx + 4, skY + 4, lw - 8, 157);
  // Stylized etched pavilion silhouette inside box
  ctx.fillStyle = '#3f3f46';
  ctx.fillRect(lx + 40, skY + 95, lw - 80, 56);
  ctx.beginPath();
  ctx.moveTo(lx + 75, skY + 95);
  ctx.lineTo(lx + lw / 2, skY + 48);
  ctx.lineTo(lx + lw - 75, skY + 95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(lx + 18, skY + 14, 152, 34);
  ctx.strokeRect(lx + 18, skY + 14, 152, 34);
  ctx.fillStyle = '#141414';
  ctx.font = 'italic bold 22px Georgia, serif';
  ctx.fillText('Kota Lama', lx + 28, skY + 38);

  // Center Inset Secondary Photo(s)
  const cx = lx + lw + 22;
  const cwMid = 408;
  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FEATURED SNAPSHOT', cx + cwMid / 2, lowY + 16);
  ctx.fillRect(cx, lowY + 26, cwMid, 3);

  const midH = Math.min(308, lowH - 122);
  const stripTarget = Math.max(1, (cols || 1) * (rows || 2));
  if (isStrip && stripTarget >= 3) {
    const subW = (cwMid - 12) / 2;
    drawSlotByShape(ctx, getPhotoAt(photos, 1, strictSlots), cx, lowY + 38, subW, midH, 0, '#18181b', 2.5, 'contrast(1.06)');
    drawSlotByShape(ctx, getPhotoAt(photos, 2, strictSlots), cx + subW + 12, lowY + 38, subW, midH, 0, '#18181b', 2.5, 'contrast(1.06)');
  } else {
    drawClippedPhoto(
      ctx,
      getPhotoAt(photos, 1, strictSlots),
      cx,
      lowY + 38,
      cwMid,
      midH,
      () => {
        ctx.beginPath();
        ctx.rect(cx, lowY + 38, cwMid, midH);
      },
      'contrast(1.08)',
      isStrip || strictSlots || photos.length >= 2 ? 1 : 1.45,
      { radius: 0, shape: 'rect' }
    );
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(cx, lowY + 38, cwMid, midH);
  }

  ctx.fillStyle = '#141414';
  ctx.fillRect(cx, lowY + 38 + midH + 8, cwMid, 24);
  ctx.fillStyle = '#f5f2ea';
  ctx.font = 'bold 12px "Space Mono", monospace';
  ctx.fillText('SPECIAL EDITION · KANDRA GAZETTE', cx + cwMid / 2, lowY + 38 + midH + 25);

  // Subtle bottom editorial footer rule so left/center/right columns sit neatly above frame edge
  ctx.fillStyle = '#18181b';
  ctx.fillRect(hx, out.height - m - 36, hw, 2);
  ctx.font = 'bold 11px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('ARCHIVAL STUDIO EDITION · @KANDRASTUDIO.XP', hx, out.height - m - 16);
  ctx.textAlign = 'right';
  ctx.fillText('VOL. 2026 // PHOTOBOOTH ARCHIVE', hx + hw, out.height - m - 16);

  // Right Column: Ad Box + Year Stamp 2026 + Twin Seal
  const rx = cx + cwMid + 22;
  const rw = hx + hw - rx;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 2;
  ctx.strokeRect(rx, lowY + 4, rw, 152);
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px "Space Mono", monospace';
  ctx.fillStyle = '#141414';
  ctx.fillText('SPACE FOR MEMORIES', rx + rw / 2, lowY + 27, rw - 16);
  ctx.strokeRect(rx + 14, lowY + 38, rw - 28, 102);
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText('KEEP THIS PRINT', rx + rw / 2, lowY + 76, rw - 40);
  ctx.font = 'bold 24px "Space Mono", monospace';
  ctx.fillText('100% REAL', rx + rw / 2, lowY + 114, rw - 40);

  ctx.textAlign = 'left';
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.fillText('ABOUT STUDIO', rx, lowY + 186);
  ctx.font = '900 72px Georgia, serif';
  ctx.fillText('2026.', rx, lowY + 258);

  // Twin circular badge bottom-right
  ctx.fillStyle = '#141414';
  ctx.beginPath();
  ctx.arc(rx + 46, lowY + 310, 26, 0, Math.PI * 2);
  ctx.arc(rx + 84, lowY + 310, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f5f2ea';
  ctx.font = 'bold 18px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('K', rx + 46, lowY + 316);
  ctx.fillText('S', rx + 84, lowY + 316);
  ctx.textAlign = 'left';
}

// 2. EMERALD & LACE WEDDING (Ref #2: Alvin & Intan emerald green/burgundy scalloped lace & corner bows)
export function renderWeddingLace(out, { photos, isStrip, cols = 2, rows = 2, title, sub, watermark, strictSlots = false }) {
  const cCount = isStrip ? Math.max(1, cols * rows) : 1;
  out.width = isStrip && cols === 1 ? 820 : 1280;
  out.height = isStrip && cols === 1 ? 1860 : 1580;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#1a3528';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle vertical heritage stripe texture
  ctx.fillStyle = 'rgba(255,255,255,0.025)';
  for (let x = 0; x < out.width; x += 28) ctx.fillRect(x, 0, 12, out.height);

  ctx.strokeStyle = 'rgba(239, 228, 200, 0.36)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, out.width - 48, out.height - 48);

  ctx.fillStyle = '#efe4c8';
  ctx.textAlign = 'center';
  ctx.font = 'bold 18px "Space Mono", monospace';
  ctx.fillText('THE MEMORIES OF', out.width / 2, 78);
  ctx.font = 'italic bold 58px Georgia, serif';
  ctx.fillText(title.slice(0, 18), out.width / 2, 142);
  ctx.font = '18px "Space Mono", monospace';
  ctx.fillStyle = '#d6c7a5';
  ctx.fillText(sub.slice(0, 30), out.width / 2, 178);

  const startY = 218;
  const footH = 156;
  const padX = isStrip && cols === 1 ? 92 : 96;
  const availH = out.height - startY - footH;
  const availW = out.width - padX * 2;

  if (!isStrip || cCount === 1) {
    const pw = availW;
    const ph = availH - 20;
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), padX, startY, pw, ph, 6);
    drawScallopedLaceRect(ctx, padX - 8, startY - 8, pw + 16, ph + 16, '#efe4c8', 12);
    drawDelicateBow(ctx, padX, startY, 1.35, '#efe4c8', '#1a3528');
    drawDelicateBow(ctx, padX + pw, startY, 1.35, '#efe4c8', '#1a3528');
    drawDelicateBow(ctx, padX, startY + ph, 1.35, '#efe4c8', '#1a3528');
    drawDelicateBow(ctx, padX + pw, startY + ph, 1.35, '#efe4c8', '#1a3528');
  } else {
    const gCols = cols === 1 ? 1 : Math.min(2, cols);
    const gRows = Math.ceil(cCount / gCols);
    const gap = 38;
    const sw = (availW - gap * (gCols - 1)) / gCols;
    const sh = (availH - gap * (gRows - 1)) / gRows;

    for (let i = 0; i < cCount; i += 1) {
      const c = i % gCols;
      const r = Math.floor(i / gCols);
      const sx = padX + c * (sw + gap);
      const sy = startY + r * (sh + gap);
      drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), sx, sy, sw, sh, 4);
      drawScallopedLaceRect(ctx, sx - 6, sy - 6, sw + 12, sh + 12, '#efe4c8', 8);
      drawDelicateBow(ctx, sx, sy, 0.95, '#efe4c8', '#1a3528');
      drawDelicateBow(ctx, sx + sw, sy, 0.95, '#efe4c8', '#1a3528');
    }
  }

  ctx.fillStyle = '#efe4c8';
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText(title, out.width / 2, out.height - 84);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '15px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO XP', out.width / 2, out.height - 44);
  ctx.textAlign = 'left';
}

// 3. WAVY AWAN & MASKOT (Ref #3: Rusty Rabbit creamy organic cloud masks + ink mascot doodles)
function drawInkBunnyPeek(ctx, cx, cy, scale = 1, flip = false) {
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-scale, scale);
  else ctx.scale(scale, scale);
  ctx.fillStyle = '#fff9f0';
  ctx.strokeStyle = '#3f2e21';
  ctx.lineWidth = 3;
  // Ears
  ctx.beginPath();
  ctx.ellipse(-10, -28, 7, 18, -0.18, 0, Math.PI * 2);
  ctx.ellipse(10, -28, 7, 18, 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Head
  ctx.beginPath();
  ctx.arc(0, -4, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Face
  ctx.fillStyle = '#3f2e21';
  ctx.beginPath();
  ctx.arc(-6, -6, 2.2, 0, Math.PI * 2);
  ctx.arc(6, -6, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -1, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function renderWavyMascot(out, { photos, isStrip, cols = 2, rows = 2, title, sub, watermark, strictSlots = false }) {
  out.width = 1260;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#f7ebd6';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle parchment border
  ctx.strokeStyle = '#6b4f3a';
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, out.width - 56, out.height - 56);

  ctx.fillStyle = '#3f2e21';
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 30px Georgia, serif';
  ctx.fillText('"Good Mood · Kandra Moments"', out.width / 2, 86);

  const count = isStrip ? Math.max(1, cols * rows) : 1;
  const padX = 88;
  const startY = 124;
  const availW = out.width - padX * 2;
  const availH = out.height - startY - 220;

  if (!isStrip || count === 1) {
    drawClippedPhoto(
      ctx,
      getPhotoAt(photos, 0, strictSlots),
      padX,
      startY,
      availW,
      availH,
      () => traceWavyCloudRect(ctx, padX, startY, availW, availH, 20, 6, 7),
      null,
      1,
      { shape: 'wavy', wavyAmp: 20, wavyLobesX: 6, wavyLobesY: 7 }
    );
    ctx.strokeStyle = '#3f2e21';
    ctx.lineWidth = 4;
    traceWavyCloudRect(ctx, padX, startY, availW, availH, 20, 6, 7);
    ctx.stroke();
    drawInkBunnyPeek(ctx, padX + 46, startY + 14, 1.4, false);
    drawInkBunnyPeek(ctx, padX + availW - 48, startY + availH - 10, 1.4, true);
  } else {
    const gCols = Math.min(2, cols === 1 ? 1 : cols);
    const gRows = Math.ceil(count / gCols);
    const gap = 32;
    const sw = (availW - gap * (gCols - 1)) / gCols;
    const sh = (availH - gap * (gRows - 1)) / gRows;

    for (let i = 0; i < count; i += 1) {
      const c = i % gCols;
      const r = Math.floor(i / gCols);
      const sx = padX + c * (sw + gap);
      const sy = startY + r * (sh + gap);
      drawClippedPhoto(
        ctx,
        getPhotoAt(photos, i, strictSlots),
        sx,
        sy,
        sw,
        sh,
        () => traceWavyCloudRect(ctx, sx, sy, sw, sh, 12, 4, 5),
        null,
        1,
        { shape: 'wavy', wavyAmp: 12, wavyLobesX: 4, wavyLobesY: 5 }
      );
      ctx.strokeStyle = '#3f2e21';
      ctx.lineWidth = 3.2;
      traceWavyCloudRect(ctx, sx, sy, sw, sh, 12, 4, 5);
      ctx.stroke();
      if (i % 2 === 0) drawInkBunnyPeek(ctx, sx + sw - 26, sy + 10, 1.05, true);
      else drawInkBunnyPeek(ctx, sx + 26, sy + sh - 8, 1.05, false);
    }
  }

  // Illustrated Teacup & Footer Badge
  const fy = out.height - 140;
  ctx.fillStyle = '#3f2e21';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText(title.slice(0, 18), out.width / 2, fy);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('Too good to share!', out.width / 2, fy + 38);
  ctx.font = '16px "Space Mono", monospace';
  ctx.fillStyle = '#6b4f3a';
  ctx.fillText(watermark || sub, out.width / 2, fy + 74);
  ctx.textAlign = 'left';
}

// 4. BOARDING PASS AIR (Ref #4 & #8: IDN -> ICN Detik Air / Garuda Boarding Pass + Tear Stub)
export function renderBoardingPass(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1220;
  out.height = 1720;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, out.width, out.height);

  // Outer card with rounded corners + side tear notches
  const mx = 26;
  const my = 26;
  const cw = out.width - mx * 2;
  const ch = out.height - my * 2;
  ctx.fillStyle = '#fafaf9';
  ctx.beginPath();
  ctx.roundRect(mx, my, cw, ch, 26);
  ctx.fill();

  // Top Airline Banner
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(mx, my, cw, ch, 26);
  ctx.clip();

  ctx.fillStyle = '#7f1d28';
  ctx.fillRect(mx, my, cw, 92);

  // Dashed vertical tear line for right passenger stub
  const stubX = out.width - mx - 300;
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 3;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(stubX, my + 92);
  ctx.lineTo(stubX, my + 430);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px "Space Mono", monospace';
  ctx.fillText('KANDRA AIR  ✈', mx + 36, my + 60);
  ctx.font = 'bold 26px "Space Mono", monospace';
  ctx.fillText('IDN ✈ ICN', stubX + 36, my + 60);

  // Giant Route Code
  ctx.fillStyle = '#090d16';
  ctx.font = '900 108px "Bahnschrift", sans-serif';
  ctx.fillText('IDN', mx + 44, my + 245);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 74px sans-serif';
  ctx.fillText('✈', mx + 265, my + 238);
  ctx.fillStyle = '#090d16';
  ctx.font = '900 108px "Bahnschrift", sans-serif';
  ctx.fillText('ICN', mx + 370, my + 245);

  // Left Barcode + Passenger info
  drawBarcode(ctx, mx + 135, my + 300, 170, 56, '#111827');
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.fillText('PASSENGER', mx + 250, my + 314);
  ctx.fillText('FLIGHT', mx + 390, my + 314);
  ctx.fillText('GATE / SEAT', mx + 520, my + 314);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText(title.slice(0, 10), mx + 250, my + 344);
  ctx.fillText('KDR 380', mx + 390, my + 344);
  ctx.fillText('15 / 18A', mx + 520, my + 344);

  // Right Stub: Flight + QR + Vertical Barcode
  ctx.fillStyle = '#64748b';
  ctx.font = 'bold 14px "Space Mono", monospace';
  ctx.fillText('DEPARTURE 10:15 AM', stubX + 26, my + 140);
  drawQrMatrix(ctx, stubX + 26, my + 165, 118, '#0f172a');
  ctx.save();
  ctx.translate(stubX + 225, my + 260);
  ctx.rotate(Math.PI / 2);
  drawBarcode(ctx, 0, -24, 240, 48, '#0f172a');
  ctx.restore();

  // Photo Slots Area
  const py = my + 432;
  const px = mx + 38;
  const pw = cw - 76;
  const ph = ch - 548;
  const count = isStrip ? Math.max(1, cols * rows) : 1;

  if (!isStrip || count === 1) {
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), px, py, pw, ph, 14, '#7f1d28', 4);
  } else {
    const gCols = cols === 1 ? 1 : Math.min(2, cols);
    const gRows = Math.ceil(count / gCols);
    const gap = 20;
    const sw = (pw - gap * (gCols - 1)) / gCols;
    const sh = (ph - gap * (gRows - 1)) / gRows;
    for (let i = 0; i < count; i += 1) {
      const c = i % gCols;
      const r = Math.floor(i / gCols);
      drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), px + c * (sw + gap), py + r * (sh + gap), sw, sh, 12, '#0f172a', 3);
    }
  }

  // Bottom Airline Metadata Strip
  ctx.fillStyle = '#7f1d28';
  ctx.fillRect(mx, my + ch - 92, cw, 92);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText('DESTINATION: MEMORIES', mx + 44, my + ch - 38);
  ctx.textAlign = 'right';
  ctx.fillText(watermark || 'BOARDING CONFIRMED', mx + cw - 44, my + ch - 38, cw * 0.46);
  ctx.textAlign = 'left';
  ctx.restore();
}

// 5. RED STRIPE AIRPLANE TICKET B&W (Ref #11: TOO AIRPLANE TICKET vibrant crimson side strip + BW photos)
export function renderAirplaneRedTicket(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 920;
  out.height = 1760;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#f3f1ec';
  ctx.fillRect(0, 0, out.width, out.height);

  // Crimson Right Vertical Band
  const bandW = 110;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(out.width - bandW, 0, bandW, out.height);
  ctx.save();
  ctx.translate(out.width - 38, 420);
  ctx.rotate(Math.PI / 2);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 42px "Bahnschrift", sans-serif';
  ctx.fillText('KANDRA AIRPLANE TICKET  ✈   BOARDING PASS', -340, 14);
  ctx.restore();

  // Top Header Left
  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 24px "Space Mono", monospace';
  ctx.fillText('FLIGHT AIR 380', 46, 86);
  ctx.font = '900 72px "Bahnschrift", sans-serif';
  ctx.fillText('INA ✈ LAX', 46, 174);
  ctx.font = 'bold 18px "Space Mono", monospace';
  ctx.fillStyle = '#dc2626';
  ctx.fillText(`PASSENGER: ${title.slice(0, 14)}   •   SEAT 19D`, 46, 214);

  // Monochrome Photo Frames
  const count = isStrip ? Math.max(1, cols * rows) : 1;
  const px = 46;
  const pw = out.width - bandW - px - 36;
  const py = 250;
  const ph = out.height - py - 190;

  if (!isStrip || count === 1) {
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), px, py, pw, ph, 6, '#18181b', 4, 'grayscale(1) contrast(1.18)');
  } else {
    const gap = 22;
    const sh = (ph - gap * (count - 1)) / count;
    for (let i = 0; i < count; i += 1) {
      drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), px, py + i * (sh + gap), pw, sh, 4, '#18181b', 3.5, 'grayscale(1) contrast(1.18)');
    }
  }

  // Tall Barcode Bottom
  drawBarcode(ctx, (out.width - bandW) / 2, out.height - 150, pw - 20, 72, '#18181b');
  ctx.fillStyle = '#52525b';
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(watermark || 'GATE CLOSES 25 MINUTES BEFORE DEPARTURE', (out.width - bandW) / 2, out.height - 40, pw);
  ctx.textAlign = 'left';
}

// 6. SCALLOPED VINTAGE THEATER TICKET (Ref #5 & #7 left: Theater Show maroon/cream ticket + stubs)
export function renderTheaterTicket(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 960;
  out.height = 1760;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Deep burgundy card with scalloped edges
  ctx.fillStyle = '#5b0e14';
  ctx.fillRect(0, 0, out.width, out.height);

  // Scalloped cream border notches along left & right
  ctx.fillStyle = '#f8efe2';
  const mx = 46;
  const my = 44;
  const cw = out.width - mx * 2;
  const ch = out.height - my * 2;
  traceTicketCornerRect(ctx, mx, my, cw, ch, 26);
  ctx.fill();

  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4;
  traceTicketCornerRect(ctx, mx + 14, my + 14, cw - 28, ch - 28, 18);
  ctx.stroke();

  // Header
  ctx.fillStyle = '#991b1b';
  ctx.textAlign = 'center';
  ctx.font = 'italic bold 48px Georgia, serif';
  ctx.fillText('Theater Show', out.width / 2, my + 86);

  // Row / Show / Time Table
  const ty = my + 112;
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(mx + 42, ty, cw - 84, 78);
  ctx.beginPath();
  ctx.moveTo(mx + 220, ty);
  ctx.lineTo(mx + 220, ty + 78);
  ctx.moveTo(mx + 400, ty);
  ctx.lineTo(mx + 400, ty + 78);
  ctx.moveTo(mx + 42, ty + 36);
  ctx.lineTo(mx + cw - 42, ty + 36);
  ctx.stroke();

  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.fillText('ROW', mx + 131, ty + 24);
  ctx.fillText('SHOW', mx + 310, ty + 24);
  ctx.fillText('SATURDAY NIGHT', mx + 640, ty + 24);
  ctx.font = 'bold 28px "Space Mono", monospace';
  ctx.fillText('B2', mx + 131, ty + 66);
  ctx.fillText('02', mx + 310, ty + 66);
  ctx.fillText('20:00', mx + 640, ty + 66);

  // Photo Slots
  const count = isStrip ? Math.max(1, cols * rows) : 1;
  const px = mx + 42;
  const pw = cw - 84;
  const py = ty + 100;
  const ph = ch - 384;

  if (!isStrip || count === 1) {
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), px, py, pw, ph, 10, '#7f1d1d', 4);
  } else {
    const gap = 18;
    const sh = (ph - gap * (count - 1)) / count;
    for (let i = 0; i < count; i += 1) {
      drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), px, py + i * (sh + gap), pw, sh, 8, '#7f1d1d', 3);
    }
  }

  // Bottom Tear Stub & Barcode
  const stubY = out.height - my - 148;
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(mx + 30, stubY);
  ctx.lineTo(out.width - mx - 30, stubY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SAVE THE BEST MOMENT • ${title.slice(0, 14)}`, out.width / 2, stubY + 34, cw - 72);
  drawBarcode(ctx, out.width / 2, stubY + 48, 340, 34, '#7f1d1d');
  ctx.font = '13.5px "Space Mono", monospace';
  ctx.fillText(watermark || 'ADMIT ONE • KANDRA STUDIO', out.width / 2, stubY + 106, cw - 84);
  ctx.textAlign = 'left';
}

// 7. LYFE RECEIPT ASYMMETRIC SPLIT (Ref #6: Left 3 mini frames + ledger, Right 2 tall rounded hero frames)
export function renderReceiptAsymmetric(out, { photos, isStrip, title, watermark, strictSlots = false }) {
  out.width = 1220;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#ecece8';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle perforated serrated top & bottom thermal paper edges
  ctx.fillStyle = '#18181b';
  for (let x = 0; x < out.width; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 12, 14);
    ctx.lineTo(x + 24, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, out.height);
    ctx.lineTo(x + 12, out.height - 14);
    ctx.lineTo(x + 24, out.height);
    ctx.fill();
  }

  const m = 44;
  const leftW = 520;
  const rightX = m + leftW + 34;
  const rightW = out.width - rightX - m;

  // LEFT COLUMN: Title, Qty Ledger, 3 Mini BW Slots, Tall Barcode
  ctx.fillStyle = '#111827';
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.fillText(title.slice(0, 14), m + leftW / 2, 74);
  ctx.font = '900 72px "Bahnschrift", sans-serif';
  ctx.fillText('♥ RECEIPT ♥', m + leftW / 2, 150);

  ctx.fillRect(m, 174, leftW, 3);
  ctx.textAlign = 'left';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('QTY      ITEMS', m, 206);
  ctx.fillText('99 ×     INSIDE JOKES', m, 240);
  ctx.fillText('1 ×      QUALITY TIME', m, 268);
  ctx.fillText('∞ ×      GOOD MEMORIES', m, 296);

  // Dashed line
  ctx.strokeStyle = '#6b7280';
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(m, 322);
  ctx.lineTo(m + leftW, 322);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3 Stacked Mini BW Horizontal Photos on Left
  const miniStartY = 344;
  const miniH = 310;
  const miniGap = 18;
  for (let i = 0; i < 3; i += 1) {
    const src = getPhotoAt(photos, i, strictSlots);
    drawSlotByShape(ctx, src, m, miniStartY + i * (miniH + miniGap), leftW, miniH, 16, '#18181b', 3, 'grayscale(0.95) contrast(1.16)');
  }

  // Sees you tagline + Tall Barcode
  const barY = miniStartY + 3 * (miniH + miniGap) + 18;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 19px "Space Mono", monospace';
  ctx.fillText('--- SEE YOU IN THE NEXT FRAME! ---', m + leftW / 2, barY + 14);
  drawBarcode(ctx, m + leftW / 2, barY + 34, leftW - 30, 160, '#111827');

  // RIGHT COLUMN: 2 Tall Vertical Rounded BW Hero Slots + Subtotal Summary
  const tallW = rightW;
  const tallH = 590;
  drawSlotByShape(ctx, getPhotoAt(photos, 3, strictSlots), rightX, 46, tallW, tallH, 22, '#18181b', 3, 'grayscale(0.95) contrast(1.12)');
  drawSlotByShape(ctx, getPhotoAt(photos, 4, strictSlots), rightX, 46 + tallH + 22, tallW, tallH, 22, '#18181b', 3, 'grayscale(0.95) contrast(1.12)');

  const sumY = 46 + (tallH + 22) * 2 + 24;
  ctx.strokeStyle = '#6b7280';
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(rightX, sumY - 12);
  ctx.lineTo(rightX + tallW, sumY - 12);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText('SUBTOTAL  : PRICELESS', rightX, sumY + 24);
  ctx.fillText('DISCOUNT  : 100% (GOOD VIBES)', rightX, sumY + 58);
  ctx.fillText('TOTAL     : THANK YOU ♡', rightX, sumY + 92);

  ctx.fillStyle = '#3f3f46';
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.fillText('RETURN POLICY:', rightX, sumY + 150);
  ctx.fillText('MOMENTS ARE NON-REFUNDABLE.', rightX, sumY + 176);
  ctx.fillText('KEEP THIS RECEIPT FOREVER.', rightX, sumY + 202);
  if (watermark) {
    ctx.fillStyle = '#111827';
    ctx.fillText(watermark, rightX, sumY + 248, 560);
  }
}

// 8. PIXEL ARCADE CABINET + 3D JOYSTICK (Ref #7 right: BAHeLA arcade machine with marquee & joystick console)
export function renderArcadeCabinet(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 980;
  out.height = 1780;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, out.width, out.height);

  // Outer Arcade Body Shell
  const m = 34;
  const cw = out.width - m * 2;
  ctx.fillStyle = '#b91c1c';
  ctx.beginPath();
  ctx.roundRect(m, m, cw, out.height - m * 2, 24);
  ctx.fill();
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Slanted Pixel Marquee Header
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(m + 18, m + 18, cw - 36, 108);
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 5;
  ctx.strokeRect(m + 18, m + 18, cw - 36, 108);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '900 56px "Space Mono", monospace';
  ctx.fillText(title.slice(0, 11).toUpperCase(), out.width / 2, m + 92);

  // Dark CRT Screen Bezel containing Photos
  const sx = m + 36;
  const sy = m + 152;
  const sw = cw - 72;
  const sh = out.height - 540;
  ctx.fillStyle = '#111827';
  ctx.fillRect(sx - 12, sy - 12, sw + 24, sh + 24);

  const count = isStrip ? Math.max(1, cols * rows) : 1;
  if (!isStrip || count === 1) {
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), sx, sy, sw, sh, 8, '#facc15', 4);
  } else {
    const gap = 20;
    const cellH = (sh - gap * (count - 1)) / count;
    for (let i = 0; i < count; i += 1) {
      const cy = sy + i * (cellH + gap);
      drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), sx, cy, sw, cellH, 8, '#facc15', 4);
      // Pixel HUD badges on screen slots
      ctx.fillStyle = '#090d16';
      ctx.fillRect(sx + 16, cy + cellH - 34, 190, 24);
      ctx.fillStyle = '#a7f432';
      ctx.font = 'bold 14px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(i === 0 ? 'PLAY   PAUSE   BACK' : i === 1 ? 'COINS: 999' : '♥♥♥  1UP', sx + 24, cy + cellH - 17);
    }
  }

  // Bottom 3D Angled Arcade Control Deck with Yellow Ball Joystick & Push Buttons!
  const deckY = sy + sh + 34;
  const deckH = out.height - m - deckY - 16;
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(m + 18, deckY);
  ctx.lineTo(out.width - m - 18, deckY);
  ctx.lineTo(out.width - m - 6, deckY + deckH);
  ctx.lineTo(m + 6, deckY + deckH);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Joystick (Left side of deck)
  const jx = m + 165;
  const jy = deckY + 125;
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.ellipse(jx, jy + 18, 42, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#cbd5e1';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(jx, jy + 12);
  ctx.lineTo(jx, jy - 52);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(jx, jy - 62, 34, 0, Math.PI * 2);
  ctx.fillStyle = '#facc15';
  ctx.fill();
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Push Buttons (Right side of deck)
  const btnCols = ['#ef4444', '#22c55e', '#facc15', '#ec4899'];
  btnCols.forEach((bc, bi) => {
    const bx = out.width / 2 - 40 + bi * 92;
    const by = deckY + (bi % 2 === 0 ? 92 : 122);
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.ellipse(bx, by + 6, 30, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = bc;
    ctx.beginPath();
    ctx.ellipse(bx, by, 28, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Mini QR sticker + Watermark
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(out.width - m - 104, deckY + deckH - 96, 76, 76);
  drawQrMatrix(ctx, out.width - m - 98, deckY + deckH - 90, 64, '#090d16');
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(watermark || 'INSERT COIN TO START', out.width / 2, deckY + deckH - 22);
  ctx.textAlign = 'left';
}

// 9. EVERY MOMENT COBALT GRADIENT (Ref #14: Textured blue gradient, generous pill corners, italic overlap)
export function renderEveryMomentCobalt(out, { photos, isStrip, cols = 2, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1220;
  out.height = 1720;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, out.width, out.height);
  g.addColorStop(0, '#1e52b4');
  g.addColorStop(0.52, '#699ae6');
  g.addColorStop(1, '#1d4eb0');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle halftone dots overlay
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 200; i += 1) {
    ctx.fillRect((i * 179) % out.width, (i * 293) % out.height, 4, 4);
  }

  // Asymmetric Columns inspired by Every Moment 1.0 poster
  const m = 48;
  const colGap = 32;
  const colW = (out.width - m * 2 - colGap) / 2;
  const rx = m + colW + colGap;

  // Top-Left Editorial Block: White Pill + Barcode + Stacked Title
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(m + 40, 56, colW - 80, 58, 29);
  ctx.fill();
  ctx.fillStyle = '#1e52b4';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px "Bahnschrift", sans-serif';
  ctx.fillText(title.slice(0, 14), m + colW / 2, 94);

  // Asterisk * --- 1.0
  drawEightPointStar(ctx, m + 36, 152, 16, '#0f2e6e');
  ctx.fillStyle = '#0f2e6e';
  ctx.fillRect(m + 68, 150, colW - 140, 3);
  ctx.font = 'bold 24px "Space Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText('1.0', m + colW - 14, 160);

  // Big Stacked Title + Script Overlap
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f2e6e';
  ctx.font = '900 94px "Bahnschrift", sans-serif';
  ctx.fillText('EVERY', m + colW / 2, 250);
  ctx.fillText('MOMENT', m + colW / 2, 326);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 66px Georgia, serif';
  ctx.fillText('matters.', m + colW / 2, 282);

  drawBarcode(ctx, m + colW / 2, 356, 280, 44, '#0f2e6e');

  // Photo Cutouts with Soft Pill Corners (26px)
  const count = isStrip ? Math.max(1, cols * rows) : 4;
  if (!isStrip || count <= 4) {
    // 4 Slot Kapsul Sudut Bulat Unik
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), rx, 56, colW, 740, 30);
    drawSlotByShape(ctx, getPhotoAt(photos, 1, strictSlots), m, 430, colW, 560, 30);
    drawSlotByShape(ctx, getPhotoAt(photos, 2, strictSlots), m, 1020, colW, 590, 30);
    drawSlotByShape(ctx, getPhotoAt(photos, 3, strictSlots), rx, 826, colW, 470, 30);
  } else {
    // 6 Slot Strip Unik
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), rx, 56, colW, 385, 28);
    drawSlotByShape(ctx, getPhotoAt(photos, 1, strictSlots), m, 440, colW, 385, 28);
    drawSlotByShape(ctx, getPhotoAt(photos, 2, strictSlots), rx, 466, colW, 385, 28);
    drawSlotByShape(ctx, getPhotoAt(photos, 3, strictSlots), m, 855, colW, 385, 28);
    drawSlotByShape(ctx, getPhotoAt(photos, 4, strictSlots), rx, 876, colW, 385, 28);
    drawSlotByShape(ctx, getPhotoAt(photos, 5, strictSlots), m, 1270, colW, 385, 28);
  }

  // Bottom-Right Repeating Lockup
  const by = 1315;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0f2e6e';
  ctx.font = '900 84px "Bahnschrift", sans-serif';
  ctx.fillText('EVERY', rx + colW / 2, by + 64);
  ctx.fillText('MOMENT', rx + colW / 2, by + 132);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 58px Georgia, serif';
  ctx.fillText('matters.', rx + colW / 2, by + 92);

  drawBarcode(ctx, rx + colW / 2, by + 162, 260, 42, '#0f2e6e');
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.roundRect(rx + 24, by + 230, colW - 48, 54, 27);
  ctx.fill();
  ctx.fillStyle = '#1e52b4';
  ctx.font = 'bold 18px "Space Mono", monospace';
  const cobaltFooter = watermark ? watermark.split(' • ').slice(0, 2).join(' • ') : 'KANDRA MOMENT 1.0';
  ctx.fillText(cobaltFooter, rx + colW / 2, by + 264, colW - 72);
  ctx.textAlign = 'left';
}

// 10. Y2K STICKER COLLAGE & PIXEL PROPS (Ref #9 & #10: Navy L-frame, Pixel Camera/Headphones/Chat Bubble)
export function renderY2kCollage(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, out.width, out.height);

  // Navy L-Frame Left & Bottom
  const barW = 190;
  ctx.fillStyle = '#0f2f73';
  ctx.fillRect(0, 0, barW, out.height);
  ctx.fillRect(0, out.height - 260, out.width, 260);

  // Y2K Swirling Wavy Light-Blue Ribbons in Bottom Band
  ctx.fillStyle = 'rgba(147, 197, 253, 0.25)';
  ctx.beginPath();
  ctx.moveTo(0, out.height - 160);
  ctx.bezierCurveTo(320, out.height - 260, 680, out.height - 60, out.width, out.height - 180);
  ctx.lineTo(out.width, out.height);
  ctx.lineTo(0, out.height);
  ctx.closePath();
  ctx.fill();

  // Top Curved Chunky Outline Title
  ctx.textAlign = 'center';
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#ffffff';
  ctx.font = '900 96px "Bahnschrift", sans-serif';
  ctx.strokeText(title.slice(0, 12).toUpperCase(), out.width / 2 + 54, 126);
  ctx.fillStyle = '#0f2f73';
  ctx.fillText(title.slice(0, 12).toUpperCase(), out.width / 2 + 54, 126);

  // Photo Window Area
  const px = barW + 24;
  const py = 174;
  const pw = out.width - px - 48;
  const ph = out.height - py - 295;
  const count = isStrip ? Math.max(1, cols * rows) : 1;

  if (!isStrip || count === 1) {
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), px, py, pw, ph, 14, '#0f2f73', 4);
  } else {
    const gCols = Math.min(2, cols === 1 ? 1 : cols);
    const gRows = Math.ceil(count / gCols);
    const gap = 22;
    const sw = (pw - gap * (gCols - 1)) / gCols;
    const sh = (ph - gap * (gRows - 1)) / gRows;
    for (let i = 0; i < count; i += 1) {
      const c = i % gCols;
      const r = Math.floor(i / gCols);
      drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), px + c * (sw + gap), py + r * (sh + gap), sw, sh, 12, '#0f2f73', 4);
    }
  }

  // Left Sidebar Pixel Props (Headphones, Chat Bubble '...', Retro Digicam, Sparkle!)
  const sx = 95;
  // Pixel Headphones
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(sx, 270, 44, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(sx - 56, 265, 22, 42);
  ctx.fillRect(sx + 34, 265, 22, 42);

  // Pixel Speech Bubble '...'
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sx - 54, 420, 108, 68);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(sx - 54, 420, 108, 68);
  ctx.fillStyle = '#0f2f73';
  [-24, 0, 24].forEach((dx) => ctx.fillRect(sx + dx - 6, 448, 12, 12));

  // Pixel Digicam
  ctx.fillStyle = '#d4d4d8';
  ctx.fillRect(sx - 58, 620, 116, 76);
  ctx.fillStyle = '#27272a';
  ctx.fillRect(sx - 58, 636, 116, 44);
  ctx.beginPath();
  ctx.arc(sx + 10, 658, 22, 0, Math.PI * 2);
  ctx.fillStyle = '#e4e4e7';
  ctx.fill();
  ctx.stroke();

  // Blue 8-point Star + Tilted Cutout Magazine Tiles at Bottom
  drawEightPointStar(ctx, 130, 1180, 48, '#60a5fa');
  ctx.save();
  ctx.translate(460, out.height - 140);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#f472b6';
  ctx.fillRect(-130, -34, 260, 62);
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 34px "Bahnschrift", sans-serif';
  ctx.fillText('take a snap!', 0, 10);
  ctx.restore();

  ctx.save();
  ctx.translate(770, out.height - 125);
  ctx.rotate(0.05);
  ctx.fillStyle = '#60a5fa';
  ctx.fillRect(-110, -30, 220, 56);
  ctx.fillStyle = '#0f172a';
  ctx.fillText('y2k edition', 0, 10);
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO XP', out.width / 2 + 40, out.height - 32);
  ctx.textAlign = 'left';
}

// 11. COMIC HERO DUAL SPLIT (Ref #12 & #13: Crimson + Cobalt vertical half split, web corners & name badge)
export function renderComicHeroSplit(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1720;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Deep blueprint desk behind angled split card
  ctx.fillStyle = '#0c3b73';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < out.width; x += 48) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, out.height); ctx.stroke();
  }
  for (let y = 0; y < out.height; y += 48) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(out.width, y); ctx.stroke();
  }

  // HELLO my name is sticker top-left
  ctx.save();
  ctx.translate(210, 96);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-150, -58, 300, 116);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-150, -58, 300, 42);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText('HELLO MY NAME IS', 0, -30);
  ctx.fillStyle = '#111827';
  ctx.font = 'italic bold 36px "Segoe Print", Georgia, serif';
  ctx.fillText(title.slice(0, 12), 0, 26);
  ctx.restore();

  // Split Card: Red Left + Cobalt Right
  const mx = 74;
  const my = 148;
  const cw = out.width - mx * 2;
  const ch = out.height - my - 72;
  ctx.fillStyle = '#8b0f17';
  ctx.fillRect(mx, my, cw / 2, ch);
  ctx.fillStyle = '#10348c';
  ctx.fillRect(mx + cw / 2, my, cw / 2, ch);
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 6;
  ctx.strokeRect(mx, my, cw, ch);

  // Web lines corner ornament
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 2;
  for (let a = 0; a <= Math.PI * 0.5; a += Math.PI / 10) {
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(a) * 260, my + Math.sin(a) * 260);
    ctx.stroke();
  }

  // Comic Photo Panels (Dual Action Split!)
  const count = isStrip ? Math.max(2, cols * rows) : 2;
  const px = mx + 36;
  const pw = cw - 72;
  const py = my + 42;
  const ph = ch - 230;

  if (!isStrip || count <= 2) {
    const half = (pw - 24) / 2;
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), px, py, half, ph, 6, '#ffffff', 5);
    drawSlotByShape(ctx, getPhotoAt(photos, 1, strictSlots), px + half + 24, py, half, ph, 6, '#facc15', 5, 'contrast(1.32) saturate(1.4)');
  } else {
    const gap = 18;
    const rowsN = Math.min(3, Math.ceil(count / 2));
    const sh = (ph - gap * (rowsN - 1)) / rowsN;
    const half = (pw - 24) / 2;
    for (let i = 0; i < rowsN; i += 1) {
      const sy = py + i * (sh + gap);
      drawSlotByShape(ctx, getPhotoAt(photos, i * 2, strictSlots), px, sy, half, sh, 4, '#ffffff', 4);
      drawSlotByShape(ctx, getPhotoAt(photos, i * 2 + 1, strictSlots), px + half + 24, sy, half, sh, 4, '#facc15', 4, i % 2 === 1 ? 'grayscale(1) contrast(1.4)' : 'contrast(1.3) saturate(1.35)');
    }
  }

  // Bold Slanted 3D Comic Block Title at Bottom
  ctx.save();
  ctx.translate(out.width / 2, my + ch - 82);
  ctx.rotate(-0.04);
  ctx.textAlign = 'center';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#090d16';
  ctx.font = '900 72px "Bahnschrift", sans-serif';
  ctx.strokeText(title.slice(0, 14).toUpperCase(), 0, 0);
  ctx.fillStyle = '#dc2626';
  ctx.fillText(title.slice(0, 14).toUpperCase(), 0, 0);
  ctx.font = 'bold 26px "Space Mono", monospace';
  ctx.fillStyle = '#facc15';
  ctx.fillText(watermark || 'BRAND NEW MEMORIES', 0, 42);
  ctx.restore();
  ctx.textAlign = 'left';
}

// 12. RAD CHECKER DOODLE YELLOW (Ref #15: Canary yellow grid, checkerboard border, wavy cloud cutouts, marker stars)
export function renderRadDoodleYellow(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle white sketch grid
  ctx.strokeStyle = 'rgba(255,255,255,0.42)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < out.width; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, out.height); ctx.stroke();
  }
  for (let y = 0; y < out.height; y += 44) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(out.width, y); ctx.stroke();
  }

  // Top & Bottom Checkerboard Trim (#1e293b & #facc15)
  const sq = 32;
  for (let row = 0; row < 2; row += 1) {
    for (let cx = 0; cx < out.width; cx += sq) {
      const dark = (Math.floor(cx / sq) + row) % 2 === 0;
      ctx.fillStyle = dark ? '#1e3a8a' : '#facc15';
      ctx.fillRect(cx, row * sq, sq, sq);
      ctx.fillRect(cx, out.height - (row + 1) * sq, sq, sq);
    }
  }

  // Bold Royal Blue Blob Title Banner
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.ellipse(out.width / 2, 160, 420, 68, -0.02, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '900 72px "Bahnschrift", sans-serif';
  ctx.fillText(title.slice(0, 14).toUpperCase(), out.width / 2, 184);

  // Cloud Speech-Bubble Wavy Photo Cutouts
  const count = isStrip ? Math.max(1, cols * rows) : 1;
  const px = 88;
  const pw = out.width - px * 2;
  const py = 260;
  const ph = out.height - py - 190;

  if (!isStrip || count === 1) {
    drawClippedPhoto(
      ctx,
      getPhotoAt(photos, 0, strictSlots),
      px,
      py,
      pw,
      ph,
      () => traceWavyCloudRect(ctx, px, py, pw, ph, 22, 6, 7),
      null,
      1,
      { shape: 'wavy', wavyAmp: 22, wavyLobesX: 6, wavyLobesY: 7 }
    );
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 6;
    traceWavyCloudRect(ctx, px, py, pw, ph, 22, 6, 7);
    ctx.stroke();
  } else {
    const gCols = Math.min(2, cols === 1 ? 1 : cols);
    const gRows = Math.ceil(count / gCols);
    const gap = 28;
    const sw = (pw - gap * (gCols - 1)) / gCols;
    const sh = (ph - gap * (gRows - 1)) / gRows;
    for (let i = 0; i < count; i += 1) {
      const c = i % gCols;
      const r = Math.floor(i / gCols);
      const sx = px + c * (sw + gap);
      const sy = py + r * (sh + gap);
      drawClippedPhoto(
        ctx,
        getPhotoAt(photos, i, strictSlots),
        sx,
        sy,
        sw,
        sh,
        () => traceWavyCloudRect(ctx, sx, sy, sw, sh, 15, 4, 5),
        null,
        1,
        { shape: 'wavy', wavyAmp: 15, wavyLobesX: 4, wavyLobesY: 5 }
      );
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 5;
      traceWavyCloudRect(ctx, sx, sy, sw, sh, 15, 4, 5);
      ctx.stroke();
    }
  }

  // Hand-drawn Doodle Accents (Marker Lightning + Stars + 2026 Pill)
  drawEightPointStar(ctx, 118, 170, 34, '#1e3a8a');
  drawEightPointStar(ctx, out.width - 118, 170, 34, '#ef4444');
  ctx.fillStyle = '#1e3a8a';
  ctx.beginPath();
  ctx.roundRect(out.width / 2 - 220, out.height - 146, 440, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.fillText(watermark || 'HAPPY STUDIO DAY ★ 2026', out.width / 2, out.height - 112);
  ctx.textAlign = 'left';
}

export function drawBespokeSlotGrid(
  ctx,
  photos,
  box,
  { isStrip, cols = 2, rows = 2, strictSlots = false, radius = 0, borderCol = null, borderW = 3, gap = 22, renderChrome = null }
) {
  const count = isStrip ? Math.max(1, cols * rows) : 1;
  const gCols = !isStrip || count === 1 ? 1 : Math.min(2, cols === 1 ? 1 : cols);
  const gRows = !isStrip || count === 1 ? 1 : Math.ceil(count / gCols);
  const sw = (box.w - gap * (gCols - 1)) / gCols;
  const sh = (box.h - gap * (gRows - 1)) / gRows;

  for (let i = 0; i < count; i += 1) {
    const c = i % gCols;
    const r = Math.floor(i / gCols);
    const sx = box.x + c * (sw + gap);
    const sy = box.y + r * (sh + gap);
    if (renderChrome) renderChrome(sx, sy, sw, sh, i);
    drawSlotByShape(ctx, getPhotoAt(photos, i, strictSlots), sx, sy, sw, sh, radius, borderCol, borderW);
  }
}

function drawWinBevelRect(ctx, x, y, w, h, fill = '#c0c0c0', sunken = false) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  const tl = sunken ? '#808080' : '#ffffff';
  const br = sunken ? '#ffffff' : '#404040';
  ctx.strokeStyle = tl;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 1.5, y + h - 1.5);
  ctx.lineTo(x + 1.5, y + 1.5);
  ctx.lineTo(x + w - 1.5, y + 1.5);
  ctx.stroke();
  ctx.strokeStyle = br;
  ctx.beginPath();
  ctx.moveTo(x + w - 1.5, y + 1.5);
  ctx.lineTo(x + w - 1.5, y + h - 1.5);
  ctx.lineTo(x + 1.5, y + h - 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawPixelCursorArrow(ctx, x, y, scale = 1, isHand = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (isHand) {
    ctx.moveTo(10, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(18, 16);
    ctx.lineTo(30, 16);
    ctx.lineTo(32, 34);
    ctx.lineTo(14, 38);
    ctx.lineTo(4, 24);
    ctx.lineTo(10, 20);
  } else {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 36);
    ctx.lineTo(9, 27);
    ctx.lineTo(16, 40);
    ctx.lineTo(22, 37);
    ctx.lineTo(15, 24);
    ctx.lineTo(26, 24);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// 13. MS PAINT CLASSIC WORKSPACE (Ref #2 & #10: untitled - Paint 98/XP chrome)
export function renderMsPaintStudio(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(0, 0, out.width, out.height);
  drawWinBevelRect(ctx, 10, 10, out.width - 20, out.height - 20, '#c0c0c0', false);

  // Classic Win98 Title Bar
  const barGrad = ctx.createLinearGradient(22, 22, out.width - 22, 22);
  barGrad.addColorStop(0, '#000080');
  barGrad.addColorStop(1, '#1084d0');
  ctx.fillStyle = barGrad;
  ctx.fillRect(22, 22, out.width - 44, 62);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Space Mono", monospace';
  ctx.fillText(`untitled - ${(title || 'KANDRA PAINT').slice(0, 18)}`, 44, 62);

  // Win98 Window Buttons
  ['_ ', '□', '×'].forEach((sym, i) => {
    const bx = out.width - 178 + i * 48;
    drawWinBevelRect(ctx, bx, 32, 40, 42, '#c0c0c0', false);
    ctx.fillStyle = '#111827';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(sym.trim(), bx + 20, 61);
  });
  ctx.textAlign = 'left';

  // Menu Bar
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText('File   Edit   View   Image   Colors   Help', 38, 120);
  ctx.strokeStyle = '#808080';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(22, 138);
  ctx.lineTo(out.width - 22, 138);
  ctx.stroke();

  // Left Tool Grid (2x8)
  const toolW = 148;
  drawWinBevelRect(ctx, 26, 156, toolW, 690, '#c0c0c0', false);
  for (let r = 0; r < 8; r += 1) {
    for (let c = 0; c < 2; c += 1) {
      const tx = 38 + c * 64;
      const ty = 170 + r * 66;
      const pressed = r === 3 && c === 0;
      drawWinBevelRect(ctx, tx, ty, 58, 58, pressed ? '#e5e7eb' : '#c0c0c0', pressed);
      ctx.strokeStyle = '#111827';
      ctx.fillStyle = '#111827';
      ctx.lineWidth = 2.5;
      const idx = r * 2 + c;
      if (idx === 0) {
        ctx.setLineDash([4, 3]);
        ctx.strokeRect(tx + 15, ty + 15, 28, 28);
        ctx.setLineDash([]);
      } else if (idx === 1) {
        ctx.beginPath();
        ctx.arc(tx + 29, ty + 29, 13, 0, Math.PI * 2);
        ctx.stroke();
      } else if (idx === 6) {
        ctx.font = 'bold 28px Georgia, serif';
        ctx.fillText('A', tx + 20, ty + 39);
      } else if (idx === 10) {
        ctx.beginPath();
        ctx.moveTo(tx + 14, ty + 44);
        ctx.lineTo(tx + 44, ty + 14);
        ctx.stroke();
      } else if (idx === 12) {
        ctx.strokeRect(tx + 14, ty + 18, 30, 22);
      } else {
        ctx.fillRect(tx + 22, ty + 22, 14, 14);
      }
    }
  }

  // Main Canvas Inset Region
  const cx = 192;
  const cy = 156;
  const cw = out.width - cx - 28;
  const ch = 1236;
  drawWinBevelRect(ctx, cx, cy, cw, ch, '#808080', true);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx + 12, cy + 12, cw - 24, ch - 24);

  drawBespokeSlotGrid(ctx, photos, { x: cx + 30, y: cy + 30, w: cw - 60, h: ch - 60 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 0,
    borderCol: '#000080',
    borderW: 3,
    gap: 24
  });

  // Bottom 28-Color MS Paint Palette
  const palY = 1418;
  drawWinBevelRect(ctx, 26, palY, 96, 114, '#c0c0c0', true);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(58, palY + 48, 42, 42);
  ctx.strokeStyle = '#404040';
  ctx.strokeRect(58, palY + 48, 42, 42);
  ctx.fillStyle = '#000000';
  ctx.fillRect(42, palY + 28, 42, 42);

  const colors = [
    '#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080',
    '#800080', '#808040', '#004040', '#0080ff', '#004080', '#4000ff', '#804000',
    '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff',
    '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'
  ];
  for (let row = 0; row < 2; row += 1) {
    for (let col = 0; col < 14; col += 1) {
      const sx = 136 + col * 68;
      const sy = palY + 6 + row * 54;
      drawWinBevelRect(ctx, sx, sy, 60, 46, colors[row * 14 + col], true);
    }
  }

  // Bottom Status Bar
  drawWinBevelRect(ctx, 26, 1554, out.width - 52, 72, '#c0c0c0', true);
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText(watermark || 'For Help, click Help Topics on the Help Menu.', 46, 1598);
  ctx.textAlign = 'right';
  ctx.fillText('1140x1660px', out.width - 48, 1598);
  ctx.textAlign = 'left';
}

// 14. BSOD GLITCH OS DESKTOP (Ref #2: Bliss sky, fatal 0x0D1 dump & OS icons)
export function renderBsodGlitchOs(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Bliss Sky & Grass Backdrop
  const sky = ctx.createLinearGradient(0, 0, 0, 1180);
  sky.addColorStop(0, '#1d4ed8');
  sky.addColorStop(0.65, '#3b82f6');
  sky.addColorStop(1, '#93c5fd');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, out.width, 1240);

  // Rolling Green Meadow Base
  ctx.fillStyle = '#166534';
  ctx.beginPath();
  ctx.moveTo(0, 1160);
  ctx.quadraticCurveTo(out.width * 0.45, 1080, out.width, 1180);
  ctx.lineTo(out.width, out.height);
  ctx.lineTo(0, out.height);
  ctx.closePath();
  ctx.fill();

  const hill = ctx.createLinearGradient(0, 1120, 0, out.height);
  hill.addColorStop(0, '#4ade80');
  hill.addColorStop(0.35, '#22c55e');
  hill.addColorStop(1, '#15803d');
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(0, 1210);
  ctx.quadraticCurveTo(out.width * 0.55, 1110, out.width, 1240);
  ctx.lineTo(out.width, out.height);
  ctx.lineTo(0, out.height);
  ctx.closePath();
  ctx.fill();

  // Top Terminal BSOD Panel
  ctx.fillStyle = '#0000aa';
  ctx.fillRect(42, 42, out.width - 84, 174);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, out.width - 84, 174);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 24px "Space Mono", monospace';
  ctx.fillText('*** STOP: 0x000000D1 (KANDRA_STUDIO_OS.SYS)', 70, 92);
  ctx.font = '20px "Space Mono", monospace';
  ctx.fillStyle = '#dbeafe';
  ctx.fillText('Beginning dump of physical memory... Press shutter to capture.', 70, 134);
  ctx.fillStyle = '#facc15';
  ctx.fillText(`ACTIVE_TASK: ${(title || 'PHOTO_MEMORY.EXE').toUpperCase().slice(0, 26)}`, 70, 178);

  // Retro Window Framing Photo Canvas
  drawWinBevelRect(ctx, 56, 244, out.width - 112, 1170, '#c0c0c0', false);
  ctx.fillStyle = '#000080';
  ctx.fillRect(68, 256, out.width - 136, 54);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 25px "Space Mono", monospace';
  ctx.fillText('KANDRA_SYS // GhostInTheMachine.exe', 90, 291);

  drawBespokeSlotGrid(ctx, photos, { x: 92, y: 336, w: out.width - 184, h: 1044 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 0,
    borderCol: '#0000aa',
    borderW: 4,
    gap: 24
  });

  // Footer Desktop Taskbar + Warning Sign + Pixel Cursors
  drawWinBevelRect(ctx, 0, out.height - 86, out.width, 86, '#245edb', false);
  drawWinBevelRect(ctx, 14, out.height - 76, 176, 66, '#3c8f32', false);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'italic bold 30px "Space Mono", monospace';
  ctx.fillText('start', 62, out.height - 32);

  // Yellow Exclamation Triangle + Pixel Cursors on Bottom Lawn
  ctx.save();
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(118, 1436);
  ctx.lineTo(166, 1524);
  ctx.lineTo(70, 1524);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 42px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('!', 118, 1510);
  ctx.restore();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(watermark || 'MEMORY_DUMP // 100% RETAINED', out.width / 2, 1506);
  ctx.textAlign = 'left';

  drawPixelCursorArrow(ctx, out.width - 140, 1440, 1.8, false);
  drawPixelCursorArrow(ctx, out.width - 78, 1480, 1.5, true);
}

// 15. PAPRIKA DREAM CRT COLLAGE (Ref #3: Crimson/Cobalt Media Dialogs & Vertical Katakana Strip)
export function renderPaprikaDream(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Scarlet Outer Matte
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, out.width, out.height);

  // Electric Cobalt Interior Canvas
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(28, 72, out.width - 210, out.height - 104);

  // Subtle Halftone Dot Matrix across Cobalt Background
  ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
  for (let gy = 84; gy < out.height - 40; gy += 28) {
    for (let gx = 40; gx < out.width - 190; gx += 28) {
      ctx.fillRect(gx, gy, 4, 4);
    }
  }

  // Top Japanese Banner
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px "Space Mono", monospace';
  ctx.fillText(`★ ${(title || 'KANDRA DREAM MACHINE').toUpperCase().slice(0, 26)} // CRT-06`, 42, 50);

  // Right Crimson Vertical Typographic Spine
  const spineX = out.width - 166;
  ctx.fillStyle = '#b91c1c';
  ctx.fillRect(spineX, 72, 138, out.height - 104);
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.strokeRect(spineX, 72, 138, out.height - 104);

  const kana = ['カ', 'ン', 'ド', 'ラ', '写', '真', '館', 'XP'];
  ctx.fillStyle = '#fef2f2';
  ctx.font = '900 72px "Space Mono", sans-serif';
  ctx.textAlign = 'center';
  kana.forEach((ch, idx) => {
    ctx.fillText(ch, spineX + 69, 178 + idx * 148);
  });
  ctx.textAlign = 'left';
  drawBarcode(ctx, spineX + 69, out.height - 148, 108, 56, '#111827');

  // Media Player Windows Framing Each Slot
  const innerBox = { x: 56, y: 112, w: out.width - 266, h: out.height - 230 };
  drawBespokeSlotGrid(
    ctx,
    photos,
    innerBox,
    {
      isStrip,
      cols,
      rows,
      strictSlots,
      radius: 4,
      borderCol: '#93c5fd',
      borderW: 4,
      gap: 48,
      renderChrome: (sx, sy, sw, sh, idx) => {
        ctx.save();
        // Chromatic RGB Shadow Offset
        ctx.fillStyle = '#090d16';
        ctx.fillRect(sx - 6, sy - 38, sw + 18, sh + 64);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(sx - 10, sy - 34, sw + 12, sh + 56);
        // Classic Windows Media Header Bar
        ctx.fillStyle = '#1e3a8a';
        ctx.fillRect(sx - 4, sy - 32, sw + 8, 30);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px "Space Mono", monospace';
        ctx.fillText(`DREAM_0${idx + 1}.WMV`, sx + 8, sy - 11);
        // Bottom Playback Strip
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(sx - 4, sy + sh + 2, sw + 8, 22);
        ctx.fillStyle = '#1e3a8a';
        ctx.fillText('▶  ■  ||', sx + 10, sy + sh + 18);
        ctx.restore();
      }
    }
  );

  // Error Bar Footer
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(28, out.height - 76, out.width - 210, 44);
  ctx.fillStyle = '#fca5a5';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(watermark || 'SHOWTIME // KANDRA STUDIO 2026', 44, out.height - 47);
}

// 16. 33 RPM VINYL & POLAROID STACK (Ref #7: Glossy Stereo LP peeking behind instant Polaroids)
export function renderVinylPolaroidStack(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Cream Museum Gallery Paper Backdrop
  ctx.fillStyle = '#f5f2eb';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle Studio Edge Framing Line
  ctx.strokeStyle = '#d6cfc2';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, out.width - 52, out.height - 52);

  // Giant Peeking 33 1/3 RPM Glossy Vinyl Record (Top-Left Behind Cards)
  const vcx = 360;
  const vcy = 440;
  const vr = 330;
  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(vcx, vcy, vr, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Concentric Vinyl Grooves & Specular Highlight Wedge
  for (let r = 135; r < vr - 10; r += 12) {
    ctx.strokeStyle = r % 36 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(vcx, vcy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(vcx, vcy, 114, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fafaf9';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KANDRA RECORDS', vcx, vcy - 38);
  ctx.font = 'italic bold 16px Georgia, serif';
  ctx.fillText('33⅓ RPM • STEREO', vcx, vcy + 58);
  ctx.fillStyle = '#f5f2eb';
  ctx.beginPath();
  ctx.arc(vcx, vcy, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'left';

  // Header Editorial Label Top Right
  ctx.fillStyle = '#18181b';
  ctx.font = 'italic bold 54px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText((title || 'Vinyl Sides').slice(0, 16), out.width - 54, 112);
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillStyle = '#78716c';
  ctx.fillText('SIDE A // MEMORY SESSION', out.width - 54, 152);
  ctx.textAlign = 'left';

  // Stacked Instant Polaroid Cards
  const count = isStrip ? Math.max(1, cols * rows) : 1;
  if (!isStrip || count === 1) {
    const px = 210;
    const py = 270;
    const pw = 760;
    const ph = 980;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px - 36, py - 36, pw + 72, ph + 210);
    ctx.restore();
    ctx.strokeStyle = '#e5e0d5';
    ctx.lineWidth = 2;
    ctx.strokeRect(px - 36, py - 36, pw + 72, ph + 210);
    drawSlotByShape(ctx, getPhotoAt(photos, 0, strictSlots), px, py, pw, ph, 0, '#18181b', 2);
    ctx.fillStyle = '#18181b';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.fillText('Track 01 — On Repeat', px, py + ph + 106);
  } else {
    const gCols = Math.min(2, cols === 1 ? 1 : cols);
    const gRows = Math.ceil(count / gCols);
    const gap = gCols === 1 ? 52 : 42;
    const cardW = gCols === 1 ? 660 : 470;
    const cardH = Math.min(410, (1240 - gap * (gRows - 1)) / gRows);
    const startY = 230;

    for (let i = 0; i < count; i += 1) {
      const c = i % gCols;
      const r = Math.floor(i / gCols);
      const staggerX = gCols === 1 ? (i % 2 === 0 ? 310 : 190) : 78 + c * (cardW + 44);
      const cy = startY + r * (cardH + gap);
      const imgPad = 20;
      const imgH = cardH - 76;

      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.20)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(staggerX - imgPad, cy - imgPad, cardW + imgPad * 2, cardH + imgPad * 2);
      ctx.restore();
      ctx.strokeStyle = '#ded8cb';
      ctx.lineWidth = 2;
      ctx.strokeRect(staggerX - imgPad, cy - imgPad, cardW + imgPad * 2, cardH + imgPad * 2);

      drawSlotByShape(
        ctx,
        getPhotoAt(photos, i, strictSlots),
        staggerX,
        cy,
        cardW,
        imgH,
        0,
        '#27272a',
        2
      );
      ctx.fillStyle = '#27272a';
      ctx.font = 'bold 19px "Space Mono", monospace';
      ctx.fillText(`TRACK 0${i + 1}`, staggerX, cy + imgH + 34);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#b91c1c';
      ctx.fillText('33⅓', staggerX + cardW, cy + imgH + 34);
      ctx.textAlign = 'left';
    }
  }

  ctx.fillStyle = '#57534e';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(watermark || 'PRESS PLAY ON THIS MEMORY • KANDRA', out.width / 2, out.height - 52);
  ctx.textAlign = 'left';
}

// 17. INSTANT CAMERA EJECT STRIP (Ref #8: Cream Graph Paper + Top Instant Cam Ejecting Airmail Strip)
export function renderCamEjectStrip(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Cream Drafting Graph Paper
  ctx.fillStyle = '#f6efe2';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.strokeStyle = '#e5dac7';
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx < out.width; gx += 36) {
    ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, out.height); ctx.stroke();
  }
  for (let gy = 0; gy < out.height; gy += 36) {
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(out.width, gy); ctx.stroke();
  }

  // Vector Top Instant Camera Body
  const cx = out.width / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#fafaf9';
  ctx.beginPath();
  ctx.roundRect(cx - 260, 42, 520, 270, 28);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(cx - 260, 42, 520, 270, 28);
  ctx.stroke();

  // Rainbow Stripes Center
  ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6'].forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(cx - 24 + i * 10, 178, 10, 88);
  });

  // Camera Center Lens + Viewfinder + Red Shutter Button
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.roundRect(cx - 220, 74, 440, 108, 16);
  ctx.fill();
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.arc(cx, 128, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(cx, 128, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(cx - 10, 118, 9, 0, Math.PI * 2);
  ctx.fill();
  // Viewfinder + Red Button
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - 190, 94, 48, 38);
  ctx.fillStyle = '#dc2626';
  ctx.beginPath();
  ctx.arc(cx + 168, 128, 18, 0, Math.PI * 2);
  ctx.fill();

  // Eject Slot Mouth
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx - 230, 268, 460, 22);

  // Ejected Paper Strip Housing
  const sx = 180;
  const sy = 278;
  const sw = out.width - sx * 2;
  const sh = out.height - sy - 86;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(sx, sy, sw, sh);
  ctx.restore();
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 3;
  ctx.strokeRect(sx, sy, sw, sh);

  // Dashed Red & Cobalt Airmail Rim inside Strip
  ctx.save();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.setLineDash([16, 12]);
  ctx.strokeRect(sx + 20, sy + 20, sw - 40, sh - 40);
  ctx.restore();

  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 26px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`AIRMAIL // ${(title || 'INSTANT EJECT').toUpperCase().slice(0, 18)}`, out.width / 2, sy + 64);
  ctx.textAlign = 'left';

  drawBespokeSlotGrid(ctx, photos, { x: sx + 48, y: sy + 90, w: sw - 96, h: sh - 165 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 0,
    borderCol: '#1e3a8a',
    borderW: 3,
    gap: 22
  });

  ctx.fillStyle = '#18181b';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(watermark || 'KANDRA ONE-STEP // PRINTED FRESH', out.width / 2, sy + sh - 32);
  ctx.textAlign = 'left';

  // Pixel Pointer Accents
  drawPixelCursorArrow(ctx, 84, 540, 1.8, false);
  drawEightPointStar(ctx, out.width - 96, 1020, 34, '#dc2626');
}

// 18. RETRO CRT TELEVISION SET (Ref #9: Vintage Wood/Silver CRT TV with Channel Dials & Speaker)
export function renderCrtRetroTv(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Studio Backdrop
  ctx.fillStyle = '#ede7db';
  ctx.fillRect(0, 0, out.width, out.height);

  // Chrome V-Antennas Top
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(out.width / 2 - 40, 210);
  ctx.lineTo(out.width / 2 - 220, 48);
  ctx.moveTo(out.width / 2 + 40, 210);
  ctx.lineTo(out.width / 2 + 220, 48);
  ctx.stroke();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(out.width / 2 - 220, 48, 14, 0, Math.PI * 2);
  ctx.arc(out.width / 2 + 220, 48, 14, 0, Math.PI * 2);
  ctx.fill();

  // Walnut Woodgrain TV Cabinet
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.26)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#6b4f35';
  ctx.beginPath();
  ctx.roundRect(54, 198, out.width - 108, 1340, 48);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#292018';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(54, 198, out.width - 108, 1340, 48);
  ctx.stroke();

  // Inner Charcoal Glass Bezel
  ctx.fillStyle = '#26211e';
  ctx.beginPath();
  ctx.roundRect(96, 240, out.width - 192, 1020, 42);
  ctx.fill();
  ctx.strokeStyle = '#d6d3d1';
  ctx.lineWidth = 5;
  ctx.stroke();

  drawBespokeSlotGrid(ctx, photos, { x: 132, y: 276, w: out.width - 264, h: 948 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 28,
    borderCol: '#a8a29e',
    borderW: 3,
    gap: 20
  });

  // Bottom Brushed Control Panel (Dials + Speaker Grille)
  ctx.fillStyle = '#d6d3d1';
  ctx.beginPath();
  ctx.roundRect(96, 1290, out.width - 192, 206, 20);
  ctx.fill();
  ctx.strokeStyle = '#44403c';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Twin Rotary VHF/UHF Dials
  [210, 360].forEach((dx, i) => {
    ctx.fillStyle = '#292524';
    ctx.beginPath();
    ctx.arc(dx, 1392, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fafaf9';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(dx, 1392);
    ctx.lineTo(dx + (i === 0 ? 32 : -26), 1356);
    ctx.stroke();
  });

  // Live Tally LED + Text Plate
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(512, 1364, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.fillText((title || 'KANDRA TV // CH-03').toUpperCase().slice(0, 18), 542, 1372);
  ctx.font = '18px "Space Mono", monospace';
  ctx.fillStyle = '#57534e';
  ctx.fillText(watermark || 'COLOR CRT TUBE', 542, 1412);

  // Right Speaker Slotted Grille
  ctx.fillStyle = '#292524';
  for (let gx = 840; gx < 1006; gx += 18) {
    ctx.fillRect(gx, 1324, 9, 136);
  }
}

// 19. 2005 CLICK-WHEEL MP3 PLAYER (Ref #10: Brushed Metal Media Device + Top LCD)
export function renderMp3WheelPlayer(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Cool Silver Studio Canvas
  ctx.fillStyle = '#dbe4ee';
  ctx.fillRect(0, 0, out.width, out.height);

  // Device Body Gradient
  const devGrad = ctx.createLinearGradient(80, 40, out.width - 80, out.height - 40);
  devGrad.addColorStop(0, '#f8fafc');
  devGrad.addColorStop(0.55, '#e2e8f0');
  devGrad.addColorStop(1, '#cbd5e1');

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.24)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = devGrad;
  ctx.beginPath();
  ctx.roundRect(108, 44, out.width - 216, out.height - 88, 68);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(108, 44, out.width - 216, out.height - 88, 68);
  ctx.stroke();

  // LCD Bezel
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(156, 94, out.width - 312, 990, 26);
  ctx.fill();

  // Top Backlit LCD Menu Status Bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(174, 110, out.width - 348, 52);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText(`▶ NOW PLAYING // ${(title || 'KANDRA POD').slice(0, 15)}`, 192, 143);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(out.width - 242, 125, 42, 20);

  drawBespokeSlotGrid(ctx, photos, { x: 184, y: 178, w: out.width - 368, h: 830 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 10,
    borderCol: '#38bdf8',
    borderW: 3,
    gap: 18
  });

  // LCD Scrub Bar
  ctx.fillStyle = '#334155';
  ctx.fillRect(210, 1036, out.width - 420, 12);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(210, 1036, (out.width - 420) * 0.62, 12);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText(watermark || '01:48', 210, 1070);
  ctx.textAlign = 'right';
  ctx.fillText('-01:12', out.width - 210, 1070);
  ctx.textAlign = 'left';

  // Tactile Circular Click-Wheel Bottom
  const wcx = out.width / 2;
  const wcy = 1352;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(wcx, wcy, 212, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.arc(wcx, wcy, 82, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#475569';
  ctx.font = 'bold 24px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('MENU', wcx, wcy - 144);
  ctx.fillText('▶❚❚', wcx, wcy + 166);
  ctx.fillText('⏮', wcx - 148, wcy + 8);
  ctx.fillText('⏭', wcx + 148, wcy + 8);
  ctx.textAlign = 'left';
}

// 20. DOODLE BLACK-CAT SKETCHBOOK (Ref #9 Left: Sky-Cream Notebook + Hand-Drawn Cat & Music Doodles)
export function renderDoodleCatSketch(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Pastel Sky Sketch Paper Backdrop
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle Cream Ruled Center Sheet
  ctx.fillStyle = '#fffdf7';
  ctx.beginPath();
  ctx.roundRect(54, 72, out.width - 108, out.height - 144, 34);
  ctx.fill();
  ctx.strokeStyle = '#111827';
  ctx.lineWidth = 5;
  ctx.stroke();

  // Horizontal Notebook Rules
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
  ctx.lineWidth = 2;
  for (let ny = 150; ny < out.height - 110; ny += 52) {
    ctx.beginPath(); ctx.moveTo(74, ny); ctx.lineTo(out.width - 74, ny); ctx.stroke();
  }

  // Hand-Drawn Ink Cat Silhouette Peeking from Top Left
  ctx.save();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(174, 152, 54, Math.PI, 0);
  ctx.fill();
  // Ears
  ctx.beginPath();
  ctx.moveTo(122, 130); ctx.lineTo(116, 76); ctx.lineTo(156, 110); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(226, 130); ctx.lineTo(232, 76); ctx.lineTo(192, 110); ctx.closePath(); ctx.fill();
  // Wide Eyes
  ctx.fillStyle = '#facc15';
  ctx.beginPath(); ctx.arc(154, 138, 10, 0, Math.PI * 2); ctx.arc(194, 138, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath(); ctx.arc(154, 138, 4, 0, Math.PI * 2); ctx.arc(194, 138, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Bold Hand-Lettered Heading
  ctx.fillStyle = '#111827';
  ctx.font = 'italic bold 54px Georgia, serif';
  ctx.fillText((title || 'Sketchbook Note').slice(0, 18), 264, 158);
  ctx.fillStyle = '#2563eb';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.fillText('WOW!! DOODLE EDITION 2026', 268, 198);

  drawEightPointStar(ctx, out.width - 126, 148, 32, '#ef4444');
  drawEightPointStar(ctx, 114, out.height - 134, 28, '#f59e0b');

  drawBespokeSlotGrid(ctx, photos, { x: 102, y: 244, w: out.width - 204, h: 1210 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 18,
    borderCol: '#111827',
    borderW: 5,
    gap: 26
  });

  // Hand-Drawn Musical Notes & Caption Footer
  ctx.fillStyle = '#111827';
  ctx.font = 'bold 26px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`♫ ${watermark || 'MEOW // KANDRA SKETCH CLUB'} ♪`, out.width / 2, out.height - 110);
  ctx.textAlign = 'left';
}

// 21. FRUTIGER AERO AQUA & BUBBLE WREATH (Pinterest Y2K Aero)
export function renderFrutigerAqua(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Sky-cyan to sunlit lime-leaf horizon gradient
  const sky = ctx.createLinearGradient(0, 0, 0, out.height);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(0.35, '#38bdf8');
  sky.addColorStop(0.68, '#bae6fd');
  sky.addColorStop(0.76, '#84cc16');
  sky.addColorStop(1, '#3f6212');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, out.width, out.height);

  // Soft sunlit orb top right
  const sun = ctx.createRadialGradient(960, 170, 20, 960, 170, 340);
  sun.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  sun.addColorStop(0.45, 'rgba(186, 230, 253, 0.45)');
  sun.addColorStop(1, 'rgba(56, 189, 248, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, out.width, out.height);

  // Rolling Aero hill silhouette near bottom
  ctx.fillStyle = 'rgba(132, 204, 22, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, out.height - 340);
  ctx.quadraticCurveTo(out.width * 0.45, out.height - 460, out.width, out.height - 290);
  ctx.lineTo(out.width, out.height);
  ctx.lineTo(0, out.height);
  ctx.closePath();
  ctx.fill();

  // Translucent glossy Vista/Aero glass frame
  const gx = 72;
  const gy = 148;
  const gw = out.width - 144;
  const gh = out.height - 266;
  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.46)';
  ctx.beginPath();
  ctx.roundRect(gx, gy, gw, gh, 36);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Glossy gel header pill
  const gel = ctx.createLinearGradient(0, 52, 0, 118);
  gel.addColorStop(0, '#7dd3fc');
  gel.addColorStop(0.5, '#0ea5e9');
  gel.addColorStop(1, '#0369a1');
  ctx.fillStyle = gel;
  ctx.beginPath();
  ctx.roundRect(140, 52, out.width - 280, 68, 34);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'FRUTIGER AERO • 2007').slice(0, 24).toUpperCase(), out.width / 2, 96);

  drawBespokeSlotGrid(ctx, photos, { x: gx + 36, y: gy + 36, w: gw - 72, h: gh - 108 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 26,
    borderCol: '#ffffff',
    borderW: 5,
    gap: 24
  });

  // Floating translucent soap bubbles with crescent highlights
  const bubbles = [
    { x: 112, y: 185, r: 44 },
    { x: 1024, y: 260, r: 52 },
    { x: 96, y: 1380, r: 38 },
    { x: 1030, y: 1420, r: 48 },
    { x: 175, y: 1510, r: 24 }
  ];
  bubbles.forEach((b) => {
    ctx.save();
    const bg = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
    bg.addColorStop(0, 'rgba(255,255,255,0.65)');
    bg.addColorStop(0.65, 'rgba(125,211,252,0.22)');
    bg.addColorStop(1, 'rgba(255,255,255,0.85)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.fillText(watermark || 'FRUTIGER AQUA EDITION • @KANDRASTUDIO.XP', out.width / 2, out.height - 64);
  ctx.textAlign = 'left';
}

// 22. LIQUID CHROME Y2K CYBER (Pinterest Liquid Chrome Foil)
export function renderLiquidChromeY2k(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Dark charcoal halftone backdrop
  ctx.fillStyle = '#111318';
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.fillStyle = 'rgba(226, 232, 240, 0.08)';
  for (let gx = 16; gx < out.width; gx += 22) {
    for (let gy = 16; gy < out.height; gy += 22) {
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Brushed chrome foil inner strip card
  const cx = 66;
  const cy = 66;
  const cw = out.width - 132;
  const ch = out.height - 132;
  const metal = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
  metal.addColorStop(0, '#cbd5e1');
  metal.addColorStop(0.28, '#f8fafc');
  metal.addColorStop(0.55, '#94a3b8');
  metal.addColorStop(0.82, '#e2e8f0');
  metal.addColorStop(1, '#64748b');
  ctx.fillStyle = metal;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 26);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Molten liquid chrome drips across top edge
  ctx.save();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(cx + 24, cy);
  ctx.lineTo(cx + cw - 24, cy);
  ctx.lineTo(cx + cw - 24, cy + 92);
  ctx.quadraticCurveTo(cx + cw * 0.84, cy + 160, cx + cw * 0.72, cy + 94);
  ctx.quadraticCurveTo(cx + cw * 0.6, cy + 44, cx + cw * 0.5, cy + 148);
  ctx.quadraticCurveTo(cx + cw * 0.4, cy + 44, cx + cw * 0.28, cy + 94);
  ctx.quadraticCurveTo(cx + cw * 0.16, cy + 158, cx + 24, cy + 92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 34px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'Y2K LIQUID CHROME').slice(0, 22).toUpperCase(), out.width / 2, cy + 56);

  drawEightPointStar(ctx, cx + 68, cy + 52, 24, '#f8fafc');
  drawEightPointStar(ctx, cx + cw - 68, cy + 52, 24, '#f8fafc');

  drawBespokeSlotGrid(ctx, photos, { x: cx + 44, y: cy + 162, w: cw - 88, h: ch - 310 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 14,
    borderCol: '#0f172a',
    borderW: 5,
    gap: 24
  });

  // Footer with faux SCAN HERE matrix + cyber text
  const fy = cy + ch - 118;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(cx + 44, fy, cw - 88, 90);
  drawQrMatrix(ctx, cx + 62, fy + 13, 64, '#f8fafc');
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 18px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('SCAN HERE // CHROME EDITION', cx + 144, fy + 40);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '15px "Space Mono", monospace';
  ctx.fillText((watermark || 'KANDRA STUDIO XP • Y2K SERIES').slice(0, 38), cx + 144, fy + 68);
}

// 23. XP MEDIA PLAYER 10 SKIN (Pinterest Retro Media Player UI)
export function renderAeroMediaPlayer(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Deep obsidian background
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, out.width, out.height);

  // Outer metallic WMP frame
  const fx = 52;
  const fy = 48;
  const fw = out.width - 104;
  const fh = out.height - 96;
  const chrome = ctx.createLinearGradient(0, fy, 0, fy + fh);
  chrome.addColorStop(0, '#dbeafe');
  chrome.addColorStop(0.14, '#3b82f6');
  chrome.addColorStop(0.5, '#1e3a8a');
  chrome.addColorStop(0.88, '#2563eb');
  chrome.addColorStop(1, '#93c5fd');
  ctx.fillStyle = chrome;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 30);
  ctx.fill();
  ctx.strokeStyle = '#bfdbfe';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Top Media Player header bar + [_] [□] [×]
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 26px "Space Mono", monospace';
  ctx.fillText('Windows Media Photobooth', fx + 34, fy + 52);
  ['#60a5fa', '#60a5fa', '#ef4444'].forEach((col, i) => {
    const bx = fx + fw - 156 + i * 44;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(bx, fy + 22, 36, 32, 6);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  // Obsidian media screen viewport
  const vx = fx + 32;
  const vy = fy + 80;
  const vw = fw - 64;
  const vh = fh - 252;
  ctx.fillStyle = '#090d16';
  ctx.beginPath();
  ctx.roundRect(vx, vy, vw, vh, 16);
  ctx.fill();
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 3;
  ctx.stroke();

  drawBespokeSlotGrid(ctx, photos, { x: vx + 26, y: vy + 26, w: vw - 52, h: vh - 52 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 10,
    borderCol: '#38bdf8',
    borderW: 3,
    gap: 20
  });

  // Glowing green seekbar + circular transport controls
  const barY = vy + vh + 26;
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(vx, barY, vw, 18, 9);
  ctx.fill();
  const progGrad = ctx.createLinearGradient(vx, barY, vx + vw * 0.65, barY);
  progGrad.addColorStop(0, '#4ade80');
  progGrad.addColorStop(1, '#38bdf8');
  ctx.fillStyle = progGrad;
  ctx.beginPath();
  ctx.roundRect(vx + 2, barY + 2, vw * 0.65, 14, 7);
  ctx.fill();

  const btnCy = barY + 86;
  const btnX = out.width / 2;
  [-120, 0, 120].forEach((dx, idx) => {
    const r = idx === 1 ? 42 : 30;
    const g = ctx.createRadialGradient(btnX + dx, btnCy - 8, 4, btnX + dx, btnCy, r);
    g.addColorStop(0, '#f8fafc');
    g.addColorStop(1, '#64748b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(btnX + dx, btnCy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 3;
    ctx.stroke();
  });
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('▶', btnX + 3, btnCy + 10);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('⏮', btnX - 120, btnCy + 7);
  ctx.fillText('⏭', btnX + 120, btnCy + 7);

  ctx.fillStyle = '#e0f2fe';
  ctx.font = 'bold 18px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText((title || 'PLAYING.WMV').slice(0, 20), vx, btnCy + 6);
  ctx.textAlign = 'right';
  ctx.fillText(watermark ? '03:30 / HD' : 'KANDRA WMP', vx + vw, btnCy + 6);
  ctx.textAlign = 'left';
}

// 24. SCALLOP GINGHAM COQUETTE (Pinterest Gingham Bow + Scallop Border)
export function renderScallopGingham(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Pastel pink & lilac gingham check weave
  ctx.fillStyle = '#fff5f8';
  ctx.fillRect(0, 0, out.width, out.height);
  const cell = 54;
  for (let y = 0; y < out.height; y += cell) {
    for (let x = 0; x < out.width; x += cell) {
      const ix = (x / cell) % 2;
      const iy = (y / cell) % 2;
      if (ix === 0 && iy === 0) ctx.fillStyle = 'rgba(244, 114, 182, 0.24)';
      else if (ix !== iy) ctx.fillStyle = 'rgba(216, 180, 254, 0.22)';
      else continue;
      ctx.fillRect(x, y, cell, cell);
    }
  }

  // Scalloped cream paper sheet inside
  const sx = 68;
  const sy = 76;
  const sw = out.width - 136;
  const sh = out.height - 152;
  ctx.fillStyle = '#fffdf9';
  ctx.beginPath();
  ctx.roundRect(sx, sy, sw, sh, 28);
  ctx.fill();
  drawScallopedLaceRect(ctx, sx, sy, sw, sh, '#db2777', 13);

  // Satin coquette bow top center + title
  drawDelicateBow(ctx, out.width / 2, sy + 54, 1.5, '#db2777', '#fbcfe8');
  ctx.fillStyle = '#831843';
  ctx.font = 'italic bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'Sweet Memories').slice(0, 20), out.width / 2, sy + 124);

  drawBespokeSlotGrid(ctx, photos, { x: sx + 48, y: sy + 158, w: sw - 96, h: sh - 252 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 22,
    borderCol: '#f472b6',
    borderW: 5,
    gap: 24
  });

  drawEightPointStar(ctx, sx + 74, sy + 72, 16, '#c084fc');
  drawEightPointStar(ctx, sx + sw - 74, sy + 72, 16, '#f472b6');

  ctx.fillStyle = '#9d174d';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(`♡ ${watermark || 'GINGHAM COQUETTE STUDIO'} ♡`, out.width / 2, sy + sh - 34);
  ctx.textAlign = 'left';
}

// 25. PUFFY STICKER DIGICAM BEZEL (Pinterest Silver Digicam + LCD HUD)
export function renderPuffyDigicam(out, { photos, isStrip, cols = 1, rows = 3, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, out.width, out.height);

  // Silver compact camera aluminum shell
  const cx = 50;
  const cy = 54;
  const cw = out.width - 100;
  const ch = out.height - 108;
  const body = ctx.createLinearGradient(cx, cy, cx + cw, cy);
  body.addColorStop(0, '#94a3b8');
  body.addColorStop(0.25, '#f1f5f9');
  body.addColorStop(0.75, '#cbd5e1');
  body.addColorStop(1, '#64748b');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.roundRect(cx, cy, cw, ch, 48);
  ctx.fill();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Top hardware strip: optical viewfinder, flash lens & green POWER LED
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(cx + 56, cy + 36, 128, 66, 14);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx + 76, cy + 52, 88, 34);

  ctx.fillStyle = '#fef3c7';
  ctx.beginPath();
  ctx.roundRect(cx + 210, cy + 40, 140, 58, 12);
  ctx.fill();
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#22c55e';
  ctx.beginPath();
  ctx.arc(cx + cw - 92, cy + 68, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.fillText('7.2 MP // CCD', cx + 382, cy + 78);

  // Dark LCD display bay
  const lx = cx + 44;
  const ly = cy + 132;
  const lw = cw - 88;
  const lh = ch - 252;
  ctx.fillStyle = '#090d14';
  ctx.beginPath();
  ctx.roundRect(lx, ly, lw, lh, 22);
  ctx.fill();
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.stroke();

  // LCD telemetry top row
  ctx.fillStyle = '#22d3ee';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText('▶ PLAY   104-0372', lx + 26, ly + 42);
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(lx + lw - 84, ly + 22, 48, 22);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(lx + lw - 80, ly + 26, 34, 14);

  drawBespokeSlotGrid(ctx, photos, { x: lx + 26, y: ly + 62, w: lw - 52, h: lh - 88 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 8,
    borderCol: '#334155',
    borderW: 3,
    gap: 20
  });

  // Chunky 3D puffy charms on silver bezel corners
  drawEightPointStar(ctx, cx + 68, cy + ch - 56, 26, '#f472b6');
  drawEightPointStar(ctx, cx + cw - 68, cy + ch - 56, 26, '#38bdf8');
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 22px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText((title || watermark || 'DIGICAM • CCD PUFFY STUDIO').slice(0, 32).toUpperCase(), out.width / 2, cy + ch - 48);
  ctx.textAlign = 'left';
}

// 26. CRIMSON POSTAGE STAMP & WAX SEAL 2x2 GRID (Pinterest Tactile Stamp Ledger)
export function renderCrimsonStampGrid(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Cream linen paper outer matte
  ctx.fillStyle = '#f4efe6';
  ctx.fillRect(0, 0, out.width, out.height);

  // Crimson perforated stamp card
  const sx = 64;
  const sy = 64;
  const sw = out.width - 128;
  const sh = out.height - 128;
  ctx.fillStyle = '#8c161e';
  ctx.fillRect(sx, sy, sw, sh);

  // Stamp tooth cutouts in outer cream color
  ctx.fillStyle = '#f4efe6';
  const rHole = 14;
  const step = 42;
  for (let px = sx + 22; px < sx + sw - 14; px += step) {
    ctx.beginPath(); ctx.arc(px, sy, rHole, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(px, sy + sh, rHole, 0, Math.PI * 2); ctx.fill();
  }
  for (let py = sy + 22; py < sy + sh - 14; py += step) {
    ctx.beginPath(); ctx.arc(sx, py, rHole, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + sw, py, rHole, 0, Math.PI * 2); ctx.fill();
  }

  // Cream linen inner card
  ctx.fillStyle = '#fbf7ef';
  ctx.fillRect(sx + 38, sy + 42, sw - 76, sh - 84);

  ctx.fillStyle = '#8c161e';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'HELLO 2026 // POSTAGE').slice(0, 24).toUpperCase(), out.width / 2, sy + 114);
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('AIRMAIL ARCHIVAL STAMP  •  FIRST CLASS MEMORIES', out.width / 2, sy + 148);

  const effCols = isStrip ? cols : 2;
  const effRows = isStrip ? rows : 2;
  drawBespokeSlotGrid(ctx, photos, { x: sx + 74, y: sy + 186, w: sw - 148, h: sh - 360 }, {
    isStrip: true,
    cols: effCols,
    rows: effRows,
    strictSlots,
    radius: 6,
    borderCol: '#8c161e',
    borderW: 4,
    gap: 24
  });

  // Circular crimson wax seal bottom right
  const wx = sx + sw - 134;
  const wy = sy + sh - 102;
  ctx.save();
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.arc(wx, wy, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fca5a5';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(wx, wy, 36, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#fef2f2';
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText("KDR '26", wx, wy + 6);
  ctx.restore();

  ctx.fillStyle = '#7f1d1d';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(watermark || 'POSTMARK • YOGYAKARTA // 2026', sx + 74, sy + sh - 92);
}
