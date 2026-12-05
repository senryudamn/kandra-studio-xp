import Peer from 'peerjs';

const MAX_GUESTS = 5; // 1 Host + 5 Tamu = Maksimal 6 Orang

function getPeerConstructor() {
  return typeof Peer !== 'undefined' ? Peer : window.Peer;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `KDR-${suffix}`;
}

function createHiddenGuestVideo(stream) {
  const video = document.createElement('video');
  video.autoplay = true;
  video.playsInline = true;
  video.muted = true;
  video.srcObject = stream;
  video.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;';
  document.body.appendChild(video);
  video.play().catch(() => {});
  return video;
}

export class LDRManager {
  constructor(remoteVideoEl, callbacks = {}) {
    this.remoteVideo = remoteVideoEl;
    this.onStatus = callbacks.onStatus || (() => {});
    this.onRoomCreated = callbacks.onRoomCreated || (() => {});
    this.onConnected = callbacks.onConnected || (() => {});
    this.onDisconnected = callbacks.onDisconnected || (() => {});
    this.onMessage = callbacks.onMessage || (() => {});
    this.onPeersChange = callbacks.onPeersChange || (() => {});

    this.peer = null;
    this.role = null; // 'host' | 'guest' | 'solo-test'
    this.roomCode = '';
    this.layout = 'split-h';
    this.isActive = false;
    this.isConnected = false;

    // Host menyimpan hingga 5 tamu (Map<peerId, { call, conn, videoEl, stream }>)
    this.guests = new Map();
    // Guest menyimpan 1 koneksi ke Host
    this.hostCall = null;
    this.hostConn = null;

    this.getRelayStream = null;
    this.soloTestCount = 6;
    this.soloTestCanvases = [];
  }

  getParticipantCount() {
    if (this.role === 'solo-test') return this.soloTestCount;
    if (this.role === 'host') return 1 + this.guests.size;
    if (this.role === 'guest' && this.isConnected) return 2;
    return 1;
  }

  _notifyHostCount() {
    const total = this.getParticipantCount();
    this.onPeersChange(total);
    if (this.role === 'host') {
      this.onStatus(
        total > 1
          ? `Room ${this.roomCode} aktif — ${total}/6 orang terhubung!`
          : `Room ${this.roomCode} siap! Bagikan kode/QR (maks. 6 orang).`
      );
      this.sendData({ type: 'PEER_COUNT', total });
    }
  }

  createRoom(localStream, getRelayStreamFn = null) {
    this.disconnect();
    const PeerCtor = getPeerConstructor();
    if (!PeerCtor) {
      this.onStatus('PeerJS tidak tersedia. Cek koneksi internet.');
      return;
    }

    this.role = 'host';
    this.roomCode = generateRoomCode();
    this.getRelayStream = getRelayStreamFn;
    this.onStatus(`Membuat Room LDR 6 Orang (${this.roomCode})...`);

    this.peer = new PeerCtor(this.roomCode, { debug: 0 });

    this.peer.on('open', (id) => {
      this.roomCode = id;
      this.isActive = true;
      this.onRoomCreated(id);
      this._notifyHostCount();
    });

    this.peer.on('connection', (conn) => {
      if (this.guests.size >= MAX_GUESTS && !this.guests.has(conn.peer)) {
        conn.on('open', () => {
          conn.send({ type: 'ROOM_FULL', max: MAX_GUESTS + 1 });
          setTimeout(() => conn.close(), 300);
        });
        return;
      }

      const entry = this.guests.get(conn.peer) || {
        call: null,
        conn: null,
        videoEl: null,
        stream: null
      };
      entry.conn = conn;
      this.guests.set(conn.peer, entry);

      conn.on('open', () => {
        conn.send({ type: 'SET_LAYOUT', layout: this.layout });
        conn.send({ type: 'PEER_COUNT', total: this.getParticipantCount() });
      });

      conn.on('data', (data) => this.onMessage(data, conn.peer));

      conn.on('close', () => this._removeGuest(conn.peer));
      conn.on('error', () => this._removeGuest(conn.peer));
    });

    this.peer.on('call', (call) => {
      if (this.guests.size >= MAX_GUESTS && !this.guests.has(call.peer)) {
        call.close();
        return;
      }

      const answerStream =
        (typeof this.getRelayStream === 'function' && this.getRelayStream()) || localStream;
      call.answer(answerStream);

      const entry = this.guests.get(call.peer) || {
        call: null,
        conn: null,
        videoEl: null,
        stream: null
      };
      entry.call = call;
      this.guests.set(call.peer, entry);

      call.on('stream', (guestStream) => {
        if (entry.videoEl) entry.videoEl.remove();
        entry.stream = guestStream;
        entry.videoEl = createHiddenGuestVideo(guestStream);
        this.isConnected = true;
        this.isActive = true;
        this.onConnected(this.roomCode);
        this._notifyHostCount();
      });

      call.on('close', () => this._removeGuest(call.peer));
      call.on('error', () => this._removeGuest(call.peer));
    });

    this.peer.on('error', (err) => {
      this.onStatus(`LDR Error: ${err.type || err.message}`);
    });
  }

