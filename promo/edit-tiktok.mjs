import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { launchHeadlessSession } from './cdp-helper.mjs';

const SCRATCH_ROOT =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch';

const VIDEOS = {
  intro:
    'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\.user_uploaded\\media_1796627985176_067b3ffd.mp4', // 20261207-0719-30 (Notepad close -> Bliss XP Desktop)
  main: path.join(SCRATCH_ROOT, 'drive_recording.mp4'), // 131024 (Koran, Tiket, Cobalt, 24-grid, LDR)
  silh: path.join(SCRATCH_ROOT, 'drive_133302.mp4'), // 133302 (Silhouette hand framing & snap)
  editor: path.join(SCRATCH_ROOT, 'drive_133425.mp4') // 133425 (126 stickers + silhouette Receipt)
};

const IS_CENTERED = process.argv.includes('--centered');

const SCRATCH_DIR = path.join(SCRATCH_ROOT, IS_CENTERED ? 'tiktok_edit_centered' : 'tiktok_edit_v3');
const OUT_VIDEO = IS_CENTERED
  ? 'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo\\KandraStudioXP_Promo_TikTok_Centered_Silent.mp4'
  : 'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo\\KandraStudioXP_Promo_TikTok_Silent.mp4';

// Strict 100% UNIFORM stage geometry across ALL clips (1040x586 on solid #07090F)
const STAGE_W = 1040;
const STAGE_H = 586;
const STAGE_X = 20;
const STAGE_Y = IS_CENTERED ? 667 : 470; // 667 = exact (1920 - 586) / 2 center!
const CAPTION_Y = IS_CENTERED ? 1020 : 1135; // Inside bottom third of video when centered

const CLIPS = [
  // 0.00 - 2.60: New clip — Tentang_Kandra.txt closing cleanly into Windows XP Bliss desktop
  {
    id: 'c01_desktop_intro',
    src: VIDEOS.intro,
    srcStart: 0.6,
    dur: 2.6,
    crop: '1880:1058:19:84'
  },
  // 2.60 - 5.10: Backlit silhouette stretching diagonal XP gesture frame
  {
    id: 'c02_silh_hook',
    src: VIDEOS.silh,
    srcStart: 2.1,
    dur: 2.5,
    crop: '1520:856:199:140'
  },
  // 5.10 - 7.30: Locking dual tilted frames
  {
    id: 'c03_silh_lock',
    src: VIDEOS.silh,
    srcStart: 14.6,
    dur: 2.2,
    crop: '1520:856:199:140'
  },
  // 7.30 - 10.20: Countdown 2..1 -> Flash -> XP Picture Viewer Reveal!
  {
    id: 'c04_silh_snap',
    src: VIDEOS.silh,
    srcStart: 27.3,
    dur: 2.9,
    crop: '1720:968:99:110'
  },
  // 10.20 - 12.10: Silhouette Receipt card inside Sticker Studio
  {
    id: 'c05_receipt_silh',
    src: VIDEOS.editor,
    srcStart: 9.5,
    dur: 1.9,
    crop: '1706:960:106:105'
  },
  // 12.10 - 12.95: Rapid cut — Koran Edisi Khusus
  {
    id: 'c06_koran',
    src: VIDEOS.main,
    srcStart: 41.0,
    dur: 0.85,
    crop: '1600:900:159:145'
  },
  // 12.95 - 13.80: Rapid cut — Tiket Bioskop Vintage
  {
    id: 'c07_tiket',
    src: VIDEOS.main,
    srcStart: 42.5,
    dur: 0.85,
    crop: '1600:900:159:145'
  },
  // 13.80 - 14.65: Rapid cut — Every Moment Cobalt
  {
    id: 'c08_cobalt',
    src: VIDEOS.main,
    srcStart: 57.6,
    dur: 0.85,
    crop: '1600:900:159:145'
  },
  // 14.65 - 16.65: 24 Desain Bingkai Visual Picker grid
  {
    id: 'c09_grid24',
    src: VIDEOS.main,
    srcStart: 52.2,
    dur: 2.0,
    crop: '1640:922:139:130'
  },
  // 16.65 - 18.85: 126 Stiker & Bingkai Editor
  {
    id: 'c10_sticker',
    src: VIDEOS.editor,
    srcStart: 2.0,
    dur: 2.2,
    crop: '1728:972:95:100'
  },
  // 18.85 - 20.05: New clip cursor highlights/clicks LDR Bareng on XP desktop!
  {
    id: 'c11_click_ldr',
    src: VIDEOS.intro,
    srcStart: 3.6,
    dur: 1.2,
    crop: '1880:1058:19:84'
  },
  // 20.05 - 22.35: Foto Bareng LDR modal with QR + Room Code
  {
    id: 'c12_ldr',
    src: VIDEOS.main,
    srcStart: 66.3,
    dur: 2.3,
    crop: '1600:900:159:140'
  },
  // 22.35 - 23.75: Every Moment Cobalt + URL lockup
  {
    id: 'c13_url',
    src: VIDEOS.main,
    srcStart: 57.8,
    dur: 1.4,
    crop: '1600:900:159:145'
  },
  // 23.75 - 26.25: Popped multi-card finished showcase
  {
    id: 'c14_outro',
    src: VIDEOS.editor,
    srcStart: 14.5,
    dur: 2.5,
    crop: '1706:960:106:105'
  }
];

