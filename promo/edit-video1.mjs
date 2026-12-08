import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { launchHeadlessSession } from './cdp-helper.mjs';

const VIDEO_POV =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\.user_uploaded\\media_1796635711674_660fc5d4.mp4';
const VIDEO_SCREEN =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\drive_150907.mp4';
const SCRATCH_DIR =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\video1_edit';
const OUT_VIDEO =
  'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo\\KandraStudioXP_Video1_TikTok_Silent.mp4';

// 24.0s chronological jump-cut highlights strictly from full-screen 9:16 handheld POV (video_1.mp4)
const CLIPS = [
  // 0.00 - 2.50: Trackpad + Tentang_Kandra.txt + Windows XP desktop
  { id: 'c01_intro', srcStart: 1.5, dur: 2.5 },
  // 2.50 - 5.30: Both hands raised framing glowing diagonal XP window
  { id: 'c02_gesture', srcStart: 13.5, dur: 2.8 },
  // 5.30 - 7.50: Tilted diamond frame pose + countdown ticking
  { id: 'c03_lock', srcStart: 18.2, dur: 2.2 },
  // 7.50 - 10.10: Final countdown -> white shutter flash -> Result Viewer pops open
  { id: 'c04_snap', srcStart: 26.5, dur: 2.6 },
  // 10.10 - 12.60: Monochrome Receipt frame showcase inside Studio Editor
  { id: 'c05_receipt', srcStart: 40.2, dur: 2.5 },
  // 12.60 - 14.90: 126 Stickers & frame presets browsing
  { id: 'c06_stickers', srcStart: 42.7, dur: 2.3 },
  // 14.90 - 17.50: Foto Bareng LDR modal
  { id: 'c07_ldr', srcStart: 53.2, dur: 2.6 },
  // 17.50 - 19.30: Closer Windows XP Tentang_Kandra screen (GRATIS!)
  { id: 'c08_gratis', srcStart: 70.5, dur: 1.8 },
  // 19.30 - 21.00: Handheld centered Receipt frame + URL lockup
  { id: 'c09_url', srcStart: 40.7, dur: 1.7 },
  // 21.00 - 24.00: Handheld laptop backdrop underneath popped finished cards reveal
  { id: 'c10_outro', srcStart: 40.4, dur: 3.0 }
];

// Sleek TikTok Classic Semibold captions directly ON video (matched to @monbooth.app)
const CAPTIONS = [
  {
    id: 'cap1',
    t0: 0.1,
    t1: 2.45,
    y: 890,
    size: 43,
    lines: ['ada photobooth ala Windows XP', 'langsung di browser?!']
  },
  {
    id: 'cap2',
    t0: 2.55,
    t1: 5.25,
    y: 920,
    size: 43,
    lines: ['bisa foto cuma modal', 'gestur tangan gini']
  },
  {
    id: 'cap3',
    t0: 5.35,
    t1: 7.45,
    y: 920,
    size: 43,
    lines: ['tinggal bentuk wajik,', 'otomatis kekunci']
  },
  {
    id: 'cap4',
    t0: 8.85,
    t1: 10.05,
    y: 900,
    size: 52,
    lines: ['taraaaa ✨']
  },
  {
    id: 'cap5',
    t0: 10.15,
    t1: 12.55,
    y: 930,
    size: 43,
    lines: ['pilihan bingkainya unik banget', 'ada 24 gaya berbeda']
  },
  {
    id: 'cap6',
    t0: 12.65,
    t1: 14.85,
    y: 930,
    size: 43,
    lines: ['plus 126 stiker & 18 filter', 'bebas hias sendiri']
  },
  {
    id: 'cap7',
    t0: 14.95,
    t1: 17.45,
    y: 900,
    size: 43,
    lines: ['yang lagi LDR juga bisa', 'photobooth bareng 🥹']
  },
  {
    id: 'cap8',
    t0: 17.55,
    t1: 19.25,
    y: 900,
    size: 44,
    lines: ['yang penting, semuanya', 'GRATIS 😌']
  },
  {
    id: 'cap9',
    t0: 19.35,
    t1: 20.95,
    y: 840,
    size: 52,
    lines: ['webnya:', 'kandra-studio-xp.pages.dev']
  }
];

