import {
  PRINT_TEMPLATES,
  STRIP_TEMPLATES,
  BG_PATTERNS,
  buildFinalPrintCanvas,
  renderTemplatePreviewDataUrl
} from './renderer.js';

export const STICKER_CATEGORIES = [
  { id: 'pita', label: 'Pita & Coquette' },
  { id: 'bunga', label: 'Bunga & Alam' },
  { id: 'love', label: 'Love & Couple' },
  { id: 'y2k', label: 'Sparkle & Y2K' },
  { id: 'bday', label: 'Ulang Tahun' },
  { id: 'xp', label: 'Retro XP & OS' }
];

// 126 stiker ilustrasi vektor kustom (12 Gratis + 114 Pro, 0% emoticon sistem)
export const STICKER_CATALOG = [
  // ================= 1. PITA & COQUETTE (22) =================
  { id: 'bow-pink', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#f472b6', alt: '#fbcfe8', stroke: '#9d174d', label: 'Pita Pink', isPro: false },
  { id: 'washi-pink', cat: 'pita', type: 'art', shape: 'lace-washi', color: '#fbcfe8', alt: '#f472b6', stroke: '#ec4899', label: 'Washi Pink', isPro: false },
  { id: 'bow-red', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#e11d48', alt: '#fda4af', stroke: '#881337', label: 'Pita Cherry', isPro: true },
  { id: 'bow-cream', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#fef3c7', alt: '#ffffff', stroke: '#b45309', label: 'Pita Cream', isPro: true },
  { id: 'bow-noir', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#1e293b', alt: '#64748b', stroke: '#090d14', label: 'Pita Noir', isPro: true },
  { id: 'bow-sky', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#60a5fa', alt: '#dbeafe', stroke: '#1d4ed8', label: 'Pita Sky', isPro: true },
  { id: 'bow-lilac', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#c084fc', alt: '#f3e8ff', stroke: '#6b21a8', label: 'Pita Lilac', isPro: true },
  { id: 'bow-mint', cat: 'pita', type: 'art', shape: 'silk-bow', color: '#6ee7b7', alt: '#d1fae5', stroke: '#047857', label: 'Pita Mint', isPro: true },
  { id: 'longbow-pink', cat: 'pita', type: 'art', shape: 'long-bow', color: '#fb7185', alt: '#ffe4e6', stroke: '#9f1239', label: 'Long Bow', isPro: true },
  { id: 'longbow-blue', cat: 'pita', type: 'art', shape: 'long-bow', color: '#38bdf8', alt: '#e0f2fe', stroke: '#0369a1', label: 'Blue Satin', isPro: true },
  { id: 'longbow-noir', cat: 'pita', type: 'art', shape: 'long-bow', color: '#27272a', alt: '#a1a1aa', stroke: '#09090b', label: 'Dark Satin', isPro: true },
  { id: 'cherry-bow', cat: 'pita', type: 'art', shape: 'cherry-bow', color: '#e11d48', alt: '#f472b6', stroke: '#881337', label: 'Cherry Bow', isPro: true },
  { id: 'strawberry', cat: 'pita', type: 'art', shape: 'strawberry', color: '#f43f5e', alt: '#4ade80', stroke: '#881337', label: 'Strawberry', isPro: true },
  { id: 'pearl-arc', cat: 'pita', type: 'art', shape: 'pearl-garland', color: '#fff7ed', alt: '#ffffff', stroke: '#a8a29e', label: 'Mutiara', isPro: true },
  { id: 'wax-pink', cat: 'pita', type: 'art', shape: 'wax-seal', color: '#e11d48', alt: '#fda4af', stroke: '#881337', label: 'Wax Seal', isPro: true },
  { id: 'wax-gold', cat: 'pita', type: 'art', shape: 'wax-seal', color: '#eab308', alt: '#fef08a', stroke: '#854d0e', label: 'Gold Seal', isPro: true },
  { id: 'washi-gold', cat: 'pita', type: 'art', shape: 'lace-washi', color: '#fde68a', alt: '#f59e0b', stroke: '#b45309', label: 'Washi Gold', isPro: true },
  { id: 'washi-sky', cat: 'pita', type: 'art', shape: 'lace-washi', color: '#bfdbfe', alt: '#3b82f6', stroke: '#1d4ed8', label: 'Washi Sky', isPro: true },
  { id: 'washi-mint', cat: 'pita', type: 'art', shape: 'lace-washi', color: '#bbf7d0', alt: '#22c55e', stroke: '#15803d', label: 'Washi Mint', isPro: true },
  { id: 'rib-coquette', cat: 'pita', type: 'art', shape: 'ribbon-banner', color: '#fbcfe8', alt: '#f472b6', stroke: '#9d174d', text: 'COQUETTE ♡', label: 'Coquette', isPro: true },
  { id: 'rib-angel', cat: 'pita', type: 'art', shape: 'ribbon-banner', color: '#f3e8ff', alt: '#c084fc', stroke: '#6b21a8', text: 'ANGEL BABY', label: 'Angel Baby', isPro: true },
  { id: 'rib-sweet', cat: 'pita', type: 'art', shape: 'ribbon-banner', color: '#fef3c7', alt: '#fbbf24', stroke: '#92400e', text: 'SO SWEET', label: 'So Sweet', isPro: true },

  // ================= 2. BUNGA & ALAM (21) =================
  { id: 'fl-daisy', cat: 'bunga', type: 'art', shape: 'daisy', color: '#ffffff', alt: '#facc15', stroke: '#64748b', label: 'Daisy', isPro: false },
  { id: 'fl-sakura', cat: 'bunga', type: 'art', shape: 'sakura', color: '#fbcfe8', alt: '#f43f5e', stroke: '#db2777', label: 'Sakura', isPro: false },
  { id: 'fl-lilac', cat: 'bunga', type: 'art', shape: 'daisy', color: '#e9d5ff', alt: '#fde047', stroke: '#7e22ce', label: 'Lilac Daisy', isPro: true },
  { id: 'fl-sky', cat: 'bunga', type: 'art', shape: 'daisy', color: '#bfdbfe', alt: '#fef08a', stroke: '#1d4ed8', label: 'Blue Bloom', isPro: true },
  { id: 'fl-peach', cat: 'bunga', type: 'art', shape: 'sakura', color: '#fed7aa', alt: '#ea580c', stroke: '#c2410c', label: 'Peach Flora', isPro: true },
  { id: 'fl-sun', cat: 'bunga', type: 'art', shape: 'sunflower', color: '#facc15', alt: '#78350f', stroke: '#a16207', label: 'Sunflower', isPro: true },
  { id: 'fl-tulip-p', cat: 'bunga', type: 'art', shape: 'tulip', color: '#f472b6', alt: '#4ade80', stroke: '#9d174d', label: 'Tulip Pink', isPro: true },
  { id: 'fl-tulip-y', cat: 'bunga', type: 'art', shape: 'tulip', color: '#facc15', alt: '#22c55e', stroke: '#a16207', label: 'Tulip Gold', isPro: true },
  { id: 'fl-tulip-r', cat: 'bunga', type: 'art', shape: 'tulip', color: '#ef4444', alt: '#16a34a', stroke: '#991b1b', label: 'Tulip Red', isPro: true },
  { id: 'bf-blue', cat: 'bunga', type: 'art', shape: 'butterfly', color: '#38bdf8', alt: '#bae6fd', stroke: '#0c4a6e', label: 'Morpho', isPro: true },
  { id: 'bf-pink', cat: 'bunga', type: 'art', shape: 'butterfly', color: '#f472b6', alt: '#fde68a', stroke: '#831843', label: 'Pink Wing', isPro: true },
  { id: 'bf-lilac', cat: 'bunga', type: 'art', shape: 'butterfly', color: '#c084fc', alt: '#fbcfe8', stroke: '#581c87', label: 'Fairy Wing', isPro: true },
  { id: 'fl-clover', cat: 'bunga', type: 'art', shape: 'clover', color: '#4ade80', alt: '#bbf7d0', stroke: '#15803d', label: 'Clover 4', isPro: true },
  { id: 'fl-sprig', cat: 'bunga', type: 'art', shape: 'leaf-sprig', color: '#34d399', alt: '#a7f3d0', stroke: '#065f46', label: 'Botanical', isPro: true },
  { id: 'fl-cloud', cat: 'bunga', type: 'art', shape: 'fluffy-cloud', color: '#ffffff', alt: '#fbcfe8', stroke: '#60a5fa', label: 'Awan Cute', isPro: true },
  { id: 'fl-moon', cat: 'bunga', type: 'art', shape: 'crescent-star', color: '#fde047', alt: '#ffffff', stroke: '#b45309', label: 'Moon Charm', isPro: true },
  { id: 'fl-moon-b', cat: 'bunga', type: 'art', shape: 'crescent-star', color: '#bae6fd', alt: '#fde047', stroke: '#1d4ed8', label: 'Night Moon', isPro: true },
  { id: 'fl-shroom', cat: 'bunga', type: 'art', shape: 'toadstool', color: '#ef4444', alt: '#fef3c7', stroke: '#7f1d1d', label: 'Mushroom', isPro: true },
  { id: 'fl-rainbow', cat: 'bunga', type: 'art', shape: 'rainbow-arch', color: '#f472b6', alt: '#60a5fa', stroke: '#334155', label: 'Pastel Arc', isPro: true },
  { id: 'stp-bloom', cat: 'bunga', type: 'art', shape: 'postage-stamp', color: '#ecfdf5', alt: '#10b981', stroke: '#047857', text: 'BLOOM', label: 'Stamp Flora', isPro: true },
  { id: 'bdg-garden', cat: 'bunga', type: 'art', shape: 'retro-stamp', color: '#15803d', alt: '#f0fdf4', stroke: '#15803d', text: 'IN BLOOM', label: 'In Bloom', isPro: true },

  // ================= 3. LOVE & COUPLE (21) =================
  { id: 'lv-pxred', cat: 'love', type: 'art', shape: 'pixel-heart', color: '#ef4444', alt: '#fca5a5', stroke: '#7f1d1d', label: 'Pixel Heart', isPro: false },
  { id: 'tkt-ldr', cat: 'love', type: 'art', shape: 'ticket-stub', color: '#0f766e', alt: '#ccfbf1', stroke: '#134e4a', text: 'LDR PASS', label: 'LDR Ticket', isPro: false },
  { id: 'lv-pxpink', cat: 'love', type: 'art', shape: 'pixel-heart', color: '#f472b6', alt: '#fbcfe8', stroke: '#9d174d', label: 'Pink Pixel', isPro: true },
  { id: 'lv-pxsky', cat: 'love', type: 'art', shape: 'pixel-heart', color: '#38bdf8', alt: '#bae6fd', stroke: '#0369a1', label: 'Sky Pixel', isPro: true },
  { id: 'lv-pxgold', cat: 'love', type: 'art', shape: 'pixel-heart', color: '#facc15', alt: '#fef9c3', stroke: '#a16207', label: 'Gold Pixel', isPro: true },
  { id: 'lv-letter', cat: 'love', type: 'art', shape: 'love-letter', color: '#fffbeb', alt: '#ef4444', stroke: '#92400e', label: 'Love Mail', isPro: true },
  { id: 'lv-letter-p', cat: 'love', type: 'art', shape: 'love-letter', color: '#fff1f2', alt: '#db2777', stroke: '#9d174d', label: 'Pink Mail', isPro: true },
  { id: 'lv-cupid', cat: 'love', type: 'art', shape: 'cupid-heart', color: '#f43f5e', alt: '#fde047', stroke: '#881337', label: 'Cupid Arrow', isPro: true },
  { id: 'lv-double', cat: 'love', type: 'art', shape: 'double-hearts', color: '#ec4899', alt: '#f9a8d4', stroke: '#831843', label: 'Twin Hearts', isPro: true },
  { id: 'lv-lock', cat: 'love', type: 'art', shape: 'padlock-heart', color: '#fb7185', alt: '#fde047', stroke: '#881337', label: 'Love Lock', isPro: true },
  { id: 'lv-mixtape', cat: 'love', type: 'art', shape: 'mixtape', color: '#f472b6', alt: '#ffffff', stroke: '#1e293b', text: 'OUR SONG', label: 'Mixtape', isPro: true },
  { id: 'lv-mix-b', cat: 'love', type: 'art', shape: 'mixtape', color: '#38bdf8', alt: '#fef08a', stroke: '#0f172a', text: 'BESTIE', label: 'Bestie Tape', isPro: true },
  { id: 'lv-kiss', cat: 'love', type: 'art', shape: 'kiss-mark', color: '#e11d48', alt: '#fda4af', stroke: '#881337', label: 'Pop Kiss', isPro: true },
  { id: 'tkt-two', cat: 'love', type: 'art', shape: 'ticket-stub', color: '#be185d', alt: '#fce7f3', stroke: '#831843', text: 'ADMIT TWO', label: 'Admit Two', isPro: true },
  { id: 'tkt-date', cat: 'love', type: 'art', shape: 'ticket-stub', color: '#b45309', alt: '#fef3c7', stroke: '#78350f', text: 'DATE NIGHT', label: 'Date Night', isPro: true },
  { id: 'stp-love', cat: 'love', type: 'art', shape: 'postage-stamp', color: '#fff1f2', alt: '#e11d48', stroke: '#9f1239', text: 'AIRMAIL', label: 'Airmail', isPro: true },
  { id: 'stp-missu', cat: 'love', type: 'art', shape: 'postage-stamp', color: '#eff6ff', alt: '#2563eb', stroke: '#1e40af', text: 'MISS U', label: 'Miss U', isPro: true },
  { id: 'rib-soul', cat: 'love', type: 'art', shape: 'ribbon-banner', color: '#ffe4e6', alt: '#fb7185', stroke: '#9f1239', text: 'SOULMATE', label: 'Soulmate', isPro: true },
  { id: 'rib-bestie', cat: 'love', type: 'art', shape: 'ribbon-banner', color: '#ede9fe', alt: '#8b5cf6', stroke: '#5b21b6', text: 'BESTIE 4EVR', label: 'Bestie', isPro: true },
  { id: 'rst-match', cat: 'love', type: 'art', shape: 'retro-stamp', color: '#e11d48', alt: '#fff1f2', stroke: '#e11d48', text: '100% MATCH', label: '100% Match', isPro: true },
  { id: 'rst-fav', cat: 'love', type: 'art', shape: 'retro-stamp', color: '#0f172a', alt: '#fef08a', stroke: '#0f172a', text: 'MY FAVORITE', label: 'My Fav', isPro: true },

  // ================= 4. SPARKLE & Y2K (22) =================
  { id: 'y2k-star-w', cat: 'y2k', type: 'art', shape: 'chrome-star4', color: '#ffffff', alt: '#38bdf8', stroke: '#0284c7', label: 'Chrome Star', isPro: false },
  { id: 'y2k-orbit', cat: 'y2k', type: 'art', shape: 'y2k-orbit', color: '#38bdf8', alt: '#e0f2fe', stroke: '#0f172a', label: 'Y2K Orbit', isPro: false },
  { id: 'y2k-star-g', cat: 'y2k', type: 'art', shape: 'chrome-star4', color: '#fef08a', alt: '#f59e0b', stroke: '#92400e', label: 'Gold Burst', isPro: true },
  { id: 'y2k-star-p', cat: 'y2k', type: 'art', shape: 'chrome-star4', color: '#fbcfe8', alt: '#ec4899', stroke: '#9d174d', label: 'Pink Burst', isPro: true },
  { id: 'y2k-star-l', cat: 'y2k', type: 'art', shape: 'chrome-star4', color: '#d9f99d', alt: '#84cc16', stroke: '#1e293b', label: 'Acid Star', isPro: true },
  { id: 'y2k-trio', cat: 'y2k', type: 'art', shape: 'sparkle-trio', color: '#fef08a', alt: '#ffffff', stroke: '#ca8a04', label: 'Spark Trio', isPro: true },
  { id: 'y2k-trio-b', cat: 'y2k', type: 'art', shape: 'sparkle-trio', color: '#bae6fd', alt: '#ffffff', stroke: '#0284c7', label: 'Ice Spark', isPro: true },
  { id: 'y2k-orbit-p', cat: 'y2k', type: 'art', shape: 'y2k-orbit', color: '#f472b6', alt: '#fbcfe8', stroke: '#831843', label: 'Pink Orbit', isPro: true },
  { id: 'y2k-cd', cat: 'y2k', type: 'art', shape: 'holo-cd', color: '#e2e8f0', alt: '#38bdf8', stroke: '#1e293b', label: 'CD-R Holo', isPro: true },
  { id: 'y2k-wings', cat: 'y2k', type: 'art', shape: 'angel-wings', color: '#ffffff', alt: '#e0f2fe', stroke: '#64748b', label: 'Angel Wing', isPro: true },
  { id: 'y2k-wings-p', cat: 'y2k', type: 'art', shape: 'angel-wings', color: '#fff1f2', alt: '#fbcfe8', stroke: '#be185d', label: 'Pink Wing', isPro: true },
  { id: 'y2k-halo', cat: 'y2k', type: 'art', shape: 'angel-halo', color: '#fde047', alt: '#ffffff', stroke: '#ca8a04', label: 'Angel Halo', isPro: true },
  { id: 'y2k-digicam', cat: 'y2k', type: 'art', shape: 'digicam', color: '#cbd5e1', alt: '#38bdf8', stroke: '#0f172a', label: 'Digicam 06', isPro: true },
  { id: 'y2k-cam-p', cat: 'y2k', type: 'art', shape: 'digicam', color: '#fbcfe8', alt: '#f472b6', stroke: '#831843', label: 'Pink Cam', isPro: true },
  { id: 'y2k-flip', cat: 'y2k', type: 'art', shape: 'flip-phone', color: '#f472b6', alt: '#bae6fd', stroke: '#1e293b', label: 'Flip Phone', isPro: true },
  { id: 'y2k-shades', cat: 'y2k', type: 'art', shape: 'star-shades', color: '#fb7185', alt: '#fda4af', stroke: '#0f172a', label: 'Star Shades', isPro: true },
  { id: 'y2k-headph', cat: 'y2k', type: 'art', shape: 'headphones', color: '#e2e8f0', alt: '#38bdf8', stroke: '#0f172a', label: 'Headphones', isPro: true },
  { id: 'y2k-puffy-g', cat: 'y2k', type: 'art', shape: 'star5-puffy', color: '#a7f432', alt: '#ecfccb', stroke: '#1e293b', label: 'Neon Star', isPro: true },
  { id: 'y2k-puffy-p', cat: 'y2k', type: 'art', shape: 'star5-puffy', color: '#f472b6', alt: '#fce7f3', stroke: '#831843', label: 'Pop Star', isPro: true },
  { id: 'y2k-barcode', cat: 'y2k', type: 'art', shape: 'barcode-tag', color: '#ffffff', alt: '#0f172a', stroke: '#0f172a', text: 'KDR-2006', label: 'Barcode', isPro: true },
  { id: 'rst-cyber', cat: 'y2k', type: 'art', shape: 'retro-stamp', color: '#0284c7', alt: '#e0f2fe', stroke: '#0284c7', text: 'CYBER 2006', label: 'Cyber 06', isPro: true },
  { id: 'rst-main', cat: 'y2k', type: 'art', shape: 'retro-stamp', color: '#9333ea', alt: '#faf5ff', stroke: '#9333ea', text: 'MAIN CHAR', label: 'Main Char', isPro: true },

  // ================= 5. ULANG TAHUN & PARTY (20) =================
  { id: 'bd-crown', cat: 'bday', type: 'art', shape: 'royal-crown', color: '#facc15', alt: '#ef4444', stroke: '#854d0e', label: 'Mahkota', isPro: false },
  { id: 'bd-cake', cat: 'bday', type: 'art', shape: 'bday-cake', color: '#fbcfe8', alt: '#f43f5e', stroke: '#831843', label: 'Kue Tart', isPro: false },
  { id: 'bd-crown-p', cat: 'bday', type: 'art', shape: 'royal-crown', color: '#f9a8d4', alt: '#38bdf8', stroke: '#9d174d', label: 'Crown Pink', isPro: true },
  { id: 'bd-crown-s', cat: 'bday', type: 'art', shape: 'royal-crown', color: '#e2e8f0', alt: '#a855f7', stroke: '#334155', label: 'Tiara Silver', isPro: true },
  { id: 'bd-cake-ch', cat: 'bday', type: 'art', shape: 'bday-cake', color: '#fde68a', alt: '#92400e', stroke: '#78350f', label: 'Choco Cake', isPro: true },
  { id: 'bd-cupcake', cat: 'bday', type: 'art', shape: 'cupcake', color: '#f472b6', alt: '#fde68a', stroke: '#831843', label: 'Cupcake', isPro: true },
  { id: 'bd-cup-m', cat: 'bday', type: 'art', shape: 'cupcake', color: '#6ee7b7', alt: '#fbcfe8', stroke: '#065f46', label: 'Mint Cup', isPro: true },
  { id: 'bd-hat-b', cat: 'bday', type: 'art', shape: 'party-hat', color: '#38bdf8', alt: '#facc15', stroke: '#0c4a6e', label: 'Party Hat', isPro: true },
  { id: 'bd-hat-p', cat: 'bday', type: 'art', shape: 'party-hat', color: '#f472b6', alt: '#a7f432', stroke: '#831843', label: 'Pink Cone', isPro: true },
  { id: 'bd-bal-1', cat: 'bday', type: 'art', shape: 'balloon-duo', color: '#fb7185', alt: '#facc15', stroke: '#1e293b', label: 'Balon Pop', isPro: true },
  { id: 'bd-bal-2', cat: 'bday', type: 'art', shape: 'balloon-duo', color: '#60a5fa', alt: '#c084fc', stroke: '#1e293b', label: 'Balon Sky', isPro: true },
  { id: 'bd-gift-r', cat: 'bday', type: 'art', shape: 'gift-box', color: '#fda4af', alt: '#e11d48', stroke: '#881337', label: 'Kado Pink', isPro: true },
  { id: 'bd-gift-b', cat: 'bday', type: 'art', shape: 'gift-box', color: '#bae6fd', alt: '#2563eb', stroke: '#1e3a8a', label: 'Kado Blue', isPro: true },
  { id: 'bd-confetti', cat: 'bday', type: 'art', shape: 'confetti-burst', color: '#f43f5e', alt: '#facc15', stroke: '#38bdf8', label: 'Confetti', isPro: true },
  { id: 'bd-wand', cat: 'bday', type: 'art', shape: 'magic-wand', color: '#fde047', alt: '#f472b6', stroke: '#92400e', label: 'Star Wand', isPro: true },
  { id: 'rib-hbd', cat: 'bday', type: 'art', shape: 'ribbon-banner', color: '#fce7f3', alt: '#ec4899', stroke: '#831843', text: 'HAPPY BDAY', label: 'Happy Bday', isPro: true },
  { id: 'rib-wish', cat: 'bday', type: 'art', shape: 'ribbon-banner', color: '#e0e7ff', alt: '#6366f1', stroke: '#312e81', text: 'MAKE A WISH', label: 'Make Wish', isPro: true },
  { id: 'tkt-party', cat: 'bday', type: 'art', shape: 'ticket-stub', color: '#9333ea', alt: '#f3e8ff', stroke: '#581c87', text: 'VIP PARTY', label: 'VIP Party', isPro: true },
  { id: 'rst-lvlup', cat: 'bday', type: 'art', shape: 'retro-stamp', color: '#15803d', alt: '#dcfce7', stroke: '#15803d', text: 'LEVEL UP +1', label: 'Level Up', isPro: true },
  { id: 'rst-bday', cat: 'bday', type: 'art', shape: 'retro-stamp', color: '#db2777', alt: '#fdf2f8', stroke: '#db2777', text: 'BDAY STAR', label: 'Bday Star', isPro: true },

  // ================= 6. RETRO XP & OS (20) =================
  { id: 'xp-cursor', cat: 'xp', type: 'art', shape: 'xp-cursor', color: '#ffffff', alt: '#cbd5e1', stroke: '#0f172a', label: 'Kursor XP', isPro: false },
  { id: 'xp-win-kdr', cat: 'xp', type: 'art', shape: 'xp-alert', color: '#0058e6', alt: '#ece9d8', stroke: '#003c9d', text: 'KANDRA.EXE', label: 'Window XP', isPro: false },
  { id: 'xp-hand', cat: 'xp', type: 'art', shape: 'xp-hand', color: '#ffffff', alt: '#e2e8f0', stroke: '#0f172a', label: 'Click Hand', isPro: true },
  { id: 'xp-folder', cat: 'xp', type: 'art', shape: 'xp-folder', color: '#fbbf24', alt: '#fde68a', stroke: '#92400e', label: 'Folder XP', isPro: true },
  { id: 'xp-floppy', cat: 'xp', type: 'art', shape: 'xp-floppy', color: '#2563eb', alt: '#e2e8f0', stroke: '#0f172a', label: 'Disket Blue', isPro: true },
  { id: 'xp-flop-p', cat: 'xp', type: 'art', shape: 'xp-floppy', color: '#ec4899', alt: '#fce7f3', stroke: '#831843', label: 'Disket Pink', isPro: true },
  { id: 'xp-crt', cat: 'xp', type: 'art', shape: 'xp-crt', color: '#e7e5e4', alt: '#38bdf8', stroke: '#1e293b', label: 'CRT Monitor', isPro: true },
  { id: 'xp-hour', cat: 'xp', type: 'art', shape: 'xp-hourglass', color: '#38bdf8', alt: '#fef3c7', stroke: '#0f172a', label: 'Hourglass', isPro: true },
  { id: 'xp-film', cat: 'xp', type: 'art', shape: 'film-canister', color: '#f59e0b', alt: '#1c1917', stroke: '#0f172a', label: 'Film 35mm', isPro: true },
  { id: 'xp-rec', cat: 'xp', type: 'art', shape: 'viewfinder-rec', color: '#ef4444', alt: '#ffffff', stroke: '#0f172a', label: 'REC Frame', isPro: true },
  { id: 'xp-eq', cat: 'xp', type: 'art', shape: 'equalizer', color: '#a7f432', alt: '#facc15', stroke: '#0f172a', label: 'Winamp EQ', isPro: true },
  { id: 'xp-clip', cat: 'xp', type: 'art', shape: 'paperclip', color: '#cbd5e1', alt: '#ffffff', stroke: '#334155', label: 'Paperclip', isPro: true },
  { id: 'xp-win-cute', cat: 'xp', type: 'art', shape: 'xp-alert', color: '#db2777', alt: '#fff1f2', stroke: '#831843', text: 'TOO CUTE!', label: 'Alert Cute', isPro: true },
  { id: 'xp-win-save', cat: 'xp', type: 'art', shape: 'xp-alert', color: '#16a34a', alt: '#f0fdf4', stroke: '#14532d', text: 'SAVED OK', label: 'Saved OK', isPro: true },
  { id: 'xp-win-404', cat: 'xp', type: 'art', shape: 'xp-alert', color: '#dc2626', alt: '#fef2f2', stroke: '#7f1d1d', text: 'ERR 404', label: 'Error 404', isPro: true },
  { id: 'xp-win-mem', cat: 'xp', type: 'art', shape: 'xp-alert', color: '#0f766e', alt: '#f0fdfa', stroke: '#134e4a', text: 'MEMORY.JPG', label: 'Memory.jpg', isPro: true },
  { id: 'rst-core', cat: 'xp', type: 'art', shape: 'retro-stamp', color: '#0058e6', alt: '#eff6ff', stroke: '#0058e6', text: 'CORE MEMORY', label: 'Core Mem', isPro: true },
  { id: 'rst-raw', cat: 'xp', type: 'art', shape: 'retro-stamp', color: '#d97706', alt: '#fffbeb', stroke: '#d97706', text: 'NO FILTER', label: 'No Filter', isPro: true },
  { id: 'tkt-booth', cat: 'xp', type: 'art', shape: 'ticket-stub', color: '#1d4ed8', alt: '#dbeafe', stroke: '#1e3a8a', text: 'BOOTH PASS', label: 'Booth Pass', isPro: true },
  { id: 'stp-xp', cat: 'xp', type: 'art', shape: 'postage-stamp', color: '#eff6ff', alt: '#0058e6', stroke: '#1e3a8a', text: 'XP 2006', label: 'Stamp XP', isPro: true }
];

// =========================================================
// MESIN GAMBAR 30+ ILUSTRASI VEKTOR UNIK (ZERO EMOJI)
// =========================================================
function drawCustomArtwork(ctx, item, baseSize) {
  const s = baseSize / 100;
  ctx.save();
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const col = item.color || '#f472b6';
  const alt = item.alt || '#ffffff';
  const str = item.stroke || '#0f172a';

  switch (item.shape) {
    case 'silk-bow': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-6, 6);
      ctx.quadraticCurveTo(-18, 28, -32, 44);
      ctx.lineTo(-16, 36);
      ctx.lineTo(-10, 46);
      ctx.quadraticCurveTo(-6, 26, -1, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(6, 6);
      ctx.quadraticCurveTo(18, 28, 32, 44);
      ctx.lineTo(16, 36);
      ctx.lineTo(10, 46);
      ctx.quadraticCurveTo(6, 26, 1, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-48, -42, -58, 24, 0, 8);
      ctx.bezierCurveTo(58, 24, 48, -42, 0, 0);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = alt;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-12, -1);
      ctx.quadraticCurveTo(-28, -10, -34, 0);
      ctx.moveTo(12, -1);
      ctx.quadraticCurveTo(28, -10, 34, 0);
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(0, 3, 10, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'long-bow': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-5, 0);
      ctx.bezierCurveTo(-22, 18, -14, 34, -24, 48);
      ctx.lineTo(-12, 42);
      ctx.bezierCurveTo(-4, 28, -8, 16, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(5, 0);
      ctx.bezierCurveTo(22, 18, 14, 34, 24, 48);
      ctx.lineTo(12, 42);
      ctx.bezierCurveTo(4, 28, 8, 16, 0, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, -4);
      ctx.bezierCurveTo(-44, -46, -46, 12, 0, 2);
      ctx.bezierCurveTo(46, 12, 44, -46, 0, -4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.arc(0, -1, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cherry-bow': {
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-20, 22);
      ctx.quadraticCurveTo(-12, -16, 2, -32);
      ctx.quadraticCurveTo(16, -12, 22, 16);
      ctx.stroke();

      [
        { x: -20, y: 24 },
        { x: 20, y: 18 }
      ].forEach((p) => {
        ctx.fillStyle = col;
        ctx.strokeStyle = str;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.85)';
        ctx.beginPath();
        ctx.ellipse(p.x - 6, p.y - 5, 4.5, 2.8, -0.5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(2, -30);
      ctx.bezierCurveTo(-22, -48, -24, -18, 2, -26);
      ctx.bezierCurveTo(28, -18, 26, -48, 2, -30);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(2, -28, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'strawberry': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 42);
      ctx.bezierCurveTo(-36, 20, -34, -22, 0, -20);
      ctx.bezierCurveTo(34, -22, 36, 20, 0, 42);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef3c7';
      [
        [-12, -2], [0, 2], [12, -2],
        [-8, 15], [8, 15], [0, 26]
      ].forEach(([bx, by]) => {
        ctx.beginPath();
        ctx.ellipse(bx, by, 2.2, 3.4, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.fillStyle = alt;
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-22, -22);
      ctx.lineTo(-8, -14);
      ctx.lineTo(0, -28);
      ctx.lineTo(8, -14);
      ctx.lineTo(22, -22);
      ctx.lineTo(12, -32);
      ctx.lineTo(0, -38);
      ctx.lineTo(-12, -32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'lace-washi': {
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-56, -18);
      ctx.lineTo(56, -18);
      for (let y = -18; y <= 18; y += 9) ctx.lineTo(y % 18 === 0 ? 56 : 50, y);
      ctx.lineTo(-56, 18);
      for (let y = 18; y >= -18; y -= 9) ctx.lineTo(y % 18 === 0 ? -56 : -50, y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.save();
      ctx.clip();
      ctx.strokeStyle = alt;
      ctx.lineWidth = 5;
      for (let x = -72; x < 76; x += 16) {
        ctx.beginPath();
        ctx.moveTo(x, -22);
        ctx.lineTo(x + 14, 22);
        ctx.stroke();
      }
      ctx.restore();
      break;
    }

    case 'pearl-garland': {
      ctx.strokeStyle = '#e7e5e4';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-48, -12);
      ctx.quadraticCurveTo(0, 26, 48, -12);
      ctx.stroke();

      for (let i = -3; i <= 3; i += 1) {
        const px = i * 15;
        const py = 12 - i * i * 2.4;
        const rad = i === 0 ? 10 : 8.5 - Math.abs(i) * 0.5;
        ctx.fillStyle = col;
        ctx.strokeStyle = str;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = alt;
        ctx.beginPath();
        ctx.arc(px - rad * 0.3, py - rad * 0.3, rad * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'wax-seal': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 16; i += 1) {
        const a = (i * Math.PI * 2) / 16;
        const r = 36 + (i % 2 === 0 ? 4 : -2);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = alt;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-19, 1, -18, -16, 0, -5);
      ctx.bezierCurveTo(18, -16, 19, 1, 0, 14);
      ctx.fill();
      break;
    }

    case 'ribbon-banner': {
      const txt = item.text || 'KANDRA';
      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-42, -8);
      ctx.lineTo(-62, -4);
      ctx.lineTo(-54, 10);
      ctx.lineTo(-62, 22);
      ctx.lineTo(-34, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(42, -8);
      ctx.lineTo(62, -4);
      ctx.lineTo(54, 10);
      ctx.lineTo(62, 22);
      ctx.lineTo(34, 18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-48, -19, 96, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = str;
      ctx.font = '800 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(txt, 0, -1);
      break;
    }

    case 'daisy': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.8;
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        ctx.save();
        ctx.rotate(a);
        ctx.beginPath();
        ctx.ellipse(0, -24, 10, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'sakura': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.8;
      for (let i = 0; i < 5; i += 1) {
        ctx.save();
        ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-18, -12, -16, -38, -4, -40);
        ctx.lineTo(0, -32);
        ctx.lineTo(4, -40);
        ctx.bezierCurveTo(16, -38, 18, -12, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'sunflower': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 12; i += 1) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 6);
        ctx.beginPath();
        ctx.ellipse(0, -28, 7.5, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 6; i += 1) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * 8, Math.sin(a) * 8, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'tulip': {
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.quadraticCurveTo(-3, 24, 0, 44);
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(0, 34);
      ctx.quadraticCurveTo(-24, 24, -22, 4);
      ctx.quadraticCurveTo(-6, 12, 0, 26);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 36);
      ctx.quadraticCurveTo(24, 26, 22, 8);
      ctx.quadraticCurveTo(6, 16, 0, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-22, -26);
      ctx.lineTo(-10, -16);
      ctx.lineTo(0, -34);
      ctx.lineTo(10, -16);
      ctx.lineTo(22, -26);
      ctx.bezierCurveTo(26, 4, -26, 4, -22, -26);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'butterfly': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(-44, -44, -52, 6, -4, 6);
      ctx.moveTo(0, -2);
      ctx.bezierCurveTo(44, -44, 52, 6, 4, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.bezierCurveTo(-38, 12, -28, 42, -2, 18);
      ctx.moveTo(2, 4);
      ctx.bezierCurveTo(38, 12, 28, 42, 2, 18);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = str;
      ctx.beginPath();
      ctx.ellipse(0, 6, 4.2, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-2, -12);
      ctx.quadraticCurveTo(-12, -28, -16, -24);
      ctx.moveTo(2, -12);
      ctx.quadraticCurveTo(12, -28, 16, -24);
      ctx.stroke();
      break;
    }

    case 'clover': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.quadraticCurveTo(8, 32, 20, 44);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.lineWidth = 3;
      for (let i = 0; i < 4; i += 1) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-18, -12, -14, -36, 0, -24);
        ctx.bezierCurveTo(14, -36, 18, -12, 0, 0);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      break;
    }

    case 'leaf-sprig': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-28, 36);
      ctx.quadraticCurveTo(0, 6, 26, -34);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.lineWidth = 2.6;
      [
        [-14, 18, -0.7], [4, 20, 0.8],
        [-4, -2, -0.7], [14, 0, 0.7],
        [8, -20, -0.6], [24, -18, 0.7]
      ].forEach(([lx, ly, rot]) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, -10, 7, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      break;
    }

    case 'fluffy-cloud': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(-22, 10, 18, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(-6, -8, 22, Math.PI, Math.PI * 2);
      ctx.arc(20, 6, 19, Math.PI * 1.45, Math.PI * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.ellipse(-16, 12, 7, 4, 0, 0, Math.PI * 2);
      ctx.ellipse(16, 12, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'crescent-star': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(-6, 0, 34, 0.5, Math.PI * 1.85);
      ctx.bezierCurveTo(-18, -24, -18, 24, 24, 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = str;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(16, -16);
      ctx.lineTo(16, 6);
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const rad = i % 2 === 0 ? 12 : 3.5;
        const a = (i * Math.PI) / 4;
        const px = 16 + Math.cos(a) * rad;
        const py = 12 + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'toadstool': {
      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-14, 4, 28, 34, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 6, 36, Math.PI, 0);
      ctx.quadraticCurveTo(0, 14, -36, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      [[-18, -8, 6], [0, -18, 7], [18, -6, 5.5]].forEach(([dx, dy, r]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, r, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'rainbow-arch': {
      const bands = ['#fb7185', '#fde047', '#4ade80', '#60a5fa'];
      bands.forEach((c, idx) => {
        ctx.strokeStyle = c;
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, 20, 40 - idx * 8, Math.PI, 0);
        ctx.stroke();
      });
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.5;
      [-32, 32].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx, 22, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case 'pixel-heart': {
      const grid = [
        '01100110',
        '11111111',
        '11111111',
        '11111111',
        '01111110',
        '00111100',
        '00011000'
      ];
      const cell = 10.5;
      const ox = -(grid[0].length * cell) / 2;
      const oy = -(grid.length * cell) / 2;
      ctx.lineWidth = 2;
      grid.forEach((row, r) => {
        for (let c = 0; c < row.length; c += 1) {
          if (row[c] === '1') {
            ctx.fillStyle = r === 1 && c === 2 ? '#ffffff' : col;
            ctx.strokeStyle = str;
            ctx.fillRect(ox + c * cell, oy + r * cell, cell, cell);
            ctx.strokeRect(ox + c * cell, oy + r * cell, cell, cell);
          }
        }
      });
      break;
    }

    case 'love-letter': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-42, -26, 84, 54, 5);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-40, -24);
      ctx.lineTo(0, 6);
      ctx.lineTo(40, -24);
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-15, 2, -14, -12, 0, -3);
      ctx.bezierCurveTo(14, -12, 15, 2, 0, 14);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cupid-heart': {
      ctx.strokeStyle = alt;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(-46, 26);
      ctx.lineTo(44, -28);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 32);
      ctx.bezierCurveTo(-44, 4, -42, -36, 0, -12);
      ctx.bezierCurveTo(42, -36, 44, 4, 0, 32);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(46, -29);
      ctx.lineTo(31, -28);
      ctx.lineTo(38, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'double-hearts': {
      const drawH = (ox, oy, sc, c) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.scale(sc, sc);
        ctx.fillStyle = c;
        ctx.strokeStyle = str;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, 26);
        ctx.bezierCurveTo(-36, 2, -34, -28, 0, -10);
        ctx.bezierCurveTo(34, -28, 36, 2, 0, 26);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      };
      drawH(-14, -6, 0.88, col);
      drawH(16, 12, 0.72, alt);
      break;
    }

    case 'padlock-heart': {
      ctx.strokeStyle = alt;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, -18, 17, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = str;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, 38);
      ctx.bezierCurveTo(-42, 12, -40, -24, 0, -4);
      ctx.bezierCurveTo(40, -24, 42, 12, 0, 38);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = str;
      ctx.beginPath();
      ctx.arc(0, 8, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-2.5, 10, 5, 11);
      break;
    }

    case 'mixtape': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-48, -30, 96, 60, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.fillRect(-40, -22, 80, 20);
      ctx.strokeRect(-40, -22, 80, 20);

      ctx.fillStyle = str;
      ctx.font = '800 10.5px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.text || 'MIXTAPE', 0, -12);

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-28, 4, 56, 16);
      [-14, 14].forEach((rx) => {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(rx, 12, 6, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'kiss-mark': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-40, 2);
      ctx.quadraticCurveTo(-20, -26, 0, -10);
      ctx.quadraticCurveTo(20, -26, 40, 2);
      ctx.quadraticCurveTo(0, -4, -40, 2);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-36, 6);
      ctx.quadraticCurveTo(0, 34, 36, 6);
      ctx.quadraticCurveTo(0, 12, -36, 6);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'ticket-stub': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-54, -22);
      ctx.lineTo(54, -22);
      ctx.lineTo(54, -8);
      ctx.arc(54, 0, 8, -Math.PI / 2, Math.PI / 2, true);
      ctx.lineTo(54, 22);
      ctx.lineTo(-54, 22);
      ctx.lineTo(-54, 8);
      ctx.arc(-54, 0, 8, Math.PI / 2, -Math.PI / 2, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = alt;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.strokeRect(-44, -15, 88, 30);
      ctx.setLineDash([]);

      ctx.fillStyle = alt;
      ctx.font = '800 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.text || 'TICKET', 0, 1);
      break;
    }

    case 'postage-stamp': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.fillRect(-38, -42, 76, 84);
      ctx.strokeRect(-38, -42, 76, 84);

      ctx.strokeStyle = alt;
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 2.4;
      ctx.strokeRect(-32, -36, 64, 72);
      ctx.setLineDash([]);

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-18, -4, -16, -22, 0, -10);
      ctx.bezierCurveTo(16, -22, 18, -4, 0, 8);
      ctx.fill();

      ctx.fillStyle = str;
      ctx.font = '800 11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.text || 'MAIL', 0, 27);
      break;
    }

    case 'retro-stamp': {
      ctx.rotate(-0.08);
      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-52, -20, 104, 40, 6);
      ctx.fill();
      ctx.stroke();

      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-46, -14, 92, 28, 3);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.font = '800 12.5px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(item.text || 'STAMP', 0, 1);
      break;
    }

    case 'chrome-star4': {
      const grad = ctx.createLinearGradient(-35, -35, 35, 35);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, col);
      grad.addColorStop(1, alt);
      ctx.fillStyle = grad;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 8; i += 1) {
        const rad = i % 2 === 0 ? 45 : 10;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * rad;
        const py = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'sparkle-trio': {
      const draw4 = (ox, oy, r) => {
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
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.6;
      draw4(-12, -4, 30);
      ctx.fillStyle = alt;
      draw4(22, -22, 16);
      draw4(18, 22, 20);
      break;
    }

    case 'y2k-orbit': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.ellipse(0, 0, 44, 16, -0.35, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = col;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(36, -14, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'holo-cd': {
      const grad = ctx.createConicGradient(0, 0, 0);
      grad.addColorStop(0, '#f8fafc');
      grad.addColorStop(0.25, '#93c5fd');
      grad.addColorStop(0.5, '#fbcfe8');
      grad.addColorStop(0.75, '#a7f3d0');
      grad.addColorStop(1, '#f8fafc');
      ctx.fillStyle = grad;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 41, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      break;
    }

    case 'angel-wings': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.8;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.beginPath();
        ctx.moveTo(6, 6);
        ctx.bezierCurveTo(22, -32, 52, -30, 48, -6);
        ctx.bezierCurveTo(44, 6, 36, 12, 42, 16);
        ctx.bezierCurveTo(32, 24, 24, 20, 26, 28);
        ctx.bezierCurveTo(14, 30, 8, 18, 6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      break;
    }

    case 'angel-halo': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.ellipse(0, 0, 42, 14, -0.06, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 8;
      ctx.stroke();
      break;
    }

    case 'digicam': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-44, -26, 88, 56, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.fillRect(14, -33, 18, 7);
      ctx.strokeRect(14, -33, 18, 7);
      ctx.fillRect(-34, -18, 18, 9);
      ctx.strokeRect(-34, -18, 18, 9);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(8, 4, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.arc(3, -1, 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'flip-phone': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.fillRect(14, -48, 5, 16);
      ctx.strokeRect(14, -48, 5, 16);
      ctx.beginPath();
      ctx.roundRect(-22, -38, 44, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = alt;
      ctx.fillRect(-15, -31, 30, 24);
      ctx.strokeRect(-15, -31, 30, 24);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-22, 4, 44, 38, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      for (let r = 0; r < 3; r += 1) {
        for (let c = 0; c < 3; c += 1) {
          ctx.fillRect(-13 + c * 10, 12 + r * 8, 6, 4);
        }
      }
      break;
    }

    case 'star-shades': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, -2);
      ctx.lineTo(10, -2);
      ctx.stroke();

      [-24, 24].forEach((ox) => {
        ctx.fillStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 10; i += 1) {
          const r = i % 2 === 0 ? 22 : 10;
          const a = (i * Math.PI) / 5 - Math.PI / 2;
          const px = ox + Math.cos(a) * r;
          const py = Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case 'headphones': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(0, 6, 34, Math.PI, 0);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 5;
      ctx.stroke();

      [-34, 34].forEach((ex) => {
        ctx.fillStyle = alt;
        ctx.strokeStyle = str;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(ex - 9, 2, 18, 30, 8);
        ctx.fill();
        ctx.stroke();
      });
      break;
    }

    case 'star5-puffy': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? 40 : 19;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.arc(-6, -8, 6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'barcode-tag': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-48, -26, 96, 52, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      const pattern = [4, 2, 5, 2, 2, 4, 3, 2, 5, 2, 3, 4, 2, 5];
      let bx = -38;
      pattern.forEach((w) => {
        ctx.fillRect(bx, -18, w, 24);
        bx += w + 2.4;
      });

      ctx.font = '700 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.text || 'KDR-2006', 0, 19);
      break;
    }

    case 'royal-crown': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-38, 24);
      ctx.lineTo(-44, -16);
      ctx.lineTo(-18, 4);
      ctx.lineTo(0, -28);
      ctx.lineTo(18, 4);
      ctx.lineTo(44, -16);
      ctx.lineTo(38, 24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      [-20, 0, 20].forEach((gx) => {
        ctx.beginPath();
        ctx.arc(gx, 12, 4.5, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }

    case 'bday-cake': {
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.6;
      ctx.fillRect(-4, -40, 8, 18);
      ctx.strokeRect(-4, -40, 8, 18);
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(0, -47, 5, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(-24, -22, 48, 24, 5);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(-38, 2, 76, 32, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.roundRect(-38, 2, 76, 11, 5);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cupcake': {
      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-24, 4);
      ctx.lineTo(24, 4);
      ctx.lineTo(18, 36);
      ctx.lineTo(-18, 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(-14, -2, 14, Math.PI * 0.6, Math.PI * 1.8);
      ctx.arc(0, -14, 17, Math.PI, 0);
      ctx.arc(14, -2, 14, Math.PI * 1.2, Math.PI * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, -32, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'party-hat': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(0, -40);
      ctx.lineTo(32, 34);
      ctx.lineTo(-32, 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      [[-8, 12], [10, 18], [0, -6]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      ctx.beginPath();
      ctx.arc(0, -42, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'balloon-duo': {
      ctx.strokeStyle = str;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(-16, 16);
      ctx.quadraticCurveTo(-24, 34, -12, 46);
      ctx.moveTo(16, 10);
      ctx.quadraticCurveTo(24, 28, 14, 44);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(-16, -8, 20, 26, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.ellipse(16, -15, 19, 24, 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'gift-box': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.2;
      ctx.fillRect(-32, -14, 64, 50);
      ctx.strokeRect(-32, -14, 64, 50);

      ctx.fillStyle = alt;
      ctx.fillRect(-7, -14, 14, 50);
      ctx.fillRect(-32, 6, 64, 12);

      ctx.fillStyle = col;
      ctx.fillRect(-36, -24, 72, 14);
      ctx.strokeRect(-36, -24, 72, 14);

      ctx.fillStyle = alt;
      ctx.beginPath();
      ctx.ellipse(-12, -32, 12, 8, -0.3, 0, Math.PI * 2);
      ctx.ellipse(12, -32, 12, 8, 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'confetti-burst': {
      const cols = [col, alt, str, '#a7f432'];
      [
        [-28, -24, 8], [26, -22, 7], [-32, 14, 6], [28, 18, 8], [0, -32, 6]
      ].forEach(([cx, cy, r], i) => {
        ctx.fillStyle = cols[i % cols.length];
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-16, -8);
      ctx.quadraticCurveTo(0, -20, 14, -4);
      ctx.moveTo(-18, 22);
      ctx.quadraticCurveTo(2, 8, 18, 26);
      ctx.stroke();
      break;
    }

    case 'magic-wand': {
      ctx.strokeStyle = alt;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(-34, 36);
      ctx.lineTo(12, -10);
      ctx.stroke();
      ctx.strokeStyle = str;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let i = 0; i < 10; i += 1) {
        const r = i % 2 === 0 ? 26 : 11;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        const px = 16 + Math.cos(a) * r;
        const py = -14 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'xp-cursor': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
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
      break;
    }

    case 'xp-hand': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-8, -40, 13, 42, 6);
      ctx.roundRect(5, -16, 11, 24, 5);
      ctx.roundRect(16, -12, 11, 22, 5);
      ctx.roundRect(-22, -2, 48, 36, 12);
      ctx.fill();
      ctx.stroke();
      break;
    }

    case 'xp-folder': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-42, -28);
      ctx.lineTo(-10, -28);
      ctx.lineTo(-2, -16);
      ctx.lineTo(42, -16);
      ctx.lineTo(42, 32);
      ctx.lineTo(-42, 32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.fillRect(-38, -8, 76, 36);
      ctx.strokeRect(-38, -8, 76, 36);
      break;
    }

    case 'xp-floppy': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(-36, -36);
      ctx.lineTo(26, -36);
      ctx.lineTo(36, -26);
      ctx.lineTo(36, 36);
      ctx.lineTo(-36, 36);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.fillRect(-18, -36, 34, 24);
      ctx.strokeRect(-18, -36, 34, 24);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-24, 2, 48, 34);
      ctx.strokeRect(-24, 2, 48, 34);
      break;
    }

    case 'xp-crt': {
      ctx.fillStyle = col;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(-42, -36, 84, 62, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = alt;
      ctx.fillRect(-33, -27, 66, 44);
      ctx.strokeRect(-33, -27, 66, 44);

      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(-11, -9, 3.5, 0, Math.PI * 2);
      ctx.arc(11, -9, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -4, 11, 0.2, Math.PI - 0.2);
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.fillRect(-14, 26, 28, 9);
      ctx.strokeRect(-14, 26, 28, 9);
      ctx.fillRect(-28, 35, 56, 7);
      ctx.strokeRect(-28, 35, 56, 7);
      break;
    }

    case 'xp-hourglass': {
      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3.5;
      ctx.fillRect(-28, -38, 56, 8);
      ctx.strokeRect(-28, -38, 56, 8);
      ctx.fillRect(-28, 30, 56, 8);
      ctx.strokeRect(-28, 30, 56, 8);

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-22, -30);
      ctx.lineTo(22, -30);
      ctx.lineTo(4, 0);
      ctx.lineTo(22, 30);
      ctx.lineTo(-22, 30);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(-14, 28);
      ctx.lineTo(14, 28);
      ctx.lineTo(0, 12);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'xp-alert': {
      ctx.fillStyle = alt;
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-52, -28, 104, 56, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.fillRect(-50, -26, 100, 17);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(36, -24, 12, 12);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 8.5px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('XP.SYS', -44, -17);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 12px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(item.text || 'KANDRA.EXE', 0, 10);
      break;
    }

    case 'film-canister': {
      ctx.fillStyle = '#292524';
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.fillRect(10, -18, 32, 38);
      ctx.strokeRect(10, -18, 32, 38);

      ctx.fillStyle = col;
      ctx.fillRect(-30, -28, 44, 58);
      ctx.strokeRect(-30, -28, 44, 58);

      ctx.fillStyle = alt;
      ctx.fillRect(-34, -34, 52, 8);
      ctx.fillRect(-34, 28, 52, 8);
      ctx.fillRect(-16, -42, 16, 8);

      ctx.fillStyle = '#0f172a';
      ctx.font = '800 11px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('400', -8, 6);
      break;
    }

    case 'viewfinder-rec': {
      ctx.strokeStyle = alt;
      ctx.lineWidth = 4;
      const bw = 46;
      const bh = 28;
      [
        [-bw, -bh, 1, 1],
        [bw, -bh, -1, 1],
        [-bw, bh, 1, -1],
        [bw, bh, -1, -1]
      ].forEach(([cx, cy, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * 14);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * 14, cy);
        ctx.stroke();
      });

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(-20, 0, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = alt;
      ctx.font = '800 15px "Space Mono", monospace';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('REC', -8, 1);
      break;
    }

    case 'equalizer': {
      ctx.fillStyle = '#090d14';
      ctx.strokeStyle = str;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-46, -28, 92, 56, 5);
      ctx.fill();
      ctx.stroke();

      const heights = [4, 7, 5, 8, 6, 3, 7];
      heights.forEach((lv, i) => {
        for (let b = 0; b < lv; b += 1) {
          ctx.fillStyle = b >= 6 ? '#ef4444' : b >= 4 ? alt : col;
          ctx.fillRect(-38 + i * 11.5, 18 - b * 5.2, 8, 3.8);
        }
      });
      break;
    }

    case 'paperclip': {
      ctx.rotate(0.45);
      ctx.strokeStyle = str;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(-12, 26);
      ctx.lineTo(-12, -24);
      ctx.arc(0, -24, 12, Math.PI, 0);
      ctx.lineTo(12, 22);
      ctx.arc(2, 22, 10, 0, Math.PI);
      ctx.lineTo(-8, -14);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 4.5;
      ctx.stroke();
      break;
    }

    default: {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
    }
  }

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
    const baseSize = refUnit * 0.155 * (st.scale || 1);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(((st.rotation || 0) * Math.PI) / 180);

    if (st.type === 'photo') {
      drawPhotoSticker(ctx, st, baseSize * 1.22);
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
      ctx.shadowBlur = Math.max(6, baseSize * 0.08);
      ctx.shadowOffsetY = Math.max(2, baseSize * 0.025);
      drawCustomArtwork(ctx, st, baseSize);
    }

    if (selectedId && st.id === selectedId) {
      const box = baseSize * 0.68;
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;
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
// MODAL STUDIO EDITOR STIKER, BINGKAI & WATERMARK (XP LUNA)
// =========================================================
function injectStudioStyles() {
  const existing = document.getElementById('kandra-studio-editor-css');
  if (existing) existing.remove();

  const style = document.createElement('style');
  style.id = 'kandra-studio-editor-css';
  style.textContent = `
    .se-backdrop {
      position: fixed; inset: 0; z-index: 235;
      background: rgba(8, 12, 20, 0.84);
      display: flex; align-items: center; justify-content: center;
      padding: 8px;
    }
    .se-backdrop.hidden { display: none !important; }
    .se-window {
      width: min(1160px, 100%); max-width: 100%; height: min(760px, 95dvh);
      background: #ece9d8; border: 3px solid #003c9d; border-radius: 8px 8px 3px 3px;
      display: flex; flex-direction: column; overflow: hidden;
      box-shadow: 0 20px 52px rgba(0,0,0,0.6);
    }
    .se-body {
      flex: 1; min-height: 0; min-width: 0; display: grid;
      grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: 0;
      overflow: hidden;
    }
    .se-stage-col {
      background: #0f172a; display: flex; flex-direction: column;
      padding: 10px; gap: 8px; min-height: 0; min-width: 0; max-width: 100%; overflow: hidden;
    }
    .se-canvas-wrap {
      flex: 1; min-height: 0; min-width: 0; width: 100%; display: flex; align-items: center; justify-content: center;
      position: relative; overflow: hidden;
    }
    #sePreviewCanvas {
      max-width: 100%; max-height: 100%; width: auto; height: auto;
      touch-action: none; cursor: grab; box-shadow: 0 8px 28px rgba(0,0,0,0.55);
    }
    #sePreviewCanvas:active { cursor: grabbing; }
    .se-selected-bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
      padding: 7px 10px; background: #1e293b; border: 1px solid #475569;
      color: #e2e8f0; font-family: 'Space Mono', monospace; font-size: 11px;
      width: 100%; min-width: 0; max-width: 100%;
    }
    .se-selected-bar.hidden { display: none; }
    .se-selected-bar label { display: inline-flex; align-items: center; gap: 5px; }
    .se-selected-bar input[type="range"] { width: 82px; }
    .se-panel-col {
      background: #f5f2e8; border-left: 2px solid #aca899;
      display: flex; flex-direction: column; min-height: 0; min-width: 0; max-width: 100%; overflow: hidden;
    }
    .se-tabs {
      display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 4px;
      padding: 8px 8px 0; background: #dedad0; border-bottom: 1px solid #aca899;
      width: 100%; min-width: 0;
    }
    .se-tab {
      min-width: 0; padding: 8px 4px; border: 1px solid #94a3b8; border-bottom: none;
      border-radius: 5px 5px 0 0; background: #e5e2d9; color: #1e293b;
      font-family: 'Space Mono', monospace; font-size: 10.5px; font-weight: 700;
      cursor: pointer; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    }
    .se-tab.active { background: #ffffff; color: #0058e6; border-color: #0058e6; }
    .se-tab-body {
      flex: 1; overflow-y: auto; overflow-x: hidden; -webkit-overflow-scrolling: touch;
      padding: 10px; display: flex; flex-direction: column; gap: 10px;
      min-height: 0; min-width: 0; width: 100%; max-width: 100%;
    }
    .se-cat-row {
      display: flex; flex-wrap: wrap; flex-shrink: 0; align-items: center; gap: 6px;
      width: 100%; max-width: 100%; padding-bottom: 4px;
    }
    .se-cat-btn {
      padding: 6px 10px; min-height: 34px; border-radius: 4px; border: 1px solid #7f9db9;
      background: #ffffff; color: #0a246a; font-family: 'Space Mono', monospace;
      font-size: 10.5px; font-weight: 700; cursor: pointer; white-space: nowrap; flex-shrink: 0;
    }
    .se-cat-btn.active { background: #0058e6; color: #ffffff; border-color: #003c9d; }
    .se-sticker-grid {
      flex-shrink: 0; width: 100%; min-width: 0;
      display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 6px;
    }
    .se-st-btn {
      position: relative; min-width: 0; padding: 6px 4px 5px; min-height: 76px;
      background: #ffffff; border: 1px solid #c5c1b0; border-radius: 4px;
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 3px; cursor: pointer; text-align: center;
    }
    .se-st-btn:hover { border-color: #0058e6; background: #eff6ff; }
    .se-st-thumb { width: 46px; height: 46px; display: block; pointer-events: none; }
    .se-st-label { font-size: 9px; color: #334155; font-family: 'Space Mono', monospace; line-height: 1.15; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
    .se-pro-tag {
      position: absolute; top: 2px; right: 2px;
      background: #f59e0b; color: #111827; font-size: 7.5px; font-weight: 800;
      padding: 1px 4px; border-radius: 2px; font-family: 'Space Mono', monospace;
    }
    .se-photo-upload-box {
      flex-shrink: 0; width: 100%; min-width: 0; max-width: 100%;
      padding: 10px; border-radius: 4px; background: #fffbeb;
      border: 1.5px solid #d97706; display: flex; flex-direction: column; gap: 7px;
    }
    .se-template-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
    .se-tpl-btn {
      position: relative; padding: 6px; text-align: left;
      background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 5px;
      font-family: 'Space Mono', monospace; font-size: 10px; font-weight: 700; cursor: pointer;
      display: flex; flex-direction: column; gap: 5px; color: #0f172a;
      transition: border-color 0.14s ease, background 0.14s ease;
    }
    .se-tpl-btn:hover { border-color: #2563eb; background: #f8fafc; }
    .se-tpl-btn.active { border-color: #0058e6; background: #dbeafe; color: #0a246a; }
    .se-tpl-thumb {
      width: 100%; height: 92px; object-fit: contain; border-radius: 3px;
      background: #0f172a; border: 1px solid #cbd5e1; pointer-events: none;
    }
    .se-tpl-name { font-size: 10px; line-height: 1.25; }
    .se-tpl-desc { font-size: 8.5px; font-weight: 400; color: #475569; line-height: 1.2; }
    .se-bg-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(72px, 1fr)); gap: 6px; width: 100%; }
    .se-bg-btn {
      position: relative; min-width: 0; padding: 4px; background: #ffffff; border: 1.5px solid #cbd5e1;
      border-radius: 4px; cursor: pointer; display: flex; flex-direction: column; gap: 4px; align-items: center;
    }
    .se-bg-btn.active { border-color: #0058e6; background: #dbeafe; }
    .se-bg-swatch { width: 100%; height: 28px; border-radius: 3px; border: 1px solid rgba(0,0,0,0.18); }
    .se-footer {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px;
      padding: 8px 12px; background: #dedad0; border-top: 1px solid #aca899;
      min-width: 0; width: 100%;
    }
    .se-tip { font-family: 'Space Mono', monospace; font-size: 10.5px; color: #475569; }
    @media (max-width: 860px) {
      .se-backdrop { padding: 4px; }
      .se-window { height: 97dvh; }
      .se-body { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 40dvh) minmax(0, 1fr); }
      .se-stage-col { padding: 8px; gap: 6px; }
      .se-panel-col { border-left: none; border-top: 2px solid #aca899; }
      .se-tip { display: none; }
      .se-selected-bar { padding: 6px 8px; gap: 6px; font-size: 10px; }
      .se-selected-bar input[type="range"] { width: 64px; }
      .se-sticker-grid { grid-template-columns: repeat(auto-fill, minmax(66px, 1fr)); }
      .se-tab { font-size: 10px; padding: 7px 3px; }
      .se-cat-btn { min-height: 36px; padding: 5px 9px; font-size: 10px; }
      .se-footer .win-btn, .se-selected-bar .win-btn { min-height: 38px; padding: 5px 9px; font-size: 10.5px; }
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
    this.bgPatternId = null;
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

  open({ rawComposite, config, layout, customFrameConfig = null, customBgImage = null, targetWidth = 0, targetHeight = 0 }) {
    if (rawComposite !== this.rawComposite) {
      this.activeTab = 'stickers';
      this.bgPatternId = null;
    }
    this.rawComposite = rawComposite;
    this.config = config;
    this.customFrameConfig = customFrameConfig;
    this.customBgImage = customBgImage;
    this.targetWidth = Number(targetWidth) || 0;
    this.targetHeight = Number(targetHeight) || 0;
    const isStrip = Boolean(rawComposite?._stripData?.isStrip);
    if (layout === 'custom-pro-blank' || layout === 'strip-custom-pro-blank') {
      this.layout = layout;
    } else if (isStrip) {
      this.layout = layout && layout.startsWith('strip-') ? layout : 'strip-xp';
    } else {
      this.layout = layout && !layout.startsWith('strip-') ? layout : 'xp-viewer';
    }
    if (!this.pro.isProActive()) {
      this.hideWatermark = false;
    }
    this.modalEl.classList.remove('hidden');
    this._renderPanel();
    this.renderPreview();
  }

  isOpen() {
    return Boolean(this.modalEl && !this.modalEl.classList.contains('hidden'));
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
      customFrameConfig: this.customFrameConfig || null,
      customBgImage: this.customBgImage || null,
      targetWidth: this.targetWidth || 0,
      targetHeight: this.targetHeight || 0,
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
      customFrameConfig: this.customFrameConfig || null,
      customBgImage: this.customBgImage || null,
      targetWidth: this.targetWidth || 0,
      targetHeight: this.targetHeight || 0,
      drawStickers: (ctx, w, h) => drawStickersOnCanvas(ctx, this.stickers, w, h, this.selectedId)
    });

    const canvas = this.previewCanvas;
    canvas.width = rendered.width;
    canvas.height = rendered.height;
    canvas.getContext('2d').drawImage(rendered, 0, 0);
    this._syncSelectedBar();
  }

  _addCatalogSticker(item) {
    if (
      item.isPro &&
      !this.pro.requirePro(`Stiker "${item.label}" adalah koleksi ilustrasi Kandra Pro (126 stiker unik).`)
    ) {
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
    if (
      !this.pro.requirePro(
        'Upload stiker foto pasangan/sahabat di pojok hasil foto adalah fitur Kandra Pro (24 Jam).'
      )
    ) {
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
    const cw = this.previewCanvas.width || 1000;
    const ch = this.previewCanvas.height || 1000;
    const refUnit = Math.min(cw, ch);
    for (let i = this.stickers.length - 1; i >= 0; i -= 1) {
      const st = this.stickers[i];
      const dx = (nx - st.x) * cw;
      const dy = (ny - st.y) * ch;
      const hitRadiusPx = refUnit * 0.095 * (st.scale || 1);
      if (Math.hypot(dx, dy) <= hitRadiusPx) {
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
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px;">
            <strong style="font-size:11.5px;color:#92400e;">Foto Pasangan / Sahabat ${isPro ? '' : '★ PRO'}</strong>
            <select id="sePhotoShape" class="win-input" style="font-size:10.5px;padding:3px 6px;max-width:100%;">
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
              return `
                <button type="button" class="se-st-btn" data-st-id="${item.id}" title="${item.label}">
                  ${lockTag}
                  <canvas class="se-st-thumb" width="92" height="92" data-thumb-id="${item.id}"></canvas>
                  <span class="se-st-label">${item.label}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;

      tabBody.querySelectorAll('canvas[data-thumb-id]').forEach((thumbCanvas) => {
        const item = filtered.find((x) => x.id === thumbCanvas.dataset.thumbId);
        if (!item) return;
        const tCtx = thumbCanvas.getContext('2d');
        tCtx.clearRect(0, 0, 92, 92);
        tCtx.save();
        tCtx.translate(46, 46);
        drawCustomArtwork(tCtx, item, 72);
        tCtx.restore();
      });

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
        <div class="field-label">Pilih Pola Latar (${BG_PATTERNS.length + 1} Pilihan)</div>
        <div class="se-bg-grid">
          <button type="button" class="se-bg-btn ${!this.bgPatternId ? 'active' : ''}" data-bg="">
            <span class="se-bg-swatch" style="background:linear-gradient(135deg,#faf8f3 48%,#dbeafe 52%);"></span>
            <span class="se-st-label">Bawaan Bingkai</span>
          </button>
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

      tabBody.querySelectorAll('.se-bg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosenId = btn.dataset.bg;
          if (!chosenId) {
            this.bgPatternId = null;
            this._renderPanel();
            this.renderPreview();
            return;
          }
          const bg = BG_PATTERNS.find((b) => b.id === chosenId);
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
        <div style="padding:10px;background:#ffffff;border:1px solid #c5c1b0;border-radius:4px;display:flex;flex-direction:column;gap:10px;">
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
        unlockBtn.addEventListener('click', () =>
          this.pro.openModal('Aktifkan Kandra Pro untuk hapus watermark & kustom teks!')
        );
      }
    }
  }

  _mount() {
    const existing = document.getElementById('kandraStickerStudioModal');
    if (existing) existing.remove();

    const wrap = document.createElement('div');
    wrap.id = 'kandraStickerStudioModal';
    wrap.className = 'se-backdrop hidden';
    wrap.innerHTML = `
      <div class="se-window" role="dialog" aria-modal="true" aria-label="Studio Stiker & Pola Latar">
        <div class="xp-titlebar">
          <div class="titlebar-left">
            <span class="titlebar-text">✦ Kandra Studio Editor — 126 Stiker Ilustrasi, Pola Latar & Watermark</span>
          </div>
          <div class="titlebar-controls">
            <button type="button" id="btnSeClearStickers" class="win-btn">Hapus Semua Stiker</button>
            <button type="button" id="btnSeClose" class="xp-ctrl-btn xp-ctrl-close" title="Tutup" aria-label="Tutup studio stiker">×</button>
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
              <button type="button" class="se-tab" data-tab="frames">Pola Latar</button>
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

    this.previewCanvas.addEventListener('pointerdown', (ev) => {
      const pos = this._getNormalizedPos(ev);
      const hit = this._hitTestSticker(pos.x, pos.y);
      if (hit) {
        this.selectedId = hit.id;
        this.draggingId = hit.id;
        this.dragOffset = { x: pos.x - hit.x, y: pos.y - hit.y };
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