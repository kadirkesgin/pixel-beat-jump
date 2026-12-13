// PIXEL BEAT JUMP - Instant Turkish / English Localization (TR / EN)
(() => {
  const LANG_KEY = 'pb_jump_lang_v1';

  const DICT = {
    tr: {
      brandKicker: 'BiBLoX ARCADE · %100 ÖZGÜN 8-BİT RİTİM OYUNU',
      walletPoints: 'PUAN',
      walletGold: 'GOLD',
      btnMultiplayer: '👥 ARKADAŞLA OYNA',
      btnAccountGuest: '👤 GİRİŞ YAP',
      btnShop: '🛒 MAĞAZA',
      btnInstall: '📲 TELEFONA EKLE',
      btnInstallNative: '📲 UYGULAMAYI KUR',
      btnPause: 'DURAKLAT',
      btnResume: 'DEVAM ET',
      btnRestart: 'YENİDEN',
      btnMuteOn: 'SES: AÇIK',
      btnMuteOff: 'SES: KAPALI',
      btnSettings: 'AYARLAR',
      btnOverlayShop: 'ŞARKI SEÇ',
      watchAdForPoints: '▶ REKLAM İZLE (+350 PUAN)',
      rewardedAdUnavailable: 'Şu anda izlenebilir reklam yok. Daha sonra tekrar deneyebilirsin.',
      rewardedPointsAdded: '+350 oyun puanı cüzdanına eklendi.',
      autoRunNoWalletRewards: 'Bu turda AUTO kullanıldığı için puan ve altın cüzdana eklenmedi.',
      overlaySub: '<strong>NOVA · LUNA · KAI · ZARA</strong> ile canlı müzik notalarında zıplayarak melodiyi SEN çal! <strong>PUAN</strong> biriktirip şarkı/kostüm aç ya da <strong>Paddle</strong> ile anında satın al.',
      modeRhythm: 'NORMAL (HYPE BAR)',
      modeArcade: 'ZOR (3 CAN)',
      modeAuto: 'İZLE (AUTO)',
      btnPlay: 'HEMEN OYNA!',
      btnOverlayMultiplayer: '👥 ARKADAŞINI DAVET ET',
      btnPlayIntro: 'İNTRO',
      deckStage: 'SAHNE:',
      btnJumpSection: 'SAHNEYE GİT',
      hintMove: 'Hareket',
      hintJump: 'Zıpla (x2)',
      hintDrop: 'Hızlı İn',
      hintPause: 'Duraklat',
      touchJump: '▲ ZIPLA / NOTA ÇAL (SPACE)',
      touchDrop: '▼ HIZLI İN',
      touchP1Jump: '▲ P1 ZIPLA (W)',
      touchP2Jump: '▲ P2 ZIPLA (↑)',
      adCopy: "BiBLoX Arcade · Kendi MP3'ünü sınırsız oyna ve Cyber Neon kostümlerini aç!",
      btnRemoveAds: '✕ REKLAMSIZ (₺49,90)',
      footerText: '© 2026 BiBLoX Arcade · PIXEL BEAT JUMP · Özgün Müzik, Online Oda & Paddle Güvenli Ödeme',

      // Boosters
      boosterShield: '🛡️ KALKAN',
      boosterMagnet: '🧲 MIKNATIS',
      boosterDouble: '⚡ 2x PUAN',
      mp3Unlimited: '♫ KENDİ ŞARKINI SEÇ (∞ SINIRSIZ DJ)',
      mp3Remaining: (r, l) => `♫ KENDİ ŞARKINI SEÇ (${r}/${l} ÜCRETSİZ)`,
      mp3Zero: '♫ KENDİ ŞARKINI SEÇ (0 HAK · REKLAM / DJ PASS)',

      // Shop
      shopTitle: '🛒 MAĞAZA',
      shopBalance: 'BAKİYEN:',
      shopTabTracks: '♫ ŞARKILAR (5)',
      shopTabCosmetics: '✦ KOSTÜM & TEMA',
      shopTabBoosters: '⚡ GÜÇLENDİRİCİ',
      shopTabPacks: '★ VIP & PAKETLER',
      shopTabStudio: '♪ DJ STUDIO',
      btnClose: 'KAPAT',
      previewHeader: '👁️ CANLI GÖRÜNÜM ÖNİZLEMESİ (ALINCA OYUNDA BÖYLE GÖRÜNÜR!)',
      previewTryShield: '🛡️ Kalkanı Dene',
      previewTryMagnet: '🧲 Mıknatısı Dene',
      previewCaption: (skinName, stageName) => `ÖNİZLEME: ${skinName} · ${stageName}`,
      btnPreview: '👁️ ÖNİZLE',
      btnPreviewing: '👁️ ÖNİZLENİYOR',
      btnEquip: '✦ KUŞAN / UYGULA',
      btnEquipped: '✓ AKTİF',
      btnPlayThis: '▶ BU ŞARKIYLA OYNA',
      btnSelectPlay: '▶ SEÇ VE OYNA',
      btnUnlockPoints: (pts) => `★ ${pts} PUANLA AÇ`,
      btnMissingPoints: (pts) => `🔒 ${pts} EKSİK`,
      btnBuyOnePts: (pts) => `★ +1 AL (${pts} PUAN)`,
      inBag: (n) => `ÇANTANDA: ${n}`,
      badgeEquipped: 'KUŞANILDI',
      badgeActive: 'AKTİF',
      slotSkin: 'Karakter Kostümü & Zıplama İzi',
      slotStage: 'Oyun Sahnesi Teması',
      studioDesc: 'Telefonundaki veya bilgisayarındaki herhangi bir <strong>.MP3</strong> / <strong>.WAV</strong> şarkıyı seç; oyun gerçek ritim vuruşlarını, BPM hızını ve ses enerjisini cihazında analiz edip sana özel parkur oluştursun! <em>(Dosyan sadece kendi cihazında işlenir, hiçbir sunucuya yüklenmez.)</em>',
      studioUploadBtn: '♫ MP3 / WAV DOSYASI SEÇ VE OYNA',
      studioWatchAdBtn: '🎬 REKLAM İZLE (+1 MP3 HAKKI)',
      studioBuyDjBtn: '🎧 SINIRSIZ DJ PASS (₺79,90)',
      studioQuotaUnlimited: '<strong>∞ SINIRSIZ DJ PASS AKTİF!</strong> İstediğin kadar MP3/WAV oynayabilirsin.',
      studioQuotaLeft: (r, l) => `Bugün kalan ücretsiz MP3 hakkın: <strong>${r} / ${l}</strong>`,

      // Dialogs
      helpTitle: 'NASIL OYNANIR?',
      settingsTitle: 'AYARLAR',
      btnResetWallet: 'SIFIRLA',
      btnOk: 'TAMAM',
      btnGotIt: 'ANLADIM!',
      mpTitle: '👥 ARKADAŞLA OYNA & KARAKTER SEÇ',
      mpTabOnline: '🌐 ONLİNE ODA (2-4 KİŞİ)',
      mpTabLocal2P: '🎮 AYNI CİHAZDA 2 KİŞİ',
      mpPickChar: 'KARAKTERİNİ SEÇ:',
      mpCreateTitle: '1. YENİ ODA KUR',
      mpCreateBtn: '🏠 ODA KUR VE LİNK AL',
      mpJoinTitle: '2. ODA KODUYLA KATIL',
      mpJoinBtn: 'KATIL',
      mpCopyLink: '📋 DAVET LİNKİNİ KOPYALA',
      mpWhatsApp: '💬 WHATSAPP DAVET',
      mpLeave: 'ODADAN ÇIK',
      mpStart2P: '🎮 2 KİŞİLİK YARIŞI BAŞLAT!',
      accountTitle: '👤 OYUNCU HESABI',
      tabLogin: 'GİRİŞ YAP',
      tabRegister: 'YENİ HESAP',
      tabRestore: '🔑 KODLA YÜKLE',
      btnCopySync: '📋 HESAP KODUNU KOPYALA',
      btnLogout: 'ÇIKIŞ YAP',
      resBtnShop: '🛒 MAĞAZA',
      resBtnMenu: 'MENÜ',
      resBtnReplay: 'TEKRAR OYNA',
      resWatchAd: '🎬 REKLAM İZLE (+350 BONUS PUAN!)',
      resVipBonus: '👑 VIP BONUS (+350 PUAN AL!)',
      btnResShare: '📤 MEYDAN OKU / PAYLAŞ',
      btnResShareCopied: '✓ MEYDAN OKUMA KOPYALANDI!',
      btnResWhatsapp: '💬 WHATSAPP',
      shareChallengeText: (track, score, grade) => `🔥 PIXEL BEAT JUMP'ta ${track} şarkısında ${score} puan (${grade}) yaptım! Geçebilir misin? 🎵👇`,
      challengeBanner: (from, track, target) => `🔥 ${from} sana ${track} şarkısında ${target} puanla meydan okudu! Geçebilir misin?`,
      challengeWon: (from, target) => `🏆 MEYDAN OKUMA KAZANILDI! ${from}'in ${target} puanını geçtin!`,
      toastBoosterLocked: '🔒 Güçlendirici kullanmak için Mega Paketi (₺39,90) veya puanla satın al!',
    },

    en: {
      brandKicker: 'BiBLoX ARCADE · 100% ORIGINAL RHYTHM PLATFORMER',
      walletPoints: 'PTS',
      walletGold: 'GOLD',
      btnMultiplayer: '👥 PLAY WITH FRIENDS',
      btnAccountGuest: '👤 SIGN IN',
      btnShop: '🛒 STORE',
      btnInstall: '📲 INSTALL APP',
      btnInstallNative: '📲 INSTALL APP',
      btnPause: 'PAUSE',
      btnResume: 'RESUME',
      btnRestart: 'RESTART',
      btnMuteOn: 'SOUND: ON',
      btnMuteOff: 'SOUND: OFF',
      btnSettings: 'SETTINGS',
      btnOverlayShop: 'TRACKS',
      watchAdForPoints: '▶ WATCH AD (+350 POINTS)',
      rewardedAdUnavailable: 'No rewarded ad is available right now. Try again later.',
      rewardedPointsAdded: '+350 game points added to your wallet.',
      autoRunNoWalletRewards: 'This run used AUTO, so its points and gold were not added to your wallet.',
      overlaySub: 'Play the live melody by jumping on musical notes with <strong>NOVA · LUNA · KAI · ZARA</strong>! Earn <strong>POINTS</strong> to unlock tracks & skins or unlock instantly with <strong>Paddle</strong>.',
      modeRhythm: 'NORMAL (HYPE BAR)',
      modeArcade: 'HARD (3 LIVES)',
      modeAuto: 'WATCH (AUTO)',
      btnPlay: 'PLAY NOW!',
      btnOverlayMultiplayer: '👥 INVITE FRIEND',
      btnPlayIntro: 'INTRO',
      deckStage: 'STAGE:',
      btnJumpSection: 'JUMP TO',
      hintMove: 'Move',
      hintJump: 'Jump (x2)',
      hintDrop: 'Fast Drop',
      hintPause: 'Pause',
      touchJump: '▲ JUMP / PLAY NOTE (SPACE)',
      touchDrop: '▼ FAST DROP',
      touchP1Jump: '▲ P1 JUMP (W)',
      touchP2Jump: '▲ P2 JUMP (↑)',
      adCopy: 'BiBLoX Arcade · Play unlimited custom MP3s and unlock Cyber Neon & Gold Crown outfits!',
      btnRemoveAds: '✕ NO ADS (₺49,90)',
      footerText: '© 2026 BiBLoX Arcade · PIXEL BEAT JUMP · Original Music, Online Rooms & Paddle Checkout',

      // Boosters
      boosterShield: '🛡️ SHIELD',
      boosterMagnet: '🧲 MAGNET',
      boosterDouble: '⚡ 2x PTS',
      mp3Unlimited: '♫ PICK YOUR MP3 (∞ UNLIMITED DJ)',
      mp3Remaining: (r, l) => `♫ PICK YOUR MP3 (${r}/${l} FREE)`,
      mp3Zero: '♫ PICK YOUR MP3 (0 LEFT · AD / DJ PASS)',

      // Shop
      shopTitle: '🛒 STORE',
      shopBalance: 'BALANCE:',
      shopTabTracks: '♫ TRACKS (5)',
      shopTabCosmetics: '✦ SKINS & STAGES',
      shopTabBoosters: '⚡ BOOSTERS',
      shopTabPacks: '★ VIP & PACKS',
      shopTabStudio: '♪ DJ STUDIO',
      btnClose: 'CLOSE',
      previewHeader: '👁️ LIVE TRY-ON PREVIEW (SEE HOW IT LOOKS IN-GAME!)',
      previewTryShield: '🛡️ Try Shield FX',
      previewTryMagnet: '🧲 Try Magnet FX',
      previewCaption: (skinName, stageName) => `PREVIEW: ${skinName} · ${stageName}`,
      btnPreview: '👁️ PREVIEW',
      btnPreviewing: '👁️ PREVIEWING',
      btnEquip: '✦ EQUIP / APPLY',
      btnEquipped: '✓ EQUIPPED',
      btnPlayThis: '▶ PLAY THIS TRACK',
      btnSelectPlay: '▶ SELECT & PLAY',
      btnUnlockPoints: (pts) => `★ UNLOCK (${pts} PTS)`,
      btnMissingPoints: (pts) => `🔒 NEED ${pts}`,
      btnBuyOnePts: (pts) => `★ BUY +1 (${pts} PTS)`,
      inBag: (n) => `OWNED: ${n}`,
      badgeEquipped: 'EQUIPPED',
      badgeActive: 'ACTIVE',
      slotSkin: 'Character Outfit & Jump Trail',
      slotStage: 'World Stage Theme',
      studioDesc: 'Pick any <strong>.MP3</strong> or <strong>.WAV</strong> file from your device; the game analyzes real beats, BPM, and energy locally to build a playable stage! <em>(Files stay 100% on your device and are never uploaded.)</em>',
      studioUploadBtn: '♫ PICK MP3 / WAV & PLAY',
      studioWatchAdBtn: '🎬 WATCH AD (+1 FREE MP3)',
      studioBuyDjBtn: '🎧 UNLIMITED DJ PASS (₺79,90)',
      studioQuotaUnlimited: '<strong>∞ UNLIMITED DJ PASS ACTIVE!</strong> Play unlimited local MP3/WAV tracks.',
      studioQuotaLeft: (r, l) => `Free custom MP3 plays left today: <strong>${r} / ${l}</strong>`,

      // Dialogs
      helpTitle: 'HOW TO PLAY',
      settingsTitle: 'SETTINGS',
      btnResetWallet: 'RESET',
      btnOk: 'OK',
      btnGotIt: 'GOT IT!',
      mpTitle: '👥 PLAY WITH FRIENDS & PICK CHARACTER',
      mpTabOnline: '🌐 ONLINE ROOM (2-4P)',
      mpTabLocal2P: '🎮 LOCAL 2-PLAYER',
      mpPickChar: 'CHOOSE CHARACTER:',
      mpCreateTitle: '1. CREATE NEW ROOM',
      mpCreateBtn: '🏠 CREATE ROOM & GET LINK',
      mpJoinTitle: '2. JOIN WITH CODE',
      mpJoinBtn: 'JOIN',
      mpCopyLink: '📋 COPY INVITE LINK',
      mpWhatsApp: '💬 WHATSAPP INVITE',
      mpLeave: 'LEAVE ROOM',
      mpStart2P: '🎮 START 2-PLAYER RACE!',
      accountTitle: '👤 PLAYER ACCOUNT',
      tabLogin: 'SIGN IN',
      tabRegister: 'NEW ACCOUNT',
      tabRestore: '🔑 RESTORE CODE',
      btnCopySync: '📋 COPY BACKUP CODE',
      btnLogout: 'SIGN OUT',
      resBtnShop: '🛒 STORE',
      resBtnMenu: 'MENU',
      resBtnReplay: 'PLAY AGAIN',
      resWatchAd: '🎬 WATCH AD (+350 BONUS PTS!)',
      resVipBonus: '👑 VIP BONUS (CLAIM +350 PTS!)',
      btnResShare: '📤 CHALLENGE / SHARE',
      btnResShareCopied: '✓ CHALLENGE LINK COPIED!',
      btnResWhatsapp: '💬 WHATSAPP',
      shareChallengeText: (track, score, grade) => `🔥 I scored ${score} (${grade}) on ${track} in PIXEL BEAT JUMP! Can you beat it? 🎵👇`,
      challengeBanner: (from, track, target) => `🔥 ${from} challenged you to beat ${target} pts on ${track}! Ready?`,
      challengeWon: (from, target) => `🏆 CHALLENGE BEATEN! You topped ${from}'s ${target} pts!`,
      toastBoosterLocked: '🔒 Buy the Mega Booster Pack (₺39,90) or unlock with points to activate!',
    },
  };

  let currentLang = 'tr';
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'tr' || saved === 'en') {
      currentLang = saved;
    }
  } catch {}

  const listeners = new Set();

  function getLang() { return currentLang; }

  function setLang(lang) {
    if (lang !== 'tr' && lang !== 'en') return;
    currentLang = lang;
    document.documentElement.lang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    for (const fn of listeners) {
      try { fn(lang); } catch {}
    }
  }

  function toggleLang() {
    setLang(currentLang === 'tr' ? 'en' : 'tr');
    return currentLang;
  }

  function t(key, ...args) {
    const table = DICT[currentLang] || DICT.tr;
    const val = table[key] !== undefined ? table[key] : DICT.tr[key];
    if (typeof val === 'function') return val(...args);
    return val !== undefined ? val : key;
  }

  function onChange(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  window.PBI18n = { getLang, setLang, toggleLang, t, onChange };
})();
