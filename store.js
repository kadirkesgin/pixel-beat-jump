// PIXEL BEAT JUMP - Persistent Wallet, Progression & Real Stripe Payment Link Fulfillment
(() => {
  const STORAGE_KEY = 'pb_jump_store_v1';

  function defaultState() {
    return {
      points: 0,
      totalGold: 0,
      unlocked: ['starlight-hop'],
      vip: false,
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
          bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
          processedSessions: Array.isArray(parsed.processedSessions) ? parsed.processedSessions : [],
          purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
        };
        return merged;
      } catch {
        return defaultState();
      }
    }

    _save() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
      } catch {
        // Ignore storage quota errors in private browsing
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
    getSelectedTrackId() { return this.state.selectedTrackId || 'starlight-hop'; }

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

    bankRunRewards({ trackId, score, gold }) {
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cleanGold = Math.max(0, Math.floor(Number(gold) || 0));
      const basePoints = Math.max(0, Math.round(cleanScore * 0.015 + cleanGold * 2));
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
      // Redirect cleanly to Stripe Checkout hosted page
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
        for (const t of window.PB_TRACKS.TRACKS) {
          if (!this.state.unlocked.includes(t.id)) this.state.unlocked.push(t.id);
        }
        message = 'VIP ALL-ACCESS PASS aktif! Tüm şarkılar, DJ Studio ve kalıcı +%50 puan bonusu açıldı!';
      } else if (item.kind === 'points') {
        const pts = Number(item.points) || 0;
        this.state.points += pts;
        message = `${this.formatInt(pts)} PUAN cüzdanına eklendi! Mağazadan istediğin şarkıyı açabilirsin.`;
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

        // Clean query params immediately so refresh doesn't re-apply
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

        // Optional server-side verification hook when backend server/server.js is deployed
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
