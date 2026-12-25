import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REEL_CANVAS_W,
  REEL_CANVAS_H,
  MIN_REEL_PHOTOS,
  MAX_REEL_PHOTOS,
  MAX_REEL_DURATION_MS,
  REEL_STYLES,
  REEL_CUTOUT_SHAPES,
  resolveSlideCutoutShape,
  REEL_ZINE_LAYOUTS,
  resolveSlideZineLayout,
  REEL_ASPECT_PRESETS,
  REEL_GRID_SIZES,
  getAspectPreset,
  computeSquareGridLayout,
  REEL_FRAME_COLORS,
  REEL_BORDER_THICKNESSES,
  getStyleDefaultSettings,
  getBorderThicknessPx,
  clampNormBox,
  clampNormCorners,
  computeCoverRect,
  computeContainRect,
  computeReelTimeline,
  sampleTimelineAt,
  computeSteppedProgress,
  extractGalleryPhotoSources,
  computeTargetRectPx,
  computeTargetQuadPx,
  computeTargetQuadInQuad,
  drawPhotoInQuad,
  computeCarouselScrollX,
  computeTileSourceSlice,
  isCarouselVideoStyle,
  isRightEdgeMosaicCol,
  computeMosaicTileAlpha,
  renderCarouselSlideFrame,
  REEL_MOSAIC_GRID,
  renderReelFrame
} from '../src/modules/reelRenderer.js';

test('REEL_STYLES includes 4 distinct non-overlapping styles with merged REEL 03 Paper Cutout & Scrapbook', () => {
  assert.equal(REEL_CANVAS_W, 1200);
  assert.equal(REEL_CANVAS_H, 800);
  assert.equal(MIN_REEL_PHOTOS, 2);
  assert.equal(MAX_REEL_PHOTOS, 24);
  assert.equal(REEL_STYLES.length, 4);
  assert.deepEqual(
    REEL_STYLES.map((s) => s.id),
    [
      'droste-pip',
      'pixel-grid-mosaic',
      'paper-stamp-cutout',
      'hyperbloom-zine'
    ]
  );
  assert.ok(REEL_FRAME_COLORS.length >= 6);
  assert.deepEqual(
    REEL_BORDER_THICKNESSES.map((t) => t.id),
    ['none', 'thin', 'medium', 'thick']
  );

  assert.equal(getStyleDefaultSettings('droste-pip').borderThickness, 'thick');
  assert.equal(getStyleDefaultSettings('droste-pip').frameColor, '#E84A27');
  assert.equal(getStyleDefaultSettings('pixel-grid-mosaic').borderThickness, 'none');
  assert.equal(getStyleDefaultSettings('pixel-grid-mosaic').randomSpeed, 0.8);
  assert.equal(getStyleDefaultSettings('paper-stamp-cutout').cutoutShape, 'auto');
  assert.equal(getStyleDefaultSettings('paper-stamp-cutout').paperTexture, 'linen');
  assert.equal(getStyleDefaultSettings('paper-stamp-cutout').frameColor, '#EAEAE6');
  assert.equal(getStyleDefaultSettings('hyperbloom-zine').zineLayout, 'auto');
  assert.equal(getStyleDefaultSettings('hyperbloom-zine').frameColor, '#111318');
});

test('REEL_ASPECT_PRESETS includes IG Carousel 4:5 (1080x1350), 1:1, TikTok 9:16, 3:2, and 16:9', () => {
  const ids = REEL_ASPECT_PRESETS.map((p) => p.id);
  assert.ok(ids.includes('ig-portrait'));
  assert.ok(ids.includes('ig-square'));
  assert.ok(ids.includes('tiktok-9-16'));
  assert.ok(ids.includes('classic-3-2'));
  assert.ok(ids.includes('youtube-16-9'));

  const ig45 = getAspectPreset('ig-portrait');
  assert.equal(ig45.width, 1080);
  assert.equal(ig45.height, 1350);

  const tt916 = getAspectPreset('tiktok-9-16');
  assert.equal(tt916.width, 1080);
  assert.equal(tt916.height, 1920);

  assert.ok(REEL_GRID_SIZES.some((g) => g.px === 45));
  assert.ok(REEL_GRID_SIZES.some((g) => g.px === 54));
});

