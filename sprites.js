// PIXEL BEAT JUMP - Original 8-Bit Character Sprites (NOVA, LUNA, KAI, ZARA), Neon City, Rooftop & HUD
(() => {
  const SQUAD_ORDER = ['NOVA', 'LUNA', 'KAI', 'ZARA'];

  const MEMBER_PALETTES = {
    NOVA: {
      name: 'NOVA',
      primary: '#ff6ec7',
      bright: '#ffd6f0',
      hot: '#ff3ea8',
      dark: '#6e174e',
      hair: '#ff4fa8',
      hairHi: '#ffb8e0',
      outfit: '#26142e',
      trim: '#ff6ec7',
      skin: '#ffdfc4',
      accessory: 'buns',
    },
    LUNA: {
      name: 'LUNA',
      primary: '#5ceeff',
      bright: '#d4fcff',
      hot: '#00d4ff',
      dark: '#0f5c73',
      hair: '#1f2847',
      hairHi: '#5ceeff',
      outfit: '#152538',
      trim: '#5ceeff',
      skin: '#ffe2c8',
      accessory: 'headphones',
    },
    KAI: {
      name: 'KAI',
      primary: '#ffd24c',
      bright: '#fff3c4',
      hot: '#ffae00',
      dark: '#755200',
      hair: '#f5b82e',
      hairHi: '#fff0a6',
      outfit: '#261e12',
      trim: '#ffd24c',
      skin: '#f6cfa9',
      accessory: 'shades',
    },
    ZARA: {
      name: 'ZARA',
      primary: '#c678ff',
      bright: '#edd9ff',
      hot: '#a63dff',
      dark: '#4c1878',
      hair: '#6922b8',
      hairHi: '#d9a6ff',
      outfit: '#1d122e',
      trim: '#c678ff',
      skin: '#f1c29b',
      accessory: 'ponytail',
    },
  };

  function getMemberPalette(name) {
    return MEMBER_PALETTES[name] || MEMBER_PALETTES.NOVA;
  }

  function pxRect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // Neon City Street Background (BiBLoX Arcade District)
  function drawStreetBackground(ctx, W, H, scrollX, beat, palette, isTurbo) {
    // Deep night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#090616');
    sky.addColorStop(0.55, '#191033');
    sky.addColorStop(1, '#2a1238');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Subtle stars
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 73 - scrollX * 0.08) % W + W) % W;
      const sy = 14 + ((i * 37) % 110);
      const twinkle = Math.sin(beat * 2 + i) > 0.35 ? 2 : 1;
      pxRect(ctx, sx, sy, twinkle, twinkle, i % 4 === 0 ? palette.bright : '#ffffff');
    }

    // Far skyline silhouettes
    const farOffset = (scrollX * 0.22) % 320;
    for (let i = -1; i < 4; i++) {
      const bx = i * 320 - farOffset;
      const heights = [125, 165, 110, 185, 140, 155];
      heights.forEach((bh, idx) => {
        const x = bx + idx * 54;
        pxRect(ctx, x, H - 70 - bh, 48, bh, '#110a24');
        // Lit windows
        for (let wy = H - 64 - bh; wy < H - 82; wy += 14) {
          for (let wx = x + 6; wx < x + 40; wx += 12) {
            if (((idx + wy + wx) % 5) === 0) {
              pxRect(ctx, wx, wy, 5, 7, (idx % 2 === 0) ? palette.dark : '#2e2252');
            }
          }
        }
      });
    }

    // Midground arcade buildings with original BiBLoX / ARCADE / BEAT neon signs
    const midOffset = (scrollX * 0.48) % 420;
    const signs = ['BiBLoX', 'ARCADE', '8-BIT', 'NEON'];
    for (let i = -1; i < 3; i++) {
      const base = i * 420 - midOffset;
      for (let b = 0; b < 4; b++) {
        const x = base + b * 105;
        const bh = 95 + ((b * 31) % 62);
        const y = H - 62 - bh;
        pxRect(ctx, x, y, 94, bh, '#1a1230');
        pxRect(ctx, x, y, 94, 4, palette.primary);

        // Neon storefront sign
        const pulse = 0.72 + 0.28 * Math.sin(beat * Math.PI + b);
        ctx.save();
        ctx.globalAlpha = pulse;
        pxRect(ctx, x + 10, y + 14, 74, 18, '#0b0714');
        ctx.strokeStyle = b % 2 === 0 ? palette.primary : '#5ceeff';
        ctx.lineWidth = 2;
        ctx.strokeRect(Math.round(x + 10), Math.round(y + 14), 74, 18);
        ctx.fillStyle = b % 2 === 0 ? palette.bright : '#d4fcff';
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(signs[b % signs.length], Math.round(x + 47), Math.round(y + 27));
        ctx.restore();

        // Storefront glass
        pxRect(ctx, x + 12, H - 96, 70, 30, '#0f0a1d');
        pxRect(ctx, x + 16, H - 92, 26, 22, '#241842');
        pxRect(ctx, x + 48, H - 92, 30, 22, '#241842');
      }
    }

    // Turbo speed lines
    if (isTurbo) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      for (let i = 0; i < 10; i++) {
        const lx = ((i * 91 - scrollX * 2.8) % W + W) % W;
        const ly = 36 + ((i * 31) % (H - 120));
        pxRect(ctx, lx, ly, 44, 2, palette.bright);
      }
      ctx.restore();
    }

    // Ground street & neon beat curb
    const groundY = H - 62;
    pxRect(ctx, 0, groundY, W, 62, '#140e24');
    pxRect(ctx, 0, groundY, W, 4, palette.primary);
    pxRect(ctx, 0, groundY + 4, W, 2, '#000000');

    // Scrolling neon tile markers on street
    const tileStep = 40;
    const tOff = ((scrollX % tileStep) + tileStep) % tileStep;
    for (let x = -tOff; x < W + tileStep; x += tileStep) {
      pxRect(ctx, x, groundY + 14, 18, 3, palette.dark);
      pxRect(ctx, x + 10, groundY + 34, 22, 4, '#241b3d');
    }
  }

  // Starry Rooftop Finale Background (BiBLoX & PIXEL BEAT Billboards)
  function drawRooftopBackground(ctx, W, H, scrollX, beat, panProgress, palette) {
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#050311');
    sky.addColorStop(0.6, '#140b2e');
    sky.addColorStop(1, '#2c1347');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Big pixel crescent moon
    ctx.save();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(W - 95, 62, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0c0620';
    ctx.beginPath();
    ctx.arc(W - 86, 56, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Twinkling stars
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 53 - scrollX * 0.06) % W + W) % W;
      const sy = 10 + ((i * 29) % 190);
      const sz = Math.sin(beat * 3 + i) > 0.5 ? 2 : 1;
      pxRect(ctx, sx, sy, sz, sz, i % 5 === 0 ? palette.primary : '#ffffff');
    }

    // Twin glowing rooftop billboards
    const shiftY = (1 - Math.max(0, Math.min(1, panProgress))) * 140;
    const pulse = 0.8 + 0.2 * Math.sin(beat * Math.PI * 2);

    ctx.save();
    ctx.translate(0, shiftY);

    // Left billboard: BiBLoX
    pxRect(ctx, 74, 86, 170, 56, '#0d071b');
    ctx.strokeStyle = '#ff6ec7';
    ctx.lineWidth = 3;
    ctx.strokeRect(74, 86, 170, 56);
    pxRect(ctx, 102, 142, 8, 156, '#2d2445');
    pxRect(ctx, 210, 142, 8, 156, '#2d2445');
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#ffd6f0';
    ctx.font = 'bold 16px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BiBLoX', 159, 122);
    ctx.globalAlpha = 1;

    // Right billboard: PIXEL BEAT
    pxRect(ctx, 355, 76, 212, 62, '#0d071b');
    ctx.strokeStyle = '#5ceeff';
    ctx.lineWidth = 3;
    ctx.strokeRect(355, 76, 212, 62);
    pxRect(ctx, 386, 138, 8, 160, '#2d2445');
    pxRect(ctx, 532, 138, 8, 160, '#2d2445');
    ctx.globalAlpha = pulse;
    ctx.fillStyle = '#d4fcff';
    ctx.font = 'bold 14px "Press Start 2P", monospace';
    ctx.fillText('PIXEL BEAT', 461, 114);
    ctx.globalAlpha = 1;

    // Rooftop stage deck
    const groundY = H - 62;
    pxRect(ctx, 0, groundY, W, 62, '#1b1330');
    pxRect(ctx, 0, groundY, W, 5, palette.primary);
    for (let rx = 0; rx < W; rx += 32) {
      pxRect(ctx, rx, groundY - 12, 4, 12, '#3d3063');
    }
    pxRect(ctx, 0, groundY - 12, W, 3, '#58478a');

    ctx.restore();
  }

  // Musical Note Platform tinted in active singer's signature color
  function drawNotePlatform(ctx, x, y, w, h, noteLabel, palette, isNext, isHit, beat) {
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);

    ctx.save();
    if (isNext || isHit) {
      ctx.shadowColor = isHit ? '#3ce88b' : palette.primary;
      ctx.shadowBlur = isHit ? 14 : 10 + 4 * Math.sin(beat * Math.PI * 2);
    }

    // Shadow & body
    pxRect(ctx, rx + 2, ry + 3, rw, rh, '#05030a');
    pxRect(ctx, rx, ry, rw, rh, isHit ? '#154d33' : palette.dark);
    // Glowing top rail
    pxRect(ctx, rx, ry, rw, 5, isHit ? '#3ce88b' : palette.primary);
    pxRect(ctx, rx + 2, ry + 1, rw - 4, 2, isHit ? '#d4ffe8' : palette.bright);

    // Pixel border
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(rx, ry, rw, rh);
    ctx.restore();

    // Musical note pill above / inside platform
    if (noteLabel) {
      ctx.save();
      ctx.font = 'bold 8px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000';
      ctx.fillText(`♪${noteLabel}`, rx + rw / 2 + 1, ry - 4);
      ctx.fillStyle = isHit ? '#6dffb3' : palette.bright;
      ctx.fillText(`♪${noteLabel}`, rx + rw / 2, ry - 5);
      ctx.restore();
    }
  }

  // Dotted Neon Jump Arc Guide to the Next Note Platform
  function drawJumpGuide(ctx, x1, y1, x2, y2, palette) {
    if (x2 <= x1 + 10 || x2 - x1 > 340) return;
    ctx.save();
    const steps = 9;
    const peakY = Math.min(y1, y2) - 42;
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      const gx = x1 + (x2 - x1) * t;
      const gy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * peakY + t * t * y2;
      ctx.globalAlpha = 0.32 + 0.45 * Math.sin(t * Math.PI);
      pxRect(ctx, gx - 2, gy - 2, 4, 4, palette.bright);
    }
    ctx.restore();
  }

  function drawCoin(ctx, x, y, t) {
    const bob = Math.sin(t * 7 + x * 0.05) * 3;
    const spinW = Math.max(4, Math.abs(Math.cos(t * 6 + x * 0.04)) * 12);
    const cx = Math.round(x);
    const cy = Math.round(y + bob);

    pxRect(ctx, cx - spinW / 2 - 1, cy - 7, spinW + 2, 14, '#000');
    pxRect(ctx, cx - spinW / 2, cy - 6, spinW, 12, '#ffd24c');
    if (spinW > 6) {
      pxRect(ctx, cx - spinW / 4, cy - 4, spinW / 2, 8, '#fff4bf');
    }
  }

  function drawLaser(ctx, x, groundY, big, beat, palette) {
    const h = big ? 48 : 32;
    const w = 14;
    const rx = Math.round(x - w / 2);
    const ry = Math.round(groundY - h);

    ctx.save();
    ctx.shadowColor = '#ff3ea8';
    ctx.shadowBlur = 12;
    pxRect(ctx, rx - 2, groundY - 8, w + 4, 8, '#281f3d');
    pxRect(ctx, rx + 2, ry, w - 4, h - 6, '#ff2e7a');
    pxRect(ctx, rx + 5, ry + 2, w - 10, h - 10, '#ffffff');
    // Pulsing warning tip
    if (Math.sin(beat * Math.PI * 4) > 0) {
      pxRect(ctx, rx, ry - 4, w, 4, palette.bright);
    }
    ctx.restore();
  }

  // Original 16-bit Pixel Character Sprite (NOVA, LUNA, KAI, ZARA)
  function drawCharacter(ctx, name, x, y, opts = {}) {
    const p = getMemberPalette(name);
    const onGround = opts.onGround !== false;
    const vy = opts.vy || 0;
    const t = opts.time || 0;
    const scale = opts.scale || 1;
    const flash = opts.flash || false;
    const doubleSpin = opts.doubleSpin || 0;

    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(scale, scale);

    if (doubleSpin > 0) {
      ctx.translate(0, -18);
      ctx.rotate(doubleSpin * Math.PI * 2);
      ctx.translate(0, 18);
    }

    // Ground shadow
    if (onGround) {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(-10, -2, 20, 4);
    }

    const stride = onGround ? Math.sin(t * 16) * 4 : 3;
    const bodyBob = onGround ? Math.abs(Math.sin(t * 16)) * -2 : (vy < 0 ? -2 : 1);

    if (flash) {
      ctx.globalAlpha = 0.55;
    }

    // Glow aura behind character
    ctx.fillStyle = p.primary;
    ctx.globalAlpha = (flash ? 0.12 : 0.22);
    ctx.fillRect(-13, -38 + bodyBob, 26, 36);
    ctx.globalAlpha = flash ? 0.55 : 1;

    // Legs & neon boots
    pxRect(ctx, -7 + stride * 0.5, -11, 5, 11, '#120c1c');
    pxRect(ctx, 2 - stride * 0.5, -11, 5, 11, '#120c1c');
    pxRect(ctx, -8 + stride * 0.5, -4, 7, 4, p.primary);
    pxRect(ctx, 1 - stride * 0.5, -4, 7, 4, p.primary);

    // Torso / stage jacket
    pxRect(ctx, -9, -25 + bodyBob, 18, 15, '#000');
    pxRect(ctx, -8, -24 + bodyBob, 16, 13, p.outfit);
    pxRect(ctx, -8, -24 + bodyBob, 16, 3, p.trim);
    pxRect(ctx, -2, -21 + bodyBob, 4, 8, p.bright);

    // Arms swinging
    pxRect(ctx, -12, -23 + bodyBob - stride * 0.4, 4, 10, p.outfit);
    pxRect(ctx, 8, -23 + bodyBob + stride * 0.4, 4, 10, p.outfit);
    pxRect(ctx, -12, -15 + bodyBob - stride * 0.4, 4, 3, p.skin);
    pxRect(ctx, 8, -15 + bodyBob + stride * 0.4, 4, 3, p.skin);

    // Head
    pxRect(ctx, -9, -39 + bodyBob, 18, 15, '#000');
    pxRect(ctx, -8, -38 + bodyBob, 16, 13, p.skin);

    // Hair base
    pxRect(ctx, -9, -41 + bodyBob, 18, 7, p.hair);
    pxRect(ctx, -9, -37 + bodyBob, 4, 10, p.hair);
    pxRect(ctx, 5, -37 + bodyBob, 4, 7, p.hair);
    pxRect(ctx, -6, -40 + bodyBob, 10, 2, p.hairHi);

    // Unique member accessories
    if (p.accessory === 'buns') {
      pxRect(ctx, -12, -44 + bodyBob, 6, 6, p.hair);
      pxRect(ctx, 6, -44 + bodyBob, 6, 6, p.hair);
      pxRect(ctx, -11, -43 + bodyBob, 3, 2, p.bright);
      pxRect(ctx, 7, -43 + bodyBob, 3, 2, p.bright);
    } else if (p.accessory === 'headphones') {
      pxRect(ctx, -10, -43 + bodyBob, 20, 2, '#d4fcff');
      pxRect(ctx, -11, -36 + bodyBob, 3, 7, p.primary);
      pxRect(ctx, 8, -36 + bodyBob, 3, 7, p.primary);
    } else if (p.accessory === 'shades') {
      pxRect(ctx, -5, -34 + bodyBob, 13, 4, '#0c0814');
      pxRect(ctx, -4, -33 + bodyBob, 5, 2, p.primary);
      pxRect(ctx, 2, -33 + bodyBob, 5, 2, p.primary);
    } else if (p.accessory === 'ponytail') {
      const sway = Math.sin(t * 14) * 2;
      pxRect(ctx, -14, -39 + bodyBob + sway, 6, 14, p.hair);
      pxRect(ctx, -13, -37 + bodyBob + sway, 2, 8, p.hairHi);
    }

    // Eyes (unless wearing shades)
    if (p.accessory !== 'shades') {
      pxRect(ctx, -3, -33 + bodyBob, 3, 3, '#100814');
      pxRect(ctx, 3, -33 + bodyBob, 3, 3, '#100814');
      pxRect(ctx, -2, -33 + bodyBob, 1, 1, '#fff');
      pxRect(ctx, 4, -33 + bodyBob, 1, 1, '#fff');
    }

    // Tiny smile
    pxRect(ctx, 0, -28 + bodyBob, 4, 1, '#c96f6b');

    ctx.restore();
  }

  // Arcade Top HUD with Active Member Spotlight Badge
  function drawHud(ctx, W, state) {
    const p = getMemberPalette(state.activeMember);

    // Top dark translucent strip
    ctx.fillStyle = 'rgba(7, 5, 14, 0.78)';
    ctx.fillRect(0, 0, W, 34);
    pxRect(ctx, 0, 33, W, 2, p.primary);

    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textBaseline = 'middle';

    // SCORE
    ctx.textAlign = 'left';
    ctx.fillStyle = '#b5adc6';
    ctx.fillText('SCORE', 10, 11);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(String(Math.floor(state.score)).padStart(6, '0'), 10, 24);

    // GOLD
    ctx.fillStyle = '#ffd24c';
    ctx.fillText(`●${String(state.gold).padStart(3, '0')}`, 96, 17);

    // COMBO
    if (state.combo > 1) {
      ctx.fillStyle = p.bright;
      ctx.fillText(`${state.combo}x`, 164, 17);
    }

    // Center Active Singer Spotlight Pill
    const badgeText = state.isSquad ? '♪ 4-ÜYE SQUAD' : `♪ ${state.activeMember}`;
    const badgeW = state.isSquad ? 132 : 96;
    const bx = Math.round(W / 2 - badgeW / 2);
    pxRect(ctx, bx, 6, badgeW, 22, p.dark);
    ctx.strokeStyle = p.primary;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx, 6, badgeW, 22);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(badgeText, W / 2, 18);

    // Right: HYPE BAR or 3 HEARTS
    if (state.mode === 'arcade') {
      ctx.textAlign = 'right';
      let hearts = '';
      for (let i = 0; i < 3; i++) hearts += i < state.lives ? '♥ ' : '♡ ';
      ctx.fillStyle = '#ff4a68';
      ctx.fillText(hearts.trim(), W - 12, 18);
    } else {
      const barW = 92;
      const barX = W - barW - 12;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#b5adc6';
      ctx.fillText('HYPE', barX - 6, 18);
      pxRect(ctx, barX, 11, barW, 12, '#1f1733');
      const fillW = Math.round(barW * Math.max(0, Math.min(1, state.hype / 100)));
      pxRect(ctx, barX, 11, fillW, 12, state.hype > 75 ? '#3ce88b' : p.primary);
      ctx.strokeStyle = '#000';
      ctx.lineWidth = 2;
      ctx.strokeRect(barX, 11, barW, 12);
    }

    // Auto-play pill indicator
    if (state.mode === 'autoplay') {
      pxRect(ctx, W - 98, 40, 88, 16, 'rgba(0,0,0,0.75)');
      ctx.strokeStyle = '#5ceeff';
      ctx.lineWidth = 1;
      ctx.strokeRect(W - 98, 40, 88, 16);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#5ceeff';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.fillText('AUTO İZLEME', W - 54, 49);
    }

    ctx.textBaseline = 'alphabetic';
  }

  function drawOutroLogo(ctx, W, H, t, palette) {
    const cx = W / 2;
    const cy = H * 0.4;
    const pulse = 1 + Math.sin(t * 6) * 0.04;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pulse, pulse);

    pxRect(ctx, -185, -48, 370, 96, 'rgba(10, 6, 20, 0.88)');
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(-185, -48, 370, 96);

    ctx.textAlign = 'center';
    ctx.fillStyle = palette.bright;
    ctx.font = 'bold 20px "Press Start 2P", monospace';
    ctx.fillText('PIXEL BEAT JUMP', 0, -6);

    ctx.fillStyle = '#ffd24c';
    ctx.font = 'bold 10px "Press Start 2P", monospace';
    ctx.fillText('★ BiBLoX ARCADE · SAHNE TAMAM! ★', 0, 24);

    ctx.restore();
  }

  window.PBSprites = {
    SQUAD_ORDER,
    MEMBER_PALETTES,
    getMemberPalette,
    drawStreetBackground,
    drawRooftopBackground,
    drawNotePlatform,
    drawJumpGuide,
    drawCoin,
    drawLaser,
    drawCharacter,
    drawHud,
    drawOutroLogo,
  };
})();
