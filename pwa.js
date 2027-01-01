// PWA Offline Service Worker Registration & Native "Add to Home Screen" Handler
(() => {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  let deferredPrompt = null;
  const btnInstall = document.getElementById('btnInstallApp');
  const installDialog = document.getElementById('installDialog');

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (btnInstall) btnInstall.textContent = '📲 UYGULAMAYI KUR';
  });

  if (btnInstall) {
    btnInstall.addEventListener('click', async () => {
      if (deferredPrompt) {
        deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        deferredPrompt = null;
        return;
      }
      if (installDialog && !installDialog.open) installDialog.showModal();
    });
  }

  if (installDialog) {
    installDialog.addEventListener('close', () => { installDialog.returnValue = ''; });
  }

  // Standalone Home Screen PWA mode (iOS Safari / mobile) matching native Android fullscreen arcade UX
  const isStandalone = (
    window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches)
  );

  if (isStandalone && !window.PB_ANDROID_PLAY) {
    document.documentElement.classList.add('pb-pwa-standalone');
    if (document.body) document.body.classList.add('pb-pwa-standalone');
    if (btnInstall) btnInstall.hidden = true;

    // Prevent accidental iOS pinch / double-tap zoom
    document.addEventListener('gesturestart', (e) => { e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturechange', (e) => { e.preventDefault(); }, { passive: false });

    const syncPwaPlayState = () => {
      const overlay = document.getElementById('startOverlay');
      const pauseOverlay = document.getElementById('pauseOverlay');
      const tutorialOverlay = document.getElementById('tutorialOverlay');
      const results = document.getElementById('resultsDialog');
      const btnPause = document.getElementById('btnPause');
      const playing = Boolean(overlay && overlay.hidden) && !(results && results.open) && !(tutorialOverlay && !tutorialOverlay.hidden);
      const pauseTxt = (btnPause && btnPause.textContent ? btnPause.textContent : '').toUpperCase();
      const paused = playing && ((pauseOverlay && !pauseOverlay.hidden) || pauseTxt.includes('DEVAM') || pauseTxt.includes('RESUME'));

      document.body.classList.toggle('pb-playing', playing);
      document.body.classList.toggle('pb-paused', paused);
    };

    let rotateDismissed = false;
    const syncRotatePrompt = () => {
      const promptEl = document.getElementById('rotatePrompt');
      if (!promptEl) return;
      const isPortrait = window.innerHeight > window.innerWidth;
      const isEn = document.documentElement.lang === 'en';
      const rTitle = document.getElementById('rotateTitle');
      const rDesc = document.getElementById('rotateDesc');
      const rBtn = document.getElementById('btnRotateDismiss');
      if (rTitle) rTitle.textContent = isEn ? 'ROTATE TO LANDSCAPE' : 'TELEFONU YATAY ÇEVİR';
      if (rDesc) rDesc.textContent = isEn
        ? 'Pixel Beat Jump plays best in fullscreen landscape mode.'
        : 'Pixel Beat Jump tam ekran yatay modda en iyi şekilde oynanır.';
      if (rBtn) rBtn.textContent = isEn ? 'CONTINUE IN PORTRAIT' : 'DİKEY DEVAM ET';
      if (!isPortrait) rotateDismissed = false;
      promptEl.hidden = !isPortrait || rotateDismissed;
    };

    const bootStandalone = () => {
      document.body.classList.add('pb-pwa-standalone');
      syncPwaPlayState();
      syncRotatePrompt();

      const btnDismiss = document.getElementById('btnRotateDismiss');
      if (btnDismiss) {
        btnDismiss.addEventListener('click', () => {
          rotateDismissed = true;
          syncRotatePrompt();
        });
      }
      window.addEventListener('resize', syncRotatePrompt);
      window.addEventListener('orientationchange', syncRotatePrompt);

      if (typeof MutationObserver === 'function') {
        const obs = new MutationObserver(() => syncPwaPlayState());
        const overlay = document.getElementById('startOverlay');
        const pauseOverlay = document.getElementById('pauseOverlay');
        const tutorialOverlay = document.getElementById('tutorialOverlay');
        const results = document.getElementById('resultsDialog');
        const btnPause = document.getElementById('btnPause');
        if (overlay) obs.observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
        if (pauseOverlay) obs.observe(pauseOverlay, { attributes: true, attributeFilter: ['hidden'] });
        if (tutorialOverlay) obs.observe(tutorialOverlay, { attributes: true, attributeFilter: ['hidden'] });
        if (results) obs.observe(results, { attributes: true, attributeFilter: ['open'] });
        if (btnPause) obs.observe(btnPause, { attributes: true, childList: true, characterData: true, subtree: true });

        new MutationObserver(() => syncRotatePrompt())
          .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      }
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootStandalone);
    } else {
      bootStandalone();
    }
  }
})();
