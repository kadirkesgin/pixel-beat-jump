// PIXEL BEAT JUMP - Serverless WebRTC Online Rooms (PeerJS, 2-4 Players) + Invite Link Manager
(() => {
  const ROOM_PREFIX = 'pbj-room-v8-';
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  function makeRoomCode() {
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    return out;
  }

  class PBMultiplayer {
    constructor() {
      this.peer = null;
      this.role = null; // 'host' | 'guest' | null
      this.roomCode = '';
      this.myId = '';
      this.connections = new Map(); // host: peerId -> DataConnection; guest: 'host' -> DataConnection
      this.players = new Map();     // peerId -> { id, name, member, skin, ready, alive, x, y, grounded, score, gold, lap, hype }
      this.selectedTrackId = 'starlight-hop';
      this.lastSendMs = 0;

      this.listeners = {
        lobby: new Set(),
        start: new Set(),
        status: new Set(),
      };

      this.myProfile = {
        name: 'OYUNCU',
        member: 'NOVA',
        skin: 'skin-classic',
      };
    }

    on(event, fn) {
      if (this.listeners[event]) this.listeners[event].add(fn);
      return () => this.listeners[event] && this.listeners[event].delete(fn);
    }

    _emit(event, payload) {
      if (!this.listeners[event]) return;
      for (const fn of this.listeners[event]) {
        try { fn(payload); } catch {}
      }
    }

    isConnected() {
      return Boolean(this.role && this.peer && !this.peer.destroyed);
    }

    isHost() {
      return this.role === 'host';
    }

    getInviteUrl() {
      if (!this.roomCode) return window.location.origin + window.location.pathname;
      const base = window.location.origin + window.location.pathname;
      return `${base}?room=${encodeURIComponent(this.roomCode)}`;
    }

    getWhatsAppInviteUrl() {
      const link = this.getInviteUrl();
      const text = `🎮 PIXEL BEAT JUMP'ta birlikte yarışalım! Karakterini seç ve odama katıl (Oda: ${this.roomCode}): ${link}`;
      return `https://wa.me/?text=${encodeURIComponent(text)}`;
    }

    setMyProfile({ name, member, skin }) {
      if (name) this.myProfile.name = String(name).slice(0, 16);
      if (member) this.myProfile.member = member;
      if (skin) this.myProfile.skin = skin;

      if (this.myId && this.players.has(this.myId)) {
        const me = this.players.get(this.myId);
        Object.assign(me, this.myProfile);
        if (this.role === 'host') {
          this._broadcastLobby();
        } else if (this.role === 'guest') {
          this._sendToHost({ type: 'profile', profile: this.myProfile });
        }
        this._emitLobby();
      }
    }

    setTrack(trackId) {
      this.selectedTrackId = trackId || 'starlight-hop';
      if (this.role === 'host') this._broadcastLobby();
    }

    _ensurePeerLib() {
      if (typeof window.Peer !== 'function') {
        this._emit('status', 'Online oda kütüphanesi yüklenemedi. İnternet bağlantını kontrol edip sayfayı yenile.');
        return false;
      }
      return true;
    }

    disconnect() {
      for (const conn of this.connections.values()) {
        try { conn.close(); } catch {}
      }
      this.connections.clear();
      if (this.peer) {
        try { this.peer.destroy(); } catch {}
        this.peer = null;
      }
      this.role = null;
      this.roomCode = '';
      this.myId = '';
      this.players.clear();
      this._emitLobby();
    }

    createRoom(profile) {
      if (!this._ensurePeerLib()) return;
      this.disconnect();
      if (profile) Object.assign(this.myProfile, profile);

      this.role = 'host';
      this.roomCode = makeRoomCode();
      const hostPeerId = ROOM_PREFIX + this.roomCode;
      this._emit('status', `⏳ Oda oluşturuluyor (${this.roomCode})...`);

      const peer = new window.Peer(hostPeerId, { debug: 0 });
      this.peer = peer;

      peer.on('open', (id) => {
        this.myId = id;
        this.players.set(id, {
          id,
          name: this.myProfile.name,
          member: this.myProfile.member,
          skin: this.myProfile.skin,
          isHost: true,
          alive: true,
          x: 224,
          y: 234,
          grounded: true,
          score: 0,
          gold: 0,
          lap: 1,
          hype: 100,
        });
        this._emit('status', `✓ Oda hazır: ${this.roomCode}! Davet linkini arkadaşlarına gönder.`);
        this._emitLobby();
      });

      peer.on('connection', (conn) => {
        if (this.players.size >= 4) {
          conn.on('open', () => {
            conn.send({ type: 'full' });
            setTimeout(() => conn.close(), 300);
          });
          return;
        }
        conn.on('open', () => {
          this.connections.set(conn.peer, conn);
        });
        conn.on('data', (msg) => this._onHostMessage(conn, msg));
        conn.on('close', () => {
          this.connections.delete(conn.peer);
          this.players.delete(conn.peer);
          this._broadcastLobby();
          this._emitLobby();
        });
      });

      peer.on('error', (err) => {
        this._emit('status', `Bağlantı hatası: ${err && err.type ? err.type : 'Oda kurulamadı'}`);
      });
    }

    joinRoom(rawCode, profile) {
      if (!this._ensurePeerLib()) return;
      const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length < 4) {
        this._emit('status', 'Lütfen geçerli bir 6 haneli oda kodu gir.');
        return;
      }
      this.disconnect();
      if (profile) Object.assign(this.myProfile, profile);

      this.role = 'guest';
      this.roomCode = code;
      this._emit('status', `⏳ ${code} odasına bağlanılıyor...`);

      const peer = new window.Peer(undefined, { debug: 0 });
      this.peer = peer;

      peer.on('open', (id) => {
        this.myId = id;
        const conn = peer.connect(ROOM_PREFIX + code, { reliable: true });
        this.connections.set('host', conn);

        conn.on('open', () => {
          conn.send({ type: 'join', profile: this.myProfile });
          this._emit('status', `✓ ${code} odasına katıldın! Karakterini seçip odanın başlamasını bekle.`);
        });

        conn.on('data', (msg) => this._onGuestMessage(msg));

        conn.on('close', () => {
          this._emit('status', 'Oda sahibi bağlantıyı kapattı.');
          this.disconnect();
        });
      });

      peer.on('error', () => {
        this._emit('status', `${code} odası bulunamadı veya kapalı. Kodu kontrol et.`);
      });
    }

    _onHostMessage(conn, msg) {
      if (!msg || typeof msg !== 'object') return;
      const pid = conn.peer;
      if (msg.type === 'join') {
        const p = msg.profile || {};
        this.players.set(pid, {
          id: pid,
          name: String(p.name || 'ARKADAŞ').slice(0, 16),
          member: p.member || 'LUNA',
          skin: p.skin || 'skin-classic',
          isHost: false,
          alive: true,
          x: 224,
          y: 234,
          grounded: true,
          score: 0,
          gold: 0,
          lap: 1,
          hype: 100,
        });
        this._broadcastLobby();
        this._emitLobby();
      } else if (msg.type === 'profile') {
        const existing = this.players.get(pid);
        if (existing && msg.profile) {
          existing.name = String(msg.profile.name || existing.name).slice(0, 16);
          existing.member = msg.profile.member || existing.member;
          existing.skin = msg.profile.skin || existing.skin;
          this._broadcastLobby();
          this._emitLobby();
        }
      } else if (msg.type === 'state') {
        const existing = this.players.get(pid);
        if (existing) {
          Object.assign(existing, msg.state);
          // Relay to all other guests
          for (const [otherId, otherConn] of this.connections.entries()) {
            if (otherId !== pid && otherConn.open) {
              otherConn.send({ type: 'peer_state', id: pid, state: msg.state });
            }
          }
        }
      }
    }

    _onGuestMessage(msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'full') {
        this._emit('status', 'Bu oda dolu (en fazla 4 oyuncu).');
        this.disconnect();
      } else if (msg.type === 'lobby') {
        this.selectedTrackId = msg.trackId || 'starlight-hop';
        this.players.clear();
        for (const p of (msg.players || [])) {
          this.players.set(p.id, p);
        }
        this._emitLobby();
      } else if (msg.type === 'start') {
        this._emit('start', { trackId: msg.trackId || 'starlight-hop' });
      } else if (msg.type === 'peer_state') {
        const existing = this.players.get(msg.id);
        if (existing && msg.state) {
          Object.assign(existing, msg.state);
        }
      }
    }

    _broadcastLobby() {
      const payload = {
        type: 'lobby',
        trackId: this.selectedTrackId,
        players: Array.from(this.players.values()),
      };
      for (const conn of this.connections.values()) {
        if (conn.open) conn.send(payload);
      }
    }

    _sendToHost(msg) {
      const conn = this.connections.get('host');
      if (conn && conn.open) conn.send(msg);
    }

    _emitLobby() {
      this._emit('lobby', {
        role: this.role,
        roomCode: this.roomCode,
        trackId: this.selectedTrackId,
        players: Array.from(this.players.values()),
      });
    }

    hostStartMatch(trackId) {
      if (this.role !== 'host') return;
      this.selectedTrackId = trackId || 'starlight-hop';
      for (const p of this.players.values()) {
        p.alive = true;
        p.score = 0;
        p.gold = 0;
        p.lap = 1;
        p.hype = 100;
      }
      const msg = { type: 'start', trackId: this.selectedTrackId };
      for (const conn of this.connections.values()) {
        if (conn.open) conn.send(msg);
      }
      this._emit('start', { trackId: this.selectedTrackId });
    }

    sendLocalState(liveState) {
      if (!this.isConnected() || !this.myId) return;
      const now = performance.now();
      if (now - this.lastSendMs < 50 && liveState.alive) return; // ~20 Hz smooth sync
      this.lastSendMs = now;

      const me = this.players.get(this.myId);
      if (me) Object.assign(me, liveState);

      if (this.role === 'host') {
        for (const conn of this.connections.values()) {
          if (conn.open) conn.send({ type: 'peer_state', id: this.myId, state: liveState });
        }
      } else if (this.role === 'guest') {
        this._sendToHost({ type: 'state', state: liveState });
      }
    }

    getRemotePlayers() {
      const out = [];
      for (const p of this.players.values()) {
        if (p.id !== this.myId) out.push(p);
      }
      return out;
    }

    getLeaderboard() {
      return Array.from(this.players.values()).sort((a, b) => (b.score || 0) - (a.score || 0));
    }

    readRoomCodeFromUrl() {
      try {
        const url = new URL(window.location.href);
        const room = url.searchParams.get('room');
        if (!room) return null;
        url.searchParams.delete('room');
        const clean = url.pathname + (url.search ? url.search : '') + (url.hash || '');
        window.history.replaceState(null, '', clean);
        return room.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      } catch {
        return null;
      }
    }
  }

  window.PBMultiplayer = PBMultiplayer;
})();
