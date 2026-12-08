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

export class VirtualBackgroundEngine {
  constructor({ onStatusChange } = {}) {
    this.onStatusChange = onStatusChange || (() => {});

    this.segmenter = null;
    this.labels = [];
    this.status = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
    this.errorMessage = '';
    this.initPromise = null;

    this.bgCanvas = null; // Uploaded background image canvas
    this.blurMode = false; // Optional bokeh blur mode
    this.invertMask = false;

    // Offscreen working canvases (reused every frame for 60fps zero-GC performance)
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
    this.segmentIntervalMs = 33; // ~30 FPS AI segmentation while output renders at 60 FPS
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
      let lastErr = null;

      for (const cdn of TASKS_VISION_CDNS) {
        try {
          const modUrl = cdn.mjs;
          const visionPkg = await import(/* @vite-ignore */ modUrl);
          const FilesetResolver = visionPkg.FilesetResolver || visionPkg.default?.FilesetResolver;
          const ImageSegmenter = visionPkg.ImageSegmenter || visionPkg.default?.ImageSegmenter;
          if (!FilesetResolver || !ImageSegmenter) {
            throw new Error('FilesetResolver/ImageSegmenter tidak ditemukan di bundle.');
          }

          const vision = await FilesetResolver.forVisionTasks(cdn.wasm);

          for (const modelUrl of MODEL_URLS) {
            for (const delegate of ['GPU', 'CPU']) {
              try {
                const seg = await ImageSegmenter.createFromOptions(vision, {
                  baseOptions: {
                    modelAssetPath: modelUrl,
                    delegate
                  },
                  runningMode: 'VIDEO',
                  outputCategoryMask: false,
                  outputConfidenceMasks: true
                });
                this.segmenter = seg;
                try {
                  this.labels = typeof seg.getLabels === 'function' ? seg.getLabels() || [] : [];
                } catch {
                  this.labels = [];
                }
                this._setStatus('ready', 'AI latar virtual aktif! Belakang tubuhmu otomatis diganti.');
                return true;
              } catch (modelErr) {
                lastErr = modelErr;
              }
            }
          }
        } catch (cdnErr) {
          lastErr = cdnErr;
        }
      }

      const msg = lastErr?.message || 'Gagal memuat AI hapus latar belakang.';
      this._setStatus('error', msg);
      this.initPromise = null;
      return false;
    })();

    return this.initPromise;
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
      invertPolarity = /background/i.test(lbl0);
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

    // Smoothstep threshold + temporal EMA smoothing untuk tepi rambut/bahu mulus ala Zoom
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
   * Jika virtual background tidak aktif atau model masih memuat, mengembalikan sumber asli tanpa lag.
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

    // Jalankan segmentasi AI ~30 FPS agar CPU/GPU tetap ringan untuk 60 FPS UI
    if (this.segmenter && this.status === 'ready' && nowMs - this.lastSegmentAt >= this.segmentIntervalMs) {
      this.lastSegmentAt = nowMs;
      const ts = Math.max(this.lastVideoTs + 1, Math.round(nowMs));
      this.lastVideoTs = ts;
      try {
        this.segmenter.segmentForVideo(source, ts, (result) => {
          this._updateMaskFromResult(result);
        });
      } catch {
        // Lewati frame jika video belum siap
      }
    }

    // Jika masker AI belum tersedia (sedang download 1-2 detik pertama), tampilkan kamera asli + badge kecil
    if (!this.hasValidMask) {
      return source;
    }

    const fgCtx = this.fgCtx;
    const outCtx = this.outputCtx;

    // 1. Potong subjek manusia dengan tepi lembut (feather 2.5px)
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
        // Pre-flip latar agar setelah mirror kamera oleh createComposedSourceCanvas,
        // wajah kamu tetap mirror natural TAPI tulisan/pemandangan latar TIDAK terbalik!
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
    this.segmenter = null;
    this.clearBackground();
  }
}
