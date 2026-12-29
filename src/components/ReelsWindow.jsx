import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useI18n } from '../hooks/useI18n.jsx';
import { useWindowDrag } from '../hooks/useWindowDrag.js';
import {
  MAX_REEL_DURATION_MS,
  MAX_REEL_PHOTOS,
  MIN_REEL_PHOTOS,
  REEL_ASPECT_PRESETS,
  REEL_BORDER_THICKNESSES,
  REEL_CUTOUT_SHAPES,
  REEL_FRAME_COLORS,
  REEL_GRID_SIZES,
  REEL_STYLES,
  REEL_ZINE_LAYOUTS,
  boxToNormCorners,
  clampNormBox,
  clampNormCorners,
  computeReelTimeline,
  computeTargetQuadPx,
  drawPhotoInQuad,
  extractGalleryPhotoSources,
  getAspectPreset,
  getBorderThicknessPx,
  getStyleDefaultSettings,
  getStyleMeta,
  isCarouselVideoStyle,
  renderCarouselSlideFrame,
  renderReelFrame
} from '../modules/reelRenderer.js';

function loadVideoFromFile(file) {
  return new Promise((resolve, reject) => {
    const videoUrl = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = videoUrl;

    let settled = false;
    const timeout = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      URL.revokeObjectURL(videoUrl);
      reject(new Error(`Timeout memuat video ${file?.name || 'MP4'}.`));
    }, 12000);

    const capturePoster = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      const sw = Math.max(64, video.videoWidth || 1200);
      const sh = Math.max(64, video.videoHeight || 800);
      const scale = Math.min(1, 1280 / Math.max(sw, sh));
      const cw = Math.max(64, Math.round(sw * scale));
      const ch = Math.max(64, Math.round(sh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      canvas.getContext('2d').drawImage(video, 0, 0, cw, ch);
      resolve({
        canvas,
        video,
        videoUrl,
        isVideo: true,
        thumbUrl: canvas.toDataURL('image/jpeg', 0.72)
      });
    };

    video.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timeout);
      URL.revokeObjectURL(videoUrl);
      reject(new Error(`Format video ${file?.name || ''} tidak didukung browser ini.`));
    };

    video.onloadeddata = () => {
      if (video.readyState >= 2) {
        capturePoster();
      }
    };
  });
}