test('computeSquareGridLayout produces exact symmetric square cells dividing canvas width evenly', () => {
  const g45 = computeSquareGridLayout(1080, 1350, 45);
  assert.equal(g45.cols, 24);
  assert.equal(g45.rows, 30);
  assert.equal(g45.cellSize, 45);

  const g54 = computeSquareGridLayout(1080, 1350, 54);
  assert.equal(g54.cols, 20);
  assert.equal(g54.rows, 25);
  assert.equal(g54.cellSize, 54);

  const g916 = computeSquareGridLayout(1080, 1920, 45);
  assert.equal(g916.cols, 24);
  assert.equal(g916.cellSize, 45);
  assert.ok(g916.rows >= 42);
});

test('getBorderThicknessPx scales cleanly from none to thick', () => {
  assert.equal(getBorderThicknessPx('none', 1080), 0);
  assert.ok(getBorderThicknessPx('thin', 1080) > 0);
  assert.ok(getBorderThicknessPx('medium', 1080) > getBorderThicknessPx('thin', 1080));
  assert.ok(getBorderThicknessPx('thick', 1080) > getBorderThicknessPx('medium', 1080));
});

test('computeReelTimeline and sampleTimelineAt handle <2 photos, min 700ms, and seamless loop', () => {
  const emptyTl = computeReelTimeline(0, 1100, 'droste-pip');
  assert.equal(emptyTl.valid, false);
  assert.equal(emptyTl.totalMs, 0);

  const singleTl = computeReelTimeline(1, 1100, 'droste-pip');
  assert.equal(singleTl.valid, false);
  assert.equal(singleTl.totalMs, 0);

  const clampedTl = computeReelTimeline(3, 250, 'pixel-grid-mosaic');
  assert.equal(clampedTl.valid, true);
  assert.equal(clampedTl.segmentMs, 700);
  assert.ok(clampedTl.holdMs > 0 && clampedTl.transitionMs >= 220);
  assert.equal(clampedTl.holdMs + clampedTl.transitionMs, clampedTl.segmentMs);
  assert.equal(clampedTl.totalMs, 2100);

  const holdSample = sampleTimelineAt(clampedTl, 50);
  assert.equal(holdSample.segmentIdx, 0);
  assert.equal(holdSample.nextIdx, 1);
  assert.equal(holdSample.inTransition, false);
  assert.equal(holdSample.transProgress, 0);

  const wrapSample = sampleTimelineAt(clampedTl, clampedTl.totalMs - 10);
  assert.equal(wrapSample.segmentIdx, 2);
  assert.equal(wrapSample.nextIdx, 0);
  assert.equal(wrapSample.inTransition, true);
  assert.ok(wrapSample.transProgress > 0.8 && wrapSample.transProgress <= 1);

  assert.equal(MAX_REEL_DURATION_MS, 15000);
  const carouselCapped = computeReelTimeline(4, 18500, 'pixel-grid-mosaic');
  assert.equal(carouselCapped.segmentMs, 15000, 'Carousel clip per video capped at max 15s');
  const drosteCapped = computeReelTimeline(18, 2000, 'droste-pip');
  assert.equal(drosteCapped.totalMs <= 15000, true, `Droste combined video capped at max 15s, got ${drosteCapped.totalMs}`);
});

test('computeSteppedProgress produces discrete choppy stop-motion plateaus for REEL 01', () => {
  assert.equal(computeSteppedProgress(0, 7), 0);
  assert.equal(computeSteppedProgress(1, 7), 1);
  // Bucket 0 must already jump to first stop-motion shrink beat (no frozen delay at t=0.05)
  const firstBeat = computeSteppedProgress(0.05, 7);
  assert.ok(firstBeat > 0 && firstBeat < 0.3, `Expected crisp first beat jump, got ${firstBeat}`);
  // Values within the same step bracket must stay identical (choppy stop-motion hold)
  const a1 = computeSteppedProgress(0.20, 7);
  const a2 = computeSteppedProgress(0.25, 7);
  assert.equal(a1, a2, 'Frames inside one stop-motion beat must hold steady');
  // Advancing across step boundary snaps cleanly to next plateau
  const b1 = computeSteppedProgress(0.45, 7);
  assert.ok(b1 > a2 && b1 < 1, `Expected discrete jump between steps, got ${a2} -> ${b1}`);
});

