import Peer from 'peerjs';

const HARD_MAX_PARTICIPANTS = 6; // 1 Host + 5 Tamu

const PEER_OPTIONS = {
  debug: 0,
  config: {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      { urls: 'stun:stun3.l.google.com:19302' }
    ]
  }
};

function getPeerConstructor() {
  return typeof Peer !== 'undefined' ? Peer : window.Peer;
}

function randomIndex(max) {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] % max;
  }
  return Math.floor(Math.random() * max);
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 4; i += 1) {
    suffix += chars[randomIndex(chars.length)];
  }
  return `KDR-${suffix}`;
}

function createHiddenGuestVideo(stream) {
  const video = document.createElement('video');
  video.autoplay = true;
  video.playsInline = true;
  video.muted = true;
  video.setAttribute('autoplay', '');
  video.setAttribute('playsinline', '');
  video.setAttribute('muted', '');
  video.width = 640;
  video.height = 360;
  // Jangan pakai opacity:0 atau 1px agar Chrome desktop tetap men-decode frame WebRTC secara real-time
  video.style.cssText =
    'position:fixed;right:0;bottom:0;width:160px;height:90px;opacity:0.01;pointer-events:none;z-index:-1;display:block;';
  video.srcObject = stream;
  document.body.appendChild(video);

  const tryPlay = () => {
    video.play().catch(() => {});
  };
  video.addEventListener('loadedmetadata', tryPlay);
  video.addEventListener('canplay', tryPlay);
  stream.getVideoTracks().forEach((track) => {
    track.onunmute = tryPlay;
  });
  tryPlay();
  return video;
}

