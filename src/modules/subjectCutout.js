const TASKS_VISION_CDNS = [
  {
    mjs: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs',
    wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
  },
  {
    mjs: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs',
    wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  }
];

const MODEL_URLS = [
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter_landscape/float16/latest/selfie_segmenter_landscape.tflite',
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'
];

let segmenterSingletonPromise = null;

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(1e-6, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function parseHexRgb(hex = '#166534') {
  const clean = String(hex || '#166534').trim().replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) return { r: 22, g: 101, b: 52 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

export function computeMaskCoverage(alphaBytes) {
  if (!alphaBytes || alphaBytes.length === 0) return 0;
  let fg = 0;
  for (let i = 0; i < alphaBytes.length; i += 1) {
    if (alphaBytes[i] >= 128) fg += 1;
  }
  return fg / alphaBytes.length;
}

export function isMaskUsable(coverage) {
  return Number.isFinite(coverage) && coverage >= 0.03 && coverage <= 0.90;
}

/**
 * Deterministic local foreground saliency estimator centered around focusPoint.
 * Uses background border/corner luminance baseline + local spatial proximity.
 */
export function buildFallbackSaliencyMask(rgbaBytes, width, height, focusPoint = { cx: 0.5, cy: 0.5 }) {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  const out = new Uint8ClampedArray(w * h);
  if (!rgbaBytes || rgbaBytes.length < w * h * 4) return out;

  const fx = Math.max(0.1, Math.min(0.9, Number(focusPoint?.cx ?? 0.5)));
  const fy = Math.max(0.1, Math.min(0.9, Number(focusPoint?.cy ?? 0.5)));

  // Sample outer perimeter pixels as background color baseline
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  let bgCount = 0;
  for (let x = 0; x < w; x += 1) {
    for (const y of [0, h - 1]) {
      const idx = (y * w + x) * 4;
      bgR += rgbaBytes[idx];
      bgG += rgbaBytes[idx + 1];
      bgB += rgbaBytes[idx + 2];
      bgCount += 1;
    }
  }
  for (let y = 1; y < h - 1; y += 1) {
    for (const x of [0, w - 1]) {
      const idx = (y * w + x) * 4;
      bgR += rgbaBytes[idx];
      bgG += rgbaBytes[idx + 1];
      bgB += rgbaBytes[idx + 2];
      bgCount += 1;
    }
  }
  bgR /= Math.max(1, bgCount);
  bgG /= Math.max(1, bgCount);
  bgB /= Math.max(1, bgCount);

  const rx = w * 0.34;
  const ry = h * 0.38;
  const fPx = fx * w;
  const fPy = fy * h;

  for (let y = 0; y < h; y += 1) {
    for (let x = 0; x < w; x += 1) {
      const idx = (y * w + x) * 4;
      const dr = rgbaBytes[idx] - bgR;
      const dg = rgbaBytes[idx + 1] - bgG;
      const db = rgbaBytes[idx + 2] - bgB;
      const colorDiff = Math.sqrt(dr * dr + dg * dg + db * db) / 441.67;

      const nx = (x - fPx) / rx;
      const ny = (y - fPy) / ry;
      const distSq = nx * nx + ny * ny;
      const radialBias = Math.exp(-distSq * 1.15);

      // Edge energy from horizontal/vertical neighbor
      const rightIdx = (y * w + Math.min(w - 1, x + 1)) * 4;
      const downIdx = (Math.min(h - 1, y + 1) * w + x) * 4;
      const gx =
        Math.abs(rgbaBytes[idx] - rgbaBytes[rightIdx]) +
        Math.abs(rgbaBytes[idx + 1] - rgbaBytes[rightIdx + 1]) +
        Math.abs(rgbaBytes[idx + 2] - rgbaBytes[rightIdx + 2]);
      const gy =
        Math.abs(rgbaBytes[idx] - rgbaBytes[downIdx]) +
        Math.abs(rgbaBytes[idx + 1] - rgbaBytes[downIdx + 1]) +
        Math.abs(rgbaBytes[idx + 2] - rgbaBytes[downIdx + 2]);
      const edgeEnergy = Math.min(1, (gx + gy) / 380);

      const score = radialBias * 0.48 + colorDiff * 0.36 + edgeEnergy * 0.24;
      const alpha = Math.round(smoothstep(0.36, 0.56, score) * 255);
      out[y * w + x] = alpha;
    }
  }

  return out;
}

function getIsolatedImageSegmenter() {
  if (typeof document === 'undefined') return Promise.resolve(null);
  if (segmenterSingletonPromise) return segmenterSingletonPromise;

  segmenterSingletonPromise = new Promise((resolve) => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.setAttribute('tabindex', '-1');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;width:4px;height:4px;opacity:0.01;border:0;pointer-events:none;';

    let settled = false;
    const timeoutId = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      iframe.remove();
      resolve(null);
    }, 18000);

    const finish = (api) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeoutId);
      if (!api) iframe.remove();
      resolve(api);
    };

    iframe.onload = () => {
      try {
        const win = iframe.contentWindow;
        const doc = iframe.contentDocument;
        if (!win || !doc) return finish(null);
        win.__kandraReelSegCfg = { cdns: TASKS_VISION_CDNS, models: MODEL_URLS };
        win.__kandraReelSegResolve = finish;

        const script = doc.createElement('script');
        script.type = 'module';
        script.textContent = `
          (async () => {
            const { cdns, models } = window.__kandraReelSegCfg;
            for (const cdn of cdns) {
              try {
                const visionPkg = await import(cdn.mjs);
                const FilesetResolver = visionPkg.FilesetResolver || visionPkg.default?.FilesetResolver;
                const ImageSegmenter = visionPkg.ImageSegmenter || visionPkg.default?.ImageSegmenter;
                if (!FilesetResolver || !ImageSegmenter) continue;
                const vision = await FilesetResolver.forVisionTasks(cdn.wasm);
                for (const modelUrl of models) {
                  for (const delegate of ['GPU', 'CPU']) {
                    try {
                      const segmenter = await ImageSegmenter.createFromOptions(vision, {
                        baseOptions: { modelAssetPath: modelUrl, delegate },
                        runningMode: 'IMAGE',
                        outputCategoryMask: false,
                        outputConfidenceMasks: true
                      });
                      const labels = typeof segmenter.getLabels === 'function' ? segmenter.getLabels() || [] : [];
                      window.__kandraReelSegResolve({ segmenter, labels });
                      return;
                    } catch {}
                  }
                }
              } catch {}
            }
            window.__kandraReelSegResolve(null);
          })();
        `;
        doc.head.appendChild(script);
      } catch {
        finish(null);
      }
    };

    iframe.srcdoc = '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>';
    document.body.appendChild(iframe);
  });

  return segmenterSingletonPromise;
}

