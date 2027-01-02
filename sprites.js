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
  function drawMember(ctx, memberKey, cx, footY, animTime, isAir, showTag = true, showArrow = false) {
    const m = MEMBERS[memberKey] || MEMBERS.NOVA;
    const S = PIXEL;
    const step = isAir ? 1 : Math.floor(animTime * 11) % 4;
    const bob = isAir ? -2 : (step % 2 === 1 ? -2 : 0);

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

    // --- Royal Gold Crown for skin-gold ---
    if (COSMETIC.skin === 'skin-gold') {
      px(ctx, ox + 5 * S, oy - 3 * S, 7 * S, 3 * S, '#000');
      px(ctx, ox + 6 * S, oy - 2 * S, 5 * S, 2 * S, '#ffd24c');
      px(ctx, ox + 6 * S, oy - 3 * S, 1 * S, 1 * S, '#fff3b0');
      px(ctx, ox + 8 * S, oy - 4 * S, 1 * S, 2 * S, '#fff3b0');
      px(ctx, ox + 10 * S, oy - 3 * S, 1 * S, 1 * S, '#fff3b0');
      px(ctx, ox + 8 * S, oy - 1 * S, 1 * S, 1 * S, '#ff3ea8');
    }

    // --- Torso / Outfit (customized by equipped skin!) ---
    const outfitTop = COSMETIC.skin === 'skin-gold' ? '#ffd24c' : (COSMETIC.skin === 'skin-cyber' ? '#0c1f33' : m.top);
    const outfitBot = COSMETIC.skin === 'skin-gold' ? '#fff3b0' : (COSMETIC.skin === 'skin-cyber' ? '#5ceeff' : m.bottom);
    const outfitShoe = COSMETIC.skin === 'skin-gold' ? '#ffd24c' : (COSMETIC.skin === 'skin-cyber' ? '#ff3ea8' : m.shoes);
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

  // Draw Monochrome Street Crowd NPC (pedestrians & chorus jumpers!)
  function drawNpc(ctx, x, footY, variant, bouncePhase, excited) {
    const S = 2;
    const jumpH = excited ? Math.abs(Math.sin(bouncePhase)) * 18 : Math.abs(Math.sin(bouncePhase)) * 2;
    const ox = Math.round(x - 6 * S);
    const oy = Math.round(footY - 12 * S - jumpH);

    // Shadow on street
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(Math.round(x - 8), Math.round(footY - 2), 16, 4);

    // Chibi head
    px(ctx, ox + 2 * S, oy + 0 * S, 8 * S, 7 * S, '#000');
    const isDarkHair = variant % 2 === 0;
    if (isDarkHair) {
      px(ctx, ox + 3 * S, oy + 1 * S, 6 * S, 3 * S, '#18181b');
      px(ctx, ox + 3 * S, oy + 3 * S, 6 * S, 3 * S, '#e2e2e5');
      px(ctx, ox + 2 * S, oy + 2 * S, 2 * S, 4 * S, '#18181b');
      px(ctx, ox + 8 * S, oy + 2 * S, 2 * S, 4 * S, '#18181b');
    } else {
      px(ctx, ox + 3 * S, oy + 1 * S, 6 * S, 5 * S, '#dedee2');
    }
    // Tiny eyes
    px(ctx, ox + 4 * S, oy + 4 * S, 1 * S, 1 * S, '#000');
    px(ctx, ox + 7 * S, oy + 4 * S, 1 * S, 1 * S, '#000');

    // Body
    px(ctx, ox + 3 * S, oy + 7 * S, 6 * S, 4 * S, '#000');
    px(ctx, ox + 4 * S, oy + 8 * S, 4 * S, 2 * S, isDarkHair ? '#6e6e76' : '#c6c6cc');

    // Feet
    if (excited && jumpH > 4) {
      px(ctx, ox + 2 * S, oy + 10 * S, 2 * S, 2 * S, '#000');
      px(ctx, ox + 8 * S, oy + 10 * S, 2 * S, 2 * S, '#000');
    } else {
      px(ctx, ox + 3 * S, oy + 11 * S, 2 * S, 1 * S, '#000');
      px(ctx, ox + 7 * S, oy + 11 * S, 2 * S, 1 * S, '#000');
    }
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
        ctx.fillStyle = '#000000';
        ctx.fillText(`♪${noteLabel}`, rx + 2, floatY + 1);
        ctx.fillStyle = isNextTarget ? '#ffffff' : THEME.accentBright;
        ctx.fillText(`♪${noteLabel}`, rx + 1, floatY);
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

  // Draw rotating Accent GOLD Coin
  function drawCoin(ctx, cx, cy, animTime) {
    const frame = Math.floor(animTime * 8) % 4;
    const widths = [12, 8, 4, 8];
    const w = widths[frame];
    const h = 16;
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h / 2);

    ctx.fillStyle = '#000';
    ctx.fillRect(x - 2, y + 2, w + 4, h - 4);
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = THEME.accent;
    ctx.fillRect(x, y + 2, w, h - 4);
    if (w >= 8) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x + 2, y + 3, 2, h - 6);
    }
  }

  // Draw Iconic Monochrome Street OR Premium Neon Tokyo & Galaxy Stage!
  function drawStreetBackground(ctx, scrollX, W, H, turboIntensity = 0) {
    const sidewalkTop = 212;
    const curbY = 236;
    const roadTop = 244;

    if (turboIntensity > 0.05) {
      drawTurboBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, turboIntensity);
      return;
    }

    if (COSMETIC.stage === 'stage-tokyo') {
      drawNeonTokyoBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop);
      return;
    }

    ctx.fillStyle = '#8b8b92';
    ctx.fillRect(0, 0, W, sidewalkTop);

    const BLOCK_W = 800;
    const startBlock = Math.floor(scrollX / BLOCK_W) - 1;
    const endBlock = startBlock + Math.ceil(W / BLOCK_W) + 2;

    for (let b = startBlock; b <= endBlock; b++) {
      const bx = Math.round(b * BLOCK_W - scrollX);
      drawCityBlock(ctx, bx, sidewalkTop);
    }

    // Sidewalk tiles
    ctx.fillStyle = '#c8c8ce';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, sidewalkTop, W, 2);
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillStyle = '#9999a0';
    ctx.fillRect(0, curbY + 2, W, roadTop - curbY - 2);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, roadTop, W, 2);

    // Sidewalk vertical seam lines
    const tileW = 28;
    const firstTile = -((Math.round(scrollX) % tileW) + tileW) % tileW;
    ctx.fillStyle = '#606068';
    for (let tx = firstTile; tx < W; tx += tileW) {
      ctx.fillRect(tx, sidewalkTop + 2, 2, curbY - sidewalkTop - 2);
      ctx.fillRect(tx, sidewalkTop + 12, tileW, 2);
    }

    // Asphalt Road
    ctx.fillStyle = '#b4b4ba';
    ctx.fillRect(0, roadTop + 2, W, H - roadTop - 2);

    // White dashed road center line
    const dashPeriod = 64;
    const dashStart = -((Math.round(scrollX) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#f5f5f7';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 28, 6);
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
    // 1. Dark Brick Building + Glass Elevator Doors (0..185)
    drawBrickWall(ctx, bx, 0, 185, floorY, '#84848c', '#4b4b52');
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 56, floorY - 86, 68, 86);
    ctx.fillStyle = '#c4c4cc';
    ctx.fillRect(bx + 60, floorY - 82, 28, 82);
    ctx.fillRect(bx + 92, floorY - 82, 28, 82);
    ctx.fillStyle = '#e8e8ee';
    ctx.fillRect(bx + 66, floorY - 70, 6, 26);
    ctx.fillRect(bx + 98, floorY - 56, 6, 26);
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 84, floorY - 102, 12, 10);
    ctx.fillStyle = '#d4d4dc';
    ctx.fillRect(bx + 86, floorY - 100, 8, 6);

    // 2. Garage Shutter & Upper Windows Building (185..385)
    ctx.fillStyle = '#73737a';
    ctx.fillRect(bx + 185, 0, 200, floorY);
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 185, 0, 2, floorY);
    for (let wi = 0; wi < 2; wi++) {
      const wx = bx + 216 + wi * 62;
      ctx.fillStyle = '#000';
      ctx.fillRect(wx, 18, 42, 48);
      ctx.fillStyle = '#b8b8c2';
      ctx.fillRect(wx + 4, 22, 34, 40);
      ctx.fillStyle = '#e5e5eb';
      ctx.fillRect(wx + 8, 26, 8, 22);
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 206, floorY - 96, 138, 96);
    ctx.fillStyle = '#c4c4cc';
    ctx.fillRect(bx + 210, floorY - 92, 130, 92);
    ctx.fillStyle = '#5a5a62';
    for (let sy = floorY - 84; sy < floorY; sy += 10) {
      ctx.fillRect(bx + 210, sy, 130, 2);
    }
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 360, 0, 14, floorY);
    ctx.fillStyle = '#d0d0d8';
    ctx.fillRect(bx + 362, 0, 10, floorY);
    ctx.fillStyle = '#7e7e86';
    ctx.fillRect(bx + 368, 0, 4, floorY);

    // 3. GAMES Arcade Storefront (385..595)
    drawBrickWall(ctx, bx + 385, 0, 210, floorY, '#c2c2c8', '#8f8f96');
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 412, floorY - 86, 54, 86);
    ctx.fillStyle = '#55555e';
    ctx.fillRect(bx + 416, floorY - 82, 46, 82);
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(bx + 410, floorY + 4, 58, 12);
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 404, floorY - 120, 72, 26);
    ctx.fillStyle = '#f2f2f6';
    ctx.fillRect(bx + 408, floorY - 116, 64, 18);
    ctx.fillStyle = '#18181d';
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GAMES', bx + 440, floorY - 106);

    // Bulletin board / posters
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 488, floorY - 94, 84, 54);
    ctx.fillStyle = '#b4b4be';
    ctx.fillRect(bx + 492, floorY - 90, 76, 46);
    ctx.fillStyle = '#f2f2f6';
    ctx.fillRect(bx + 498, floorY - 84, 24, 30);
    ctx.fillRect(bx + 528, floorY - 80, 32, 22);
    ctx.fillStyle = '#6c6c75';
    ctx.fillRect(bx + 502, floorY - 76, 16, 14);

    // 4. Courtyard + Wooden Picket Fence (595..800)
    ctx.fillStyle = '#adadb4';
    ctx.fillRect(bx + 595, 0, 205, floorY);
    ctx.fillStyle = '#6c6c74';
    ctx.beginPath();
    ctx.moveTo(bx + 595, 0);
    ctx.lineTo(bx + 650, 0);
    ctx.lineTo(bx + 650, floorY - 70);
    ctx.lineTo(bx + 595, floorY - 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#65656e';
    ctx.fillRect(bx + 680, 42, 10, 4);
    ctx.fillRect(bx + 735, 86, 12, 4);
    ctx.fillRect(bx + 705, 118, 8, 4);

    const fenceTop = floorY - 68;
    ctx.fillStyle = '#000';
    ctx.fillRect(bx + 595, fenceTop + 14, 205, 8);
    ctx.fillRect(bx + 595, floorY - 20, 205, 8);
    for (let fx = bx + 598; fx < bx + 796; fx += 14) {
      ctx.fillStyle = '#000';
      ctx.fillRect(fx, fenceTop + 4, 12, 64);
      ctx.fillRect(fx + 2, fenceTop, 8, 6);
      ctx.fillStyle = '#8b8b94';
      ctx.fillRect(fx + 2, fenceTop + 4, 8, 62);
      ctx.fillStyle = '#a4a4ad';
      ctx.fillRect(fx + 2, fenceTop + 4, 3, 62);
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

  // Turbo Speed Motion-Blur Background
  function drawTurboBackground(ctx, scrollX, W, H, sidewalkTop, curbY, roadTop, intensity) {
    ctx.fillStyle = '#b8b8c0';
    ctx.fillRect(0, 0, W, sidewalkTop);

    const fastScroll = scrollX * 3.2;
    for (let y = 0; y < sidewalkTop; y += 6) {
      const shade = ((Math.floor(y / 6) * 37) % 5);
      const cols = ['#66666e', '#94949c', '#c6c6ce', '#4e4e56', '#dedee6'];
      ctx.fillStyle = cols[shade];
      ctx.fillRect(0, y, W, 6);

      const streakX = W - (((fastScroll + y * 17) % (W + 320)) - 160);
      ctx.fillStyle = shade % 2 === 0 ? 'rgba(20,20,24,0.45)' : 'rgba(255,255,255,0.45)';
      ctx.fillRect(streakX, y, 160 + (y % 90), 4);
    }

    ctx.fillStyle = '#d4d4dc';
    ctx.fillRect(0, sidewalkTop, W, curbY - sidewalkTop);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, sidewalkTop, W, 2);
    ctx.fillRect(0, curbY, W, 2);
    ctx.fillRect(0, roadTop, W, 2);
    ctx.fillStyle = '#a8a8b2';
    ctx.fillRect(0, roadTop + 2, W, H - roadTop - 2);

    const dashPeriod = 150;
    const dashStart = -((Math.round(fastScroll * 0.7) % dashPeriod) + dashPeriod) % dashPeriod;
    ctx.fillStyle = '#ffffff';
    for (let dx = dashStart; dx < W; dx += dashPeriod) {
      ctx.fillRect(dx, roadTop + 50, 92, 6);
    }

    ctx.fillStyle = `rgba(255, 153, 214, ${0.06 * intensity})`;
    ctx.fillRect(0, 0, W, H);
  }

  // Draw Rooftop Finale Starry Night Sky + Skyscrapers + BiBLoX/JUMP Billboards + Skybridge!
  function drawRooftopBackground(ctx, scrollX, panProgress, W, H, animTime) {
    ctx.fillStyle = '#07070a';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 75; i++) {
      const sx = ((i * 97 + Math.floor(scrollX * 0.1)) % W + W) % W;
      const sy = (i * 43) % 190;
      const blink = Math.sin(animTime * 4 + i * 1.7) > -0.4;
      if (blink) {
        ctx.fillStyle = i % 7 === 0 ? THEME.accentBright : '#ffffff';
        ctx.fillRect(sx, sy, 2, 2);
      }
    }

    const SKY_W = 640;
    const baseOffsetY = Math.round((1 - panProgress) * 260);
    const startB = Math.floor((scrollX * 0.65) / SKY_W) - 1;
    const endB = startB + 3;

    for (let b = startB; b <= endB; b++) {
      const ox = Math.round(b * SKY_W - scrollX * 0.65);

      // Building 1: Tall dark tower with BiBLoX billboard
      drawSkyscraper(ctx, ox + 20, 74 + baseOffsetY, 150, 320, '#6a6a72', '#b8b8c0');
      drawBillboard(ctx, ox + 36, 36 + baseOffsetY, 118, 38, 'BiBLoX');

      // Building 2: Wide brick rooftop with twin JUMP billboards
      drawBrickWall(ctx, ox + 195, 110 + baseOffsetY, 210, 280, '#a6a6ae', '#6f6f78');
      drawBillboard(ctx, ox + 208, 72 + baseOffsetY, 84, 38, 'JUMP');
      drawBillboard(ctx, ox + 302, 72 + baseOffsetY, 84, 38, 'BEAT');

      // Building 3: Rooftop yard + dark office block
      ctx.fillStyle = '#8b8b94';
      ctx.fillRect(ox + 420, 145 + baseOffsetY, 195, 250);
      ctx.fillStyle = '#000';
      ctx.fillRect(ox + 420, 145 + baseOffsetY, 195, 3);
      for (let fx = ox + 424; fx < ox + 610; fx += 12) {
        ctx.fillStyle = '#000';
        ctx.fillRect(fx, 126 + baseOffsetY, 10, 20);
        ctx.fillStyle = '#7c7c85';
        ctx.fillRect(fx + 2, 128 + baseOffsetY, 6, 16);
      }
    }

    // Elevated Skybridge Deck
    if (panProgress > 0.65) {
      const bridgeY = Math.round(238 + (1 - Math.min(1, (panProgress - 0.65) / 0.35)) * 140);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, bridgeY, W, 24);
      ctx.fillStyle = '#d4d4dc';
      ctx.fillRect(0, bridgeY + 2, W, 18);
      const seg = 16;
      const sx0 = -((Math.round(scrollX) % seg) + seg) % seg;
      ctx.fillStyle = '#484850';
      for (let rx = sx0; rx < W; rx += seg) {
        ctx.fillRect(rx, bridgeY + 4, 4, 14);
        ctx.fillRect(rx + 8, bridgeY + 8, 4, 6);
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, bridgeY + 2, W, 2);
    }
  }

  function drawSkyscraper(ctx, x, y, w, h, wallCol, winCol) {
    ctx.fillStyle = '#000';
    ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = wallCol;
    ctx.fillRect(x, y, w, h);
    for (let wy = y + 18; wy < y + h - 30; wy += 44) {
      for (let wx = x + 16; wx < x + w - 26; wx += 42) {
        ctx.fillStyle = '#000';
        ctx.fillRect(wx, wy, 28, 30);
        ctx.fillStyle = winCol;
        ctx.fillRect(wx + 3, wy + 3, 22, 24);
        ctx.fillStyle = '#ececf2';
        ctx.fillRect(wx + 6, wy + 6, 6, 14);
      }
    }
  }

  function drawBillboard(ctx, x, y, w, h, text) {
    ctx.fillStyle = '#000';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ececf2';
    ctx.fillRect(x + 3, y + 3, w - 6, h - 6);
    ctx.fillStyle = '#000';
    ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);

    ctx.save();
    ctx.fillStyle = '#15151a';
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
    drawRooftopBackground,
    drawTwistBackdrop,
    drawPowerupAura,
    drawFieldPickup,
    drawFeverOverlay,
    drawPlayerTrail,
    drawSlamRing,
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
