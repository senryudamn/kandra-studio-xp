import { drawCover } from './filters.js';

const TASKS_VISION_CDNS = [
  {
    mjs: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/vision_bundle.mjs',
    wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.18/wasm'
  },
  {
    mjs: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs',
    wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
  },
  {
    mjs: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/vision_bundle.mjs',
    wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'
  }
];

const MODEL_URLS = [
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter_landscape/float16/latest/selfie_segmenter_landscape.tflite',
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite'
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

// Jalankan @mediapipe/tasks-vision di dalam iframe same-origin terisolasi
// agar TIDAK bentrok dengan global window.Module milik /mediapipe/hands.js!
function bootIsolatedSegmenterIframe() {
  return new Promise((resolve, reject) => {
    const iframe = document.createElement('iframe');
    iframe.setAttribute('aria-hidden', 'true');
    iframe.setAttribute('tabindex', '-1');
    // Posisikan off-screen (jangan display:none agar WebGL2 GPU tetap aktif di Chrome)
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:-9999px;width:4px;height:4px;opacity:0.01;border:0;pointer-events:none;';

    let settled = false;
    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      iframe.remove();
      reject(new Error('Waktu muat AI latar virtual habis (periksa koneksi internet).'));
    }, 28000);

    const finishOk = (api) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve({ iframe, ...api });
    };

    const finishErr = (err) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      iframe.remove();
      reject(err instanceof Error ? err : new Error(String(err || 'Gagal memuat ImageSegmenter')));
    };

    iframe.onload = () => {
      try {
        const win = iframe.contentWindow;
        const doc = iframe.contentDocument;
        if (!win || !doc) {
          finishErr(new Error('Sandbox iframe tidak tersedia di browser ini.'));
          return;
        }

        win.__kandraVbConfig = {
          cdns: TASKS_VISION_CDNS,
          models: MODEL_URLS
        };
        win.__kandraVbResolve = finishOk;
        win.__kandraVbReject = finishErr;

        const script = doc.createElement('script');
        script.type = 'module';
        script.textContent = `
          (async () => {
            const { cdns, models } = window.__kandraVbConfig;
            let lastErr = null;

            for (const cdn of cdns) {
              try {
                const visionPkg = await import(cdn.mjs);
                const FilesetResolver = visionPkg.FilesetResolver || visionPkg.default?.FilesetResolver;
                const ImageSegmenter = visionPkg.ImageSegmenter || visionPkg.default?.ImageSegmenter;
                if (!FilesetResolver || !ImageSegmenter) {
                  throw new Error('FilesetResolver/ImageSegmenter tidak ditemukan.');
                }

                const vision = await FilesetResolver.forVisionTasks(cdn.wasm);

                for (const modelUrl of models) {
                  for (const delegate of ['GPU', 'CPU']) {
                    try {
                      const segmenter = await ImageSegmenter.createFromOptions(vision, {
                        baseOptions: {
                          modelAssetPath: modelUrl,
                          delegate
                        },
                        runningMode: 'VIDEO',
                        outputCategoryMask: false,
                        outputConfidenceMasks: true
                      });

                      let labels = [];
                      try {
                        labels = typeof segmenter.getLabels === 'function' ? segmenter.getLabels() || [] : [];
                      } catch {
                        labels = [];
                      }

                      const inputCanvas = document.createElement('canvas');
                      inputCanvas.width = 256;
                      inputCanvas.height = 144;
                      const inputCtx = inputCanvas.getContext('2d');

                      window.__kandraVbResolve({
                        segmenter,
                        labels,
                        inputCanvas,
                        inputCtx,
                        delegate
                      });
                      return;
                    } catch (modelErr) {
                      lastErr = modelErr;
                    }
                  }
                }
              } catch (cdnErr) {
                lastErr = cdnErr;
              }
            }

            window.__kandraVbReject(lastErr || new Error('Gagal memuat model AI latar virtual.'));
          })();
        `;
        doc.head.appendChild(script);
      } catch (e) {
        finishErr(e);
      }
    };

    iframe.srcdoc = '<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>';
    document.body.appendChild(iframe);
  });
}