test('clampNormBox and cover/contain rects handle portrait and strip ratios safely', () => {
  const clamped = clampNormBox({ cx: 1.4, cy: -0.2, scale: 0.99 });
  assert.ok(clamped.cx <= 0.85 && clamped.cx >= 0.15);
  assert.ok(clamped.cy <= 0.85 && clamped.cy >= 0.15);
  assert.ok(clamped.scale <= 0.55 && clamped.scale >= 0.16);

  const coverPortrait = computeCoverRect(900, 1600, 0, 0, 1080, 1350);
  assert.equal(coverPortrait.dx, 0);
  assert.equal(coverPortrait.dy, 0);
  assert.equal(coverPortrait.dw, 1080);
  assert.equal(coverPortrait.dh, 1350);

  const containTall = computeContainRect(320, 1280, 20, 20, 1040, 1310);
  assert.equal(containTall.dh, 1310);
  assert.ok(containTall.dw < 1040);
  assert.ok(containTall.dx > 20);
});

test('extractGalleryPhotoSources unpacks strip & slot arrays cleanly with dataUrl fallback', () => {
  const fakeCanvasA = { width: 640, height: 480 };
  const fakeCanvasB = { width: 640, height: 480 };
  const fakeSlotCanvas = { width: 800, height: 600 };
  const items = [
    {
      id: 's1',
      filterName: 'CCD',
      timestamp: '10:00',
      rawComposite: { _stripData: { photos: [fakeCanvasA, null, fakeCanvasB] } },
      dataUrl: 'data:image/png;base64,STRIP'
    },
    {
      id: 's2',
      filterName: 'Luna',
      timestamp: '10:02',
      rawComposite: { _slotPhotos: [null, fakeSlotCanvas] },
      dataUrl: 'data:image/png;base64,SLOT'
    },
    {
      id: 's3',
      filterName: '35mm',
      timestamp: '10:05',
      rawComposite: null,
      dataUrl: 'data:image/png;base64,FREEFORM'
    }
  ];

  const extracted = extractGalleryPhotoSources(items);
  assert.equal(extracted.length, 4);
  assert.equal(extracted[0].canvas, fakeCanvasA);
  assert.equal(extracted[1].canvas, fakeCanvasB);
  assert.equal(extracted[2].canvas, fakeSlotCanvas);
  assert.equal(extracted[3].dataUrl, 'data:image/png;base64,FREEFORM');
});

