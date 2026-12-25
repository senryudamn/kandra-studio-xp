import test from 'node:test';
import assert from 'node:assert/strict';
import { GestureController } from '../src/modules/gestures.js';
import {
  FILTERS,
  drawFilterPreviewSampleScene,
  renderFilterThumbnailToCtx
} from '../src/modules/filters.js';

function makeHand(pinch = false) {
  const pts = [
    { x: 0.50, y: 0.80, z: 0 },
    { x: 0.44, y: 0.74, z: 0 },
    { x: 0.39, y: 0.66, z: 0 },
    { x: 0.35, y: 0.59, z: 0 },
    { x: 0.31, y: 0.53, z: 0 },
    { x: 0.43, y: 0.54, z: 0 },
    { x: 0.42, y: 0.45, z: 0 },
    { x: 0.42, y: 0.39, z: 0 },
    { x: 0.42, y: 0.34, z: 0 },
    { x: 0.49, y: 0.52, z: 0 },
    { x: 0.49, y: 0.42, z: 0 },
    { x: 0.49, y: 0.36, z: 0 },
    { x: 0.49, y: 0.30, z: 0 },
    { x: 0.55, y: 0.54, z: 0 },
    { x: 0.56, y: 0.45, z: 0 },
    { x: 0.56, y: 0.39, z: 0 },
    { x: 0.56, y: 0.34, z: 0 },
    { x: 0.60, y: 0.58, z: 0 },
    { x: 0.62, y: 0.51, z: 0 },
    { x: 0.63, y: 0.46, z: 0 },
    { x: 0.64, y: 0.42, z: 0 }
  ];
  if (pinch) {
    pts[4] = { x: 0.425, y: 0.355, z: 0 };
    pts[3] = { x: 0.405, y: 0.42, z: 0 };
  }
  return pts;
}

test('GestureController blocks pinch filter changes when filterLocked is true', () => {
  let pinchCalls = 0;
  const gc = new GestureController({
    onPinchFilter: () => {
      pinchCalls += 1;
    }
  });
  gc.rawHands = [makeHand(true)];

  gc.update({
    dtMs: 30,
    stageW: 1280,
    stageH: 720,
    allowBasePinch: true,
    allowGestures: true,
    filterLocked: true
  });
  assert.equal(pinchCalls, 0, 'Pinch gesture must not switch filter while filterLocked is true');

  // Release hand, then pinch again while unlocked
  gc.rawHands = [];
  gc.update({ dtMs: 30, allowBasePinch: true, allowGestures: true, filterLocked: false });
  gc.rawHands = [makeHand(true)];
  gc.update({
    dtMs: 900,
    stageW: 1280,
    stageH: 720,
    allowBasePinch: true,
    allowGestures: true,
    filterLocked: false
  });
  assert.equal(pinchCalls, 1, 'Pinch gesture resumes switching filter once unlocked');
});

test('renderFilterThumbnailToCtx draws real visual preview across all filters cleanly', () => {
  const createCtx = () => {
    let depth = 0;
    const ops = [];
    const grad = { addColorStop() {} };
    return {
      get saveDepth() {
        return depth;
      },
      ops,
      canvas: { width: 120, height: 78 },
      fillStyle: '#000',
      strokeStyle: '#000',
      shadowColor: 'transparent',
      shadowBlur: 0,
      lineWidth: 1,
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      filter: 'none',
      font: '10px sans-serif',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      save() { depth += 1; },
      restore() { depth -= 1; },
      translate() {},
      rotate() {},
      scale() {},
      setLineDash() {},
      beginPath() {},
      closePath() {},
      rect() {},
      roundRect() {},
      arc() {},
      ellipse() {},
      moveTo() {},
      lineTo() {},
      quadraticCurveTo() {},
      bezierCurveTo() {},
      clip() {},
      fill() { ops.push('fill'); },
      stroke() { ops.push('stroke'); },
      fillRect() { ops.push('fillRect'); },
      clearRect() {},
      strokeRect() {},
      drawImage() { ops.push('drawImage'); },
      fillText() { ops.push('fillText'); },
      createLinearGradient() { return grad; },
      createRadialGradient() { return grad; },
      getImageData() {
        return { data: new Uint8ClampedArray(120 * 78 * 4).fill(140) };
      },
      putImageData() {}
    };
  };

  const sampleCtx = createCtx();
  drawFilterPreviewSampleScene(sampleCtx, 120, 78);
  assert.equal(sampleCtx.saveDepth, 0);
  assert.ok(sampleCtx.ops.length > 5, 'Sample portrait scene must draw visible shapes');

  const prevDoc = globalThis.document;
  globalThis.document = {
    createElement: () => {
      const c = { width: 120, height: 78, getContext: () => createCtx() };
      return c;
    }
  };
  try {
    const fakeSource = { width: 120, height: 78 };
    for (const f of FILTERS) {
      const ctx = createCtx();
      renderFilterThumbnailToCtx(ctx, fakeSource, 120, 78, f);
      assert.equal(ctx.saveDepth, 0, `${f.id} thumbnail save/restore must stay balanced`);
      assert.ok(ctx.ops.length > 0, `${f.id} thumbnail must render pixels`);
    }
  } finally {
    globalThis.document = prevDoc;
  }
});
