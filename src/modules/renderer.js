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
import { appendSpotifyFooterCanvas } from './spotifyQr.js';
import {
  CUSTOM_BLANK_FRAME_ID,
  CUSTOM_BLANK_STRIP_ID,
  recordFrameSlot,
  resetRecordedSlots,
  renderCustomBlankFrame,
  resizeCanvasToTargetSize,
  renderInteractiveFrameOverlay
} from './frameSlotEngine.js';
import {
  renderNewspaperEditorial,
  renderWeddingLace,
  renderWavyMascot,
  renderBoardingPass,
  renderAirplaneRedTicket,
  renderTheaterTicket,
  renderReceiptAsymmetric,
  renderArcadeCabinet,
  renderEveryMomentCobalt,
  renderY2kCollage,
  renderComicHeroSplit,
  renderRadDoodleYellow,
  renderMsPaintStudio,
  renderBsodGlitchOs,
  renderPaprikaDream,
  renderVinylPolaroidStack,
  renderCamEjectStrip,
  renderCrtRetroTv,
  renderMp3WheelPlayer,
  renderDoodleCatSketch,
  renderFrutigerAqua,
  renderLiquidChromeY2k,
  renderAeroMediaPlayer,
  renderScallopGingham,
  renderPuffyDigicam,
  renderCrimsonStampGrid
} from './bespokeFrames.js';
import {
  renderEventNatalPlaid,
  renderEventTahunBaruFireworks,
  renderEventRamadhanArch,
  renderEventIdulFitriKetupat,
  renderEventIdulAdhaMubarak,
  renderEventHutRiMerdeka,
  renderEventHalloweenSpooky
} from './seasonalFrames.js';

const BESPOKE_TEMPLATE_MAP = {
  'newspaper-edition': renderNewspaperEditorial,
  'strip-newspaper': renderNewspaperEditorial,
  'wedding-lace': renderWeddingLace,
  'strip-wedding-lace': renderWeddingLace,
  'wavy-botanical': renderWavyMascot,
  'strip-wavy-mascot': renderWavyMascot,
  'boarding-pass': renderBoardingPass,
  'strip-boarding': renderBoardingPass,
  'airplane-red': renderAirplaneRedTicket,
  'strip-airplane-red': renderAirplaneRedTicket,
  'theater-ticket': renderTheaterTicket,
  'strip-theater': renderTheaterTicket,
  'receipt-lyfe': renderReceiptAsymmetric,
  'strip-receipt': renderReceiptAsymmetric,
  'pixel-arcade': renderArcadeCabinet,
  'strip-arcade': renderArcadeCabinet,
  'every-moment': renderEveryMomentCobalt,
  'strip-every-moment': renderEveryMomentCobalt,
  'y2k-pop': renderY2kCollage,
  'strip-y2k': renderY2kCollage,
  'comic-hero': renderComicHeroSplit,
  'strip-comic-hero': renderComicHeroSplit,
  'rad-doodle': renderRadDoodleYellow,
  'strip-rad-doodle': renderRadDoodleYellow,
  'ms-paint-studio': renderMsPaintStudio,
  'strip-ms-paint': renderMsPaintStudio,
  'bsod-glitch-os': renderBsodGlitchOs,
  'strip-bsod-glitch': renderBsodGlitchOs,
  'paprika-anime': renderPaprikaDream,
  'strip-paprika-anime': renderPaprikaDream,
  'vinyl-polaroid-stack': renderVinylPolaroidStack,
  'strip-vinyl-polaroid': renderVinylPolaroidStack,
  'cam-eject-strip': renderCamEjectStrip,
  'strip-cam-eject': renderCamEjectStrip,
  'crt-retro-tv': renderCrtRetroTv,
  'strip-crt-tv': renderCrtRetroTv,
  'mp3-wheel-player': renderMp3WheelPlayer,
  'strip-mp3-wheel': renderMp3WheelPlayer,
  'doodle-cat-sketch': renderDoodleCatSketch,
  'strip-doodle-sketch': renderDoodleCatSketch,
  'frutiger-aqua': renderFrutigerAqua,
  'strip-frutiger-aqua': renderFrutigerAqua,
  'liquid-chrome': renderLiquidChromeY2k,
  'strip-liquid-chrome': renderLiquidChromeY2k,
  'aero-mediaplayer': renderAeroMediaPlayer,
  'strip-aero-mediaplayer': renderAeroMediaPlayer,
  'scallop-gingham': renderScallopGingham,
  'strip-scallop-gingham': renderScallopGingham,
  'puffy-digicam': renderPuffyDigicam,
  'strip-puffy-digicam': renderPuffyDigicam,
  'crimson-stamp-grid': renderCrimsonStampGrid,
  'strip-crimson-stamp-grid': renderCrimsonStampGrid,
  'event-natal-plaid': renderEventNatalPlaid,
  'strip-event-natal': renderEventNatalPlaid,
  'event-tahun-baru-fireworks': renderEventTahunBaruFireworks,
  'strip-event-tahun-baru': renderEventTahunBaruFireworks,
  'event-ramadhan-arch': renderEventRamadhanArch,
  'strip-event-ramadhan': renderEventRamadhanArch,
  'event-idul-fitri-ketupat': renderEventIdulFitriKetupat,
  'strip-event-idul-fitri': renderEventIdulFitriKetupat,
  'event-idul-adha-mubarak': renderEventIdulAdhaMubarak,
  'strip-event-idul-adha': renderEventIdulAdhaMubarak,
  'event-hut-ri-merdeka': renderEventHutRiMerdeka,
  'strip-event-hut-ri': renderEventHutRiMerdeka,
  'event-halloween-spooky': renderEventHalloweenSpooky,
  'strip-event-halloween': renderEventHalloweenSpooky
};

// Area kamera 16:9 pada Mode Foto Strip (menyisakan ruang lega untuk HUD bawah & panel preview kanan)
export const STRIP_CAM_RECT = { x: 18, y: 40, w: 896, h: 504 };

// Semua 24 Desain Bingkai Preset 100% GRATIS! (Yang Pro adalah Bingkai Kosongan Kustom)
export const PRINT_TEMPLATES = [
  { id: 'xp-viewer', name: 'XP Picture Viewer', desc: 'Jendela Windows XP Luna klasik', badge: 'KLASIK', isPro: false },
  { id: 'polaroid-4r', name: 'Polaroid 4R', desc: 'Kertas Polaroid archival retro', badge: '4R', isPro: false },
  { id: 'newspaper-edition', name: 'Koran Edisi Khusus', desc: 'Halaman depan koran vintage & sketsa kota', badge: 'KORAN', isPro: false },
  { id: 'wavy-botanical', name: 'Kelinci Awan Organik', desc: 'Potongan gelombang awan & ilustrasi kelinci', badge: 'AWAN', isPro: false },
  { id: 'receipt-lyfe', name: 'Struk Kasir Studio', desc: 'Struk monokrom asimetris 5 foto & barcode belanja', badge: 'STRUK', isPro: false },
  { id: 'theater-ticket', name: 'Tiket Bioskop Vintage', desc: 'Karcis marun tepi berlekuk & stub barcode', badge: 'TIKET', isPro: false },
  { id: 'every-moment', name: 'Every Moment Cobalt', desc: 'Gradasi biru kobalt & 4 kapsul pil sudut bulat', badge: 'COBALT', isPro: false },
  { id: 'borderless', name: 'Full Borderless', desc: 'Foto penuh tanpa bingkai luar', badge: 'FULL', isPro: false },
  { id: 'mac-aqua', name: 'Mac Aqua 2001', desc: 'Pinstripe perak & tombol Aqua', badge: 'OS9', isPro: false },
  { id: 'zine-riso', name: 'Indie Riso Zine', desc: 'Cetakan majalah indie & halftone', badge: 'ZINE', isPro: false },
  { id: 'postage-airmail', name: 'Kartu Pos Airmail', desc: 'Tepi perangko bergigi & cap pos', badge: 'POS', isPro: false },
  { id: 'blueprint-mech', name: 'Blueprint Teknik CAD', desc: 'Kertas teknik grid by @imam_maajiid', badge: 'CAD', isPro: false },
  { id: 'wedding-lace', name: 'Renda Pengantin Emerald', desc: 'Beludru emerald & renda bunga pita krem', badge: 'RENDA', isPro: false },
  { id: 'boarding-pass', name: 'Boarding Pass Air', desc: 'Pas naik pesawat sobekan QR & kode rute', badge: 'FLIGHT', isPro: false },
  { id: 'airplane-red', name: 'Tiket Maskapai Merah', desc: 'Garis merah vertikal & film monokrom', badge: 'TIKET', isPro: false },
  { id: 'pixel-arcade', name: 'Kabinet Arcade 3D', desc: 'Mesin dingdong 3D joystick & tombol neon', badge: 'ARCADE', isPro: false },
  { id: 'y2k-pop', name: 'Kolase Y2K Pixel', desc: 'L-frame navy hiasan headphone, digicam & wave', badge: 'Y2K', isPro: false },
  { id: 'comic-hero', name: 'Komik Split Dwi-Warna', desc: 'Panel komik merah-biru jaring & stiker hello', badge: 'KOMIK', isPro: false },
  { id: 'rad-doodle', name: 'Doodle Catur Kuning', desc: 'Grid kuning catur biru & awan corat-coret', badge: 'DOODLE', isPro: false },
  { id: 'film-35mm', name: 'Film 35mm Cinema', desc: 'Roll film negatif 35mm Kodak', badge: '35MM', isPro: false },
  { id: 'magazine-cover', name: 'Magazine Cover', desc: 'Sampul majalah mode editorial', badge: 'COVER', isPro: false },
  { id: 'cassette-jcard', name: 'Kaset Tape J-Card', desc: 'Cover mixtape kaset era 90an', badge: 'KASET', isPro: false },
  { id: 'tarot-gold', name: 'Kartu Tarot Emas', desc: 'Beludru navy & ornamen foil emas', badge: 'TAROT', isPro: false },
  { id: 'album-vinyl', name: 'Vinyl LP Gatefold', desc: 'Sampul piringan hitam 33⅓ RPM', badge: 'VINYL', isPro: false },
  { id: 'ms-paint-studio', name: 'MS Paint Canvas 98', desc: 'Toolbar bevel klasik, 28 palet & status bar', badge: 'PAINT', isPro: false },
  { id: 'bsod-glitch-os', name: 'BSOD Glitch Desktop', desc: 'Kolase padang Bliss XP, BSOD 0x0D1 & kursor pixel', badge: '0x0D1', isPro: false },
  { id: 'paprika-anime', name: 'Paprika Dream CRT', desc: 'Merah-kobalt katakana vertikal & dialog media', badge: 'CRT-JP', isPro: false },
  { id: 'vinyl-polaroid-stack', name: 'Vinyl Polaroid Stack', desc: 'Piringan hitam 33⅓ RPM mengintip di balik Polaroid', badge: '33⅓ LP', isPro: false },
  { id: 'cam-eject-strip', name: 'Camera Eject Airmail', desc: 'Kamera instan atas mengeluarkan strip kertas grid', badge: 'EJECT', isPro: false },
  { id: 'crt-retro-tv', name: 'Retro Walnut TV', desc: 'Televisi tabung antika antena V & dial putar', badge: 'CH-03', isPro: false },
  { id: 'mp3-wheel-player', name: 'MP3 Click-Wheel', desc: 'Pemutar musik metalik 2005 dengan layar LCD atas', badge: 'PLAYER', isPro: false },
  { id: 'doodle-cat-sketch', name: 'Sketchbook Kucing Ink', desc: 'Kertas catatan sky-cream dengan coretan kucing & nada', badge: 'CAT', isPro: false },
  { id: 'frutiger-aqua', name: 'Frutiger Aero Aqua', desc: 'Gelombang kaca cyan-lime, buih sabun & kapsul gel 2007', badge: 'AERO', isPro: false },
  { id: 'liquid-chrome', name: 'Liquid Chrome Y2K', desc: 'Foil perak cair Y2K, halftone mesh & mini QR cyber', badge: 'CHROME', isPro: false },
  { id: 'aero-mediaplayer', name: 'XP Media Player 10', desc: 'Skin pemutar musik biru metalik lengkap tombol play & seekbar', badge: 'WMP10', isPro: false },
  { id: 'scallop-gingham', name: 'Scallop Gingham Bow', desc: 'Kotak-kotak pastel lilac-pink, tepi renda & pita coquette', badge: 'GINGHAM', isPro: false },
  { id: 'puffy-digicam', name: 'Digicam Bezel Puffy', desc: 'Bodi kamera saku titanium, jendela bidik & OSD 104-0372', badge: 'DIGICAM', isPro: false },
  { id: 'crimson-stamp-grid', name: 'Stamp Wax Seal 2×2', desc: 'Kolase 4 foto perangko merah berlubang & segel lilin klasik', badge: 'WAX SEAL', isPro: false },
  { id: 'event-natal-plaid', name: 'Tartan Cozy Natal', desc: 'Eksklusif Natal: plaid burgundy-cemara, holly berry & renda emas', badge: 'EVENT NATAL', isPro: false, eventId: 'natal' },
  { id: 'event-tahun-baru-fireworks', name: 'Midnight Fireworks Tahun Baru', desc: 'Eksklusif Tahun Baru: kembang api emas, selotip Polaroid & kilau', badge: 'EVENT NY', isPro: false, eventId: 'tahun-baru' },
  { id: 'event-ramadhan-arch', name: 'Lentera Fanous Ramadhan', desc: 'Eksklusif Ramadhan: lengkung ogee sage emas & lentera hangat', badge: 'EVENT RAMADHAN', isPro: false, eventId: 'ramadhan' },
  { id: 'event-idul-fitri-ketupat', name: 'Ketupat Heritage Lebaran', desc: 'Eksklusif Idul Fitri: anyaman ketupat zamrud & renda suci', badge: 'EVENT LEBARAN', isPro: false, eventId: 'idul-fitri' },
  { id: 'event-idul-adha-mubarak', name: 'Mozaik Lentera Idul Adha', desc: 'Eksklusif Idul Adha: ubin maroko teal-tembaga & kaligrafi emas', badge: 'EVENT ADHA', isPro: false, eventId: 'idul-adha' },
  { id: 'event-hut-ri-merdeka', name: 'Sinar Poster HUT RI', desc: 'Eksklusif 17 Agustus: sinar mentari Merah Putih & awan Nusantara', badge: 'EVENT HUT RI', isPro: false, eventId: 'hut-ri' },
  { id: 'event-halloween-spooky', name: 'Spooky Polaroid Halloween', desc: 'Eksklusif Halloween: jaring laba-laba sudut, labu & checker', badge: 'EVENT SPOOKY', isPro: false, eventId: 'halloween' }
];