async function runAiPersonMask(sourceCanvas, workW, workH) {
  const api = await getIsolatedImageSegmenter();
  if (!api?.segmenter) return null;

  try {
    const tmp = document.createElement('canvas');
    tmp.width = workW;
    tmp.height = workH;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(sourceCanvas, 0, 0, workW, workH);

    const res = api.segmenter.segment(tmp);
    const masks = res?.confidenceMasks;
    if (!masks || masks.length === 0) return null;

    const personIdx = Array.isArray(api.labels)
      ? Math.max(0, api.labels.findIndex((l) => /person|foreground|human/i.test(String(l))))
      : 0;
    const maskObj = masks[personIdx] || masks[0];
    const floats = maskObj.getAsFloat32Array();
    const out = new Uint8ClampedArray(workW * workH);
    const invert = masks.length === 1 && Array.isArray(api.labels) && /background/i.test(String(api.labels[0] || ''));

    for (let i = 0; i < out.length && i < floats.length; i += 1) {
      const conf = invert ? 1 - floats[i] : floats[i];
      out[i] = Math.round(smoothstep(0.36, 0.68, conf) * 255);
    }

    if (typeof res.close === 'function') res.close();
    const coverage = computeMaskCoverage(out);
    return isMaskUsable(coverage) ? out : null;
  } catch {
    return null;
  }
}

