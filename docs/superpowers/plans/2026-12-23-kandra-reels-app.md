# Kandra Reels App (`Kandra_Reels.exe`) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build `Kandra_Reels.exe`, a new free, watermark-free 3:2 photo-to-video reel converter application inside Kandra Studio XP supporting 4 street-photography reel styles, customizable frame colors/thickness, client-side video export, and a voluntary post-export Trakteer appreciation modal.

**Architecture:** Pure HTML5 Canvas 2D timeline and transition renderer (`src/modules/reelRenderer.js`) paired with an isolated-iframe MediaPipe ImageSegmenter + deterministic local saliency fallback (`src/modules/subjectCutout.js`). A self-contained XP desktop window (`src/components/ReelsWindow.jsx`) manages photo ordering, gallery import, frame customization, live preview, and `MediaRecorder` export, triggering `src/components/ReelThankYouModal.jsx` after each completed export.

**Tech Stack:** React 19, Vite 6, Tailwind CSS v4, HTML5 Canvas 2D, `MediaRecorder` (`captureStream`), `@mediapipe/tasks-vision` (isolated iframe), Node.js native test runner (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-23-kandra-reels-app-design.md`

---

## Global Constraints

- Canvas export resolution is `1200 x 800` (exact 3:2 landscape) at `30` fps.
- Photo count per project is `2` minimum and `12` maximum; no audio track and no text/lyric overlays.
- All 4 video styles and exports are `100%` free with zero watermark and zero Kandra Pro gating.
- Frame border color (preset swatches + `<input type="color">`) and border thickness (`none`, `thin`, `medium`, `thick`) are always user-adjustable.
- Every completed export displays `ReelThankYouModal` thanking the user with voluntary Trakteer QR/link (`TRAKTEER_URL`) and a clear, non-coercive close button (plus `Escape` key support).
- Antislop mode `DURING`: follow existing XP OS themes (`xp`, `darkroom`, `coquette`, `aero`), mobile responsiveness (`<= 960px` without horizontal overflow, `>= 44px` tap targets), visible `:focus-visible` states, accessible labels, explicit empty/loading/error states, and no em-dash characters in UI copy.
- Must not collide with `/mediapipe/hands.js` global `window.Module` or trigger `BoothWindow` keyboard shortcuts while `ReelsWindow` is topmost or `ReelThankYouModal` is open.

## Review Focus

- **Galeri Foto import with mixed session formats:** Importing a 3-pose strip (`rawComposite._stripData.photos`), a live frame (`rawComposite._slotPhotos` with sparse empty slots), or a freeform composite (`dataUrl` fallback) without double-framing or crashing on empty slots.
- **Portrait / extreme aspect-ratio photos (`9:16`, `1:3`) and out-of-bounds target boxes:** Center-cover cropping (`cover`) vs. full-frame matte (`contain`) and clamping `normTarget` / `focusPoint` inside `[0.1, 0.9]` so PiP boxes never clip outside the canvas border.
- **Timeline edge cases (`0` or `1` photo, minimum `700ms` slide duration):** Preventing division-by-zero, negative transition windows, or `NaN` progress when photos are removed mid-preview.
- **Looping boundary (`last photo -> photo 1`) in `droste-pip` and `paper-cutout`:** Ensuring `timeMs = totalDurationMs` and wrap-around transitions map cleanly to `(photoIndex = last, nextIndex = 0)` without single-frame flashes.
- **Non-human subjects or offline segmentation:** Ensuring `subjectCutout.js` rejects degenerate AI masks (`coverage < 0.03` or `coverage > 0.90`) and generates a centered/user-positioned saliency silhouette cleanly offline.

---

### Task 1: Pure Reel Config, Timeline Math & Gallery Extractor

**Files:**
- Create: `src/modules/reelRenderer.js`
- Create: `tests/reel-engine.test.js`

**Interfaces:**
- Consumes: `galleryItems` shape from `src/hooks/useBoothEngine.js` (`{ dataUrl, rawComposite: { _stripData?: { photos }, _slotPhotos?: [] } }`)
- Produces:
  - Constants: `REEL_CANVAS_W`, `REEL_CANVAS_H`, `MIN_REEL_PHOTOS`, `MAX_REEL_PHOTOS`, `REEL_STYLES`, `REEL_FRAME_COLORS`, `REEL_BORDER_THICKNESSES`
  - `getStyleDefaultSettings(styleId: string) -> { frameColor: string, accentColor: string, borderThickness: string, slideMs: number, fitMode: string }`
  - `getBorderThicknessPx(thicknessId: string, canvasW?: number) -> number`
  - `clampNormBox(box: { cx: number, cy: number, scale: number }) -> { cx: number, cy: number, scale: number }`
  - `computeCoverRect(srcW: number, srcH: number, dstX: number, dstY: number, dstW: number, dstH: number) -> { sx, sy, sw, sh, dx, dy, dw, dh }`
  - `computeContainRect(srcW: number, srcH: number, dstX: number, dstY: number, dstW: number, dstH: number) -> { sx, sy, sw, sh, dx, dy, dw, dh }`
  - `computeReelTimeline(photoCount: number, slideMs?: number, styleId?: string) -> { valid: boolean, photoCount: number, segmentMs: number, holdMs: number, transitionMs: number, totalMs: number }`
  - `sampleTimelineAt(timeline, timeMs: number) -> { segmentIdx: number, nextIdx: number, localMs: number, inTransition: boolean, transProgress: number }`
  - `extractGalleryPhotoSources(galleryItems: Array) -> Array<{ id: string, label: string, canvas?: HTMLCanvasElement, dataUrl?: string }>`

- [ ] **Step 1: Write failing unit tests for config, timeline, clamping, fit geometry, and gallery extraction**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  REEL_CANVAS_W,
  REEL_CANVAS_H,
  REEL_STYLES,
  getStyleDefaultSettings,
  getBorderThicknessPx,
  clampNormBox,
  computeCoverRect,
  computeContainRect,
  computeReelTimeline,
  sampleTimelineAt,
  extractGalleryPhotoSources
} from '../src/modules/reelRenderer.js';

test('REEL_STYLES defines 4 free styles with defaults', () => {
  assert.equal(REEL_STYLES.length, 4);
  assert.deepEqual(REEL_STYLES.map((s) => s.id), ['droste-pip', 'bw-bloom', 'tilted-card', 'paper-cutout']);
  assert.equal(getStyleDefaultSettings('droste-pip').borderThickness, 'thick');
  assert.equal(getStyleDefaultSettings('tilted-card').borderThickness, 'none');
  assert.equal(getStyleDefaultSettings('paper-cutout').frameColor, '#F3EFE2');
});

test('timeline handles <2 photos safely and loops seamlessly for 3 photos', () => {
  assert.equal(computeReelTimeline(0, 1100, 'droste-pip').valid, false);
  assert.equal(computeReelTimeline(1, 1100, 'droste-pip').totalMs, 0);
  const tl = computeReelTimeline(3, 700, 'paper-cutout');
  assert.equal(tl.valid, true);
  assert.ok(tl.holdMs > 0 && tl.transitionMs > 0);
  const wrap = sampleTimelineAt(tl, tl.totalMs - 10);
  assert.equal(wrap.segmentIdx, 2);
  assert.equal(wrap.nextIdx, 0);
  assert.equal(wrap.inTransition, true);
});

test('clampNormBox and cover/contain rects handle portrait inputs cleanly', () => {
  const clamped = clampNormBox({ cx: 1.4, cy: -0.2, scale: 0.99 });
  assert.ok(clamped.cx <= 0.85 && clamped.cy >= 0.15 && clamped.scale <= 0.55);
  const cover = computeCoverRect(900, 1600, 0, 0, REEL_CANVAS_W, REEL_CANVAS_H);
  assert.equal(cover.dw, REEL_CANVAS_W);
  assert.equal(cover.dh, REEL_CANVAS_H);
  const contain = computeContainRect(900, 1600, 20, 20, 1160, 760);
  assert.ok(contain.dw < 1160 && contain.dh === 760);
});

test('extractGalleryPhotoSources unpacks strip & slot arrays with fallback', () => {
  const fakeCanvasA = { width: 640, height: 480 };
  const fakeCanvasB = { width: 640, height: 480 };
  const items = [
    { id: 's1', filterName: 'CCD', timestamp: '10:00', rawComposite: { _stripData: { photos: [fakeCanvasA, null, fakeCanvasB] } }, dataUrl: 'data:image/png;base64,X' },
    { id: 's2', filterName: '35mm', timestamp: '10:05', rawComposite: null, dataUrl: 'data:image/png;base64,Y' }
  ];
  const out = extractGalleryPhotoSources(items);
  assert.equal(out.length, 3);
  assert.equal(out[0].canvas, fakeCanvasA);
  assert.equal(out[1].canvas, fakeCanvasB);
  assert.equal(out[2].dataUrl, 'data:image/png;base64,Y');
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/reel-engine.test.js`
Expected: FAIL (`Cannot find module '../src/modules/reelRenderer.js'`).

- [ ] **Step 3: Implement pure config, geometry, timeline, and gallery extraction in `src/modules/reelRenderer.js`**

Implement all exported constants and pure functions listed in `Interfaces`. Ensure `getBorderThicknessPx` maps `none -> 0`, `thin -> Math.round(canvasW * 0.015)`, `medium -> Math.round(canvasW * 0.032)`, `thick -> Math.round(canvasW * 0.052)`, and `computeReelTimeline` clamps `slideMs` between `700` and `3000` with `transitionMs` bounded inside `[220, Math.floor(segmentMs * 0.62)]`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/reel-engine.test.js`
Expected: PASS (all 4 test cases pass).

---

### Task 2: Canvas 2D Render Engine for All 4 Reel Styles

**Files:**
- Modify: `src/modules/reelRenderer.js`
- Modify: `tests/reel-engine.test.js`

**Interfaces:**
- Consumes: Task 1 helpers + optional `silhouettes` array (`{ bwGlowCanvas, duotoneCanvas, solidSilhouetteCanvas, focusPoint }`) from Task 3
- Produces:
  - `renderReelFrame(ctx, state) -> { segmentIdx: number, nextIdx: number, inTransition: boolean }`
  - `computeTargetRectPx(normBox: { cx, cy, scale }, innerRect: { x, y, w, h }) -> { x, y, w, h }`

- [ ] **Step 1: Add failing tests for `computeTargetRectPx` and `renderReelFrame` across all 4 styles**

Create a lightweight mock CanvasRenderingContext2D recorder in `tests/reel-engine.test.js` tracking `save`/`restore` balance, `fillRect`, `drawImage`, and `fillStyle` calls. Verify `renderReelFrame` renders cleanly during both hold (`timeMs = 100`) and transition (`timeMs = tl.holdMs + tl.transitionMs * 0.5`) for `droste-pip`, `bw-bloom`, `tilted-card`, and `paper-cutout` with custom `frameColor`, `accentColor`, `borderThickness`, and `fitMode: 'contain'`, asserting balanced `save === restore` counts and zero thrown errors.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/reel-engine.test.js`
Expected: FAIL (`renderReelFrame is not a function`).

- [ ] **Step 3: Implement `computeTargetRectPx` and `renderReelFrame` in `src/modules/reelRenderer.js`**

Decompose cleanly into shared helpers:
- `drawGradedPhoto(ctx, photo, rect, { fitMode, matteColor, gradeMode })`: handles `cover` vs `contain` and optional CSS-filter / pixel-safe color grading (`warm`, `bw-high`, `urban-cool`, `natural`) with fallback when `ctx.filter` is unsupported.
- `drawOuterFrame(ctx, canvasW, canvasH, frameColor, borderPx)`: paints crisp outer matte border around the 3:2 viewport.
- 4 transition renderers:
  1. `droste-pip`: interpolates eased zoom-out of `currPhoto` from `innerRect` down into `nextPhoto`'s `targetRect` (with subtle inner white/frame hairline) while `nextPhoto` fades/scales gently into `innerRect`.
  2. `bw-bloom`: high-contrast monochrome photos; during transition bridges with glowing white silhouette (`bwGlowCanvas` with multi-pass soft shadow/alpha bloom) over `currPhoto` -> brief silhouette pre-reveal over `nextPhoto` before snapping crisp.
  3. `tilted-card`: holds `currPhoto` longer, then rotates (`~-8deg` to `+7deg` configurable per slide parity) and scales down into a bordered physical photo-card landing at `nextPhoto`'s target coordinates over cool/muted urban `nextPhoto`.
  4. `paper-cutout`: alternates crisp beat-cut phases during transition over `frameColor` (paper canvas) — `0..0.38`: `duotoneCanvas` cutout on paper; `0.38..0.72`: `solidSilhouetteCanvas` of `nextPhoto` on paper; `0.72..1.0`: expanding organic polygonal/iris mask revealing full `nextPhoto`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/reel-engine.test.js`
Expected: PASS.

---

### Task 3: Subject Cutout & Saliency Fallback Module

**Files:**
- Create: `src/modules/subjectCutout.js`
- Modify: `tests/reel-engine.test.js`

**Interfaces:**
- Consumes: `@mediapipe/tasks-vision` CDN + model URLs (isolated iframe pattern matching `src/modules/virtualBackground.js`)
- Produces:
  - Pure testable helpers:
    - `computeMaskCoverage(alphaBytes: Uint8ClampedArray) -> number` (returns ratio `0..1` of foreground pixels `>= 128`)
    - `isMaskUsable(coverage: number) -> boolean` (`coverage >= 0.03 && coverage <= 0.90`)
    - `buildFallbackSaliencyMask(rgbaBytes: Uint8ClampedArray, width: number, height: number, focusPoint?: { x: number, y: number }) -> Uint8ClampedArray`
  - Browser helpers:
    - `createSubjectCutoutAssets(sourceCanvas: HTMLCanvasElement, options: { accentColor: string, focusPoint?: { x: number, y: number }, useAi?: boolean }) -> Promise<{ maskSource: 'ai' | 'fallback', bwGlowCanvas: HTMLCanvasElement, duotoneCanvas: HTMLCanvasElement, solidSilhouetteCanvas: HTMLCanvasElement }>`

- [ ] **Step 1: Write failing tests for mask coverage validation and local saliency fallback**

Test `computeMaskCoverage` on empty (`0`), half (`0.5`), and full (`1.0`) masks; test `isMaskUsable` rejects `<0.03` and `>0.90` and accepts `0.25`; test `buildFallbackSaliencyMask` on a synthetic `32x24` RGBA array with a bright/contrasty subject at `focusPoint = { x: 0.7, y: 0.5 }` yields higher alpha near `(0.7, 0.5)` than in far background corners.

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/reel-engine.test.js`
Expected: FAIL (`Cannot find module '../src/modules/subjectCutout.js'`).

- [ ] **Step 3: Implement `src/modules/subjectCutout.js`**

Write `computeMaskCoverage`, `isMaskUsable`, `buildFallbackSaliencyMask` (center/focus-weighted local luminance & gradient contrast segmentation), and `createSubjectCutoutAssets` (reusing an isolated same-origin hidden iframe for `@mediapipe/tasks-vision` `ImageSegmenter` with lazy singleton boot and clean fallback if offline/blocked/degenerate mask). Also generate `bwGlowCanvas` (bright white silhouette + radial bloom), `duotoneCanvas` (subject pixels mapped to crisp duotone using `accentColor`), and `solidSilhouetteCanvas` (solid `accentColor` cutout) so `reelRenderer.js` renders at steady 30fps without per-frame pixel loops.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/reel-engine.test.js`
Expected: PASS.

---

### Task 4: `ReelsWindow.jsx`, `ReelThankYouModal.jsx` & SVG Icon

**Files:**
- Modify: `src/components/XpSvgSprite.jsx`
- Create: `src/components/ReelsWindow.jsx`
- Create: `src/components/ReelThankYouModal.jsx`

**Interfaces:**
- Consumes: `reelRenderer.js`, `subjectCutout.js`, `TRAKTEER_URL` (`src/modules/pro.js`), `BRAND_INFO` (`src/modules/config.js`), `galleryItems`, `saweriaQrUrl`
- Produces:
  - `<ReelsWindow winState galleryItems onFocus onMinimize onClose onExportComplete />`
  - `<ReelThankYouModal open exportResult saweriaQrUrl onClose />`
  - `#ico-reel` SVG `<symbol>` in `XpSvgSprite.jsx`

- [ ] **Step 1: Add `#ico-reel` symbol to `src/components/XpSvgSprite.jsx`**

Add a crisp 24x24 filmstrip/reel vector `<symbol id="ico-reel">` matching existing `stroke="currentColor"` `strokeWidth="2"` geometry.

- [ ] **Step 2: Build `src/components/ReelsWindow.jsx`**

Implement the XP desktop application window (`Kandra_Reels.exe`) with:
- Standard `.xp-titlebar` with minimize & close buttons.
- **Left/Top Stage Column**:
  - 3:2 responsive `<canvas width={1200} height={800}>` preview stage.
  - Honest empty state when `< 2` photos ("Tambahkan minimal 2 foto untuk memutar & mengekspor video 3:2.") and loading indicator while generating cutouts or rendering export.
  - Error banner if file load fails or `MediaRecorder` is unsupported.
  - Interactive pointer click/drag directly on the preview canvas when "Atur Titik Target / Fokus Subjek" is active (updates `targetBox` for `droste-pip`/`tilted-card` or `focusPoint` for `bw-bloom`/`paper-cutout` on the selected slide).
  - Playback bar: `Putar / Jeda`, progress scrubber, current photo counter (`Foto 1/4`), and `Ekspor Video (Gratis)`.
- **Right/Bottom Controls Column**:
  - Photo strip tray: Upload multi-foto (max 12), `Ambil dari Galeri (N)`, reorder (`<` / `>`), delete (`x`), and reset.
  - 4 Style cards (`Droste Frame`, `B&W Bloom`, `Tilted Card`, `Paper Cutout`) with live default frame updates when switching styles.
  - Frame controls: Ketebalan (`Tanpa Bingkai`, `Tipis`, `Sedang`, `Tebal`), Preset Swatches + `<input type="color">` picker, plus Accent Duotone color picker when `paper-cutout` is active.
  - Fit mode toggle (`Isi Penuh 3:2` vs `Muat Utuh`) & slide speed slider (`0.7s`–`3.0s`).
  - Export pipeline: runs deterministic 30fps `requestAnimationFrame` loop over `totalMs` driving `canvas.captureStream(30)` + `MediaRecorder`, triggers automatic file download (`Kandra_Reels_<style>_<timestamp>.mp4` or `.webm`), and calls `onExportComplete({ url, filename, mimeType, photoCount, styleName })`.

- [ ] **Step 3: Build `src/components/ReelThankYouModal.jsx`**

Implement the voluntary post-export appreciation dialog:
- `role="dialog"`, `aria-modal="true"`, closes on backdrop click or `Escape` or explicit close button.
- Warm thank-you header ("Terima kasih sudah membuat video di Kandra Reels!"), confirmation that the watermark-free video is ready, plus `Unduh Ulang Video` button.
- Voluntary Trakteer support block: displays `saweriaQrUrl` QR image (when generated), short zero-pressure message ("Suka dengan fitur ini? Kamu bisa traktir kreator lewat Trakteer untuk bantu website ini terus berkembang. Tanpa paksaan!"), `Buka Halaman Trakteer` link (`TRAKTEER_URL`), and prominent `Tutup / Buat Video Lagi` button.

- [ ] **Step 4: Verify Vite build compiles new components cleanly**

Run: `npm run build`
Expected: PASS with zero syntax/import errors.

---

### Task 5: Desktop OS Integration, 4-Theme CSS, Keyboard Isolation & Full Verification

**Files:**
- Modify: `src/hooks/useBoothEngine.js`
- Modify: `src/components/DesktopWorkspace.jsx`
- Modify: `src/components/TaskbarAndMenus.jsx`
- Modify: `src/App.jsx`
- Modify: `src/styles/main.css`

**Interfaces:**
- Consumes: `ReelsWindow`, `ReelThankYouModal`, `modals.reelThankYou`, `windows.reels`

- [ ] **Step 1: Add `reels` window & `reelThankYou` modal state + keyboard isolation in `src/hooks/useBoothEngine.js`**

- Add `reels: { open: false, minimized: false, z: 23 }` to initial `windows` state.
- Add `reelThankYou: false` to initial `modals` state and include `'reelThankYou'` at top priority in `modalOrder` so `Escape` closes `ReelThankYouModal` first.
- In global `keydown` handler, guard booth shortcuts (`Space`, `F`, `L`, `R`, `Enter`, `1-6`) so they only fire when `booth` is the active topmost open window (`windowsRef.current.booth.z >= (windowsRef.current.reels?.z || 0)` or `reels` is closed/minimized).

- [ ] **Step 2: Wire Desktop Shortcut, Start Menu, Taskbar, and `App.jsx`**

- `DesktopWorkspace.jsx`: accept `onOpenReels` and render Desktop shortcut button `"Kandra Reels"` using `#ico-reel` and `.xp-art-reel`.
- `TaskbarAndMenus.jsx`: add `{ id: 'reels', label: 'Reels', fullLabel: 'Kandra Reels', icon: 'ico-reel' }` to `taskButtons` and add `"Kandra Reels 3:2"` to `StartMenu` left column.
- `App.jsx`: store `reelExportResult` state, render `<ReelsWindow>` (passing `windows.reels`, `galleryItems`, `onFocus`, `onMinimize`, `onClose`, and `onExportComplete`), and render `<ReelThankYouModal>` wired to `modals.reelThankYou` and `saweriaQrUrl`.

- [ ] **Step 3: Add `.win-reels`, `.xp-art-reel`, 4-theme overrides, and mobile layout in `src/styles/main.css`**

- Desktop positioning `.win-reels` matching `.win-comments` bounds cleanly above taskbar (`z-index` managed by `winState.z`).
- Mobile (`@media (max-width: 960px)`): full-width single-column scrollable layout (`top: 8px; left: 8px; right: 8px; bottom: 44px`), `>= 44px` button/control tap targets, zero horizontal overflow.
- Theme overrides for `darkroom`, `coquette`, and `aero` ensuring WCAG AA contrast across `.win-reels` panels, style cards, and controls.

- [ ] **Step 4: Run all automated tests and production build**

Run:
- `node --test tests/*.test.js`
- `npm run build`
Expected: All existing 14 tests + all new `reel-engine.test.js` tests PASS; `vite build` succeeds with zero errors.

- [ ] **Step 5: Browser end-to-end verification (Desktop & Mobile)**

Start local dev server (`npm run dev`), inspect via Playwright/browser across desktop (`1280x800`) and mobile (`390x844`) viewports and all 4 themes:
- Open `Kandra_Reels.exe` from Desktop shortcut & Start Menu.
- Verify empty state (`<2` photos), upload test images, reorder, adjust frame color/thickness, switch all 4 styles (`droste-pip`, `bw-bloom`, `tilted-card`, `paper-cutout`), test `Play/Pause`, export video, verify `ReelThankYouModal` opens with Trakteer link/QR and closes via button & `Escape`, and verify zero console errors or horizontal overflow.
