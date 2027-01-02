// PIXEL BEAT JUMP - Unified CrazyGames (SDK v3), Yandex Games (SDK v2) & itch.io Portal Bridge
// Activates ONLY when window.PB_PORTAL === 'crazygames', 'yandex', or 'itchio'.
(() => {
  const PORTAL = window.PB_PORTAL;
  if (PORTAL !== 'crazygames' && PORTAL !== 'yandex' && PORTAL !== 'itchio') return;

  const INTERSTITIAL_COOLDOWN_MS = 60000;
  let lastInterstitialMs = 0;
  let gameplayActive = false;
  let readyRequested = false;
  let readySent = false;
  let cgReady = false;
  let ysdk = null;
  let activeAudioRef = null;
  let hiddenWasMuted = null;
  let pendingCrazyMute = null;

  // 1. Silence relative /api/* requests inside sandboxed portal iframes so DevTools stays 100% clean
  if (typeof window.fetch === 'function') {
    const origFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      try {
        const rawUrl = typeof input === 'string' ? input : (input && input.url) || '';
        const u = new URL(rawUrl, window.location.href);
        if (u.origin === window.location.origin && u.pathname.startsWith('/api/')) {
          return Promise.resolve(new Response(JSON.stringify({ ok: false, portal: PORTAL }), {
            status: 200,
            headers: { 'content-type': 'application/json' },
          }));
        }
      } catch {
        // Fall through
      }
      return origFetch(input, init);
    };
  }

  // 2. Portal QA Compliance CSS (hide external payments, external links, PWA prompts, AdSense slot & server-only UI)
  function injectPortalStyles() {
    if (!document.head) return;
    const style = document.createElement('style');
    style.id = 'pb-portal-style';
    style.textContent = `
      html, body {
        user-select: none;
        -webkit-user-select: none;
        -webkit-touch-callout: none;
        overscroll-behavior: none;
      }
      .arcade-footer,
      #adBannerSlot,
      #btnInstallApp,
      #smartInstallBar,
      #iosInstallSheet,
      #rotatePrompt,
      #btnRemoveAdsBanner,
      #btnStudioBuyDjPass,
      #btnLimitBuyDj,
      #btnLimitBuyVip,
      #btnCityUnlockVip,
      #btnResWhatsapp,
      #btnMpWhatsApp,
      #btnResShare,
      #btnResGhostShare,
      #btnCityShare,
      #btnLeaderboard,
      #btnResLeaderboard,
      #btnMultiplayer,
      #btnOverlayMultiplayer,
      #btnAccount,
      .shop-tab[data-tab="packs"],
      #shopPanelPacks,
      #forceUpdateOverlay {
        display: none !important;
      }
    `;
    document.head.appendChild(style);
  }
  injectPortalStyles();

  // Scrub any dynamically rendered external payment buttons inside #shopDialog
  function scrubExternalPaymentUI() {
    const shop = document.getElementById('shopDialog') || document;
    shop.querySelectorAll('button').forEach((btn) => {
      const txt = (btn.textContent || '').toUpperCase();
      if (txt.includes('PADDLE') || txt.includes('₺')) {
        btn.style.display = 'none';
      }
    });
    const boostersPanel = document.getElementById('shopPanelBoosters');
    if (boostersPanel) {
      boostersPanel.querySelectorAll('.track-card').forEach((card) => {
        const txt = (card.textContent || '').toUpperCase();
        if (txt.includes('MEGA') && (txt.includes('PADDLE') || txt.includes('₺'))) {
          card.style.display = 'none';
        }
      });
    }
  }

  // Prevent right-click menu during play (Yandex Games QA requirement)
  document.addEventListener('contextmenu', (e) => {
    const tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : '';
    if (tag !== 'INPUT' && tag !== 'TEXTAREA') e.preventDefault();
  });

  // Pause audio on tab switch / blur
  document.addEventListener('visibilitychange', () => {
    if (!activeAudioRef || typeof activeAudioRef.setMuted !== 'function') return;
    if (document.hidden) {
      if (hiddenWasMuted === null) hiddenWasMuted = Boolean(activeAudioRef.muted);
      activeAudioRef.setMuted(true);
    } else if (hiddenWasMuted !== null) {
      activeAudioRef.setMuted(hiddenWasMuted);
      hiddenWasMuted = null;
    }
  });

  // 3. SDK Init & Lifecycle Methods
  function flushReady() {
    if (!readyRequested || readySent) return;
    if (PORTAL === 'crazygames' && cgReady) {
      readySent = true;
      try { window.CrazyGames.SDK.game.loadingStop(); } catch {}
    } else if (PORTAL === 'yandex' && ysdk) {
      readySent = true;
      try { ysdk.features && ysdk.features.LoadingAPI && ysdk.features.LoadingAPI.ready(); } catch {}
    }
  }

  function applyPortalMuteFromCrazy(muteAudio) {
    if (typeof muteAudio === 'boolean') pendingCrazyMute = muteAudio;
    if (!activeAudioRef || typeof activeAudioRef.setMuted !== 'function') return;
    if (typeof muteAudio === 'boolean') activeAudioRef.setMuted(muteAudio);
  }

  async function initCrazyGames() {
    try {
      const sdk = window.CrazyGames && window.CrazyGames.SDK;
      if (!sdk) return;
      await sdk.init();
      cgReady = true;
      try { sdk.game && sdk.game.loadingStart && sdk.game.loadingStart(); } catch {}
      if (sdk.game && sdk.game.settings) {
        applyPortalMuteFromCrazy(sdk.game.settings.muteAudio);
      }
      if (sdk.game && typeof sdk.game.addSettingsChangeListener === 'function') {
        sdk.game.addSettingsChangeListener((settings) => {
          if (settings && typeof settings.muteAudio === 'boolean') {
            applyPortalMuteFromCrazy(settings.muteAudio);
          }
        });
      }
      flushReady();
    } catch {
      cgReady = false;
    }
  }

  async function initYandexGames() {
    try {
      if (!window.YaGames || typeof window.YaGames.init !== 'function') return;
      ysdk = await window.YaGames.init();
      try {
        const rawLang = String(ysdk && ysdk.environment && ysdk.environment.i18n && ysdk.environment.i18n.lang || '').toLowerCase();
        const targetLang = rawLang.startsWith('tr') ? 'tr' : 'en';
        if (window.PBI18n && typeof window.PBI18n.setLang === 'function') {
          window.PBI18n.setLang(targetLang);
          window.dispatchEvent(new CustomEvent('pb:portal-lang', { detail: { lang: targetLang } }));
        }
      } catch {}
      flushReady();
      try {
        if (ysdk.adv && typeof ysdk.adv.showBannerAdv === 'function' && !gameplayActive) {
          ysdk.adv.showBannerAdv();
        }
      } catch {}
    } catch {
      ysdk = null;
    }
  }

  const initPromise = PORTAL === 'crazygames'
    ? initCrazyGames()
    : (PORTAL === 'yandex' ? initYandexGames() : Promise.resolve());

  const PBPortal = {
    name: PORTAL,
    initPromise,
    ready() {
      readyRequested = true;
      flushReady();
    },
    gameplayStart() {
      if (gameplayActive) return;
      gameplayActive = true;
      try {
        if (PORTAL === 'crazygames' && cgReady) {
          window.CrazyGames.SDK.game.gameplayStart();
        } else if (PORTAL === 'yandex' && ysdk) {
          ysdk.features && ysdk.features.GameplayAPI && ysdk.features.GameplayAPI.start();
          ysdk.adv && ysdk.adv.hideBannerAdv && ysdk.adv.hideBannerAdv();
        }
      } catch {}
    },
    gameplayStop() {
      if (!gameplayActive) return;
      gameplayActive = false;
      try {
        if (PORTAL === 'crazygames' && cgReady) {
          window.CrazyGames.SDK.game.gameplayStop();
        } else if (PORTAL === 'yandex' && ysdk) {
          ysdk.features && ysdk.features.GameplayAPI && ysdk.features.GameplayAPI.stop();
          ysdk.adv && ysdk.adv.showBannerAdv && ysdk.adv.showBannerAdv();
        }
      } catch {}
    },
  };
  window.PBPortal = PBPortal;

  // 4. Unified Portal Ad Adapter (Replaces AdSense PBAds cleanly)
  class PBPortalAds {
    constructor(store, audio) {
      this.store = store;
      this.audio = audio;
      activeAudioRef = audio;
      if (typeof pendingCrazyMute === 'boolean' && audio && typeof audio.setMuted === 'function') {
        audio.setMuted(pendingCrazyMute);
      }
      this.bannerEl = document.getElementById('adBannerSlot');
      this.busy = false;
      if (this.bannerEl) this.bannerEl.hidden = true;
    }

    isAdFree() {
      return Boolean(this.store && this.store.isAdFree());
    }

    refreshBannerVisibility() {
      if (this.bannerEl) this.bannerEl.hidden = true;
    }

    showRewardedAd({ onReward, onUnavailable, allowAdFreeBonus = false }) {
      if (this.isAdFree() && allowAdFreeBonus) {
        if (typeof onReward === 'function') onReward();
        return;
      }
      if (this.busy) {
        if (typeof onUnavailable === 'function') onUnavailable();
        return;
      }

      PBPortal.gameplayStop();
      const wasMuted = Boolean(this.audio && this.audio.muted);
      let rewarded = false;
      let settled = false;

      const finish = (didReward) => {
        if (settled) return;
        settled = true;
        this.busy = false;
        if (this.audio && typeof this.audio.setMuted === 'function') {
          this.audio.setMuted(wasMuted);
        }
        if (didReward) {
          if (typeof onReward === 'function') onReward();
        } else if (typeof onUnavailable === 'function') {
          onUnavailable();
        }
      };

      if (PORTAL === 'crazygames' && cgReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
        this.busy = true;
        try {
          window.CrazyGames.SDK.ad.requestAd('rewarded', {
            adStarted: () => {
              if (this.audio && typeof this.audio.setMuted === 'function') this.audio.setMuted(true);
            },
            adFinished: () => {
              rewarded = true;
              finish(true);
            },
            adError: () => {
              finish(false);
            },
          });
        } catch {
          finish(false);
        }
        return;
      }

      if (PORTAL === 'yandex' && ysdk && ysdk.adv && typeof ysdk.adv.showRewardedVideo === 'function') {
        this.busy = true;
        try {
          ysdk.adv.showRewardedVideo({
            callbacks: {
              onOpen: () => {
                if (this.audio && typeof this.audio.setMuted === 'function') this.audio.setMuted(true);
              },
              onRewarded: () => {
                rewarded = true;
              },
              onClose: () => {
                finish(rewarded);
              },
              onError: () => {
                finish(false);
              },
            },
          });
        } catch {
          finish(false);
        }
        return;
      }

      finish(false);
    }

    showInterstitialAd(onDone) {
      const safeDone = () => {
        if (typeof onDone === 'function') onDone();
      };
      if (this.isAdFree() || this.busy) {
        safeDone();
        return;
      }
      const now = Date.now();
      if (now - lastInterstitialMs < INTERSTITIAL_COOLDOWN_MS) {
        safeDone();
        return;
      }

      PBPortal.gameplayStop();
      const wasMuted = Boolean(this.audio && this.audio.muted);
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        this.busy = false;
        if (this.audio && typeof this.audio.setMuted === 'function') {
          this.audio.setMuted(wasMuted);
        }
        safeDone();
      };
      const timer = setTimeout(done, 15000);

      if (PORTAL === 'crazygames' && cgReady && window.CrazyGames && window.CrazyGames.SDK && window.CrazyGames.SDK.ad) {
        this.busy = true;
        lastInterstitialMs = now;
        try {
          window.CrazyGames.SDK.ad.requestAd('midgame', {
            adStarted: () => {
              if (this.audio && typeof this.audio.setMuted === 'function') this.audio.setMuted(true);
            },
            adFinished: done,
            adError: done,
          });
        } catch {
          done();
        }
        return;
      }

      if (PORTAL === 'yandex' && ysdk && ysdk.adv && typeof ysdk.adv.showFullscreenAdv === 'function') {
        this.busy = true;
        lastInterstitialMs = now;
        try {
          ysdk.adv.showFullscreenAdv({
            callbacks: {
              onOpen: () => {
                if (this.audio && typeof this.audio.setMuted === 'function') this.audio.setMuted(true);
              },
              onClose: done,
              onError: done,
              onOffline: done,
            },
          });
        } catch {
          done();
        }
        return;
      }

      clearTimeout(timer);
      safeDone();
    }
  }

  window.PBAds = PBPortalAds;

  const bootDom = () => {
    scrubExternalPaymentUI();
    const shopDialog = document.getElementById('shopDialog');
    if (shopDialog && typeof MutationObserver === 'function') {
      new MutationObserver(scrubExternalPaymentUI).observe(shopDialog, { childList: true, subtree: true });
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootDom);
  else bootDom();
})();
