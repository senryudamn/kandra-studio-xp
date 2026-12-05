const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist2D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a, b, t) => a + (b - a) * t;

export class GestureController {
  constructor({ onSpawnFrame, onUpdateActiveFrame, onPinchFilter, onLockFrame }) {
    this.onSpawnFrame = onSpawnFrame;
    this.onUpdateActiveFrame = onUpdateActiveFrame;
    this.onPinchFilter = onPinchFilter;
    this.onLockFrame = onLockFrame;

    this.hands = null;
    this.isInitialized = false;
    this.isProcessing = false;
    this.latestHands = [];

    this.pinchThreshold = 0.048;
    this.pinchLatched = false;
    this.lastPinchTime = 0;
    this.lastDiamondTime = 0;
    this.holdMs = 0;
    this.prevPose = null;
  }

  init({ gestureConfidence = 0.62, pinchSensitivity = 0.048 } = {}) {
    this.pinchThreshold = pinchSensitivity;
    if (this.isInitialized) {
      this.setCalibration({ gestureConfidence, pinchSensitivity });
      return true;
    }
    if (typeof window.Hands === 'undefined') {
      console.warn('MediaPipe Hands belum termuat. Mode mouse tetap aktif.');
      return false;
    }

    this.hands = new window.Hands({
      locateFile: (file) => `/mediapipe/${file}`
    });

    this.hands.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: gestureConfidence,
      minTrackingConfidence: Math.max(0.4, gestureConfidence - 0.05)
    });

    this.hands.onResults((results) => {
      this.latestHands = results.multiHandLandmarks || [];
    });

    this.isInitialized = true;
    return true;
  }

  setCalibration({ gestureConfidence = 0.62, pinchSensitivity = 0.048 } = {}) {
    this.pinchThreshold = pinchSensitivity;
    if (this.hands) {
      this.hands.setOptions({
        minDetectionConfidence: gestureConfidence,
        minTrackingConfidence: Math.max(0.4, gestureConfidence - 0.05)
      });
    }
  }

  async processVideoFrame(videoEl) {
    if (!this.isInitialized || this.isProcessing || !videoEl || videoEl.readyState < 2) {
      return;
    }
    this.isProcessing = true;
    try {
      await this.hands.send({ image: videoEl });
    } catch {
      // Abaikan frame gagal sesaat
    } finally {
      this.isProcessing = false;
    }
  }

  resetHold() {
    this.holdMs = 0;
    this.prevPose = null;
  }

  update({ dtMs, stageW, stageH, mirrorCamera, activeFrame, lockHoldMs, allowGestures }) {
    const mappedHands = this.latestHands.map((hand) =>
      hand.map((lm) => ({
        x: mirrorCamera ? 1 - lm.x : lm.x,
        y: lm.y,
        z: lm.z
      }))
    );

    if (!allowGestures || mappedHands.length === 0) {
      this.holdMs = Math.max(0, this.holdMs - dtMs * 1.5);
      return { mappedHands, holdProgress: 0 };
    }

    const now = performance.now();

    if (mappedHands.length === 2) {
      const sorted = [...mappedHands].sort((a, b) => a[9].x - b[9].x);
      const leftH = sorted[0];
      const rightH = sorted[1];

      const indexDist = dist2D(leftH[8], rightH[8]);
      const thumbDist = dist2D(leftH[4], rightH[4]);

      const isDiamond = indexDist < 0.115 && thumbDist < 0.12;
      if (isDiamond && !activeFrame && now - this.lastDiamondTime > 900) {
        this.lastDiamondTime = now;
        this.resetHold();
        const cx = ((leftH[9].x + rightH[9].x) / 2) * stageW;
        const cy = ((leftH[9].y + rightH[9].y) / 2) * stageH;
        this.onSpawnFrame({ x: cx, y: cy, width: 260, height: 185, angle: 0 });
      }

      if (activeFrame) {
        const lx = leftH[9].x * stageW;
        const ly = leftH[9].y * stageH;
        const rx = rightH[9].x * stageW;
        const ry = rightH[9].y * stageH;

        const targetX = (lx + rx) / 2;
        const targetY = (ly + ry) / 2;
        const dx = rx - lx;
        const dy = ry - ly;
        const span = Math.hypot(dx, dy);

        const targetW = clamp(span * 0.96, 210, 760);
        const targetH = clamp(targetW * 0.68, 155, 520);
        const targetAngle = clamp(Math.atan2(dy, dx), -0.55, 0.55);

        const smooth = 0.28;
        const nextX = lerp(activeFrame.x, targetX, smooth);
        const nextY = lerp(activeFrame.y, targetY, smooth);
        const nextW = lerp(activeFrame.width, targetW, smooth);
        const nextH = lerp(activeFrame.height, targetH, smooth);
        const nextAngle = lerp(activeFrame.angle, targetAngle, smooth);

        this.onUpdateActiveFrame({
          x: nextX,
          y: nextY,
          width: nextW,
          height: nextH,
          angle: nextAngle
        });

        const leftPinch = dist2D(leftH[4], leftH[8]);
        const rightPinch = dist2D(rightH[4], rightH[8]);
        const minPinch = Math.min(leftPinch, rightPinch);

        if (span > 165) {
          if (minPinch < this.pinchThreshold && !this.pinchLatched && now - this.lastPinchTime > 520) {
            this.pinchLatched = true;
            this.lastPinchTime = now;
            this.holdMs = Math.max(0, this.holdMs - 450);
            this.onPinchFilter();
          } else if (minPinch > this.pinchThreshold + 0.028) {
            this.pinchLatched = false;
          }
        }

        if (this.prevPose && !this.pinchLatched && span > 175) {
          const moveScore =
            Math.hypot(nextX - this.prevPose.x, nextY - this.prevPose.y) +
            Math.abs(nextW - this.prevPose.w) * 0.65 +
            Math.abs(nextAngle - this.prevPose.angle) * 190;

          if (moveScore < 7.5) {
            this.holdMs += dtMs;
          } else {
            this.holdMs = Math.max(0, this.holdMs - dtMs * 1.9);
          }
        }

        this.prevPose = { x: nextX, y: nextY, w: nextW, angle: nextAngle };

        const holdProgress = clamp(this.holdMs / lockHoldMs, 0, 1);
        if (holdProgress >= 1) {
          this.resetHold();
          this.onLockFrame();
        }
        return { mappedHands, holdProgress };
      }
    } else {
      this.holdMs = Math.max(0, this.holdMs - dtMs * 1.8);
    }

    return { mappedHands, holdProgress: clamp(this.holdMs / lockHoldMs, 0, 1) };
  }
}