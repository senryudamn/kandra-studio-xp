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
      const anchorX = (h) => (h[4].x + h[8].x) * 0.5;
      const sorted = [...mappedHands].sort((a, b) => anchorX(a) - anchorX(b));
      const leftH = sorted[0];
      const rightH = sorted[1];

      const indexDist = dist2D(leftH[8], rightH[8]);
      const thumbDist = dist2D(leftH[4], rightH[4]);

      // 1. Gestur DIAMOND (ujung telunjuk & ibu jari kedua tangan bertemu)
      const isDiamond = indexDist < 0.115 && thumbDist < 0.12;
      if (isDiamond && !activeFrame && now - this.lastDiamondTime > 900) {
        this.lastDiamondTime = now;
        this.resetHold();
        const cx = ((leftH[4].x + leftH[8].x + rightH[4].x + rightH[8].x) / 4) * stageW;
        const cy = ((leftH[4].y + leftH[8].y + rightH[4].y + rightH[8].y) / 4) * stageH;
        this.onSpawnFrame({ x: cx, y: cy, width: 220, height: 165, angle: 0 });
      }

      // 2. Bingkai aktif mengikuti posisi, ukuran, dan ROTASI ujung jari kiri & kanan
      if (activeFrame) {
        const pts = [
          { x: leftH[4].x * stageW, y: leftH[4].y * stageH },
          { x: leftH[8].x * stageW, y: leftH[8].y * stageH },
          { x: rightH[4].x * stageW, y: rightH[4].y * stageH },
          { x: rightH[8].x * stageW, y: rightH[8].y * stageH }
        ];

        const leftMidX = (pts[0].x + pts[1].x) * 0.5;
        const leftMidY = (pts[0].y + pts[1].y) * 0.5;
        const rightMidX = (pts[2].x + pts[3].x) * 0.5;
        const rightMidY = (pts[2].y + pts[3].y) * 0.5;
        const dxHands = rightMidX - leftMidX;
        const dyHands = rightMidY - leftMidY;
        const handSpan = Math.hypot(dxHands, dyHands);

        // 3. Gestur PINCH di salah satu tangan untuk ganti filter
        const leftPinch = dist2D(leftH[4], leftH[8]);
        const rightPinch = dist2D(rightH[4], rightH[8]);
        const minPinch = Math.min(leftPinch, rightPinch);

        if (handSpan > 125) {
          if (minPinch < this.pinchThreshold && !this.pinchLatched && now - this.lastPinchTime > 520) {
            this.pinchLatched = true;
            this.lastPinchTime = now;
            this.holdMs = Math.max(0, this.holdMs - 500);
            this.onPinchFilter();
          } else if (minPinch > this.pinchThreshold + 0.028) {
            this.pinchLatched = false;
          }
        }

        // Bekukan transformasi sesaat saat mencubit jari untuk ganti filter
        const isPinching = (this.pinchLatched || minPinch < this.pinchThreshold * 1.3) && handSpan > 125;

        if (!isPinching) {
          // Sudut rotasi langsung mengikuti kemiringan garis ujung jari kiri -> kanan
          let targetAngle = activeFrame.angle;
          if (handSpan >= 110) {
            const rawAngle = Math.atan2(dyHands, Math.max(1, dxHands));
            const deadzone = 0.08; // ~4.5 derajat agar mudah dibuat lurus 0°
            if (Math.abs(rawAngle) <= deadzone) {
              targetAngle = 0;
            } else {
              const adj = Math.sign(rawAngle) * (Math.abs(rawAngle) - deadzone) * 1.06;
              targetAngle = clamp(adj, -1.22, 1.22); // Fleksibel hingga ±70°
            }
          }

          // Proyeksikan 4 ujung jari ke sumbu lokal bingkai yang sudah terotasi
          const cos = Math.cos(targetAngle);
          const sin = Math.sin(targetAngle);
          let minU = Infinity;
          let maxU = -Infinity;
          let minV = Infinity;
          let maxV = -Infinity;

          for (const p of pts) {
            const u = p.x * cos + p.y * sin;
            const v = -p.x * sin + p.y * cos;
            if (u < minU) minU = u;
            if (u > maxU) maxU = u;
            if (v < minV) minV = v;
            if (v > maxV) maxV = v;
          }

          const targetW = clamp(maxU - minU, 170, stageW - 24);
          // Tinggi mengikuti bukaan ibu jari & telunjuk, dengan batas bawah proporsional agar tidak gepeng
          const rawVSpan = maxV - minV;
          const targetH = clamp(Math.max(rawVSpan, targetW * 0.42), 145, stageH - 24);

          const centerU = (minU + maxU) * 0.5;
          const centerV = (minV + maxV) * 0.5;
          const rawX = centerU * cos - centerV * sin;
          const rawY = centerU * sin + centerV * cos;

          const targetX = clamp(rawX, 60, stageW - 60);
          const targetY = clamp(rawY, 60, stageH - 60);

          const deltaMove =
            Math.hypot(targetX - activeFrame.x, targetY - activeFrame.y) +
            Math.abs(targetW - activeFrame.width) +
            Math.abs(targetH - activeFrame.height);
          const smooth = deltaMove > 45 ? 0.42 : 0.22;

          const nextX = lerp(activeFrame.x, targetX, smooth);
          const nextY = lerp(activeFrame.y, targetY, smooth);
          const nextW = lerp(activeFrame.width, targetW, smooth);
          const nextH = lerp(activeFrame.height, targetH, smooth);
          const nextAngle = lerp(activeFrame.angle, targetAngle, 0.28);

          this.onUpdateActiveFrame({
            x: nextX,
            y: nextY,
            width: nextW,
            height: nextH,
            angle: nextAngle
          });

          // 4. Tahan diam selama 2 detik untuk MENGUNCI bingkai
          if (this.prevPose && handSpan > 125) {
            const moveScore =
              Math.hypot(nextX - this.prevPose.x, nextY - this.prevPose.y) +
              Math.abs(nextW - this.prevPose.w) * 0.6 +
              Math.abs(nextH - this.prevPose.h) * 0.6 +
              Math.abs(nextAngle - this.prevPose.angle) * 140;

            if (moveScore < 10.5) {
              this.holdMs += dtMs;
            } else {
              this.holdMs = Math.max(0, this.holdMs - dtMs * 1.9);
            }
          }

          this.prevPose = { x: nextX, y: nextY, w: nextW, h: nextH, angle: nextAngle };
        } else {
          this.holdMs = Math.max(0, this.holdMs - dtMs * 1.6);
        }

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