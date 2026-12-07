import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { launchHeadlessSession, sleep, waitForHttp } from './cdp-helper.mjs';

const APP_DIR = 'C:\\Users\\ADVAN\\Downloads\\kerja\\kadra-studio-os';
const OUT_ROOT =
  'C:\\Users\\ADVAN\\.gemini\\antigravity\\brain\\41eb18f8-2f95-4df6-86e0-6920eeb4cd2d\\scratch\\promo_footage';
const PREVIEW_PORT = 4175;
const CDP_PORT = 9335;
const VIEW_W = 1440;
const VIEW_H = 900;

async function evalJs(cdp, expr) {
  const res = await cdp.send('Runtime.evaluate', {
    expression: `(() => { ${expr} })()`,
    returnByValue: true,
    awaitPromise: true
  });
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.text || JSON.stringify(res.exceptionDetails));
  }
  return res.result?.value;
}

async function getBox(cdp, selectorOrText, byText = false) {
  return evalJs(
    cdp,
    byText
      ? `
        const btns = [...document.querySelectorAll('button, a')];
        const el = btns.find((b) => b.offsetParent && b.textContent.includes(${JSON.stringify(selectorOrText)}));
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      `
      : `
        const el = document.querySelector(${JSON.stringify(selectorOrText)});
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
      `
  );
}

async function mouseMove(cdp, x, y, buttons = 0) {
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, buttons });
}

async function mouseClick(cdp, x, y) {
  await mouseMove(cdp, x, y);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
  await sleep(40);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
}

async function saveShot(cdp, outPath) {
  for (let attempt = 0; attempt < 12; attempt += 1) {
    try {
      const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 94 });
      fs.writeFileSync(outPath, Buffer.from(data, 'base64'));
      return;
    } catch (err) {
      if (attempt < 11 && String(err.message).includes('Not attached')) {
        await sleep(60);
        continue;
      }
      throw err;
    }
  }
}

async function captureSpan(cdp, dir, count, intervalMs, startIdx = 0) {
  fs.mkdirSync(dir, { recursive: true });
  for (let i = 0; i < count; i += 1) {
    const t0 = Date.now();
    await saveShot(cdp, path.join(dir, `f_${String(startIdx + i).padStart(4, '0')}.jpg`));
    const elapsed = Date.now() - t0;
    if (elapsed < intervalMs) await sleep(intervalMs - elapsed);
  }
  return startIdx + count;
}

