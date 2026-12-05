import Peer from 'peerjs';

const PEER_PREFIX = 'kandra-ldr-v2-';

function generateRoomCode() {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `KDR-${num}`;
}

export class LDRManager {
  constructor(remoteVideoEl, callbacks) {
    this.remoteVideo = remoteVideoEl;
    this.cb = callbacks;

    this.peer = null;
    this.dataConn = null;
    this.mediaCall = null;

    this.role = null; // 'host' | 'guest' | 'solo-test' | null
    this.roomCode = '';
    this.isConnected = false;
    this.isSoloTest = false;
    this.layout = 'split-h'; // 'split-h' | 'split-v' | 'pip'

    // Kanvas partner virtual khusus mode uji coba sendirian
    this.simCanvas = document.createElement('canvas');
    this.simCanvas.width = 640;
    this.simCanvas.height = 720;
    this.simCtx = this.simCanvas.getContext('2d');
  }

  get isActive() {
    return this.isConnected || this.isSoloTest;
  }

  setLayout(layout) {
    this.layout = layout;
    this.sendData({ type: 'SET_LAYOUT', layout });
  }

  createRoom(localStream) {
    this.disconnect();
    this.role = 'host';
    this.roomCode = generateRoomCode();
    const peerId = `${PEER_PREFIX}${this.roomCode.toLowerCase()}`;

    this.cb.onStatus(`Membuka Room ${this.roomCode}...`);
    this.peer = new Peer(peerId);

    this.peer.on('open', () => {
      this.cb.onRoomCreated(this.roomCode);
      this.cb.onStatus(`Room ${this.roomCode} siap! Menunggu pasangan/teman bergabung...`);
    });

    this.peer.on('connection', (conn) => {
      this.bindDataConn(conn);
    });

    this.peer.on('call', (call) => {
      this.mediaCall = call;
      call.answer(localStream);
      call.on('stream', (remoteStream) => {
        this.attachRemoteStream(remoteStream);
      });
      call.on('close', () => this.handlePeerClosed());
    });

    this.peer.on('error', (err) => {
      this.cb.onStatus(`Koneksi LDR bermasalah: ${err.type || err.message}`);
    });
  }

  joinRoom(rawCode, localStream) {
    const cleanCode = (rawCode || '').trim().toUpperCase();
    if (!cleanCode) {
      this.cb.onStatus('Masukkan kode room terlebih dahulu (contoh: KDR-4829).');
      return;
    }

    this.disconnect();
    this.role = 'guest';
    this.roomCode = cleanCode;
    const targetPeerId = `${PEER_PREFIX}${cleanCode.toLowerCase()}`;

    this.cb.onStatus(`Menghubungkan ke Room ${cleanCode}...`);
    this.peer = new Peer();

    this.peer.on('open', () => {
      const conn = this.peer.connect(targetPeerId, { reliable: true });
      this.bindDataConn(conn);

      const call = this.peer.call(targetPeerId, localStream);
      this.mediaCall = call;
      call.on('stream', (remoteStream) => {
        this.attachRemoteStream(remoteStream);
      });
      call.on('close', () => this.handlePeerClosed());
    });

    this.peer.on('error', (err) => {
      this.cb.onStatus(`Gagal gabung Room ${cleanCode}: ${err.type || err.message}`);
    });
  }

  bindDataConn(conn) {
    this.dataConn = conn;
    conn.on('open', () => {
      this.cb.onStatus(`Terhubung di Room ${this.roomCode}! Siap foto bareng.`);
      if (this.role === 'host') {
        this.sendData({ type: 'SET_LAYOUT', layout: this.layout });
      }
    });
    conn.on('data', (payload) => {
      this.cb.onMessage(payload);
    });
    conn.on('close', () => this.handlePeerClosed());
  }

  attachRemoteStream(stream) {
    this.remoteVideo.srcObject = stream;
    this.remoteVideo.play().catch(() => {});
    this.isConnected = true;
    this.isSoloTest = false;
    this.cb.onConnected(this.roomCode, this.role);
  }

  handlePeerClosed() {
    if (!this.isConnected) return;
    this.isConnected = false;
    this.remoteVideo.srcObject = null;
    this.cb.onStatus('Partner keluar dari sesi LDR.');
    this.cb.onDisconnected();
  }

  sendData(payload) {
    if (this.dataConn && this.dataConn.open) {
      try {
        this.dataConn.send(payload);
      } catch {
        // Abaikan jika koneksi sedang putus
      }
    }
  }

  startSoloTest() {
    this.disconnect();
    this.role = 'solo-test';
    this.roomCode = 'SIMULASI';
    this.isSoloTest = true;
    this.cb.onConnected('SIMULASI LDR', 'solo-test');
    this.cb.onStatus('Mode Simulasi LDR aktif! Kamu bisa mengetes layout split-screen sendirian.');
  }

  disconnect() {
    if (this.mediaCall) {
      this.mediaCall.close();
      this.mediaCall = null;
    }
    if (this.dataConn) {
      this.dataConn.close();
      this.dataConn = null;
    }
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
    this.remoteVideo.srcObject = null;
    this.role = null;
    this.roomCode = '';
    this.isConnected = false;
    this.isSoloTest = false;
    this.cb.onDisconnected();
  }

  renderSimulatedPartner(timeSec) {
    const ctx = this.simCtx;
    const w = this.simCanvas.width;
    const h = this.simCanvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#334155');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Dekorasi jendela kamar partner
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(70, 70, w - 140, 200);
    ctx.fillStyle = '#f8fafc';
    ctx.globalAlpha = 0.14;
    ctx.fillRect(85, 85, w - 170, 170);
    ctx.globalAlpha = 1;

    const sway = Math.cos(timeSec * 1.3) * 28;
    const cx = w / 2 + sway;
    const cy = h * 0.56 + Math.sin(timeSec * 2.2) * 8;

    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.roundRect(cx - 95, cy + 48, 190, 210, 48);
    ctx.fill();

    ctx.fillStyle = '#f3c6a5';
    ctx.beginPath();
    ctx.arc(cx, cy - 12, 68, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#271c19';
    ctx.beginPath();
    ctx.arc(cx, cy - 26, 72, Math.PI * 0.92, Math.PI * 2.08);
    ctx.fill();

    // Mata & senyum
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.arc(cx - 22, cy - 10, 5, 0, Math.PI * 2);
    ctx.arc(cx + 22, cy - 10, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy + 12, 18, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.fillRect(18, 18, 224, 30);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 13px "Space Mono", monospace';
    ctx.fillText('PARTNER CAM (SIMULASI)', 30, 38);
  }

  getRemoteSource(timeSec) {
    if (this.isSoloTest) {
      this.renderSimulatedPartner(timeSec);
      return this.simCanvas;
    }
    if (this.isConnected && this.remoteVideo.readyState >= 2) {
      return this.remoteVideo;
    }
    return null;
  }
}