function createMockCtx() {
  let depth = 0;
  const ops = [];
  return {
    get saveDepth() {
      return depth;
    },
    ops,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    filter: 'none',
    shadowColor: 'transparent',
    shadowBlur: 0,
    save() {
      depth += 1;
    },
    restore() {
      depth -= 1;
    },
    translate() {},
    rotate() {},
    scale() {},
    transform() {},
    beginPath() {},
    closePath() {},
    rect() {},
    roundRect() {},
    arc() {},
    moveTo() {},
    lineTo() {},
    clip() {},
    fill() {},
    stroke() {
      ops.push({ type: 'stroke', strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
    },
    fillText() {},
    font: '12px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    lineJoin: 'miter',
    lineCap: 'butt',
    fillRect(x, y, w, h) {
      ops.push({ type: 'fillRect', x, y, w, h, fillStyle: this.fillStyle });
    },
    strokeRect(x, y, w, h) {
      ops.push({ type: 'strokeRect', x, y, w, h });
    },
    drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh) {
      ops.push({ type: 'drawImage', alpha: this.globalAlpha, filter: this.filter, sx, sy, sw, sh, dx, dy, dw, dh });
    }
  };
}

test('computeTargetRectPx and computeTargetQuadPx map box and custom 4-corner quads safely', () => {
  const rect = computeTargetRectPx(
    { cx: 0.5, cy: 0.5, scale: 0.3 },
    { x: 60, y: 40, w: 1080, h: 720 }
  );
  assert.equal(rect.w, 324);
  assert.equal(rect.h, 216);
  assert.equal(rect.x, 60 + 540 - 162);
  assert.equal(rect.y, 40 + 360 - 108);

  const skewed = clampNormCorners([
    { x: 0.2, y: 0.15 },
    { x: 0.78, y: 0.25 },
    { x: 0.85, y: 0.88 },
    { x: 0.12, y: 0.76 }
  ]);
  const quad = computeTargetQuadPx(skewed, { x: 0, y: 0, w: 1000, h: 1000 });
  assert.equal(quad.length, 4);
  assert.equal(quad[0].x, 200);
  assert.equal(quad[1].y, 250);
  assert.equal(quad[2].x, 850);
  assert.equal(quad[3].y, 760);
});

test('droste-pip keeps shrunk previous photo persisted inside targetCorners during hold (never vanishes)', () => {
  const p0 = { id: 'p0', canvas: { width: 1080, height: 1350 } };
  const p1 = {
    id: 'p1',
    canvas: { width: 1080, height: 1350 },
    targetCorners: [
      { x: 0.25, y: 0.22 },
      { x: 0.72, y: 0.28 },
      { x: 0.68, y: 0.76 },
      { x: 0.20, y: 0.66 }
    ]
  };
  const ctx = createMockCtx();
  const tl = computeReelTimeline(2, 1100, 'droste-pip');
  // Hold phase on Segment 1 (after p0 shrank onto p1): p0 must remain rendered inside p1's quad!
  const res = renderReelFrame(ctx, {
    photos: [p0, p1],
    styleId: 'droste-pip',
    frameColor: '#E84A27',
    borderThickness: 'thin',
    slideMs: 1100,
    timeMs: tl.segmentMs + 50,
    canvasW: 1080,
    canvasH: 1350
  });
  assert.equal(ctx.saveDepth, 0);
  assert.equal(res.segmentIdx, 1);
  assert.equal(res.inTransition, false);
  const drawnImages = ctx.ops.filter((op) => op.type === 'drawImage');
  assert.ok(
    drawnImages.length >= 2,
    `Shrunk photo must remain visible inside target quad during hold, got ${drawnImages.length} drawImage calls`
  );
});

test('computeCarouselScrollX glides continuously across interconnected slide seams', () => {
  const tl = computeReelTimeline(3, 1200, 'pixel-grid-mosaic');
  const startX = computeCarouselScrollX(tl, 0, 1080);
  const seamX = computeCarouselScrollX(tl, tl.holdMs + tl.transitionMs * 0.5, 1080);
  const nextCenterX = computeCarouselScrollX(tl, tl.segmentMs, 1080);
  assert.equal(startX, 0);
  assert.ok(seamX > 100 && seamX < 980, `Expected seam pan offset between slides, got ${seamX}`);
  assert.equal(nextCenterX, 1080);
});

test('renderReelFrame renders both remaining styles cleanly across IG & TikTok aspect ratios', () => {
  const fakePhotos = [
    { canvas: { width: 1200, height: 1500 }, targetBox: { cx: 0.6, cy: 0.45, scale: 0.28 } },
    { canvas: { width: 1080, height: 1920 }, targetBox: { cx: 0.4, cy: 0.55, scale: 0.32 } }
  ];

  for (const style of REEL_STYLES) {
    for (const preset of REEL_ASPECT_PRESETS) {
      for (const fitMode of ['cover', 'contain']) {
        const ctx = createMockCtx();
        const tl = computeReelTimeline(fakePhotos.length, 1100, style.id);
        const holdRes = renderReelFrame(ctx, {
          photos: fakePhotos,
          styleId: style.id,
          frameColor: '#2563EB',
          borderThickness: 'medium',
          fitMode,
          slideMs: 1100,
          timeMs: 100,
          canvasW: preset.width,
          canvasH: preset.height
        });
        assert.equal(ctx.saveDepth, 0, `${style.id} ${preset.id} hold unbalanced`);
        assert.equal(holdRes.inTransition, false);

        const transRes = renderReelFrame(ctx, {
          photos: fakePhotos,
          styleId: style.id,
          frameColor: '#2563EB',
          borderThickness: 'medium',
          fitMode,
          slideMs: 1100,
          timeMs: tl.holdMs + tl.transitionMs * 0.55,
          canvasW: preset.width,
          canvasH: preset.height
        });
        assert.equal(ctx.saveDepth, 0, `${style.id} ${preset.id} transition unbalanced`);
        assert.equal(transRes.inTransition, true);
        assert.ok(ctx.ops.some((op) => op.type === 'drawImage'));
      }
    }
  }
});

test('computeTileSourceSlice extracts matching spatial crop region for mosaic tiles', () => {
  const full = { sx: 0, sy: 0, sw: 900, sh: 600 };
  const slice = computeTileSourceSlice(full, { u0: 0.5, v0: 0.25, u1: 0.75, v1: 0.5 });
  assert.equal(slice.sx, 450);
  assert.equal(slice.sy, 150);
  assert.equal(slice.sw, 225);
  assert.equal(slice.sh, 150);
});

test('isCarouselVideoStyle enables carousel MP4/multi-slide export for Carousel Grid and merged REEL 03 when carousel mode selected', () => {
  assert.equal(isCarouselVideoStyle('pixel-grid-mosaic'), true);
  assert.equal(isCarouselVideoStyle('paper-stamp-cutout', 'carousel'), true);
  assert.equal(isCarouselVideoStyle('paper-stamp-cutout', 'single'), false);
  assert.equal(isCarouselVideoStyle('droste-pip'), false);
  assert.equal(isCarouselVideoStyle('hyperbloom-zine'), false);
  assert.ok(REEL_MOSAIC_GRID.cols >= 24);
});

test('three-quarter mosaic zone covers right 75% (1/4 top-or-bottom accent + 1/2 full scatter)', () => {
  const cols = 24;
  assert.equal(isRightEdgeMosaicCol(0, cols), false);
  assert.equal(isRightEdgeMosaicCol(5, cols), false);
  assert.equal(isRightEdgeMosaicCol(6, cols), true);
  assert.equal(isRightEdgeMosaicCol(12, cols), true);
  assert.equal(isRightEdgeMosaicCol(cols - 1, cols), true);
});

test('computeMosaicTileAlpha flips crisply between 0 (Image A) and 1 (Image B) with zero opacity gradient', () => {
  assert.equal(computeMosaicTileAlpha(0.7, 400, 1.2, 0, 1.0), 1);

  const statesA = [];
  const statesB = [];
  for (let t = 0; t <= 4000; t += 150) {
    const a = computeMosaicTileAlpha(0.7, t, 0.9, 1.4, 0.85);
    const b = computeMosaicTileAlpha(0.7, t, 2.7, 1.4, 1.55);
    assert.ok(a === 0 || a === 1, `Expected crisp binary state 0 or 1 (no gradient), got ${a}`);
    assert.ok(b === 0 || b === 1, `Expected crisp binary state 0 or 1 (no gradient), got ${b}`);
    statesA.push(a);
    statesB.push(b);
  }
  assert.ok(statesA.includes(0) && statesA.includes(1), 'Tile A must blink cleanly between Image A (0) and Image B (1)');
  assert.ok(
    statesA.some((v, i) => v !== statesB[i]),
    'Neighboring tiles must blink asynchronously at random intervals'
  );
});

test('renderCarouselSlideFrame scatters full right 1/2 + top/bottom-only inner 1/4 within right 3/4', () => {
  const slides = [
    { canvas: { width: 1080, height: 1350 } },
    { video: { videoWidth: 1080, videoHeight: 1350, readyState: 4 } },
    { canvas: { width: 1080, height: 1350 } }
  ];

  for (let idx = 0; idx < slides.length; idx += 1) {
    const ctx = createMockCtx();
    const res = renderCarouselSlideFrame(ctx, {
      photos: slides,
      slideIdx: idx,
      styleId: 'pixel-grid-mosaic',
      frameColor: '#111318',
      borderThickness: 'none',
      tileSizePx: 45,
      randomSpeed: 1.0,
      timeMs: 360,
      canvasW: 1080,
      canvasH: 1350
    });
    assert.equal(ctx.saveDepth, 0);
    assert.equal(res.slideIdx, idx);
    assert.equal(res.hasLeftBridge, false, 'Leftmost 1/4 must stay clean');
    assert.equal(res.hasRightBridge, idx < slides.length - 1);

    const drawOps = ctx.ops.filter((op) => op.type === 'drawImage');
    const tileOps = drawOps.slice(1);
    const totalRightHalfCells = 12 * 30;
    if (idx < slides.length - 1) {
      assert.ok(
        tileOps.length >= totalRightHalfCells * 0.16,
        `Expected rich broken scatter across right 3/4, got ${tileOps.length}`
      );
      assert.ok(
        tileOps.every((op) => op.dx >= 1080 * 0.25 && op.alpha === 1),
        'All mosaic tiles must sit in the right 3/4 (dx >= 25%) and be 100% opaque Image B'
      );
      // Inner 1/4 (25%..50% width): strictly top-only OR bottom-only, NEVER blocking middle vertically
      const innerQuarterTiles = tileOps.filter((op) => op.dx >= 1080 * 0.25 && op.dx < 1080 * 0.5);
      assert.ok(innerQuarterTiles.length > 0, 'Inner 1/4 zone should include subtle top or bottom corner tiles');
      assert.ok(
        innerQuarterTiles.every((op) => op.dy < 1350 * 0.26 || op.dy >= 1350 * 0.72),
        'Inner 1/4 strip must only place sparse tiles at top or bottom, keeping vertical middle clear'
      );
    } else {
      assert.equal(tileOps.length, 0, 'Final slide has no next slide so zero mosaic bleed tiles');
    }

    const gridStrokes = ctx.ops.filter((op) => op.type === 'stroke');
    assert.ok(gridStrokes.length >= 20, 'Uniform millimeter grid lines must cover entire slide');
    assert.ok(
      gridStrokes[0].strokeStyle.includes('0.25'),
      `Expected subtle 25% opacity grid line, got ${gridStrokes[0].strokeStyle}`
    );
  }
});

test('REEL_CUTOUT_SHAPES provides 13 diverse cutout shapes (including cat-pixel, Pinterest pixel & collage cutouts) and cycles cleanly', () => {
  assert.ok(Array.isArray(REEL_CUTOUT_SHAPES));
  const ids = REEL_CUTOUT_SHAPES.map((s) => s.id);
  for (const required of [
    'auto',
    'stamp',
    'cat-pixel',
    'butterfly-pixel',
    'cat-moon-pixel',
    'spiral',
    'maple',
    'hare',
    'heart-pixel',
    'star-arch',
    'keyhole-scrap',
    'ticket-stub',
    'puzzle-piece'
  ]) {
    assert.ok(ids.includes(required), `Missing cutout shape preset: ${required}`);
  }

  const autoShapes = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => resolveSlideCutoutShape('auto', i));
  assert.ok(new Set(autoShapes).size >= 7, 'Auto mode should cycle across diverse cutout shapes');
  assert.equal(resolveSlideCutoutShape('cat-pixel', 2), 'cat-pixel');
  assert.equal(resolveSlideCutoutShape('keyhole-scrap', 0), 'keyhole-scrap');
});