export class VirtualBackgroundEngine {
  constructor({ onStatusChange } = {}) {
    this.onStatusChange = onStatusChange || (() => {});

    this.iframe = null;
    this.iframeInputCanvas = null;
    this.iframeInputCtx = null;
    this.segmenter = null;
    this.labels = [];
    this.autoInvertDetected = null;
    this.status = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
    this.errorMessage = '';
    this.initPromise = null;

    this.bgCanvas = null;
    this.blurMode = false;
    this.invertMask = false;

    // Kanvas kerja offscreen (dipakai ulang setiap frame agar 60 FPS mulus)
    this.outputCanvas = document.createElement('canvas');
    this.outputCanvas.width = 960;
    this.outputCanvas.height = 540;
    this.outputCtx = this.outputCanvas.getContext('2d');

    this.fgCanvas = document.createElement('canvas');
    this.fgCanvas.width = 960;
    this.fgCanvas.height = 540;
    this.fgCtx = this.fgCanvas.getContext('2d');

    this.maskCanvas = document.createElement('canvas');
    this.maskCanvas.width = 256;
    this.maskCanvas.height = 144;
    this.maskCtx = this.maskCanvas.getContext('2d');
    this.maskImageData = null;
    this.prevAlpha = null;
    this.hasValidMask = false;

    this.lastSegmentAt = 0;
    this.lastVideoTs = 0;
    this.segmentIntervalMs = 33; // ~30 FPS AI segmentation sambil UI tetap 60 FPS
  }

  _setStatus(status, message = '') {
    this.status = status;
    this.errorMessage = message;
    this.onStatusChange({ status, message });
  }

  isActive() {
    return Boolean(this.bgCanvas || this.blurMode);
  }

  setBackground(bgCanvas) {
    this.bgCanvas = bgCanvas || null;
    this.blurMode = false;
    if (this.bgCanvas) {
      this.ensureInitialized();
    } else {
      this.hasValidMask = false;
      this.prevAlpha = null;
    }
  }

  setBlurMode(enabled) {
    this.blurMode = Boolean(enabled);
    if (this.blurMode) {
      this.bgCanvas = null;
      this.ensureInitialized();
    } else if (!this.bgCanvas) {
      this.hasValidMask = false;
      this.prevAlpha = null;
    }
  }

  clearBackground() {
    this.bgCanvas = null;
    this.blurMode = false;
    this.hasValidMask = false;
    this.prevAlpha = null;
  }

  toggleInvertMask() {
    this.invertMask = !this.invertMask;
    return this.invertMask;
  }

  async ensureInitialized() {
    if (this.status === 'ready' && this.segmenter) return true;
    if (this.initPromise) return this.initPromise;

    this._setStatus('loading', 'Memuat AI hapus latar belakang kamera (seperti Zoom)...');

    this.initPromise = (async () => {
      try {
        const res = await bootIsolatedSegmenterIframe();
        this.iframe = res.iframe;
        this.segmenter = res.segmenter;
        this.labels = Array.isArray(res.labels) ? res.labels : [];
        this.iframeInputCanvas = res.inputCanvas;
        this.iframeInputCtx = res.inputCtx;
        this.autoInvertDetected = null;
        this._setStatus('ready', 'AI latar virtual aktif! Belakang tubuhmu otomatis diganti.');
        return true;
      } catch (err) {
        const msg = err?.message || 'Gagal memuat AI hapus latar belakang.';
        this._setStatus('error', msg);
        this.initPromise = null;
        return false;
      }
    })();

    return this.initPromise;
  }

