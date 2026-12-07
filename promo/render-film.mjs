import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync, spawnSync } from 'node:child_process';
import { launchHeadlessSession } from './cdp-helper.mjs';

const PROMO_DIR = 'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os\\promo';
const FOOTAGE_DIR =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\promo_footage';
const RENDER_SCRATCH =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\promo_render';

const MODE = process.argv.includes('--full')
  ? 'full'
  : process.argv.includes('--bench')
    ? 'bench'
    : 'sheet';
const FPS = 60;
const SUBFRAMES = 2; // 2x subframe temporal blur (120fps -> tmix=frames=2 -> 60fps smooth motion)
const DURATION_S = 22.0;
const TOTAL_FRAMES = Math.round(DURATION_S * FPS); // 1320 frames
const CHUNK_OUTPUT_FRAMES = 165; // 8 chunks x 2.75s = 22s across 4 headless workers
const ASSET_PORT = 4180;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png'
};

function startAssetServer() {
  const srv = http.createServer((req, res) => {
    const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
    let targetPath = null;
    if (cleanUrl === '/' || cleanUrl === '/film.html') {
      targetPath = path.join(PROMO_DIR, 'film.html');
    } else if (cleanUrl.startsWith('/footage/')) {
      targetPath = path.join(FOOTAGE_DIR, cleanUrl.replace(/^\/footage\//, ''));
    }
    if (!targetPath || !fs.existsSync(targetPath) || fs.statSync(targetPath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(targetPath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(targetPath).pipe(res);
  });
  return new Promise((resolve) => srv.listen(ASSET_PORT, '127.0.0.1', () => resolve(srv)));
}

async function waitReady(cdp) {
  for (let i = 0; i < 120; i += 1) {
    const res = await cdp.send('Runtime.evaluate', {
      expression: 'Boolean(window.__FILM_READY__)',
      returnByValue: true
    });
    if (res.result?.value) return;
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error('Timeout waiting for window.__FILM_READY__');
}

async function renderFrameAt(cdp, t, outPath, format = 'jpeg') {
  await cdp.send('Runtime.evaluate', {
    expression: `window.seek(${t.toFixed(6)})`,
    returnByValue: true
  });
  const opts = format === 'jpeg' ? { format: 'jpeg', quality: 96 } : { format: 'png' };
  const { data } = await cdp.send('Page.captureScreenshot', opts);
  fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
}

async function runSheet(cdp) {
  const dir = path.join(RENDER_SCRATCH, 'sheet');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });

  const times = [
    0.15, 1.35, 2.35, 4.10,
    5.80, 6.65, 8.20, 10.95,
    12.15, 12.62, 14.30, 16.45,
    17.45, 18.40, 19.65, 21.30
  ];

  console.log(`Rendering ${times.length} beat contact-sheet stills...`);
  for (let i = 0; i < times.length; i += 1) {
    const p = path.join(dir, `b_${String(i + 1).padStart(2, '0')}.png`);
    await renderFrameAt(cdp, times[i], p, 'png');
  }

  const sheetOut = path.join(RENDER_SCRATCH, 'beat_sheet.jpg');
  const inputs = times.flatMap((_, i) => ['-i', path.join(dir, `b_${String(i + 1).padStart(2, '0')}.png`)]);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      ...inputs,
      '-filter_complex',
      'concat=n=16:v=1:a=0,scale=640:-1,tile=4x4',
      '-frames:v',
      '1',
      '-q:v',
      '3',
      sheetOut
    ],
    { stdio: 'inherit' }
  );
  console.log(`Contact sheet ready: ${sheetOut}`);
}

async function renderChunk(cdp, chunkIdx, fStart, fEnd) {
  const chunkDir = path.join(RENDER_SCRATCH, `chunk_${chunkIdx}`);
  fs.rmSync(chunkDir, { recursive: true, force: true });
  fs.mkdirSync(chunkDir, { recursive: true });

  let subSeq = 0;
  for (let f = fStart; f < fEnd; f += 1) {
    for (let s = 0; s < SUBFRAMES; s += 1) {
      const subT = f / FPS + (s - 0.5) / (FPS * SUBFRAMES);
      const fname = path.join(chunkDir, `s${String(subSeq++).padStart(5, '0')}.jpg`);
      await renderFrameAt(cdp, Math.max(0, subT), fname, 'jpeg');
    }
    if (f % 40 === 0) {
      console.log(`[chunk ${chunkIdx}] rendered frame ${f}/${TOTAL_FRAMES}`);
    }
  }

  const chunkMp4 = path.join(RENDER_SCRATCH, `chunk_${chunkIdx}.mp4`);
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-framerate',
      String(FPS * SUBFRAMES),
      '-i',
      path.join(chunkDir, 's%05d.jpg'),
      '-vf',
      "tmix=frames=2:weights='1 1',select='eq(mod(n\\,2)\\,1)',setpts=N/(60*TB),noise=alls=3:allf=t,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p",
      '-r',
      String(FPS),
      '-c:v',
      'libx264',
      '-preset',
      'medium',
      '-crf',
      '16',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-an',
      chunkMp4
    ],
    { stdio: 'inherit' }
  );

  // Clean JPG subframes right after encoding chunk so scratch stays compact
  fs.rmSync(chunkDir, { recursive: true, force: true });
  return chunkMp4;
}

