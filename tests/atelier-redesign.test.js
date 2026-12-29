import test from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, UI_THEMES } from '../src/modules/config.js';
import { FILTERS, renderFilteredViewport } from '../src/modules/filters.js';
import { PRINT_TEMPLATES, STRIP_TEMPLATES } from '../src/modules/renderer.js';
import {
  LOOK_CATEGORIES,
  STUDIO_LOOK_PRESETS,
  filterLookPresetsByCategory,
  getAvailableLookPresets,
  rollRandomLook
} from '../src/modules/presetsCatalog.js';

function createMockCtx() {
  let depth = 0;
  const ops = [];
  return {
    get saveDepth() {
      return depth;
    },
    ops,
    canvas: { width: 320, height: 240 },
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    globalAlpha: 1,
    filter: 'none',
    shadowColor: 'transparent',
    shadowBlur: 0,
    font: '12px monospace',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    save() { depth += 1; },
    restore() { depth -= 1; },
    translate() {},
    rotate() {},
    scale() {},
    beginPath() {},
    closePath() {},
    rect() {},
    roundRect() {},
    arc() {},
    moveTo() {},
    lineTo() {},
    clip() {},
    fill() { ops.push({ type: 'fill', fillStyle: this.fillStyle }); },
    stroke() { ops.push({ type: 'stroke', strokeStyle: this.strokeStyle }); },
    fillText(txt) { ops.push({ type: 'fillText', txt }); },
    fillRect(x, y, w, h) { ops.push({ type: 'fillRect', x, y, w, h, fillStyle: this.fillStyle }); },
    strokeRect(x, y, w, h) { ops.push({ type: 'strokeRect', x, y, w, h }); },
    drawImage() { ops.push({ type: 'drawImage', filter: this.filter }); },
    createLinearGradient() { return { addColorStop() {} }; },
    createRadialGradient() { return { addColorStop() {} }; },
    getImageData(_x, _y, w, h) {
      const data = new Uint8ClampedArray(w * h * 4);
      for (let i = 0; i < w * h; i += 1) {
        const v = (i % w) < w * 0.45 ? 40 : 220;
        data[i * 4] = v;
        data[i * 4 + 1] = v;
        data[i * 4 + 2] = v;
        data[i * 4 + 3] = 255;
      }
      return { data, width: w, height: h };
    },
    putImageData() {}
  };
}

test('config supports Atelier workspace default, easy/pro studioTier, and atelier-noir theme', () => {
  assert.equal(DEFAULT_CONFIG.workspaceMode, 'atelier');
  assert.equal(DEFAULT_CONFIG.studioTier, 'pro');
  assert.equal(DEFAULT_CONFIG.language, 'id');
  assert.ok(UI_THEMES.some((t) => t.id === 'atelier-noir'));
});

test('filters catalog includes 4 geometric-art procedural filters (total 35) and inspect modes', () => {
  assert.equal(FILTERS.length, 35);
  for (const id of ['sobel-contour', 'delaunay-portrait', 'cobalt-dither', 'edge-architecture']) {
    const found = FILTERS.find((f) => f.id === id);
    assert.ok(found, `Missing procedural geometric filter: ${id}`);
    assert.equal(found.isPro, false);

    const ctx = createMockCtx();
    renderFilteredViewport(ctx, { width: 320, height: 240 }, 0, 0, 320, 240, found, 0.5);
    assert.equal(ctx.saveDepth, 0, `Unbalanced save/restore for filter ${id}`);
    assert.ok(ctx.ops.length > 0, `Expected drawing operations for filter ${id}`);
  }

  // Test compareRaw & edgeMapOnly inspection modes
  const edgeCtx = createMockCtx();
  renderFilteredViewport(edgeCtx, { width: 320, height: 240 }, 0, 0, 320, 240, FILTERS[0], 0, {
    edgeMapOnly: true
  });
  assert.equal(edgeCtx.saveDepth, 0);
  assert.ok(edgeCtx.ops.some((o) => o.type === 'stroke' || o.type === 'fillRect'));

  const rawCtx = createMockCtx();
  renderFilteredViewport(rawCtx, { width: 320, height: 240 }, 0, 0, 320, 240, FILTERS[4], 0, {
    compareRaw: true
  });
  assert.equal(rawCtx.saveDepth, 0);
  assert.equal(rawCtx.ops.filter((o) => o.type === 'drawImage')[0]?.filter, 'none');
});

test('presetsCatalog curates categorized 100-worlds inspired looks and rolls unlocked variations cleanly', () => {
  assert.ok(LOOK_CATEGORIES.length >= 5);
  assert.ok(STUDIO_LOOK_PRESETS.length >= 20);

  const nowNormal = new Date('2026-07-10T12:00:00');
  const unlockedNormal = getAvailableLookPresets(nowNormal);
  assert.ok(unlockedNormal.length >= 16);
  assert.ok(unlockedNormal.every((p) => !p.locked), 'Normal day unlocked presets must not include locked seasonal events');

  const rolledA = rollRandomLook({ currentLookId: unlockedNormal[0].id, now: nowNormal });
  assert.ok(rolledA && rolledA.id !== unlockedNormal[0].id);

  const geoOnly = filterLookPresetsByCategory(STUDIO_LOOK_PRESETS, 'geometric');
  assert.ok(geoOnly.length >= 4);
  const geoCompat = filterLookPresetsByCategory('geometric');
  assert.equal(geoCompat.length, geoOnly.length);

  const filterIds = new Set(FILTERS.map((f) => f.id));
  const printIds = new Set(PRINT_TEMPLATES.map((t) => t.id));
  const stripIds = new Set(STRIP_TEMPLATES.map((t) => t.id));
  for (const look of STUDIO_LOOK_PRESETS) {
    assert.ok(filterIds.has(look.filterId), `Look ${look.id} invalid filterId ${look.filterId}`);
    assert.ok(printIds.has(look.frameId), `Look ${look.id} invalid frameId ${look.frameId}`);
    assert.ok(stripIds.has(look.stripId), `Look ${look.id} invalid stripId ${look.stripId}`);
  }
});
