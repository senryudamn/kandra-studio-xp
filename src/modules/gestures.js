function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function polygonArea(pts) {
  let sum = 0;
  for (let i = 0; i < pts.length; i += 1) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % pts.length];
    sum += p1.x * p2.y - p2.x * p1.y;
  }
  return Math.abs(sum) * 0.5;
}

function clampPointToRect(pt, clampRect) {
  const minX = clampRect.x;
  const minY = clampRect.y;
  const maxX = clampRect.x + clampRect.w;
  const maxY = clampRect.y + clampRect.h;
  return {
    x: Math.max(minX, Math.min(maxX, pt.x)),
    y: Math.max(minY, Math.min(maxY, pt.y))
  };
}

// Petakan koordinat kamera (0..1) 1:1 ke piksel kotak kamera / tile LDR (mengikuti crop drawCover)
function mapLandmarkToStage(lm, stageW, stageH, mirrorCamera, tileRect, sourceAspect = 16 / 9) {
  const uCam = mirrorCamera ? 1 - lm.x : lm.x;
  const vCam = lm.y;

  if (!tileRect) {
    return {
      x: Math.max(0, Math.min(stageW, uCam * stageW)),
      y: Math.max(0, Math.min(stageH, vCam * stageH))
    };
  }

  const dstRatio = tileRect.w / Math.max(1, tileRect.h);
  const srcRatio = sourceAspect > 0.2 ? sourceAspect : 16 / 9;

  let uTile = uCam;
  let vTile = vCam;
  if (srcRatio > dstRatio) {
    uTile = (uCam - 0.5) * (srcRatio / dstRatio) + 0.5;
  } else {
    vTile = (vCam - 0.5) * (dstRatio / srcRatio) + 0.5;
  }

  uTile = Math.max(-0.04, Math.min(1.04, uTile));
  vTile = Math.max(-0.04, Math.min(1.04, vTile));

  return {
    x: Math.max(tileRect.x, Math.min(tileRect.x + tileRect.w, tileRect.x + uTile * tileRect.w)),
    y: Math.max(tileRect.y, Math.min(tileRect.y + tileRect.h, tileRect.y + vTile * tileRect.h))
  };
}

function orderQuadCorners(rawPts, prevCorners = null) {
  let cx = 0;
  let cy = 0;
  rawPts.forEach((p) => {
    cx += p.x;
    cy += p.y;
  });
  cx /= 4;
  cy /= 4;

  const sorted = [...rawPts].sort(
    (a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx)
  );

  if (prevCorners && prevCorners.length === 4) {
    let bestShift = 0;
    let bestCost = Infinity;
    for (let shift = 0; shift < 4; shift += 1) {
      let cost = 0;
      for (let i = 0; i < 4; i += 1) {
        cost += dist2D(sorted[(i + shift) % 4], prevCorners[i]);
      }
      if (cost < bestCost) {
        bestCost = cost;
        bestShift = shift;
      }
    }
    return [0, 1, 2, 3].map((i) => sorted[(i + bestShift) % 4]);
  }

  let bestShift = 0;
  let bestScore = Infinity;
  for (let shift = 0; shift < 4; shift += 1) {
    const p0 = sorted[shift];
    const p1 = sorted[(shift + 1) % 4];
    const midY = (p0.y + p1.y) * 0.5;
    const score = midY + p0.x * 0.02;
    if (score < bestScore) {
      bestScore = score;
      bestShift = shift;
    }
  }
  return [0, 1, 2, 3].map((i) => sorted[(i + bestShift) % 4]);
}

function quadToRectMeta(corners) {
  const [tl, tr, br, bl] = corners;
  const x = (tl.x + tr.x + br.x + bl.x) * 0.25;
  const y = (tl.y + tr.y + br.y + bl.y) * 0.25;
  const width = (dist2D(tl, tr) + dist2D(bl, br)) * 0.5;
  const height = (dist2D(tl, bl) + dist2D(tr, br)) * 0.5;
  const angle = Math.atan2(tr.y - tl.y, tr.x - tl.x);
  return { corners, x, y, width, height, angle };
}

