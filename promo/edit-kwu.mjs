import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { launchHeadlessSession } from './cdp-helper.mjs';

const VIDEO_POV =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\.user_uploaded\\media_1796635711674_660fc5d4.mp4';
const VIDEO_SCREEN_150907 =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\drive_150907.mp4';
const VIDEO_SCREEN_131024 =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\drive_recording.mp4';
const TG_SHOT =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\.user_uploaded\\media_1796637379901_9ecd270c.jpg';

const SCRATCH_DIR =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\kwu_edit';
const OUT_VIDEO =
  'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo\\KandraStudioXP_KWU_Promo_Silent.mp4';
const CAROUSEL_DIR =
  'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo\\kwu_carousel';

// 25.0s TikTok full-bleed edit (1080x1920, 30fps, silent) with Telegram KWU deadline gimmick hook
const CLIPS = [
  // 0.00 - 1.85: Handheld trackpad intro under Telegram KWU prompt overlay
  { id: 'c01_kwu_bg', srcStart: 0.4, dur: 1.85 },
  // 1.85 - 3.85: Windows XP Desktop + Tentang_Kandra.txt twist reveal
  { id: 'c02_xp_twist', srcStart: 1.9, dur: 2.0 },
  // 3.85 - 6.55: Raising both hands forming floating tilted XP frame
  { id: 'c03_gesture', srcStart: 13.5, dur: 2.7 },
  // 6.55 - 8.65: Pose diamond gesture & countdown lock
  { id: 'c04_lock', srcStart: 18.2, dur: 2.1 },
  // 8.65 - 11.25: Countdown -> camera flash -> Result Viewer pops open
  { id: 'c05_snap', srcStart: 26.5, dur: 2.6 },
  // 11.25 - 13.75: Receipt frame showcase inside Sticker Studio
  { id: 'c06_receipt', srcStart: 40.2, dur: 2.5 },
  // 13.75 - 15.95: 126 Stickers & 18 filters browsing
  { id: 'c07_stickers', srcStart: 42.7, dur: 2.2 },
  // 15.95 - 18.55: Foto Bareng LDR modal
  { id: 'c08_ldr', srcStart: 53.2, dur: 2.6 },
  // 18.55 - 20.25: Closer Windows XP desktop (gratis & lokal)
  { id: 'c09_gratis', srcStart: 70.5, dur: 1.7 },
  // 20.25 - 21.95: Handheld Receipt close-up + KWU grade CTA URL
  { id: 'c10_url', srcStart: 40.7, dur: 1.7 },
  // 21.95 - 24.95: Handheld laptop POV dimmed underneath 3-card showcase
  { id: 'c11_outro', srcStart: 40.4, dur: 3.0 }
];

const CAPTIONS = [
  {
    id: 'cap1',
    t0: 0.08,
    t1: 1.8,
    y: 1125,
    size: 42,
    lines: ['disuruh dosen bikin video promosi', 'deadline malem ini 😭']
  },
  {
    id: 'cap2',
    t0: 1.92,
    t1: 3.8,
    y: 890,
    size: 43,
    lines: ['sekalian promosiin web', 'photobooth bikinanku sendiri aja ✨']
  },
  {
    id: 'cap3',
    t0: 3.92,
    t1: 6.5,
    y: 920,
    size: 43,
    lines: ['foto di sini cukup modal', 'gestur tangan gini']
  },
  {
    id: 'cap4',
    t0: 6.62,
    t1: 8.6,
    y: 920,
    size: 43,
    lines: ['bentuk wajik pakai dua tangan,', 'otomatis kekunci']
  },
  {
    id: 'cap5',
    t0: 9.98,
    t1: 11.2,
    y: 900,
    size: 52,
    lines: ['taraaaa ✨']
  },
  {
    id: 'cap6',
    t0: 11.32,
    t1: 13.7,
    y: 930,
    size: 43,
    lines: ['pilihan bingkainya unik banget', 'ada 24 gaya berbeda']
  },
  {
    id: 'cap7',
    t0: 13.82,
    t1: 15.9,
    y: 930,
    size: 43,
    lines: ['tinggal hias pakai 126 stiker', '& 18 filter retro']
  },
  {
    id: 'cap8',
    t0: 16.02,
    t1: 18.5,
    y: 900,
    size: 43,
    lines: ['yang lagi LDR juga bisa', 'photobooth bareng 🥹']
  },
  {
    id: 'cap9',
    t0: 18.62,
    t1: 20.2,
    y: 900,
    size: 43,
    lines: ['diproses lokal, ringan,', 'semuanya gratis 😌']
  },
  {
    id: 'cap10',
    t0: 20.32,
    t1: 21.9,
    y: 845,
    size: 46,
    lines: ['cobain webnya biar dapet A:', 'kandra-studio-xp.pages.dev']
  }
];