// Semua 32 Tema Foto Strip Unik 100% GRATIS!
export const STRIP_TEMPLATES = [
  { id: 'strip-xp', name: 'XP Photo Strip', desc: 'Jendela biru Windows XP Luna', isPro: false, pBg: '#ece9d8', pAcc: '#0058e6', pTxt: '#0a246a' },
  { id: 'strip-classic-white', name: 'Classic 4-Cut Putih', desc: 'Minimalis galeri Korea putih', isPro: false, pBg: '#faf8f3', pAcc: '#1e293b', pTxt: '#111827' },
  { id: 'strip-newspaper', name: 'Koran Edisi Khusus', desc: 'Halaman depan koran vintage & sketsa kota', isPro: false, pBg: '#ece8df', pAcc: '#141414', pTxt: '#141414' },
  { id: 'strip-wavy-mascot', name: 'Kelinci Awan Organik', desc: 'Potongan gelombang awan & ilustrasi kelinci', isPro: false, pBg: '#f7ebd6', pAcc: '#5e3c24', pTxt: '#3f2818' },
  { id: 'strip-receipt', name: 'Struk Kasir Studio', desc: 'Struk split asimetris 5 foto & barcode belanja', isPro: false, pBg: '#fafafa', pAcc: '#171717', pTxt: '#171717' },
  { id: 'strip-theater', name: 'Tiket Bioskop Vintage', desc: 'Karcis marun tepi berlekuk & stub barcode', isPro: false, pBg: '#5b0e14', pAcc: '#991b1b', pTxt: '#f8efe2' },
  { id: 'strip-every-moment', name: 'Every Moment Cobalt', desc: 'Gradasi biru kobalt & kapsul pil sudut bulat', isPro: false, pBg: '#1d4ed8', pAcc: '#38bdf8', pTxt: '#ffffff' },
  { id: 'strip-noir', name: 'Midnight Noir', desc: 'Gelap elegan kontras tinggi', isPro: false, pBg: '#0f172a', pAcc: '#94a3b8', pTxt: '#f8fafc' },
  { id: 'strip-mac-aqua', name: 'Aqua Pinstripe 2001', desc: 'Header Aqua dot & garis perak', isPro: false, pBg: '#f1f5f9', pAcc: '#2563eb', pTxt: '#0f172a' },
  { id: 'strip-postage', name: 'Prangko Pos Airmail', desc: 'Lubang perangko bergigi & pos', isPro: false, pBg: '#fffdf7', pAcc: '#dc2626', pTxt: '#1e3a8a' },
  { id: 'strip-blueprint', name: 'Blueprint Teknik Grid', desc: 'Biru teknik CAD + @imam_maajiid', isPro: false, pBg: '#0c4a6e', pAcc: '#38bdf8', pTxt: '#f0f9ff' },
  { id: 'strip-cafe-kraft', name: 'Kopi Kraft Paper', desc: 'Kertas kraft hangat + stempel kopi', isPro: false, pBg: '#e7d5bc', pAcc: '#78350f', pTxt: '#451a03' },
  { id: 'strip-wedding-lace', name: 'Renda Pengantin Emerald', desc: 'Beludru emerald & renda bunga pita krem', isPro: false, pBg: '#1a3528', pAcc: '#efe4c8', pTxt: '#f7f1de' },
  { id: 'strip-boarding', name: 'Boarding Pass Air', desc: 'Pas naik pesawat sobekan QR & kode rute', isPro: false, pBg: '#f8fafc', pAcc: '#7f1d1d', pTxt: '#0f172a' },
  { id: 'strip-airplane-red', name: 'Tiket Maskapai Merah', desc: 'Garis merah vertikal & bingkai monokrom', isPro: false, pBg: '#fafaf9', pAcc: '#dc2626', pTxt: '#18181b' },
  { id: 'strip-arcade', name: 'Kabinet Arcade 3D', desc: 'Mesin dingdong 3D joystick & tombol neon', isPro: false, pBg: '#1e1b4b', pAcc: '#facc15', pTxt: '#fde047' },
  { id: 'strip-y2k', name: 'Kolase Y2K Pixel', desc: 'L-frame navy hiasan headphone, digicam & wave', isPro: false, pBg: '#0d2b66', pAcc: '#7dd3fc', pTxt: '#f8fafc' },
  { id: 'strip-comic-hero', name: 'Komik Split Dwi-Warna', desc: 'Panel komik merah-biru jaring & stiker hello', isPro: false, pBg: '#0f172a', pAcc: '#dc2626', pTxt: '#facc15' },
  { id: 'strip-rad-doodle', name: 'Doodle Catur Kuning', desc: 'Grid kuning catur biru & awan corat-coret', isPro: false, pBg: '#facc15', pAcc: '#1e40af', pTxt: '#1e293b' },
  { id: 'strip-film35', name: 'Film 35mm Roll', desc: 'Bingkai seluloid lubang sprocket', isPro: false, pBg: '#141414', pAcc: '#f59e0b', pTxt: '#fde68a' },
  { id: 'strip-scrapbook', name: 'Scrapbook Washi', desc: 'Selotip washi kertas grid', isPro: false, pBg: '#fef3c7', pAcc: '#d97706', pTxt: '#78350f' },
  { id: 'strip-vhs-sleeve', name: 'VHS Tape Sleeve', desc: 'Sampul kaset video retro 80an', isPro: false, pBg: '#18181b', pAcc: '#ef4444', pTxt: '#facc15' },
  { id: 'strip-handheld', name: 'Game Pocket Strip', desc: 'Casing konsol 90an & tombol A/B', isPro: false, pBg: '#d4d4d8', pAcc: '#374151', pTxt: '#1f2937' },
  { id: 'strip-tarot', name: 'Tarot Emas Arcana', desc: 'Bingkai emas ganda & bulan sabit', isPro: false, pBg: '#090d16', pAcc: '#f59e0b', pTxt: '#fde68a' },
  { id: 'strip-ms-paint', name: 'MS Paint Canvas 98', desc: 'Toolbar bevel klasik, 28 palet & status bar', isPro: false, pBg: '#c0c0c0', pAcc: '#000080', pTxt: '#ffffff' },
  { id: 'strip-bsod-glitch', name: 'BSOD Glitch Desktop', desc: 'Kolase Bliss XP, terminal 0x0D1 & ikon OS', isPro: false, pBg: '#0000aa', pAcc: '#3b82f6', pTxt: '#ffffff' },
  { id: 'strip-paprika-anime', name: 'Paprika Dream CRT', desc: 'Merah-kobalt katakana vertikal & dialog media', isPro: false, pBg: '#1d4ed8', pAcc: '#dc2626', pTxt: '#ffffff' },
  { id: 'strip-vinyl-polaroid', name: 'Vinyl Polaroid Stack', desc: 'Piringan hitam 33⅓ RPM & tumpukan Polaroid', isPro: false, pBg: '#f5f2eb', pAcc: '#dc2626', pTxt: '#18181b' },
  { id: 'strip-cam-eject', name: 'Camera Eject Airmail', desc: 'Kamera instan atas & garis pos merah-biru', isPro: false, pBg: '#f6efe2', pAcc: '#dc2626', pTxt: '#1e3a8a' },
  { id: 'strip-crt-tv', name: 'Retro Walnut TV', desc: 'Kabinet TV kayu antika & layar cembung CRT', isPro: false, pBg: '#6b4f35', pAcc: '#26211e', pTxt: '#fef3c7' },
  { id: 'strip-mp3-wheel', name: 'MP3 Click-Wheel', desc: 'Pemutar musik 2005 & tombol roda putar', isPro: false, pBg: '#e2e8f0', pAcc: '#38bdf8', pTxt: '#0f172a' },
  { id: 'strip-doodle-sketch', name: 'Sketchbook Kucing Ink', desc: 'Kertas bergaris pastel, kucing & not balok', isPro: false, pBg: '#dbeafe', pAcc: '#111827', pTxt: '#111827' },
  { id: 'strip-frutiger-aqua', name: 'Frutiger Aero Aqua', desc: 'Kaca cyan-lime, gelembung & kapsul 2007', isPro: false, pBg: '#38bdf8', pAcc: '#0284c7', pTxt: '#ffffff' },
  { id: 'strip-liquid-chrome', name: 'Liquid Chrome Y2K', desc: 'Lelehan krom perak & halftone Y2K cyber', isPro: false, pBg: '#e2e8f0', pAcc: '#0f172a', pTxt: '#0f172a' },
  { id: 'strip-aero-mediaplayer', name: 'XP Media Player 10', desc: 'Kulit pemutar media biru metalik klasik', isPro: false, pBg: '#1e3a8a', pAcc: '#60a5fa', pTxt: '#ffffff' },
  { id: 'strip-scallop-gingham', name: 'Scallop Gingham Bow', desc: 'Gingham pastel, tepi kerang & pita satin', isPro: false, pBg: '#fdf2f8', pAcc: '#db2777', pTxt: '#831843' },
  { id: 'strip-puffy-digicam', name: 'Digicam Bezel Puffy', desc: 'Bodi kamera perak CCD & layar LCD retro', isPro: false, pBg: '#cbd5e1', pAcc: '#06b6d4', pTxt: '#0f172a' },
  { id: 'strip-crimson-stamp-grid', name: 'Stamp Wax Seal', desc: 'Perangko merah bergigi & segel lilin klasik', isPro: false, pBg: '#8c161e', pAcc: '#fbf7ef', pTxt: '#8c161e' },
  { id: 'strip-event-natal', name: 'Tartan Cozy Natal', desc: 'Strip Natal burgundy-cemara & renda emas', isPro: false, eventId: 'natal', pBg: '#6b1318', pAcc: '#c9a45c', pTxt: '#f4ead6' },
  { id: 'strip-event-tahun-baru', name: 'Midnight Fireworks Tahun Baru', desc: 'Strip kembang api emas tengah malam', isPro: false, eventId: 'tahun-baru', pBg: '#090b12', pAcc: '#d4af37', pTxt: '#fef08a' },
  { id: 'strip-event-ramadhan', name: 'Lentera Fanous Ramadhan', desc: 'Strip lengkung ogee sage & lentera Fanous', isPro: false, eventId: 'ramadhan', pBg: '#f5efe2', pAcc: '#2e6b5e', pTxt: '#2e6b5e' },
  { id: 'strip-event-idul-fitri', name: 'Ketupat Heritage Lebaran', desc: 'Strip zamrud anyaman ketupat Idul Fitri', isPro: false, eventId: 'idul-fitri', pBg: '#14532d', pAcc: '#84cc16', pTxt: '#fbf6eb' },
  { id: 'strip-event-idul-adha', name: 'Mozaik Lentera Idul Adha', desc: 'Strip mozaik teal tembaga Idul Adha', isPro: false, eventId: 'idul-adha', pBg: '#0f3d3e', pAcc: '#d97706', pTxt: '#faf3e0' },
  { id: 'strip-event-hut-ri', name: 'Sinar Poster HUT RI', desc: 'Strip Merah Putih sinar merdeka 17 Agustus', isPro: false, eventId: 'hut-ri', pBg: '#a91d22', pAcc: '#efe5cf', pTxt: '#a91d22' },
  { id: 'strip-event-halloween', name: 'Spooky Polaroid Halloween', desc: 'Strip checker gelap jaring laba-laba Halloween', isPro: false, eventId: 'halloween', pBg: '#0d0d10', pAcc: '#e86a17', pTxt: '#f2ede0' }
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
let persistentCleanComposedCanvas = null;

export function getComposedSourceCanvas() {
  return persistentComposedCanvas;
}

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

  const safeGain =
    typeof brightnessBoost === 'boolean'
      ? brightnessBoost
        ? 1.14
        : 1
      : Number(brightnessBoost) || 1;
  if (Math.abs(safeGain - 1) > 0.01) {
    ctx.filter = `brightness(${safeGain})`;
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

function drawSlotNameTag(ctx, x, y, h, label) {
  ctx.save();
  ctx.font = 'bold 12px "Space Mono", monospace';
  const tw = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.76)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + h - 34, tw, 24, 6);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(label, x + 21, y + h - 18);
  ctx.restore();
}

