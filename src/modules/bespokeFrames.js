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

function drawEightPointStar(ctx, cx, cy, outerR, color = '#ffffff') {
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
