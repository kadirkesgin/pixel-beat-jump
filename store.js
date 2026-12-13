// PIXEL BEAT JUMP - Multi-User Accounts, Cross-Device Sync Code, Wallet, Cosmetics, Boosters & Stripe Fulfillment
(() => {
  const GUEST_KEY = 'pb_jump_store_v1';
  const ACCOUNTS_KEY = 'pb_jump_accounts_v1';
  const ACTIVE_USER_KEY = 'pb_jump_active_user_v1';
  const FREE_DAILY_MP3_LIMIT = 2;

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function yesterdayKey() {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  const DAILY_REWARDS = [
    { day: 1, kind: 'points', amount: 500, icon: '★', labelTr: '+500 PUAN', labelEn: '+500 PTS' },
    { day: 2, kind: 'points', amount: 1000, icon: '★', labelTr: '+1.000 PUAN', labelEn: '+1,000 PTS' },
    { day: 3, kind: 'booster', booster: 'shield', amount: 1, icon: '🛡️', labelTr: '1x KALKAN', labelEn: '1x SHIELD' },
    { day: 4, kind: 'points', amount: 1500, icon: '★', labelTr: '+1.500 PUAN', labelEn: '+1,500 PTS' },
    { day: 5, kind: 'booster', booster: 'magnet', amount: 1, icon: '🧲', labelTr: '1x MIKNATIS', labelEn: '1x MAGNET' },
    { day: 6, kind: 'booster', booster: 'double', amount: 1, icon: '⚡', labelTr: '1x 2x BOOST', labelEn: '1x 2x BOOST' },
    { day: 7, kind: 'mega', points: 3500, mp3: 1, icon: '👑', labelTr: '+3.500 + 1 MP3', labelEn: '+3.5K + 1 MP3' },
  ];

  function randomSaltHex() {
    const b = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  }

  function hashPin(str, salt = '') {
    // Per-account salted hash (never store raw PIN/password)
    const s = `pbj_v10::${salt}::${String(str || '')}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function isAllowedCheckoutUrl(raw) {
    try {
      const u = new URL(raw);
      if (u.protocol !== 'https:') return false;
      const h = u.hostname.toLowerCase();
      return h === 'buy.stripe.com' || h === 'lemonsqueezy.com' || h.endsWith('.lemonsqueezy.com');
    } catch {
      return false;
    }
  }

  function defaultState() {
    return {
      points: 0,
      totalGold: 0,
      unlocked: ['starlight-hop'],
      unlockedCosmetics: ['skin-classic', 'stage-classic'],
      equippedSkin: 'skin-classic',
      equippedStage: 'stage-classic',
      vip: false,
      djUnlimited: false,
      noAds: false,
      dailyMp3Date: todayKey(),
      dailyMp3Used: 0,
      dailyMp3Bonus: 0,
      boosters: {
        shield: 0,
        magnet: 0,
        double: 0,
      },
      boostersMigratedV6: true,
      selectedTrackId: 'starlight-hop',
      bestScores: {},
      bestLap: 1,
      clientId: randomSaltHex(),
      dailyStreak: { count: 0, lastClaimDate: null },
      processedSessions: [],
      purchases: [],
    };
  }

  function normalizeState(parsed) {
    const base = defaultState();
    if (!parsed || typeof parsed !== 'object') return base;
    const merged = {
      ...base,
      ...parsed,
      unlocked: Array.isArray(parsed.unlocked)
        ? Array.from(new Set(['starlight-hop', ...parsed.unlocked]))
        : base.unlocked,
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics)
        ? Array.from(new Set(['skin-classic', 'stage-classic', ...parsed.unlockedCosmetics]))
        : base.unlockedCosmetics,
      boosters: {
        ...base.boosters,
        ...(parsed.boosters && typeof parsed.boosters === 'object' ? parsed.boosters : {}),
      },
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      bestLap: Math.max(1, Number(parsed.bestLap) || 1),
      clientId: typeof parsed.clientId === 'string' && /^[0-9a-f]{16,64}$/i.test(parsed.clientId)
        ? parsed.clientId
        : base.clientId,
      dailyStreak: parsed.dailyStreak && typeof parsed.dailyStreak === 'object'
        ? {
            count: Math.max(0, Math.min(7, Math.floor(Number(parsed.dailyStreak.count) || 0))),
            lastClaimDate: typeof parsed.dailyStreak.lastClaimDate === 'string' ? parsed.dailyStreak.lastClaimDate : null,
          }
        : base.dailyStreak,
      processedSessions: Array.isArray(parsed.processedSessions) ? parsed.processedSessions : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
    };
    if (merged.dailyMp3Date !== todayKey()) {
      merged.dailyMp3Date = todayKey();
      merged.dailyMp3Used = 0;
      merged.dailyMp3Bonus = 0;
    }
    if (!parsed.boostersMigratedV6) {
      const boughtPack = merged.purchases.some((p) => p.itemId === 'booster-pack');
      if (!boughtPack) {
        merged.boosters = { shield: 0, magnet: 0, double: 0 };
      }
      merged.boostersMigratedV6 = true;
    }
    return merged;
  }

  function mergeStates(target, incoming) {
    const a = normalizeState(target);
    const b = normalizeState(incoming);
    return {
      ...a,
      points: a.points + b.points,
      totalGold: a.totalGold + b.totalGold,
      unlocked: Array.from(new Set([...a.unlocked, ...b.unlocked])),
      unlockedCosmetics: Array.from(new Set([...a.unlockedCosmetics, ...b.unlockedCosmetics])),
      equippedSkin: b.equippedSkin !== 'skin-classic' ? b.equippedSkin : a.equippedSkin,
      equippedStage: b.equippedStage !== 'stage-classic' ? b.equippedStage : a.equippedStage,
      vip: Boolean(a.vip || b.vip),
      djUnlimited: Boolean(a.djUnlimited || b.djUnlimited),
      noAds: Boolean(a.noAds || b.noAds),
      boosters: {
        shield: (a.boosters.shield || 0) + (b.boosters.shield || 0),
        magnet: (a.boosters.magnet || 0) + (b.boosters.magnet || 0),
        double: (a.boosters.double || 0) + (b.boosters.double || 0),
      },
      bestLap: Math.max(a.bestLap || 1, b.bestLap || 1),
      bestScores: { ...a.bestScores, ...b.bestScores },
      clientId: a.clientId || b.clientId,
      dailyStreak: (b.dailyStreak && b.dailyStreak.lastClaimDate && (!a.dailyStreak || !a.dailyStreak.lastClaimDate || b.dailyStreak.lastClaimDate >= a.dailyStreak.lastClaimDate))
        ? b.dailyStreak
        : a.dailyStreak,
      processedSessions: Array.from(new Set([...a.processedSessions, ...b.processedSessions])).slice(-50),
      purchases: [...a.purchases, ...b.purchases].slice(-80),
      boostersMigratedV6: true,
    };
  }

  class PBStore {
    constructor() {
      this._listeners = new Set();
      this.accounts = this._loadAccounts();
      this.activeUsername = this._loadActiveUsername();
      this.state = this._loadCurrentState();
    }

    _loadAccounts() {
      try {
        const raw = localStorage.getItem(ACCOUNTS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    _saveAccounts() {
      try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(this.accounts));
      } catch {}
    }

    _loadActiveUsername() {
      try {
        const u = localStorage.getItem(ACTIVE_USER_KEY);
        return u && this.accounts[u] ? u : null;
      } catch {
        return null;
      }
    }

    _loadCurrentState() {
      if (this.activeUsername && this.accounts[this.activeUsername]) {
        return normalizeState(this.accounts[this.activeUsername].data);
      }
      try {
        const raw = localStorage.getItem(GUEST_KEY);
        return raw ? normalizeState(JSON.parse(raw)) : defaultState();
      } catch {
        return defaultState();
      }
    }

    _ensureToday() {
      const k = todayKey();
      if (this.state.dailyMp3Date !== k) {
        this.state.dailyMp3Date = k;
        this.state.dailyMp3Used = 0;
        this.state.dailyMp3Bonus = 0;
      }
    }

    _save() {
      try {
        if (this.activeUsername && this.accounts[this.activeUsername]) {
          this.accounts[this.activeUsername].data = this.state;
          this.accounts[this.activeUsername].updatedAt = Date.now();
          this._saveAccounts();
        } else {
          localStorage.setItem(GUEST_KEY, JSON.stringify(this.state));
        }
      } catch {}
      this._emit();
    }

    onChange(fn) {
      this._listeners.add(fn);
      return () => this._listeners.delete(fn);
    }

    _emit() {
      for (const fn of this._listeners) {
        try { fn(this.state); } catch {}
      }
    }

    // --- User Accounts & Cross-Device Backup/Restore ---
    getCurrentUser() {
      if (!this.activeUsername || !this.accounts[this.activeUsername]) return null;
      const acct = this.accounts[this.activeUsername];
      return {
        username: acct.username,
        email: acct.email || '',
        createdAt: acct.createdAt,
      };
    }

    registerAccount({ username, email = '', pin }) {
      const cleanUser = String(username || '').trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPin = String(pin || '').trim();

      if (cleanUser.length < 3 || cleanUser.length > 20) {
        return { ok: false, reason: 'Kullanıcı adı 3-20 karakter (harf/rakam) olmalı.' };
      }
      if (cleanPin.length < 4) {
        return { ok: false, reason: 'Şifre / PIN en az 4 karakter olmalı.' };
      }
      if (this.accounts[cleanUser]) {
        return { ok: false, reason: 'Bu kullanıcı adı zaten kayıtlı — "Giriş Yap" sekmesini kullan.' };
      }

      // Preserve & merge any guest wallet/purchases into the brand-new account!
      const guestData = this.activeUsername ? defaultState() : normalizeState(this.state);
      const pinSalt = randomSaltHex();
      this.accounts[cleanUser] = {
        username: cleanUser,
        email: cleanEmail,
        pinSalt,
        pinHash: hashPin(cleanPin, pinSalt),
        createdAt: Date.now(),
        updatedAt: Date.now(),
        data: guestData,
      };
      this.activeUsername = cleanUser;
      this.state = normalizeState(guestData);

      try {
        localStorage.setItem(ACTIVE_USER_KEY, cleanUser);
        // Clear guest bucket once merged so items don't duplicate later
        localStorage.removeItem(GUEST_KEY);
      } catch {}
      this._saveAccounts();
      this._emit();

      return { ok: true, user: this.getCurrentUser(), message: `Hoş geldin @${cleanUser}! Mevcut puanların ve ürünlerin hesabına kaydedildi.` };
    }

    loginAccount({ identifier, pin }) {
      const id = String(identifier || '').trim().toLowerCase();
      const cleanPin = String(pin || '').trim();
      if (!id || !cleanPin) {
        return { ok: false, reason: 'Kullanıcı adı (veya e-posta) ve şifre gir.' };
      }

      let foundKey = this.accounts[id] ? id : null;
      if (!foundKey) {
        for (const k of Object.keys(this.accounts)) {
          if (this.accounts[k].email && this.accounts[k].email === id) {
            foundKey = k;
            break;
          }
        }
      }
      if (!foundKey) {
        return { ok: false, reason: 'Hesap bulunamadı. Yeni hesap oluşturabilir ya da yedek kodunu yükleyebilirsin.' };
      }
      const acctSalt = this.accounts[foundKey].pinSalt || '';
      const expectedHash = acctSalt
        ? hashPin(cleanPin, acctSalt)
        : hashPin(cleanPin, '');
      // Backward compatibility for any v7 accounts created before per-user random salt
      const legacyHash = (() => {
        const s = 'pbj_v7::' + String(cleanPin || '');
        let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
        for (let i = 0; i < s.length; i++) {
          const c = s.charCodeAt(i);
          h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
          h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
        }
        return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
      })();
      if (this.accounts[foundKey].pinHash !== expectedHash && (!acctSalt && this.accounts[foundKey].pinHash !== legacyHash)) {
        return { ok: false, reason: 'Şifre / PIN hatalı.' };
      }

      // If user made any Stripe purchase as guest before logging in, merge it safely into their account!
      let targetData = normalizeState(this.accounts[foundKey].data);
      if (!this.activeUsername && this.state.purchases && this.state.purchases.length > 0) {
        targetData = mergeStates(targetData, this.state);
        try { localStorage.removeItem(GUEST_KEY); } catch {}
      }

      this.activeUsername = foundKey;
      this.state = targetData;
      this.accounts[foundKey].data = targetData;
      try { localStorage.setItem(ACTIVE_USER_KEY, foundKey); } catch {}
      this._saveAccounts();
      this._emit();

      return { ok: true, user: this.getCurrentUser(), message: `Tekrar hoş geldin @${foundKey}! Tüm ürünlerin ve puanların geri yüklendi.` };
    }

    logoutAccount() {
      this._save();
      this.activeUsername = null;
      try { localStorage.removeItem(ACTIVE_USER_KEY); } catch {}
      this.state = this._loadCurrentState();
      this._emit();
      return { ok: true, message: 'Hesaptan çıkış yapıldı (ürünlerin hesabında güvenle saklı).' };
    }

    // Portable Cross-Device Restore Code (excludes email & PIN for privacy!)
    exportSyncCode() {
      const user = this.getCurrentUser();
      const payload = {
        v: 1,
        u: user ? user.username : 'misafir',
        d: {
          points: this.state.points,
          totalGold: this.state.totalGold,
          unlocked: this.state.unlocked,
          unlockedCosmetics: this.state.unlockedCosmetics,
          equippedSkin: this.state.equippedSkin,
          equippedStage: this.state.equippedStage,
          vip: this.state.vip,
          djUnlimited: this.state.djUnlimited,
          noAds: this.state.noAds,
          boosters: this.state.boosters,
          bestScores: this.state.bestScores,
          bestLap: this.state.bestLap,
          purchases: this.state.purchases.slice(-30),
        },
      };
      const json = JSON.stringify(payload);
      const encoded = btoa(unescape(encodeURIComponent(json)));
      const chk = hashPin(encoded).slice(0, 6);
      return `PBJ1-${chk}-${encoded}`;
    }

    importSyncCode(rawCode, optionalPin = '') {
      const trimmed = String(rawCode || '').trim();
      const match = /^PBJ1-([0-9a-f]{6})-(.+)$/.exec(trimmed);
      if (!match) {
        return { ok: false, reason: 'Geçersiz hesap yedek kodu. Kod "PBJ1-..." ile başlamalı.' };
      }
      const [, chk, encoded] = match;
      if (hashPin(encoded).slice(0, 6) !== chk) {
        return { ok: false, reason: 'Hesap yedek kodu eksik veya bozuk.' };
      }
      try {
        const json = decodeURIComponent(escape(atob(encoded)));
        const payload = JSON.parse(json);
        if (!payload || !payload.d) return { ok: false, reason: 'Kod içeriği okunamadı.' };
        const restored = normalizeState(payload.d);

        if (this.activeUsername && this.accounts[this.activeUsername]) {
          this.state = mergeStates(this.state, restored);
          this._save();
          return { ok: true, message: `Tüm ürünler ve puanlar @${this.activeUsername} hesabına geri yüklendi!` };
        }

        // If the backup came from a named account and user is not logged in, restore directly as that profile!
        const uname = payload.u && payload.u !== 'misafir' ? payload.u : null;
        if (uname) {
          if (!this.accounts[uname]) {
            this.accounts[uname] = {
              username: uname,
              email: payload.e || '',
              pinHash: hashPin(optionalPin || '1234'),
              createdAt: Date.now(),
              updatedAt: Date.now(),
              data: restored,
            };
          } else {
            this.accounts[uname].data = mergeStates(this.accounts[uname].data, restored);
          }
          this.activeUsername = uname;
          this.state = normalizeState(this.accounts[uname].data);
          try { localStorage.setItem(ACTIVE_USER_KEY, uname); } catch {}
          this._saveAccounts();
          this._emit();
          return { ok: true, message: `@${uname} hesabı ve tüm satın alınan ürünleri bu cihaza geri yüklendi!` };
        }

        this.state = mergeStates(this.state, restored);
        this._save();
        return { ok: true, message: 'Tüm ürünler ve puanlar bu cihaza geri yüklendi!' };
      } catch {
        return { ok: false, reason: 'Hesap kodu çözümlenemedi.' };
      }
    }

    formatTRY(amount) {
      return '₺' + Number(amount || 0).toFixed(2).replace('.', ',');
    }

    formatInt(n) {
      return Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('tr-TR');
    }

    getPoints() { return this.state.points; }
    getTotalGold() { return this.state.totalGold; }
    getBestLap() { return this.state.bestLap || 1; }
    getPurchases() { return this.state.purchases || []; }
    isVip() { return Boolean(this.state.vip); }
    isDjUnlimited() { return Boolean(this.state.vip || this.state.djUnlimited); }
    isAdFree() { return Boolean(this.state.vip || this.state.noAds); }
    getSelectedTrackId() { return this.state.selectedTrackId || 'starlight-hop'; }
    getEquippedSkin() { return this.state.equippedSkin || 'skin-classic'; }
    getEquippedStage() { return this.state.equippedStage || 'stage-classic'; }
    getBoosterCount(kind) { return Math.max(0, Number(this.state.boosters[kind] || 0)); }

    // Daily Free Custom MP3 Quota
    getDailyMp3Limit() {
      this._ensureToday();
      return FREE_DAILY_MP3_LIMIT + (this.state.dailyMp3Bonus || 0);
    }

    getMp3PlaysRemaining() {
      if (this.isDjUnlimited()) return Infinity;
      this._ensureToday();
      return Math.max(0, this.getDailyMp3Limit() - (this.state.dailyMp3Used || 0));
    }

    canPlayCustomMp3() {
      return this.isDjUnlimited() || this.getMp3PlaysRemaining() > 0;
    }

    consumeCustomMp3Play() {
      if (this.isDjUnlimited()) return true;
      this._ensureToday();
      if (this.getMp3PlaysRemaining() <= 0) return false;
      this.state.dailyMp3Used = (this.state.dailyMp3Used || 0) + 1;
      this._save();
      return true;
    }

    grantRewardedMp3Play() {
      this._ensureToday();
      this.state.dailyMp3Bonus = (this.state.dailyMp3Bonus || 0) + 1;
      this._save();
    }

    grantRewardedPoints(amount = 350) {
      this.state.points += Math.max(0, Math.floor(amount));
      this._save();
    }

    // Tracks
    isUnlocked(trackId) {
      if (this.state.vip) return true;
      const track = window.PB_TRACKS && window.PB_TRACKS.getTrackById(trackId);
      if (track && track.free) return true;
      return this.state.unlocked.includes(trackId);
    }

    selectTrack(trackId) {
      if (!this.isUnlocked(trackId)) return false;
      this.state.selectedTrackId = trackId;
      this._save();
      return true;
    }

    getBestScore(trackId) {
      return this.state.bestScores[trackId] || 0;
    }

    // Cosmetics
    isCosmeticUnlocked(id) {
      const c = window.PB_TRACKS && window.PB_TRACKS.getCosmeticById(id);
      if (c && c.free) return true;
      return this.state.unlockedCosmetics.includes(id);
    }

    equipCosmetic(id) {
      if (!this.isCosmeticUnlocked(id)) return false;
      const c = window.PB_TRACKS && window.PB_TRACKS.getCosmeticById(id);
      if (!c) return false;
      if (c.slot === 'skin') this.state.equippedSkin = c.id;
      else if (c.slot === 'stage') this.state.equippedStage = c.id;
      this._save();
      return true;
    }

    buyCosmeticWithPoints(id) {
      const c = window.PB_TRACKS && window.PB_TRACKS.getCosmeticById(id);
      if (!c) return { ok: false, reason: 'Kozmetik bulunamadı.' };
      if (this.isCosmeticUnlocked(id)) {
        this.equipCosmetic(id);
        return { ok: true, already: true, message: `${c.title} kuşandın!` };
      }
      if (this.state.points < c.pricePoints) {
        const need = c.pricePoints - this.state.points;
        return { ok: false, reason: `${this.formatInt(need)} puan daha gerekli — ya da Stripe ile anında aç!` };
      }
      this.state.points -= c.pricePoints;
      this.state.unlockedCosmetics.push(c.id);
      this.equipCosmetic(c.id);
      return { ok: true, message: `${c.title} açıldı ve kuşandın!` };
    }

    // Boosters
    buyBoosterWithPoints(kind) {
      const b = window.PB_TRACKS && window.PB_TRACKS.BOOSTERS.find((x) => x.id === kind);
      if (!b) return { ok: false, reason: 'Güçlendirici bulunamadı.' };
      if (this.state.points < b.pricePoints) {
        const need = b.pricePoints - this.state.points;
        return { ok: false, reason: `${this.formatInt(need)} puan daha gerekli (veya ₺39,90 Mega Paket ile 15 adet al)!` };
      }
      this.state.points -= b.pricePoints;
      this.state.boosters[kind] = (this.state.boosters[kind] || 0) + 1;
      this._save();
      return { ok: true, message: `+1 ${b.title} çantana eklendi!` };
    }

    consumeBooster(kind) {
      const cur = this.getBoosterCount(kind);
      if (cur <= 0) return false;
      this.state.boosters[kind] = cur - 1;
      this._save();
      return true;
    }

    bankRunRewards({ trackId, score, gold, lap = 1, doubleActive = false }) {
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cleanGold = Math.max(0, Math.floor(Number(gold) || 0));
      let basePoints = Math.max(0, Math.round(cleanScore * 0.015 + cleanGold * 2));
      if (doubleActive) basePoints *= 2;
      const earnedPoints = this.state.vip ? Math.round(basePoints * 1.5) : basePoints;
      const vipBonus = earnedPoints - basePoints;

      this.state.points += earnedPoints;
      this.state.totalGold += cleanGold;
      if (lap > (this.state.bestLap || 1)) this.state.bestLap = lap;

      if (trackId) {
        const prev = this.state.bestScores[trackId] || 0;
        if (cleanScore > prev) this.state.bestScores[trackId] = cleanScore;
      }

      this._save();
      return {
        earnedPoints,
        vipBonus,
        totalPoints: this.state.points,
        bestScore: trackId ? this.state.bestScores[trackId] : cleanScore,
      };
    }

    buyTrackWithPoints(trackId) {
      const track = window.PB_TRACKS && window.PB_TRACKS.getTrackById(trackId);
      if (!track || track.id !== trackId) return { ok: false, reason: 'Şarkı bulunamadı.' };
      if (this.isUnlocked(trackId)) return { ok: true, already: true, message: `${track.title} zaten açık!` };
      if (this.state.points < track.pricePoints) {
        const need = track.pricePoints - this.state.points;
        return { ok: false, reason: `${this.formatInt(need)} puan daha gerekli — ya da Stripe ile anında aç!` };
      }
      this.state.points -= track.pricePoints;
      if (!this.state.unlocked.includes(trackId)) this.state.unlocked.push(trackId);
      this.state.selectedTrackId = trackId;
      this._save();
      return { ok: true, message: `${track.title} puanla açıldı ve seçildi!` };
    }

    getCheckoutInfo(item) {
      if (!item) return null;
      const lsMap = (window.PB_PAYMENT_CONFIG && window.PB_PAYMENT_CONFIG.lemonSqueezyLinks) || {};
      const lsUrl = String(item.lemonSqueezyUrl || lsMap[item.id] || '').trim();
      if (lsUrl && isAllowedCheckoutUrl(lsUrl)) {
        return { provider: 'lemonsqueezy', label: 'LEMON SQUEEZY', url: lsUrl };
      }
      if (item.stripePaymentLink && isAllowedCheckoutUrl(item.stripePaymentLink)) {
        return { provider: 'stripe', label: 'STRIPE', url: item.stripePaymentLink };
      }
      return null;
    }

    openStripePaymentLink(item) {
      const info = this.getCheckoutInfo(item);
      if (!info) {
        return { ok: false, reason: 'Bu ürün için ödeme bağlantısı bulunamadı.' };
      }
      const user = this.getCurrentUser();
      let targetUrl = info.url;
      if (user) {
        const sep = targetUrl.includes('?') ? '&' : '?';
        if (info.provider === 'lemonsqueezy') {
          targetUrl += `${sep}checkout[custom][username]=${encodeURIComponent(user.username)}`;
          if (user.email) targetUrl += `&checkout[email]=${encodeURIComponent(user.email)}`;
        } else {
          targetUrl += `${sep}client_reference_id=${encodeURIComponent(user.username)}`;
          if (user.email) targetUrl += `&prefilled_email=${encodeURIComponent(user.email)}`;
        }
      }
      window.location.assign(targetUrl);
      return { ok: true, provider: info.provider };
    }

    fulfillPaidItem(itemId, sessionId, { refresh = false } = {}) {
      if (refresh) {
        this.accounts = this._loadAccounts();
        this.state = this._loadCurrentState();
      }
      const item = window.PB_TRACKS && window.PB_TRACKS.getItemById(itemId);
      if (!item) return { ok: false, reason: 'Bilinmeyen ürün kodu.' };
      const cleanSession = String(sessionId || '').trim();
      if (cleanSession && (this.state.processedSessions.includes(cleanSession) ||
          this.state.purchases.some(purchase => purchase.sessionId === cleanSession))) {
        return { ok: false, duplicate: true, item, message: `Bu ödeme (${item.title}) zaten hesabına tanımlanmış.` };
      }

      let message = '';
      if (item.kind === 'vip') {
        this.state.vip = true;
        this.state.djUnlimited = true;
        this.state.noAds = true;
        for (const t of window.PB_TRACKS.TRACKS) {
          if (!this.state.unlocked.includes(t.id)) this.state.unlocked.push(t.id);
        }
        message = 'VIP ALL-ACCESS PASS aktif! Tüm şarkılar, ∞ Sınırsız MP3, Reklamsız mod ve +%50 puan bonusu açıldı!';
      } else if (item.kind === 'dj_pass') {
        this.state.djUnlimited = true;
        message = 'SINIRSIZ DJ PASS aktif! Artık günlük sınır olmadan ∞ sınırsız kendi MP3 şarkını oynayabilirsin!';
      } else if (item.kind === 'no_ads') {
        this.state.noAds = true;
        message = 'REKLAMSIZ DENEYİM aktif! Tüm reklamlar kalıcı olarak kaldırıldı!';
      } else if (item.kind === 'booster_pack') {
        this.state.boosters.shield = (this.state.boosters.shield || 0) + 5;
        this.state.boosters.magnet = (this.state.boosters.magnet || 0) + 5;
        this.state.boosters.double = (this.state.boosters.double || 0) + 5;
        message = 'MEGA GÜÇLENDİRİCİ PAKETİ eklendi! +5 Kalkan, +5 Altın Mıknatısı, +5 2x Boost çantanda!';
      } else if (item.kind === 'skin' || item.kind === 'stage') {
        if (!this.state.unlockedCosmetics.includes(item.id)) this.state.unlockedCosmetics.push(item.id);
        if (item.slot === 'skin') this.state.equippedSkin = item.id;
        if (item.slot === 'stage') this.state.equippedStage = item.id;
        message = `${item.title} satın alındı ve hemen aktif edildi!`;
      } else if (item.kind === 'points') {
        const pts = Number(item.points) || 0;
        this.state.points += pts;
        message = `${this.formatInt(pts)} PUAN cüzdanına eklendi!`;
      } else {
        if (!this.state.unlocked.includes(item.id)) this.state.unlocked.push(item.id);
        this.state.selectedTrackId = item.id;
        message = `${item.title} satın alındı, açıldı ve çalmaya hazır!`;
      }

      if (cleanSession) {
        this.state.processedSessions.push(cleanSession);
        if (this.state.processedSessions.length > 50) this.state.processedSessions = this.state.processedSessions.slice(-50);
      }
      this.state.purchases.push({
        itemId: item.id,
        title: item.title,
        priceTRY: item.priceTRY || 0,
        sessionId: cleanSession || 'manual',
        at: Date.now(),
      });

      this._save();
      if (refresh) {
        this.accounts = this._loadAccounts();
        this.state = this._loadCurrentState();
        if (!this.state.purchases.some(purchase => purchase.sessionId === cleanSession)) {
          return { ok: false, reason: 'Satın alma cihazda kaydedilemedi.' };
        }
      }
      const user = this.getCurrentUser();
      const suffix = user ? ` (@${user.username} hesabına kaydedildi)` : '';
      return { ok: true, item, message: message + suffix };
    }

    async verifyAndConsumePaymentReturnFromUrl() {
      try {
        const url = new URL(window.location.href);
        const paid = url.searchParams.get('paid');
        const sessionId = url.searchParams.get('session_id') || url.searchParams.get('order_id');
        const provider = url.searchParams.get('provider') || '';
        if (!paid) return null;

        url.searchParams.delete('paid');
        url.searchParams.delete('session_id');
        url.searchParams.delete('order_id');
        url.searchParams.delete('provider');
        const cleanHref = url.pathname + (url.search ? url.search : '') + (url.hash || '');
        window.history.replaceState(null, '', cleanHref);

        if (!sessionId || sessionId.length < 4) {
          return { ok: false, message: 'Ödeme doğrulama kodu eksik. Lütfen ödeme işlemini tamamlayın.' };
        }

        const q = new URLSearchParams({ session_id: sessionId });
        if (provider) q.set('provider', provider);
        const response = await fetch(`/api/verify-session?${q.toString()}`, { cache: 'no-store' });
        const proof = response.ok && await response.json();
        if (!proof?.paid || proof.itemId !== paid) {
          return { ok: false, message: 'Ödeme doğrulanamadı. Ödeme yaptıysan makbuzunla destek ekibine başvur.' };
        }

        return this.fulfillPaidItem(paid, sessionId);
      } catch {
        return null;
      }
    }

    consumeStripeReturnFromUrl() {
      return null;
    }

    getLeaderboardPlayerKey() {
      const user = this.getCurrentUser();
      if (user && user.username) return `u:${user.username}`;
      return `g:${this.state.clientId}`;
    }

    getDailyStreakStatus() {
      const today = todayKey();
      const yesterday = yesterdayKey();
      const st = this.state.dailyStreak || { count: 0, lastClaimDate: null };
      const count = Math.max(0, Math.min(7, Math.floor(Number(st.count) || 0)));
      const last = st.lastClaimDate || null;
      const claimedToday = last === today;
      const continuing = last === yesterday;
      const nextDay = claimedToday
        ? Math.min(7, Math.max(1, count))
        : (continuing ? (count % 7) + 1 : 1);
      const streakCount = claimedToday ? count : (continuing ? count : 0);
      return {
        rewards: DAILY_REWARDS,
        claimedToday,
        canClaim: !claimedToday,
        streakCount,
        nextDay,
      };
    }

    claimDailyReward() {
      const status = this.getDailyStreakStatus();
      if (status.claimedToday) {
        return { ok: false, already: true };
      }
      const nextDay = status.nextDay;
      const reward = DAILY_REWARDS.find((r) => r.day === nextDay) || DAILY_REWARDS[0];
      this.state.dailyStreak = { count: nextDay, lastClaimDate: todayKey() };
      this._ensureToday();

      if (reward.kind === 'points') {
        this.state.points += reward.amount;
      } else if (reward.kind === 'booster') {
        this.state.boosters[reward.booster] = (this.state.boosters[reward.booster] || 0) + reward.amount;
      } else if (reward.kind === 'mega') {
        this.state.points += reward.points;
        this.state.dailyMp3Bonus = (this.state.dailyMp3Bonus || 0) + reward.mp3;
      }

      this._save();
      return { ok: true, day: nextDay, reward };
    }

    resetAll() {
      this.state = defaultState();
      this._save();
    }
  }

  window.PBStore = PBStore;
})();