  _detectSingleMaskInvert(floatData, mw, mh) {
    // Bandingkan rata-rata nilai probabilitas di pojok atas (latar) vs tengah-bawah (orang)
    let cornerSum = 0;
    let cornerCnt = 0;
    const cw = Math.max(4, Math.floor(mw * 0.14));
    const ch = Math.max(4, Math.floor(mh * 0.14));
    for (let y = 0; y < ch; y += 1) {
      for (let x = 0; x < cw; x += 1) {
        cornerSum += floatData[y * mw + x];
        cornerSum += floatData[y * mw + (mw - 1 - x)];
        cornerCnt += 2;
      }
    }

    let centerSum = 0;
    let centerCnt = 0;
    const x0 = Math.floor(mw * 0.35);
    const x1 = Math.floor(mw * 0.65);
    const y0 = Math.floor(mh * 0.45);
    const y1 = Math.floor(mh * 0.85);
    for (let y = y0; y < y1; y += 1) {
      for (let x = x0; x < x1; x += 1) {
        centerSum += floatData[y * mw + x];
        centerCnt += 1;
      }
    }

    const cornerAvg = cornerSum / Math.max(1, cornerCnt);
    const centerAvg = centerSum / Math.max(1, centerCnt);
    return cornerAvg > centerAvg + 0.12;
  }

  _updateMaskFromResult(result) {
    const masks = result?.confidenceMasks;
    if (!Array.isArray(masks) || masks.length === 0) return;

    let maskObj = masks[0];
    let invertPolarity = false;

    if (masks.length >= 2) {
      let fgIdx = this.labels.findIndex((lb) => /selfie|person|foreground|human/i.test(String(lb)));
      if (fgIdx < 0) {
        const bgIdx = this.labels.findIndex((lb) => /background/i.test(String(lb)));
        fgIdx = bgIdx === 0 ? 1 : bgIdx === 1 ? 0 : 1;
      }
      maskObj = masks[fgIdx] || masks[masks.length - 1];
      invertPolarity = false;
    } else {
      const lbl0 = String(this.labels[0] || '');
      if (/background/i.test(lbl0)) {
        invertPolarity = true;
      } else if (/selfie|person|foreground|human/i.test(lbl0)) {
        invertPolarity = false;
      } else {
        const mwCheck = maskObj.width || 256;
        const mhCheck = maskObj.height || 144;
        const fdCheck = maskObj.getAsFloat32Array();
        if (this.autoInvertDetected === null && fdCheck && fdCheck.length >= mwCheck * mhCheck) {
          this.autoInvertDetected = this._detectSingleMaskInvert(fdCheck, mwCheck, mhCheck);
        }
        invertPolarity = Boolean(this.autoInvertDetected);
      }
    }

    if (this.invertMask) invertPolarity = !invertPolarity;

    const mw = maskObj.width || 256;
    const mh = maskObj.height || 144;
    const floatData = maskObj.getAsFloat32Array();
    if (!floatData || floatData.length < mw * mh) return;

    if (this.maskCanvas.width !== mw || this.maskCanvas.height !== mh || !this.maskImageData) {
      this.maskCanvas.width = mw;
      this.maskCanvas.height = mh;
      this.maskImageData = this.maskCtx.createImageData(mw, mh);
      this.prevAlpha = new Float32Array(mw * mh);
    }

    const pixels = this.maskImageData.data;
    const prev = this.prevAlpha;
    const total = mw * mh;

    for (let i = 0; i < total; i += 1) {
      const rawP = invertPolarity ? 1 - floatData[i] : floatData[i];
      const shaped = smoothstep(0.30, 0.72, rawP);
      const blended = this.hasValidMask ? prev[i] * 0.28 + shaped * 0.72 : shaped;
      prev[i] = blended;

      const idx4 = i * 4;
      pixels[idx4] = 255;
      pixels[idx4 + 1] = 255;
      pixels[idx4 + 2] = 255;
      pixels[idx4 + 3] = Math.round(blended * 255);
    }

    this.maskCtx.putImageData(this.maskImageData, 0, 0);
    this.hasValidMask = true;
  }