function extractEndCardSources() {
  // Razor-sharp finished prints from matching screen recording (drive_150907.mp4)
  const cards = [
    { name: 'receipt', t: 46.0, crop: '602:840:272:168' },
    { name: 'airmail', t: 58.0, crop: '964:696:98:246' },
    { name: 'xpviewer', t: 38.0, crop: '642:452:128:340' }
  ];
  const out = {};
  for (const c of cards) {
    const p = path.join(SCRATCH_DIR, `card_${c.name}.png`);
    execFileSync(
      'ffmpeg',
      ['-y', '-v', 'error', '-ss', String(c.t), '-i', VIDEO_SCREEN, '-vf', `crop=${c.crop}`, '-frames:v', '1', p],
      { stdio: 'inherit' }
    );
    out[c.name] = `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
  }
  return out;
}

function escapeHtml(s) {
  return s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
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
      padding: 16px 48px;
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
      filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.65));
      white-space: nowrap;
    }
  </style></head><body>
    <div class="box">
      ${lines.map((l) => `<div class="line">${escapeHtml(l)}</div>`).join('')}
    </div>
  </body></html>`;
}

function buildEndCardRevealHtml(cardUris) {
  // Translucent dark dim over handheld POV + big popped crisp prints matching @monbooth.app 0:21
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
      background: radial-gradient(ellipse at 50% 48%, rgba(6, 10, 18, 0.42) 0%, rgba(6, 10, 18, 0.82) 100%);
    }
    .side-card {
      position: absolute;
      width: 440px;
      border-radius: 6px;
      box-shadow: 0 28px 64px rgba(0, 0, 0, 0.78);
      border: 2.5px solid rgba(255, 255, 255, 0.92);
      opacity: 0.96;
    }
    .left {
      left: 36px;
      top: 560px;
      transform: rotate(-8deg);
    }
    .right {
      right: 36px;
      top: 620px;
      transform: rotate(7deg);
    }
    .hero-card {
      position: absolute;
      left: 50%;
      top: 295px;
      width: 650px;
      transform: translateX(-50%);
      border-radius: 4px;
      box-shadow: 0 36px 88px rgba(0, 0, 0, 0.88), 0 0 0 3px rgba(255, 255, 255, 0.95);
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
      -webkit-text-stroke: 3.8px #06080D;
      paint-order: stroke fill;
      filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.72));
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
      color: #FDE047;
      -webkit-text-stroke: 3px #06080D;
      paint-order: stroke fill;
    }
  </style></head><body>
    <div class="stage">
      <img class="side-card left" src="${cardUris.airmail}" />
      <img class="side-card right" src="${cardUris.xpviewer}" />
      <img class="hero-card" src="${cardUris.receipt}" />
      <div class="footer">kandra-studio-xp.pages.dev</div>
      <div class="sub">created by @imam_maajiid</div>
    </div>
  </body></html>`;
}

async function renderOverlays(cardUris) {
  const session = await launchHeadlessSession({ port: 9347, width: 1080, height: 1920 });
  const { cdp, proc } = session;
  const files = {};

  try {
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 }
    });
    const frameId = (await cdp.send('Page.getFrameTree')).frameTree.frame.id;

    const shoot = async (name, w, h, html) => {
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
        omitBackground: true
      });
      const outPath = path.join(SCRATCH_DIR, `${name}.png`);
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      return outPath;
    };

    for (const cap of CAPTIONS) {
      files[cap.id] = await shoot(cap.id, 1080, 280, buildCaptionPlateHtml(cap));
    }
    files.endcard = await shoot('endcard', 1080, 1920, buildEndCardRevealHtml(cardUris));
  } finally {
    cdp.close();
    proc.kill();
  }

  return files;
}

function buildClipsAndComposite(plates) {
  const segPaths = [];
  for (let i = 0; i < CLIPS.length; i += 1) {
    const clip = CLIPS[i];
    const segPath = path.join(SCRATCH_DIR, `seg_${String(i).padStart(2, '0')}_${clip.id}.mp4`);

    // Normalize 478x850 VFR portrait phone clip -> crisp full-bleed 1080x1920 30fps CFR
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

  const args = ['-y', '-v', 'warning', '-i', baseConcat];
  for (const cap of CAPTIONS) {
    const dur = (cap.t1 - cap.t0).toFixed(3);
    args.push('-loop', '1', '-framerate', '30', '-t', dur, '-i', plates[cap.id]);
  }
  args.push('-loop', '1', '-framerate', '30', '-t', '3.10', '-i', plates.endcard);

  const filterParts = [];
  let prev = '0:v';

  CAPTIONS.forEach((cap, idx) => {
    const inIdx = idx + 1;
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

  const endInIdx = CAPTIONS.length + 1;
  filterParts.push(
    `[${endInIdx}:v]format=rgba,fade=t=in:st=0:d=0.22:alpha=1,setpts=PTS+21.000/TB[endcard]`
  );
  filterParts.push(
    `[${prev}][endcard]overlay=x=0:y='160*pow(1-min(1,max(0,(t-21.000)/0.28)),3)':enable='gte(t,21.000)':eof_action=pass,vignette=angle=PI/7:eval=init,format=yuv420p[outv]`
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
  const sheetOut = path.join(SCRATCH_DIR, 'video1_sheet.jpg');
  execFileSync(
    'ffmpeg',
    ['-y', '-v', 'error', '-i', OUT_VIDEO, '-vf', 'fps=1/2,scale=260:-1,tile=4x3', '-frames:v', '1', sheetOut],
    { stdio: 'inherit' }
  );

  const times = [1.2, 3.8, 9.4, 11.4, 16.0, 20.1, 22.8];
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
        path.join(SCRATCH_DIR, `qa_v1_${i + 1}.png`)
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
  buildClipsAndComposite(plates);
  generateQaStills();

  const stat = fs.statSync(OUT_VIDEO);
  console.log(`DONE! Output: ${OUT_VIDEO} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
