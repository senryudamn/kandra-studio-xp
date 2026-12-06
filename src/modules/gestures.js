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

function clampPoint(pt, stageW, stageH, pad = 14) {
  return {
    x: Math.max(pad, Math.min(stageW - pad, pt.x)),
    y: Math.max(pad, Math.min(stageH - pad, pt.y))
  };
}

// Petakan koordinat landmark kamera (0..1) ke posisi piksel tepat di kotak tile (mengikuti crop drawCover)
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

  // Beri sedikit ruang gerak di tepi tile agar tetap luwes
  uTile = Math.max(-0.08, Math.min(1.08, uTile));
  vTile = Math.max(-0.08, Math.min(1.08, vTile));

  return {
    x: Math.max(14, Math.min(stageW - 14, tileRect.x + uTile * tileRect.w)),
    y: Math.max(14, Math.min(stageH - 14, tileRect.y + vTile * tileRect.h))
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

function expandInitialQuad(corners, stageW, stageH, minSpan = 165) {
  const meta = quadToRectMeta(corners);
  const currentSpan = Math.min(meta.width, meta.height);
  if (currentSpan >= minSpan) return corners;
  const scale = Math.min(2.5, minSpan / Math.max(40, currentSpan));
  return corners.map((p) =>
    clampPoint(
      {
        x: meta.x + (p.x - meta.x) * scale,
        y: meta.y + (p.y - meta.y) * scale
      },
      stageW,
      stageH
    )
  );
}

export class GestureController {
  constructor({
    onSpawnFrame,
    onUpdateActiveFrame,
    onPinchFilter,
    onLockFrame,
    onDiamondTrigger
  } = {}) {
    this.onSpawnFrame = onSpawnFrame || (() => {});
    this.onUpdateActiveFrame = onUpdateActiveFrame || (() => {});
    this.onPinchFilter = onPinchFilter || (() => {});
    this.onLockFrame = onLockFrame || (() => {});
    this.onDiamondTrigger = onDiamondTrigger || (() => {});

    this.hands = null;
    this.rawHands = [];
    this.isSending = false;
    this.confidence = 0.62;
    this.pinchSensitivity = 0.048;

    this.spawnHoldMs = 0;
    this.holdMs = 0;
    this.holdAnchorCorners = null;
    this.smoothedCorners = null;
    this.wasPinching = false;
    this.lastPinchAt = 0;
    this.lastSpawnAt = 0;
    this.lastLockAt = 0;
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
      // Abaikan frame gagal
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
    allowGestures = true,
    tileRect = null,
    sourceAspect = 16 / 9,
    stripTriggerOnly = false
  }) {
    // Koordinat mentah kamera (0..1) untuk deteksi pinch & diamond agar tidak terdistorsi rasio tile
    const camHands = this.rawHands.map((hand) =>
      hand.map((lm) => ({
        x: mirrorCamera ? 1 - lm.x : lm.x,
        y: lm.y,
        z: lm.z
      }))
    );

    // Koordinat yang sudah dipetakan 1:1 ke posisi kotak kamera di stageCanvas
    const mappedHands = this.rawHands.map((hand) =>
      hand.map((lm) => {
        const pt = mapLandmarkToStage(lm, stageW, stageH, mirrorCamera, tileRect, sourceAspect);
        return { x: pt.x / stageW, y: pt.y / stageH, z: lm.z };
      })
    );

    if (!allowGestures) {
      this.holdMs = 0;
      this.spawnHoldMs = 0;
      this.holdAnchorCorners = null;
      this.smoothedCorners = null;
      return { mappedHands, holdProgress: 0 };
    }

    const now = performance.now();

    // Pinch untuk ganti filter (berfungsi baik saat bingkai aktif maupun di Mode Foto Strip)
    const anyPinching = camHands.some(
      (hand) => dist2D(hand[4], hand[8]) < this.pinchSensitivity
    );

    if ((activeFrame || stripTriggerOnly) && anyPinching) {
      if (!this.wasPinching && now - this.lastPinchAt > 650) {
        this.lastPinchAt = now;
        this.onPinchFilter();
      }
      this.wasPinching = true;
      this.holdMs = Math.max(0, this.holdMs - dtMs * 1.5);
      return {
        mappedHands,
        holdProgress: Math.min(1, this.holdMs / Math.max(500, lockHoldMs))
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
        holdProgress: activeFrame ? Math.min(1, this.holdMs / Math.max(500, lockHoldMs)) : 0
      };
    }

    const [c0, c1] = camHands;
    const [m0, m1] = mappedHands;

    const idxDist = dist2D(c0[8], c1[8]);
    const thDist = dist2D(c0[4], c1[4]);
    const open0 = dist2D(c0[4], c0[8]);
    const open1 = dist2D(c1[4], c1[8]);
    const wristsApart = dist2D(c0[0], c1[0]) > 0.08;

    const isDiamondPose =
      idxDist < 0.12 && thDist < 0.12 && open0 > 0.05 && open1 > 0.05 && wristsApart;

    // Mode Foto Strip: Diamond (◇) langsung memulai hitung mundur sesi strip
    if (stripTriggerOnly) {
      if (now - this.lastSpawnAt < 1500) {
        this.spawnHoldMs = 0;
        return { mappedHands, holdProgress: 0 };
      }
      if (isDiamondPose) {
        this.spawnHoldMs += dtMs;
        if (this.spawnHoldMs >= 260) {
          this.spawnHoldMs = 0;
          this.lastSpawnAt = now;
          this.onDiamondTrigger();
        }
      } else {
        this.spawnHoldMs = Math.max(0, this.spawnHoldMs - dtMs * 2.5);
      }
      return { mappedHands, holdProgress: Math.min(1, this.spawnHoldMs / 260) };
    }

    const rawPts = [
      clampPoint({ x: m0[4].x * stageW, y: m0[4].y * stageH }, stageW, stageH),
      clampPoint({ x: m0[8].x * stageW, y: m0[8].y * stageH }, stageW, stageH),
      clampPoint({ x: m1[4].x * stageW, y: m1[4].y * stageH }, stageW, stageH),
      clampPoint({ x: m1[8].x * stageW, y: m1[8].y * stageH }, stageW, stageH)
    ];

    // 1. Belum ada bingkai aktif -> wajib gestur Diamond (◇) + jeda pengaman 1.8 detik setelah kunci
    if (!activeFrame) {
      this.smoothedCorners = null;
      this.holdAnchorCorners = null;
      this.holdMs = 0;

      if (now - this.lastLockAt < 1800 || now - this.lastSpawnAt < 750) {
        this.spawnHoldMs = 0;
        return { mappedHands, holdProgress: 0 };
      }

      if (isDiamondPose) {
        this.spawnHoldMs += dtMs;
        if (this.spawnHoldMs >= 220) {
          this.spawnHoldMs = 0;
          this.lastSpawnAt = now;
          const ordered = orderQuadCorners(rawPts, null);
          const minSpan = tileRect ? Math.min(175, Math.min(tileRect.w, tileRect.h) * 0.42) : 185;
          const initialCorners = expandInitialQuad(ordered, stageW, stageH, minSpan);
          this.smoothedCorners = initialCorners.map((p) => ({ ...p }));
          this.holdAnchorCorners = initialCorners.map((p) => ({ ...p }));
          this.onSpawnFrame(quadToRectMeta(initialCorners));
        }
      } else {
        this.spawnHoldMs = Math.max(0, this.spawnHoldMs - dtMs * 2.5);
      }

      return { mappedHands, holdProgress: 0 };
    }

    // 2. Bingkai aktif -> 4 sudut bebas mengikuti 4 ujung jari
    const prevRef = this.smoothedCorners || activeFrame.corners || null;
    const orderedTarget = orderQuadCorners(rawPts, prevRef);
    const targetArea = polygonArea(orderedTarget);
    const minArea = tileRect ? Math.max(3600, tileRect.w * tileRect.h * 0.014) : 7200;

    if (targetArea < minArea) {
      this.holdMs = Math.max(0, this.holdMs - dtMs * 2);
      return {
        mappedHands,
        holdProgress: Math.min(1, this.holdMs / Math.max(500, lockHoldMs))
      };
    }

    const lerpAlpha = 1 - Math.exp(-dtMs / 52);
    if (!this.smoothedCorners || this.smoothedCorners.length !== 4) {
      this.smoothedCorners = orderedTarget.map((p) => ({ ...p }));
    } else {
      this.smoothedCorners = this.smoothedCorners.map((cur, i) => ({
        x: cur.x + (orderedTarget[i].x - cur.x) * lerpAlpha,
        y: cur.y + (orderedTarget[i].y - cur.y) * lerpAlpha
      }));
    }

    const updatedCorners = this.smoothedCorners.map((p) => ({ ...p }));
    this.onUpdateActiveFrame(quadToRectMeta(updatedCorners));

    if (!this.holdAnchorCorners || this.holdAnchorCorners.length !== 4) {
      this.holdAnchorCorners = updatedCorners.map((p) => ({ ...p }));
    }

    let maxDrift = 0;
    for (let i = 0; i < 4; i += 1) {
      maxDrift = Math.max(maxDrift, dist2D(updatedCorners[i], this.holdAnchorCorners[i]));
    }

    if (maxDrift < 20) {
      this.holdMs += dtMs;
      if (this.holdMs >= lockHoldMs) {
        this.notifyFrameLocked();
        this.onLockFrame();
        return { mappedHands, holdProgress: 1 };
      }
    } else {
      this.holdMs = Math.max(0, this.holdMs - dtMs * 2.8);
      this.holdAnchorCorners = this.holdAnchorCorners.map((a, i) => ({
        x: a.x + (updatedCorners[i].x - a.x) * 0.38,
        y: a.y + (updatedCorners[i].y - a.y) * 0.38
      }));
    }

    return {
      mappedHands,
      holdProgress: Math.min(1, this.holdMs / Math.max(500, lockHoldMs))
    };
  }
}