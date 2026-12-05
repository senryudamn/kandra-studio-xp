import { PRINT_TEMPLATES, BG_PATTERNS, buildFinalPrintCanvas } from './renderer.js';

export const STICKER_CATEGORIES = [
  { id: 'pita', label: 'Pita & Coquette' },
  { id: 'bunga', label: 'Bunga & Alam' },
  { id: 'love', label: 'Love & Couple' },
  { id: 'y2k', label: 'Sparkle & Y2K' },
  { id: 'bday', label: 'Ulang Tahun' },
  { id: 'xp', label: 'Retro XP' }
];

// 126 elemen stiker & ornamen (12 gratis + 114 Pro)
export const STICKER_CATALOG = [
  // ================= 1. PITA & COQUETTE (22) =================
  { id: 'bow-pink', cat: 'pita', type: 'vector', shape: 'bow', color: '#f472b6', stroke: '#9d174d', label: 'Pita Pink', isPro: false },
  { id: 'washi-pink', cat: 'pita', type: 'vector', shape: 'washi', color: '#fbcfe8', stroke: '#f472b6', label: 'Washi Pink', isPro: false },
  { id: 'bow-red', cat: 'pita', type: 'vector', shape: 'bow', color: '#e11d48', stroke: '#881337', label: 'Pita Cherry', isPro: true },
  { id: 'bow-cream', cat: 'pita', type: 'vector', shape: 'bow', color: '#fef3c7', stroke: '#b45309', label: 'Pita Cream', isPro: true },
  { id: 'bow-black', cat: 'pita', type: 'vector', shape: 'bow', color: '#18181b', stroke: '#f4f4f5', label: 'Pita Noir', isPro: true },
  { id: 'bow-blue', cat: 'pita', type: 'vector', shape: 'bow', color: '#60a5fa', stroke: '#1d4ed8', label: 'Pita Sky', isPro: true },
  { id: 'bow-lilac', cat: 'pita', type: 'vector', shape: 'bow', color: '#c084fc', stroke: '#6b21a8', label: 'Pita Lilac', isPro: true },
  { id: 'bow-mint', cat: 'pita', type: 'vector', shape: 'bow', color: '#6ee7b7', stroke: '#047857', label: 'Pita Mint', isPro: true },
  { id: 'washi-check', cat: 'pita', type: 'vector', shape: 'washi', color: '#fde68a', stroke: '#d97706', label: 'Washi Gold', isPro: true },
  { id: 'washi-blue', cat: 'pita', type: 'vector', shape: 'washi', color: '#bfdbfe', stroke: '#2563eb', label: 'Washi Sky', isPro: true },
  { id: 'pearl-arc', cat: 'pita', type: 'vector', shape: 'pearls', color: '#fff7ed', stroke: '#d6d3d1', label: 'Mutiara', isPro: true },
  { id: 'lace-heart', cat: 'pita', type: 'vector', shape: 'ribbon-heart', color: '#fb7185', stroke: '#fff1f2', label: 'Lace Heart', isPro: true },
  { id: 'bdg-coquette', cat: 'pita', type: 'badge', text: 'coquette ♡', bg: '#fff1f2', fg: '#be185d', border: '#f472b6', isPro: true },
  { id: 'bdg-sweet', cat: 'pita', type: 'badge', text: 'SWEETIE', bg: '#fbcfe8', fg: '#831843', border: '#ffffff', isPro: true },
  { id: 'bdg-angel', cat: 'pita', type: 'badge', text: 'ANGEL BABY', bg: '#fdf4ff', fg: '#7e22ce', border: '#d8b4fe', isPro: true },
  { id: 'bdg-cutie', cat: 'pita', type: 'badge', text: 'CUTIE PIE', bg: '#fef3c7', fg: '#92400e', border: '#f59e0b', isPro: true },
  { id: 'em-ribbon', cat: 'pita', type: 'emoji', glyph: '🎀', label: 'Ribbon', isPro: true },
  { id: 'em-ballet', cat: 'pita', type: 'emoji', glyph: '🩰', label: 'Ballet', isPro: true },
  { id: 'em-swan', cat: 'pita', type: 'emoji', glyph: '🦢', label: 'Swan', isPro: true },
  { id: 'em-cherry', cat: 'pita', type: 'emoji', glyph: '🍒', label: 'Cherry', isPro: true },
  { id: 'em-strawb', cat: 'pita', type: 'emoji', glyph: '🍓', label: 'Berry', isPro: true },
  { id: 'em-letter', cat: 'pita', type: 'emoji', glyph: '💌', label: 'Letter', isPro: true },

  // ================= 2. BUNGA & ALAM (22) =================
  { id: 'fl-daisy', cat: 'bunga', type: 'vector', shape: 'flower', color: '#ffffff', center: '#facc15', stroke: '#94a3b8', label: 'Daisy', isPro: false },
  { id: 'fl-sakura', cat: 'bunga', type: 'vector', shape: 'flower', color: '#fbcfe8', center: '#f43f5e', stroke: '#ec4899', label: 'Sakura', isPro: false },
  { id: 'fl-lilac', cat: 'bunga', type: 'vector', shape: 'flower', color: '#d8b4fe', center: '#fde047', stroke: '#7e22ce', label: 'Lilac', isPro: true },
  { id: 'fl-sky', cat: 'bunga', type: 'vector', shape: 'flower', color: '#93c5fd', center: '#fef08a', stroke: '#1d4ed8', label: 'Blue Bloom', isPro: true },
  { id: 'fl-sun', cat: 'bunga', type: 'vector', shape: 'flower', color: '#facc15', center: '#78350f', stroke: '#b45309', label: 'Sunflower', isPro: true },
  { id: 'fl-peach', cat: 'bunga', type: 'vector', shape: 'flower', color: '#fdba74', center: '#fff7ed', stroke: '#ea580c', label: 'Peach', isPro: true },
  { id: 'fl-clover', cat: 'bunga', type: 'vector', shape: 'clover', color: '#4ade80', stroke: '#15803d', label: 'Clover 4', isPro: true },
  { id: 'fl-cloud', cat: 'bunga', type: 'vector', shape: 'cloud', color: '#ffffff', stroke: '#93c5fd', label: 'Awan Cute', isPro: true },
  { id: 'em-blossom', cat: 'bunga', type: 'emoji', glyph: '🌸', label: 'Sakura', isPro: true },
  { id: 'em-hibiscus', cat: 'bunga', type: 'emoji', glyph: '🌺', label: 'Hibiscus', isPro: true },
  { id: 'em-tulip', cat: 'bunga', type: 'emoji', glyph: '🌷', label: 'Tulip', isPro: true },
  { id: 'em-rose', cat: 'bunga', type: 'emoji', glyph: '🌹', label: 'Rose', isPro: true },
  { id: 'em-sunfl', cat: 'bunga', type: 'emoji', glyph: '🌻', label: 'Sun', isPro: true },
  { id: 'em-bouquet', cat: 'bunga', type: 'emoji', glyph: '💐', label: 'Bouquet', isPro: true },
  { id: 'em-lotus', cat: 'bunga', type: 'emoji', glyph: '🪷', label: 'Lotus', isPro: true },
  { id: 'em-butterfly', cat: 'bunga', type: 'emoji', glyph: '🦋', label: 'Butterfly', isPro: true },
  { id: 'em-clover', cat: 'bunga', type: 'emoji', glyph: '🍀', label: 'Lucky', isPro: true },
  { id: 'em-rainbow', cat: 'bunga', type: 'emoji', glyph: '🌈', label: 'Rainbow', isPro: true },
  { id: 'em-moon', cat: 'bunga', type: 'emoji', glyph: '🌙', label: 'Moon', isPro: true },
  { id: 'em-leaf', cat: 'bunga', type: 'emoji', glyph: '🌿', label: 'Herb', isPro: true },
  { id: 'em-mushroom', cat: 'bunga', type: 'emoji', glyph: '🍄', label: 'Shroom', isPro: true },
  { id: 'bdg-bloom', cat: 'bunga', type: 'badge', text: 'IN BLOOM ✿', bg: '#ecfdf5', fg: '#047857', border: '#34d399', isPro: true },

  // ================= 3. LOVE & COUPLE (22) =================
  { id: 'lv-pxheart', cat: 'love', type: 'vector', shape: 'pixel-heart', color: '#ef4444', stroke: '#7f1d1d', label: 'Pixel Heart', isPro: false },
  { id: 'bdg-ldr', cat: 'love', type: 'badge', text: 'LDR VIBES ♡', bg: '#0f766e', fg: '#ffffff', border: '#5eead4', isPro: false },
  { id: 'lv-pxpink', cat: 'love', type: 'vector', shape: 'pixel-heart', color: '#f472b6', stroke: '#9d174d', label: 'Pink Pixel', isPro: true },
  { id: 'lv-pxblue', cat: 'love', type: 'vector', shape: 'pixel-heart', color: '#38bdf8', stroke: '#0369a1', label: 'Blue Pixel', isPro: true },
  { id: 'lv-double', cat: 'love', type: 'vector', shape: 'ribbon-heart', color: '#ec4899', stroke: '#fef08a', label: 'Heart Glow', isPro: true },
  { id: 'bdg-soulmate', cat: 'love', type: 'badge', text: 'SOULMATE', bg: '#e11d48', fg: '#ffffff', border: '#fda4af', isPro: true },
  { id: 'bdg-myfav', cat: 'love', type: 'badge', text: 'MY FAV ♡', bg: '#111827', fg: '#f9a8d4', border: '#f472b6', isPro: true },
  { id: 'bdg-match', cat: 'love', type: 'badge', text: '100% MATCH', bg: '#a7f432', fg: '#0f172a', border: '#0f172a', isPro: true },
  { id: 'bdg-bestie', cat: 'love', type: 'badge', text: 'BESTIE 4EVER', bg: '#7c3aed', fg: '#ffffff', border: '#ddd6fe', isPro: true },
  { id: 'bdg-xoxo', cat: 'love', type: 'badge', text: 'XOXO 💋', bg: '#ffe4e6', fg: '#be123c', border: '#fb7185', isPro: true },
  { id: 'bdg-missu', cat: 'love', type: 'badge', text: 'MISS U LOTS', bg: '#eff6ff', fg: '#1d4ed8', border: '#60a5fa', isPro: true },
  { id: 'bdg-us', cat: 'love', type: 'badge', text: 'YOU + ME', bg: '#fef2f2', fg: '#dc2626', border: '#ef4444', isPro: true },
  { id: 'em-hearts', cat: 'love', type: 'emoji', glyph: '💕', label: 'Two Hearts', isPro: true },
  { id: 'em-sparkheart', cat: 'love', type: 'emoji', glyph: '💖', label: 'Spark Heart', isPro: true },
  { id: 'em-cupid', cat: 'love', type: 'emoji', glyph: '💘', label: 'Cupid', isPro: true },
  { id: 'em-ribbonh', cat: 'love', type: 'emoji', glyph: '💝', label: 'Gift Heart', isPro: true },
  { id: 'em-ring', cat: 'love', type: 'emoji', glyph: '💍', label: 'Ring', isPro: true },
  { id: 'em-kiss', cat: 'love', type: 'emoji', glyph: '💋', label: 'Kiss', isPro: true },
  { id: 'em-bear', cat: 'love', type: 'emoji', glyph: '🧸', label: 'Teddy', isPro: true },
  { id: 'em-lock', cat: 'love', type: 'emoji', glyph: '🔐', label: 'Lock', isPro: true },
  { id: 'em-pinkh', cat: 'love', type: 'emoji', glyph: '🩷', label: 'Pink Heart', isPro: true },
  { id: 'em-whiteh', cat: 'love', type: 'emoji', glyph: '🤍', label: 'White Heart', isPro: true },

  // ================= 4. SPARKLE & Y2K (22) =================
  { id: 'y2k-star-w', cat: 'y2k', type: 'vector', shape: 'sparkle', color: '#ffffff', stroke: '#38bdf8', label: 'Sparkle 4', isPro: false },
  { id: 'bdg-2006', cat: 'y2k', type: 'badge', text: '✦ 2006 ✦', bg: '#0f172a', fg: '#38bdf8', border: '#38bdf8', isPro: false },
  { id: 'y2k-star-g', cat: 'y2k', type: 'vector', shape: 'sparkle', color: '#fde047', stroke: '#d97706', label: 'Gold Star', isPro: true },
  { id: 'y2k-star-p', cat: 'y2k', type: 'vector', shape: 'sparkle', color: '#f9a8d4', stroke: '#db2777', label: 'Pink Star', isPro: true },
  { id: 'y2k-cluster', cat: 'y2k', type: 'vector', shape: 'sparkle-cluster', color: '#fef08a', stroke: '#ffffff', label: 'Cluster', isPro: true },
  { id: 'y2k-cd', cat: 'y2k', type: 'vector', shape: 'cd', color: '#e2e8f0', stroke: '#38bdf8', label: 'CD-R Y2K', isPro: true },
  { id: 'y2k-halo', cat: 'y2k', type: 'vector', shape: 'halo', color: '#fde047', stroke: '#ffffff', label: 'Angel Halo', isPro: true },
  { id: 'y2k-star5', cat: 'y2k', type: 'vector', shape: 'star5', color: '#a7f432', stroke: '#0f172a', label: 'Neon Star', isPro: true },
  { id: 'bdg-digicam', cat: 'y2k', type: 'badge', text: 'DIGICAM RAW', bg: '#1e293b', fg: '#fb923c', border: '#fb923c', isPro: true },
  { id: 'bdg-cyber', cat: 'y2k', type: 'badge', text: 'CYBER ANGEL', bg: '#e0f2fe', fg: '#0369a1', border: '#0284c7', isPro: true },
  { id: 'bdg-main', cat: 'y2k', type: 'badge', text: 'MAIN CHAR ★', bg: '#18181b', fg: '#fde047', border: '#fde047', isPro: true },
  { id: 'bdg-cool', cat: 'y2k', type: 'badge', text: 'COOL KIDS', bg: '#38bdf8', fg: '#0f172a', border: '#ffffff', isPro: true },
  { id: 'bdg-vip', cat: 'y2k', type: 'badge', text: 'VIP PASS', bg: '#f59e0b', fg: '#111827', border: '#fef3c7', isPro: true },
  { id: 'bdg-nofilt', cat: 'y2k', type: 'badge', text: 'NO FILTER', bg: '#ffffff', fg: '#111827', border: '#111827', isPro: true },
  { id: 'em-sparkles', cat: 'y2k', type: 'emoji', glyph: '✨', label: 'Sparkles', isPro: true },
  { id: 'em-dizzy', cat: 'y2k', type: 'emoji', glyph: '💫', label: 'Orbit', isPro: true },
  { id: 'em-bolt', cat: 'y2k', type: 'emoji', glyph: '⚡', label: 'Bolt', isPro: true },
  { id: 'em-cd', cat: 'y2k', type: 'emoji', glyph: '💿', label: 'Disc', isPro: true },
  { id: 'em-headph', cat: 'y2k', type: 'emoji', glyph: '🎧', label: 'Audio', isPro: true },
  { id: 'em-tape', cat: 'y2k', type: 'emoji', glyph: '📼', label: 'VHS', isPro: true },
  { id: 'em-alien', cat: 'y2k', type: 'emoji', glyph: '👾', label: 'Pixel', isPro: true },
  { id: 'em-fire', cat: 'y2k', type: 'emoji', glyph: '🔥', label: 'Fire', isPro: true },

  // ================= 5. ULANG TAHUN & PARTY (18) =================
  { id: 'bd-crown', cat: 'bday', type: 'vector', shape: 'crown', color: '#facc15', stroke: '#92400e', label: 'Mahkota', isPro: false },
  { id: 'bdg-hbd', cat: 'bday', type: 'badge', text: 'HAPPY BDAY! 🎉', bg: '#ec4899', fg: '#ffffff', border: '#fde047', isPro: false },
  { id: 'bd-crown-p', cat: 'bday', type: 'vector', shape: 'crown', color: '#f9a8d4', stroke: '#9d174d', label: 'Crown Pink', isPro: true },
  { id: 'bd-partyhat', cat: 'bday', type: 'vector', shape: 'party-hat', color: '#38bdf8', stroke: '#f43f5e', label: 'Topi Party', isPro: true },
  { id: 'bd-balloon', cat: 'bday', type: 'vector', shape: 'balloon', color: '#fb7185', stroke: '#facc15', label: 'Balon Duo', isPro: true },
  { id: 'bdg-levelup', cat: 'bday', type: 'badge', text: 'LEVEL UP +1', bg: '#a7f432', fg: '#0f172a', border: '#0f172a', isPro: true },
  { id: 'bdg-bdaygirl', cat: 'bday', type: 'badge', text: 'BDAY STAR ★', bg: '#fef08a', fg: '#854d0e', border: '#eab308', isPro: true },
  { id: 'bdg-makewish', cat: 'bday', type: 'badge', text: 'MAKE A WISH', bg: '#312e81', fg: '#fde68a', border: '#c4b5fd', isPro: true },
  { id: 'bdg-cheers', cat: 'bday', type: 'badge', text: 'CHEERS! 🥂', bg: '#fffbeb', fg: '#b45309', border: '#f59e0b', isPro: true },
  { id: 'bdg-party', cat: 'bday', type: 'badge', text: 'PARTY MODE', bg: '#9333ea', fg: '#ffffff', border: '#f472b6', isPro: true },
  { id: 'em-cake', cat: 'bday', type: 'emoji', glyph: '🎂', label: 'Cake', isPro: true },
  { id: 'em-cupcake', cat: 'bday', type: 'emoji', glyph: '🧁', label: 'Cupcake', isPro: true },
  { id: 'em-confetti', cat: 'bday', type: 'emoji', glyph: '🎉', label: 'Confetti', isPro: true },
  { id: 'em-balloon', cat: 'bday', type: 'emoji', glyph: '🎈', label: 'Balloon', isPro: true },
  { id: 'em-gift', cat: 'bday', type: 'emoji', glyph: '🎁', label: 'Gift', isPro: true },
  { id: 'em-candle', cat: 'bday', type: 'emoji', glyph: '🕯️', label: 'Candle', isPro: true },
  { id: 'em-crown', cat: 'bday', type: 'emoji', glyph: '👑', label: 'Crown', isPro: true },
  { id: 'em-trophy', cat: 'bday', type: 'emoji', glyph: '🏆', label: 'Trophy', isPro: true },

  // ================= 6. RETRO XP & STEMPEL (20) =================
  { id: 'xp-cursor', cat: 'xp', type: 'vector', shape: 'cursor', color: '#ffffff', stroke: '#0f172a', label: 'Kursor XP', isPro: false },
  { id: 'bdg-kandra', cat: 'xp', type: 'badge', text: 'KANDRA.EXE', bg: '#0058e6', fg: '#ffffff', border: '#93c5fd', isPro: false },
  { id: 'xp-folder', cat: 'xp', type: 'vector', shape: 'folder', color: '#fbbf24', stroke: '#92400e', label: 'Folder XP', isPro: true },
  { id: 'xp-floppy', cat: 'xp', type: 'vector', shape: 'floppy', color: '#2563eb', stroke: '#0f172a', label: 'Disket', isPro: true },
  { id: 'xp-rec', cat: 'xp', type: 'badge', text: '● REC HD', bg: '#090d14', fg: '#ef4444', border: '#ef4444', isPro: true },
  { id: 'bdg-saved', cat: 'xp', type: 'badge', text: 'SAVED ✓', bg: '#22c55e', fg: '#ffffff', border: '#14532d', isPro: true },
  { id: 'bdg-mem', cat: 'xp', type: 'badge', text: 'MEMORIES.JPG', bg: '#ece9d8', fg: '#0a246a', border: '#003c9d', isPro: true },
  { id: 'bdg-404', cat: 'xp', type: 'badge', text: 'ERR 404: CUTE', bg: '#d4d0c8', fg: '#111827', border: '#111827', isPro: true },
  { id: 'bdg-load', cat: 'xp', type: 'badge', text: 'LOADING... 99%', bg: '#1e3a8a', fg: '#a7f432', border: '#60a5fa', isPro: true },
  { id: 'bdg-online', cat: 'xp', type: 'badge', text: '● ONLINE', bg: '#ecfdf5', fg: '#15803d', border: '#22c55e', isPro: true },
  { id: 'bdg-ygy', cat: 'xp', type: 'badge', text: 'CORE MEMORY', bg: '#0f172a', fg: '#fde047', border: '#a7f432', isPro: true },
  { id: 'bdg-win', cat: 'xp', type: 'badge', text: 'WINDOWS XP', bg: '#2563eb', fg: '#ffffff', border: '#f59e0b', isPro: true },
  { id: 'em-pc', cat: 'xp', type: 'emoji', glyph: '🖥️', label: 'Monitor', isPro: true },
  { id: 'em-floppy', cat: 'xp', type: 'emoji', glyph: '💾', label: 'Floppy', isPro: true },
  { id: 'em-cam', cat: 'xp', type: 'emoji', glyph: '📷', label: 'Cam', isPro: true },
  { id: 'em-music', cat: 'xp', type: 'emoji', glyph: '🎵', label: 'Music', isPro: true },
  { id: 'em-game', cat: 'xp', type: 'emoji', glyph: '🕹️', label: 'Arcade', isPro: true },
  { id: 'em-mail', cat: 'xp', type: 'emoji', glyph: '📧', label: 'Mail', isPro: true },
  { id: 'em-clock', cat: 'xp', type: 'emoji', glyph: '⏳', label: 'Hourglass', isPro: true },
  { id: 'em-star', cat: 'xp', type: 'emoji', glyph: '🌟', label: 'Star', isPro: true }
];

