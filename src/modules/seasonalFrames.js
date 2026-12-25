import { resetRecordedSlots } from './frameSlotEngine.js';
import {
  drawBespokeSlotGrid,
  drawEightPointStar,
  drawScallopedLaceRect
} from './bespokeFrames.js';

function drawPaperSpeckles(ctx, w, h, color = 'rgba(120, 95, 65, 0.08)', count = 180) {
  ctx.save();
  ctx.fillStyle = color;
  for (let i = 0; i < count; i += 1) {
    const x = (i * 197 + 43) % w;
    const y = (i * 313 + 71) % h;
    ctx.fillRect(x, y, (i % 3) + 1.5, (i % 2) + 1.5);
  }
  ctx.restore();
}

function drawFanousLantern(ctx, cx, topY, scale = 1, brass = '#c5a04e', glow = '#fde68a') {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);

  // Suspension cord
  ctx.strokeStyle = brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.lineTo(0, 0);
  ctx.stroke();

  // Warm inner glow halo
  const halo = ctx.createRadialGradient(0, 48, 4, 0, 48, 52);
  halo.addColorStop(0, 'rgba(253, 224, 71, 0.52)');
  halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 48, 52, 0, Math.PI * 2);
  ctx.fill();

  // Lantern spire & dome
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(14, 18);
  ctx.lineTo(-14, 18);
  ctx.closePath();
  ctx.fill();

  // Glass body
  ctx.fillStyle = glow;
  ctx.strokeStyle = brass;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-22, 18);
  ctx.lineTo(22, 18);
  ctx.lineTo(16, 72);
  ctx.lineTo(-16, 72);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Vertical filigree ribs
  ctx.beginPath();
  ctx.moveTo(0, 18);
  ctx.lineTo(0, 72);
  ctx.moveTo(-10, 18);
  ctx.lineTo(-8, 72);
  ctx.moveTo(10, 18);
  ctx.lineTo(8, 72);
  ctx.stroke();

  // Base pedestal
  ctx.fillStyle = brass;
  ctx.beginPath();
  ctx.moveTo(-18, 72);
  ctx.lineTo(18, 72);
  ctx.lineTo(8, 86);
  ctx.lineTo(-8, 86);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawCrescentMoon(ctx, cx, cy, r, color = '#eab308', maskBg = '#f5efe2') {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = maskBg;
  ctx.beginPath();
  ctx.arc(cx + r * 0.34, cy - r * 0.14, r * 0.84, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawKetupatOrnament(ctx, cx, cy, size = 46, angle = -0.22) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  // Diamond body
  ctx.fillStyle = '#84cc16';
  ctx.strokeStyle = '#365314';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.86, 0);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.86, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Woven janur diagonal bands
  ctx.strokeStyle = '#4d7c0f';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    const off = i * (size * 0.28);
    ctx.beginPath();
    ctx.moveTo(-size * 0.45 + off * 0.4, -size * 0.45 - off * 0.4);
    ctx.lineTo(size * 0.45 + off * 0.4, size * 0.45 - off * 0.4);
    ctx.stroke();
  }

  // Twin trailing janur ribbons at bottom tip
  ctx.strokeStyle = '#65a30d';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, size);
  ctx.quadraticCurveTo(-16, size + 24, -8, size + 44);
  ctx.moveTo(6, size);
  ctx.quadraticCurveTo(18, size + 22, 10, size + 44);
  ctx.stroke();
  ctx.restore();
}