test('renderReelFrame renders paper-stamp-cutout dual-panel with inverse cutout across all shapes and presets', () => {
  const photos = [
    { id: 'c0', canvas: { width: 1080, height: 1350 } },
    { id: 'c1', canvas: { width: 1080, height: 1350 } },
    { id: 'c2', canvas: { width: 1080, height: 1350 } }
  ];

  const concreteShapes = REEL_CUTOUT_SHAPES.map((s) => s.id).filter((id) => id !== 'auto');
  for (const shapeId of concreteShapes) {
    const ctx = createMockCtx();
    ctx.quadraticCurveTo = () => {};
    ctx.bezierCurveTo = () => {};
    ctx.createLinearGradient = () => ({ addColorStop() {} });

    const res = renderReelFrame(ctx, {
      photos,
      styleId: 'paper-stamp-cutout',
      cutoutShape: shapeId,
      frameColor: '#F3EFE2',
      borderThickness: 'none',
      slideMs: 1200,
      timeMs: 300,
      canvasW: 1080,
      canvasH: 1350
    });

    assert.equal(ctx.saveDepth, 0, `Unbalanced save/restore for cutout shape ${shapeId}`);
    assert.equal(res.segmentIdx, 0);
    const drawnImages = ctx.ops.filter((op) => op.type === 'drawImage');
    assert.ok(
      drawnImages.length >= 2,
      `Dual-panel paper cutout must draw top cutout photo and bottom base photo for ${shapeId}, got ${drawnImages.length}`
    );
    // Verify top half + bottom half split exists
    const topHalfDraws = drawnImages.filter((op) => op.dy <= 10 && op.dh <= 700);
    const bottomHalfDraws = drawnImages.filter((op) => op.dy >= 650 && op.dh <= 700);
    assert.ok(topHalfDraws.length >= 1, `Expected photo drawn inside top paper cutout for ${shapeId}`);
    assert.ok(bottomHalfDraws.length >= 1, `Expected photo drawn in bottom photo panel for ${shapeId}`);
  }
});

