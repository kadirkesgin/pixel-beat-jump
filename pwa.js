// PWA Offline Service Worker Registration, Smart "OYUNU EKLE" Bar & iOS Visual Guide
(() => {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  const ua = navigator.userAgent || '';
  const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isIOSSafari = isIOS && /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Instagram|FBAN|FBAV|WhatsApp/i.test(ua);
  const isAndroid = /Android/i.test(ua);
  const isMobile = isIOS || isAndroid || /Mobile/i.test(ua);
  const isStandalone = (
    window.navigator.standalone === true ||
    (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
    (window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches)
  );
  const DISMISS_KEY = 'pb_install_bar_dismissed_v1';
  const DISMISS_TTL_MS = 7 * 24 * 60 * 60 * 1000;

  let deferredPrompt = null;
  const btnInstall = document.getElementById('btnInstallApp');
  const installDialog = document.getElementById('installDialog');
  const smartInstallBar = document.getElementById('smartInstallBar');
  const btnSmartInstall = document.getElementById('btnSmartInstall');
  const btnSmartInstallClose = document.getElementById('btnSmartInstallClose');
  const iosInstallSheet = document.getElementById('iosInstallSheet');
  const btnIosSheetClose = document.getElementById('btnIosSheetClose');
  const btnIosCopyUrl = document.getElementById('btnIosCopyUrl');

  function isDismissedRecently() {
    try {
      const ts = Number(localStorage.getItem(DISMISS_KEY) || 0);
      return ts > 0 && (Date.now() - ts) < DISMISS_TTL_MS;
    } catch {
      return false;
    }
  }

  function applyInstallLocalization() {
    const isEn = document.documentElement.lang === 'en';
    const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
    const setHtml = (id, v) => { const el = document.getElementById(id); if (el) el.innerHTML = v; };

    setTxt('smartInstallSub', isEn ? 'Add to Home Screen & play fullscreen!' : 'Ana ekrana ekle, tam ekran oyna!');
    setTxt('btnSmartInstall', isEn ? '📲 INSTALL GAME' : '📲 OYUNU EKLE');
    setTxt('iosSheetTitle', isEn ? '📲 Add to iPhone Home Screen' : '📲 iPhone Ana Ekrana Ekle');
    setHtml('iosSheetBrowserWarn', isEn
      ? 'First open this page in <strong>Safari</strong> (iPhone only allows adding from Safari):'
      : 'Önce bu sayfayı <strong>Safari</strong> ile aç (iPhone sadece Safari\'den ana ekrana ekler):');
    setHtml('iosStep1', isEn
      ? 'Tap the <strong>⬆ Share</strong> icon below'
      : 'Aşağıdaki <strong>⬆ Paylaş</strong> simgesine dokun');
    setHtml('iosStep2', isEn
      ? 'Pick <strong>＋ Add to Home Screen</strong> → <strong>Add</strong>'
      : 'Listeden <strong>＋ Ana Ekrana Ekle</strong> → <strong>Ekle</strong>');
    setTxt('btnIosCopyUrl', isEn ? '📋 COPY LINK' : '📋 LİNKİ KOPYALA');
    setTxt('btnIosSheetClose', isEn ? 'GOT IT' : 'TAMAM');

    setTxt('installTitle', isEn ? '📲 ADD GAME TO HOME SCREEN' : '📲 OYUNU ANA EKRANA EKLE');
    setTxt('installPlayLink', isEn ? '▶ GET IT ON GOOGLE PLAY' : '▶ GOOGLE PLAY\'DEN İNDİR');
    setHtml('installBulletAndroid', isEn
      ? '<strong>Android (Chrome):</strong> Tap the <strong>⋮</strong> menu → <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.'
      : '<strong>Android (Chrome):</strong> Sağ üstteki <strong>⋮</strong> menüsüne dokun → <strong>"Uygulamayı yükle"</strong> veya <strong>"Ana ekrana ekle"</strong> seç.');
    setHtml('installBulletIos', isEn
      ? '<strong>iPhone / iPad (Safari):</strong> Tap <strong>Share (⬆)</strong> at the bottom → <strong>"＋ Add to Home Screen"</strong> → <strong>"Add"</strong>.'
      : '<strong>iPhone / iPad (Safari):</strong> Alttaki <strong>Paylaş (⬆)</strong> ikonuna dokun → <strong>"+ Ana Ekrana Ekle"</strong> → <strong>"Ekle"</strong>.');
    setHtml('installBulletNote', isEn
      ? 'Opens fullscreen like a native game and works offline!'
      : 'Ana ekrana eklediğinde tam ekran oyun modunda açılır, kenar çubukları kaybolur ve çevrimdışı da oynanabilir!');
    setTxt('btnInstallDialogOk', isEn ? 'OK' : 'TAMAM');
  }

  function updateSmartBarVisibility() {
    if (!smartInstallBar) return;
    const isPlaying = document.body && document.body.classList.contains('pb-playing');
    const shouldShow = (isMobile || Boolean(deferredPrompt)) && !isStandalone && !window.PB_ANDROID_PLAY && !isPlaying && !isDismissedRecently();
    smartInstallBar.hidden = !shouldShow;
  }

  function openIosSheet() {
    applyInstallLocalization();
    if (!iosInstallSheet) return;
    const warnEl = document.getElementById('iosSheetBrowserWarn');
    const arrowEl = document.getElementById('iosShareArrow');
    if (warnEl) warnEl.hidden = isIOSSafari;
    if (btnIosCopyUrl) btnIosCopyUrl.hidden = isIOSSafari;
    if (arrowEl) arrowEl.hidden = !isIOSSafari;
    iosInstallSheet.hidden = false;
  }

  async function triggerSmartInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch {}
      deferredPrompt = null;
      updateSmartBarVisibility();
      return;
    }
    if (isIOS) {
      openIosSheet();
      return;
    }
    applyInstallLocalization();
    const playRow = document.getElementById('installPlayRow');
    if (playRow) playRow.hidden = !isAndroid;
    if (installDialog && !installDialog.open) installDialog.showModal();
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (btnInstall) btnInstall.textContent = document.documentElement.lang === 'en' ? '📲 INSTALL GAME' : '📲 OYUNU EKLE';
    updateSmartBarVisibility();
  });

  window.addEventListener('appinstalled', () => {
    deferredPrompt = null;
    if (smartInstallBar) smartInstallBar.hidden = true;
  });

  if (btnInstall) btnInstall.addEventListener('click', () => { void triggerSmartInstall(); });
  if (btnSmartInstall) btnSmartInstall.addEventListener('click', () => { void triggerSmartInstall(); });
  if (btnSmartInstallClose) {
    btnSmartInstallClose.addEventListener('click', () => {
      try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
      if (smartInstallBar) smartInstallBar.hidden = true;
    });
  }
  if (btnIosSheetClose) {
    btnIosSheetClose.addEventListener('click', () => {
      if (iosInstallSheet) iosInstallSheet.hidden = true;
    });
  }
  if (iosInstallSheet) {
    iosInstallSheet.addEventListener('click', (e) => {
      if (e.target === iosInstallSheet) iosInstallSheet.hidden = true;
    });
  }
  if (btnIosCopyUrl) {
    btnIosCopyUrl.addEventListener('click', async () => {
      const isEn = document.documentElement.lang === 'en';
      try {
        await navigator.clipboard.writeText(window.location.origin + '/');
        btnIosCopyUrl.textContent = isEn ? '✓ LINK COPIED!' : '✓ LİNK KOPYALANDI!';
      } catch {
        btnIosCopyUrl.textContent = 'play.biblox.com.tr';
      }
    });
  }

  if (installDialog) {
    installDialog.addEventListener('close', () => { installDialog.returnValue = ''; });
  }

  const initSmartInstallUI = () => {
    applyInstallLocalization();
    updateSmartBarVisibility();
    const playRow = document.getElementById('installPlayRow');
    if (playRow) playRow.hidden = isIOS;
    if (typeof MutationObserver === 'function') {
      new MutationObserver(() => applyInstallLocalization())
        .observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
      new MutationObserver(() => updateSmartBarVisibility())
        .observe(document.body, { attributes: true, attributeFilter: ['class'] });
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSmartInstallUI);
  } else {
    initSmartInstallUI();
  }

  // Standalone Home Screen PWA mode (iOS Safari / mobile) matching native Android fullscreen arcade UX
  if (isStandalone && !window.PB_ANDROID_PLAY) {
    document.documentElement.classList.add('pb-pwa-standalone');
    if (document.body) document.body.classList.add('pb-pwa-standalone');
    if (btnInstall) btnInstall.hidden = true;
    if (smartInstallBar) smartInstallBar.hidden = true;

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

  // Mandatory update gate is Android-only; clear any previously cached web requirement.
  try { localStorage.removeItem('pb_required_web_ver_v1'); } catch {}
})();