// =========================================================
// RENDERER STIKER VECTOR / BADGE / EMOJI / FOTO PASANGAN
// =========================================================
function drawVectorShape(ctx, item, baseSize) {
  const s = baseSize / 100;
  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (item.shape === 'bow') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke || '#111';
    ctx.lineWidth = 4;
    // Ekor pita
    ctx.beginPath();
    ctx.moveTo(-6, 6);
    ctx.lineTo(-32, 46);
    ctx.lineTo(-14, 38);
    ctx.lineTo(-2, 12);
    ctx.lineTo(14, 38);
    ctx.lineTo(32, 46);
    ctx.lineTo(6, 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Sayap kiri & kanan
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-48, -42, -62, 26, 0, 8);
    ctx.bezierCurveTo(62, 26, 48, -42, 0, 0);
    ctx.fill();
    ctx.stroke();
    // Simpul tengah
    ctx.beginPath();
    ctx.arc(0, 3, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'washi') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.88;
    ctx.beginPath();
    ctx.moveTo(-58, -16);
    ctx.lineTo(58, -16);
    ctx.lineTo(52, -8);
    ctx.lineTo(58, 0);
    ctx.lineTo(52, 8);
    ctx.lineTo(58, 16);
    ctx.lineTo(-58, 16);
    ctx.lineTo(-52, 8);
    ctx.lineTo(-58, 0);
    ctx.lineTo(-52, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'pearls') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 2.5;
    for (let i = -3; i <= 3; i += 1) {
      const x = i * 16;
      const y = Math.abs(i) * Math.abs(i) * 2.2 - 12;
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (item.shape === 'flower') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke || '#333';
    ctx.lineWidth = 3;
    for (let i = 0; i < 6; i += 1) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 22, Math.sin(a) * 22, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fillStyle = item.center || '#facc15';
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'clover') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 3.5;
    for (let i = 0; i < 4; i += 1) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 18, Math.sin(a) * 18, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(6, 38, 18, 46);
    ctx.stroke();
  } else if (item.shape === 'cloud') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-22, 8, 18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.arc(-4, -8, 22, Math.PI, Math.PI * 2);
    ctx.arc(22, 6, 18, Math.PI * 1.5, Math.PI * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'pixel-heart') {
    const grid = [
      '01100110',
      '11111111',
      '11111111',
      '11111111',
      '01111110',
      '00111100',
      '00011000'
    ];
    const cell = 11;
    const ox = -(grid[0].length * cell) / 2;
    const oy = -(grid.length * cell) / 2;
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 2;
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c += 1) {
        if (row[c] === '1') {
          ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
          ctx.strokeRect(ox + c * cell, oy + r * cell, cell, cell);
        }
      }
    });
  } else if (item.shape === 'ribbon-heart') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 34);
    ctx.bezierCurveTo(-48, 4, -46, -38, 0, -14);
    ctx.bezierCurveTo(46, -38, 48, 4, 0, 34);
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'sparkle' || item.shape === 'sparkle-cluster') {
    const drawStar4 = (ox, oy, r) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const rad = i % 2 === 0 ? r : r * 0.24;
        const a = (i * Math.PI) / 4;
        const px = ox + Math.cos(a) * rad;
        const py = oy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 3;
    if (item.shape === 'sparkle') {
      drawStar4(0, 0, 44);
    } else {
      drawStar4(-12, -6, 30);
      drawStar4(22, -22, 16);
      drawStar4(18, 22, 20);
    }
  } else if (item.shape === 'star5') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const r = i % 2 === 0 ? 42 : 18;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'cd') {
    const grad = ctx.createConicGradient(0, 0, 0);
    grad.addColorStop(0, '#e2e8f0');
    grad.addColorStop(0.25, '#93c5fd');
    grad.addColorStop(0.5, '#fbcfe8');
    grad.addColorStop(0.75, '#a7f3d0');
    grad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.stroke();
  } else if (item.shape === 'halo') {
    ctx.strokeStyle = item.color;
    ctx.lineWidth = 10;
    ctx.shadowColor = item.color;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (item.shape === 'crown') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-40, 26);
    ctx.lineTo(-46, -18);
    ctx.lineTo(-18, 4);
    ctx.lineTo(0, -30);
    ctx.lineTo(18, 4);
    ctx.lineTo(46, -18);
    ctx.lineTo(40, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'party-hat') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(34, 34);
    ctx.lineTo(-34, 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.stroke;
    ctx.beginPath();
    ctx.arc(0, -46, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'balloon') {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, 18);
    ctx.lineTo(-18, 48);
    ctx.moveTo(16, 12);
    ctx.lineTo(14, 46);
    ctx.stroke();
    ctx.fillStyle = item.color;
    ctx.strokeStyle = '#0f172a';
    ctx.beginPath();
    ctx.ellipse(-14, -8, 22, 28, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = item.stroke;
    ctx.beginPath();
    ctx.ellipse(16, -16, 20, 26, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'cursor') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, -40);
    ctx.lineTo(-22, 30);
    ctx.lineTo(-4, 14);
    ctx.lineTo(10, 42);
    ctx.lineTo(22, 36);
    ctx.lineTo(8, 8);
    ctx.lineTo(30, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'folder') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-42, -26);
    ctx.lineTo(-10, -26);
    ctx.lineTo(-2, -16);
    ctx.lineTo(42, -16);
    ctx.lineTo(42, 32);
    ctx.lineTo(-42, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (item.shape === 'floppy') {
    ctx.fillStyle = item.color;
    ctx.strokeStyle = item.stroke;
    ctx.lineWidth = 4;
    ctx.fillRect(-36, -36, 72, 72);
    ctx.strokeRect(-36, -36, 72, 72);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(-18, -36, 36, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-24, 2, 48, 30);
  }

  ctx.restore();
}