function drawPineBranchAndBerries(ctx, x, y, flipX = 1, flipY = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, flipY);

  ctx.strokeStyle = '#14532d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(64, 30, 128, 12);
  ctx.stroke();

  ctx.strokeStyle = '#166534';
  ctx.lineWidth = 3;
  for (let i = 10; i < 120; i += 12) {
    ctx.beginPath();
    ctx.moveTo(i, 12);
    ctx.lineTo(i + 12, -16);
    ctx.moveTo(i, 16);
    ctx.lineTo(i + 10, 42);
    ctx.stroke();
  }

  // Holly berries cluster
  for (const [bx, by] of [
    [24, 18],
    [38, 10],
    [34, 28]
  ]) {
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(bx, by, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fecaca';
    ctx.beginPath();
    ctx.arc(bx - 3, by - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStarburstFirework(ctx, cx, cy, maxR, color = '#eab308') {
  ctx.save();
  ctx.strokeStyle = color;
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 18) * Math.PI * 2;
    const inner = i % 2 === 0 ? maxR * 0.22 : maxR * 0.36;
    const outer = i % 2 === 0 ? maxR : maxR * 0.72;
    ctx.lineWidth = i % 2 === 0 ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
    ctx.lineTo(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer);
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * outer, cy + Math.sin(a) * outer, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCornerSpiderweb(ctx, cx, cy, radius, flipX = 1, flipY = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(flipX, flipY);
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.72)';
  ctx.lineWidth = 2;

  const spokes = 6;
  for (let i = 0; i < spokes; i += 1) {
    const ang = (i / (spokes - 1)) * (Math.PI * 0.5);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(ang) * radius, Math.sin(ang) * radius);
    ctx.stroke();
  }

  for (let ring = 1; ring <= 4; ring += 1) {
    const r = (ring / 4.2) * radius;
    ctx.beginPath();
    for (let i = 0; i < spokes - 1; i += 1) {
      const a0 = (i / (spokes - 1)) * (Math.PI * 0.5);
      const a1 = ((i + 1) / (spokes - 1)) * (Math.PI * 0.5);
      const x0 = Math.cos(a0) * r;
      const y0 = Math.sin(a0) * r;
      const x1 = Math.cos(a1) * r;
      const y1 = Math.sin(a1) * r;
      const midA = (a0 + a1) * 0.5;
      const mx = Math.cos(midA) * (r * 0.78);
      const my = Math.sin(midA) * (r * 0.78);
      if (i === 0) ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(mx, my, x1, y1);
    }
    ctx.stroke();
  }

  // Tiny hanging spider thread & silhouette
  ctx.beginPath();
  ctx.moveTo(radius * 0.62, radius * 0.25);
  ctx.lineTo(radius * 0.62, radius * 0.25 + 64);
  ctx.stroke();
  ctx.fillStyle = '#09090b';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(radius * 0.62, radius * 0.25 + 72, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// 1. NATAL COZY TARTAN PLAID (Pinterest: Vintage Polaroid + tartan gingham + pine berries + gold filigree)
export function renderEventNatalPlaid(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Deep burgundy tartan plaid base
  ctx.fillStyle = '#6b1318';
  ctx.fillRect(0, 0, out.width, out.height);

  ctx.fillStyle = 'rgba(30, 61, 43, 0.55)';
  for (let x = 0; x < out.width; x += 92) ctx.fillRect(x, 0, 38, out.height);
  for (let y = 0; y < out.height; y += 92) ctx.fillRect(0, y, out.width, 38);

  ctx.fillStyle = 'rgba(201, 164, 92, 0.28)';
  for (let x = 19; x < out.width; x += 92) ctx.fillRect(x, 0, 3, out.height);
  for (let y = 19; y < out.height; y += 92) ctx.fillRect(0, y, out.width, 3);

  // Scalloped antique parchment inner card
  const cx = 64;
  const cy = 68;
  const cw = out.width - 128;
  const ch = out.height - 136;
  ctx.fillStyle = '#f4ead6';
  ctx.fillRect(cx, cy, cw, ch);
  drawPaperSpeckles(ctx, out.width, out.height, 'rgba(107, 19, 24, 0.06)', 150);
  drawScallopedLaceRect(ctx, cx, cy, cw, ch, '#f4ead6', 14);

  // Gold filigree inner border
  ctx.strokeStyle = '#c9a45c';
  ctx.lineWidth = 5;
  ctx.strokeRect(cx + 28, cy + 28, cw - 56, ch - 56);

  drawPineBranchAndBerries(ctx, cx + 22, cy + 26, 1, 1);
  drawPineBranchAndBerries(ctx, cx + cw - 22, cy + ch - 26, -1, -1);
  drawEightPointStar(ctx, cx + cw - 72, cy + 72, 22, '#c9a45c');
  drawEightPointStar(ctx, cx + 72, cy + ch - 72, 20, '#c9a45c');

  ctx.fillStyle = '#6b1318';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'MERRY CHRISTMAS').slice(0, 26).toUpperCase(), out.width / 2, cy + 106);
  ctx.fillStyle = '#1e3d2b';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('HOLIDAY EDITION  •  25 DESEMBER', out.width / 2, cy + 140);

  drawBespokeSlotGrid(ctx, photos, { x: cx + 58, y: cy + 178, w: cw - 116, h: ch - 328 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 6,
    borderCol: '#c9a45c',
    borderW: 5,
    gap: 24
  });

  ctx.fillStyle = '#6b1318';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO • HOLIDAY ARCHIVE', out.width / 2, cy + ch - 52);
  ctx.textAlign = 'left';
}

// 2. TAHUN BARU MIDNIGHT FIREWORKS (Pinterest: obsidian night, champagne gold fireworks & black tape Polaroid)
export function renderEventTahunBaruFireworks(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, out.height);
  sky.addColorStop(0, '#090b12');
  sky.addColorStop(0.55, '#131626');
  sky.addColorStop(1, '#1a1622');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, out.width, out.height);

  drawStarburstFirework(ctx, 138, 128, 86, '#d4af37');
  drawStarburstFirework(ctx, out.width - 134, 152, 72, '#e8c97a');
  drawStarburstFirework(ctx, out.width - 150, out.height - 140, 92, '#d4af37');
  drawEightPointStar(ctx, 154, out.height - 148, 28, '#fef08a');
  drawEightPointStar(ctx, out.width / 2 - 220, 98, 14, '#fde047');
  drawEightPointStar(ctx, out.width / 2 + 230, 108, 14, '#fde047');

  // Cream archival Polaroid mat inside midnight sky
  const mx = 74;
  const my = 186;
  const mw = out.width - 148;
  const mh = out.height - 320;
  ctx.fillStyle = '#f8f5ec';
  ctx.fillRect(mx, my, mw, mh);

  // Black matte gaffer/washi tape across top corners
  ctx.save();
  ctx.fillStyle = '#18181b';
  ctx.translate(mx + 20, my - 10);
  ctx.rotate(-0.34);
  ctx.fillRect(-52, -16, 104, 34);
  ctx.restore();
  ctx.save();
  ctx.fillStyle = '#18181b';
  ctx.translate(mx + mw - 20, my - 10);
  ctx.rotate(0.34);
  ctx.fillRect(-52, -16, 104, 34);
  ctx.restore();

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'HAPPY NEW YEAR!').slice(0, 24).toUpperCase(), out.width / 2, 106);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('MIDNIGHT COUNTDOWN  •  01 JANUARI', out.width / 2, 144);

  drawBespokeSlotGrid(ctx, photos, { x: mx + 44, y: my + 48, w: mw - 88, h: mh - 178 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 4,
    borderCol: '#18181b',
    borderW: 4,
    gap: 22
  });

  ctx.fillStyle = '#9e2a2b';
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.fillText('Welcome Midnight Chapter', out.width / 2, my + mh - 66);
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 19px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO • NEW YEAR EVE', out.width / 2, out.height - 54);
  ctx.textAlign = 'left';
}

