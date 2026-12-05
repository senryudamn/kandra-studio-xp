const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const dist2D = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Menghitung kemiringan (roll) satu tangan dalam radian.
 * 0 rad = jari mengarah lurus ke atas, positif = miring searah jarum jam.
 */
function getHandRoll(hand) {
  const dx = hand[9].x - hand[0].x;
  const dy = hand[9].y - hand[0].y;
  let roll = Math.atan2(dy, dx) + Math.PI / 2;
  if (roll > Math.PI) roll -= Math.PI * 2;
  if (roll < -Math.PI) roll += Math.PI * 2;
  return roll;
}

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
      // Urutkan tangan kiri & kanan berdasarkan posisi rata-rata ujung ibu jari (#4) dan telunjuk (#8)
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

      // 2. Bingkai aktif mengikuti 2 ujung jari (#4 ibu jari & #8 telunjuk) tangan kiri & kanan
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
        const handSpan = Math.hypot(rightMidX - leftMidX, rightMidY - leftMidY);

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

        // Bekukan ukuran bingkai sesaat ketika pengguna sedang mencubit untuk ganti filter
        const isPinching = (this.pinchLatched || minPinch < this.pinchThreshold * 1.3) && handSpan > 125;

        if (!isPinching) {
          // Hitung kemiringan hanya jika kedua tangan miring ke arah yang sama
          // (sehingga pose sudut diagonal ┌ dan ┘ tetap tegak lurus 0°)
          const leftRoll = getHandRoll(leftH);
          const rightRoll = getHandRoll(rightH);
          let targetAngle = 0;

          if (leftRoll * rightRoll > 0) {
            const sharedRoll = (leftRoll + rightRoll) * 0.5;
            const deadzone = 0.16; // ~9 derajat agar bingkai lurus tidak goyang
            if (Math.abs(sharedRoll) > deadzone) {
              const adj = Math.sign(sharedRoll) * (Math.abs(sharedRoll) - deadzone) * 1.15;
              targetAngle = clamp(adj, -1.05, 1.05); // Fleksibel hingga ±60°
            }
          }

          // Proyeksikan 4 ujung jari ke sumbu lokal bingkai agar sudut menempel persis ke jari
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
          const targetH = clamp(maxV - minV, 145, stageH - 24);

          const centerU = (minU + maxU) * 0.5;
          const centerV = (minV + maxV) * 0.5;
          const rawX = centerU * cos - centerV * sin;
          const rawY = centerU * sin + centerV * cos;

          const targetX = clamp(rawX, 60, stageW - 60);
          const targetY = clamp(rawY, 60, stageH - 60);

          // Smoothing adaptif: cepat saat jari bergerak jauh, stabil saat menahan posisi
          const deltaMove =
            Math.hypot(targetX - activeFrame.x, targetY - activeFrame.y) +
            Math.abs(targetW - activeFrame.width) +
            Math.abs(targetH - activeFrame.height);
          const smooth = deltaMove > 45 ? 0.42 : 0.2;

          const nextX = lerp(activeFrame.x, targetX, smooth);
          const nextY = lerp(activeFrame.y, targetY, smooth);
          const nextW = lerp(activeFrame.width, targetW, smooth);
          const nextH = lerp(activeFrame.height, targetH, smooth);
          const nextAngle = lerp(activeFrame.angle, targetAngle, 0.24);

          this.onUpdateActiveFrame({
            x: nextX,
            y: nextY,
            width: nextW,
            height: nextH,
            angle: nextAngle
          });

          // 4. Tahan diam selama 2 detik untuk MENGUNCI bingkai
          if (this.prevPose && handSpan > 130) {
            const moveScore =
              Math.hypot(nextX - this.prevPose.x, nextY - this.prevPose.y) +
              Math.abs(nextW - this.prevPose.w) * 0.6 +
              Math.abs(nextH - this.prevPose.h) * 0.6 +
              Math.abs(nextAngle - this.prevPose.angle) * 180;

            if (moveScore < 9.5) {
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