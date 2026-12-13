// PIXEL BEAT JUMP - Main 8-Bit Rhythm Platformer Engine + Stripe Store & DJ Studio Controller
(() => {
  const W = 640;
  const H = 360;
  const GROUND_Y = H - 62;
  const BASE_PLAYER_X = 148;
  const GRAVITY = 1580;
  const JUMP_VEL = -545;
  const DOUBLE_JUMP_VEL = -485;
  const PX_PER_BEAT = 132;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // DOM References
  const startOverlay = document.getElementById('startOverlay');
  const overlayTrackTitle = document.getElementById('overlayTrackTitle');
  const activeTrackMeta = document.getElementById('activeTrackMeta');
  const activeTrackDot = document.getElementById('activeTrackDot');
  const screenFrame = document.getElementById('screenFrame');

  const walletPoints = document.getElementById('walletPoints');
  const walletGold = document.getElementById('walletGold');
  const walletVipBadge = document.getElementById('walletVipBadge');

  const paymentBanner = document.getElementById('paymentBanner');
  const paymentBannerText = document.getElementById('paymentBannerText');
  const btnBannerClose = document.getElementById('btnBannerClose');

  const btnShop = document.getElementById('btnShop');
  const btnOverlayShop = document.getElementById('btnOverlayShop');
  const btnPause = document.getElementById('btnPause');
  const btnRestart = document.getElementById('btnRestart');
  const btnMute = document.getElementById('btnMute');
  const btnHelp = document.getElementById('btnHelp');
  const btnSettings = document.getElementById('btnSettings');
  const btnPlay = document.getElementById('btnPlay');
  const btnPlayIntro = document.getElementById('btnPlayIntro');
  const modeBtns = Array.from(document.querySelectorAll('.mode-btn'));

  const timeCurrent = document.getElementById('timeCurrent');
  const timeTotal = document.getElementById('timeTotal');
  const progressFill = document.getElementById('progressFill');
  const progressBar = document.getElementById('progressBar');
  const sectionSelect = document.getElementById('sectionSelect');
  const btnJumpSection = document.getElementById('btnJumpSection');

  const btnTouchLeft = document.getElementById('btnTouchLeft');
  const btnTouchRight = document.getElementById('btnTouchRight');
  const btnTouchJump = document.getElementById('btnTouchJump');
  const btnTouchDrop = document.getElementById('btnTouchDrop');

  // Dialogs
  const shopDialog = document.getElementById('shopDialog');
  const shopPointsVal = document.getElementById('shopPointsVal');
  const shopGoldVal = document.getElementById('shopGoldVal');
  const shopToast = document.getElementById('shopToast');
  const shopTabs = Array.from(document.querySelectorAll('.shop-tab'));
  const shopPanelTracks = document.getElementById('shopPanelTracks');
  const shopPanelPacks = document.getElementById('shopPanelPacks');
  const shopPanelStudio = document.getElementById('shopPanelStudio');
  const studioLockedBox = document.getElementById('studioLockedBox');
  const studioUnlockedBox = document.getElementById('studioUnlockedBox');
  const btnStudioBuyVip = document.getElementById('btnStudioBuyVip');
  const customAudioInput = document.getElementById('customAudioInput');
  const studioStatus = document.getElementById('studioStatus');

  const checkoutDialog = document.getElementById('checkoutDialog');
  const checkoutBadge = document.getElementById('checkoutBadge');
  const checkoutItemTitle = document.getElementById('checkoutItemTitle');
  const checkoutItemDesc = document.getElementById('checkoutItemDesc');
  const checkoutPrice = document.getElementById('checkoutPrice');
  const btnCheckoutCancel = document.getElementById('btnCheckoutCancel');
  const btnCheckoutConfirm = document.getElementById('btnCheckoutConfirm');

  const helpDialog = document.getElementById('helpDialog');
  const settingsDialog = document.getElementById('settingsDialog');
  const optMusicVol = document.getElementById('optMusicVol');
  const optSfxVol = document.getElementById('optSfxVol');
  const optScanlines = document.getElementById('optScanlines');
  const optCameraFx = document.getElementById('optCameraFx');
  const optInteractiveNotes = document.getElementById('optInteractiveNotes');
  const optJumpGuide = document.getElementById('optJumpGuide');
  const btnResetWallet = document.getElementById('btnResetWallet');

  const resultsDialog = document.getElementById('resultsDialog');
  const resGrade = document.getElementById('resGrade');
  const resRewardBanner = document.getElementById('resRewardBanner');
  const resScore = document.getElementById('resScore');
  const resGold = document.getElementById('resGold');
  const resCombo = document.getElementById('resCombo');
  const resAcc = document.getElementById('resAcc');
  const srAnnouncer = document.getElementById('srAnnouncer');

  // Engine Singletons
  const store = new window.PBStore();
  const audio = new window.PBAudioEngine();
  const Sprites = window.PBSprites;

  // Settings
  const settings = {
    cameraFx: true,
    interactiveNotes: true,
    jumpGuide: true,
  };

  // Game State
  let currentTrack = window.PB_TRACKS.getTrackById(store.getSelectedTrackId());
  let chart = window.PB_TRACKS.buildTrackChart(currentTrack);
  let pendingCheckoutItem = null;

  const state = {
    running: false,
    paused: false,
    finished: false,
    mode: 'rhythm', // 'rhythm' | 'arcade' | 'autoplay'
    time: 0,
    beat: 0,
    scrollX: 0,
    activeSectionId: '',
    activeMember: 'NOVA',
    isSquad: false,

    // Player physics
    playerX: BASE_PLAYER_X,
    playerY: GROUND_Y,
    vy: 0,
    onGround: true,
    jumpsLeft: 2,
    coyoteTimer: 0,
    jumpBuffer: 0,
    doubleSpin: 0,
    invulnTimer: 0,
    shakeTimer: 0,
    tiltDeg: 0,

    // Scoring
    score: 0,
    gold: 0,
    combo: 0,
    maxCombo: 0,
    hype: 80,
    lives: 3,
    notesHit: 0,
    notesTotal: 0,

    // Visual effects
    particles: [],
    floatingTexts: [],
    hitPlatforms: new Set(),
    collectedCoins: new Set(),
    clearedLasers: new Set(),
    hurtLasers: new Set(),
    shownPopups: new Set(),
  };

  const keys = {
    left: false,
    right: false,
    down: false,
  };

  function announce(msg) {
    if (srAnnouncer) srAnnouncer.textContent = msg;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function tierToY(tier) {
    return GROUND_Y - 36 - tier * 36;
  }

  function applyTrackTheme(track) {
    const root = document.documentElement.style;
    root.setProperty('--pb-accent', track.accent || '#ff6ec7');
    root.setProperty('--pb-accent-bright', track.accentBright || '#ffd1ee');
    root.setProperty('--pb-accent-hot', track.accentHot || '#ff3ea8');
    root.setProperty('--pb-accent-dark', track.accentDark || '#7d1e5b');
    root.setProperty('--focus-ring', track.accent || '#ff6ec7');

    overlayTrackTitle.textContent = track.title;
    activeTrackMeta.textContent = `${track.title} · ${track.bpm} BPM · ${track.diffLabel}`;
    activeTrackDot.style.background = track.accent || '#ff6ec7';
    timeTotal.textContent = formatTime(chart.duration);
  }

  function populateSections() {
    sectionSelect.innerHTML = '';
    for (const sec of chart.sections) {
      const opt = document.createElement('option');
      opt.value = sec.id;
      opt.textContent = sec.label;
      sectionSelect.appendChild(opt);
    }
  }

  function loadTrack(track) {
    currentTrack = track;
    chart = window.PB_TRACKS.buildTrackChart(track);
    audio.loadTrack(track);
    applyTrackTheme(track);
    populateSections();
    resetRunState();
  }

  function resetRunState() {
    state.running = false;
    state.paused = false;
    state.finished = false;
    state.time = 0;
    state.beat = 0;
    state.scrollX = 0;
    state.activeSectionId = '';
    state.activeMember = 'NOVA';
    state.isSquad = false;

    state.playerX = BASE_PLAYER_X;
    state.playerY = GROUND_Y;
    state.vy = 0;
    state.onGround = true;
    state.jumpsLeft = 2;
    state.coyoteTimer = 0;
    state.jumpBuffer = 0;
    state.doubleSpin = 0;
    state.invulnTimer = 0;
    state.shakeTimer = 0;
    state.tiltDeg = 0;

    state.score = 0;
    state.gold = 0;
    state.combo = 0;
    state.maxCombo = 0;
    state.hype = 80;
    state.lives = 3;
    state.notesHit = 0;
    state.notesTotal = Math.max(1, chart.platforms.length + chart.squadBeats.length);

    state.particles = [];
    state.floatingTexts = [];
    state.hitPlatforms.clear();
    state.collectedCoins.clear();
    state.clearedLasers.clear();
    state.hurtLasers.clear();
    state.shownPopups.clear();

    btnPause.disabled = true;
    btnPause.textContent = 'DURAKLAT';
    progressFill.style.inlineSize = '0%';
    progressBar.setAttribute('aria-valuenow', '0');
    timeCurrent.textContent = '0:00';
  }

  function updateWalletUi() {
    const pts = store.formatInt(store.getPoints());
    const gold = store.formatInt(store.getTotalGold());
    walletPoints.textContent = pts;
    walletGold.textContent = gold;
    shopPointsVal.textContent = pts;
    shopGoldVal.textContent = gold;

    const vip = store.isVip();
    walletVipBadge.hidden = !vip;
    studioLockedBox.hidden = vip;
    studioUnlockedBox.hidden = !vip;
  }

  store.onChange(() => {
    updateWalletUi();
    if (shopDialog.open) renderShop();
  });

  function showPaymentBanner(msg) {
    paymentBannerText.textContent = `✓ ${msg}`;
    paymentBanner.hidden = false;
    announce(msg);
  }

  btnBannerClose.addEventListener('click', () => {
    paymentBanner.hidden = true;
  });

  function getSectionAtBeat(beat) {
    for (let i = chart.sections.length - 1; i >= 0; i--) {
      if (beat >= chart.sections[i].startBeat) return chart.sections[i];
    }
    return chart.sections[0];
  }

  function spawnParticles(x, y, color, count = 8, isNote = false) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const spd = 65 + Math.random() * 145;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 65,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.75,
        size: isNote ? 10 : 4,
        symbol: isNote ? (Math.random() > 0.5 ? '♪' : '♫') : null,
      });
    }
  }

  function spawnFloatingText(x, y, text, color = '#ffffff', big = false) {
    state.floatingTexts.push({
      x,
      y,
      text,
      color,
      big,
      life: big ? 1.05 : 0.72,
      maxLife: big ? 1.05 : 0.72,
    });
  }

  function triggerJump() {
    if (!state.running || state.paused) return;
    if (state.mode === 'autoplay') {
      // Smooth manual takeover!
      setMode('rhythm');
      spawnFloatingText(state.playerX, state.playerY - 48, 'MANUEL KONTROL!', '#5ceeff', true);
    }
    state.jumpBuffer = 0.13;
  }

  function executeJump() {
    if (state.onGround || state.coyoteTimer > 0) {
      state.vy = JUMP_VEL;
      state.onGround = false;
      state.coyoteTimer = 0;
      state.jumpsLeft = 1;
      state.jumpBuffer = 0;
      audio.sfxJump(false);
      spawnParticles(state.playerX, state.playerY, Sprites.getMemberPalette(state.activeMember).primary, 5);
      return true;
    }
    if (state.jumpsLeft > 0) {
      state.vy = DOUBLE_JUMP_VEL;
      state.jumpsLeft--;
      state.doubleSpin = 0.01;
      state.jumpBuffer = 0;
      audio.sfxJump(true);
      spawnParticles(state.playerX, state.playerY - 10, Sprites.getMemberPalette(state.activeMember).bright, 7, true);
      return true;
    }
    return false;
  }

  function startGame(startBeat = 8) {
    if (document.activeElement && typeof document.activeElement.blur === 'function') {
      document.activeElement.blur();
    }
    resetRunState();
    const beatSec = 60 / chart.bpm;
    const startSec = Math.max(0, startBeat * beatSec);
    state.running = true;
    state.paused = false;
    startOverlay.hidden = true;
    btnPause.disabled = false;
    btnPause.textContent = 'DURAKLAT';

    audio.start(startSec);
    state.time = startSec;
    state.beat = startBeat;

    // Immediately sync starting singer & color
    const initSec = getSectionAtBeat(state.beat);
    applySection(initSec, false);
  }

  function applySection(sec, playChime = true) {
    if (!sec) return;
    state.activeSectionId = sec.id;
    state.isSquad = sec.member === 'SQUAD';
    state.activeMember = sec.member === 'SQUAD' ? (sec.lead || 'NOVA') : sec.member;
    if (sectionSelect.value !== sec.id) {
      sectionSelect.value = sec.id;
    }
    if (playChime) {
      audio.sfxSwap();
      const label = state.isSquad ? '4-ÜYE SQUAD!' : `♪ ${state.activeMember}`;
      spawnFloatingText(W / 2, 74, label, Sprites.getMemberPalette(state.activeMember).bright, true);
    }
  }

  function togglePause() {
    if (!state.running || state.finished) return;
    state.paused = !state.paused;
    if (state.paused) {
      audio.pause();
      btnPause.textContent = 'DEVAM ET';
    } else {
      audio.resume();
      btnPause.textContent = 'DURAKLAT';
    }
  }

  function finishRun(cleared = true) {
    if (state.finished) return;
    state.finished = true;
    state.running = false;
    audio.stop();
    btnPause.disabled = true;

    const acc = Math.min(100, Math.round((state.notesHit / Math.max(1, state.notesTotal)) * 100));
    let grade = 'B';
    if (!cleared) grade = 'C';
    else if (acc >= 92 && state.score >= 12000) grade = 'S+';
    else if (acc >= 80) grade = 'S';
    else if (acc >= 65) grade = 'A';

    const reward = store.bankRunRewards({
      trackId: currentTrack.id,
      score: state.score,
      gold: state.gold,
    });

    resGrade.textContent = grade;
    resScore.textContent = String(Math.floor(state.score)).padStart(5, '0');
    resGold.textContent = String(state.gold).padStart(3, '0');
    resCombo.textContent = String(state.maxCombo);
    resAcc.textContent = `${acc}%`;

    const bonusTxt = reward.vipBonus > 0 ? ` (VIP +${store.formatInt(reward.vipBonus)} BONUS!)` : '';
    resRewardBanner.textContent = `+${store.formatInt(reward.earnedPoints)} PUAN CÜZDANA EKLENDİ!${bonusTxt}`;

    if (cleared) audio.sfxUnlock();
    resultsDialog.showModal();
  }

  function setMode(m) {
    state.mode = m;
    for (const btn of modeBtns) {
      btn.setAttribute('aria-pressed', String(btn.dataset.mode === m));
    }
  }

  // Shop Rendering
  function renderShop() {
    updateWalletUi();

    // 1. Tracks Panel
    shopPanelTracks.innerHTML = '';
    for (const track of window.PB_TRACKS.TRACKS) {
      const unlocked = store.isUnlocked(track.id);
      const isSelected = currentTrack.id === track.id;
      const pct = track.pricePoints > 0
        ? Math.min(100, Math.round((store.getPoints() / track.pricePoints) * 100))
        : 100;

      const card = document.createElement('article');
      card.className = `track-card${isSelected ? ' track-card--active' : ''}`;
      card.style.setProperty('--card-accent', track.accent);

      card.innerHTML = `
        <div class="track-card-top">
          <div>
            <h2 class="track-card-title">${track.title}</h2>
            <p class="track-card-sub">${track.artist}</p>
          </div>
          <span class="track-badge">${track.rarity}</span>
        </div>
        <div>
          <p class="track-card-desc">${track.description}</p>
          <div class="track-card-meta">
            <span>♪ ${track.bpm} BPM</span>
            <span>★ ${track.diffLabel}</span>
            <span>${unlocked ? '✓ AÇIK' : `🔒 ${store.formatInt(track.pricePoints)} PUAN`}</span>
          </div>
          ${!unlocked ? `
            <div class="unlock-progress">
              <div class="unlock-progress-label">
                <span>PUAN İLERLEMESİ</span>
                <strong>${pct}% (${store.formatInt(store.getPoints())} / ${store.formatInt(track.pricePoints)})</strong>
              </div>
              <div class="unlock-bar"><div class="unlock-bar-fill" style="inline-size:${pct}%"></div></div>
            </div>
          ` : ''}
        </div>
        <div class="track-card-actions"></div>
      `;

      const actions = card.querySelector('.track-card-actions');
      if (unlocked) {
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = isSelected ? 'px-btn px-btn--gold' : 'px-btn px-btn--pink';
        playBtn.textContent = isSelected ? '▶ SEÇİLİ — OYNA' : '♫ SEÇ VE OYNA';
        playBtn.addEventListener('click', () => {
          store.selectTrack(track.id);
          loadTrack(track);
          shopDialog.close();
          startGame(8);
        });
        actions.appendChild(playBtn);
      } else {
        const ptsBtn = document.createElement('button');
        ptsBtn.type = 'button';
        ptsBtn.className = 'px-btn px-btn--gold';
        ptsBtn.textContent = `★ ${store.formatInt(track.pricePoints)} PUAN`;
        ptsBtn.addEventListener('click', () => {
          const res = store.buyTrackWithPoints(track.id);
          if (res.ok) {
            shopToast.textContent = res.message;
            audio.sfxUnlock();
            loadTrack(track);
            renderShop();
          } else {
            shopToast.textContent = res.reason;
          }
        });

        const buyBtn = document.createElement('button');
        buyBtn.type = 'button';
        buyBtn.className = 'px-btn px-btn--pink';
        buyBtn.textContent = `💳 STRIPE (${store.formatTRY(track.priceTRY)})`;
        buyBtn.addEventListener('click', () => openCheckout(track));

        actions.append(ptsBtn, buyBtn);
      }

      shopPanelTracks.appendChild(card);
    }

    // 2. Packs Panel
    shopPanelPacks.innerHTML = '';
    for (const pack of window.PB_TRACKS.SHOP_PACKS) {
      const ownedVip = pack.kind === 'vip' && store.isVip();
      const card = document.createElement('article');
      card.className = `track-card${ownedVip ? ' track-card--active' : ''}`;
      card.style.setProperty('--card-accent', pack.accent);

      card.innerHTML = `
        <div class="track-card-top">
          <div>
            <h2 class="track-card-title">${pack.title}</h2>
            <p class="track-card-sub">Stripe Güvenli Ödeme</p>
          </div>
          <span class="track-badge">${pack.badge}</span>
        </div>
        <p class="track-card-desc">${pack.description}</p>
        <div class="track-card-actions"></div>
      `;

      const actions = card.querySelector('.track-card-actions');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = ownedVip ? 'px-btn px-btn--gold' : 'px-btn px-btn--pink';
      btn.disabled = ownedVip;
      btn.textContent = ownedVip ? '✓ VIP AKTİF' : `💳 STRIPE İLE AL (${store.formatTRY(pack.priceTRY)})`;
      if (!ownedVip) {
        btn.addEventListener('click', () => openCheckout(pack));
      }
      actions.appendChild(btn);
      shopPanelPacks.appendChild(card);
    }
  }

  function openCheckout(item) {
    pendingCheckoutItem = item;
    checkoutBadge.textContent = 'BiBLoX · POWERED BY STRIPE';
    checkoutItemTitle.textContent = item.title;
    checkoutItemDesc.textContent = item.description || '';
    checkoutPrice.textContent = store.formatTRY(item.priceTRY);
    checkoutDialog.showModal();
  }

  btnCheckoutCancel.addEventListener('click', () => {
    pendingCheckoutItem = null;
    checkoutDialog.close();
  });

  btnCheckoutConfirm.addEventListener('click', () => {
    if (!pendingCheckoutItem) return;
    const res = store.openStripePaymentLink(pendingCheckoutItem);
    if (!res.ok) {
      shopToast.textContent = res.reason;
      checkoutDialog.close();
    }
  });

  // Shop Tabs
  for (const tab of shopTabs) {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      for (const t of shopTabs) {
        t.setAttribute('aria-selected', String(t.dataset.tab === target));
      }
      shopPanelTracks.hidden = target !== 'tracks';
      shopPanelPacks.hidden = target !== 'packs';
      shopPanelStudio.hidden = target !== 'studio';
    });
  }

  btnStudioBuyVip.addEventListener('click', () => {
    const vip = window.PB_TRACKS.getItemById('vip-pass');
    if (vip) openCheckout(vip);
  });

  customAudioInput.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    studioStatus.textContent = 'Şarkı analiz ediliyor...';
    try {
      const ctxAudio = audio.ensureContext();
      const buf = await file.arrayBuffer();
      const decoded = await ctxAudio.decodeAudioData(buf);
      const customTrack = window.PB_TRACKS.buildCustomAudioTrack(file.name, decoded);
      studioStatus.textContent = `✓ ${customTrack.title} (${customTrack.bpm} BPM) hazır!`;
      loadTrack(customTrack);
      shopDialog.close();
      startGame(8);
    } catch {
      studioStatus.textContent = 'Ses dosyası okunamadı. Lütfen geçerli bir MP3 veya WAV dosyası seçin.';
    }
  });

  // Main Update Step
  function update(dt) {
    if (!state.running || state.paused) return;

    audio.update();
    state.time = audio.getCurrentTime();
    const beatSec = 60 / chart.bpm;
    state.beat = Math.max(0, (state.time - chart.beatOffset) / beatSec);

    // Update Timeline UI
    const pct = Math.min(100, (state.time / Math.max(1, chart.duration)) * 100);
    progressFill.style.inlineSize = `${pct.toFixed(1)}%`;
    progressBar.setAttribute('aria-valuenow', String(Math.round(pct)));
    timeCurrent.textContent = formatTime(state.time);

    if (state.time >= chart.duration - 0.15) {
      finishRun(true);
      return;
    }

    // Active Section Tracking
    const sec = getSectionAtBeat(state.beat);
    if (sec && sec.id !== state.activeSectionId) {
      applySection(sec, state.activeSectionId !== '');
    }

    const speedMult = sec && sec.speedMult ? sec.speedMult : 1;
    state.scrollX = state.beat * PX_PER_BEAT * speedMult;

    // Duck auto-lead melody during interactive platform sections when player is in control
    const isPlatformSection = sec && (sec.mode === 'platform' || sec.mode === 'turbo' || sec.mode === 'tilt');
    audio.setAutoLeadDucked(isPlatformSection && state.mode !== 'autoplay');

    // Smooth camera tilt
    const targetTilt = (settings.cameraFx && sec && sec.tiltDeg) ? sec.tiltDeg : 0;
    state.tiltDeg += (targetTilt - state.tiltDeg) * Math.min(1, dt * 4);

    // Popups
    for (const pop of chart.popups) {
      const key = `${pop.beat}:${pop.text}`;
      if (!state.shownPopups.has(key) && state.beat >= pop.beat && state.beat < pop.beat + 1.5) {
        state.shownPopups.add(key);
        const col = pop.style === 'jump' ? '#ffd24c' : Sprites.getMemberPalette(state.activeMember).bright;
        spawnFloatingText(W / 2, H * 0.34, pop.text, col, true);
      }
    }

    // Auto-Play AI
    if (state.mode === 'autoplay') {
      runAutoPlay(sec);
    }

    // Horizontal movement
    const moveSpeed = 240;
    if (keys.left) state.playerX -= moveSpeed * dt;
    if (keys.right) state.playerX += moveSpeed * dt;
    state.playerX = Math.max(58, Math.min(W - 95, state.playerX));

    // Jump buffering & coyote time
    if (state.onGround) state.coyoteTimer = 0.09;
    else state.coyoteTimer = Math.max(0, state.coyoteTimer - dt);

    if (state.jumpBuffer > 0) {
      state.jumpBuffer -= dt;
      executeJump();
    }

    // Gravity & fast drop
    const prevY = state.playerY;
    const extraGrav = keys.down && !state.onGround ? 1400 : 0;
    state.vy += (GRAVITY + extraGrav) * dt;
    state.playerY += state.vy * dt;

    if (state.doubleSpin > 0) {
      state.doubleSpin += dt * 3.8;
      if (state.doubleSpin >= 1) state.doubleSpin = 0;
    }
    if (state.invulnTimer > 0) state.invulnTimer = Math.max(0, state.invulnTimer - dt);
    if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

    let landed = false;

    // Platform Collision & Musical Note Playback
    for (let i = 0; i < chart.platforms.length; i++) {
      const p = chart.platforms[i];
      const px = BASE_PLAYER_X + (p.beat - state.beat) * PX_PER_BEAT;
      const pw = Math.max(36, p.dur * PX_PER_BEAT);
      const py = tierToY(p.tier);

      if (px + pw < -40 || px > W + 40) continue;

      const withinX = state.playerX + 10 >= px && state.playerX - 10 <= px + pw;
      const crossingTop = state.vy >= 0 && prevY <= py + 12 && state.playerY >= py;

      if (withinX && crossingTop) {
        state.playerY = py;
        state.vy = 0;
        state.onGround = true;
        state.jumpsLeft = 2;
        landed = true;

        if (!state.hitPlatforms.has(i)) {
          state.hitPlatforms.add(i);
          state.notesHit++;
          state.combo++;
          if (state.combo > state.maxCombo) state.maxCombo = state.combo;
          const pts = 120 + Math.min(240, state.combo * 12);
          state.score += pts;
          state.hype = Math.min(100, state.hype + 4.5);

          // Play the real musical note of this platform!
          audio.playMusicalNote(p.midi, Math.max(0.16, p.dur * beatSec), true);
          const pal = Sprites.getMemberPalette(state.activeMember);
          spawnParticles(state.playerX, py, pal.bright, 7, true);
          spawnFloatingText(state.playerX, py - 24, `♪${p.note} +${pts}`, pal.bright, false);
        }
        break;
      }
    }

    // Ground Floor Collision
    if (!landed && state.playerY >= GROUND_Y) {
      state.playerY = GROUND_Y;
      state.vy = 0;
      state.onGround = true;
      state.jumpsLeft = 2;
      landed = true;
    }

    if (!landed) {
      state.onGround = false;
    }

    // Coins Collection
    for (let i = 0; i < chart.coins.length; i++) {
      if (state.collectedCoins.has(i)) continue;
      const c = chart.coins[i];
      const cx = BASE_PLAYER_X + (c.beat - state.beat) * PX_PER_BEAT;
      const cy = tierToY(c.tier);
      if (Math.abs(cx - state.playerX) < 22 && Math.abs(cy - (state.playerY - 18)) < 26) {
        state.collectedCoins.add(i);
        state.gold++;
        state.score += 65;
        audio.sfxCoin();
        spawnParticles(cx, cy, '#ffd24c', 6);
      }
    }

    // Squad Chorus Laser Obstacles
    for (let i = 0; i < chart.squadBeats.length; i++) {
      const sb = chart.squadBeats[i];
      const lx = BASE_PLAYER_X + (sb.beat - state.beat) * PX_PER_BEAT;
      const lh = sb.big ? 48 : 32;

      if (!state.clearedLasers.has(i) && lx < state.playerX - 18 && !state.hurtLasers.has(i)) {
        state.clearedLasers.add(i);
        state.notesHit++;
        state.combo++;
        if (state.combo > state.maxCombo) state.maxCombo = state.combo;
        state.score += 180;
        state.hype = Math.min(100, state.hype + 6);
        audio.playMusicalNote(sb.midi, 0.24, true);
        spawnFloatingText(state.playerX, state.playerY - 46, 'JUMP! +180', '#3ce88b', false);
      }

      if (!state.hurtLasers.has(i) && state.invulnTimer <= 0) {
        const hitX = Math.abs(lx - state.playerX) < 14;
        const hitY = state.playerY > GROUND_Y - lh + 6;
        if (hitX && hitY) {
          state.hurtLasers.add(i);
          state.combo = 0;
          state.invulnTimer = 0.85;
          if (settings.cameraFx) state.shakeTimer = 0.24;
          audio.sfxMiss();
          spawnFloatingText(state.playerX, state.playerY - 46, 'ÇARPTIN!', '#ff4a68', true);

          if (state.mode === 'arcade') {
            state.lives--;
            if (state.lives <= 0) {
              finishRun(false);
              return;
            }
          } else {
            state.hype = Math.max(10, state.hype - 18);
          }
        }
      }
    }

    // Update Particles & Floating Text
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.y -= 34 * dt;
      ft.life -= dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }
  }

  function runAutoPlay(sec) {
    // Gently return near BASE_PLAYER_X
    state.playerX += (BASE_PLAYER_X - state.playerX) * 0.08;

    // Jump over upcoming lasers
    for (const sb of chart.squadBeats) {
      const dx = (sb.beat - state.beat) * PX_PER_BEAT;
      if (dx > 12 && dx < 62 && state.onGround) {
        executeJump();
        return;
      }
    }

    // Jump onto upcoming higher note platforms
    for (let i = 0; i < chart.platforms.length; i++) {
      const p = chart.platforms[i];
      const dx = (p.beat - state.beat) * PX_PER_BEAT;
      const py = tierToY(p.tier);
      if (dx > 18 && dx < 76 && py < state.playerY - 12 && state.vy >= -40) {
        executeJump();
        return;
      }
    }
  }

  // Render Frame
  function render() {
    const sec = getSectionAtBeat(state.beat) || chart.sections[0];
    const pal = Sprites.getMemberPalette(state.activeMember);

    ctx.save();

    // Camera Shake & Tilt FX
    if (state.shakeTimer > 0 && settings.cameraFx) {
      const sx = (Math.random() - 0.5) * 10;
      const sy = (Math.random() - 0.5) * 10;
      ctx.translate(sx, sy);
    }
    if (Math.abs(state.tiltDeg) > 0.25 && settings.cameraFx) {
      ctx.translate(W / 2, H / 2);
      ctx.rotate((state.tiltDeg * Math.PI) / 180);
      ctx.scale(1.08, 1.08);
      ctx.translate(-W / 2, -H / 2);
    }

    // Background (Street vs Rooftop Finale)
    if (sec.mode === 'pan_up' || sec.mode === 'rooftop' || sec.mode === 'outro') {
      const panT = sec.mode === 'pan_up'
        ? (state.beat - sec.startBeat) / Math.max(1, sec.endBeat - sec.startBeat)
        : 1;
      Sprites.drawRooftopBackground(ctx, W, H, state.scrollX, state.beat, panT, pal);
    } else {
      Sprites.drawStreetBackground(ctx, W, H, state.scrollX, state.beat, pal, sec.mode === 'turbo');
    }

    // Find next unhit platform for jump guide
    let nextPlatform = null;
    for (let i = 0; i < chart.platforms.length; i++) {
      const p = chart.platforms[i];
      const px = BASE_PLAYER_X + (p.beat - state.beat) * PX_PER_BEAT;
      const pw = Math.max(36, p.dur * PX_PER_BEAT);
      if (px + pw < -20 || px > W + 60) continue;
      if (!nextPlatform && px + pw > state.playerX + 12 && !state.hitPlatforms.has(i)) {
        nextPlatform = { px, py: tierToY(p.tier), idx: i };
      }
      Sprites.drawNotePlatform(
        ctx,
        px,
        tierToY(p.tier),
        pw,
        14,
        p.note,
        pal,
        nextPlatform && nextPlatform.idx === i,
        state.hitPlatforms.has(i),
        state.beat
      );
    }

    // Dotted Jump Arc Guide
    if (settings.jumpGuide && nextPlatform && state.running) {
      Sprites.drawJumpGuide(ctx, state.playerX + 8, state.playerY - 12, nextPlatform.px + 18, nextPlatform.py, pal);
    }

    // Coins
    for (let i = 0; i < chart.coins.length; i++) {
      if (state.collectedCoins.has(i)) continue;
      const c = chart.coins[i];
      const cx = BASE_PLAYER_X + (c.beat - state.beat) * PX_PER_BEAT;
      if (cx < -20 || cx > W + 20) continue;
      Sprites.drawCoin(ctx, cx, tierToY(c.tier), state.time);
    }

    // Lasers (Squad Chorus)
    for (const sb of chart.squadBeats) {
      const lx = BASE_PLAYER_X + (sb.beat - state.beat) * PX_PER_BEAT;
      if (lx < -30 || lx > W + 30) continue;
      Sprites.drawLaser(ctx, lx, GROUND_Y, sb.big, state.beat, pal);
    }

    // Characters: 4-member Squad Relay or Active Solo Singer
    if (state.isSquad) {
      const squadOffsets = [-64, -32, 0, 32];
      Sprites.SQUAD_ORDER.forEach((name, idx) => {
        const isLead = idx === 2;
        const charX = Math.max(26, state.playerX + squadOffsets[idx]);
        const bounce = isLead ? 0 : Math.abs(Math.sin((state.beat + idx * 0.25) * Math.PI)) * -10;
        const charY = isLead ? state.playerY : Math.min(GROUND_Y, state.playerY + bounce);
        Sprites.drawCharacter(ctx, name, charX, charY, {
          onGround: isLead ? state.onGround : charY >= GROUND_Y - 1,
          vy: state.vy,
          time: state.time + idx * 0.12,
          flash: isLead && state.invulnTimer > 0 && Math.floor(state.time * 18) % 2 === 0,
          doubleSpin: isLead ? state.doubleSpin : 0,
        });
      });
    } else {
      Sprites.drawCharacter(ctx, state.activeMember, state.playerX, state.playerY, {
        onGround: state.onGround,
        vy: state.vy,
        time: state.time,
        flash: state.invulnTimer > 0 && Math.floor(state.time * 18) % 2 === 0,
        doubleSpin: state.doubleSpin,
      });
    }

    // Particles (pixels & floating ♪ notes)
    for (const pt of state.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      if (pt.symbol) {
        ctx.font = 'bold 12px monospace';
        ctx.fillText(pt.symbol, Math.round(pt.x), Math.round(pt.y));
      } else {
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      }
      ctx.restore();
    }

    // Floating Popups & Score Feedback
    for (const ft of state.floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.textAlign = 'center';
      ctx.font = ft.big ? 'bold 16px "Press Start 2P", monospace' : 'bold 9px "Press Start 2P", monospace';
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    // Outro Finale Logo
    if (sec.mode === 'outro' && state.running) {
      Sprites.drawOutroLogo(ctx, W, H, state.time, pal);
    }

    ctx.restore();

    // Always draw crisp un-tilted HUD
    Sprites.drawHud(ctx, W, state);
  }

  // Animation Loop
  let lastFrame = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
    lastFrame = now;
    if (!state.running) {
      // Gentle idle animation on title screen
      state.time += dt;
      state.beat = (state.time * 1.4) % 8;
      state.scrollX = state.time * 55;
    } else {
      update(dt);
    }
    render();
    requestAnimationFrame(loop);
  }

  // Keyboard Controls
  window.addEventListener('keydown', (e) => {
    if (shopDialog.open || checkoutDialog.open || helpDialog.open || settingsDialog.open || resultsDialog.open) {
      return;
    }
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      keys.left = true;
    } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      keys.right = true;
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      keys.down = true;
      e.preventDefault();
    } else if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
      e.preventDefault();
      if (!state.running && !startOverlay.hidden) {
        startGame(8);
      } else {
        triggerJump();
      }
    } else if (e.code === 'KeyP') {
      togglePause();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') keys.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') keys.right = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') keys.down = false;
  });

  // Canvas Click / Touch Jump
  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.running && !state.paused) {
      triggerJump();
    }
  });

  // Touch Arcade Deck Buttons
  function bindHold(btn, onDown, onUp) {
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); onDown(); });
    btn.addEventListener('pointerup', onUp);
    btn.addEventListener('pointerleave', onUp);
    btn.addEventListener('pointercancel', onUp);
  }
  bindHold(btnTouchLeft, () => { keys.left = true; }, () => { keys.left = false; });
  bindHold(btnTouchRight, () => { keys.right = true; }, () => { keys.right = false; });
  bindHold(btnTouchDrop, () => { keys.down = true; }, () => { keys.down = false; });
  btnTouchJump.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (!state.running && !startOverlay.hidden) startGame(8);
    else triggerJump();
  });

  // UI Buttons
  for (const btn of modeBtns) {
    btn.addEventListener('click', () => setMode(btn.dataset.mode));
  }

  btnPlay.addEventListener('click', () => startGame(8));
  btnPlayIntro.addEventListener('click', () => startGame(0));
  btnPause.addEventListener('click', togglePause);

  btnRestart.addEventListener('click', () => {
    if (state.running || state.finished) {
      startGame(8);
    } else {
      startOverlay.hidden = false;
      resetRunState();
    }
  });

  btnMute.addEventListener('click', () => {
    const nextMuted = !audio.muted;
    audio.setMuted(nextMuted);
    btnMute.setAttribute('aria-pressed', String(nextMuted));
    btnMute.textContent = nextMuted ? 'SES: KAPALI' : 'SES: AÇIK';
  });

  btnJumpSection.addEventListener('click', () => {
    const sec = chart.sections.find((s) => s.id === sectionSelect.value);
    if (!sec) return;
    if (!state.running) {
      startGame(sec.startBeat);
    } else {
      const secTime = sec.startBeat * (60 / chart.bpm);
      audio.seek(secTime);
      state.time = secTime;
      state.beat = sec.startBeat;
      applySection(sec, true);
    }
  });

  function openShop() {
    if (state.running && !state.paused) togglePause();
    shopToast.textContent = '';
    renderShop();
    shopDialog.showModal();
  }

  btnShop.addEventListener('click', openShop);
  btnOverlayShop.addEventListener('click', openShop);
  btnHelp.addEventListener('click', () => {
    if (state.running && !state.paused) togglePause();
    helpDialog.showModal();
  });
  btnSettings.addEventListener('click', () => {
    if (state.running && !state.paused) togglePause();
    settingsDialog.showModal();
  });

  // Settings Handlers
  optMusicVol.addEventListener('input', () => audio.setMusicVolume(Number(optMusicVol.value) / 100));
  optSfxVol.addEventListener('input', () => audio.setSfxVolume(Number(optSfxVol.value) / 100));
  optScanlines.addEventListener('change', () => screenFrame.classList.toggle('scanlines', optScanlines.checked));
  optCameraFx.addEventListener('change', () => { settings.cameraFx = optCameraFx.checked; });
  optInteractiveNotes.addEventListener('change', () => {
    settings.interactiveNotes = optInteractiveNotes.checked;
    audio.setInteractiveLeadMode(settings.interactiveNotes);
  });
  optJumpGuide.addEventListener('change', () => { settings.jumpGuide = optJumpGuide.checked; });

  btnResetWallet.addEventListener('click', () => {
    store.resetAll();
    loadTrack(window.PB_TRACKS.getTrackById('starlight-hop'));
    settingsDialog.close();
    showPaymentBanner('Yerel cüzdan ve test verileri sıfırlandı.');
  });

  // Results Dialog Actions
  resultsDialog.addEventListener('close', () => {
    const val = resultsDialog.returnValue;
    if (val === 'replay') {
      startGame(8);
    } else if (val === 'shop') {
      startOverlay.hidden = false;
      openShop();
    } else {
      startOverlay.hidden = false;
    }
  });

  // Boot Sequence: Check Stripe Checkout Return URL First!
  const paymentResult = store.consumeStripeReturnFromUrl();
  if (paymentResult && paymentResult.message) {
    showPaymentBanner(paymentResult.message);
  }

  const initialTrack = window.PB_TRACKS.getTrackById(store.getSelectedTrackId());
  loadTrack(initialTrack);
  updateWalletUi();
  requestAnimationFrame(loop);
})();