// 3. RAMADHAN SAGE & LENTERA FANOUS (Pinterest: ivory parchment + sage Moorish ogee arch + hanging brass lanterns)
export function renderEventRamadhanArch(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#f5efe2';
  ctx.fillRect(0, 0, out.width, out.height);
  drawPaperSpeckles(ctx, out.width, out.height, 'rgba(46, 107, 94, 0.06)', 160);

  // Subtle Moroccan arch double frame
  const ax = 68;
  const ay = 74;
  const aw = out.width - 136;
  const ah = out.height - 148;
  ctx.strokeStyle = '#c5a04e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ax, ay + ah);
  ctx.lineTo(ax, ay + 190);
  ctx.quadraticCurveTo(ax + aw * 0.22, ay + 70, out.width / 2, ay);
  ctx.quadraticCurveTo(ax + aw * 0.78, ay + 70, ax + aw, ay + 190);
  ctx.lineTo(ax + aw, ay + ah);
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = '#2e6b5e';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ax + 24, ay + 24, aw - 48, ah - 48);

  drawFanousLantern(ctx, 166, ay + 128, 1.05, '#c5a04e', '#fef08a');
  drawFanousLantern(ctx, out.width - 166, ay + 128, 1.05, '#c5a04e', '#fef08a');
  drawCrescentMoon(ctx, out.width / 2, ay + 96, 26, '#c5a04e', '#f5efe2');
  drawEightPointStar(ctx, out.width / 2 + 26, ay + 84, 11, '#2e6b5e');

  ctx.fillStyle = '#2e6b5e';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'RAMADHAN KAREEM').slice(0, 26).toUpperCase(), out.width / 2, ay + 188);
  ctx.fillStyle = '#856422';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('MARHABAN YA RAMADHAN  •  EDITION', out.width / 2, ay + 224);

  drawBespokeSlotGrid(ctx, photos, { x: ax + 62, y: ay + 260, w: aw - 124, h: ah - 396 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 14,
    borderCol: '#c5a04e',
    borderW: 4,
    gap: 24
  });

  ctx.fillStyle = '#2e6b5e';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO • RAMADHAN EDITION', out.width / 2, ay + ah - 58);
  ctx.textAlign = 'left';
}