function extractVisualAssets() {
  const out = {};

  // 1. Clean uncut Telegram phone screenshot (top bar KWU Selasa E 24 cleanly down to Senin Malam tanggal 7)
  const tgFullCrop = path.join(SCRATCH_DIR, 'tg_full.png');
  execFileSync(
    'ffmpeg',
    ['-y', '-v', 'error', '-i', TG_SHOT, '-vf', 'crop=473:942:0:0', '-frames:v', '1', tgFullCrop],
    { stdio: 'inherit' }
  );

  // 2. High-res session prints & feature screenshots for End-Card + 5-Slide Carousel
  const items = [
    { key: 'receipt', src: VIDEO_SCREEN_150907, t: 46.0, crop: '602:840:272:168' },
    { key: 'airmail', src: VIDEO_SCREEN_150907, t: 58.0, crop: '964:696:98:246' },
    { key: 'xpviewer', src: VIDEO_SCREEN_150907, t: 38.0, crop: '642:452:128:340' },
    { key: 'gesture', src: VIDEO_SCREEN_150907, t: 12.0, crop: '1640:980:139:110' },
    { key: 'ldr', src: VIDEO_SCREEN_131024, t: 67.0, crop: '1200:950:359:115' }
  ];
  for (const it of items) {
    const p = path.join(SCRATCH_DIR, `asset_${it.key}.png`);
    execFileSync(
      'ffmpeg',
      ['-y', '-v', 'error', '-ss', String(it.t), '-i', it.src, '-vf', `crop=${it.crop}`, '-frames:v', '1', p],
      { stdio: 'inherit' }
    );
    out[it.key] = `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
  }

  out.tgFull = `data:image/png;base64,${fs.readFileSync(tgFullCrop).toString('base64')}`;
  return out;
}

function escapeHtml(s) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function buildTelegramHookOverlayHtml(assets) {
  // Unaltered real Telegram phone screenshot on a quiet dark scrim (zero neon boxes, zero pill badges)
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 1920px;
      background: transparent !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .dim {
      width: 1080px;
      height: 1920px;
      background: rgba(8, 10, 14, 0.52);
      display: flex;
      flex-direction: column;
      align-items: center;
      padding-top: 120px;
    }
    .tg-shot {
      width: 486px;
      border-radius: 22px;
      overflow: hidden;
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
      transform: rotate(-1deg);
    }
    .tg-shot img {
      display: block;
      width: 100%;
    }
  </style></head><body>
    <div class="dim">
      <div class="tg-shot">
        <img src="${assets.tgFull}" />
      </div>
    </div>
  </body></html>`;
}

function buildCaptionPlateHtml({ lines, size }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 280px;
      background: transparent !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .box {
      width: 1080px;
      height: 280px;
      padding: 16px 44px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    .line {
      font-family: "Segoe UI Semibold", "Bahnschrift", "Calibri", sans-serif;
      font-weight: 600;
      font-size: ${size}px;
      line-height: 1.24;
      letter-spacing: -0.015em;
      color: #FFFFFF;
      -webkit-text-stroke: 4.2px #06080D;
      paint-order: stroke fill;
      filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.68));
      white-space: nowrap;
    }
  </style></head><body>
    <div class="box">
      ${lines.map((l) => `<div class="line">${escapeHtml(l)}</div>`).join('')}
    </div>
  </body></html>`;
}

function buildEndCardRevealHtml(assets) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 1920px;
      background: transparent !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .stage {
      position: relative;
      width: 1080px;
      height: 1920px;
      background: rgba(8, 10, 14, 0.68);
    }
    .side-card {
      position: absolute;
      width: 440px;
      border-radius: 4px;
      box-shadow: 0 24px 56px rgba(0, 0, 0, 0.72);
      border: 1px solid rgba(255, 255, 255, 0.28);
      opacity: 0.96;
    }
    .left { left: 36px; top: 560px; transform: rotate(-8deg); }
    .right { right: 36px; top: 620px; transform: rotate(7deg); }
    .hero-card {
      position: absolute;
      left: 50%;
      top: 295px;
      width: 650px;
      transform: translateX(-50%);
      border-radius: 3px;
      box-shadow: 0 32px 76px rgba(0, 0, 0, 0.82);
    }
    .footer {
      position: absolute;
      left: 0; right: 0; top: 1275px;
      text-align: center;
      font-family: "Segoe UI Semibold", "Bahnschrift", sans-serif;
      font-weight: 600;
      font-size: 42px;
      letter-spacing: -0.015em;
      color: #FFFFFF;
      -webkit-text-stroke: 3.8px #06080D;
      paint-order: stroke fill;
      filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.72));
    }
    .sub {
      position: absolute;
      left: 0; right: 0; top: 1338px;
      text-align: center;
      font-family: "Consolas", monospace;
      font-weight: 700;
      font-size: 22px;
      color: #FDE047;
      -webkit-text-stroke: 3px #06080D;
      paint-order: stroke fill;
    }
  </style></head><body>
    <div class="stage">
      <img class="side-card left" src="${assets.airmail}" />
      <img class="side-card right" src="${assets.xpviewer}" />
      <img class="hero-card" src="${assets.receipt}" />
      <div class="footer">kandra-studio-xp.pages.dev</div>
      <div class="sub">@imam_maajiid · tugas kwu selasa e 24</div>
    </div>
  </body></html>`;
}

