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

// Urutkan 4 ujung jari menjadi poligon searah jarum jam [TL, TR, BR, BL] tanpa pernah menyilang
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

  // Jika sudah ada sudut sebelumnya, pilih pergeseran siklis terdekat agar titlebar tidak melompat 90°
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

  // Untuk bingkai baru, pilih sisi paling atas (midpoint Y terkecil) sebagai sisi atas [TL -> TR]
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
  const scale = Math.min(2.6, minSpan / Math.max(40, currentSpan));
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

function isLFrameHand(hand) {
  const wrist = hand[0];
  const thumb = hand[4];
  const indexPip = hand[6];
  const indexTip = hand[8];
  const ringPip = hand[14];
  const ringTip = hand[16];
  const pinkyPip = hand[18];
  const pinkyTip = hand[20];

  const indexExtended = dist2D(wrist, indexTip) > dist2D(wrist, indexPip) * 1.12;
  const thumbOpen = dist2D(thumb, indexTip) > 0.062;
  const ringCurled = dist2D(wrist, ringTip) < dist2D(wrist, ringPip) * 1.12;
  const pinkyCurled = dist2D(wrist, pinkyTip) < dist2D(wrist, pinkyPip) * 1.12;

  return indexExtended && thumbOpen && ringCurled && pinkyCurled;
}

export class GestureController {
  constructor({ onSpawnFrame, onUpdateActiveFrame, onPinchFilter, onLockFrame } = {}) {
    this.onSpawnFrame = onSpawnFrame || (() => {});
    this.onUpdateActiveFrame = onUpdateActiveFrame || (() => {});
    this.onPinchFilter = onPinchFilter || (() => {});
    this.onLockFrame = onLockFrame || (() => {});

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
    allowGestures = true
  }) {
    const mappedHands = this.rawHands.map((hand) =>
      hand.map((lm) => ({
        x: mirrorCamera ? 1 - lm.x : lm.x,
        y: lm.y,
        z: lm.z
      }))
    );

    if (!allowGestures) {
      this.holdMs = 0;
      this.spawnHoldMs = 0;
      this.holdAnchorCorners = null;
      this.smoothedCorners = null;
      return { mappedHands, holdProgress: 0 };
    }

    const now = performance.now();

    // Deteksi pinch untuk ganti filter saat bingkai aktif (bisa pakai 1 atau 2 tangan)
    const anyPinching = mappedHands.some(
      (hand) => dist2D(hand[4], hand[8]) < this.pinchSensitivity
    );

    if (activeFrame && anyPinching) {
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

    if (mappedHands.length < 2) {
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

    const [h0, h1] = mappedHands;
    const rawPts = [
      clampPoint({ x: h0[4].x * stageW, y: h0[4].y * stageH }, stageW, stageH),
      clampPoint({ x: h0[8].x * stageW, y: h0[8].y * stageH }, stageW, stageH),
      clampPoint({ x: h1[4].x * stageW, y: h1[4].y * stageH }, stageW, stageH),
      clampPoint({ x: h1[8].x * stageW, y: h1[8].y * stageH }, stageW, stageH)
    ];

    // =========================================================
    // 1. BELUM ADA BINGKAI AKTIF -> DETEKSI GESTUR SPAWN
    // =========================================================
    if (!activeFrame) {
      this.smoothedCorners = null;
      this.holdAnchorCorners = null;
      this.holdMs = 0;

      if (now - this.lastSpawnAt < 550) {
        return { mappedHands, holdProgress: 0 };
      }

      const idxDist = dist2D(h0[8], h1[8]);
      const thDist = dist2D(h0[4], h1[4]);
      const open0 = dist2D(h0[4], h0[8]);
      const open1 = dist2D(h1[4], h1[8]);

      const isDiamondPose =
        idxDist < 0.145 && thDist < 0.145 && open0 > 0.045 && open1 > 0.045;

      const ordered = orderQuadCorners(rawPts, null);
      const area = polygonArea(ordered);
      const isTwoLFramePose =
        isLFrameHand(h0) && isLFrameHand(h1) && area >= 15000;

      if (isDiamondPose || isTwoLFramePose) {
        this.spawnHoldMs += dtMs;
        const neededMs = isDiamondPose ? 110 : 250;
        if (this.spawnHoldMs >= neededMs) {
          this.spawnHoldMs = 0;
          this.lastSpawnAt = now;
          const initialCorners = expandInitialQuad(ordered, stageW, stageH, 175);
          this.smoothedCorners = initialCorners.map((p) => ({ ...p }));
          this.holdAnchorCorners = initialCorners.map((p) => ({ ...p }));
          this.onSpawnFrame(quadToRectMeta(initialCorners));
        }
      } else {
        this.spawnHoldMs = Math.max(0, this.spawnHoldMs - dtMs * 2);
      }

      return { mappedHands, holdProgress: 0 };
    }

    // =========================================================
    // 2. BINGKAI AKTIF -> 4 SUDUT BEBAS IKUTI 4 UJUNG JARI (TRAPESIUM / POLIGON)
    // =========================================================
    const prevRef = this.smoothedCorners || activeFrame.corners || null;
    const orderedTarget = orderQuadCorners(rawPts, prevRef);
    const targetArea = polygonArea(orderedTarget);

    // Abaikan jika jari masih terlalu rapat (misal baru mulai membuka dari Diamond)
    if (targetArea < 7200) {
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

    // Deteksi diam (Hold Steady) pada seluruh 4 sudut untuk mengunci bingkai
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
        this.resetHold();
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