// 4. IDUL FITRI KETUPAT HERITAGE (Pinterest: deep emerald ketupat diamond border, scalloped lace mat & woven ketupat)
export function renderEventIdulFitriKetupat(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#14532d';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle woven diamond janur grid over emerald outer border
  ctx.strokeStyle = 'rgba(163, 230, 53, 0.22)';
  ctx.lineWidth = 3;
  for (let i = -out.height; i < out.width + out.height; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + out.height, out.height);
    ctx.moveTo(i + out.height, 0);
    ctx.lineTo(i, out.height);
    ctx.stroke();
  }

  const mx = 66;
  const my = 72;
  const mw = out.width - 132;
  const mh = out.height - 144;
  ctx.fillStyle = '#fbf6eb';
  ctx.fillRect(mx, my, mw, mh);
  drawScallopedLaceRect(ctx, mx, my, mw, mh, '#fbf6eb', 14);

  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 4;
  ctx.strokeRect(mx + 28, my + 28, mw - 56, mh - 56);

  drawKetupatOrnament(ctx, mx + 72, my + 78, 44, -0.22);
  drawKetupatOrnament(ctx, mx + mw - 72, my + mh - 96, 44, 0.22);
  drawCrescentMoon(ctx, mx + mw - 76, my + 74, 24, '#ca8a04', '#fbf6eb');
  drawEightPointStar(ctx, mx + mw - 54, my + 62, 10, '#15803d');

  ctx.fillStyle = '#14532d';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'SELAMAT IDUL FITRI').slice(0, 24).toUpperCase(), out.width / 2, my + 114);
  ctx.fillStyle = '#4d7c0f';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('MINAL AIDIN WAL FAIZIN  •  MOHON MAAF LAHIR BATIN', out.width / 2, my + 150);

  drawBespokeSlotGrid(ctx, photos, { x: mx + 60, y: my + 188, w: mw - 120, h: mh - 340 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 10,
    borderCol: '#15803d',
    borderW: 4,
    gap: 24
  });

  ctx.fillStyle = '#14532d';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO • EID MUBARAK', out.width / 2, my + mh - 58);
  ctx.textAlign = 'left';
}