function drawBadgeSticker(ctx, item, baseSize) {
  const fontSize = Math.max(14, Math.round(baseSize * 0.24));
  ctx.save();
  ctx.font = `800 ${fontSize}px "Space Mono", monospace`;
  const textW = ctx.measureText(item.text).width;
  const padX = fontSize * 0.72;
  const padY = fontSize * 0.45;
  const bw = textW + padX * 2;
  const bh = fontSize + padY * 2;

  ctx.fillStyle = item.bg || '#111827';
  ctx.strokeStyle = item.border || '#ffffff';
  ctx.lineWidth = Math.max(2.5, baseSize * 0.03);
  ctx.beginPath();
  ctx.roundRect(-bw / 2, -bh / 2, bw, bh, bh / 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = item.fg || '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(item.text, 0, 1);
  ctx.restore();
}

function drawPhotoSticker(ctx, sticker, baseSize) {
  const img = sticker.img;
  if (!img || !img.complete) return;
  const r = baseSize * 0.56;
  const shape = sticker.photoShape || 'circle';

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = baseSize * 0.14;
  ctx.shadowOffsetY = baseSize * 0.04;

  const drawCropped = (w, h, oy = 0) => {
    const sw = img.naturalWidth || img.width;
    const sh = img.naturalHeight || img.height;
    const srcR = sw / sh;
    const dstR = w / h;
    let sx = 0;
    let sy = 0;
    let sW = sw;
    let sH = sh;
    if (srcR > dstR) {
      sW = sh * dstR;
      sx = (sw - sW) / 2;
    } else {
      sH = sw / dstR;
      sy = (sh - sH) / 2;
    }
    ctx.drawImage(img, sx, sy, sW, sH, -w / 2, -h / 2 + oy, w, h);
  };

  if (shape === 'polaroid') {
    const pw = r * 1.95;
    const ph = r * 2.28;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.shadowBlur = 0;
    const pad = pw * 0.08;
    const iw = pw - pad * 2;
    const ih = iw * 0.96;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-iw / 2, -ph / 2 + pad, iw, ih);
    ctx.clip();
    drawCropped(iw, ih, -ph / 2 + pad + ih / 2);
    ctx.restore();
    ctx.fillStyle = '#334155';
    ctx.font = `bold ${Math.max(10, Math.round(pw * 0.085))}px "Space Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.fillText('♡ US ♡', 0, ph / 2 - pad * 1.15);
  } else {
    const tracePath = () => {
      ctx.beginPath();
      if (shape === 'heart') {
        ctx.moveTo(0, r * 0.92);
        ctx.bezierCurveTo(-r * 1.28, r * 0.12, -r * 1.12, -r * 1.05, 0, -r * 0.34);
        ctx.bezierCurveTo(r * 1.12, -r * 1.05, r * 1.28, r * 0.12, 0, r * 0.92);
      } else if (shape === 'star') {
        for (let i = 0; i < 10; i += 1) {
          const rad = i % 2 === 0 ? r * 1.08 : r * 0.52;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const px = Math.cos(a) * rad;
          const py = Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else if (shape === 'rounded') {
        ctx.roundRect(-r * 0.92, -r * 0.92, r * 1.84, r * 1.84, r * 0.28);
      } else {
        ctx.arc(0, 0, r, 0, Math.PI * 2);
      }
    };

    // Border stiker putih tebal
    tracePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(8, baseSize * 0.1);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.save();
    tracePath();
    ctx.clip();
    drawCropped(r * 2.2, r * 2.2, 0);
    ctx.restore();
  }

  ctx.restore();
}

export function drawStickersOnCanvas(ctx, stickers, canvasW, canvasH, selectedId = null) {
  if (!stickers || stickers.length === 0) return;
  const refUnit = Math.min(canvasW, canvasH);

  stickers.forEach((st) => {
    const cx = st.x * canvasW;
    const cy = st.y * canvasH;
    const baseSize = refUnit * 0.145 * (st.scale || 1);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((st.rotation || 0) * Math.PI) / 180);

    if (st.type === 'photo') {
      drawPhotoSticker(ctx, st, baseSize * 1.25);
    } else if (st.type === 'vector') {
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 8;
      drawVectorShape(ctx, st, baseSize);
    } else if (st.type === 'badge') {
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 8;
      drawBadgeSticker(ctx, st, baseSize);
    } else {
      ctx.shadowColor = 'rgba(0,0,0,0.26)';
      ctx.shadowBlur = 6;
      ctx.font = `${Math.round(baseSize * 0.85)}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(st.glyph || '✨', 0, 2);
    }

    // Kotak seleksi saat diedit
    if (selectedId && st.id === selectedId) {
      const box = baseSize * 0.72;
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#a7f432';
      ctx.lineWidth = Math.max(2.5, refUnit * 0.003);
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(-box, -box, box * 2, box * 2);
      ctx.setLineDash([]);
    }

    ctx.restore();
  });
}