test('REEL_ZINE_LAYOUTS exports Calon 3 hyperbloom layouts and cycles evenly in auto mode', () => {
  assert.ok(Array.isArray(REEL_ZINE_LAYOUTS));
  const ids = REEL_ZINE_LAYOUTS.map((z) => z.id);
  for (const req of ['auto', 'triptych', 'search-pill', 'risograph-split', 'solar-petal']) {
    assert.ok(ids.includes(req), `Missing hyperbloom zine layout: ${req}`);
  }
  const cycled = [0, 1, 2, 3].map((i) => resolveSlideZineLayout('auto', i));
  assert.equal(new Set(cycled).size, 4, 'Auto zine layout should cycle through all 4 distinct layouts');
  assert.equal(resolveSlideZineLayout('triptych', 3), 'triptych');
});

test('renderReelFrame renders hyperbloom-zine (REEL 04) cleanly across every collage layout', () => {
  const photos = [
    { id: 'h0', canvas: { width: 1080, height: 1350 }, focusPoint: { cx: 0.4, cy: 0.35 } },
    { id: 'h1', canvas: { width: 1080, height: 1350 }, focusPoint: { cx: 0.6, cy: 0.55 } }
  ];

  const layouts = ['triptych', 'search-pill', 'risograph-split', 'solar-petal'];
  for (const layoutId of layouts) {
    const ctx = createMockCtx();
    const drawnTexts = [];
    ctx.fillText = (txt) => drawnTexts.push(txt);

    const res = renderReelFrame(ctx, {
      photos,
      styleId: 'hyperbloom-zine',
      zineLayout: layoutId,
      zineQueryText: 'hyperbl00m // kenangan.kdr',
      frameColor: '#111318',
      borderThickness: 'none',
      slideMs: 1100,
      timeMs: 250,
      canvasW: 1080,
      canvasH: 1350
    });

    assert.equal(ctx.saveDepth, 0, `Unbalanced save/restore for zine layout ${layoutId}`);
    assert.equal(res.segmentIdx, 0);
    const drawOps = ctx.ops.filter((op) => op.type === 'drawImage');
    if (layoutId === 'triptych') {
      assert.ok(drawOps.length >= 3, `Triptych layout should draw 3 stacked strips, got ${drawOps.length}`);
    } else if (layoutId === 'search-pill') {
      assert.ok(drawOps.length >= 2, `Search-pill layout should draw backdrop and portrait window`);
      assert.ok(drawnTexts.some((t) => String(t).includes('hyperbl00m')), 'Search-pill must render editable pill text');
    } else {
      assert.ok(drawOps.length >= 1, `Zine layout ${layoutId} must render photographic content`);
    }
  }
});

