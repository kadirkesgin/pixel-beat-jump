// Pixel Beat Jump rewarded ads. A reward is issued only after AdSense confirms a completed view.
(() => {
  class PBAds {
    constructor(store, audio) {
      this.store = store;
      this.audio = audio;
      this.bannerEl = document.getElementById('adBannerSlot');
      this.ready = false;
      this.busy = false;
      this.refreshBannerVisibility();
      void this.initialize();
    }

    async initialize() {
      try {
        const response = await fetch('/api/ads/config', { cache: 'no-store' });
        const { client } = response.ok ? await response.json() : {};
        if (!/^ca-pub-\d{16}$/.test(client || '')) return;

        window.adsbygoogle = window.adsbygoogle || [];
        if (typeof window.adBreak !== 'function') {
          window.adBreak = window.adConfig = options => window.adsbygoogle.push(options);
        }
        window.adConfig({
          preloadAdBreaks: 'on',
          onReady: () => { this.ready = true; },
        });

        if (!document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) {
          const script = document.createElement('script');
          script.async = true;
          script.crossOrigin = 'anonymous';
          script.dataset.adClient = client;
          script.dataset.adFrequencyHint = '30s';
          script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`;
          document.head.appendChild(script);
        }
      } catch {
        // Offline play and the shop remain available if ads cannot initialize.
      }
    }

    isAdFree() {
      return Boolean(this.store.isAdFree());
    }

    refreshBannerVisibility() {
      if (this.bannerEl) this.bannerEl.hidden = this.isAdFree();
    }

    showRewardedAd({ placement, onReward, onUnavailable, allowAdFreeBonus = false }) {
      if (this.isAdFree()) {
        if (allowAdFreeBonus) onReward();
        return;
      }
      if (!this.ready || this.busy) {
        onUnavailable();
        return;
      }

      this.busy = true;
      let rewarded = false;
      let wasMuted;
      const username = this.store.getCurrentUser()?.username ?? null;
      const restoreAudio = () => {
        if (wasMuted !== undefined) this.audio.setMuted(wasMuted);
      };

      try {
        window.adBreak({
          type: 'reward',
          name: placement,
          beforeReward: show => show(),
          beforeAd: () => {
            wasMuted = this.audio.muted;
            this.audio.setMuted(true);
          },
          afterAd: restoreAudio,
          adViewed: () => {
            if (rewarded || username !== (this.store.getCurrentUser()?.username ?? null)) return;
            rewarded = true;
            onReward();
          },
          adBreakDone: ({ breakStatus }) => {
            this.busy = false;
            if (!rewarded && breakStatus !== 'dismissed') onUnavailable();
          },
        });
      } catch {
        this.busy = false;
        restoreAudio();
        onUnavailable();
      }
    }
  }

  window.PBAds = PBAds;
})();