// =========================================================
// MODAL STUDIO EDITOR STIKER, BINGKAI & WATERMARK
// =========================================================
function injectStudioStyles() {
  if (document.getElementById('kandra-studio-editor-css')) return;
  const style = document.createElement('style');
  style.id = 'kandra-studio-editor-css';
  style.textContent = `
    .se-backdrop {
      position: fixed; inset: 0; z-index: 135;
      background: rgba(8, 12, 20, 0.86);
      display: flex; align-items: center; justify-content: center;
      padding: 10px; backdrop-filter: blur(4px);
    }
    .se-backdrop.hidden { display: none !important; }
    .se-window {
      width: min(1160px, 100%); height: min(760px, 95dvh);
      background: #ece9d8; border: 3px solid #003c9d; border-radius: 8px 8px 3px 3px;
      display: flex; flex-direction: column; overflow: hidden;
      box-shadow: 0 20px 52px rgba(0,0,0,0.6);
    }
    .se-body {
      flex: 1; min-height: 0; display: grid;
      grid-template-columns: 1.35fr 1fr; gap: 0;
    }
    .se-stage-col {
      background: #0f172a; display: flex; flex-direction: column;
      padding: 10px; gap: 8px; min-height: 0;
    }
    .se-canvas-wrap {
      flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden;
    }
    #sePreviewCanvas {
      max-width: 100%; max-height: 100%; width: auto; height: auto;
      touch-action: none; cursor: grab; box-shadow: 0 8px 28px rgba(0,0,0,0.55);
    }
    #sePreviewCanvas:active { cursor: grabbing; }
    .se-selected-bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
      padding: 7px 10px; background: #1e293b; border-radius: 6px;
      color: #e2e8f0; font-family: 'Space Mono', monospace; font-size: 11px;
    }
    .se-selected-bar.hidden { display: none; }
    .se-selected-bar label { display: inline-flex; align-items: center; gap: 5px; }
    .se-selected-bar input[type="range"] { width: 82px; }
    .se-panel-col {
      background: #f5f2e8; border-left: 2px solid #aca899;
      display: flex; flex-direction: column; min-height: 0;
    }
    .se-tabs {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;
      padding: 8px 8px 0; background: #dedad0; border-bottom: 1px solid #aca899;
    }
    .se-tab {
      padding: 8px 6px; border: 1px solid #94a3b8; border-bottom: none;
      border-radius: 5px 5px 0 0; background: #e5e2d9; color: #1e293b;
      font-family: 'Space Mono', monospace; font-size: 10.5px; font-weight: 700;
      cursor: pointer;
    }
    .se-tab.active { background: #ffffff; color: #0058e6; border-color: #0058e6; }
    .se-tab-body { flex: 1; overflow-y: auto; padding: 10px; display: flex; flex-direction: column; gap: 10px; }
    .se-cat-row { display: flex; gap: 5px; overflow-x: auto; padding-bottom: 4px; scrollbar-width: none; }
    .se-cat-row::-webkit-scrollbar { display: none; }
    .se-cat-btn {
      padding: 5px 9px; border-radius: 999px; border: 1px solid #94a3b8;
      background: #ffffff; color: #334155; font-family: 'Space Mono', monospace;
      font-size: 10px; font-weight: 700; cursor: pointer; white-space: nowrap; flex-shrink: 0;
    }
    .se-cat-btn.active { background: #0058e6; color: #ffffff; border-color: #0058e6; }
    .se-sticker-grid {
      display: grid; grid-template-columns: repeat(auto-fill, minmax(74px, 1fr)); gap: 6px;
    }
    .se-st-btn {
      position: relative; padding: 8px 4px; min-height: 62px;
      background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 3px; cursor: pointer; text-align: center;
    }
    .se-st-btn:hover { border-color: #0058e6; background: #eff6ff; }
    .se-st-preview { font-size: 20px; line-height: 1.1; max-width: 100%; overflow: hidden; }
    .se-st-label { font-size: 9px; color: #475569; font-family: 'Space Mono', monospace; line-height: 1.15; }
    .se-pro-tag {
      position: absolute; top: 2px; right: 2px;
      background: #f59e0b; color: #111827; font-size: 8px; font-weight: 800;
      padding: 1px 4px; border-radius: 3px; font-family: 'Space Mono', monospace;
    }
    .se-photo-upload-box {
      padding: 10px; border-radius: 6px; background: #fff7ed;
      border: 1.5px dashed #f59e0b; display: flex; flex-direction: column; gap: 7px;
    }
    .se-template-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .se-tpl-btn {
      position: relative; padding: 9px 8px; text-align: left;
      background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 6px;
      font-family: 'Space Mono', monospace; font-size: 10.5px; font-weight: 700; cursor: pointer;
    }
    .se-tpl-btn.active { border-color: #0058e6; background: #dbeafe; color: #0a246a; }
    .se-bg-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; }
    .se-bg-btn {
      position: relative; padding: 4px; background: #ffffff; border: 1.5px solid #cbd5e1;
      border-radius: 6px; cursor: pointer; display: flex; flex-direction: column; gap: 4px; align-items: center;
    }
    .se-bg-btn.active { border-color: #0058e6; background: #dbeafe; }
    .se-bg-swatch { width: 100%; height: 28px; border-radius: 4px; border: 1px solid rgba(0,0,0,0.18); }
    .se-footer {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      padding: 8px 12px; background: #dedad0; border-top: 1px solid #aca899;
    }
    .se-tip { font-family: 'Space Mono', monospace; font-size: 10.5px; color: #475569; }
    @media (max-width: 860px) {
      .se-backdrop { padding: 4px; }
      .se-window { height: 97dvh; }
      .se-body { grid-template-columns: 1fr; grid-template-rows: 42dvh 1fr; }
      .se-panel-col { border-left: none; border-top: 2px solid #aca899; }
      .se-tip { display: none; }
      .se-sticker-grid { grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); }
    }
  `;
  document.head.appendChild(style);
}