  _removeGuest(peerId) {
    const entry = this.guests.get(peerId);
    if (!entry) return;
    if (entry.videoEl) entry.videoEl.remove();
    try {
      entry.call?.close();
      entry.conn?.close();
    } catch {
      // Abaikan
    }
    this.guests.delete(peerId);
    if (this.guests.size === 0) {
      this.isConnected = false;
    }
    this._notifyHostCount();
  }

  joinRoom(rawCode, localStream) {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      this.onStatus('Masukkan kode Room terlebih dahulu (contoh: KDR-XXXX).');
      return;
    }

    this.disconnect();
    const PeerCtor = getPeerConstructor();
    if (!PeerCtor) {
      this.onStatus('PeerJS tidak tersedia.');
      return;
    }

    this.role = 'guest';
    this.roomCode = code;
    this.onStatus(`Menghubungkan ke Room ${code}...`);

    this.peer = new PeerCtor(undefined, { debug: 0 });

    this.peer.on('open', () => {
      const conn = this.peer.connect(code, { reliable: true });
      this.hostConn = conn;

      conn.on('data', (msg) => {
        if (msg?.type === 'ROOM_FULL') {
          this.onStatus('Room sudah penuh (maksimal 6 orang).');
          this.disconnect();
          return;
        }
        if (msg?.type === 'PEER_COUNT') {
          this.onPeersChange(msg.total);
          this.onStatus(`Terhubung ke Room ${code} (${msg.total}/6 orang aktif).`);
          return;
        }
        this.onMessage(msg);
      });

      conn.on('close', () => {
        this.onStatus('Koneksi dengan Host terputus.');
        this.disconnect();
      });

      const call = this.peer.call(code, localStream);
      this.hostCall = call;

      call.on('stream', (relayStream) => {
        if (this.remoteVideo) {
          this.remoteVideo.srcObject = relayStream;
          this.remoteVideo.play().catch(() => {});
        }
        this.isActive = true;
        this.isConnected = true;
        this.onConnected(code);
        this.onStatus(`Terhubung ke Room ${code}! Menunggu Host mulai foto.`);
      });

      call.on('close', () => this.disconnect());
    });

    this.peer.on('error', (err) => {
      this.onStatus(`Gagal gabung Room ${code}: ${err.type || err.message}`);
    });
  }

  setLayout(layout) {
    this.layout = layout;
    if (this.role === 'host') {
      this.sendData({ type: 'SET_LAYOUT', layout });
    }
  }

  sendData(payload) {
    if (this.role === 'host') {
      for (const entry of this.guests.values()) {
        if (entry.conn && entry.conn.open) {
          entry.conn.send(payload);
        }
      }
    } else if (this.hostConn && this.hostConn.open) {
      this.hostConn.send(payload);
    }
  }

  startSoloTest(totalPeople = 6) {
    this.disconnect();
    this.role = 'solo-test';
    this.soloTestCount = Math.max(2, Math.min(6, totalPeople));
    this.isActive = true;
    this.isConnected = false;
    this.roomCode = 'SOLO-6X';
    this.soloTestCanvases = Array.from({ length: this.soloTestCount - 1 }, () => {
      const c = document.createElement('canvas');
      c.width = 480;
      c.height = 360;
      return c;
    });
    this.onPeersChange(this.soloTestCount);
    this.onStatus(`Mode Solo Test aktif (${this.soloTestCount} kamera simulasi).`);
  }

  getRemoteSources(timeSec = 0) {
    if (this.role === 'solo-test') {
      const palette = ['#0f766e', '#7c3aed', '#be185d', '#b45309', '#1d4ed8'];
      return this.soloTestCanvases.map((c, idx) => {
        const ctx = c.getContext('2d');
        const grad = ctx.createLinearGradient(0, 0, c.width, c.height);
        grad.addColorStop(0, palette[idx % palette.length]);
        grad.addColorStop(1, '#0f172a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, c.width, c.height);

        const pulse = Math.sin(timeSec * 2.5 + idx) * 14;
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(c.width / 2, c.height / 2 + pulse, 64, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 26px "Space Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`TEMAN #${idx + 2}`, c.width / 2, c.height / 2 + 8);
        return c;
      });
    }

    if (this.role === 'host') {
      const ready = [];
      for (const entry of this.guests.values()) {
        if (entry.videoEl && entry.videoEl.readyState >= 2) {
          ready.push(entry.videoEl);
        }
      }
      return ready;
    }

    if (this.role === 'guest' && this.remoteVideo && this.remoteVideo.readyState >= 2) {
      return [this.remoteVideo];
    }
    return [];
  }

  // Tetap tersedia demi kompatibilitas jika ada pemanggil lama
  getRemoteSource(timeSec = 0) {
    const list = this.getRemoteSources(timeSec);
    return list[0] || null;
  }

  disconnect() {
    for (const peerId of [...this.guests.keys()]) {
      this._removeGuest(peerId);
    }
    try {
      this.hostCall?.close();
      this.hostConn?.close();
      this.peer?.destroy();
    } catch {
      // Abaikan
    }
    this.peer = null;
    this.hostCall = null;
    this.hostConn = null;
    this.role = null;
    this.roomCode = '';
    this.isActive = false;
    this.isConnected = false;
    if (this.remoteVideo) this.remoteVideo.srcObject = null;
    this.onDisconnected();
  }
}