function ensurePlayableRemoteVideo(videoEl, stream) {
  if (!videoEl) return;
  videoEl.autoplay = true;
  videoEl.playsInline = true;
  videoEl.muted = true;
  videoEl.setAttribute('autoplay', '');
  videoEl.setAttribute('playsinline', '');
  videoEl.setAttribute('muted', '');
  videoEl.style.cssText =
    'position:fixed;left:0;bottom:0;width:160px;height:90px;opacity:0.01;pointer-events:none;z-index:-1;display:block;';
  videoEl.srcObject = stream;

  const tryPlay = () => {
    videoEl.play().catch(() => {});
  };
  videoEl.onloadedmetadata = tryPlay;
  videoEl.oncanplay = tryPlay;
  tryPlay();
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
    this.maxParticipants = 2; // Default Gratis: 2 orang (diubah ke 6 saat Pro aktif)

    // Host menyimpan tamu (Map<peerId, { call, conn, videoEl, stream, bufferCanvas }>)
    this.guests = new Map();
    this.hostCall = null;
    this.hostConn = null;

    this.getRelayStream = null;
    this.soloTestCount = 2;
    this.soloTestCanvases = [];
  }

  setMaxParticipants(maxAllowed = 2) {
    this.maxParticipants = Math.max(2, Math.min(HARD_MAX_PARTICIPANTS, Number(maxAllowed) || 2));
  }

  rejectExcessPeers(maxAllowed = this.maxParticipants) {
    if (this.role !== 'host') return;
    const maxGuests = Math.max(1, maxAllowed - 1);
    const peerIds = [...this.guests.keys()];
    if (peerIds.length <= maxGuests) return;

    const toDrop = peerIds.slice(maxGuests);
    toDrop.forEach((pid) => {
      const entry = this.guests.get(pid);
      if (entry?.conn?.open) {
        try {
          entry.conn.send({ type: 'ROOM_FULL', max: maxAllowed });
        } catch {
          // Abaikan
        }
      }
      setTimeout(() => this._removeGuest(pid), 250);
    });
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
          ? `Room ${this.roomCode} aktif — ${total}/${this.maxParticipants} orang terhubung!`
          : `Room ${this.roomCode} siap! Menunggu pasangan/teman bergabung (maks. ${this.maxParticipants} orang).`
      );
      this.sendData({ type: 'PEER_COUNT', total, max: this.maxParticipants });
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
    this.onStatus(`Membuat Room LDR (${this.roomCode})...`);

    this.peer = new PeerCtor(this.roomCode, PEER_OPTIONS);

    this.peer.on('open', (id) => {
      this.roomCode = id;
      this.isActive = true;
      this.onRoomCreated(id);
      this._notifyHostCount();
    });

    this.peer.on('connection', (conn) => {
      const maxGuests = Math.max(1, this.maxParticipants - 1);
      if (this.guests.size >= maxGuests && !this.guests.has(conn.peer)) {
        conn.on('open', () => {
          conn.send({ type: 'ROOM_FULL', max: this.maxParticipants });
          setTimeout(() => conn.close(), 300);
        });
        return;
      }

      const entry = this.guests.get(conn.peer) || {
        call: null,
        conn: null,
        videoEl: null,
        stream: null,
        bufferCanvas: null
      };
      entry.conn = conn;
      this.guests.set(conn.peer, entry);

      conn.on('open', () => {
        conn.send({ type: 'SET_LAYOUT', layout: this.layout });
        conn.send({ type: 'PEER_COUNT', total: this.getParticipantCount(), max: this.maxParticipants });
      });

      conn.on('data', (data) => this.onMessage(data, conn.peer));
      conn.on('close', () => this._removeGuest(conn.peer));
      conn.on('error', () => this._removeGuest(conn.peer));
    });

    this.peer.on('call', (call) => {
      const maxGuests = Math.max(1, this.maxParticipants - 1);
      if (this.guests.size >= maxGuests && !this.guests.has(call.peer)) {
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
        stream: null,
        bufferCanvas: null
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

    this.peer = new PeerCtor(undefined, PEER_OPTIONS);

    this.peer.on('open', () => {
      const conn = this.peer.connect(code, { reliable: true });
      this.hostConn = conn;

      conn.on('data', (msg) => {
        if (msg?.type === 'ROOM_FULL') {
          this.onStatus(
            `Room sudah penuh (maksimal ${msg.max || 2} orang). Host perlu Kandra Pro untuk 3–6 orang.`
          );
          this.disconnect();
          return;
        }
        if (msg?.type === 'PEER_COUNT') {
          this.onPeersChange(msg.total);
          this.onStatus(`Terhubung ke Room ${code} (${msg.total}/${msg.max || 2} orang aktif).`);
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
        ensurePlayableRemoteVideo(this.remoteVideo, relayStream);
        this.isActive = true;
        this.isConnected = true;
        this.onConnected(code);
        this.onStatus(`Terhubung ke Room ${code}! Kamera kamu sudah masuk ke studio.`);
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

  startSoloTest(totalPeople = 2) {
    this.disconnect();
    this.role = 'solo-test';
    this.soloTestCount = Math.max(2, Math.min(HARD_MAX_PARTICIPANTS, totalPeople));
    this.isActive = true;
    this.isConnected = false;
    this.roomCode = `SOLO-${this.soloTestCount}X`;
    this.soloTestCanvases = Array.from({ length: this.soloTestCount - 1 }, () => {
      const c = document.createElement('canvas');
      c.width = 480;
      c.height = 360;
      return c;
    });
    this.onPeersChange(this.soloTestCount);
    this.onStatus(`Mode Solo Test aktif (${this.soloTestCount} kamera simulasi).`);
  }

  _renderBufferingTile(entry, guestIndex, timeSec) {
    if (!entry.bufferCanvas) {
      entry.bufferCanvas = document.createElement('canvas');
      entry.bufferCanvas.width = 480;
      entry.bufferCanvas.height = 360;
    }
    const c = entry.bufferCanvas;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, c.width, c.height);

    const dots = '.'.repeat((Math.floor(timeSec * 2.5) % 3) + 1);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 20px "Space Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`TEMAN #${guestIndex} MASUK`, c.width / 2, c.height / 2 - 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px "Space Mono", monospace';
    ctx.fillText(`Menghubungkan kamera${dots}`, c.width / 2, c.height / 2 + 18);
    ctx.textAlign = 'left';
    return c;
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
        ctx.fillText(`TEMAN #${idx + 1}`, c.width / 2, c.height / 2 + 8);
        return c;
      });
    }

    if (this.role === 'host') {
      const ready = [];
      let guestNum = 0;
      for (const entry of this.guests.values()) {
        guestNum += 1;
        const v = entry.videoEl;
        if (v && v.readyState >= 2 && v.videoWidth > 0) {
          if (v.paused) v.play().catch(() => {});
          ready.push(v);
        } else if (entry.stream || entry.call) {
          if (v && v.paused) v.play().catch(() => {});
          ready.push(this._renderBufferingTile(entry, guestNum, timeSec));
        }
      }
      return ready;
    }

    if (this.role === 'guest' && this.remoteVideo) {
      if (this.remoteVideo.paused && this.remoteVideo.srcObject) {
        this.remoteVideo.play().catch(() => {});
      }
      if (this.remoteVideo.readyState >= 2 && this.remoteVideo.videoWidth > 0) {
        return [this.remoteVideo];
      }
    }
    return [];
  }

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