export class StickerEditor {
  constructor({ proManager, onApply }) {
    this.pro = proManager;
    this.onApply = onApply || (() => {});

    this.rawComposite = null;
    this.config = null;
    this.layout = 'xp-viewer';
    this.bgPatternId = 'bliss-xp';
    this.hideWatermark = false;
    this.showDate = true;
    this.customTitle = '';
    this.customSubtitle = '';
    this.stickers = [];
    this.selectedId = null;
    this.activeTab = 'stickers';
    this.activeCat = 'pita';
    this.draggingId = null;
    this.dragOffset = { x: 0, y: 0 };

    injectStudioStyles();
    this._mount();
  }

  open({ rawComposite, config, layout }) {
    this.rawComposite = rawComposite;
    this.config = config;
    this.layout = layout || 'xp-viewer';
    if (!this.pro.isProActive()) {
      this.hideWatermark = false;
    }
    this.modalEl.classList.remove('hidden');
    this._renderPanel();
    this.renderPreview();
  }

  close() {
    this.modalEl.classList.add('hidden');
  }

  resetStickers() {
    this.stickers = [];
    this.selectedId = null;
  }

  getStudioOptions() {
    const isPro = this.pro.isProActive();
    return {
      isPro,
      bgPatternId: this.bgPatternId,
      hideWatermark: isPro && this.hideWatermark,
      showDate: this.showDate,
      customTitle: isPro ? this.customTitle : '',
      customSubtitle: isPro ? this.customSubtitle : '',
      drawStickers: (ctx, w, h) => drawStickersOnCanvas(ctx, this.stickers, w, h, null)
    };
  }