function drawWaitingPartnerSlot(ctx, x, y, w, h, title, subtitle = '') {
  ctx.save();
  ctx.fillStyle = '#111827';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(94, 234, 212, 0.34)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.strokeRect(x + 14, y + 14, w - 28, h - 28);
  ctx.setLineDash([]);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 16px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, x + w / 2, y + h / 2 - (subtitle ? 12 : 0));

  if (subtitle) {
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 13px "Space Mono", monospace';
    ctx.fillText(subtitle, x + w / 2, y + h / 2 + 16);
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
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
  ldrLayout = 'split-h',
  ldrRoomCode = '',
  showHud = true
}) {
  const c = showHud
    ? persistentComposedCanvas || (persistentComposedCanvas = document.createElement('canvas'))
    : persistentCleanComposedCanvas ||
      (persistentCleanComposedCanvas = document.createElement('canvas'));

  if (c.width !== width || c.height !== height) {
    c.width = width;
    c.height = height;
  }

  const ctx = c.getContext('2d');
  ctx.fillStyle = '#090d14';
  ctx.fillRect(0, 0, width, height);

  const remotes =
    remoteSources.length > 0 ? remoteSources : remoteSource ? [remoteSource] : [];

  // Guest menampilkan penuh feed studio (sudah terbelah berdua + bingkai + timer) yang dikirim Host
  if (ldrActive && ldrRole === 'guest') {
    if (remotes[0]) {
      drawSourceInRect(ctx, remotes[0], 0, 0, width, height, false, 1);
    } else {
      drawWaitingPartnerSlot(ctx, 0, 0, width, height, 'Menghubungkan layar studio Host...');
    }
    return c;
  }

  // Mode Solo normal (tidak sedang dalam Room LDR)
  if (!ldrActive) {
    drawSourceInRect(ctx, localSource, 0, 0, width, height, mirrorLocal, brightnessBoost);
    return c;
  }

  const allSources = [
    { src: localSource, mirror: mirrorLocal, boost: brightnessBoost, label: 'Kamu' },
    ...remotes.slice(0, 5).map((src, idx) => ({
      src,
      mirror: !(src instanceof HTMLCanvasElement),
      boost: 1,
      label: `Teman ${idx + 1}`
    }))
  ];

  const forceGrid2x2 = ldrLayout === 'grid-2x2';
  const forceGrid3x2 = ldrLayout === 'grid-3x2';
  const useGrid = allSources.length >= 3 || forceGrid2x2 || forceGrid3x2;

  let badgeText =
    allSources.length >= 2
      ? `LDR DUO (${allSources.length}/2) • LIVE`
      : `LDR ROOM ${ldrRoomCode || ''} • MENUNGGU PASANGAN`;

  if (!useGrid) {
    // Selalu tampil terbelah 2 slot (Kiri: Kamu, Kanan: Pasangan / Menunggu pasangan bergabung...)
    const p1 = allSources[0];
    const p2 = allSources[1] || null;
    const r0 = getParticipantTileRect(0, 2, ldrLayout, width, height);
    const r1 = getParticipantTileRect(1, 2, ldrLayout, width, height);

    if (ldrLayout === 'split-v') {
      drawSourceInRect(ctx, p1.src, r0.x, r0.y, r0.w, r0.h, p1.mirror, p1.boost);
      if (showHud) drawSlotNameTag(ctx, r0.x, r0.y, r0.h, p1.label);

      if (p2) {
        drawSourceInRect(ctx, p2.src, r1.x, r1.y, r1.w, r1.h, p2.mirror, p2.boost);
        if (showHud) drawSlotNameTag(ctx, r1.x, r1.y, r1.h, p2.label);
      } else {
        drawWaitingPartnerSlot(
          ctx,
          r1.x,
          r1.y,
          r1.w,
          r1.h,
          'Menunggu pasangan bergabung...',
          ldrRoomCode ? `Kode Room: ${ldrRoomCode}` : ''
        );
      }
      ctx.fillStyle = '#090d14';
      ctx.fillRect(0, r0.h - 4, width, 8);
    } else if (ldrLayout === 'pip') {
      drawSourceInRect(ctx, p1.src, r0.x, r0.y, r0.w, r0.h, p1.mirror, p1.boost);
      if (showHud) drawSlotNameTag(ctx, r0.x, r0.y, r0.h, p1.label);

      ctx.fillStyle = '#c8c8c8';
      ctx.fillRect(r1.x - 6, r1.y - 24, r1.w + 12, r1.h + 30);
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(r1.x - 4, r1.y - 22, r1.w + 8, 20);
      if (showHud) {
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px "Space Mono", monospace';
        ctx.fillText(p2 ? 'TEMAN_1.LIVE' : 'MENUNGGU_TEMAN...', r1.x + 2, r1.y - 8);
      }

      if (p2) {
        drawSourceInRect(ctx, p2.src, r1.x, r1.y, r1.w, r1.h, p2.mirror, p2.boost);
      } else {
        drawWaitingPartnerSlot(ctx, r1.x, r1.y, r1.w, r1.h, 'Menunggu pasangan...', ldrRoomCode);
      }
    } else {
      // Split Kiri - Kanan berdampingan
      drawSourceInRect(ctx, p1.src, r0.x, r0.y, r0.w, r0.h, p1.mirror, p1.boost);
      if (showHud) drawSlotNameTag(ctx, r0.x, r0.y, r0.h, p1.label);

      if (p2) {
        drawSourceInRect(ctx, p2.src, r1.x, r1.y, r1.w, r1.h, p2.mirror, p2.boost);
        if (showHud) drawSlotNameTag(ctx, r1.x, r1.y, r1.h, p2.label);
      } else {
        drawWaitingPartnerSlot(
          ctx,
          r1.x,
          r1.y,
          r1.w,
          r1.h,
          'Menunggu pasangan bergabung...',
          ldrRoomCode ? `Kode Room: ${ldrRoomCode}` : ''
        );
      }
      ctx.fillStyle = '#090d14';
      ctx.fillRect(r0.w - 4, 0, 8, height);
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
        if (showHud) drawSlotNameTag(ctx, r.x, r.y, r.h, item.label);
      } else {
        drawWaitingPartnerSlot(
          ctx,
          r.x,
          r.y,
          r.w,
          r.h,
          `SLOT #${i + 1} • MENUNGGU TEMAN`,
          ldrRoomCode ? `Kode: ${ldrRoomCode}` : ''
        );
      }
    }
  }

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

