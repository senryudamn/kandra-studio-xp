import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { launchHeadlessSession } from './cdp-helper.mjs';

const SRC_VIDEO =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\.user_uploaded\\media_1796622230512_aac5d3df.mp4';
const SCRATCH_DIR =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\reel_edit';
const OUT_VIDEO =
  'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo\\KandraStudioXP_Promo_Reels_Silent.mp4';

// Exact beats matched to the observed storyboard contact sheets (0s -> 152.88s)
// Warm, indie-poetic copy paired for "Dunia Yang Nanti" / "Komang" — Raim Laode
const CAPTION_BEATS = [
  {
    id: 'beat01',
    t0: 0.35,
    t1: 5.5,
    eyebrow: 'KANDRA STUDIO XP',
    lines: ['Beberapa momen layak', 'disimpan *lebih lama.*']
  },
  {
    id: 'beat02',
    t0: 6.2,
    t1: 26.2,
    eyebrow: '01 · LANGSUNG DI BROWSER',
    lines: ['Cuma modal kamera laptop,', 'bikin kenangan *versi kamu sendiri.*']
  },
  {
    id: 'beat03',
    t0: 27.2,
    t1: 48.2,
    eyebrow: '02 · GESTUR TANGAN',
    lines: ['Bentuk bingkai pakai dua tangan,', 'tahan sebentar — *lalu abadikan.*']
  },
  {
    id: 'beat04',
    t0: 49.0,
    t1: 80.2,
    eyebrow: '03 · 18 FILTER RETRO',
    lines: ['Pilih warna yang paling *bercerita,*', 'dari klasik hingga koran lama.']
  },
  {
    id: 'beat05',
    t0: 81.2,
    t1: 95.4,
    eyebrow: '04 · 24 DESAIN BINGKAI',
    lines: ['Dua puluh empat bingkai siap pakai,', 'sesuaikan dengan *cerita hari ini.*']
  },
  {
    id: 'beat06',
    t0: 96.2,
    t1: 101.6,
    eyebrow: '',
    lines: ['Satu layar kecil,', '*banyak rasa di dalamnya.*']
  },
  {
    id: 'beat07',
    t0: 102.4,
    t1: 116.2,
    eyebrow: '05 · FOTO BARENG LDR',
    lines: ['Jarak boleh terpisah,', 'tapi tetap bisa *satu frame bareng.*']
  },
  {
    id: 'beat08',
    t0: 117.0,
    t1: 128.4,
    eyebrow: '06 · SIMPAN & SCAN QR',
    lines: ['Simpan resolusi penuh,', 'atau *scan QR* langsung ke HP.']
  },
  {
    id: 'beat09',
    t0: 129.2,
    t1: 147.6,
    eyebrow: 'PRIVASI 100% LOKAL',
    lines: ['Semua diproses di perangkatmu.', 'Ringan, aman, *gratis dicoba.*']
  },
  {
    id: 'beat10',
    t0: 148.2,
    t1: 152.88,
    y: 980,
    centered: true,
    eyebrow: 'COBA LANGSUNG DI BROWSER',
    lines: ['*kandra-studio-xp.pages.dev*', 'gratis · tanpa instal · langsung di webcam']
  }
];

function escapeHtml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

function formatLineHtml(line) {
  const escaped = escapeHtml(line);
  return escaped.replace(/\*([^*]+)\*/g, '<em>$1</em>');
}

