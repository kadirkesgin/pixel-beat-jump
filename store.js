// PIXEL BEAT JUMP - Multi-User Accounts, Cross-Device Sync Code, Wallet, Cosmetics, Boosters & Stripe Fulfillment
(() => {
  const GUEST_KEY = 'pb_jump_store_v1';
  const ACCOUNTS_KEY = 'pb_jump_accounts_v1';
  const ACTIVE_USER_KEY = 'pb_jump_active_user_v1';
  const CLOUD_TOKEN_KEY = 'pb_jump_cloud_token_v1';
  const NICKNAME_KEY = 'pb_jump_nickname_v1';
  const FREE_DAILY_MP3_LIMIT = 2;

  function normalizeUsername(raw) {
    return String(raw || '')
      .replace(/[çÇ]/g, 'c')
      .replace(/[ğĞ]/g, 'g')
      .replace(/[ıİ]/g, 'i')
      .replace(/[öÖ]/g, 'o')
      .replace(/[şŞ]/g, 's')
      .replace(/[üÜ]/g, 'u')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, '')
      .slice(0, 20);
  }

  function getAccountApiBase() {
    if (
      window.PB_ANDROID_PLAY ||
      window.location.hostname === 'app.play.biblox.com.tr' ||
      !/^https?:/i.test(window.location.protocol)
    ) {
      return 'https://play.biblox.com.tr';
    }
    return '';
  }

  function daysAgoKey(n) {
    const now = new Date();
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function todayKey() { return daysAgoKey(0); }

  function yesterdayKey() { return daysAgoKey(1); }

  const CHAR_LEVEL_XP = [0, 250, 650, 1200, 2000, 3100, 4500, 6200, 8400, 11000];
  const WEEKLY_FEATURED_POOL = ['neon-rush', 'venom-pulse', 'classic-bit', 'hyper-bounce'];

  function getWeeklyFeaturedTrackId(weekKey = currentIsoWeekKey()) {
    const m = String(weekKey || '').match(/^(\d{4})-W(\d{2})$/);
    if (!m) return 'neon-rush';
    const year = Number(m[1]) || 2027;
    const week = Number(m[2]) || 1;
    return WEEKLY_FEATURED_POOL[(year * 53 + week) % WEEKLY_FEATURED_POOL.length];
  }

  function getCurrentSeasonInfo() {
    const month = new Date().getMonth(); // 0..11
    if (month >= 2 && month <= 4) {
      return { id: 'spring', labelTr: 'İLKBAHAR', labelEn: 'SPRING', top: '#3ce88b', bot: '#ff9ed8', shoe: '#ffffff', accent: '#ff9ed8' };
    }
    if (month >= 5 && month <= 7) {
      return { id: 'summer', labelTr: 'YAZ', labelEn: 'SUMMER', top: '#ff9e42', bot: '#5ceeff', shoe: '#ffd24c', accent: '#ffd24c' };
    }
    if (month >= 8 && month <= 10) {
      return { id: 'autumn', labelTr: 'SONBAHAR', labelEn: 'AUTUMN', top: '#d9534f', bot: '#f5b041', shoe: '#6e3a1f', accent: '#ffd24c' };
    }
    return { id: 'winter', labelTr: 'KIŞ', labelEn: 'WINTER', top: '#5ceeff', bot: '#e8f7ff', shoe: '#3b6db5', accent: '#b7f3ff' };
  }

  const DAILY_REWARDS = [
    { day: 1, kind: 'points', amount: 500, icon: '★', labelTr: '+500 PUAN', labelEn: '+500 PTS' },
    { day: 2, kind: 'points', amount: 1000, icon: '★', labelTr: '+1.000 PUAN', labelEn: '+1,000 PTS' },
    { day: 3, kind: 'booster', booster: 'shield', amount: 1, icon: '🛡️', labelTr: '1x KALKAN', labelEn: '1x SHIELD' },
    { day: 4, kind: 'points', amount: 1500, icon: '★', labelTr: '+1.500 PUAN', labelEn: '+1,500 PTS' },
    { day: 5, kind: 'booster', booster: 'magnet', amount: 1, icon: '🧲', labelTr: '1x MIKNATIS', labelEn: '1x MAGNET' },
    { day: 6, kind: 'booster', booster: 'double', amount: 1, icon: '⚡', labelTr: '1x 2x BOOST', labelEn: '1x 2x BOOST' },
    { day: 7, kind: 'mega', points: 3500, mp3: 1, icon: '👑', labelTr: '+3.500 + 1 MP3', labelEn: '+3.5K + 1 MP3' },
  ];

  const MISSION_TEMPLATES = [
    { type: 'gold_total', baseTarget: 12, step: 6, maxTarget: 50, rewardKind: 'points', rewardAmount: 300, mode: 'add' },
    { type: 'combo_run', baseTarget: 10, step: 3, maxTarget: 30, rewardKind: 'points', rewardAmount: 350, mode: 'max' },
    { type: 'perfect_hits', baseTarget: 8, step: 4, maxTarget: 40, rewardKind: 'shield', rewardAmount: 1, mode: 'add' },
    { type: 'fever_trigger', baseTarget: 1, step: 1, maxTarget: 3, rewardKind: 'points', rewardAmount: 450, mode: 'add' },
    { type: 'pickups', baseTarget: 2, step: 1, maxTarget: 6, rewardKind: 'magnet', rewardAmount: 1, mode: 'add' },
    { type: 'stage_reach', baseTarget: 3, step: 1, maxTarget: 8, rewardKind: 'points', rewardAmount: 400, mode: 'max' },
    { type: 'score_run', baseTarget: 6000, step: 3000, maxTarget: 35000, rewardKind: 'double', rewardAmount: 1, mode: 'max' },
    { type: 'daily_play', baseTarget: 1, step: 0, maxTarget: 1, rewardKind: 'points', rewardAmount: 500, mode: 'add' },
    { type: 'balls_pop', baseTarget: 8, step: 4, maxTarget: 30, rewardKind: 'points', rewardAmount: 350, mode: 'add' },
    { type: 'boss_defeat', baseTarget: 1, step: 1, maxTarget: 3, rewardKind: 'points', rewardAmount: 600, mode: 'add' },
  ];

  const STARTER_MISSIONS = [
    { id: 'starter_gold', type: 'gold_total', target: 10, progress: 0, rewardKind: 'points', rewardAmount: 300, completed: false },
    { id: 'starter_combo', type: 'combo_run', target: 8, progress: 0, rewardKind: 'points', rewardAmount: 300, completed: false },
    { id: 'starter_perfect', type: 'perfect_hits', target: 6, progress: 0, rewardKind: 'shield', rewardAmount: 1, completed: false },
  ];

  const ALLOWED_CHARACTERS = new Set(['NOVA', 'LUNA', 'KAI', 'ZARA']);

  const TROPHY_DEFS = [
    { id: 'boss_mecha', icon: '🤖', color: '#ff52b8' },
    { id: 'boss_octo', icon: '🐙', color: '#5ceeff' },
    { id: 'boss_king', icon: '👑', color: '#ffd24c' },
    { id: 'city_istanbul', icon: '🌉', color: '#ff9e42' },
    { id: 'city_miami', icon: '🌴', color: '#3ce88b' },
    { id: 'city_cairo', icon: '🏜️', color: '#ffe07d' },
    { id: 'rooftop_climber', icon: '🏙️', color: '#c678ff' },
    { id: 'fever_master', icon: '🔥', color: '#ff3ea8' },
  ];
  const ALLOWED_TROPHY_IDS = new Set(TROPHY_DEFS.map((t) => t.id));

  const LEAGUE_TIERS = [
    { id: 'bronze', min: 0, icon: '🥉', color: '#d08b5b' },
    { id: 'silver', min: 5000, icon: '🥈', color: '#cfd9e8' },
    { id: 'gold', min: 20000, icon: '🥇', color: '#ffd24c' },
    { id: 'diamond', min: 60000, icon: '💎', color: '#5ceeff' },
    { id: 'legend', min: 150000, icon: '👑', color: '#ff52b8' },
  ];

  function currentIsoWeekKey() {
    const now = new Date();
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    const week = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
    return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
  }

  const DEFAULT_CUSTOM_CITY = {
    name: 'MY CITY',
    sky: 'sunset',
    arch: 'istanbul',
    neon: '#ff3ea8',
    weather: 'stars',
    road: 'midnight',
  };

  function sanitizeCustomCity(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const validSkies = new Set(['sunset', 'aurora', 'desert', 'ocean', 'bloodmoon']);
    const validArch = new Set(['istanbul', 'towers', 'palms', 'pyramids', 'fantasy']);
    const validNeons = new Set(['#ff3ea8', '#5ceeff', '#ffd24c', '#3ce88b', '#c678ff']);
    const validWeather = new Set(['stars', 'snow', 'fireflies', 'rain']);
    const validRoads = new Set(['midnight', 'neon_grid', 'boardwalk']);
    const cleanName = String(src.name || DEFAULT_CUSTOM_CITY.name)
      .replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]/g, '')
      .trim()
      .toUpperCase()
      .slice(0, 12) || DEFAULT_CUSTOM_CITY.name;
    return {
      name: cleanName,
      sky: validSkies.has(src.sky) ? src.sky : DEFAULT_CUSTOM_CITY.sky,
      arch: validArch.has(src.arch) ? src.arch : DEFAULT_CUSTOM_CITY.arch,
      neon: validNeons.has(src.neon) ? src.neon : DEFAULT_CUSTOM_CITY.neon,
      weather: validWeather.has(src.weather) ? src.weather : DEFAULT_CUSTOM_CITY.weather,
      road: validRoads.has(src.road) ? src.road : DEFAULT_CUSTOM_CITY.road,
    };
  }

  let missionSeq = 1;

  function makeMissionFromTemplate(tpl, completedCount = 0) {
    const tier = Math.min(5, Math.floor(Math.max(0, completedCount) / 3));
    const target = Math.min(tpl.maxTarget, tpl.baseTarget + tier * tpl.step);
    const rewardAmount = tpl.rewardKind === 'points' ? tpl.rewardAmount + tier * 50 : tpl.rewardAmount;
    return {
      id: `${tpl.type}_${Date.now().toString(36)}_${missionSeq++}`,
      type: tpl.type,
      target,
      progress: 0,
      rewardKind: tpl.rewardKind,
      rewardAmount,
      completed: false,
    };
  }

  function ensureMissions(list, completedCount = 0) {
    const valid = Array.isArray(list)
      ? list
          .filter((m) => m && typeof m === 'object' && MISSION_TEMPLATES.some((t) => t.type === m.type))
          .slice(0, 3)
          .map((m) => {
            const target = Math.max(1, Math.floor(Number(m.target) || 10));
            const progress = Math.max(0, Math.min(target, Math.floor(Number(m.progress) || 0)));
            const rewardKind = ['points', 'shield', 'magnet', 'double'].includes(m.rewardKind) ? m.rewardKind : 'points';
            const rewardAmount = Math.max(1, Math.floor(Number(m.rewardAmount) || (rewardKind === 'points' ? 300 : 1)));
            return {
              id: typeof m.id === 'string' && m.id.length > 0 ? m.id.slice(0, 36) : `${m.type}_${missionSeq++}`,
              type: m.type,
              target,
              progress,
              rewardKind,
              rewardAmount,
              completed: Boolean(m.completed || progress >= target),
            };
          })
      : [];

    if (valid.length === 0 && completedCount === 0) {
      return STARTER_MISSIONS.map((m) => ({ ...m }));
    }

    const usedTypes = new Set(valid.map((m) => m.type));
    while (valid.length < 3) {
      const pool = MISSION_TEMPLATES.filter((t) => !usedTypes.has(t.type));
      const pick = (pool.length ? pool : MISSION_TEMPLATES)[Math.floor(Math.random() * (pool.length || MISSION_TEMPLATES.length))];
      valid.push(makeMissionFromTemplate(pick, completedCount));
      usedTypes.add(pick.type);
    }
    return valid;
  }

  function randomSaltHex() {
    const b = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(b);
    else for (let i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  }

  function hashPin(str, salt = '') {
    // Per-account salted hash (never store raw PIN/password)
    const s = `pbj_v10::${salt}::${String(str || '')}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < s.length; i++) {
      const c = s.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
      h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function isAllowedCheckoutUrl(raw) {
    try {
      const u = new URL(raw);
      if (u.protocol !== 'https:') return false;
      const h = u.hostname.toLowerCase();
      return h === 'buy.stripe.com' || h === 'lemonsqueezy.com' || h.endsWith('.lemonsqueezy.com');
    } catch {
      return false;
    }
  }

  function defaultState() {
    return {
      points: 0,
      totalGold: 0,
      unlocked: ['starlight-hop'],
      unlockedCosmetics: ['skin-classic', 'stage-classic'],
      equippedSkin: 'skin-classic',
      equippedStage: 'stage-classic',
      customCity: { ...DEFAULT_CUSTOM_CITY },
      vip: false,
      djUnlimited: false,
      noAds: false,
      dailyMp3Date: todayKey(),
      dailyMp3Used: 0,
      dailyMp3Bonus: 0,
      boosters: {
        shield: 0,
        magnet: 0,
        double: 0,
      },
      boostersMigratedV6: true,
      selectedTrackId: 'starlight-hop',
      bestScores: {},
      bestLap: 1,
      clientId: randomSaltHex(),
      dailyStreak: { count: 0, lastClaimDate: null, freezeWeek: null },
      missions: STARTER_MISSIONS.map((m) => ({ ...m })),
      missionsCompleted: 0,
      runsPlayed: 0,
      rookieGiftClaimed: false,
      dailyChallengeBest: { date: null, score: 0, claimedBonus: false },
      selectedCharacter: 'NOVA',
      trophies: [],
      feverCountTotal: 0,
      weeklyLeague: { week: currentIsoWeekKey(), points: 0 },
      trackStars: {},
      charXp: { NOVA: 0, LUNA: 0, KAI: 0, ZARA: 0 },
      notificationsEnabled: false,
      lastNotifDate: null,
      hapticsEnabled: true,
      processedSessions: [],
      purchases: [],
    };
  }

  function normalizeState(parsed) {
    const base = defaultState();
    if (!parsed || typeof parsed !== 'object') return base;
    const merged = {
      ...base,
      ...parsed,
      unlocked: Array.isArray(parsed.unlocked)
        ? Array.from(new Set(['starlight-hop', ...parsed.unlocked]))
        : base.unlocked,
      unlockedCosmetics: Array.isArray(parsed.unlockedCosmetics)
        ? Array.from(new Set(['skin-classic', 'stage-classic', ...parsed.unlockedCosmetics]))
        : base.unlockedCosmetics,
      boosters: {
        ...base.boosters,
        ...(parsed.boosters && typeof parsed.boosters === 'object' ? parsed.boosters : {}),
      },
      bestScores: parsed.bestScores && typeof parsed.bestScores === 'object' ? parsed.bestScores : {},
      bestLap: Math.max(1, Number(parsed.bestLap) || 1),
      clientId: typeof parsed.clientId === 'string' && /^[0-9a-f]{16,64}$/i.test(parsed.clientId)
        ? parsed.clientId
        : base.clientId,
      dailyStreak: parsed.dailyStreak && typeof parsed.dailyStreak === 'object'
        ? {
            count: Math.max(0, Math.min(7, Math.floor(Number(parsed.dailyStreak.count) || 0))),
            lastClaimDate: typeof parsed.dailyStreak.lastClaimDate === 'string' ? parsed.dailyStreak.lastClaimDate : null,
            freezeWeek: typeof parsed.dailyStreak.freezeWeek === 'string' && /^\d{4}-W\d{2}$/.test(parsed.dailyStreak.freezeWeek)
              ? parsed.dailyStreak.freezeWeek
              : null,
          }
        : base.dailyStreak,
      missionsCompleted: Math.max(0, Math.floor(Number(parsed.missionsCompleted) || 0)),
      missions: ensureMissions(parsed.missions, Math.max(0, Math.floor(Number(parsed.missionsCompleted) || 0))),
      runsPlayed: Math.max(0, Math.floor(Number(parsed.runsPlayed) || 0)),
      rookieGiftClaimed: Boolean(parsed.rookieGiftClaimed),
      dailyChallengeBest: parsed.dailyChallengeBest && typeof parsed.dailyChallengeBest === 'object'
        ? {
            date: typeof parsed.dailyChallengeBest.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.dailyChallengeBest.date)
              ? parsed.dailyChallengeBest.date
              : null,
            score: Math.max(0, Math.floor(Number(parsed.dailyChallengeBest.score) || 0)),
            claimedBonus: Boolean(parsed.dailyChallengeBest.claimedBonus),
          }
        : base.dailyChallengeBest,
      hapticsEnabled: parsed.hapticsEnabled !== false,
      customCity: sanitizeCustomCity(parsed.customCity),
      selectedCharacter: ALLOWED_CHARACTERS.has(parsed.selectedCharacter) ? parsed.selectedCharacter : 'NOVA',
      trophies: Array.isArray(parsed.trophies)
        ? Array.from(new Set(parsed.trophies.filter((id) => typeof id === 'string' && ALLOWED_TROPHY_IDS.has(id))))
        : [],
      feverCountTotal: Math.max(0, Math.floor(Number(parsed.feverCountTotal) || 0)),
      weeklyLeague: (() => {
        const curWeek = currentIsoWeekKey();
        const wl = parsed.weeklyLeague && typeof parsed.weeklyLeague === 'object' ? parsed.weeklyLeague : {};
        const week = typeof wl.week === 'string' && /^\d{4}-W\d{2}$/.test(wl.week) ? wl.week : curWeek;
        return week === curWeek
          ? { week: curWeek, points: Math.max(0, Math.floor(Number(wl.points) || 0)) }
          : { week: curWeek, points: 0 };
      })(),
      trackStars: (() => {
        const src = parsed.trackStars && typeof parsed.trackStars === 'object' ? parsed.trackStars : {};
        const out = {};
        for (const [k, v] of Object.entries(src)) {
          const s = Math.max(0, Math.min(3, Math.floor(Number(v) || 0)));
          if (s > 0 && typeof k === 'string' && k.length <= 32) out[k] = s;
        }
        return out;
      })(),
      charXp: {
        NOVA: Math.max(0, Math.floor(Number(parsed.charXp && parsed.charXp.NOVA) || 0)),
        LUNA: Math.max(0, Math.floor(Number(parsed.charXp && parsed.charXp.LUNA) || 0)),
        KAI: Math.max(0, Math.floor(Number(parsed.charXp && parsed.charXp.KAI) || 0)),
        ZARA: Math.max(0, Math.floor(Number(parsed.charXp && parsed.charXp.ZARA) || 0)),
      },
      notificationsEnabled: Boolean(parsed.notificationsEnabled),
      lastNotifDate: typeof parsed.lastNotifDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.lastNotifDate)
        ? parsed.lastNotifDate
        : null,
      processedSessions: Array.isArray(parsed.processedSessions) ? parsed.processedSessions : [],
      purchases: Array.isArray(parsed.purchases) ? parsed.purchases : [],
    };
    if (merged.dailyMp3Date !== todayKey()) {
      merged.dailyMp3Date = todayKey();
      merged.dailyMp3Used = 0;
      merged.dailyMp3Bonus = 0;
    }
    if (!parsed.boostersMigratedV6) {
      const boughtPack = merged.purchases.some((p) => p.itemId === 'booster-pack');
      if (!boughtPack) {
        merged.boosters = { shield: 0, magnet: 0, double: 0 };
      }
      merged.boostersMigratedV6 = true;
    }
    return merged;
  }

  function mergeStates(target, incoming) {
    const a = normalizeState(target);
    const b = normalizeState(incoming);
    return {
      ...a,
      points: a.points + b.points,
      totalGold: a.totalGold + b.totalGold,
      unlocked: Array.from(new Set([...a.unlocked, ...b.unlocked])),
      unlockedCosmetics: Array.from(new Set([...a.unlockedCosmetics, ...b.unlockedCosmetics])),
      equippedSkin: b.equippedSkin !== 'skin-classic' ? b.equippedSkin : a.equippedSkin,
      equippedStage: b.equippedStage !== 'stage-classic' ? b.equippedStage : a.equippedStage,
      customCity: sanitizeCustomCity(b.customCity && b.customCity.name !== DEFAULT_CUSTOM_CITY.name ? b.customCity : a.customCity),
      vip: Boolean(a.vip || b.vip),
      djUnlimited: Boolean(a.djUnlimited || b.djUnlimited),
      noAds: Boolean(a.noAds || b.noAds),
      boosters: {
        shield: (a.boosters.shield || 0) + (b.boosters.shield || 0),
        magnet: (a.boosters.magnet || 0) + (b.boosters.magnet || 0),
        double: (a.boosters.double || 0) + (b.boosters.double || 0),
      },
      bestLap: Math.max(a.bestLap || 1, b.bestLap || 1),
      bestScores: { ...a.bestScores, ...b.bestScores },
      clientId: a.clientId || b.clientId,
      dailyStreak: (b.dailyStreak && b.dailyStreak.lastClaimDate && (!a.dailyStreak || !a.dailyStreak.lastClaimDate || b.dailyStreak.lastClaimDate >= a.dailyStreak.lastClaimDate))
        ? b.dailyStreak
        : a.dailyStreak,
      missionsCompleted: Math.max(a.missionsCompleted || 0, b.missionsCompleted || 0),
      missions: ensureMissions(
        (b.missionsCompleted || 0) >= (a.missionsCompleted || 0) && Array.isArray(b.missions) && b.missions.length ? b.missions : a.missions,
        Math.max(a.missionsCompleted || 0, b.missionsCompleted || 0)
      ),
      runsPlayed: Math.max(a.runsPlayed || 0, b.runsPlayed || 0),
      rookieGiftClaimed: Boolean(a.rookieGiftClaimed || b.rookieGiftClaimed),
      dailyChallengeBest: (b.dailyChallengeBest && b.dailyChallengeBest.date && (!a.dailyChallengeBest || !a.dailyChallengeBest.date || b.dailyChallengeBest.date > a.dailyChallengeBest.date || (b.dailyChallengeBest.date === a.dailyChallengeBest.date && b.dailyChallengeBest.score >= a.dailyChallengeBest.score)))
        ? b.dailyChallengeBest
        : a.dailyChallengeBest,
      hapticsEnabled: a.hapticsEnabled !== false,
      selectedCharacter: ALLOWED_CHARACTERS.has(b.selectedCharacter) && b.selectedCharacter !== 'NOVA'
        ? b.selectedCharacter
        : (ALLOWED_CHARACTERS.has(a.selectedCharacter) ? a.selectedCharacter : 'NOVA'),
      trophies: Array.from(new Set([...(a.trophies || []), ...(b.trophies || [])]))
        .filter((id) => ALLOWED_TROPHY_IDS.has(id)),
      feverCountTotal: Math.max(a.feverCountTotal || 0, b.feverCountTotal || 0),
      weeklyLeague: (() => {
        const curWeek = currentIsoWeekKey();
        const wa = a.weeklyLeague && a.weeklyLeague.week === curWeek ? (a.weeklyLeague.points || 0) : 0;
        const wb = b.weeklyLeague && b.weeklyLeague.week === curWeek ? (b.weeklyLeague.points || 0) : 0;
        return { week: curWeek, points: Math.max(wa, wb) };
      })(),
      trackStars: (() => {
        const out = { ...(a.trackStars || {}) };
        for (const [k, v] of Object.entries(b.trackStars || {})) {
          out[k] = Math.max(out[k] || 0, Math.max(0, Math.min(3, Math.floor(Number(v) || 0))));
        }
        return out;
      })(),
      charXp: {
        NOVA: Math.max((a.charXp && a.charXp.NOVA) || 0, (b.charXp && b.charXp.NOVA) || 0),
        LUNA: Math.max((a.charXp && a.charXp.LUNA) || 0, (b.charXp && b.charXp.LUNA) || 0),
        KAI: Math.max((a.charXp && a.charXp.KAI) || 0, (b.charXp && b.charXp.KAI) || 0),
        ZARA: Math.max((a.charXp && a.charXp.ZARA) || 0, (b.charXp && b.charXp.ZARA) || 0),
      },
      notificationsEnabled: Boolean(a.notificationsEnabled || b.notificationsEnabled),
      lastNotifDate: a.lastNotifDate || b.lastNotifDate || null,
      processedSessions: Array.from(new Set([...a.processedSessions, ...b.processedSessions])).slice(-50),
      purchases: [...a.purchases, ...b.purchases].slice(-80),
      boostersMigratedV6: true,
    };
  }

  class PBStore {
    constructor() {
      this._listeners = new Set();
      this.accounts = this._loadAccounts();
      this.activeUsername = this._loadActiveUsername();
      this.cloudToken = this._loadCloudToken();
      this._cloudSyncTimer = null;
      this.state = this._loadCurrentState();

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden') this._flushCloudSync();
      });
      window.addEventListener('pagehide', () => this._flushCloudSync());
    }

    _loadCloudToken() {
      try {
        const tok = localStorage.getItem(CLOUD_TOKEN_KEY);
        return tok && /^[0-9a-f]{32,96}$/i.test(tok) ? tok : null;
      } catch {
        return null;
      }
    }

    _saveCloudToken(tok) {
      this.cloudToken = tok || null;
      try {
        if (this.cloudToken) localStorage.setItem(CLOUD_TOKEN_KEY, this.cloudToken);
        else localStorage.removeItem(CLOUD_TOKEN_KEY);
      } catch {}
    }

    async _cloudFetch(path, { method = 'GET', body = null, keepalive = false } = {}) {
      const url = `${getAccountApiBase()}/api/account${path}`;
      const headers = {};
      if (body !== null) headers['Content-Type'] = 'application/json';
      if (this.cloudToken) headers.Authorization = `Bearer ${this.cloudToken}`;
      try {
        const resp = await fetch(url, {
          method,
          headers,
          body: body !== null ? JSON.stringify(body) : undefined,
          cache: 'no-store',
          keepalive,
        });
        const data = await resp.json().catch(() => ({}));
        return { ok: resp.ok, status: resp.status, networkError: false, data };
      } catch {
        return { ok: false, status: 0, networkError: true, data: {} };
      }
    }

    _scheduleCloudSync(immediate = false) {
      if (!this.activeUsername || !this.cloudToken) return;
      if (immediate) {
        this._flushCloudSync();
        return;
      }
      if (this._cloudSyncTimer) clearTimeout(this._cloudSyncTimer);
      this._cloudSyncTimer = setTimeout(() => {
        this._cloudSyncTimer = null;
        this._flushCloudSync();
      }, 1500);
    }

    _flushCloudSync() {
      if (this._cloudSyncTimer) {
        clearTimeout(this._cloudSyncTimer);
        this._cloudSyncTimer = null;
      }
      if (!this.activeUsername || !this.cloudToken) return;
      void this._cloudFetch('/sync', {
        method: 'POST',
        body: { data: this.state },
        keepalive: true,
      }).then((res) => {
        if (res && res.ok && this.activeUsername && this.accounts[this.activeUsername]) {
          this.accounts[this.activeUsername].updatedAt = res.data.updatedAt || Date.now();
          this._saveAccounts();
        }
      });
    }

    _loadAccounts() {
      try {
        const raw = localStorage.getItem(ACCOUNTS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    }

    _saveAccounts() {
      try {
        localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(this.accounts));
      } catch {}
    }

    _loadActiveUsername() {
      try {
        const u = localStorage.getItem(ACTIVE_USER_KEY);
        return u && this.accounts[u] ? u : null;
      } catch {
        return null;
      }
    }

    _loadCurrentState() {
      if (this.activeUsername && this.accounts[this.activeUsername]) {
        return normalizeState(this.accounts[this.activeUsername].data);
      }
      try {
        const raw = localStorage.getItem(GUEST_KEY);
        return raw ? normalizeState(JSON.parse(raw)) : defaultState();
      } catch {
        return defaultState();
      }
    }

    _ensureToday() {
      const k = todayKey();
      if (this.state.dailyMp3Date !== k) {
        this.state.dailyMp3Date = k;
        this.state.dailyMp3Used = 0;
        this.state.dailyMp3Bonus = 0;
      }
    }

    _save({ syncCloud = true } = {}) {
      try {
        if (this.activeUsername && this.accounts[this.activeUsername]) {
          this.accounts[this.activeUsername].data = this.state;
          this.accounts[this.activeUsername].updatedAt = Date.now();
          this._saveAccounts();
        } else {
          localStorage.setItem(GUEST_KEY, JSON.stringify(this.state));
        }
      } catch {}
      this._emit();
      if (syncCloud) this._scheduleCloudSync(false);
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

    // --- User Accounts & Cross-Device Backup/Restore ---
    getCurrentUser() {
      if (!this.activeUsername || !this.accounts[this.activeUsername]) return null;
      const acct = this.accounts[this.activeUsername];
      return {
        username: acct.username,
        email: acct.email || '',
        createdAt: acct.createdAt,
      };
    }

    _verifyLocalAccount(foundKey, cleanPin) {
      if (!foundKey || !this.accounts[foundKey]) return false;
      const acctSalt = this.accounts[foundKey].pinSalt || '';
      const expectedHash = hashPin(cleanPin, acctSalt);
      const legacyHash = (() => {
        const s = 'pbj_v7::' + String(cleanPin || '');
        let h1 = 0x811c9dc5, h2 = 0x9e3779b9;
        for (let i = 0; i < s.length; i++) {
          const c = s.charCodeAt(i);
          h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
          h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
        }
        return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
      })();
      return this.accounts[foundKey].pinHash === expectedHash || (!acctSalt && this.accounts[foundKey].pinHash === legacyHash);
    }

    _findLocalAccountKey(identifier) {
      const id = String(identifier || '').trim().toLowerCase();
      const norm = normalizeUsername(identifier);
      if (this.accounts[id]) return id;
      if (norm && this.accounts[norm]) return norm;
      for (const k of Object.keys(this.accounts)) {
        if (this.accounts[k].email && this.accounts[k].email === id) return k;
      }
      return null;
    }

    _commitSignedInAccount({ username, email = '', data, pin = '', updatedAt = Date.now(), token = null }) {
      const normData = normalizeState(data);
      const pinSalt = this.accounts[username]?.pinSalt || randomSaltHex();
      const pinHash = pin ? hashPin(pin, pinSalt) : (this.accounts[username]?.pinHash || '');
      this.accounts[username] = {
        username,
        email,
        pinSalt,
        pinHash,
        createdAt: this.accounts[username]?.createdAt || Date.now(),
        updatedAt,
        data: normData,
      };
      this.activeUsername = username;
      this.state = normData;
      if (token) this._saveCloudToken(token);
      try {
        localStorage.setItem(ACTIVE_USER_KEY, username);
        localStorage.removeItem(GUEST_KEY);
      } catch {}
      this._saveAccounts();
      this._emit();
    }

    async registerAccount({ username, email = '', pin }) {
      const cleanUser = normalizeUsername(username);
      const cleanEmail = String(email || '').trim().toLowerCase();
      const cleanPin = String(pin || '').trim();

      if (cleanUser.length < 3 || cleanUser.length > 20) {
        return { ok: false, reason: 'Kullanıcı adı 3-20 karakter (harf/rakam) olmalı.' };
      }
      if (cleanPin.length < 4) {
        return { ok: false, reason: 'Şifre / PIN en az 4 karakter olmalı.' };
      }

      // Preserve & merge any guest wallet/purchases into the brand-new account!
      const guestData = this.activeUsername ? defaultState() : normalizeState(this.state);
      const cloudRes = await this._cloudFetch('/register', {
        method: 'POST',
        body: { username: cleanUser, email: cleanEmail, pin: cleanPin, initialData: guestData },
      });

      if (!cloudRes.networkError) {
        if (!cloudRes.ok) {
          return { ok: false, reason: cloudRes.data.reason || 'Hesap oluşturulamadı.' };
        }
        const u = cloudRes.data.user || { username: cleanUser, email: cleanEmail };
        this._commitSignedInAccount({
          username: u.username,
          email: u.email || '',
          data: cloudRes.data.data || guestData,
          pin: cleanPin,
          updatedAt: cloudRes.data.updatedAt || Date.now(),
          token: cloudRes.data.token,
        });
        return { ok: true, user: this.getCurrentUser(), message: `Hoş geldin @${u.username}! Hesabın buluta kaydedildi, tüm cihazlardan girebilirsin.` };
      }

      // Offline fallback
      if (this.accounts[cleanUser]) {
        return { ok: false, reason: 'Bu kullanıcı adı zaten kayıtlı — "Giriş Yap" sekmesini kullan.' };
      }
      this._commitSignedInAccount({ username: cleanUser, email: cleanEmail, data: guestData, pin: cleanPin });
      return { ok: true, user: this.getCurrentUser(), message: `Hoş geldin @${cleanUser}! Mevcut puanların ve ürünlerin bu cihaza kaydedildi.` };
    }

    async loginAccount({ identifier, pin }) {
      const id = String(identifier || '').trim().toLowerCase();
      const cleanPin = String(pin || '').trim();
      if (!id || !cleanPin) {
        return { ok: false, reason: 'Kullanıcı adı (veya e-posta) ve şifre gir.' };
      }

      const cloudRes = await this._cloudFetch('/login', {
        method: 'POST',
        body: { identifier: id, pin: cleanPin },
      });

      if (!cloudRes.networkError) {
        if (cloudRes.ok) {
          const u = cloudRes.data.user;
          let targetData = normalizeState(cloudRes.data.data);
          let needsPush = false;
          if (!this.activeUsername && this.state.purchases && this.state.purchases.length > 0) {
            targetData = mergeStates(targetData, this.state);
            needsPush = true;
          }
          this._commitSignedInAccount({
            username: u.username,
            email: u.email || '',
            data: targetData,
            pin: cleanPin,
            updatedAt: cloudRes.data.updatedAt || Date.now(),
            token: cloudRes.data.token,
          });
          if (needsPush) this._scheduleCloudSync(true);
          return { ok: true, user: this.getCurrentUser(), message: `Tekrar hoş geldin @${u.username}! Bulut hesabındaki tüm ürünlerin ve puanların yüklendi.` };
        }

        // Seamless one-time migration of pre-cloud localStorage accounts
        if (cloudRes.status === 404) {
          const localKey = this._findLocalAccountKey(id);
          if (localKey && this._verifyLocalAccount(localKey, cleanPin)) {
            const localAcct = this.accounts[localKey];
            let localData = normalizeState(localAcct.data);
            if (!this.activeUsername && this.state.purchases && this.state.purchases.length > 0) {
              localData = mergeStates(localData, this.state);
            }
            const cleanMigratedUser = normalizeUsername(localAcct.username || localKey);
            const migRes = await this._cloudFetch('/register', {
              method: 'POST',
              body: { username: cleanMigratedUser, email: localAcct.email || '', pin: cleanPin, initialData: localData },
            });
            if (migRes.ok && migRes.data && migRes.data.user) {
              this._commitSignedInAccount({
                username: migRes.data.user.username,
                email: migRes.data.user.email || '',
                data: migRes.data.data || localData,
                pin: cleanPin,
                updatedAt: migRes.data.updatedAt || Date.now(),
                token: migRes.data.token,
              });
              return { ok: true, user: this.getCurrentUser(), message: `Hoş geldin @${migRes.data.user.username}! Mevcut hesabın buluta taşındı, artık her cihazdan girebilirsin.` };
            }
          }
        }
        return { ok: false, reason: cloudRes.data.reason || 'Giriş yapılamadı.' };
      }

      // Offline fallback
      const foundKey = this._findLocalAccountKey(id);
      if (!foundKey) {
        return { ok: false, reason: 'Hesap bulunamadı. Yeni hesap oluşturabilir ya da yedek kodunu yükleyebilirsin.' };
      }
      if (!this._verifyLocalAccount(foundKey, cleanPin)) {
        return { ok: false, reason: 'Şifre / PIN hatalı.' };
      }
      let targetData = normalizeState(this.accounts[foundKey].data);
      if (!this.activeUsername && this.state.purchases && this.state.purchases.length > 0) {
        targetData = mergeStates(targetData, this.state);
      }
      this._commitSignedInAccount({
        username: foundKey,
        email: this.accounts[foundKey].email || '',
        data: targetData,
        pin: cleanPin,
      });
      return { ok: true, user: this.getCurrentUser(), message: `Tekrar hoş geldin @${foundKey}! Tüm ürünlerin ve puanların geri yüklendi.` };
    }

    async syncFromCloud() {
      if (!this.activeUsername || !this.cloudToken) return { ok: false };
      const res = await this._cloudFetch('/me', { method: 'GET' });
      if (res.status === 401) {
        this._saveCloudToken(null);
        return { ok: false };
      }
      if (!res.ok || !res.data || !res.data.user) return { ok: false };

      const cloudData = normalizeState(res.data.data);
      const localData = normalizeState(this.state);
      const cloudUpdatedAt = Number(res.data.updatedAt) || 0;
      const localUpdatedAt = Number(this.accounts[this.activeUsername]?.updatedAt) || 0;
      const preferCloud = cloudUpdatedAt >= localUpdatedAt;

      const primary = preferCloud ? cloudData : localData;
      const secondary = preferCloud ? localData : cloudData;
      const mergedBest = { ...secondary.bestScores };
      for (const k of Object.keys(primary.bestScores || {})) {
        mergedBest[k] = Math.max(Number(primary.bestScores[k] || 0), Number(mergedBest[k] || 0));
      }
      const seenPurchases = new Set();
      const mergedPurchases = [];
      for (const p of [...(secondary.purchases || []), ...(primary.purchases || [])]) {
        const key = `${p.itemId}:${p.sessionId}:${p.at}`;
        if (!seenPurchases.has(key)) {
          seenPurchases.add(key);
          mergedPurchases.push(p);
        }
      }

      const merged = normalizeState({
        ...primary,
        unlocked: Array.from(new Set([...(secondary.unlocked || []), ...(primary.unlocked || [])])),
        unlockedCosmetics: Array.from(new Set([...(secondary.unlockedCosmetics || []), ...(primary.unlockedCosmetics || [])])),
        vip: Boolean(primary.vip || secondary.vip),
        djUnlimited: Boolean(primary.djUnlimited || secondary.djUnlimited),
        noAds: Boolean(primary.noAds || secondary.noAds),
        bestLap: Math.max(primary.bestLap || 1, secondary.bestLap || 1),
        bestScores: mergedBest,
        processedSessions: Array.from(new Set([...(secondary.processedSessions || []), ...(primary.processedSessions || [])])).slice(-50),
        purchases: mergedPurchases.slice(-80),
      });

      this.state = merged;
      if (this.accounts[this.activeUsername]) {
        this.accounts[this.activeUsername].email = res.data.user.email || this.accounts[this.activeUsername].email || '';
        this.accounts[this.activeUsername].data = merged;
        this.accounts[this.activeUsername].updatedAt = Math.max(cloudUpdatedAt, localUpdatedAt);
        this._saveAccounts();
      }
      this._emit();
      if (!preferCloud) this._scheduleCloudSync(false);
      return { ok: true, user: this.getCurrentUser() };
    }

    getNickname() {
      try {
        return String(localStorage.getItem(NICKNAME_KEY) || '').trim().slice(0, 20);
      } catch {
        return '';
      }
    }

    setNickname(raw) {
      const clean = String(raw || '')
        .replace(/[<>&"'`\\\u0000-\u001F\u007F]/g, '')
        .trim()
        .slice(0, 20);
      if (clean.length < 2) {
        return { ok: false, reason: 'Kullanıcı adı en az 2 karakter olmalı.' };
      }
      try { localStorage.setItem(NICKNAME_KEY, clean); } catch {}
      this._emit();
      return { ok: true, nickname: clean };
    }

    async changeUsername(newUsername) {
      if (!this.activeUsername || !this.cloudToken) {
        return { ok: false, code: 'unauthorized', reason: 'Kullanıcı adını değiştirmek için bulut hesabına giriş yap.' };
      }
      const cleanNext = normalizeUsername(newUsername);
      if (cleanNext.length < 3 || cleanNext.length > 20) {
        return { ok: false, code: 'invalid_username', reason: 'Kullanıcı adı 3-20 karakter (harf/rakam) olmalı.' };
      }
      const res = await this._cloudFetch('/username', {
        method: 'POST',
        body: { username: cleanNext },
      });
      if (!res.ok || !res.data || !res.data.ok) {
        return {
          ok: false,
          code: res.data?.code || '',
          reason: res.data?.reason || 'Kullanıcı adı şu anda güncellenemedi.',
        };
      }
      const finalUser = res.data.username || cleanNext;
      const oldUser = this.activeUsername;
      if (finalUser !== oldUser && this.accounts[oldUser]) {
        const acct = { ...this.accounts[oldUser], username: finalUser, updatedAt: res.data.updatedAt || Date.now() };
        this.accounts[finalUser] = acct;
        delete this.accounts[oldUser];
        this.activeUsername = finalUser;
        try { localStorage.setItem(ACTIVE_USER_KEY, finalUser); } catch {}
        this._saveAccounts();
      }
      this._emit();
      return { ok: true, username: finalUser };
    }

    async sendRoomInvite({ toUsername, roomCode, trackId, fromName }) {
      const cleanTo = normalizeUsername(toUsername);
      if (cleanTo.length < 3 || cleanTo.length > 20) {
        return { ok: false, code: 'invalid_username', reason: 'Geçerli bir kullanıcı adı gir (3-20 karakter).' };
      }
      const res = await this._cloudFetch('/invite', {
        method: 'POST',
        body: {
          toUsername: cleanTo,
          roomCode: String(roomCode || '').trim().toUpperCase(),
          trackId: String(trackId || 'starlight-hop').trim(),
          fromName: String(fromName || '').trim().slice(0, 20),
        },
      });
      if (res.networkError) {
        return { ok: false, code: 'network', reason: 'Sunucuya bağlanılamadı. İnternet bağlantını kontrol et.' };
      }
      if (!res.ok || !res.data || !res.data.ok) {
        return {
          ok: false,
          code: res.data?.code || '',
          reason: res.data?.reason || 'Davet gönderilemedi.',
        };
      }
      return { ok: true, invite: res.data.invite };
    }

    async fetchRoomInvites() {
      if (!this.activeUsername || !this.cloudToken) {
        return { ok: false, invites: [] };
      }
      const res = await this._cloudFetch('/invites', { method: 'GET' });
      if (!res.ok || !res.data || !Array.isArray(res.data.invites)) {
        return { ok: false, invites: [] };
      }
      return { ok: true, invites: res.data.invites };
    }

    async dismissRoomInvite(inviteId) {
      if (!this.activeUsername || !this.cloudToken) return { ok: false };
      const res = await this._cloudFetch('/invites/dismiss', {
        method: 'POST',
        body: { inviteId: String(inviteId || '') },
      });
      return { ok: Boolean(res.ok) };
    }

    async logoutAccount() {
      this._save({ syncCloud: false });
      if (this.cloudToken) {
        await this._cloudFetch('/logout', { method: 'POST', body: {} }).catch(() => {});
      }
      this._saveCloudToken(null);
      this.activeUsername = null;
      try { localStorage.removeItem(ACTIVE_USER_KEY); } catch {}
      this.state = this._loadCurrentState();
      this._emit();
      return { ok: true, message: 'Hesaptan çıkış yapıldı (ürünlerin bulut hesabında güvenle saklı).' };
    }

    // Portable Cross-Device Restore Code (excludes email & PIN for privacy!)
    exportSyncCode() {
      const user = this.getCurrentUser();
      const payload = {
        v: 1,
        u: user ? user.username : 'misafir',
        d: {
          points: this.state.points,
          totalGold: this.state.totalGold,
          unlocked: this.state.unlocked,
          unlockedCosmetics: this.state.unlockedCosmetics,
          equippedSkin: this.state.equippedSkin,
          equippedStage: this.state.equippedStage,
          vip: this.state.vip,
          djUnlimited: this.state.djUnlimited,
          noAds: this.state.noAds,
          boosters: this.state.boosters,
          bestScores: this.state.bestScores,
          bestLap: this.state.bestLap,
          purchases: this.state.purchases.slice(-30),
        },
      };
      const json = JSON.stringify(payload);
      const encoded = btoa(unescape(encodeURIComponent(json)));
      const chk = hashPin(encoded).slice(0, 6);
      return `PBJ1-${chk}-${encoded}`;
    }

    importSyncCode(rawCode, optionalPin = '') {
      const trimmed = String(rawCode || '').trim();
      const match = /^PBJ1-([0-9a-f]{6})-(.+)$/.exec(trimmed);
      if (!match) {
        return { ok: false, reason: 'Geçersiz hesap yedek kodu. Kod "PBJ1-..." ile başlamalı.' };
      }
      const [, chk, encoded] = match;
      if (hashPin(encoded).slice(0, 6) !== chk) {
        return { ok: false, reason: 'Hesap yedek kodu eksik veya bozuk.' };
      }
      try {
        const json = decodeURIComponent(escape(atob(encoded)));
        const payload = JSON.parse(json);
        if (!payload || !payload.d) return { ok: false, reason: 'Kod içeriği okunamadı.' };
        const restored = normalizeState(payload.d);

        if (this.activeUsername && this.accounts[this.activeUsername]) {
          this.state = mergeStates(this.state, restored);
          this._save();
          return { ok: true, message: `Tüm ürünler ve puanlar @${this.activeUsername} hesabına geri yüklendi!` };
        }

        // If the backup came from a named account and user is not logged in, restore directly as that profile!
        const uname = payload.u && payload.u !== 'misafir' ? payload.u : null;
        if (uname) {
          if (!this.accounts[uname]) {
            this.accounts[uname] = {
              username: uname,
              email: payload.e || '',
              pinHash: hashPin(optionalPin || '1234'),
              createdAt: Date.now(),
              updatedAt: Date.now(),
              data: restored,
            };
          } else {
            this.accounts[uname].data = mergeStates(this.accounts[uname].data, restored);
          }
          this.activeUsername = uname;
          this.state = normalizeState(this.accounts[uname].data);
          try { localStorage.setItem(ACTIVE_USER_KEY, uname); } catch {}
          this._saveAccounts();
          this._emit();
          return { ok: true, message: `@${uname} hesabı ve tüm satın alınan ürünleri bu cihaza geri yüklendi!` };
        }

        this.state = mergeStates(this.state, restored);
        this._save();
        return { ok: true, message: 'Tüm ürünler ve puanlar bu cihaza geri yüklendi!' };
      } catch {
        return { ok: false, reason: 'Hesap kodu çözümlenemedi.' };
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
    getBestLap() { return this.state.bestLap || 1; }
    getPurchases() { return this.state.purchases || []; }
    isVip() { return Boolean(this.state.vip); }
    isDjUnlimited() { return Boolean(this.state.vip || this.state.djUnlimited); }
    isAdFree() { return Boolean(this.state.vip || this.state.noAds); }
    getSelectedTrackId() { return this.state.selectedTrackId || 'starlight-hop'; }
    getEquippedSkin() { return this.state.equippedSkin || 'skin-classic'; }
    getEquippedStage() { return this.state.equippedStage || 'stage-classic'; }
    getSelectedCharacter() {
      const ch = this.state.selectedCharacter;
      return ALLOWED_CHARACTERS.has(ch) ? ch : 'NOVA';
    }
    setSelectedCharacter(id) {
      const clean = ALLOWED_CHARACTERS.has(id) ? id : 'NOVA';
      if (this.state.selectedCharacter === clean) return clean;
      this.state.selectedCharacter = clean;
      this._save();
      this._scheduleCloudSync(true);
      return clean;
    }
    getTrophyDefs() { return TROPHY_DEFS.map((t) => ({ ...t })); }
    getTrophies() { return Array.isArray(this.state.trophies) ? [...this.state.trophies] : []; }
    unlockTrophy(id) {
      if (!ALLOWED_TROPHY_IDS.has(id)) return false;
      if (!Array.isArray(this.state.trophies)) this.state.trophies = [];
      if (this.state.trophies.includes(id)) return false;
      this.state.trophies.push(id);
      this._save();
      this._scheduleCloudSync(true);
      return true;
    }
    getFeverCountTotal() { return Math.max(0, Math.floor(Number(this.state.feverCountTotal) || 0)); }
    incrementFeverCount() {
      this.state.feverCountTotal = Math.max(0, Math.floor(Number(this.state.feverCountTotal) || 0)) + 1;
      const unlockedMaster = this.state.feverCountTotal >= 3 ? this.unlockTrophy('fever_master') : false;
      if (!unlockedMaster) {
        this._save();
        this._scheduleCloudSync(false);
      }
      return { count: this.state.feverCountTotal, unlockedMaster };
    }
    _ensureWeeklyLeagueWeek() {
      const curWeek = currentIsoWeekKey();
      if (!this.state.weeklyLeague || this.state.weeklyLeague.week !== curWeek) {
        this.state.weeklyLeague = { week: curWeek, points: 0 };
      }
      return this.state.weeklyLeague;
    }
    addWeeklyLeaguePoints(amount) {
      const add = Math.max(0, Math.floor(Number(amount) || 0));
      const wl = this._ensureWeeklyLeagueWeek();
      if (add > 0) {
        wl.points = Math.min(99999999, (wl.points || 0) + add);
        this._save();
        this._scheduleCloudSync(true);
      }
      return this.getWeeklyLeagueStatus();
    }
    getWeeklyLeagueStatus() {
      const wl = this._ensureWeeklyLeagueWeek();
      const pts = Math.max(0, Math.floor(Number(wl.points) || 0));
      let idx = 0;
      for (let i = 0; i < LEAGUE_TIERS.length; i++) {
        if (pts >= LEAGUE_TIERS[i].min) idx = i;
      }
      const current = LEAGUE_TIERS[idx];
      const next = idx < LEAGUE_TIERS.length - 1 ? LEAGUE_TIERS[idx + 1] : null;
      const progressPct = next
        ? Math.max(0, Math.min(100, Math.round(((pts - current.min) / (next.min - current.min)) * 100)))
        : 100;
      return {
        week: wl.week,
        points: pts,
        tier: { ...current },
        nextTier: next ? { ...next } : null,
        neededForNext: next ? Math.max(0, next.min - pts) : 0,
        progressPct,
        tiers: LEAGUE_TIERS.map((t) => ({ ...t })),
      };
    }
    sanitizeCustomCity(cfg) { return sanitizeCustomCity(cfg); }
    getCustomCity() { return sanitizeCustomCity(this.state.customCity); }
    isCustomCityUnlocked() {
      return Boolean(this.state.vip || (Array.isArray(this.state.unlockedCosmetics) && this.state.unlockedCosmetics.includes('stage-custom')));
    }
    saveCustomCity(cfg) {
      this.state.customCity = sanitizeCustomCity(cfg);
      if (this.isCustomCityUnlocked()) {
        this.state.equippedStage = 'stage-custom';
      }
      this._save();
      this._scheduleCloudSync(true);
      return this.getCustomCity();
    }
    getBoosterCount(kind) { return Math.max(0, Number(this.state.boosters[kind] || 0)); }

    // Daily Free Custom MP3 Quota
    getDailyMp3Limit() {
      this._ensureToday();
      return FREE_DAILY_MP3_LIMIT + (this.state.dailyMp3Bonus || 0);
    }

    getMp3PlaysRemaining() {
      if (this.isDjUnlimited()) return Infinity;
      this._ensureToday();
      return Math.max(0, this.getDailyMp3Limit() - (this.state.dailyMp3Used || 0));
    }

    canPlayCustomMp3() {
      return this.isDjUnlimited() || this.getMp3PlaysRemaining() > 0;
    }

    consumeCustomMp3Play() {
      if (this.isDjUnlimited()) return true;
      this._ensureToday();
      if (this.getMp3PlaysRemaining() <= 0) return false;
      this.state.dailyMp3Used = (this.state.dailyMp3Used || 0) + 1;
      this._save();
      return true;
    }

    grantRewardedMp3Play() {
      this._ensureToday();
      this.state.dailyMp3Bonus = (this.state.dailyMp3Bonus || 0) + 1;
      this._save();
    }

    grantRewardedPoints(amount = 350) {
      this.state.points += Math.max(0, Math.floor(amount));
      this._save();
    }

    // Tracks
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

    // Cosmetics
    isCosmeticUnlocked(id) {
      const c = window.PB_TRACKS && window.PB_TRACKS.getCosmeticById(id);
      if (c && c.free) return true;
      return this.state.unlockedCosmetics.includes(id);
    }

    equipCosmetic(id) {
      if (!this.isCosmeticUnlocked(id)) return false;
      const c = window.PB_TRACKS && window.PB_TRACKS.getCosmeticById(id);
      if (!c) return false;
      if (c.slot === 'skin') this.state.equippedSkin = c.id;
      else if (c.slot === 'stage') this.state.equippedStage = c.id;
      this._save();
      return true;
    }

    buyCosmeticWithPoints(id) {
      const c = window.PB_TRACKS && window.PB_TRACKS.getCosmeticById(id);
      if (!c) return { ok: false, reason: 'Kozmetik bulunamadı.' };
      if (this.isCosmeticUnlocked(id)) {
        this.equipCosmetic(id);
        return { ok: true, already: true, message: `${c.title} kuşandın!` };
      }
      if (this.state.points < c.pricePoints) {
        const need = c.pricePoints - this.state.points;
        return { ok: false, reason: `${this.formatInt(need)} puan daha gerekli — ya da Stripe ile anında aç!` };
      }
      this.state.points -= c.pricePoints;
      this.state.unlockedCosmetics.push(c.id);
      this.equipCosmetic(c.id);
      return { ok: true, message: `${c.title} açıldı ve kuşandın!` };
    }

    // Boosters
    buyBoosterWithPoints(kind) {
      const b = window.PB_TRACKS && window.PB_TRACKS.BOOSTERS.find((x) => x.id === kind);
      if (!b) return { ok: false, reason: 'Güçlendirici bulunamadı.' };
      if (this.state.points < b.pricePoints) {
        const need = b.pricePoints - this.state.points;
        return { ok: false, reason: `${this.formatInt(need)} puan daha gerekli (veya ₺39,90 Mega Paket ile 15 adet al)!` };
      }
      this.state.points -= b.pricePoints;
      this.state.boosters[kind] = (this.state.boosters[kind] || 0) + 1;
      this._save();
      this._scheduleCloudSync(true);
      return { ok: true, message: `+1 ${b.title} çantana eklendi!` };
    }

    consumeBooster(kind) {
      const cur = this.getBoosterCount(kind);
      if (cur <= 0) return false;
      this.state.boosters[kind] = cur - 1;
      this._save();
      return true;
    }

    bankRunRewards({ trackId, score, gold, lap = 1, doubleActive = false, completed = false }) {
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cleanGold = Math.max(0, Math.floor(Number(gold) || 0));
      let basePoints = Math.max(0, Math.round(cleanScore * 0.03 + cleanGold * 2) + (completed ? 500 : 0));
      if (doubleActive) basePoints *= 2;
      const earnedPoints = this.state.vip ? Math.round(basePoints * 1.5) : basePoints;
      const vipBonus = earnedPoints - basePoints;

      this.state.points += earnedPoints;
      this.state.totalGold += cleanGold;
      if (lap > (this.state.bestLap || 1)) this.state.bestLap = lap;

      if (trackId) {
        const prev = this.state.bestScores[trackId] || 0;
        if (cleanScore > prev) this.state.bestScores[trackId] = cleanScore;
      }

      this._save();
      this._scheduleCloudSync(true);
      return {
        earnedPoints,
        vipBonus,
        totalPoints: this.state.points,
        bestScore: trackId ? this.state.bestScores[trackId] : cleanScore,
      };
    }

    buyTrackWithPoints(trackId) {
      const track = window.PB_TRACKS && window.PB_TRACKS.getTrackById(trackId);
      if (!track || track.id !== trackId) return { ok: false, reason: 'Şarkı bulunamadı.' };
      if (this.isUnlocked(trackId)) return { ok: true, already: true, message: `${track.title} zaten açık!` };
      if (this.state.points < track.pricePoints) {
        const need = track.pricePoints - this.state.points;
        return { ok: false, reason: `${this.formatInt(need)} puan daha gerekli — ya da Stripe ile anında aç!` };
      }
      this.state.points -= track.pricePoints;
      if (!this.state.unlocked.includes(trackId)) this.state.unlocked.push(trackId);
      this.state.selectedTrackId = trackId;
      this._save();
      this._scheduleCloudSync(true);
      return { ok: true, message: `${track.title} puanla açıldı ve seçildi!` };
    }

    getCheckoutInfo(item) {
      if (!item) return null;
      const lsMap = (window.PB_PAYMENT_CONFIG && window.PB_PAYMENT_CONFIG.lemonSqueezyLinks) || {};
      const lsUrl = String(item.lemonSqueezyUrl || lsMap[item.id] || '').trim();
      if (lsUrl && isAllowedCheckoutUrl(lsUrl)) {
        return { provider: 'lemonsqueezy', label: 'LEMON SQUEEZY', url: lsUrl };
      }
      if (item.stripePaymentLink && isAllowedCheckoutUrl(item.stripePaymentLink)) {
        return { provider: 'stripe', label: 'STRIPE', url: item.stripePaymentLink };
      }
      return null;
    }

    openStripePaymentLink(item) {
      const info = this.getCheckoutInfo(item);
      if (!info) {
        return { ok: false, reason: 'Bu ürün için ödeme bağlantısı bulunamadı.' };
      }
      const user = this.getCurrentUser();
      let targetUrl = info.url;
      if (user) {
        const sep = targetUrl.includes('?') ? '&' : '?';
        if (info.provider === 'lemonsqueezy') {
          targetUrl += `${sep}checkout[custom][username]=${encodeURIComponent(user.username)}`;
          if (user.email) targetUrl += `&checkout[email]=${encodeURIComponent(user.email)}`;
        } else {
          targetUrl += `${sep}client_reference_id=${encodeURIComponent(user.username)}`;
          if (user.email) targetUrl += `&prefilled_email=${encodeURIComponent(user.email)}`;
        }
      }
      window.location.assign(targetUrl);
      return { ok: true, provider: info.provider };
    }

    fulfillPaidItem(itemId, sessionId, { refresh = false } = {}) {
      if (refresh) {
        this.accounts = this._loadAccounts();
        this.state = this._loadCurrentState();
      }
      const item = window.PB_TRACKS && window.PB_TRACKS.getItemById(itemId);
      if (!item) return { ok: false, reason: 'Bilinmeyen ürün kodu.' };
      const cleanSession = String(sessionId || '').trim();
      if (cleanSession && (this.state.processedSessions.includes(cleanSession) ||
          this.state.purchases.some(purchase => purchase.sessionId === cleanSession))) {
        return { ok: false, duplicate: true, item, message: `Bu ödeme (${item.title}) zaten hesabına tanımlanmış.` };
      }

      let message = '';
      if (item.kind === 'vip') {
        this.state.vip = true;
        this.state.djUnlimited = true;
        this.state.noAds = true;
        for (const t of window.PB_TRACKS.TRACKS) {
          if (!this.state.unlocked.includes(t.id)) this.state.unlocked.push(t.id);
        }
        for (const cid of ['stage-istanbul', 'stage-miami', 'stage-cairo', 'stage-tokyo', 'stage-custom']) {
          if (!this.state.unlockedCosmetics.includes(cid)) this.state.unlockedCosmetics.push(cid);
        }
        message = 'VIP ALL-ACCESS PASS aktif! Tüm şarkılar, Özel Şehir Stüdyosu, ∞ MP3, Reklamsız mod ve +%50 puan bonusu açıldı!';
      } else if (item.kind === 'dj_pass') {
        this.state.djUnlimited = true;
        message = 'SINIRSIZ DJ PASS aktif! Artık günlük sınır olmadan ∞ sınırsız kendi MP3 şarkını oynayabilirsin!';
      } else if (item.kind === 'no_ads') {
        this.state.noAds = true;
        message = 'REKLAMSIZ DENEYİM aktif! Tüm reklamlar kalıcı olarak kaldırıldı!';
      } else if (item.kind === 'booster_pack') {
        this.state.boosters.shield = (this.state.boosters.shield || 0) + 5;
        this.state.boosters.magnet = (this.state.boosters.magnet || 0) + 5;
        this.state.boosters.double = (this.state.boosters.double || 0) + 5;
        message = 'MEGA GÜÇLENDİRİCİ PAKETİ eklendi! +5 Kalkan, +5 Altın Mıknatısı, +5 2x Boost çantanda!';
      } else if (item.kind === 'skin' || item.kind === 'stage') {
        if (!this.state.unlockedCosmetics.includes(item.id)) this.state.unlockedCosmetics.push(item.id);
        if (item.slot === 'skin') this.state.equippedSkin = item.id;
        if (item.slot === 'stage') this.state.equippedStage = item.id;
        message = `${item.title} satın alındı ve hemen aktif edildi!`;
      } else if (item.kind === 'points') {
        const pts = Number(item.points) || 0;
        this.state.points += pts;
        message = `${this.formatInt(pts)} PUAN cüzdanına eklendi!`;
      } else {
        if (!this.state.unlocked.includes(item.id)) this.state.unlocked.push(item.id);
        this.state.selectedTrackId = item.id;
        message = `${item.title} satın alındı, açıldı ve çalmaya hazır!`;
      }

      if (cleanSession) {
        this.state.processedSessions.push(cleanSession);
        if (this.state.processedSessions.length > 50) this.state.processedSessions = this.state.processedSessions.slice(-50);
      }
      this.state.purchases.push({
        itemId: item.id,
        title: item.title,
        priceTRY: item.priceTRY || 0,
        sessionId: cleanSession || 'manual',
        at: Date.now(),
      });

      this._save();
      if (refresh) {
        this.accounts = this._loadAccounts();
        this.state = this._loadCurrentState();
        if (!this.state.purchases.some(purchase => purchase.sessionId === cleanSession)) {
          return { ok: false, reason: 'Satın alma cihazda kaydedilemedi.' };
        }
      }
      this._scheduleCloudSync(true);
      const user = this.getCurrentUser();
      const suffix = user ? ` (@${user.username} hesabına kaydedildi)` : '';
      return { ok: true, item, message: message + suffix };
    }

    async verifyAndConsumePaymentReturnFromUrl() {
      try {
        const url = new URL(window.location.href);
        const paid = url.searchParams.get('paid');
        const sessionId = url.searchParams.get('session_id') || url.searchParams.get('order_id');
        const provider = url.searchParams.get('provider') || '';
        if (!paid) return null;

        url.searchParams.delete('paid');
        url.searchParams.delete('session_id');
        url.searchParams.delete('order_id');
        url.searchParams.delete('provider');
        const cleanHref = url.pathname + (url.search ? url.search : '') + (url.hash || '');
        window.history.replaceState(null, '', cleanHref);

        if (!sessionId || sessionId.length < 4) {
          return { ok: false, message: 'Ödeme doğrulama kodu eksik. Lütfen ödeme işlemini tamamlayın.' };
        }

        const q = new URLSearchParams({ session_id: sessionId });
        if (provider) q.set('provider', provider);
        const response = await fetch(`/api/verify-session?${q.toString()}`, { cache: 'no-store' });
        const proof = response.ok && await response.json();
        if (!proof?.paid || proof.itemId !== paid) {
          return { ok: false, message: 'Ödeme doğrulanamadı. Ödeme yaptıysan makbuzunla destek ekibine başvur.' };
        }

        return this.fulfillPaidItem(paid, sessionId);
      } catch {
        return null;
      }
    }

    consumeStripeReturnFromUrl() {
      return null;
    }

    getLeaderboardPlayerKey() {
      const user = this.getCurrentUser();
      if (user && user.username) return `u:${user.username}`;
      return `g:${this.state.clientId}`;
    }

    getWeeklyFeaturedTrackId() {
      return getWeeklyFeaturedTrackId(currentIsoWeekKey());
    }

    isWeeklyFeaturedTrack(trackId) {
      return Boolean(trackId && trackId === this.getWeeklyFeaturedTrackId());
    }

    isTrackPlayable(trackId) {
      return this.isUnlocked(trackId) || this.isWeeklyFeaturedTrack(trackId);
    }

    getTrackStars(trackId) {
      if (!trackId || !this.state.trackStars) return 0;
      return Math.max(0, Math.min(3, Math.floor(Number(this.state.trackStars[trackId]) || 0)));
    }

    recordTrackMastery(trackId, score, acc) {
      if (!trackId) return { stars: 0, prevStars: 0, improved: false };
      if (!this.state.trackStars || typeof this.state.trackStars !== 'object') this.state.trackStars = {};
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cleanAcc = Math.max(0, Math.min(100, Math.floor(Number(acc) || 0)));
      let earned = 0;
      if (cleanScore >= 30000 && cleanAcc >= 88) earned = 3;
      else if (cleanScore >= 15000 && cleanAcc >= 75) earned = 2;
      else if (cleanScore >= 5000 || cleanAcc >= 60) earned = 1;
      const prevStars = this.getTrackStars(trackId);
      const improved = earned > prevStars;
      if (improved) {
        this.state.trackStars[trackId] = earned;
        this._save();
        this._scheduleCloudSync(true);
      }
      return { stars: Math.max(prevStars, earned), earned, prevStars, improved };
    }

    getCharacterLevelInfo(member) {
      const m = ALLOWED_CHARACTERS.has(member) ? member : 'NOVA';
      const xp = Math.max(0, Math.floor(Number(this.state.charXp && this.state.charXp[m]) || 0));
      let level = 1;
      for (let i = 0; i < CHAR_LEVEL_XP.length; i++) {
        if (xp >= CHAR_LEVEL_XP[i]) level = i + 1;
      }
      const curFloor = CHAR_LEVEL_XP[level - 1] || 0;
      const nextXp = level < CHAR_LEVEL_XP.length ? CHAR_LEVEL_XP[level] : null;
      const pct = nextXp
        ? Math.max(0, Math.min(100, Math.round(((xp - curFloor) / (nextXp - curFloor)) * 100)))
        : 100;
      return {
        member: m,
        xp,
        level,
        nextLevelXp: nextXp,
        pct,
        scoreBonusPct: Math.min(18, (level - 1) * 2),
      };
    }

    addCharacterXp(member, xpAmount) {
      const m = ALLOWED_CHARACTERS.has(member) ? member : 'NOVA';
      const add = Math.max(0, Math.floor(Number(xpAmount) || 0));
      if (!this.state.charXp || typeof this.state.charXp !== 'object') {
        this.state.charXp = { NOVA: 0, LUNA: 0, KAI: 0, ZARA: 0 };
      }
      const prev = this.getCharacterLevelInfo(m);
      if (add > 0) {
        this.state.charXp[m] = Math.min(999999, (this.state.charXp[m] || 0) + add);
        this._save();
        this._scheduleCloudSync(true);
      }
      const next = this.getCharacterLevelInfo(m);
      return {
        member: m,
        prevLevel: prev.level,
        level: next.level,
        leveledUp: next.level > prev.level,
        xp: next.xp,
        pct: next.pct,
        scoreBonusPct: next.scoreBonusPct,
      };
    }

    isNotificationsEnabled() {
      return Boolean(this.state.notificationsEnabled);
    }

    setNotificationsEnabled(val) {
      this.state.notificationsEnabled = Boolean(val);
      this._save();
    }

    canSendNotificationToday() {
      return Boolean(this.state.notificationsEnabled && this.state.lastNotifDate !== todayKey());
    }

    markNotificationSentToday() {
      this.state.lastNotifDate = todayKey();
      this._save();
    }

    getDailyStreakStatus() {
      const today = todayKey();
      const yesterday = yesterdayKey();
      const twoDaysAgo = daysAgoKey(2);
      const curWeek = currentIsoWeekKey();
      const st = this.state.dailyStreak || { count: 0, lastClaimDate: null, freezeWeek: null };
      const count = Math.max(0, Math.min(7, Math.floor(Number(st.count) || 0)));
      const last = st.lastClaimDate || null;
      const claimedToday = last === today;
      const freezeAvailable = st.freezeWeek !== curWeek;
      const usedFreeze = !claimedToday && last === twoDaysAgo && count > 0 && freezeAvailable;
      const continuing = last === yesterday || usedFreeze;
      const nextDay = claimedToday
        ? Math.min(7, Math.max(1, count))
        : (continuing ? (count % 7) + 1 : 1);
      const streakCount = claimedToday ? count : (continuing ? count : 0);
      return {
        rewards: DAILY_REWARDS,
        claimedToday,
        canClaim: !claimedToday,
        streakCount,
        nextDay,
        freezeAvailable,
        usedFreeze,
      };
    }

    claimDailyReward() {
      const status = this.getDailyStreakStatus();
      if (status.claimedToday) {
        return { ok: false, already: true };
      }
      const nextDay = status.nextDay;
      const prevFreezeWeek = (this.state.dailyStreak && this.state.dailyStreak.freezeWeek) || null;
      const freezeWeek = status.usedFreeze ? currentIsoWeekKey() : prevFreezeWeek;
      const reward = DAILY_REWARDS.find((r) => r.day === nextDay) || DAILY_REWARDS[0];
      this.state.dailyStreak = { count: nextDay, lastClaimDate: todayKey(), freezeWeek };
      this._ensureToday();

      if (reward.kind === 'points') {
        this.state.points += reward.amount;
      } else if (reward.kind === 'booster') {
        this.state.boosters[reward.booster] = (this.state.boosters[reward.booster] || 0) + reward.amount;
      } else if (reward.kind === 'mega') {
        this.state.points += reward.points;
        this.state.dailyMp3Bonus = (this.state.dailyMp3Bonus || 0) + reward.mp3;
      }

      this._save();
      this._scheduleCloudSync(true);
      return { ok: true, day: nextDay, reward, usedFreeze: Boolean(status.usedFreeze) };
    }

    getMissions() {
      this.state.missions = ensureMissions(this.state.missions, this.state.missionsCompleted || 0);
      return this.state.missions.map((m) => ({ ...m }));
    }

    recordMissionProgress(type, value = 1, { mode = 'add' } = {}) {
      this.state.missions = ensureMissions(this.state.missions, this.state.missionsCompleted || 0);
      const val = Math.max(0, Math.floor(Number(value) || 0));
      if (val <= 0) return [];
      const newlyCompleted = [];
      let changed = false;

      for (const m of this.state.missions) {
        if (m.completed || m.type !== type) continue;
        const nextProg = mode === 'max'
          ? Math.max(m.progress, val)
          : m.progress + val;
        if (nextProg !== m.progress) {
          m.progress = Math.min(m.target, nextProg);
          changed = true;
        }
        if (m.progress >= m.target) {
          m.completed = true;
          this.state.missionsCompleted = (this.state.missionsCompleted || 0) + 1;
          if (m.rewardKind === 'points') {
            this.state.points += m.rewardAmount;
          } else if (['shield', 'magnet', 'double'].includes(m.rewardKind)) {
            this.state.boosters[m.rewardKind] = (this.state.boosters[m.rewardKind] || 0) + m.rewardAmount;
          }
          newlyCompleted.push({ ...m });
          changed = true;
        }
      }

      if (changed) {
        this._save();
        if (newlyCompleted.length > 0) this._scheduleCloudSync(true);
      }
      return newlyCompleted;
    }

    rotateCompletedMissions() {
      this.state.missions = ensureMissions(this.state.missions, this.state.missionsCompleted || 0);
      const kept = this.state.missions.filter((m) => !m.completed);
      if (kept.length === 3) return kept.map((m) => ({ ...m }));
      const usedTypes = new Set(kept.map((m) => m.type));
      while (kept.length < 3) {
        const pool = MISSION_TEMPLATES.filter((t) => !usedTypes.has(t.type));
        const pick = (pool.length ? pool : MISSION_TEMPLATES)[Math.floor(Math.random() * (pool.length || MISSION_TEMPLATES.length))];
        kept.push(makeMissionFromTemplate(pick, this.state.missionsCompleted || 0));
        usedTypes.add(pick.type);
      }
      this.state.missions = kept;
      this._save();
      this._scheduleCloudSync(true);
      return this.state.missions.map((m) => ({ ...m }));
    }

    recordCompletedRun() {
      this.state.runsPlayed = (this.state.runsPlayed || 0) + 1;
      let rookieGiftGranted = false;
      if (this.state.runsPlayed >= 3 && !this.state.rookieGiftClaimed) {
        this.state.rookieGiftClaimed = true;
        this.state.points += 2500;
        this.state.boosters.shield = (this.state.boosters.shield || 0) + 1;
        this.state.boosters.magnet = (this.state.boosters.magnet || 0) + 1;
        this.state.boosters.double = (this.state.boosters.double || 0) + 1;
        rookieGiftGranted = true;
      }
      this._save();
      this._scheduleCloudSync(true);
      return {
        rookieGiftGranted,
        runsPlayed: this.state.runsPlayed,
        rookieGiftClaimed: Boolean(this.state.rookieGiftClaimed),
      };
    }

    spendPoints(amount) {
      const clean = Math.max(0, Math.floor(Number(amount) || 0));
      if (clean <= 0) return false;
      if (this.state.points < clean) return false;
      this.state.points -= clean;
      this._save();
      this._scheduleCloudSync(true);
      return true;
    }

    recordDailyChallengeRun(dateKey, score) {
      const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
      const cur = this.state.dailyChallengeBest && typeof this.state.dailyChallengeBest === 'object'
        ? this.state.dailyChallengeBest
        : { date: null, score: 0, claimedBonus: false };
      let firstClearBonus = false;
      if (cur.date !== dateKey) {
        cur.date = dateKey;
        cur.score = cleanScore;
        cur.claimedBonus = false;
      } else if (cleanScore > cur.score) {
        cur.score = cleanScore;
      }
      if (!cur.claimedBonus && cleanScore > 0) {
        cur.claimedBonus = true;
        this.state.points += 500;
        firstClearBonus = true;
      }
      this.state.dailyChallengeBest = cur;
      this._save();
      this._scheduleCloudSync(true);
      return { firstClearBonus, bestScore: cur.score };
    }

    getDailyChallengeBest(dateKey) {
      const cur = this.state.dailyChallengeBest;
      if (!cur || cur.date !== dateKey) return { score: 0, claimedBonus: false };
      return { score: cur.score || 0, claimedBonus: Boolean(cur.claimedBonus) };
    }

    isHapticsEnabled() {
      return this.state.hapticsEnabled !== false;
    }

    setHapticsEnabled(val) {
      this.state.hapticsEnabled = Boolean(val);
      this._save();
    }

    resetAll() {
      this.state = defaultState();
      this._save();
    }
  }

  PBStore.sanitizeCustomCity = sanitizeCustomCity;
  PBStore.TROPHY_DEFS = TROPHY_DEFS;
  PBStore.LEAGUE_TIERS = LEAGUE_TIERS;
  PBStore.getCurrentSeasonInfo = getCurrentSeasonInfo;
  PBStore.getWeeklyFeaturedTrackId = getWeeklyFeaturedTrackId;
  window.PBStore = PBStore;
})();