// 5. IDUL ADHA MUBARAK MOSAIC (Pinterest: desert teal Moroccan tile border, copper gold & twin crescent lanterns)
export function renderEventIdulAdhaMubarak(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#0f3d3e';
  ctx.fillRect(0, 0, out.width, out.height);

  // Geometric copper-gold Moroccan diamonds along perimeter
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
  ctx.lineWidth = 3;
  for (let x = 24; x < out.width; x += 68) {
    ctx.strokeRect(x, 18, 28, 28);
    ctx.strokeRect(x, out.height - 46, 28, 28);
  }

  const px = 64;
  const py = 74;
  const pw = out.width - 128;
  const ph = out.height - 148;
  ctx.fillStyle = '#faf3e0';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 5;
  ctx.strokeRect(px + 22, py + 22, pw - 44, ph - 44);

  drawFanousLantern(ctx, px + 88, py + 94, 0.9, '#b45309', '#fde68a');
  drawFanousLantern(ctx, px + pw - 88, py + 94, 0.9, '#b45309', '#fde68a');
  drawEightPointStar(ctx, out.width / 2, py + 62, 20, '#d97706');

  ctx.fillStyle = '#0f3d3e';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'IDUL ADHA MUBARAK').slice(0, 26).toUpperCase(), out.width / 2, py + 132);
  ctx.fillStyle = '#b45309';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('10 DZULHIJJAH  •  IKHLAS & BERBAGI KEBERKAHAN', out.width / 2, py + 168);

  drawBespokeSlotGrid(ctx, photos, { x: px + 56, y: py + 206, w: pw - 112, h: ph - 344 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 12,
    borderCol: '#d97706',
    borderW: 4,
    gap: 24
  });

  ctx.fillStyle = '#0f3d3e';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(watermark || 'KANDRA STUDIO • EID AL-ADHA', out.width / 2, py + ph - 54);
  ctx.textAlign = 'left';
}

// 6. HUT RI 17 AGUSTUS MERDEKA (Pinterest: radiating sunburst red/cream rays, crimson clouds & retro badge)
export function renderEventHutRiMerdeka(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Aged vintage cream sky background
  ctx.fillStyle = '#efe5cf';
  ctx.fillRect(0, 0, out.width, out.height);

  // Radiating crimson sunburst wedges from center
  const cx = out.width / 2;
  const cy = out.height * 0.48;
  const rays = 24;
  ctx.save();
  ctx.fillStyle = '#a91d22';
  for (let i = 0; i < rays; i += 2) {
    const a0 = (i / rays) * Math.PI * 2;
    const a1 = ((i + 1) / rays) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a0) * 1400, cy + Math.sin(a0) * 1400);
    ctx.lineTo(cx + Math.cos(a1) * 1400, cy + Math.sin(a1) * 1400);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Mega Mendung scalloped crimson clouds along top & bottom edges
  ctx.save();
  ctx.fillStyle = '#7f1d1d';
  for (let x = 40; x < out.width; x += 120) {
    ctx.beginPath();
    ctx.arc(x, 12, 74, 0, Math.PI, false);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 40, out.height - 12, 74, Math.PI, 0, false);
    ctx.fill();
  }
  ctx.restore();

  // Distressed vintage cream cartouche panel
  const mx = 74;
  const my = 86;
  const mw = out.width - 148;
  const mh = out.height - 172;
  ctx.fillStyle = '#f6eedb';
  ctx.fillRect(mx, my, mw, mh);
  drawPaperSpeckles(ctx, out.width, out.height, 'rgba(127, 29, 29, 0.08)', 200);

  ctx.strokeStyle = '#a91d22';
  ctx.lineWidth = 6;
  ctx.strokeRect(mx + 22, my + 22, mw - 44, mh - 44);
  ctx.strokeStyle = '#d9b664';
  ctx.lineWidth = 3;
  ctx.strokeRect(mx + 34, my + 34, mw - 68, mh - 68);

  drawEightPointStar(ctx, mx + 72, my + 78, 22, '#a91d22');
  drawEightPointStar(ctx, mx + mw - 72, my + 78, 22, '#a91d22');

  ctx.fillStyle = '#a91d22';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'DIRGAHAYU RI // MERDEKA').slice(0, 26).toUpperCase(), out.width / 2, my + 106);
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 18px "Space Mono", monospace';
  ctx.fillText('17 AGUSTUS  •  EDISI NUSANTARA RETRO', out.width / 2, my + 144);

  drawBespokeSlotGrid(ctx, photos, { x: mx + 56, y: my + 180, w: mw - 112, h: mh - 320 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 4,
    borderCol: '#a91d22',
    borderW: 5,
    gap: 24
  });

  ctx.fillStyle = '#a91d22';
  ctx.font = 'bold 21px "Space Mono", monospace';
  ctx.fillText(watermark || 'MERDEKA! • KANDRA STUDIO', out.width / 2, my + mh - 52);
  ctx.textAlign = 'left';
}