function buildOverlayPageHtml({ mode, eyebrow = '', lines = [], centered = false }) {
  const baseCss = `
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1080px;
      height: ${mode === 'scrim' ? 1920 : 300}px;
      background: transparent !important;
      overflow: hidden;
      -webkit-font-smoothing: antialiased;
    }
  `;

  if (mode === 'scrim') {
    return `<!doctype html><html><head><meta charset="utf-8"><style>
      ${baseCss}
      .top-scrim {
        position: absolute;
        top: 0; left: 0; right: 0;
        height: 460px;
        background: linear-gradient(180deg, rgba(10, 12, 18, 0.78) 0%, rgba(10, 12, 18, 0.45) 56%, rgba(10, 12, 18, 0) 100%);
      }
      .bottom-scrim {
        position: absolute;
        left: 0; right: 0; bottom: 0;
        height: 420px;
        background: linear-gradient(0deg, rgba(10, 12, 18, 0.76) 0%, rgba(10, 12, 18, 0.36) 58%, rgba(10, 12, 18, 0) 100%);
      }
      .brand-footer {
        position: absolute;
        left: 64px;
        right: 64px;
        bottom: 335px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-family: "Consolas", "Courier New", monospace;
        font-size: 20px;
        letter-spacing: 0.08em;
        color: rgba(250, 246, 238, 0.86);
        text-shadow: 0 2px 10px rgba(0, 0, 0, 0.92);
      }
      .brand-footer .accent-dot {
        display: inline-block;
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #F4C451;
        margin-right: 10px;
        vertical-align: middle;
      }
    </style></head><body>
      <div class="top-scrim"></div>
      <div class="bottom-scrim"></div>
      <div class="brand-footer">
        <span><span class="accent-dot"></span>KANDRA STUDIO XP</span>
        <span>@IMAM_MAAJIID</span>
      </div>
    </body></html>`;
  }

  return `<!doctype html><html><head><meta charset="utf-8"><style>
    ${baseCss}
    .wrap {
      width: 1080px;
      height: 300px;
      padding: ${centered ? '28px 64px' : '12px 64px 0 64px'};
      display: flex;
      flex-direction: column;
      align-items: ${centered ? 'center' : 'flex-start'};
      text-align: ${centered ? 'center' : 'left'};
      gap: 10px;
      ${centered ? 'background: radial-gradient(ellipse 68% 46% at 50% 50%, rgba(10,14,22,0.48) 0%, rgba(10,14,22,0.18) 44%, transparent 72%);' : ''}
    }
    .eyebrow {
      font-family: "Consolas", monospace;
      font-weight: 700;
      font-size: 19px;
      letter-spacing: 0.16em;
      color: rgba(244, 196, 81, 0.96);
      text-shadow: 0 2px 12px rgba(0, 0, 0, 0.95);
      ${centered ? 'border-bottom: 2px solid rgba(244, 196, 81, 0.7); padding-bottom: 6px;' : 'border-left: 3px solid #F4C451; padding-left: 11px;'}
      line-height: 1.15;
    }
    .copy {
      font-family: "Segoe UI", "Calibri", sans-serif;
      font-weight: 600;
      font-size: ${centered ? '44px' : '41px'};
      line-height: 1.22;
      letter-spacing: -0.02em;
      color: #FAF6EE;
      text-shadow: 0 3px 18px rgba(0, 0, 0, 0.95), 0 1px 4px rgba(0, 0, 0, 0.9);
    }
    .copy em {
      font-family: "Georgia", "Times New Roman", serif;
      font-style: italic;
      font-weight: 700;
      color: #F4C451;
      letter-spacing: -0.01em;
    }
    .copy .line + .line {
      margin-top: 3px;
    }
  </style></head><body>
    <div class="wrap">
      ${eyebrow ? `<div class="eyebrow">${escapeHtml(eyebrow)}</div>` : ''}
      <div class="copy">
        ${lines.map((ln) => `<div class="line">${formatLineHtml(ln)}</div>`).join('')}
      </div>
    </div>
  </body></html>`;
}

async function renderTransparentPlates() {
  fs.rmSync(SCRATCH_DIR, { recursive: true, force: true });
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });

  const session = await launchHeadlessSession({ port: 9339, width: 1080, height: 1920 });
  const { cdp, proc } = session;
  const plates = {};

  try {
    // Enable transparent viewport background for RGBA PNG screenshots
    await cdp.send('Emulation.setDefaultBackgroundColorOverride', {
      color: { r: 0, g: 0, b: 0, a: 0 }
    });

    const renderPlate = async (name, width, height, html) => {
      await cdp.send('Emulation.setDeviceMetricsOverride', {
        width,
        height,
        deviceScaleFactor: 1,
        mobile: false
      });
      await cdp.send('Page.setDocumentContent', {
        frameId: (await cdp.send('Page.getFrameTree')).frameTree.frame.id,
        html
      });
      await cdp.send('Runtime.evaluate', { expression: 'document.fonts.ready' });
      const { data } = await cdp.send('Page.captureScreenshot', {
        format: 'png',
        omitBackground: true
      });
      const outPath = path.join(SCRATCH_DIR, `${name}.png`);
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      return outPath;
    };

    plates.scrim = await renderPlate('scrim', 1080, 1920, buildOverlayPageHtml({ mode: 'scrim' }));
    for (const beat of CAPTION_BEATS) {
      plates[beat.id] = await renderPlate(
        beat.id,
        1080,
        300,
        buildOverlayPageHtml({
          mode: 'beat',
          eyebrow: beat.eyebrow,
          lines: beat.lines,
          centered: Boolean(beat.centered)
        })
      );
    }
  } finally {
    cdp.close();
    proc.kill();
  }

  return plates;
}