// 5-Slide IG/TikTok Carousel (1080x1350 4:5 Authentic Kandra Studio XP #ECE9D8 Print & Desktop Aesthetic)
function buildCarouselSlides(assets) {
  const wrapCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px; height: 1350px; overflow: hidden;
      font-family: "Trebuchet MS", "Segoe UI", Tahoma, sans-serif;
      background: #ECE9D8;
      color: #111318;
      -webkit-font-smoothing: antialiased;
    }
    .slide {
      width: 1080px; height: 1350px;
      padding: 64px 72px;
      display: flex; flex-direction: column; justify-content: space-between;
      background: #ECE9D8;
      border: 1px solid #C9C3B2;
      position: relative;
    }
    .meta-bar {
      display: flex; justify-content: space-between; align-items: center;
      padding-bottom: 18px;
      border-bottom: 2px solid #C8C3B2;
      font-family: "Consolas", "Space Mono", monospace;
      font-size: 20px; font-weight: 700; letter-spacing: 0.06em;
      color: #52525B;
    }
    .meta-bar strong { color: #003C9D; }
    h1 {
      font-size: 64px; line-height: 1.07; font-weight: 800; letter-spacing: -0.03em;
      color: #111318; margin-top: 28px;
    }
    h1 .acc { color: #0051D6; }
    p.lead {
      font-family: "Segoe UI", Tahoma, sans-serif;
      font-size: 29px; line-height: 1.42; color: #3F3F46;
      margin-top: 18px; max-width: 880px;
    }
    .xp-window {
      background: #ECE9D8;
      border: 3px solid #003C9D;
      border-radius: 8px 8px 2px 2px;
      box-shadow: 0 20px 44px rgba(17, 19, 24, 0.22);
      overflow: hidden;
    }
    .xp-titlebar {
      background: linear-gradient(180deg, #2F83FF 0%, #0A5BE0 20%, #0051D6 85%, #003DA8 100%);
      color: #FFFFFF;
      padding: 10px 16px;
      font-family: "Tahoma", "Segoe UI", sans-serif;
      font-weight: 700; font-size: 21px;
      display: flex; justify-content: space-between; align-items: center;
      text-shadow: 0 1px 2px rgba(0,0,0,0.45);
    }
    .xp-btns { display: flex; gap: 6px; }
    .xp-b {
      width: 24px; height: 24px; border-radius: 3px;
      border: 1px solid #FFFFFF;
      background: linear-gradient(180deg, #5FA1FF 0%, #1D64DC 100%);
      font-family: "Consolas", monospace; font-size: 16px; font-weight: 700;
      display: inline-flex; align-items: center; justify-content: center;
    }
    .xp-b.cls { background: linear-gradient(180deg, #F37B63 0%, #D4321C 100%); }
    .foot {
      display: flex; justify-content: space-between; align-items: center;
      font-family: "Consolas", monospace; font-size: 21px; font-weight: 700;
      color: #52525B;
      border-top: 2px solid #C8C3B2; padding-top: 20px;
    }
  `;

  return [
    // Slide 1: KWU Hook (Real uncut Telegram phone shot + real Receipt print on XP cream paper)
    `<!doctype html><html><head><style>${wrapCss}</style></head><body><div class="slide">
      <div>
        <div class="meta-bar"><span>01 — TUGAS KWU SELASA E 24</span><strong>KANDRA STUDIO XP</strong></div>
        <h1>Disuruh bikin video promosi.<br/><span class="acc">Sekalian kenalin web sendiri.</span></h1>
        <p class="lead">Deadline tugas Bu Nares malam ini, jadi sekalian pamerin photobooth retro berbasis web bikinan mahasiswa mekatronika.</p>
      </div>
      <div style="display:flex;gap:34px;align-items:center;justify-content:center;margin:8px 0;">
        <img src="${assets.tgFull}" style="width:305px;border-radius:18px;box-shadow:0 22px 46px rgba(17,19,24,0.28);transform:rotate(-2deg);" />
        <img src="${assets.receipt}" style="width:410px;border-radius:3px;box-shadow:0 24px 52px rgba(17,19,24,0.26);transform:rotate(2.2deg);" />
      </div>
      <div class="foot"><span>kandra-studio-xp.pages.dev</span><span>@imam_maajiid · 1/5</span></div>
    </div></body></html>`,

    // Slide 2: Hand Gesture Framing (Authentic XP app window)
    `<!doctype html><html><head><style>${wrapCss}</style></head><body><div class="slide">
      <div>
        <div class="meta-bar"><span>02 — KONTROL GESTUR TANPA SENTUH</span><strong>OFFLINE AI</strong></div>
        <h1>Bentuk bingkai wajik<br/><span class="acc">pakai kedua tanganmu.</span></h1>
        <p class="lead">Tahan 2 detik agar frame terkunci, jepit jari untuk mengganti 18 filter retro, lalu jepret otomatis di browser.</p>
      </div>
      <div class="xp-window" style="margin:12px 0;">
        <div class="xp-titlebar">
          <span>Kandra_Studio.exe</span>
          <div class="xp-btns"><span class="xp-b">_</span><span class="xp-b cls">×</span></div>
        </div>
        <img src="${assets.gesture}" style="width:100%;display:block;" />
      </div>
      <div class="foot"><span>MediaPipe Hands · 100% Lokal di Browser</span><span>2/5</span></div>
    </div></body></html>`,

    // Slide 3: 24 Bespoke Frames (Natural physical print composition)
    `<!doctype html><html><head><style>${wrapCss}</style></head><body><div class="slide">
      <div>
        <div class="meta-bar"><span>03 — 24 GAYA BINGKAI & 126 STIKER</span><strong>PRINT STUDIO</strong></div>
        <h1>Dari struk kasir sampai<br/><span class="acc">kartu pos airmail.</span></h1>
        <p class="lead">Pratinjau langsung desain bingkai di foto aslimu sebelum dihias stiker dan disimpan dalam resolusi penuh.</p>
      </div>
      <div style="display:flex;gap:30px;align-items:center;justify-content:center;margin:8px 0;">
        <img src="${assets.receipt}" style="width:415px;border-radius:3px;box-shadow:0 22px 48px rgba(17,19,24,0.26);transform:rotate(-1.8deg);" />
        <img src="${assets.airmail}" style="width:475px;border-radius:3px;box-shadow:0 22px 48px rgba(17,19,24,0.26);transform:rotate(2.2deg);" />
      </div>
      <div class="foot"><span>24 Bingkai Bebas + 24 Tema Strip 4-Cut</span><span>3/5</span></div>
    </div></body></html>`,

    // Slide 4: LDR Mode (Authentic XP window frame)
    `<!doctype html><html><head><style>${wrapCss}</style></head><body><div class="slide">
      <div>
        <div class="meta-bar"><span>04 — MODE FOTO BARENG LDR</span><strong>WEBRTC P2P</strong></div>
        <h1>Jarak jauh tetap bisa<br/><span class="acc">satu frame bareng.</span></h1>
        <p class="lead">Buat room, bagikan kode atau QR link ke temanmu, lalu foto bersama real-time tanpa server penyimpanan.</p>
      </div>
      <div class="xp-window" style="width:830px;margin:8px auto;">
        <div class="xp-titlebar">
          <span>Foto Bareng LDR — Peer-to-Peer</span>
          <div class="xp-btns"><span class="xp-b">_</span><span class="xp-b cls">×</span></div>
        </div>
        <img src="${assets.ldr}" style="width:100%;display:block;" />
      </div>
      <div class="foot"><span>2 Orang Gratis · QR & Kode Room Instan</span><span>4/5</span></div>
    </div></body></html>`,

    // Slide 5: Authentic XP Address Bar + Notepad Colophon + Live Prints (Zero generic dark CTA box)
    `<!doctype html><html><head><style>${wrapCss}</style></head><body><div class="slide">
      <div>
        <div class="meta-bar"><span>05 — COBA LANGSUNG GRATIS</span><strong>TANPA INSTAL</strong></div>
        <h1>Buka dari laptop atau HP,<br/><span class="acc">langsung foto di browser.</span></h1>
        <p class="lead">Kalau lagi senggang malam ini, cobain bikin satu strip fotomu sekalian bantu dukung tugas KWU ini.</p>
      </div>
      <div class="xp-window" style="margin:6px 0;">
        <div class="xp-titlebar">
          <span>Kandra Studio XP — Alamat Web Resmi</span>
          <div class="xp-btns"><span class="xp-b">_</span><span class="xp-b cls">×</span></div>
        </div>
        <div style="background:#D4D0C8;padding:18px 22px;display:flex;align-items:center;gap:14px;border-bottom:2px solid #808080;">
          <span style="font-family:'Tahoma',sans-serif;font-size:21px;font-weight:700;color:#111318;">Address</span>
          <div style="flex:1;background:#FFFFFF;border-top:2px solid #6E6C64;border-left:2px solid #6E6C64;border-right:2px solid #FFFFFF;border-bottom:2px solid #FFFFFF;padding:12px 18px;font-family:'Consolas',monospace;font-size:32px;font-weight:700;color:#003C9D;">
            https://kandra-studio-xp.pages.dev
          </div>
          <div style="background:#ECE9D8;border-top:2px solid #FFFFFF;border-left:2px solid #FFFFFF;border-right:2px solid #6E6C64;border-bottom:2px solid #6E6C64;padding:12px 26px;font-family:'Tahoma',sans-serif;font-weight:700;font-size:24px;color:#111318;">
            Go
          </div>
        </div>
        <div style="background:#FFFFFF;padding:28px 32px;display:flex;align-items:center;justify-content:space-between;gap:24px;">
          <div style="font-family:'Segoe UI',Tahoma,sans-serif;font-size:24px;line-height:1.55;color:#111318;display:flex;flex-direction:column;gap:12px;">
            <div style="display:flex;align-items:center;gap:12px;"><span style="width:9px;height:9px;background:#0051D6;display:inline-block;flex-shrink:0;"></span><span>Deteksi gestur MediaPipe offline</span></div>
            <div style="display:flex;align-items:center;gap:12px;"><span style="width:9px;height:9px;background:#0051D6;display:inline-block;flex-shrink:0;"></span><span>24 bingkai unik &amp; 126 stiker</span></div>
            <div style="display:flex;align-items:center;gap:12px;"><span style="width:9px;height:9px;background:#0051D6;display:inline-block;flex-shrink:0;"></span><span>18 filter Y2K + foto bareng LDR</span></div>
            <div style="display:flex;align-items:center;gap:12px;"><span style="width:9px;height:9px;background:#0051D6;display:inline-block;flex-shrink:0;"></span><span>Simpan PNG &amp; QR instan ke HP</span></div>
          </div>
          <img src="${assets.receipt}" style="width:205px;border-radius:2px;box-shadow:0 10px 24px rgba(17,19,24,0.22);transform:rotate(2deg);" />
        </div>
      </div>
      <div class="foot"><span>IG: @imam_maajiid</span><span>KWU SELASA E 24 · 5/5</span></div>
    </div></body></html>`
  ];
}

async function renderOverlaysAndCarousel(assets) {
  fs.mkdirSync(CAROUSEL_DIR, { recursive: true });
  const session = await launchHeadlessSession({ port: 9351, width: 1080, height: 1920 });
  const { cdp, proc } = session;
  const files = {};

  try {
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 }
    });
    const frameId = (await cdp.send('Page.getFrameTree')).frameTree.frame.id;

    const shoot = async (outPath, w, h, html, omitBg = true) => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width: w,
        height: h,
        deviceScaleFactor: 1,
        mobile: false
      });
      await cdp.send('Page.setDocumentContent', { frameId, html });
      await cdp.send('Runtime.evaluate', { expression: 'document.fonts.ready' });
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        omitBackground: omitBg
      });
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      return outPath;
    };

    files.tgHook = await shoot(
      path.join(SCRATCH_DIR, 'tg_hook.png'),
      1080,
      1920,
      buildTelegramHookOverlayHtml(assets),
      true
    );

    for (const cap of CAPTIONS) {
      files[cap.id] = await shoot(
        path.join(SCRATCH_DIR, `${cap.id}.png`),
        1080,
        280,
        buildCaptionPlateHtml(cap),
        true
      );
    }

    files.endcard = await shoot(
      path.join(SCRATCH_DIR, 'endcard.png'),
      1080,
      1920,
      buildEndCardRevealHtml(assets),
      true
    );

    const slides = buildCarouselSlides(assets);
    for (let i = 0; i < slides.length; i += 1) {
      await shoot(path.join(CAROUSEL_DIR, `slide_${i + 1}.png`), 1080, 1350, slides[i], false);
    }
  } finally {
    cdp.close();
    proc.kill();
  }

  return files;
}

function buildVideo(plates) {
  const segPaths = [];
  for (let i = 0; i < CLIPS.length; i += 1) {
    const clip = CLIPS[i];
    const segPath = path.join(SCRATCH_DIR, `seg_${String(i).padStart(2, '0')}_${clip.id}.mp4`);
    const vf =
      'fps=30,scale=1080:1920:flags=lanczos,unsharp=5:5:0.42:5:5:0.0,' +
      'eq=contrast=1.04:saturation=1.05:brightness=0.008,format=yuv420p';

    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-ss',
        String(clip.srcStart),
        '-t',
        String(clip.dur),
        '-i',
        VIDEO_POV,
        '-vf',
        vf,
        '-an',
        '-c:v',
        'libx264',
        '-preset',
        'fast',
        '-crf',
        '15',
        '-pix_fmt',
        'yuv420p',
        segPath
      ],
      { stdio: 'inherit' }
    );
    segPaths.push(segPath);
  }

  const concatListPath = path.join(SCRATCH_DIR, 'concat.txt');
  fs.writeFileSync(
    concatListPath,
    segPaths.map((p) => `file '${p.replaceAll('\\', '/')}'`).join('\n')
  );
  const baseConcat = path.join(SCRATCH_DIR, 'base_jumpcut.mp4');
  execFileSync(
    'ffmpeg',
    ['-y', '-v', 'error', '-f', 'concat', '-safe', '0', '-i', concatListPath, '-c', 'copy', baseConcat],
    { stdio: 'inherit' }
  );

  // Inputs: [0]=base, [1]=tgHook, [2..11]=captions, [12]=endcard
  const args = [
    '-y',
    '-v',
    'warning',
    '-i',
    baseConcat,
    '-loop',
    '1',
    '-framerate',
    '30',
    '-t',
    '1.90',
    '-i',
    plates.tgHook
  ];
  for (const cap of CAPTIONS) {
    const dur = (cap.t1 - cap.t0).toFixed(3);
    args.push('-loop', '1', '-framerate', '30', '-t', dur, '-i', plates[cap.id]);
  }
  args.push('-loop', '1', '-framerate', '30', '-t', '3.10', '-i', plates.endcard);

  const filterParts = [
    `[1:v]format=rgba,fade=t=in:st=0:d=0.14:alpha=1,fade=t=out:st=1.68:d=0.16:alpha=1[tgh]`,
    `[0:v][tgh]overlay=x=0:y='120*pow(1-min(1,max(0,t/0.24)),3)':enable='between(t,0,1.85)':eof_action=pass[v0]`
  ];
  let prev = 'v0';

  CAPTIONS.forEach((cap, idx) => {
    const inIdx = idx + 2;
    const fadeOutSt = Math.max(0.25, cap.t1 - cap.t0 - 0.14).toFixed(3);
    const lbl = `cap_${idx}`;
    const outLbl = `v_${idx + 1}`;
    filterParts.push(
      `[${inIdx}:v]format=rgba,fade=t=in:st=0:d=0.14:alpha=1,fade=t=out:st=${fadeOutSt}:d=0.12:alpha=1,setpts=PTS+${cap.t0.toFixed(3)}/TB[${lbl}]`
    );
    filterParts.push(
      `[${prev}][${lbl}]overlay=x=0:y='${cap.y}+14*pow(1-min(1,max(0,(t-${cap.t0.toFixed(3)})/0.20)),3)':enable='between(t,${cap.t0.toFixed(3)},${cap.t1.toFixed(3)})':eof_action=pass[${outLbl}]`
    );
    prev = outLbl;
  });

  const endInIdx = CAPTIONS.length + 2;
  filterParts.push(
    `[${endInIdx}:v]format=rgba,fade=t=in:st=0:d=0.22:alpha=1,setpts=PTS+21.950/TB[endcard]`
  );
  filterParts.push(
    `[${prev}][endcard]overlay=x=0:y='160*pow(1-min(1,max(0,(t-21.950)/0.28)),3)':enable='gte(t,21.950)':eof_action=pass,vignette=angle=PI/7:eval=init,format=yuv420p[outv]`
  );

  args.push(
    '-filter_complex',
    filterParts.join(';'),
    '-map',
    '[outv]',
    '-an',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '19',
    '-pix_fmt',
    'yuv420p',
    '-colorspace',
    'bt709',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-movflags',
    '+faststart',
    OUT_VIDEO
  );

  execFileSync('ffmpeg', args, { stdio: 'inherit' });
}

function generateQaStills() {
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-i',
      OUT_VIDEO,
      '-vf',
      'fps=1/2.1,scale=260:-1,tile=4x3',
      '-frames:v',
      '1',
      path.join(SCRATCH_DIR, 'kwu_sheet.jpg')
    ],
    { stdio: 'inherit' }
  );

  const times = [0.8, 2.7, 10.4, 21.0, 23.6];
  times.forEach((sec, i) => {
    execFileSync(
      'ffmpeg',
      [
        '-y',
        '-v',
        'error',
        '-ss',
        String(sec),
        '-i',
        OUT_VIDEO,
        '-frames:v',
        '1',
        path.join(SCRATCH_DIR, `qa_kwu_${i + 1}.png`)
      ],
      { stdio: 'inherit' }
    );
  });

  // Also tile the 5 Carousel slides to inspect layout cleanly!
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-i',
      path.join(CAROUSEL_DIR, 'slide_1.png'),
      '-i',
      path.join(CAROUSEL_DIR, 'slide_2.png'),
      '-i',
      path.join(CAROUSEL_DIR, 'slide_3.png'),
      '-i',
      path.join(CAROUSEL_DIR, 'slide_4.png'),
      '-i',
      path.join(CAROUSEL_DIR, 'slide_5.png'),
      '-filter_complex',
      'concat=n=5:v=1:a=0,scale=320:-1,tile=5x1',
      '-frames:v',
      '1',
      path.join(SCRATCH_DIR, 'carousel_sheet.jpg')
    ],
    { stdio: 'inherit' }
  );
}

async function main() {
  fs.rmSync(SCRATCH_DIR, { recursive: true, force: true });
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const assets = extractVisualAssets();
  const plates = await renderOverlaysAndCarousel(assets);
  buildVideo(plates);
  generateQaStills();

  const stat = fs.statSync(OUT_VIDEO);
  console.log(`DONE! Output: ${OUT_VIDEO} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