function drawActiveQuadOverlay(
  ctx,
  frame,
  liveSourceCanvas,
  holdProgress,
  indexLabel,
  timeSec,
  filterRenderOpts = {}
) {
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
    timeSec,
    filterRenderOpts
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

function drawHandMarkers(
  ctx,
  mappedHands,
  W,
  H,
  hasActive,
  spawnProgress = 0,
  diamondCenter = null,
  palmProgress = 0,
  palmCenter = null
) {
  if (!mappedHands || mappedHands.length === 0) return;
  ctx.save();
  const keyTips = [4, 8, 12, 16, 20];
  mappedHands.forEach((hand) => {
    const thumb = hand[4];
    const index = hand[8];
    ctx.strokeStyle = hasActive || palmProgress > 0.08 ? 'rgba(167, 244, 50, 0.78)' : 'rgba(255, 255, 255, 0.42)';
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

  // Cincin umpan balik saat kedua tangan membentuk Diamond (◇)
  if (!hasActive && spawnProgress > 0.08 && diamondCenter) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.8)';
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
    ctx.fillText('◇ BINGKAI', diamondCenter.x, diamondCenter.y - 34);
    ctx.textAlign = 'left';
  }

  // Cincin umpan balik saat menahan telapak tangan terbuka (🖐️) di Mode Strip
  if (palmProgress > 0.08 && palmCenter) {
    ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
    ctx.beginPath();
    ctx.arc(palmCenter.x, palmCenter.y, 30, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(palmCenter.x, palmCenter.y, 28, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      palmCenter.x,
      palmCenter.y,
      28,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, palmProgress)
    );
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(Math.min(1, palmProgress) * 100)}%`, palmCenter.x, palmCenter.y + 1);

    const badgeText = 'MULAI FOTO 4-CUT';
    const bw = ctx.measureText(badgeText).width + 18;
    ctx.fillStyle = 'rgba(10, 14, 22, 0.86)';
    ctx.fillRect(palmCenter.x - bw / 2, palmCenter.y - 54, bw, 20);
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(palmCenter.x - bw / 2, palmCenter.y - 54, bw, 20);
    ctx.fillStyle = '#a7f432';
    ctx.fillText(badgeText, palmCenter.x, palmCenter.y - 44);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
  }

  ctx.restore();
}

function drawStripViewfinderGuide(ctx, camX, camY, camW, camH, slotW, slotH) {
  const camRatio = camW / Math.max(1, camH);
  const slotRatio = Math.max(0.35, slotW / Math.max(1, slotH));
  const rawW = camRatio > slotRatio ? camH * slotRatio : camW;
  const rawH = camRatio > slotRatio ? camH : camW / slotRatio;
  const gw = rawW * 0.92;
  const gh = rawH * 0.92;
  const gx = camX + (camW - gw) * 0.5;
  const gy = camY + (camH - gh) * 0.5;

  ctx.save();
  ctx.beginPath();
  ctx.rect(camX, camY, camW, camH);
  ctx.clip();

  // Rule of thirds halus di dalam safe-zone strip
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(gx + gw / 3, gy);
  ctx.lineTo(gx + gw / 3, gy + gh);
  ctx.moveTo(gx + (gw * 2) / 3, gy);
  ctx.lineTo(gx + (gw * 2) / 3, gy + gh);
  ctx.moveTo(gx, gy + gh / 3);
  ctx.lineTo(gx + gw, gy + gh / 3);
  ctx.moveTo(gx, gy + (gh * 2) / 3);
  ctx.lineTo(gx + gw, gy + (gh * 2) / 3);
  ctx.stroke();

  // Siku L sudut batas crop slot strip
  const arm = 18;
  ctx.strokeStyle = 'rgba(167, 244, 50, 0.62)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(gx, gy + arm);
  ctx.lineTo(gx, gy);
  ctx.lineTo(gx + arm, gy);
  ctx.moveTo(gx + gw - arm, gy);
  ctx.lineTo(gx + gw, gy);
  ctx.lineTo(gx + gw, gy + arm);
  ctx.moveTo(gx, gy + gh - arm);
  ctx.lineTo(gx, gy + gh);
  ctx.lineTo(gx + arm, gy + gh);
  ctx.moveTo(gx + gw - arm, gy + gh);
  ctx.lineTo(gx + gw, gy + gh);
  ctx.lineTo(gx + gw, gy + gh - arm);
  ctx.stroke();

  ctx.restore();
}

function renderStripLiveStage(ctx, state) {
  const {
    width: W,
    height: H,
    liveSourceCanvas,
    stripPhotos = [],
    stripCols = 2,
    stripRows = 2,
    stripThemeId = 'strip-xp',
    activeFilterId = 'xp-classic',
    phase,
    countdownValue,
    flashAlpha,
    palmProgress = 0,
    palmCenter = null,
    showStripGuide = true,
    mappedHands,
    isRecordingRecap,
    inspectMode = 'normal',
    timeSec
  } = state;

  const filter = getFilterById(activeFilterId);
  const filterRenderOpts =
    inspectMode === 'compare'
      ? { compareRaw: true }
      : inspectMode === 'edge-map'
        ? { edgeMapOnly: true }
        : {};
  const theme = STRIP_TEMPLATES.find((t) => t.id === stripThemeId) || STRIP_TEMPLATES[0];
  const totalSlots = stripCols * stripRows;

  ctx.fillStyle = '#0b1220';
  ctx.fillRect(0, 0, W, H);

  // Hitung dimensi strip slot lebih awal agar viewfinder guide & preview rail presisi 1:1
  const railX = 938;
  const railY = 12;
  const railW = 324;
  const railH = 538;
  const padX = 14;
  const topStart = railY + 42;
  const footerH = 44;
  const availW = railW - padX * 2;
  const availH = railH - 42 - footerH;
  const gap = 8;
  const slotW = Math.floor((availW - gap * (stripCols - 1)) / stripCols);
  const slotH = Math.floor((availH - gap * (stripRows - 1)) / stripRows);

  // 1. Area kiri: Viewfinder bersih 16:9 (STRIP_CAM_RECT) tanpa bingkai trapesium melayang
  const { x: camX, y: camY, w: camW, h: camH } = STRIP_CAM_RECT;

  ctx.fillStyle = '#ece9d8';
  ctx.fillRect(camX - 6, camY - 30, camW + 12, camH + 36);
  ctx.strokeStyle = '#003c9d';
  ctx.lineWidth = 3;
  ctx.strokeRect(camX - 6, camY - 30, camW + 12, camH + 36);

  const tbGrad = ctx.createLinearGradient(camX, camY - 28, camX + camW, camY - 28);
  tbGrad.addColorStop(0, '#0058e6');
  tbGrad.addColorStop(1, '#3b82f6');
  ctx.fillStyle = tbGrad;
  ctx.fillRect(camX - 4, camY - 28, camW + 8, 25);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 12px "Space Mono", monospace';
  ctx.fillText(
    `PHOTO_STRIP_${stripCols}x${stripRows}.EXE — ${filter.name.toUpperCase()} | ${theme.name.replace(' ★', '').toUpperCase()} | POSE: ${stripPhotos.length}/${totalSlots}`,
    camX + 8,
    camY - 11
  );

  if (liveSourceCanvas) {
    renderFilteredViewport(ctx, liveSourceCanvas, camX, camY, camW, camH, filter, timeSec, filterRenderOpts);
  }

  if (showStripGuide) {
    drawStripViewfinderGuide(ctx, camX, camY, camW, camH, slotW, slotH);
  }

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2;
  ctx.strokeRect(camX, camY, camW, camH);

  // 2. Area kanan: Live Preview Grid Strip (Lebar x Panjang) sesuai Tema Terpilih
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = theme.pBg;
  ctx.fillRect(railX, railY, railW, railH);
  ctx.restore();

  ctx.strokeStyle = theme.pAcc;
  ctx.lineWidth = 3;
  ctx.strokeRect(railX, railY, railW, railH);

  ctx.fillStyle = theme.pAcc;
  ctx.fillRect(railX + 2, railY + 2, railW - 4, 30);
  ctx.fillStyle = theme.id === 'strip-arcade' ? '#090d16' : '#ffffff';
  ctx.font = 'bold 11.5px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(
    `${theme.name.replace(' ★', '').toUpperCase()} (${stripCols}×${stripRows})`,
    railX + railW / 2,
    railY + 21
  );

  for (let i = 0; i < totalSlots; i += 1) {
    const c = i % stripCols;
    const r = Math.floor(i / stripCols);
    const sx = railX + padX + c * (slotW + gap);
    const sy = topStart + r * (slotH + gap);
    const isCurrent = phase === 'STRIP_COUNTDOWN' && i === stripPhotos.length;

    ctx.fillStyle = '#0f172a';
    ctx.fillRect(sx, sy, slotW, slotH);

    if (stripPhotos[i]) {
      drawCover(ctx, stripPhotos[i], sx, sy, slotW, slotH);
    } else if (isCurrent && liveSourceCanvas) {
      renderFilteredViewport(ctx, liveSourceCanvas, sx, sy, slotW, slotH, filter, timeSec, filterRenderOpts);
    } else {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
      ctx.fillRect(sx, sy, slotW, slotH);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = `bold ${stripCols >= 3 ? 10 : 12}px "Space Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`POSE #${i + 1}`, sx + slotW / 2, sy + slotH / 2);
      ctx.textBaseline = 'alphabetic';
    }

    ctx.strokeStyle = isCurrent ? '#a7f432' : stripPhotos[i] ? theme.pAcc : '#475569';
    ctx.lineWidth = isCurrent ? 3 : 1.5;
    ctx.strokeRect(sx, sy, slotW, slotH);
  }

  ctx.fillStyle = theme.pTxt;
  ctx.font = 'bold 11px "Space Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KANDRA STUDIO XP • STRIP', railX + railW / 2, railY + railH - 16);
  ctx.textAlign = 'left';

  if (mappedHands && mappedHands.length > 0 && phase !== 'STRIP_COUNTDOWN') {
    drawHandMarkers(ctx, mappedHands, W, H, false, 0, null, palmProgress, palmCenter);
  }

  if (isRecordingRecap) {
    const blink = Math.floor(timeSec * 2.5) % 2 === 0;
    ctx.save();
    ctx.fillStyle = 'rgba(10, 14, 22, 0.78)';
    ctx.fillRect(camX + camW - 138, camY + 10, 126, 25);
    ctx.fillStyle = blink ? '#ef4444' : '#7f1d1d';
    ctx.beginPath();
    ctx.arc(camX + camW - 122, camY + 22, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px "Space Mono", monospace';
    ctx.fillText('REC RECAP', camX + camW - 110, camY + 26);
    ctx.restore();
  }

  if (phase === 'STRIP_COUNTDOWN' && countdownValue > 0) {
    const cx = camX + camW / 2;
    const badgeY = camY + camH - 76;
    const poseLabel = `POSE STRIP #${stripPhotos.length + 1} / ${totalSlots}`;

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
    ctx.arc(cx, badgeY, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a7f432';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 44px "Space Mono", monospace';
    ctx.fillText(String(countdownValue), cx, badgeY + 2);
    ctx.restore();
  }

  if (flashAlpha > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${flashAlpha})`;
    ctx.fillRect(0, 0, W, H);
  }
}

export function renderStage(ctx, state) {
  if (state.liveFrameMode && !state.isGuestMirrorOnly && state.liveFrameCanvas && state.liveFrameTransform) {
    renderInteractiveFrameOverlay(ctx, {
      width: state.width,
      height: state.height,
      frameCanvas: state.liveFrameCanvas,
      slots: state.liveFrameSlots || [],
      transform: state.liveFrameTransform,
      liveSourceCanvas: state.liveSourceCanvas,
      customBgImage: state.customBgImage || null,
      slotPhotos: state.liveSlotPhotos || [],
      slotAirFrames: state.slotAirFrames || [],
      activeFrame: state.activeFrame || null,
      remoteActiveFrames: state.remoteActiveFrames || [],
      slotBgCanvas: state.slotBgCanvas || null,
      shootingFrameIdx: state.shootingFrameIdx ?? -1,
      activeSlotIdx: state.activeSlotIdx || 0,
      activeFilterId: state.activeFilterId || 'xp-classic',
      activeTemplateId: state.activeTemplateId || 'xp-viewer',
      customFrameConfig: state.customFrameConfig || null,
      phase: state.phase || 'IDLE',
      countdownValue: state.countdownValue || 0,
      zoomMode: state.liveZoomMode || 'focus',
      holdProgress: state.holdProgress || 0,
      spawnProgress: state.spawnProgress || 0,
      diamondCenter: state.diamondCenter || null,
      palmProgress: state.palmProgress || 0,
      palmCenter: state.palmCenter || null,
      mappedHands: state.mappedHands || [],
      flashAlpha: state.flashAlpha || 0,
      isRecordingRecap: Boolean(state.isRecordingRecap),
      inspectMode: state.inspectMode || 'normal',
      timeSec: state.timeSec || 0
    });
    return;
  }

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
    spawnProgress = 0,
    diamondCenter = null,
    mappedHands,
    isRecordingRecap,
    inspectMode = 'normal',
    timeSec
  } = state;
  const filterRenderOpts =
    inspectMode === 'compare'
      ? { compareRaw: true }
      : inspectMode === 'edge-map'
        ? { edgeMapOnly: true }
        : {};

  ctx.clearRect(0, 0, W, H);

  if (state.customBgImage) {
    drawCover(ctx, state.customBgImage, 0, 0, W, H);
  } else if (phase === 'FRAME_COUNTDOWN' && backgroundCanvas) {
    ctx.drawImage(backgroundCanvas, 0, 0, W, H);
  } else if (liveSourceCanvas) {
    ctx.drawImage(liveSourceCanvas, 0, 0, W, H);
  }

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
        timeSec,
        filterRenderOpts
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

  if (remoteActiveFrames.length > 0 && liveSourceCanvas) {
    remoteActiveFrames.forEach((rf) => {
      drawActiveQuadOverlay(
        ctx,
        rf,
        liveSourceCanvas,
        rf.holdProgress || 0,
        rf.ownerLabel || 'TEMAN',
        timeSec,
        filterRenderOpts
      );
    });
  }

  if (activeFrame && liveSourceCanvas) {
    drawActiveQuadOverlay(ctx, activeFrame, liveSourceCanvas, holdProgress, 'NEW', timeSec, filterRenderOpts);
  }

  if (mappedHands && mappedHands.length > 0 && phase !== 'FRAME_COUNTDOWN') {
    drawHandMarkers(ctx, mappedHands, W, H, Boolean(activeFrame), spawnProgress, diamondCenter);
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
// 16 POLA LATAR, 8 TEMPLATE BINGKAI & 12 TEMA FOTO STRIP UNIK
// =========================================================
function drawBackgroundPattern(ctx, w, h, patternId = 'bliss-xp', customBgImage = null) {
  ctx.save();
  if (customBgImage) {
    drawCover(ctx, customBgImage, 0, 0, w, h);
    ctx.restore();
    return;
  }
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

function drawWashiTapeStrip(ctx, x, y, angle, color = 'rgba(251, 146, 60, 0.72)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.fillRect(-52, -13, 104, 26);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 6]);
  ctx.strokeRect(-48, -9, 96, 18);
  ctx.setLineDash([]);
  ctx.restore();
}

function drawBarcodeRow(ctx, cx, y, width = 200, height = 38, color = '#0f172a') {
  ctx.save();
  ctx.fillStyle = color;
  let x = cx - width / 2;
  let i = 0;
  while (x < cx + width / 2 - 4) {
    const bw = i % 4 === 0 ? 5 : i % 3 === 0 ? 3 : 2;
    ctx.fillRect(x, y, bw, height);
    x += bw + (i % 2 === 0 ? 3 : 4);
    i += 1;
  }
  ctx.restore();
}

function drawTrafficLights(ctx, x, y, r = 9) {
  const cols = ['#ef4444', '#f59e0b', '#22c55e'];
  cols.forEach((c, idx) => {
    ctx.save();
    ctx.beginPath();
    ctx.arc(x + idx * (r * 3), y, r, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  });
}

function drawPerforatedBorder(ctx, rx, ry, rw, rh, notchR = 11, step = 30, fillColor = '#0f172a') {
  ctx.save();
  ctx.fillStyle = fillColor;
  for (let x = rx + step * 0.5; x < rx + rw - 6; x += step) {
    ctx.beginPath();
    ctx.arc(x, ry, notchR, 0, Math.PI * 2);
    ctx.arc(x, ry + rh, notchR, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let y = ry + step * 0.5; y < ry + rh - 6; y += step) {
    ctx.beginPath();
    ctx.arc(rx, y, notchR, 0, Math.PI * 2);
    ctx.arc(rx + rw, y, notchR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawAirmailStripeRect(ctx, x, y, w, h, thickness = 16) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const colors = ['#dc2626', '#ffffff', '#1d4ed8', '#ffffff'];
  let idx = 0;
  for (let d = -h; d < w + h; d += thickness * 1.4) {
    ctx.fillStyle = colors[idx % colors.length];
    ctx.beginPath();
    ctx.moveTo(x + d, y);
    ctx.lineTo(x + d + thickness, y);
    ctx.lineTo(x + d + thickness - h, y + h);
    ctx.lineTo(x + d - h, y + h);
    ctx.closePath();
    ctx.fill();
    idx += 1;
  }
  ctx.restore();
}

function drawHalftoneCorner(ctx, cx, cy, count = 6, color = '#111827') {
  ctx.save();
  ctx.fillStyle = color;
  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count - r; c += 1) {
      const radius = Math.max(2, 6 - (r + c) * 0.65);
      ctx.beginPath();
      ctx.arc(cx + c * 16, cy + r * 16, radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawHankouSeal(ctx, x, y, charText = '写') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(-26, -26, 52, 52);
  ctx.strokeStyle = '#fef2f2';
  ctx.lineWidth = 3;
  ctx.strokeRect(-22, -22, 44, 44);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 26px serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(charText, 0, 2);
  ctx.restore();
}

function drawCassetteSpool(ctx, cx, cy, r = 24) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * (r * 0.55), cy + Math.sin(a) * (r * 0.55), r * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawEngineeringGrid(ctx, w, h) {
  ctx.save();
  ctx.fillStyle = '#0c4a6e';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.14)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x < w; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(224, 242, 254, 0.28)';
  ctx.lineWidth = 2;
  for (let x = 0; x < w; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y < h; y += 180) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawCheckerStrip(ctx, x, y, w, h, size = 24, c1 = '#111827', c2 = '#ffffff') {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  for (let py = y; py < y + h; py += size) {
    for (let px = x; px < x + w; px += size) {
      const dark = ((Math.floor((px - x) / size) + Math.floor((py - y) / size)) % 2) === 0;
      ctx.fillStyle = dark ? c1 : c2;
      ctx.fillRect(px, py, size + 1, size + 1);
    }
  }
  ctx.restore();
}

function drawEightPointStar(ctx, cx, cy, r = 16, color = '#fbbf24') {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.34;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawEqBars(ctx, x, y, w, h, bars = 18) {
  ctx.save();
  const bw = (w - (bars - 1) * 5) / bars;
  for (let i = 0; i < bars; i += 1) {
    const level = 0.25 + ((i * 7 + 3) % 10) * 0.075;
    const bh = Math.round(h * level);
    const segs = Math.max(2, Math.round(bh / 8));
    for (let s = 0; s < segs; s += 1) {
      const sy = y + h - (s + 1) * 8;
      ctx.fillStyle = s > segs * 0.72 ? '#ef4444' : s > segs * 0.45 ? '#facc15' : '#84cc16';
      ctx.fillRect(x + i * (bw + 5), sy, bw, 5);
    }
  }
  ctx.restore();
}

function drawVinylDisc(ctx, cx, cy, outerR) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2);
  ctx.fillStyle = '#09090b';
  ctx.fill();
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  for (let r = outerR * 0.42; r < outerR * 0.94; r += outerR * 0.08) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 0.34, 0, Math.PI * 2);
  ctx.fillStyle = '#dc2626';
  ctx.fill();
  ctx.strokeStyle = '#fde68a';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, outerR * 0.06, 0, Math.PI * 2);
  ctx.fillStyle = '#fef3c7';
  ctx.fill();
  ctx.restore();
}

function drawCoffeeRing(ctx, cx, cy, r = 52) {
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 48, 18, 0.28)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0.2, Math.PI * 1.9);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx + 3, cy - 2, r + 4, 0.6, Math.PI * 1.4);
  ctx.stroke();
  ctx.restore();
}

function renderBespokeWithStickers(bespokeRenderer, params, studioOptions = {}) {
  const inner = document.createElement('canvas');
  bespokeRenderer(inner, params);

  let out = inner;
  if (studioOptions.customBgImage) {
    const pad = Math.round(Math.min(inner.width, inner.height) * 0.065);
    const wrapped = document.createElement('canvas');
    wrapped.width = inner.width + pad * 2;
    wrapped.height = inner.height + pad * 2;
    const wCtx = wrapped.getContext('2d');
    drawCover(wCtx, studioOptions.customBgImage, 0, 0, wrapped.width, wrapped.height);
    wCtx.save();
    wCtx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    wCtx.shadowBlur = 32;
    wCtx.shadowOffsetY = 10;
    wCtx.drawImage(inner, pad, pad);
    wCtx.restore();
    // Geser koordinat _slotRects agar klik & auto-zoom tetap 100% presisi 1:1!
    wrapped._slotRects = (inner._slotRects || []).map((sl) => ({
      ...sl,
      x: sl.x + pad,
      y: sl.y + pad
    }));
    out = wrapped;
  }

  if (typeof studioOptions.drawStickers === 'function') {
    studioOptions.drawStickers(out.getContext('2d'), out.width, out.height);
  }
  return out;
}

function buildPhotoStripCanvas(stripData, layout, footerTitle, footerSub, watermarkLine, studioOptions = {}) {
  const photos = stripData.photos || [];
  const cols = Math.max(1, Math.min(3, Number(stripData.cols) || 1));
  const rows = Math.max(1, Math.min(cols === 3 ? 2 : 3, Number(stripData.rows) || Math.min(3, photos.length || 2)));
  const count = Math.max(1, cols * rows);

  if (layout === CUSTOM_BLANK_STRIP_ID || layout === CUSTOM_BLANK_FRAME_ID) {
    const customOut = document.createElement('canvas');
    renderCustomBlankFrame(customOut, {
      photos,
      customFrameConfig: studioOptions.customFrameConfig,
      customBgImage: studioOptions.customBgImage || null,
      watermark: watermarkLine
    });
    if (typeof studioOptions.drawStickers === 'function') {
      studioOptions.drawStickers(customOut.getContext('2d'), customOut.width, customOut.height);
    }
    return customOut;
  }

  const bespokeRenderer = BESPOKE_TEMPLATE_MAP[layout];
  if (bespokeRenderer) {
    return renderBespokeWithStickers(
      bespokeRenderer,
      {
        photos,
        isStrip: true,
        cols,
        rows,
        title: footerTitle,
        sub: footerSub,
        watermark: watermarkLine,
        strictSlots: Boolean(studioOptions.strictSlots)
      },
      studioOptions
    );
  }

  const bgChoice = studioOptions.bgPatternId;

  const slotW = cols === 1 ? 760 : cols === 2 ? 620 : 540;
  const slotH = cols === 1 ? 430 : cols === 2 ? 360 : 318;
  const gapX = layout === 'strip-scrapbook' ? 36 : 26;
  const gapY = layout === 'strip-film35' ? 34 : layout === 'strip-scrapbook' ? 38 : 26;
  const padX =
    layout === 'strip-film35'
      ? 96
      : layout === 'strip-scrapbook'
        ? 88
        : layout === 'strip-boarding'
          ? 76
          : 60;
  const headerH =
    layout === 'strip-newspaper'
      ? 148
      : layout === 'strip-vhs-sleeve'
        ? 138
        : layout === 'strip-boarding'
          ? 134
          : layout === 'strip-receipt'
            ? 142
            : layout === 'strip-xp'
              ? 112
              : 96;
  const footerH =
    layout === 'strip-receipt' || layout === 'strip-boarding'
      ? 200
      : layout === 'strip-vhs-sleeve'
        ? 182
        : 164;

  const out = document.createElement('canvas');
  out.width = padX * 2 + cols * slotW + (cols - 1) * gapX;
  out.height = headerH + rows * slotH + (rows - 1) * gapY + footerH;
  resetRecordedSlots(out);
  const ctx = out.getContext('2d');

  // Latar dasar masing-masing tema (atau foto latar kustom yang diupload pengguna)
  const customBgSelected = bgChoice && bgChoice !== 'bliss-xp';
  if (studioOptions.customBgImage) {
    drawBackgroundPattern(ctx, out.width, out.height, bgChoice || 'bliss-xp', studioOptions.customBgImage);
  } else if (layout === 'strip-film35') {
    ctx.fillStyle = '#141414';
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (layout === 'strip-newspaper' && !customBgSelected) {
    ctx.fillStyle = '#efe5cf';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.fillStyle = 'rgba(120, 90, 50, 0.06)';
    for (let i = 0; i < 400; i += 1) {
      ctx.fillRect((i * 193) % out.width, (i * 271) % out.height, 4, 2);
    }
  } else if (layout === 'strip-boarding' && !customBgSelected) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (layout === 'strip-scrapbook' && !customBgSelected) {
    ctx.fillStyle = '#fef6e4';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.strokeStyle = 'rgba(180, 130, 70, 0.16)';
    ctx.lineWidth = 1.5;
    for (let x = 0; x < out.width; x += 36) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, out.height);
      ctx.stroke();
    }
    for (let y = 0; y < out.height; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(out.width, y);
      ctx.stroke();
    }
  } else if (layout === 'strip-receipt' && !customBgSelected) {
    ctx.fillStyle = '#f7fee7';
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (layout === 'strip-vhs-sleeve' && !customBgSelected) {
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (layout === 'strip-mac-aqua' && !customBgSelected) {
    ctx.fillStyle = '#eef2f7';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    for (let y = 0; y < out.height; y += 6) ctx.fillRect(0, y, out.width, 2);
  } else if (layout === 'strip-postage' && !customBgSelected) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(18, 18, out.width - 36, out.height - 36);
    drawPerforatedBorder(ctx, 18, 18, out.width - 36, out.height - 36, 9, 26, '#1e293b');
  } else if (layout === 'strip-manga' && !customBgSelected) {
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, out.width, out.height);
    drawHalftoneCorner(ctx, 32, 32, 6, '#0f172a');
    drawHalftoneCorner(ctx, out.width - 110, out.height - 110, 6, '#0f172a');
  } else if (layout === 'strip-handheld' && !customBgSelected) {
    ctx.fillStyle = '#d4d4d8';
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (layout === 'strip-blueprint' && !customBgSelected) {
    drawEngineeringGrid(ctx, out.width, out.height);
  } else if (layout === 'strip-cafe-kraft' && !customBgSelected) {
    ctx.fillStyle = '#dfcbb0';
    ctx.fillRect(0, 0, out.width, out.height);
    drawCoffeeRing(ctx, out.width - 78, 84, 48);
    drawCoffeeRing(ctx, 84, out.height - 92, 54);
  } else if (layout === 'strip-tarot' && !customBgSelected) {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, out.width, out.height);
  } else if (layout === 'strip-checker' && !customBgSelected) {
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(0, 0, out.width, out.height);
    drawCheckerStrip(ctx, 0, 0, out.width, 32, 20, '#18181b', '#ffffff');
    drawCheckerStrip(ctx, 0, out.height - 32, out.width, 32, 20, '#18181b', '#ffffff');
  } else {
    let effBg = bgChoice;
    if (!customBgSelected) {
      if (layout === 'strip-classic-white') effBg = 'cream-paper';
      else if (layout === 'strip-noir') effBg = 'midnight-dark';
      else if (layout === 'strip-coquette') effBg = 'gingham-pink';
      else if (layout === 'strip-y2k') effBg = 'pastel-aura';
      else if (layout === 'strip-arcade') effBg = 'retro-grid';
      else effBg = 'bliss-xp';
    }
    drawBackgroundPattern(ctx, out.width, out.height, effBg);
  }

  const darkTheme =
    layout === 'strip-noir' ||
    layout === 'strip-film35' ||
    layout === 'strip-arcade' ||
    layout === 'strip-vhs-sleeve' ||
    layout === 'strip-blueprint' ||
    layout === 'strip-tarot' ||
    ['midnight-dark', 'starry-night', 'retro-grid', 'dark-chrome'].includes(bgChoice);

  // Header & Dekorasi Bingkai per Tema
  if (layout === 'strip-xp') {
    const mx = 20;
    const my = 18;
    ctx.fillStyle = '#ece9d8';
    ctx.fillRect(mx, my, out.width - mx * 2, out.height - my * 2);
    ctx.strokeStyle = '#003c9d';
    ctx.lineWidth = 6;
    ctx.strokeRect(mx, my, out.width - mx * 2, out.height - my * 2);

    const bar = ctx.createLinearGradient(mx, my, out.width - mx, my);
    bar.addColorStop(0, '#0058e6');
    bar.addColorStop(1, '#3b82f6');
    ctx.fillStyle = bar;
    ctx.fillRect(mx + 3, my + 3, out.width - mx * 2 - 6, 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 23px "Space Mono", monospace';
    ctx.fillText(`★ ${footerTitle.slice(0, 22)} — STRIP_${cols}x${rows}.EXE`, mx + 22, my + 40);

    ctx.fillStyle = '#d4321c';
    ctx.fillRect(out.width - mx - 52, my + 13, 36, 36);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(out.width - mx - 52, my + 13, 36, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('×', out.width - mx - 34, my + 39);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-newspaper') {
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 5;
    ctx.strokeRect(24, 22, out.width - 48, out.height - 44);
    ctx.lineWidth = 1.8;
    ctx.strokeRect(32, 30, out.width - 64, out.height - 60);

    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`THE ${footerTitle.slice(0, 16)} TIMES`, out.width / 2, 84);

    ctx.fillRect(46, 98, out.width - 92, 4);
    ctx.fillRect(46, 128, out.width - 92, 2);
    ctx.font = 'bold 16px "Space Mono", monospace';
    ctx.fillText(`VOL. 98  •  EDISI KHUSUS ${cols}×${rows}  •  YOGYAKARTA`, out.width / 2, 119);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-boarding') {
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(24, 22, out.width - 48, 86);
    ctx.strokeStyle = '#0c4a6e';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 22, out.width - 48, out.height - 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "Space Mono", monospace';
    ctx.fillText(`✈ KANDRA AIRLINES • ${footerTitle.slice(0, 14)}`, 52, 62);
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 16px "Space Mono", monospace';
    ctx.fillText(`BOARDING PASS  |  CLASS: VIP ${cols}×${rows}  |  GATE: LDR-06`, 52, 92);

    const tearY = out.height - footerH + 14;
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.setLineDash([12, 10]);
    ctx.beginPath();
    ctx.moveTo(46, tearY);
    ctx.lineTo(out.width - 46, tearY);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(24, tearY, 20, -Math.PI / 2, Math.PI / 2);
    ctx.arc(out.width - 24, tearY, 20, Math.PI / 2, (Math.PI * 3) / 2);
    ctx.fill();
  } else if (layout === 'strip-scrapbook') {
    for (let ry = 56; ry < out.height - 44; ry += 56) {
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.arc(36, ry, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a16207';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(20, ry, 16, -0.7, 0.7);
      ctx.stroke();
    }
    ctx.fillStyle = '#92400e';
    ctx.font = 'italic bold 36px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`✎ ${footerTitle} — Scrapbook`, out.width / 2 + 10, 62);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-receipt') {
    ctx.fillStyle = '#1a2e05';
    for (let zx = 0; zx < out.width; zx += 24) {
      ctx.beginPath();
      ctx.moveTo(zx, 0);
      ctx.lineTo(zx + 12, 14);
      ctx.lineTo(zx + 24, 0);
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(zx, out.height);
      ctx.lineTo(zx + 12, out.height - 14);
      ctx.lineTo(zx + 24, out.height);
      ctx.fill();
    }
    ctx.fillStyle = '#365314';
    ctx.textAlign = 'center';
    ctx.font = 'bold 30px "Space Mono", monospace';
    ctx.fillText(`🍵 ${footerTitle} CAFE`, out.width / 2, 62);
    ctx.font = '18px "Space Mono", monospace';
    ctx.fillText(`ORDER #0${cols}${rows} • MATCHA PHOTOBOX RECEIPT`, out.width / 2, 92);
    ctx.fillText('=========================================', out.width / 2, 120);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-vhs-sleeve') {
    const stripes = ['#ef4444', '#f97316', '#facc15', '#14b8a6'];
    stripes.forEach((sc, i) => {
      ctx.fillStyle = sc;
      ctx.fillRect(0, 22 + i * 11, out.width, 9);
      ctx.fillRect(0, out.height - 64 + i * 11, out.width, 9);
    });
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px "Space Mono", monospace';
    ctx.fillText(`VHS E-180  •  ${footerTitle.slice(0, 16)}`, padX, 108);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 20px "Space Mono", monospace';
    ctx.fillText('HI-FI STEREO ◀▶', out.width - padX, 108);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-film35') {
    ctx.fillStyle = '#f8fafc';
    for (let sy = 44; sy < out.height - 44; sy += 72) {
      ctx.beginPath();
      ctx.roundRect(22, sy, 44, 36, 6);
      ctx.roundRect(out.width - 66, sy, 44, 36, 6);
      ctx.fill();
    }
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 22px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`◀ KANDRA PORTRA 400  •  ${footerTitle} ▶`, out.width / 2, 58);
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
    ctx.font = 'italic bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`♡  ${footerTitle}  ♡`, out.width / 2, 68);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-y2k') {
    const metal = ctx.createLinearGradient(0, 0, out.width, out.height);
    metal.addColorStop(0, 'rgba(248,250,252,0.9)');
    metal.addColorStop(0.5, 'rgba(148,163,184,0.78)');
    metal.addColorStop(1, 'rgba(226,232,240,0.9)');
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
    ctx.fillText(`✦ ${footerTitle} // STRIP_${cols}x${rows}.RAW ✦`, out.width / 2, 66);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-arcade') {
    ctx.fillStyle = 'rgba(9, 13, 22, 0.92)';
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
  } else if (layout === 'strip-mac-aqua') {
    const mx = 24;
    const my = 20;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.strokeRect(mx, my, out.width - mx * 2, out.height - my * 2);

    const g = ctx.createLinearGradient(0, my, 0, my + 56);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = g;
    ctx.fillRect(mx + 2, my + 2, out.width - mx * 2 - 4, 52);
    drawTrafficLights(ctx, mx + 24, my + 28, 8);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${footerTitle.slice(0, 16)}.PNG`, out.width / 2 + 24, my + 35);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-postage') {
    drawAirmailStripeRect(ctx, 32, 32, out.width - 64, 16, 18);
    drawAirmailStripeRect(ctx, 32, out.height - 48, out.width - 64, 16, 18);
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`PAR AVION ✈ ${footerTitle.slice(0, 16)}`, out.width / 2, 82);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-manga') {
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 8;
    ctx.strokeRect(20, 20, out.width - 40, out.height - 40);
    ctx.fillStyle = '#09090b';
    ctx.fillRect(36, 36, out.width - 72, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`★ ${footerTitle.slice(0, 14)} // 4-KOMA!!`, out.width / 2, 66);
    ctx.textAlign = 'left';
    drawHankouSeal(ctx, out.width - 66, out.height - 76, '写');
  } else if (layout === 'strip-handheld') {
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.roundRect(22, 22, out.width - 44, out.height - footerH - 22, 18);
    ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(46, 62, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4e4e7';
    ctx.font = 'bold 17px "Space Mono", monospace';
    ctx.fillText('BATTERY   •   DOT MATRIX POCKET STUDIO', 62, 68);
  } else if (layout === 'strip-blueprint') {
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 4;
    ctx.strokeRect(22, 22, out.width - 44, out.height - 44);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(`SPEC SHEET // ${footerTitle.slice(0, 14)}`, 38, 56);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#7dd3fc';
    ctx.font = 'bold 16px "Space Mono", monospace';
    ctx.fillText('DEV: @IMAM_MAAJIID', out.width - 38, 56);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-cafe-kraft') {
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(24, 24, out.width - 48, out.height - 48);
    ctx.setLineDash([]);
    ctx.fillStyle = '#451a03';
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`☕ ${footerTitle.slice(0, 14)} ROASTERY`, out.width / 2, 66);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-tarot') {
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, out.width - 48, out.height - 48);
    ctx.lineWidth = 1.5;
    ctx.strokeRect(34, 34, out.width - 68, out.height - 68);
    drawEightPointStar(ctx, 56, 56, 15, '#fbbf24');
    drawEightPointStar(ctx, out.width - 56, 56, 15, '#fbbf24');
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`VI • ${footerTitle.slice(0, 16)}`, out.width / 2, 64);
    ctx.textAlign = 'left';
  } else if (layout === 'strip-checker') {
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 42, out.width - 48, out.height - 84);
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 50, out.width - 64, out.height - 100);
    ctx.fillStyle = '#9f1239';
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`★ ${footerTitle.slice(0, 15)} DINER ★`, out.width / 2, 82);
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

  // Gambar setiap slot foto sesuai grid Lebar x Panjang
  for (let i = 0; i < count; i += 1) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const sx = padX + col * (slotW + gapX);
    const sy = headerH + row * (slotH + gapY);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.28)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = layout === 'strip-scrapbook' ? '#ffffff' : '#0f172a';
    if (layout === 'strip-scrapbook') {
      ctx.fillRect(sx - 8, sy - 8, slotW + 16, slotH + 16);
    } else {
      ctx.fillRect(sx, sy, slotW, slotH);
    }
    ctx.restore();

    const slotFilter = layout === 'strip-newspaper' ? 'grayscale(0.92) contrast(1.18) sepia(0.22)' : null;
    recordFrameSlot(out, { x: sx, y: sy, w: slotW, h: slotH, radius: 0, shape: 'rect', slotFilter });
    const slotSrc = photos[i] || (!studioOptions.strictSlots && photos.length > 0 ? photos[i % photos.length] : null);
    if (slotSrc) {
      if (slotFilter) {
        ctx.save();
        ctx.filter = slotFilter;
        drawCover(ctx, slotSrc, sx, sy, slotW, slotH);
        ctx.filter = 'none';
        ctx.restore();
      } else {
        drawCover(ctx, slotSrc, sx, sy, slotW, slotH);
      }
    } else {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(sx, sy, slotW, slotH);
    }

    ctx.strokeStyle =
      layout === 'strip-coquette'
        ? '#f472b6'
        : layout === 'strip-arcade'
          ? '#38bdf8'
          : layout === 'strip-xp'
            ? '#003c9d'
            : layout === 'strip-mac-aqua'
              ? '#64748b'
              : layout === 'strip-postage'
                ? '#1e3a8a'
                : layout === 'strip-handheld'
                  ? '#8bac0f'
                  : layout === 'strip-manga'
                    ? '#09090b'
                    : layout === 'strip-boarding'
                      ? '#0284c7'
                      : layout === 'strip-vhs-sleeve'
                        ? '#facc15'
                        : layout === 'strip-film35'
                          ? '#57534e'
                          : layout === 'strip-receipt'
                            ? '#3f6212'
                            : darkTheme
                              ? '#e2e8f0'
                              : '#1c1917';
    ctx.lineWidth = layout === 'strip-coquette' || layout === 'strip-manga' ? 6 : 4;
    ctx.strokeRect(sx, sy, slotW, slotH);

    if (layout === 'strip-coquette') {
      drawMiniCornerBow(ctx, sx + 10, sy + 10, 1.0, '#f472b6');
      drawMiniCornerBow(ctx, sx + slotW - 10, sy + 10, 1.0, '#f472b6');
    } else if (layout === 'strip-scrapbook') {
      const tapeCols = ['rgba(244,114,182,0.72)', 'rgba(251,146,60,0.72)', 'rgba(56,189,248,0.72)', 'rgba(132,204,22,0.72)'];
      drawWashiTapeStrip(ctx, sx + 34, sy - 4, -0.35, tapeCols[i % tapeCols.length]);
      drawWashiTapeStrip(ctx, sx + slotW - 34, sy + slotH + 4, -0.32, tapeCols[(i + 1) % tapeCols.length]);
    } else if (layout === 'strip-film35') {
      ctx.fillStyle = '#f59e0b';
      ctx.font = 'bold 16px "Space Mono", monospace';
      ctx.fillText(`0${i + 1}A`, sx + 10, sy + slotH + 22);
    } else if (layout === 'strip-manga') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(sx + 10, sy + 10, 48, 30);
      ctx.strokeStyle = '#09090b';
      ctx.lineWidth = 3;
      ctx.strokeRect(sx + 10, sy + 10, 48, 30);
      ctx.fillStyle = '#09090b';
      ctx.font = 'bold 18px "Space Mono", monospace';
      ctx.fillText(`#${i + 1}`, sx + 18, sy + 31);
    }
  }

  // Footer tiap tema
  const footCenterY = out.height - footerH / 2;
  ctx.textAlign = 'center';

  if (layout === 'strip-receipt') {
    const fy = out.height - footerH + 24;
    ctx.fillStyle = '#1a2e05';
    ctx.font = 'bold 19px "Space Mono", monospace';
    ctx.fillText('-----------------------------------------', out.width / 2, fy);
    ctx.fillText(`TOTAL (${count} POSE) ....... 100% MEMORABLE`, out.width / 2, fy + 30);
    drawBarcodeRow(ctx, out.width / 2, fy + 48, 260, 42, '#1a2e05');
    if (watermarkLine) {
      ctx.font = '16px "Space Mono", monospace';
      ctx.fillText(watermarkLine, out.width / 2, fy + 116);
    }
  } else if (layout === 'strip-boarding') {
    const fy = out.height - footerH + 54;
    ctx.fillStyle = '#0c4a6e';
    ctx.font = 'bold 26px "Space Mono", monospace';
    ctx.fillText(`FROM: STUDIO  ✈  TO: ${footerTitle.slice(0, 14)}`, out.width / 2, fy);
    drawBarcodeRow(ctx, out.width / 2, fy + 20, 300, 42, '#0f172a');
    ctx.font = '17px "Space Mono", monospace';
    ctx.fillStyle = '#475569';
    ctx.fillText(watermarkLine || footerSub, out.width / 2, fy + 88);
  } else if (layout === 'strip-y2k') {
    const by = out.height - footerH + 20;
    drawBarcodeRow(ctx, out.width / 2, by, 210, 36, '#0f172a');
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(footerSub, out.width / 2, by + 66);
    if (watermarkLine) {
      ctx.font = '17px "Space Mono", monospace';
      ctx.fillText(watermarkLine, out.width / 2, by + 98);
    }
  } else if (layout === 'strip-vhs-sleeve') {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Space Mono", monospace';
    ctx.fillText(footerTitle, out.width / 2, footCenterY - 22);
    ctx.fillStyle = '#facc15';
    ctx.font = '19px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, out.width / 2, footCenterY + 12);
  } else if (layout === 'strip-handheld') {
    const dcx = 112;
    const dcy = footCenterY + 2;
    ctx.fillStyle = '#27272a';
    ctx.fillRect(dcx - 28, dcy - 9, 56, 18);
    ctx.fillRect(dcx - 9, dcy - 28, 18, 56);

    ctx.fillStyle = '#be185d';
    ctx.beginPath();
    ctx.arc(out.width - 134, dcy + 10, 17, 0, Math.PI * 2);
    ctx.arc(out.width - 88, dcy - 10, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'italic bold 28px Georgia, serif';
    ctx.fillText(`${footerTitle.slice(0, 14)} POCKET`, out.width / 2, footCenterY - 6);
    ctx.font = '16px "Space Mono", monospace';
    ctx.fillStyle = '#3f3f46';
    ctx.fillText(watermarkLine || footerSub, out.width / 2, footCenterY + 28);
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
              : layout === 'strip-newspaper'
                ? '#1c1917'
                : layout === 'strip-scrapbook'
                  ? '#78350f'
                  : darkTheme
                    ? '#ffffff'
                    : '#111827';
    ctx.font =
      layout === 'strip-coquette' || layout === 'strip-newspaper' || layout === 'strip-scrapbook'
        ? 'italic bold 36px Georgia, serif'
        : 'bold 32px "Space Mono", monospace';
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
    ctx.font = '19px "Space Mono", monospace';
    ctx.fillText(footerSub, out.width / 2, footCenterY + 24);

    if (watermarkLine) {
      ctx.font = '16px "Space Mono", monospace';
      ctx.fillText(watermarkLine, out.width / 2, footCenterY + 54);
    }
  }

  ctx.textAlign = 'left';

  if (typeof studioOptions.drawStickers === 'function') {
    studioOptions.drawStickers(ctx, out.width, out.height);
  }
  return out;
}