async function loadCanvasFromFile(file, maxDim = 1600) {
  if (typeof createImageBitmap === 'function') {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
      try {
        const sw = bmp.width || 1200;
        const sh = bmp.height || 800;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const cw = Math.max(64, Math.round(sw * scale));
        const ch = Math.max(64, Math.round(sh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        canvas.getContext('2d').drawImage(bmp, 0, 0, cw, ch);
        return {
          canvas,
          thumbUrl: canvas.toDataURL('image/jpeg', 0.72)
        };
      } finally {
        bmp.close?.();
      }
    } catch {
      // Fallback to FileReader + Image below
    }
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Gagal membaca file ${file?.name || 'gambar'}.`));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error(`Format gambar ${file?.name || ''} tidak didukung.`));
      img.onload = () => {
        const sw = img.naturalWidth || img.width || 1200;
        const sh = img.naturalHeight || img.height || 800;
        const scale = Math.min(1, maxDim / Math.max(sw, sh));
        const cw = Math.max(64, Math.round(sw * scale));
        const ch = Math.max(64, Math.round(sh * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
        resolve({
          canvas,
          thumbUrl: canvas.toDataURL('image/jpeg', 0.72)
        });
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function loadCanvasFromDataUrl(dataUrl, maxDim = 1600) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onerror = () => reject(new Error('Gagal memuat gambar dari galeri.'));
    img.onload = () => {
      const sw = img.naturalWidth || img.width || 1200;
      const sh = img.naturalHeight || img.height || 800;
      const scale = Math.min(1, maxDim / Math.max(sw, sh));
      const cw = Math.max(64, Math.round(sw * scale));
      const ch = Math.max(64, Math.round(sh * scale));
      const canvas = document.createElement('canvas');
      canvas.width = cw;
      canvas.height = ch;
      canvas.getContext('2d').drawImage(img, 0, 0, cw, ch);
      resolve({
        canvas,
        thumbUrl: canvas.toDataURL('image/jpeg', 0.72)
      });
    };
    img.src = dataUrl;
  });
}

function cloneToThumbUrl(sourceCanvas) {
  const sw = Math.max(1, sourceCanvas.width || 300);
  const sh = Math.max(1, sourceCanvas.height || 200);
  const scale = Math.min(1, 240 / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.max(32, Math.round(sw * scale));
  c.height = Math.max(32, Math.round(sh * scale));
  c.getContext('2d').drawImage(sourceCanvas, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}

async function recordCanvasClipOnce(canvas, durationMs, chosenMime, drawAtMs, abortRef, onTickProgress) {
  let stream;
  let manualPush = false;
  try {
    stream = canvas.captureStream(0);
    const trackCheck = stream.getVideoTracks?.()[0];
    if (trackCheck && typeof trackCheck.requestFrame === 'function') {
      manualPush = true;
    } else {
      stream.getTracks().forEach((t) => t.stop());
      stream = canvas.captureStream(30);
    }
  } catch {
    stream = canvas.captureStream(30);
  }
  const videoTrack = stream.getVideoTracks?.()[0];
  let recorder;
  try {
    recorder = new MediaRecorder(stream, chosenMime ? { mimeType: chosenMime } : undefined);
  } catch {
    stream.getTracks().forEach((t) => t.stop());
    return { blob: new Blob([]), mimeType: chosenMime || 'video/webm' };
  }
  const chunks = [];

  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise((resolve) => {
    const finish = () => {
      const mimeType = recorder.mimeType || chosenMime || 'video/webm';
      const blob = new Blob(chunks, { type: mimeType });
      stream.getTracks().forEach((t) => t.stop());
      resolve({ blob, mimeType });
    };
    recorder.onstop = finish;
    recorder.onerror = finish;
  });

  recorder.start(100);
  drawAtMs(0);
  if (manualPush) videoTrack?.requestFrame?.();

  const startedAt = performance.now();
  const frameIntervalMs = 1000 / 30;
  let lastFrameAt = startedAt;
  let lastPct = -1;

  await new Promise((resolve) => {
    const step = (now) => {
      if (abortRef.current) {
        resolve();
        return;
      }
      const elapsed = now - startedAt;
      const clamped = Math.min(durationMs, elapsed);
      if (now - lastFrameAt >= frameIntervalMs - 2 || elapsed >= durationMs) {
        lastFrameAt = now;
        drawAtMs(clamped);
        if (manualPush) videoTrack?.requestFrame?.();
        const pct = Math.min(1, clamped / Math.max(1, durationMs));
        const intPct = Math.round(pct * 100);
        if (intPct !== lastPct) {
          lastPct = intPct;
          onTickProgress?.(pct);
        }
      }
      if (elapsed >= durationMs) {
        window.setTimeout(resolve, 120);
        return;
      }
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  try {
    if (recorder.state === 'recording' && typeof recorder.requestData === 'function') {
      recorder.requestData();
    }
    if (recorder.state !== 'inactive') recorder.stop();
  } catch {
    stream.getTracks().forEach((t) => t.stop());
  }
  return stopPromise;
}

async function recordCanvasClip(canvas, durationMs, chosenMime, drawAtMs, abortRef, onTickProgress) {
  const candidates = [
    chosenMime,
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    ''
  ].filter((m, idx, arr) => {
    if (m == null) return false;
    if (arr.indexOf(m) !== idx) return false;
    return m === '' || (typeof MediaRecorder?.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(m));
  });

  let lastResult = { blob: new Blob([]), mimeType: chosenMime || 'video/webm' };
  for (const mime of candidates) {
    if (abortRef.current) break;
    lastResult = await recordCanvasClipOnce(canvas, durationMs, mime || undefined, drawAtMs, abortRef, onTickProgress);
    if (lastResult.blob.size > 0) return lastResult;
  }
  return lastResult;
}

export function ReelsWindow({
  winState,
  embedded = false,
  galleryItems = [],
  onFocus,
  onMinimize,
  onClose,
  onExportComplete
}) {
  const { t, tr } = useI18n();
  const hidden = !embedded && (!winState?.open || winState?.minimized);
  const { windowRef, dragStyle, handleTitlebarPointerDown } = useWindowDrag({ onFocus });
  const previewCanvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const exportAbortRef = useRef(false);
  const isExportingRef = useRef(false);
  const playRafRef = useRef(null);
  const dragTargetRef = useRef({ mode: null, cornerIdx: -1, lastNx: 0, lastNy: 0 });

  const [photos, setPhotos] = useState([]);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [styleId, setStyleId] = useState('pixel-grid-mosaic');
  const [aspectId, setAspectId] = useState('ig-portrait');
  const [tileSizePx, setTileSizePx] = useState(45);
  const [randomSpeed, setRandomSpeed] = useState(0.8);
  const [cutoutShape, setCutoutShape] = useState('auto');
  const [paperTexture, setPaperTexture] = useState('linen');
  const [paperBadgeMode, setPaperBadgeMode] = useState('auto');
  const [paperOutputMode, setPaperOutputMode] = useState('carousel');
  const [zineLayout, setZineLayout] = useState('auto');
  const [zineQueryText, setZineQueryText] = useState('hyperbl00m // kenangan.kdr');
  const [poeticNote, setPoeticNote] = useState('');
  const [frameColor, setFrameColor] = useState('#111318');
  const [accentColor, setAccentColor] = useState('#F59E0B');
  const [borderThickness, setBorderThickness] = useState('none');
  const [fitMode, setFitMode] = useState('cover');
  const [drosteSteps, setDrosteSteps] = useState(7);
  const [slideMs, setSlideMs] = useState(1350);

  const [isPlaying, setIsPlaying] = useState(false);
  const [timeMs, setTimeMs] = useState(0);
  const [carouselPreviewMode, setCarouselPreviewMode] = useState('slide'); // 'slide' | 'swipe'
  const [editTargetMode, setEditTargetMode] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const activeStyle = useMemo(() => getStyleMeta(styleId), [styleId]);
  const canvasDims = useMemo(() => getAspectPreset(aspectId), [aspectId]);
  const supportsVideo = isCarouselVideoStyle(styleId, paperOutputMode);
  const timeline = useMemo(
    () => computeReelTimeline(photos.length, slideMs, styleId),
    [photos.length, slideMs, styleId]
  );

  const gallerySources = useMemo(
    () => extractGalleryPhotoSources(galleryItems),
    [galleryItems]
  );

  const applyStylePreset = (nextStyleId) => {
    const defaults = getStyleDefaultSettings(nextStyleId);
    setStyleId(nextStyleId);
    setFrameColor(defaults.frameColor);
    setAccentColor(defaults.accentColor);
    setBorderThickness(defaults.borderThickness);
    setDrosteSteps(defaults.drosteSteps ?? 7);
    setSlideMs(defaults.slideMs);
    setFitMode(defaults.fitMode);
    setRandomSpeed(defaults.randomSpeed ?? 0.8);
    setCutoutShape(defaults.cutoutShape ?? 'auto');
    setPaperTexture(defaults.paperTexture ?? 'linen');
    setPaperBadgeMode(defaults.paperBadgeMode ?? 'auto');
    setPaperOutputMode(defaults.paperOutputMode ?? 'carousel');
    setZineLayout(defaults.zineLayout ?? 'auto');
    setZineQueryText(defaults.zineQueryText ?? 'hyperbl00m // kenangan.kdr');
    setPoeticNote(defaults.poeticNote ?? '');
    setTimeMs(0);
    setIsPlaying(false);
  };

  // Render preview canvas setiap state atau timeMs berubah
  useEffect(() => {
    // Jangan pernah menimpa kanvas perekaman saat ekspor berjalan
    if (isExporting || isExportingRef.current) return;
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (photos.length === 0) {
      ctx.fillStyle = '#0b0e14';
      ctx.fillRect(0, 0, canvasDims.width, canvasDims.height);
      return;
    }

    const renderTime = editTargetMode && timeline.valid
      ? selectedIdx * timeline.segmentMs + 50
      : timeMs;

    if (editTargetMode && activeStyle.usesTargetBox) {
      // Draw selected slide cleanly during 4-corner placement so corners align accurately to its features
      renderReelFrame(ctx, {
        photos: [photos[selectedIdx]],
        styleId,
        frameColor,
        accentColor,
        borderThickness,
        fitMode,
        tileSizePx,
        randomSpeed,
        cutoutShape,
        paperTexture,
        paperBadgeMode,
        paperOutputMode,
        zineLayout,
        zineQueryText,
        poeticNote,
        drosteSteps,
        slideMs,
        timeMs: 0,
        canvasW: canvasDims.width,
        canvasH: canvasDims.height
      });
    } else if (supportsVideo && carouselPreviewMode === 'slide') {
      renderCarouselSlideFrame(ctx, {
        photos,
        slideIdx: selectedIdx,
        styleId,
        frameColor,
        accentColor,
        borderThickness,
        fitMode,
        tileSizePx,
        randomSpeed,
        cutoutShape,
        paperTexture,
        paperBadgeMode,
        poeticNote,
        timeMs: renderTime,
        canvasW: canvasDims.width,
        canvasH: canvasDims.height
      });
    } else {
      renderReelFrame(ctx, {
        photos,
        styleId,
        frameColor,
        accentColor,
        borderThickness,
        fitMode,
        tileSizePx,
        randomSpeed,
        cutoutShape,
        paperTexture,
        paperBadgeMode,
        paperOutputMode,
        zineLayout,
        zineQueryText,
        poeticNote,
        drosteSteps,
        slideMs,
        timeMs: renderTime,
        canvasW: canvasDims.width,
        canvasH: canvasDims.height
      });
    }

    // Tampilkan penanda 4 sudut kotak target / fokus subjek saat mode edit target aktif
    if (editTargetMode && photos[selectedIdx]) {
      const borderPx = getBorderThicknessPx(borderThickness, canvasDims.width);
      const innerRect = {
        x: borderPx,
        y: borderPx,
        w: canvasDims.width - borderPx * 2,
        h: canvasDims.height - borderPx * 2
      };

      ctx.save();
      if (activeStyle.usesTargetBox) {
        const quad = computeTargetQuadPx(photos[selectedIdx], innerRect);
        if (photos.length >= 2) {
          const prevIdx = (selectedIdx - 1 + photos.length) % photos.length;
          const prevPhoto = photos[prevIdx];
          const prevImg = prevPhoto?.isVideo ? prevPhoto.video : prevPhoto?.canvas;
          if (prevImg) {
            ctx.save();
            ctx.globalAlpha = 0.42;
            drawPhotoInQuad(ctx, prevImg, quad, {
              fitMode,
              matteColor: frameColor,
              refW: innerRect.w,
              refH: innerRect.h,
              isVideo: Boolean(prevPhoto?.isVideo),
              steps: 6
            });
            ctx.restore();
          }
        }
        ctx.beginPath();
        ctx.moveTo(quad[0].x, quad[0].y);
        ctx.lineTo(quad[1].x, quad[1].y);
        ctx.lineTo(quad[2].x, quad[2].y);
        ctx.lineTo(quad[3].x, quad[3].y);
        ctx.closePath();
        ctx.fillStyle = 'rgba(167, 244, 50, 0.14)';
        ctx.fill();
        ctx.strokeStyle = '#a7f432';
        ctx.lineWidth = 4;
        ctx.setLineDash([10, 6]);
        ctx.stroke();

        // Diagonal guides + center handle
        ctx.setLineDash([4, 6]);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(quad[0].x, quad[0].y);
        ctx.lineTo(quad[2].x, quad[2].y);
        ctx.moveTo(quad[1].x, quad[1].y);
        ctx.lineTo(quad[3].x, quad[3].y);
        ctx.stroke();
        ctx.setLineDash([]);

        const cx = (quad[0].x + quad[1].x + quad[2].x + quad[3].x) * 0.25;
        const cy = (quad[0].y + quad[1].y + quad[2].y + quad[3].y) * 0.25;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#a7f432';
        ctx.lineWidth = 3;
        ctx.stroke();

        // 4 interactive numbered corner handles (vertex crosshair can flush to [0, 1] edge, badge stays visible)
        const minBadgeX = innerRect.x + 17;
        const maxBadgeX = innerRect.x + innerRect.w - 17;
        const minBadgeY = innerRect.y + 17;
        const maxBadgeY = innerRect.y + innerRect.h - 17;
        quad.forEach((pt, idx) => {
          const bx = Math.max(minBadgeX, Math.min(maxBadgeX, pt.x));
          const by = Math.max(minBadgeY, Math.min(maxBadgeY, pt.y));

          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = '#0f172a';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(bx, by, 15, 0, Math.PI * 2);
          ctx.fillStyle = '#a7f432';
          ctx.fill();
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#0f172a';
          ctx.stroke();

          ctx.fillStyle = '#0f172a';
          ctx.font = 'bold 14px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(idx + 1), bx, by + 1);
        });
      } else {
        const fx = innerRect.x + innerRect.w * photos[selectedIdx].focusPoint.cx;
        const fy = innerRect.y + innerRect.h * photos[selectedIdx].focusPoint.cy;
        ctx.strokeStyle = '#a7f432';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(fx, fy, 34, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(fx - 46, fy);
        ctx.lineTo(fx + 46, fy);
        ctx.moveTo(fx, fy - 46);
        ctx.lineTo(fx, fy + 46);
        ctx.stroke();
      }
      ctx.restore();
    }
  }, [
    photos,
    selectedIdx,
    styleId,
    canvasDims,
    tileSizePx,
    randomSpeed,
    cutoutShape,
    paperTexture,
    paperBadgeMode,
    paperOutputMode,
    zineLayout,
    zineQueryText,
    poeticNote,
    supportsVideo,
    carouselPreviewMode,
    frameColor,
    accentColor,
    borderThickness,
    fitMode,
    drosteSteps,
    slideMs,
    timeMs,
    editTargetMode,
    isExporting,
    timeline,
    activeStyle.usesTargetBox
  ]);

  // Sinkronkan playback <video> saat preview berjalan/berhenti
  useEffect(() => {
    const shouldPlayVideos = (isPlaying || isExporting) && !hidden;
    photos.forEach((p) => {
      const v = p.video;
      if (!v) return;
      if (shouldPlayVideos) {
        v.muted = true;
        v.loop = true;
        if (v.paused) v.play().catch(() => {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }, [photos, isPlaying, isExporting, hidden]);

  // Loop pemutaran preview
  useEffect(() => {
    if (!isPlaying || !timeline.valid || isExporting || hidden) {
      if (playRafRef.current) cancelAnimationFrame(playRafRef.current);
      return undefined;
    }

    let lastTs = performance.now();
    const tick = (now) => {
      const delta = now - lastTs;
      if (delta >= 32) {
        const dt = Math.min(90, delta);
        lastTs = now;
        setTimeMs((prev) => (prev + dt) % timeline.totalMs);
      }
      playRafRef.current = requestAnimationFrame(tick);
    };
    playRafRef.current = requestAnimationFrame(tick);

    return () => {
      if (playRafRef.current) cancelAnimationFrame(playRafRef.current);
    };
  }, [isPlaying, timeline.valid, timeline.totalMs, isExporting, hidden]);

  const appendLoadedPhotos = useCallback((loadedList) => {
    if (!loadedList || loadedList.length === 0) return;
    setPhotos((prev) => {
      const room = Math.max(0, MAX_REEL_PHOTOS - prev.length);
      const sliced = loadedList.slice(0, room).map((item, idx) => ({
        id: `rp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${idx}`,
        name: item.name || `Foto ${prev.length + idx + 1}`,
        canvas: item.canvas,
        video: item.video || null,
        videoUrl: item.videoUrl || '',
        isVideo: Boolean(item.isVideo),
        thumbUrl: item.thumbUrl,
        targetBox: { cx: 0.5, cy: 0.5, scale: 0.28 },
        targetCorners: boxToNormCorners({ cx: 0.5, cy: 0.5, scale: 0.28 }),
        focusPoint: { cx: 0.5, cy: 0.5 },
        cutout: null,
        cutoutAccent: '',
        cutoutFocusKey: ''
      }));
      if (loadedList.length > room) {
        setStatusMsg(`Maksimal ${MAX_REEL_PHOTOS} media per proyek. Sisa file dilewati.`);
      } else {
        setStatusMsg(`${sliced.length} media ditambahkan ke proyek.`);
      }
      return [...prev, ...sliced];
    });
  }, []);

  const handleUploadFiles = async (fileList) => {
    const allFiles = Array.from(fileList || []);
    const isVideoFile = (f) => f.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(f.name || '');
    const hasBlockedVideo = !supportsVideo && allFiles.some(isVideoFile);
    const files = allFiles.filter((f) => f.type.startsWith('image/') || (supportsVideo && isVideoFile(f)));

    if (files.length === 0) {
      setErrorMsg(
        hasBlockedVideo
          ? 'Upload file MP4 didukung pada Gaya 2 (Carousel Pixel Bleed & Grid).'
          : supportsVideo
            ? 'Pilih file gambar (JPG/PNG/WebP) atau video (MP4/WebM).'
            : 'Pilih file gambar JPG, PNG, atau WebP.'
      );
      return;
    }
    setErrorMsg('');
    const room = Math.max(0, MAX_REEL_PHOTOS - photos.length);
    if (room === 0) {
      setErrorMsg(`Maksimal ${MAX_REEL_PHOTOS} media sudah tercapai.`);
      return;
    }

    try {
      const loaded = [];
      for (const file of files.slice(0, room)) {
        const res = isVideoFile(file) ? await loadVideoFromFile(file) : await loadCanvasFromFile(file);
        loaded.push({ ...res, name: file.name });
      }
      appendLoadedPhotos(loaded);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal memproses file yang diunggah.');
    }
  };

  const handleImportGallery = async () => {
    if (gallerySources.length === 0) {
      setErrorMsg('Galeri Foto sesi masih kosong. Jepret foto di Kandra Studio terlebih dahulu.');
      return;
    }
    const room = Math.max(0, MAX_REEL_PHOTOS - photos.length);
    if (room === 0) {
      setErrorMsg(`Maksimal ${MAX_REEL_PHOTOS} foto sudah tercapai.`);
      return;
    }
    setErrorMsg('');
    try {
      const loaded = [];
      for (const src of gallerySources.slice(0, room)) {
        if (src.canvas) {
          loaded.push({
            canvas: src.canvas,
            thumbUrl: cloneToThumbUrl(src.canvas),
            name: src.label
          });
        } else if (src.dataUrl) {
          const res = await loadCanvasFromDataUrl(src.dataUrl);
          loaded.push({ ...res, name: src.label });
        }
      }
      appendLoadedPhotos(loaded);
    } catch (err) {
      setErrorMsg(err?.message || 'Gagal mengimpor foto dari galeri.');
    }
  };

  const movePhoto = (idx, dir) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= photos.length) return;
    setPhotos((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
    setSelectedIdx(nextIdx);
  };

  const rotatePhoto = (idx) => {
    setIsPlaying(false);
    setPhotos((prev) =>
      prev.map((item, i) => {
        if (i !== idx || item.isVideo || !item.canvas) return item;
        const src = item.canvas;
        const rotated = document.createElement('canvas');
        rotated.width = src.height;
        rotated.height = src.width;
        const rctx = rotated.getContext('2d');
        rctx.translate(rotated.width / 2, rotated.height / 2);
        rctx.rotate(Math.PI / 2);
        rctx.drawImage(src, -src.width / 2, -src.height / 2);
        return {
          ...item,
          canvas: rotated,
          thumbUrl: rotated.toDataURL('image/jpeg', 0.72),
          cutout: null,
          cutoutAccent: '',
          cutoutFocusKey: ''
        };
      })
    );
  };

  const removePhoto = (idx) => {
    setIsPlaying(false);
    setPhotos((prev) => {
      const removed = prev[idx];
      if (removed?.video) {
        try { removed.video.pause(); } catch {}
      }
      if (removed?.videoUrl) {
        try { URL.revokeObjectURL(removed.videoUrl); } catch {}
      }
      return prev.filter((_, i) => i !== idx);
    });
    setSelectedIdx((prevIdx) => Math.max(0, Math.min(prevIdx, photos.length - 2)));
    setTimeMs(0);
  };

  const getCanvasNormPoint = (ev) => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const borderPx = getBorderThicknessPx(borderThickness, canvasDims.width);
    const scaleX = canvasDims.width / Math.max(1, rect.width);
    const scaleY = canvasDims.height / Math.max(1, rect.height);
    const px = (ev.clientX - rect.left) * scaleX;
    const py = (ev.clientY - rect.top) * scaleY;
    const innerRect = {
      x: borderPx,
      y: borderPx,
      w: Math.max(1, canvasDims.width - borderPx * 2),
      h: Math.max(1, canvasDims.height - borderPx * 2)
    };
    return {
      px,
      py,
      nx: Math.max(0, Math.min(1, (px - borderPx) / innerRect.w)),
      ny: Math.max(0, Math.min(1, (py - borderPx) / innerRect.h)),
      innerRect
    };
  };

  const handlePreviewPointerDown = (ev) => {
    if (!editTargetMode || !photos[selectedIdx]) return;
    const pt = getCanvasNormPoint(ev);
    if (!pt) return;
    ev.currentTarget.setPointerCapture?.(ev.pointerId);

    if (!activeStyle.usesTargetBox) {
      dragTargetRef.current = { mode: 'focus', cornerIdx: -1, lastNx: pt.nx, lastNy: pt.ny };
      setPhotos((prev) =>
        prev.map((p, idx) => (idx === selectedIdx ? { ...p, focusPoint: { cx: pt.nx, cy: pt.ny } } : p))
      );
      return;
    }

    const quadPx = computeTargetQuadPx(photos[selectedIdx], pt.innerRect);
    let nearestIdx = 0;
    let nearestDist = Infinity;
    quadPx.forEach((c, idx) => {
      const d = Math.hypot(pt.px - c.x, pt.py - c.y);
      if (d < nearestDist) {
        nearestDist = d;
        nearestIdx = idx;
      }
    });

    if (nearestDist <= 56) {
      dragTargetRef.current = { mode: 'corner', cornerIdx: nearestIdx, lastNx: pt.nx, lastNy: pt.ny };
      setPhotos((prev) =>
        prev.map((p, idx) => {
          if (idx !== selectedIdx) return p;
          const nextCorners = clampNormCorners(p.targetCorners, p.targetBox).map((c, ci) =>
            ci === nearestIdx ? { x: pt.nx, y: pt.ny } : c
          );
          return { ...p, targetCorners: nextCorners };
        })
      );
      return;
    }

    // Check if pointer is inside quad polygon -> drag whole 4-corner shape together
    let inside = false;
    for (let i = 0, j = quadPx.length - 1; i < quadPx.length; j = i, i += 1) {
      const xi = quadPx[i].x;
      const yi = quadPx[i].y;
      const xj = quadPx[j].x;
      const yj = quadPx[j].y;
      if ((yi > pt.py) !== (yj > pt.py) && pt.px < ((xj - xi) * (pt.py - yi)) / ((yj - yi) || 1e-6) + xi) {
        inside = !inside;
      }
    }

    if (inside) {
      dragTargetRef.current = { mode: 'move', cornerIdx: -1, lastNx: pt.nx, lastNy: pt.ny };
    } else {
      dragTargetRef.current = { mode: 'corner', cornerIdx: nearestIdx, lastNx: pt.nx, lastNy: pt.ny };
      setPhotos((prev) =>
        prev.map((p, idx) => {
          if (idx !== selectedIdx) return p;
          const nextCorners = clampNormCorners(p.targetCorners, p.targetBox).map((c, ci) =>
            ci === nearestIdx ? { x: pt.nx, y: pt.ny } : c
          );
          return { ...p, targetCorners: nextCorners };
        })
      );
    }
  };

  const handlePreviewPointerMove = (ev) => {
    const drag = dragTargetRef.current;
    if (!editTargetMode || !photos[selectedIdx] || !drag.mode) return;
    const pt = getCanvasNormPoint(ev);
    if (!pt) return;

    if (drag.mode === 'focus') {
      setPhotos((prev) =>
        prev.map((p, idx) => (idx === selectedIdx ? { ...p, focusPoint: { cx: pt.nx, cy: pt.ny } } : p))
      );
      return;
    }

    if (drag.mode === 'corner' && drag.cornerIdx >= 0) {
      const targetIdx = drag.cornerIdx;
      setPhotos((prev) =>
        prev.map((p, idx) => {
          if (idx !== selectedIdx) return p;
          const nextCorners = clampNormCorners(p.targetCorners, p.targetBox).map((c, ci) =>
            ci === targetIdx ? { x: pt.nx, y: pt.ny } : c
          );
          return { ...p, targetCorners: nextCorners };
        })
      );
      return;
    }

    if (drag.mode === 'move') {
      const dx = pt.nx - drag.lastNx;
      const dy = pt.ny - drag.lastNy;
      dragTargetRef.current = { ...drag, lastNx: pt.nx, lastNy: pt.ny };
      setPhotos((prev) =>
        prev.map((p, idx) => {
          if (idx !== selectedIdx) return p;
          const cur = clampNormCorners(p.targetCorners, p.targetBox);
          const minX = Math.min(...cur.map((c) => c.x));
          const maxX = Math.max(...cur.map((c) => c.x));
          const minY = Math.min(...cur.map((c) => c.y));
          const maxY = Math.max(...cur.map((c) => c.y));
          const clampedDx = Math.max(0 - minX, Math.min(1 - maxX, dx));
          const clampedDy = Math.max(0 - minY, Math.min(1 - maxY, dy));
          return {
            ...p,
            targetCorners: cur.map((c) => ({ x: c.x + clampedDx, y: c.y + clampedDy }))
          };
        })
      );
    }
  };

  const handlePreviewPointerUp = () => {
    dragTargetRef.current.mode = null;
    dragTargetRef.current.cornerIdx = -1;
  };

  const handleExportVideo = async () => {
    if (!timeline.valid) {
      setErrorMsg(`Tambahkan minimal ${MIN_REEL_PHOTOS} foto sebelum mengekspor video.`);
      return;
    }
    const canvas = previewCanvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setErrorMsg('Browser ini tidak mendukung perekaman video Canvas MediaRecorder.');
      return;
    }

    setErrorMsg('');
    setIsPlaying(false);
    setEditTargetMode(false);
    isExportingRef.current = true;
    setIsExporting(true);
    setExportProgress(0);
    exportAbortRef.current = false;

    const prepareSlideVideos = async (activeItems, allItems) => {
      const activeSet = new Set(activeItems.filter(Boolean));
      allItems.forEach((item) => {
        if (item?.video && !activeSet.has(item)) {
          try { item.video.pause(); } catch {}
        }
      });
      await Promise.all(
        activeItems
          .filter((it) => it?.video)
          .map(
            (it) =>
              new Promise((resolve) => {
                const v = it.video;
                let done = false;
                const finish = () => {
                  if (done) return;
                  done = true;
                  v.play().catch(() => {}).finally(() => {
                    requestAnimationFrame(() => resolve());
                  });
                };
                const timer = window.setTimeout(finish, 260);
                const onSeeked = () => {
                  window.clearTimeout(timer);
                  v.removeEventListener('seeked', onSeeked);
                  finish();
                };
                try {
                  v.muted = true;
                  v.loop = true;
                  v.addEventListener('seeked', onSeeked, { once: true });
                  v.currentTime = 0;
                } catch {
                  window.clearTimeout(timer);
                  finish();
                }
              })
          )
      );
    };

    try {
      const workingPhotos = [...photos];
      const mimeCandidates = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
      const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m));
      const ctx = canvas.getContext('2d');
      const stamp = Date.now();

      if (supportsVideo) {
        const exportedSlides = [];
        const total = workingPhotos.length;

        for (let sIdx = 0; sIdx < total; sIdx += 1) {
          if (exportAbortRef.current) break;
          const currItem = workingPhotos[sIdx];
          const nextItem = workingPhotos[sIdx + 1];
          setSelectedIdx(sIdx);
          await prepareSlideVideos([currItem, nextItem], workingPhotos);

          const clampedSlideMs = Math.max(700, Math.min(MAX_REEL_DURATION_MS, slideMs));
          const clipMs = currItem?.isVideo
            ? Math.max(
                clampedSlideMs,
                Math.min(MAX_REEL_DURATION_MS, Math.round((currItem.video?.duration || 2) * 1000))
              )
            : clampedSlideMs;
          setStatusMsg(`Merender Slide ${sIdx + 1} dari ${total} (${canvasDims.badge}, saling terhubung)...`);

          const { blob, mimeType } = await recordCanvasClip(
            canvas,
            clipMs,
            chosenMime,
            (elapsed) => {
              renderCarouselSlideFrame(ctx, {
                photos: workingPhotos,
                slideIdx: sIdx,
                styleId,
                frameColor,
                accentColor,
                borderThickness,
                fitMode,
                tileSizePx,
                randomSpeed,
                cutoutShape,
                paperTexture,
                paperBadgeMode,
                poeticNote,
                timeMs: elapsed,
                canvasW: canvasDims.width,
                canvasH: canvasDims.height
              });
            },
            exportAbortRef,
            (slideFrac) => {
              setExportProgress(Math.min(100, Math.round(((sIdx + slideFrac) / total) * 100)));
            }
          );

          if (exportAbortRef.current || blob.size === 0) {
            exportedSlides.forEach((s) => {
              try { URL.revokeObjectURL(s.url); } catch {}
            });
            setStatusMsg('Ekspor dibatalkan.');
            return;
          }

          const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
          const filename = `Kandra_Carousel_${aspectId}_Slide_${sIdx + 1}_of_${total}_${stamp}.${ext}`;
          const url = URL.createObjectURL(blob);
          exportedSlides.push({
            url,
            filename,
            mimeType,
            slideNumber: sIdx + 1,
            totalSlides: total
          });
        }

        if (exportedSlides.length === 0) return;

        const first = exportedSlides[0];
        setExportProgress(100);
        setStatusMsg(`Selesai! ${exportedSlides.length} video carousel (${canvasDims.badge}) siap diunduh di pop-up.`);
        onExportComplete?.({
          url: first.url,
          filename: first.filename,
          mimeType: first.mimeType,
          slides: exportedSlides,
          photoCount: workingPhotos.length,
          styleName: `${activeStyle.name} (${canvasDims.badge})`
        });
        return;
      }

      const totalMs = timeline.totalMs;
      setStatusMsg(`Merender video ${canvasDims.badge} tanpa watermark...`);

      const { blob, mimeType } = await recordCanvasClip(
        canvas,
        totalMs,
        chosenMime,
        (elapsed) => {
          renderReelFrame(ctx, {
            photos: workingPhotos,
            styleId,
            frameColor,
            accentColor,
            borderThickness,
            fitMode,
            tileSizePx,
            randomSpeed,
            cutoutShape,
            paperTexture,
            paperBadgeMode,
            paperOutputMode,
            zineLayout,
            zineQueryText,
            poeticNote,
            slideMs,
            timeMs: Math.min(totalMs - 1, elapsed),
            canvasW: canvasDims.width,
            canvasH: canvasDims.height
          });
        },
        exportAbortRef,
        (frac) => setExportProgress(Math.min(100, Math.round(frac * 100)))
      );

      if (exportAbortRef.current || blob.size === 0) {
        setStatusMsg('Ekspor dibatalkan.');
        return;
      }

      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const filename = `Kandra_Reels_${styleId}_${aspectId}_${stamp}.${ext}`;
      const url = URL.createObjectURL(blob);

      setExportProgress(100);
      setStatusMsg(`Selesai! File ${filename} siap diunduh di pop-up.`);
      onExportComplete?.({
        url,
        filename,
        mimeType,
        slides: null,
        photoCount: workingPhotos.length,
        styleName: `${activeStyle.name} (${canvasDims.badge})`
      });
    } finally {
      isExportingRef.current = false;
      setIsExporting(false);
    }
  };

  const selectedPhoto = photos[selectedIdx] || null;
  const currentSlideDisplay = timeline.valid
    ? Math.min(photos.length, Math.floor((timeMs % timeline.totalMs) / timeline.segmentMs) + 1)
    : photos.length > 0
      ? 1
      : 0;

  return (
    <section
      id="winReels"
      ref={windowRef}
      className={
        embedded
          ? 'atelier-reels-embedded'
          : `xp-window win-reels ${hidden ? 'hidden' : ''}`
      }
      style={embedded ? undefined : { zIndex: winState?.z || 23, ...dragStyle }}
      onMouseDown={embedded ? undefined : onFocus}
      aria-label="Aplikasi Kandra Reels"
    >
      {embedded ? (
        <div className="atelier-reels-header">
          <div className="atelier-reels-head-left">
            <span className="atelier-eyebrow">ATELIER / REELS CONVERTER</span>
            <span className="atelier-reels-dims">
              {activeStyle.name} · {canvasDims.width}×{canvasDims.height} px
            </span>
          </div>
          <button
            type="button"
            className="atelier-btn atelier-btn-outline atelier-btn-compact"
            onClick={onClose}
          >
            ← Kembali ke Booth
          </button>
        </div>
      ) : (
        <div className="xp-titlebar" onPointerDown={handleTitlebarPointerDown}>
          <div className="titlebar-left">
            <svg className="ico" aria-hidden="true">
              <use href="#ico-reel" />
            </svg>
            <span className="titlebar-text">
              Kandra_Reels.exe - Konverter Carousel IG, TikTok &amp; Video ({canvasDims.width}×{canvasDims.height})
            </span>
          </div>
          <div
            className="titlebar-controls"
            onPointerDown={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="xp-ctrl-btn"
              onClick={onMinimize}
              title="Minimize"
              aria-label="Perkecil jendela Kandra Reels"
            >
              <svg className="ico" aria-hidden="true">
                <use href="#ico-min" />
              </svg>
            </button>
            <button
              type="button"
              className="xp-ctrl-btn xp-ctrl-close"
              onClick={onClose}
              title="Tutup"
              aria-label="Tutup jendela Kandra Reels"
            >
              <svg className="ico" aria-hidden="true">
                <use href="#ico-close" />
              </svg>
            </button>
          </div>
        </div>
      )}

      <div className="reels-workspace">
        <div className="reels-stage-col">
          <div
            className={`reels-preview-box ${photos.length < MIN_REEL_PHOTOS ? 'is-empty' : ''} ${isDraggingFiles ? 'ring-2 ring-[#2563eb]' : ''}`}
            onDragOver={(ev) => {
              ev.preventDefault();
              setIsDraggingFiles(true);
            }}
            onDragLeave={() => setIsDraggingFiles(false)}
            onDrop={(ev) => {
              ev.preventDefault();
              setIsDraggingFiles(false);
              void handleUploadFiles(ev.dataTransfer?.files);
            }}
          >
            <canvas
              ref={previewCanvasRef}
              width={canvasDims.width}
              height={canvasDims.height}
              style={{ aspectRatio: `${canvasDims.width} / ${canvasDims.height}` }}
              className={`reels-preview-canvas ${editTargetMode ? 'cursor-crosshair touch-none' : ''}`}
              onPointerDown={handlePreviewPointerDown}
              onPointerMove={handlePreviewPointerMove}
              onPointerUp={handlePreviewPointerUp}
              onPointerCancel={handlePreviewPointerUp}
            />

            {photos.length < MIN_REEL_PHOTOS && (
              <div className="reels-empty-overlay">
                <p className="font-mono text-xs font-bold text-white">
                  {photos.length === 0
                    ? `${tr('Belum ada foto di kanvas')} (${canvasDims.badge})`
                    : tr('Tambah 1 foto lagi untuk mengaktifkan transisi video')}
                </p>
                <p className="mt-1 max-w-[360px] text-[11px] leading-relaxed text-slate-200">
                  {tr('Semua gaya gratis tanpa watermark.')}
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="win-btn btn-primary min-h-[44px] px-3 text-xs font-bold"
                  >
                    <svg className="ico" aria-hidden="true">
                      <use href="#ico-upload" />
                    </svg>
                    <span>{supportsVideo ? t('reels.btnUploadVid') : t('reels.btnUpload')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleImportGallery}
                    className="win-btn min-h-[44px] px-3 text-xs font-bold"
                  >
                    {tr(`Galeri (${gallerySources.length})`)}
                  </button>
                </div>
              </div>
            )}

            {isExporting && (
              <div className="reels-loading-pill" role="status" aria-live="polite">
                Merender Video {exportProgress}%...
              </div>
            )}
          </div>

          <div className="reels-panel-box">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!timeline.valid || isExporting}
                onClick={() => {
                  setEditTargetMode(false);
                  setIsPlaying((v) => !v);
                }}
                className="win-btn btn-primary min-h-[40px] px-3 text-xs font-bold"
              >
                <svg className="ico" aria-hidden="true">
                  <use href={isPlaying ? '#ico-pause' : '#ico-play'} />
                </svg>
                <span>{isPlaying ? t('reels.pause') : t('reels.play')}</span>
              </button>

              {isExporting ? (
                <button
                  type="button"
                  onClick={() => {
                    exportAbortRef.current = true;
                  }}
                  className="win-btn btn-danger min-h-[40px] px-3 text-xs font-bold"
                >
                  {tr('Batalkan Ekspor')} ({exportProgress}%)
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!timeline.valid}
                  onClick={handleExportVideo}
                  className="win-btn btn-ldr min-h-[40px] px-3.5 text-xs font-bold"
                >
                  <svg className="ico" aria-hidden="true">
                    <use href="#ico-download" />
                  </svg>
                  <span>
                    {supportsVideo && photos.length >= MIN_REEL_PHOTOS
                      ? tr(`Ekspor ${photos.length} Video Carousel (Gratis)`)
                      : t('reels.exportFree')}
                  </span>
                </button>
              )}

              {supportsVideo ? (
                <button
                  type="button"
                  disabled={!timeline.valid || isExporting}
                  onClick={() =>
                    setCarouselPreviewMode((m) => (m === 'slide' ? 'swipe' : 'slide'))
                  }
                  className={`win-btn min-h-[40px] px-2.5 text-xs font-bold ${carouselPreviewMode === 'swipe' ? 'active' : ''}`}
                >
                  {carouselPreviewMode === 'slide'
                    ? tr(`Mode: Slide #${selectedIdx + 1}`)
                    : tr('Mode: Simulasi Geser')}
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!selectedPhoto || isExporting || (!activeStyle.usesTargetBox && !activeStyle.usesCutout)}
                  onClick={() => {
                    setIsPlaying(false);
                    setEditTargetMode((v) => !v);
                  }}
                  className={`win-btn min-h-[40px] px-2.5 text-xs font-bold ${editTargetMode ? 'active' : ''}`}
                >
                  {activeStyle.usesTargetBox ? t('reels.edit4Corners') : t('reels.editSubject')}
                </button>
              )}

              <span className="ml-auto font-mono text-[11px] font-bold reels-muted">
                Slide {currentSlideDisplay}/{photos.length} • {(timeline.totalMs / 1000).toFixed(1)}s
              </span>
            </div>

            {timeline.valid && (
              <div className="flex items-center gap-2">
                <label htmlFor="reelsTimelineScrub" className="font-mono text-[10.5px] font-bold shrink-0">
                  Timeline
                </label>
                <input
                  id="reelsTimelineScrub"
                  type="range"
                  min={0}
                  max={Math.max(1, timeline.totalMs - 1)}
                  step={20}
                  value={Math.round(timeMs)}
                  disabled={isExporting}
                  onChange={(ev) => {
                    setIsPlaying(false);
                    setTimeMs(Number(ev.target.value));
                  }}
                  className="w-full"
                />
              </div>
            )}

            {editTargetMode && selectedPhoto && activeStyle.usesTargetBox && (
              <div className="flex flex-wrap items-center gap-2 rounded border border-[#95bdee] px-2.5 py-1.5 text-[11px]">
                <span className="font-mono font-bold">
                  {tr(`Seret sudut 1-4 pada Foto #${selectedIdx + 1} untuk atur bentuk bebas`)}
                </span>
                <div className="ml-auto flex items-center gap-2">
                  <label htmlFor="reelsTargetScale" className="font-mono text-[10.5px]">
                    {t('reels.scale')}
                  </label>
                  <input
                    id="reelsTargetScale"
                    type="range"
                    min={0.18}
                    max={0.6}
                    step={0.02}
                    value={selectedPhoto.targetBox.scale}
                    onChange={(ev) => {
                      const nextScale = Number(ev.target.value);
                      setPhotos((prev) =>
                        prev.map((p, idx) => {
                          if (idx !== selectedIdx) return p;
                          const prevScale = Math.max(0.08, p.targetBox?.scale || 0.28);
                          const ratio = nextScale / prevScale;
                          const cur = clampNormCorners(p.targetCorners, p.targetBox);
                          const cx = (cur[0].x + cur[1].x + cur[2].x + cur[3].x) * 0.25;
                          const cy = (cur[0].y + cur[1].y + cur[2].y + cur[3].y) * 0.25;
                          const scaledCorners = clampNormCorners(
                            cur.map((c) => ({
                              x: cx + (c.x - cx) * ratio,
                              y: cy + (c.y - cy) * ratio
                            }))
                          );
                          return {
                            ...p,
                            targetBox: clampNormBox({ ...p.targetBox, cx, cy, scale: nextScale }),
                            targetCorners: scaledCorners
                          };
                        })
                      );
                    }}
                  />
                  <button
                    type="button"
                    className="win-btn px-2 py-0.5 text-[10px] font-bold"
                    onClick={() => {
                      setPhotos((prev) =>
                        prev.map((p, idx) =>
                          idx === selectedIdx
                            ? {
                                ...p,
                                targetBox: { cx: 0.5, cy: 0.5, scale: 0.28 },
                                targetCorners: boxToNormCorners({ cx: 0.5, cy: 0.5, scale: 0.28 })
                              }
                            : p
                        )
                      );
                    }}
                  >
                    {t('reels.resetShape')}
                  </button>
                </div>
              </div>
            )}
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded border border-red-700 bg-red-100 px-3 py-2 font-mono text-[11px] font-bold text-red-900"
            >
              {errorMsg}
            </div>
          )}

          {statusMsg && !errorMsg && (
            <div role="status" aria-live="polite" className="reels-status-note">
              {tr(statusMsg)}
            </div>
          )}
        </div>

        <div className="reels-controls-col">
          <div className="reels-panel-box">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="font-mono text-xs">
                {tr(`1. Foto Proyek (${photos.length}/${MAX_REEL_PHOTOS})`)}
              </strong>
              <div className="flex flex-wrap gap-1.5">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={supportsVideo ? 'image/*,video/mp4,video/webm,video/quicktime' : 'image/*'}
                  multiple
                  className="hidden"
                  onChange={(ev) => {
                    void handleUploadFiles(ev.target.files);
                    ev.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={isExporting || photos.length >= MAX_REEL_PHOTOS}
                  onClick={() => fileInputRef.current?.click()}
                  className="win-btn btn-primary text-[11px] font-bold"
                >
                  {supportsVideo ? t('reels.btnUploadVid') : t('reels.btnUpload')}
                </button>
                <button
                  type="button"
                  disabled={isExporting || photos.length >= MAX_REEL_PHOTOS}
                  onClick={handleImportGallery}
                  className="win-btn text-[11px] font-bold"
                >
                  {tr(`Galeri (${gallerySources.length})`)}
                </button>
                {photos.length > 0 && (
                  <button
                    type="button"
                    disabled={isExporting}
                    onClick={() => {
                      setIsPlaying(false);
                      photos.forEach((p) => {
                        if (p.video) {
                          try { p.video.pause(); } catch {}
                        }
                        if (p.videoUrl) {
                          try { URL.revokeObjectURL(p.videoUrl); } catch {}
                        }
                      });
                      setPhotos([]);
                      setSelectedIdx(0);
                      setTimeMs(0);
                    }}
                    className="win-btn text-[11px]"
                  >
                    {t('reels.btnClear')}
                  </button>
                )}
              </div>
            </div>

            {photos.length === 0 ? (
              <p className="text-[11px] reels-muted">
                {t('reels.emptyHint')}
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {photos.map((photo, idx) => {
                  const active = idx === selectedIdx;
                  return (
                    <div
                      key={photo.id}
                      className={`reels-thumb-card ${active ? 'active' : ''}`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedIdx(idx);
                          if (timeline.valid) {
                            setTimeMs(idx * timeline.segmentMs + 50);
                          }
                        }}
                        className="block w-full text-left"
                        aria-label={`Pilih foto ${idx + 1}: ${photo.name}`}
                      >
                        <img
                          src={photo.thumbUrl}
                          alt={photo.name}
                          className="h-14 w-full object-cover rounded-[2px] bg-slate-900"
                        />
                        <span className="mt-0.5 flex items-center justify-between gap-1 font-mono text-[9.5px] font-bold">
                          <span>#{idx + 1}</span>
                          {photo.isVideo && (
                            <span className="rounded bg-[#0f766e] px-1 text-[8.5px] text-white">MP4</span>
                          )}
                        </span>
                      </button>
                      <div className="mt-1 flex items-center justify-between gap-1">
                        <button
                          type="button"
                          disabled={idx === 0 || isExporting}
                          onClick={() => movePhoto(idx, -1)}
                          className="reels-mini-btn"
                          aria-label={`Geser foto ${idx + 1} ke kiri`}
                        >
                          &lt;
                        </button>
                        {!photo.isVideo && (
                          <button
                            type="button"
                            disabled={isExporting}
                            onClick={() => rotatePhoto(idx)}
                            className="reels-mini-btn"
                            title="Putar foto 90 derajat"
                            aria-label={`Putar foto ${idx + 1} 90 derajat`}
                          >
                            &#8635;
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={idx === photos.length - 1 || isExporting}
                          onClick={() => movePhoto(idx, 1)}
                          className="reels-mini-btn"
                          aria-label={`Geser foto ${idx + 1} ke kanan`}
                        >
                          &gt;
                        </button>
                        <button
                          type="button"
                          disabled={isExporting}
                          onClick={() => removePhoto(idx)}
                          className="reels-mini-btn reels-mini-del"
                          aria-label={`Hapus foto ${idx + 1}`}
                        >
                          x
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="reels-panel-box">
            <strong className="font-mono text-xs">{t('reels.section2')}</strong>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {REEL_STYLES.map((st) => {
                const selected = st.id === styleId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={isExporting}
                    onClick={() => applyStylePreset(st.id)}
                    className={`reels-style-card ${selected ? 'active' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono text-[11px] font-extrabold">{st.shortName}</span>
                      <span className="reels-style-badge">{st.badge}</span>
                    </div>
                    <p className="mt-1 text-[10.5px] leading-snug reels-muted">{tr(st.desc)}</p>
                  </button>
                );
              })}
            </div>

            <div>
              <label htmlFor="reelsAspectRatio" className="block font-mono text-[10.5px] font-bold mb-1">
                {t('reels.aspectLabel')}
              </label>
              <select
                id="reelsAspectRatio"
                className="win-input w-full"
                value={aspectId}
                disabled={isExporting}
                onChange={(ev) => setAspectId(ev.target.value)}
              >
                {REEL_ASPECT_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} - {p.width}x{p.height} px
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="reels-panel-box">
            <strong className="font-mono text-xs">{t('reels.section3')}</strong>

            <div className="grid grid-cols-2 gap-1.5">
              <div>
                <label htmlFor="reelsBorderThickness" className="block font-mono text-[10.5px] font-bold mb-1">
                  {t('reels.borderLabel')}
                </label>
                <select
                  id="reelsBorderThickness"
                  className="win-input w-full"
                  value={borderThickness}
                  disabled={isExporting}
                  onChange={(ev) => setBorderThickness(ev.target.value)}
                >
                  {REEL_BORDER_THICKNESSES.map((b) => (
                    <option key={b.id} value={b.id}>
                      {tr(b.label)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="reelsFitMode" className="block font-mono text-[10.5px] font-bold mb-1">
                  {t('reels.fitLabel')}
                </label>
                <select
                  id="reelsFitMode"
                  className="win-input w-full"
                  value={fitMode}
                  disabled={isExporting}
                  onChange={(ev) => setFitMode(ev.target.value)}
                >
                  <option value="cover">{t('reels.fitCover', { badge: canvasDims.badge })}</option>
                  <option value="contain">{t('reels.fitContain')}</option>
                </select>
              </div>
            </div>

            {activeStyle.usesTargetBox && (
              <div className="pt-1 border-t border-slate-300/60">
                <label htmlFor="reelsDrosteSteps" className="block font-mono text-[10.5px] font-bold mb-1">
                  {t('reels.drosteCadence')}
                </label>
                <select
                  id="reelsDrosteSteps"
                  className="win-input w-full"
                  value={String(drosteSteps)}
                  disabled={isExporting}
                  onChange={(ev) => setDrosteSteps(Number(ev.target.value))}
                >
                  <option value="5">{t('reels.droste5')}</option>
                  <option value="7">{t('reels.droste7')}</option>
                  <option value="9">{t('reels.droste9')}</option>
                </select>
              </div>
            )}

            {activeStyle.usesCutoutShape && (
              <div className="grid grid-cols-1 gap-2 pt-1 border-t border-slate-300/60">
                <div>
                  <label htmlFor="reelsCutoutShape" className="block font-mono text-[10.5px] font-bold mb-1">
                    {t('reels.cutoutTitle')}
                  </label>
                  <select
                    id="reelsCutoutShape"
                    className="win-input w-full"
                    value={cutoutShape}
                    disabled={isExporting}
                    onChange={(ev) => setCutoutShape(ev.target.value)}
                  >
                    {REEL_CUTOUT_SHAPES.map((shape) => (
                      <option key={shape.id} value={shape.id}>
                        {shape.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-1">
                  {REEL_CUTOUT_SHAPES.map((shape) => {
                    const active = cutoutShape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        disabled={isExporting}
                        onClick={() => setCutoutShape(shape.id)}
                        className={`px-2 py-0.5 font-mono text-[10px] border cursor-pointer ${
                          active
                            ? 'bg-[#0058e6] text-white border-[#003399] font-bold'
                            : 'bg-white/80 text-slate-800 border-slate-400 hover:bg-slate-100'
                        }`}
                      >
                        {shape.label.split(' (')[0]}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-1.5">
                  <div>
                    <label htmlFor="reelsPaperTexture" className="block font-mono text-[10.5px] font-bold mb-1">
                      {t('reels.paperTex')}
                    </label>
                    <select
                      id="reelsPaperTexture"
                      className="win-input w-full"
                      value={paperTexture}
                      disabled={isExporting}
                      onChange={(ev) => setPaperTexture(ev.target.value)}
                    >
                      <option value="linen">{tr('Linen Lusuh & Lipat')}</option>
                      <option value="origami">{tr('Krem Origami Halus')}</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="reelsPaperBadgeMode" className="block font-mono text-[10.5px] font-bold mb-1">
                      {t('reels.paperBadge')}
                    </label>
                    <select
                      id="reelsPaperBadgeMode"
                      className="win-input w-full"
                      value={paperBadgeMode}
                      disabled={isExporting}
                      onChange={(ev) => setPaperBadgeMode(ev.target.value)}
                    >
                      <option value="auto">{tr('Catatan Puitis')}</option>
                      <option value="timestamp">{tr('Jam Kamera Kuning')}</option>
                      <option value="both">{tr('Catatan + Jam')}</option>
                      <option value="clean">{tr('Polos Tanpa Teks')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="reelsPaperOutputMode" className="block font-mono text-[10.5px] font-bold mb-1">
                    {t('reels.outputMode')}
                  </label>
                  <select
                    id="reelsPaperOutputMode"
                    className="win-input w-full"
                    value={paperOutputMode}
                    disabled={isExporting}
                    onChange={(ev) => setPaperOutputMode(ev.target.value)}
                  >
                    <option value="carousel">{tr('Carousel Per Slide (Foto / MP4)')}</option>
                    <option value="single">
                      {tr(`1 Video Reel Gabungan (Maks ${Math.round(MAX_REEL_DURATION_MS / 1000)} detik)`)}
                    </option>
                  </select>
                </div>

                {(paperBadgeMode === 'auto' || paperBadgeMode === 'both') && (
                  <div>
                    <label htmlFor="reelsPoeticNote" className="block font-mono text-[10.5px] font-bold mb-1">
                      {t('reels.poeticLabel')}
                    </label>
                    <input
                      id="reelsPoeticNote"
                      type="text"
                      className="win-input w-full"
                      value={poeticNote}
                      disabled={isExporting}
                      onChange={(ev) => setPoeticNote(ev.target.value)}
                      placeholder="Kosong = otomatis per slide, ketik 'off' = sembunyikan"
                    />
                  </div>
                )}

                <p className="font-mono text-[10px] text-slate-600">
                  Tip: Klik &ldquo;Atur Titik Subjek&rdquo; untuk memilih area foto yang di-zoom pada lubang cutout atas.
                </p>
              </div>
            )}

            {activeStyle.usesZineControls && (
              <div className="grid grid-cols-1 gap-1.5 pt-1 border-t border-slate-300/60">
                <div>
                  <label htmlFor="reelsZineLayout" className="block font-mono text-[10.5px] font-bold mb-1">
                    {t('reels.zineLayout')}
                  </label>
                  <select
                    id="reelsZineLayout"
                    className="win-input w-full"
                    value={zineLayout}
                    disabled={isExporting}
                    onChange={(ev) => setZineLayout(ev.target.value)}
                  >
                    {REEL_ZINE_LAYOUTS.map((zl) => (
                      <option key={zl.id} value={zl.id}>
                        {zl.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-wrap gap-1">
                  {REEL_ZINE_LAYOUTS.map((zl) => {
                    const active = zineLayout === zl.id;
                    return (
                      <button
                        key={zl.id}
                        type="button"
                        disabled={isExporting}
                        onClick={() => setZineLayout(zl.id)}
                        className={`px-2 py-0.5 font-mono text-[10px] border cursor-pointer ${
                          active
                            ? 'bg-[#0058e6] text-white border-[#003399] font-bold'
                            : 'bg-white/80 text-slate-800 border-slate-400 hover:bg-slate-100'
                        }`}
                      >
                        {zl.label.split(' (')[0]}
                      </button>
                    );
                  })}
                </div>
                <div>
                  <label htmlFor="reelsZineQuery" className="block font-mono text-[10.5px] font-bold mb-1">
                    {t('reels.zineQuery')}
                  </label>
                  <input
                    id="reelsZineQuery"
                    type="text"
                    className="win-input w-full"
                    value={zineQueryText}
                    disabled={isExporting}
                    onChange={(ev) => setZineQueryText(ev.target.value)}
                    placeholder="hyperbl00m // kenangan.kdr"
                  />
                </div>
              </div>
            )}

            {styleId === 'pixel-grid-mosaic' && (
              <div className="grid grid-cols-1 gap-2 pt-1 border-t border-slate-300/60">
                <div>
                  <label htmlFor="reelsGridSize" className="block font-mono text-[10.5px] font-bold mb-1">
                    {t('reels.gridSize')}
                  </label>
                  <select
                    id="reelsGridSize"
                    className="win-input w-full"
                    value={String(tileSizePx)}
                    disabled={isExporting}
                    onChange={(ev) => setTileSizePx(Number(ev.target.value))}
                  >
                    {REEL_GRID_SIZES.map((g) => (
                      <option key={g.id} value={g.px}>
                        {tr(g.label)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between font-mono text-[10.5px] font-bold">
                    <label htmlFor="reelsRandomSpeed">{t('reels.randomSpeed')}</label>
                    <span>{randomSpeed === 0 ? '0x' : `${randomSpeed.toFixed(1)}x`}</span>
                  </div>
                  <input
                    id="reelsRandomSpeed"
                    type="range"
                    min={0}
                    max={2.5}
                    step={0.1}
                    value={randomSpeed}
                    disabled={isExporting}
                    onChange={(ev) => setRandomSpeed(Number(ev.target.value))}
                    className="w-full"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="font-mono text-[10.5px] font-bold">
                {activeStyle.usesCutoutShape ? t('reels.paperColor') : t('reels.frameColor')}
              </span>
              {borderThickness === 'none' && !activeStyle.usesCutoutShape && (
                <span className="w-full font-mono text-[10px] text-slate-600">
                  Tanpa Bingkai aktif (foto penuh bebas tepi putih). Pilih Tipis/Sedang/Tebal untuk memakai warna bingkai.
                </span>
              )}
              {REEL_FRAME_COLORS.map((swatch) => (
                <button
                  key={swatch.id}
                  type="button"
                  disabled={isExporting}
                  onClick={() => setFrameColor(swatch.hex)}
                  title={swatch.name}
                  aria-label={`Pilih warna bingkai ${swatch.name}`}
                  className={`h-7 w-7 rounded-full border-2 cursor-pointer ${
                    frameColor.toUpperCase() === swatch.hex.toUpperCase()
                      ? 'border-[#0058e6] ring-2 ring-[#93c5fd]'
                      : 'border-slate-500'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                />
              ))}
              <label className="ml-auto inline-flex items-center gap-1.5 font-mono text-[10.5px] font-bold cursor-pointer">
                <span>{t('reels.customColor')}</span>
                <input
                  type="color"
                  aria-label="Pilih warna bingkai kustom"
                  value={frameColor}
                  disabled={isExporting}
                  onChange={(ev) => setFrameColor(ev.target.value)}
                  className="h-7 w-9 cursor-pointer border border-slate-400 bg-transparent p-0"
                />
              </label>
            </div>

            {(activeStyle.usesCutout || activeStyle.usesAccent) && (
              <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-300/60">
                <label htmlFor="reelsAccentColor" className="font-mono text-[10.5px] font-bold">
                  {activeStyle.usesCutout ? 'Warna Cutout & Siluet' : 'Warna Aksen Gaya'}
                </label>
                <input
                  id="reelsAccentColor"
                  type="color"
                  value={accentColor}
                  disabled={isExporting}
                  onChange={(ev) => setAccentColor(ev.target.value)}
                  className="h-7 w-10 cursor-pointer border border-slate-400 bg-transparent p-0"
                />
              </div>
            )}

            <div className="pt-1">
              <div className="flex items-center justify-between font-mono text-[10.5px] font-bold">
                <label htmlFor="reelsSlideMs">
                  {supportsVideo
                    ? tr(`Durasi per Video (Maks ${Math.round(MAX_REEL_DURATION_MS / 1000)} detik)`)
                    : tr(`Durasi per Foto (Total ${(timeline.totalMs / 1000).toFixed(1)}s / Maks ${Math.round(MAX_REEL_DURATION_MS / 1000)}s)`)}
                </label>
                <span>{(slideMs / 1000).toFixed(2)}s</span>
              </div>
              <input
                id="reelsSlideMs"
                type="range"
                min={700}
                max={MAX_REEL_DURATION_MS}
                step={100}
                value={slideMs}
                disabled={isExporting}
                onChange={(ev) => setSlideMs(Number(ev.target.value))}
                className="w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