function buildCutoutCanvasesFromMask(sourceCanvas, maskBytes, workW, workH, accentColor) {
  const rgb = parseHexRgb(accentColor);

  const work = document.createElement('canvas');
  work.width = workW;
  work.height = workH;
  const wctx = work.getContext('2d');
  wctx.drawImage(sourceCanvas, 0, 0, workW, workH);
  const srcImg = wctx.getImageData(0, 0, workW, workH);
  const sData = srcImg.data;

  const bwGlowCanvas = document.createElement('canvas');
  bwGlowCanvas.width = workW;
  bwGlowCanvas.height = workH;
  const bwCtx = bwGlowCanvas.getContext('2d');
  const bwImg = bwCtx.createImageData(workW, workH);

  const duotoneCanvas = document.createElement('canvas');
  duotoneCanvas.width = workW;
  duotoneCanvas.height = workH;
  const duoCtx = duotoneCanvas.getContext('2d');
  const duoImg = duoCtx.createImageData(workW, workH);

  const solidSilhouetteCanvas = document.createElement('canvas');
  solidSilhouetteCanvas.width = workW;
  solidSilhouetteCanvas.height = workH;
  const solCtx = solidSilhouetteCanvas.getContext('2d');
  const solImg = solCtx.createImageData(workW, workH);

  for (let i = 0; i < maskBytes.length; i += 1) {
    const a = maskBytes[i];
    const p = i * 4;
    const lum = (0.299 * sData[p] + 0.587 * sData[p + 1] + 0.114 * sData[p + 2]) / 255;

    // 1. Crisp bright white core silhouette for bw-bloom
    bwImg.data[p] = 255;
    bwImg.data[p + 1] = 255;
    bwImg.data[p + 2] = 255;
    bwImg.data[p + 3] = a >= 112 ? 255 : Math.round(a * 0.65);

    // 2. Hard-edged duotone subject cutout (deep tone -> warm cream highlight)
    const duoTone = Math.max(0, Math.min(1, lum * 1.15));
    duoImg.data[p] = Math.round(rgb.r * (1 - duoTone * 0.42) + 243 * duoTone * 0.42);
    duoImg.data[p + 1] = Math.round(rgb.g * (1 - duoTone * 0.42) + 239 * duoTone * 0.42);
    duoImg.data[p + 2] = Math.round(rgb.b * (1 - duoTone * 0.42) + 226 * duoTone * 0.42);
    duoImg.data[p + 3] = a >= 122 ? 255 : 0;

    // 3. Hard-edged flat solid silhouette for paper-cutout pre-reveal
    solImg.data[p] = rgb.r;
    solImg.data[p + 1] = rgb.g;
    solImg.data[p + 2] = rgb.b;
    solImg.data[p + 3] = a >= 126 ? 255 : 0;
  }

  bwCtx.putImageData(bwImg, 0, 0);
  duoCtx.putImageData(duoImg, 0, 0);
  solCtx.putImageData(solImg, 0, 0);

  return { bwGlowCanvas, duotoneCanvas, solidSilhouetteCanvas };
}

export async function createSubjectCutoutAssets(
  sourceCanvas,
  { accentColor = '#166534', focusPoint = { cx: 0.5, cy: 0.5 }, useAi = true } = {}
) {
  const sw = Math.max(1, sourceCanvas?.width || 480);
  const sh = Math.max(1, sourceCanvas?.height || 320);
  const maxSide = 360;
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const workW = Math.max(48, Math.round(sw * scale));
  const workH = Math.max(48, Math.round(sh * scale));

  let maskSource = 'fallback';
  let maskBytes = null;

  if (useAi) {
    maskBytes = await runAiPersonMask(sourceCanvas, workW, workH);
    if (maskBytes) maskSource = 'ai';
  }

  if (!maskBytes) {
    const tmp = document.createElement('canvas');
    tmp.width = workW;
    tmp.height = workH;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(sourceCanvas, 0, 0, workW, workH);
    const rgba = tctx.getImageData(0, 0, workW, workH).data;
    maskBytes = buildFallbackSaliencyMask(rgba, workW, workH, focusPoint);
  }

  const canvases = buildCutoutCanvasesFromMask(sourceCanvas, maskBytes, workW, workH, accentColor);
  return {
    maskSource,
    ...canvases
  };
}
