export class CameraManager {
  constructor(videoEl) {
    this.video = videoEl;
    this.stream = null;
    this.isDemoMode = false;
    this.isReady = false;
    this.facingMode = 'user';

    this.demoCanvas = document.createElement('canvas');
    this.demoCanvas.width = 1280;
    this.demoCanvas.height = 720;
    this.demoCtx = this.demoCanvas.getContext('2d');
  }

  async listVideoDevices() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Kamera #${idx + 1}`
        }));
    } catch {
      return [];
    }
  }

  async startWebcam({ deviceId = '', facingMode = this.facingMode, resolution = '720p' } = {}) {
    this.stop();
    const is1080 = resolution === '1080p';
    const wantedFacing = facingMode === 'environment' ? 'environment' : 'user';
    const baseSize = {
      width: { ideal: is1080 ? 1920 : 1280 },
      height: { ideal: is1080 ? 1080 : 720 }
    };

    const attempts = [];
    if (deviceId) {
      attempts.push({ constraint: { video: { ...baseSize, deviceId: { exact: deviceId } }, audio: false }, strictWanted: true });
    } else {
      attempts.push({ constraint: { video: { ...baseSize, facingMode: { exact: wantedFacing } }, audio: false }, strictWanted: true });

      if (wantedFacing === 'environment') {
        const devices = await this.listVideoDevices();
        const rearCandidate = devices.find((d) =>
          /back|rear|belakang|environment|traseira|wide/i.test(d.label || '')
        );
        if (rearCandidate?.deviceId) {
          attempts.push({
            constraint: { video: { ...baseSize, deviceId: { exact: rearCandidate.deviceId } }, audio: false },
            strictWanted: true
          });
        }
      }
      attempts.push({ constraint: { video: { ...baseSize, facingMode: { ideal: wantedFacing } }, audio: false }, strictWanted: false });
    }
    attempts.push({ constraint: { video: true, audio: false }, strictWanted: false });

    let lastErr = null;
    for (const item of attempts) {
      try {
        this.stream = await navigator.mediaDevices.getUserMedia(item.constraint);
        this.video.autoplay = true;
        this.video.playsInline = true;
        this.video.muted = true;
        this.video.setAttribute('autoplay', '');
        this.video.setAttribute('playsinline', '');
        this.video.setAttribute('muted', '');
        this.video.srcObject = this.stream;
        await this.video.play();

        const track = this.stream.getVideoTracks()[0];
        const settings = track?.getSettings?.() || {};
        const label = track?.label || '';
        let actualFacing = wantedFacing;
        if (settings.facingMode === 'environment' || settings.facingMode === 'user') {
          actualFacing = settings.facingMode;
        } else if (/back|rear|belakang|environment/i.test(label)) {
          actualFacing = 'environment';
        } else if (!item.strictWanted) {
          actualFacing = 'user';
        }

        this.facingMode = actualFacing;
        this.isDemoMode = false;
        this.isReady = true;
        return {
          ok: true,
          mode: 'webcam',
          facingMode: actualFacing,
          matchedRequested: actualFacing === wantedFacing
        };
      } catch (err) {
        lastErr = err;
      }
    }

    console.warn('Webcam tidak tersedia, beralih ke Demo Cam:', lastErr?.message);
    this.startDemoMode();
    return { ok: false, mode: 'demo', facingMode: this.facingMode, matchedRequested: false, error: lastErr?.message || 'Camera error' };
  }

  startDemoMode() {
    this.stop();
    this.isDemoMode = true;
    this.isReady = true;
  }

  stop() {
    if (this.stream) {
      this.stream.getTracks().forEach((t) => t.stop());
      this.stream = null;
    }
  }

  getActiveStream() {
    if (!this.isDemoMode && this.stream && this.stream.getVideoTracks().some((t) => t.readyState === 'live')) {
      return this.stream;
    }
    this.renderDemoFrame(performance.now() / 1000);
    return this.demoCanvas.captureStream(24);
  }

  renderDemoFrame(timeSec) {
    const ctx = this.demoCtx;
    const w = this.demoCanvas.width;
    const h = this.demoCanvas.height;

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#f2e8d5');
    bg.addColorStop(0.62, '#e3d0b2');
    bg.addColorStop(0.62, '#9b6b43');
    bg.addColorStop(1, '#6f482a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const posters = ['#d9534f', '#337ab7', '#5cb85c', '#f0ad4e'];
    posters.forEach((col, i) => {
      const px = 260 + i * 195;
      ctx.fillStyle = '#fffdf7';
      ctx.fillRect(px, 85, 130, 170);
      ctx.fillStyle = col;
      ctx.fillRect(px + 12, 97, 106, 110);
      ctx.fillStyle = '#222';
      ctx.font = 'bold 14px monospace';
      ctx.fillText(`POSTER #${i + 1}`, px + 22, 235);
    });

    const swayX = Math.sin(timeSec * 1.4) * 55;
    const bobY = Math.cos(timeSec * 2.8) * 10;
    const cx = w / 2 + swayX;
    const cy = h * 0.56 + bobY;

    ctx.fillStyle = '#1f2937';
    ctx.beginPath();
    ctx.roundRect(cx - 110, cy + 55, 220, 210, 55);
    ctx.fill();

    ctx.fillStyle = '#f1c29b';
    ctx.beginPath();
    ctx.arc(cx, cy - 15, 76, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1a1a1d';
    ctx.beginPath();
    ctx.arc(cx, cy - 32, 78, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#111';
    ctx.lineWidth = 5;
    ctx.strokeRect(cx - 52, cy - 26, 40, 26);
    ctx.strokeRect(cx + 12, cy - 26, 40, 26);
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy - 14);
    ctx.lineTo(cx + 12, cy - 14);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy + 12, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  getSource(timeSec) {
    if (this.isDemoMode) {
      this.renderDemoFrame(timeSec);
      return this.demoCanvas;
    }
    return this.video;
  }
}