// PIXEL BEAT JUMP - Persistent Wallet, Daily MP3 Freemium Quota, Cosmetics, Boosters & Real Stripe Fulfillment
(() => {
  const STORAGE_KEY = 'pb_jump_store_v1';
  const FREE_DAILY_MP3_LIMIT = 2;

  function todayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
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
      // Boosters start at 0 — unlock via Points or Stripe Mega Booster Pack!
      boosters: {
        shield: 0,
        magnet: 0,
        double: 0,
      },
      boostersMigratedV6: true,
      selectedTrackId: 'starlight-hop',
      bestScores: {},
      processedSessions: [],
      purchases: [],
    };
  }

  class PBStore {
    constructor() {
      this.state = this._load();
      this._listeners = new Set();
    }

    _load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaultState();
        const parsed = JSON.parse(raw);
        const base = defaultState();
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
          processedSessions: Array.isArray(parsed.processedSessions) ? parsed.processedSessions : [],
          purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
        };
        if (merged.dailyMp3Date !== todayKey()) {
          merged.dailyMp3Date = todayKey();
          merged.dailyMp3Used = 0;
          merged.dailyMp3Bonus = 0;
        }
        // One-time migration: remove old free starter shield/magnet if player hasn't purchased booster-pack
        if (!parsed.boostersMigratedV6) {
          const boughtPack = merged.purchases.some((p) => p.itemId === 'booster-pack');
          if (!boughtPack) {
            merged.boosters = { shield: 0, magnet: 0, double: 0 };
          }
          merged.boostersMigratedV6 = true;
        }
        return merged;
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
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // Ignore private browsing storage quota issues
      }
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

    formatTRY(amount) {
      return '₺' + Number(amount || 0).toFixed(2).replace('.', ',');
    }

    formatInt(n) {
      return Math.max(0, Math.floor(Number(n) || 0)).toLocaleString('tr-TR');
    }

    getPoints() { return this.state.points; }
    getTotalGold() { return this.state.totalGold; }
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

    // Cosmetics (Skins & Stages)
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

    bankRunRewards({ trackId, score, gold, doubleActive = false }) {
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cleanGold = Math.max(0, Math.floor(Number(gold) || 0));
      let basePoints = Math.max(0, Math.round(cleanScore * 0.015 + cleanGold * 2));
      if (doubleActive) basePoints *= 2;
      const earnedPoints = this.state.vip ? Math.round(basePoints * 1.5) : basePoints;
      const vipBonus = earnedPoints - basePoints;

      this.state.points += earnedPoints;
      this.state.totalGold += cleanGold;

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
      if (!track || track.id !== trackId) {
        return { ok: false, reason: 'Şarkı bulunamadı.' };
      }
      if (this.isUnlocked(trackId)) {
        return { ok: true, already: true, message: `${track.title} zaten açık!` };
      }
      if (this.state.points < track.pricePoints) {
        const need = track.pricePoints - this.state.points;
        return {
          ok: false,
          reason: `${this.formatInt(need)} puan daha gerekli — ya da Stripe ile anında aç!`,
        };
      }
      this.state.points -= track.pricePoints;
      if (!this.state.unlocked.includes(trackId)) {
        this.state.unlocked.push(trackId);
      }
      this.state.selectedTrackId = trackId;
      this._save();
      return { ok: true, message: `${track.title} puanla açıldı ve seçildi!` };
    }

    openStripePaymentLink(item) {
      if (!item || !item.stripePaymentLink || !item.stripePaymentLink.startsWith('https://buy.stripe.com/')) {
        return { ok: false, reason: 'Bu ürün için Stripe ödeme bağlantısı bulunamadı.' };
      }
      window.location.assign(item.stripePaymentLink);
      return { ok: true };
    }

    fulfillPaidItem(itemId, sessionId) {
      const item = window.PB_TRACKS && window.PB_TRACKS.getItemById(itemId);
      if (!item) {
        return { ok: false, reason: 'Bilinmeyen ürün kodu.' };
      }
      const cleanSession = String(sessionId || '').trim();
      if (cleanSession && this.state.processedSessions.includes(cleanSession)) {
        return {
          ok: false,
          duplicate: true,
          item,
          message: `Bu ödeme (${item.title}) zaten hesabına tanımlanmış.`,
        };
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
        if (!this.state.unlockedCosmetics.includes(item.id)) {
          this.state.unlockedCosmetics.push(item.id);
        }
        if (item.slot === 'skin') this.state.equippedSkin = item.id;
        if (item.slot === 'stage') this.state.equippedStage = item.id;
        message = `${item.title} satın alındı ve hemen aktif edildi!`;
      } else if (item.kind === 'points') {
        const pts = Number(item.points) || 0;
        this.state.points += pts;
        message = `${this.formatInt(pts)} PUAN cüzdanına eklendi!`;
      } else {
        if (!this.state.unlocked.includes(item.id)) {
          this.state.unlocked.push(item.id);
        }
        this.state.selectedTrackId = item.id;
        message = `${item.title} satın alındı, açıldı ve çalmaya hazır!`;
      }

      if (cleanSession) {
        this.state.processedSessions.push(cleanSession);
        if (this.state.processedSessions.length > 50) {
          this.state.processedSessions = this.state.processedSessions.slice(-50);
        }
      }
      this.state.purchases.push({
        itemId: item.id,
        title: item.title,
        priceTRY: item.priceTRY || 0,
        sessionId: cleanSession || 'manual',
        at: Date.now(),
      });

      this._save();
      return { ok: true, item, message };
    }

    consumeStripeReturnFromUrl() {
      try {
        const url = new URL(window.location.href);
        const paid = url.searchParams.get('paid');
        const sessionId = url.searchParams.get('session_id');
        if (!paid) return null;

        url.searchParams.delete('paid');
        url.searchParams.delete('session_id');
        const cleanHref = url.pathname + (url.search ? url.search : '') + (url.hash || '');
        window.history.replaceState(null, '', cleanHref);

        if (!sessionId || sessionId.length < 6) {
          return {
            ok: false,
            message: 'Ödeme doğrulama kodu eksik. Lütfen Stripe ödeme işlemini tamamlayın.',
          };
        }

        if (typeof window.PB_VERIFY_ENDPOINT === 'string' && window.PB_VERIFY_ENDPOINT) {
          fetch(`${window.PB_VERIFY_ENDPOINT}?session_id=${encodeURIComponent(sessionId)}`)
            .then((r) => (r.ok ? r.json() : null))
            .then((data) => {
              if (data && data.paid && data.itemId) {
                this.fulfillPaidItem(data.itemId, sessionId);
              }
            })
            .catch(() => {});
        }

        return this.fulfillPaidItem(paid, sessionId);
      } catch {
        return null;
      }
    }

    resetAll() {
      this.state = defaultState();
      this._save();
    }
  }

  window.PBStore = PBStore;
})();