// 7. HALLOWEEN SPOOKY POLAROID (Pinterest: pitch black + rusted orange checker, corner spiderwebs & bat silhouettes)
export function renderEventHalloweenSpooky(out, { photos, isStrip, cols = 2, rows = 2, title, watermark, strictSlots = false }) {
  out.width = 1140;
  out.height = 1660;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  ctx.fillStyle = '#0d0d10';
  ctx.fillRect(0, 0, out.width, out.height);

  // Subtle rusted-orange checkerboard frame border around edges
  const cell = 38;
  ctx.fillStyle = '#7c2d12';
  for (let y = 0; y < out.height; y += cell) {
    for (let x = 0; x < out.width; x += cell) {
      if ((Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0) {
        if (x < 68 || x > out.width - 106 || y < 68 || y > out.height - 106) {
          ctx.fillRect(x, y, cell, cell);
        }
      }
    }
  }

  // Charcoal matte stage with crisp bone-cream inner card
  const cx = 62;
  const cy = 68;
  const cw = out.width - 124;
  const ch = out.height - 136;
  ctx.fillStyle = '#18181b';
  ctx.fillRect(cx, cy, cw, ch);
  ctx.strokeStyle = '#e86a17';
  ctx.lineWidth = 4;
  ctx.strokeRect(cx + 18, cy + 18, cw - 36, ch - 36);

  drawCornerSpiderweb(ctx, cx + 18, cy + 18, 175, 1, 1);
  drawCornerSpiderweb(ctx, cx + cw - 18, cy + ch - 18, 175, -1, -1);

  // Glowing pumpkin circle badge bottom-left
  ctx.save();
  ctx.fillStyle = '#e86a17';
  ctx.beginPath();
  ctx.arc(cx + 88, cy + ch - 68, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#166534';
  ctx.fillRect(cx + 83, cy + ch - 106, 10, 14);
  ctx.fillStyle = '#0d0d10';
  // Jack-o'-lantern triangular eyes & grin
  ctx.beginPath();
  ctx.moveTo(cx + 76, cy + ch - 76); ctx.lineTo(cx + 82, cy + ch - 68); ctx.lineTo(cx + 70, cy + ch - 68);
  ctx.moveTo(cx + 100, cy + ch - 76); ctx.lineTo(cx + 106, cy + ch - 68); ctx.lineTo(cx + 94, cy + ch - 68);
  ctx.fill();
  ctx.fillRect(cx + 75, cy + ch - 58, 26, 5);
  ctx.restore();

  ctx.fillStyle = '#f2ede0';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText((title || 'SPOOKY NIGHT // OCT 31').slice(0, 26).toUpperCase(), out.width / 2, cy + 104);
  ctx.fillStyle = '#fb923c';
  ctx.font = 'bold 17px "Space Mono", monospace';
  ctx.fillText('TRICK OR TREAT  •  RETRO HALLOWEEN POLAROID', out.width / 2, cy + 140);

  drawBespokeSlotGrid(ctx, photos, { x: cx + 56, y: cy + 176, w: cw - 112, h: ch - 322 }, {
    isStrip,
    cols,
    rows,
    strictSlots,
    radius: 6,
    borderCol: '#f2ede0',
    borderW: 5,
    gap: 24
  });

  ctx.fillStyle = '#f2ede0';
  ctx.font = 'bold 20px "Space Mono", monospace';
  ctx.fillText(watermark || 'BOO! • KANDRA STUDIO HALLOWEEN', out.width / 2, cy + ch - 56);
  ctx.textAlign = 'left';
}
