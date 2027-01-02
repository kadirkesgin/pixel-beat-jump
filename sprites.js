// PIXEL BEAT JUMP (BiBLoX Arcade) - Rich 8-Bit Chibi & Monochrome City Pixel-Art Renderer
(() => {
  const PIXEL = 2; // Each art pixel = 2x2 logical canvas pixels on 640x360

  // Dynamic active track color theme + equipped cosmetics
  const THEME = {
    accent: '#ff99d6',
    accentBright: '#ffe6f7',
    accentHot: '#ff5ebc',
    accentDark: '#8c2d68',
  };

  const COSMETIC = {
    skin: 'skin-classic',
    stage: 'stage-classic',
  };

  function setTheme(track) {
    if (!track) return;
    THEME.accent = track.accent || '#ff99d6';
    THEME.accentBright = track.accentBright || '#ffe6f7';
    THEME.accentHot = track.accentHot || '#ff5ebc';
    THEME.accentDark = track.accentDark || '#8c2d68';
  }

  function setCosmetics({ skin, stage } = {}) {
    if (skin) COSMETIC.skin = skin;
    if (stage) COSMETIC.stage = stage;
  }

  // 4 Original Copyright-Free Chibi Characters with Iconic Silhouettes & Signature Colors
  const SQUAD_ORDER = ['ZARA', 'NOVA', 'KAI', 'LUNA'];

  const MEMBERS = {
    NOVA: {
      label: 'NİL',
      hair: '#f2d9b8',
      hairDark: '#c9a678',
      hairHi: '#fff3de',
      skin: '#ffe3cc',
      top: '#f4f4f8',
      bottom: '#b8b8c4',
      shoes: '#ff5ebc',
      signature: '#ff6ec7',
      style: 'nova',
    },
    LUNA: {
      label: 'MASAL',
      hair: '#1a1a22',
      hairDark: '#0b0b10',
      hairHi: '#5ceeff',
      skin: '#ffe0c6',
      top: '#00b8d9',
      bottom: '#1f1f28',
      shoes: '#ffffff',
      signature: '#5ceeff',
      style: 'luna',
    },
    KAI: {
      label: 'KAI',
      hair: '#1b1b20',
      hairDark: '#09090d',
      hairHi: '#ffd24c',
      skin: '#ffe3cc',
      top: '#ffd24c',
      bottom: '#19191f',
      shoes: '#19191f',
      signature: '#ffd24c',
      style: 'kai',
    },
    ZARA: {
      label: 'NİLÜFER',
      hair: '#d996ff',
      hairDark: '#8a3ec4',
      hairHi: '#f3dbff',
      skin: '#ffe0c4',
      top: '#241930',
      bottom: '#f0f0f6',
      shoes: '#c678ff',
      signature: '#c678ff',
      style: 'zara',
    },
  };

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Draw one of the 4 Chibi Characters (origin = bottom-center of feet!)
  function drawMember(ctx, memberKey, cx, footY, animTime, isAir, showTag = true, showArrow = false, isDucking = false) {
    const m = MEMBERS[memberKey] || MEMBERS.NOVA;
    const S = PIXEL;
    const step = isAir ? 1 : Math.floor(animTime * 11) % 4;
    const duckActive = Boolean(isDucking && !isAir);
    const bob = isAir ? -2 : (duckActive ? 0 : (step % 2 === 1 ? -2 : 0));

    if (duckActive) {
      // Crisp crouched slide pose (head stays low below high laser beams!)
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(footY));
      ctx.scale(1.16, 0.56);
      ctx.translate(-Math.round(cx), -Math.round(footY));
    }

    const ox = Math.round(cx - 8 * S);
    const oy = Math.round(footY - 17 * S + bob);

    // --- Hair Back / Flowing Tail ---
    if (m.style === 'luna' || m.style === 'kai') {
      px(ctx, ox + 1 * S, oy + 3 * S, 4 * S, 7 * S, '#000');
      px(ctx, ox + 2 * S, oy + 4 * S, 3 * S, 5 * S, m.hair);
    } else if (m.style === 'zara') {
      // Iconic violet bob flaring slightly left
      px(ctx, ox + 1 * S, oy + 3 * S, 4 * S, 7 * S, '#000');
      px(ctx, ox + 2 * S, oy + 4 * S, 3 * S, 5 * S, m.hair);
      px(ctx, ox + 1 * S, oy + 7 * S, 2 * S, 2 * S, m.hairDark);
    }

    // --- Head Outline & Chibi Face (facing right) ---
    px(ctx, ox + 4 * S, oy + 0 * S, 9 * S, 1 * S, '#000');
    px(ctx, ox + 3 * S, oy + 1 * S, 11 * S, 9 * S, '#000');
    px(ctx, ox + 4 * S, oy + 10 * S, 9 * S, 1 * S, '#000');

    // Hair Cap
    px(ctx, ox + 4 * S, oy + 1 * S, 9 * S, 4 * S, m.hair);
    px(ctx, ox + 4 * S, oy + 2 * S, 3 * S, 7 * S, m.hair);
    px(ctx, ox + 4 * S, oy + 1 * S, 9 * S, 1 * S, m.hairDark);

    // Cute character hair accents
    if (m.style === 'nova') {
      px(ctx, ox + 5 * S, oy + 2 * S, 6 * S, 2 * S, m.hairHi);
    } else if (m.style === 'luna') {
      // High ponytail puff + cyan ribbon
      px(ctx, ox + 2 * S, oy + 1 * S, 3 * S, 3 * S, '#000');
      px(ctx, ox + 3 * S, oy + 2 * S, 2 * S, 2 * S, m.hair);
      px(ctx, ox + 4 * S, oy + 2 * S, 2 * S, 1 * S, m.hairHi);
    } else if (m.style === 'zara') {
      // Bangs fringe + violet highlight
      px(ctx, ox + 7 * S, oy + 4 * S, 6 * S, 1 * S, m.hair);
      px(ctx, ox + 8 * S, oy + 2 * S, 4 * S, 1 * S, m.hairHi);
    } else if (m.style === 'kai') {
      // Gold headband highlight
      px(ctx, ox + 6 * S, oy + 2 * S, 5 * S, 1 * S, m.hairHi);
    }

    // Face skin
    px(ctx, ox + 7 * S, oy + 4 * S, 6 * S, 6 * S, m.skin);
    // Cute chibi eyes OR Cyber Neon glowing visor
    if (COSMETIC.skin === 'skin-cyber') {
      px(ctx, ox + 8 * S, oy + 5 * S, 6 * S, 3 * S, '#08101c');
      px(ctx, ox + 9 * S, oy + 6 * S, 4 * S, 1 * S, '#5ceeff');
      px(ctx, ox + 11 * S, oy + 6 * S, 2 * S, 1 * S, '#ff3ea8');
    } else {
      px(ctx, ox + 10 * S, oy + 6 * S, 1 * S, 2 * S, '#000');
      px(ctx, ox + 12 * S, oy + 6 * S, 1 * S, 2 * S, '#000');
    }
    // Rosy cheek pixel
    px(ctx, ox + 9 * S, oy + 8 * S, 1 * S, 1 * S, '#ffb0cc');

    // --- Royal Gold Crown for skin-gold / Seasonal Sparkle for skin-season ---
    const seasonInfo = (COSMETIC.skin === 'skin-season' && window.PBStore && window.PBStore.getCurrentSeasonInfo)
      ? window.PBStore.getCurrentSeasonInfo()
      : null;
    if (COSMETIC.skin === 'skin-gold') {
      px(ctx, ox + 5 * S, oy - 3 * S, 7 * S, 3 * S, '#000');
      px(ctx, ox + 6 * S, oy - 2 * S, 5 * S, 2 * S, '#ffd24c');
      px(ctx, ox + 6 * S, oy - 3 * S, 1 * S, 1 * S, '#fff3b0');
      px(ctx, ox + 8 * S, oy - 4 * S, 1 * S, 2 * S, '#fff3b0');
      px(ctx, ox + 10 * S, oy - 3 * S, 1 * S, 1 * S, '#fff3b0');
      px(ctx, ox + 8 * S, oy - 1 * S, 1 * S, 1 * S, '#ff3ea8');
    } else if (seasonInfo) {
      px(ctx, ox + 6 * S, oy - 2 * S, 5 * S, 2 * S, '#000');
      px(ctx, ox + 7 * S, oy - 1 * S, 3 * S, 1 * S, seasonInfo.accent);
      px(ctx, ox + 8 * S, oy - 2 * S, 1 * S, 1 * S, '#fff');
    }

    // --- Torso / Outfit (customized by equipped skin!) ---
    const outfitTop = COSMETIC.skin === 'skin-gold' ? '#ffd24c' : (COSMETIC.skin === 'skin-cyber' ? '#0c1f33' : (seasonInfo ? seasonInfo.top : m.top));
    const outfitBot = COSMETIC.skin === 'skin-gold' ? '#fff3b0' : (COSMETIC.skin === 'skin-cyber' ? '#5ceeff' : (seasonInfo ? seasonInfo.bot : m.bottom));
    const outfitShoe = COSMETIC.skin === 'skin-gold' ? '#ffd24c' : (COSMETIC.skin === 'skin-cyber' ? '#ff3ea8' : (seasonInfo ? seasonInfo.shoe : m.shoes));
    px(ctx, ox + 5 * S, oy + 10 * S, 7 * S, 5 * S, '#000');
    px(ctx, ox + 6 * S, oy + 11 * S, 5 * S, 2 * S, outfitTop);
    px(ctx, ox + 6 * S, oy + 13 * S, 5 * S, 1 * S, outfitBot);

    // Arm swing
    const armShift = isAir ? -1 : (step === 0 ? -1 : step === 2 ? 1 : 0);
    px(ctx, ox + (8 + armShift) * S, oy + 11 * S, 2 * S, 3 * S, '#000');
    px(ctx, ox + (8 + armShift) * S, oy + 12 * S, 1 * S, 1 * S, m.skin);

    // --- Legs (running cycle / jump tuck) ---
    if (isAir) {
      px(ctx, ox + 4 * S, oy + 14 * S, 3 * S, 3 * S, '#000');
      px(ctx, ox + 5 * S, oy + 15 * S, 1 * S, 1 * S, outfitShoe);
      px(ctx, ox + 10 * S, oy + 14 * S, 3 * S, 3 * S, '#000');
      px(ctx, ox + 11 * S, oy + 15 * S, 1 * S, 1 * S, outfitShoe);
    } else if (step === 0) {
      px(ctx, ox + 5 * S, oy + 15 * S, 3 * S, 2 * S, '#000');
      px(ctx, ox + 9 * S, oy + 14 * S, 3 * S, 3 * S, '#000');
      px(ctx, ox + 10 * S, oy + 15 * S, 1 * S, 1 * S, outfitShoe);
    } else if (step === 2) {
      px(ctx, ox + 4 * S, oy + 14 * S, 3 * S, 3 * S, '#000');
      px(ctx, ox + 5 * S, oy + 15 * S, 1 * S, 1 * S, outfitShoe);
      px(ctx, ox + 9 * S, oy + 15 * S, 3 * S, 2 * S, '#000');
    } else {
      px(ctx, ox + 6 * S, oy + 15 * S, 2 * S, 2 * S, '#000');
      px(ctx, ox + 9 * S, oy + 15 * S, 2 * S, 2 * S, '#000');
    }

    // --- Floating Pixel Name Tag ---
    if (duckActive) {
      ctx.restore();
      // Tiny slide dust sparks when ducking
      ctx.fillStyle = '#5ceeff';
      ctx.fillRect(Math.round(cx - 16), Math.round(footY - 4), 4, 2);
      ctx.fillRect(Math.round(cx - 22), Math.round(footY - 6), 3, 2);
      if (showTag) {
        drawNameTag(ctx, m.label, cx, Math.round(footY - 26), COSMETIC.skin === 'skin-gold' ? '#ffd24c' : m.signature);
      }
      return;
    }
    const tagY = COSMETIC.skin === 'skin-gold' ? oy - 12 : oy - 6;
    if (showTag) {
      drawNameTag(ctx, m.label, cx, tagY, COSMETIC.skin === 'skin-gold' ? '#ffd24c' : m.signature);
    } else if (showArrow) {
      px(ctx, cx - 5, tagY - 4, 10, 2, '#000');
      px(ctx, cx - 3, tagY - 2, 6, 2, '#000');
      px(ctx, cx - 1, tagY, 2, 2, '#000');
    }
  }

  function drawNameTag(ctx, text, cx, bottomY, accentColor = '#ffffff') {
    ctx.save();
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    const w = Math.max(36, Math.ceil(ctx.measureText(text).width) + 12);
    const h = 15;
    const x = Math.round(cx - w / 2);
    const y = Math.round(bottomY - h);

    // Pill shadow/border
    ctx.fillStyle = '#0f0d12';
    ctx.fillRect(x + 2, y, w - 4, h);
    ctx.fillRect(x, y + 2, w, h - 4);
    // Top colored highlight line
    ctx.fillStyle = accentColor;
    ctx.fillRect(x + 2, y + 1, w - 4, 2);
    // Pointer triangle
    ctx.fillStyle = '#0f0d12';
    ctx.fillRect(Math.round(cx - 3), y + h, 6, 2);
    ctx.fillRect(Math.round(cx - 1), y + h + 2, 2, 2);

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, Math.round(cx), y + 8);
    ctx.restore();
  }

  // Draw Colorful Concert Crowd NPC (stylish hoodies + waving glowsticks during hype!)
  function drawNpc(ctx, x, footY, variant, bouncePhase, excited) {
    const S = 2;
    const jumpH = excited ? Math.abs(Math.sin(bouncePhase)) * 18 : Math.abs(Math.sin(bouncePhase)) * 2;
    const ox = Math.round(x - 6 * S);
    const oy = Math.round(footY - 12 * S - jumpH);

    // Shadow on street (kept calm so foreground pops!)
    ctx.save();
    ctx.globalAlpha = 0.68;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(Math.round(x - 8), Math.round(footY - 2), 16, 4);

    // Hoodie palette (vibrant arcade colors)
    const hoodieColors = ['#ff5ebc', '#5ceeff', '#ffd24c', '#3ce88b', '#c678ff'];
    const hoodie = hoodieColors[Math.abs(variant) % hoodieColors.length];
    const isDarkHair = variant % 2 === 0;

    // Chibi head
    px(ctx, ox + 2 * S, oy + 0 * S, 8 * S, 7 * S, '#0a0714');
    if (isDarkHair) {
      px(ctx, ox + 3 * S, oy + 1 * S, 6 * S, 3 * S, '#2b1d42');
      px(ctx, ox + 3 * S, oy + 3 * S, 6 * S, 3 * S, '#f4d8c4');
      px(ctx, ox + 2 * S, oy + 2 * S, 2 * S, 4 * S, '#2b1d42');
      px(ctx, ox + 8 * S, oy + 2 * S, 2 * S, 4 * S, '#2b1d42');
    } else {
      px(ctx, ox + 3 * S, oy + 1 * S, 6 * S, 2 * S, '#ffd24c');
      px(ctx, ox + 3 * S, oy + 3 * S, 6 * S, 3 * S, '#f8dfc9');
    }
    // Tiny eyes
    px(ctx, ox + 4 * S, oy + 4 * S, 1 * S, 1 * S, '#0a0714');
    px(ctx, ox + 7 * S, oy + 4 * S, 1 * S, 1 * S, '#0a0714');

    // Colorful Hoodie Body
    px(ctx, ox + 3 * S, oy + 7 * S, 6 * S, 4 * S, '#0a0714');
    px(ctx, ox + 4 * S, oy + 8 * S, 4 * S, 2 * S, hoodie);

    // Waving neon glowstick when excited!
    if (excited) {
      const wave = Math.sin(bouncePhase * 2) > 0 ? 1 : -1;
      const gx = ox + (wave > 0 ? 9 : 1) * S;
      const gy = oy + 4 * S - (jumpH > 4 ? 4 : 0);
      px(ctx, gx, gy, 2, 10, hoodie);
      px(ctx, gx, gy, 2, 4, '#ffffff');
    }

    // Feet
    if (excited && jumpH > 4) {
      px(ctx, ox + 2 * S, oy + 10 * S, 2 * S, 2 * S, '#0a0714');
      px(ctx, ox + 8 * S, oy + 10 * S, 2 * S, 2 * S, '#0a0714');
    } else {
      px(ctx, ox + 3 * S, oy + 11 * S, 2 * S, 1 * S, '#0a0714');
      px(ctx, ox + 7 * S, oy + 11 * S, 2 * S, 1 * S, '#0a0714');
    }
    ctx.restore();
  }

  // Draw Vibrant Musical-Note Platform (with pulsing ♪ beat-head, moving rails & pitch label!)
  function drawNotePlatform(ctx, x, y, w, h, hit, hitAge, noteLabel = '', beatPulse = 0, isNextTarget = false, isMoving = false) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.max(22, Math.round(w));
    const rh = Math.round(h);

    const pressOffset = hit && hitAge < 0.14 ? Math.sin((hitAge / 0.14) * Math.PI) * 3 : 0;
    const py = ry + Math.round(pressOffset);

    if (!hit && isNextTarget) {
      ctx.save();
      ctx.globalAlpha = 0.26 + beatPulse * 0.22;
      ctx.fillStyle = THEME.accentBright;
      ctx.fillRect(rx - 3, py - 3, rw + 6, rh + 6);
      ctx.restore();
    }

    // Outer black pixel border (with cut bottom corners!)
    ctx.fillStyle = '#000000';
    ctx.fillRect(rx, py, rw, rh - 4);
    ctx.fillRect(rx + 2, py + rh - 4, rw - 4, 2);
    ctx.fillRect(rx + 5, py + rh - 2, rw - 10, 2);

    if (!hit) {
      ctx.fillStyle = isNextTarget ? '#ffffff' : THEME.accentBright;
      ctx.fillRect(rx + 2, py + 2, rw - 4, 3);
      ctx.fillStyle = THEME.accent;
      ctx.fillRect(rx + 2, py + 5, rw - 4, rh - 11);
      ctx.fillStyle = THEME.accentHot;
      ctx.fillRect(rx + 4, py + rh - 6, rw - 8, 2);
      ctx.fillRect(rx + 6, py + rh - 4, rw - 12, 2);

      // Left-edge beat onset bar
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(rx + 3, py + 3, 3, rh - 9);

      if (isMoving) {
        ctx.fillStyle = '#5ceeff';
        ctx.fillRect(rx, py + 2, 2, rh - 6);
        ctx.fillRect(rx + rw - 2, py + 2, 2, rh - 6);
        // Up/down diamond indicator on right side
        const dx = rx + rw - 8;
        const dy = py + Math.floor(rh / 2) - 2;
        ctx.fillRect(dx, dy - 3, 4, 2);
        ctx.fillRect(dx - 1, dy - 1, 6, 2);
        ctx.fillRect(dx, dy + 1, 4, 2);
      }

      if (noteLabel) {
        ctx.save();
        ctx.font = 'bold 7px "Press Start 2P", monospace';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'bottom';
        const floatY = py - 3 - Math.round(beatPulse * 2);
        // Tiny pixel accent square instead of comma-like ♪ glyph
        ctx.fillStyle = '#000000';
        ctx.fillRect(rx + 1, floatY - 6, 5, 5);
        ctx.fillStyle = isNextTarget ? '#ffd24c' : THEME.accentBright;
        ctx.fillRect(rx + 2, floatY - 5, 3, 3);
        ctx.fillStyle = '#000000';
        ctx.fillText(noteLabel, rx + 9, floatY + 1);
        ctx.fillStyle = isNextTarget ? '#ffffff' : THEME.accentBright;
        ctx.fillText(noteLabel, rx + 8, floatY);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = THEME.accentDark;
      ctx.fillRect(rx + 2, py + 2, rw - 4, 2);
      ctx.fillStyle = '#241020';
      ctx.fillRect(rx + 2, py + 4, rw - 4, rh - 10);
      ctx.fillStyle = THEME.accentDark;
      ctx.fillRect(rx + 4, py + rh - 6, rw - 8, 2);
      ctx.fillRect(rx + 6, py + rh - 4, rw - 12, 2);
    }
  }

  // Draw Dotted Musical Jump Arc Guide connecting player to next upcoming note platform
  function drawJumpArcGuide(ctx, fromX, fromY, toX, toY, animTime) {
    const dx = toX - fromX;
    if (dx < 18 || dx > 280) return;
    const peakY = Math.min(fromY, toY) - Math.min(54, Math.max(24, dx * 0.24));
    ctx.save();
    const dots = 7;
    for (let i = 1; i <= dots; i++) {
      const t = (i / (dots + 1) + (animTime * 0.9) % (1 / (dots + 1)));
      if (t <= 0 || t >= 1) continue;
      const u = 1 - t;
      const mx = (fromX + toX) * 0.5;
      const pxPos = u * u * fromX + 2 * u * t * mx + t * t * toX;
      const pyPos = u * u * fromY + 2 * u * t * peakY + t * t * toY;
      ctx.globalAlpha = 0.65 * (1 - Math.abs(t - 0.5));
      ctx.fillStyle = '#000000';
      ctx.fillRect(Math.round(pxPos - 2), Math.round(pyPos - 2), 5, 5);
      ctx.fillStyle = i % 2 === 0 ? '#ffffff' : THEME.accentBright;
      ctx.fillRect(Math.round(pxPos - 1), Math.round(pyPos - 1), 3, 3);
    }
    ctx.restore();
  }

  // Draw Floating Musical Note Particle (♪ / ♫)
  function drawMusicNoteParticle(ctx, x, y, symbol, color, alpha) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#000000';
    ctx.fillText(symbol, Math.round(x) + 1, Math.round(y) + 1);
    ctx.fillStyle = color;
    ctx.fillText(symbol, Math.round(x), Math.round(y));
    ctx.restore();
  }

  // Draw gleaming Golden Arcade Coin (unmistakable contrast vs pink platforms!)
  function drawCoin(ctx, cx, cy, animTime) {
    const frame = Math.floor(animTime * 8) % 4;
    const widths = [14, 10, 5, 10];
    const w = widths[frame];
    const h = 16;
    const bob = Math.sin(animTime * 5 + cx * 0.04) * 2;
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h / 2 + bob);

    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#ffd24c';
    ctx.beginPath();
    ctx.arc(Math.round(cx), Math.round(cy + bob), 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = '#1b0f04';
    ctx.fillRect(x - 2, y + 2, w + 4, h - 4);
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = '#ffae19';
    ctx.fillRect(x, y + 2, w, h - 4);
    if (w >= 8) {
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
      ctx.fillStyle = '#fff9cc';
      ctx.fillRect(x + 2, y + 3, 2, h - 6);
    }
  }

  // Draw Multi-City World Tour & Custom City Backgrounds!
  function drawStreetBackground(ctx, scrollX, W, H, turboIntensity = 0, animTime = 0, stageOverride = null, customCity = null) {
    const sidewalkTop = 212;
    const curbY = 236;
    const roadTop = 244;

    if (turboIntensity > 0.05) {
      drawTurboBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, turboIntensity);
      return;
    }

    const activeStage = stageOverride || COSMETIC.stage || 'stage-classic';
    if (activeStage === 'stage-tokyo') {
      drawNeonTokyoBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop);
      return;
    }
    if (activeStage === 'stage-istanbul') {
      drawIstanbulBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, animTime);
      return;
    }
    if (activeStage === 'stage-miami') {
      drawMiamiBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, animTime);
      return;
    }
    if (activeStage === 'stage-cairo') {
      drawCairoBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, animTime);
      return;
    }
    if (activeStage === 'stage-custom') {
      drawCustomCityBackground(ctx, scrollX, W, H, animTime, customCity);
      return;
    }

    // Rich synth-twilight sky gradient (warm, lively, inviting!)
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, '#140a2e');
    sky.addColorStop(0.45, '#2c1552');
    sky.addColorStop(0.78, '#5c226b');
    sky.addColorStop(1, '#ad4478');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    // Glowing arcade twilight sun / moon on upper right horizon
    ctx.save();
    ctx.fillStyle = 'rgba(255, 194, 120, 0.22)';
    ctx.beginPath();
    ctx.arc(510, 86, 48, 0, Math.PI * 2);
    ctx.fill();
    const sunG = ctx.createLinearGradient(510, 52, 510, 120);
    sunG.addColorStop(0, '#fff0b3');
    sunG.addColorStop(0.55, '#ff99c8');
    sunG.addColorStop(1, '#ff5ebc');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(510, 86, 30, 0, Math.PI * 2);
    ctx.fill();
    // Retro sunset stripes
    ctx.fillStyle = '#5c226b';
    ctx.fillRect(476, 94, 68, 3);
    ctx.fillRect(476, 102, 68, 4);
    ctx.fillRect(476, 110, 68, 5);
    ctx.restore();

    // Twinkling stars
    for (let i = 0; i < 34; i++) {
      const sx = ((i * 79 - Math.floor(scrollX * 0.06)) % W + W) % W;
      const sy = 8 + ((i * 31) % 72);
      ctx.fillStyle = i % 5 === 0 ? '#5ceeff' : (i % 3 === 0 ? '#ffe08a' : '#ffffff');
      ctx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }

    // Soft distant pixel clouds
    const cloudSpan = 720;
    for (let c = 0; c < 4; c++) {
      const cx = ((c * 190 - Math.floor(scrollX * 0.12)) % cloudSpan + cloudSpan) % cloudSpan - 60;
      const cy = 26 + (c % 2) * 22;
      ctx.fillStyle = 'rgba(255, 200, 232, 0.22)';
      ctx.fillRect(cx, cy, 54, 10);
      ctx.fillRect(cx + 10, cy - 8, 30, 10);
    }

    // Distant parallax skyline silhouettes (0.25x scroll)
    const farSpan = 480;
    const farStart = Math.floor((scrollX * 0.25) / farSpan) - 1;
    for (let b = farStart; b <= farStart + 3; b++) {
      const fx = Math.round(b * farSpan - scrollX * 0.25);
      const heights = [96, 134, 82, 148, 112, 126, 88, 140];
      for (let i = 0; i < heights.length; i++) {
        const bx = fx + i * 60;
        const bh = heights[i];
        ctx.fillStyle = i % 2 === 0 ? '#231242' : '#2d1752';
        ctx.fillRect(bx, sidewalkTop - bh, 56, bh);
        ctx.fillStyle = i % 3 === 0 ? '#ff6ec7' : '#5ceeff';
        ctx.globalAlpha = 0.28;
        ctx.fillRect(bx + 10, sidewalkTop - bh + 12, 6, 4);
        ctx.fillRect(bx + 26, sidewalkTop - bh + 28, 6, 4);
        ctx.fillRect(bx + 38, sidewalkTop - bh + 18, 6, 4);
        ctx.globalAlpha = 1;
      }
    }

    const BLOCK_W = 800;
    const startBlock = Math.floor(scrollX / BLOCK_W) - 1;
    const endBlock = startBlock + Math.ceil(W / BLOCK_W) + 2;

    for (let b = startBlock; b <= endBlock; b++) {
      const bx = Math.round(b * BLOCK_W - scrollX);
      drawCityBlock(ctx, bx, sidewalkTop);
    }

    // Sleek twilight slate sidewalk with glowing neon accent curb
    ctx.fillStyle = '#33294d';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = THEME.accent;
    ctx.fillRect(0, sidewalkTop, W, 2);
    ctx.fillStyle = '#140c24';
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillStyle = '#241b3a';
    ctx.fillRect(0, curbY + 2, W, roadTop - curbY - 2);
    ctx.fillStyle = '#5ceeff';
    ctx.fillRect(0, roadTop, W, 2);

    // Sidewalk seam tiles
    const tileW = 28;
    const firstTile = -((Math.round(scrollX) % tileW) + tileW) % tileW;
    ctx.fillStyle = '#473a69';
    for (let tx = firstTile; tx < W; tx += tileW) {
      ctx.fillRect(tx, sidewalkTop + 2, 2, curbY - sidewalkTop - 2);
      ctx.fillRect(tx, sidewalkTop + 12, tileW, 2);
    }

    // Deep midnight-indigo asphalt road
    ctx.fillStyle = '#19142c';
    ctx.fillRect(0, roadTop + 2, W, H - roadTop - 2);

    // Glowing dashed road center line
    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#ffd24c';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 28, 5);
    }
  }

  function drawBrickWall(ctx, x, y, w, h, lightColor, darkColor) {
    ctx.fillStyle = lightColor;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = darkColor;
    const rowH = 8;
    const brickW = 18;
    for (let ry = y; ry < y + h; ry += rowH) {
      ctx.fillRect(x, ry, w, 2);
      const offset = ((Math.floor((ry - y) / rowH)) % 2) * (brickW / 2);
      for (let rx = x + offset; rx < x + w; rx += brickW) {
        if (rx > x && rx < x + w - 2) {
          ctx.fillRect(rx, ry, 2, rowH);
        }
      }
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(x, y, 2, h);
    ctx.fillRect(x + w - 2, y, 2, h);
  }

  function drawCityBlock(ctx, bx, floorY) {
    // Helper streetlamp with warm glowing cone
    const drawLamp = (lx) => {
      ctx.fillStyle = '#181028';
      ctx.fillRect(lx, floorY - 78, 4, 78);
      ctx.fillRect(lx - 4, floorY - 82, 12, 6);
      ctx.fillStyle = '#fff3b0';
      ctx.fillRect(lx - 2, floorY - 80, 8, 4);
      ctx.save();
      ctx.fillStyle = 'rgba(255, 224, 130, 0.12)';
      ctx.beginPath();
      ctx.moveTo(lx + 2, floorY - 76);
      ctx.lineTo(lx - 26, floorY);
      ctx.lineTo(lx + 30, floorY);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // 1. Indigo Brick Music Studio Building (0..185) — leaves twilight sky open above!
    drawBrickWall(ctx, bx, floorY - 148, 178, 148, '#281d45', '#1d1433');
    ctx.fillStyle = '#5ceeff';
    ctx.fillRect(bx, floorY - 148, 178, 3);
    // Warm lit studio windows
    for (let wi = 0; wi < 3; wi++) {
      const wx = bx + 20 + wi * 50;
      ctx.fillStyle = '#0c0818';
      ctx.fillRect(wx, floorY - 130, 34, 28);
      ctx.fillStyle = wi === 1 ? '#5ceeff' : '#ffd24c';
      ctx.globalAlpha = 0.72;
      ctx.fillRect(wx + 3, floorY - 127, 28, 22);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#281d45';
      ctx.fillRect(wx + 16, floorY - 127, 2, 22);
    }
    // Glowing Neon "MUSIC" sign
    ctx.fillStyle = '#0c071a';
    ctx.fillRect(bx + 48, floorY - 94, 82, 22);
    ctx.strokeStyle = '#ff6ec7';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 48, floorY - 94, 82, 22);
    ctx.fillStyle = '#ffe6f7';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MUSIC', bx + 89, floorY - 82);
    // Double glass doors
    ctx.fillStyle = '#0d081a';
    ctx.fillRect(bx + 54, floorY - 64, 68, 64);
    ctx.fillStyle = '#3c2a6b';
    ctx.fillRect(bx + 58, floorY - 60, 28, 60);
    ctx.fillRect(bx + 90, floorY - 60, 28, 60);
    ctx.fillStyle = '#73ecff';
    ctx.fillRect(bx + 62, floorY - 52, 6, 22);
    ctx.fillRect(bx + 96, floorY - 40, 6, 22);

    drawLamp(bx + 190);

    // 2. Teal-Plum Garage & BiBLoX Loft (214..384)
    ctx.fillStyle = '#222b52';
    ctx.fillRect(bx + 214, floorY - 128, 168, 128);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(bx + 214, floorY - 128, 168, 3);
    ctx.fillStyle = '#0c0818';
    ctx.fillRect(bx + 214, floorY - 128, 2, 128);
    for (let wi = 0; wi < 2; wi++) {
      const wx = bx + 240 + wi * 62;
      ctx.fillStyle = '#0c0818';
      ctx.fillRect(wx, floorY - 112, 42, 32);
      ctx.fillStyle = wi === 0 ? '#ffd24c' : '#ff6ec7';
      ctx.globalAlpha = 0.68;
      ctx.fillRect(wx + 4, floorY - 108, 34, 24);
      ctx.globalAlpha = 1;
    }
    // Neon shutter bay
    ctx.fillStyle = '#0c0818';
    ctx.fillRect(bx + 236, floorY - 68, 124, 68);
    ctx.fillStyle = '#323f73';
    ctx.fillRect(bx + 240, floorY - 64, 116, 64);
    ctx.fillStyle = '#4e61a8';
    for (let sy = floorY - 56; sy < floorY; sy += 10) {
      ctx.fillRect(bx + 240, sy, 116, 2);
    }

    // 3. Vibrant BiBLoX ARCADE Storefront (408..598)
    drawBrickWall(ctx, bx + 408, floorY - 160, 190, 160, '#38204d', '#241436');
    ctx.fillStyle = '#ff3ea8';
    ctx.fillRect(bx + 408, floorY - 160, 190, 3);
    ctx.fillStyle = '#0d0718';
    ctx.fillRect(bx + 428, floorY - 78, 56, 78);
    ctx.fillStyle = '#ff6ec7';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(bx + 432, floorY - 74, 48, 74);
    ctx.globalAlpha = 1;
    // Neon "ARCADE" sign
    ctx.fillStyle = '#0c0618';
    ctx.fillRect(bx + 422, floorY - 122, 86, 26);
    ctx.strokeStyle = '#5ceeff';
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 422, floorY - 122, 86, 26);
    ctx.fillStyle = '#5ceeff';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ARCADE', bx + 465, floorY - 109);

    // Colorful glowing poster wall
    ctx.fillStyle = '#0c0818';
    ctx.fillRect(bx + 514, floorY - 94, 70, 54);
    ctx.fillStyle = '#221536';
    ctx.fillRect(bx + 518, floorY - 90, 62, 46);
    ctx.fillStyle = '#ff3ea8';
    ctx.fillRect(bx + 522, floorY - 84, 22, 30);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(bx + 548, floorY - 80, 26, 22);
    ctx.fillStyle = '#3ce88b';
    ctx.fillRect(bx + 526, floorY - 76, 14, 12);

    drawLamp(bx + 616);

    // 4. Open twilight park / neon fence view (632..800) so sky breathes nicely!
    const fenceTop = floorY - 52;
    ctx.fillStyle = '#181028';
    ctx.fillRect(bx + 632, fenceTop + 10, 160, 6);
    ctx.fillRect(bx + 632, floorY - 16, 160, 6);
    for (let fx = bx + 636; fx < bx + 790; fx += 16) {
      ctx.fillStyle = '#0c0818';
      ctx.fillRect(fx, fenceTop, 10, 52);
      ctx.fillStyle = '#403066';
      ctx.fillRect(fx + 2, fenceTop + 2, 6, 48);
      ctx.fillStyle = fx % 32 === 0 ? '#ff6ec7' : '#5ceeff';
      ctx.fillRect(fx + 3, fenceTop, 4, 3);
    }
  }

  // City 1: Istanbul Bosphorus (Bridge, Galata Tower, Crescent Moon, Lanterns, Shimmering Water)
  function drawIstanbulBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, animTime = 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, '#09112b');
    sky.addColorStop(0.55, '#1e2c5c');
    sky.addColorStop(0.85, '#6b3563');
    sky.addColorStop(1, '#d46b7a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    // Stars & glowing crescent moon
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 89 - Math.floor(scrollX * 0.05)) % W + W) % W;
      const sy = 10 + ((i * 29) % 72);
      ctx.fillStyle = i % 4 === 0 ? '#5ceeff' : '#fff8d4';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(520, 56, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#142045';
    ctx.beginPath();
    ctx.arc(529, 52, 18, 0, Math.PI * 2);
    ctx.fill();

    // Bosphorus water band at horizon
    const waterY = sidewalkTop - 44;
    ctx.fillStyle = '#0e2d4f';
    ctx.fillRect(0, waterY, W, 44);
    for (let i = 0; i < 18; i++) {
      const wx = ((i * 44 - Math.floor(scrollX * 0.4 + animTime * 18)) % W + W) % W;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(92,238,255,0.45)' : 'rgba(255,210,76,0.35)';
      ctx.fillRect(wx, waterY + 8 + (i % 4) * 9, 20, 2);
    }

    // Distant iconic silhouettes: Galata Tower + Mosque dome + Minarets + Bosphorus Bridge
    const SPAN = 640;
    const startB = Math.floor((scrollX * 0.35) / SPAN) - 1;
    for (let b = startB; b <= startB + 2; b++) {
      const ox = Math.round(b * SPAN - scrollX * 0.35);

      // Suspension Bridge Deck & Pylons
      ctx.fillStyle = '#1c2440';
      ctx.fillRect(ox + 260, waterY - 12, 340, 6);
      ctx.fillStyle = '#ff6ec7';
      ctx.fillRect(ox + 260, waterY - 10, 340, 2);
      const p1 = ox + 320;
      const p2 = ox + 520;
      ctx.fillStyle = '#d6e4f0';
      ctx.fillRect(p1, waterY - 82, 8, 86);
      ctx.fillRect(p1 + 12, waterY - 82, 8, 86);
      ctx.fillRect(p1, waterY - 60, 20, 6);
      ctx.fillRect(p2, waterY - 82, 8, 86);
      ctx.fillRect(p2 + 12, waterY - 82, 8, 86);
      ctx.fillRect(p2, waterY - 60, 20, 6);
      // Glowing bridge cables
      ctx.strokeStyle = '#5ceeff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + 260, waterY - 12);
      ctx.quadraticCurveTo(p1 - 10, waterY - 36, p1 + 10, waterY - 78);
      ctx.quadraticCurveTo((p1 + p2) / 2, waterY - 22, p2 + 10, waterY - 78);
      ctx.quadraticCurveTo(p2 + 30, waterY - 36, ox + 600, waterY - 12);
      ctx.stroke();

      // Galata Tower
      ctx.fillStyle = '#2b2447';
      ctx.fillRect(ox + 44, waterY - 88, 28, 92);
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(ox + 40, waterY - 92, 36, 6);
      ctx.beginPath();
      ctx.moveTo(ox + 40, waterY - 92);
      ctx.lineTo(ox + 58, waterY - 118);
      ctx.lineTo(ox + 76, waterY - 92);
      ctx.closePath();
      ctx.fillStyle = '#383059';
      ctx.fill();
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(ox + 52, waterY - 78, 4, 8);
      ctx.fillRect(ox + 62, waterY - 78, 4, 8);

      // Dome & Twin Minarets
      ctx.fillStyle = '#1d1c38';
      ctx.beginPath();
      ctx.arc(ox + 160, waterY - 30, 34, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(ox + 126, waterY - 30, 68, 34);
      ctx.fillRect(ox + 110, waterY - 78, 8, 82);
      ctx.fillRect(ox + 202, waterY - 78, 8, 82);
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(ox + 112, waterY - 84, 4, 6);
      ctx.fillRect(ox + 204, waterY - 84, 4, 6);
    }

    // Coastal stone promenade & glowing teal trim
    ctx.fillStyle = '#2a2e47';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#5ceeff';
    ctx.fillRect(0, sidewalkTop, W, 3);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillStyle = '#161b2e';
    ctx.fillRect(0, curbY + 2, W, H - curbY - 2);
    const lanternPeriod = 128;
    const lStart = -((Math.round(scrollX * 0.8) % lanternPeriod) + lanternPeriod) % lanternPeriod;
    for (let lx = lStart; lx < W; lx += lanternPeriod) {
      ctx.fillStyle = '#120d22';
      ctx.fillRect(lx, sidewalkTop - 44, 3, 44);
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(lx - 4, sidewalkTop - 48, 11, 8);
    }
    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#5ceeff';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 28, 5);
    }
  }

  // City 2: Miami Beach Sunset (Art Deco Pastel Hotels, Palms, Turquoise Ocean!)
  function drawMiamiBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, animTime = 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, '#2a1859');
    sky.addColorStop(0.45, '#ff5f9e');
    sky.addColorStop(0.78, '#ff9c7a');
    sky.addColorStop(1, '#ffe08a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    // Big retro beach sun
    ctx.fillStyle = '#fff5bd';
    ctx.beginPath();
    ctx.arc(320, 128, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9c7a';
    ctx.fillRect(272, 134, 96, 4);
    ctx.fillRect(272, 144, 96, 5);
    ctx.fillRect(272, 155, 96, 6);

    // Ocean shimmer
    ctx.fillStyle = '#0e7ea8';
    ctx.fillRect(0, sidewalkTop - 32, W, 32);
    for (let i = 0; i < 16; i++) {
      const wx = ((i * 52 - Math.floor(scrollX * 0.5 + animTime * 22)) % W + W) % W;
      ctx.fillStyle = '#99fff3';
      ctx.fillRect(wx, sidewalkTop - 22 + (i % 3) * 8, 22, 2);
    }

    // Pastel Art Deco Hotels + Palm Trees
    const SPAN = 540;
    const startB = Math.floor((scrollX * 0.55) / SPAN) - 1;
    for (let b = startB; b <= startB + 3; b++) {
      const ox = Math.round(b * SPAN - scrollX * 0.55);
      // Hotel 1
      ctx.fillStyle = '#ffe5f1';
      ctx.fillRect(ox + 20, sidewalkTop - 102, 86, 102);
      ctx.fillStyle = '#36e6d8';
      ctx.fillRect(ox + 20, sidewalkTop - 102, 86, 6);
      ctx.fillRect(ox + 58, sidewalkTop - 118, 10, 16);
      // Hotel 2
      ctx.fillStyle = '#c4fff8';
      ctx.fillRect(ox + 210, sidewalkTop - 118, 92, 118);
      ctx.fillStyle = '#ff5ebc';
      ctx.fillRect(ox + 210, sidewalkTop - 118, 92, 6);
      for (let wy = sidewalkTop - 96; wy < sidewalkTop - 16; wy += 20) {
        ctx.fillStyle = '#1b5075';
        ctx.fillRect(ox + 226, wy, 20, 12);
        ctx.fillRect(ox + 266, wy, 20, 12);
      }
      // Swaying Palm Trees
      [ox + 145, ox + 365, ox + 455].forEach((tx, idx) => {
        const sway = Math.sin(animTime * 2.5 + idx) * 4;
        ctx.fillStyle = '#5c2e38';
        ctx.fillRect(tx, sidewalkTop - 76, 7, 76);
        ctx.fillStyle = '#2ad49c';
        ctx.fillRect(tx - 24 + sway, sidewalkTop - 82, 28, 7);
        ctx.fillRect(tx + 4 + sway, sidewalkTop - 82, 28, 7);
        ctx.fillRect(tx - 16 + sway, sidewalkTop - 90, 36, 7);
      });
    }

    // Pink-Teal Boardwalk
    ctx.fillStyle = '#f2d3e4';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#36e6d8';
    ctx.fillRect(0, sidewalkTop, W, 3);
    ctx.fillStyle = '#ff3ea8';
    ctx.fillRect(0, curbY, W, 3);
    ctx.fillStyle = '#2d1b4a';
    ctx.fillRect(0, curbY + 3, W, H - curbY - 3);
    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#ff99d6';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 30, 5);
    }
  }

  // City 3: Neon Pyramids (Desert Starlight, Golden Moon, Monumental Pyramids!)
  function drawCairoBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, animTime = 0) {
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, '#09061f');
    sky.addColorStop(0.6, '#261447');
    sky.addColorStop(1, '#5e2b4d');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    // Stars & giant golden moon
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 73 - Math.floor(scrollX * 0.05)) % W + W) % W;
      const sy = 10 + ((i * 33) % 85);
      ctx.fillStyle = i % 3 === 0 ? '#ffd24c' : '#fff';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = 'rgba(255, 210, 76, 0.25)';
    ctx.beginPath();
    ctx.arc(480, 66, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe58a';
    ctx.beginPath();
    ctx.arc(480, 66, 26, 0, Math.PI * 2);
    ctx.fill();

    // Glowing monumental pyramids
    const SPAN = 640;
    const startB = Math.floor((scrollX * 0.35) / SPAN) - 1;
    for (let b = startB; b <= startB + 2; b++) {
      const ox = Math.round(b * SPAN - scrollX * 0.35);
      const drawPyr = (cx, baseW, h) => {
        ctx.fillStyle = '#d99838';
        ctx.beginPath();
        ctx.moveTo(cx, sidewalkTop - h);
        ctx.lineTo(cx - baseW / 2, sidewalkTop);
        ctx.lineTo(cx + baseW / 2, sidewalkTop);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#99601d';
        ctx.beginPath();
        ctx.moveTo(cx, sidewalkTop - h);
        ctx.lineTo(cx + baseW / 2, sidewalkTop);
        ctx.lineTo(cx + baseW * 0.08, sidewalkTop);
        ctx.closePath();
        ctx.fill();
        // Glowing neon apex capstone
        ctx.fillStyle = '#ffd24c';
        ctx.beginPath();
        ctx.moveTo(cx, sidewalkTop - h);
        ctx.lineTo(cx - baseW * 0.12, sidewalkTop - h * 0.78);
        ctx.lineTo(cx + baseW * 0.12, sidewalkTop - h * 0.78);
        ctx.closePath();
        ctx.fill();
      };
      drawPyr(ox + 150, 210, 128);
      drawPyr(ox + 340, 160, 96);
      drawPyr(ox + 520, 240, 146);
    }

    // Golden sandstone road with cyan temple trim
    ctx.fillStyle = '#4f3224';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(0, sidewalkTop, W, 3);
    ctx.fillStyle = '#5ceeff';
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillStyle = '#291a16';
    ctx.fillRect(0, curbY + 2, W, H - curbY - 2);
    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#ffd24c';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 28, 5);
    }
    // Floating golden dust sparkles
    for (let i = 0; i < 10; i++) {
      const fx = ((i * 68 - Math.floor(scrollX * 0.7 + animTime * 28)) % W + W) % W;
      const fy = 120 + (i % 4) * 24;
      ctx.fillStyle = 'rgba(255, 224, 120, 0.55)';
      ctx.fillRect(fx, fy, 3, 3);
    }
  }

  // City 4: Paid / VIP Custom City Studio Background (Player chooses Sky, Arch, Neon, Weather, Road & Name!)
  function drawCustomCityBackground(ctx, scrollX, W, H, animTime = 0, cfg = null) {
    const sidewalkTop = 212;
    const curbY = 236;
    const roadTop = 244;
    const c = cfg && typeof cfg === 'object' ? cfg : {};
    const neon = c.neon || '#ff3ea8';
    const skyStops = {
      sunset: ['#180b36', '#611e68', '#eb6b93'],
      aurora: ['#041326', '#0c4d5e', '#32d49a'],
      desert: ['#0d061f', '#3d1c45', '#cc773b'],
      ocean: ['#061333', '#0d477a', '#2cc8e8'],
      bloodmoon: ['#170412', '#4a0d22', '#b02447'],
    }[c.sky] || ['#180b36', '#611e68', '#eb6b93'];

    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, skyStops[0]);
    sky.addColorStop(0.55, skyStops[1]);
    sky.addColorStop(1, skyStops[2]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    // Moon / Sun
    ctx.fillStyle = '#fff5d4';
    ctx.beginPath();
    ctx.arc(490, 62, 24, 0, Math.PI * 2);
    ctx.fill();

    // Custom Architecture Silhouettes + Player's Own City Name on Billboards!
    const SPAN = 520;
    const startB = Math.floor((scrollX * 0.45) / SPAN) - 1;
    const cityName = String(c.name || 'MY CITY').slice(0, 12).toUpperCase();
    for (let b = startB; b <= startB + 3; b++) {
      const ox = Math.round(b * SPAN - scrollX * 0.45);
      if (c.arch === 'pyramids') {
        [ox + 120, ox + 300, ox + 440].forEach((pxX, i) => {
          const h = 95 + (i % 2) * 35;
          ctx.fillStyle = '#241838';
          ctx.beginPath();
          ctx.moveTo(pxX, sidewalkTop - h);
          ctx.lineTo(pxX - 88, sidewalkTop);
          ctx.lineTo(pxX + 88, sidewalkTop);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = neon;
          ctx.lineWidth = 2;
          ctx.stroke();
        });
      } else if (c.arch === 'palms') {
        for (let i = 0; i < 4; i++) {
          const pxX = ox + 50 + i * 125;
          ctx.fillStyle = '#211536';
          ctx.fillRect(pxX - 24, sidewalkTop - 88, 56, 88);
          ctx.fillStyle = neon;
          ctx.fillRect(pxX - 24, sidewalkTop - 88, 56, 3);
          const sway = Math.sin(animTime * 2.5 + i) * 4;
          ctx.fillStyle = '#3b2436';
          ctx.fillRect(pxX + 46, sidewalkTop - 74, 6, 74);
          ctx.fillStyle = '#2ad49c';
          ctx.fillRect(pxX + 24 + sway, sidewalkTop - 80, 50, 7);
        }
      } else if (c.arch === 'istanbul') {
        ctx.fillStyle = '#1b1d3d';
        ctx.fillRect(ox + 34, sidewalkTop - 104, 28, 104);
        ctx.beginPath();
        ctx.arc(ox + 190, sidewalkTop - 38, 34, Math.PI, 0);
        ctx.fill();
        ctx.fillRect(ox + 156, sidewalkTop - 38, 68, 38);
        ctx.fillRect(ox + 320, sidewalkTop - 86, 12, 86);
        ctx.fillRect(ox + 450, sidewalkTop - 86, 12, 86);
        ctx.strokeStyle = neon;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ox + 260, sidewalkTop - 18);
        ctx.quadraticCurveTo(ox + 390, sidewalkTop - 62, ox + 500, sidewalkTop - 18);
        ctx.stroke();
      } else if (c.arch === 'fantasy') {
        for (let i = 0; i < 4; i++) {
          const tx = ox + 40 + i * 125;
          const th = 95 + (i % 2) * 40;
          ctx.fillStyle = '#23144a';
          ctx.fillRect(tx, sidewalkTop - th, 44, th);
          ctx.fillStyle = neon;
          ctx.beginPath();
          ctx.moveTo(tx - 6, sidewalkTop - th);
          ctx.lineTo(tx + 22, sidewalkTop - th - 30);
          ctx.lineTo(tx + 50, sidewalkTop - th);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // Futuristic Neon Towers
        for (let i = 0; i < 4; i++) {
          const bx = ox + 20 + i * 126;
          const bh = 104 + ((i * 33) % 64);
          ctx.fillStyle = '#15102d';
          ctx.fillRect(bx, sidewalkTop - bh, 96, bh);
          ctx.fillStyle = neon;
          ctx.fillRect(bx, sidewalkTop - bh, 96, 3);
        }
      }

      // Giant Personalized City Billboard
      ctx.fillStyle = '#090414';
      ctx.fillRect(ox + 180, 56, 170, 32);
      ctx.strokeStyle = neon;
      ctx.lineWidth = 3;
      ctx.strokeRect(ox + 180, 56, 170, 32);
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(cityName, ox + 265, 73);
    }

    // Weather FX (stars / snow / fireflies / rain)
    const wMode = c.weather || 'stars';
    for (let i = 0; i < 28; i++) {
      if (wMode === 'snow') {
        const sx = ((i * 47 + Math.sin(animTime + i) * 14) % W + W) % W;
        const sy = ((i * 31 + animTime * 42) % sidewalkTop);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(sx, sy, 3, 3);
      } else if (wMode === 'rain') {
        const rx = ((i * 38 - animTime * 80) % W + W) % W;
        const ry = ((i * 53 + animTime * 210) % sidewalkTop);
        ctx.fillStyle = '#8ef6ff';
        ctx.fillRect(rx, ry, 2, 10);
      } else if (wMode === 'fireflies') {
        const fx = ((i * 59 + Math.sin(animTime * 1.8 + i) * 20) % W + W) % W;
        const fy = 40 + ((i * 29 + Math.cos(animTime * 1.5 + i) * 12) % (sidewalkTop - 48));
        ctx.fillStyle = i % 2 === 0 ? '#ffd24c' : neon;
        ctx.fillRect(fx, fy, 3, 3);
      } else {
        const sx = ((i * 79 - Math.floor(scrollX * 0.06)) % W + W) % W;
        const sy = 10 + ((i * 27) % 88);
        ctx.fillStyle = i % 4 === 0 ? neon : '#ffffff';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    // Custom Road Surface
    if (c.road === 'boardwalk') {
      ctx.fillStyle = '#5c3c40';
      ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
      ctx.fillStyle = neon;
      ctx.fillRect(0, sidewalkTop, W, 3);
      ctx.fillStyle = '#2d1c24';
      ctx.fillRect(0, curbY, W, H - curbY);
    } else if (c.road === 'neon_grid') {
      ctx.fillStyle = '#180c2e';
      ctx.fillRect(0, sidewalkTop, W, H - sidewalkTop);
      ctx.fillStyle = neon;
      ctx.fillRect(0, sidewalkTop, W, 3);
      const cell = 36;
      const gx0 = -((Math.round(scrollX) % cell) + cell) % cell;
      ctx.globalAlpha = 0.45;
      for (let x = gx0; x < W; x += cell) ctx.fillRect(x, sidewalkTop + 2, 1, H - sidewalkTop);
      for (let y = sidewalkTop + 22; y < H; y += 22) ctx.fillRect(0, y, W, 1);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#2a2244';
      ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
      ctx.fillStyle = neon;
      ctx.fillRect(0, sidewalkTop, W, 3);
      ctx.fillStyle = '#120d26';
      ctx.fillRect(0, curbY, W, H - curbY);
    }
    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = neon;
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 28, 5);
    }
  }

  // Premium Neon Tokyo & Galaxy Stage Theme (stage-tokyo)
  function drawNeonTokyoBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop) {
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, '#07041a');
    sky.addColorStop(0.55, '#190b3d');
    sky.addColorStop(1, '#3b1058');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    // Galaxy stars & moon
    for (let i = 0; i < 42; i++) {
      const sx = ((i * 83 - Math.floor(scrollX * 0.08)) % W + W) % W;
      const sy = 10 + ((i * 37) % 110);
      ctx.fillStyle = i % 4 === 0 ? '#5ceeff' : (i % 5 === 0 ? '#ff6ec7' : '#ffffff');
      ctx.fillRect(sx, sy, i % 3 === 0 ? 2 : 1, i % 3 === 0 ? 2 : 1);
    }

    // Glowing Tokyo skyline buildings
    const BLOCK_W = 520;
    const startB = Math.floor((scrollX * 0.65) / BLOCK_W) - 1;
    const endB = startB + 3;
    const signs = ['TOKYO', 'BiBLoX', 'NEON', 'ARCADE'];
    const signCols = ['#ff3ea8', '#5ceeff', '#ffd24c', '#c678ff'];

    for (let b = startB; b <= endB; b++) {
      const bx = Math.round(b * BLOCK_W - scrollX * 0.65);
      for (let i = 0; i < 4; i++) {
        const x = bx + i * 130;
        const bh = 115 + ((i * 37) % 70);
        const y = sidewalkTop - bh;
        ctx.fillStyle = '#120a29';
        ctx.fillRect(x, y, 120, bh);
        ctx.fillStyle = signCols[i];
        ctx.fillRect(x, y, 120, 3);
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 120, bh);

        // Glowing windows
        for (let wy = y + 38; wy < sidewalkTop - 16; wy += 18) {
          for (let wx = x + 12; wx < x + 104; wx += 20) {
            ctx.fillStyle = ((wx + wy + i) % 3 === 0) ? signCols[(i + 1) % 4] : '#27194d';
            ctx.fillRect(wx, wy, 10, 10);
          }
        }

        // Bright Neon Signboard
        ctx.fillStyle = '#090414';
        ctx.fillRect(x + 14, y + 10, 92, 20);
        ctx.strokeStyle = signCols[i];
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 14, y + 10, 92, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(signs[i], x + 60, y + 21);
      }
    }

    // Neon Cyberpunk Sidewalk & Reflective Asphalt Road
    ctx.fillStyle = '#241744';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#5ceeff';
    ctx.fillRect(0, sidewalkTop, W, 3);
    ctx.fillStyle = '#ff3ea8';
    ctx.fillRect(0, curbY, W, 3);
    ctx.fillStyle = '#140c29';
    ctx.fillRect(0, curbY + 3, W, roadTop - curbY - 3);
    ctx.fillStyle = '#0e081f';
    ctx.fillRect(0, roadTop, W, H - roadTop);

    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#5ceeff';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 30, 5);
    }
  }

  // Draw Power-Up Shield / Magnet Aura Around Active Character
  function drawPowerupAura(ctx, cx, footY, animTime, shieldCharges, magnetActive) {
    ctx.save();
    if (shieldCharges > 0) {
      const pulse = 22 + Math.sin(animTime * 8) * 2;
      ctx.strokeStyle = '#5ceeff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.arc(Math.round(cx), Math.round(footY - 18), pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(92, 238, 255, 0.14)';
      ctx.fill();
    }
    if (magnetActive) {
      const r = 28 + Math.sin(animTime * 11) * 3;
      ctx.strokeStyle = '#ffd24c';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.65;
      ctx.beginPath();
      ctx.arc(Math.round(cx), Math.round(footY - 18), r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Smooth Neon Hyperspace Turbo Background (no harsh strobing grey bars!)
  function drawTurboBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, intensity) {
    const sky = ctx.createLinearGradient(0, 0, 0, sidewalkTop);
    sky.addColorStop(0, '#0b0524');
    sky.addColorStop(0.55, '#260a4c');
    sky.addColorStop(1, '#4c1478');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, sidewalkTop);

    const fastScroll = scrollX * 3.0;
    const streakColors = ['#5ceeff', '#ff3ea8', '#ffd24c', '#c678ff'];
    for (let i = 0; i < 18; i++) {
      const y = 10 + i * 11;
      const streakX = W - (((fastScroll * (0.85 + (i % 3) * 0.25) + i * 97) % (W + 320)) - 140);
      ctx.fillStyle = streakColors[i % streakColors.length];
      ctx.globalAlpha = 0.24 + (i % 3) * 0.14;
      ctx.fillRect(streakX, y, 70 + (i % 4) * 32, i % 3 === 0 ? 3 : 2);
    }
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#2d1c4d';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#ff3ea8';
    ctx.fillRect(0, sidewalkTop, W, 3);
    ctx.fillStyle = '#5ceeff';
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillStyle = '#14082b';
    ctx.fillRect(0, roadTop, W, H - roadTop);

    const dashPeriod = 140;
    const dashStart = -((Math.round(fastScroll * 0.7) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#ffd24c';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 76, 5);
    }

    ctx.fillStyle = `rgba(255, 62, 168, ${0.08 * intensity})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Lush Rooftop Finale Starry Sunset-Night Sky + Illuminated Skyscrapers + Glowing Billboards
  function drawRooftopBackground(ctx, scrollX, panProgress, W, H, animTime) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#07041c');
    sky.addColorStop(0.55, '#190e44');
    sky.addColorStop(1, '#3b1558');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 65; i++) {
      const sx = ((i * 97 + Math.floor(scrollX * 0.1)) % W + W) % W;
      const sy = (i * 43) % 185;
      const blink = Math.sin(animTime * 4 + i * 1.7) > -0.4;
      if (blink) {
        ctx.fillStyle = i % 5 === 0 ? '#5ceeff' : (i % 7 === 0 ? '#ffd24c' : '#ffffff');
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    const SKY_W = 640;
    const baseOffsetY = Math.round((1 - panProgress) * 260);
    const startB = Math.floor((scrollX * 0.65) / SKY_W) - 1;
    const endB = startB + 3;

    for (let b = startB; b <= endB; b++) {
      const ox = Math.round(b * SKY_W - scrollX * 0.65);

      // Building 1: Midnight navy tower with glowing BiBLoX neon billboard
      drawSkyscraper(ctx, ox + 20, 74 + baseOffsetY, 150, 320, '#1e1842', '#ffd24c');
      drawBillboard(ctx, ox + 36, 36 + baseOffsetY, 118, 38, 'BiBLoX');

      // Building 2: Deep plum brick rooftop with twin neon billboards
      drawBrickWall(ctx, ox + 195, 110 + baseOffsetY, 210, 280, '#2d1847', '#1e0f30');
      drawBillboard(ctx, ox + 208, 72 + baseOffsetY, 84, 38, 'JUMP');
      drawBillboard(ctx, ox + 302, 72 + baseOffsetY, 84, 38, 'BEAT');

      // Building 3: Illuminated rooftop terrace
      ctx.fillStyle = '#1b1d45';
      ctx.fillRect(ox + 420, 145 + baseOffsetY, 195, 250);
      ctx.fillStyle = '#5ceeff';
      ctx.fillRect(ox + 420, 145 + baseOffsetY, 195, 3);
      for (let fx = ox + 424; fx < ox + 610; fx += 12) {
        ctx.fillStyle = '#0c0818';
        ctx.fillRect(fx, 126 + baseOffsetY, 10, 20);
        ctx.fillStyle = '#382a6b';
        ctx.fillRect(fx + 2, 128 + baseOffsetY, 6, 16);
      }
    }

    // Glowing Elevated Skybridge Deck
    if (panProgress > 0.65) {
      const bridgeY = Math.round(238 + (1 - Math.min(1, (panProgress - 0.65) / 0.35)) * 140);
      ctx.fillStyle = '#0d071c';
      ctx.fillRect(0, bridgeY, W, 24);
      ctx.fillStyle = '#2d2352';
      ctx.fillRect(0, bridgeY + 2, W, 18);
      const seg = 16;
      const sx0 = -((Math.round(scrollX) % seg) + seg) % seg;
      ctx.fillStyle = '#5ceeff';
      for (let rx = sx0; rx < W; rx += seg) {
        ctx.fillRect(rx, bridgeY + 6, 4, 10);
      }
      ctx.fillStyle = '#ff6ec7';
      ctx.fillRect(0, bridgeY + 2, W, 2);
    }
  }

  function drawSkyscraper(ctx, x, y, w, h, wallCol, winCol) {
    ctx.fillStyle = '#090516';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ff3ea8';
    ctx.fillRect(x, y, w, 2);
    for (let wy = y + 18; wy < y + h - 30; wy += 44) {
      for (let wx = x + 16; wx < x + w - 26; wx += 42) {
        ctx.fillStyle = '#0a0618';
        ctx.fillRect(wx, wy, 28, 30);
        ctx.fillStyle = ((wx + wy) % 84 === 0) ? '#5ceeff' : winCol;
        ctx.globalAlpha = 0.72;
        ctx.fillRect(wx + 3, wy + 3, 22, 24);
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = 0.45;
        ctx.fillRect(wx + 6, wy + 6, 6, 12);
        ctx.globalAlpha = 1;
      }
    }
  }

  function drawBillboard(ctx, x, y, w, h, text) {
    ctx.fillStyle = '#090414';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = text === 'BiBLoX' ? '#ff3ea8' : (text === 'JUMP' ? '#5ceeff' : '#ffd24c');
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
    ctx.fillStyle = '#180c2e';
    ctx.fillRect(x + 5, y + 5, w - 10, h - 10);

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.font = text.length <= 4 ? 'bold 13px "Press Start 2P", monospace' : 'bold 10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + w / 2, y + h / 2 + 1);
    ctx.restore();
  }

  // Draw Exact Iconic Top-Left Slanted HUD (SCORE black badge + GOLD accent badge) + HYPE Bar + Active Singer Pill
  function drawHud(ctx, score, gold, combo, lives, hype, mode, W, activeMember = 'NOVA', isSquad = false) {
    ctx.save();

    // Black slanted SCORE block
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(118, 0);
    ctx.lineTo(94, 44);
    ctx.lineTo(0, 44);
    ctx.closePath();
    ctx.fill();

    // Slanted GOLD block (uses active track accent)
    ctx.fillStyle = THEME.accent;
    ctx.beginPath();
    ctx.moveTo(118, 0);
    ctx.lineTo(208, 0);
    ctx.lineTo(186, 44);
    ctx.lineTo(94, 44);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(118, 0);
    ctx.lineTo(94, 44);
    ctx.lineTo(186, 44);
    ctx.lineTo(208, 0);
    ctx.stroke();

    // SCORE text
    ctx.fillStyle = '#d4d0dc';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('SCORE', 10, 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.fillText(String(Math.floor(score)).padStart(5, '0'), 8, 22);

    // GOLD text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.fillText('GOLD', 120, 6);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.fillText(String(gold).padStart(3, '0'), 112, 22);

    // Top-center HYPE Energy Bar (in Normal mode)
    if (mode === 'rhythm') {
      const bx = 224;
      const by = 8;
      const bw = 148;
      const bh = 16;
      ctx.fillStyle = '#000';
      ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      ctx.fillStyle = '#241c2c';
      ctx.fillRect(bx, by, bw, bh);
      const pct = Math.max(0, Math.min(1, hype / 100));
      ctx.fillStyle = pct < 0.3 ? '#ff4466' : (pct > 0.75 ? THEME.accentHot : THEME.accent);
      ctx.fillRect(bx, by, Math.round(bw * pct), bh);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillRect(bx, by, Math.round(bw * pct), 4);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`HYPE ${Math.round(hype)}%`, bx + bw / 2, by + 4);
    }

    // Active Singer Spotlight Pill (crisp pixel accent dot instead of font ♪ glyph)
    const mInfo = MEMBERS[activeMember] || MEMBERS.NOVA;
    const pillText = isSquad ? 'SQUAD' : mInfo.label;
    const pillDotColor = isSquad ? THEME.accent : mInfo.signature;
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    const pillX = 382;
    const pillY = 8;
    const pillW = Math.max(94, Math.ceil(ctx.measureText(pillText).width) + 26);
    ctx.fillStyle = '#0f0d14';
    ctx.fillRect(pillX, pillY, pillW, 18);
    ctx.strokeStyle = pillDotColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(pillX, pillY, pillW, 18);
    ctx.fillStyle = pillDotColor;
    ctx.fillRect(pillX + 7, pillY + 6, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(pillText, pillX + 10 + (pillW - 10) / 2, pillY + 5);

    // Top-right compact Combo & Lives / Mode badge
    const feverActive = Boolean(arguments[10] && arguments[10].feverActive);
    const feverRainbow = ['#ff3ea8', '#ffd24c', '#5ceeff', '#3ce88b'];
    const comboBorder = feverActive
      ? feverRainbow[Math.floor((Date.now() / 110)) % feverRainbow.length]
      : (combo >= 15 ? '#ffd24c' : THEME.accent);
    ctx.textAlign = 'right';
    if (combo >= 2) {
      ctx.fillStyle = '#000';
      ctx.fillRect(W - 140, 8, 132, 22);
      ctx.strokeStyle = comboBorder;
      ctx.lineWidth = feverActive || combo >= 15 ? 3 : 2;
      ctx.strokeRect(W - 140, 8, 132, 22);
      ctx.fillStyle = comboBorder;
      ctx.font = 'bold 10px "Press Start 2P", monospace';
      ctx.fillText(`${combo}x COMBO`, W - 16, 15);
    }

    if (mode === 'arcade') {
      for (let i = 0; i < 3; i++) {
        const hx = W - 26 - i * 22;
        const hy = combo >= 2 ? 38 : 12;
        drawPixelHeart(ctx, hx, hy, i < lives);
      }
    } else if (mode === 'autoplay') {
      const isEnAuto = Boolean(arguments[10] && arguments[10].lang === 'en');
      ctx.fillStyle = 'rgba(0,0,0,0.88)';
      ctx.fillRect(W - 216, combo >= 2 ? 36 : 8, 208, 20);
      ctx.strokeStyle = THEME.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(W - 216, combo >= 2 ? 36 : 8, 208, 20);
      ctx.fillStyle = THEME.accent;
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.fillText(isEnAuto ? 'AUTO (PRESS SPACE TO PLAY)' : 'AUTO (OYNAMAK İÇİN SPACE)', W - 14, combo >= 2 ? 43 : 15);
    }

    // Active Power-Up, FEVER Meter & Endless Lap Badges
    if (typeof arguments[10] === 'object' && arguments[10]) {
      const pw = arguments[10];
      const isEnHud = pw.lang === 'en';
      // Compact FEVER Charge / Active Bar (cleanly below SCORE & GOLD, never overlaps HYPE bar)
      const fx = 12;
      const fy = 39;
      const fw = 158;
      const fh = 12;
      ctx.fillStyle = 'rgba(10, 8, 18, 0.9)';
      ctx.fillRect(fx, fy, fw, fh);
      const fillRatio = pw.feverActive
        ? Math.max(0, Math.min(1, Number(pw.feverRatio) || 0))
        : Math.max(0, Math.min(1, (Number(pw.feverCharge) || 0) / 100));
      const fillW = Math.round((fw - 4) * fillRatio);
      if (fillW > 0) {
        const barCol = pw.feverActive
          ? feverRainbow[Math.floor(Date.now() / 90) % feverRainbow.length]
          : (fillRatio >= 0.75 ? '#ffd24c' : '#ff3ea8');
        ctx.fillStyle = barCol;
        ctx.fillRect(fx + 2, fy + 2, fillW, fh - 4);
      }
      ctx.strokeStyle = pw.feverActive ? '#ffd24c' : 'rgba(255,255,255,0.4)';
      ctx.lineWidth = pw.feverActive ? 2 : 1;
      ctx.strokeRect(fx, fy, fw, fh);
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(pw.feverActive ? 'FEVER 3x!' : 'FEVER', fx + fw / 2 + 1, fy + 4);
      ctx.fillStyle = '#fff';
      ctx.fillText(pw.feverActive ? 'FEVER 3x!' : 'FEVER', fx + fw / 2, fy + 3);

      let pxOff = 224;
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'left';
      if (pw.bossArena) {
        ctx.fillStyle = 'rgba(48, 8, 30, 0.94)';
        ctx.fillRect(pxOff, 28, 88, 14);
        ctx.strokeStyle = '#ff3ea8';
        ctx.lineWidth = 1;
        ctx.strokeRect(pxOff, 28, 88, 14);
        ctx.fillStyle = '#ffd24c';
        ctx.fillText('BOSS ARENA', pxOff + 5, 32);
        pxOff += 92;
      } else {
        if (pw.lap && pw.lap >= 1) {
          ctx.fillStyle = 'rgba(20, 12, 34, 0.9)';
          ctx.fillRect(pxOff, 28, 48, 14);
          ctx.strokeStyle = pw.lap > 1 ? '#ffd24c' : THEME.accent;
          ctx.lineWidth = 1;
          ctx.strokeRect(pxOff, 28, 48, 14);
          ctx.fillStyle = pw.lap > 1 ? '#ffd24c' : '#ffffff';
          ctx.fillText(isEnHud ? `LAP ${pw.lap}` : `TUR ${pw.lap}`, pxOff + 4, 32);
          pxOff += 52;
        }
        if (pw.stage && pw.stage >= 1) {
          const rateTxt = Number(pw.speedRate || 1).toFixed(2);
          const fast = (pw.speedRate || 1) >= 1.15;
          ctx.fillStyle = 'rgba(8, 22, 34, 0.9)';
          ctx.fillRect(pxOff, 28, 78, 14);
          ctx.strokeStyle = fast ? '#ffd24c' : '#5ceeff';
          ctx.lineWidth = 1;
          ctx.strokeRect(pxOff, 28, 78, 14);
          ctx.fillStyle = fast ? '#ffd24c' : '#5ceeff';
          ctx.fillText(isEnHud ? `S${pw.stage} ${rateTxt}x` : `B${pw.stage} ${rateTxt}x`, pxOff + 4, 32);
          pxOff += 82;
        }
        if (pw.floor && pw.floor >= 2) {
          ctx.fillStyle = 'rgba(14, 32, 46, 0.92)';
          ctx.fillRect(pxOff, 28, 52, 14);
          ctx.strokeStyle = pw.floor === 3 ? '#ffd24c' : '#5ceeff';
          ctx.lineWidth = 1;
          ctx.strokeRect(pxOff, 28, 52, 14);
          ctx.fillStyle = pw.floor === 3 ? '#ffd24c' : '#5ceeff';
          ctx.fillText(isEnHud ? `FL ${pw.floor}` : `KAT ${pw.floor}`, pxOff + 5, 32);
          pxOff += 56;
        }
      }
      if (pw.dailyBadge) {
        ctx.fillStyle = 'rgba(40, 26, 4, 0.94)';
        ctx.fillRect(pxOff, 28, 66, 14);
        ctx.strokeStyle = '#ffd24c';
        ctx.lineWidth = 1;
        ctx.strokeRect(pxOff, 28, 66, 14);
        ctx.fillStyle = '#ffd24c';
        ctx.fillText(pw.dailyBadge, pxOff + 4, 32);
        pxOff += 70;
      }
      if (pw.twistLabel) {
        ctx.fillStyle = 'rgba(42, 8, 34, 0.92)';
        ctx.fillRect(pxOff, 28, 68, 14);
        ctx.strokeStyle = '#ff3ea8';
        ctx.lineWidth = 1;
        ctx.strokeRect(pxOff, 28, 68, 14);
        ctx.fillStyle = '#ffd24c';
        ctx.fillText(pw.twistLabel, pxOff + 4, 32);
        pxOff += 72;
      }
      if (pw.shield > 0) {
        ctx.fillStyle = 'rgba(9, 25, 38, 0.88)';
        ctx.fillRect(pxOff, 28, 56, 14);
        ctx.strokeStyle = '#5ceeff';
        ctx.lineWidth = 1;
        ctx.strokeRect(pxOff, 28, 56, 14);
        ctx.fillStyle = '#5ceeff';
        ctx.fillText(`SHD x${pw.shield}`, pxOff + 5, 32);
        pxOff += 60;
      }
      if (pw.magnet || pw.tempMagnet) {
        ctx.fillStyle = 'rgba(38, 28, 6, 0.88)';
        ctx.fillRect(pxOff, 28, 52, 14);
        ctx.strokeStyle = '#ffd24c';
        ctx.lineWidth = 1;
        ctx.strokeRect(pxOff, 28, 52, 14);
        ctx.fillStyle = '#ffd24c';
        ctx.fillText('MAGNET', pxOff + 4, 32);
        pxOff += 56;
      }
      if (pw.double) {
        ctx.fillStyle = 'rgba(42, 8, 28, 0.88)';
        ctx.fillRect(pxOff, 28, 54, 14);
        ctx.strokeStyle = '#ff3ea8';
        ctx.lineWidth = 1;
        ctx.strokeRect(pxOff, 28, 54, 14);
        ctx.fillStyle = '#ff3ea8';
        ctx.fillText('2x PTS', pxOff + 5, 32);
      }
    }

    ctx.restore();
  }

  // Draw Interactive Laser Hurdle / Shockwave Obstacle during Chorus & Rooftop!
  function drawSquadHurdle(ctx, x, groundY, big, cleared, hit, animTime) {
    const h = big ? 38 : 26;
    const w = big ? 20 : 14;
    const rx = Math.round(x - w / 2);
    const ry = Math.round(groundY - h);

    ctx.save();
    if (cleared) ctx.globalAlpha = 0.35;

    ctx.fillStyle = hit ? 'rgba(255, 50, 80, 0.35)' : 'rgba(255, 153, 214, 0.22)';
    ctx.fillRect(rx + 2, 0, w - 4, ry);

    ctx.fillStyle = '#000';
    ctx.fillRect(rx - 2, ry - 2, w + 4, h + 4);
    ctx.fillStyle = hit ? '#ff3355' : (big ? THEME.accentHot : THEME.accent);
    ctx.fillRect(rx, ry, w, h);

    const pulse = Math.floor(animTime * 16) % 2 === 0;
    ctx.fillStyle = pulse ? '#ffffff' : THEME.accentBright;
    ctx.fillRect(rx + Math.floor(w / 2) - 2, ry + 4, 4, h - 8);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx + 2, ry, w - 4, 4);

    ctx.fillStyle = '#000';
    ctx.fillRect(rx - 4, groundY - 2, w + 8, 4);

    ctx.restore();
  }

  // Draw Synthwave Grid & Margin Equalizers Behind Rotated / Tilted Playfield
  function drawTwistBackdrop(ctx, W, H, scrollX, animTime, twistKind) {
    ctx.save();
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#060410');
    bg.addColorStop(0.5, '#100822');
    bg.addColorStop(1, '#140a2a');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle scrolling synthwave grid
    const cell = 32;
    const gx0 = -((Math.round(scrollX * 0.4) % cell) + cell) % cell;
    ctx.strokeStyle = THEME.accentDark || '#38184e';
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = gx0; x < W; x += cell) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
    }
    for (let y = 0; y < H; y += cell) {
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
    }
    ctx.stroke();

    // Beat-pulsing vertical equalizer bars on left & right margins
    const eqCount = 8;
    const eqStep = Math.floor(H / eqCount);
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < eqCount; i++) {
      const pulse = 10 + Math.abs(Math.sin(animTime * 6 + i * 0.85)) * 26;
      const col = i % 2 === 0 ? THEME.accent : '#5ceeff';
      ctx.fillStyle = col;
      ctx.fillRect(0, i * eqStep + 6, Math.round(pulse), eqStep - 12);
      ctx.fillRect(W - Math.round(pulse), i * eqStep + 6, Math.round(pulse), eqStep - 12);
    }

    if (twistKind === 'sideways' || twistKind === 'sideways_rev') {
      ctx.globalAlpha = 0.72;
      ctx.fillStyle = '#5ceeff';
      ctx.fillRect(6, 0, 3, H);
      ctx.fillStyle = '#ff3ea8';
      ctx.fillRect(W - 9, 0, 3, H);
    }
    ctx.restore();
  }

  // Draw Sidewalk Electric Spike Trap (Jump Over!)
  function drawGroundHazard(ctx, x, groundY, w, animTime, hit) {
    const rw = Math.max(20, Math.round(w));
    const rx = Math.round(x - rw / 2);
    const by = Math.round(groundY - 4);
    ctx.save();

    // Metallic dark base on sidewalk
    ctx.fillStyle = '#000';
    ctx.fillRect(rx - 2, by - 1, rw + 4, 6);
    ctx.fillStyle = '#38364a';
    ctx.fillRect(rx, by, rw, 4);

    // Jagged electric spikes (14px tall)
    const spikeW = 6;
    const count = Math.max(3, Math.floor(rw / spikeW));
    const startX = Math.round(x - (count * spikeW) / 2);
    const flicker = Math.floor(animTime * 18) % 2 === 0;
    for (let i = 0; i < count; i++) {
      const sx = startX + i * spikeW;
      ctx.fillStyle = '#000';
      ctx.fillRect(sx, by - 14, spikeW, 14);
      ctx.fillStyle = hit ? '#772233' : (flicker !== (i % 2 === 0) ? '#ff2a5f' : '#ff6ec7');
      ctx.fillRect(sx + 1, by - 13, spikeW - 2, 13);
      ctx.fillStyle = hit ? '#ff8899' : '#fff08a';
      ctx.fillRect(sx + 2, by - 13, 2, 4);
    }

    // Crackling sparks
    if (!hit) {
      const sparkY = by - 17 - Math.floor(Math.abs(Math.sin(animTime * 14 + x)) * 5);
      ctx.fillStyle = flicker ? '#ffd24c' : '#ffffff';
      ctx.fillRect(Math.round(x - 5), sparkY, 3, 3);
      ctx.fillRect(Math.round(x + 3), sparkY - 2, 3, 3);
    }
    ctx.restore();
  }

  // Draw Overhead Aerial Laser Drone Bar (Stay Low / Don't Jump Into It!)
  function drawAerialHurdle(ctx, x, groundY, cleared, hit, animTime) {
    const w = 28;
    const h = 16;
    const rx = Math.round(x - w / 2);
    const ry = Math.round(groundY - 56);
    ctx.save();
    if (cleared) ctx.globalAlpha = 0.35;

    // Vertical laser tether upward
    ctx.fillStyle = hit ? 'rgba(255, 50, 80, 0.45)' : 'rgba(92, 238, 255, 0.32)';
    ctx.fillRect(Math.round(x - 2), 0, 4, ry);

    // Drone laser bar body
    ctx.fillStyle = '#000';
    ctx.fillRect(rx - 2, ry - 2, w + 4, h + 4);
    ctx.fillStyle = hit ? '#ff3355' : '#ff9f1c';
    ctx.fillRect(rx, ry, w, h);

    const pulse = Math.floor(animTime * 16) % 2 === 0;
    ctx.fillStyle = pulse ? '#ffffff' : '#5ceeff';
    ctx.fillRect(rx + 4, ry + 5, w - 8, 5);
    ctx.fillStyle = '#000';
    ctx.fillRect(rx + 6, ry + 2, w - 12, 2);

    // Pulsing downward chevrons below bar so stay-low cue is unmistakable
    const cy = ry + h + 4 + (pulse ? 2 : 0);
    ctx.fillStyle = pulse ? '#ffd24c' : '#5ceeff';
    ctx.fillRect(Math.round(x - 6), cy, 12, 2);
    ctx.fillRect(Math.round(x - 4), cy + 2, 8, 2);
    ctx.fillRect(Math.round(x - 2), cy + 4, 4, 2);

    ctx.restore();
  }

  // Draw Sidewalk Bounce Spring Pad
  function drawSpringPad(ctx, x, groundY, animTime) {
    const rx = Math.round(x - 14);
    const ry = Math.round(groundY - 12);
    const bob = Math.floor(animTime * 8) % 2;
    ctx.fillStyle = '#000';
    ctx.fillRect(rx, ry + bob, 28, 12 - bob);
    ctx.fillStyle = THEME.accentHot;
    ctx.fillRect(rx + 2, ry + 2 + bob, 24, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(rx + 6, ry + 6 + bob, 16, 4 - bob);
  }

  function drawPixelHeart(ctx, x, y, full) {
    const c = full ? '#ff5ebc' : '#3a3240';
    px(ctx, x + 2, y, 4, 2, '#000');
    px(ctx, x + 10, y, 4, 2, '#000');
    px(ctx, x, y + 2, 16, 6, '#000');
    px(ctx, x + 2, y + 8, 12, 3, '#000');
    px(ctx, x + 5, y + 11, 6, 3, '#000');
    px(ctx, x + 2, y + 2, 4, 4, c);
    px(ctx, x + 10, y + 2, 4, 4, c);
    px(ctx, x + 2, y + 4, 12, 4, c);
    px(ctx, x + 4, y + 8, 8, 2, c);
    px(ctx, x + 6, y + 10, 4, 2, c);
  }

  // Draw Compact Unobtrusive Top-Left Side Toast Pill (keeps playfield clear!)
  function drawSideToast(ctx, text, x, y, slideT, alpha, accentColor) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.font = 'bold 8px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';

    const label = String(text || '');
    const h = 20;
    const w = Math.max(44, Math.ceil(ctx.measureText(label).width) + 18);
    const sx = Math.round(x - (1 - Math.max(0, Math.min(1, slideT))) * 28);
    const sy = Math.round(y);
    const accent = accentColor || THEME.accent;

    ctx.fillStyle = 'rgba(10, 8, 18, 0.84)';
    ctx.fillRect(sx, sy, w, h);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.strokeRect(sx + 0.5, sy + 0.5, w - 1, h - 1);

    ctx.fillStyle = accent;
    ctx.fillRect(sx, sy, 3, h);

    ctx.fillStyle = '#000000';
    ctx.fillText(label, sx + 10, sy + h / 2 + 1);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(label, sx + 9, sy + h / 2);
    ctx.restore();
  }

  // Draw Giant Pixel Popup Text (Paused overlay)
  function drawBigPopup(ctx, text, x, y, scale, alpha, style) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);

    const fontSize = style === 'count' ? 44 : (style === 'jump' || style === 'member' ? 38 : 28);
    ctx.font = `bold ${fontSize}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.lineJoin = 'miter';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#000000';
    ctx.strokeText(text, 0, 0);

    ctx.fillStyle = '#000000';
    ctx.fillText(text, 4, 5);

    const grad = ctx.createLinearGradient(0, -fontSize * 0.5, 0, fontSize * 0.5);
    grad.addColorStop(0, THEME.accentBright);
    grad.addColorStop(0.55, THEME.accent);
    grad.addColorStop(1, THEME.accentHot);
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);

    ctx.restore();
  }

  // Draw Final Outro Pixel Logo ("JUMP" / "BiBLoX ARCADE")
  function drawOutroLogo(ctx, cx, cy, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - 128, cy - 42, 256, 86);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 124, cy - 38, 248, 78);
    ctx.fillStyle = '#000';
    ctx.fillRect(cx - 118, cy - 32, 236, 66);

    ctx.font = 'bold 30px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = THEME.accent;
    ctx.fillText('JUMP!', cx, cy - 8);

    ctx.font = 'bold 11px "Press Start 2P", monospace';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('BiBLoX ARCADE', cx, cy + 20);
    ctx.restore();
  }

  // Draw a Remote Online Friend or Local Player 2 with their own character, skin & custom name tag!
  function drawCustomMember(ctx, memberKey, skinId, cx, footY, animTime, isAir, customTag, alpha = 1) {
    const prevSkin = COSMETIC.skin;
    if (skinId) COSMETIC.skin = skinId;
    ctx.save();
    ctx.globalAlpha = alpha;
    drawMember(ctx, memberKey, cx, footY, animTime, isAir, false, false);
    if (customTag) {
      const m = MEMBERS[memberKey] || MEMBERS.LUNA;
      const tagY = Math.round(footY - 17 * PIXEL - (COSMETIC.skin === 'skin-gold' ? 14 : 8));
      drawNameTag(ctx, customTag, cx, tagY, COSMETIC.skin === 'skin-gold' ? '#ffd24c' : m.signature);
    }
    ctx.restore();
    COSMETIC.skin = prevSkin;
  }

  // Draw Live Multiplayer Leaderboard (Online Rooms & Local 2P)
  function drawMultiplayerLeaderboard(ctx, W, entries) {
    if (!entries || entries.length === 0) return;
    ctx.save();
    const boxW = 176;
    const rowH = 16;
    const boxH = 18 + entries.length * rowH;
    const bx = W - boxW - 8;
    const by = 46;

    ctx.fillStyle = 'rgba(10, 7, 18, 0.84)';
    ctx.fillRect(bx, by, boxW, boxH);
    ctx.strokeStyle = THEME.accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, by, boxW, boxH);

    ctx.font = 'bold 7px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = THEME.accentBright;
    ctx.fillText('CANLI SIRALAMA', bx + 8, by + 5);

    entries.slice(0, 4).forEach((e, idx) => {
      const ry = by + 18 + idx * rowH;
      const icon = e.alive === false ? '✕' : `${idx + 1}.`;
      const name = String(e.name || 'P').slice(0, 9);
      const sc = Math.floor(e.score || 0);
      ctx.fillStyle = e.isMe ? '#ffd24c' : (e.alive === false ? '#8c849e' : '#ffffff');
      ctx.textAlign = 'left';
      ctx.fillText(`${icon} ${name}`, bx + 8, ry);
      ctx.textAlign = 'right';
      ctx.fillText(String(sc), bx + boxW - 8, ry);
    });
    ctx.restore();
  }

  // Draw Collectibles / Risk-Reward Field Pickups on Playfield
  function drawFieldPickup(ctx, x, y, kind, animTime) {
    const bob = Math.sin(animTime * 6 + x * 0.05) * 4;
    const py = Math.round(y + bob);
    const pxX = Math.round(x);
    const colors = {
      shield: { bg: '#0c2c3d', rim: '#5ceeff', glyph: 'S', text: '#e8fcff' },
      magnet: { bg: '#3b2806', rim: '#ffd24c', glyph: 'M', text: '#fff8d4' },
      gold_rain: { bg: '#3a1a08', rim: '#ffe04d', glyph: '★', text: '#fff' },
      fever_boost: { bg: '#3d082b', rim: '#ff3ea8', glyph: '⚡', text: '#ffd24c' },
    };
    const st = colors[kind] || colors.shield;
    const haloR = 13 + Math.sin(animTime * 9) * 3;

    ctx.save();
    ctx.strokeStyle = st.rim;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pxX, py, haloR, 0, Math.PI * 2);
    ctx.stroke();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(pxX, py, 11, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = st.bg;
    ctx.beginPath();
    ctx.arc(pxX, py, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = st.rim;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = st.text;
    ctx.fillText(st.glyph, pxX + 0.5, py + 1);
    ctx.restore();
  }

  // Draw FEVER Mode Pulsing Neon Border Glow & Corner Sparks
  function drawFeverOverlay(ctx, W, H, animTime, feverRatio) {
    const palette = ['#ff3ea8', '#ffd24c', '#5ceeff', '#3ce88b'];
    const c1 = palette[Math.floor(animTime * 8) % palette.length];
    const c2 = palette[(Math.floor(animTime * 8) + 2) % palette.length];
    const pulse = 0.55 + Math.sin(animTime * 12) * 0.25;
    const fade = Math.min(1, feverRatio * 4 + 0.25);

    ctx.save();
    ctx.globalAlpha = 0.26 * pulse * fade;
    const topG = ctx.createLinearGradient(0, 0, 0, 42);
    topG.addColorStop(0, c1);
    topG.addColorStop(1, 'transparent');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, W, 42);

    const botG = ctx.createLinearGradient(0, H, 0, H - 42);
    botG.addColorStop(0, c2);
    botG.addColorStop(1, 'transparent');
    ctx.fillStyle = botG;
    ctx.fillRect(0, H - 42, W, 42);

    const leftG = ctx.createLinearGradient(0, 0, 36, 0);
    leftG.addColorStop(0, c2);
    leftG.addColorStop(1, 'transparent');
    ctx.fillStyle = leftG;
    ctx.fillRect(0, 0, 36, H);

    const rightG = ctx.createLinearGradient(W, 0, W - 36, 0);
    rightG.addColorStop(0, c1);
    rightG.addColorStop(1, 'transparent');
    ctx.fillStyle = rightG;
    ctx.fillRect(W - 36, 0, 36, H);

    ctx.globalAlpha = 0.65 * fade;
    ctx.strokeStyle = c1;
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, W - 4, H - 4);
    ctx.restore();
  }

  // Draw Combo / Fever Afterimage Ribbon Behind Player
  function drawPlayerTrail(ctx, trailPoints, animTime, feverActive) {
    if (!trailPoints || trailPoints.length === 0) return;
    const rainbow = ['#ff3ea8', '#ffd24c', '#5ceeff', '#3ce88b', '#c678ff'];
    ctx.save();
    for (let i = 0; i < trailPoints.length; i++) {
      const tp = trailPoints[i];
      const frac = Math.max(0, Math.min(1, tp.life / tp.maxLife));
      const size = Math.round(6 + frac * (feverActive ? 14 : 9));
      ctx.globalAlpha = frac * (feverActive ? 0.68 : 0.45);
      ctx.fillStyle = feverActive
        ? rainbow[(i + Math.floor(animTime * 14)) % rainbow.length]
        : (tp.color || THEME.accent);
      ctx.fillRect(Math.round(tp.x - size / 2), Math.round(tp.y - 16 - size / 2), size, size);
    }
    ctx.restore();
  }

  // Draw Shockwave Ring on Fast-Drop Slam Impact
  function drawSlamRing(ctx, x, y, progress) {
    const p = Math.max(0, Math.min(1, progress));
    const rx = 12 + p * 48;
    const ry = 4 + p * 12;
    ctx.save();
    ctx.globalAlpha = (1 - p) * 0.9;
    ctx.strokeStyle = p < 0.4 ? '#ffffff' : '#5ceeff';
    ctx.lineWidth = Math.max(1, (1 - p) * 5);
    ctx.beginPath();
    ctx.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw Crystal-Clear Bouncing Balls & Boss Attacks with Unmistakable Action Badges!
  function drawBouncingBall(ctx, ball, animTime, lang = 'tr') {
    const bx = Math.round(ball.x);
    const by = Math.round(ball.y);
    const r = ball.radius || 9;
    const isEn = lang === 'en';
    const drawActionBadge = (label, rim) => {
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      const tw = Math.ceil(ctx.measureText(label).width) + 8;
      const tx = Math.round(bx - tw / 2);
      const ty = Math.round(by - r - 18);
      ctx.fillStyle = 'rgba(8, 4, 16, 0.9)';
      ctx.fillRect(tx, ty, tw, 11);
      ctx.strokeStyle = rim;
      ctx.lineWidth = 1;
      ctx.strokeRect(tx, ty, tw, 11);
      ctx.fillStyle = rim;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx, ty + 6);
    };

    ctx.save();
    if (ball.kind === 'hazard_high') {
      // High-altitude horizontal laser drone: player MUST DUCK!
      ctx.globalAlpha = 0.25 + Math.sin(animTime * 22) * 0.12;
      ctx.strokeStyle = '#ff9f1c';
      ctx.setLineDash([6, 6]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 16, by);
      ctx.lineTo(Math.max(0, bx - 120), by);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#0c0512';
      ctx.fillRect(bx - 16, by - 8, 32, 16);
      ctx.fillStyle = '#ff521c';
      ctx.fillRect(bx - 14, by - 6, 28, 12);
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(bx - 10, by - 2, 20, 4);
      drawActionBadge(isEn ? '▼ DUCK!' : '▼ EĞİL!', '#ffd24c');
    } else if (ball.kind === 'hazard' || ball.kind === 'hazard_low') {
      // Low red-black spiky bomb orb: player MUST JUMP!
      ctx.globalAlpha = 0.35 + Math.sin(animTime * 16) * 0.15;
      ctx.fillStyle = '#ff2a5f';
      ctx.beginPath();
      ctx.arc(bx, by, r + 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      const rot = animTime * 6;
      ctx.fillStyle = '#ff7a18';
      for (let i = 0; i < 4; i++) {
        const a = rot + (i * Math.PI) / 2;
        ctx.fillRect(Math.round(bx + Math.cos(a) * (r + 2) - 2), Math.round(by + Math.sin(a) * (r + 2) - 2), 4, 4);
      }

      ctx.fillStyle = '#18040c';
      ctx.beginPath();
      ctx.arc(bx, by, r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ff2a5f';
      ctx.beginPath();
      ctx.arc(bx, by, r - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✕', bx, by + 1);
      drawActionBadge(isEn ? '▲ JUMP!' : '▲ ATLA!', '#ff5577');
    } else {
      // Friendly emerald-gold star gift orb: GRAB IT!
      ctx.globalAlpha = 0.32 + Math.sin(animTime * 10 + bx * 0.05) * 0.1;
      ctx.fillStyle = '#3ce88b';
      ctx.beginPath();
      ctx.arc(bx, by, r + 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = '#072115';
      ctx.beginPath();
      ctx.arc(bx, by, r + 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3ce88b';
      ctx.beginPath();
      ctx.arc(bx, by, r - 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff7cc';
      ctx.font = 'bold 9px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('+', bx, by + 1);
      drawActionBadge(isEn ? 'GET! ★' : 'AL! ★', '#3ce88b');
    }
    ctx.restore();
  }

  // Draw Expressive Animated Stage Boss + Clean Bottom-Centered HP Bar
  function drawBoss(ctx, boss, animTime) {
    if (!boss) return;
    const W = 640;
    const H = 360;
    const bx = Math.round(boss.x + (boss.recoilX || 0));
    const by = Math.round(boss.y + Math.sin(animTime * 4.5) * 6);
    const flash = boss.hitFlash > 0;
    const charging = boss.chargeTimer > 0;
    const palette = [
      { body: '#3b1566', trim: '#ff3ea8', eye: '#5ceeff' }, // DJ MECHA-BEAT
      { body: '#123859', trim: '#5ceeff', eye: '#ffd24c' }, // CYBER OCTO-SYNTH
      { body: '#4a1c1c', trim: '#ffd24c', eye: '#ff3ea8' }, // KING BASS-BOT
    ][boss.variant % 3];

    ctx.save();
    // Charge telegraph aura
    if (charging) {
      ctx.globalAlpha = 0.4 + Math.sin(animTime * 30) * 0.2;
      ctx.fillStyle = '#ff2a5f';
      ctx.beginPath();
      ctx.arc(bx - 24, by + 6, 18 + Math.sin(animTime * 24) * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    // Pulsing neon speaker wings
    const wingBob = Math.round(Math.sin(animTime * 10) * 3);
    ctx.fillStyle = '#090414';
    ctx.fillRect(bx - 42, by - 16 - wingBob, 14, 32);
    ctx.fillRect(bx + 28, by - 16 + wingBob, 14, 32);
    ctx.fillStyle = flash ? '#ffffff' : palette.trim;
    ctx.fillRect(bx - 39, by - 12 - wingBob, 8, 24);
    ctx.fillRect(bx + 31, by - 12 + wingBob, 8, 24);

    // Main Chassis
    ctx.fillStyle = '#090414';
    ctx.fillRect(bx - 28, by - 26, 56, 52);
    ctx.fillStyle = flash ? '#fff4fa' : palette.body;
    ctx.fillRect(bx - 24, by - 22, 48, 44);
    ctx.strokeStyle = flash ? '#ffd24c' : palette.trim;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx - 24, by - 22, 48, 44);

    // Pulsing neon arena spotlight on floor when Boss is active
    if (!boss.retreating) {
      ctx.fillStyle = boss.phase === 2 ? 'rgba(255, 42, 95, 0.34)' : 'rgba(255, 62, 168, 0.22)';
      ctx.beginPath();
      ctx.ellipse(bx, 234, 48, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (boss.phase === 2) {
      ctx.save();
      ctx.globalAlpha = 0.42 + Math.sin(animTime * 20) * 0.22;
      ctx.strokeStyle = '#ff2a5f';
      ctx.lineWidth = 4;
      ctx.strokeRect(bx - 33, by - 31, 66, 62);
      ctx.restore();
    }
    // Crown / DJ Headphones
    ctx.fillStyle = palette.trim;
    ctx.fillRect(bx - 18, by - 30, 36, 5);
    ctx.fillStyle = '#ffd24c';
    ctx.fillRect(bx - 6, by - 34, 12, 4);

    // Equalizer Visor Eyes
    ctx.fillStyle = '#070312';
    ctx.fillRect(bx - 18, by - 10, 36, 16);
    const eyeCol = charging ? '#ff2a5f' : (flash ? '#ffffff' : palette.eye);
    ctx.fillStyle = eyeCol;
    for (let i = 0; i < 6; i++) {
      const h = 4 + Math.abs(Math.floor(Math.sin(animTime * 14 + i * 1.1) * 10));
      ctx.fillRect(bx - 15 + i * 5 + 1, by + 4 - h, 4, h);
    }

    // Angry mouth grille
    ctx.fillStyle = palette.trim;
    ctx.fillRect(bx - 12, by + 12, 24, 4);
    ctx.fillStyle = '#090414';
    ctx.fillRect(bx - 6, by + 12, 2, 4);
    ctx.fillRect(bx + 4, by + 12, 2, 4);
    ctx.restore();
  }

  // Draw Upright Screen-Space Boss HP Bar + Collected Note Ammo Counter!
  function drawBossHpBar(ctx, boss, noteAmmo = 0, lang = 'tr') {
    if (!boss || boss.retreating) return;
    const W = 640;
    const H = 360;
    const trims = ['#ff3ea8', '#5ceeff', '#ffd24c'];
    const trim = trims[boss.variant % 3];
    const bw = 220;
    const bh = 12;
    const hx = Math.round((W - bw) / 2 - 42);
    const hy = H - 46;
    const hpPct = Math.max(0, Math.min(1, boss.hp / Math.max(1, boss.maxHp)));
    ctx.save();
    ctx.fillStyle = 'rgba(10, 5, 22, 0.92)';
    ctx.fillRect(hx - 2, hy - 14, bw + 4, bh + 18);
    ctx.strokeStyle = trim;
    ctx.lineWidth = 2;
    ctx.strokeRect(hx - 2, hy - 14, bw + 4, bh + 18);
    ctx.font = 'bold 6px "Press Start 2P", monospace';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffd24c';
    ctx.fillText(boss.phase === 2 ? `${boss.name} · ${lang === 'en' ? 'P2!' : 'FAZ 2!'}` : `BOSS: ${boss.name}`, hx + 4, hy - 10);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff';
    ctx.fillText(`${Math.max(0, Math.ceil(boss.hp))}/${boss.maxHp}`, hx + bw - 4, hy - 10);
    ctx.fillStyle = '#24102b';
    ctx.fillRect(hx, hy, bw, bh);
    ctx.fillStyle = hpPct < 0.3 ? '#ff2a5f' : trim;
    ctx.fillRect(hx, hy, Math.round(bw * hpPct), bh);

    // Note Ammo Badge next to HP bar
    const ax = hx + bw + 8;
    const aw = 88;
    ctx.fillStyle = noteAmmo > 0 ? 'rgba(42, 12, 34, 0.94)' : 'rgba(16, 12, 26, 0.9)';
    ctx.fillRect(ax, hy - 14, aw, bh + 18);
    ctx.strokeStyle = noteAmmo > 0 ? '#ffd24c' : '#554d66';
    ctx.lineWidth = 2;
    ctx.strokeRect(ax, hy - 14, aw, bh + 18);
    ctx.textAlign = 'center';
    ctx.fillStyle = noteAmmo > 0 ? '#ffd24c' : '#9c92b0';
    ctx.fillText(lang === 'en' ? `BALL x${noteAmmo}` : `TOP x${noteAmmo}`, ax + aw / 2, hy - 9);
    ctx.fillStyle = noteAmmo > 0 ? '#3ce88b' : '#7b738f';
    ctx.fillText(lang === 'en' ? '[F] FIRE!' : '[F] AT!', ax + aw / 2, hy + 2);
    ctx.restore();
  }

  // Draw Musical Note Energy Bolt Flying From Player Into Boss
  function drawBossProjectile(ctx, proj) {
    ctx.save();
    if (proj.fromAmmo) {
      // Sparkling pink-gold thrown musical note!
      ctx.fillStyle = 'rgba(255, 62, 168, 0.45)';
      ctx.beginPath();
      ctx.arc(Math.round(proj.x), Math.round(proj.y), 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd24c';
      ctx.fillRect(Math.round(proj.x - 5), Math.round(proj.y - 2), 8, 7);
      ctx.fillRect(Math.round(proj.x + 1), Math.round(proj.y - 10), 3, 12);
      ctx.fillRect(Math.round(proj.x + 2), Math.round(proj.y - 10), 7, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(proj.x - 3), Math.round(proj.y - 1), 3, 3);
    } else {
      ctx.fillStyle = proj.dmg >= 3 ? '#ffd24c' : '#5ceeff';
      const s = proj.dmg >= 3 ? 10 : 7;
      ctx.globalAlpha = 0.45;
      ctx.fillRect(Math.round(proj.x - s - 5), Math.round(proj.y - s / 2), s + 6, s);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(proj.x - s / 2), Math.round(proj.y - s / 2), s, s);
    }
    ctx.restore();
  }

  // Draw Solid Multi-Floor Upper Skywalk / Rooftop Deck (2. Kat & Çatı Katı)
  function drawUpperDeck(ctx, deck, x, w, animTime) {
    const rx = Math.round(x);
    const ry = Math.round(deck.y);
    const rw = Math.max(80, Math.round(w));
    const isRoof = deck.floor >= 3;
    const trim = isRoof ? '#ffd24c' : '#5ceeff';
    ctx.save();
    // Steel girder deck body
    ctx.fillStyle = '#0c0818';
    ctx.fillRect(rx - 2, ry - 2, rw + 4, 16);
    ctx.fillStyle = isRoof ? '#332248' : '#1d274a';
    ctx.fillRect(rx, ry, rw, 12);
    // Glowing top floor surface
    ctx.fillStyle = trim;
    ctx.fillRect(rx, ry, rw, 3);
    // Tiny safety railing posts
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let pxR = rx + 8; pxR < rx + rw - 8; pxR += 24) {
      ctx.fillRect(pxR, ry - 10, 2, 10);
    }
    ctx.fillRect(rx + 6, ry - 10, rw - 12, 2);
    // Subtle floor badge
    ctx.font = 'bold 6px "Press Start 2P", monospace';
    ctx.fillStyle = trim;
    ctx.globalAlpha = 0.8 + Math.sin(animTime * 4) * 0.15;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(isRoof ? 'F3 ROOF' : 'F2 SKY', rx + 8, ry + 5);
    ctx.restore();
  }

  // Draw Glowing Elevator Jump Pad Launching Players to Upper Floors
  function drawElevatorPad(ctx, x, groundY, animTime, lang = 'tr') {
    const rx = Math.round(x - 18);
    const ry = Math.round(groundY - 10);
    const pulse = Math.sin(animTime * 9) > 0;
    ctx.save();
    ctx.fillStyle = 'rgba(92, 238, 255, 0.25)';
    ctx.fillRect(rx + 2, ry - 26, 32, 28);
    ctx.fillStyle = '#0b0818';
    ctx.fillRect(rx - 2, ry - 2, 40, 12);
    ctx.fillStyle = pulse ? '#ffd24c' : '#5ceeff';
    ctx.fillRect(rx, ry, 36, 8);
    // Upward chevrons
    ctx.font = 'bold 6px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd24c';
    ctx.fillText(lang === 'en' ? '▲ UP!' : '▲ ÜST KAT', Math.round(x), ry - (pulse ? 16 : 12));
    ctx.restore();
  }

  window.PBSprites = {
    SQUAD_ORDER,
    MEMBERS,
    THEME,
    COSMETIC,
    setTheme,
    setCosmetics,
    drawMember,
    drawCustomMember,
    drawMultiplayerLeaderboard,
    drawNameTag,
    drawNpc,
    drawNotePlatform,
    drawJumpArcGuide,
    drawMusicNoteParticle,
    drawCoin,
    drawStreetBackground,
    drawCustomCityBackground,
    drawRooftopBackground,
    drawTwistBackdrop,
    drawPowerupAura,
    drawFieldPickup,
    drawFeverOverlay,
    drawPlayerTrail,
    drawSlamRing,
    drawBouncingBall,
    drawBoss,
    drawBossHpBar,
    drawBossProjectile,
    drawUpperDeck,
    drawElevatorPad,
    drawHud,
    drawSquadHurdle,
    drawGroundHazard,
    drawAerialHurdle,
    drawSpringPad,
    drawSideToast,
    drawBigPopup,
    drawOutroLogo,
  };
})();
