// PIXEL BEAT JUMP - Google H5 Games Ads (AdSense) Ready Ad Manager + Rewarded Ad Modal
(() => {
  class PBAds {
    constructor(store) {
      this.store = store;
      this.bannerEl = document.getElementById('adBannerSlot');
      this.adDialog = document.getElementById('rewardAdDialog');
      this.adTitleEl = document.getElementById('rewardAdTitle');
      this.adDescEl = document.getElementById('rewardAdDesc');
      this.adTimerEl = document.getElementById('rewardAdTimer');
      this.adBarFill = document.getElementById('rewardAdBarFill');
      this.btnClaim = document.getElementById('btnRewardAdClaim');
      this.btnCancel = document.getElementById('btnRewardAdCancel');

      this._timerId = null;
      this._onReward = null;

      // Auto-load official Google AdSense H5 Games Ads script when adsenseClientId is configured!
      const cfgClient = (window.PB_PAYMENT_CONFIG && window.PB_PAYMENT_CONFIG.adsenseClientId) || window.PB_ADSENSE_CLIENT || '';
      if (cfgClient && cfgClient.startsWith('ca-pub-')) {
        window.PB_ADSENSE_CLIENT = cfgClient;
        if (!document.querySelector('script[data-pb-adsense="1"]')) {
          const s = document.createElement('script');
          s.async = true;
          s.crossOrigin = 'anonymous';
          s.dataset.pbAdsense = '1';
          s.dataset.adFrequencyHint = '30s';
          s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(cfgClient)}`;
          document.head.appendChild(s);
          window.adsbygoogle = window.adsbygoogle || [];
          window.adBreak = window.adConfig = function (o) { window.adsbygoogle.push(o); };
        }
      }

      if (typeof window.adConfig === 'function') {
        try {
          window.adConfig({ preloadAdBreaks: 'on', sound: 'on' });
        } catch {}
      }

      if (this.btnCancel) {
        this.btnCancel.addEventListener('click', () => {
          this._clearTimer();
          this._onReward = null;
          if (this.adDialog && this.adDialog.open) this.adDialog.close('cancel');
        });
      }

      if (this.btnClaim) {
        this.btnClaim.addEventListener('click', () => {
          const cb = this._onReward;
          this._onReward = null;
          this._clearTimer();
          if (this.adDialog && this.adDialog.open) this.adDialog.close('rewarded');
          if (typeof cb === 'function') cb();
        });
      }

      this.refreshBannerVisibility();
    }

    _clearTimer() {
      if (this._timerId) {
        clearInterval(this._timerId);
        this._timerId = null;
      }
    }

    isAdFree() {
      return Boolean(this.store && this.store.isAdFree());
    }

    refreshBannerVisibility() {
      if (!this.bannerEl) return;
      this.bannerEl.hidden = this.isAdFree();
    }

    // Trigger Rewarded Ad (uses real Google H5 Games adBreak when configured, otherwise clean 5s sponsor preview)
    showRewardedAd({ title, rewardText, onReward }) {
      // Ad-Free / VIP users get instant reward without waiting!
      if (this.isAdFree()) {
        if (typeof onReward === 'function') onReward();
        return;
      }

      if (typeof window.adBreak === 'function' && window.PB_ADSENSE_CLIENT) {
        try {
          window.adBreak({
            type: 'reward',
            name: 'pixel-beat-reward',
            beforeReward: (showAdFn) => showAdFn(),
            adViewed: () => { if (typeof onReward === 'function') onReward(); },
            adDismissed: () => {},
          });
          return;
        } catch {
          // Fall through to built-in sponsor preview
        }
      }

      if (!this.adDialog) {
        if (typeof onReward === 'function') onReward();
        return;
      }

      this._clearTimer();
      this._onReward = onReward;
      this.adTitleEl.textContent = title || 'ÖDÜLLÜ SPONSOR REKLAMI';
      this.adDescEl.textContent = rewardText || 'Ödülünü almak için 5 saniye bekle — ya da VIP / Reklamsız Mod ile reklamsız oyna!';
      this.btnClaim.disabled = true;
      this.btnClaim.textContent = 'ÖDÜL HAZIRLANIYOR...';

      const totalSec = 5;
      let elapsed = 0;
      this.adTimerEl.textContent = `${totalSec} sn kaldı`;
      this.adBarFill.style.inlineSize = '0%';

      this.adDialog.showModal();

      this._timerId = setInterval(() => {
        elapsed += 0.2;
        const pct = Math.min(100, (elapsed / totalSec) * 100);
        const left = Math.max(0, Math.ceil(totalSec - elapsed));
        this.adBarFill.style.inlineSize = `${pct}%`;
        if (elapsed >= totalSec) {
          this._clearTimer();
          this.adTimerEl.textContent = '✓ ÖDÜL HAZIR!';
          this.btnClaim.disabled = false;
          this.btnClaim.textContent = '★ ÖDÜLÜNÜ AL!';
        } else {
          this.adTimerEl.textContent = `${left} sn kaldı`;
        }
      }, 200);
    }
  }

  window.PBAds = PBAds;
})();
