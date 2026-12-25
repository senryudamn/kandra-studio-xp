import test from 'node:test';
import assert from 'node:assert/strict';
import { clampWindowOffset } from '../src/hooks/useWindowDrag.js';

test('clampWindowOffset keeps window titlebar reachable within viewport bounds', () => {
  const bounds = { width: 1280, height: 800, rectWidth: 600, rectHeight: 400, originLeft: 20, originTop: 20 };

  assert.deepEqual(clampWindowOffset({ x: 50, y: 30 }, bounds), { x: 50, y: 30 });

  const pushedUp = clampWindowOffset({ x: 0, y: -200 }, bounds);
  assert.ok(pushedUp.y >= -20, `Expected top clamped inside viewport, got ${pushedUp.y}`);

  const pushedRight = clampWindowOffset({ x: 2000, y: 0 }, bounds);
  assert.ok(pushedRight.x <= bounds.width - bounds.originLeft - 120);

  const pushedLeft = clampWindowOffset({ x: -2000, y: 0 }, bounds);
  assert.ok(pushedLeft.x >= -(bounds.originLeft + bounds.rectWidth - 120));
});