function drawAndRecordPrintSlot(ctx, source, x, y, w, h) {
  recordFrameSlot(ctx.canvas, { x, y, w, h, radius: 0, shape: 'rect' });
  if (source) {
    drawCover(ctx, source, x, y, w, h);
  } else {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(x, y, w, h);
  }
}

function applyCustomOutputSize(canvas, studioOptions = {}) {
  const tw = Number(studioOptions.targetWidth) || 0;
  const th = Number(studioOptions.targetHeight) || 0;
  if (tw >= 240 && th >= 240 && !studioOptions.skipTargetResize) {
    return resizeCanvasToTargetSize(canvas, tw, th, '#0b0f17', studioOptions.customBgImage || null);
  }
  return canvas;
}

function finalizePrintOutput(canvas, config = {}, studioOptions = {}) {
  const spotifyCfg =
    studioOptions.spotifySong !== undefined ? studioOptions.spotifySong : config?.spotifySong;
  const withSpotify = spotifyCfg?.url ? appendSpotifyFooterCanvas(canvas, spotifyCfg) : canvas;
  return applyCustomOutputSize(withSpotify, studioOptions);
}

export function buildFinalPrintCanvas(rawComposite, config = {}, layoutOverride, studioOptions = {}) {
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

  if (layout === CUSTOM_BLANK_FRAME_ID || layout === CUSTOM_BLANK_STRIP_ID) {
    const customPhotos = isStrip
      ? rawComposite?._stripData?.photos || []
      : Array.isArray(rawComposite?._slotPhotos)
        ? rawComposite._slotPhotos
        : rawComposite
          ? [rawComposite]
          : [];
    const customOut = document.createElement('canvas');
    renderCustomBlankFrame(customOut, {
      photos: customPhotos,
      customFrameConfig: studioOptions.customFrameConfig,
      customBgImage: studioOptions.customBgImage || null,
      watermark: watermarkLine
    });
    if (typeof studioOptions.drawStickers === 'function') {
      studioOptions.drawStickers(customOut.getContext('2d'), customOut.width, customOut.height);
    }
    return finalizePrintOutput(customOut, config, studioOptions);
  }

  if (isStrip) {
    const stripOut = buildPhotoStripCanvas(
      rawComposite._stripData,
      layout.startsWith('strip-') ? layout : 'strip-xp',
      footerTitle,
      footerSub,
      watermarkLine,
      studioOptions
    );
    return finalizePrintOutput(stripOut, config, studioOptions);
  }

  const slotPhotos = Array.isArray(rawComposite?._slotPhotos) ? rawComposite._slotPhotos : null;
  const photosForBespoke = slotPhotos ? slotPhotos : rawComposite ? [rawComposite] : [];
  const strictSlots = Boolean(studioOptions.strictSlots || slotPhotos);

  const bespokeRenderer = BESPOKE_TEMPLATE_MAP[layout];
  if (bespokeRenderer) {
    const bespokeOut = renderBespokeWithStickers(
      bespokeRenderer,
      {
        photos: photosForBespoke,
        isStrip: false,
        cols: 1,
        rows: 1,
        title: footerTitle,
        sub: footerSub,
        watermark: watermarkLine,
        strictSlots
      },
      studioOptions
    );
    return finalizePrintOutput(bespokeOut, config, studioOptions);
  }

  const primaryPhoto = slotPhotos ? slotPhotos.find(Boolean) || null : rawComposite || null;
  const out = document.createElement('canvas');
  resetRecordedSlots(out);
  let ctx;

  if (layout === 'borderless') {
    out.width = primaryPhoto?.width || 1280;
    out.height = primaryPhoto?.height || 720;
    ctx = out.getContext('2d');
    drawAndRecordPrintSlot(ctx, primaryPhoto, 0, 0, out.width, out.height);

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
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'cream-paper', studioOptions.customBgImage || null);

    const padX = 72;
    const padTop = 64;
    const imgW = out.width - padX * 2;
    const imgH = 925;

    ctx.fillStyle = '#111111';
    ctx.fillRect(padX - 4, padTop - 4, imgW + 8, imgH + 8);
    drawAndRecordPrintSlot(ctx, primaryPhoto, padX, padTop, imgW, imgH);

    const activeBg = studioOptions.bgPatternId || 'cream-paper';
    const darkBg = ['midnight-dark', 'starry-night', 'retro-grid', 'dark-chrome'].includes(activeBg);
    const scenicBg = activeBg === 'bliss-xp' || Boolean(studioOptions.customBgImage);

    if (scenicBg) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 253, 248, 0.92)';
      ctx.beginPath();
      ctx.roundRect(padX - 20, 1020, out.width - (padX - 20) * 2, 138, 12);
      ctx.fill();
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.14)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = darkBg ? '#f8fafc' : '#151922';
    ctx.font = 'bold 42px "Space Mono", monospace';
    ctx.fillText(footerTitle, padX, 1082);

    ctx.fillStyle = darkBg ? '#cbd5e1' : '#3f4959';
    ctx.font = '24px "Space Mono", monospace';
    ctx.fillText(footerSub, padX, 1128);

    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillText(watermarkLine, out.width - padX, 1128);
      ctx.textAlign = 'left';
    }
  } else if (layout === 'coquette-ribbon') {
    out.width = 1600;
    out.height = 1120;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'gingham-pink', studioOptions.customBgImage || null);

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
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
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
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 3;
    ctx.strokeRect(imgX, imgY, imgW, imgH);
  } else if (layout === 'y2k-chrome') {
    out.width = 1600;
    out.height = 1100;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'pastel-aura', studioOptions.customBgImage || null);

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
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    drawBarcodeRow(ctx, pad + cw - 110, pad + ch - 72, 170, 44, '#0f172a');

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
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'retro-grid', studioOptions.customBgImage || null);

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
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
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
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'midnight-dark', studioOptions.customBgImage || null);

    drawAndRecordPrintSlot(ctx, primaryPhoto, 0, 0, out.width, out.height);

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
  } else if (layout === 'mac-aqua') {
    out.width = 1520;
    out.height = 1040;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'baby-blue', studioOptions.customBgImage || null);

    const wx = 72;
    const wy = 58;
    const ww = out.width - 144;
    const wh = out.height - 116;

    ctx.save();
    ctx.shadowColor = 'rgba(15, 23, 42, 0.32)';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, 14);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    for (let y = wy + 52; y < wy + wh - 6; y += 6) ctx.fillRect(wx + 2, y, ww - 4, 2);

    const bar = ctx.createLinearGradient(0, wy, 0, wy + 52);
    bar.addColorStop(0, '#ffffff');
    bar.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = bar;
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, 52, [14, 14, 0, 0]);
    ctx.fill();

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, 14);
    ctx.stroke();

    drawTrafficLights(ctx, wx + 28, wy + 26, 9);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${footerTitle} — Aqua Preview`, out.width / 2, wy + 33);
    ctx.textAlign = 'left';

    const imgX = wx + 24;
    const imgY = wy + 68;
    const imgW = ww - 48;
    const imgH = wh - 134;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 17px "Space Mono", monospace';
    ctx.fillText(footerSub, imgX, wy + wh - 24);
    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillText(watermarkLine, imgX + imgW, wy + wh - 24);
      ctx.textAlign = 'left';
    }
  } else if (layout === 'zine-riso') {
    out.width = 1520;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#faf5ea';
    ctx.fillRect(0, 0, out.width, out.height);

    drawHalftoneCorner(ctx, 36, 36, 8, '#0284c7');
    drawHalftoneCorner(ctx, out.width - 150, 36, 8, '#e11d48');

    ctx.fillStyle = '#111827';
    ctx.fillRect(88, 92, out.width - 140, out.height - 170);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(72, 74, out.width - 144, out.height - 170);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 6;
    ctx.strokeRect(72, 74, out.width - 144, out.height - 170);

    const imgX = 96;
    const imgY = 148;
    const imgW = out.width - 192;
    const imgH = out.height - 300;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#111827';
    ctx.font = 'bold 28px "Space Mono", monospace';
    ctx.fillText(`RISO-ZINE // ${footerTitle}`, imgX, 124);
    drawBarcodeRow(ctx, out.width - 196, out.height - 72, 190, 40, '#111827');
    ctx.font = '18px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, 72, out.height - 46);
  } else if (layout === 'postage-airmail') {
    out.width = 1540;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, out.width, out.height);

    const sx = 38;
    const sy = 38;
    const sw = out.width - 76;
    const sh = out.height - 76;
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(sx, sy, sw, sh);
    drawPerforatedBorder(ctx, sx, sy, sw, sh, 12, 34, '#1e293b');
    drawAirmailStripeRect(ctx, sx + 26, sy + 24, sw - 52, 20, 22);
    drawAirmailStripeRect(ctx, sx + 26, sy + sh - 44, sw - 52, 20, 22);

    const imgX = sx + 56;
    const imgY = sy + 64;
    const imgW = sw - 112;
    const imgH = sh - 190;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 28px "Space Mono", monospace';
    ctx.fillText(`✈ PAR AVION • ${footerTitle}`, imgX, sy + sh - 78);
    if (watermarkLine) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 19px "Space Mono", monospace';
      ctx.fillText(watermarkLine, imgX + imgW, sy + sh - 78);
      ctx.textAlign = 'left';
    }
  } else if (layout === 'cassette-jcard') {
    out.width = 1560;
    out.height = 1080;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'midnight-dark', studioOptions.customBgImage || null);

    const pad = 64;
    const cw = out.width - pad * 2;
    const ch = out.height - pad * 2;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(pad, pad, cw, ch);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(pad, pad, 130, ch);
    ctx.fillRect(pad + 130, pad, cw - 130, 88);

    ctx.save();
    ctx.translate(pad + 72, out.height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 28px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`SIDE A  //  ${footerTitle.slice(0, 18)}  //  C-60`, 0, 0);
    ctx.restore();

    drawCassetteSpool(ctx, pad + 205, pad + 44, 24);
    drawCassetteSpool(ctx, pad + cw - 75, pad + 44, 24);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('HI-FI STEREO MIXTAPE MEMORIES', pad + 130 + (cw - 130) / 2, pad + 54);
    ctx.textAlign = 'left';

    const imgX = pad + 158;
    const imgY = pad + 114;
    const imgW = cw - 186;
    const imgH = ch - 216;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#78350f';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, imgX, pad + ch - 40);
  } else if (layout === 'manga-panel') {
    out.width = 1520;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, out.width, out.height);

    drawHalftoneCorner(ctx, 28, 28, 9, '#0f172a');
    drawHalftoneCorner(ctx, out.width - 170, out.height - 170, 9, '#0f172a');

    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 10;
    ctx.strokeRect(48, 48, out.width - 96, out.height - 96);

    const imgX = 82;
    const imgY = 82;
    const imgW = out.width - 164;
    const imgH = out.height - 220;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 8;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // Label komik di pojok atas kiri
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(imgX + 18, imgY + 18, 260, 48);
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX + 18, imgY + 18, 260, 48);
    ctx.fillStyle = '#09090b';
    ctx.font = 'bold 24px "Space Mono", monospace';
    ctx.fillText('SNAP!! ★ カシャッ', imgX + 32, imgY + 50);

    drawHankouSeal(ctx, out.width - 96, out.height - 92, '写');

    ctx.fillStyle = '#09090b';
    ctx.font = 'bold 28px "Space Mono", monospace';
    ctx.fillText(`${footerTitle} // MANGA EDITION`, imgX, out.height - 86);
    if (watermarkLine) {
      ctx.font = '18px "Space Mono", monospace';
      ctx.fillText(watermarkLine, imgX, out.height - 56);
    }
  } else if (layout === 'handheld-pocket') {
    out.width = 1480;
    out.height = 1140;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'pastel-aura', studioOptions.customBgImage || null);

    const pad = 64;
    const cw = out.width - pad * 2;
    const ch = out.height - pad * 2;
    ctx.fillStyle = '#d4d4d8';
    ctx.beginPath();
    ctx.roundRect(pad, pad, cw, ch, [18, 18, 86, 18]);
    ctx.fill();
    ctx.strokeStyle = '#52525b';
    ctx.lineWidth = 5;
    ctx.stroke();

    // Bezel layar dark gray
    const bx = pad + 42;
    const by = pad + 38;
    const bw = cw - 84;
    const bh = ch - 180;
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, [14, 14, 48, 14]);
    ctx.fill();

    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(bx + 36, by + 34, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e4e4e7';
    ctx.font = 'bold 18px "Space Mono", monospace';
    ctx.fillText('BATTERY    DOT MATRIX WITH STEREO SOUND', bx + 62, by + 40);

    const imgX = bx + 68;
    const imgY = by + 64;
    const imgW = bw - 136;
    const imgH = bh - 102;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#8bac0f';
    ctx.lineWidth = 8;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // D-pad & A/B button decorative vector in bottom console chin
    const dcx = pad + 118;
    const dcy = pad + ch - 68;
    ctx.fillStyle = '#27272a';
    ctx.fillRect(dcx - 30, dcy - 10, 60, 20);
    ctx.fillRect(dcx - 10, dcy - 30, 20, 60);

    ctx.fillStyle = '#be185d';
    ctx.beginPath();
    ctx.arc(pad + cw - 170, dcy + 10, 20, 0, Math.PI * 2);
    ctx.arc(pad + cw - 112, dcy - 12, 20, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'italic bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${footerTitle} POCKET`, out.width / 2, dcy + 6);
    ctx.textAlign = 'left';
    if (watermarkLine) {
      ctx.font = '16px "Space Mono", monospace';
      ctx.fillStyle = '#3f3f46';
      ctx.textAlign = 'center';
      ctx.fillText(watermarkLine, out.width / 2, dcy + 36);
      ctx.textAlign = 'left';
    }
  } else if (layout === 'pixel-winamp') {
    out.width = 1520;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.strokeStyle = '#71717a';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, 32, out.width - 64, out.height - 64);

    // Header player Winamp klasik
    const bar = ctx.createLinearGradient(0, 42, out.width, 42);
    bar.addColorStop(0, '#1e293b');
    bar.addColorStop(0.5, '#3b82f6');
    bar.addColorStop(1, '#1e293b');
    ctx.fillStyle = bar;
    ctx.fillRect(46, 46, out.width - 92, 44);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(`WINAMP DECK // ${footerTitle}.MP3`, 66, 76);

    // Layar utama foto
    const imgX = 56;
    const imgY = 108;
    const imgW = out.width - 112;
    const imgH = out.height - 290;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#52525b';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // Panel EQ Spectrum & LCD Bawah
    ctx.fillStyle = '#090d16';
    ctx.fillRect(56, imgY + imgH + 20, 420, 128);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.strokeRect(56, imgY + imgH + 20, 420, 128);
    ctx.fillStyle = '#a7f432';
    ctx.font = 'bold 34px "Space Mono", monospace';
    ctx.fillText('02:48 • 128K', 82, imgY + imgH + 74);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 17px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, 82, imgY + imgH + 118);

    ctx.fillStyle = '#090d16';
    ctx.fillRect(496, imgY + imgH + 20, out.width - 552, 128);
    ctx.strokeRect(496, imgY + imgH + 20, out.width - 552, 128);
    drawEqBars(ctx, 520, imgY + imgH + 34, out.width - 600, 100, 26);
  } else if (layout === 'blueprint-mech') {
    out.width = 1560;
    out.height = 1080;
    ctx = out.getContext('2d');
    drawEngineeringGrid(ctx, out.width, out.height);

    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 5;
    ctx.strokeRect(42, 42, out.width - 84, out.height - 84);

    // Garis dimensi teknik atas
    ctx.fillStyle = '#bae6fd';
    ctx.font = 'bold 18px "Space Mono", monospace';
    ctx.fillText('◀────────────── SCALE 1:1 // FRAME_REF_A0 ──────────────▶', 84, 82);

    const imgX = 76;
    const imgY = 102;
    const imgW = out.width - 152;
    const imgH = out.height - 252;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    // Etiket Teknik Mekatronika (Title Block CAD di kanan bawah)
    const tbW = 696;
    const tbH = 98;
    const tbX = out.width - 76 - tbW;
    const tbY = out.height - 56 - tbH;
    const divX = tbX + 340;
    ctx.fillStyle = 'rgba(12, 74, 110, 0.92)';
    ctx.fillRect(tbX, tbY, tbW, tbH);
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 3;
    ctx.strokeRect(tbX, tbY, tbW, tbH);
    ctx.beginPath();
    ctx.moveTo(divX, tbY);
    ctx.lineTo(divX, tbY + tbH);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(footerTitle.slice(0, 18), tbX + 16, tbY + 42, 310);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '15px "Space Mono", monospace';
    ctx.fillText(footerSub.slice(0, 24), tbX + 16, tbY + 76, 310);

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 17px "Space Mono", monospace';
    ctx.fillText('DWG: @IMAM_MAAJIID', divX + 16, tbY + 42, tbW - 372);
    ctx.fillStyle = '#e0f2fe';
    ctx.font = '13.5px "Space Mono", monospace';
    ctx.fillText(watermarkLine || 'REV. 02 • CAD-OK', divX + 16, tbY + 76, tbW - 372);
  } else if (layout === 'tarot-gold') {
    out.width = 1360;
    out.height = 1760;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 7;
    ctx.strokeRect(48, 48, out.width - 96, out.height - 96);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(68, 68, out.width - 136, out.height - 136);

    drawEightPointStar(ctx, 108, 108, 22, '#fbbf24');
    drawEightPointStar(ctx, out.width - 108, 108, 22, '#fbbf24');
    drawEightPointStar(ctx, 108, out.height - 108, 22, '#fbbf24');
    drawEightPointStar(ctx, out.width - 108, out.height - 108, 22, '#fbbf24');

    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('✦   VI  •  LA MÉMOIRE   ✦', out.width / 2, 126);

    const imgX = 112;
    const imgY = 170;
    const imgW = out.width - 224;
    const imgH = out.height - 380;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 42px Georgia, serif';
    ctx.fillText(footerTitle, out.width / 2, out.height - 136);
    ctx.fillStyle = '#fde68a';
    ctx.font = '20px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, out.width / 2, out.height - 94);
    ctx.textAlign = 'left';
  } else if (layout === 'cyber-radar') {
    out.width = 1540;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, out.width, out.height);

    // Visor sudut terpotong 45 derajat
    const px = 48;
    const py = 48;
    const pw = out.width - 96;
    const ph = out.height - 96;
    const cut = 54;
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(px + cut, py);
    ctx.lineTo(px + pw - cut, py);
    ctx.lineTo(px + pw, py + cut);
    ctx.lineTo(px + pw, py + ph - cut);
    ctx.lineTo(px + pw - cut, py + ph);
    ctx.lineTo(px + cut, py + ph);
    ctx.lineTo(px, py + ph - cut);
    ctx.lineTo(px, py + cut);
    ctx.closePath();
    ctx.stroke();

    const imgX = 92;
    const imgY = 110;
    const imgW = out.width - 184;
    const imgH = out.height - 234;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);

    // Bracket crosshair 4 sudut foto
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 6;
    const b = 40;
    [[imgX, imgY, 1, 1], [imgX + imgW, imgY, -1, 1], [imgX, imgY + imgH, 1, -1], [imgX + imgW, imgY + imgH, -1, -1]].forEach(([cx, cy, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(cx + dx * b, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * b);
      ctx.stroke();
    });

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(`SYS.OPTIC // ${footerTitle}  [LOCKED]`, imgX, 90);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f59e0b';
    ctx.fillText('TARGET_REC ● ACTIVE', imgX + imgW, 90);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '19px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, imgX, out.height - 76);
  } else if (layout === 'checker-diner') {
    out.width = 1520;
    out.height = 1080;
    ctx = out.getContext('2d');
    ctx.fillStyle = '#fff1f2';
    ctx.fillRect(0, 0, out.width, out.height);

    drawCheckerStrip(ctx, 0, 0, out.width, 48, 28, '#18181b', '#ffffff');
    drawCheckerStrip(ctx, 0, out.height - 48, out.width, 48, 28, '#18181b', '#ffffff');

    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 68, out.width - 96, out.height - 136);
    ctx.strokeStyle = '#14b8a6';
    ctx.lineWidth = 4;
    ctx.strokeRect(62, 82, out.width - 124, out.height - 164);

    const imgX = 88;
    const imgY = 128;
    const imgW = out.width - 176;
    const imgH = out.height - 280;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#e11d48';
    ctx.lineWidth = 5;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#9f1239';
    ctx.font = 'italic bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`★  ${footerTitle} DRIVE-IN DINER  ★`, out.width / 2, 114);
    ctx.fillStyle = '#0f766e';
    ctx.font = 'bold 21px "Space Mono", monospace';
    ctx.fillText(watermarkLine || footerSub, out.width / 2, out.height - 96);
    ctx.textAlign = 'left';
  } else if (layout === 'album-vinyl') {
    out.width = 1660;
    out.height = 1120;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'midnight-dark', studioOptions.customBgImage || null);

    // Piringan hitam mengintip dari sisi kanan cover LP
    drawVinylDisc(ctx, 1170, out.height / 2, 410);

    // Sleeve kiri
    const sx = 86;
    const sy = 90;
    const sw = 980;
    const sh = out.height - 180;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 30;
    ctx.fillStyle = '#faf8f3';
    ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 6;
    ctx.strokeRect(sx, sy, sw, sh);

    const imgX = sx + 38;
    const imgY = sy + 38;
    const imgW = sw - 76;
    const imgH = sh - 170;
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3;
    ctx.strokeRect(imgX, imgY, imgW, imgH);

    ctx.fillStyle = '#18181b';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText(`${footerTitle} (LP EDITION)`, imgX, sy + sh - 76);
    ctx.fillStyle = '#52525b';
    ctx.font = '19px "Space Mono", monospace';
    ctx.fillText(`33⅓ RPM STEREO  •  ${watermarkLine || footerSub}`, imgX, sy + sh - 38);
  } else {
    out.width = 1500;
    out.height = 1000;
    ctx = out.getContext('2d');
    drawBackgroundPattern(ctx, out.width, out.height, studioOptions.bgPatternId || 'bliss-xp', studioOptions.customBgImage || null);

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
    drawAndRecordPrintSlot(ctx, primaryPhoto, imgX, imgY, imgW, imgH);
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

  return finalizePrintOutput(out, config, studioOptions);
}