  /**
   * Memproses sumber kamera lokal dan mengembalikan kanvas hasil (subjek orang saja + foto latar virtual).
   */
  processFrame(source, { nowMs = performance.now(), mirrorLocal = true } = {}) {
    if (!this.isActive() || !source) return source;

    const isVideo = typeof HTMLVideoElement !== 'undefined' && source instanceof HTMLVideoElement;
    if (isVideo && (source.readyState < 2 || !source.videoWidth || !source.videoHeight)) {
      return source;
    }

    const srcW = isVideo ? source.videoWidth : source.width || 1280;
    const srcH = isVideo ? source.videoHeight : source.height || 720;
    const scale = Math.min(1, 960 / Math.max(srcW, srcH));
    const outW = Math.max(320, Math.round(srcW * scale));
    const outH = Math.max(240, Math.round(srcH * scale));

    if (this.outputCanvas.width !== outW || this.outputCanvas.height !== outH) {
      this.outputCanvas.width = outW;
      this.outputCanvas.height = outH;
      this.fgCanvas.width = outW;
      this.fgCanvas.height = outH;
    }

    // Kirim frame kecil (256x144) ke kanvas milik iframe agar 100% same-realm & super ringan!
    if (
      this.segmenter &&
      this.iframeInputCanvas &&
      this.iframeInputCtx &&
      this.status === 'ready' &&
      nowMs - this.lastSegmentAt >= this.segmentIntervalMs
    ) {
      this.lastSegmentAt = nowMs;
      const inW = srcW >= srcH ? 256 : Math.max(96, Math.round((256 * srcW) / srcH));
      const inH = srcW >= srcH ? Math.max(96, Math.round((256 * srcH) / srcW)) : 256;
      if (this.iframeInputCanvas.width !== inW || this.iframeInputCanvas.height !== inH) {
        this.iframeInputCanvas.width = inW;
        this.iframeInputCanvas.height = inH;
      }

      const ts = Math.max(this.lastVideoTs + 1, Math.round(nowMs));
      this.lastVideoTs = ts;
      try {
        this.iframeInputCtx.drawImage(source, 0, 0, inW, inH);
        this.segmenter.segmentForVideo(this.iframeInputCanvas, ts, (result) => {
          this._updateMaskFromResult(result);
        });
      } catch {
        // Lewati frame jika video belum siap
      }
    }

    if (!this.hasValidMask) {
      return source;
    }

    const fgCtx = this.fgCtx;
    const outCtx = this.outputCtx;

    // 1. Potong subjek manusia dengan tepi lembut (feather 2.4px)
    fgCtx.save();
    fgCtx.globalCompositeOperation = 'source-over';
    fgCtx.clearRect(0, 0, outW, outH);
    fgCtx.filter = 'blur(2.4px)';
    fgCtx.drawImage(this.maskCanvas, 0, 0, outW, outH);
    fgCtx.filter = 'none';
    fgCtx.globalCompositeOperation = 'source-in';
    fgCtx.drawImage(source, 0, 0, outW, outH);
    fgCtx.restore();

    // 2. Gambar latar virtual di belakang manusia
    outCtx.save();
    outCtx.globalCompositeOperation = 'source-over';
    outCtx.clearRect(0, 0, outW, outH);

    if (this.bgCanvas) {
      if (mirrorLocal) {
        outCtx.save();
        outCtx.translate(outW, 0);
        outCtx.scale(-1, 1);
        drawCover(outCtx, this.bgCanvas, 0, 0, outW, outH);
        outCtx.restore();
      } else {
        drawCover(outCtx, this.bgCanvas, 0, 0, outW, outH);
      }
    } else if (this.blurMode) {
      outCtx.filter = 'blur(12px) brightness(0.95)';
      outCtx.drawImage(source, -12, -12, outW + 24, outH + 24);
      outCtx.filter = 'none';
    } else {
      outCtx.drawImage(source, 0, 0, outW, outH);
    }

    // 3. Tempel potongan tubuh/wajah kamu tepat di depan latar virtual!
    outCtx.drawImage(this.fgCanvas, 0, 0, outW, outH);
    outCtx.restore();

    return this.outputCanvas;
  }

  getStream(fps = 24) {
    if (!this.outputCanvas.captureStream) return null;
    return this.outputCanvas.captureStream(fps);
  }

  dispose() {
    try {
      this.segmenter?.close?.();
    } catch {
      // Ignore
    }
    try {
      this.iframe?.remove?.();
    } catch {
      // Ignore
    }
    this.segmenter = null;
    this.iframe = null;
    this.iframeInputCanvas = null;
    this.iframeInputCtx = null;
    this.initPromise = null;
    this.status = 'idle';
    this.clearBackground();
  }
}