test('renderCarouselSlideFrame renders merged REEL 03 with linen paper, hero zoom cutout, wide grain & poetic note', () => {
  const photos = [
    { id: 'n0', canvas: { width: 1080, height: 1350 }, focusPoint: { cx: 0.65, cy: 0.35 } },
    { id: 'n1', video: { videoWidth: 1080, videoHeight: 1350, readyState: 4 }, focusPoint: { cx: 0.5, cy: 0.5 } }
  ];

  const ctx = createMockCtx();
  const drawnTexts = [];
  ctx.fillText = (txt) => drawnTexts.push(txt);

  const res = renderCarouselSlideFrame(ctx, {
    photos,
    slideIdx: 0,
    styleId: 'paper-stamp-cutout',
    cutoutShape: 'cat-pixel',
    paperTexture: 'linen',
    paperBadgeMode: 'auto',
    frameColor: '#EAEAE6',
    borderThickness: 'none',
    poeticNote: 'the sky mourned softly',
    timeMs: 300,
    canvasW: 1080,
    canvasH: 1350
  });

  assert.equal(ctx.saveDepth, 0);
  assert.equal(res.slideIdx, 0);
  const drawOps = ctx.ops.filter((op) => op.type === 'drawImage');
  assert.ok(drawOps.length >= 2, `Expected top cutout hero draw and bottom wide photo draw, got ${drawOps.length}`);
  assert.equal(drawnTexts.includes('the sky mourned softly'), true, 'Expected poetic caption below top cutout');
});