// Bangun kanvas bingkai dasar beserta koordinat slot 1:1 untuk Live Interactive Frame Stage
export function buildLiveFrameBase({
  templateId,
  isStrip = false,
  cols = 2,
  rows = 2,
  config = {},
  customFrameConfig = null,
  customBgImage = null,
  isPro = false
}) {
  const raw = isStrip
    ? { _stripData: { isStrip: true, photos: [], cols, rows } }
    : { _slotPhotos: [] };
  const canvas = buildFinalPrintCanvas(raw, config, templateId, {
    isPro,
    strictSlots: true,
    showDate: false,
    skipTargetResize: true,
    customFrameConfig,
    customBgImage
  });
  const slots = Array.isArray(canvas._slotRects) ? canvas._slotRects : [];
  return {
    canvas,
    width: canvas.width,
    height: canvas.height,
    slots
  };
}

// =========================================================
// GENERATOR PRATINJAU VISUAL BINGKAI (TERCACHE)
// =========================================================
let cachedSamplePhoto = null;
const frameThumbCache = new Map();

function getSamplePreviewComposite(isStrip) {
  if (!isStrip && cachedSamplePhoto) return cachedSamplePhoto;

  const sample = document.createElement('canvas');
  sample.width = 480;
  sample.height = 320;
  const ctx = sample.getContext('2d');

  // Latar studio pastel retro & siluet estetik
  const sky = ctx.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, '#38bdf8');
  sky.addColorStop(0.55, '#bae6fd');
  sky.addColorStop(0.57, '#84cc16');
  sky.addColorStop(1, '#3f6212');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 480, 320);

  // Jendela XP kecil di dalam foto sampel
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(150, 62, 180, 178);
  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(150, 62, 180, 22);
  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(240, 146, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(240, 218, 42, Math.PI, 0);
  ctx.fill();

  if (isStrip) {
    sample._stripData = {
      isStrip: true,
      photos: [sample, sample, sample],
      cols: 1,
      rows: 3
    };
  } else {
    cachedSamplePhoto = sample;
  }
  return sample;
}