// Clean TikTok Classic Semibold captions (either cleanly below frame, or overlaid on video in --centered)
const CAPTIONS = [
  {
    id: 'cap1',
    t0: 0.1,
    t1: 2.55,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 46,
    lines: ['ada photobooth ala Windows XP', 'langsung di browser?!']
  },
  {
    id: 'cap2',
    t0: 2.65,
    t1: 5.05,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 46,
    lines: ['bisa foto cuma modal', 'gestur tangan gini']
  },
  {
    id: 'cap3',
    t0: 5.15,
    t1: 7.25,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 45,
    lines: ['tinggal bentuk wajik,', 'otomatis kekunci']
  },
  {
    id: 'cap4',
    t0: 9.25,
    t1: 10.15,
    y: CAPTION_Y,
    size: IS_CENTERED ? 48 : 52,
    lines: ['taraaaa ✨']
  },
  {
    id: 'cap5',
    t0: 10.25,
    t1: 14.6,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 45,
    lines: ['pilihan bingkainya unik banget', 'ada 24 gaya berbeda']
  },
  {
    id: 'cap6',
    t0: 14.7,
    t1: 16.6,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 45,
    lines: ['bisa liat desainnya langsung', 'sebelum dipilih']
  },
  {
    id: 'cap7',
    t0: 16.7,
    t1: 18.8,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 45,
    lines: ['hias bebas pakai 126 stiker', '& 18 filter retro']
  },
  {
    id: 'cap8',
    t0: 18.9,
    t1: 22.3,
    y: CAPTION_Y,
    size: IS_CENTERED ? 40 : 45,
    lines: ['yang lagi LDR juga bisa', 'photobooth bareng 🥹']
  },
  {
    id: 'cap9',
    t0: 22.4,
    t1: 23.7,
    y: IS_CENTERED ? 900 : 1125,
    size: IS_CENTERED ? 50 : 54,
    lines: ['GRATIS! webnya:', 'kandra-studio-xp.pages.dev']
  }
];