  buildFinalCanvas(rawComposite, config, layoutOverride) {
    const targetLayout = layoutOverride || this.layout;
    return buildFinalPrintCanvas(rawComposite, config, targetLayout, this.getStudioOptions());
  }

  renderPreview() {
    if (!this.rawComposite || !this.config) return;
    const isPro = this.pro.isProActive();
    const rendered = buildFinalPrintCanvas(this.rawComposite, this.config, this.layout, {
      isPro,
      bgPatternId: this.bgPatternId,
      hideWatermark: isPro && this.hideWatermark,
      showDate: this.showDate,
      customTitle: isPro ? this.customTitle : '',
      customSubtitle: isPro ? this.customSubtitle : '',
      drawStickers: (ctx, w, h) => drawStickersOnCanvas(ctx, this.stickers, w, h, this.selectedId)
    });

    const canvas = this.previewCanvas;
    canvas.width = rendered.width;
    canvas.height = rendered.height;
    canvas.getContext('2d').drawImage(rendered, 0, 0);
    this._syncSelectedBar();
  }

  _addCatalogSticker(item) {
    if (item.isPro && !this.pro.requirePro(`Stiker "${item.label || item.text}" adalah koleksi Kandra Pro (126+ elemen).`)) {
      return;
    }
    const id = crypto.randomUUID();
    const offset = (this.stickers.length % 5) * 0.035;
    this.stickers.push({
      ...item,
      id,
      x: 0.42 + offset,
      y: 0.42 + offset,
      scale: 1,
      rotation: 0
    });
    this.selectedId = id;
    this.renderPreview();
  }

