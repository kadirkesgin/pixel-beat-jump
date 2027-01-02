// PIXEL BEAT JUMP - 100% Copyright-Free Studio Tracks + Lemon Squeezy / Stripe Checkout Config
(() => {
  // === TEK YERDEN PARA KAZANMA AYARLARI (AdSense + Lemon Squeezy) ===
  // 1. Google AdSense onaylandığında 'ca-pub-XXXXXXXXXXXXXXXX' kodunu aşağıya yaz:
  // 2. Lemon Squeezy onaylandığında ürün checkout linklerini aşağıya yapıştır (boş olanlar otomatik Stripe test linkini kullanır):
  window.PB_PAYMENT_CONFIG = {
    adsenseClientId: '',
    lemonSqueezyLinks: {
      'neon-rush': '',
      'venom-pulse': '',
      'classic-bit': '',
      'hyper-bounce': '',
      'vip-pass': '',
      'dj-unlimited': '',
      'skin-cyber': '',
      'skin-gold': '',
      'stage-tokyo': '',
      'booster-pack': '',
      'no-ads': '',
      'pack-80000': '',
      'pack-250000': '',
      'pack-800000': '',
    },
  };

  const TRACKS = [
    {
      id: 'starlight-hop',
      title: 'STARLIGHT HOP',
      artist: 'BiBLoX 8-Bit Originals',
      rarity: 'BAŞLANGIÇ',
      bpm: 138,
      duration: 96,
      difficulty: 2,
      diffLabel: 'NORMAL',
      pricePoints: 0,
      priceTRY: 0,
      free: true,
      accent: '#ff6ec7',
      accentBright: '#ffd6f0',
      accentHot: '#ff3ea8',
      accentDark: '#7d1e5b',
      audioType: 'mp3',
      mp3Url: 'assets/starlight-hop.mp3',
      description: 'Stüdyo mastered 138 BPM K-Pop Dance-Pop! Vokal-chop melodi, supersaw nakarat drop ve canlı nota parkuru!',
      // Catchy original F#m - D - A - E retro arcade anthem
      score: {
        bass:  [42, 42, 54, 42, 38, 38, 50, 38, 45, 45, 57, 45, 40, 40, 52, 44],
        lead:  [73, 0, 76, 78, 81, 78, 76, 73, 74, 0, 78, 81, 80, 76, 73, 71],
        leadB: [85, 85, 83, 81, 78, 0, 81, 83, 85, 88, 90, 88, 85, 83, 81, 78],
        arp:   [66, 69, 73, 78, 62, 66, 69, 74, 69, 73, 76, 81, 64, 68, 71, 76],
      },
    },
    {
      id: 'neon-rush',
      title: 'NEON RUSH (Cyber City)',
      artist: 'BiBLoX 8-Bit Synthwave',
      rarity: 'NADİR',
      bpm: 146,
      duration: 96,
      difficulty: 3,
      diffLabel: 'ORTA',
      pricePoints: 3500,
      priceTRY: 0,
      free: false,
      accent: '#5ceeff',
      accentBright: '#c7fbff',
      accentHot: '#00d4ff',
      accentDark: '#0f6a82',
      audioType: 'mp3',
      mp3Url: 'assets/neon-rush.mp3',
      description: 'Stüdyo mastered 146 BPM Cyberpunk Synthwave! Geniş stereo supersaw, hızlı arpejler ve çift lazer engelleri!',
      score: {
        bass:  [45, 45, 57, 45, 45, 45, 57, 48, 41, 41, 53, 41, 43, 43, 55, 43],
        lead:  [76, 0, 79, 81, 79, 76, 72, 76, 77, 0, 81, 84, 83, 79, 76, 74],
        leadB: [81, 81, 84, 83, 79, 0, 76, 79, 81, 84, 88, 86, 84, 83, 79, 0],
        arp:   [69, 72, 76, 81, 65, 69, 72, 77, 60, 64, 67, 72, 67, 71, 74, 79],
      },
    },
    {
      id: 'venom-pulse',
      title: 'VENOM PULSE (8-Bit Trap)',
      artist: 'BiBLoX Dark Arcade',
      rarity: 'EPİK',
      bpm: 132,
      duration: 98,
      difficulty: 3,
      diffLabel: 'ORTA+',
      pricePoints: 12000,
      priceTRY: 89.90,
      stripePaymentLink: 'https://buy.stripe.com/test_5kQdRbendfiUagb2db4ow01',
      free: false,
      accent: '#ff4a68',
      accentBright: '#ffb8c4',
      accentHot: '#ff1744',
      accentDark: '#7a142a',
      audioType: 'mp3',
      mp3Url: 'assets/venom-pulse.mp3',
      description: 'Stüdyo mastered 132 BPM Dark K-Pop Trap! Güçlü 808 bas, üçlemeli trap hi-hat ve egzotik nakarat drop!',
      score: {
        bass:  [40, 0, 40, 41, 40, 0, 47, 40, 40, 0, 41, 40, 38, 40, 41, 40],
        lead:  [76, 77, 76, 0, 79, 77, 76, 72, 76, 77, 80, 77, 76, 0, 71, 72],
        leadB: [88, 0, 89, 88, 84, 83, 80, 0, 88, 89, 91, 89, 88, 84, 83, 80],
        arp:   [64, 65, 68, 71, 64, 65, 68, 71, 65, 69, 72, 76, 62, 65, 68, 71],
      },
    },
    {
      id: 'classic-bit',
      title: 'CLASSIC BIT (8-Bit Violin)',
      artist: 'BiBLoX Neo-Baroque Mix',
      rarity: 'EFSANEVİ',
      bpm: 140,
      duration: 96,
      difficulty: 4,
      diffLabel: 'ZOR',
      pricePoints: 35000,
      priceTRY: 139.90,
      stripePaymentLink: 'https://buy.stripe.com/test_eVqdRbdj9fiU883eZX4ow02',
      free: false,
      accent: '#ffd24c',
      accentBright: '#fff0bd',
      accentHot: '#ffae00',
      accentDark: '#805b00',
      audioType: 'mp3',
      mp3Url: 'assets/classic-bit.mp3',
      description: 'Stüdyo mastered 140 BPM Neo-Klasik Keman + EDM füzyonu — usta oyuncular için epik prestij parkuru!',
      score: {
        bass:  [45, 0, 45, 45, 44, 0, 44, 44, 45, 48, 52, 48, 44, 47, 52, 47],
        lead:  [81, 84, 88, 84, 81, 80, 83, 88, 86, 84, 83, 81, 80, 76, 80, 83],
        leadB: [93, 92, 93, 88, 84, 83, 84, 81, 89, 88, 86, 84, 83, 81, 80, 81],
        arp:   [69, 72, 76, 81, 68, 71, 76, 80, 69, 72, 76, 81, 68, 71, 74, 76],
      },
    },
    {
      id: 'hyper-bounce',
      title: 'HYPER BOUNCE (160 BPM Rave)',
      artist: 'BiBLoX Festival Boss',
      rarity: 'MİTİK',
      bpm: 160,
      duration: 92,
      difficulty: 5,
      diffLabel: 'EXPERT',
      pricePoints: 90000,
      priceTRY: 199.90,
      stripePaymentLink: 'https://buy.stripe.com/test_8x23cx7YPeeQ73Z4lj4ow03',
      free: false,
      accent: '#c678ff',
      accentBright: '#ecd4ff',
      accentHot: '#a63dff',
      accentDark: '#551a8a',
      audioType: 'mp3',
      mp3Url: 'assets/hyper-bounce.mp3',
      description: 'Stüdyo mastered 160 BPM Festival Hard-Dance Rave! Turbo hız, dev supersaw drop ve çılgın altın yağmuru!',
      score: {
        bass:  [42, 54, 42, 54, 38, 50, 38, 50, 45, 57, 45, 57, 40, 52, 44, 56],
        lead:  [78, 81, 85, 81, 86, 85, 81, 78, 85, 88, 90, 88, 85, 83, 81, 78],
        leadB: [90, 90, 88, 85, 86, 86, 85, 81, 85, 88, 90, 93, 92, 90, 88, 85],
        arp:   [66, 69, 73, 78, 62, 66, 69, 74, 69, 73, 76, 81, 64, 68, 71, 76],
      },
    },
  ];

  const SHOP_PACKS = [
    {
      id: 'vip-pass',
      kind: 'vip',
      title: 'VIP ALL-ACCESS PASS',
      badge: 'HEPSİ DAHİL · EN POPÜLER',
      description: '4 stüdyo şarkı + ∞ SINIRSIZ Özel MP3 + %100 REKLAMSIZ deneyim + kalıcı +%50 puan bonusu + VIP rozeti!',
      priceTRY: 349.90,
      stripePaymentLink: 'https://buy.stripe.com/test_4gMcN72EvfiU1JF5pn4ow04',
      accent: '#ff3ea8',
    },
    {
      id: 'dj-unlimited',
      kind: 'dj_pass',
      title: 'SINIRSIZ DJ PASS (∞ MP3)',
      badge: 'GÜNLÜK LİMİTİ KALDIR',
      description: 'Günlük 2 ücretsiz MP3 sınırını kalıcı olarak kaldır! Kendi cihazındaki tüm şarkıları sınırsız oyna.',
      priceTRY: 79.90,
      stripePaymentLink: 'https://buy.stripe.com/test_8x214p1Arc6I0FB6tr4ow08',
      accent: '#3ce88b',
    },
    {
      id: 'booster-pack',
      kind: 'booster_pack',
      title: 'MEGA GÜÇLENDİRİCİ PAKETİ (15x)',
      badge: '5x KALKAN · 5x MIKNATIS · 5x 2X',
      description: 'Zor şarkılarda rekor kır! 5x Kombo Kalkanı, 5x Altın Mıknatısı ve 5x 2x Skor Boost anında çantana eklenir.',
      priceTRY: 39.90,
      stripePaymentLink: 'https://buy.stripe.com/test_aFadRbenddaM883aJH4ow0c',
      accent: '#5ceeff',
    },
    {
      id: 'no-ads',
      kind: 'no_ads',
      title: 'REKLAMSIZ DENEYİM (KALICI)',
      badge: '%100 TEMİZ EKRAN',
      description: 'Oyun içi tüm reklam bannerlarını ve ödüllü reklam bekleme sürelerini kalıcı olarak kapatır.',
      priceTRY: 49.90,
      stripePaymentLink: 'https://buy.stripe.com/test_7sYdRbfrh1s4fAv2db4ow0d',
      accent: '#ffd24c',
    },
    {
      id: 'pack-80000',
      kind: 'points',
      points: 10000,
      title: '10.000 PUAN PAKETİ',
      badge: 'HIZLI BAŞLANGIÇ',
      description: 'Şarkı ve şehir temalarını hızla açmak için 10.000 Puan.',
      priceTRY: 59.90,
      stripePaymentLink: 'https://buy.stripe.com/test_8x25kFdj9b2E0FB1974ow05',
      accent: '#5ceeff',
    },
    {
      id: 'pack-250000',
      kind: 'points',
      points: 31300,
      title: '31.300 MEGA PUAN',
      badge: '%25 BONUS',
      description: 'EPİK şarkılara ve Neon Tokyo temasına hızla ulaşmak için 31.300 Mega Puan (%25 bonus).',
      priceTRY: 149.90,
      stripePaymentLink: 'https://buy.stripe.com/test_00waEZ92T9YA2NJ7xv4ow06',
      accent: '#ffd24c',
    },
    {
      id: 'pack-800000',
      kind: 'points',
      points: 68000,
      title: '68.000 ULTRA KASA',
      badge: '%45 BONUS · MİTİK',
      description: 'Altın Kraliyet ve zorlu hedeflere hızla ulaşan 68.000 Puanlık dev kasa (%45 bonus)!',
      priceTRY: 279.90,
      stripePaymentLink: 'https://buy.stripe.com/test_6oUaEZ2Ev4EgfAv0534ow07',
      accent: '#c678ff',
    },
  ];

  const COSMETICS = [
    {
      id: 'skin-classic',
      slot: 'skin',
      kind: 'skin',
      title: 'KLASİK ARCADE SETİ',
      badge: 'VARSAYILAN',
      description: 'NİL, MASAL, KAI ve NİLÜFER için klasik 16-bit chibi sokak kıyafetleri.',
      pricePoints: 0,
      priceTRY: 0,
      free: true,
      accent: '#ff6ec7',
    },
    {
      id: 'skin-season',
      slot: 'skin',
      kind: 'skin',
      title: 'SEZONLUK KOSTÜM',
      badge: 'SEZON ÖZEL',
      description: 'Mevsime göre otomatik değişen özel kostüm ve efektler (Bahar · Yaz · Sonbahar · Kış)!',
      pricePoints: 10000,
      priceTRY: 0,
      free: false,
      accent: '#3ce88b',
    },
    {
      id: 'skin-cyber',
      slot: 'skin',
      kind: 'skin',
      title: 'CYBER NEON KOSTÜM & GÖKKUŞAĞI İZİ',
      badge: 'NADİR KOSTÜM',
      description: '4 karakter için ışıklı cyberpunk neon vizör, parlayan ceketler ve gökkuşağı zıplama izi! Özel MP3 çalarken bile görünür.',
      pricePoints: 20000,
      priceTRY: 59.90,
      stripePaymentLink: 'https://buy.stripe.com/test_bJeaEZ3Iz3Ac1JF3hf4ow09',
      free: false,
      accent: '#5ceeff',
    },
    {
      id: 'skin-gold',
      slot: 'skin',
      kind: 'skin',
      title: 'ALTIN KRALİYET & TAÇ SETİ',
      badge: 'EFSANEVİ KOSTÜM',
      description: '4 karakterin başında piksel altın taç, altın kraliyet kıyafetleri ve her zıplamada altın yıldız patlaması!',
      pricePoints: 60000,
      priceTRY: 99.90,
      stripePaymentLink: 'https://buy.stripe.com/test_dRm3cx92TgmY1JF7xv4ow0a',
      free: false,
      accent: '#ffd24c',
    },
    {
      id: 'stage-classic',
      slot: 'stage',
      kind: 'stage',
      title: 'DÜNYA TURU (OTOMATİK ŞEHİRLER)',
      badge: 'VARSAYILAN · 5 ŞEHİR',
      description: 'Her bölümde otomatik değişen 5 farklı şehir: Alacakaranlık, İstanbul Boğazı, Miami Sahil, Neon Piramitler ve Tokyo!',
      pricePoints: 0,
      priceTRY: 0,
      free: true,
      accent: '#b5adc6',
    },
    {
      id: 'stage-istanbul',
      slot: 'stage',
      kind: 'stage',
      title: 'İSTANBUL BOĞAZI',
      badge: 'ŞEHİR TEMASI',
      description: 'Işıklı Boğaz Köprüsü, Galata Kulesi silueti, hilal ay, parlayan deniz ve nostaljik fenerler!',
      pricePoints: 6000,
      priceTRY: 0,
      free: false,
      accent: '#5ceeff',
    },
    {
      id: 'stage-miami',
      slot: 'stage',
      kind: 'stage',
      title: 'MIAMI SAHİL GÜNBATIMI',
      badge: 'ŞEHİR TEMASI',
      description: 'Mercan-turkuaz gün batımı, palmiye ağaçları, pastel Art Deco oteller ve sahil kordonu!',
      pricePoints: 10000,
      priceTRY: 0,
      free: false,
      accent: '#ff7eb3',
    },
    {
      id: 'stage-cairo',
      slot: 'stage',
      kind: 'stage',
      title: 'NEON PİRAMİTLER',
      badge: 'NADİR ŞEHİR',
      description: 'Yıldızlı çöl gecesi, dev altın dolunay, ışıklı piramitler ve Sfenks silueti!',
      pricePoints: 15000,
      priceTRY: 0,
      free: false,
      accent: '#ffd24c',
    },
    {
      id: 'stage-tokyo',
      slot: 'stage',
      kind: 'stage',
      title: 'NEON TOKYO & GALAKSİ SAHNESİ',
      badge: 'EPİK SAHNE TEMASI',
      description: 'Yıldızlı gece gökyüzü, neon ışıklı Tokyo gökdelenleri, mor-camgöbeği tabelalar ve ışıl ışıl cyberpunk cadde!',
      pricePoints: 30000,
      priceTRY: 79.90,
      stripePaymentLink: 'https://buy.stripe.com/test_dRmcN70wnb2Eewrg414ow0b',
      free: false,
      accent: '#c678ff',
    },
    {
      id: 'stage-custom',
      slot: 'stage',
      kind: 'stage',
      title: '🏙️ KENDİ ŞEHRİNİ OLUŞTUR',
      badge: 'ÖZEL ŞEHİR STÜDYOSU · VIP',
      description: 'Gökyüzü, mimari, neon rengi, hava durumu ve billboard şehrinin adını kendin seçip oyna!',
      pricePoints: 40000,
      priceTRY: 99.90,
      free: false,
      accent: '#3ce88b',
    },
  ];

  const BOOSTERS = [
    {
      id: 'shield',
      title: '🛡️ KOMBO KALKANI',
      description: 'Oyun içinde ilk 3 nota kaçırmayı veya lazer çarpmasını engeller, kombonu & canını korur!',
      pricePoints: 800,
      accent: '#5ceeff',
    },
    {
      id: 'magnet',
      title: '🧲 ALTIN MIKNATISI',
      description: 'Oyun boyunca etraftaki tüm GOLD altınlarını karaktere doğru otomatik çeker!',
      pricePoints: 700,
      accent: '#ffd24c',
    },
    {
      id: 'double',
      title: '⚡ 2x SKOR & PUAN BOOST',
      description: 'O oyun boyunca kazanılan tüm skorları ve cüzdan puanlarını 2 KATINA çıkarır!',
      pricePoints: 2000,
      accent: '#ff3ea8',
    },
  ];

  const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  function midiToName(m) {
    const k = Math.round(m);
    return `${NOTE_NAMES[((k % 12) + 12) % 12]}${Math.floor(k / 12) - 1}`;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function hashStr(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function buildTrackChart(track) {
    const bpm = track.bpm || 138;
    const beatSec = 60 / bpm;
    const totalBeats = Math.max(80, Math.floor((track.duration || 96) / beatSec));
    const rng = mulberry32(hashStr(track.id + ':' + bpm));
    const diff = track.difficulty || 3;
    const profile = Array.isArray(track.customBeatProfile) ? track.customBeatProfile : null;

    // Scale sections proportionally for longer/shorter user MP3 files while preserving exact default layout for built-ins
    let sections;
    if (profile && totalBeats > 250) {
      const s = (frac) => Math.max(8, Math.round((totalBeats * frac) / 4) * 4);
      const outStart = Math.max(totalBeats - 12, s(0.92));
      sections = [
        { id: 'intro',        label: 'Giriş (4 Üye)',         startBeat: 0,       endBeat: 8,         mode: 'intro',    member: 'SQUAD' },
        { id: 'v1_nova',      label: 'NİL (Bölüm 1)',         startBeat: 8,       endBeat: s(0.16),   mode: 'platform', member: 'NOVA', twist: 'none' },
        { id: 'v1_luna',      label: 'MASAL (Bölüm 1)',       startBeat: s(0.16), endBeat: s(0.28),   mode: 'platform', member: 'LUNA', coins: 'arc', twist: 'none' },
        { id: 'v1_kai',       label: 'KAI (Ön Nakarat)',      startBeat: s(0.28), endBeat: s(0.38),   mode: 'platform', member: 'KAI',  coins: 'dense', twist: 'sway' },
        { id: 'chorus1',      label: 'NAKARAT 1 (4 Üye)',     startBeat: s(0.38), endBeat: s(0.50),   mode: 'squad',    member: 'SQUAD', lasers: true, lead: 'NOVA', twist: 'none' },
        { id: 'turbo_zara',   label: 'NİLÜFER (Turbo Hız)',   startBeat: s(0.50), endBeat: s(0.62),   mode: 'turbo',    member: 'ZARA', speedMult: 1.45, twist: 'sideways' },
        { id: 'tilt_luna',    label: 'MASAL (Eğik Kamera)',   startBeat: s(0.62), endBeat: s(0.73),   mode: 'tilt',     member: 'LUNA', tiltDeg: 20, coins: 'stream', twist: 'tilt_shift' },
        { id: 'chorus2',      label: 'NAKARAT 2 (4 Üye)',     startBeat: s(0.73), endBeat: s(0.84),   mode: 'squad',    member: 'SQUAD', lasers: true, lead: 'ZARA', twist: 'sway_fast' },
        { id: 'pan_up',       label: 'Çatıya Tırmanış',       startBeat: s(0.84), endBeat: s(0.87),   mode: 'pan_up',   member: 'SQUAD' },
        { id: 'rooftop',      label: 'ÇATI FİNALİ (BiBLoX)',  startBeat: s(0.87), endBeat: outStart,  mode: 'rooftop',  member: 'SQUAD', lead: 'NOVA', twist: 'tilt_slight' },
        { id: 'outro',        label: 'Final',                 startBeat: outStart, endBeat: totalBeats, mode: 'outro',  member: 'SQUAD' },
      ];
    } else {
      sections = [
        { id: 'intro',        label: 'Giriş (4 Üye)',         startBeat: 0,   endBeat: 8,   mode: 'intro',    member: 'SQUAD' },
        { id: 'v1_nova',      label: 'NİL (Bölüm 1)',         startBeat: 8,   endBeat: 32,  mode: 'platform', member: 'NOVA', twist: 'none' },
        { id: 'v1_luna',      label: 'MASAL (Bölüm 1)',       startBeat: 32,  endBeat: 56,  mode: 'platform', member: 'LUNA', coins: 'arc', twist: 'none' },
        { id: 'v1_kai',       label: 'KAI (Ön Nakarat)',      startBeat: 56,  endBeat: 80,  mode: 'platform', member: 'KAI',  coins: 'dense', twist: 'sway' },
        { id: 'chorus1',      label: 'NAKARAT 1 (4 Üye)',     startBeat: 80,  endBeat: 112, mode: 'squad',    member: 'SQUAD', lasers: true, lead: 'NOVA', twist: 'none' },
        { id: 'turbo_zara',   label: 'NİLÜFER (Turbo Hız)',   startBeat: 112, endBeat: 140, mode: 'turbo',    member: 'ZARA', speedMult: 1.45, twist: 'sideways' },
        { id: 'tilt_luna',    label: 'MASAL (Eğik Kamera)',   startBeat: 140, endBeat: 168, mode: 'tilt',     member: 'LUNA', tiltDeg: 20, coins: 'stream', twist: 'tilt_shift' },
        { id: 'chorus2',      label: 'NAKARAT 2 (4 Üye)',     startBeat: 168, endBeat: 196, mode: 'squad',    member: 'SQUAD', lasers: true, lead: 'ZARA', twist: 'sway_fast' },
        { id: 'pan_up',       label: 'Çatıya Tırmanış',       startBeat: 196, endBeat: 206, mode: 'pan_up',   member: 'SQUAD' },
        { id: 'rooftop',      label: 'ÇATI FİNALİ (BiBLoX)',  startBeat: 206, endBeat: Math.max(226, totalBeats - 12), mode: 'rooftop', member: 'SQUAD', lead: 'NOVA', twist: 'tilt_slight' },
        { id: 'outro',        label: 'Final',                 startBeat: Math.max(226, totalBeats - 12), endBeat: Math.max(238, totalBeats), mode: 'outro', member: 'SQUAD' },
      ];
    }

    const platforms = [];
    const coins = [];
    const groundHazards = [];
    const squadBeats = [];
    const leadA = (track.score && track.score.lead) || [73, 76, 78, 81, 78, 76, 73, 71];
    const leadB = (track.score && track.score.leadB) || leadA;
    const allNotes = [...leadA, ...leadB].filter((m) => m > 0);
    const minMidi = Math.min(...allNotes, 69);
    const maxMidi = Math.max(...allNotes, 84);
    const midiSpan = Math.max(6, maxMidi - minMidi);
    // Pentatonic scale used for harmonious custom-MP3 note feedback
    const customScale = [69, 72, 74, 76, 79, 81, 84];

    for (const sec of sections) {
      const sb = sec.startBeat;
      const eb = sec.endBeat;
      if (sec.mode === 'platform' || sec.mode === 'turbo' || sec.mode === 'tilt') {
        let b = sb + 0.5;
        let prevTier = 1;
        let secPlatIdx = 0;
        while (b < eb - 1.0) {
          const step = Math.round(b * 2);
          let midi = 76;
          let tier = 1;
          let dur = sec.mode === 'turbo' ? 1.25 : 0.75;

          if (profile && step < profile.length) {
            const pCell = profile[step];
            // Skip silent gaps unless we've waited > 1.5 beats
            if (pCell.energy < 0.08 && rng() < 0.65) {
              b += 0.5;
              continue;
            }
            const rawTier = Math.round(Math.max(0, Math.min(1, pCell.brightness * 0.65 + pCell.energy * 0.35)) * 4);
            tier = rawTier;
            if (tier > prevTier + 2) tier = prevTier + 2;
            if (tier < prevTier - 3) tier = prevTier - 3;
            midi = customScale[Math.min(customScale.length - 1, Math.max(0, tier + (pCell.energy > 0.65 ? 2 : 0)))];
            if (pCell.energy > 0.55) dur += 0.35;
          } else {
            const phrase = Math.floor(step / 32) % 2;
            const seq = phrase === 1 ? leadB : leadA;
            const idx = ((step % 16) + 16) % 16;
            midi = seq[idx];
            if (!midi || midi <= 0) { b += 0.5; continue; }

            const norm = Math.max(0, Math.min(1, (midi - minMidi) / midiSpan));
            tier = Math.round(norm * 4);
            if (tier > prevTier + 2) tier = prevTier + 2;
            if (tier < prevTier - 3) tier = prevTier - 3;

            const nextMidi = seq[(idx + 1) % 16];
            if (nextMidi === 0 || nextMidi === midi) dur += 0.5;
          }

          if (sec.mode === 'turbo' && dur < 1.5) dur = 1.5;
          const clampedDur = Math.min(dur, Math.max(0.55, eb - b - 0.45));

          let moveAmp = 0;
          let moveSpeed = 0;
          let movePhase = 0;
          if (sec.id !== 'v1_nova' && sec.id !== 'v1_luna' && tier >= 1 && tier <= 3) {
            if ((sec.id === 'tilt_luna' || diff >= 4) && secPlatIdx % 2 === 1) {
              moveAmp = sec.id === 'tilt_luna' ? 18 : 14;
              moveSpeed = 0.5;
              movePhase = Number((secPlatIdx * 1.15).toFixed(2));
            } else if ((sec.id === 'v1_kai' || sec.id === 'turbo_zara') && secPlatIdx % 3 === 1) {
              moveAmp = 12;
              moveSpeed = 0.45;
              movePhase = Number((secPlatIdx * 1.15).toFixed(2));
            }
            secPlatIdx++;
          }

          platforms.push({
            beat: Number(b.toFixed(3)),
            dur: Number(clampedDur.toFixed(3)),
            tier,
            midi,
            note: midiToName(midi),
            sec: sec.id,
            moveAmp,
            moveSpeed,
            movePhase,
          });

          const energyBoost = profile && step < profile.length ? profile[step].energy > 0.6 : false;
          if (sec.coins === 'dense' || sec.coins === 'stream' || energyBoost || rng() < 0.4) {
            const count = (sec.coins === 'dense' || energyBoost) ? 3 : 2;
            for (let ci = 0; ci < count; ci++) {
              coins.push({
                beat: Number((b + 0.15 + ci * (clampedDur / (count + 0.4))).toFixed(3)),
                tier: tier + 0.85 + (ci === 1 && count === 3 ? 0.3 : 0),
              });
            }
          }

          prevTier = tier;
          const gap = sec.mode === 'turbo' ? 0.75 : (diff >= 4 ? 0.5 : 0.75);
          b = Math.ceil((b + clampedDur + gap) * 2) / 2;
        }

        if (sec.id !== 'v1_nova') {
          const baseGhStep = sec.id === 'v1_luna'
            ? 6.0
            : (sec.mode === 'turbo' || sec.mode === 'tilt' ? 4.25 : 5.0);
          const ghStep = diff >= 4 ? baseGhStep * 0.88 : baseGhStep;
          for (let gb = sb + 3.5; gb < eb - 2.0; gb += ghStep) {
            let nearSpring = false;
            for (let spB = sb + 4; spB < eb - 2; spB += 8) {
              if (Math.abs(gb - spB) < 1.35) {
                nearSpring = true;
                break;
              }
            }
            if (nearSpring) continue;
            groundHazards.push({
              beat: Number(gb.toFixed(3)),
              width: sec.mode === 'turbo' ? 32 : 26,
              sec: sec.id,
            });
          }
        }
      } else if (sec.mode === 'squad' || sec.mode === 'rooftop') {
        const spacing = sec.id === 'chorus1'
          ? (diff >= 4 ? 1.5 : 1.75)
          : (diff >= 5 ? 1.25 : 1.5);
        let b = sb + 2;
        let idx = 0;
        while (b < eb - 1) {
          const step = Math.round(b * 2);
          const midi = leadB[((step % 16) + 16) % 16] || leadA[0] || 76;
          const isAerial = sec.id === 'chorus1'
            ? (idx >= 2 && idx % 3 === 2)
            : (idx >= 1 && idx % 3 === 1);
          const isBig = isAerial
            ? false
            : (profile && step < profile.length ? profile[step].energy > 0.62 : (idx % 2 === 0));
          squadBeats.push({
            beat: Number(b.toFixed(3)),
            big: isBig,
            aerial: isAerial,
            midi,
            note: midiToName(midi),
            sec: sec.id,
          });
          b += spacing;
          idx++;
        }
      }
    }

    const secById = (id) => sections.find((x) => x.id === id) || { startBeat: 8 };
    const c1 = secById('chorus1').startBeat;
    const c2 = secById('chorus2').startBeat;
    const roof = secById('rooftop').startBeat;
    const popups = [
      { beat: secById('v1_nova').startBeat + 1, text: 'NİL',        style: 'member' },
      { beat: secById('v1_luna').startBeat,     text: 'MASAL',      style: 'member' },
      { beat: secById('v1_kai').startBeat,      text: 'KAI',        style: 'member' },
      { beat: c1 - 4,                           text: '1',          style: 'count' },
      { beat: c1 - 3,                           text: '2',          style: 'count' },
      { beat: c1 - 2,                           text: '3',          style: 'count' },
      { beat: c1 - 1,                           text: 'JUMP!',      style: 'jump' },
      { beat: secById('turbo_zara').startBeat,  text: 'NİLÜFER',    style: 'member' },
      { beat: secById('tilt_luna').startBeat,   text: 'TILT!',      style: 'lyric' },
      { beat: c2,                               text: 'JUMP!',      style: 'jump' },
      { beat: roof + 1,                         text: 'PIXEL BEAT', style: 'finale' },
      { beat: roof + 5,                         text: 'FINALE!',    style: 'finale' },
    ];

    return {
      bpm,
      beatOffset: typeof track.beatOffset === 'number' ? track.beatOffset : 0.1,
      duration: Math.max(track.duration || 94, sections[sections.length - 1].endBeat * beatSec),
      sections,
      platforms,
      coins,
      groundHazards,
      squadBeats,
      popups,
    };
  }

  function buildCustomAudioTrack(fileName, audioBuffer) {
    const dur = Math.min(260, Math.max(25, audioBuffer.duration));
    const ch = audioBuffer.getChannelData(0);
    const sr = audioBuffer.sampleRate;
    const hop = Math.max(256, Math.floor(sr * 0.02)); // 20ms analysis frames (50 fps)
    const totalFrames = Math.floor(Math.min(ch.length, dur * sr) / hop);
    const fps = sr / hop;

    const rms = new Float32Array(totalFrames);
    const zcr = new Float32Array(totalFrames);
    const onset = new Float32Array(totalFrames);

    let maxRms = 1e-5;
    let maxZcr = 1e-5;
    for (let i = 0; i < totalFrames; i++) {
      let sumSq = 0;
      let crossings = 0;
      let prev = 0;
      const start = i * hop;
      const samplesCount = Math.floor(hop / 2);
      for (let j = 0; j < hop; j += 2) {
        const v = ch[start + j] || 0;
        sumSq += v * v;
        if ((v >= 0 && prev < 0) || (v < 0 && prev >= 0)) crossings++;
        prev = v;
      }
      const r = Math.sqrt(sumSq / Math.max(1, samplesCount));
      const z = crossings / Math.max(1, samplesCount);
      rms[i] = r;
      zcr[i] = z;
      if (r > maxRms) maxRms = r;
      if (z > maxZcr) maxZcr = z;
      onset[i] = i > 0 ? Math.max(0, r - rms[i - 1]) : 0;
    }

    // 1. Sharp BPM detection using onset-flux autocorrelation across middle 45s
    const winStart = Math.min(totalFrames - 1, Math.floor(fps * 4));
    const winEnd = Math.min(totalFrames, winStart + Math.floor(fps * 50));
    let bestBpm = 132;
    let bestScore = -1;
    for (let bpm = 98; bpm <= 166; bpm += 1) {
      const lag = Math.round((60 / bpm) * fps);
      if (winStart + lag >= winEnd) continue;
      let s = 0;
      for (let i = winStart + lag; i < winEnd; i++) {
        s += onset[i] * onset[i - lag];
      }
      // Subtle preference toward crisp dance tempos (116–152 BPM) to avoid half/double-time errors
      const prior = (bpm >= 116 && bpm <= 152) ? 1.12 : 1.0;
      if (s * prior > bestScore) {
        bestScore = s * prior;
        bestBpm = bpm;
      }
    }

    // 2. Beat Phase Offset Detection (locks downbeats cleanly to real kicks/hits!)
    const beatFrames = (60 / bestBpm) * fps;
    let bestPhase = 0;
    let bestPhaseScore = -1;
    const phaseSteps = Math.max(4, Math.round(beatFrames));
    for (let p = 0; p < phaseSteps; p++) {
      let ps = 0;
      for (let k = 0; k < 48; k++) {
        const fi = Math.round(p + k * beatFrames);
        if (fi >= totalFrames) break;
        ps += onset[fi];
      }
      if (ps > bestPhaseScore) {
        bestPhaseScore = ps;
        bestPhase = p;
      }
    }
    const beatOffset = Number((bestPhase / fps).toFixed(3));

    // 3. Build Per-Half-Beat Energy & Brightness Profile for Platform Placement
    const beatSec = 60 / bestBpm;
    const totalSteps = Math.ceil((dur / beatSec) * 2);
    const customBeatProfile = [];
    for (let st = 0; st < totalSteps; st++) {
      const tSec = beatOffset + st * (beatSec * 0.5);
      const fi = Math.max(0, Math.min(totalFrames - 1, Math.round(tSec * fps)));
      const fi2 = Math.min(totalFrames - 1, fi + 2);
      const e = Math.min(1, ((rms[fi] + rms[fi2]) * 0.5) / maxRms);
      const b = Math.min(1, ((zcr[fi] + zcr[fi2]) * 0.5) / maxZcr);
      customBeatProfile.push({ energy: e, brightness: b });
    }

    const cleanName = String(fileName || '')
      .replace(/\.[^.]+$/, '')
      .replace(/[<>&"'`\\\u0000-\u001F\u007F]/g, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .slice(0, 26);
    return {
      id: 'custom-' + Date.now(),
      title: cleanName || 'ÖZEL MÜZİK',
      artist: `SENİN ŞARKIN · ${bestBpm} BPM`,
      rarity: 'ÖZEL MP3',
      bpm: bestBpm,
      beatOffset,
      duration: dur,
      difficulty: 3,
      diffLabel: 'CİHAZINDAN',
      pricePoints: 0,
      priceTRY: 0,
      free: true,
      accent: '#3ce88b',
      accentBright: '#d4ffe8',
      accentHot: '#00d96b',
      accentDark: '#0b6638',
      audioType: 'customBuffer',
      customBuffer: audioBuffer,
      customBeatProfile,
      description: 'Kendi cihazından seçtiğin MP3/WAV dosyasının gerçek ritim vuruşlarıyla anlık üretilen özel parkur!',
    };
  }

  window.PB_TRACKS = {
    TRACKS,
    SHOP_PACKS,
    COSMETICS,
    BOOSTERS,
    getTrackById(id) { return TRACKS.find((t) => t.id === id) || TRACKS[0]; },
    getCosmeticById(id) { return COSMETICS.find((c) => c.id === id) || null; },
    getItemById(id) {
      return TRACKS.find((t) => t.id === id)
        || SHOP_PACKS.find((p) => p.id === id)
        || COSMETICS.find((c) => c.id === id)
        || null;
    },
    buildTrackChart,
    buildCustomAudioTrack,
  };
})();