async function runFull() {
  fs.mkdirSync(RENDER_SCRATCH, { recursive: true });
  const chunks = [];
  for (let f0 = 0, idx = 0; f0 < TOTAL_FRAMES; f0 += CHUNK_OUTPUT_FRAMES, idx += 1) {
    chunks.push({ idx, fStart: f0, fEnd: Math.min(TOTAL_FRAMES, f0 + CHUNK_OUTPUT_FRAMES) });
  }

  // Run 3 concurrent headless workers across the 6 chunks
  const chunkFiles = new Array(chunks.length);
  let nextIdx = 0;

  async function worker(workerId) {
    const port = 9341 + workerId;
    const sess = await launchHeadlessSession({ port, width: 1920, height: 1080 });
    try {
      await sess.cdp.send('Page.navigate', { url: `http://127.0.0.1:${ASSET_PORT}/film.html` });
      await waitReady(sess.cdp);
      while (true) {
        const myPos = nextIdx++;
        if (myPos >= chunks.length) break;
        const c = chunks[myPos];
        chunkFiles[c.idx] = await renderChunk(sess.cdp, c.idx, c.fStart, c.fEnd);
      }
    } finally {
      sess.cdp.close();
      sess.proc.kill();
    }
  }

  await Promise.all([worker(0), worker(1), worker(2), worker(3)]);

  const concatTxt = path.join(RENDER_SCRATCH, 'concat.txt');
  fs.writeFileSync(
    concatTxt,
    chunkFiles.map((f) => `file '${f.replace(/\\/g, '/')}'`).join('\n')
  );

  const finalOut = path.join(PROMO_DIR, 'KandraStudioXP_Promo_Silent.mp4');
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-v',
      'error',
      '-f',
      'concat',
      '-safe',
      '0',
      '-i',
      concatTxt,
      '-c',
      'copy',
      '-movflags',
      '+faststart',
      '-an',
      finalOut
    ],
    { stdio: 'inherit' }
  );

  // Clean intermediate mp4 chunks
  for (const cf of chunkFiles) {
    try { fs.rmSync(cf, { force: true }); } catch {}
  }

  console.log(`FINAL SILENT MASTER RENDERED: ${finalOut}`);
}

async function main() {
  fs.mkdirSync(RENDER_SCRATCH, { recursive: true });
  const srv = await startAssetServer();
  try {
    if (MODE === 'sheet') {
      const sess = await launchHeadlessSession({ port: 9340, width: 1920, height: 1080 });
      try {
        await sess.cdp.send('Page.navigate', { url: `http://127.0.0.1:${ASSET_PORT}/film.html` });
        await waitReady(sess.cdp);
        await runSheet(sess.cdp);
      } finally {
        sess.cdp.close();
        sess.proc.kill();
      }
    } else if (MODE === 'bench') {
      const sess = await launchHeadlessSession({ port: 9340, width: 1920, height: 1080 });
      try {
        await sess.cdp.send('Page.navigate', { url: `http://127.0.0.1:${ASSET_PORT}/film.html` });
        await waitReady(sess.cdp);
        const dir = path.join(RENDER_SCRATCH, 'bench');
        fs.mkdirSync(dir, { recursive: true });
        const t0 = Date.now();
        for (let i = 0; i < 20; i += 1) {
          await renderFrameAt(sess.cdp, i / 60, path.join(dir, `f${i}.jpg`), 'jpeg');
        }
        const dt = Date.now() - t0;
        console.log(`BENCH: 20 x 1080p JPEG subframes in ${dt}ms (${(dt / 20).toFixed(1)} ms/frame)`);
        fs.rmSync(dir, { recursive: true, force: true });
      } finally {
        sess.cdp.close();
        sess.proc.kill();
      }
    } else {
      await runFull();
    }
  } finally {
    srv.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