async function run() {
  fs.rmSync(OUT_ROOT, { recursive: true, force: true });
  fs.mkdirSync(OUT_ROOT, { recursive: true });

  const viteProc = spawn(
    process.execPath,
    [path.join(APP_DIR, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(PREVIEW_PORT), '--host', '127.0.0.1'],
    { cwd: APP_DIR, stdio: 'ignore' }
  );

  let session = null;
  try {
    await waitForHttp(`http://127.0.0.1:${PREVIEW_PORT}/`);
    session = await launchHeadlessSession({ port: CDP_PORT, width: VIEW_W, height: VIEW_H });
    const { cdp } = session;

    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        localStorage.setItem('kandra_studio_personal_config_v4', JSON.stringify({
          countdownSec: 4,
          lockHoldMs: 1200,
          maxFrames: 6,
          printLayout: 'xp-viewer',
          mirrorCamera: true,
          soundEnabled: false,
          isMuted: true
        }));
      `
    });

    const meta = { viewW: VIEW_W, viewH: VIEW_H, clips: {}, anchors: {} };
    const norm = (box) => (box ? { nx: box.x / VIEW_W, ny: box.y / VIEW_H } : null);

    // === CLIP 1: Boot Splash -> Desktop + Tentang_Kandra -> Launch Click ===
    console.log('Recording Clip 1: boot_desktop...');
    const c1Dir = path.join(OUT_ROOT, 'c1_boot');
    fs.mkdirSync(c1Dir, { recursive: true });
    await cdp.send('Page.navigate', { url: `http://127.0.0.1:${PREVIEW_PORT}/` });
    await sleep(320);
    let idx = await captureSpan(cdp, c1Dir, 30, 58, 0);
    await sleep(300);
    const launchBtn = await getBox(cdp, 'Buka Kandra Photobooth Sekarang', true);
    meta.anchors.launchBtn = norm(launchBtn);
    meta.clips.c1_boot = idx;

    if (launchBtn) await mouseClick(cdp, launchBtn.x, launchBtn.y);
    await sleep(420);
    const demoBtn = await getBox(cdp, 'Demo Cam', true);
    meta.anchors.demoBtn = norm(demoBtn);
    if (demoBtn) await mouseClick(cdp, demoBtn.x, demoBtn.y);
    await sleep(320);

    // === CLIP 2: Freeform Mode (3 Angled Trapezoid Frames + Filter Cycling) ===
    console.log('Recording Clip 2: freeform_frames...');
    const c2Dir = path.join(OUT_ROOT, 'c2_freeform');
    fs.mkdirSync(c2Dir, { recursive: true });
    const stageBox = await evalJs(
      cdp,
      `const r = document.querySelector('#stageCanvas').getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height };`
    );
    meta.anchors.stageRect = {
      nx: stageBox.x / VIEW_W,
      ny: stageBox.y / VIEW_H,
      nw: stageBox.w / VIEW_W,
      nh: stageBox.h / VIEW_H
    };

    const dragFrame = async (x0r, y0r, x1r, y1r, wheelDelta, dir, startI) => {
      const sx = stageBox.x + stageBox.w * x0r;
      const sy = stageBox.y + stageBox.h * y0r;
      const ex = stageBox.x + stageBox.w * x1r;
      const ey = stageBox.y + stageBox.h * y1r;
      let fIdx = startI;
      await mouseMove(cdp, sx, sy);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: sx, y: sy, button: 'left', clickCount: 1 });
      const steps = 5;
      for (let s = 1; s <= steps; s += 1) {
        const cx = sx + ((ex - sx) * s) / steps;
        const cy = sy + ((ey - sy) * s) / steps;
        await mouseMove(cdp, cx, cy, 1);
        await saveShot(cdp, path.join(dir, `f_${String(fIdx++).padStart(4, '0')}.jpg`));
        await sleep(30);
      }
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: ex, y: ey, button: 'left', clickCount: 1 });
      if (wheelDelta !== 0) {
        await cdp.send('Input.dispatchMouseEvent', {
          type: 'mouseWheel',
          x: (sx + ex) / 2,
          y: (sy + ey) / 2,
          deltaX: 0,
          deltaY: wheelDelta
        });
        await sleep(40);
      }
      await saveShot(cdp, path.join(dir, `f_${String(fIdx++).padStart(4, '0')}.jpg`));
      const lockBtn = await getBox(cdp, 'Kunci [L]', true);
      if (lockBtn) {
        await mouseClick(cdp, lockBtn.x, lockBtn.y);
      } else {
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'l', code: 'KeyL' });
        await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'l', code: 'KeyL' });
      }
      await sleep(75);
      await saveShot(cdp, path.join(dir, `f_${String(fIdx++).padStart(4, '0')}.jpg`));
      return fIdx;
    };

    idx = await captureSpan(cdp, c2Dir, 5, 50, 0);
    idx = await dragFrame(0.12, 0.14, 0.42, 0.56, -260, c2Dir, idx);
    for (let k = 0; k < 4; k += 1) {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'f', code: 'KeyF' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'f', code: 'KeyF' });
      await sleep(35);
    }
    idx = await dragFrame(0.56, 0.13, 0.87, 0.52, 240, c2Dir, idx);
    for (let k = 0; k < 5; k += 1) {
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'f', code: 'KeyF' });
      await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'f', code: 'KeyF' });
      await sleep(35);
    }
    idx = await dragFrame(0.32, 0.46, 0.66, 0.86, -180, c2Dir, idx);
    idx = await captureSpan(cdp, c2Dir, 8, 55, idx);
    meta.clips.c2_freeform = idx;

    const resetBtn = await getBox(cdp, 'Reset', true);
    if (resetBtn) await mouseClick(cdp, resetBtn.x, resetBtn.y);
    await sleep(160);

    // === CLIP 3: 20 Visual Frame Picker Modal ===
    console.log('Recording Clip 3: frame_picker...');
    const c3Dir = path.join(OUT_ROOT, 'c3_picker');
    fs.mkdirSync(c3Dir, { recursive: true });
    const pickerBtn = await getBox(cdp, '#btnOpenFramePickerTop');
    meta.anchors.pickerBtn = norm(pickerBtn);
    idx = await captureSpan(cdp, c3Dir, 5, 50, 0);
    if (pickerBtn) await mouseClick(cdp, pickerBtn.x, pickerBtn.y);
    await sleep(220);
    idx = await captureSpan(cdp, c3Dir, 7, 55, idx);

    for (let s = 0; s < 10; s += 1) {
      await evalJs(
        cdp,
        `const g = document.querySelector('#framePickerModal .overflow-y-auto'); if (g) g.scrollTop += 68;`
      );
      await saveShot(cdp, path.join(c3Dir, `f_${String(idx++).padStart(4, '0')}.jpg`));
      await sleep(50);
    }
    idx = await captureSpan(cdp, c3Dir, 5, 55, idx);
    meta.clips.c3_picker = idx;

    const closePickerBtn = await getBox(cdp, '#framePickerModal .xp-ctrl-close');
    if (closePickerBtn) await mouseClick(cdp, closePickerBtn.x, closePickerBtn.y);
    await sleep(150);

    // === CLIP 4: Clean Strip 4-Cut (2x2) + 4 Poses Countdown -> Result Modal ===
    console.log('Recording Clip 4: strip_4cut...');
    const c4Dir = path.join(OUT_ROOT, 'c4_strip');
    fs.mkdirSync(c4Dir, { recursive: true });

    const modeSelectBox = await getBox(cdp, '#hudBoothModeSelect');
    meta.anchors.modeSelect = norm(modeSelectBox);
    await evalJs(
      cdp,
      `const sel = document.querySelector('#hudBoothModeSelect');
       const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
       setter.call(sel, 'strip');
       sel.dispatchEvent(new Event('change', { bubbles: true }));`
    );
    await sleep(220);
    await evalJs(
      cdp,
      `const sel = document.querySelector('#hudStripGridSelect');
       if (sel) {
         const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
         setter.call(sel, '2x2');
         sel.dispatchEvent(new Event('change', { bubbles: true }));
       }`
    );
    await sleep(200);
    const pickerBtnStrip = await getBox(cdp, '#btnOpenFramePickerTop');
    if (pickerBtnStrip) await mouseClick(cdp, pickerBtnStrip.x, pickerBtnStrip.y);
    await sleep(180);
    const airmailCard = await getBox(cdp, 'Prangko Pos Airmail', true);
    if (airmailCard) await mouseClick(cdp, airmailCard.x, airmailCard.y);
    await sleep(200);

    const shootBtn = await getBox(cdp, 'Mulai Foto Strip [Space]', true);
    meta.anchors.shootStripBtn = norm(shootBtn);
    idx = await captureSpan(cdp, c4Dir, 10, 55, 0);

    if (shootBtn) await mouseClick(cdp, shootBtn.x, shootBtn.y);
    const stripStart = Date.now();
    while (Date.now() - stripStart < 22000) {
      await saveShot(cdp, path.join(c4Dir, `f_${String(idx++).padStart(4, '0')}.jpg`));
      const modalUp = await evalJs(cdp, `return Boolean(document.querySelector('#resultModal'));`);
      if (modalUp) break;
      await sleep(95);
    }
    idx = await captureSpan(cdp, c4Dir, 8, 60, idx);
    meta.clips.c4_strip = idx;

    // === CLIP 5: Sticker Studio + Final Exported 4-Cut Photo Strip ===
    console.log('Recording Clip 5: sticker_result...');
    const c5Dir = path.join(OUT_ROOT, 'c5_sticker');
    fs.mkdirSync(c5Dir, { recursive: true });
    idx = await captureSpan(cdp, c5Dir, 6, 55, 0);

    const stickerOpenBtn = await getBox(cdp, 'Hias Stiker', true);
    meta.anchors.stickerOpenBtn = norm(stickerOpenBtn);
    if (stickerOpenBtn) await mouseClick(cdp, stickerOpenBtn.x, stickerOpenBtn.y);
    await sleep(260);
    idx = await captureSpan(cdp, c5Dir, 7, 55, idx);

    const bowBtn = await getBox(cdp, '.se-st-btn[data-st-id="bow-pink"]');
    if (bowBtn) await mouseClick(cdp, bowBtn.x, bowBtn.y);
    await sleep(120);
    const seBox = await getBox(cdp, '#sePreviewCanvas');
    if (seBox) {
      const cx0 = seBox.x;
      const cy0 = seBox.y;
      const tx1 = cx0 - seBox.w * 0.36;
      const ty1 = cy0 - seBox.h * 0.36;
      await mouseMove(cdp, cx0, cy0);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx0, y: cy0, button: 'left', clickCount: 1 });
      for (let s = 1; s <= 4; s += 1) {
        await mouseMove(cdp, cx0 + ((tx1 - cx0) * s) / 4, cy0 + ((ty1 - cy0) * s) / 4, 1);
        await saveShot(cdp, path.join(c5Dir, `f_${String(idx++).padStart(4, '0')}.jpg`));
        await sleep(30);
      }
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: tx1, y: ty1, button: 'left', clickCount: 1 });
    }
    await sleep(100);
    idx = await captureSpan(cdp, c5Dir, 4, 50, idx);

    const y2kTab = await getBox(cdp, '.se-cat-btn[data-cat="y2k"]');
    if (y2kTab) await mouseClick(cdp, y2kTab.x, y2kTab.y);
    await sleep(120);
    const starBtn = await getBox(cdp, '.se-st-btn[data-st-id="y2k-star-w"]');
    if (starBtn) await mouseClick(cdp, starBtn.x, starBtn.y);
    await sleep(120);
    if (seBox) {
      const cx0 = seBox.x;
      const cy0 = seBox.y;
      const tx2 = cx0 + seBox.w * 0.37;
      const ty2 = cy0 - seBox.h * 0.34;
      await mouseMove(cdp, cx0, cy0);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx0, y: cy0, button: 'left', clickCount: 1 });
      for (let s = 1; s <= 4; s += 1) {
        await mouseMove(cdp, cx0 + ((tx2 - cx0) * s) / 4, cy0 + ((ty2 - cy0) * s) / 4, 1);
        await saveShot(cdp, path.join(c5Dir, `f_${String(idx++).padStart(4, '0')}.jpg`));
        await sleep(30);
      }
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: tx2, y: ty2, button: 'left', clickCount: 1 });
    }
    await sleep(100);
    idx = await captureSpan(cdp, c5Dir, 4, 50, idx);

    const applyBtn = await getBox(cdp, '#btnSeApply');
    meta.anchors.stickerApplyBtn = norm(applyBtn);
    if (applyBtn) await mouseClick(cdp, applyBtn.x, applyBtn.y);
    await sleep(260);
    idx = await captureSpan(cdp, c5Dir, 9, 60, idx);
    meta.clips.c5_sticker = idx;

    const stripDataUrl = await evalJs(
      cdp,
      `const img = document.querySelector('#resultModal .result-preview-stage img'); return img ? img.src : null;`
    );
    if (stripDataUrl && stripDataUrl.startsWith('data:image/')) {
      const b64 = stripDataUrl.split(',')[1];
      fs.writeFileSync(path.join(OUT_ROOT, 'final_strip.png'), Buffer.from(b64, 'base64'));
      console.log('Saved crisp final_strip.png');
    }

    const closeResBtn = await getBox(cdp, '#resultModal .xp-ctrl-close');
    if (closeResBtn) await mouseClick(cdp, closeResBtn.x, closeResBtn.y);
    await sleep(150);

    // === CLIP 6: LDR Foto Bareng Split-Cam ===
    console.log('Recording Clip 6: ldr_multicam...');
    const c6Dir = path.join(OUT_ROOT, 'c6_ldr');
    fs.mkdirSync(c6Dir, { recursive: true });
    await evalJs(
      cdp,
      `const sel = document.querySelector('#hudBoothModeSelect');
       const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
       setter.call(sel, 'freeform');
       sel.dispatchEvent(new Event('change', { bubbles: true }));`
    );
    await sleep(150);
    const ldrOpenBtn = await getBox(cdp, 'LDR Bareng', true);
    meta.anchors.ldrOpenBtn = norm(ldrOpenBtn);
    if (ldrOpenBtn) await mouseClick(cdp, ldrOpenBtn.x, ldrOpenBtn.y);
    await sleep(220);
    idx = await captureSpan(cdp, c6Dir, 6, 55, 0);

    await evalJs(
      cdp,
      `const sel = document.querySelector('#ldrModal select');
       if (sel) {
         const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
         setter.call(sel, 'split-h');
         sel.dispatchEvent(new Event('change', { bubbles: true }));
       }`
    );
    await sleep(140);
    const solo2Btn = await getBox(cdp, 'Simulasi 2 Cam', true);
    if (solo2Btn) await mouseClick(cdp, solo2Btn.x, solo2Btn.y);
    await sleep(280);
    idx = await captureSpan(cdp, c6Dir, 6, 55, idx);

    const closeLdrBtn = await getBox(cdp, '#ldrModal .xp-ctrl-close');
    if (closeLdrBtn) await mouseClick(cdp, closeLdrBtn.x, closeLdrBtn.y);
    await sleep(200);
    idx = await captureSpan(cdp, c6Dir, 12, 60, idx);
    meta.clips.c6_ldr = idx;

    fs.writeFileSync(path.join(OUT_ROOT, 'meta.json'), JSON.stringify(meta, null, 2));
    console.log('All website clips captured cleanly:', meta.clips);
  } finally {
    if (session?.cdp) session.cdp.close();
    if (session?.proc) session.proc.kill();
    viteProc.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
