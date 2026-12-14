import test from 'node:test';
import assert from 'node:assert/strict';
import { GestureController, isOpenPalmPose } from '../src/modules/gestures.js';

function makeBaseHand(offsetX = 0, offsetY = 0) {
  const pts = [
    { x: 0.50, y: 0.80, z: 0 }, // 0: wrist
    { x: 0.44, y: 0.74, z: 0 }, // 1: thumb CMC
    { x: 0.39, y: 0.66, z: 0 }, // 2: thumb MCP
    { x: 0.35, y: 0.59, z: 0 }, // 3: thumb IP
    { x: 0.31, y: 0.53, z: 0 }, // 4: thumb TIP
    { x: 0.43, y: 0.54, z: 0 }, // 5: index MCP
    { x: 0.42, y: 0.45, z: 0 }, // 6: index PIP
    { x: 0.42, y: 0.39, z: 0 }, // 7: index DIP
    { x: 0.42, y: 0.34, z: 0 }, // 8: index TIP
    { x: 0.49, y: 0.52, z: 0 }, // 9: middle MCP
    { x: 0.49, y: 0.42, z: 0 }, // 10: middle PIP
    { x: 0.49, y: 0.36, z: 0 }, // 11: middle DIP
    { x: 0.49, y: 0.30, z: 0 }, // 12: middle TIP
    { x: 0.55, y: 0.54, z: 0 }, // 13: ring MCP
    { x: 0.56, y: 0.45, z: 0 }, // 14: ring PIP
    { x: 0.56, y: 0.39, z: 0 }, // 15: ring DIP
    { x: 0.56, y: 0.34, z: 0 }, // 16: ring TIP
    { x: 0.60, y: 0.58, z: 0 }, // 17: pinky MCP
    { x: 0.62, y: 0.51, z: 0 }, // 18: pinky PIP
    { x: 0.63, y: 0.46, z: 0 }, // 19: pinky DIP
    { x: 0.64, y: 0.42, z: 0 }  // 20: pinky TIP
  ];
  return pts.map((p) => ({ x: p.x + offsetX, y: p.y + offsetY, z: p.z }));
}

function makePinchHand() {
  const hand = makeBaseHand();
  hand[4] = { x: 0.425, y: 0.355, z: 0 };
  hand[3] = { x: 0.405, y: 0.42, z: 0 };
  return hand;
}

function makePeaceHand() {
  const hand = makeBaseHand();
  hand[4] = { x: 0.50, y: 0.61, z: 0 };
  hand[15] = { x: 0.54, y: 0.58, z: 0 };
  hand[16] = { x: 0.54, y: 0.63, z: 0 };
  hand[19] = { x: 0.60, y: 0.61, z: 0 };
  hand[20] = { x: 0.60, y: 0.66, z: 0 };
  return hand;
}

function makeDiamondHands() {
  const left = makeBaseHand(-0.14, 0);
  left[0] = { x: 0.35, y: 0.72, z: 0 };
  left[4] = { x: 0.47, y: 0.56, z: 0 };
  left[8] = { x: 0.47, y: 0.34, z: 0 };

  const right = makeBaseHand(0.14, 0);
  right[0] = { x: 0.65, y: 0.72, z: 0 };
  right[4] = { x: 0.51, y: 0.56, z: 0 };
  right[8] = { x: 0.51, y: 0.34, z: 0 };

  return [left, right];
}

test('isOpenPalmPose detects open palm and rejects pinch, peace, and tiny hands', () => {
  assert.equal(isOpenPalmPose(makeBaseHand(), 0.048), true);
  assert.equal(isOpenPalmPose(makePinchHand(), 0.048), false);
  assert.equal(isOpenPalmPose(makePeaceHand(), 0.048), false);

  const tiny = makeBaseHand().map((p) => ({
    x: 0.5 + (p.x - 0.5) * 0.15,
    y: 0.5 + (p.y - 0.5) * 0.15,
    z: 0
  }));
  assert.equal(isOpenPalmPose(tiny, 0.048), false);
});

test('live modes support pinch filter and open palm shutter while respecting canSpawnAirFrame gating', () => {
  let spawnCount = 0;
  let pinchCount = 0;
  let palmCount = 0;

  const ctrl = new GestureController({
    onSpawnFrame: () => { spawnCount += 1; },
    onPinchFilter: () => { pinchCount += 1; },
    onStripPalmShutter: () => { palmCount += 1; }
  });

  // 1. Two-hand diamond when canSpawnAirFrame=false must NOT spawn any trapezoid frame
  ctrl.rawHands = makeDiamondHands();
  let lastRes;
  for (let i = 0; i < 10; i += 1) {
    lastRes = ctrl.update({
      dtMs: 40,
      canSpawnAirFrame: false,
      enablePalmShutter: true,
      allowGestures: true
    });
  }
  assert.equal(spawnCount, 0);
  assert.equal(lastRes.spawnProgress, 0);
  assert.equal(lastRes.diamondCenter, null);

  // 2. Single-hand pinch triggers filter change
  ctrl.rawHands = [makePinchHand()];
  ctrl.update({ dtMs: 30, allowBasePinch: true, enablePalmShutter: true, allowGestures: true });
  assert.equal(pinchCount, 1);
  assert.equal(spawnCount, 0);

  // 3. Steady Open Palm hold triggers palm shutter once after hold duration (~1350ms)
  ctrl.rawHands = [makeBaseHand()];
  let sawIntermediateProgress = false;
  for (let i = 0; i < 40; i += 1) {
    const res = ctrl.update({
      dtMs: 50,
      palmHoldMs: 1350,
      enablePalmShutter: true,
      allowGestures: true
    });
    if (res.palmProgress > 0.1 && res.palmProgress < 1 && res.palmCenter) {
      sawIntermediateProgress = true;
    }
  }
  assert.equal(sawIntermediateProgress, true);
  assert.equal(palmCount, 1);
  assert.equal(spawnCount, 0);
  assert.equal(pinchCount, 1, 'open palm transition should not trigger accidental pinch');
});

test('diamond spawns air frame when allowed and open palm stays disabled when enablePalmShutter is false', () => {
  let spawnCount = 0;
  let palmCount = 0;

  const ctrl = new GestureController({
    onSpawnFrame: () => { spawnCount += 1; },
    onStripPalmShutter: () => { palmCount += 1; }
  });

  // Open palm held while enablePalmShutter=false must NOT advance palm shutter
  ctrl.rawHands = [makeBaseHand()];
  for (let i = 0; i < 35; i += 1) {
    const res = ctrl.update({
      dtMs: 50,
      enablePalmShutter: false,
      allowGestures: true
    });
    assert.equal(res.palmProgress, 0);
  }
  assert.equal(palmCount, 0);

  // Two-hand diamond when canSpawnAirFrame=true spawns 1 frame
  ctrl.rawHands = makeDiamondHands();
  for (let i = 0; i < 8; i += 1) {
    ctrl.update({
      dtMs: 40,
      canSpawnAirFrame: true,
      enablePalmShutter: true,
      allowGestures: true
    });
  }
  assert.equal(spawnCount, 1);
});
