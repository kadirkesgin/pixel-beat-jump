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
})();