function runFfmpegComposite(plates) {
  const args = ['-y', '-v', 'warning', '-i', SRC_VIDEO, '-loop', '1', '-framerate', '30', '-t', '153', '-i', plates.scrim];

  for (const beat of CAPTION_BEATS) {
    const dur = (beat.t1 - beat.t0).toFixed(3);
    args.push('-loop', '1', '-framerate', '30', '-t', dur, '-i', plates[beat.id]);
  }

  const filterParts = [
    // Normalize VFR portrait clip to smooth 1080x1920 30fps + gentle warm indie film grade
    `[0:v]fps=30,scale=1080:1920:flags=lanczos,eq=contrast=1.03:saturation=1.04:brightness=0.008,colorbalance=rs=0.015:gs=0.004:bs=-0.015,vignette=angle=PI/6:eval=init,format=rgba[bg]`,
    `[bg][1:v]overlay=0:0:shortest=1[v0]`
  ];

  let prev = 'v0';
  CAPTION_BEATS.forEach((beat, idx) => {
    const inputIdx = idx + 2;
    const dur = (beat.t1 - beat.t0).toFixed(3);
    const fadeOutSt = Math.max(0.4, beat.t1 - beat.t0 - 0.26).toFixed(3);
    const cLabel = `c${idx}`;
    const outLabel = idx === CAPTION_BEATS.length - 1 ? 'vfinal' : `v${idx + 1}`;
    const baseY = beat.y ?? 140;
    filterParts.push(
      `[${inputIdx}:v]format=rgba,fade=t=in:st=0:d=0.34:alpha=1,fade=t=out:st=${fadeOutSt}:d=0.26:alpha=1,setpts=PTS+${beat.t0.toFixed(3)}/TB[${cLabel}]`
    );
    filterParts.push(
      `[${prev}][${cLabel}]overlay=x=0:y='${baseY}+22*pow(1-min(1,max(0,(t-${beat.t0.toFixed(3)})/0.44)),3)':enable='between(t,${beat.t0.toFixed(3)},${beat.t1.toFixed(3)})':eof_action=pass[${outLabel}]`
    );
    prev = outLabel;
  });

  filterParts.push(`[vfinal]format=yuv420p[outv]`);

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
    '21',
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

  console.log('Compositing 1080x1920 silent promotional reel with eased editorial captions...');
  execFileSync('ffmpeg', args, { stdio: 'inherit' });
}

function generateVerificationArtifacts() {
  const sheetOut = path.join(SCRATCH_DIR, 'reel_edited_sheet.jpg');
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-i',
      OUT_VIDEO,
      '-vf',
      'fps=1/13,scale=260:-1,tile=4x3',
      '-frames:v',
      '1',
      sheetOut
    ],
    { stdio: 'inherit' }
  );

  const sampleTimes = [2.2, 34.5, 85.0, 108.0, 150.5];
  sampleTimes.forEach((sec, i) => {
    const pngPath = path.join(SCRATCH_DIR, `check_beat_${i + 1}.png`);
    execFileSync(
      'ffmpeg',
      ['-y', '-v', 'error', '-ss', String(sec), '-i', OUT_VIDEO, '-frames:v', '1', pngPath],
      { stdio: 'inherit' }
    );
  });
  console.log('Verification contact sheet & still frames ready in:', SCRATCH_DIR);
}

async function main() {
  const plates = await renderTransparentPlates();
  console.log(`Rendered ${Object.keys(plates).length} transparent editorial caption plates.`);
  runFfmpegComposite(plates);
  generateVerificationArtifacts();
  const stat = fs.statSync(OUT_VIDEO);
  console.log(`DONE! Output: ${OUT_VIDEO} (${(stat.size / (1024 * 1024)).toFixed(2)} MB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
