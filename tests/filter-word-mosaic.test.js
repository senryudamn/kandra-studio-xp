import test from 'node:test';
import assert from 'node:assert/strict';
import { FILTERS, getFilterById, renderFilteredViewport } from '../src/modules/filters.js';

test('FILTERS includes free Word Mosaic 99 filter', () => {
  const f = getFilterById('word-mosaic');
  assert.equal(f.id, 'word-mosaic');
  assert.equal(f.isPro, false);
  assert.equal(f.effect, 'word-mosaic');
  assert.ok(FILTERS.length >= 31);
});

test('renderFilteredViewport renders word-mosaic as paper calligram silhouette driven by luminance', () => {
  const fillRects = [];
  const textDraws = [];
  let drawImagesCount = 0;
  let depth = 0;

  // Mock 2D document scratch canvas that returns bright paper left/right and dark face silhouette in center
  const prevDoc = globalThis.document;
  globalThis.document = {
    createElement() {
      let cw = 64;
      let ch = 48;
      return {
        get width() { return cw; },
        set width(v) { cw = v; },
        get height() { return ch; },
        set height(v) { ch = v; },
        getContext() {
          return {
            clearRect() {},
            drawImage() {},
            getImageData(sx, sy, sw, sh) {
              const data = new Uint8ClampedArray(sw * sh * 4);
              for (let r = 0; r < sh; r += 1) {
                for (let c = 0; c < sw; c += 1) {
                  const nx = (c + 0.5) / sw;
                  const ny = (r + 0.5) / sh;
                  const isFace = Math.hypot((nx - 0.5) * 1.4, ny - 0.45) < 0.28;
                  const v = isFace ? 28 : 242;
                  const i = (r * sw + c) * 4;
                  data[i] = v;
                  data[i + 1] = v;
                  data[i + 2] = v;
                  data[i + 3] = 255;
                }
              }
              return { data };
            }
          };
        }
      };
    }
  };

  try {
    const ctx = {
      canvas: { width: 640, height: 480 },
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      globalAlpha: 1,
      filter: 'none',
      font: '10px Georgia',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      save() { depth += 1; },
      restore() { depth -= 1; },
      beginPath() {},
      rect() {},
      clip() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
      fillRect(rx, ry, rw, rh) {
        fillRects.push({ rx, ry, rw, rh, fillStyle: this.fillStyle, alpha: this.globalAlpha });
      },
      drawImage() { drawImagesCount += 1; },
      fillText(txt, tx, ty) {
        textDraws.push({
          txt,
          tx,
          ty,
          alpha: this.globalAlpha,
          fillStyle: this.fillStyle,
          font: this.font
        });
      }
    };

    renderFilteredViewport(ctx, { width: 320, height: 240 }, 0, 0, 320, 240, getFilterById('word-mosaic'), 0.5);
    assert.equal(depth, 0);
    assert.equal(drawImagesCount, 0, 'Calligram silhouette must form face purely via text without raw drawImage underneath');
    assert.ok(fillRects.length >= 1, 'Expected warm off-white paper backdrop fillRect');
    assert.match(String(fillRects[0].fillStyle).toLowerCase(), /#f/, 'Expected light paper background for calligram');
    assert.ok(textDraws.length > 80, `Expected dense continuous calligram lines, got ${textDraws.length}`);

    const centerFaceDraws = textDraws.filter((d) => d.tx >= 115 && d.tx <= 205 && d.ty >= 75 && d.ty <= 145);
    const outerBgDraws = textDraws.filter((d) => d.tx < 55 || d.tx > 265);
    assert.ok(centerFaceDraws.length > 4 && outerBgDraws.length > 4);
    const avgFaceAlpha = centerFaceDraws.reduce((s, d) => s + d.alpha, 0) / centerFaceDraws.length;
    const avgBgAlpha = outerBgDraws.reduce((s, d) => s + d.alpha, 0) / outerBgDraws.length;
    assert.ok(
      avgFaceAlpha > avgBgAlpha + 0.3,
      `Dark silhouette region text must be much bolder/darker (${avgFaceAlpha.toFixed(2)}) than background (${avgBgAlpha.toFixed(2)})`
    );
    assert.ok(
      centerFaceDraws.some((d) => String(d.font).includes('700') || String(d.font).includes('800')),
      'Silhouette words should use bold weights in shadow zones'
    );
  } finally {
    globalThis.document = prevDoc;
  }
});