function extractEndCardSources() {
  const cards = [
    { name: 'receipt', src: VIDEOS.editor, t: 10.5, crop: '610:856:266:160' },
    { name: 'koran', src: VIDEOS.main, t: 41.2, crop: '460:622:404:238' },
    { name: 'cobalt', src: VIDEOS.main, t: 58.0, crop: '446:624:411:237' }
  ];
  const out = {};
  for (const c of cards) {
    const p = path.join(SCRATCH_DIR, `card_${c.name}.png`);
    execFileSync(
      'ffmpeg',
      ['-y', '-v', 'error', '-ss', String(c.t), '-i', c.src, '-vf', `crop=${c.crop}`, '-frames:v', '1', p],
      { stdio: 'inherit' }
    );
    out[c.name] = `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
  }
  return out;
}

function escapeHtml(s) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

function buildFrameShellHtml() {
  // Subtle rounded studio window bezel over solid #07090F (transparent hole inside STAGE rect!)
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 1920px;
      background: transparent !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .kicker {
      position: absolute;
      left: 24px;
      right: 24px;
      top: ${STAGE_Y - 48}px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-family: "Consolas", monospace;
      font-weight: 700;
      font-size: 19px;
      letter-spacing: 0.1em;
      color: rgba(248, 250, 252, 0.56);
    }
    .kicker .dot {
      display: inline-block;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #F4C451;
      margin-right: 9px;
      vertical-align: middle;
    }
    .bezel {
      position: absolute;
      left: ${STAGE_X - 1}px;
      top: ${STAGE_Y - 1}px;
      width: ${STAGE_W + 2}px;
      height: ${STAGE_H + 2}px;
      border: 1.5px solid rgba(255, 255, 255, 0.18);
      border-radius: 12px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
      pointer-events: none;
    }
  </style></head><body>
    <div class="kicker">
      <span><span class="dot"></span>KANDRA STUDIO XP</span>
      <span>@IMAM_MAAJIID</span>
    </div>
    <div class="bezel"></div>
  </body></html>`;
}

function buildCaptionPlateHtml({ lines, size }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 260px;
      background: transparent !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .box {
      width: 1080px;
      height: 260px;
      padding: 12px 48px;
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
      -webkit-text-stroke: ${IS_CENTERED ? '4.2px' : '3.6px'} #06080D;
      paint-order: stroke fill;
      filter: drop-shadow(0 2px ${IS_CENTERED ? '6px rgba(0, 0, 0, 0.68)' : '3px rgba(0, 0, 0, 0.45)'});
      white-space: nowrap;
    }
  </style></head><body>
    <div class="box">
      ${lines.map((l) => `<div class="line">${escapeHtml(l)}</div>`).join('')}
    </div>
  </body></html>`;
}

function buildEndCardRevealHtml(cardUris) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: 1920px;
      background: #07090F !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
    .stage {
      position: relative;
      width: 1080px;
      height: 1920px;
      background: #07090F;
    }
    .side-card {
      position: absolute;
      width: 385px;
      border-radius: 6px;
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.72);
      border: 2.5px solid rgba(255, 255, 255, 0.88);
      opacity: 0.95;
    }
    .left {
      left: 70px;
      top: 430px;
      transform: rotate(-8deg);
    }
    .right {
      right: 70px;
      top: 430px;
      transform: rotate(8deg);
    }
    .hero-card {
      position: absolute;
      left: 50%;
      top: 295px;
      width: 650px;
      transform: translateX(-50%);
      border-radius: 4px;
      box-shadow: 0 36px 88px rgba(0, 0, 0, 0.88), 0 0 0 3px rgba(255, 255, 255, 0.94);
    }
    .footer {
      position: absolute;
      left: 0;
      right: 0;
      top: 1275px;
      text-align: center;
      font-family: "Segoe UI Semibold", "Bahnschrift", sans-serif;
      font-weight: 600;
      font-size: 42px;
      letter-spacing: -0.015em;
      color: #FFFFFF;
    }
    .sub {
      position: absolute;
      left: 0;
      right: 0;
      top: 1338px;
      text-align: center;
      font-family: "Consolas", monospace;
      font-weight: 700;
      font-size: 23px;
      color: #F4C451;
    }
  </style></head><body>
    <div class="stage">
      <img class="side-card left" src="${cardUris.koran}" />
      <img class="side-card right" src="${cardUris.cobalt}" />
      <img class="hero-card" src="${cardUris.receipt}" />
      <div class="footer">kandra-studio-xp.pages.dev</div>
      <div class="sub">created by @imam_maajiid</div>
    </div>
  </body></html>`;
}

async function renderOverlays(cardUris) {
  const session = await launchHeadlessSession({ port: 9345, width: 1080, height: 1920 });
  const { cdp, proc } = session;
  const files = {};

  try {
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 }
    });
    const frameId = (await cdp.send('Page.getFrameTree')).frameTree.frame.id;

    const shoot = async (name, w, h, html, omitBg = true) => {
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
      const outPath = path.join(SCRATCH_DIR, `${name}.png`);
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      return outPath;
    };

    files.shell = await shoot('shell', 1080, 1920, buildFrameShellHtml(), true);
    for (const cap of CAPTIONS) {
      files[cap.id] = await shoot(cap.id, 1080, 260, buildCaptionPlateHtml(cap), true);
    }
    files.endcard = await shoot('endcard', 1080, 1920, buildEndCardRevealHtml(cardUris), false);
  } finally {
    cdp.close();
    proc.kill();
  }

  return files;
}