  _addPhotoSticker(file, shape = 'circle') {
    if (!file) return;
    if (!this.pro.requirePro('Upload stiker foto pasangan/sahabat di pojok hasil foto adalah fitur Kandra Pro (24 Jam).')) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const id = crypto.randomUUID();
        this.stickers.push({
          id,
          type: 'photo',
          photoShape: shape,
          img,
          x: 0.84,
          y: 0.8,
          scale: 1.15,
          rotation: -4
        });
        this.selectedId = id;
        this.renderPreview();
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  _getNormalizedPos(ev) {
    const rect = this.previewCanvas.getBoundingClientRect();
    return {
      x: Math.max(0.03, Math.min(0.97, (ev.clientX - rect.left) / rect.width)),
      y: Math.max(0.03, Math.min(0.97, (ev.clientY - rect.top) / rect.height))
    };
  }

  _hitTestSticker(nx, ny) {
    for (let i = this.stickers.length - 1; i >= 0; i -= 1) {
      const st = this.stickers[i];
      const hitRadius = 0.085 * (st.scale || 1);
      if (Math.hypot(nx - st.x, ny - st.y) <= hitRadius) {
        return st;
      }
    }
    return null;
  }

  _syncSelectedBar() {
    const bar = this.modalEl.querySelector('#seSelectedBar');
    const st = this.stickers.find((s) => s.id === this.selectedId);
    if (!st) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    this.modalEl.querySelector('#seScaleSlider').value = String(st.scale || 1);
    this.modalEl.querySelector('#seRotSlider').value = String(st.rotation || 0);
  }

  _renderPanel() {
    const isPro = this.pro.isProActive();
    const tabBody = this.modalEl.querySelector('#seTabBody');
    this.modalEl.querySelectorAll('.se-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === this.activeTab);
    });

    if (this.activeTab === 'stickers') {
      const filtered = STICKER_CATALOG.filter((s) => s.cat === this.activeCat);
      tabBody.innerHTML = `
        <div class="se-photo-upload-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:11.5px;color:#92400e;">Foto Pasangan / Sahabat di Pojok ${isPro ? '' : '★ PRO'}</strong>
            <select id="sePhotoShape" class="win-input" style="font-size:10.5px;padding:3px 6px;">
              <option value="circle">Lingkaran</option>
              <option value="heart">Bentuk Hati ♡</option>
              <option value="polaroid">Polaroid Mini</option>
              <option value="star">Bintang ★</option>
              <option value="rounded">Kotak Rounded</option>
            </select>
          </div>
          <button type="button" id="btnTriggerPhotoSticker" class="win-btn btn-support full-width">
            + Upload Stiker Foto dari Galeri
          </button>
          <input id="sePhotoInput" type="file" accept="image/*" class="hidden" />
        </div>

        <div class="se-cat-row">
          ${STICKER_CATEGORIES.map(
            (c) => `<button type="button" class="se-cat-btn ${c.id === this.activeCat ? 'active' : ''}" data-cat="${c.id}">${c.label}</button>`
          ).join('')}
        </div>

        <div class="se-sticker-grid">
          ${filtered
            .map((item) => {
              const lockTag = item.isPro && !isPro ? '<span class="se-pro-tag">PRO</span>' : '';
              let previewHtml = '';
              if (item.type === 'emoji') {
                previewHtml = `<span class="se-st-preview">${item.glyph}</span>`;
              } else if (item.type === 'badge') {
                previewHtml = `<span style="background:${item.bg};color:${item.fg};border:1.5px solid ${item.border};padding:2px 5px;border-radius:99px;font-size:8.5px;font-weight:800;font-family:'Space Mono',monospace;">${item.text}</span>`;
              } else {
                previewHtml = `<span style="width:22px;height:22px;border-radius:50%;background:${item.color};border:2px solid ${item.stroke || '#333'};display:inline-block;"></span>`;
              }
              return `
                <button type="button" class="se-st-btn" data-st-id="${item.id}">
                  ${lockTag}
                  ${previewHtml}
                  <span class="se-st-label">${item.label || item.text}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;

      tabBody.querySelector('#btnTriggerPhotoSticker').addEventListener('click', () => {
        if (!this.pro.requirePro('Stiker foto pasangan/sahabat adalah fitur Kandra Pro (24 Jam).')) return;
        tabBody.querySelector('#sePhotoInput').click();
      });
      tabBody.querySelector('#sePhotoInput').addEventListener('change', (ev) => {
        const file = ev.target.files?.[0];
        const shape = tabBody.querySelector('#sePhotoShape').value;
        this._addPhotoSticker(file, shape);
        ev.target.value = '';
      });
      tabBody.querySelectorAll('.se-cat-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.activeCat = btn.dataset.cat;
          this._renderPanel();
        });
      });
      tabBody.querySelectorAll('.se-st-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const found = STICKER_CATALOG.find((x) => x.id === btn.dataset.stId);
          if (found) this._addCatalogSticker(found);
        });
      });
    } else if (this.activeTab === 'frames') {
      tabBody.innerHTML = `
        <div class="field-label">Pilih Template Bingkai (${PRINT_TEMPLATES.length} Gaya)</div>
        <div class="se-template-grid">
          ${PRINT_TEMPLATES.map(
            (t) => `
              <button type="button" class="se-tpl-btn ${t.id === this.layout ? 'active' : ''}" data-tpl="${t.id}">
                ${t.isPro && !isPro ? '<span class="se-pro-tag">PRO</span>' : ''}
                ${t.name}
              </button>
            `
          ).join('')}
        </div>

        <div class="field-label" style="margin-top:6px;">Pilih Pola Latar (${BG_PATTERNS.length} Latar)</div>
        <div class="se-bg-grid">
          ${BG_PATTERNS.map(
            (b) => `
              <button type="button" class="se-bg-btn ${b.id === this.bgPatternId ? 'active' : ''}" data-bg="${b.id}">
                ${b.isPro && !isPro ? '<span class="se-pro-tag">PRO</span>' : ''}
                <span class="se-bg-swatch" style="background:${b.swatch};"></span>
                <span class="se-st-label">${b.name}</span>
              </button>
            `
          ).join('')}
        </div>
      `;

      tabBody.querySelectorAll('.se-tpl-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const tpl = PRINT_TEMPLATES.find((t) => t.id === btn.dataset.tpl);
          if (!tpl) return;
          if (tpl.isPro && !this.pro.requirePro(`Template bingkai "${tpl.name}" khusus Kandra Pro (24 Jam).`)) {
            return;
          }
          this.layout = tpl.id;
          this._renderPanel();
          this.renderPreview();
        });
      });

      tabBody.querySelectorAll('.se-bg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const bg = BG_PATTERNS.find((b) => b.id === btn.dataset.bg);
          if (!bg) return;
          if (bg.isPro && !this.pro.requirePro(`Latar "${bg.name}" khusus Kandra Pro (24 Jam).`)) {
            return;
          }
          this.bgPatternId = bg.id;
          this._renderPanel();
          this.renderPreview();
        });
      });
    } else {
      tabBody.innerHTML = `
        <div style="padding:10px;background:#ffffff;border:1px solid #cbd5e1;border-radius:6px;display:flex;flex-direction:column;gap:10px;">
          <div class="field-label">Pengaturan Watermark & Teks ${isPro ? '(PRO AKTIF)' : '★ KHUSUS PRO'}</div>

          <label class="checkbox-label">
            <input type="checkbox" id="seHideWm" ${isPro && this.hideWatermark ? 'checked' : ''} />
            <span>Hapus Watermark "KANDRA STUDIO"</span>
          </label>

          <label class="checkbox-label">
            <input type="checkbox" id="seShowDate" ${this.showDate ? 'checked' : ''} />
            <span>Tampilkan Tanggal & Jam Foto</span>
          </label>

          <div class="form-group">
            <label class="field-label" for="seCustomTitle">Judul Kustom (Nama Pasangan / Event)</label>
            <input id="seCustomTitle" class="win-input" type="text" maxlength="32" placeholder="Contoh: RAKA & SINTA" value="${this.customTitle}" />
          </div>

          <div class="form-group">
            <label class="field-label" for="seCustomSub">Sub-judul / Caption Bawah</label>
            <input id="seCustomSub" class="win-input" type="text" maxlength="42" placeholder="Contoh: Yogyakarta • Anniversary #1" value="${this.customSubtitle}" />
          </div>

          ${
            !isPro
              ? `<button type="button" id="btnUnlockWmPro" class="win-btn btn-support full-width">★ Buka Kandra Pro (Rp5.000 / 24 Jam)</button>`
              : `<div class="tiny-text" style="color:#15803d;font-weight:700;">★ Mode Pro Aktif — bebas hapus watermark & ubah teks sesukamu!</div>`
          }
        </div>
      `;

      tabBody.querySelector('#seHideWm').addEventListener('change', (ev) => {
        if (!this.pro.requirePro('Menghapus watermark adalah fitur Kandra Pro (24 Jam).')) {
          ev.target.checked = false;
          return;
        }
        this.hideWatermark = ev.target.checked;
        this.renderPreview();
      });

      tabBody.querySelector('#seShowDate').addEventListener('change', (ev) => {
        this.showDate = ev.target.checked;
        this.renderPreview();
      });

      const handleTextPro = (ev, field) => {
        if (!this.pro.requirePro('Kustomisasi teks judul & caption adalah fitur Kandra Pro (24 Jam).')) {
          ev.target.value = '';
          return;
        }
        this[field] = ev.target.value;
        this.renderPreview();
      };

      tabBody.querySelector('#seCustomTitle').addEventListener('input', (ev) => handleTextPro(ev, 'customTitle'));
      tabBody.querySelector('#seCustomSub').addEventListener('input', (ev) => handleTextPro(ev, 'customSubtitle'));

      const unlockBtn = tabBody.querySelector('#btnUnlockWmPro');
      if (unlockBtn) {
        unlockBtn.addEventListener('click', () => this.pro.openModal('Aktifkan Kandra Pro untuk hapus watermark & kustom teks!'));
      }
    }
  }

  _mount() {
    const wrap = document.createElement('div');
    wrap.id = 'kandraStickerStudioModal';
    wrap.className = 'se-backdrop hidden';
    wrap.innerHTML = `
      <div class="se-window" role="dialog" aria-modal="true" aria-label="Studio Stiker & Bingkai">
        <div class="xp-titlebar">
          <div class="titlebar-left">
            <span class="titlebar-text">✦ Kandra Studio Editor — 126+ Stiker, 8 Bingkai, 16 Latar & Watermark</span>
          </div>
          <div class="titlebar-controls">
            <button type="button" id="btnSeClearStickers" class="win-btn">Hapus Semua Stiker</button>
            <button type="button" id="btnSeClose" class="xp-ctrl-btn xp-ctrl-close" title="Tutup">×</button>
          </div>
        </div>

        <div class="se-body">
          <div class="se-stage-col">
            <div class="se-canvas-wrap">
              <canvas id="sePreviewCanvas"></canvas>
            </div>

            <div id="seSelectedBar" class="se-selected-bar hidden">
              <label>Ukuran <input id="seScaleSlider" type="range" min="0.4" max="2.4" step="0.05" value="1" /></label>
              <label>Putar <input id="seRotSlider" type="range" min="-180" max="180" step="2" value="0" /></label>
              <button type="button" id="btnSeDup" class="win-btn">Duplikat</button>
              <button type="button" id="btnSeDel" class="win-btn btn-danger">Hapus</button>
            </div>
          </div>

          <div class="se-panel-col">
            <div class="se-tabs">
              <button type="button" class="se-tab active" data-tab="stickers">Stiker (126)</button>
              <button type="button" class="se-tab" data-tab="frames">Bingkai & Latar</button>
              <button type="button" class="se-tab" data-tab="watermark">Watermark</button>
            </div>
            <div id="seTabBody" class="se-tab-body"></div>
          </div>
        </div>

        <div class="se-footer">
          <span class="se-tip">Seret stiker dengan mouse/jari langsung di foto • Ketuk stiker untuk ubah ukuran & putar</span>
          <div style="display:flex;gap:8px;margin-left:auto;">
            <button type="button" id="btnSeCancel" class="win-btn">Batal</button>
            <button type="button" id="btnSeApply" class="win-btn btn-primary">✓ Terapkan ke Hasil Foto</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(wrap);
    this.modalEl = wrap;
    this.previewCanvas = wrap.querySelector('#sePreviewCanvas');

    wrap.querySelector('#btnSeClose').addEventListener('click', () => this.close());
    wrap.querySelector('#btnSeCancel').addEventListener('click', () => this.close());
    wrap.querySelector('#btnSeClearStickers').addEventListener('click', () => {
      this.resetStickers();
      this.renderPreview();
    });

    wrap.querySelector('#btnSeApply').addEventListener('click', () => {
      this.selectedId = null;
      const finalCanvas = this.buildFinalCanvas(this.rawComposite, this.config, this.layout);
      this.onApply({
        dataUrl: finalCanvas.toDataURL('image/png'),
        layout: this.layout
      });
      this.close();
    });

    wrap.querySelectorAll('.se-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeTab = btn.dataset.tab;
        this._renderPanel();
      });
    });

    // Kontrol stiker terpilih
    wrap.querySelector('#seScaleSlider').addEventListener('input', (ev) => {
      const st = this.stickers.find((s) => s.id === this.selectedId);
      if (!st) return;
      st.scale = Number(ev.target.value);
      this.renderPreview();
    });

    wrap.querySelector('#seRotSlider').addEventListener('input', (ev) => {
      const st = this.stickers.find((s) => s.id === this.selectedId);
      if (!st) return;
      st.rotation = Number(ev.target.value);
      this.renderPreview();
    });

    wrap.querySelector('#btnSeDup').addEventListener('click', () => {
      const st = this.stickers.find((s) => s.id === this.selectedId);
      if (!st) return;
      const id = crypto.randomUUID();
      this.stickers.push({
        ...st,
        id,
        x: Math.min(0.92, st.x + 0.05),
        y: Math.min(0.92, st.y + 0.05)
      });
      this.selectedId = id;
      this.renderPreview();
    });

    wrap.querySelector('#btnSeDel').addEventListener('click', () => {
      this.stickers = this.stickers.filter((s) => s.id !== this.selectedId);
      this.selectedId = null;
      this.renderPreview();
    });

    // Drag & tap stiker pada kanvas
    this.previewCanvas.addEventListener('pointerdown', (ev) => {
      const pos = this._getNormalizedPos(ev);
      const hit = this._hitTestSticker(pos.x, pos.y);
      if (hit) {
        this.selectedId = hit.id;
        this.draggingId = hit.id;
        this.dragOffset = { x: pos.x - hit.x, y: pos.y - hit.y };
        // Angkat stiker yang diklik ke layer teratas
        this.stickers = [...this.stickers.filter((s) => s.id !== hit.id), hit];
        this.previewCanvas.setPointerCapture?.(ev.pointerId);
      } else {
        this.selectedId = null;
        this.draggingId = null;
      }
      this.renderPreview();
    });

    this.previewCanvas.addEventListener('pointermove', (ev) => {
      if (!this.draggingId) return;
      const st = this.stickers.find((s) => s.id === this.draggingId);
      if (!st) return;
      const pos = this._getNormalizedPos(ev);
      st.x = Math.max(0.03, Math.min(0.97, pos.x - this.dragOffset.x));
      st.y = Math.max(0.03, Math.min(0.97, pos.y - this.dragOffset.y));
      this.renderPreview();
    });

    const endDrag = () => {
      this.draggingId = null;
    };
    this.previewCanvas.addEventListener('pointerup', endDrag);
    this.previewCanvas.addEventListener('pointercancel', endDrag);
  }
}