export function renderTemplatePreviewDataUrl(
  templateId,
  isStrip = false,
  userRawCanvas = null,
  customFrameConfig = null
) {
  const modeKey = isStrip ? 'strip' : 'print';
  const isCustomBlank = templateId === CUSTOM_BLANK_FRAME_ID || templateId === CUSTOM_BLANK_STRIP_ID;
  const hasUserSource = Boolean(userRawCanvas) || isCustomBlank;
  const cacheKey = `${modeKey}:${templateId}:${hasUserSource ? 'user' : 'sample'}`;

  if (!hasUserSource && frameThumbCache.has(cacheKey)) {
    return frameThumbCache.get(cacheKey);
  }

  const raw = userRawCanvas || getSamplePreviewComposite(isStrip);
  const rendered = buildFinalPrintCanvas(
    raw,
    { showWatermark: false, printLayout: templateId },
    templateId,
    {
      isPro: true,
      showDate: false,
      skipTargetResize: true,
      customTitle: 'KANDRA',
      customSubtitle: 'MEMORIES',
      customFrameConfig
    }
  );

  const thumb = document.createElement('canvas');
  const maxDim = 250;
  const ratio = rendered.width / rendered.height;
  if (ratio >= 1) {
    thumb.width = maxDim;
    thumb.height = Math.round(maxDim / ratio);
  } else {
    thumb.height = maxDim;
    thumb.width = Math.round(maxDim * ratio);
  }
  const tCtx = thumb.getContext('2d');
  tCtx.drawImage(rendered, 0, 0, thumb.width, thumb.height);
  const url = thumb.toDataURL('image/jpeg', 0.82);

  if (!hasUserSource) {
    if (frameThumbCache.size > 128) frameThumbCache.clear();
    frameThumbCache.set(cacheKey, url);
  }
  return url;
}

const filterThumbCache = new Map();

export function renderFilterPreviewDataUrl(filterId, userRawCanvas = null) {
  const hasUserSource = Boolean(userRawCanvas);
  if (!hasUserSource && filterThumbCache.has(filterId)) {
    return filterThumbCache.get(filterId);
  }

  const raw = userRawCanvas || getSamplePreviewComposite(false);
  const thumb = document.createElement('canvas');
  thumb.width = 240;
  thumb.height = 160;
  const ctx = thumb.getContext('2d');
  const filter = getFilterById(filterId);
  renderFilteredViewport(ctx, raw, 0, 0, thumb.width, thumb.height, filter, 0.4);
  const url = thumb.toDataURL('image/jpeg', 0.84);

  if (!hasUserSource) {
    if (filterThumbCache.size > 48) filterThumbCache.clear();
    filterThumbCache.set(filterId, url);
  }
  return url;
}