function expandInitialQuad(corners, clampRect, minSpan = 165) {
  const meta = quadToRectMeta(corners);
  const currentSpan = Math.min(meta.width, meta.height);
  if (currentSpan >= minSpan) return corners;
  const scale = Math.min(2.6, minSpan / Math.max(36, currentSpan));
  return corners.map((p) =>
    clampPointToRect(
      {
        x: meta.x + (p.x - meta.x) * scale,
        y: meta.y + (p.y - meta.y) * scale
      },
      clampRect
    )
  );
}

export function isOpenPalmPose(hand, pinchSensitivity = 0.048) {
  if (!Array.isArray(hand) || hand.length < 21) return false;
  const wrist = hand[0];
  if (dist2D(hand[9], wrist) <= 0.065) return false;

  const fingersOpen =
    dist2D(hand[8], wrist) > dist2D(hand[6], wrist) * 1.14 &&
    dist2D(hand[12], wrist) > dist2D(hand[10], wrist) * 1.14 &&
    dist2D(hand[16], wrist) > dist2D(hand[14], wrist) * 1.14 &&
    dist2D(hand[20], wrist) > dist2D(hand[18], wrist) * 1.10;
  if (!fingersOpen) return false;

  const thumbOpen =
    dist2D(hand[4], hand[8]) > Math.max(pinchSensitivity * 1.75, 0.08) &&
    dist2D(hand[4], hand[17]) > dist2D(hand[2], hand[17]) * 1.12 &&
    dist2D(hand[4], hand[5]) > 0.045;
  if (!thumbOpen) return false;

  return dist2D(hand[8], hand[20]) > dist2D(hand[5], hand[17]) * 0.85;
}

export class GestureController {
  constructor({ onSpawnFrame, onUpdateActiveFrame, onPinchFilter, onLockFrame, onStripPalmShutter } = {}) {
    this.onSpawnFrame = onSpawnFrame || (() => {});
    this.onUpdateActiveFrame = onUpdateActiveFrame || (() => {});
    this.onPinchFilter = onPinchFilter || (() => {});
    this.onLockFrame = onLockFrame || (() => {});
    this.onStripPalmShutter = onStripPalmShutter || (() => {});

    this.hands = null;
    this.rawHands = [];
    this.isSending = false;
    this.confidence = 0.62;
    this.pinchSensitivity = 0.048;

    this.spawnHoldMs = 0;
    this.holdMs = 0;
    this.palmHoldMs = 0;
    this.holdAnchorCorners = null;
    this.smoothedCorners = null;
    this.wasPinching = false;
    this.lastPinchAt = -Infinity;
    this.lastSpawnAt = -Infinity;
    this.lastLockAt = -Infinity;
    this.lastPalmAt = -Infinity;
  }

