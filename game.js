// PIXEL BEAT JUMP (BiBLoX Arcade) - Full Rich 8-Bit Rhythm Platformer Engine + In-Game Store
(() => {
  const I18n = window.PBI18n;
  const Tracks = window.PB_TRACKS;
  const store = new window.PBStore();
  const mp = new window.PBMultiplayer();
  const Sprites = window.PBSprites;
  const audio = new window.PBAudioEngine();
  const ads = new window.PBAds(store, audio);

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  const W = canvas.width;   // 640
  const H = canvas.height;  // 360

  // Active Track & Chart
  let activeTrack = Tracks.getTrackById(store.getSelectedTrackId());
  let activeChart = Tracks.buildTrackChart(activeTrack);
  let BPM = activeChart.bpm;
  let BEAT_SEC = 60 / BPM;
  let BEAT_OFFSET = activeChart.beatOffset;

  // Physics & Layout Constants (identical rich arcade feel!)
  const REF_X = 224;
  const MIN_PLAYER_X = 96;
  const MAX_PLAYER_X = 420;
  const MOVE_SPEED = 240;

  const SIDEWALK_Y = 234;
  const ROAD_RUN_Y = 290;
  const SKYBRIDGE_Y = 240;
  const TIER_Y = [212, 182, 152, 122, 94];

  const GRAVITY = 1950;
  const JUMP_VEL = -555;
  const DOUBLE_JUMP_VEL = -495;
  const FAST_DROP_VEL = 760;
  const COYOTE_MAX = 0.12;
  const JUMP_BUF_MAX = 0.14;

  // DOM References
  const screenFrame = document.getElementById('screenFrame');
  const startOverlay = document.getElementById('startOverlay');
  const overlayTrackTitle = document.getElementById('overlayTrackTitle');
  const activeTrackDot = document.getElementById('activeTrackDot');
  const activeTrackMeta = document.getElementById('activeTrackMeta');

  const walletPointsEl = document.getElementById('walletPoints');
  const walletGoldEl = document.getElementById('walletGold');
  const walletVipBadge = document.getElementById('walletVipBadge');

  const paymentBanner = document.getElementById('paymentBanner');
  const paymentBannerText = document.getElementById('paymentBannerText');
  const btnBannerClose = document.getElementById('btnBannerClose');
  const inviteToastBanner = document.getElementById('inviteToastBanner');
  const inviteBannerText = document.getElementById('inviteBannerText');
  const btnInviteBannerJoin = document.getElementById('btnInviteBannerJoin');
  const btnInviteBannerDismiss = document.getElementById('btnInviteBannerDismiss');

  const tutorialOverlay = document.getElementById('tutorialOverlay');
  const tutKicker = document.getElementById('tutKicker');
  const tutStepBadge = document.getElementById('tutStepBadge');
  const tutIcon = document.getElementById('tutIcon');
  const tutTitle = document.getElementById('tutTitle');
  const tutBody = document.getElementById('tutBody');
  const tutDots = document.getElementById('tutDots');
  const btnTutSkip = document.getElementById('btnTutSkip');
  const btnTutNext = document.getElementById('btnTutNext');
  const btnOpenTutorial = document.getElementById('btnOpenTutorial');

  const guestNickForm = document.getElementById('guestNickForm');
  const guestNickInput = document.getElementById('guestNickInput');
  const guestNickMsg = document.getElementById('guestNickMsg');
  const changeUsernameForm = document.getElementById('changeUsernameForm');
  const changeUsernameInput = document.getElementById('changeUsernameInput');
  const changeUsernameMsg = document.getElementById('changeUsernameMsg');
  const mpNickForm = document.getElementById('mpNickForm');
  const mpNickInput = document.getElementById('mpNickInput');
  const btnMpSaveNick = document.getElementById('btnMpSaveNick');
  const btnMpOpenAccount = document.getElementById('btnMpOpenAccount');
  const mpInviteUserForm = document.getElementById('mpInviteUserForm');
  const mpInviteUserInput = document.getElementById('mpInviteUserInput');
  const btnMpInviteUser = document.getElementById('btnMpInviteUser');
  const mpIncomingBox = document.getElementById('mpIncomingBox');
  const mpIncomingList = document.getElementById('mpIncomingList');
  const btnMpRefreshInvites = document.getElementById('btnMpRefreshInvites');

  const btnMultiplayer = document.getElementById('btnMultiplayer');
  const btnOverlayMultiplayer = document.getElementById('btnOverlayMultiplayer');
  const multiplayerDialog = document.getElementById('multiplayerDialog');
  const mpPanelOnline = document.getElementById('mpPanelOnline');
  const mpPanelLocal2P = document.getElementById('mpPanelLocal2P');
  const mpSetupBox = document.getElementById('mpSetupBox');
  const mpLobbyBox = document.getElementById('mpLobbyBox');
  const mpRoomCodeVal = document.getElementById('mpRoomCodeVal');
  const mpPlayerCountVal = document.getElementById('mpPlayerCountVal');
  const mpLobbyRoster = document.getElementById('mpLobbyRoster');
  const mpStatusMsg = document.getElementById('mpStatusMsg');
  const btnMpCreateRoom = document.getElementById('btnMpCreateRoom');
  const mpJoinForm = document.getElementById('mpJoinForm');
  const mpJoinCodeInput = document.getElementById('mpJoinCodeInput');
  const btnMpCopyLink = document.getElementById('btnMpCopyLink');
  const btnMpWhatsApp = document.getElementById('btnMpWhatsApp');
  const btnMpHostStart = document.getElementById('btnMpHostStart');
  const btnMpLeave = document.getElementById('btnMpLeave');
  const localP1Name = document.getElementById('localP1Name');
  const localP2Name = document.getElementById('localP2Name');
  const btnStartLocal2P = document.getElementById('btnStartLocal2P');
  const touchBar1P = document.getElementById('touchBar1P');
  const touchBar2P = document.getElementById('touchBar2P');
  const btnP1Jump = document.getElementById('btnP1Jump');
  const btnP2Jump = document.getElementById('btnP2Jump');

  const btnAccount = document.getElementById('btnAccount');
  const accountDialog = document.getElementById('accountDialog');
  const accountAuthView = document.getElementById('accountAuthView');
  const accountProfileView = document.getElementById('accountProfileView');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const restoreForm = document.getElementById('restoreForm');
  const loginIdentifier = document.getElementById('loginIdentifier');
  const loginPin = document.getElementById('loginPin');
  const regUsername = document.getElementById('regUsername');
  const regEmail = document.getElementById('regEmail');
  const regPin = document.getElementById('regPin');
  const restoreCodeInput = document.getElementById('restoreCodeInput');
  const accountAuthMsg = document.getElementById('accountAuthMsg');
  const profileUsername = document.getElementById('profileUsername');
  const profileEmail = document.getElementById('profileEmail');
  const profilePoints = document.getElementById('profilePoints');
  const profileGold = document.getElementById('profileGold');
  const profileBestLap = document.getElementById('profileBestLap');
  const profileBadges = document.getElementById('profileBadges');
  const btnCopySyncCode = document.getElementById('btnCopySyncCode');
  const btnLogout = document.getElementById('btnLogout');
  const profileSyncMsg = document.getElementById('profileSyncMsg');

  const btnLang = document.getElementById('btnLang');
  const btnShop = document.getElementById('btnShop');
  const btnLeaderboard = document.getElementById('btnLeaderboard');
  const btnDailyReward = document.getElementById('btnDailyReward');
  const btnOverlayShop = document.getElementById('btnOverlayShop');
  const btnPlay = document.getElementById('btnPlay');
  const btnDailyChallenge = document.getElementById('btnDailyChallenge');
  const btnCityBuilder = document.getElementById('btnCityBuilder');
  const btnShopCityBuilder = document.getElementById('btnShopCityBuilder');
  const btnBossFire = document.getElementById('btnBossFire');
  const cityBuilderDialog = document.getElementById('cityBuilderDialog');
  const cityPreviewCanvas = document.getElementById('cityPreviewCanvas');
  const cityPreviewCtx = cityPreviewCanvas ? cityPreviewCanvas.getContext('2d') : null;
  if (cityPreviewCtx) cityPreviewCtx.imageSmoothingEnabled = false;
  const cityNameInput = document.getElementById('cityNameInput');
  const cityBuilderStatus = document.getElementById('cityBuilderStatus');
  const btnCityUnlockPts = document.getElementById('btnCityUnlockPts');
  const btnCityUnlockVip = document.getElementById('btnCityUnlockVip');
  const btnCitySavePlay = document.getElementById('btnCitySavePlay');
  const btnCityShare = document.getElementById('btnCityShare');
  const charSelectBar = document.getElementById('charSelectBar');
  const heroPowerDesc = document.getElementById('heroPowerDesc');
  const bossLootBox = document.getElementById('bossLootBox');
  const bossLootSub = document.getElementById('bossLootSub');
  const btnBossLootAd = document.getElementById('btnBossLootAd');
  const lbLeagueCard = document.getElementById('lbLeagueCard');
  const lbTrophyShelf = document.getElementById('lbTrophyShelf');
  const stageClearOverlay = document.getElementById('stageClearOverlay');
  const stageClearTitle = document.getElementById('stageClearTitle');
  const stageClearSub = document.getElementById('stageClearSub');
  const scStageScore = document.getElementById('scStageScore');
  const scStageGold = document.getElementById('scStageGold');
  const scStageCombo = document.getElementById('scStageCombo');
  const scWalletPts = document.getElementById('scWalletPts');
  const scNextCity = document.getElementById('scNextCity');
  const scShopMsg = document.getElementById('scShopMsg');
  const btnScBuyShield = document.getElementById('btnScBuyShield');
  const btnScBuyHeal = document.getElementById('btnScBuyHeal');
  const btnScBuyPower = document.getElementById('btnScBuyPower');
  const btnScBuyMagnet = document.getElementById('btnScBuyMagnet');
  const btnScOpenMainShop = document.getElementById('btnScOpenMainShop');
  const btnNextStageContinue = document.getElementById('btnNextStageContinue');
  const btnShowFullMenu = document.getElementById('btnShowFullMenu');
  const resOneMoreBox = document.getElementById('resOneMoreBox');
  const resNickPrompt = document.getElementById('resNickPrompt');
  const resNickInput = document.getElementById('resNickInput');
  const btnResGhostShare = document.getElementById('btnResGhostShare');
  const btnResNotifyOptIn = document.getElementById('btnResNotifyOptIn');
  const optNotifications = document.getElementById('optNotifications');
  const missionStrip = document.getElementById('missionStrip');
  const btnPlayIntro = document.getElementById('btnPlayIntro');
  const reviveOverlay = document.getElementById('reviveOverlay');
  const reviveTitle = document.getElementById('reviveTitle');
  const reviveHookText = document.getElementById('reviveHookText');
  const reviveTimerBar = document.getElementById('reviveTimerBar');
  const reviveCountdownText = document.getElementById('reviveCountdownText');
  const btnReviveAd = document.getElementById('btnReviveAd');
  const btnRevivePoints = document.getElementById('btnRevivePoints');
  const btnReviveSkip = document.getElementById('btnReviveSkip');
  const reviveNoteText = document.getElementById('reviveNoteText');
  const resRookieBanner = document.getElementById('resRookieBanner');
  const resMissionsBox = document.getElementById('resMissionsBox');
  const btnMenu = document.getElementById('btnMenu');
  const btnPause = document.getElementById('btnPause');
  const pauseOverlay = document.getElementById('pauseOverlay');
  const pauseKicker = document.getElementById('pauseKicker');
  const pauseTitle = document.getElementById('pauseTitle');
  const pauseMeta = document.getElementById('pauseMeta');
  const btnPauseResume = document.getElementById('btnPauseResume');
  const btnPauseRestart = document.getElementById('btnPauseRestart');
  const btnPauseSettings = document.getElementById('btnPauseSettings');
  const btnPauseMenu = document.getElementById('btnPauseMenu');
  const btnRestart = document.getElementById('btnRestart');
  const btnMute = document.getElementById('btnMute');
  const btnHelp = document.getElementById('btnHelp');
  const btnSettings = document.getElementById('btnSettings');
  const sectionSelect = document.getElementById('sectionSelect');
  const btnJumpSection = document.getElementById('btnJumpSection');
  const btnTouchLeft = document.getElementById('btnTouchLeft');
  const btnTouchRight = document.getElementById('btnTouchRight');
  const btnTouchJump = document.getElementById('btnTouchJump');
  const btnTouchDrop = document.getElementById('btnTouchDrop');
  const timeCurrentEl = document.getElementById('timeCurrent');
  const timeTotalEl = document.getElementById('timeTotal');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const srAnnouncer = document.getElementById('srAnnouncer');

  const shopDialog = document.getElementById('shopDialog');
  const shopPointsVal = document.getElementById('shopPointsVal');
  const shopGoldVal = document.getElementById('shopGoldVal');
  const shopToast = document.getElementById('shopToast');
  const shopPanelTracks = document.getElementById('shopPanelTracks');
  const shopPanelCosmeticsWrap = document.getElementById('shopPanelCosmeticsWrap');
  const shopPanelCosmetics = document.getElementById('shopPanelCosmetics');
  const cosmeticPreviewCanvas = document.getElementById('cosmeticPreviewCanvas');
  const cosmeticPreviewCtx = cosmeticPreviewCanvas ? cosmeticPreviewCanvas.getContext('2d') : null;
  if (cosmeticPreviewCtx) cosmeticPreviewCtx.imageSmoothingEnabled = false;
  const previewHeaderLabel = document.getElementById('previewHeaderLabel');
  const previewCaption = document.getElementById('previewCaption');
  const btnPreviewShield = document.getElementById('btnPreviewShield');
  const btnPreviewMagnet = document.getElementById('btnPreviewMagnet');
  const shopPanelBoosters = document.getElementById('shopPanelBoosters');
  const shopPanelPacks = document.getElementById('shopPanelPacks');
  const shopPanelStudio = document.getElementById('shopPanelStudio');
  const studioUnlockedBox = document.getElementById('studioUnlockedBox');
  const studioQuotaText = document.getElementById('studioQuotaText');
  const btnOverlayUpload = document.getElementById('btnOverlayUpload');
  const btnStudioUpload = document.getElementById('btnStudioUpload');
  const btnStudioWatchAd = document.getElementById('btnStudioWatchAd');
  const btnStudioBuyDjPass = document.getElementById('btnStudioBuyDjPass');
  const btnRemoveAdsBanner = document.getElementById('btnRemoveAdsBanner');
  const btnResWatchAd = document.getElementById('btnResWatchAd');
  const btnResShare = document.getElementById('btnResShare');
  const btnResWhatsapp = document.getElementById('btnResWhatsapp');
  const btnResLeaderboard = document.getElementById('btnResLeaderboard');
  const resRankBanner = document.getElementById('resRankBanner');
  const leaderboardDialog = document.getElementById('leaderboardDialog');
  const leaderboardWeekBadge = document.getElementById('leaderboardWeekBadge');
  const lbTrackTabs = document.getElementById('lbTrackTabs');
  const lbStatus = document.getElementById('lbStatus');
  const lbList = document.getElementById('lbList');
  const dailyRewardDialog = document.getElementById('dailyRewardDialog');
  const dailyStreakSub = document.getElementById('dailyStreakSub');
  const dailyRewardGrid = document.getElementById('dailyRewardGrid');
  const btnClaimDaily = document.getElementById('btnClaimDaily');
  const btnWatchAd = document.getElementById('btnWatchAd');
  const mp3LimitDialog = document.getElementById('mp3LimitDialog');
  const btnLimitWatchAd = document.getElementById('btnLimitWatchAd');
  const btnLimitBuyDj = document.getElementById('btnLimitBuyDj');
  const btnLimitBuyVip = document.getElementById('btnLimitBuyVip');
  const loadoutShield = document.getElementById('loadoutShield');
  const loadoutMagnet = document.getElementById('loadoutMagnet');
  const loadoutDouble = document.getElementById('loadoutDouble');
  const customAudioInput = document.getElementById('customAudioInput');
  const studioStatus = document.getElementById('studioStatus');
  const overlayUploadStatus = document.getElementById('overlayUploadStatus');


  const helpDialog = document.getElementById('helpDialog');
  const settingsDialog = document.getElementById('settingsDialog');
  const resultsDialog = document.getElementById('resultsDialog');

  const optMusicVol = document.getElementById('optMusicVol');
  const optSfxVol = document.getElementById('optSfxVol');
  const optScanlines = document.getElementById('optScanlines');
  const optCameraFx = document.getElementById('optCameraFx');
  const optInteractiveNotes = document.getElementById('optInteractiveNotes');
  const optJumpGuide = document.getElementById('optJumpGuide');
  const optHaptics = document.getElementById('optHaptics');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) optCameraFx.checked = false;

  const previewState = {
    skin: store.getEquippedSkin(),
    stage: store.getEquippedStage(),
    shield: false,
    magnet: false,
  };

  function updatePreviewCaption() {
    if (!previewCaption) return;
    const sk = Tracks.getCosmeticById(previewState.skin);
    const st = Tracks.getCosmeticById(previewState.stage);
    const skName = sk ? sk.title.split(' &')[0] : 'KLASİK';
    const stName = st ? st.title.split(' &')[0] : 'KLASİK SOKAK';
    previewCaption.textContent = I18n.t('previewCaption', skName, stName);
  }

  function renderCosmeticPreview() {
    if (!cosmeticPreviewCtx || !shopDialog.open || !shopPanelCosmeticsWrap || shopPanelCosmeticsWrap.hidden) return;
    const pctx = cosmeticPreviewCtx;
    const PW = cosmeticPreviewCanvas.width;  // 460
    const PH = cosmeticPreviewCanvas.height; // 156

    const prevSkin = Sprites.COSMETIC.skin;
    const prevStage = Sprites.COSMETIC.stage;
    Sprites.setCosmetics({ skin: previewState.skin, stage: previewState.stage });

    pctx.clearRect(0, 0, PW, PH);
    pctx.save();
    // Draw the real street/Neon Tokyo world scaled nicely into the 460x156 preview viewport
    const scaleY = PH / 290;
    pctx.scale(scaleY, scaleY);
    const vW = PW / scaleY;
    Sprites.drawStreetBackground(pctx, animClock * 85, vW, 290, 0, animClock, previewState.stage, store.getCustomCity());

    // Sample pink musical note platform + spinning coin
    const platX = 520;
    const platY = 174;
    Sprites.drawNotePlatform(pctx, platX, platY, 72, 16, false, 0, 'E5', Math.abs(Math.sin(animClock * 4)), true);
    Sprites.drawCoin(pctx, platX + 36, platY - 22, animClock);

    // Draw all 4 characters running & hopping with previewed skin + live trails + optional Shield/Magnet FX!
    const order = ['NOVA', 'LUNA', 'KAI', 'ZARA'];
    const rainbow = ['#ff3ea8', '#5ceeff', '#3ce88b', '#ffd24c', '#c678ff'];
    order.forEach((name, idx) => {
      const cx = 115 + idx * 110;
      const hop = Math.max(0, Math.sin(animClock * 5.2 + idx * 1.15)) * 34;
      const fy = 234 - hop;

      // Trail preview for Cyber Neon or Gold Crown
      if (previewState.skin === 'skin-cyber') {
        for (let k = 1; k <= 5; k++) {
          pctx.fillStyle = rainbow[(Math.floor(animClock * 12) + k + idx) % rainbow.length];
          pctx.globalAlpha = 0.85 - k * 0.14;
          pctx.fillRect(Math.round(cx - 12 - k * 8), Math.round(fy - 18 + Math.sin(animClock * 10 + k) * 4), 5, 5);
        }
        pctx.globalAlpha = 1;
      } else if (previewState.skin === 'skin-gold') {
        for (let k = 1; k <= 4; k++) {
          pctx.fillStyle = k % 2 === 0 ? '#ffd24c' : '#fff7cc';
          pctx.globalAlpha = 0.9 - k * 0.18;
          pctx.fillRect(Math.round(cx - 8 - k * 8), Math.round(fy - 26 + ((k * 7) % 14)), 4, 4);
        }
        pctx.globalAlpha = 1;
      }

      pctx.fillStyle = 'rgba(0,0,0,0.28)';
      pctx.fillRect(cx - 10, 232, 20, 4);
      Sprites.drawMember(pctx, name, cx, fy, animClock + idx * 0.15, hop > 4, true, false);
      if (idx === 0 && (previewState.shield || previewState.magnet)) {
        Sprites.drawPowerupAura(pctx, cx, fy, animClock, previewState.shield ? 3 : 0, previewState.magnet);
      }
    });

    pctx.restore();
    Sprites.setCosmetics({ skin: prevSkin, stage: prevStage });
  }

  function applyLanguage() {
    const lang = I18n.getLang();
    if (btnLang) btnLang.textContent = lang === 'tr' ? '🌐 TR' : '🌐 EN';
    runBoosters.lang = lang;
    if (btnMultiplayer) btnMultiplayer.textContent = I18n.t('btnMultiplayer');
    if (btnShop) btnShop.textContent = I18n.t('btnShop');
    if (btnLeaderboard) btnLeaderboard.textContent = I18n.t('btnLeaderboard');
    if (btnDailyReward) btnDailyReward.textContent = I18n.t('btnDailyReward');
    if (btnRestart) btnRestart.textContent = I18n.t('btnRestart');
    if (btnSettings) btnSettings.textContent = I18n.t('btnSettings');
    if (btnMenu) btnMenu.textContent = I18n.t('btnMenu');
    if (btnPause) btnPause.textContent = state === 'paused' ? I18n.t('btnResume') : I18n.t('btnPause');
    if (pauseTitle) pauseTitle.textContent = I18n.t('pauseTitle');
    if (btnPauseResume) btnPauseResume.textContent = I18n.t('btnPauseResume');
    if (btnPauseRestart) btnPauseRestart.textContent = I18n.t('btnPauseRestart');
    if (btnPauseSettings) btnPauseSettings.textContent = I18n.t('btnPauseSettings');
    if (btnPauseMenu) btnPauseMenu.textContent = I18n.t('btnPauseMenu');
    if (pauseOverlay && !pauseOverlay.hidden) updatePauseOverlayUI();
    if (btnMute) btnMute.textContent = audio.muted ? I18n.t('btnMuteOff') : I18n.t('btnMuteOn');
    if (btnOverlayShop) btnOverlayShop.textContent = I18n.t('btnOverlayShop');
    if (btnPlay) btnPlay.textContent = I18n.t('btnPlay');
    if (btnCityBuilder) btnCityBuilder.textContent = I18n.t('btnOpenCityBuilder');
    if (btnShopCityBuilder) btnShopCityBuilder.textContent = I18n.t('btnOpenCityBuilder');
    updateDailyChallengeButton();
    renderMissionStrip();
    if (btnOverlayMultiplayer) btnOverlayMultiplayer.textContent = I18n.t('btnOverlayMultiplayer');
    if (btnPlayIntro) btnPlayIntro.textContent = I18n.t('btnPlayIntro');
    if (btnJumpSection) btnJumpSection.textContent = I18n.t('btnJumpSection');
    if (btnTouchJump) btnTouchJump.textContent = I18n.t('touchJump');
    if (btnTouchDrop) btnTouchDrop.textContent = I18n.t('touchDrop');
    if (btnP1Jump) btnP1Jump.textContent = I18n.t('touchP1Jump');
    if (btnP2Jump) btnP2Jump.textContent = I18n.t('touchP2Jump');
    if (btnWatchAd) btnWatchAd.textContent = I18n.t('watchAdForPoints');
    if (btnRemoveAdsBanner) btnRemoveAdsBanner.textContent = I18n.t('btnRemoveAds');

    const kicker = document.querySelector('.overlay-kicker');
    if (kicker) kicker.textContent = I18n.t('brandKicker');
    const sub = document.querySelector('.overlay-sub');
    if (sub) sub.innerHTML = I18n.t('overlaySub');
    const adCopy = document.querySelector('.ad-copy');
    if (adCopy) adCopy.textContent = I18n.t('adCopy');
    const footer = document.getElementById('footerCopy');
    if (footer) footer.textContent = I18n.t('footerText');
    const deckLbl = document.querySelector('.deck-label[for="sectionSelect"]');
    if (deckLbl) deckLbl.textContent = I18n.t('deckStage');

    document.querySelectorAll('.mode-btn').forEach((b) => {
      if (b.dataset.mode === 'rhythm') b.textContent = I18n.t('modeRhythm');
      else if (b.dataset.mode === 'arcade') b.textContent = I18n.t('modeArcade');
      else if (b.dataset.mode === 'autoplay') b.textContent = I18n.t('modeAuto');
    });

    const shopTitle = document.getElementById('shopTitle');
    if (shopTitle) shopTitle.textContent = I18n.t('shopTitle');
    const balLbl = document.getElementById('shopBalanceLabel');
    if (balLbl) balLbl.textContent = I18n.t('shopBalance');
    document.querySelectorAll('.i18n-pts').forEach((el) => { el.textContent = I18n.t('walletPoints'); });

    document.querySelectorAll('.shop-tab').forEach((b) => {
      const m = { tracks: 'shopTabTracks', cosmetics: 'shopTabCosmetics', boosters: 'shopTabBoosters', packs: 'shopTabPacks', studio: 'shopTabStudio' };
      if (m[b.dataset.tab]) b.textContent = I18n.t(m[b.dataset.tab]);
    });

    if (previewHeaderLabel) previewHeaderLabel.textContent = I18n.t('previewHeader');
    if (btnPreviewShield) btnPreviewShield.textContent = I18n.t('previewTryShield');
    if (btnPreviewMagnet) btnPreviewMagnet.textContent = I18n.t('previewTryMagnet');
    if (btnStudioUpload) btnStudioUpload.textContent = I18n.t('studioUploadBtn');
    if (btnStudioWatchAd) btnStudioWatchAd.textContent = I18n.t('studioWatchAdBtn');
    if (btnStudioBuyDjPass) btnStudioBuyDjPass.textContent = I18n.t('studioBuyDjBtn');

    const studioDesc = document.querySelector('#shopPanelStudio .studio-desc');
    if (studioDesc) studioDesc.innerHTML = I18n.t('studioDesc');
    const helpTitle = document.getElementById('helpTitle');
    if (helpTitle) helpTitle.textContent = I18n.t('helpTitle');
    const settingsTitle = document.getElementById('settingsTitle');
    if (settingsTitle) settingsTitle.textContent = I18n.t('settingsTitle');
    const mpTitle = document.getElementById('mpTitle');
    if (mpTitle) mpTitle.textContent = I18n.t('mpTitle');
    const acctTitle = document.getElementById('accountTitle');
    if (acctTitle) acctTitle.textContent = I18n.t('accountTitle');
    if (btnMpCreateRoom) btnMpCreateRoom.textContent = I18n.t('mpCreateBtn');
    if (btnMpCopyLink) btnMpCopyLink.textContent = I18n.t('mpCopyLink');
    if (btnMpWhatsApp) btnMpWhatsApp.textContent = I18n.t('mpWhatsApp');
    if (btnMpLeave) btnMpLeave.textContent = I18n.t('mpLeave');
    if (btnStartLocal2P) btnStartLocal2P.textContent = I18n.t('mpStart2P');
    if (btnCopySyncCode) btnCopySyncCode.textContent = I18n.t('btnCopySync');
    if (btnLogout) btnLogout.textContent = I18n.t('btnLogout');
    if (btnResShare) btnResShare.textContent = I18n.t('btnResShare');
    if (btnResWhatsapp) btnResWhatsapp.textContent = I18n.t('btnResWhatsapp');
    if (btnResLeaderboard) btnResLeaderboard.textContent = I18n.t('btnResLeaderboard');
    const lbTitle = document.getElementById('leaderboardTitle');
    if (lbTitle) lbTitle.textContent = I18n.t('lbTitle');
    const dailyTitle = document.getElementById('dailyRewardTitle');
    if (dailyTitle) dailyTitle.textContent = I18n.t('dailyTitle');
    if (dailyRewardDialog && dailyRewardDialog.open) renderDailyModal();

    // Extended TR/EN polish for Help, Settings, Results, MP3 Limit, Account, Multiplayer, and Tutorial
    const setHtml = (id, key) => { const el = document.getElementById(id); if (el) el.innerHTML = I18n.t(key); };
    const setTxt = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = I18n.t(key); };
    setHtml('helpBullet1', 'helpBullet1');
    setHtml('helpBullet2', 'helpBullet2');
    setHtml('helpBullet3', 'helpBullet3');
    setHtml('helpBullet4', 'helpBullet4');
    setTxt('btnOpenTutorial', 'btnReplayTutorial');
    setTxt('btnHelpGotIt', 'btnGotIt');
    setTxt('lblOptMusicVol', 'lblOptMusicVol');
    setTxt('lblOptSfxVol', 'lblOptSfxVol');
    setTxt('lblOptScanlines', 'lblOptScanlines');
    setTxt('lblOptCameraFx', 'lblOptCameraFx');
    setTxt('lblOptInteractiveNotes', 'lblOptInteractiveNotes');
    setTxt('lblOptJumpGuide', 'lblOptJumpGuide');
    setTxt('lblOptHaptics', 'lblOptHaptics');
    setTxt('lblOptNotifications', 'lblOptNotifications');
    setTxt('btnShowFullMenu', 'btnShowFullMenu');
    setTxt('resNickLabel', 'resNickPromptLabel');
    setTxt('btnResNickSave', 'resNickSaveBtn');
    setTxt('btnResGhostShare', 'btnGhostShare');
    setTxt('btnResNotifyOptIn', 'btnNotifyOptIn');
    setTxt('btnResReplay', 'btnPlayOneMore');
    if (resNickInput) resNickInput.placeholder = I18n.t('resNickPlaceholder');
    setTxt('cityBuilderTitle', 'cityBuilderTitle');
    setTxt('cityNameLabel', 'cityNameLabel');
    setTxt('citySkyLabel', 'citySkyLabel');
    setTxt('cityArchLabel', 'cityArchLabel');
    setTxt('cityNeonLabel', 'cityNeonLabel');
    setTxt('cityWeatherLabel', 'cityWeatherLabel');
    setTxt('cityRoadLabel', 'cityRoadLabel');
    setTxt('btnCitySavePlay', 'btnCitySavePlay');
    setTxt('btnCityShare', 'btnCityShare');
    setTxt('btnCityUnlockPts', 'btnCityUnlockPts');
    setTxt('btnCityUnlockVip', 'btnCityUnlockVip');
    setTxt('bossLootTitle', 'bossLootTitle');
    setTxt('btnBossLootAd', 'bossLootAdBtn');
    syncHeroSelectUI();
    setTxt('scLblScore', 'scStatScore');
    setTxt('scLblGold', 'scStatGold');
    setTxt('scLblCombo', 'scStatCombo');
    setTxt('scLblWallet', 'scStatWallet');
    setTxt('scShopTitle', 'scShopTitle');
    setTxt('btnScBuyShield', 'scBuyShield');
    setTxt('btnScBuyHeal', 'scBuyHeal');
    setTxt('btnScBuyPower', 'scBuyPower');
    setTxt('btnScBuyMagnet', 'scBuyMagnet');
    setTxt('btnScOpenMainShop', 'btnScMainShop');
    setTxt('btnNextStageContinue', 'btnNextStageContinue');
    setTxt('reviveTitle', 'reviveTitle');
    setTxt('btnRevivePoints', 'revivePointsBtn');
    setTxt('btnReviveSkip', 'reviveSkipBtn');
    if (lbTrackTabs) {
      const dailyTab = lbTrackTabs.querySelector('[data-track="daily"]');
      if (dailyTab) dailyTab.textContent = I18n.t('lbTabDaily');
    }
    setTxt('lblResetWallet', 'lblResetWallet');
    setTxt('btnResetWallet', 'btnResetWallet');
    setTxt('btnSettingsOk', 'btnOk');
    setTxt('resStatAccLabel', 'resStatAcc');
    setTxt('btnResShop', 'resBtnShop');
    setTxt('btnResMenu', 'resBtnMenu');
    setTxt('btnResReplay', 'resBtnReplay');
    setTxt('mp3LimitTitle', 'mp3LimitTitle');
    setHtml('mp3LimitDesc', 'mp3LimitDesc');
    setTxt('btnLimitWatchAd', 'mp3LimitWatchAd');
    setTxt('btnLimitBuyDj', 'mp3LimitBuyDj');
    setTxt('btnLimitBuyVip', 'mp3LimitBuyVip');
    setHtml('accountDesc', 'accountDesc');
    setTxt('lblGuestNick', 'lblGuestNick');
    setTxt('btnSaveGuestNick', 'btnSaveNick');
    setTxt('lblLoginId', 'lblLoginId');
    setTxt('lblLoginPin', 'lblPin');
    setTxt('lblRegUser', 'lblRegUser');
    setTxt('lblRegEmail', 'lblRegEmail');
    setTxt('lblRegPin', 'lblPin');
    setTxt('btnLoginSubmit', 'btnLoginSubmit');
    setTxt('btnRegSubmit', 'btnRegSubmit');
    setTxt('lblRestoreCode', 'lblRestoreCode');
    setTxt('btnRestoreSubmit', 'btnRestoreSubmit');
    setHtml('profileBackupDesc', 'profileBackupDesc');
    setTxt('lblChangeUser', 'lblChangeUser');
    setTxt('btnChangeUsername', 'btnSaveUser');
    setHtml('mpOnlineDesc', 'mpOnlineDesc');
    setHtml('mpLocal2PDesc', 'mpLocal2PDesc');
    setTxt('mpYourNameLabel', 'mpYourNameLabel');
    setTxt('btnMpSaveNick', 'btnSaveNick');
    setTxt('btnMpOpenAccount', 'mpOpenAccountBtn');
    setTxt('mpPickCharLabel', 'mpPickChar');
    setTxt('mpCreateTitle', 'mpCreateTitle');
    setTxt('mpJoinTitle', 'mpJoinTitle');
    setTxt('btnMpJoinSubmit', 'mpJoinBtn');
    setTxt('mpInviteUserTitle', 'mpInviteUserTitle');
    setTxt('btnMpInviteUser', 'mpInviteUserBtn');
    setTxt('mpInviteHint', 'mpInviteNeedCloudHint');
    setTxt('mpIncomingTitle', 'mpIncomingTitle');
    setTxt('btnMpRefreshInvites', 'mpIncomingRefresh');
    setTxt('mpP1Title', 'mpP1Title');
    setTxt('mpP2Title', 'mpP2Title');
    setTxt('btnInviteBannerJoin', 'mpIncomingJoin');
    if (mpJoinCodeInput) mpJoinCodeInput.placeholder = I18n.t('mpJoinPlaceholder');
    if (mpInviteUserInput) mpInviteUserInput.placeholder = I18n.t('mpInviteUserPlaceholder');
    if (mpNickInput) mpNickInput.placeholder = lang === 'en' ? 'e.g. nil_arcade' : 'ör. nil_arcade';
    if (guestNickInput) guestNickInput.placeholder = lang === 'en' ? 'e.g. nil_arcade' : 'ör. nil_arcade';
    if (changeUsernameInput) changeUsernameInput.placeholder = lang === 'en' ? 'e.g. nil_pro' : 'ör. nil_pro';
    if (activeTrack) {
      const diffMap = I18n.t('trackDiffLabels') || {};
      const tStars = store.getTrackStars ? store.getTrackStars(activeTrack.id) : 0;
      const starStr = tStars > 0 ? ` · ${'★'.repeat(tStars)}${'☆'.repeat(3 - tStars)}` : '';
      const wkTag = (store.isWeeklyFeaturedTrack && store.isWeeklyFeaturedTrack(activeTrack.id)) ? ` · ${I18n.t('weeklyTrackBadge')}` : '';
      activeTrackMeta.textContent = `${activeTrack.title} · ${activeTrack.bpm} BPM · ${diffMap[activeTrack.diffLabel] || activeTrack.diffLabel}${starStr}${wkTag}`;
      populateSectionSelect();
    }
    if (tutorialOverlay && !tutorialOverlay.hidden) renderTutorialStep();

    document.querySelectorAll('.mp-tab').forEach((b) => {
      if (b.dataset.mpTab === 'online') b.textContent = I18n.t('mpTabOnline');
      else if (b.dataset.mpTab === 'local2p') b.textContent = I18n.t('mpTabLocal2P');
    });
    document.querySelectorAll('.account-tab').forEach((b) => {
      if (b.dataset.authTab === 'login') b.textContent = I18n.t('tabLogin');
      else if (b.dataset.authTab === 'register') b.textContent = I18n.t('tabRegister');
      else if (b.dataset.authTab === 'restore') b.textContent = I18n.t('tabRestore');
    });

    updatePreviewCaption();
    renderWalletUI();
    if (shopDialog.open) renderShop();
  }

  // Fallback for <dialog closedby="any">
  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dlg) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    for (const dlg of document.querySelectorAll('dialog[closedby="any"]')) {
      let pressedOutside = false;
      dlg.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e, dlg); });
      dlg.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e, dlg)) dlg.close();
      });
    }
  }

  // Game State
  let gameMode = 'rhythm'; // 'rhythm' | 'arcade' | 'autoplay'
  let state = 'menu';      // 'menu' | 'countdown' | 'playing' | 'paused' | 'ended'
  let cameraFxEnabled = !prefersReducedMotion;
  let jumpGuideEnabled = true;

  let songTime = 0;
  let currentBeat = 0;
  let animClock = 0;
  let scrollX = 0;
  let lastFrameMs = performance.now();
  let runElapsed = 0;
  let countdownTimer = 0;
  let countdownStepDur = 0.75;
  let countdownLastDigit = 4;
  let pendingStartSec = 0;

  // Score & Stakes
  let score = 0;
  let gold = 0;
  let combo = 0;
  let maxCombo = 0;
  let lives = 3;
  let hype = 100;
  let hitsTotal = 0;
  let missesTotal = 0;
  let invulnTimer = 0;
  let hurtFlash = 0;
  let resultsShown = false;
  let rewardsBanked = false;
  let resultsAdClaimed = false;
  let runUsedAuto = false;
  let runNumber = 0;

  // Pre-run toggled boosters & active run boosters + Endless Lap Counter + Multiplayer State
  const selectedBoosters = { shield: false, magnet: false, double: false };
  const runBoosters = {
    shield: 0, magnet: false, double: false, lap: 1, stage: 1, speedRate: 1, twistLabel: '',
    feverCharge: 0, feverActive: false, feverRatio: 0, tempMagnet: false, dailyBadge: '',
    lang: I18n ? I18n.getLang() : 'tr',
  };
  let lap = 1;
  let stageNum = 1;

  // Fever, Field Pickups, Juice, Revive, Missions & Daily Challenge State
  const FEVER_DURATION = 8.0;
  const REVIVE_COUNTDOWN_MAX = 6.0;
  let feverCharge = 0;
  let feverTimer = 0;
  let feverShield = false;
  let feverHadMiss = false;
  let tempMagnetTimer = 0;
  let trailAccum = 0;
  let fieldPickups = [];
  let bouncingBalls = [];
  let bonusBallTimer = 2.4;
  let activeBoss = null;
  let bossProjectiles = [];
  let bossesDefeatedInRun = 0;
  let bossSpawnedSections = new Set();
  let bossArenaActive = false;
  let bossArenaEndOfLap = false;
  let lapEndBossFought = false;
  let arenaFrozenSongTime = 0;
  let arenaFrozenBeat = 0;
  let arenaAmmoDropTimer = 1.5;
  let cityLevelIndex = 0;
  let noteAmmo = 0;
  let bossBonusDamage = 0;
  let stageStartScore = 0;
  let stageStartGold = 0;
  let stageMaxCombo = 0;
  let stageClearPendingLapAdvance = false;
  let upperDecks = [];
  let elevatorPads = [];
  let cameraLiftY = 0;
  let playerFloor = 1;
  let announcedFloor = 1;
  let bossFireCooldown = 0;
  let bossAttackCount = 0;
  let lastWorldStage = '';
  let sharedCityConfig = null;
  let myCoopBossDmg = 0;
  const peerBossDmgBaseline = new Map();
  let coopToastCooldown = 0;
  let bossLootCards = [];
  let bossLootPicks = 0;
  let bossLootAdUsed = false;
  let firstRunMenuExpanded = false;
  let previewRunActive = false;
  let previewRunRemaining = 0;
  let previewPrevTrackId = null;
  let activeGhostRace = null;
  let ghostRecordedSamples = [];
  let ghostSampleTimer = 0;
  let lastNotifCheckKey = '';
  let lastSubmittedRunPayload = null;
  let cityDraft = store.getCustomCity ? store.getCustomCity() : { name: 'MY CITY', sky: 'sunset', arch: 'istanbul', neon: '#ff3ea8', weather: 'stars', road: 'midnight' };
  const WORLD_TOUR_STAGES = ['stage-classic', 'stage-istanbul', 'stage-miami', 'stage-cairo', 'stage-tokyo'];
  let playerTrail = [];
  let slamRings = [];
  let reviveUsedThisRun = false;
  let reviveTimer = 0;
  let reviveWaitingAd = false;
  let cachedTrackLeaderboard = [];
  let beatenPersonalBestThisRun = false;
  let passedRivalNames = new Set();
  let completedMissionsThisRun = [];
  let isDailyChallengeRun = false;
  let activeDailyConfig = null;
  let startingDailyNow = false;
  let lastSubmittedStageMission = 0;
  let lastSubmittedScoreMission = 0;
  let lastSubmittedComboMission = 0;

  let mpMode = 'solo'; // 'solo' | 'local2p' | 'online'
  let chosenOnlineMember = 'NOVA';
  let p1Alive = true;
  const local2pCfg = { p1Member: 'NOVA', p1Name: 'P1', p2Member: 'LUNA', p2Name: 'P2' };
  const keys2 = { left: false, right: false };
  const player2 = {
    x: REF_X - 46,
    y: SIDEWALK_Y,
    vy: 0,
    grounded: true,
    onPlatform: false,
    jumpsLeft: 2,
    coyote: 0,
    jumpBuffer: 0,
    member: 'LUNA',
    squadJumpY: 0,
    squadJumpVy: 0,
    squadJumpsLeft: 2,
    invulnTimer: 0,
    score: 0,
    gold: 0,
    combo: 0,
    hype: 100,
    alive: true,
    hitPlatforms: new Set(),
    clearedHurdles: new Set(),
    hurtHurdles: new Set(),
  };

  function getDisplayName() {
    const u = store.getCurrentUser();
    if (u && u.username) return `@${u.username}`;
    const nick = store.getNickname ? store.getNickname() : '';
    if (nick) return nick;
    return (I18n && I18n.getLang() === 'en') ? 'Player' : 'Oyuncu';
  }

  const keys = { left: false, right: false, down: false };

  const player = {
    x: REF_X,
    y: SIDEWALK_Y,
    vy: 0,
    grounded: true,
    onPlatform: false,
    jumpsLeft: 2,
    coyote: 0,
    jumpBuffer: 0,
    jumpHeld: false,
    member: 'NOVA',
    squadJumpY: 0,
    squadJumpVy: 0,
    squadJumpsLeft: 2,
    swapFlash: 0,
    squash: 0,
    slamming: false,
    ducking: false,
  };

  let platforms = [];
  let coins = [];
  let groundHazards = [];
  let squadHurdles = [];
  let springPads = [];
  let activePopups = [];
  let particles = [];
  let noteParticles = [];
  let floatingTexts = [];
  let lasers = [];
  let npcs = [];

  let currentSectionId = '';
  let currentTiltDeg = 0;
  let worldAngle = 0;
  let worldScale = 1;
  let worldFocusX = W / 2;
  let worldFocusY = H / 2;
  let transitionGraceTimer = 0;
  let activeTwistKind = 'none';
  let currentTurbo = 0;
  let shakeMag = 0;
  let lastLaserBeat = -1;
  let triggeredPopups = new Set();

  function announce(msg) {
    if (!srAnnouncer) return;
    srAnnouncer.textContent = '';
    requestAnimationFrame(() => { srAnnouncer.textContent = msg; });
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function formatTRY(amount) {
    return store.formatTRY(amount);
  }

  function formatNum(n) {
    return store.formatInt(n);
  }

  function showPaymentBanner(msg) {
    paymentBannerText.textContent = `✓ ${msg}`;
    paymentBanner.hidden = false;
    announce(msg);
  }

  btnBannerClose.addEventListener('click', () => {
    paymentBanner.hidden = true;
  });

  function setModeUI(mode) {
    if (mode === 'autoplay' && (state === 'playing' || state === 'paused')) runUsedAuto = true;
    gameMode = mode;
    audio.setManualMode(mode !== 'autoplay');
    document.querySelectorAll('.mode-btn').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
    });
  }

  // --- Track Loader & Dynamic Section Dropdown ---
  function getDefaultPlayBeat() {
    const firstPlay = activeChart.sections.find((s) => s.mode !== 'intro');
    return firstPlay ? firstPlay.startBeat : 0;
  }

  function populateSectionSelect() {
    sectionSelect.innerHTML = '';
    const ordered = activeChart.sections.filter((s) => s.mode !== 'outro');
    const introIdx = ordered.findIndex((s) => s.id === 'intro');
    if (introIdx === 0 && ordered.length > 1) {
      const [introSec] = ordered.splice(0, 1);
      ordered.splice(1, 0, introSec);
    }

    const secLabels = (I18n && I18n.t('sectionLabels')) || {};
    for (const s of ordered) {
      const tSec = s.startBeat === 0 ? 0 : BEAT_OFFSET + s.startBeat * BEAT_SEC;
      const opt = document.createElement('option');
      opt.value = String(s.startBeat);
      opt.textContent = `${formatTime(tSec)} - ${secLabels[s.id] || s.label || s.id}`;
      sectionSelect.appendChild(opt);
    }
  }

  function loadTrack(track) {
    activeTrack = track;
    activeChart = Tracks.buildTrackChart(track);
    BPM = activeChart.bpm;
    BEAT_SEC = 60 / BPM;
    BEAT_OFFSET = activeChart.beatOffset;

    // Sync CSS variables & sprite theme
    const root = document.documentElement.style;
    root.setProperty('--pb-accent', track.accent || '#ff6ec7');
    root.setProperty('--pb-accent-bright', track.accentBright || '#ffd1ee');
    root.setProperty('--pb-accent-hot', track.accentHot || '#ff3ea8');
    root.setProperty('--pb-accent-dark', track.accentDark || '#7d1e5b');
    root.setProperty('--focus-ring', track.accent || '#ff6ec7');

    Sprites.setTheme(track);
    audio.setTrack(track);

    overlayTrackTitle.textContent = track.title.split(' (')[0];
    activeTrackDot.style.background = track.accent;
    const diffMap = (I18n && I18n.t('trackDiffLabels')) || {};
    activeTrackMeta.textContent = `${track.title} · ${track.bpm} BPM · ${diffMap[track.diffLabel] || track.diffLabel}`;
    timeTotalEl.textContent = formatTime(activeChart.duration);

    populateSectionSelect();
  }

  // --- Persistent Wallet & Music Store UI ---
  function showShopToast(msg) {
    shopToast.textContent = msg;
    clearTimeout(showShopToast._timer);
    showShopToast._timer = setTimeout(() => { shopToast.textContent = ''; }, 3500);
  }

  function getCohortUid() {
    try {
      let uid = localStorage.getItem('pb_cohort_uid_v1');
      if (!uid || !/^[0-9a-f]{16,48}$/i.test(uid)) {
        const bytes = new Uint8Array(12);
        if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
        else for (let i = 0; i < 12; i++) bytes[i] = Math.floor(Math.random() * 256);
        uid = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
        localStorage.setItem('pb_cohort_uid_v1', uid);
      }
      return uid;
    } catch {
      return '';
    }
  }

  function getCohortDays() {
    try {
      const today = getUtcTodayKey();
      let installDay = localStorage.getItem('pb_install_date_v1');
      if (!installDay || !/^\d{4}-\d{2}-\d{2}$/.test(installDay)) {
        installDay = today;
        localStorage.setItem('pb_install_date_v1', installDay);
      }
      return Math.max(0, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${installDay}T00:00:00Z`)) / 86400000));
    } catch {
      return 0;
    }
  }

  function trackEvent(event, label = '') {
    try {
      if (location.protocol !== 'http:' && location.protocol !== 'https:') return;
      const uid = getCohortUid();
      const cohortDays = getCohortDays();
      fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, label, uid, cohortDays }),
        keepalive: true,
      }).catch(() => {});
    } catch {}
  }

  function syncFirstRunMenuMode() {
    const isFirstRun = !firstRunMenuExpanded
      && ((store.state && store.state.runsPlayed) || 0) === 0
      && !store.getCurrentUser()
      && !(store.state && Array.isArray(store.state.purchases) && store.state.purchases.length > 0);
    document.body.classList.toggle('pb-first-run', isFirstRun);
  }

  function maybeNotifyRivalPassed(rivalName, trackTitle) {
    if (!store.canSendNotificationToday || !store.canSendNotificationToday()) return;
    if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
    const key = `${rivalName}:${trackTitle}`;
    if (lastNotifCheckKey === key) return;
    lastNotifCheckKey = key;
    store.markNotificationSentToday();
    try {
      new Notification(I18n.t('notifyRivalTitle'), {
        body: I18n.t('notifyRivalBody', rivalName, trackTitle),
        icon: 'icon-192.png',
      });
    } catch {}
  }

  function bytesToBase64Url(arr) {
    let bin = '';
    for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i] & 255);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToBytes(str) {
    const clean = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
    const pad = clean.length % 4 === 0 ? '' : '='.repeat(4 - (clean.length % 4));
    const bin = atob(clean + pad);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function startTrackPreview(track) {
    if (!track || window.__pbForceUpdateActive) return;
    previewPrevTrackId = activeTrack ? activeTrack.id : store.getSelectedTrackId();
    previewRunActive = true;
    previewRunRemaining = 25;
    mpMode = 'solo';
    loadTrack(track);
    if (shopDialog && shopDialog.open) shopDialog.close();
    trackEvent('track_preview_start', track.id);
    startGame(Math.min(32, getDefaultPlayBeat()), 0.9);
  }

  function refreshDailyBadge() {
    if (!btnDailyReward || !store.getDailyStreakStatus) return;
    const st = store.getDailyStreakStatus();
    btnDailyReward.classList.toggle('px-btn--pulse', Boolean(st.canClaim));
  }

  function triggerHaptic(kind) {
    if (!store.isHapticsEnabled || !store.isHapticsEnabled()) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    const patterns = {
      perfect: 12,
      slam: 18,
      pickup: [14, 24, 18],
      fever: [20, 30, 20, 30, 35],
      quest: [15, 25, 25],
      damage: [40, 25, 45],
    };
    try { navigator.vibrate(patterns[kind] || 12); } catch {}
  }

  function getUtcTodayKey() {
    const d = new Date();
    return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
  }

  function getDailyChallengeConfig(dateKey = getUtcTodayKey()) {
    let h = 2166136261;
    for (let i = 0; i < dateKey.length; i++) {
      h = Math.imul(h ^ dateKey.charCodeAt(i), 16777619) >>> 0;
    }
    const tracks = Tracks.TRACKS;
    const mods = ['turbo', 'twist', 'gold_storm', 'fast_fever', 'survival'];
    const track = tracks[h % tracks.length];
    const mod = mods[(h >>> 4) % mods.length];
    return { dateKey, track, trackId: track.id, mod };
  }

  function updateDailyChallengeButton() {
    if (!btnDailyChallenge) return;
    const cfg = getDailyChallengeConfig();
    const modLabels = I18n.t('dailyModLabels') || {};
    btnDailyChallenge.textContent = I18n.t('btnDailyChallenge', modLabels[cfg.mod] || cfg.mod.toUpperCase());
  }

  function renderMissionStrip() {
    if (!missionStrip || !store.getMissions) return;
    const missions = store.getMissions();
    missionStrip.replaceChildren();
    for (const m of missions) {
      const pill = document.createElement('div');
      pill.className = 'mission-pill' + (m.completed ? ' mission-pill--done' : '');

      const head = document.createElement('div');
      head.className = 'mission-pill-head';
      const titleSpan = document.createElement('span');
      titleSpan.textContent = I18n.t('missionDesc', m.type, formatNum(m.target));
      const rewSpan = document.createElement('span');
      rewSpan.className = 'mission-pill-reward';
      rewSpan.textContent = m.completed ? I18n.t('resMissionDone') : I18n.t('missionReward', m.rewardKind, formatNum(m.rewardAmount));
      head.append(titleSpan, rewSpan);

      const bar = document.createElement('div');
      bar.className = 'mission-pill-bar';
      const fill = document.createElement('div');
      fill.className = 'mission-pill-fill';
      const pct = Math.max(0, Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100)));
      fill.style.width = `${pct}%`;
      bar.appendChild(fill);

      const meta = document.createElement('span');
      meta.className = 'mission-pill-meta';
      meta.textContent = `${Math.min(m.progress, m.target)} / ${m.target}`;

      pill.append(head, bar, meta);
      missionStrip.appendChild(pill);
    }
  }

  function trackMission(type, value = 1, mode = 'add') {
    if (gameMode === 'autoplay' || !store.recordMissionProgress) return;
    const done = store.recordMissionProgress(type, value, { mode });
    if (!done || done.length === 0) return;
    for (const m of done) {
      completedMissionsThisRun.push(m);
      const label = I18n.t('missionDesc', m.type, formatNum(m.target));
      const reward = I18n.t('missionReward', m.rewardKind, formatNum(m.rewardAmount));
      activePopups.push({
        text: I18n.t('missionCompletedToast', label, reward),
        style: 'corner',
        color: '#3ce88b',
        age: 0,
        dur: 2.2,
      });
      trackEvent('mission_complete', m.type);
    }
    if (audio.sfxQuestComplete) audio.sfxQuestComplete();
    triggerHaptic('quest');
    renderWalletUI();
  }

  function getMaxJumps(member) {
    return member === 'KAI' ? 3 : 2;
  }

  function syncHeroSelectUI() {
    if (!charSelectBar) return;
    const selected = store.getSelectedCharacter ? store.getSelectedCharacter() : 'NOVA';
    const tags = (I18n && I18n.t('heroPowerShort')) || {};
    const descs = (I18n && I18n.t('heroPowerDesc')) || {};
    charSelectBar.querySelectorAll('.hero-chip').forEach((btn) => {
      const hero = btn.dataset.hero;
      btn.setAttribute('aria-pressed', String(hero === selected));
      const lvlInfo = store.getCharacterLevelInfo ? store.getCharacterLevelInfo(hero) : { level: 1 };
      const tagEl = btn.querySelector('.hero-chip-tag');
      if (tagEl && tags[hero]) tagEl.textContent = `${tags[hero]} · Lv.${lvlInfo.level}`;
    });
    if (heroPowerDesc && descs[selected]) heroPowerDesc.textContent = descs[selected];
  }

  function awardTrophy(id) {
    if (!store.unlockTrophy || !store.unlockTrophy(id)) return false;
    const tNames = (I18n && I18n.t('trophyNames')) || {};
    const label = tNames[id] || id;
    if (audio.sfxUnlock) audio.sfxUnlock();
    triggerHaptic('quest');
    activePopups.push({
      text: I18n.t('trophyUnlocked', label),
      style: 'corner',
      color: '#ffd24c',
      age: 0,
      dur: 2.3,
    });
    return true;
  }

  function generateBossLootCards() {
    const pool = [
      { kind: 'points', amount: 1200 },
      { kind: 'points', amount: 2000 },
      { kind: 'shield', amount: 1 },
      { kind: 'magnet', amount: 1 },
      { kind: 'double', amount: 1 },
      { kind: 'power', amount: 1 },
    ];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, 3);
  }

  function grantBossLootPrize(prize) {
    if (!prize) return;
    if (prize.kind === 'points' && store.grantRewardedPoints) {
      store.grantRewardedPoints(prize.amount);
    } else if (prize.kind === 'shield') {
      runBoosters.shield = Math.min(5, (runBoosters.shield || 0) + prize.amount);
    } else if (prize.kind === 'magnet') {
      tempMagnetTimer = Math.max(tempMagnetTimer, 10.0);
    } else if (prize.kind === 'double') {
      runBoosters.double = true;
    } else if (prize.kind === 'power') {
      bossBonusDamage += prize.amount;
    }
    renderWalletUI();
    refreshStageClearWalletUI();
  }

  function resetBossLootUI() {
    bossLootCards = generateBossLootCards();
    bossLootPicks = 0;
    bossLootAdUsed = false;
    if (bossLootSub) bossLootSub.textContent = I18n.t('bossLootSubFree');
    if (btnBossLootAd) btnBossLootAd.hidden = true;
    if (bossLootBox) {
      bossLootBox.querySelectorAll('.loot-card').forEach((btn) => {
        btn.disabled = false;
        btn.classList.remove('loot-card--revealed', 'loot-card--dim');
        const back = btn.querySelector('.loot-card-back');
        if (back) back.textContent = '';
      });
    }
  }

  function revealBossLootCard(idx) {
    if (!bossLootBox || idx < 0 || idx >= bossLootCards.length) return;
    const btn = bossLootBox.querySelector(`.loot-card[data-loot-idx="${idx}"]`);
    if (!btn || btn.classList.contains('loot-card--revealed')) return;
    const prize = bossLootCards[idx];
    btn.classList.add('loot-card--revealed');
    btn.disabled = true;
    const back = btn.querySelector('.loot-card-back');
    if (back) back.textContent = I18n.t('bossLootPrize', prize);
    grantBossLootPrize(prize);
    bossLootPicks++;
    if (audio.sfxUnlock) audio.sfxUnlock();
    triggerHaptic('quest');
    if (bossLootPicks === 1) {
      if (bossLootSub) bossLootSub.textContent = I18n.t('bossLootSubAd');
      if (btnBossLootAd) btnBossLootAd.hidden = false;
    } else {
      bossLootAdUsed = true;
      if (bossLootSub) bossLootSub.textContent = I18n.t('bossLootDone');
      if (btnBossLootAd) btnBossLootAd.hidden = true;
      bossLootBox.querySelectorAll('.loot-card').forEach((c) => {
        if (!c.classList.contains('loot-card--revealed')) {
          c.disabled = true;
          c.classList.add('loot-card--dim');
        }
      });
    }
  }

  function openSecondBossLootCard(targetIdx = -1) {
    if (bossLootPicks !== 1 || bossLootAdUsed || !bossLootBox) return;
    const pickIdx = targetIdx >= 0
      ? targetIdx
      : Array.from(bossLootBox.querySelectorAll('.loot-card'))
        .findIndex((c) => !c.classList.contains('loot-card--revealed'));
    if (pickIdx < 0) return;
    const reveal = () => {
      revealBossLootCard(pickIdx);
    };
    if (btnBossLootAd) btnBossLootAd.disabled = true;
    ads.showRewardedAd({
      placement: 'boss-bonus-card',
      allowAdFreeBonus: true,
      onReward: () => {
        if (btnBossLootAd) btnBossLootAd.disabled = false;
        reveal();
      },
      onUnavailable: () => {
        if (btnBossLootAd) btnBossLootAd.disabled = false;
        if (bossLootSub) bossLootSub.textContent = I18n.t('bossLootAdUnavailable');
      },
    });
  }

  function activateFeverMode() {
    feverCharge = 100;
    feverTimer = FEVER_DURATION;
    feverShield = true;
    feverHadMiss = false;
    if (audio.sfxFeverStart) audio.sfxFeverStart();
    triggerHaptic('fever');
    if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 7);
    const isEn = I18n && I18n.getLang() === 'en';
    activePopups.push({
      text: isEn ? '🔥 FEVER MODE 3x!' : '🔥 FEVER MODU 3x!',
      style: 'corner',
      color: '#ffd24c',
      age: 0,
      dur: 2.0,
    });
    spawnParticles(player.x, player.y - 18, 28, '#ffd24c');
    spawnParticles(player.x, player.y - 18, 20, '#ff3ea8');
    trackEvent('fever_trigger', isDailyChallengeRun ? 'daily' : activeTrack.id);
    trackMission('fever_trigger', 1, 'add');
    if (gameMode !== 'autoplay' && store.incrementFeverCount) {
      const fRes = store.incrementFeverCount();
      if (fRes && fRes.unlockedMaster) {
        const tNames = (I18n && I18n.t('trophyNames')) || {};
        activePopups.push({
          text: I18n.t('trophyUnlocked', tNames.fever_master || 'FEVER Master'),
          style: 'corner',
          color: '#ffd24c',
          age: 0,
          dur: 2.3,
        });
      }
    }
  }

  function addFeverCharge(amount) {
    if (gameMode === 'autoplay') return;
    const modMult = (isDailyChallengeRun && activeDailyConfig && activeDailyConfig.mod === 'fast_fever') ? 1.55 : 1;
    const heroMult = player.member === 'ZARA' ? 1.25 : 1;
    if (feverTimer > 0) {
      feverTimer = Math.min(FEVER_DURATION, feverTimer + amount * 0.015 * modMult * heroMult);
      return;
    }
    feverCharge = Math.min(100, feverCharge + amount * modMult * heroMult);
    if (feverCharge >= 100) activateFeverMode();
  }

  async function prefetchLeaderboardForRun(trackKey) {
    cachedTrackLeaderboard = [];
    if (!trackKey || (location.protocol !== 'http:' && location.protocol !== 'https:')) return;
    try {
      const pKey = store.getLeaderboardPlayerKey ? store.getLeaderboardPlayerKey() : '';
      const resp = await fetch(`/api/leaderboard?track=${encodeURIComponent(trackKey)}&playerKey=${encodeURIComponent(pKey)}`, { cache: 'no-store' });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && Array.isArray(data.entries)) {
        cachedTrackLeaderboard = data.entries;
        const myBest = store.getBestScore ? store.getBestScore(activeTrack.id) : 0;
        if (myBest > 0 && store.canSendNotificationToday && store.canSendNotificationToday()) {
          const ahead = data.entries.find((e) => e && !e.isMe && e.score > myBest);
          if (ahead) maybeNotifyRivalPassed(ahead.name, activeTrack.title.split(' (')[0]);
        }
      }
    } catch {}
  }

  function checkLiveMilestones() {
    if (gameMode === 'autoplay') return;
    const sInt = Math.floor(score);
    const prevBest = store.state && store.state.bestScores ? (store.state.bestScores[activeTrack.id] || 0) : 0;
    if (!beatenPersonalBestThisRun && prevBest > 0 && sInt > prevBest) {
      beatenPersonalBestThisRun = true;
      const isEn = I18n && I18n.getLang() === 'en';
      activePopups.push({
        text: isEn ? '🏆 NEW PERSONAL BEST!' : '🏆 YENİ KİŞİSEL REKOR!',
        style: 'corner',
        color: '#ffd24c',
        age: 0,
        dur: 2.0,
      });
      if (audio.sfxUnlock) audio.sfxUnlock();
      triggerHaptic('quest');
    }
    if (cachedTrackLeaderboard.length > 0) {
      for (const entry of cachedTrackLeaderboard) {
        if (!entry || entry.isMe || passedRivalNames.has(`${entry.rank}:${entry.name}`)) continue;
        if (sInt > entry.score && entry.score >= 500) {
          passedRivalNames.add(`${entry.rank}:${entry.name}`);
          const isEn = I18n && I18n.getLang() === 'en';
          activePopups.push({
            text: isEn ? `🔥 PASSED ${entry.name}!` : `🔥 ${entry.name} GEÇİLDİ!`,
            style: 'corner',
            color: '#5ceeff',
            age: 0,
            dur: 1.8,
          });
        }
      }
    }
    if (sInt >= lastSubmittedScoreMission + 500) {
      lastSubmittedScoreMission = sInt;
      trackMission('score_run', sInt, 'max');
    }
    if (combo > lastSubmittedComboMission && (combo >= 5 || combo % 2 === 0)) {
      lastSubmittedComboMission = combo;
      trackMission('combo_run', combo, 'max');
    }
  }

  function renderWalletUI() {
    refreshDailyBadge();
    updateDailyChallengeButton();
    renderMissionStrip();
    syncFirstRunMenuMode();
    syncHeroSelectUI();
    const pts = store.getPoints();
    const gld = store.getTotalGold();
    const vip = store.isVip();
    walletPointsEl.textContent = formatNum(pts);
    walletGoldEl.textContent = formatNum(gld);
    walletVipBadge.hidden = !vip;
    shopPointsVal.textContent = formatNum(pts);
    shopGoldVal.textContent = formatNum(gld);
    if (studioUnlockedBox) studioUnlockedBox.hidden = false;

    // Sync Account Header Button & Profile UI
    const user = store.getCurrentUser();
    const nick = store.getNickname ? store.getNickname() : '';
    if (btnAccount) {
      btnAccount.textContent = user
        ? `👤 @${user.username}`
        : (nick ? `👤 ${nick}` : I18n.t('btnAccountGuest'));
      btnAccount.className = user ? 'px-btn px-btn--pink' : 'px-btn px-btn--gold';
    }
    if (guestNickInput && document.activeElement !== guestNickInput) {
      guestNickInput.value = nick;
    }
    if (mpNickInput && document.activeElement !== mpNickInput) {
      mpNickInput.value = user ? user.username : nick;
    }
    if (accountDialog && accountDialog.open) {
      renderAccountDialog();
    }

    // Sync equipped cosmetics & ad banner visibility
    Sprites.setCosmetics({
      skin: store.getEquippedSkin(),
      stage: store.getEquippedStage(),
    });
    ads.refreshBannerVisibility();

    // Sync Daily MP3 Quota UI
    const isUnlimited = store.isDjUnlimited();
    const rem = store.getMp3PlaysRemaining();
    const lim = store.getDailyMp3Limit();
    if (btnOverlayUpload) {
      btnOverlayUpload.textContent = isUnlimited
        ? I18n.t('mp3Unlimited')
        : (rem > 0 ? I18n.t('mp3Remaining', rem, lim) : I18n.t('mp3Zero'));
    }
    if (studioQuotaText) {
      studioQuotaText.innerHTML = isUnlimited
        ? I18n.t('studioQuotaUnlimited')
        : I18n.t('studioQuotaLeft', rem, lim);
    }
    if (btnStudioBuyDjPass) btnStudioBuyDjPass.hidden = isUnlimited;
    if (btnStudioWatchAd) btnStudioWatchAd.hidden = isUnlimited;

    // Sync Booster Loadout Pills (show 🔒 when 0 so clicking clearly leads to purchase!)
    const boosterLabels = {
      shield: I18n.t('boosterShield'),
      magnet: I18n.t('boosterMagnet'),
      double: I18n.t('boosterDouble'),
    };
    document.querySelectorAll('.booster-toggle').forEach((btn) => {
      const k = btn.dataset.booster;
      const count = store.getBoosterCount(k);
      if (count <= 0) selectedBoosters[k] = false;
      const active = Boolean(selectedBoosters[k]);
      btn.setAttribute('aria-pressed', String(active));
      const prefix = count <= 0 ? '🔒 ' : (active ? '✓ ' : '');
      btn.textContent = `${prefix}${boosterLabels[k]} (${count})`;
    });
  }

  function renderShop() {
    renderWalletUI();
    const pts = store.getPoints();

    // 1. Render Playable Tracks
    shopPanelTracks.innerHTML = '';
    for (const track of Tracks.TRACKS) {
      const unlocked = store.isUnlocked(track.id);
      const isWeeklyFeatured = Boolean(store.isWeeklyFeaturedTrack && store.isWeeklyFeaturedTrack(track.id));
      const isPlayable = unlocked || isWeeklyFeatured;
      const isSelected = activeTrack.id === track.id;
      const best = store.getBestScore(track.id);
      const masteryStars = store.getTrackStars ? store.getTrackStars(track.id) : 0;
      const masteryStr = masteryStars > 0 ? `${'★'.repeat(masteryStars)}${'☆'.repeat(3 - masteryStars)}` : '';
      const stars = '★'.repeat(track.difficulty) + '☆'.repeat(5 - track.difficulty);

      const card = document.createElement('article');
      card.className = `track-card${isSelected ? ' track-card--active' : ''}`;
      card.style.setProperty('--card-accent', track.accent);

      const progressPct = track.pricePoints > 0
        ? Math.min(100, Math.round((pts / track.pricePoints) * 100))
        : 100;
      const missingPts = Math.max(0, track.pricePoints - pts);

      const tRarities = I18n.t('trackRarities') || {};
      const tDescs = I18n.t('trackDescriptions') || {};
      const isEnLang = I18n.getLang() === 'en';
      const badgeText = isWeeklyFeatured
        ? `${I18n.t('weeklyTrackBadge')}${isSelected ? (isEnLang ? ' · SELECTED' : ' · SEÇİLİ') : ''}`
        : `${tRarities[track.rarity] || track.rarity || (unlocked ? (isEnLang ? 'OPEN' : 'AÇIK') : (isEnLang ? 'LOCKED' : 'KİLİTLİ'))}${isSelected ? (isEnLang ? ' · SELECTED' : ' · SEÇİLİ') : ''}`;
      card.innerHTML = `
        <div class="track-card-top">
          <div>
            <h2 class="track-card-title">${track.title}</h2>
            <p class="track-card-sub">${track.artist}</p>
          </div>
          <span class="track-badge${isWeeklyFeatured ? ' weekly-badge' : ''}">${badgeText}</span>
        </div>
        <div>
          <p class="track-card-desc">${tDescs[track.id] || track.description}${isWeeklyFeatured ? ` <strong style="color:#3ce88b">${I18n.t('weeklyTrackBonus')}</strong>` : ''}</p>
          <div class="track-card-meta">
            <span>${track.bpm} BPM</span>
            <span>${stars}</span>
            ${masteryStr ? `<span class="track-stars-row">${masteryStr}</span>` : ''}
            ${best > 0 ? `<span>${isEnLang ? 'BEST' : 'REKOR'}: ${formatNum(best)}</span>` : ''}
          </div>
          ${!unlocked ? `
            <div class="unlock-progress">
              <div class="unlock-progress-label">
                <span>${formatNum(pts)} / ${formatNum(track.pricePoints)} ${I18n.t('walletPoints')}</span>
                <strong>%${progressPct}</strong>
              </div>
              <div class="unlock-bar">
                <div class="unlock-bar-fill" style="inline-size: ${progressPct}%"></div>
              </div>
            </div>
          ` : ''}
        </div>
        <div class="track-card-actions"></div>
      `;

      const actions = card.querySelector('.track-card-actions');
      if (isPlayable) {
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'px-btn px-btn--pink';
        playBtn.textContent = isSelected ? I18n.t('btnPlayThis') : I18n.t('btnSelectPlay');
        playBtn.addEventListener('click', () => {
          previewRunActive = false;
          if (unlocked) store.selectTrack(track.id);
          loadTrack(track);
          shopDialog.close();
          startGame(getDefaultPlayBeat());
        });
        actions.appendChild(playBtn);
      }
      if (!unlocked) {
        if (!isWeeklyFeatured) {
          const tryBtn = document.createElement('button');
          tryBtn.type = 'button';
          tryBtn.className = 'px-btn px-btn--cyan';
          tryBtn.textContent = I18n.t('btnTryTrack25s');
          tryBtn.addEventListener('click', () => startTrackPreview(track));
          actions.appendChild(tryBtn);
        }
        const canAfford = pts >= track.pricePoints;
        const ptsBtn = document.createElement('button');
        ptsBtn.type = 'button';
        ptsBtn.className = canAfford ? 'px-btn px-btn--gold' : 'px-btn';
        ptsBtn.textContent = canAfford
          ? I18n.t('btnUnlockPoints', formatNum(track.pricePoints))
          : I18n.t('btnMissingPoints', formatNum(missingPts));
        ptsBtn.addEventListener('click', () => {
          const res = store.buyTrackWithPoints(track.id);
          if (res.ok) {
            audio.sfxUnlock();
            trackEvent('track_unlock', `${track.id}_d${getCohortDays()}`);
            loadTrack(track);
            showShopToast(`✓ ${track.title} açıldı!`);
            renderShop();
          } else {
            audio.sfxMiss();
            showShopToast(res.reason);
          }
        });
        actions.appendChild(ptsBtn);

        if (track.priceTRY > 0) {
          const buyBtn = document.createElement('button');
          buyBtn.type = 'button';
          buyBtn.className = 'px-btn px-btn--pink';
          buyBtn.textContent = paddleBuyLabel(track);
          buyBtn.addEventListener('click', () => openCheckout(track));
          actions.appendChild(buyBtn);
        }
      }

      shopPanelTracks.appendChild(card);
    }

    // 2. Render Cosmetics (Skins & Stages) WITH LIVE TRY-ON PREVIEW BUTTON!
    if (shopPanelCosmetics) {
      shopPanelCosmetics.innerHTML = '';
      updatePreviewCaption();
      for (const item of Tracks.COSMETICS) {
        const unlocked = store.isCosmeticUnlocked(item.id);
        const equipped = item.slot === 'skin'
          ? store.getEquippedSkin() === item.id
          : store.getEquippedStage() === item.id;
        const isPreviewing = item.slot === 'skin'
          ? previewState.skin === item.id
          : previewState.stage === item.id;
        const pct = item.pricePoints > 0 ? Math.min(100, Math.round((pts / item.pricePoints) * 100)) : 100;
        const missing = Math.max(0, item.pricePoints - pts);

        const card = document.createElement('article');
        card.className = `track-card${equipped || isPreviewing ? ' track-card--active' : ''}`;
        card.style.setProperty('--card-accent', item.accent);
        const cTitles = I18n.t('cosmeticTitles') || {};
        const cBadges = I18n.t('cosmeticBadges') || {};
        const cDescs = I18n.t('cosmeticDescriptions') || {};
        card.innerHTML = `
          <div class="track-card-top">
            <div>
              <h2 class="track-card-title">${cTitles[item.id] || item.title}</h2>
              <p class="track-card-sub">${item.slot === 'skin' ? I18n.t('slotSkin') : I18n.t('slotStage')}</p>
            </div>
            <span class="track-badge">${equipped ? I18n.t('badgeEquipped') : (cBadges[item.id] || item.badge)}</span>
          </div>
          <div>
            <p class="track-card-desc">${cDescs[item.id] || item.description}</p>
            ${!unlocked ? `
              <div class="unlock-progress">
                <div class="unlock-progress-label">
                  <span>${formatNum(pts)} / ${formatNum(item.pricePoints)} ${I18n.t('walletPoints')}</span>
                  <strong>%${pct}</strong>
                </div>
                <div class="unlock-bar"><div class="unlock-bar-fill" style="inline-size:${pct}%"></div></div>
              </div>
            ` : ''}
          </div>
          <div class="track-card-actions"></div>
        `;
        const actions = card.querySelector('.track-card-actions');

        // Live Try-On Preview Button on EVERY cosmetic (even locked ones!)
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.className = isPreviewing ? 'px-btn px-btn--cyan' : 'px-btn';
        prevBtn.textContent = isPreviewing ? I18n.t('btnPreviewing') : I18n.t('btnPreview');
        prevBtn.addEventListener('click', () => {
          if (item.slot === 'skin') previewState.skin = item.id;
          else previewState.stage = item.id;
          audio.sfxSwap();
          updatePreviewCaption();
          renderShop();
          if (cosmeticPreviewCanvas) cosmeticPreviewCanvas.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
        actions.appendChild(prevBtn);

        if (unlocked) {
          const eqBtn = document.createElement('button');
          eqBtn.type = 'button';
          eqBtn.className = equipped ? 'px-btn px-btn--gold' : 'px-btn px-btn--pink';
          eqBtn.disabled = equipped;
          eqBtn.textContent = equipped ? I18n.t('btnEquipped') : I18n.t('btnEquip');
          eqBtn.addEventListener('click', () => {
            store.equipCosmetic(item.id);
            if (item.slot === 'skin') previewState.skin = item.id;
            else previewState.stage = item.id;
            audio.sfxSwap();
            showShopToast(`✦ ${item.title} aktif edildi!`);
            renderShop();
          });
          actions.appendChild(eqBtn);
        } else {
          const canAfford = pts >= item.pricePoints;
          const pBtn = document.createElement('button');
          pBtn.type = 'button';
          pBtn.className = canAfford ? 'px-btn px-btn--gold' : 'px-btn';
          pBtn.textContent = canAfford ? I18n.t('btnUnlockPoints', formatNum(item.pricePoints)) : I18n.t('btnMissingPoints', formatNum(missing));
          pBtn.addEventListener('click', () => {
            const r = store.buyCosmeticWithPoints(item.id);
            if (r.ok) { audio.sfxUnlock(); showShopToast(`✓ ${r.message}`); renderShop(); }
            else { audio.sfxMiss(); showShopToast(r.reason); }
          });
          actions.appendChild(pBtn);
          if (item.priceTRY > 0) {
            const sBtn = document.createElement('button');
            sBtn.type = 'button';
            sBtn.className = 'px-btn px-btn--pink';
            sBtn.textContent = paddleBuyLabel(item);
            sBtn.addEventListener('click', () => openCheckout(item));
            actions.appendChild(sBtn);
          }
        }
        shopPanelCosmetics.appendChild(card);
      }
    }

    // 3. Render Power-Up Boosters + Mega Pack
    if (shopPanelBoosters) {
      shopPanelBoosters.innerHTML = '';
      const megaPack = Tracks.SHOP_PACKS.find((p) => p.id === 'booster-pack');
      if (megaPack) {
        const mCard = document.createElement('article');
        mCard.className = 'track-card track-card--active';
        mCard.style.setProperty('--card-accent', megaPack.accent);
        mCard.innerHTML = `
          <div class="track-card-top">
            <div><h2 class="track-card-title">${megaPack.title}</h2></div>
            <span class="track-badge">${megaPack.badge}</span>
          </div>
          <p class="track-card-desc">${megaPack.description}</p>
          <div class="track-card-actions"></div>
        `;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'px-btn px-btn--pink';
        b.textContent = paddleBuyLabel(megaPack);
        b.addEventListener('click', () => openCheckout(megaPack));
        mCard.querySelector('.track-card-actions').appendChild(b);
        shopPanelBoosters.appendChild(mCard);
      }

      for (const bo of Tracks.BOOSTERS) {
        const owned = store.getBoosterCount(bo.id);
        const card = document.createElement('article');
        card.className = 'track-card';
        card.style.setProperty('--card-accent', bo.accent);
        const bTitles = I18n.t('boosterTitles') || {};
        const bDescs = I18n.t('boosterDescriptions') || {};
        card.innerHTML = `
          <div class="track-card-top">
            <div><h2 class="track-card-title">${bTitles[bo.id] || bo.title}</h2></div>
            <span class="track-badge">${I18n.t('inBag', owned)}</span>
          </div>
          <p class="track-card-desc">${bDescs[bo.id] || bo.description}</p>
          <div class="track-card-actions"></div>
        `;
        const pBtn = document.createElement('button');
        pBtn.type = 'button';
        pBtn.className = pts >= bo.pricePoints ? 'px-btn px-btn--gold' : 'px-btn';
        pBtn.textContent = I18n.t('btnBuyOnePts', formatNum(bo.pricePoints));
        pBtn.addEventListener('click', () => {
          const r = store.buyBoosterWithPoints(bo.id);
          if (r.ok) { audio.sfxUnlock(); showShopToast(`✓ ${r.message}`); renderShop(); }
          else { audio.sfxMiss(); showShopToast(r.reason); }
        });
        card.querySelector('.track-card-actions').appendChild(pBtn);
        shopPanelBoosters.appendChild(card);
      }
    }

    // 4. Render Monetization Packs & VIP Pass
    shopPanelPacks.innerHTML = '';
    for (const pack of Tracks.SHOP_PACKS) {
      const owned = (pack.kind === 'vip' && store.isVip())
        || (pack.kind === 'dj_pass' && store.isDjUnlimited())
        || (pack.kind === 'no_ads' && store.isAdFree());
      const card = document.createElement('article');
      card.className = `track-card${owned ? ' track-card--active' : ''}`;
      card.style.setProperty('--card-accent', pack.accent);
      card.innerHTML = `
        <div class="track-card-top">
          <div>
            <h2 class="track-card-title">${pack.title}</h2>
          </div>
          <span class="track-badge">${owned ? 'AKTİF' : pack.badge}</span>
        </div>
        <p class="track-card-desc">${pack.description}</p>
        <div class="track-card-actions"></div>
      `;
      const actions = card.querySelector('.track-card-actions');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = owned ? 'px-btn px-btn--gold' : 'px-btn px-btn--pink';
      btn.disabled = owned;
      btn.textContent = owned ? '✓ AKTİF' : paddleBuyLabel(pack);
      if (!owned) {
        btn.addEventListener('click', () => openCheckout(pack));
      }
      actions.appendChild(btn);
      shopPanelPacks.appendChild(card);
    }
  }

  function openShop(tabName = 'tracks') {
    if (state === 'playing') togglePause();
    previewState.skin = store.getEquippedSkin();
    previewState.stage = store.getEquippedStage();
    switchShopTab(tabName);
    renderShop();
    if (!shopDialog.open) shopDialog.showModal();
    trackEvent('shop_open', tabName);
  }

  function switchShopTab(tabName) {
    document.querySelectorAll('.shop-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.tab === tabName));
    });
    shopPanelTracks.hidden = tabName !== 'tracks';
    if (shopPanelCosmeticsWrap) shopPanelCosmeticsWrap.hidden = tabName !== 'cosmetics';
    if (shopPanelBoosters) shopPanelBoosters.hidden = tabName !== 'boosters';
    shopPanelPacks.hidden = tabName !== 'packs';
    shopPanelStudio.hidden = tabName !== 'studio';
  }

  let paddleConfig;
  let paddleLoading;
  let paddleOpening = false;

  function paddleBuyLabel(item) {
    return `💳 PADDLE (${formatTRY(item.priceTRY)})`;
  }

  function paddleUsername() {
    return store.getCurrentUser()?.username || null;
  }

  function paddlePendingKey(itemId, username) {
    return `pb-paddle-${paddleConfig.mode}-pending:${JSON.stringify([username, itemId])}`;
  }

  function migratePaddlePendingPurchase() {
    const oldKey = `pb-paddle-${paddleConfig.mode}-pending`;
    const previous = JSON.parse(localStorage.getItem(oldKey));
    if (!previous) return;
    const itemId = 'neon-rush';
    const key = paddlePendingKey(itemId, previous.username ?? null);
    if (!localStorage.getItem(key)) {
      localStorage.setItem(key, JSON.stringify({ ...previous, itemId }));
    }
    localStorage.removeItem(oldKey);
  }

  function pendingPaddlePurchases() {
    const username = paddleUsername();
    return paddleConfig.items.flatMap(itemId => {
      const key = paddlePendingKey(itemId, username);
      const purchase = JSON.parse(localStorage.getItem(key));
      return purchase ? [[key, purchase]] : [];
    });
  }

  async function paddleRequest(action, data) {
    const response = await fetch(`/api/paddle/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('Paddle checkout request failed');
    return response.json();
  }

  function loadPaddleCheckout() {
    if (paddleLoading) return paddleLoading;
    paddleLoading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.paddle.com/paddle/v2/paddle.js';
      script.onerror = () => {
        script.remove();
        paddleLoading = null;
        reject(new Error('Paddle.js failed to load'));
      };
      script.onload = () => {
        try {
          if (paddleConfig.mode === 'sandbox') window.Paddle.Environment.set('sandbox');
          window.Paddle.Initialize({
            token: paddleConfig.token,
            eventCallback(event) {
              if (event.name === 'checkout.completed') {
                void reconcilePaddlePurchases(event.data?.transaction_id);
              } else if (event.name === 'checkout.error') {
                const msg = (event.data && (event.data.detail || event.data.message)) || 'Paddle ödeme penceresi açılamadı.';
                showPaymentBanner(String(msg));
              }
            },
          });
          resolve(window.Paddle);
        } catch (error) {
          script.remove();
          paddleLoading = null;
          reject(error);
        }
      };
      document.head.appendChild(script);
    });
    return paddleLoading;
  }

  async function verifyPaddlePurchase(key, purchase, attempts = 1) {
    for (let attempt = 0; attempt < attempts; attempt++) {
      const result = await paddleRequest('verify', purchase);
      if (result.itemId !== purchase.itemId) throw new Error('Unexpected Paddle product');
      if (result.paid || result.canceled) {
        const settle = () => {
          if (localStorage.getItem(key) !== JSON.stringify(purchase) ||
              purchase.username !== paddleUsername()) return;
          if (result.paid) {
            const granted = store.fulfillPaidItem(purchase.itemId, purchase.transactionId, { refresh: true });
            if (!granted.ok && !granted.duplicate) throw new Error('Purchase could not be saved');
            trackEvent('purchase_complete', purchase.itemId);
            showPaymentBanner(granted.message);
          }
          localStorage.removeItem(key);
          renderShop();
        };
        if (navigator.locks) await navigator.locks.request('pb-paddle-settle', settle);
        else settle();
        return result.paid ? 'paid' : 'canceled';
      }
      if (attempt + 1 < attempts) await new Promise(resolve => setTimeout(resolve, 1500));
    }
    return 'pending';
  }

  async function reconcilePaddlePurchases(transactionId) {
    try {
      for (const [key, purchase] of pendingPaddlePurchases()) {
        if (transactionId && transactionId !== purchase.transactionId) continue;
        const status = await verifyPaddlePurchase(key, purchase, transactionId ? 8 : 1);
        if (transactionId && status === 'pending') {
          showPaymentBanner('Ödeme henüz doğrulanamadı. Oyunu yenileyerek tekrar kontrol edebilirsin.');
        }
      }
    } catch {
      if (transactionId) showPaymentBanner('Ödeme henüz doğrulanamadı. Oyunu yenileyerek tekrar kontrol edebilirsin.');
    }
  }

  async function openCheckout(item) {
    if (paddleOpening) return;
    if (!paddleConfig?.items.includes(item.id)) {
      const msg = 'Bu ürün için ödeme şu anda kullanılamıyor.';
      if (shopDialog.open) showShopToast(msg);
      showPaymentBanner(msg);
      return;
    }
    paddleOpening = true;
    trackEvent('checkout_click', item.id);
    try {
      const paddle = await loadPaddleCheckout();
      const username = paddleUsername();
      const key = paddlePendingKey(item.id, username);
      const getPurchase = async () => {
        let purchase = JSON.parse(localStorage.getItem(key));
        if (purchase) {
          const status = await verifyPaddlePurchase(key, purchase);
          if (status === 'paid') return null;
          if (status === 'pending') return purchase;
        }
        const claim = Array.from(crypto.getRandomValues(new Uint8Array(32)),
          byte => byte.toString(16).padStart(2, '0')).join('');
        const { transactionId } = await paddleRequest('start', { itemId: item.id, claim });
        purchase = { transactionId, claim, username, itemId: item.id };
        localStorage.setItem(key, JSON.stringify(purchase));
        return purchase;
      };
      const purchase = navigator.locks
        ? await navigator.locks.request(key, getPurchase)
        : await getPurchase();
      if (!purchase || username !== paddleUsername()) return;
      if (shopDialog.open) shopDialog.close();
      paddle.Checkout.open({ transactionId: purchase.transactionId });
    } catch {
      const msg = 'Paddle ödeme penceresi açılamadı.';
      if (shopDialog.open) showShopToast(msg);
      showPaymentBanner(msg);
    } finally {
      paddleOpening = false;
    }
  }

  if (['play.biblox.com.tr', 'pixel-beat-jump.jumpbeatarcade.workers.dev', 'localhost', '127.0.0.1'].includes(location.hostname)) {
    fetch('/api/paddle/config', { cache: 'no-store' })
      .then(response => response.json())
      .then(config => {
        if (!config.enabled || !Array.isArray(config.items)) return;
        paddleConfig = config;
        migratePaddlePendingPurchase();
        return reconcilePaddlePurchases();
      })
      .catch(() => {});
    window.addEventListener('focus', () => {
      if (paddleConfig) void reconcilePaddlePurchases();
    });
  }

  // Freemium Local MP3/WAV Picker (2 Free Daily Plays + Rewarded Ad + Unlimited DJ Pass!)
  function setUploadStatus(msg) {
    if (studioStatus) studioStatus.textContent = msg;
    if (overlayUploadStatus) overlayUploadStatus.textContent = msg;
  }

  function requestCustomMp3Upload() {
    if (!store.canPlayCustomMp3()) {
      if (mp3LimitDialog && !mp3LimitDialog.open) mp3LimitDialog.showModal();
      return;
    }
    customAudioInput.click();
  }

  if (btnOverlayUpload) btnOverlayUpload.addEventListener('click', requestCustomMp3Upload);
  if (btnStudioUpload) btnStudioUpload.addEventListener('click', requestCustomMp3Upload);

  if (btnStudioWatchAd) {
    btnStudioWatchAd.addEventListener('click', () => {
      ads.showRewardedAd({
        placement: 'studio-mp3-play',
        allowAdFreeBonus: true,
        onUnavailable: announceAdUnavailable,
        onReward: () => {
          store.grantRewardedMp3Play();
          audio.sfxUnlock();
          showShopToast('✓ +1 Ücretsiz MP3 hakkı eklendi!');
          renderShop();
        },
      });
    });
  }

  if (btnStudioBuyDjPass) {
    btnStudioBuyDjPass.addEventListener('click', () => {
      const dj = Tracks.getItemById('dj-unlimited');
      if (dj) openCheckout(dj);
    });
  }

  if (btnLimitWatchAd) {
    btnLimitWatchAd.addEventListener('click', () => {
      if (mp3LimitDialog.open) mp3LimitDialog.close();
      ads.showRewardedAd({
        placement: 'mp3-limit-extra-play',
        allowAdFreeBonus: true,
        onUnavailable: announceAdUnavailable,
        onReward: () => {
          store.grantRewardedMp3Play();
          audio.sfxUnlock();
          showPaymentBanner('+1 Ücretsiz MP3 hakkı eklendi! Şimdi şarkını seçebilirsin.');
          renderWalletUI();
        },
      });
    });
  }

  if (btnLimitBuyDj) {
    btnLimitBuyDj.addEventListener('click', () => {
      if (mp3LimitDialog.open) mp3LimitDialog.close();
      const dj = Tracks.getItemById('dj-unlimited');
      if (dj) openCheckout(dj);
    });
  }

  if (btnLimitBuyVip) {
    btnLimitBuyVip.addEventListener('click', () => {
      if (mp3LimitDialog.open) mp3LimitDialog.close();
      const vip = Tracks.getItemById('vip-pass');
      if (vip) openCheckout(vip);
    });
  }

  if (btnRemoveAdsBanner) {
    btnRemoveAdsBanner.addEventListener('click', () => {
      const noAdsItem = Tracks.getItemById('no-ads');
      if (noAdsItem) openCheckout(noAdsItem);
    });
  }

  document.querySelectorAll('.booster-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.dataset.booster;
      if (store.getBoosterCount(kind) <= 0) {
        openShop('boosters');
        showShopToast('🔒 Güçlendirici kullanmak için Mega Paketi (₺39,90) veya puanla satın al!');
        return;
      }
      selectedBoosters[kind] = !selectedBoosters[kind];
      renderWalletUI();
    });
  });

  customAudioInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    setUploadStatus('⏳ Ritim, BPM ve vuruşlar analiz ediliyor...');
    try {
      const decoded = await audio.decodeUserFile(file);
      const customTrack = Tracks.buildCustomAudioTrack(file.name, decoded);
      store.consumeCustomMp3Play();
      loadTrack(customTrack);
      setUploadStatus(`✓ ${customTrack.title} (${customTrack.bpm} BPM) hazır!`);
      trackEvent('mp3_upload', String(customTrack.bpm));
      audio.sfxUnlock();
      if (shopDialog.open) shopDialog.close();
      startGame(getDefaultPlayBeat());
    } catch {
      audio.sfxMiss();
      setUploadStatus('Ses dosyası okunamadı. Lütfen geçerli bir MP3 veya WAV dosyası seç.');
    } finally {
      customAudioInput.value = '';
    }
  });

  // --- Gameplay Engine ---
  function initCrowd() {
    npcs = [];
    for (let i = 0; i < 5; i++) {
      npcs.push({
        x: (i * 145 + 35) % (W + 100),
        y: 262 + (i % 2) * 32,
        speed: 18 + (i % 3) * 10,
        variant: i,
        phase: i * 1.1,
      });
    }
  }

  function bankCurrentRunIfNeeded(completed = false) {
    if (rewardsBanked || runUsedAuto || previewRunActive || (score < 50 && gold === 0)) return 0;
    rewardsBanked = true;
    const reward = store.bankRunRewards({
      trackId: activeTrack.id,
      score,
      gold,
      lap,
      doubleActive: runBoosters.double,
      completed: Boolean(completed),
    });
    return reward.earnedPoints || 0;
  }

  function rebuildChartEntities(startBeat) {
    platforms = activeChart.platforms.map((p, idx) => {
      const baseY = TIER_Y[Math.max(0, Math.min(TIER_Y.length - 1, p.tier))];
      let moveAmp = p.moveAmp || 0;
      let moveSpeed = p.moveSpeed || 0;
      let movePhase = p.movePhase || 0;
      if (lap >= 2) {
        if (moveAmp > 0) {
          moveAmp = Math.min(22, moveAmp + (lap - 1) * 2);
          moveSpeed = Math.min(0.75, moveSpeed + (lap - 1) * 0.06);
        } else if (p.tier >= 1 && p.tier <= 3 && idx % 3 === 1) {
          moveAmp = Math.min(18, 10 + (lap - 1) * 3);
          moveSpeed = 0.48;
          movePhase = Number((idx * 1.15).toFixed(2));
        }
      }
      return {
        id: idx,
        beat: p.beat,
        dur: p.dur,
        tier: p.tier,
        midi: p.midi || (69 + p.tier * 3),
        note: p.note || '',
        baseY,
        y: baseY,
        moveAmp,
        moveSpeed,
        movePhase,
        sec: p.sec,
        hit: false,
        missed: false,
        hitTime: 0,
      };
    });

    coins = activeChart.coins.map((c, idx) => ({
      id: idx,
      beat: c.beat,
      y: TIER_Y[Math.max(0, Math.min(TIER_Y.length - 1, Math.floor(c.tier)))] - (c.tier % 1) * 32 - 14,
      collected: false,
    }));

    groundHazards = (activeChart.groundHazards || []).map((gh, idx) => ({
      id: idx,
      beat: gh.beat,
      width: gh.width || 26,
      sec: gh.sec,
      hit: false,
      cleared: gh.beat < startBeat + 1,
    }));

    squadHurdles = activeChart.squadBeats.map((sb, idx) => ({
      id: idx,
      beat: sb.beat,
      big: sb.big,
      aerial: Boolean(sb.aerial),
      midi: sb.midi || 76,
      note: sb.note || '',
      sec: sb.sec,
      cleared: false,
      hit: false,
    }));

    springPads = [];
    fieldPickups = [];
    const pickupKinds = ['shield', 'magnet', 'gold_rain', 'fever_boost'];
    const isGoldStorm = isDailyChallengeRun && activeDailyConfig && activeDailyConfig.mod === 'gold_storm';
    const pickupStep = isGoldStorm ? 8 : 15;
    let pkIdx = 0;
    for (const sec of activeChart.sections) {
      if (!bossArenaActive && (sec.mode === 'platform' || sec.mode === 'turbo' || sec.mode === 'tilt')) {
        for (let b = sec.startBeat + 4; b < sec.endBeat - 2; b += 8) {
          springPads.push({ beat: b, used: false });
        }
        for (let b = sec.startBeat + 7; b < sec.endBeat - 3; b += pickupStep) {
          const kind = isGoldStorm && pkIdx % 2 === 0
            ? 'gold_rain'
            : pickupKinds[(pkIdx + lap) % pickupKinds.length];
          const pTier = (pkIdx % 2 === 0) ? 3 : 4;
          fieldPickups.push({
            id: pkIdx++,
            beat: b,
            y: TIER_Y[pTier] - 12,
            kind,
            collected: b < startBeat + 1,
          });
        }
        if (isGoldStorm) {
          for (let b = sec.startBeat + 2; b < sec.endBeat - 1; b += 2.5) {
            coins.push({
              id: coins.length,
              beat: b,
              y: TIER_Y[(Math.floor(b) % 4)] - 20,
              collected: b < startBeat,
            });
          }
        }
      }
    }

    if (lap >= 2) {
      const novaSec = activeChart.sections.find((s) => s.id === 'v1_nova');
      if (novaSec) {
        const ghStep = Math.max(3.75, 5.75 - (lap - 1) * 0.5);
        for (let gb = novaSec.startBeat + 3.5; gb < novaSec.endBeat - 2.0; gb += ghStep) {
          const nearSpring = springPads.some((sp) => Math.abs(gb - sp.beat) < 1.35);
          if (nearSpring) continue;
          const dup = groundHazards.some((gh) => Math.abs(gh.beat - gb) < 1.0);
          if (dup) continue;
          groundHazards.push({
            id: groundHazards.length,
            beat: Number(gb.toFixed(3)),
            width: 26,
            sec: novaSec.id,
            hit: false,
            cleared: gb < startBeat + 1,
          });
        }
      }
    }

    rebuildUpperFloors(startBeat);
    for (const p of platforms) {
      if (p.beat + p.dur < startBeat) p.hit = true;
    }
    for (const c of coins) {
      if (c.beat < startBeat) c.collected = true;
    }
    for (const sh of squadHurdles) {
      if (sh.beat < startBeat + 0.5) sh.cleared = true;
    }

    triggeredPopups = new Set();
    for (const pop of activeChart.popups) {
      if (pop.beat < startBeat - 0.5) triggeredPopups.add(pop.beat + pop.text);
    }
  }

  // Seamless Endless Mode Lap Transition (Game never ends until you die!)
  function spawnSideBonusBall(forceSide = null) {
    if (bouncingBalls.length >= 14) return;
    const fromLeft = forceSide === 'left' ? true : (forceSide === 'right' ? false : Math.random() < 0.5);
    const colors = ['#ffd24c', '#5ceeff', '#3ce88b', '#ff99d6'];
    bouncingBalls.push({
      kind: 'bonus',
      x: fromLeft ? -12 : W + 12,
      y: 44 + Math.random() * 52,
      vx: fromLeft ? (95 + Math.random() * 65) : -(95 + Math.random() * 65),
      vy: 15 + Math.random() * 35,
      radius: 9,
      bounces: 0,
      color: colors[Math.floor(Math.random() * colors.length)],
      dodged: false,
    });
  }

  function isVerticalCity(stageId) {
    if (cityLevelIndex >= 1) return true;
    if (stageId === 'stage-istanbul' || stageId === 'stage-tokyo' || stageId === 'stage-cairo') return true;
    if (stageId === 'stage-custom') {
      const cc = store.getCustomCity();
      return cc.arch === 'towers' || cc.arch === 'fantasy' || cc.arch === 'istanbul';
    }
    return false;
  }

  function rebuildUpperFloors(startBeat = 0) {
    upperDecks = [];
    elevatorPads = [];
    if (!isVerticalCity(getActiveWorldStage())) return;
    let deckId = 0;
    for (const sec of activeChart.sections) {
      if (sec.mode !== 'platform' && sec.mode !== 'turbo' && sec.mode !== 'tilt') continue;
      for (let b = sec.startBeat + 4; b < sec.endBeat - 6; b += 14) {
        if (b < startBeat + 1) continue;
        // 2nd Floor skywalk deck + elevator jump pad right before it
        elevatorPads.push({ beat: b - 1.5, y: SIDEWALK_Y, targetFloor: 2, used: false });
        upperDecks.push({ id: deckId++, beat: b, dur: 5.5, y: 148, floor: 2 });
        // Coins lined up along 2nd floor
        for (let cb = b + 0.6; cb < b + 4.8; cb += 1.2) {
          coins.push({ id: coins.length, beat: cb, y: 130, collected: false });
        }
        // Rooftop 3rd Floor deck on alternating climbs!
        if (deckId % 2 === 1) {
          elevatorPads.push({ beat: b + 1.2, y: 148, targetFloor: 3, used: false });
          upperDecks.push({ id: deckId++, beat: b + 2.0, dur: 4.5, y: 98, floor: 3 });
          for (let cb = b + 2.6; cb < b + 6.0; cb += 1.2) {
            coins.push({ id: coins.length, beat: cb, y: 80, collected: false });
          }
        }
      }
    }
  }

  function enterBossArena(sec, isEndOfLap = false) {
    const key = isEndOfLap ? `${lap}:lap_end` : `${lap}:${sec ? sec.id : 'boss'}`;
    if (bossArenaActive || bossSpawnedSections.has(key)) return;
    bossSpawnedSections.add(key);

    bossArenaActive = true;
    bossArenaEndOfLap = isEndOfLap;
    if (isEndOfLap) lapEndBossFought = true;
    arenaFrozenSongTime = songTime;
    arenaFrozenBeat = currentBeat;
    arenaAmmoDropTimer = 1.1;

    // Seamless looping music during fixed Boss Arena!
    if (audio.setLooping) audio.setLooping(true);

    // Flatten camera & clear scrolling hazards so player focuses 100% on Boss Arena!
    worldAngle = 0;
    worldScale = 1;
    worldFocusX = W / 2;
    worldFocusY = H / 2;
    currentTiltDeg = 0;
    currentTurbo = 0;
    activeTwistKind = 'none';
    runBoosters.twistLabel = '';
    bouncingBalls = [];
    bossProjectiles = [];
    lasers = [];
    noteAmmo = Math.max(noteAmmo, 6);

    player.x = Math.min(Math.max(130, player.x), 220);
    player.y = SIDEWALK_Y;
    invulnTimer = 0;
    player.vy = 0;
    player.grounded = true;
    player.onPlatform = false;
    player.jumpsLeft = getMaxJumps(player.member);
    player.squadJumpY = 0;
    player.squadJumpVy = 0;
    player.ducking = false;
    player.slamming = false;

    myCoopBossDmg = 0;
    peerBossDmgBaseline.clear();
    if (mpMode === 'online' && mp.getCoopPeerDamages) {
      for (const peer of mp.getCoopPeerDamages()) {
        peerBossDmgBaseline.set(peer.id, peer.bossDmg || 0);
      }
    }
    let coopCount = 1;
    if (mpMode === 'local2p' && player2.alive) {
      coopCount = 2;
      player2.x = 160;
      player2.y = SIDEWALK_Y;
      player2.vy = 0;
      player2.grounded = true;
      player2.onPlatform = false;
      player2.jumpsLeft = getMaxJumps(player2.member);
    } else if (mpMode === 'online' && mp.isConnected()) {
      coopCount = Math.max(1, mp.players.size);
    }

    const defs = [
      { name: 'DJ MECHA-BEAT', variant: 0 },
      { name: 'CYBER OCTO-SYNTH', variant: 1 },
      { name: 'KING BASS-BOT', variant: 2 },
    ];
    const def = defs[(bossesDefeatedInRun + cityLevelIndex) % defs.length];
    const baseHp = 40 + Math.min(48, cityLevelIndex * 12);
    const maxHp = Math.round(baseHp * (1 + (coopCount - 1) * 0.55));
    activeBoss = {
      name: def.name,
      variant: def.variant,
      coopCount,
      sectionId: 'ARENA',
      x: W + 85,
      targetX: 548,
      y: 144,
      baseY: 144,
      hp: maxHp,
      maxHp,
      phase: 1,
      hitFlash: 0,
      recoilX: 0,
      attackTimer: 1.5,
      chargeTimer: 0,
      followupTimer: 0,
      followupKind: null,
      retreating: false,
    };
    cameraLiftY = 0;
    playerFloor = 1;
    if (audio.sfxBossAppear) audio.sfxBossAppear();
    triggerHaptic('damage');
    if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 6);
    activePopups.push({
      text: I18n.t('bossArenaAppear', def.name),
      style: 'corner',
      color: '#ff3ea8',
      age: 0,
      dur: 2.3,
    });
  }

  function hideStageClearOverlay() {
    if (stageClearOverlay) stageClearOverlay.hidden = true;
    if (scShopMsg) scShopMsg.textContent = '';
  }

  function refreshStageClearWalletUI() {
    if (scWalletPts) scWalletPts.textContent = formatNum(store.getPoints());
  }

  function continueToNextStage() {
    if (state !== 'stage_clear') return;
    hideStageClearOverlay();
    stageStartScore = Math.floor(score);
    stageStartGold = gold;
    stageMaxCombo = 0;
    announcedFloor = 1;
    playerFloor = 1;
    cameraLiftY = 0;
    const wasEndOfLap = stageClearPendingLapAdvance;
    stageClearPendingLapAdvance = false;

    if (gameMode === 'rhythm') hype = Math.min(100, hype + 20);
    else if (gameMode === 'arcade') lives = Math.min(3, lives + 1);
    if (gameMode !== 'autoplay' && player.member === 'NOVA') {
      runBoosters.shield = Math.max(runBoosters.shield || 0, 1);
    }
    invulnTimer = Math.max(invulnTimer, 2.2);
    transitionGraceTimer = Math.max(transitionGraceTimer, 1.6);

    if (wasEndOfLap) {
      advanceToNextLap({ withCountdown: true });
    } else {
      songTime = arenaFrozenSongTime + 0.05;
      currentBeat = (songTime - BEAT_OFFSET) / BEAT_SEC;
      rebuildUpperFloors(currentBeat);
      pendingStartSec = songTime;
      countdownTimer = 0.95;
      countdownStepDur = 0.32;
      countdownLastDigit = 4;
      state = 'countdown';
      btnPause.disabled = true;
      btnPause.textContent = I18n.t('btnPause');
      lastFrameMs = performance.now();
    }
    renderWalletUI();
  }

  function onBossDefeated() {
    const beatenName = activeBoss ? activeBoss.name : 'BOSS';
    const beatenVariant = activeBoss ? activeBoss.variant : 0;
    const rewardPts = 2500 * (runBoosters.double ? 2 : 1);
    score += rewardPts;
    bossesDefeatedInRun++;
    if (audio.sfxBossDefeat) audio.sfxBossDefeat();
    triggerHaptic('fever');
    if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 9);
    if (activeBoss) {
      spawnParticles(activeBoss.x, activeBoss.y, 40, '#ffd24c');
      spawnParticles(activeBoss.x, activeBoss.y, 28, '#ff3ea8');
    }
    trackMission('boss_defeat', 1, 'add');
    if (gameMode !== 'autoplay') {
      if (beatenVariant === 0) awardTrophy('boss_mecha');
      else if (beatenVariant === 1) awardTrophy('boss_octo');
      else if (beatenVariant === 2) awardTrophy('boss_king');
      if (store.addWeeklyLeaguePoints) store.addWeeklyLeaguePoints(1500);
      maybeRequestStoreReview('boss_win');
    }

    const stScore = Math.max(0, Math.floor(score - stageStartScore));
    const stGold = Math.max(0, gold - stageStartGold);
    const walletBonus = Math.min(2000, 500 + stGold * 10);
    if (gameMode !== 'autoplay' && store.grantRewardedPoints) {
      store.grantRewardedPoints(walletBonus);
    }

    stageClearPendingLapAdvance = bossArenaEndOfLap;
    bossArenaActive = false;
    bossArenaEndOfLap = false;
    activeBoss = null;
    bouncingBalls = [];
    bossProjectiles = [];
    keys.left = false;
    keys.right = false;
    keys.down = false;
    player.ducking = false;
    if (btnBossFire) btnBossFire.hidden = true;
    if (audio.setLooping) audio.setLooping(false);
    audio.pause();

    // Advance World Tour city ONLY when beating a Boss / completing a major level!
    cityLevelIndex++;
    const nextCityId = getActiveWorldStage();
    lastWorldStage = nextCityId;
    if (gameMode !== 'autoplay') {
      if (nextCityId === 'stage-istanbul') awardTrophy('city_istanbul');
      else if (nextCityId === 'stage-miami') awardTrophy('city_miami');
      else if (nextCityId === 'stage-cairo') awardTrophy('city_cairo');
    }
    const cNames = I18n.t('cityNames') || {};
    const nextName = cNames[nextCityId] || nextCityId;

    if (stageClearOverlay) {
      resetBossLootUI();
      if (stageClearTitle) stageClearTitle.textContent = I18n.t('stageClearTitle', cityLevelIndex);
      if (stageClearSub) stageClearSub.textContent = I18n.t('stageClearSub', beatenName, formatNum(walletBonus));
      if (scStageScore) scStageScore.textContent = formatNum(stScore);
      if (scStageGold) scStageGold.textContent = String(stGold);
      if (scStageCombo) scStageCombo.textContent = `${stageMaxCombo}x`;
      if (scWalletPts) scWalletPts.textContent = formatNum(store.getPoints());
      if (scNextCity) {
        scNextCity.textContent = isVerticalCity(nextCityId)
          ? I18n.t('scNextCityUpper', nextName)
          : I18n.t('scNextCity', nextName);
      }
      if (scShopMsg) scShopMsg.textContent = '';
      if (stageClearOverlay) stageClearOverlay.hidden = false;
      state = 'stage_clear';
      window.PBPortal?.gameplayStop?.();
      renderWalletUI();
    } else {
      continueToNextStage();
    }
  }

  function updateArenaPlayerPhysics(dt) {
    const rawDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (rawDir !== 0) {
      player.x = Math.max(MIN_PLAYER_X, Math.min(370, player.x + rawDir * MOVE_SPEED * dt));
    }
    if (player.grounded) player.coyote = COYOTE_MAX;
    else player.coyote = Math.max(0, player.coyote - dt);
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    if (player.jumpBuffer > 0) {
      if (player.coyote > 0) executeJump(false);
      else if (player.jumpsLeft > 0) executeJump(true);
    }
    player.vy += GRAVITY * dt;
    player.y += player.vy * dt;
    if (player.y >= SIDEWALK_Y) {
      player.y = SIDEWALK_Y;
      player.vy = 0;
      player.grounded = true;
      player.onPlatform = false;
      player.jumpsLeft = getMaxJumps(player.member);
      if (player.slamming) {
        player.slamming = false;
        slamRings.push({ x: player.x, y: SIDEWALK_Y, age: 0, dur: 0.36 });
        if (audio.sfxSlam) audio.sfxSlam();
      }
    } else {
      if (player.y < 36) {
        player.y = 36;
        if (player.vy < 0) player.vy = 0;
      }
      player.grounded = false;
    }
    player.ducking = Boolean(keys.down && player.grounded && gameMode !== 'autoplay');
  }

  function updateBossArena(dt) {
    audio.tick(); // Keep seamless looped music playing!
    if (bossFireCooldown > 0) bossFireCooldown = Math.max(0, bossFireCooldown - dt);
    if (btnBossFire) {
      btnBossFire.hidden = !(activeBoss && activeBoss.hp > 0);
      if (activeBoss && activeBoss.hp > 0) btnBossFire.textContent = I18n.t('bossFireBtn', noteAmmo);
    }

    shakeMag = Math.max(0, shakeMag - dt * 24);
    invulnTimer = Math.max(0, invulnTimer - dt);
    transitionGraceTimer = Math.max(0, transitionGraceTimer - dt);
    hurtFlash = Math.max(0, hurtFlash - dt);
    player.squash *= Math.pow(0.001, dt);

    // Keep background crowd cheering excitedly
    for (const npc of npcs) {
      npc.phase += dt * (Math.PI / BEAT_SEC);
    }

    updateArenaPlayerPhysics(dt);

    // Local 2P Co-Op Boss Arena controls & physics
    if (mpMode === 'local2p' && player2.alive) {
      const dir2 = (keys2.right ? 1 : 0) - (keys2.left ? 1 : 0);
      if (dir2 !== 0) {
        player2.x = Math.max(MIN_PLAYER_X, Math.min(370, player2.x + dir2 * MOVE_SPEED * dt));
      }
      if (player2.grounded) player2.coyote = COYOTE_MAX;
      else player2.coyote = Math.max(0, player2.coyote - dt);
      player2.jumpBuffer = Math.max(0, player2.jumpBuffer - dt);
      if (player2.jumpBuffer > 0) {
        if (player2.coyote > 0) {
          player2.vy = JUMP_VEL; player2.grounded = false; player2.coyote = 0; player2.jumpBuffer = 0; player2.jumpsLeft = getMaxJumps(player2.member) - 1;
          audio.sfxJump(false);
        } else if (player2.jumpsLeft > 0) {
          player2.vy = DOUBLE_JUMP_VEL; player2.grounded = false; player2.jumpBuffer = 0; player2.jumpsLeft = Math.max(0, player2.jumpsLeft - 1);
          audio.sfxJump(true);
        }
      }
      player2.vy += GRAVITY * dt;
      player2.y += player2.vy * dt;
      if (player2.y >= SIDEWALK_Y) {
        player2.y = SIDEWALK_Y; player2.vy = 0; player2.grounded = true; player2.jumpsLeft = getMaxJumps(player2.member);
      } else {
        player2.grounded = false;
      }
      for (let i = bouncingBalls.length - 1; i >= 0; i--) {
        const bb = bouncingBalls[i];
        if (bb.kind === 'bonus' && Math.hypot(bb.x - player2.x, bb.y - (player2.y - 16)) < 28) {
          bouncingBalls.splice(i, 1);
          player2.score += 150;
          player2.gold++;
          if (audio.sfxBallPop) audio.sfxBallPop();
          if (activeBoss && !activeBoss.retreating && activeBoss.hp > 0) {
            bossProjectiles.push({ x: player2.x + 14, y: player2.y - 18, dmg: 3, fromAmmo: true, isTeammate: true, color: '#5ceeff', life: 1.5 });
            addFloatingText(I18n.t('bossCounter'), bb.x, bb.y - 18, '#5ceeff');
          }
        }
      }
    }

    // Online Co-Op Boss sync: send own damage & apply teammate deltas without double-counting
    coopToastCooldown = Math.max(0, coopToastCooldown - dt);
    if (mpMode === 'online' && mp.isConnected()) {
      mp.sendLocalState({
        x: Math.round(player.x),
        y: Math.round(player.y),
        grounded: player.grounded,
        member: player.member,
        skin: store.getEquippedSkin(),
        score: Math.floor(score),
        gold,
        lap,
        hype: Math.round(hype),
        bossDmg: myCoopBossDmg,
        alive: p1Alive,
        name: getDisplayName(),
      });
      if (mp.getCoopPeerDamages && activeBoss && activeBoss.hp > 0) {
        for (const peer of mp.getCoopPeerDamages()) {
          const base = peerBossDmgBaseline.get(peer.id) || 0;
          if (peer.bossDmg < base) {
            peerBossDmgBaseline.set(peer.id, peer.bossDmg);
          } else if (peer.bossDmg > base) {
            const delta = Math.min(30, peer.bossDmg - base);
            peerBossDmgBaseline.set(peer.id, peer.bossDmg);
            bossProjectiles.push({
              x: 160,
              y: SIDEWALK_Y - 22,
              dmg: delta,
              fromAmmo: true,
              isTeammate: true,
              color: '#5ceeff',
              life: 1.5,
            });
            if (coopToastCooldown <= 0) {
              coopToastCooldown = 2.4;
              activePopups.push({ text: I18n.t('coopBossToast', peer.name), style: 'corner', color: '#5ceeff', age: 0, dur: 1.6 });
            }
          }
        }
      }
    }

    // Pour green AL! ★ bonus ammo balls regularly so player always has counter-shots
    arenaAmmoDropTimer -= dt;
    if (arenaAmmoDropTimer <= 0) {
      arenaAmmoDropTimer = 1.7;
      spawnSideBonusBall('left');
    }

    const arenaSec = { mode: 'platform', id: 'ARENA' };
    updateBouncingBalls(dt, arenaSec);
    if (state !== 'playing' || !bossArenaActive) return;
    updateBoss(dt, arenaSec);

    for (let i = activePopups.length - 1; i >= 0; i--) {
      activePopups[i].age += dt;
      if (activePopups[i].age >= activePopups[i].dur) activePopups.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
    for (let i = slamRings.length - 1; i >= 0; i--) {
      slamRings[i].age += dt;
      if (slamRings[i].age >= slamRings[i].dur) slamRings.splice(i, 1);
    }
  }

  function spawnStageBoss(sec) {
    enterBossArena(sec, false);
  }

  function getActiveWorldStage() {
    if (sharedCityConfig) return 'stage-custom';
    const equipped = store.getEquippedStage();
    if (equipped && equipped !== 'stage-classic') return equipped;
    const tIdx = Math.max(0, Tracks.TRACKS.findIndex((t) => t.id === activeTrack.id));
    return WORLD_TOUR_STAGES[(tIdx + cityLevelIndex) % WORLD_TOUR_STAGES.length];
  }

  function syncCityBuilderUI() {
    const unlocked = store.isCustomCityUnlocked ? store.isCustomCityUnlocked() : false;
    if (cityNameInput && document.activeElement !== cityNameInput) {
      cityNameInput.value = cityDraft.name || 'MY CITY';
    }
    document.querySelectorAll('[data-city-sky]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.citySky === cityDraft.sky)));
    document.querySelectorAll('[data-city-arch]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cityArch === cityDraft.arch)));
    document.querySelectorAll('[data-city-neon]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cityNeon === cityDraft.neon)));
    document.querySelectorAll('[data-city-weather]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cityWeather === cityDraft.weather)));
    document.querySelectorAll('[data-city-road]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cityRoad === cityDraft.road)));
    if (btnCitySavePlay) btnCitySavePlay.hidden = !unlocked;
    if (btnCityUnlockPts) btnCityUnlockPts.hidden = unlocked;
    if (btnCityUnlockVip) btnCityUnlockVip.hidden = unlocked;
    if (cityBuilderStatus) {
      cityBuilderStatus.textContent = unlocked ? I18n.t('cityUnlockedHint') : I18n.t('cityLockedHint');
    }
  }

  function openCityBuilder() {
    if (state === 'playing') togglePause();
    cityDraft = store.getCustomCity();
    syncCityBuilderUI();
    if (cityBuilderDialog && !cityBuilderDialog.open) cityBuilderDialog.showModal();
  }

  function renderCityBuilderPreview() {
    if (!cityBuilderDialog || !cityBuilderDialog.open || !cityPreviewCtx || !Sprites.drawCustomCityBackground) return;
    const PW = cityPreviewCanvas.width;
    const PH = cityPreviewCanvas.height;
    cityPreviewCtx.clearRect(0, 0, PW, PH);
    cityPreviewCtx.save();
    const scaleY = PH / 290;
    cityPreviewCtx.scale(scaleY, scaleY);
    Sprites.drawCustomCityBackground(cityPreviewCtx, animClock * 85, PW / scaleY, 290, animClock, cityDraft);
    Sprites.drawMember(cityPreviewCtx, 'NOVA', 140, 212, animClock, false, true, false, false);
    Sprites.drawMember(cityPreviewCtx, 'LUNA', 210, 212, animClock + 0.2, false, true, false, false);
    cityPreviewCtx.restore();
  }

  function firePlayerBoltAtBoss(dmg = 1, fromAmmo = false) {
    if (!activeBoss || activeBoss.retreating || activeBoss.hp <= 0) return;
    const heroBonus = player.member === 'ZARA' ? 1 : 0;
    bossProjectiles.push({
      x: player.x + 14,
      y: player.y - 18,
      dmg: dmg + heroBonus,
      fromAmmo,
      life: 1.5,
    });
  }

  function fireCollectedNotesAtBoss() {
    if (state !== 'playing' || !activeBoss || activeBoss.retreating || activeBoss.hp <= 0) return;
    if (bossFireCooldown > 0) return;
    if (noteAmmo > 0) {
      bossFireCooldown = 0.26;
      noteAmmo--;
      firePlayerBoltAtBoss(2 + bossBonusDamage, true);
      score += 80;
      if (audio.sfxNoteThrow) audio.sfxNoteThrow();
      triggerHaptic('perfect');
      spawnParticles(player.x + 14, player.y - 18, 8, '#ffd24c');
    } else {
      bossFireCooldown = 0.48;
      firePlayerBoltAtBoss(1, true);
      if (audio.sfxNoteThrow) audio.sfxNoteThrow();
    }
  }

  function updateBouncingBalls(dt, sec) {
    if (sec.mode === 'intro' || sec.mode === 'pan_up' || sec.mode === 'outro') return;
    const isGoldStorm = isDailyChallengeRun && activeDailyConfig && activeDailyConfig.mod === 'gold_storm';
    if (!bossArenaActive) {
      const spawnInterval = (feverTimer > 0 || isGoldStorm) ? 3.5 : 7.0;
      bonusBallTimer -= dt;
      if (bonusBallTimer <= 0 && bouncingBalls.length < 3) {
        bonusBallTimer = spawnInterval;
        spawnSideBonusBall();
      }
    }

    const isSquad = !bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop');
    const floorY = bossArenaActive ? SIDEWALK_Y : (sec.mode === 'rooftop' ? SKYBRIDGE_Y : (isSquad ? ROAD_RUN_Y : SIDEWALK_Y));
    const px = isSquad ? (280 + (player.x - REF_X) * 0.45) : player.x;
    const py = isSquad ? (floorY + player.squadJumpY - 16) : (player.y - 16);

    for (let i = bouncingBalls.length - 1; i >= 0; i--) {
      const b = bouncingBalls[i];
      if (b.kind === 'hazard_high') {
        // Horizontal flying laser beam at head height — DUCK with ↓ to dodge!
        b.x += b.vx * dt;
        if (Math.abs(b.x - px) < 22) {
          if (player.ducking) {
            if (!b.dodged) {
              b.dodged = true;
              score += 150 * (feverTimer > 0 ? 3 : 1);
              if (audio.sfxDuckDodge) audio.sfxDuckDodge();
              triggerHaptic('perfect');
              addFloatingText(I18n.t('bossDuckDodge'), px, py - 24, '#3ce88b');
              spawnParticles(px, py + 8, 8, '#3ce88b');
            }
          } else if (Math.abs(b.y - py) < 22) {
            bouncingBalls.splice(i, 1);
            takeDamage(I18n.t('bossBeamHit'));
            if (state !== 'playing') return;
            continue;
          }
        }
        if (b.x < -60 || b.x > W + 60) bouncingBalls.splice(i, 1);
        continue;
      }

      b.vy += 880 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.y + b.radius >= floorY) {
        b.y = floorY - b.radius;
        b.vy = -Math.abs(b.vy) * ((b.kind === 'hazard' || b.kind === 'hazard_low') ? 0.84 : 0.78);
        b.bounces = (b.bounces || 0) + 1;
        if (b.bounces <= 4) {
          spawnParticles(b.x, floorY - 2, 4, (b.kind === 'hazard' || b.kind === 'hazard_low') ? '#ff2a5f' : (b.color || '#ffd24c'));
        }
      }

      const dist = Math.hypot(b.x - px, b.y - py);
      if (b.kind === 'bonus') {
        if (dist < 28) {
          bouncingBalls.splice(i, 1);
          const fMult = feverTimer > 0 ? 3 : 1;
          const pts = 150 * fMult * (runBoosters.double ? 2 : 1);
          score += pts;
          gold++;
          noteAmmo = Math.min(12, noteAmmo + 2);
          addFeverCharge(6);
          if (audio.sfxBallPop) audio.sfxBallPop();
          triggerHaptic('perfect');
          spawnParticles(b.x, b.y, 12, '#3ce88b');
          trackMission('balls_pop', 1, 'add');
          if (activeBoss && !activeBoss.retreating && activeBoss.hp > 0) {
            firePlayerBoltAtBoss(3, true);
            addFloatingText(I18n.t('bossCounter'), b.x, b.y - 18, '#ffd24c');
          } else {
            addFloatingText(`+${pts}`, b.x, b.y - 16, '#3ce88b');
          }
          continue;
        }
      } else {
        if (dist < 22) {
          bouncingBalls.splice(i, 1);
          takeDamage(I18n.t('bossOrbHit'));
          if (state !== 'playing') return;
          continue;
        }
        if (!b.dodged && b.x < px - 26) {
          b.dodged = true;
          score += 120 * (feverTimer > 0 ? 3 : 1);
          addFloatingText('DODGE +120', px, py - 24, '#3ce88b');
        }
      }

      if (b.x < -50 || b.x > W + 50 || b.bounces > 5) {
        bouncingBalls.splice(i, 1);
      }
    }
  }

  function updateBoss(dt, sec) {
    for (let i = bossProjectiles.length - 1; i >= 0; i--) {
      const pr = bossProjectiles[i];
      pr.life -= dt;
      if (!activeBoss || pr.life <= 0) {
        bossProjectiles.splice(i, 1);
        continue;
      }
      const dx = activeBoss.x - pr.x;
      const dy = activeBoss.y - pr.y;
      const d = Math.hypot(dx, dy);
      if (d < 28) {
        bossProjectiles.splice(i, 1);
        if (activeBoss.hp > 0 && !activeBoss.retreating) {
          activeBoss.hp -= pr.dmg;
          if (!pr.isTeammate) myCoopBossDmg += pr.dmg;
          activeBoss.hitFlash = 0.2;
          activeBoss.recoilX = 10;
          if (activeBoss.phase === 1 && activeBoss.hp > 0 && activeBoss.hp <= activeBoss.maxHp * 0.5) {
            activeBoss.phase = 2;
            activeBoss.attackTimer = 0.9;
            if (audio.sfxBossAppear) audio.sfxBossAppear();
            triggerHaptic('damage');
            if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 8);
            activePopups.push({ text: I18n.t('bossPhase2'), style: 'corner', color: '#ff2a5f', age: 0, dur: 2.0 });
          }
          if (audio.sfxBossHit) audio.sfxBossHit();
          spawnParticles(activeBoss.x - 16, activeBoss.y, 10, pr.dmg >= 3 ? '#ffd24c' : '#5ceeff');
          if (activeBoss.hp <= 0) {
            onBossDefeated();
            return;
          }
        }
        continue;
      }
      const spd = 520;
      pr.x += (dx / Math.max(1, d)) * spd * dt;
      pr.y += (dy / Math.max(1, d)) * spd * dt;
    }

    if (!activeBoss) return;
    activeBoss.hitFlash = Math.max(0, activeBoss.hitFlash - dt);
    activeBoss.recoilX *= Math.pow(0.01, dt);

    if (activeBoss.retreating) {
      activeBoss.x += 240 * dt;
      if (activeBoss.x > W + 110) activeBoss = null;
      return;
    }

    if (!bossArenaActive && sec.id !== activeBoss.sectionId) {
      activeBoss.retreating = true;
      return;
    }

    activeBoss.x += (activeBoss.targetX - activeBoss.x) * Math.min(1, dt * 4);
    activeBoss.y = (activeBoss.baseY || 144) + Math.sin(animClock * (activeBoss.phase === 2 ? 3.2 : 1.8)) * 22;

    if (activeBoss.followupTimer > 0) {
      activeBoss.followupTimer -= dt;
      if (activeBoss.followupTimer <= 0 && activeBoss.followupKind) {
        const speedBoost = Math.min(75, cityLevelIndex * 18) + (activeBoss.phase === 2 ? 42 : 0);
        const fY = SIDEWALK_Y;
        if (activeBoss.followupKind === 'hazard_high') {
          bouncingBalls.push({ kind: 'hazard_high', x: activeBoss.x - 28, y: fY - 29, vx: -(205 + speedBoost), vy: 0, radius: 10, bounces: 0, dodged: false });
        } else {
          bouncingBalls.push({ kind: 'hazard_low', x: activeBoss.x - 28, y: activeBoss.y + 8, vx: -(180 + speedBoost), vy: -140, radius: 10, bounces: 0, dodged: false });
        }
        activeBoss.followupKind = null;
      }
    }

    if (activeBoss.chargeTimer > 0) {
      activeBoss.chargeTimer -= dt;
      if (activeBoss.chargeTimer <= 0) {
        bossAttackCount++;
        const speedBoost = Math.min(75, cityLevelIndex * 18) + (activeBoss.phase === 2 ? 42 : 0);
        const isSquad = !bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop');
        const fY = bossArenaActive ? SIDEWALK_Y : (sec.mode === 'rooftop' ? SKYBRIDGE_Y : (isSquad ? ROAD_RUN_Y : SIDEWALK_Y));
        const isHigh = bossAttackCount % 2 === 0;
        if (isHigh) {
          bouncingBalls.push({ kind: 'hazard_high', x: activeBoss.x - 28, y: fY - 29, vx: -(195 + speedBoost), vy: 0, radius: 10, bounces: 0, dodged: false });
        } else {
          bouncingBalls.push({ kind: 'hazard_low', x: activeBoss.x - 28, y: activeBoss.y + 8, vx: -(170 + speedBoost), vy: -135, radius: 10, bounces: 0, dodged: false });
        }
        // Phase 2 fires a challenging 1-2 jump-then-duck combo!
        if (activeBoss.phase === 2) {
          activeBoss.followupKind = isHigh ? 'hazard_low' : 'hazard_high';
          activeBoss.followupTimer = 0.78;
        }
        spawnSideBonusBall('left');
      }
    } else {
      activeBoss.attackTimer -= dt;
      if (activeBoss.attackTimer <= 0) {
        activeBoss.chargeTimer = activeBoss.phase === 2 ? 0.36 : 0.48;
        activeBoss.attackTimer = activeBoss.phase === 2
          ? Math.max(1.2, 1.45 - cityLevelIndex * 0.08)
          : Math.max(1.6, 2.0 - cityLevelIndex * 0.08);
      }
    }
  }

  function advanceToNextLap({ withCountdown = false } = {}) {
    lap++;
    runBoosters.lap = lap;
    const lapBonus = 1000 * (lap - 1) * (runBoosters.double ? 2 : 1);
    score += lapBonus;
    gold += 5;
    if (gameMode === 'rhythm') hype = Math.min(100, hype + 15);

    let loopBeat = getDefaultPlayBeat();
    let loopSec = Math.max(0, BEAT_OFFSET + loopBeat * BEAT_SEC);
    const outroSec = activeChart.sections.find((s) => s.mode === 'outro');
    const lapEndSec = outroSec
      ? Math.min(activeChart.duration - 0.5, BEAT_OFFSET + outroSec.startBeat * BEAT_SEC + 1.5)
      : (activeChart.duration - 0.5);
    if (loopSec >= lapEndSec - 1) {
      loopBeat = 0;
      loopSec = 0;
    }
    rebuildChartEntities(loopBeat);

    const nextDiff = getDifficultyMetrics(getSectionAt(loopBeat));
    stageNum = nextDiff.stage;
    runBoosters.stage = nextDiff.stage;
    runBoosters.speedRate = nextDiff.tempoRate;

    songTime = loopSec;
    currentBeat = (songTime - BEAT_OFFSET) / BEAT_SEC;
    scrollX = Math.max(0, currentBeat * nextDiff.pxPerBeat);
    lastLaserBeat = Math.floor(currentBeat);
    currentSectionId = '';
    currentTiltDeg = 0;
    worldAngle = 0;
    worldScale = 1;
    worldFocusX = W / 2;
    worldFocusY = H / 2;
    transitionGraceTimer = withCountdown ? 1.6 : 0;
    activeTwistKind = 'none';
    runBoosters.twistLabel = '';
    lasers = [];
    bouncingBalls = [];
    bossProjectiles = [];
    activeBoss = null;
    bonusBallTimer = 2.2;
    bossSpawnedSections.clear();
    bossArenaActive = false;
    bossArenaEndOfLap = false;
    lapEndBossFought = false;
    if (audio.setLooping) audio.setLooping(false);
    invulnTimer = Math.max(invulnTimer, withCountdown ? 2.2 : 0.9);
    player.y = SIDEWALK_Y;
    player.vy = 0;
    player.grounded = true;
    player.onPlatform = false;
    player.jumpsLeft = getMaxJumps(player.member);
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.squadJumpY = 0;
    player.squadJumpVy = 0;
    player.squadJumpsLeft = getMaxJumps(player.member);

    if (mpMode === 'local2p') {
      player2.hitPlatforms.clear();
      player2.clearedHurdles.clear();
      player2.hurtHurdles.clear();
      player2.y = SIDEWALK_Y;
      player2.vy = 0;
      player2.grounded = true;
      player2.jumpsLeft = getMaxJumps(player2.member);
    }

    audio.stop();
    audio.setPlaybackRate(nextDiff.tempoRate);
    if (withCountdown) {
      pendingStartSec = loopSec;
      countdownTimer = 0.95;
      countdownStepDur = 0.32;
      countdownLastDigit = 4;
      state = 'countdown';
      btnPause.disabled = true;
      btnPause.textContent = I18n.t('btnPause');
      lastFrameMs = performance.now();
    } else {
      state = 'playing';
      btnPause.disabled = false;
      btnPause.textContent = I18n.t('btnPause');
      audio.setManualMode(gameMode !== 'autoplay');
      audio.start(loopSec);
      lastFrameMs = performance.now();
    }
    audio.sfxUnlock();
    activePopups.push({ text: `TUR ${lap} · ${nextDiff.tempoRate.toFixed(2)}x`, style: 'corner', color: '#ffd24c', age: 0, dur: 1.5 });
    activePopups.push({ text: `+${formatNum(lapBonus)} TUR BONUSU`, style: 'corner', color: '#3ce88b', age: 0, dur: 1.5 });
    spawnParticles(player.x, player.y - 20, 22, '#ffd24c');
    announce(`Tur ${lap} başladı! Hız ${nextDiff.tempoRate.toFixed(2)}x!`);
  }

  function resetRun(startBeat = getDefaultPlayBeat()) {
    rebuildChartEntities(startBeat);

    activePopups = [];
    particles = [];
    noteParticles = [];
    floatingTexts = [];
    lasers = [];
    initCrowd();

    score = 0;
    gold = 0;
    combo = 0;
    maxCombo = 0;
    lap = 1;
    const initDiff = getDifficultyMetrics(getSectionAt(startBeat));
    stageNum = initDiff.stage;
    runBoosters.lap = 1;
    runBoosters.stage = initDiff.stage;
    runBoosters.speedRate = initDiff.tempoRate;
    runBoosters.twistLabel = '';
    runBoosters.feverCharge = 0;
    runBoosters.feverActive = false;
    runBoosters.feverRatio = 0;
    runBoosters.tempMagnet = false;
    runBoosters.dailyBadge = isDailyChallengeRun ? I18n.t('dailyBadgeShort') : '';
    runBoosters.lang = I18n ? I18n.getLang() : 'tr';
    audio.setPlaybackRate(initDiff.tempoRate);
    feverCharge = 0;
    feverTimer = 0;
    feverShield = false;
    feverHadMiss = false;
    tempMagnetTimer = 0;
    trailAccum = 0;
    playerTrail = [];
    slamRings = [];
    ghostRecordedSamples = [];
    ghostSampleTimer = 0;
    bouncingBalls = [];
    bossProjectiles = [];
    activeBoss = null;
    bonusBallTimer = 2.2;
    bossesDefeatedInRun = 0;
    bossSpawnedSections = new Set();
    bossArenaActive = false;
    bossArenaEndOfLap = false;
    lapEndBossFought = false;
    cityLevelIndex = 0;
    bossBonusDamage = 0;
    stageStartScore = 0;
    stageStartGold = 0;
    stageMaxCombo = 0;
    stageClearPendingLapAdvance = false;
    cameraLiftY = 0;
    playerFloor = 1;
    announcedFloor = 1;
    hideStageClearOverlay();
    if (audio.setLooping) audio.setLooping(false);
    noteAmmo = 0;
    bossFireCooldown = 0;
    bossAttackCount = 0;
    lastWorldStage = '';
    keys.down = false;
    player.ducking = false;
    if (btnBossFire) btnBossFire.hidden = true;
    reviveUsedThisRun = false;
    reviveTimer = 0;
    reviveWaitingAd = false;
    beatenPersonalBestThisRun = false;
    passedRivalNames = new Set();
    completedMissionsThisRun = [];
    lastSubmittedStageMission = 0;
    lastSubmittedScoreMission = 0;
    lastSubmittedComboMission = 0;
    hideReviveOverlay();
    lives = 3;
    hype = 100;
    hitsTotal = 0;
    missesTotal = 0;
    invulnTimer = 0;
    hurtFlash = 0;
    runElapsed = 0;
    countdownTimer = 0;
    countdownLastDigit = 4;
    resultsShown = false;
    rewardsBanked = false;
    runUsedAuto = gameMode === 'autoplay';
    runNumber++;

    const startTime = Math.max(0, startBeat === 0 ? 0 : BEAT_OFFSET + startBeat * BEAT_SEC);
    songTime = startTime;
    currentBeat = (songTime - BEAT_OFFSET) / BEAT_SEC;
    scrollX = Math.max(0, currentBeat * initDiff.pxPerBeat);
    lastLaserBeat = Math.floor(currentBeat);
    currentSectionId = '';
    currentTiltDeg = 0;
    worldAngle = 0;
    worldScale = 1;
    worldFocusX = W / 2;
    worldFocusY = H / 2;
    transitionGraceTimer = 0;
    activeTwistKind = 'none';
    currentTurbo = 0;
    shakeMag = 0;

    player.x = REF_X;
    player.y = SIDEWALK_Y;
    player.vy = 0;
    player.grounded = true;
    player.onPlatform = false;
    const heroChosen = mpMode === 'online'
      ? chosenOnlineMember
      : (mpMode === 'local2p' ? local2pCfg.p1Member : (store.getSelectedCharacter ? store.getSelectedCharacter() : 'NOVA'));
    player.member = heroChosen;
    player.jumpsLeft = getMaxJumps(player.member);
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.squadJumpY = 0;
    player.squadJumpVy = 0;
    player.squadJumpsLeft = getMaxJumps(player.member);
    player.swapFlash = 0;
    player.squash = 0;
    player.slamming = false;
    p1Alive = true;

    // Reset Local Player 2 state
    player2.x = REF_X - 48;
    player2.y = SIDEWALK_Y;
    player2.vy = 0;
    player2.grounded = true;
    player2.onPlatform = false;
    player2.member = local2pCfg.p2Member;
    player2.jumpsLeft = getMaxJumps(player2.member);
    player2.coyote = 0;
    player2.jumpBuffer = 0;
    player2.squadJumpY = 0;
    player2.squadJumpVy = 0;
    player2.squadJumpsLeft = getMaxJumps(player2.member);
    player2.invulnTimer = 0;
    player2.score = 0;
    player2.gold = 0;
    player2.combo = 0;
    player2.hype = 100;
    player2.alive = mpMode === 'local2p';
    player2.hitPlatforms.clear();
    player2.clearedHurdles.clear();
    player2.hurtHurdles.clear();

    if (touchBar1P && touchBar2P) {
      touchBar1P.hidden = mpMode === 'local2p';
      touchBar2P.hidden = mpMode !== 'local2p';
    }
  }

  function getSectionAt(beat) {
    for (const s of activeChart.sections) {
      if (beat >= s.startBeat && beat < s.endBeat) return s;
    }
    return activeChart.sections[activeChart.sections.length - 1];
  }

  function getPlayableSections() {
    return activeChart.sections.filter((s) => s.mode !== 'intro' && s.mode !== 'pan_up' && s.mode !== 'outro');
  }

  function getDifficultyMetrics(sec) {
    const playable = getPlayableSections();
    const playableCount = Math.max(1, playable.length);
    const secIdx = sec ? playable.findIndex((s) => s.id === sec.id) : -1;
    let stage = stageNum || 1;
    if (sec && sec.mode === 'intro') {
      stage = 1;
    } else if (secIdx >= 0) {
      stage = (lap - 1) * playableCount + secIdx + 1;
    }
    const stageStep = Math.max(0, stage - 1);
    const trackTier = Math.max(0, (activeTrack && activeTrack.difficulty ? activeTrack.difficulty : 2) - 2);
    const stageTempo = stageStep <= 7 ? stageStep * 0.032 : (7 * 0.032 + (stageStep - 7) * 0.022);
    const trackTempo = trackTier * 0.015;
    const peakBonus = (sec && (sec.mode === 'turbo' || sec.mode === 'squad' || sec.mode === 'rooftop')) ? 0.012 : 0;
    const dailyMod = (isDailyChallengeRun && activeDailyConfig) ? activeDailyConfig.mod : null;
    const dailyTempoBoost = dailyMod === 'turbo' ? 0.14 : (dailyMod === 'survival' ? 0.06 : 0);
    const tempoRate = Number(Math.min(1.52, 1 + trackTempo + stageTempo + peakBonus + dailyTempoBoost).toFixed(3));
    const scrollMult = 1 + Math.min(0.36, trackTier * 0.02 + stageStep * 0.026 + (dailyMod === 'turbo' ? 0.08 : 0));
    const isTurbo = sec && sec.mode === 'turbo';
    const pxPerBeat = (isTurbo ? 136 : 122) * scrollMult;
    const platWidthScale = Math.max(0.64, Number((1 - Math.min(0.36, trackTier * 0.02 + stageStep * 0.024)).toFixed(3)));
    const hurdleSpeed = Math.round(196 * (1 + Math.min(0.54, trackTier * 0.03 + stageStep * 0.035 + (dailyMod === 'turbo' ? 0.08 : 0))));
    const gravScale = Math.pow(tempoRate, 0.8);
    const jumpScale = Math.pow(tempoRate, 0.4);
    const scoreMult = Number((1 + trackTier * 0.15 + stageStep * 0.12 + (isDailyChallengeRun ? 0.25 : 0)).toFixed(2));
    const hypeDrainPerMiss = Math.min(30, 13 + trackTier + Math.floor(stageStep * 1.1) + (dailyMod === 'survival' ? 4 : 0));
    const passiveHypeDrain = stageStep === 0
      ? Number((trackTier * 0.1).toFixed(2))
      : Number(Math.min(2.6, trackTier * 0.1 + stageStep * 0.16 + (dailyMod === 'survival' ? 0.3 : 0)).toFixed(2));
    const paceKind = (stageStep >= 4 || peakBonus > 0 || dailyMod === 'turbo') ? 'hard' : (stageStep >= 1 ? 'normal' : 'calm');

    let twistKind = 'none';
    if (sec && sec.mode !== 'intro' && sec.mode !== 'pan_up' && sec.mode !== 'outro') {
      if (dailyMod === 'twist' && sec.id !== 'intro' && sec.id !== 'pan_up' && sec.id !== 'outro') {
        const idxMod = secIdx % 4;
        twistKind = idxMod === 0 ? 'sway' : (idxMod === 1 ? 'tilt_shift' : (idxMod === 2 ? 'upside_down' : 'sideways'));
      } else if (lap === 1 && sec.id === 'tilt_luna') twistKind = 'none';
      else if (lap >= 2 && sec.id === 'tilt_luna') twistKind = 'upside_down';
      else if (lap >= 2 && sec.id === 'turbo_zara') twistKind = 'sideways_rev';
      else if (lap >= 2 && sec.id === 'v1_luna') twistKind = 'tilt_slight';
      else twistKind = sec.twist || 'none';
    }

    const isEn = I18n && I18n.getLang() === 'en';
    const twistLabels = {
      none: '',
      sideways: isEn ? '90° SIDE' : '90° YAN',
      sideways_rev: isEn ? '90° SIDE' : '90° YAN',
      upside_down: isEn ? '180° FLIP' : '180° TERS',
      tilt_shift: isEn ? 'TILT' : 'EĞİK',
      tilt_slight: isEn ? 'TILT' : 'EĞİK',
      sway: isEn ? 'WAVE' : 'DALGA',
      sway_fast: isEn ? 'WAVE' : 'DALGA',
    };

    return {
      stage,
      tempoRate,
      pxPerBeat,
      platWidthScale,
      hurdleSpeed,
      gravScale,
      jumpScale,
      scoreMult,
      hypeDrainPerMiss,
      passiveHypeDrain,
      paceKind,
      twistKind,
      twistLabel: twistLabels[twistKind] || '',
    };
  }

  function computeTargetCameraTransform(sec, diff, beat) {
    if (!cameraFxEnabled || !sec || diff.twistKind === 'none') {
      return { angle: 0, scale: 1, focusX: W / 2, focusY: H / 2 };
    }
    switch (diff.twistKind) {
      case 'sway':
        return { angle: Math.sin(beat * Math.PI * 0.25) * (lap > 1 ? 18 : 13), scale: 1.12, focusX: W / 2, focusY: H / 2 };
      case 'sway_fast':
        return { angle: Math.sin(beat * Math.PI * 0.35) * (lap > 1 ? 16 : 11), scale: 1.10, focusX: W / 2, focusY: H / 2 };
      case 'tilt_slight':
        return { angle: Math.sin(beat * Math.PI * 0.2) * 14, scale: 1.10, focusX: W / 2, focusY: H / 2 };
      case 'tilt_shift': {
        const midBeat = (sec.startBeat + sec.endBeat) * 0.5;
        return { angle: beat < midBeat ? 28 : -28, scale: 1.22, focusX: W / 2, focusY: H / 2 };
      }
      case 'sideways': {
        const fx = Math.max(210, Math.min(320, (Number.isFinite(player.x) ? player.x : REF_X) + 45));
        return { angle: -90, scale: 0.72, focusX: fx, focusY: 185 };
      }
      case 'sideways_rev': {
        const fx = Math.max(210, Math.min(320, (Number.isFinite(player.x) ? player.x : REF_X) + 45));
        return { angle: 90, scale: 0.72, focusX: fx, focusY: 175 };
      }
      case 'upside_down':
        return { angle: 180, scale: 1.0, focusX: W / 2, focusY: H / 2 };
      default:
        return { angle: 0, scale: 1, focusX: W / 2, focusY: H / 2 };
    }
  }

  function startDailyChallenge() {
    if (window.__pbForceUpdateActive) return;
    const cfg = getDailyChallengeConfig();
    mpMode = 'solo';
    isDailyChallengeRun = true;
    activeDailyConfig = cfg;
    startingDailyNow = true;
    loadTrack(cfg.track);
    setModeUI(cfg.mod === 'survival' ? 'arcade' : 'rhythm');
    trackEvent('daily_challenge_start', `${cfg.trackId}_${cfg.mod}`);
    trackMission('daily_play', 1, 'add');
    startGame(getDefaultPlayBeat());
    startingDailyNow = false;
  }

  function startGame(startBeat = getDefaultPlayBeat(), countdownSec = 1.15) {
    if (window.__pbForceUpdateActive) return;
    if (!startingDailyNow) {
      if (isDailyChallengeRun) {
        isDailyChallengeRun = false;
        activeDailyConfig = null;
        loadTrack(Tracks.getTrackById(store.getSelectedTrackId()));
      }
    }
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    if (state === 'playing' || state === 'paused') {
      bankCurrentRunIfNeeded();
    }
    if (typeof audio.ensureContext === 'function') audio.ensureContext();
    audio.stop();
    resetRun(startBeat);
    const lbKey = isDailyChallengeRun && activeDailyConfig
      ? `daily:${activeDailyConfig.dateKey}`
      : (Tracks.TRACKS.some((t) => t.id === activeTrack.id) ? activeTrack.id : null);
    if (lbKey) void prefetchLeaderboardForRun(lbKey);
    // Activate toggled pre-run power-up boosters (only in manual play modes)
    runBoosters.shield = 0;
    runBoosters.magnet = false;
    runBoosters.double = false;
    if (gameMode !== 'autoplay') {
      if (selectedBoosters.shield && store.consumeBooster('shield')) {
        runBoosters.shield = 3;
        selectedBoosters.shield = false;
      }
      if (selectedBoosters.magnet && store.consumeBooster('magnet')) {
        runBoosters.magnet = true;
        selectedBoosters.magnet = false;
      }
      if (selectedBoosters.double && store.consumeBooster('double')) {
        runBoosters.double = true;
        selectedBoosters.double = false;
      }
      if (player.member === 'NOVA') {
        runBoosters.shield = Math.min(5, (runBoosters.shield || 0) + 1);
      }
    }
    const startCity = getActiveWorldStage();
    if (gameMode !== 'autoplay') {
      if (startCity === 'stage-istanbul') awardTrophy('city_istanbul');
      else if (startCity === 'stage-miami') awardTrophy('city_miami');
      else if (startCity === 'stage-cairo') awardTrophy('city_cairo');
    }
    renderWalletUI();
    startOverlay.hidden = true;
    if (pauseOverlay) pauseOverlay.hidden = true;
    if (btnMenu) btnMenu.disabled = false;
    const startSec = startBeat === 0 ? 0 : Math.max(0, BEAT_OFFSET + startBeat * BEAT_SEC);
    if (startBeat !== 0 && countdownSec > 0) {
      pendingStartSec = startSec;
      countdownTimer = countdownSec;
      countdownStepDur = Math.max(0.35, countdownSec / 3);
      countdownLastDigit = 4;
      state = 'countdown';
      btnPause.disabled = true;
      btnPause.textContent = I18n.t('btnPause');
      lastFrameMs = performance.now();
    } else {
      state = 'playing';
      btnPause.disabled = false;
      btnPause.textContent = I18n.t('btnPause');
      audio.setManualMode(gameMode !== 'autoplay');
      audio.start(startSec);
      lastFrameMs = performance.now();
      window.PBPortal?.gameplayStart?.();
    }
    announce(`${activeTrack.title} başladı!`);
    trackEvent('game_start', activeTrack.id);
  }

  function updatePauseOverlayUI() {
    if (!pauseOverlay) return;
    pauseOverlay.hidden = state !== 'paused';
    const isEn = I18n && I18n.getLang() === 'en';
    if (pauseKicker) pauseKicker.textContent = activeTrack.title.split(' (')[0];
    if (pauseMeta) {
      const rateStr = Number(runBoosters.speedRate || 1).toFixed(2);
      pauseMeta.textContent = isEn
        ? `LAP ${lap} · STAGE ${stageNum} · ${rateStr}x`
        : `TUR ${lap} · BÖLÜM ${stageNum} · ${rateStr}x`;
    }
  }

  let closingResultsForMenu = false;

  function returnToMenu() {
    if (state === 'playing' || state === 'paused') {
      bankCurrentRunIfNeeded();
      renderWalletUI();
    }
    if (resultsDialog && resultsDialog.open) {
      closingResultsForMenu = true;
      resultsDialog.close('menu');
      closingResultsForMenu = false;
    }
    hideReviveOverlay();
    hideStageClearOverlay();
    bouncingBalls = [];
    bossProjectiles = [];
    activeBoss = null;
    bossArenaActive = false;
    bossArenaEndOfLap = false;
    cameraLiftY = 0;
    playerFloor = 1;
    if (audio.setLooping) audio.setLooping(false);
    if (isDailyChallengeRun) {
      isDailyChallengeRun = false;
      activeDailyConfig = null;
      loadTrack(Tracks.getTrackById(store.getSelectedTrackId()));
    }
    if (previewRunActive) {
      previewRunActive = false;
      previewRunRemaining = 0;
      const restoreId = previewPrevTrackId || store.getSelectedTrackId();
      previewPrevTrackId = null;
      loadTrack(Tracks.getTrackById(restoreId));
    }
    audio.stop();
    keys.left = false;
    keys.right = false;
    keys.down = false;
    player.ducking = false;
    keys2.left = false;
    keys2.right = false;
    if (btnBossFire) btnBossFire.hidden = true;
    countdownTimer = 0;
    state = 'menu';
    window.PBPortal?.gameplayStop?.();
    if (pauseOverlay) pauseOverlay.hidden = true;
    btnPause.disabled = true;
    btnPause.textContent = I18n.t('btnPause');
    if (btnMenu) btnMenu.disabled = true;
    startOverlay.hidden = false;
    renderWalletUI();
    announce(I18n && I18n.getLang() === 'en' ? 'Returned to main menu.' : 'Ana menüye dönüldü.');
  }

  function togglePause() {
    if (state === 'playing') {
      keys.left = false;
      keys.right = false;
      keys.down = false;
      player.ducking = false;
      if (btnBossFire) btnBossFire.hidden = true;
      keys2.left = false;
      keys2.right = false;
      state = 'paused';
      audio.pause();
      window.PBPortal?.gameplayStop?.();
      btnPause.textContent = I18n.t('btnResume');
      updatePauseOverlayUI();
      announce(I18n && I18n.getLang() === 'en' ? 'Game paused.' : 'Oyun duraklatıldı.');
    } else if (state === 'paused') {
      state = 'playing';
      lastFrameMs = performance.now();
      audio.resume();
      window.PBPortal?.gameplayStart?.();
      btnPause.textContent = I18n.t('btnPause');
      updatePauseOverlayUI();
      announce(I18n && I18n.getLang() === 'en' ? 'Game resumed.' : 'Oyun devam ediyor.');
    }
  }

  function takeDamage(reasonText) {
    if (invulnTimer > 0 || transitionGraceTimer > 0) return;

    // Active Fever Shield absorbs 1 hit during FEVER without losing combo or lives!
    const isEnDmg = I18n && I18n.getLang() === 'en';
    if (feverTimer > 0 && feverShield) {
      feverShield = false;
      invulnTimer = 0.75;
      audio.sfxSwap();
      triggerHaptic('slam');
      addFloatingText(isEnDmg ? '🔥 FEVER SHIELD!' : '🔥 FEVER KALKANI!', player.x, Math.min(player.y - 42, 215), '#ffd24c');
      spawnParticles(player.x, player.y - 16, 16, '#ffd24c');
      return;
    }

    // Active Shield Booster blocks up to 3 misses / laser hits without losing combo or lives!
    if (runBoosters.shield > 0) {
      runBoosters.shield--;
      invulnTimer = 0.7;
      audio.sfxSwap();
      triggerHaptic('slam');
      addFloatingText(isEnDmg ? `🛡️ SHIELD! (${runBoosters.shield})` : `🛡️ KALKAN! (${runBoosters.shield})`, player.x, Math.min(player.y - 40, 215), '#5ceeff');
      spawnParticles(player.x, player.y - 16, 14, '#5ceeff');
      return;
    }

    if (feverTimer > 0) feverHadMiss = true;
    missesTotal++;
    combo = 0;
    hurtFlash = 0.35;
    invulnTimer = gameMode === 'arcade' ? 1.3 : 0.52;
    audio.sfxMiss();
    triggerHaptic('damage');
    if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 8);
    addFloatingText(reasonText, player.x, Math.min(player.y - 36, 220), '#ff4466');
    spawnParticles(player.x, player.y - 12, 12, '#ff4466');

    if (gameMode === 'arcade') {
      lives--;
      if (lives <= 0) handlePlayer1Eliminated();
    } else if (gameMode === 'rhythm') {
      const missDrain = getDifficultyMetrics(getSectionAt(currentBeat)).hypeDrainPerMiss;
      hype = Math.max(0, hype - missDrain);
      if (hype <= 0) handlePlayer1Eliminated();
    }
  }

  function hideReviveOverlay() {
    reviveWaitingAd = false;
    if (reviveOverlay) reviveOverlay.hidden = true;
    if (btnRevivePoints) btnRevivePoints.hidden = true;
    if (reviveNoteText) {
      reviveNoteText.hidden = true;
      reviveNoteText.textContent = '';
    }
    if (btnReviveAd) btnReviveAd.disabled = false;
  }

  function buildReviveHookText() {
    const sInt = Math.floor(score);
    const pb = store.state && store.state.bestScores ? (store.state.bestScores[activeTrack.id] || 0) : 0;
    if (pb > 0 && sInt < pb && pb - sInt <= Math.max(1800, pb * 0.45)) {
      return I18n.t('reviveHookPB', formatNum(pb - sInt));
    }
    if (pb > 0 && sInt >= pb) {
      return I18n.t('reviveHookNewPB', formatNum(sInt));
    }
    if (cachedTrackLeaderboard.length > 0) {
      const ahead = cachedTrackLeaderboard
        .filter((e) => e && !e.isMe && e.score > sInt)
        .sort((a, b) => a.score - b.score)[0];
      if (ahead && ahead.score - sInt <= 4000) {
        return I18n.t('reviveHookRival', ahead.name, formatNum(ahead.score - sInt));
      }
    }
    return I18n.t('reviveHookStage', lap, stageNum);
  }

  function openReviveOverlay() {
    state = 'revive';
    audio.pause();
    window.PBPortal?.gameplayStop?.();
    keys.left = false;
    keys.right = false;
    reviveTimer = REVIVE_COUNTDOWN_MAX;
    reviveWaitingAd = false;
    if (btnPause) btnPause.disabled = true;
    keys.down = false;
    player.ducking = false;
    if (btnBossFire) btnBossFire.hidden = true;
    if (reviveHookText) reviveHookText.textContent = buildReviveHookText();
    if (btnReviveAd) {
      btnReviveAd.disabled = false;
      btnReviveAd.textContent = store.isAdFree() ? I18n.t('reviveVipBtn') : I18n.t('reviveWatchAd');
    }
    if (btnRevivePoints) {
      btnRevivePoints.hidden = true;
      btnRevivePoints.disabled = store.getPoints() < 250;
    }
    if (reviveNoteText) {
      reviveNoteText.hidden = true;
      reviveNoteText.textContent = '';
    }
    if (reviveTimerBar) reviveTimerBar.style.width = '100%';
    if (reviveCountdownText) reviveCountdownText.textContent = String(Math.ceil(reviveTimer));
    if (reviveOverlay) reviveOverlay.hidden = false;
  }

  function performRevive() {
    reviveUsedThisRun = true;
    hideReviveOverlay();
    p1Alive = true;
    if (gameMode === 'arcade') lives = Math.max(lives, 2);
    else hype = Math.max(hype, 75);
    invulnTimer = 2.6;
    transitionGraceTimer = 2.0;
    runBoosters.shield = Math.max(runBoosters.shield, 1);
    for (const gh of groundHazards) {
      if (gh.beat >= currentBeat - 0.5 && gh.beat <= currentBeat + 2.5) gh.cleared = true;
    }
    for (const sh of squadHurdles) {
      if (sh.beat >= currentBeat - 0.5 && sh.beat <= currentBeat + 2.5) sh.cleared = true;
    }
    if (audio.sfxRevive) audio.sfxRevive();
    triggerHaptic('fever');
    trackEvent('revive_used', isDailyChallengeRun ? 'daily' : activeTrack.id);
    pendingStartSec = Math.max(0, songTime);
    countdownTimer = 1.35;
    countdownStepDur = 0.45;
    countdownLastDigit = 4;
    state = 'countdown';
    lastFrameMs = performance.now();
    renderWalletUI();
  }

  function showReviveFallback() {
    reviveWaitingAd = false;
    if (btnReviveAd) btnReviveAd.disabled = false;
    if (btnRevivePoints) {
      btnRevivePoints.hidden = false;
      btnRevivePoints.disabled = store.getPoints() < 250;
    }
    if (reviveNoteText) {
      reviveNoteText.textContent = store.getPoints() >= 250
        ? I18n.t('reviveAdFallback')
        : I18n.t('reviveNoPoints');
      reviveNoteText.hidden = false;
    }
    if (reviveTimer < 3.0) reviveTimer = 3.0;
  }

  function skipReviveToResults() {
    hideReviveOverlay();
    finishGame(true);
  }

  function handlePlayer1Eliminated() {
    if (mpMode === 'local2p' && player2.alive) {
      p1Alive = false;
      activePopups.push({ text: `${local2pCfg.p1Name} ELENDİ!`, style: 'lyric', age: 0, dur: 1.0 });
      return;
    }
    p1Alive = false;
    if (mpMode === 'online' && mp.isConnected()) {
      mp.sendLocalState({
        x: player.x,
        y: player.y,
        grounded: player.grounded,
        member: player.member,
        skin: store.getEquippedSkin(),
        score,
        gold,
        lap,
        hype: 0,
        alive: false,
        name: getDisplayName(),
      });
    }
    if (mpMode === 'solo' && gameMode !== 'autoplay' && !reviveUsedThisRun && (score >= 1200 || stageNum >= 2 || lap >= 2)) {
      openReviveOverlay();
      return;
    }
    finishGame(true);
  }

  function finishGame(isGameOver = false) {
    if (resultsShown) return;
    resultsShown = true;
    hideReviveOverlay();
    state = 'ended';
    audio.pause();
    window.PBPortal?.gameplayStop?.();
    if (pauseOverlay) pauseOverlay.hidden = true;
    if (btnMenu) btnMenu.disabled = false;
    btnPause.disabled = true;

    const prevTrackBest = store.getBestScore ? store.getBestScore(activeTrack.id) : 0;
    const isPreviewEnd = previewRunActive;
    const previewTrackTitle = activeTrack.title.split(' (')[0];
    const previewUnlockCost = activeTrack.pricePoints || 0;
    const earnedPoints = isPreviewEnd ? 0 : bankCurrentRunIfNeeded(true);
    const total = hitsTotal + missesTotal;
    const acc = total > 0 ? Math.round((hitsTotal / total) * 100) : 100;
    let grade = 'C';
    if (lap >= 3 || (acc >= 90 && score >= 25000)) grade = 'S+';
    else if (lap >= 2 || acc >= 82) grade = 'S';
    else if (acc >= 70) grade = 'A';
    else if (acc >= 55) grade = 'B';

    const rateStr = Number(runBoosters.speedRate || 1).toFixed(2);
    let titleTxt = isPreviewEnd
      ? I18n.t('previewEndedTitle', previewTrackTitle)
      : (isGameOver
        ? `${I18n.t('resStageLabel', lap, stageNum, rateStr)} · ${gameMode === 'arcade' ? I18n.t('resLivesOut') : I18n.t('resHypeOut')}`
        : `${previewTrackTitle} (${I18n.getLang() === 'en' ? 'LAP' : 'TUR'} ${lap})`);
    if (mpMode === 'local2p') {
      const winner = score >= player2.score ? `${local2pCfg.p1Name} (${formatNum(score)})` : `${local2pCfg.p2Name} (${formatNum(player2.score)})`;
      titleTxt = I18n.t('resWinner', winner);
    } else if (mpMode === 'online' && mp.isConnected()) {
      const lb = mp.getLeaderboard();
      if (lb.length > 0) titleTxt = I18n.t('resLeader', `${lb[0].name} (${formatNum(lb[0].score)})`);
    }
    const finalScoreInt = Math.floor(score);
    let dailyBonusGranted = false;
    if (!runUsedAuto && !isPreviewEnd && isDailyChallengeRun && activeDailyConfig && store.recordDailyChallengeRun) {
      const dRes = store.recordDailyChallengeRun(activeDailyConfig.dateKey, finalScoreInt);
      dailyBonusGranted = Boolean(dRes && dRes.firstClearBonus);
    }
    let rookieInfo = null;
    if (!runUsedAuto && !isPreviewEnd && store.recordCompletedRun) {
      rookieInfo = store.recordCompletedRun();
    }
    if (!runUsedAuto && !isPreviewEnd && store.addWeeklyLeaguePoints && finalScoreInt > 0) {
      store.addWeeklyLeaguePoints(Math.round(finalScoreInt * 0.1));
    }
    let masteryInfo = null;
    let heroXpInfo = null;
    if (!runUsedAuto && !isPreviewEnd) {
      if (store.recordTrackMastery) {
        masteryInfo = store.recordTrackMastery(activeTrack.id, finalScoreInt, acc);
      }
      if (store.addCharacterXp) {
        const xpMult = (store.isWeeklyFeaturedTrack && store.isWeeklyFeaturedTrack(activeTrack.id)) ? 2 : 1;
        heroXpInfo = store.addCharacterXp(player.member, Math.round(finalScoreInt / 40) * xpMult);
      }
    }
    if (isPreviewEnd) {
      previewRunActive = false;
      previewRunRemaining = 0;
      const restoreId = previewPrevTrackId || store.getSelectedTrackId();
      previewPrevTrackId = null;
      loadTrack(Tracks.getTrackById(restoreId));
    }
    lastResultSummary = {
      score: finalScoreInt,
      grade,
      trackId: activeTrack.id,
      trackTitle: activeTrack.title.split(' (')[0],
    };
    if (btnResShare) btnResShare.textContent = I18n.t('btnResShare');

    document.getElementById('resultsTitle').textContent = titleTxt;
    document.getElementById('resGrade').textContent = isPreviewEnd ? '🎧' : grade;
    const nextLocked = Tracks.TRACKS.find((t) => !store.isUnlocked(t.id));
    let rewardMsg = '';
    if (isPreviewEnd) {
      rewardMsg = I18n.t('previewEndedDesc', formatNum(previewUnlockCost));
    } else if (runUsedAuto) {
      rewardMsg = I18n.t('autoRunNoWalletRewards');
    } else {
      if (dailyBonusGranted) {
        rewardMsg = `${I18n.t('dailyBonusAdded')} · `;
      }
      if (activeChallenge && finalScoreInt > activeChallenge.target) {
        rewardMsg += `${I18n.t('challengeWon', activeChallenge.from, formatNum(activeChallenge.target))} · `;
      }
      rewardMsg += I18n.t('resPointsAdded', formatNum(earnedPoints), store.isVip());
      if (nextLocked) {
        const left = Math.max(0, nextLocked.pricePoints - store.getPoints());
        const shortName = nextLocked.title.split(' (')[0];
        rewardMsg += left > 0
          ? I18n.t('resLeftForTrack', shortName, formatNum(left))
          : I18n.t('resReadyToUnlock', shortName);
      }
    }
    document.getElementById('resRewardBanner').textContent = rewardMsg;

    // "Bir Tur Daha" Hooks Box
    if (resOneMoreBox) {
      resOneMoreBox.replaceChildren();
      const lines = [];
      if (!isPreviewEnd && !runUsedAuto) {
        if (prevTrackBest > 0 && finalScoreInt > prevTrackBest) {
          lines.push({ cls: 'one-more-line--gold', txt: I18n.t('oneMoreNewRecord', formatNum(finalScoreInt - prevTrackBest)) });
        } else if (prevTrackBest > finalScoreInt) {
          lines.push({ cls: 'one-more-line--pink', txt: I18n.t('oneMoreRecordGap', formatNum(prevTrackBest - finalScoreInt)) });
        }
        if (nextLocked) {
          const left = Math.max(0, nextLocked.pricePoints - store.getPoints());
          const shortName = nextLocked.title.split(' (')[0];
          if (left > 0) {
            const runsEst = Math.max(1, Math.ceil(left / Math.max(500, earnedPoints)));
            lines.push({ cls: '', txt: I18n.t('oneMoreRunsToTrack', shortName, runsEst) });
          } else {
            lines.push({ cls: 'one-more-line--green', txt: I18n.t('oneMoreTrackReady', shortName) });
          }
        }
        if (masteryInfo) {
          lines.push({ cls: 'track-stars-row', txt: `${'★'.repeat(masteryInfo.stars)}${'☆'.repeat(3 - masteryInfo.stars)}` });
        }
        if (heroXpInfo && heroXpInfo.leveledUp) {
          lines.push({ cls: 'one-more-line--green', txt: I18n.t('heroLevelUp', player.member, heroXpInfo.level) });
        }
        if (activeGhostRace && activeGhostRace.trackId === activeTrack.id) {
          lines.push(finalScoreInt >= activeGhostRace.score
            ? { cls: 'one-more-line--green', txt: I18n.t('ghostWin', activeGhostRace.name) }
            : { cls: 'one-more-line--pink', txt: I18n.t('ghostLose', activeGhostRace.name, formatNum(activeGhostRace.score - finalScoreInt)) });
        }
      }
      for (const l of lines) {
        const div = document.createElement('div');
        if (l.cls) div.className = l.cls;
        div.textContent = l.txt;
        resOneMoreBox.appendChild(div);
      }
      resOneMoreBox.hidden = lines.length === 0;
    }

    // Ask nickname after first good score (replaces generic "Oyuncu")
    if (resNickPrompt) {
      const needsNick = !isPreviewEnd && !runUsedAuto && !store.getCurrentUser()
        && !(store.getNickname && store.getNickname()) && finalScoreInt >= 3000;
      resNickPrompt.hidden = !needsNick;
      if (needsNick && resNickInput) resNickInput.value = '';
    }

    // Show opt-in notification button if supported & not yet enabled
    if (btnResNotifyOptIn) {
      const canOffer = typeof Notification !== 'undefined' && Notification.permission !== 'denied'
        && !(store.isNotificationsEnabled && store.isNotificationsEnabled() && Notification.permission === 'granted');
      btnResNotifyOptIn.hidden = !canOffer || runUsedAuto || isPreviewEnd;
    }

    if (resRookieBanner) {
      if (rookieInfo && rookieInfo.rookieGiftGranted) {
        resRookieBanner.textContent = I18n.t('rookieUnlocked');
        resRookieBanner.hidden = false;
      } else if (rookieInfo && !rookieInfo.rookieGiftClaimed && rookieInfo.runsPlayed < 3) {
        resRookieBanner.textContent = I18n.t('rookieProgress', rookieInfo.runsPlayed);
        resRookieBanner.hidden = false;
      } else {
        resRookieBanner.hidden = true;
        resRookieBanner.textContent = '';
      }
    }

    if (resMissionsBox && store.getMissions) {
      const currentMissions = store.getMissions();
      resMissionsBox.replaceChildren();
      const head = document.createElement('div');
      head.className = 'res-missions-head';
      head.textContent = I18n.t('resMissionsHeading');
      resMissionsBox.appendChild(head);
      for (const m of currentMissions) {
        const row = document.createElement('div');
        row.className = 'res-mission-row' + (m.completed ? ' res-mission-row--done' : '');
        const txt = document.createElement('span');
        txt.textContent = I18n.t('missionDesc', m.type, formatNum(m.target));
        const st = document.createElement('span');
        st.className = 'res-mission-status';
        st.textContent = m.completed
          ? `${I18n.t('resMissionDone')} (${I18n.t('missionReward', m.rewardKind, formatNum(m.rewardAmount))})`
          : `${Math.min(m.progress, m.target)}/${m.target}`;
        row.append(txt, st);
        resMissionsBox.appendChild(row);
      }
      resMissionsBox.hidden = runUsedAuto;
      if (!runUsedAuto && store.rotateCompletedMissions) {
        store.rotateCompletedMissions();
      }
    }
    renderWalletUI();
    document.getElementById('resScore').textContent = String(Math.floor(score)).padStart(5, '0');
    document.getElementById('resGold').textContent = String(gold).padStart(3, '0');
    document.getElementById('resCombo').textContent = String(maxCombo);
    document.getElementById('resAcc').textContent = `${acc}%`;

    resultsAdClaimed = false;
    if (btnResWatchAd) {
      btnResWatchAd.hidden = runUsedAuto;
      btnResWatchAd.disabled = runUsedAuto;
      btnResWatchAd.textContent = store.isAdFree()
        ? I18n.t('resVipBonus')
        : I18n.t('resWatchAd');
    }

    if (!isGameOver) audio.sfxUnlock();
    announce(runUsedAuto ? rewardMsg : `Oyun bitti. ${earnedPoints} puan cüzdanına eklendi.`);
    trackEvent('game_finish', activeTrack.id);

    if (resRankBanner) {
      resRankBanner.hidden = true;
      resRankBanner.textContent = '';
    }
    const lbTargetTrack = (isDailyChallengeRun && activeDailyConfig)
      ? `daily:${activeDailyConfig.dateKey}`
      : activeTrack.id;
    const isOfficialTrack = isDailyChallengeRun || Tracks.TRACKS.some((t) => t.id === activeTrack.id);
    if (!isPreviewEnd && !runUsedAuto && isOfficialTrack && finalScoreInt > 0 && (location.protocol === 'http:' || location.protocol === 'https:')) {
      lastSubmittedRunPayload = {
        trackId: lbTargetTrack,
        playerKey: store.getLeaderboardPlayerKey(),
        playerName: getDisplayName(),
        score: finalScoreInt,
        lap,
        acc,
        grade,
        skin: store.getEquippedSkin(),
        auto: false,
      };
      submitScoreToLeaderboard(lastSubmittedRunPayload);
    }

    if (!resultsDialog.open) resultsDialog.showModal();
    if (!isPreviewEnd && !runUsedAuto && finalScoreInt >= 8000) {
      maybeRequestStoreReview('high_score');
    }
  }

  function maybeRequestStoreReview(reason) {
    try {
      const bridge = window.PBAndroidReview;
      if (!bridge || typeof bridge.requestReview !== 'function') return;
      const KEY = 'pb_review_prompted_v1';
      const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;
      const last = Number(localStorage.getItem(KEY) || 0);
      if (last > 0 && Date.now() - last < THIRTY_DAYS_MS) return;
      localStorage.setItem(KEY, String(Date.now()));
      bridge.requestReview();
      if (typeof trackEvent === 'function') trackEvent('review_prompt', reason);
    } catch {
      // Ignore unavailable review bridge / storage
    }
  }

  function announceAdUnavailable() {
    const message = I18n.t('rewardedAdUnavailable');
    if (shopDialog.open) showShopToast(message);
    else if (resultsDialog.open) document.getElementById('resRewardBanner').textContent = message;
    else showPaymentBanner(message);
  }

  btnWatchAd?.addEventListener('click', () => {
    if (state === 'playing') togglePause();
    ads.showRewardedAd({
      placement: 'wallet-bonus-points',
      onUnavailable: announceAdUnavailable,
      onReward: () => {
        store.grantRewardedPoints(350);
        trackEvent('ad_reward', 'wallet');
        showPaymentBanner(I18n.t('rewardedPointsAdded'));
        renderWalletUI();
      },
    });
  });

  if (btnResWatchAd) {
    btnResWatchAd.addEventListener('click', () => {
      if (runUsedAuto || resultsAdClaimed || !resultsDialog.open) return;
      const requestedRun = runNumber;
      ads.showRewardedAd({
        placement: 'run-results-bonus-points',
        allowAdFreeBonus: true,
        onUnavailable: announceAdUnavailable,
        onReward: () => {
          if (requestedRun !== runNumber || runUsedAuto || resultsAdClaimed) return;
          resultsAdClaimed = true;
          store.grantRewardedPoints(350);
          trackEvent('ad_reward', 'results');
          audio.sfxUnlock();
          btnResWatchAd.disabled = true;
          btnResWatchAd.textContent = I18n.t('resBonusClaimed');
          renderWalletUI();
        },
      });
    });
  }

  let activeChallenge = null;
  let lastResultSummary = null;

  function buildChallengeSharePayload() {
    const sum = lastResultSummary || {
      score: Math.floor(score),
      grade: 'A',
      trackId: activeTrack.id,
      trackTitle: activeTrack.title.split(' (')[0],
    };
    const isBundled = window.PB_ANDROID_PLAY ||
      window.location.hostname === 'app.play.biblox.com.tr' ||
      !window.location.origin ||
      !/^https?:/i.test(window.location.protocol);
    const origin = isBundled ? 'https://play.biblox.com.tr' : window.location.origin;
    const q = new URLSearchParams();
    q.set('challenge', String(Math.max(1, Math.min(99999999, Math.floor(sum.score || 0)))));
    q.set('from', String(getDisplayName() || 'Oyuncu').slice(0, 16));
    if (Tracks.TRACKS.some((t) => t.id === sum.trackId)) {
      q.set('track', sum.trackId);
    }
    const url = `${origin}/?${q.toString()}`;
    const text = I18n.t('shareChallengeText', sum.trackTitle, formatNum(sum.score), sum.grade);
    return { text, url };
  }

  function copyTextSafely(str) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(str).catch(() => {});
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = str;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    } catch {}
    return Promise.resolve();
  }

  function openWhatsAppShare(text) {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    if (window.PB_ANDROID_PLAY) {
      window.location.href = waUrl;
      return;
    }
    const pop = window.open(waUrl, '_blank', 'noopener,noreferrer');
    if (!pop) window.location.href = waUrl;
  }

  btnResShare?.addEventListener('click', async () => {
    trackEvent('share_click', 'native_or_copy');
    const { text, url } = buildChallengeSharePayload();
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'PIXEL BEAT JUMP', text, url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyTextSafely(`${text} ${url}`);
    if (btnResShare) {
      btnResShare.textContent = I18n.t('btnResShareCopied');
      setTimeout(() => {
        if (btnResShare) btnResShare.textContent = I18n.t('btnResShare');
      }, 2500);
    }
  });

  btnResWhatsapp?.addEventListener('click', () => {
    trackEvent('share_click', 'whatsapp');
    const { text, url } = buildChallengeSharePayload();
    void copyTextSafely(`${text} ${url}`);
    openWhatsAppShare(`${text} ${url}`);
  });

  // === 7-Day Daily Streak Modal ===
  function renderDailyModal() {
    if (!dailyRewardGrid) return;
    const lang = I18n.getLang();
    const st = store.getDailyStreakStatus();
    if (dailyStreakSub) {
      const baseText = I18n.t('dailyStreakText', st.streakCount);
      dailyStreakSub.innerHTML = st.usedFreeze
        ? `${baseText}<br><strong style="color:#3ce88b">${I18n.t('streakFreezeSaved')}</strong>`
        : baseText;
    }
    dailyRewardGrid.replaceChildren();
    for (const r of st.rewards) {
      const card = document.createElement('div');
      const isClaimed = st.claimedToday ? r.day <= st.nextDay : r.day < st.nextDay;
      const isToday = !st.claimedToday && r.day === st.nextDay;
      card.className = 'daily-card ' + (isClaimed ? 'daily-card--claimed' : (isToday ? 'daily-card--today' : 'daily-card--locked'));

      const dayEl = document.createElement('span');
      dayEl.className = 'daily-day';
      dayEl.textContent = I18n.t('dailyDayLabel', r.day);

      const iconEl = document.createElement('span');
      iconEl.className = 'daily-icon';
      iconEl.textContent = r.icon;

      const valEl = document.createElement('span');
      valEl.className = 'daily-val';
      valEl.textContent = lang === 'en' ? r.labelEn : r.labelTr;

      const tagEl = document.createElement('span');
      tagEl.className = 'daily-tag';
      tagEl.textContent = isClaimed ? I18n.t('dailyTagClaimed') : (isToday ? I18n.t('dailyTagToday') : I18n.t('dailyTagLocked'));

      card.append(dayEl, iconEl, valEl, tagEl);
      dailyRewardGrid.appendChild(card);
    }
    if (btnClaimDaily) {
      btnClaimDaily.disabled = st.claimedToday;
      btnClaimDaily.textContent = st.claimedToday ? I18n.t('dailyClaimedBtn') : I18n.t('dailyClaimBtn');
    }
  }

  btnDailyReward?.addEventListener('click', () => {
    if (state === 'playing') togglePause();
    renderDailyModal();
    if (dailyRewardDialog && !dailyRewardDialog.open) dailyRewardDialog.showModal();
  });

  btnClaimDaily?.addEventListener('click', () => {
    const res = store.claimDailyReward();
    if (!res.ok) return;
    audio.sfxUnlock();
    trackEvent('daily_claim', `day-${res.day}`);
    renderWalletUI();
    renderDailyModal();
    const label = I18n.getLang() === 'en' ? res.reward.labelEn : res.reward.labelTr;
    const toastMsg = I18n.t('dailyClaimToast', res.day, label);
    showPaymentBanner(res.usedFreeze ? `${I18n.t('streakFreezeSaved')} · ${toastMsg}` : toastMsg);
  });

  // === Global Weekly Top 20 Leaderboard ===
  let activeLbTrackId = 'starlight-hop';

  async function submitScoreToLeaderboard(payload) {
    try {
      const resp = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) return;
      const data = await resp.json();
      if (data && data.ok && data.rank && resRankBanner) {
        const periodLabel = data.period || data.week || '';
        if (data.rank === 1) {
          resRankBanner.textContent = I18n.t('lbRankChampion', periodLabel);
        } else if (data.nextRival && data.nextRival.name && Number.isFinite(data.nextRival.score)) {
          const gap = Math.max(1, data.nextRival.score - (data.bestScore || payload.score));
          resRankBanner.textContent = I18n.t('lbRankNextRival', data.rank, data.nextRival.rank || (data.rank - 1), data.nextRival.name, formatNum(gap));
        } else {
          resRankBanner.textContent = I18n.t('lbRankResult', data.rank, periodLabel);
        }
        resRankBanner.hidden = false;
      }
    } catch {}
  }

  function renderLeaderboardRows(entries) {
    if (!lbList) return;
    lbList.replaceChildren();
    if (!entries || entries.length === 0) {
      if (lbStatus) lbStatus.textContent = I18n.t('lbEmpty');
      return;
    }
    if (lbStatus) lbStatus.textContent = '';
    for (const entry of entries) {
      const li = document.createElement('li');
      const topCls = entry.rank <= 3 ? ` lb-row--top${entry.rank}` : '';
      const meCls = entry.isMe === true ? ' lb-row--me' : '';
      li.className = `lb-row${topCls}${meCls}`;

      const rankSpan = document.createElement('span');
      rankSpan.className = 'lb-rank';
      rankSpan.textContent = entry.rank === 1 ? '🥇' : (entry.rank === 2 ? '🥈' : (entry.rank === 3 ? '🥉' : `#${entry.rank}`));

      const nameSpan = document.createElement('span');
      nameSpan.className = 'lb-name';
      const skinIcon = entry.skin === 'skin-gold' ? '👑 ' : (entry.skin === 'skin-cyber' ? '⚡ ' : '');
      nameSpan.textContent = `${skinIcon}${entry.name}`;

      const metaSpan = document.createElement('span');
      metaSpan.className = 'lb-meta';
      metaSpan.textContent = `TUR ${entry.lap} · ${entry.acc}% · ${entry.grade}`;

      const scoreSpan = document.createElement('span');
      scoreSpan.className = 'lb-score';
      scoreSpan.textContent = formatNum(entry.score);

      li.append(rankSpan, nameSpan, metaSpan, scoreSpan);
      lbList.appendChild(li);
    }
  }

  async function loadLeaderboardTrack(trackId) {
    const isDaily = trackId === 'daily' || (typeof trackId === 'string' && trackId.startsWith('daily:'));
    const tabKey = isDaily ? 'daily' : (Tracks.TRACKS.some((t) => t.id === trackId) ? trackId : 'starlight-hop');
    const cleanTrack = isDaily ? `daily:${getUtcTodayKey()}` : tabKey;
    activeLbTrackId = tabKey;
    if (lbTrackTabs) {
      lbTrackTabs.querySelectorAll('.lb-tab').forEach((btn) => {
        btn.setAttribute('aria-selected', String(btn.dataset.track === tabKey));
      });
    }
    if (lbStatus) lbStatus.textContent = I18n.t('lbLoading');
    if (lbList) lbList.replaceChildren();
    try {
      const pKey = store.getLeaderboardPlayerKey ? store.getLeaderboardPlayerKey() : '';
      const resp = await fetch(`/api/leaderboard?track=${encodeURIComponent(cleanTrack)}&playerKey=${encodeURIComponent(pKey)}`, { cache: 'no-store' });
      if (!resp.ok) throw new Error('lb_failed');
      const data = await resp.json();
      if (leaderboardWeekBadge && (data.period || data.week)) {
        leaderboardWeekBadge.textContent = isDaily
          ? I18n.t('lbDayLabel', data.period || data.week)
          : I18n.t('lbWeekLabel', data.week);
      }
      renderLeaderboardRows(data.entries || []);
    } catch {
      if (lbStatus) lbStatus.textContent = I18n.t('lbError');
    }
  }

  function renderLeagueAndTrophies() {
    if (lbLeagueCard && store.getWeeklyLeagueStatus) {
      const wl = store.getWeeklyLeagueStatus();
      const lNames = (I18n && I18n.t('leagueNames')) || {};
      const tierName = lNames[wl.tier.id] || wl.tier.id.toUpperCase();
      lbLeagueCard.replaceChildren();
      const top = document.createElement('div');
      top.className = 'lb-league-top';
      const tierEl = document.createElement('span');
      tierEl.className = 'lb-league-tier';
      tierEl.textContent = `${wl.tier.icon} ${I18n.t('leagueTitle')}: ${tierName}`;
      const ptsEl = document.createElement('span');
      ptsEl.className = 'lb-league-pts';
      ptsEl.textContent = `${formatNum(wl.points)} ${I18n.t('walletPoints')}`;
      top.append(tierEl, ptsEl);
      const track = document.createElement('div');
      track.className = 'lb-league-track';
      const fill = document.createElement('div');
      fill.className = 'lb-league-fill';
      fill.style.inlineSize = `${wl.progressPct}%`;
      track.appendChild(fill);
      const gap = document.createElement('div');
      gap.className = 'lb-league-gap';
      gap.textContent = wl.nextTier
        ? I18n.t('leagueNextGap', wl.neededForNext, lNames[wl.nextTier.id] || wl.nextTier.id)
        : I18n.t('leagueMaxed');
      lbLeagueCard.append(top, track, gap);
    }
    if (lbTrophyShelf && store.getTrophyDefs && store.getTrophies) {
      const defs = store.getTrophyDefs();
      const unlocked = new Set(store.getTrophies());
      const tNames = (I18n && I18n.t('trophyNames')) || {};
      lbTrophyShelf.replaceChildren();
      const head = document.createElement('div');
      head.className = 'lb-trophy-title';
      head.textContent = `${I18n.t('trophyShelfTitle')} (${unlocked.size}/${defs.length})`;
      const grid = document.createElement('div');
      grid.className = 'lb-trophy-grid';
      for (const td of defs) {
        const badge = document.createElement('div');
        badge.className = 'lb-trophy-badge' + (unlocked.has(td.id) ? ' lb-trophy-badge--unlocked' : '');
        const ic = document.createElement('span');
        ic.textContent = td.icon;
        const lbl = document.createElement('span');
        lbl.textContent = tNames[td.id] || td.id;
        badge.append(ic, lbl);
        grid.appendChild(badge);
      }
      lbTrophyShelf.append(head, grid);
    }
  }

  function openLeaderboard(trackId) {
    if (state === 'playing') togglePause();
    const target = trackId === 'daily' || (typeof trackId === 'string' && trackId.startsWith('daily:'))
      ? 'daily'
      : (Tracks.TRACKS.some((t) => t.id === trackId) ? trackId : 'starlight-hop');
    renderLeagueAndTrophies();
    if (leaderboardDialog && !leaderboardDialog.open) leaderboardDialog.showModal();
    void loadLeaderboardTrack(target);
  }

  lbTrackTabs?.querySelectorAll('.lb-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      void loadLeaderboardTrack(btn.dataset.track);
    });
  });

  btnLeaderboard?.addEventListener('click', () => openLeaderboard(activeTrack.id));
  btnResLeaderboard?.addEventListener('click', () => {
    if (resultsDialog.open) resultsDialog.close('leaderboard');
    else openLeaderboard(activeTrack.id);
  });

  function takeoverFromAutoPlay() {
    if (gameMode !== 'autoplay') return;
    setModeUI('rhythm');
    addFloatingText('SEN KONTROLDESİN!', player.x, Math.max(90, player.y - 46), '#ffffff');
    announce('Manuel kontrol aktif!');
  }

  function triggerJumpPress() {
    if (window.__pbForceUpdateActive) return;
    if (state === 'menu') {
      startGame(getDefaultPlayBeat());
      return;
    }
    if (state !== 'playing') return;

    takeoverFromAutoPlay();

    const sec = getSectionAt(currentBeat);
    if (sec.mode === 'intro') {
      startGame(getDefaultPlayBeat());
      return;
    }

    if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
      executeSquadJump();
      return;
    }

    player.jumpHeld = true;
    player.jumpBuffer = JUMP_BUF_MAX;
  }

  function triggerJumpRelease() {
    player.jumpHeld = false;
    if (player.vy < -220) player.vy *= 0.62;
    if (player.squadJumpVy < -220) player.squadJumpVy *= 0.65;
  }

  function triggerFastDrop() {
    if (state !== 'playing') return;
    takeoverFromAutoPlay();
    const sec = getSectionAt(currentBeat);
    if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
      if (player.squadJumpY < 0) player.squadJumpVy = Math.max(player.squadJumpVy, 720);
      return;
    }
    if (!player.grounded) {
      if (player.y < SIDEWALK_Y - 35) player.slamming = true;
      player.vy = Math.max(player.vy, FAST_DROP_VEL);
      spawnParticles(player.x, player.y - 8, 6, activeTrack.accentBright);
    } else if (player.onPlatform) {
      player.y += 10;
      player.grounded = false;
      player.onPlatform = false;
      player.vy = 280;
    }
  }

  function executeJump(isDouble = false) {
    const diff = getDifficultyMetrics(getSectionAt(currentBeat));
    player.vy = (isDouble ? DOUBLE_JUMP_VEL : JUMP_VEL) * diff.jumpScale;
    player.grounded = false;
    player.onPlatform = false;
    player.coyote = 0;
    player.jumpBuffer = 0;
    player.jumpsLeft = isDouble ? Math.max(0, player.jumpsLeft - 1) : (getMaxJumps(player.member) - 1);
    player.squash = 0.25;
    audio.sfxJump(isDouble);
    spawnParticles(player.x, player.y, isDouble ? 12 : 7, isDouble ? '#ffffff' : activeTrack.accent);
  }

  function executeSquadJump() {
    const isGround = player.squadJumpY >= -2;
    if (!isGround && player.squadJumpsLeft <= 0) return;
    const isDouble = !isGround;
    const diff = getDifficultyMetrics(getSectionAt(currentBeat));
    player.squadJumpVy = (isDouble ? -455 : -540) * diff.jumpScale;
    player.squadJumpsLeft = isDouble ? Math.max(0, player.squadJumpsLeft - 1) : (getMaxJumps(player.member) - 1);
    audio.sfxJump(isDouble);
    const baseY = getSectionAt(currentBeat).mode === 'rooftop' ? SKYBRIDGE_Y : ROAD_RUN_Y;
    spawnParticles(player.x + 60, baseY + player.squadJumpY, 12, isDouble ? '#ffffff' : activeTrack.accent);
  }

  function spawnParticles(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 45 + Math.random() * 145;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd - 40,
        vy: Math.sin(ang) * spd - 45,
        life: 0.28 + Math.random() * 0.28,
        maxLife: 0.56,
        size: Math.random() > 0.5 ? 4 : 2,
        color,
      });
    }
  }

  function spawnNoteBurst(x, y, isPerfect) {
    const syms = ['♪', '♫'];
    const count = isPerfect ? 3 : 1;
    for (let i = 0; i < count; i++) {
      noteParticles.push({
        x: x + (Math.random() * 24 - 12),
        y: y - 14 - i * 6,
        vx: (Math.random() * 50 - 25) - 18,
        vy: -65 - Math.random() * 45,
        life: 0.72,
        maxLife: 0.72,
        symbol: syms[i % syms.length],
        color: isPerfect ? '#ffffff' : activeTrack.accentBright,
      });
    }
  }

  function addFloatingText(text, x, y, color) {
    if (floatingTexts.length >= 5) floatingTexts.shift();
    floatingTexts.push({
      text,
      x,
      y,
      vy: -55,
      life: 0.7,
      maxLife: 0.7,
      color: color || activeTrack.accent,
    });
  }

  function runAutoPlayAI(sec, diff) {
    player.x += (REF_X - player.x) * 0.1;

    if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
      const squadLeadX = 330;
      for (const sh of squadHurdles) {
        if (sh.cleared || sh.hit) continue;
        const hx = squadLeadX + (sh.beat - currentBeat) * diff.hurdleSpeed;
        if (hx > squadLeadX + 12 && hx < squadLeadX + 68) {
          if (sh.aerial) {
            if (player.squadJumpY < -14) player.squadJumpVy = Math.max(player.squadJumpVy, 720);
            break;
          }
          if (player.squadJumpY >= -2) {
            executeSquadJump();
            break;
          }
        }
      }
      return;
    }

    if (sec.mode !== 'platform' && sec.mode !== 'turbo' && sec.mode !== 'tilt') return;
    if (player.grounded && !player.onPlatform) {
      for (const gh of groundHazards) {
        if (gh.cleared || gh.hit) continue;
        const gx = REF_X + (gh.beat - currentBeat) * diff.pxPerBeat;
        const distGh = gx - player.x;
        if (distGh > 8 && distGh < 62) {
          executeJump(false);
          return;
        }
      }
    }
    const nextPlat = platforms.find((p) => !p.hit && p.beat + p.dur > currentBeat - 0.1);
    if (!nextPlat) return;

    const x1 = REF_X + (nextPlat.beat - currentBeat) * diff.pxPerBeat;
    const dist = x1 - player.x;
    const heightDiff = player.y - nextPlat.y;

    if (player.grounded && dist > -10 && dist < 82) {
      if (heightDiff > 10 || dist < 44) executeJump(false);
    } else if (!player.grounded && player.jumpsLeft > 0 && player.vy > -40 && heightDiff > 24 && dist < 56) {
      executeJump(true);
    } else if (!player.grounded && heightDiff < -35 && dist < 32 && player.vy < 320) {
      player.vy = 480;
    }
  }

  // --- Update Loop ---
  function update(dt) {
    animClock += dt;

    if (state === 'countdown') {
      countdownTimer -= dt;
      const digit = Math.ceil(countdownTimer / countdownStepDur);
      if (digit >= 1 && digit < countdownLastDigit) {
        countdownLastDigit = digit;
        if (audio.sfxCountdown) audio.sfxCountdown(digit);
      }
      if (countdownTimer <= 0) {
        countdownTimer = 0;
        state = 'playing';
        btnPause.disabled = false;
        btnPause.textContent = I18n.t('btnPause');
        if (audio.sfxCountdown) audio.sfxCountdown(0);
        audio.setManualMode(gameMode !== 'autoplay');
        audio.start(pendingStartSec);
        lastFrameMs = performance.now();
        window.PBPortal?.gameplayStart?.();
        const isEn = I18n && I18n.getLang() === 'en';
        activePopups.push({ text: isEn ? 'GO!' : 'BAŞLA!', style: 'corner', color: '#3ce88b', age: 0, dur: 0.85 });
      }
      return;
    }

    if (state === 'revive') {
      if (!reviveWaitingAd) {
        reviveTimer -= dt;
        const pct = Math.max(0, Math.min(100, (reviveTimer / REVIVE_COUNTDOWN_MAX) * 100));
        if (reviveTimerBar) reviveTimerBar.style.width = `${pct}%`;
        if (reviveCountdownText) reviveCountdownText.textContent = String(Math.max(0, Math.ceil(reviveTimer)));
        if (reviveTimer <= 0) {
          skipReviveToResults();
        }
      }
      return;
    }

    if (state !== 'playing') {
      if (btnBossFire) btnBossFire.hidden = true;
      scrollX += dt * 45;
      return;
    }
    if (bossFireCooldown > 0) bossFireCooldown = Math.max(0, bossFireCooldown - dt);
    const bossLive = Boolean(activeBoss && !activeBoss.retreating && activeBoss.hp > 0);
    if (btnBossFire) {
      btnBossFire.hidden = !bossLive;
      if (bossLive) btnBossFire.textContent = I18n.t('bossFireBtn', noteAmmo);
    }

    if (feverTimer > 0) {
      feverTimer = Math.max(0, feverTimer - dt);
      if (feverTimer === 0) {
        feverCharge = 0;
        feverShield = false;
        if (!feverHadMiss && gameMode !== 'autoplay') {
          score += 500;
          const isEn = I18n && I18n.getLang() === 'en';
          addFloatingText(isEn ? '🔥 FEVER BONUS +500!' : '🔥 FEVER BONUSU +500!', player.x, Math.min(player.y - 44, 180), '#ffd24c');
          spawnParticles(player.x, player.y - 16, 18, '#ffd24c');
        }
      }
    }
    if (tempMagnetTimer > 0) tempMagnetTimer = Math.max(0, tempMagnetTimer - dt);
    runBoosters.feverCharge = Math.round(feverCharge);
    runBoosters.feverActive = feverTimer > 0;
    runBoosters.feverRatio = feverTimer > 0 ? (feverTimer / FEVER_DURATION) : 0;
    runBoosters.tempMagnet = tempMagnetTimer > 0;
    runBoosters.dailyBadge = isDailyChallengeRun ? I18n.t('dailyBadgeShort') : '';
    runBoosters.bossArena = bossArenaActive;
    runBoosters.floor = playerFloor;
    runBoosters.lang = I18n ? I18n.getLang() : 'tr';

    if (bossArenaActive) {
      updateBossArena(dt);
      return;
    }

    runElapsed += dt;
    songTime = audio.tick();
    currentBeat = (songTime - BEAT_OFFSET) / BEAT_SEC;

    if (previewRunActive) {
      previewRunRemaining = Math.max(0, previewRunRemaining - dt);
      if (previewRunRemaining <= 0) {
        finishGame(false);
        return;
      }
    } else if (!bossArenaActive) {
      ghostSampleTimer += dt;
      if (ghostSampleTimer >= 0.4 && ghostRecordedSamples.length < 240) {
        ghostSampleTimer = 0;
        ghostRecordedSamples.push(Math.max(0, Math.min(255, Math.round(player.y))));
      }
    }

    const pct = Math.max(0, Math.min(100, (songTime / activeChart.duration) * 100));
    progressFill.style.inlineSize = `${pct}%`;
    progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeCurrentEl.textContent = formatTime(songTime);

    // Endless Mode: seamlessly loop to next lap with faster speed & higher score multiplier until player dies!
    const outroSec = activeChart.sections.find((s) => s.mode === 'outro');
    const lapEndSec = outroSec
      ? Math.min(activeChart.duration - 0.5, BEAT_OFFSET + outroSec.startBeat * BEAT_SEC + 1.5)
      : (activeChart.duration - 0.5);
    if (songTime >= lapEndSec) {
      if (!lapEndBossFought && gameMode !== 'autoplay') {
        enterBossArena(getSectionAt(currentBeat), true);
        return;
      }
      advanceToNextLap();
      return;
    }

    const sec = getSectionAt(currentBeat);
    const diff = getDifficultyMetrics(sec);
    const pxPerBeat = diff.pxPerBeat;
    stageNum = diff.stage;
    runBoosters.stage = diff.stage;
    runBoosters.speedRate = diff.tempoRate;
    if (stageNum > lastSubmittedStageMission) {
      lastSubmittedStageMission = stageNum;
      trackMission('stage_reach', stageNum, 'max');
    }

    if (sec.id !== currentSectionId) {
      const prevId = currentSectionId;
      currentSectionId = sec.id;
      audio.setPlaybackRate(diff.tempoRate);
      const prevTwist = activeTwistKind;
      activeTwistKind = diff.twistKind;
      runBoosters.twistLabel = cameraFxEnabled ? diff.twistLabel : '';

      const isEn = I18n && I18n.getLang() === 'en';
      const rotatedTwists = ['sideways', 'sideways_rev', 'upside_down', 'tilt_shift'];
      if (cameraFxEnabled && rotatedTwists.includes(diff.twistKind)) {
        transitionGraceTimer = 1.15;
        const twistPopupText = diff.twistKind === 'upside_down'
          ? (isEn ? '180° UPSIDE DOWN!' : '180° TERS DÜNYA!')
          : (diff.twistKind === 'tilt_shift'
            ? (isEn ? 'TILT WORLD!' : 'EĞİK DÜNYA!')
            : (isEn ? '90° WORLD SPIN!' : 'DÜNYA YAN DÖNDÜ!'));
        activePopups.push({ text: twistPopupText, style: 'corner', color: '#ff3ea8', age: 0, dur: 1.5 });
        audio.sfxSwap();
        shakeMag = Math.max(shakeMag, 6);
      } else if (cameraFxEnabled && prevId !== '' && rotatedTwists.includes(prevTwist)) {
        transitionGraceTimer = Math.max(transitionGraceTimer, 0.85);
      }
      if (cameraFxEnabled && prevId !== '' && (diff.twistKind === 'sway' || diff.twistKind === 'sway_fast')) {
        activePopups.push({
          text: isEn ? 'WAVE WORLD!' : 'DALGALI DÜNYA!',
          style: 'corner',
          color: '#ffd24c',
          age: 0,
          dur: 1.5,
        });
      }

      if (prevId !== '' && sec.mode !== 'intro' && sec.mode !== 'pan_up' && sec.mode !== 'outro' && diff.stage > 1) {
        const paceSuffix = diff.paceKind === 'calm'
          ? (isEn ? ' · CHILL' : ' · RAHAT')
          : (diff.paceKind === 'hard' ? ' ⚡' : '');
        const toastColor = diff.paceKind === 'calm'
          ? '#3ce88b'
          : (diff.paceKind === 'hard' ? '#ff6ec7' : '#5ceeff');
        activePopups.push({
          text: (isEn ? `STAGE ${diff.stage} · ${diff.tempoRate.toFixed(2)}x` : `BÖLÜM ${diff.stage} · ${diff.tempoRate.toFixed(2)}x`) + paceSuffix,
          style: 'corner',
          color: toastColor,
          age: 0,
          dur: 1.5,
        });
        if (cameraFxEnabled) {
          if (diff.paceKind === 'hard') shakeMag = Math.max(shakeMag, 4.0);
          else if (diff.paceKind === 'normal') shakeMag = Math.max(shakeMag, 2.0);
        }
      }
      if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
        player.squadJumpY = 0;
        player.squadJumpVy = 0;
        player.squadJumpsLeft = getMaxJumps(player.member);
      }
      if (sec.lasers) {
        for (let i = 0; i < 4; i++) {
          lasers.push({
            x: 80 + i * 155 + (Math.random() * 40 - 20),
            w: i % 2 === 0 ? 5 : 3,
            accent: i % 2 === 0,
            life: 0.5,
            maxLife: 0.5,
          });
        }
      }
      if (sec.id === 'chorus2' && gameMode !== 'autoplay') {
        enterBossArena(sec, false);
        return;
      }
    }

    for (const pop of activeChart.popups) {
      const key = pop.beat + pop.text;
      if (!triggeredPopups.has(key) && currentBeat >= pop.beat && currentBeat < pop.beat + 1.5) {
        triggeredPopups.add(key);
        activePopups.push({
          text: pop.text,
          style: pop.style,
          age: 0,
          dur: pop.style === 'count' ? 0.42 : (pop.style === 'jump' ? 0.65 : 0.9),
        });
        if (pop.style === 'jump' && cameraFxEnabled) shakeMag = Math.max(shakeMag, 6);
      }
    }

    const camTarget = computeTargetCameraTransform(sec, diff, currentBeat);
    const camRate = Math.min(1, dt * 5.2);
    worldAngle += (camTarget.angle - worldAngle) * camRate;
    worldScale += (camTarget.scale - worldScale) * camRate;
    worldFocusX += (camTarget.focusX - worldFocusX) * camRate;
    worldFocusY += (camTarget.focusY - worldFocusY) * camRate;
    currentTiltDeg = worldAngle;
    const targetTurbo = sec.mode === 'turbo' ? 1 : 0;
    currentTurbo += (targetTurbo - currentTurbo) * Math.min(1, dt * 8);
    shakeMag = Math.max(0, shakeMag - dt * 24);
    player.swapFlash = Math.max(0, player.swapFlash - dt * 3.5);
    player.squash *= Math.pow(0.001, dt);
    invulnTimer = Math.max(0, invulnTimer - dt);
    transitionGraceTimer = Math.max(0, transitionGraceTimer - dt);
    hurtFlash = Math.max(0, hurtFlash - dt);

    scrollX += (pxPerBeat / BEAT_SEC) * dt * (sec.mode === 'intro' ? 0.55 : 1.0);

    const wholeBeat = Math.floor(currentBeat);
    if (wholeBeat > lastLaserBeat) {
      lastLaserBeat = wholeBeat;
      if (sec.lasers) {
        const count = sec.mode === 'squad' ? 4 : 2;
        for (let i = 0; i < count; i++) {
          lasers.push({
            x: 50 + Math.random() * (W - 100),
            w: Math.random() > 0.45 ? 5 : 3,
            accent: Math.random() > 0.35,
            life: 0.48,
            maxLife: 0.48,
          });
        }
      }
      if (sec.mode === 'rooftop') {
        for (let i = 0; i < 14; i++) {
          particles.push({
            x: Math.random() * W,
            y: Math.random() * 140,
            vx: -35 - Math.random() * 40,
            vy: 40 + Math.random() * 55,
            life: 1.4,
            maxLife: 1.4,
            size: Math.random() > 0.5 ? 3 : 2,
            color: i % 3 === 0 ? activeTrack.accent : '#ffffff',
          });
        }
      }
    }

    for (let i = lasers.length - 1; i >= 0; i--) {
      lasers[i].life -= dt;
      if (lasers[i].life <= 0) lasers.splice(i, 1);
    }

    const isGroundedNow = (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')
      ? player.squadJumpY >= -2
      : player.grounded;
    player.ducking = Boolean(keys.down && isGroundedNow && gameMode !== 'autoplay');

    const curCity = getActiveWorldStage();
    if (curCity !== lastWorldStage && sec.mode !== 'intro' && sec.mode !== 'pan_up' && sec.mode !== 'outro') {
      const hadPrev = lastWorldStage !== '';
      lastWorldStage = curCity;
      if (hadPrev && store.getEquippedStage() === 'stage-classic') {
        const cNames = I18n.t('cityNames') || {};
        activePopups.push({
          text: I18n.t('cityArrived', cNames[curCity] || curCity),
          style: 'corner',
          color: '#5ceeff',
          age: 0,
          dur: 1.9,
        });
      }
    }

    const crowdExcited = feverTimer > 0 || sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.lasers;
    for (const npc of npcs) {
      npc.x -= (npc.speed + (sec.mode === 'turbo' ? 140 : 65)) * dt;
      if (npc.x < -30) npc.x = W + 30 + Math.random() * 60;
      npc.phase += dt * (crowdExcited ? (Math.PI / BEAT_SEC) : 4.5);
    }

    if (gameMode === 'rhythm' && diff.passiveHypeDrain > 0 && sec.mode !== 'intro' && sec.mode !== 'pan_up' && sec.mode !== 'outro') {
      hype = Math.max(1, hype - diff.passiveHypeDrain * dt);
    }

    if (gameMode === 'autoplay') {
      runAutoPlayAI(sec, diff);
    } else {
      const rawDir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
      const moveDir = Math.abs(worldAngle) > 120 ? -rawDir : rawDir;
      if (moveDir !== 0) {
        player.x = Math.max(MIN_PLAYER_X, Math.min(MAX_PLAYER_X, player.x + moveDir * MOVE_SPEED * dt));
      }
    }

    for (const p of platforms) {
      if (p.moveAmp > 0) {
        p.y = Math.max(76, Math.min(SIDEWALK_Y - 22, p.baseY + Math.sin(currentBeat * Math.PI * p.moveSpeed + p.movePhase) * p.moveAmp));
      }
    }

    if (p1Alive) {
      if (!bossArenaActive && (sec.mode === 'platform' || sec.mode === 'turbo' || sec.mode === 'tilt')) {
        player.y = Math.min(SIDEWALK_Y, Math.max(36, Number.isFinite(player.y) ? player.y : SIDEWALK_Y));
        updatePlatformerPhysics(dt, diff);
      } else if (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop') {
        updateSquadHurdleMode(dt, sec, diff);
      } else if (sec.mode === 'pan_up') {
        const panP = Math.max(0, Math.min(1, (currentBeat - sec.startBeat) / Math.max(1, sec.endBeat - sec.startBeat)));
        player.y = Math.round(SIDEWALK_Y - panP * 85 - Math.abs(Math.sin(animClock * 8)) * 10);
        player.vy = 0;
        player.grounded = false;
      }
    }

    // Local Player 2 Independent Physics
    if (mpMode === 'local2p' && player2.alive) {
      updatePlayer2(dt, sec, diff);
    }

    // Broadcast Local State to Online Room Friends (~20 Hz)
    if (mpMode === 'online' && mp.isConnected()) {
      const isSq = sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop';
      const bY = sec.mode === 'rooftop' ? SKYBRIDGE_Y : ROAD_RUN_Y;
      mp.sendLocalState({
        x: Math.round(player.x),
        y: Math.round(isSq ? bY + player.squadJumpY : player.y),
        grounded: isSq ? player.squadJumpY >= -2 : player.grounded,
        member: player.member,
        skin: store.getEquippedSkin(),
        score: Math.floor(score),
        gold,
        lap,
        hype: Math.round(hype),
        bossDmg: myCoopBossDmg,
        alive: p1Alive,
        name: getDisplayName(),
      });
    }

    const equippedSkin = store.getEquippedSkin();
    if (equippedSkin === 'skin-cyber' && Math.random() < 0.65) {
      const rainbow = ['#ff3ea8', '#5ceeff', '#3ce88b', '#ffd24c', '#c678ff'];
      particles.push({
        x: player.x - 10,
        y: player.y - 14 + (Math.random() * 14 - 7),
        vx: -115 - Math.random() * 50,
        vy: Math.random() * 24 - 12,
        life: 0.34,
        maxLife: 0.34,
        size: 4,
        color: rainbow[Math.floor(animClock * 16) % rainbow.length],
      });
    } else if (equippedSkin === 'skin-gold' && Math.random() < 0.55) {
      particles.push({
        x: player.x - 8 + (Math.random() * 12 - 6),
        y: player.y - 26 + (Math.random() * 16 - 8),
        vx: -75 - Math.random() * 45,
        vy: -20 + Math.random() * 40,
        life: 0.42,
        maxLife: 0.42,
        size: Math.random() > 0.5 ? 4 : 2,
        color: Math.random() > 0.35 ? '#ffd24c' : '#fff7cc',
      });
    } else if (sec.mode === 'tilt' && Math.random() < 0.55) {
      particles.push({
        x: player.x - 10,
        y: player.y - 12 + (Math.random() * 14 - 7),
        vx: -110 - Math.random() * 60,
        vy: Math.random() * 26 - 13,
        life: 0.35,
        maxLife: 0.35,
        size: 3,
        color: Math.random() > 0.4 ? activeTrack.accent : '#ffffff',
      });
    }

    for (let i = activePopups.length - 1; i >= 0; i--) {
      activePopups[i].age += dt;
      if (activePopups[i].age >= activePopups[i].dur) activePopups.splice(i, 1);
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = noteParticles.length - 1; i >= 0; i--) {
      const np = noteParticles[i];
      np.x += np.vx * dt;
      np.y += np.vy * dt;
      np.life -= dt;
      if (np.life <= 0) noteParticles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
    if (combo >= 5 || feverTimer > 0) {
      trailAccum += dt;
      const step = feverTimer > 0 ? 0.025 : 0.04;
      if (trailAccum >= step) {
        trailAccum = 0;
        const tCol = combo >= 15 ? '#ffd24c' : (combo >= 10 ? '#ff3ea8' : '#5ceeff');
        playerTrail.push({ x: player.x, y: player.y, life: 0.28, maxLife: 0.28, color: tCol });
        if (playerTrail.length > 16) playerTrail.shift();
      }
    }
    for (let i = playerTrail.length - 1; i >= 0; i--) {
      playerTrail[i].life -= dt;
      if (playerTrail[i].life <= 0) playerTrail.splice(i, 1);
    }
    for (let i = slamRings.length - 1; i >= 0; i--) {
      slamRings[i].age += dt;
      if (slamRings[i].age >= slamRings[i].dur) slamRings.splice(i, 1);
    }
    updateBouncingBalls(dt, sec);
    updateBoss(dt, sec);
  }

  function updatePlatformerPhysics(dt, diff) {
    const pxPerBeat = diff.pxPerBeat;
    const prevY = player.y;

    if (player.grounded) player.coyote = COYOTE_MAX;
    else player.coyote = Math.max(0, player.coyote - dt);
    player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);

    if (player.jumpBuffer > 0) {
      if (player.coyote > 0) executeJump(false);
      else if (player.jumpsLeft > 0) executeJump(true);
    }

    const bpmScale = Math.max(0.88, Math.min(1.14, BPM / 145));
    player.vy += GRAVITY * bpmScale * diff.gravScale * dt;
    player.y += player.vy * dt;
    player.grounded = false;
    player.onPlatform = false;

    for (const p of platforms) {
      const x1 = REF_X + (p.beat - currentBeat) * pxPerBeat;
      const x2 = x1 + Math.max(28, p.dur * pxPerBeat * diff.platWidthScale);

      if (player.x + 11 >= x1 && player.x - 11 <= x2) {
        if (player.vy >= 0 && prevY <= p.y + 18 && player.y >= p.y - 4) {
          player.y = p.y;
          player.vy = 0;
          player.grounded = true;
          player.onPlatform = true;
          player.jumpsLeft = getMaxJumps(player.member);
          player.squash = -0.2;
          if (player.slamming) {
            player.slamming = false;
            slamRings.push({ x: player.x, y: p.y, age: 0, dur: 0.36 });
            score += 30;
            if (audio.sfxSlam) audio.sfxSlam();
            triggerHaptic('slam');
            if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 3.5);
            addFloatingText('SLAM! +30', player.x, p.y - 42, '#5ceeff');
            for (const c of coins) {
              if (c.collected) continue;
              const cx = REF_X + (c.beat - currentBeat) * pxPerBeat;
              if (Math.hypot(player.x - cx, (player.y - 16) - c.y) < 95) {
                c.collected = true;
                gold++;
                score += (runBoosters.double ? 500 : 250) * (feverTimer > 0 ? 3 : 1);
                addFeverCharge(4);
                trackMission('gold_total', 1, 'add');
                audio.sfxCoin();
                spawnParticles(cx, c.y, 8, activeTrack.accentBright);
              }
            }
          }

          if (!p.hit) {
            p.hit = true;
            p.hitTime = animClock;
            hitsTotal++;
            combo++;
            if (combo > maxCombo) maxCombo = combo;

            const playerBeat = currentBeat + (player.x - REF_X) / pxPerBeat;
            const isPerfect = Math.abs(playerBeat - p.beat) <= 0.34;
            const isComboMilestone = combo % 10 === 0;
            hype = Math.min(100, hype + (isPerfect ? 4.2 : 3.2) + (isComboMilestone ? 10 : 0));
            const feverMult = feverTimer > 0 ? 3 : 1;
            const floorBonus = playerFloor === 3 ? 1.5 : (playerFloor === 2 ? 1.25 : 1);
            const heroLvlMult = store.getCharacterLevelInfo ? (1 + store.getCharacterLevelInfo(player.member).scoreBonusPct / 100) : 1;
            const mult = (1 + Math.min(2.5, Math.floor(combo / 10) * 0.25)) * diff.scoreMult * (runBoosters.double ? 2 : 1) * feverMult * floorBonus * heroLvlMult;
            if (combo > stageMaxCombo) stageMaxCombo = combo;
            const pts = Math.round(((isPerfect ? 210 : 150) + p.tier * 25) * mult);
            score += pts;
            noteAmmo = Math.min(12, noteAmmo + (isPerfect ? 2 : 1));
            addFeverCharge(isPerfect ? 12 : 8);
            if (isPerfect) {
              triggerHaptic('perfect');
              trackMission('perfect_hits', 1, 'add');
            }
            if (activeBoss && !activeBoss.retreating && activeBoss.hp > 0) {
              firePlayerBoltAtBoss(isPerfect || feverTimer > 0 ? 2 : 1);
            }
            checkLiveMilestones();

            audio.playMusicalNote(p.midi, p.dur * BEAT_SEC, isPerfect);
            spawnParticles(player.x, p.y, isPerfect ? 12 : 7, activeTrack.accent);
            spawnNoteBurst(player.x, p.y, isPerfect);

            if (isComboMilestone) {
              addFloatingText(`${combo}x COMBO! +10 HYPE`, player.x, p.y - 38, '#ffffff');
            } else if (isPerfect && p.note) {
              addFloatingText(`PERFECT ${p.note} ♪`, player.x, p.y - 28, '#ffffff');
            } else {
              addFloatingText(p.note ? `${p.note} ♪ +${pts}` : `+${pts}`, player.x, p.y - 26, activeTrack.accentBright);
            }
          } else {
            score += dt * 160;
          }
          break;
        }
      }

      if (!p.hit && !p.missed && x2 < player.x - 22) {
        p.missed = true;
        audio.notifyNoteMiss();
        takeDamage(I18n && I18n.getLang() === 'en' ? 'NOTE MISSED!' : 'NOTA KAÇTI!');
        if (state !== 'playing') return;
      }
    }

    for (const sp of springPads) {
      if (sp.used) continue;
      const sx = REF_X + (sp.beat - currentBeat) * pxPerBeat;
      if (Math.abs(player.x - sx) < 20 && player.y >= SIDEWALK_Y - 14 && player.vy >= 0) {
        sp.used = true;
        player.y = SIDEWALK_Y - 12;
        player.vy = JUMP_VEL * 1.18;
        player.grounded = false;
        player.jumpsLeft = 1;
        audio.sfxJump(true);
        spawnParticles(sx, SIDEWALK_Y - 8, 14, activeTrack.accentHot);
        addFloatingText('BOUNCE!', sx, SIDEWALK_Y - 30, activeTrack.accent);
      }
    }

    // Elevator jump pads launch player smoothly up to 2nd Floor & Rooftop 3rd Floor!
    for (const ep of elevatorPads) {
      if (ep.used) continue;
      const ex = REF_X + (ep.beat - currentBeat) * pxPerBeat;
      if (Math.abs(player.x - ex) < 24 && Math.abs(player.y - ep.y) < 18 && player.vy >= 0) {
        ep.used = true;
        player.vy = JUMP_VEL * 1.38;
        player.grounded = false;
        player.onPlatform = false;
        player.jumpsLeft = getMaxJumps(player.member);
        if (audio.sfxPowerup) audio.sfxPowerup();
        triggerHaptic('pickup');
        spawnParticles(ex, ep.y - 6, 14, '#5ceeff');
        if (ep.targetFloor === 3 && gameMode !== 'autoplay') awardTrophy('rooftop_climber');
        addFloatingText(ep.targetFloor === 3 ? I18n.t('floor3Toast') : I18n.t('floor2Toast'), ex, ep.y - 34, '#ffd24c');
      }
    }

    // Solid one-way Upper City Skywalk / Rooftop Decks (2. Kat & Çatı Katı)
    let onAnyDeckFloor = 1;
    if (!keys.down) {
      for (const dk of upperDecks) {
        const dx1 = REF_X + (dk.beat - currentBeat) * pxPerBeat;
        const dx2 = dx1 + dk.dur * pxPerBeat;
        if (player.x + 11 >= dx1 && player.x - 11 <= dx2) {
          if (player.vy >= 0 && prevY <= dk.y + 16 && player.y >= dk.y - 4) {
            player.y = dk.y;
            player.vy = 0;
            player.grounded = true;
            player.onPlatform = true;
            player.jumpsLeft = getMaxJumps(player.member);
            onAnyDeckFloor = dk.floor;
            if (announcedFloor < dk.floor) {
              announcedFloor = dk.floor;
              if (dk.floor === 3 && gameMode !== 'autoplay') awardTrophy('rooftop_climber');
              addFloatingText(dk.floor === 3 ? I18n.t('floor3Toast') : I18n.t('floor2Toast'), player.x, dk.y - 30, '#ffd24c');
            }
            break;
          }
        }
      }
    }
    if (player.grounded && player.y >= SIDEWALK_Y - 2) {
      playerFloor = 1;
      announcedFloor = 1;
    } else if (onAnyDeckFloor >= 2) {
      playerFloor = onAnyDeckFloor;
    }
    if (player.y < 36) {
      player.y = 36;
      if (player.vy < 0) player.vy = 0;
    }
    const targetLift = player.y < 130 ? Math.min(48, Math.round((130 - player.y) * 0.5)) : (player.y < 172 ? 16 : 0);
    cameraLiftY += (targetLift - cameraLiftY) * Math.min(1, dt * 5);

    if (!player.grounded && player.y >= SIDEWALK_Y) {
      player.y = SIDEWALK_Y;
      player.vy = 0;
      player.grounded = true;
      player.onPlatform = false;
      player.jumpsLeft = getMaxJumps(player.member);
      if (player.slamming) {
        player.slamming = false;
        slamRings.push({ x: player.x, y: SIDEWALK_Y, age: 0, dur: 0.36 });
        if (audio.sfxSlam) audio.sfxSlam();
        triggerHaptic('slam');
        if (cameraFxEnabled) shakeMag = Math.max(shakeMag, 3.5);
        for (const c of coins) {
          if (c.collected) continue;
          const cx = REF_X + (c.beat - currentBeat) * pxPerBeat;
          if (Math.hypot(player.x - cx, (player.y - 16) - c.y) < 95) {
            c.collected = true;
            gold++;
            score += (runBoosters.double ? 500 : 250) * (feverTimer > 0 ? 3 : 1);
            addFeverCharge(4);
            trackMission('gold_total', 1, 'add');
            audio.sfxCoin();
            spawnParticles(cx, c.y, 8, activeTrack.accentBright);
          }
        }
      }
    }

    for (const gh of groundHazards) {
      if (gh.hit || gh.cleared) continue;
      const gx = REF_X + (gh.beat - currentBeat) * pxPerBeat;
      if (Math.abs(gx - player.x) < gh.width * 0.38 && player.y > SIDEWALK_Y - 11) {
        if (transitionGraceTimer <= 0) {
          gh.hit = true;
          takeDamage(I18n && I18n.getLang() === 'en' ? 'SHOCK TRAP!' : 'ELEKTRİK TUZAĞI!');
          if (state !== 'playing') return;
        }
      } else if (gx < player.x - 16) {
        gh.cleared = true;
        score += Math.round(75 * diff.scoreMult);
      }
    }

    const isLuna = player.member === 'LUNA';
    const magnetActive = runBoosters.magnet || tempMagnetTimer > 0 || feverTimer > 0 || isLuna;
    const magnetRange = feverTimer > 0 ? 215 : ((runBoosters.magnet || tempMagnetTimer > 0) ? 175 : 115);
    for (const c of coins) {
      if (c.collected) continue;
      let cx = REF_X + (c.beat - currentBeat) * pxPerBeat;
      if (magnetActive) {
        const mdx = player.x - cx;
        const mdy = (player.y - 16) - c.y;
        const mdist = Math.hypot(mdx, mdy);
        if (mdist < magnetRange) {
          c.beat += ((mdx / Math.max(1, mdist)) * 360 * dt) / pxPerBeat;
          c.y += (mdy / Math.max(1, mdist)) * 360 * dt;
          cx = REF_X + (c.beat - currentBeat) * pxPerBeat;
        }
      }
      const dx = Math.abs(cx - player.x);
      const dy = Math.abs(c.y - (player.y - 16));
      if (dx < 26 && dy < 28) {
        c.collected = true;
        gold++;
        const fMult = feverTimer > 0 ? 3 : 1;
        const lunaMult = isLuna ? 1.15 : 1;
        score += Math.round((runBoosters.double ? 500 : 250) * fMult * lunaMult);
        hype = Math.min(100, hype + 4);
        addFeverCharge(4);
        trackMission('gold_total', 1, 'add');
        checkLiveMilestones();
        audio.sfxCoin();
        spawnParticles(cx, c.y, 10, activeTrack.accentBright);
        addFloatingText(feverTimer > 0 ? '+GOLD x3' : (runBoosters.double ? '+GOLD x2' : '+GOLD'), cx, c.y - 12, activeTrack.accent);
      }
    }

    for (const pk of fieldPickups) {
      if (pk.collected) continue;
      const pkx = REF_X + (pk.beat - currentBeat) * pxPerBeat;
      const dx = Math.abs(pkx - player.x);
      const dy = Math.abs(pk.y - (player.y - 16));
      if (dx < 26 && dy < 30) {
        pk.collected = true;
        if (audio.sfxPowerup) audio.sfxPowerup();
        triggerHaptic('pickup');
        trackMission('pickups', 1, 'add');
        const isEn = I18n && I18n.getLang() === 'en';
        if (pk.kind === 'shield') {
          runBoosters.shield = Math.min(5, (runBoosters.shield || 0) + 1);
          spawnParticles(pkx, pk.y, 16, '#5ceeff');
          addFloatingText(isEn ? '🛡️ +1 SHIELD!' : '🛡️ +1 KALKAN!', pkx, pk.y - 18, '#5ceeff');
        } else if (pk.kind === 'magnet') {
          tempMagnetTimer = Math.max(tempMagnetTimer, 8.0);
          spawnParticles(pkx, pk.y, 16, '#ffd24c');
          addFloatingText(isEn ? '🧲 MAGNET 8s!' : '🧲 MIKNATIS 8sn!', pkx, pk.y - 18, '#ffd24c');
        } else if (pk.kind === 'gold_rain') {
          score += 250;
          for (let i = 1; i <= 8; i++) {
            coins.push({
              id: coins.length + i,
              beat: currentBeat + 1.0 + i * 0.45,
              y: Math.max(92, SIDEWALK_Y - 36 - Math.sin(i * 0.5) * 44),
              collected: false,
            });
          }
          spawnParticles(pkx, pk.y, 20, '#ffd24c');
          addFloatingText(isEn ? '★ GOLD RAIN!' : '★ ALTIN YAĞMURU!', pkx, pk.y - 18, '#ffe04d');
        } else if (pk.kind === 'fever_boost') {
          if (feverTimer > 0) feverTimer = Math.min(FEVER_DURATION, feverTimer + 3.0);
          else addFeverCharge(45);
          spawnParticles(pkx, pk.y, 18, '#ff3ea8');
          addFloatingText(isEn ? '⚡ FEVER BOOST!' : '⚡ FEVER GÜCÜ!', pkx, pk.y - 18, '#ff3ea8');
        }
      }
    }
  }

  function updateSquadHurdleMode(dt, sec, diff) {
    if (player.squadJumpY < 0 || player.squadJumpVy !== 0) {
      player.squadJumpVy += 1920 * diff.gravScale * dt;
      player.squadJumpY += player.squadJumpVy * dt;
      if (player.squadJumpY >= 0) {
        player.squadJumpY = 0;
        player.squadJumpVy = 0;
        player.squadJumpsLeft = 2;
      }
    }

    const baseY = sec.mode === 'rooftop' ? SKYBRIDGE_Y : ROAD_RUN_Y;
    const squadShift = (player.x - REF_X) * 0.45;
    const hitCenterX = (sec.mode === 'squad_solo' ? 280 : 300) + squadShift;
    const hurdleSpeed = diff.hurdleSpeed;

    for (const sh of squadHurdles) {
      if (sh.cleared || sh.hit) continue;
      const hx = 300 + (sh.beat - currentBeat) * hurdleSpeed;
      const hurdleH = sh.big ? 36 : 24;

      if (Math.abs(hx - hitCenterX) < 16) {
        const feetHeight = -player.squadJumpY;
        if (sh.aerial) {
          if (feetHeight >= 22) {
            sh.hit = true;
            takeDamage(I18n && I18n.getLang() === 'en' ? 'AIR LASER!' : 'HAVA LAZERİ!');
            if (state !== 'playing') return;
          }
        } else if (feetHeight < hurdleH - 4) {
          sh.hit = true;
          takeDamage(I18n && I18n.getLang() === 'en' ? 'HIT!' : 'ÇARPTIN!');
          if (state !== 'playing') return;
        }
      }

      if (hx < hitCenterX - 18) {
        sh.cleared = true;
        hitsTotal++;
        combo++;
        if (combo > maxCombo) maxCombo = combo;
        const isComboMilestone = combo % 10 === 0;
        hype = Math.min(100, hype + 5 + (isComboMilestone ? 10 : 0));
        const heroLvlMult = store.getCharacterLevelInfo ? (1 + store.getCharacterLevelInfo(player.member).scoreBonusPct / 100) : 1;
        const mult = (1 + Math.min(2.5, Math.floor(combo / 10) * 0.25)) * diff.scoreMult * (runBoosters.double ? 2 : 1) * (feverTimer > 0 ? 3 : 1) * heroLvlMult;
        const pts = Math.round((sh.big ? 400 : (sh.aerial ? 300 : 250)) * mult);
        score += pts;
        addFeverCharge(sh.big ? 12 : 9);
        if (sh.big || sh.aerial) {
          triggerHaptic('perfect');
          trackMission('perfect_hits', 1, 'add');
        }
        if (activeBoss && !activeBoss.retreating && activeBoss.hp > 0) {
          firePlayerBoltAtBoss(sh.big || feverTimer > 0 ? 2 : 1);
        }
        checkLiveMilestones();
        audio.playMusicalNote(sh.midi || 76, 0.26, sh.big || sh.aerial);
        spawnNoteBurst(hitCenterX, baseY - 26, sh.big || sh.aerial);
        const isEn = I18n && I18n.getLang() === 'en';
        const lbl = isComboMilestone
          ? `${combo}x COMBO! +10 HYPE`
          : (sh.aerial ? (isEn ? 'DUCK NICE ♪' : 'ALÇAK GEÇİŞ ♪') : (sh.big ? 'PERFECT JUMP ♪' : 'NICE JUMP ♪'));
        addFloatingText(lbl, hitCenterX, baseY - 62, activeTrack.accent);
        spawnParticles(hitCenterX, baseY - 12, sh.big ? 16 : 10, activeTrack.accent);
        if (cameraFxEnabled && sh.big) shakeMag = Math.max(shakeMag, 4);
      }
    }
  }

  // --- Local Player 2 Physics & Scoring (Arrow Keys / Right Touch Button) ---
  function triggerP2Jump() {
    if (state !== 'playing' || mpMode !== 'local2p' || !player2.alive) return;
    const sec = getSectionAt(currentBeat);
    const diff = getDifficultyMetrics(sec);
    if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
      const isG = player2.squadJumpY >= -2;
      if (!isG && player2.squadJumpsLeft <= 0) return;
      player2.squadJumpVy = (!isG ? -455 : -540) * diff.jumpScale;
      player2.squadJumpsLeft = !isG ? 0 : 1;
      audio.sfxJump(!isG);
      return;
    }
    player2.jumpBuffer = JUMP_BUF_MAX;
  }

  function triggerP2Drop() {
    if (state !== 'playing' || mpMode !== 'local2p' || !player2.alive) return;
    if (!player2.grounded) player2.vy = Math.max(player2.vy, FAST_DROP_VEL);
    else if (player2.onPlatform) { player2.y += 10; player2.grounded = false; player2.vy = 280; }
  }

  function updatePlayer2(dt, sec, diff) {
    const pxPerBeat = diff.pxPerBeat;
    player2.invulnTimer = Math.max(0, player2.invulnTimer - dt);
    const dir = (keys2.right ? 1 : 0) - (keys2.left ? 1 : 0);
    if (dir !== 0) {
      player2.x = Math.max(MIN_PLAYER_X, Math.min(MAX_PLAYER_X, player2.x + dir * MOVE_SPEED * dt));
    }

    if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
      if (player2.squadJumpY < 0 || player2.squadJumpVy !== 0) {
        player2.squadJumpVy += 1920 * diff.gravScale * dt;
        player2.squadJumpY += player2.squadJumpVy * dt;
        if (player2.squadJumpY >= 0) {
          player2.squadJumpY = 0;
          player2.squadJumpVy = 0;
          player2.squadJumpsLeft = 2;
        }
      }
      const hitX = 270 + (player2.x - REF_X) * 0.45;
      for (const sh of squadHurdles) {
        if (player2.clearedHurdles.has(sh.id) || player2.hurtHurdles.has(sh.id)) continue;
        const hx = 300 + (sh.beat - currentBeat) * diff.hurdleSpeed;
        const hh = sh.big ? 36 : 24;
        const p2Hit = sh.aerial ? (-player2.squadJumpY >= 22) : (-player2.squadJumpY < hh - 4);
        if (Math.abs(hx - hitX) < 16 && p2Hit && player2.invulnTimer <= 0) {
          player2.hurtHurdles.add(sh.id);
          player2.invulnTimer = 0.7;
          player2.combo = 0;
          player2.hype = Math.max(0, player2.hype - 16);
          audio.sfxMiss();
          if (player2.hype <= 0) {
            player2.alive = false;
            activePopups.push({ text: `${local2pCfg.p2Name} ELENDİ!`, style: 'lyric', age: 0, dur: 1.0 });
            if (!p1Alive) finishGame(true);
            return;
          }
        } else if (hx < hitX - 18) {
          player2.clearedHurdles.add(sh.id);
          player2.combo++;
          player2.score += Math.round((sh.big ? 400 : 250) * diff.scoreMult);
          player2.hype = Math.min(100, player2.hype + 6);
        }
      }
      return;
    }

    if (sec.mode !== 'platform' && sec.mode !== 'turbo' && sec.mode !== 'tilt') return;
    const prevY = player2.y;
    if (player2.grounded) player2.coyote = COYOTE_MAX;
    else player2.coyote = Math.max(0, player2.coyote - dt);
    player2.jumpBuffer = Math.max(0, player2.jumpBuffer - dt);

    if (player2.jumpBuffer > 0) {
      if (player2.coyote > 0) {
        player2.vy = JUMP_VEL * diff.jumpScale; player2.grounded = false; player2.onPlatform = false; player2.coyote = 0; player2.jumpBuffer = 0; player2.jumpsLeft = getMaxJumps(player2.member) - 1;
        audio.sfxJump(false);
      } else if (player2.jumpsLeft > 0) {
        player2.vy = DOUBLE_JUMP_VEL * diff.jumpScale; player2.grounded = false; player2.onPlatform = false; player2.jumpBuffer = 0; player2.jumpsLeft = Math.max(0, player2.jumpsLeft - 1);
        audio.sfxJump(true);
      }
    }

    const bpmScale = Math.max(0.88, Math.min(1.14, BPM / 145));
    player2.vy += GRAVITY * bpmScale * diff.gravScale * dt;
    player2.y += player2.vy * dt;
    player2.grounded = false;
    player2.onPlatform = false;

    for (const p of platforms) {
      const x1 = REF_X + (p.beat - currentBeat) * pxPerBeat;
      const x2 = x1 + Math.max(28, p.dur * pxPerBeat * diff.platWidthScale);
      if (player2.x + 11 >= x1 && player2.x - 11 <= x2 && player2.vy >= 0 && prevY <= p.y + 18 && player2.y >= p.y - 4) {
        player2.y = p.y; player2.vy = 0; player2.grounded = true; player2.onPlatform = true; player2.jumpsLeft = getMaxJumps(player2.member);
        if (!player2.hitPlatforms.has(p.id)) {
          player2.hitPlatforms.add(p.id);
          player2.combo++;
          player2.score += Math.round((160 + p.tier * 25) * diff.scoreMult);
          player2.hype = Math.min(100, player2.hype + 4.5);
          spawnParticles(player2.x, p.y, 7, '#5ceeff');
        }
        break;
      }
      if (!player2.hitPlatforms.has(p.id) && x2 < player2.x - 22 && player2.invulnTimer <= 0) {
        player2.hitPlatforms.add(p.id);
        player2.invulnTimer = 0.5;
        player2.combo = 0;
        player2.hype = Math.max(0, player2.hype - 12);
        if (player2.hype <= 0) {
          player2.alive = false;
          activePopups.push({ text: `${local2pCfg.p2Name} ELENDİ!`, style: 'lyric', age: 0, dur: 1.0 });
          if (!p1Alive) finishGame(true);
          return;
        }
      }
    }
    if (!player2.grounded && player2.y >= SIDEWALK_Y) {
      player2.y = SIDEWALK_Y; player2.vy = 0; player2.grounded = true; player2.jumpsLeft = getMaxJumps(player2.member);
    }
    for (const c of coins) {
      if (c.collected) continue;
      const cx = REF_X + (c.beat - currentBeat) * pxPerBeat;
      if (Math.abs(cx - player2.x) < 26 && Math.abs(c.y - (player2.y - 16)) < 28) {
        c.collected = true;
        player2.gold++;
        player2.score += 250;
        audio.sfxCoin();
        spawnParticles(cx, c.y, 8, '#5ceeff');
      }
    }
  }

  // --- Render Pipeline ---
  function render() {
    ctx.clearRect(0, 0, W, H);
    const sec = getSectionAt(currentBeat);
    const diff = getDifficultyMetrics(sec);
    const pxPerBeat = diff.pxPerBeat;

    if (state === 'menu' || sec.mode === 'intro') {
      renderIntroScene();
      return;
    }

    if (Math.abs(worldAngle) > 0.4 || Math.abs(worldScale - 1) > 0.01) {
      Sprites.drawTwistBackdrop(ctx, W, H, scrollX, animClock, activeTwistKind);
    }

    ctx.save();

    if (shakeMag > 0.2) {
      ctx.translate(Math.round((Math.random() * 2 - 1) * shakeMag), Math.round((Math.random() * 2 - 1) * shakeMag));
    }

    if (Math.abs(worldAngle) > 0.15 || Math.abs(worldScale - 1) > 0.005) {
      ctx.translate(W / 2, H / 2);
      ctx.rotate((worldAngle * Math.PI) / 180);
      ctx.scale(worldScale, worldScale);
      ctx.translate(-worldFocusX, -worldFocusY);
    }

    if (!bossArenaActive && cameraLiftY > 0.3) {
      ctx.translate(0, Math.round(cameraLiftY));
      ctx.fillStyle = '#0d081d';
      ctx.fillRect(0, -64, W, 68);
    }

    if (!bossArenaActive && (sec.mode === 'pan_up' || sec.mode === 'rooftop' || sec.mode === 'outro')) {
      const panProgress = sec.mode === 'pan_up'
        ? Math.max(0, Math.min(1, (currentBeat - sec.startBeat) / (sec.endBeat - sec.startBeat)))
        : 1;
      Sprites.drawRooftopBackground(ctx, scrollX, panProgress, W, H, animClock);
    } else {
      Sprites.drawStreetBackground(ctx, scrollX, W, H, currentTurbo, animClock, getActiveWorldStage(), sharedCityConfig || store.getCustomCity());
    }

    if (!bossArenaActive && sec.mode !== 'pan_up' && sec.mode !== 'rooftop' && sec.mode !== 'outro' && currentTurbo < 0.5) {
      const excited = feverTimer > 0 || sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.lasers;
      for (const npc of npcs) {
        if (npc.y < ROAD_RUN_Y) Sprites.drawNpc(ctx, npc.x, npc.y, npc.variant, npc.phase, excited);
      }
    }

    if (!bossArenaActive && (sec.mode === 'platform' || sec.mode === 'turbo' || sec.mode === 'tilt')) {
      if (Sprites.drawUpperDeck) {
        for (const dk of upperDecks) {
          const dx1 = REF_X + (dk.beat - currentBeat) * pxPerBeat;
          const dw = dk.dur * pxPerBeat;
          if (dx1 + dw < -40 || dx1 > W + 40) continue;
          Sprites.drawUpperDeck(ctx, dk, dx1, dw, animClock);
        }
      }
      if (Sprites.drawElevatorPad) {
        const eLang = I18n ? I18n.getLang() : 'tr';
        for (const ep of elevatorPads) {
          if (ep.used) continue;
          const ex = REF_X + (ep.beat - currentBeat) * pxPerBeat;
          if (ex >= -40 && ex <= W + 40) Sprites.drawElevatorPad(ctx, ex, ep.y, animClock, eLang);
        }
      }
      const beatFrac = ((currentBeat % 1) + 1) % 1;
      const beatPulse = Math.max(0, 1 - beatFrac * 2.8);

      let nextTarget = null;
      for (const p of platforms) {
        if (!p.hit && !p.missed && p.beat >= currentBeat - 0.15) {
          nextTarget = p;
          break;
        }
      }

      for (const sp of springPads) {
        if (sp.used) continue;
        const sx = REF_X + (sp.beat - currentBeat) * pxPerBeat;
        if (sx >= -30 && sx <= W + 30) Sprites.drawSpringPad(ctx, sx, SIDEWALK_Y, animClock);
      }

      if (jumpGuideEnabled && nextTarget) {
        const tx = REF_X + (nextTarget.beat - currentBeat) * pxPerBeat + 8;
        Sprites.drawJumpArcGuide(ctx, player.x, player.y - 6, tx, nextTarget.y, animClock);
      }

      for (const gh of groundHazards) {
        const gx = REF_X + (gh.beat - currentBeat) * pxPerBeat;
        if (gx + gh.width >= -30 && gx - gh.width <= W + 30) {
          Sprites.drawGroundHazard(ctx, gx, SIDEWALK_Y, gh.width, animClock, gh.hit);
        }
      }

      for (const p of platforms) {
        const x1 = REF_X + (p.beat - currentBeat) * pxPerBeat;
        const w = Math.max(28, p.dur * pxPerBeat * diff.platWidthScale);
        if (x1 + w < -40 || x1 > W + 40) continue;
        Sprites.drawNotePlatform(ctx, x1, p.y, w, 16, p.hit, animClock - p.hitTime, p.note, beatPulse, p === nextTarget, p.moveAmp > 0);
      }
      for (const c of coins) {
        if (c.collected) continue;
        const cx = REF_X + (c.beat - currentBeat) * pxPerBeat;
        if (cx >= -30 && cx <= W + 30) Sprites.drawCoin(ctx, cx, c.y, animClock);
      }
      if (Sprites.drawFieldPickup) {
        for (const pk of fieldPickups) {
          if (pk.collected) continue;
          const pkx = REF_X + (pk.beat - currentBeat) * pxPerBeat;
          if (pkx >= -30 && pkx <= W + 30) Sprites.drawFieldPickup(ctx, pkx, pk.y, pk.kind, animClock);
        }
      }
    }

    if (!bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop')) {
      const baseY = sec.mode === 'rooftop' ? SKYBRIDGE_Y : ROAD_RUN_Y;
      for (const sh of squadHurdles) {
        const hx = 300 + (sh.beat - currentBeat) * diff.hurdleSpeed;
        if (hx >= -30 && hx <= W + 40) {
          if (sh.aerial) Sprites.drawAerialHurdle(ctx, hx, baseY, sh.cleared, sh.hit, animClock);
          else Sprites.drawSquadHurdle(ctx, hx, baseY, sh.big, sh.cleared, sh.hit, animClock);
        }
      }
    }

    const blinkHide = invulnTimer > 0 && Math.floor(animClock * 18) % 2 === 0;
    const squadShift = (player.x - REF_X) * 0.45;
    const isSquadMode = !bossArenaActive && (sec.mode === 'squad' || sec.mode === 'rooftop');

    if (bossArenaActive || sec.mode !== 'outro') {
      // Render Async Ghost Race Opponent!
      if (activeGhostRace && activeGhostRace.trackId === activeTrack.id && !bossArenaActive) {
        const gSamples = activeGhostRace.samples;
        if (gSamples && gSamples.length > 0) {
          const gIdx = Math.min(gSamples.length - 1, Math.max(0, songTime / 0.4));
          const i0 = Math.floor(gIdx);
          const i1 = Math.min(gSamples.length - 1, i0 + 1);
          const gy = gSamples[i0] + (gSamples[i1] - gSamples[i0]) * (gIdx - i0);
          Sprites.drawCustomMember(ctx, activeGhostRace.member, activeGhostRace.skin, REF_X + 26, gy, animClock + 0.3, gy < SIDEWALK_Y - 6, `👻 ${activeGhostRace.name}`, 0.52);
        }
      }
      // Render Remote Online Friends Live on Canvas!
      if (mpMode === 'online' && mp.isConnected()) {
        for (const rp of mp.getRemotePlayers()) {
          const rx = bossArenaActive ? 160 : (Number.isFinite(rp.renderX) ? rp.renderX : rp.x);
          const ry = bossArenaActive ? (Number.isFinite(rp.renderY) ? rp.renderY : SIDEWALK_Y) : (Number.isFinite(rp.renderY) ? rp.renderY : rp.y);
          Sprites.drawCustomMember(ctx, rp.member, rp.skin, rx, ry, animClock + 0.2, !rp.grounded, rp.name, rp.alive ? 0.85 : 0.35);
        }
      }
      // Render Local Player 2 Live on Canvas!
      if (mpMode === 'local2p' && player2.alive) {
        const p2InSquad = !bossArenaActive && (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop');
        const p2y = p2InSquad
          ? ((sec.mode === 'rooftop' ? SKYBRIDGE_Y : ROAD_RUN_Y) + player2.squadJumpY)
          : player2.y;
        const p2x = p2InSquad
          ? (255 + (player2.x - REF_X) * 0.45)
          : player2.x;
        const p2Air = p2InSquad ? player2.squadJumpY < -2 : !player2.grounded;
        Sprites.drawCustomMember(ctx, player2.member, store.getEquippedSkin(), p2x, p2y, animClock + 0.14, p2Air, local2pCfg.p2Name, 1);
      }
    }

    if (!Number.isFinite(player.x)) player.x = REF_X;
    if (!Number.isFinite(player.y)) player.y = SIDEWALK_Y;
    if (!Number.isFinite(player.squash)) player.squash = 0;
    player.squash = Math.max(-0.45, Math.min(0.45, player.squash));

    if (isSquadMode) {
      const baseY = sec.mode === 'rooftop' ? SKYBRIDGE_Y : ROAD_RUN_Y;
      const squadOrder = Sprites.SQUAD_ORDER;
      ctx.save();
      if (blinkHide) ctx.globalAlpha = 0.42;
      for (let i = 0; i < squadOrder.length; i++) {
        const mx = 165 + i * 54 + squadShift;
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(mx - 10, baseY - 2, 20, 4);
        Sprites.drawMember(ctx, squadOrder[i], mx, baseY + player.squadJumpY, animClock + i * 0.08, player.squadJumpY < -2, false, squadOrder[i] === 'KAI', player.ducking);
      }
      ctx.restore();
    } else if (!bossArenaActive && sec.mode === 'squad_solo') {
      const baseY = ROAD_RUN_Y;
      const jx = 280 + squadShift;
      ctx.save();
      if (blinkHide) ctx.globalAlpha = 0.42;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.fillRect(jx - 10, baseY - 2, 20, 4);
      Sprites.drawMember(ctx, player.member, jx, baseY + player.squadJumpY, animClock, player.squadJumpY < -2, false, true, player.ducking);
      ctx.restore();
    } else {
      const drawY = (!bossArenaActive && sec.mode === 'outro') ? SKYBRIDGE_Y : player.y;
      const drawAir = (!bossArenaActive && sec.mode === 'outro') ? false : !player.grounded;
      ctx.save();
      if (blinkHide) ctx.globalAlpha = 0.42;
      if (Sprites.drawPlayerTrail && playerTrail.length > 0) {
        Sprites.drawPlayerTrail(ctx, playerTrail, animClock, feverTimer > 0);
      }
      if (bossArenaActive || sec.mode !== 'pan_up') {
        const shY = (!bossArenaActive && sec.mode === 'outro') ? SKYBRIDGE_Y : SIDEWALK_Y;
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.fillRect(player.x - 10, shY - 2, 20, 4);
      }
      ctx.save();
      ctx.translate(player.x, drawY);
      ctx.scale(1 - player.squash * 0.35, 1 + player.squash * 0.35);
      Sprites.drawMember(ctx, player.member, 0, 0, animClock, drawAir, true, false, player.ducking);
      ctx.restore();
      if (Sprites.drawSlamRing && slamRings.length > 0) {
        for (const sr of slamRings) {
          Sprites.drawSlamRing(ctx, sr.x, sr.y, sr.age / sr.dur);
        }
      }
      if (runBoosters.shield > 0 || runBoosters.magnet || tempMagnetTimer > 0) {
        Sprites.drawPowerupAura(ctx, player.x, drawY, animClock, runBoosters.shield, runBoosters.magnet || tempMagnetTimer > 0);
      }
      ctx.restore();
      if (player.swapFlash > 0) {
        ctx.save();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.globalAlpha = player.swapFlash;
        ctx.beginPath();
        ctx.arc(player.x, drawY - 16, (1 - player.swapFlash) * 44 + 10, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (!bossArenaActive && sec.mode !== 'pan_up' && sec.mode !== 'rooftop' && sec.mode !== 'outro' && currentTurbo < 0.5) {
      const excited = sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.lasers;
      for (const npc of npcs) {
        if (npc.y >= ROAD_RUN_Y) Sprites.drawNpc(ctx, npc.x, npc.y, npc.variant, npc.phase, excited);
      }
    }

    for (const l of lasers) {
      const alpha = (l.life / l.maxLife) * 0.8;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = l.accent ? activeTrack.accent : '#ffffff';
      ctx.fillRect(Math.round(l.x), 0, l.w, H);
      ctx.restore();
    }

    for (const pt of particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    for (const np of noteParticles) {
      Sprites.drawMusicNoteParticle(ctx, np.x, np.y, np.symbol, np.color, np.life / np.maxLife);
    }

    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    if (Sprites.drawBouncingBall && bouncingBalls.length > 0) {
      const bLang = I18n ? I18n.getLang() : 'tr';
      for (const b of bouncingBalls) {
        Sprites.drawBouncingBall(ctx, b, animClock, bLang);
      }
    }
    if (Sprites.drawBossProjectile && bossProjectiles.length > 0) {
      for (const pr of bossProjectiles) {
        Sprites.drawBossProjectile(ctx, pr);
      }
    }
    if (Sprites.drawBoss && activeBoss) {
      Sprites.drawBoss(ctx, activeBoss, animClock);
    }

    ctx.restore();

    if (feverTimer > 0 && Sprites.drawFeverOverlay) {
      Sprites.drawFeverOverlay(ctx, W, H, animClock, feverTimer / FEVER_DURATION);
    }

    if (hurtFlash > 0) {
      ctx.fillStyle = `rgba(255, 40, 80, ${hurtFlash * 0.7})`;
      ctx.fillRect(0, 0, W, H);
    }

    const visiblePopups = activePopups.slice(-2);
    visiblePopups.forEach((pop, idx) => {
      const t = pop.age / pop.dur;
      const slideT = Math.min(1, t / 0.16);
      const alpha = t > 0.78 ? Math.max(0, 1 - (t - 0.78) / 0.22) : Math.min(1, t / 0.10);
      const accentCol = pop.color || (pop.style === 'member' ? '#5ceeff' : (pop.style === 'count' ? '#ffd24c' : activeTrack.accent));
      Sprites.drawSideToast(ctx, pop.text, 10, 58 + idx * 24, slideT, alpha, accentCol);
    });

    if (!bossArenaActive && sec.mode === 'outro') {
      const outroT = Math.min(1, (currentBeat - sec.startBeat) / 6);
      Sprites.drawOutroLogo(ctx, W / 2, -60 + outroT * 235, Math.min(1, outroT * 1.4));
    }

    if (Sprites.drawHud) {
      Sprites.drawHud(ctx, score, gold, combo, lives, hype, gameMode, W, player.member, isSquadMode, runBoosters);
    }
    if (previewRunActive) {
      ctx.save();
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090714';
      ctx.fillRect(W / 2 - 78, 8, 156, 18);
      ctx.strokeStyle = '#5ceeff';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W / 2 - 78, 8, 156, 18);
      ctx.fillStyle = '#5ceeff';
      ctx.fillText(I18n.t('previewBadge', Math.ceil(previewRunRemaining)), W / 2, 20);
      ctx.restore();
    } else if (activeGhostRace && activeGhostRace.trackId === activeTrack.id && state === 'playing') {
      const estGhostScore = Math.round(activeGhostRace.score * Math.min(1, songTime / Math.max(10, activeChart.duration)));
      const diffPts = Math.floor(score) - estGhostScore;
      ctx.save();
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090714';
      ctx.fillRect(W / 2 - 60, 8, 120, 16);
      ctx.strokeStyle = diffPts >= 0 ? '#3ce88b' : '#ff6ec7';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(W / 2 - 60, 8, 120, 16);
      ctx.fillStyle = diffPts >= 0 ? '#3ce88b' : '#ff9ed8';
      ctx.fillText(diffPts >= 0 ? I18n.t('ghostAhead', formatNum(diffPts)) : I18n.t('ghostBehind', formatNum(-diffPts)), W / 2, 19);
      ctx.restore();
    }
    if (Sprites.drawBossHpBar && activeBoss) {
      Sprites.drawBossHpBar(ctx, activeBoss, noteAmmo, I18n ? I18n.getLang() : 'tr');
      if (activeBoss.coopCount && activeBoss.coopCount > 1) {
        ctx.save();
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = '#090714';
        ctx.fillRect(W - 88, 66, 78, 15);
        ctx.strokeStyle = '#5ceeff';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(W - 88, 66, 78, 15);
        ctx.fillStyle = '#5ceeff';
        ctx.fillText(I18n.t('coopBossBadge', activeBoss.coopCount), W - 14, 77);
        ctx.restore();
      }
    }

    // Live Multiplayer Leaderboard Overlay
    if (mpMode === 'online' && mp.isConnected()) {
      const lb = mp.getLeaderboard().map((p) => ({ ...p, isMe: p.id === mp.myId }));
      Sprites.drawMultiplayerLeaderboard(ctx, W, lb);
    } else if (mpMode === 'local2p') {
      const lb2 = [
        { name: `${local2pCfg.p1Name} (${Math.round(hype)}%)`, score, alive: p1Alive, isMe: true },
        { name: `${local2pCfg.p2Name} (${Math.round(player2.hype)}%)`, score: player2.score, alive: player2.alive, isMe: false },
      ].sort((a, b) => b.score - a.score);
      Sprites.drawMultiplayerLeaderboard(ctx, W, lb2);
    }

    if (state === 'playing' && gameMode !== 'autoplay') {
      const isEnHint = I18n && I18n.getLang() === 'en';
      if (activeBoss && !activeBoss.retreating && activeBoss.hp > 0) {
        drawBottomBanner(I18n.t('bossBattleHint'));
      } else if (runElapsed < 3.5 && (sec.mode === 'platform' || sec.mode === 'turbo' || sec.mode === 'tilt')) {
        drawBottomBanner(isEnHint
          ? '← → MOVE · SPACE / TAP: JUMP (x2) · HIT NOTES FOR POINTS!'
          : '← → HAREKET · SPACE / TIKLA: ZIPLA (x2) · NOTALARA BAS VE PUAN TOPLA!');
      } else if (sec.mode === 'squad' || sec.mode === 'squad_solo' || sec.mode === 'rooftop') {
        drawBottomBanner(isEnHint
          ? '▲ JUMP GROUND LASER · ▼ STAY LOW FOR AIR LASER!'
          : '▲ ZEMİN ENGELİNDEN ATLA · ▼ HAVA LAZERİNDE YERDE KAL!');
      }
    }

    if (state === 'paused') {
      ctx.fillStyle = 'rgba(8, 7, 10, 0.45)';
      ctx.fillRect(0, 0, W, H);
    } else if (state === 'countdown') {
      ctx.fillStyle = 'rgba(8, 6, 16, 0.36)';
      ctx.fillRect(0, 0, W, H);
      const digit = Math.max(1, Math.min(3, Math.ceil(countdownTimer / countdownStepDur)));
      const rem = countdownTimer - (digit - 1) * countdownStepDur;
      const frac = 1 - Math.max(0, Math.min(1, rem / countdownStepDur));
      const popScale = 1.28 - frac * 0.36;
      Sprites.drawBigPopup(ctx, String(digit), W / 2, H / 2 - 10, popScale, 1, 'count');
      const isEn = I18n && I18n.getLang() === 'en';
      drawBottomBanner(isEn ? 'GET READY! PLACE YOUR FINGERS ON CONTROLS' : 'HAZIRLAN! PARMAKLARINI KONTROLLERE YERLEŞTİR');
    }
  }

  function drawBottomBanner(msg) {
    ctx.save();
    ctx.fillStyle = 'rgba(10, 8, 14, 0.82)';
    ctx.fillRect(0, H - 26, W, 26);
    ctx.fillStyle = activeTrack.accent;
    ctx.fillRect(0, H - 26, W, 2);
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(msg, W / 2, H - 12);
    ctx.restore();
  }

  function renderIntroScene() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#c4c4cc';
    ctx.fillRect(0, 132, W, 8);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 140, W, 2);
    ctx.fillStyle = '#b4b4bc';
    ctx.fillRect(0, 142, W, 94);

    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#ffffff';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, 198, 28, 6);
    }

    ctx.font = 'bold 18px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = activeTrack.accent;
    ctx.fillText(activeTrack.title.split(' (')[0], W / 2, 92);
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(activeTrack.artist.toUpperCase(), W / 2, 114);

    const order = Sprites.SQUAD_ORDER;
    for (let i = 0; i < order.length; i++) {
      const mx = 195 + i * 78;
      Sprites.drawMember(ctx, order[i], mx, 196, animClock + i * 0.1, false, false, order[i] === 'KAI');
    }

    const barY = 282;
    const barX = 180;
    const barW = 280;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(barX, barY, barW, 2);
    ctx.fillRect(barX, barY - 4, 2, 10);
    ctx.fillRect(barX + barW, barY - 4, 2, 10);
    const prog = state === 'playing' ? Math.max(0, Math.min(1, songTime / activeChart.duration)) : ((animClock * 0.03) % 1);
    ctx.fillStyle = activeTrack.accent;
    ctx.fillRect(barX, barY - 1, Math.round(barW * prog), 4);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(barX + barW * prog, barY + 1, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillStyle = '#d4d0dc';
    ctx.textAlign = 'right';
    ctx.fillText(formatTime(songTime), barX - 14, barY + 4);
    ctx.textAlign = 'left';
    ctx.fillText(formatTime(activeChart.duration), barX + barW + 14, barY + 4);

    if (state === 'playing') {
      ctx.textAlign = 'center';
      ctx.fillStyle = activeTrack.accent;
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.fillText('HEMEN OYNAMAK İÇİN SPACE VEYA TIKLA!', W / 2, 326);
    }
  }

  function loop(nowMs) {
    requestAnimationFrame(loop);
    const rawDt = Number.isFinite(lastFrameMs) && lastFrameMs > 0 ? (nowMs - lastFrameMs) / 1000 : 0.016;
    const dt = Math.min(0.05, Math.max(0, rawDt));
    lastFrameMs = nowMs;
    try {
      update(dt);
      render();
      renderCosmeticPreview();
      renderCityBuilderPreview();
    } catch (err) {
      console.error('[PBJ loop error]', err);
    }
  }

  // --- Wire UI Events ---
  store.onChange(() => renderWalletUI());

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.addEventListener('click', () => setModeUI(btn.dataset.mode));
  });

  document.querySelectorAll('.shop-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchShopTab(btn.dataset.tab));
  });

  if (btnLang) {
    btnLang.addEventListener('click', () => {
      I18n.toggleLang();
      applyLanguage();
    });
  }

  if (btnPreviewShield) {
    btnPreviewShield.addEventListener('click', () => {
      previewState.shield = !previewState.shield;
      btnPreviewShield.setAttribute('aria-pressed', String(previewState.shield));
    });
  }

  if (btnPreviewMagnet) {
    btnPreviewMagnet.addEventListener('click', () => {
      previewState.magnet = !previewState.magnet;
      btnPreviewMagnet.setAttribute('aria-pressed', String(previewState.magnet));
    });
  }

  btnShop.addEventListener('click', () => openShop('tracks'));
  btnOverlayShop.addEventListener('click', () => openShop('tracks'));
  btnPlay.addEventListener('click', () => { mpMode = 'solo'; startGame(getDefaultPlayBeat()); });
  btnDailyChallenge?.addEventListener('click', () => startDailyChallenge());
  btnCityBuilder?.addEventListener('click', () => openCityBuilder());
  btnShopCityBuilder?.addEventListener('click', () => { if (shopDialog.open) shopDialog.close(); openCityBuilder(); });
  btnBossFire?.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); fireCollectedNotesAtBoss(); });
  cityNameInput?.addEventListener('input', () => { cityDraft.name = cityNameInput.value; });
  document.querySelectorAll('[data-city-sky]').forEach((b) => b.addEventListener('click', () => { cityDraft.sky = b.dataset.citySky; syncCityBuilderUI(); }));
  document.querySelectorAll('[data-city-arch]').forEach((b) => b.addEventListener('click', () => { cityDraft.arch = b.dataset.cityArch; syncCityBuilderUI(); }));
  document.querySelectorAll('[data-city-neon]').forEach((b) => b.addEventListener('click', () => { cityDraft.neon = b.dataset.cityNeon; syncCityBuilderUI(); }));
  document.querySelectorAll('[data-city-weather]').forEach((b) => b.addEventListener('click', () => { cityDraft.weather = b.dataset.cityWeather; syncCityBuilderUI(); }));
  document.querySelectorAll('[data-city-road]').forEach((b) => b.addEventListener('click', () => { cityDraft.road = b.dataset.cityRoad; syncCityBuilderUI(); }));
  btnCitySavePlay?.addEventListener('click', () => {
    sharedCityConfig = null;
    const saved = store.saveCustomCity(cityDraft);
    previewState.stage = 'stage-custom';
    renderWalletUI();
    showPaymentBanner(I18n.t('citySavedToast', saved.name));
    if (cityBuilderDialog && cityBuilderDialog.open) cityBuilderDialog.close();
  });
  btnCityShare?.addEventListener('click', async () => {
    const clean = store.sanitizeCustomCity ? store.sanitizeCustomCity(cityDraft) : cityDraft;
    const u = new URL('https://play.biblox.com.tr/');
    u.searchParams.set('city_name', clean.name || 'MY CITY');
    u.searchParams.set('city_sky', clean.sky || 'sunset');
    u.searchParams.set('city_arch', clean.arch || 'istanbul');
    u.searchParams.set('city_neon', clean.neon || '#ff3ea8');
    u.searchParams.set('city_weather', clean.weather || 'stars');
    u.searchParams.set('city_road', clean.road || 'midnight');
    const shareUrl = u.toString();
    try {
      if (navigator.share) {
        await navigator.share({ title: `PIXEL BEAT JUMP — ${clean.name}`, text: clean.name, url: shareUrl });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      }
    } catch {}
    if (cityBuilderStatus) cityBuilderStatus.textContent = I18n.t('cityShareCopied');
    showPaymentBanner(I18n.t('cityShareCopied'));
  });
  charSelectBar?.querySelectorAll('.hero-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      const hero = btn.dataset.hero;
      if (store.setSelectedCharacter) store.setSelectedCharacter(hero);
      chosenOnlineMember = hero;
      player.member = hero;
      if (audio.sfxSwap) audio.sfxSwap();
      syncHeroSelectUI();
    });
  });
  bossLootBox?.querySelectorAll('.loot-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.lootIdx);
      if (bossLootPicks === 0) revealBossLootCard(idx);
      else if (bossLootPicks === 1 && !bossLootAdUsed) openSecondBossLootCard(idx);
    });
  });
  btnBossLootAd?.addEventListener('click', () => openSecondBossLootCard(-1));
  btnCityUnlockPts?.addEventListener('click', () => {
    store.saveCustomCity(cityDraft);
    const res = store.buyCosmeticWithPoints('stage-custom');
    syncCityBuilderUI();
    renderWalletUI();
    showPaymentBanner(res.ok ? I18n.t('citySavedToast', cityDraft.name) : res.reason);
  });
  btnCityUnlockVip?.addEventListener('click', () => {
    store.saveCustomCity(cityDraft);
    const vipItem = Tracks.getItemById('vip-pass');
    if (vipItem) void openCheckout(vipItem);
  });
  btnReviveSkip?.addEventListener('click', () => skipReviveToResults());
  btnRevivePoints?.addEventListener('click', () => {
    if (state !== 'revive' || !store.spendPoints) return;
    if (store.spendPoints(250)) {
      performRevive();
    } else if (reviveNoteText) {
      reviveNoteText.textContent = I18n.t('reviveNoPoints');
      reviveNoteText.hidden = false;
    }
  });
  btnReviveAd?.addEventListener('click', () => {
    if (state !== 'revive' || reviveWaitingAd) return;
    reviveWaitingAd = true;
    btnReviveAd.disabled = true;
    ads.showRewardedAd({
      placement: 'run-revive',
      allowAdFreeBonus: true,
      onUnavailable: () => showReviveFallback(),
      onReward: () => {
        if (state === 'revive') performRevive();
      },
    });
  });
  if (btnPlayIntro) btnPlayIntro.addEventListener('click', () => { mpMode = 'solo'; startGame(0); });
  btnNextStageContinue?.addEventListener('click', () => continueToNextStage());
  btnScOpenMainShop?.addEventListener('click', () => openShop('tracks'));
  const buyStageUpgrade = (cost, label, applyFn) => {
    if (!store.spendPoints(cost)) {
      if (scShopMsg) scShopMsg.textContent = I18n.t('scNoPoints');
      return;
    }
    applyFn();
    audio.sfxPowerup?.();
    if (scShopMsg) scShopMsg.textContent = I18n.t('scBought', label);
    refreshStageClearWalletUI();
    renderWalletUI();
  };
  btnScBuyShield?.addEventListener('click', () => buyStageUpgrade(400, I18n.t('scBuyShield'), () => {
    runBoosters.shield = Math.min(5, (runBoosters.shield || 0) + 1);
  }));
  btnScBuyHeal?.addEventListener('click', () => buyStageUpgrade(350, I18n.t('scBuyHeal'), () => {
    hype = 100;
    lives = 3;
  }));
  btnScBuyPower?.addEventListener('click', () => buyStageUpgrade(600, I18n.t('scBuyPower'), () => {
    bossBonusDamage = Math.min(4, bossBonusDamage + 1);
  }));
  btnScBuyMagnet?.addEventListener('click', () => buyStageUpgrade(450, I18n.t('scBuyMagnet'), () => {
    tempMagnetTimer = Math.max(tempMagnetTimer, 45.0);
  }));
  if (btnMenu) btnMenu.addEventListener('click', () => {
    if (state !== 'menu') returnToMenu();
  });
  const headerActionsEl = document.querySelector('.header-actions');
  if (headerActionsEl) {
    headerActionsEl.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
  }
  btnPause.addEventListener('click', togglePause);
  if (btnPauseResume) btnPauseResume.addEventListener('click', () => { if (state === 'paused') togglePause(); });
  if (btnPauseRestart) btnPauseRestart.addEventListener('click', () => {
    const selectedBeat = Number(sectionSelect.value);
    startGame(Number.isFinite(selectedBeat) ? selectedBeat : getDefaultPlayBeat());
  });
  if (btnPauseSettings) btnPauseSettings.addEventListener('click', () => { settingsDialog.showModal(); });
  if (btnPauseMenu) btnPauseMenu.addEventListener('click', returnToMenu);

  btnRestart.addEventListener('click', () => {
    const selectedBeat = Number(sectionSelect.value);
    startGame(Number.isFinite(selectedBeat) ? selectedBeat : getDefaultPlayBeat());
  });

  btnJumpSection.addEventListener('click', () => {
    const selectedBeat = Number(sectionSelect.value);
    startGame(Number.isFinite(selectedBeat) ? selectedBeat : getDefaultPlayBeat());
  });

  btnMute.addEventListener('click', () => {
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted);
    btnMute.setAttribute('aria-pressed', String(nextMuted));
    btnMute.textContent = nextMuted ? 'SES: KAPALI' : 'SES: AÇIK';
  });

  btnHelp.addEventListener('click', () => {
    if (state === 'playing') togglePause();
    helpDialog.showModal();
  });

  btnSettings.addEventListener('click', () => {
    if (state === 'playing') togglePause();
    settingsDialog.showModal();
  });

  shopDialog.addEventListener('close', () => {
    shopDialog.returnValue = '';
    if (state === 'stage_clear') refreshStageClearWalletUI();
  });
  helpDialog.addEventListener('close', () => { helpDialog.returnValue = ''; });
  settingsDialog.addEventListener('close', () => { settingsDialog.returnValue = ''; });

  resultsDialog.addEventListener('close', () => {
    if (closingResultsForMenu) return;
    const action = resultsDialog.returnValue;
    resultsDialog.returnValue = '';
    if (action === 'replay') {
      if (mpMode === 'online' && mp.isConnected()) {
        returnToMenu();
        openMultiplayer('online');
        return;
      }
      const selectedBeat = Number(sectionSelect.value);
      const runBeat = Number.isFinite(selectedBeat) ? selectedBeat : getDefaultPlayBeat();
      if (ads && typeof ads.showInterstitialAd === 'function' && ((store.state && store.state.runsPlayed) || 0) >= 2) {
        ads.showInterstitialAd(() => startGame(runBeat));
      } else {
        startGame(runBeat);
      }
    } else if (action === 'shop') {
      returnToMenu();
      openShop('tracks');
    } else if (action === 'leaderboard') {
      const lbTarget = isDailyChallengeRun ? 'daily' : activeTrack.id;
      returnToMenu();
      openLeaderboard(lbTarget);
    } else {
      // 'menu', 'close', '', X button, outside tap, Escape, or Android Back always returns safely to main menu
      returnToMenu();
    }
  });

  optMusicVol.addEventListener('input', () => audio.setMusicVolume(Number(optMusicVol.value) / 100));
  optSfxVol.addEventListener('input', () => audio.setSfxVolume(Number(optSfxVol.value) / 100));
  optScanlines.addEventListener('change', () => screenFrame.classList.toggle('scanlines', optScanlines.checked));
  optCameraFx.addEventListener('change', () => { cameraFxEnabled = optCameraFx.checked; });
  optInteractiveNotes.addEventListener('change', () => audio.setInteractiveNotes(optInteractiveNotes.checked));
  optJumpGuide.addEventListener('change', () => { jumpGuideEnabled = optJumpGuide.checked; });
  if (optHaptics) {
    optHaptics.checked = store.isHapticsEnabled ? store.isHapticsEnabled() : true;
    optHaptics.addEventListener('change', () => {
      if (store.setHapticsEnabled) store.setHapticsEnabled(optHaptics.checked);
    });
  }
  if (optNotifications) {
    optNotifications.checked = Boolean(store.isNotificationsEnabled && store.isNotificationsEnabled() && typeof Notification !== 'undefined' && Notification.permission === 'granted');
    optNotifications.addEventListener('change', async () => {
      if (!optNotifications.checked) {
        if (store.setNotificationsEnabled) store.setNotificationsEnabled(false);
        return;
      }
      if (typeof Notification === 'undefined') { optNotifications.checked = false; return; }
      try {
        const perm = await Notification.requestPermission();
        const ok = perm === 'granted';
        optNotifications.checked = ok;
        if (store.setNotificationsEnabled) store.setNotificationsEnabled(ok);
        if (ok) {
          trackEvent('notif_opt_in', 'settings');
          showPaymentBanner(I18n.t('notifyEnabledToast'));
        }
      } catch {
        optNotifications.checked = false;
      }
    });
  }
  btnShowFullMenu?.addEventListener('click', () => {
    firstRunMenuExpanded = true;
    syncFirstRunMenuMode();
  });
  resNickPrompt?.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = store.setNickname(resNickInput ? resNickInput.value : '');
    if (res && res.ok) {
      resNickPrompt.hidden = true;
      renderWalletUI();
      showPaymentBanner(I18n.t('resNickSaved', res.nickname));
      if (lastSubmittedRunPayload) {
        lastSubmittedRunPayload.playerName = res.nickname;
        void submitScoreToLeaderboard(lastSubmittedRunPayload);
      }
    }
  });
  btnResGhostShare?.addEventListener('click', async () => {
    const payload = {
      v: 1,
      n: getDisplayName().slice(0, 14),
      m: player.member,
      s: store.getEquippedSkin(),
      t: activeTrack.id,
      sc: lastResultSummary ? lastResultSummary.score : Math.floor(score),
      d: bytesToBase64Url(ghostRecordedSamples.slice(0, 240)),
    };
    const encoded = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
    const url = `https://play.biblox.com.tr/?ghost=${encodeURIComponent(encoded)}`;
    trackEvent('ghost_share', activeTrack.id);
    try {
      if (navigator.share) {
        await navigator.share({ title: 'PIXEL BEAT JUMP — Hayalet Yarış', text: I18n.t('ghostBanner', payload.n, formatNum(payload.sc)), url });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      }
    } catch {}
    showPaymentBanner(I18n.t('ghostCopied'));
  });
  btnResNotifyOptIn?.addEventListener('click', async () => {
    if (typeof Notification === 'undefined') return;
    try {
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        if (store.setNotificationsEnabled) store.setNotificationsEnabled(true);
        if (optNotifications) optNotifications.checked = true;
        btnResNotifyOptIn.hidden = true;
        trackEvent('notif_opt_in', 'results');
        showPaymentBanner(I18n.t('notifyEnabledToast'));
      }
    } catch {}
  });

  document.getElementById('btnResetWallet').addEventListener('click', () => {
    store.resetAll();
    loadTrack(Tracks.getTrackById('starlight-hop'));
    renderShop();
    settingsDialog.close();
    showPaymentBanner('Yerel cüzdan ve test verileri sıfırlandı.');
  });

  // --- User Account Login / Register / Sync Code Dialog ---
  function switchAuthTab(tabName) {
    document.querySelectorAll('.account-tab').forEach((btn) => {
      btn.setAttribute('aria-selected', String(btn.dataset.authTab === tabName));
    });
    if (loginForm) loginForm.hidden = tabName !== 'login';
    if (registerForm) registerForm.hidden = tabName !== 'register';
    if (restoreForm) restoreForm.hidden = tabName !== 'restore';
    if (accountAuthMsg) accountAuthMsg.textContent = '';
  }

  function renderAccountDialog() {
    const user = store.getCurrentUser();
    if (!user) {
      if (accountAuthView) accountAuthView.hidden = false;
      if (accountProfileView) accountProfileView.hidden = true;
      return;
    }
    if (accountAuthView) accountAuthView.hidden = true;
    if (accountProfileView) accountProfileView.hidden = false;
    if (profileUsername) profileUsername.textContent = `@${user.username}`;
    if (profileEmail) profileEmail.textContent = user.email || I18n.t('noEmailAdded');
    if (changeUsernameInput && document.activeElement !== changeUsernameInput) {
      changeUsernameInput.value = user.username;
    }
    if (profilePoints) profilePoints.textContent = formatNum(store.getPoints());
    if (profileGold) profileGold.textContent = formatNum(store.getTotalGold());
    if (profileBestLap) profileBestLap.textContent = String(store.getBestLap());

    if (profileBadges) {
      const badges = [];
      if (store.isVip()) badges.push('👑 VIP ALL-ACCESS');
      if (store.isDjUnlimited()) badges.push('🎧 ∞ SINIRSIZ DJ');
      if (store.isAdFree()) badges.push('✓ REKLAMSIZ');
      badges.push(`♫ ${store.state.unlocked.length}/${Tracks.TRACKS.length} ŞARKI`);
      badges.push(`✦ ${store.state.unlockedCosmetics.length} KOSTÜM/TEMA`);
      if (store.getWeeklyLeagueStatus) {
        const wl = store.getWeeklyLeagueStatus();
        const lNames = (I18n && I18n.t('leagueNames')) || {};
        badges.push(`${wl.tier.icon} ${lNames[wl.tier.id] || wl.tier.id}`);
      }
      if (store.getTrophies && store.getTrophyDefs) {
        badges.push(`🏆 ${store.getTrophies().length}/${store.getTrophyDefs().length}`);
      }
      profileBadges.replaceChildren();
      for (const b of badges) {
        const span = document.createElement('span');
        span.className = 'track-badge';
        span.textContent = b;
        profileBadges.appendChild(span);
      }
    }
  }

  if (btnAccount) {
    btnAccount.addEventListener('click', () => {
      if (state === 'playing') togglePause();
      if (accountAuthMsg) accountAuthMsg.textContent = '';
      if (profileSyncMsg) profileSyncMsg.textContent = '';
      renderAccountDialog();
      if (accountDialog && !accountDialog.open) accountDialog.showModal();
    });
  }

  document.querySelectorAll('.account-tab').forEach((btn) => {
    btn.addEventListener('click', () => switchAuthTab(btn.dataset.authTab));
  });

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = loginForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (accountAuthMsg) accountAuthMsg.textContent = '⏳ Giriş yapılıyor...';
      try {
        const res = await store.loginAccount({ identifier: loginIdentifier.value, pin: loginPin.value });
        if (res.ok) {
          audio.sfxUnlock();
          loginPin.value = '';
          loadTrack(Tracks.getTrackById(store.getSelectedTrackId()));
          renderWalletUI();
          renderAccountDialog();
          void refreshIncomingInvites(true);
          showPaymentBanner(res.message);
        } else {
          audio.sfxMiss();
          if (accountAuthMsg) accountAuthMsg.textContent = res.reason;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = registerForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      if (accountAuthMsg) accountAuthMsg.textContent = '⏳ Hesap oluşturuluyor...';
      try {
        const res = await store.registerAccount({
          username: regUsername.value,
          email: regEmail.value,
          pin: regPin.value,
        });
        if (res.ok) {
          audio.sfxUnlock();
          regPin.value = '';
          renderWalletUI();
          renderAccountDialog();
          showPaymentBanner(res.message);
        } else {
          audio.sfxMiss();
          if (accountAuthMsg) accountAuthMsg.textContent = res.reason;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  if (restoreForm) {
    restoreForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.importSyncCode(restoreCodeInput.value);
      if (res.ok) {
        audio.sfxUnlock();
        restoreCodeInput.value = '';
        loadTrack(Tracks.getTrackById(store.getSelectedTrackId()));
        renderWalletUI();
        renderAccountDialog();
        showPaymentBanner(res.message);
      } else {
        audio.sfxMiss();
        accountAuthMsg.textContent = res.reason;
      }
    });
  }

  if (btnCopySyncCode) {
    btnCopySyncCode.addEventListener('click', async () => {
      const code = store.exportSyncCode();
      try {
        await navigator.clipboard.writeText(code);
        profileSyncMsg.textContent = '✓ Hesap yedek kodun panoya kopyalandı! Başka telefonda "🔑 KODLA YÜKLE" kısmına yapıştırabilirsin.';
      } catch {
        profileSyncMsg.textContent = `Kodun: ${code}`;
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      const res = await store.logoutAccount();
      loadTrack(Tracks.getTrackById(store.getSelectedTrackId()));
      renderWalletUI();
      renderAccountDialog();
      showPaymentBanner(res.message);
    });
  }

  // --- Guest Quick Nickname & Cloud Username Change ---
  if (guestNickForm) {
    guestNickForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.setNickname(guestNickInput ? guestNickInput.value : '');
      if (res.ok) {
        audio.sfxUnlock();
        if (guestNickMsg) guestNickMsg.textContent = I18n.t('nickSaved', res.nickname);
        renderWalletUI();
        mp.setMyProfile({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
      } else {
        audio.sfxMiss();
        if (guestNickMsg) guestNickMsg.textContent = res.reason;
      }
    });
  }

  if (mpNickForm) {
    mpNickForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const raw = mpNickInput ? mpNickInput.value : '';
      const user = store.getCurrentUser();
      if (user) {
        const res = await store.changeUsername(raw);
        if (res.ok) {
          audio.sfxUnlock();
          if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('userChanged', res.username);
          renderWalletUI();
          mp.setMyProfile({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
        } else {
          audio.sfxMiss();
          if (mpStatusMsg) mpStatusMsg.textContent = res.reason;
        }
      } else {
        const res = store.setNickname(raw);
        if (res.ok) {
          audio.sfxUnlock();
          if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('nickSaved', res.nickname);
          renderWalletUI();
          mp.setMyProfile({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
        } else {
          audio.sfxMiss();
          if (mpStatusMsg) mpStatusMsg.textContent = res.reason;
        }
      }
    });
  }

  if (btnMpOpenAccount) {
    btnMpOpenAccount.addEventListener('click', () => {
      if (multiplayerDialog && multiplayerDialog.open) multiplayerDialog.close();
      renderAccountDialog();
      if (accountDialog && !accountDialog.open) accountDialog.showModal();
    });
  }

  if (changeUsernameForm) {
    changeUsernameForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = changeUsernameForm.querySelector('button[type="submit"]');
      if (btn) btn.disabled = true;
      try {
        const res = await store.changeUsername(changeUsernameInput ? changeUsernameInput.value : '');
        if (res.ok) {
          audio.sfxUnlock();
          if (changeUsernameMsg) changeUsernameMsg.textContent = I18n.t('userChanged', res.username);
          renderWalletUI();
          renderAccountDialog();
          mp.setMyProfile({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
        } else {
          audio.sfxMiss();
          if (changeUsernameMsg) changeUsernameMsg.textContent = res.reason;
        }
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }

  // --- First-Time Skippable Tutorial ---
  const TUTORIAL_DONE_KEY = 'pb_tutorial_done_v1';
  let tutStepIndex = 0;

  function renderTutorialStep() {
    const steps = [
      { icon: '🎵', titleKey: 'tutStep1Title', bodyKey: 'tutStep1Body' },
      { icon: '⚡', titleKey: 'tutStep2Title', bodyKey: 'tutStep2Body' },
      { icon: '👥', titleKey: 'tutStep3Title', bodyKey: 'tutStep3Body' },
    ];
    const safeIdx = Math.max(0, Math.min(steps.length - 1, tutStepIndex));
    const st = steps[safeIdx];
    if (tutKicker) tutKicker.textContent = I18n.t('tutKicker');
    if (tutStepBadge) tutStepBadge.textContent = I18n.t('tutStepOf', safeIdx + 1, steps.length);
    if (tutIcon) tutIcon.textContent = st.icon;
    if (tutTitle) tutTitle.textContent = I18n.t(st.titleKey);
    if (tutBody) tutBody.textContent = I18n.t(st.bodyKey);
    if (btnTutSkip) btnTutSkip.textContent = I18n.t('tutSkip');
    if (btnTutNext) btnTutNext.textContent = safeIdx === steps.length - 1 ? I18n.t('tutStart') : I18n.t('tutNext');
    if (tutDots) {
      tutDots.querySelectorAll('.tut-dot').forEach((d, idx) => {
        d.classList.toggle('tut-dot--active', idx === safeIdx);
      });
    }
  }

  function openTutorial(step = 0) {
    if (!tutorialOverlay) return;
    tutStepIndex = step;
    renderTutorialStep();
    tutorialOverlay.hidden = false;
  }

  function closeTutorial(markDone = true) {
    if (!tutorialOverlay) return;
    tutorialOverlay.hidden = true;
    if (markDone) {
      try { localStorage.setItem(TUTORIAL_DONE_KEY, '1'); } catch {}
    }
  }

  if (btnTutSkip) btnTutSkip.addEventListener('click', () => closeTutorial(true));
  if (btnTutNext) {
    btnTutNext.addEventListener('click', () => {
      if (tutStepIndex < 2) {
        tutStepIndex++;
        audio.sfxSwap();
        renderTutorialStep();
      } else {
        audio.sfxUnlock();
        closeTutorial(true);
      }
    });
  }
  if (btnOpenTutorial) {
    btnOpenTutorial.addEventListener('click', () => {
      if (helpDialog && helpDialog.open) helpDialog.close();
      openTutorial(0);
    });
  }

  // --- Incoming Friend Invites (Cloud Poll + Banner + List) ---
  let pendingInvites = [];
  let activeBannerInvite = null;

  function renderIncomingInvites() {
    if (!mpIncomingList) return;
    mpIncomingList.replaceChildren();
    if (!store.getCurrentUser()) {
      const p = document.createElement('p');
      p.className = 'mp-incoming-empty';
      p.textContent = I18n.t('mpIncomingEmptyGuest');
      mpIncomingList.appendChild(p);
      return;
    }
    if (!pendingInvites.length) {
      const p = document.createElement('p');
      p.className = 'mp-incoming-empty';
      p.textContent = I18n.t('mpIncomingEmpty');
      mpIncomingList.appendChild(p);
      return;
    }
    for (const inv of pendingInvites) {
      const row = document.createElement('div');
      row.className = 'mp-incoming-row';
      const label = document.createElement('span');
      label.textContent = `${inv.fromName} · ${inv.roomCode}`;
      const joinBtn = document.createElement('button');
      joinBtn.type = 'button';
      joinBtn.className = 'px-btn px-btn--cyan px-btn--mini';
      joinBtn.textContent = I18n.t('mpIncomingJoin');
      joinBtn.addEventListener('click', () => {
        void acceptRoomInvite(inv);
      });
      row.append(label, joinBtn);
      mpIncomingList.appendChild(row);
    }
  }

  async function acceptRoomInvite(inv) {
    if (!inv) return;
    if (inviteToastBanner) inviteToastBanner.hidden = true;
    activeBannerInvite = null;
    await store.dismissRoomInvite(inv.id);
    pendingInvites = pendingInvites.filter((x) => x.id !== inv.id);
    renderIncomingInvites();
    openMultiplayer('online');
    if (mpJoinCodeInput) mpJoinCodeInput.value = inv.roomCode;
    mp.joinRoom(inv.roomCode, { name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
  }

  async function refreshIncomingInvites(showBanner = true) {
    if (!store.getCurrentUser()) {
      pendingInvites = [];
      renderIncomingInvites();
      return;
    }
    const res = await store.fetchRoomInvites();
    if (!res.ok) return;
    pendingInvites = res.invites;
    renderIncomingInvites();
    if (showBanner && pendingInvites.length > 0 && state === 'menu' && inviteToastBanner && inviteBannerText) {
      activeBannerInvite = pendingInvites[0];
      inviteBannerText.textContent = I18n.t('mpBannerInvite', activeBannerInvite.fromName, activeBannerInvite.roomCode);
      inviteToastBanner.hidden = false;
    } else if (pendingInvites.length === 0 && inviteToastBanner) {
      inviteToastBanner.hidden = true;
      activeBannerInvite = null;
    }
  }

  if (btnInviteBannerJoin) {
    btnInviteBannerJoin.addEventListener('click', () => {
      if (activeBannerInvite) void acceptRoomInvite(activeBannerInvite);
    });
  }
  if (btnInviteBannerDismiss) {
    btnInviteBannerDismiss.addEventListener('click', async () => {
      const inv = activeBannerInvite;
      activeBannerInvite = null;
      if (inviteToastBanner) inviteToastBanner.hidden = true;
      if (inv) {
        await store.dismissRoomInvite(inv.id);
        pendingInvites = pendingInvites.filter((x) => x.id !== inv.id);
        renderIncomingInvites();
      }
    });
  }
  if (btnMpRefreshInvites) {
    btnMpRefreshInvites.addEventListener('click', () => { void refreshIncomingInvites(false); });
  }

  // --- Invite Friend by Username ---
  if (mpInviteUserForm) {
    mpInviteUserForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const targetUser = (mpInviteUserInput && mpInviteUserInput.value.trim()) || '';
      if (!targetUser) return;
      if (btnMpInviteUser) btnMpInviteUser.disabled = true;
      if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('mpInviteSending');
      try {
        if (!mp.roomCode) {
          await mp.createRoom({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
        }
        if (!mp.roomCode) {
          audio.sfxMiss();
          return;
        }
        const res = await store.sendRoomInvite({
          toUsername: targetUser,
          roomCode: mp.roomCode,
          trackId: activeTrack.free ? activeTrack.id : 'starlight-hop',
          fromName: getDisplayName(),
        });
        if (res.ok) {
          audio.sfxUnlock();
          if (mpInviteUserInput) mpInviteUserInput.value = '';
          if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('mpInviteSent', res.invite.toUsername, res.invite.roomCode);
          trackEvent('mp_invite_user', res.invite.roomCode);
        } else {
          audio.sfxMiss();
          if (mpStatusMsg) mpStatusMsg.textContent = res.reason;
        }
      } finally {
        if (btnMpInviteUser) btnMpInviteUser.disabled = false;
      }
    });
  }

  // Global Android / Hardware Back Handler
  window.__pbHandleBack = () => {
    if (window.__pbForceUpdateActive) return false;
    if (tutorialOverlay && !tutorialOverlay.hidden) {
      closeTutorial(true);
      return true;
    }
    const openDialogs = Array.from(document.querySelectorAll('dialog[open]'));
    if (openDialogs.length > 0) {
      const top = openDialogs[openDialogs.length - 1];
      if (top === resultsDialog) returnToMenu();
      else top.close('close');
      return true;
    }
    if (state === 'revive') {
      skipReviveToResults();
      return true;
    }
    if (state === 'stage_clear') {
      continueToNextStage();
      return true;
    }
    if (state === 'playing') {
      togglePause();
      return true;
    }
    if (state === 'paused' || state === 'countdown' || state === 'ended') {
      returnToMenu();
      return true;
    }
    return false;
  };

  // --- Multiplayer Lobby & Local 2P UI Handlers ---
  function switchMpTab(tab) {
    document.querySelectorAll('.mp-tab').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.mpTab === tab)));
    if (mpPanelOnline) mpPanelOnline.hidden = tab !== 'online';
    if (mpPanelLocal2P) mpPanelLocal2P.hidden = tab !== 'local2p';
  }

  function renderMpLobby(lobby) {
    const connected = Boolean(lobby && lobby.role);
    if (mpSetupBox) mpSetupBox.hidden = connected;
    if (mpLobbyBox) mpLobbyBox.hidden = !connected;
    if (!connected) return;
    if (mpRoomCodeVal) mpRoomCodeVal.textContent = lobby.roomCode;
    if (mpPlayerCountVal) mpPlayerCountVal.textContent = I18n.t('mpPlayerCount', lobby.players.length);
    if (btnMpHostStart) {
      btnMpHostStart.hidden = lobby.role !== 'host';
      btnMpHostStart.textContent = I18n.t('mpHostStartBtn', lobby.players.length);
    }
    if (mpLobbyRoster) {
      mpLobbyRoster.replaceChildren();
      for (const p of lobby.players) {
        const row = document.createElement('div');
        row.className = 'mp-roster-item';
        const left = document.createElement('span');
        const skinBadge = p.skin === 'skin-gold' ? ' 👑' : (p.skin === 'skin-cyber' ? ' ⚡' : '');
        left.textContent = `${p.isHost ? '★ ' : ''}${p.name}${skinBadge}`;
        const right = document.createElement('span');
        right.textContent = (Sprites.MEMBERS[p.member] && Sprites.MEMBERS[p.member].label) || p.member;
        row.append(left, right);
        mpLobbyRoster.appendChild(row);
      }
    }
  }

  mp.on('lobby', renderMpLobby);
  mp.on('status', (msg) => { if (mpStatusMsg) mpStatusMsg.textContent = msg; });
  mp.on('start', ({ trackId, delayMs = 0 }) => {
    mpMode = 'online';
    const tr = Tracks.getTrackById(trackId || 'starlight-hop');
    loadTrack(tr);
    if (multiplayerDialog && multiplayerDialog.open) multiplayerDialog.close();
    setModeUI('rhythm');
    const countdownSec = Math.max(0.75, Math.min(2.6, (Number(delayMs) || 2250) / 1000));
    startGame(getDefaultPlayBeat(), countdownSec);
  });

  function openMultiplayer(tab = 'online') {
    if (state === 'playing') togglePause();
    switchMpTab(tab);
    renderWalletUI();
    renderIncomingInvites();
    void refreshIncomingInvites(false);
    if (multiplayerDialog && !multiplayerDialog.open) multiplayerDialog.showModal();
  }

  if (btnMultiplayer) btnMultiplayer.addEventListener('click', () => openMultiplayer('online'));
  if (btnOverlayMultiplayer) btnOverlayMultiplayer.addEventListener('click', () => openMultiplayer('online'));

  document.querySelectorAll('.mp-tab').forEach((b) => {
    b.addEventListener('click', () => switchMpTab(b.dataset.mpTab));
  });

  document.querySelectorAll('.char-pick-btn').forEach((b) => {
    b.addEventListener('click', () => {
      chosenOnlineMember = b.dataset.char;
      document.querySelectorAll('.char-pick-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      mp.setMyProfile({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
    });
  });

  document.querySelectorAll('.p1-char-btn').forEach((b) => {
    b.addEventListener('click', () => {
      local2pCfg.p1Member = b.dataset.char;
      document.querySelectorAll('.p1-char-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });

  document.querySelectorAll('.p2-char-btn').forEach((b) => {
    b.addEventListener('click', () => {
      local2pCfg.p2Member = b.dataset.char;
      document.querySelectorAll('.p2-char-btn').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    });
  });

  if (btnMpCreateRoom) {
    btnMpCreateRoom.addEventListener('click', () => {
      trackEvent('mp_room_create');
      mp.createRoom({ name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
    });
  }

  if (mpJoinForm) {
    mpJoinForm.addEventListener('submit', (e) => {
      e.preventDefault();
      mp.joinRoom(mpJoinCodeInput.value, { name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
    });
  }

  if (btnMpCopyLink) {
    btnMpCopyLink.addEventListener('click', async () => {
      const link = mp.getInviteUrl();
      await copyTextSafely(link);
      if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('mpLinkCopied', link);
    });
  }

  if (btnMpWhatsApp) {
    btnMpWhatsApp.addEventListener('click', () => {
      if (!mp.roomCode) return;
      trackEvent('share_click', 'mp_whatsapp');
      void copyTextSafely(mp.getInviteUrl());
      if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('mpWhatsAppOpening');
      openWhatsAppShare(mp.getWhatsAppInviteText());
    });
  }

  if (btnMpHostStart) {
    btnMpHostStart.addEventListener('click', () => {
      mp.hostStartMatch(activeTrack.free ? activeTrack.id : 'starlight-hop');
    });
  }

  if (btnMpLeave) {
    btnMpLeave.addEventListener('click', () => {
      mp.disconnect();
      mpMode = 'solo';
      if (mpStatusMsg) mpStatusMsg.textContent = I18n.t('mpLeftRoom');
    });
  }

  if (btnStartLocal2P) {
    btnStartLocal2P.addEventListener('click', () => {
      mp.disconnect();
      mpMode = 'local2p';
      local2pCfg.p1Name = (localP1Name && localP1Name.value.trim()) || 'P1';
      local2pCfg.p2Name = (localP2Name && localP2Name.value.trim()) || 'P2';
      if (multiplayerDialog && multiplayerDialog.open) multiplayerDialog.close();
      setModeUI('rhythm');
      startGame(getDefaultPlayBeat());
    });
  }

  // Keyboard Controls (Supports Solo + Split Local 2P: P1=WASD, P2=Arrows!)
  window.addEventListener('keydown', (e) => {
    if (helpDialog.open || settingsDialog.open || shopDialog.open || (accountDialog && accountDialog.open) || (multiplayerDialog && multiplayerDialog.open) || (leaderboardDialog && leaderboardDialog.open) || (dailyRewardDialog && dailyRewardDialog.open)) return;
    if (resultsDialog.open) {
      if (e.code === 'Space' || e.code === 'KeyR') {
        e.preventDefault();
        resultsDialog.close('replay');
      }
      return;
    }
    if (e.target && (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

    if (mpMode === 'local2p') {
      if (e.code === 'KeyA') { e.preventDefault(); keys.left = true; }
      else if (e.code === 'KeyD') { e.preventDefault(); keys.right = true; }
      else if (e.code === 'KeyW' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) triggerJumpPress(); }
      else if (e.code === 'KeyS') { e.preventDefault(); if (!e.repeat) triggerFastDrop(); }
      else if (e.code === 'ArrowLeft') { e.preventDefault(); keys2.left = true; }
      else if (e.code === 'ArrowRight') { e.preventDefault(); keys2.right = true; }
      else if (e.code === 'ArrowUp') { e.preventDefault(); if (!e.repeat) triggerP2Jump(); }
      else if (e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) triggerP2Drop(); }
      else if (e.code === 'KeyP') { e.preventDefault(); if (state === 'playing' || state === 'paused') togglePause(); }
      else if (e.code === 'Escape') {
        if (state === 'playing' || state === 'paused') { e.preventDefault(); togglePause(); }
        else if (state === 'countdown') { e.preventDefault(); returnToMenu(); }
      }
      return;
    }

    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      e.preventDefault();
      if (state === 'playing') takeoverFromAutoPlay();
      keys.left = true;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      e.preventDefault();
      if (state === 'playing') takeoverFromAutoPlay();
      keys.right = true;
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (!e.repeat) triggerJumpPress();
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      keys.down = true;
      if (!e.repeat) triggerFastDrop();
    } else if (e.code === 'KeyF' || e.code === 'KeyE' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      e.preventDefault();
      fireCollectedNotesAtBoss();
    } else if (e.code === 'KeyP') {
      e.preventDefault();
      if (state === 'playing' || state === 'paused') togglePause();
    } else if (e.code === 'Escape') {
      if (state === 'playing' || state === 'paused') { e.preventDefault(); togglePause(); }
      else if (state === 'countdown') { e.preventDefault(); returnToMenu(); }
    } else if (e.code === 'KeyR' && (state === 'playing' || state === 'paused' || state === 'ended')) {
      e.preventDefault();
      const selectedBeat = Number(sectionSelect.value);
      startGame(Number.isFinite(selectedBeat) ? selectedBeat : getDefaultPlayBeat());
    }
  });

  window.addEventListener('keyup', (e) => {
    if (mpMode === 'local2p') {
      if (e.code === 'KeyA') keys.left = false;
      if (e.code === 'KeyD') keys.right = false;
      if (e.code === 'KeyW' || e.code === 'Space') triggerJumpRelease();
      if (e.code === 'ArrowLeft') keys2.left = false;
      if (e.code === 'ArrowRight') keys2.right = false;
      return;
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') triggerJumpRelease();
  });

  window.addEventListener('blur', () => {
    keys.left = false;
    keys.right = false;
    keys.down = false;
    keys2.left = false;
    keys2.right = false;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden && state === 'playing') togglePause();
  });

  if (btnP1Jump) {
    btnP1Jump.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerJumpPress(); });
    btnP1Jump.addEventListener('pointerup', () => triggerJumpRelease());
  }
  if (btnP2Jump) {
    btnP2Jump.addEventListener('pointerdown', (e) => { e.preventDefault(); triggerP2Jump(); });
    btnP2Jump.addEventListener('pointerup', () => {
      if (state === 'playing' && mpMode === 'local2p' && player2.alive) {
        if (player2.vy < -220) player2.vy *= 0.62;
        if (player2.squadJumpVy < -220) player2.squadJumpVy *= 0.65;
      }
    });
  }

  // Pointer / Touch Controls (during Boss Arena, tapping the right side throws balls/notes at Boss!)
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (bossArenaActive && state === 'playing') {
      const rect = canvas.getBoundingClientRect();
      const canvasX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * W;
      if (canvasX > 420) {
        fireCollectedNotesAtBoss();
        return;
      }
    }
    triggerJumpPress();
  });
  canvas.addEventListener('pointerup', () => triggerJumpRelease());

  const bindHold = (el, keyName) => {
    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (state === 'playing') takeoverFromAutoPlay();
      keys[keyName] = true;
    });
    const stop = () => { keys[keyName] = false; };
    el.addEventListener('pointerup', stop);
    el.addEventListener('pointerleave', stop);
    el.addEventListener('pointercancel', stop);
  };
  bindHold(btnTouchLeft, 'left');
  bindHold(btnTouchRight, 'right');

  btnTouchJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    triggerJumpPress();
  });
  btnTouchJump.addEventListener('pointerup', () => triggerJumpRelease());

  btnTouchDrop.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    keys.down = true;
    triggerFastDrop();
  });
  const stopDrop = () => { keys.down = false; };
  btnTouchDrop.addEventListener('pointerup', stopDrop);
  btnTouchDrop.addEventListener('pointerleave', stopDrop);
  btnTouchDrop.addEventListener('pointercancel', stopDrop);

  // Boot Sequence: Cloud Account Sync + Anti-Cheat Payment Return + ?room= Invite Link!
  store.syncFromCloud().then((syncResult) => {
    if (syncResult && syncResult.ok) {
      activeTrack = Tracks.getTrackById(store.getSelectedTrackId());
      loadTrack(activeTrack);
      renderWalletUI();
      void refreshIncomingInvites(true);
    }
  });
  setInterval(() => {
    if (state === 'menu' && !document.hidden && store.getCurrentUser()) {
      void refreshIncomingInvites(true);
    }
  }, 20000);

  store.verifyAndConsumePaymentReturnFromUrl().then((paymentResult) => {
    if (paymentResult && paymentResult.message) {
      showPaymentBanner(paymentResult.message);
      if (paymentResult.ok) {
        activeTrack = Tracks.getTrackById(store.getSelectedTrackId());
        loadTrack(activeTrack);
        renderWalletUI();
      }
    }
  });

  activeTrack = Tracks.getTrackById(store.getSelectedTrackId());
  loadTrack(activeTrack);
  applyLanguage();
  renderWalletUI();

  // Read & strip incoming friend challenge (?challenge=SCORE&from=NAME&track=TRACK_ID)
  try {
    const cUrl = new URL(window.location.href);
    const rawTarget = Number(cUrl.searchParams.get('challenge'));
    if (Number.isFinite(rawTarget) && rawTarget >= 1 && rawTarget <= 99999999) {
      const target = Math.floor(rawTarget);
      const rawFrom = cUrl.searchParams.get('from') || '';
      const from = rawFrom.replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]/g, '').trim().slice(0, 16) || 'Oyuncu';
      const rawTrack = cUrl.searchParams.get('track') || '';
      if (rawTrack && Tracks.TRACKS.some((t) => t.id === rawTrack) && store.isUnlocked(rawTrack)) {
        store.selectTrack(rawTrack);
        activeTrack = Tracks.getTrackById(rawTrack);
        loadTrack(activeTrack);
      }
      activeChallenge = { from, target, trackId: activeTrack.id };
      showPaymentBanner(I18n.t('challengeBanner', from, activeTrack.title.split(' (')[0], formatNum(target)));

      cUrl.searchParams.delete('challenge');
      cUrl.searchParams.delete('from');
      cUrl.searchParams.delete('track');
      const cleanHref = cUrl.pathname + (cUrl.search ? cUrl.search : '') + (cUrl.hash || '');
      window.history.replaceState(null, '', cleanHref);
    }
    const rawCityName = cUrl.searchParams.get('city_name');
    if (rawCityName && window.PBStore && window.PBStore.sanitizeCustomCity) {
      sharedCityConfig = window.PBStore.sanitizeCustomCity({
        name: rawCityName,
        sky: cUrl.searchParams.get('city_sky'),
        arch: cUrl.searchParams.get('city_arch'),
        neon: cUrl.searchParams.get('city_neon'),
        weather: cUrl.searchParams.get('city_weather'),
        road: cUrl.searchParams.get('city_road'),
      });
      ['city_name', 'city_sky', 'city_arch', 'city_neon', 'city_weather', 'city_road'].forEach((k) => cUrl.searchParams.delete(k));
      const cleanHref = cUrl.pathname + (cUrl.search ? cUrl.search : '') + (cUrl.hash || '');
      window.history.replaceState(null, '', cleanHref);
      showPaymentBanner(I18n.t('citySharedBanner', sharedCityConfig.name));
    }
    const rawGhost = cUrl.searchParams.get('ghost');
    if (rawGhost && rawGhost.length <= 1400) {
      try {
        const gObj = JSON.parse(new TextDecoder().decode(base64UrlToBytes(rawGhost)));
        if (gObj && gObj.v === 1 && typeof gObj.t === 'string' && Tracks.TRACKS.some((t) => t.id === gObj.t)) {
          const validMembers = new Set(['NOVA', 'LUNA', 'KAI', 'ZARA']);
          const validSkins = new Set(['skin-classic', 'skin-season', 'skin-cyber', 'skin-gold']);
          const rawSamples = gObj.d ? base64UrlToBytes(gObj.d) : new Uint8Array(0);
          activeGhostRace = {
            name: String(gObj.n || 'Oyuncu').replace(/[<>&"'`\\]/g, '').trim().slice(0, 14) || 'Oyuncu',
            member: validMembers.has(gObj.m) ? gObj.m : 'NOVA',
            skin: validSkins.has(gObj.s) ? gObj.s : 'skin-classic',
            trackId: gObj.t,
            score: Math.max(0, Math.min(5000000, Math.floor(Number(gObj.sc) || 0))),
            samples: rawSamples,
          };
          loadTrack(Tracks.getTrackById(activeGhostRace.trackId));
          trackEvent('ghost_race_start', activeGhostRace.trackId);
          showPaymentBanner(I18n.t('ghostBanner', activeGhostRace.name, formatNum(activeGhostRace.score)));
        }
      } catch {}
      cUrl.searchParams.delete('ghost');
      const cleanHref = cUrl.pathname + (cUrl.search ? cUrl.search : '') + (cUrl.hash || '');
      window.history.replaceState(null, '', cleanHref);
    }
  } catch {}

  resetRun(getDefaultPlayBeat());
  trackEvent('page_view');
  trackEvent('session_start', `d${getCohortDays()}`);

  const inviteRoom = mp.readRoomCodeFromUrl();
  if (inviteRoom) {
    openMultiplayer('online');
    if (mpJoinCodeInput) mpJoinCodeInput.value = inviteRoom;
    mp.joinRoom(inviteRoom, { name: getDisplayName(), member: chosenOnlineMember, skin: store.getEquippedSkin() });
  } else {
    let tutorialDone = false;
    try { tutorialDone = Boolean(localStorage.getItem(TUTORIAL_DONE_KEY)); } catch {}
    if (!tutorialDone) {
      openTutorial(0);
    }
  }

  window.addEventListener('pb:portal-lang', () => applyLanguage());
  requestAnimationFrame(loop);
  window.PBPortal?.ready?.();
})();