test('droste-pip with borderThickness none (Tanpa Bingkai) draws zero white border strokes even if frameColor is white', () => {
  const p0 = { id: 'p0', canvas: { width: 1080, height: 1350 } };
  const p1 = { id: 'p1', canvas: { width: 1080, height: 1350 } };
  const ctx = createMockCtx();
  const strokes = [];
  ctx.stroke = function recordStroke() {
    strokes.push({ strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
    ctx.ops.push({ type: 'stroke', strokeStyle: this.strokeStyle, lineWidth: this.lineWidth });
  };

  renderReelFrame(ctx, {
    photos: [p0, p1],
    styleId: 'droste-pip',
    frameColor: '#FFFFFF',
    borderThickness: 'none',
    slideMs: 1100,
    timeMs: 850, // inside transition
    canvasW: 1080,
    canvasH: 1350
  });

  assert.equal(ctx.saveDepth, 0);
  const hasWhiteStroke = strokes.some((s) =>
    String(s.strokeStyle).toLowerCase().includes('255,255,255') ||
    String(s.strokeStyle).toLowerCase().includes('#fff')
  );
  assert.equal(hasWhiteStroke, false, `Tanpa Bingkai must never draw white edge borders, got ${JSON.stringify(strokes)}`);
});

test('clampNormCorners allows edge-flush [0, 1] placement without artificial margin', () => {
  const flushCorners = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 1, y: 1 },
    { x: 0, y: 1 }
  ];
  const clamped = clampNormCorners(flushCorners);
  assert.deepEqual(clamped, flushCorners, 'Corners must reach exact [0, 1] edges');
});

test('droste-pip preserves reference frame framing (no re-crop drift) and perspective homography across nested depths', () => {
  // Portrait innerRect 800x1000 (aspect 0.8), source image is 1600x1000 landscape (should cover-crop to sw=800, sh=1000 -> sx=400).
  // Wide destQuad (700x250): must keep 800x1000 crop (sx=400, sw=800), NOT re-crop to 700x250 (sx=0, sw=1600)!
  const ctx = createMockCtx();
  const wideRectQuad = [
    { x: 50, y: 350 },
    { x: 750, y: 350 },
    { x: 750, y: 600 },
    { x: 50, y: 600 }
  ];
  const landscapeImg = { width: 1600, height: 1000 };
  drawPhotoInQuad(ctx, landscapeImg, wideRectQuad, {
    fitMode: 'cover',
    refW: 800,
    refH: 1000
  });
  const imgDraws = ctx.ops.filter((op) => op.type === 'drawImage');
  assert.equal(imgDraws.length, 1);
  assert.equal(imgDraws[0].sw, 800, `Expected 4:5 reference crop width 800, got ${imgDraws[0].sw} (re-crop drift bug!)`);
  assert.equal(imgDraws[0].sx, 400, `Expected centered sx=400, got ${imgDraws[0].sx}`);

  // Also test perspective homography for nested quad: center point (0.5, 0.5) inside a perspective trapezoid
  // must lie at exact intersection of trapezoid diagonals (projective invariance), unlike bilinear midpoint!
  const trapQuad = [
    { x: 300, y: 100 }, // TL narrow top
    { x: 500, y: 100 }, // TR narrow top
    { x: 800, y: 600 }, // BR wide bottom
    { x: 0, y: 600 }    // BL wide bottom
  ];
  const centerPhoto = {
    targetCorners: [
      { x: 0.5, y: 0.5 },
      { x: 0.5, y: 0.5 },
      { x: 0.5, y: 0.5 },
      { x: 0.5, y: 0.5 }
    ]
  };
  const projected = computeTargetQuadInQuad(centerPhoto, trapQuad);
  // Diagonal intersection of (300,100)-(800,600) and (500,100)-(0,600):
  // Top width = 200, Bottom width = 800 -> ratio 1:4 from top to bottom -> y = 100 + (500 * 1 / 5) = 200!
  // Bilinear midpoint would give y = 350 (150px wrong!). Homography gives y = 200!
  assert.ok(
    Math.abs(projected[0].y - 200) < 1,
    `Expected true perspective vanishing-point intersection y=200, got y=${projected[0].y}`
  );
});
