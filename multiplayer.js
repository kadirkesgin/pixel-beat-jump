// PIXEL BEAT JUMP - Dual-Transport Cloudflare Edge Rooms (WebSocket + Automatic HTTPS Fallback)
(() => {
  const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PUBLIC_WEB_ORIGIN = 'https://play.biblox.com.tr';
  const RECONNECT_DELAYS_MS = [1000, 2000, 3000, 5000, 5000, 5000, 5000, 5000];

  const ALLOWED_MEMBERS = new Set(['NOVA', 'LUNA', 'KAI', 'ZARA']);
  const ALLOWED_SKINS = new Set(['skin-classic', 'skin-season', 'skin-cyber', 'skin-gold']);

  function sanitizeName(raw) {
    return String(raw || 'OYUNCU')
      .replace(/[<>&"'`\\]/g, '')
      .replace(/[\x00-\x1f\x7f]/g, '')
      .trim()
      .slice(0, 14) || 'OYUNCU';
  }

  function sanitizeMember(m) {
    return ALLOWED_MEMBERS.has(m) ? m : 'NOVA';
  }

  function sanitizeSkin(s) {
    return ALLOWED_SKINS.has(s) ? s : 'skin-classic';
  }

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
  }

  function sanitizePeerState(st) {
    if (!st || typeof st !== 'object') return null;
    return {
      x: clampNum(st.x, 40, 600, 224),
      y: clampNum(st.y, 40, 340, 234),
      grounded: Boolean(st.grounded),
      member: sanitizeMember(st.member),
      skin: sanitizeSkin(st.skin),
      score: clampNum(st.score, 0, 99999999, 0),
      gold: clampNum(st.gold, 0, 999999, 0),
      lap: clampNum(st.lap, 1, 999, 1),
      hype: clampNum(st.hype, 0, 100, 100),
      bossDmg: Math.floor(clampNum(st.bossDmg, 0, 99999, 0)),
      alive: Boolean(st.alive),
      name: sanitizeName(st.name),
    };
  }

  function makeRoomCode() {
    const buf = new Uint8Array(6);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(buf);
    } else {
      for (let i = 0; i < 6; i++) buf[i] = Math.floor(Math.random() * 256);
    }
    let out = '';
    for (let i = 0; i < 6; i++) {
      out += CODE_CHARS[buf[i] % CODE_CHARS.length];
    }
    return out;
  }

  function getPersistentClientId() {
    try {
      const existing = window.sessionStorage.getItem('pbj-mp-cid');
      if (existing && /^[a-zA-Z0-9_-]{8,48}$/.test(existing)) return existing;
    } catch {}
    const bytes = new Uint8Array(12);
    if (window.crypto && window.crypto.getRandomValues) {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    const id = 'pbj_' + Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    try {
      window.sessionStorage.setItem('pbj-mp-cid', id);
    } catch {}
    return id;
  }

  function isBundledAppHost() {
    return Boolean(
      window.PB_ANDROID_PLAY ||
      window.location.hostname === 'app.play.biblox.com.tr' ||
      !/^https?:/i.test(window.location.protocol)
    );
  }

  class PBMultiplayer {
    constructor() {
      this.ws = null;
      this.transport = 'ws'; // 'ws' | 'http'
      this.httpConnected = false;
      this.httpPollTimer = null;
      this.httpInFlight = false;
      this.pendingHttpState = null;

      this.role = null; // 'host' | 'guest' | null
      this.connectMode = null; // 'create' | 'join' | null
      this.roomCode = '';
      this.myId = getPersistentClientId();
      this.players = new Map();
      this.selectedTrackId = 'starlight-hop';
      this.lastSendMs = 0;
      this.serverClockOffsetMs = 0;
      this.lastMatchSeq = 0;
      this.coopBossDmg = 0;

      this.manualClose = false;
      this.wsWelcomed = false;
      this.reconnectAttempt = 0;
      this.reconnectTimer = null;
      this.pingTimer = null;
      this.wsOpenTimer = null;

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

      const wakeUp = () => {
        if (!this.role || !this.roomCode || this.manualClose) return;
        if (this.transport === 'http') {
          void this._pollHttpOnce();
        } else if (!this.ws || this.ws.readyState === WebSocket.CLOSED || this.ws.readyState === WebSocket.CLOSING) {
          this.reconnectAttempt = 0;
          this._connectSocket();
        }
      };

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') wakeUp();
      });
      window.addEventListener('online', wakeUp);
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
      if (!this.role) return false;
      if (this.transport === 'http') return this.httpConnected;
      return Boolean(this.ws && this.ws.readyState === WebSocket.OPEN);
    }

    isHost() {
      return this.role === 'host';
    }

    getPublicAppUrl() {
      if (isBundledAppHost()) return `${PUBLIC_WEB_ORIGIN}/`;
      return window.location.origin + window.location.pathname;
    }

    getWsRoomUrl(code) {
      const base = isBundledAppHost()
        ? 'wss://play.biblox.com.tr'
        : `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`;
      return `${base}/api/room/${encodeURIComponent(code)}`;
    }

    getHttpRoomUrl(code) {
      const base = isBundledAppHost() ? PUBLIC_WEB_ORIGIN : window.location.origin;
      return `${base}/api/room/${encodeURIComponent(code)}/rpc`;
    }

    getInviteUrl() {
      const base = this.getPublicAppUrl();
      if (!this.roomCode) return base;
      return `${base}?room=${encodeURIComponent(this.roomCode)}`;
    }

    getWhatsAppInviteText() {
      const link = this.getInviteUrl();
      return `🎮 PIXEL BEAT JUMP'ta birlikte yarışalım! Karakterini seç ve odama katıl (Oda: ${this.roomCode}): ${link}`;
    }

    getWhatsAppInviteUrl() {
      return `https://api.whatsapp.com/send?text=${encodeURIComponent(this.getWhatsAppInviteText())}`;
    }

    setMyProfile({ name, member, skin }) {
      if (name) this.myProfile.name = sanitizeName(name);
      if (member) this.myProfile.member = sanitizeMember(member);
      if (skin) this.myProfile.skin = sanitizeSkin(skin);

      if (this.myId && this.players.has(this.myId)) {
        Object.assign(this.players.get(this.myId), this.myProfile);
        if (this.transport === 'http') {
          void this._rpcCall({ action: 'profile', profile: this.myProfile });
        } else {
          this._send({ type: 'profile', profile: this.myProfile });
        }
        this._emitLobby();
      }
    }

    setTrack(trackId) {
      this.selectedTrackId = trackId || 'starlight-hop';
      if (this.role === 'host') {
        if (this.transport === 'http') void this._rpcCall({ action: 'track', trackId: this.selectedTrackId });
        else this._send({ type: 'track', trackId: this.selectedTrackId });
      }
    }

    _clearTimers() {
      if (this.reconnectTimer) { clearTimeout(this.reconnectTimer); this.reconnectTimer = null; }
      if (this.pingTimer) { clearInterval(this.pingTimer); this.pingTimer = null; }
      if (this.wsOpenTimer) { clearTimeout(this.wsOpenTimer); this.wsOpenTimer = null; }
      if (this.httpPollTimer) { clearTimeout(this.httpPollTimer); this.httpPollTimer = null; }
    }

    _send(payload) {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify(payload));
          return true;
        } catch {}
      }
      return false;
    }

    disconnect() {
      const prevCode = this.roomCode;
      const wasHttp = this.transport === 'http' && this.httpConnected;
      this.manualClose = true;
      this.httpConnected = false;
      this.wsWelcomed = false;
      this.pendingHttpState = null;
      this._clearTimers();

      if (this.ws) {
        const sock = this.ws;
        this.ws = null;
        if (sock.readyState === WebSocket.OPEN) {
          try { sock.send(JSON.stringify({ type: 'leave' })); } catch {}
        }
        try { sock.close(1000, 'leave'); } catch {}
      } else if (wasHttp && prevCode) {
        void this._rpcCallFor(prevCode, { action: 'leave', clientId: this.myId });
      }

      this.transport = 'ws';
      this.role = null;
      this.connectMode = null;
      this.roomCode = '';
      this.lastMatchSeq = 0;
      this.coopBossDmg = 0;
      this.reconnectAttempt = 0;
      this.players.clear();
      this._emitLobby();
    }

    createRoom(profile) {
      this.disconnect();
      if (profile) {
        this.myProfile = {
          name: sanitizeName(profile.name),
          member: sanitizeMember(profile.member),
          skin: sanitizeSkin(profile.skin),
        };
      }
      this.manualClose = false;
      this.transport = 'ws';
      this.role = 'host';
      this.connectMode = 'create';
      this.roomCode = makeRoomCode();
      this.reconnectAttempt = 0;
      this._emit('status', `⏳ Oda oluşturuluyor (${this.roomCode})...`);
      this._connectSocket();
    }

    joinRoom(rawCode, profile) {
      const code = String(rawCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (code.length < 4 || code.length > 8) {
        this._emit('status', 'Lütfen geçerli bir oda kodu gir.');
        return;
      }
      this.disconnect();
      if (profile) {
        this.myProfile = {
          name: sanitizeName(profile.name),
          member: sanitizeMember(profile.member),
          skin: sanitizeSkin(profile.skin),
        };
      }
      this.manualClose = false;
      this.transport = 'ws';
      this.role = 'guest';
      this.connectMode = 'join';
      this.roomCode = code;
      this.reconnectAttempt = 0;
      this._emit('status', `⏳ ${code} odasına bağlanılıyor...`);
      this._connectSocket();
    }

    _connectSocket() {
      if (typeof window.WebSocket !== 'function') {
        void this._startHttpFallback();
        return;
      }
      this._clearTimers();
      this.wsWelcomed = false;
      if (this.ws) {
        const old = this.ws;
        this.ws = null;
        try { old.close(1000, 'reconnect'); } catch {}
      }

      const mode = this.connectMode || (this.role === 'host' ? 'create' : 'join');
      const params = new URLSearchParams({
        clientId: this.myId,
        role: mode,
        name: this.myProfile.name,
        member: this.myProfile.member,
        skin: this.myProfile.skin,
      });
      const wsUrl = `${this.getWsRoomUrl(this.roomCode)}?${params.toString()}`;

      let sock;
      try {
        sock = new window.WebSocket(wsUrl);
      } catch {
        void this._startHttpFallback();
        return;
      }
      this.ws = sock;

      // If WebSocket cannot complete handshake within 2.5s (e.g. mobile/proxy restriction), seamlessly switch to HTTPS
      this.wsOpenTimer = setTimeout(() => {
        if (this.ws === sock && !this.wsWelcomed && !this.manualClose) {
          this.ws = null;
          try { sock.close(); } catch {}
          void this._startHttpFallback();
        }
      }, 2500);

      sock.addEventListener('open', () => {
        if (this.ws !== sock) return;
        this.reconnectAttempt = 0;
        this._send({ type: 'ping', t: Date.now() });
        this.pingTimer = setInterval(() => {
          this._send({ type: 'ping', t: Date.now() });
        }, 15000);
      });

      sock.addEventListener('message', (ev) => {
        if (this.ws !== sock) return;
        let msg;
        try { msg = JSON.parse(ev.data); } catch { return; }
        this._onMessage(msg);
      });

      sock.addEventListener('close', (ev) => {
        if (this.ws !== sock) return;
        this.ws = null;
        this._clearTimers();
        if (this.manualClose || ev.code === 4003 || ev.code === 4004) {
          if (ev.code === 4003 || ev.code === 4004) {
            this.role = null;
            this.connectMode = null;
            this.players.clear();
            this._emitLobby();
          }
          return;
        }
        if (!this.wsWelcomed) {
          void this._startHttpFallback();
          return;
        }
        this._scheduleReconnect();
      });

      sock.addEventListener('error', () => {});
    }

    _scheduleReconnect() {
      if (this.manualClose || !this.roomCode || !this.role) return;
      if (this.reconnectAttempt >= RECONNECT_DELAYS_MS.length) {
        void this._startHttpFallback();
        return;
      }
      const delay = RECONNECT_DELAYS_MS[this.reconnectAttempt++];
      this._emit('status', `🔄 Bağlantı yenileniyor (${this.roomCode})...`);
      this.reconnectTimer = setTimeout(() => {
        if (!this.manualClose && this.role && this.roomCode) {
          this._connectSocket();
        }
      }, delay);
    }

    async _rpcCallFor(code, payload) {
      const resp = await fetch(this.getHttpRoomUrl(code), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: this.myId, ...payload }),
      });
      const data = await resp.json().catch(() => ({}));
      return { status: resp.status, ok: resp.ok, data };
    }

    async _rpcCall(payload) {
      if (!this.roomCode) return null;
      return this._rpcCallFor(this.roomCode, payload);
    }

    async _startHttpFallback() {
      if (this.manualClose || !this.roomCode || !this.role) return;
      this.transport = 'http';
      this._clearTimers();
      const mode = this.connectMode || (this.role === 'host' ? 'create' : 'join');
      try {
        const res = await this._rpcCall({
          action: mode,
          name: this.myProfile.name,
          member: this.myProfile.member,
          skin: this.myProfile.skin,
        });
        if (this.manualClose || !res) return;
        if (!res.ok) {
          if (res.status === 404 || res.status === 409) {
            this._emit('status', res.data.message || 'Odaya bağlanılamadı.');
            this.role = null;
            this.connectMode = null;
            this.httpConnected = false;
            this.players.clear();
            this._emitLobby();
            return;
          }
          this._scheduleHttpRetry();
          return;
        }
        const d = res.data;
        this.httpConnected = true;
        this.connectMode = 'join';
        this.role = d.role === 'host' ? 'host' : 'guest';
        this.selectedTrackId = d.trackId || 'starlight-hop';
        this.lastMatchSeq = Number(d.matchSeq) || 0;
        if (Number.isFinite(d.serverNow)) {
          this.serverClockOffsetMs = d.serverNow - Date.now();
        }
        this._applyPlayersList(d.players);
        this._emit('status', this.role === 'host'
          ? `✓ Oda hazır: ${this.roomCode}! WhatsApp veya link ile arkadaşını davet et.`
          : `✓ ${this.roomCode} odasına katıldın! Karakterini seçip başlatmayı bekle.`);
        this._emitLobby();
        this._scheduleHttpPoll(800);
      } catch {
        this._scheduleHttpRetry();
      }
    }

    _scheduleHttpRetry() {
      if (this.manualClose || !this.roomCode || !this.role) return;
      this._emit('status', `🔄 Bağlantı yenileniyor (${this.roomCode})...`);
      this.httpPollTimer = setTimeout(() => { void this._startHttpFallback(); }, 2000);
    }

    _scheduleHttpPoll(delayMs) {
      if (this.httpPollTimer) clearTimeout(this.httpPollTimer);
      if (this.manualClose || this.transport !== 'http' || !this.httpConnected) return;
      this.httpPollTimer = setTimeout(() => { void this._pollHttpOnce(); }, delayMs);
    }

    async _pollHttpOnce() {
      if (this.manualClose || this.transport !== 'http' || !this.httpConnected || this.httpInFlight) return;
      this.httpInFlight = true;
      const stateToSend = this.pendingHttpState;
      this.pendingHttpState = null;
      try {
        const res = await this._rpcCall(stateToSend ? { action: 'sync', state: stateToSend } : { action: 'sync' });
        if (this.manualClose || this.transport !== 'http') return;
        if (res && res.ok) {
          const d = res.data;
          if (Number.isFinite(d.serverNow)) {
            this.serverClockOffsetMs = d.serverNow - Date.now();
          }
          this.selectedTrackId = d.trackId || this.selectedTrackId;
          this.role = d.role === 'host' ? 'host' : 'guest';
          this._applyPlayersList(d.players);
          if (Number.isFinite(d.coopBossDmg)) {
            this.coopBossDmg = Math.max(0, Math.floor(Number(d.coopBossDmg) || 0));
          }
          const seq = Number(d.matchSeq) || 0;
          if (seq > this.lastMatchSeq && Number.isFinite(d.matchStartAt)) {
            this.lastMatchSeq = seq;
            this.coopBossDmg = 0;
            const delayMs = Math.max(0, Math.min(3000, Math.round(d.matchStartAt - (Date.now() + this.serverClockOffsetMs))));
            this._emit('start', { trackId: d.trackId || 'starlight-hop', delayMs });
          } else {
            this._emitLobby();
          }
        }
      } catch {
        // Retry automatically on next poll tick
      } finally {
        this.httpInFlight = false;
        if (!this.manualClose && this.transport === 'http' && this.httpConnected) {
          this._scheduleHttpPoll(stateToSend ? 180 : 800);
        }
      }
    }

    _applyPlayersList(rawPlayers) {
      const next = new Map();
      for (const p of (Array.isArray(rawPlayers) ? rawPlayers.slice(0, 4) : [])) {
        if (!p || typeof p.id !== 'string') continue;
        const prev = this.players.get(p.id);
        const x = clampNum(p.x, 40, 600, 224);
        const y = clampNum(p.y, 40, 340, 234);
        next.set(p.id, {
          id: p.id,
          name: sanitizeName(p.name),
          member: sanitizeMember(p.member),
          skin: sanitizeSkin(p.skin),
          isHost: Boolean(p.isHost),
          alive: Boolean(p.alive !== false),
          x,
          y,
          renderX: prev && Number.isFinite(prev.renderX) ? prev.renderX : x,
          renderY: prev && Number.isFinite(prev.renderY) ? prev.renderY : y,
          grounded: Boolean(p.grounded !== false),
          score: clampNum(p.score, 0, 99999999, 0),
          gold: clampNum(p.gold, 0, 999999, 0),
          lap: clampNum(p.lap, 1, 999, 1),
          hype: clampNum(p.hype, 0, 100, 100),
          bossDmg: Math.floor(clampNum(p.bossDmg, 0, 99999, 0)),
          connected: Boolean(p.connected !== false),
        });
      }
      this.players = next;
    }

    _onMessage(msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'pong') {
        if (Number.isFinite(msg.serverNow)) {
          const clientTs = Number(msg.clientTs);
          const now = Date.now();
          const estNow = clientTs > 0 ? clientTs + (now - clientTs) * 0.5 : now;
          this.serverClockOffsetMs = msg.serverNow - estNow;
        }
        return;
      }

      if (msg.type === 'error') {
        this._emit('status', msg.message || 'Oda bağlantısı kurulamadı.');
        return;
      }

      if (msg.type === 'welcome') {
        this.wsWelcomed = true;
        if (this.wsOpenTimer) { clearTimeout(this.wsOpenTimer); this.wsOpenTimer = null; }
        if (msg.clientId) this.myId = String(msg.clientId);
        if (msg.roomCode) this.roomCode = String(msg.roomCode);
        this.role = msg.role === 'host' ? 'host' : 'guest';
        this.connectMode = 'join';
        this.selectedTrackId = typeof msg.trackId === 'string' ? msg.trackId.slice(0, 40) : 'starlight-hop';
        this.lastMatchSeq = Number(msg.matchSeq) || 0;
        if (Number.isFinite(msg.serverNow)) {
          this.serverClockOffsetMs = msg.serverNow - Date.now();
        }
        this._applyPlayersList(msg.players);
        this._emit('status', this.role === 'host'
          ? `✓ Oda hazır: ${this.roomCode}! WhatsApp veya link ile arkadaşını davet et.`
          : `✓ ${this.roomCode} odasına katıldın! Karakterini seçip başlatmayı bekle.`);
        this._emitLobby();
        return;
      }

      if (msg.type === 'lobby') {
        this.selectedTrackId = typeof msg.trackId === 'string' ? msg.trackId.slice(0, 40) : 'starlight-hop';
        this._applyPlayersList(msg.players);
        const me = this.players.get(this.myId);
        if (me) this.role = me.isHost ? 'host' : 'guest';
        this._emitLobby();
        return;
      }

      if (msg.type === 'start') {
        const seq = Number(msg.matchSeq) || (this.lastMatchSeq + 1);
        this.lastMatchSeq = Math.max(this.lastMatchSeq, seq);
        this.coopBossDmg = 0;
        const serverNow = Number(msg.serverNow);
        if (Number.isFinite(serverNow)) {
          this.serverClockOffsetMs = serverNow - Date.now();
        }
        const startAt = Number(msg.startAt);
        let delayMs = 0;
        if (Number.isFinite(startAt)) {
          delayMs = Math.max(0, Math.min(3000, Math.round(startAt - (Date.now() + this.serverClockOffsetMs))));
        }
        this._emit('start', {
          trackId: typeof msg.trackId === 'string' ? msg.trackId.slice(0, 40) : 'starlight-hop',
          delayMs,
        });
        return;
      }

      if (msg.type === 'peer_state') {
        const existing = this.players.get(msg.id);
        const clean = sanitizePeerState(msg.state);
        if (existing && clean) {
          Object.assign(existing, clean);
        }
        if (Number.isFinite(msg.coopBossDmg)) {
          this.coopBossDmg = Math.max(0, Math.floor(Number(msg.coopBossDmg) || 0));
        }
      }
    }

    _emitLobby() {
      this._emit('lobby', {
        role: this.role,
        roomCode: this.roomCode,
        trackId: this.selectedTrackId,
        players: Array.from(this.players.values()),
      });
    }

    async hostStartMatch(trackId) {
      if (this.role !== 'host') return;
      this.selectedTrackId = trackId || 'starlight-hop';
      if (this.transport === 'http') {
        const res = await this._rpcCall({ action: 'start', trackId: this.selectedTrackId }).catch(() => null);
        if (res && res.ok) {
          const d = res.data;
          this.lastMatchSeq = Math.max(this.lastMatchSeq, Number(d.matchSeq) || 0);
          const serverNow = Number(d.serverNow);
          if (Number.isFinite(serverNow)) this.serverClockOffsetMs = serverNow - Date.now();
          const delayMs = Number.isFinite(d.startAt)
            ? Math.max(0, Math.min(3000, Math.round(d.startAt - (Date.now() + this.serverClockOffsetMs))))
            : 2250;
          this._emit('start', { trackId: d.trackId || this.selectedTrackId, delayMs });
        }
        return;
      }
      this._send({ type: 'start', trackId: this.selectedTrackId });
    }

    sendLocalState(liveState) {
      if (!this.isConnected() || !this.myId) return;
      const now = performance.now();
      if (this.transport === 'http') {
        this.pendingHttpState = liveState;
        const me = this.players.get(this.myId);
        if (me) Object.assign(me, liveState);
        if (now - this.lastSendMs >= 160 || !liveState.alive) {
          this.lastSendMs = now;
          void this._pollHttpOnce();
        }
        return;
      }

      if (now - this.lastSendMs < 50 && liveState.alive) return; // ~20 Hz smooth sync
      this.lastSendMs = now;

      const me = this.players.get(this.myId);
      if (me) Object.assign(me, liveState);
      this._send({ type: 'state', state: liveState });
    }

    getRemotePlayers() {
      const out = [];
      for (const p of this.players.values()) {
        if (p.id !== this.myId) {
          p.renderX = Number.isFinite(p.renderX) ? p.renderX + (p.x - p.renderX) * 0.35 : p.x;
          p.renderY = Number.isFinite(p.renderY) ? p.renderY + (p.y - p.renderY) * 0.35 : p.y;
          out.push(p);
        }
      }
      return out;
    }

    getCoopBossDmg() {
      let sum = 0;
      for (const p of this.players.values()) sum += Math.max(0, Math.floor(Number(p.bossDmg) || 0));
      return Math.max(this.coopBossDmg || 0, sum);
    }

    getCoopPeerDamages() {
      const out = [];
      for (const p of this.players.values()) {
        if (p.id === this.myId) continue;
        out.push({
          id: p.id,
          name: p.name,
          member: p.member,
          bossDmg: Math.max(0, Math.floor(Number(p.bossDmg) || 0)),
        });
      }
      return out;
    }

    resetCoopBossDmg() {
      this.coopBossDmg = 0;
      for (const p of this.players.values()) p.bossDmg = 0;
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