  init({ gestureConfidence = 0.62, pinchSensitivity = 0.048 } = {}) {
    this.confidence = gestureConfidence;
    this.pinchSensitivity = pinchSensitivity;

    if (typeof window === 'undefined' || typeof window.Hands !== 'function') {
      return;
    }

    this.hands = new window.Hands({
      locateFile: (file) => `/mediapipe/${file}`
    });

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: this.confidence,
      minTrackingConfidence: Math.max(0.45, this.confidence - 0.08)
    });

    this.hands.onResults((res) => {
      this.rawHands = res && Array.isArray(res.multiHandLandmarks) ? res.multiHandLandmarks : [];
    });
  }

  setCalibration({ gestureConfidence, pinchSensitivity } = {}) {
    if (typeof gestureConfidence === 'number') this.confidence = gestureConfidence;
    if (typeof pinchSensitivity === 'number') this.pinchSensitivity = pinchSensitivity;

    if (this.hands) {
      this.hands.setOptions({
        minDetectionConfidence: this.confidence,
        minTrackingConfidence: Math.max(0.45, this.confidence - 0.08)
      });
    }
  }

  resetHold() {
    this.holdMs = 0;
    this.spawnHoldMs = 0;
    this.palmHoldMs = 0;
    this.holdAnchorCorners = null;
    this.smoothedCorners = null;
    this.wasPinching = false;
  }

  notifyFrameLocked() {
    this.resetHold();
    this.lastLockAt = performance.now();
  }

  async processVideoFrame(videoEl) {
    if (!this.hands || this.isSending || !videoEl || videoEl.readyState < 2) return;
    this.isSending = true;
    try {
      await this.hands.send({ image: videoEl });
    } catch {
      // Abaikan frame yang gagal diproses
    } finally {
      this.isSending = false;
    }
  }

  update({
    dtMs = 16,
    stageW = 1280,
    stageH = 720,
    mirrorCamera = true,
    activeFrame = null,
    lockHoldMs = 2000,
    palmHoldMs = 1350,
    boothMode = 'freeform',
    allowGestures = true,
    tileRect = null,
    clampRect = null,
    sourceAspect = 16 / 9
  }) {
    const safeClamp = clampRect || {
      x: 14,
      y: 14,
      w: stageW - 28,
      h: stageH - 28
    };

    const camHands = this.rawHands.map((hand) =>
      hand.map((lm) => ({
        x: mirrorCamera ? 1 - lm.x : lm.x,
        y: lm.y,
        z: lm.z
      }))
    );

    const mappedHands = this.rawHands.map((hand) =>
      hand.map((lm) => {
        const pt = mapLandmarkToStage(lm, stageW, stageH, mirrorCamera, tileRect, sourceAspect);
        return { x: pt.x / stageW, y: pt.y / stageH, z: lm.z };
      })
    );

    if (!allowGestures) {
      this.holdMs = 0;
      this.spawnHoldMs = 0;
      this.palmHoldMs = 0;
      this.holdAnchorCorners = null;
      this.smoothedCorners = null;
      return { mappedHands, holdProgress: 0, spawnProgress: 0, diamondCenter: null, palmProgress: 0, palmCenter: null };
    }

    const now = performance.now();

    if (boothMode === 'strip') {
      this.holdMs = 0;
      this.spawnHoldMs = 0;
      this.holdAnchorCorners = null;
      this.smoothedCorners = null;

      let bestPalmIdx = -1;
      let bestPalmSpan = 0;
      camHands.forEach((hand, idx) => {
        if (isOpenPalmPose(hand, this.pinchSensitivity)) {
          const span = dist2D(hand[9], hand[0]);
          if (span > bestPalmSpan) {
            bestPalmSpan = span;
            bestPalmIdx = idx;
          }
        }
      });

      if (bestPalmIdx >= 0 && now - this.lastPalmAt > 2600) {
        this.palmHoldMs += dtMs;
        this.wasPinching = false;
        const palmLm = mappedHands[bestPalmIdx]?.[9];
        const palmCenter = palmLm ? { x: palmLm.x * stageW, y: palmLm.y * stageH } : null;
        const palmProgress = Math.min(1, this.palmHoldMs / Math.max(500, palmHoldMs));
        if (this.palmHoldMs >= palmHoldMs) {
          this.palmHoldMs = 0;
          this.lastPalmAt = now;
          this.onStripPalmShutter();
          return { mappedHands, holdProgress: 0, spawnProgress: 0, diamondCenter: null, palmProgress: 1, palmCenter };
        }
        return { mappedHands, holdProgress: 0, spawnProgress: 0, diamondCenter: null, palmProgress, palmCenter };
      }

      this.palmHoldMs = Math.max(0, this.palmHoldMs - dtMs * 1.8);
      const stripPinchThreshold = this.pinchSensitivity * 0.85;
      const stripPinchingCount = camHands.filter((hand) => dist2D(hand[4], hand[8]) < stripPinchThreshold).length;
      if (stripPinchingCount === 1 && this.palmHoldMs <= 120) {
        if (!this.wasPinching && now - this.lastPinchAt > 780) {
          this.lastPinchAt = now;
          this.onPinchFilter();
        }
        this.wasPinching = true;
      } else {
        this.wasPinching = false;
      }

      return {
        mappedHands,
        holdProgress: 0,
        spawnProgress: 0,
        diamondCenter: null,
        palmProgress: Math.min(1, this.palmHoldMs / Math.max(500, palmHoldMs)),
        palmCenter: null
      };
    }

    this.palmHoldMs = 0;

    // Deteksi Diamond (◇) atau bingkai silang 2 tangan (ujung jari saling mendekat)
    let isDiamondPose = false;
    let bothHandsClose = false;
    let diamondCenter = null;

    if (camHands.length >= 2) {
      const [c0, c1] = camHands;
      const [m0, m1] = mappedHands;

      const idxDist = dist2D(c0[8], c1[8]);
      const thDist = dist2D(c0[4], c1[4]);
      const crossA = dist2D(c0[8], c1[4]);
      const crossB = dist2D(c0[4], c1[8]);
      const open0 = dist2D(c0[4], c0[8]);
      const open1 = dist2D(c1[4], c1[8]);
      const wristsApart = dist2D(c0[0], c1[0]) > 0.055;

      const standardDiamond = idxDist < 0.19 && thDist < 0.19;
      const crossDiamond = crossA < 0.17 && crossB < 0.17;
      bothHandsClose = idxDist < 0.22 || thDist < 0.22 || crossA < 0.2 || crossB < 0.2;

      isDiamondPose =
        (standardDiamond || crossDiamond) && open0 > 0.03 && open1 > 0.03 && wristsApart;

      diamondCenter = {
        x: ((m0[4].x + m0[8].x + m1[4].x + m1[8].x) * 0.25) * stageW,
        y: ((m0[4].y + m0[8].y + m1[4].y + m1[8].y) * 0.25) * stageH
      };
    }

    // Pinch untuk ganti filter:
    // - Tidak pernah aktif saat 2 tangan saling berdekatan (sedang membentuk Diamond)
    // - Aktif saat mengedit bingkai aktif (1 atau 2 tangan) ATAU saat mengangkat 1 tangan saja
    const pinchThreshold = activeFrame ? this.pinchSensitivity : this.pinchSensitivity * 0.82;
    const pinchingCount = camHands.filter((hand) => dist2D(hand[4], hand[8]) < pinchThreshold).length;
    const allowPinchNow =
      !isDiamondPose &&
      !bothHandsClose &&
      ((activeFrame && pinchingCount >= 1) || (!activeFrame && camHands.length === 1 && pinchingCount === 1));

    if (allowPinchNow) {
      if (!this.wasPinching && now - this.lastPinchAt > 780) {
        this.lastPinchAt = now;
        this.onPinchFilter();
      }
      this.wasPinching = true;
      this.holdMs = Math.max(0, this.holdMs - dtMs * 1.5);
      return {
        mappedHands,
        holdProgress: activeFrame ? Math.min(1, this.holdMs / Math.max(500, lockHoldMs)) : 0,
        spawnProgress: 0,
        diamondCenter: null,
        palmProgress: 0,
        palmCenter: null
      };
    }
    this.wasPinching = false;

    if (camHands.length < 2) {
      this.spawnHoldMs = 0;
      this.holdMs = Math.max(0, this.holdMs - dtMs * 2);
      if (!activeFrame) {
        this.smoothedCorners = null;
        this.holdAnchorCorners = null;
      }
      return {
        mappedHands,
        holdProgress: activeFrame ? Math.min(1, this.holdMs / Math.max(500, lockHoldMs)) : 0,
        spawnProgress: 0,
        diamondCenter: null,
        palmProgress: 0,
        palmCenter: null
      };
    }

    const [m0, m1] = mappedHands;
    const rawPts = [
      clampPointToRect({ x: m0[4].x * stageW, y: m0[4].y * stageH }, safeClamp),
      clampPointToRect({ x: m0[8].x * stageW, y: m0[8].y * stageH }, safeClamp),
      clampPointToRect({ x: m1[4].x * stageW, y: m1[4].y * stageH }, safeClamp),
      clampPointToRect({ x: m1[8].x * stageW, y: m1[8].y * stageH }, safeClamp)
    ];

    // 1. Belum ada bingkai aktif -> deteksi Diamond (◇) + cooldown 1.5 detik setelah kunci
    if (!activeFrame) {
      this.smoothedCorners = null;
      this.holdAnchorCorners = null;
      this.holdMs = 0;

      if (now - this.lastLockAt < 1500 || now - this.lastSpawnAt < 650) {
        this.spawnHoldMs = 0;
        return { mappedHands, holdProgress: 0, spawnProgress: 0, diamondCenter: null, palmProgress: 0, palmCenter: null };
      }

      const targetHoldMs = 170;
      if (isDiamondPose) {
        this.spawnHoldMs += dtMs;
        const progress = Math.min(1, this.spawnHoldMs / targetHoldMs);
        if (this.spawnHoldMs >= targetHoldMs) {
          this.spawnHoldMs = 0;
          this.lastSpawnAt = now;
          const ordered = orderQuadCorners(rawPts, null);
          const minSpan = Math.min(175, Math.min(safeClamp.w, safeClamp.h) * 0.36);
          const initialCorners = expandInitialQuad(ordered, safeClamp, minSpan);
          this.smoothedCorners = initialCorners.map((p) => ({ ...p }));
          this.holdAnchorCorners = initialCorners.map((p) => ({ ...p }));
          this.onSpawnFrame(quadToRectMeta(initialCorners));
          return { mappedHands, holdProgress: 0, spawnProgress: 1, diamondCenter, palmProgress: 0, palmCenter: null };
        }
        return { mappedHands, holdProgress: 0, spawnProgress: progress, diamondCenter, palmProgress: 0, palmCenter: null };
      }

      this.spawnHoldMs = Math.max(0, this.spawnHoldMs - dtMs * 1.4);
      return {
        mappedHands,
        holdProgress: 0,
        spawnProgress: Math.min(1, this.spawnHoldMs / targetHoldMs),
        diamondCenter: this.spawnHoldMs > 20 ? diamondCenter : null,
        palmProgress: 0,
        palmCenter: null
      };
    }

    // 2. Bingkai aktif -> 4 sudut bebas ikuti 4 ujung jari (trapesium / poligon)
    const prevRef = this.smoothedCorners || activeFrame.corners || null;
    const orderedTarget = orderQuadCorners(rawPts, prevRef);
    const targetArea = polygonArea(orderedTarget);
    const minArea = Math.max(2800, safeClamp.w * safeClamp.h * 0.01);

    if (targetArea < minArea) {
      this.holdMs = Math.max(0, this.holdMs - dtMs * 2);
      return {
        mappedHands,
        holdProgress: Math.min(1, this.holdMs / Math.max(500, lockHoldMs)),
        spawnProgress: 0,
        diamondCenter: null,
        palmProgress: 0,
        palmCenter: null
      };
    }

    const lerpAlpha = 1 - Math.exp(-dtMs / 50);
    if (!this.smoothedCorners || this.smoothedCorners.length !== 4) {
      this.smoothedCorners = orderedTarget.map((p) => ({ ...p }));
    } else {
      this.smoothedCorners = this.smoothedCorners.map((cur, i) => ({
        x: cur.x + (orderedTarget[i].x - cur.x) * lerpAlpha,
        y: cur.y + (orderedTarget[i].y - cur.y) * lerpAlpha
      }));
    }

    const updatedCorners = this.smoothedCorners.map((p) => clampPointToRect(p, safeClamp));
    this.onUpdateActiveFrame(quadToRectMeta(updatedCorners));

    if (!this.holdAnchorCorners || this.holdAnchorCorners.length !== 4) {
      this.holdAnchorCorners = updatedCorners.map((p) => ({ ...p }));
    }

    let maxDrift = 0;
    for (let i = 0; i < 4; i += 1) {
      maxDrift = Math.max(maxDrift, dist2D(updatedCorners[i], this.holdAnchorCorners[i]));
    }

    if (maxDrift < 22) {
      this.holdMs += dtMs;
      if (this.holdMs >= lockHoldMs) {
        this.notifyFrameLocked();
        this.onLockFrame();
        return { mappedHands, holdProgress: 1, spawnProgress: 0, diamondCenter: null, palmProgress: 0, palmCenter: null };
      }
    } else {
      this.holdMs = Math.max(0, this.holdMs - dtMs * 2.5);
      this.holdAnchorCorners = this.holdAnchorCorners.map((a, i) => ({
        x: a.x + (updatedCorners[i].x - a.x) * 0.38,
        y: a.y + (updatedCorners[i].y - a.y) * 0.38
      }));
    }

    return {
      mappedHands,
      holdProgress: Math.min(1, this.holdMs / Math.max(500, lockHoldMs)),
      spawnProgress: 0,
      diamondCenter: null,
      palmProgress: 0,
      palmCenter: null
    };
  }
}