function buildClipSegmentsAndComposite(plates) {
  const segPaths = [];
  for (let i = 0; i < CLIPS.length; i += 1) {
    const clip = CLIPS[i];
    const segPath = path.join(SCRATCH_DIR, `seg_${String(i).padStart(2, '0')}_${clip.id}.mp4`);

    // 100% uniform 1040x586 frame placed cleanly on solid matte #07090F (zero blur anywhere!)
    const vf =
      `color=c=#07090F:s=1080x1920:r=30[canvas];` +
      `[0:v]crop=${clip.crop},scale=${STAGE_W}:${STAGE_H}:flags=lanczos,eq=contrast=1.03:saturation=1.04[vid];` +
      `[canvas][vid]overlay=${STAGE_X}:${STAGE_Y}:shortest=1,fps=30,format=yuv420p[out]`;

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
        clip.src,
        '-filter_complex',
        vf,
        '-map',
        '[out]',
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

  // Inputs: [0]=base_jumpcut, [1]=shell bezel, [2..10]=captions, [11]=endcard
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
    '26.30',
    '-i',
    plates.shell
  ];
  for (const cap of CAPTIONS) {
    const dur = (cap.t1 - cap.t0).toFixed(3);
    args.push('-loop', '1', '-framerate', '30', '-t', dur, '-i', plates[cap.id]);
  }
  args.push('-loop', '1', '-framerate', '30', '-t', '2.60', '-i', plates.endcard);

  const filterParts = [`[0:v][1:v]overlay=0:0:enable='lt(t,23.750)':shortest=1[vbase]`];
  let prev = 'vbase';

  CAPTIONS.forEach((cap, idx) => {
    const inIdx = idx + 2;
    const fadeOutSt = Math.max(0.25, cap.t1 - cap.t0 - 0.14).toFixed(3);
    const lbl = `cap_${idx}`;
    const outLbl = `v_${idx}`;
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
    `[${endInIdx}:v]format=rgba,fade=t=in:st=0:d=0.22:alpha=1,setpts=PTS+23.750/TB[endcard]`
  );
  filterParts.push(
    `[${prev}][endcard]overlay=x=0:y='160*pow(1-min(1,max(0,(t-23.750)/0.28)),3)':enable='gte(t,23.750)':eof_action=pass,format=yuv420p[outv]`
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
  const sheetOut = path.join(SCRATCH_DIR, 'tiktok_v3_sheet.jpg');
  execFileSync(
    'ffmpeg',
    ['-y', '-v', 'error', '-i', OUT_VIDEO, '-vf', 'fps=1/2.1,scale=260:-1,tile=4x3', '-frames:v', '1', sheetOut],
    { stdio: 'inherit' }
  );

  const times = [1.4, 3.8, 9.7, 11.2, 22.9, 25.0];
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
        path.join(SCRATCH_DIR, `qa_v3_${i + 1}.png`)
      ],
      { stdio: 'inherit' }
    );
  });
}

async function main() {
  fs.rmSync(SCRATCH_DIR, { recursive: true, force: true });
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const cardUris = extractEndCardSources();
  const plates = await renderOverlays(cardUris);
  buildClipSegmentsAndComposite(plates);
  generateQaStills();

  const stat = fs.statSync(OUT_VIDEO);
  console.log(`DONE! Output: ${OUT_VIDEO} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
