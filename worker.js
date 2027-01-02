import { DurableObject } from 'cloudflare:workers';

// PIXEL BEAT JUMP - Hardened Cloudflare Worker (Security Headers, Anti-Cheat Payment Verify, Global Leaderboard DO & Analytics DO)
// Secrets (set in Cloudflare Dashboard -> Worker -> Settings -> Variables & Secrets — NEVER hardcode!):
//   LEMON_SQUEEZY_API_KEY         (verifies Lemon Squeezy paid orders)
//   LEMON_SQUEEZY_WEBHOOK_SECRET  (HMAC-SHA256 X-Signature on /api/webhook/lemonsqueezy)
//   STRIPE_SECRET_KEY             (optional, Stripe Live Mode)
//   STRIPE_WEBHOOK_SECRET         (optional, Stripe-Signature on /api/webhook/stripe)

const MAX_WEBHOOK_BYTES = 131072; // 128 KB cap prevents memory exhaustion DoS
const BLOCKED_PATHS = [
  '/worker.js',
  '/wrangler.jsonc',
  '/.assetsignore',
  '/.gitignore',
  '/readme.md',
  '/monetization-guide.md',
  '/_headers',
];

const API_SECURITY_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
  'strict-transport-security': 'max-age=31536000; includeSubDomains; preload',
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
};

const ALLOWED_APP_ORIGINS = new Set(['https://app.play.biblox.com.tr']);

function appCorsHeaders(request) {
  const origin = request.headers.get('origin') || '';
  if (!ALLOWED_APP_ORIGINS.has(origin)) return null;
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type',
    vary: 'Origin',
  };
}

function jsonResponse(data, status = 200, extraHeaders = null) {
  return new Response(JSON.stringify(data), {
    status,
    headers: extraHeaders ? { ...API_SECURITY_HEADERS, ...extraHeaders } : API_SECURITY_HEADERS,
  });
}

function hexToBytes(hex) {
  const clean = String(hex || '').trim().toLowerCase();
  if (clean.length % 2 !== 0 || !/^[0-9a-f]+$/.test(clean)) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

async function readBoundedBytes(request, maxBytes) {
  const lenHeader = Number(request.headers.get('content-length') || 0);
  if (lenHeader > maxBytes) return null;
  const reader = request.body && request.body.getReader();
  if (!reader) return new Uint8Array(0);
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return merged;
}

async function verifyHmacSha256(secret, payloadBytes, signatureHex) {
  const sigBytes = hexToBytes(signatureHex);
  if (!sigBytes || !secret) return false;
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify']
  );
  return crypto.subtle.verify('HMAC', key, sigBytes, payloadBytes);
}

const PADDLE_LIVE_PRICES = Object.freeze({
  'neon-rush': 'pri_01m9qzwwj20sfamy2p7v3ypaas',
  'venom-pulse': 'pri_01m9r0t1acf8771t04tvdqpw9z',
  'classic-bit': 'pri_01m9r0vrjbjcsrjbvceerf52ya',
  'hyper-bounce': 'pri_01m9r0x254m8fct24f0dcr1vcp',
  'skin-cyber': 'pri_01m9r0xg9vn9t30494dsnf3ake',
  'skin-gold': 'pri_01m9r0xxq2xsnjd22kmee6dere',
  'stage-tokyo': 'pri_01m9r0y9ehc45kxqygs3hvk65v',
  'vip-pass': 'pri_01m9r0yqxyz1gnzjyjw6weacs0',
  'dj-unlimited': 'pri_01m9r0zdhxd428pr86tqff0547',
  'booster-pack': 'pri_01m9r0zw597vtv6kbf3c3gbtg8',
  'no-ads': 'pri_01m9r10a8d2sm6xng7bs06af95',
  'pack-80000': 'pri_01m9r10vvbbpt445dr36zwpzgs',
  'pack-250000': 'pri_01m9r1192h0pmv19ej5hknj9pk',
  'pack-800000': 'pri_01m9r11pr3m1ed1011brg8h5sv',
});

// PADDLE_API_KEY is a Worker secret. The mode, client token and price ID are configuration.
function getPaddleConfig(env) {
  if (env.PADDLE_MODE !== 'live' && env.PADDLE_MODE !== 'sandbox') return null;
  const live = env.PADDLE_MODE === 'live';
  const token = env.PADDLE_CLIENT_TOKEN || '';
  const tokenPattern = live ? /^live_[a-z0-9]+$/i : /^test_[a-z0-9]+$/i;
  if (!env.PADDLE_API_KEY || !tokenPattern.test(token) || (!live && !/^pri_[a-z0-9]+$/i.test(env.PADDLE_NEON_RUSH_PRICE_ID || ''))) return null;
  const prices = live ? { ...PADDLE_LIVE_PRICES } : { 'neon-rush': env.PADDLE_NEON_RUSH_PRICE_ID };
  if (live && env.PADDLE_CITY_BUILDER_PRICE_ID && /^pri_[a-z0-9]+$/i.test(env.PADDLE_CITY_BUILDER_PRICE_ID)) {
    prices['stage-custom'] = env.PADDLE_CITY_BUILDER_PRICE_ID;
  }
  return {
    mode: env.PADDLE_MODE,
    token,
    prices,
    api: live ? 'https://api.paddle.com' : 'https://sandbox-api.paddle.com',
  };
}

async function hashClaim(claim) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(claim));
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function handlePaddleCheckout(request, env, verify) {
  const config = getPaddleConfig(env);
  if (!config) return jsonResponse({ enabled: false }, 503);
  if (request.headers.get('origin') !== new URL(request.url).origin) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }
  let input;
  try {
    const bytes = await readBoundedBytes(request, 2048);
    input = bytes && JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return jsonResponse({ error: 'Invalid request' }, 400);
  }
  if (typeof input?.claim !== 'string' || !/^[0-9a-f]{64}$/.test(input.claim) ||
      (verify && (typeof input.transactionId !== 'string' || !/^txn_[a-z0-9]+$/i.test(input.transactionId)))) {
    return jsonResponse({ error: 'Invalid request' }, 400);
  }
  const itemId = input.itemId ?? 'neon-rush';
  if (typeof itemId !== 'string' || !Object.hasOwn(config.prices, itemId)) {
    return jsonResponse({ error: 'Unknown product' }, 400);
  }
  const priceId = config.prices[itemId];
  const claimHash = await hashClaim(input.claim);
  const headers = {
    Authorization: `Bearer ${env.PADDLE_API_KEY}`,
    'Content-Type': 'application/json',
    'Paddle-Version': '1',
  };
  const response = verify
    ? await fetch(`${config.api}/transactions/${input.transactionId}`, { headers })
    : await fetch(`${config.api}/transactions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          items: [{ price_id: priceId, quantity: 1 }],
          custom_data: { game_item: itemId, claim_hash: claimHash },
        }),
      });
  if (!response.ok) return jsonResponse({ error: 'Paddle API unavailable' }, 502);
  const { data } = await response.json();
  if (!verify) return jsonResponse({ transactionId: data.id });
  if (data.custom_data?.claim_hash !== claimHash ||
      data.custom_data?.game_item !== itemId || data.items?.length !== 1 ||
      data.items[0].price?.id !== priceId || data.items[0].quantity !== 1) {
    return jsonResponse({ error: 'Purchase does not match' }, 403);
  }
  return jsonResponse({ paid: data.status === 'completed', canceled: data.status === 'canceled', itemId });
}

async function handleVerifySession(url, env) {
  const sessionId = String(url.searchParams.get('session_id') || '').trim();
  const orderId = String(url.searchParams.get('order_id') || '').trim();
  const providerParam = String(url.searchParams.get('provider') || '').trim().toLowerCase();

  const hasLemon = Boolean(env.LEMON_SQUEEZY_API_KEY);
  const hasStripe = Boolean(env.STRIPE_SECRET_KEY);

  if (!hasLemon && !hasStripe) {
    return jsonResponse({ ok: true, configured: false, mode: 'sandbox' });
  }

  // 1. Lemon Squeezy Order Verification
  if (hasLemon && (providerParam === 'lemonsqueezy' || orderId)) {
    const id = orderId || sessionId;
    if (!id || !/^[a-zA-Z0-9_-]{3,64}$/.test(id)) {
      return jsonResponse({ ok: true, configured: true, paid: false, reason: 'invalid_order_id' });
    }
    const resp = await fetch(`https://api.lemonsqueezy.com/v1/orders/${encodeURIComponent(id)}`, {
      headers: {
        Authorization: `Bearer ${env.LEMON_SQUEEZY_API_KEY}`,
        Accept: 'application/vnd.api+json',
      },
    });
    if (!resp.ok) {
      return jsonResponse({ ok: true, configured: true, paid: false, status: resp.status });
    }
    const body = await resp.json();
    const attrs = body && body.data && body.data.attributes;
    const paid = Boolean(attrs && attrs.status === 'paid');
    console.log(JSON.stringify({ event: 'verify_lemonsqueezy', orderId: id, paid }));
    return jsonResponse({ ok: true, configured: true, provider: 'lemonsqueezy', paid });
  }

  // 2. Stripe Checkout Session Verification
  if (hasStripe && /^cs_[a-zA-Z0-9_]{8,120}$/.test(sessionId)) {
    const resp = await fetch(`https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(sessionId)}`, {
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}` },
    });
    if (!resp.ok) {
      return jsonResponse({ ok: true, configured: true, paid: false, status: resp.status });
    }
    const sess = await resp.json();
    const paid = Boolean(sess && sess.payment_status === 'paid');
    const itemId = (sess && sess.metadata && (sess.metadata.itemId || sess.metadata.item_id)) || null;
    console.log(JSON.stringify({ event: 'verify_stripe', sessionId, paid, itemId }));
    return jsonResponse({ ok: true, configured: true, provider: 'stripe', paid, itemId });
  }

  return jsonResponse({ ok: true, configured: true, paid: false, reason: 'unverified_session' });
}

async function handleLemonSqueezyWebhook(request, env) {
  if (!env.LEMON_SQUEEZY_WEBHOOK_SECRET) {
    return jsonResponse({ error: 'Webhook not configured' }, 503);
  }
  const raw = await readBoundedBytes(request, MAX_WEBHOOK_BYTES);
  if (!raw) return jsonResponse({ error: 'Payload too large' }, 413);

  const sig = request.headers.get('x-signature') || '';
  const valid = await verifyHmacSha256(env.LEMON_SQUEEZY_WEBHOOK_SECRET, raw, sig);
  if (!valid) {
    console.error(JSON.stringify({ event: 'webhook_lemonsqueezy_invalid_sig' }));
    return jsonResponse({ error: 'Invalid signature' }, 401);
  }
  const payload = JSON.parse(new TextDecoder().decode(raw));
  const eventName = payload && payload.meta && payload.meta.event_name;
  const orderId = payload && payload.data && payload.data.id;
  console.log(JSON.stringify({ event: 'webhook_lemonsqueezy_ok', eventName, orderId }));
  return jsonResponse({ received: true });
}

async function handleStripeWebhook(request, env) {
  if (!env.STRIPE_WEBHOOK_SECRET) {
    return jsonResponse({ error: 'Webhook not configured' }, 503);
  }
  const raw = await readBoundedBytes(request, MAX_WEBHOOK_BYTES);
  if (!raw) return jsonResponse({ error: 'Payload too large' }, 413);

  const sigHeader = request.headers.get('stripe-signature') || '';
  const parts = Object.fromEntries(sigHeader.split(',').map((kv) => kv.split('=')));
  const ts = Number(parts.t);
  if (!Number.isFinite(ts) || !parts.v1) {
    return jsonResponse({ error: 'Missing Stripe signature' }, 400);
  }
  // 5-minute replay attack protection window
  if (Math.abs(Date.now() / 1000 - ts) > 300) {
    return jsonResponse({ error: 'Webhook timestamp outside tolerance' }, 400);
  }

  const rawText = new TextDecoder().decode(raw);
  const signedPayload = new TextEncoder().encode(`${parts.t}.${rawText}`);
  const valid = await verifyHmacSha256(env.STRIPE_WEBHOOK_SECRET, signedPayload, parts.v1);
  if (!valid) {
    console.error(JSON.stringify({ event: 'webhook_stripe_invalid_sig' }));
    return jsonResponse({ error: 'Invalid signature' }, 401);
  }
  const evt = JSON.parse(rawText);
  console.log(JSON.stringify({ event: 'webhook_stripe_ok', type: evt.type, id: evt.id }));
  return jsonResponse({ received: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const p = url.pathname;
    const pLower = p.toLowerCase();

    // Hard block any internal/config/source paths even if misconfigured
    if (
      BLOCKED_PATHS.includes(pLower) ||
      pLower.startsWith('/server/') ||
      pLower.startsWith('/promo-kit/') ||
      pLower.startsWith('/.git') ||
      pLower.startsWith('/.env')
    ) {
      return new Response('Not Found', { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
    }

    try {
      if (request.method === 'GET' && p === '/google547494f1432c10d8.html') {
        return new Response('google-site-verification: google547494f1432c10d8.html', {
          headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=600' },
        });
      }
      if (request.method === 'GET' && (p === '/api/ads/config' || p === '/ads.txt')) {
        const client = /^ca-pub-\d{16}$/.test(env.ADSENSE_CLIENT_ID || '') ? env.ADSENSE_CLIENT_ID : null;
        if (p === '/api/ads/config') return jsonResponse({ client });
        if (client) {
          return new Response(`google.com, ${client.slice(3)}, DIRECT, f08c47fec0942fa0\n`, {
            headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=600' },
          });
        }
      }
      if (p === '/api/paddle/config' && request.method === 'GET') {
        const config = getPaddleConfig(env);
        return jsonResponse(config
          ? { enabled: true, token: config.token, mode: config.mode, items: Object.keys(config.prices) }
          : { enabled: false });
      }
      if (request.method === 'POST' && (p === '/api/paddle/start' || p === '/api/paddle/verify')) {
        return await handlePaddleCheckout(request, env, p.endsWith('/verify'));
      }
      if (p === '/api/health' && request.method === 'GET') {
        return jsonResponse({ ok: true, service: 'pixel-beat-jump-worker' });
      }
      if (p === '/api/app-version' && request.method === 'GET') {
        const minAndroidVersionCode = Math.max(1, Math.floor(Number(env.MIN_ANDROID_VERSION_CODE) || 11));
        const latestAndroidVersionCode = Math.max(minAndroidVersionCode, Math.floor(Number(env.LATEST_ANDROID_VERSION_CODE) || 11));
        const minWebVersion = 0;
        const latestWebVersion = 0;
        return jsonResponse({
          ok: true,
          minAndroidVersionCode,
          latestAndroidVersionCode,
          minWebVersion,
          latestWebVersion,
          playStoreUrl: 'https://play.google.com/store/apps/details?id=com.jumpbeatarcade.pixelbeatjump',
        }, 200, appCorsHeaders(request));
      }
      if (request.method === 'OPTIONS' && (p === '/api/leaderboard' || p === '/api/analytics/event' || p === '/api/app-version' || p.startsWith('/api/room/') || p.startsWith('/api/account/'))) {
        const cors = (p.startsWith('/api/room/') || p.startsWith('/api/account/'))
          ? roomCorsHeaders(request, url.origin)
          : appCorsHeaders(request);
        if (!cors) return new Response(null, { status: 403 });
        return new Response(null, { status: 204, headers: { ...cors, 'cache-control': 'no-store' } });
      }
      if (p.startsWith('/api/room/')) {
        return await handleRoomWebSocket(request, url, env);
      }
      if (p.startsWith('/api/account/')) {
        return await handleAccountRequest(request, url, env);
      }
      if (p === '/api/verify-session' && request.method === 'GET') {
        return await handleVerifySession(url, env);
      }
      if (p === '/api/webhook/lemonsqueezy' && request.method === 'POST') {
        return await handleLemonSqueezyWebhook(request, env);
      }
      if (p === '/api/webhook/stripe' && request.method === 'POST') {
        return await handleStripeWebhook(request, env);
      }
      if (p === '/api/leaderboard' && (request.method === 'GET' || request.method === 'POST')) {
        return await handleLeaderboardRequest(request, url, env);
      }
      if (p === '/api/analytics/event' && request.method === 'POST') {
        return await handleAnalyticsEvent(request, url, env);
      }
      if (p === '/api/analytics/summary' && request.method === 'GET') {
        return await handleAnalyticsSummary(request, url, env);
      }
    } catch (err) {
      console.error(JSON.stringify({
        event: 'api_error',
        path: p,
        error: err instanceof Error ? err.message : String(err),
      }));
      return jsonResponse({ error: 'Internal server error' }, 500);
    }

    return env.ASSETS.fetch(request);
  },
};

// === Global Weekly Leaderboard & Funnel Analytics (SQLite Durable Objects) ===
const OFFICIAL_TRACK_IDS = new Set(['starlight-hop', 'neon-rush', 'venom-pulse', 'classic-bit', 'hyper-bounce']);
const ALLOWED_GRADES = new Set(['C', 'B', 'A', 'S', 'S+']);
const ALLOWED_SKINS = new Set(['skin-classic', 'skin-season', 'skin-cyber', 'skin-gold']);
const ALLOWED_ANALYTICS_EVENTS = new Set([
  'page_view', 'session_start', 'game_start', 'game_finish', 'shop_open', 'checkout_click',
  'purchase_complete', 'daily_claim', 'mp3_upload', 'mp_room_create', 'share_click', 'ad_reward',
  'fever_trigger', 'revive_used', 'mission_complete', 'daily_challenge_start',
  'track_preview_start', 'track_unlock', 'ghost_race_start', 'ghost_share', 'notif_opt_in',
]);

function isAllowedLeaderboardTrack(track) {
  if (OFFICIAL_TRACK_IDS.has(track)) return true;
  if (typeof track === 'string' && /^daily:\d{4}-\d{2}-\d{2}$/.test(track)) {
    const day = track.slice(6);
    return day === utcDayKey(0) || day === utcDayKey(1) || day === utcDayKey(-1);
  }
  return false;
}

function isoWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

function utcDayKey(offsetDays = 0) {
  const d = new Date(Date.now() - offsetDays * 86400000);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

async function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b) return false;
  const enc = new TextEncoder();
  const key = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(a));
  return crypto.subtle.verify('HMAC', key, sig, enc.encode(b));
}

export class LeaderboardDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS scores (
          player_key TEXT PRIMARY KEY,
          player_name TEXT NOT NULL,
          score INTEGER NOT NULL,
          lap INTEGER NOT NULL,
          acc INTEGER NOT NULL,
          grade TEXT NOT NULL,
          skin TEXT NOT NULL,
          updated_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_scores_rank ON scores (score DESC, updated_at ASC);
      `);
    });
  }

  async submitScore({ playerKey, playerName, score, lap, acc, grade, skin }) {
    const now = Date.now();
    const existing = this.ctx.storage.sql.exec(
      'SELECT score, updated_at FROM scores WHERE player_key = ?',
      playerKey
    ).toArray()[0];

    let bestScore = score;
    let isNewBest = false;
    let rateLimited = false;

    if (existing && now - Number(existing.updated_at) < 5000) {
      bestScore = Math.max(Number(existing.score), score);
      rateLimited = true;
    } else if (!existing || score > Number(existing.score)) {
      this.ctx.storage.sql.exec(
        `INSERT INTO scores (player_key, player_name, score, lap, acc, grade, skin, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(player_key) DO UPDATE SET
           player_name = excluded.player_name,
           score = excluded.score,
           lap = excluded.lap,
           acc = excluded.acc,
           grade = excluded.grade,
           skin = excluded.skin,
           updated_at = excluded.updated_at`,
        playerKey, playerName, score, lap, acc, grade, skin, now
      );
      bestScore = score;
      isNewBest = true;
    } else {
      bestScore = Number(existing.score);
      this.ctx.storage.sql.exec(
        'UPDATE scores SET player_name = ?, skin = ?, updated_at = ? WHERE player_key = ?',
        playerName, skin, now, playerKey
      );
    }

    const rankRow = this.ctx.storage.sql.exec(
      'SELECT COUNT(*) + 1 AS rank FROM scores WHERE score > ?',
      bestScore
    ).one();
    const totalRow = this.ctx.storage.sql.exec(
      'SELECT COUNT(*) AS cnt FROM scores'
    ).one();
    const rivalRow = this.ctx.storage.sql.exec(
      'SELECT player_name AS name, score FROM scores WHERE score > ? ORDER BY score ASC, updated_at ASC LIMIT 1',
      bestScore
    ).toArray()[0];
    const rank = Number(rankRow.rank) || 1;
    return {
      ok: true,
      rank,
      bestScore,
      isNewBest,
      rateLimited,
      totalPlayers: Number(totalRow.cnt) || 1,
      nextRival: rivalRow
        ? { name: String(rivalRow.name), score: Number(rivalRow.score), rank: Math.max(1, rank - 1) }
        : null,
    };
  }

  async getTop(limit = 20, viewerKey = '') {
    const cleanLimit = Math.max(1, Math.min(20, Math.floor(Number(limit) || 20)));
    const rows = this.ctx.storage.sql.exec(
      'SELECT player_key, player_name AS name, score, lap, acc, grade, skin, updated_at AS updatedAt FROM scores ORDER BY score DESC, updated_at ASC LIMIT ?',
      cleanLimit
    ).toArray();
    return rows.map((r, i) => ({
      rank: i + 1,
      name: r.name,
      score: Number(r.score),
      lap: Number(r.lap),
      acc: Number(r.acc),
      grade: r.grade,
      skin: r.skin,
      updatedAt: Number(r.updatedAt),
      isMe: Boolean(viewerKey && String(r.player_key) === viewerKey),
    }));
  }
}

export class AnalyticsDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS events (
          event_name TEXT NOT NULL,
          label TEXT NOT NULL,
          count INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (event_name, label)
        );
        CREATE TABLE IF NOT EXISTS cohorts (
          uid TEXT PRIMARY KEY,
          first_day TEXT NOT NULL,
          last_day TEXT NOT NULL,
          runs INTEGER NOT NULL DEFAULT 0,
          seen_d1 INTEGER NOT NULL DEFAULT 0,
          seen_d7 INTEGER NOT NULL DEFAULT 0
        );
      `);
    });
  }

  async track(eventName, label = '') {
    this.ctx.storage.sql.exec(
      `INSERT INTO events (event_name, label, count) VALUES (?, ?, 1)
       ON CONFLICT(event_name, label) DO UPDATE SET count = count + 1`,
      eventName, label
    );
  }

  async trackCohort(uid, day, isRun = false, cohortDays = 0) {
    const row = this.ctx.storage.sql.exec(
      'SELECT first_day, runs, seen_d1, seen_d7 FROM cohorts WHERE uid = ?',
      uid
    ).toArray()[0];
    if (!row) {
      const d1 = cohortDays >= 1 ? 1 : 0;
      const d7 = cohortDays >= 7 ? 1 : 0;
      this.ctx.storage.sql.exec(
        'INSERT INTO cohorts (uid, first_day, last_day, runs, seen_d1, seen_d7) VALUES (?, ?, ?, ?, ?, ?)',
        uid, day, day, isRun ? 1 : 0, d1, d7
      );
      return;
    }
    const diffDays = Math.max(
      Math.floor(Number(cohortDays) || 0),
      Math.max(0, Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${row.first_day}T00:00:00Z`)) / 86400000))
    );
    const nextD1 = row.seen_d1 || diffDays >= 1 ? 1 : 0;
    const nextD7 = row.seen_d7 || diffDays >= 7 ? 1 : 0;
    const nextRuns = (Number(row.runs) || 0) + (isRun ? 1 : 0);
    this.ctx.storage.sql.exec(
      'UPDATE cohorts SET last_day = ?, runs = ?, seen_d1 = ?, seen_d7 = ? WHERE uid = ?',
      day, nextRuns, nextD1, nextD7, uid
    );
  }

  async retentionSummary() {
    const row = this.ctx.storage.sql.exec(
      'SELECT COUNT(*) AS total, COALESCE(SUM(seen_d1), 0) AS d1, COALESCE(SUM(seen_d7), 0) AS d7, COALESCE(SUM(runs), 0) AS runs FROM cohorts'
    ).one();
    const totalUsers = Number(row.total) || 0;
    const d1Users = Number(row.d1) || 0;
    const d7Users = Number(row.d7) || 0;
    const totalRuns = Number(row.runs) || 0;
    return {
      totalUsers,
      d1Users,
      d1RetentionPct: totalUsers > 0 ? Math.round((d1Users / totalUsers) * 100) : 0,
      d7Users,
      d7RetentionPct: totalUsers > 0 ? Math.round((d7Users / totalUsers) * 100) : 0,
      totalRuns,
      avgRunsPerUser: totalUsers > 0 ? Number((totalRuns / totalUsers).toFixed(2)) : 0,
    };
  }

  async summary() {
    const rows = this.ctx.storage.sql.exec(
      'SELECT event_name, label, count FROM events ORDER BY count DESC LIMIT 100'
    ).toArray();
    const totals = {};
    for (const r of rows) {
      totals[r.event_name] = (totals[r.event_name] || 0) + Number(r.count);
    }
    return { totals, breakdown: rows };
  }
}

async function handleLeaderboardRequest(request, url, env) {
  const cors = appCorsHeaders(request);
  if (!env.LEADERBOARD) {
    return jsonResponse({ error: 'Leaderboard binding unavailable' }, 503, cors);
  }
  const week = isoWeekKey();

  if (request.method === 'GET') {
    const track = String(url.searchParams.get('track') || 'starlight-hop').trim();
    if (!isAllowedLeaderboardTrack(track)) {
      return jsonResponse({ error: 'Unknown track' }, 400, cors);
    }
    const rawViewerKey = String(url.searchParams.get('playerKey') || '').trim();
    const viewerKey = /^[a-zA-Z0-9_:-]{4,48}$/.test(rawViewerKey) ? rawViewerKey : '';
    const isDaily = track.startsWith('daily:');
    const period = isDaily ? track.slice(6) : week;
    const stub = env.LEADERBOARD.getByName(isDaily ? track : `${track}:${week}`);
    const entries = await stub.getTop(20, viewerKey);
    return jsonResponse({ ok: true, trackId: track, week: period, period, entries }, 200, cors);
  }

  const origin = request.headers.get('origin') || '';
  if (origin !== url.origin && !ALLOWED_APP_ORIGINS.has(origin)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }
  const bytes = await readBoundedBytes(request, 1024);
  if (!bytes) return jsonResponse({ error: 'Payload too large' }, 413, cors);

  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400, cors);
  }

  const trackId = String(body && body.trackId || '').trim();
  const isAuto = Boolean(body && body.auto === true);
  const score = Math.floor(Number(body && body.score));
  const lap = Math.floor(Number(body && body.lap) || 1);
  const acc = Math.floor(Number(body && body.acc) || 0);
  const grade = String(body && body.grade || 'C').trim();
  const skin = ALLOWED_SKINS.has(body && body.skin) ? body.skin : 'skin-classic';
  const playerKey = String(body && body.playerKey || '').trim();
  const playerName = String(body && body.playerName || '')
    .replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]/g, '')
    .trim()
    .slice(0, 16);

  if (
    !isAllowedLeaderboardTrack(trackId) ||
    isAuto ||
    !Number.isFinite(score) || score < 1 || score > 5000000 ||
    !Number.isFinite(lap) || lap < 1 || lap > 50 ||
    score > lap * 300000 ||
    !Number.isFinite(acc) || acc < 0 || acc > 100 ||
    !ALLOWED_GRADES.has(grade) ||
    !/^[a-zA-Z0-9_:-]{4,48}$/.test(playerKey) ||
    playerName.length < 2
  ) {
    return jsonResponse({ error: 'Invalid leaderboard entry' }, 400, cors);
  }

  const isDaily = trackId.startsWith('daily:');
  const period = isDaily ? trackId.slice(6) : week;
  const stub = env.LEADERBOARD.getByName(isDaily ? trackId : `${trackId}:${week}`);
  const result = await stub.submitScore({ playerKey, playerName, score, lap, acc, grade, skin });
  return jsonResponse({ trackId, week: period, period, ...result }, 200, cors);
}

async function handleAnalyticsEvent(request, url, env) {
  const cors = appCorsHeaders(request);
  const origin = request.headers.get('origin') || '';
  if (origin !== url.origin && !ALLOWED_APP_ORIGINS.has(origin)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }
  const bytes = await readBoundedBytes(request, 512);
  if (!bytes) return jsonResponse({ error: 'Payload too large' }, 413, cors);

  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return jsonResponse({ error: 'Invalid JSON' }, 400, cors);
  }

  const type = String(body && body.event || '').trim();
  if (!ALLOWED_ANALYTICS_EVENTS.has(type)) {
    return jsonResponse({ error: 'Unknown event' }, 400, cors);
  }
  const label = String(body && body.label || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 32);
  const rawUid = String(body && body.uid || '').trim();
  const uid = /^[0-9a-f]{12,48}$/i.test(rawUid) ? rawUid.toLowerCase() : '';
  const cohortDays = Math.max(0, Math.min(3650, Math.floor(Number(body && body.cohortDays) || 0)));
  const day = utcDayKey(0);

  console.log(JSON.stringify({ event: 'analytics', type, label, day }));
  if (env.ANALYTICS) {
    try {
      await env.ANALYTICS.getByName(`day:${day}`).track(type, label);
      if (uid) {
        await env.ANALYTICS.getByName('cohorts:global').trackCohort(uid, day, type === 'game_finish', cohortDays);
      }
    } catch {
      // Never block user experience if analytics write hits quota
    }
  }
  return jsonResponse({ ok: true }, 200, cors);
}

async function handleAnalyticsSummary(request, url, env) {
  if (!env.ANALYTICS_ADMIN_KEY) {
    return new Response('Not Found', { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
  }
  const auth = request.headers.get('authorization') || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  const valid = await constantTimeEqual(token, String(env.ANALYTICS_ADMIN_KEY));
  if (!valid) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }
  if (!env.ANALYTICS) {
    return jsonResponse({ error: 'Analytics binding unavailable' }, 503);
  }
  const count = Math.max(1, Math.min(14, Math.floor(Number(url.searchParams.get('days')) || 7)));
  const days = await Promise.all(
    Array.from({ length: count }, async (_, idx) => {
      const day = utcDayKey(idx);
      const data = await env.ANALYTICS.getByName(`day:${day}`).summary();
      return { day, ...data };
    })
  );
  const retention = await env.ANALYTICS.getByName('cohorts:global').retentionSummary();
  return jsonResponse({ ok: true, retention, days });
}

// === Realtime WebSocket Multiplayer Rooms (SQLite + Hibernatable Durable Objects) ===
const ALLOWED_ROOM_ORIGINS = new Set([
  'https://play.biblox.com.tr',
  'https://app.play.biblox.com.tr',
  'https://pixel-beat-jump.jumpbeatarcade.workers.dev',
]);
const ALLOWED_ROOM_MEMBERS = new Set(['NOVA', 'LUNA', 'KAI', 'ZARA']);

function isAllowedRoomOrigin(origin, urlOrigin) {
  if (!origin) return false;
  if (origin === urlOrigin || ALLOWED_ROOM_ORIGINS.has(origin)) return true;
  return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function roomCorsHeaders(request, urlOrigin) {
  const origin = request.headers.get('origin') || '';
  if (!isAllowedRoomOrigin(origin, urlOrigin)) return null;
  return {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'Content-Type, Authorization',
    vary: 'Origin',
  };
}

async function handleRoomWebSocket(request, url, env) {
  const rest = url.pathname.slice('/api/room/'.length).trim();
  const isRpc = rest.toLowerCase().endsWith('/rpc') && request.method === 'POST';
  const code = (isRpc ? rest.slice(0, -4) : rest).trim().toUpperCase();
  if (!/^[A-Z0-9]{4,8}$/.test(code)) {
    return jsonResponse({ error: 'Invalid room code' }, 400);
  }
  const origin = request.headers.get('origin') || '';
  if (!isAllowedRoomOrigin(origin, url.origin)) {
    return jsonResponse({ error: 'Invalid origin' }, 403);
  }
  if (!env.ROOMS) {
    return jsonResponse({ error: 'Room backend unavailable' }, 503);
  }
  const stub = env.ROOMS.getByName(code);
  if (isRpc) {
    const cors = roomCorsHeaders(request, url.origin);
    const bytes = await readBoundedBytes(request, 2048);
    if (!bytes) return jsonResponse({ error: 'Payload too large' }, 413, cors);
    let body;
    try {
      body = JSON.parse(new TextDecoder().decode(bytes));
    } catch {
      return jsonResponse({ error: 'Invalid JSON' }, 400, cors);
    }
    const res = await stub.handleRpc(code, body);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if ((request.headers.get('upgrade') || '').toLowerCase() !== 'websocket') {
    return jsonResponse({ error: 'Expected WebSocket upgrade' }, 426);
  }
  return stub.fetch(request);
}

function sanitizeRoomName(raw) {
  return String(raw || 'OYUNCU')
    .replace(/[<>&"'`\\]/g, '')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .trim()
    .slice(0, 14) || 'OYUNCU';
}

function sanitizeRoomMember(raw) {
  return ALLOWED_ROOM_MEMBERS.has(raw) ? raw : 'NOVA';
}

function sanitizeRoomSkin(raw) {
  return ALLOWED_SKINS.has(raw) ? raw : 'skin-classic';
}

function sanitizeRoomTrack(raw) {
  const t = String(raw || '').trim();
  return OFFICIAL_TRACK_IDS.has(t) ? t : 'starlight-hop';
}

function clampRoomNum(v, min, max, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
}

function sanitizeRoomLiveState(st) {
  if (!st || typeof st !== 'object') return null;
  return {
    x: clampRoomNum(st.x, 40, 600, 224),
    y: clampRoomNum(st.y, 40, 340, 234),
    grounded: Boolean(st.grounded),
    member: sanitizeRoomMember(st.member),
    skin: sanitizeRoomSkin(st.skin),
    score: Math.floor(clampRoomNum(st.score, 0, 99999999, 0)),
    gold: Math.floor(clampRoomNum(st.gold, 0, 999999, 0)),
    lap: Math.floor(clampRoomNum(st.lap, 1, 999, 1)),
    hype: Math.round(clampRoomNum(st.hype, 0, 100, 100)),
    alive: Boolean(st.alive),
    name: sanitizeRoomName(st.name),
    bossDmg: Math.floor(clampRoomNum(st.bossDmg, 0, 99999, 0)),
  };
}

export class RoomDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.bossDmgMap = new Map();
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS room_meta (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS room_players (
          client_id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          member TEXT NOT NULL,
          skin TEXT NOT NULL,
          is_host INTEGER NOT NULL DEFAULT 0,
          alive INTEGER NOT NULL DEFAULT 1,
          x REAL NOT NULL DEFAULT 224,
          y REAL NOT NULL DEFAULT 234,
          grounded INTEGER NOT NULL DEFAULT 1,
          score INTEGER NOT NULL DEFAULT 0,
          gold INTEGER NOT NULL DEFAULT 0,
          lap INTEGER NOT NULL DEFAULT 1,
          hype INTEGER NOT NULL DEFAULT 100,
          connected INTEGER NOT NULL DEFAULT 1,
          disconnected_at INTEGER NOT NULL DEFAULT 0,
          joined_at INTEGER NOT NULL
        );
      `);
    });
  }

  _getMeta(key, fallback = '') {
    const row = this.ctx.storage.sql.exec('SELECT value FROM room_meta WHERE key = ?', key).toArray()[0];
    return row ? String(row.value) : fallback;
  }

  _setMeta(key, value) {
    this.ctx.storage.sql.exec(
      'INSERT INTO room_meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      key, String(value)
    );
  }

  _getCoopBossDmg() {
    let total = 0;
    for (const v of this.bossDmgMap.values()) total += Math.max(0, Number(v) || 0);
    return Math.min(999999, total);
  }

  _getPlayersList() {
    const rows = this.ctx.storage.sql.exec(
      'SELECT client_id, name, member, skin, is_host, alive, x, y, grounded, score, gold, lap, hype, connected FROM room_players ORDER BY joined_at ASC'
    ).toArray();
    return rows.map((r) => ({
      id: r.client_id,
      name: r.name,
      member: r.member,
      skin: r.skin,
      isHost: Boolean(r.is_host),
      alive: Boolean(r.alive),
      x: Number(r.x),
      y: Number(r.y),
      grounded: Boolean(r.grounded),
      score: Number(r.score),
      gold: Number(r.gold),
      lap: Number(r.lap),
      hype: Number(r.hype),
      bossDmg: Math.max(0, Math.floor(Number(this.bossDmgMap.get(r.client_id)) || 0)),
      connected: Boolean(r.connected),
    }));
  }

  _ensureHostAssigned() {
    const hasHost = this.ctx.storage.sql.exec('SELECT client_id FROM room_players WHERE is_host = 1').toArray()[0];
    if (hasHost) return String(hasHost.client_id);
    const next = this.ctx.storage.sql.exec(
      'SELECT client_id FROM room_players ORDER BY connected DESC, joined_at ASC LIMIT 1'
    ).toArray()[0];
    if (!next) {
      this.ctx.storage.sql.exec("DELETE FROM room_meta WHERE key = 'hostClientId'");
      return '';
    }
    const nextId = String(next.client_id);
    this.ctx.storage.sql.exec('UPDATE room_players SET is_host = CASE WHEN client_id = ? THEN 1 ELSE 0 END', nextId);
    this._setMeta('hostClientId', nextId);
    return nextId;
  }

  _pruneStale(now = Date.now()) {
    const stale = this.ctx.storage.sql.exec(
      'SELECT client_id FROM room_players WHERE connected = 0 AND disconnected_at > 0 AND (? - disconnected_at) >= 45000',
      now
    ).toArray();
    if (stale.length === 0) return false;
    for (const row of stale) this.bossDmgMap.delete(String(row.client_id));
    this.ctx.storage.sql.exec(
      'DELETE FROM room_players WHERE connected = 0 AND disconnected_at > 0 AND (? - disconnected_at) >= 45000',
      now
    );
    this._ensureHostAssigned();
    return true;
  }

  _broadcast(payload, excludeSocket = null) {
    const json = JSON.stringify(payload);
    for (const sock of this.ctx.getWebSockets()) {
      if (excludeSocket && sock === excludeSocket) continue;
      const att = sock.deserializeAttachment();
      if (!att || att.rejected) continue;
      try {
        sock.send(json);
      } catch {
        // Ignore dead sockets; webSocketClose handles cleanup
      }
    }
  }

  _broadcastLobby() {
    this._broadcast({
      type: 'lobby',
      trackId: this._getMeta('selectedTrackId', 'starlight-hop'),
      players: this._getPlayersList(),
    });
  }

  async _scheduleCleanupAlarmIfNeeded() {
    const hasDisconnected = this.ctx.storage.sql.exec('SELECT 1 FROM room_players WHERE connected = 0 LIMIT 1').toArray().length > 0;
    const total = this.ctx.storage.sql.exec('SELECT COUNT(*) AS cnt FROM room_players').one();
    if (hasDisconnected) {
      await this.ctx.storage.setAlarm(Date.now() + 46000);
    } else if (Number(total.cnt) === 0) {
      await this.ctx.storage.setAlarm(Date.now() + 900000);
    }
  }

  async fetch(request) {
    if ((request.headers.get('upgrade') || '').toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket', { status: 426 });
    }
    const url = new URL(request.url);
    const roomCode = url.pathname.slice('/api/room/'.length).trim().toUpperCase().slice(0, 8);
    const rawCid = String(url.searchParams.get('clientId') || '').trim();
    const clientId = /^[a-zA-Z0-9_-]{6,48}$/.test(rawCid)
      ? rawCid
      : `c_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;
    const role = url.searchParams.get('role') === 'create' ? 'create' : 'join';
    const name = sanitizeRoomName(url.searchParams.get('name'));
    const member = sanitizeRoomMember(url.searchParams.get('member'));
    const skin = sanitizeRoomSkin(url.searchParams.get('skin'));

    const now = Date.now();
    this._pruneStale(now);

    const existingRows = this._getPlayersList();
    const pair = new WebSocketPair();
    const client = pair[0];
    const server = pair[1];
    this.ctx.acceptWebSocket(server);

    if (role === 'join' && existingRows.length === 0) {
      server.serializeAttachment({ clientId: '', rejected: true });
      try {
        server.send(JSON.stringify({
          type: 'error',
          code: 'not_found',
          message: 'Oda bulunamadı veya süresi doldu. Yeni oda kurabilirsin.',
        }));
      } catch {}
      server.close(4004, 'Room not found');
      return new Response(null, { status: 101, webSocket: client });
    }

    const alreadyInRoom = existingRows.some((p) => p.id === clientId);
    if (!alreadyInRoom && existingRows.length >= 4) {
      server.serializeAttachment({ clientId: '', rejected: true });
      try {
        server.send(JSON.stringify({
          type: 'error',
          code: 'full',
          message: 'Bu oda dolu (en fazla 4 oyuncu).',
        }));
      } catch {}
      server.close(4003, 'Room full');
      return new Response(null, { status: 101, webSocket: client });
    }

    // Replace any stale open socket for the same clientId before serializing new attachment
    for (const sock of this.ctx.getWebSockets()) {
      if (sock === server) continue;
      const att = sock.deserializeAttachment();
      if (att && att.clientId === clientId) {
        sock.serializeAttachment({ clientId: '', rejected: true });
        try { sock.close(1000, 'replaced'); } catch {}
      }
    }

    server.serializeAttachment({ clientId, rejected: false });

    if (existingRows.length === 0) {
      this._setMeta('roomCode', roomCode);
      this._setMeta('createdAt', now);
      this._setMeta('selectedTrackId', 'starlight-hop');
      this._setMeta('hostClientId', clientId);
    }

    const currentHostId = this._getMeta('hostClientId', '');
    const isHost = existingRows.length === 0 || currentHostId === clientId || (role === 'create' && !currentHostId);

    this.ctx.storage.sql.exec(
      `INSERT INTO room_players (client_id, name, member, skin, is_host, alive, x, y, grounded, score, gold, lap, hype, connected, disconnected_at, joined_at)
       VALUES (?, ?, ?, ?, ?, 1, 224, 234, 1, 0, 0, 1, 100, 1, 0, ?)
       ON CONFLICT(client_id) DO UPDATE SET
         name = excluded.name,
         member = excluded.member,
         skin = excluded.skin,
         is_host = CASE WHEN room_players.is_host = 1 OR excluded.is_host = 1 THEN 1 ELSE 0 END,
         connected = 1,
         disconnected_at = 0`,
      clientId, name, member, skin, isHost ? 1 : 0, now
    );
    const activeHostId = this._ensureHostAssigned();
    const trackId = this._getMeta('selectedTrackId', 'starlight-hop');
    const players = this._getPlayersList();

    try {
      server.send(JSON.stringify({
        type: 'welcome',
        clientId,
        roomCode: this._getMeta('roomCode', roomCode),
        role: activeHostId === clientId ? 'host' : 'guest',
        trackId,
        players,
        matchSeq: Number(this._getMeta('matchSeq', '0')) || 0,
        matchStartAt: Number(this._getMeta('matchStartAt', '0')) || 0,
        serverNow: now,
      }));
    } catch {}

    this._broadcast({ type: 'lobby', trackId, players }, server);
    await this._scheduleCleanupAlarmIfNeeded();

    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, raw) {
    const att = ws.deserializeAttachment();
    if (!att || att.rejected || !att.clientId) return;
    const clientId = att.clientId;

    const str = typeof raw === 'string' ? raw : new TextDecoder().decode(raw);
    if (str.length > 2048) return;

    let msg;
    try {
      msg = JSON.parse(str);
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'ping') {
      try {
        ws.send(JSON.stringify({ type: 'pong', clientTs: Number(msg.t) || 0, serverNow: Date.now() }));
      } catch {}
      return;
    }

    if (msg.type === 'profile') {
      const p = msg.profile && typeof msg.profile === 'object' ? msg.profile : msg;
      this.ctx.storage.sql.exec(
        'UPDATE room_players SET name = ?, member = ?, skin = ?, connected = 1, disconnected_at = 0 WHERE client_id = ?',
        sanitizeRoomName(p.name), sanitizeRoomMember(p.member), sanitizeRoomSkin(p.skin), clientId
      );
      this._broadcastLobby();
      return;
    }

    const row = this.ctx.storage.sql.exec('SELECT is_host FROM room_players WHERE client_id = ?', clientId).toArray()[0];
    const isHost = Boolean(row && row.is_host);

    if (msg.type === 'track' && isHost) {
      this._setMeta('selectedTrackId', sanitizeRoomTrack(msg.trackId));
      this._broadcastLobby();
      return;
    }

    if (msg.type === 'start' && isHost) {
      const trackId = sanitizeRoomTrack(msg.trackId || this._getMeta('selectedTrackId', 'starlight-hop'));
      this._setMeta('selectedTrackId', trackId);
      this.bossDmgMap.clear();
      this.ctx.storage.sql.exec(
        'UPDATE room_players SET alive = 1, score = 0, gold = 0, lap = 1, hype = 100, x = 224, y = 234, grounded = 1'
      );
      const serverNow = Date.now();
      const startAt = serverNow + 2400;
      const matchSeq = (Number(this._getMeta('matchSeq', '0')) || 0) + 1;
      this._setMeta('matchSeq', String(matchSeq));
      this._setMeta('matchStartAt', String(startAt));
      this._broadcast({
        type: 'start',
        trackId,
        startAt,
        serverNow,
        matchSeq,
      });
      return;
    }

    if (msg.type === 'state') {
      const clean = sanitizeRoomLiveState(msg.state);
      if (!clean) return;
      const prevDmg = this.bossDmgMap.get(clientId) || 0;
      if (clean.bossDmg >= prevDmg) this.bossDmgMap.set(clientId, clean.bossDmg);
      else if (clean.bossDmg === 0) this.bossDmgMap.set(clientId, 0);
      this.ctx.storage.sql.exec(
        `UPDATE room_players
         SET x = ?, y = ?, grounded = ?, member = ?, skin = ?, score = ?, gold = ?, lap = ?, hype = ?, alive = ?, name = ?, connected = 1, disconnected_at = 0
         WHERE client_id = ?`,
        clean.x, clean.y, clean.grounded ? 1 : 0, clean.member, clean.skin,
        clean.score, clean.gold, clean.lap, clean.hype, clean.alive ? 1 : 0, clean.name, clientId
      );
      this._broadcast({ type: 'peer_state', id: clientId, state: clean, coopBossDmg: this._getCoopBossDmg() }, ws);
      return;
    }

    if (msg.type === 'leave') {
      ws.serializeAttachment({ clientId: '', rejected: true });
      this.bossDmgMap.delete(clientId);
      this.ctx.storage.sql.exec('DELETE FROM room_players WHERE client_id = ?', clientId);
      this._ensureHostAssigned();
      this._broadcastLobby();
      try { ws.close(1000, 'left'); } catch {}
      await this._scheduleCleanupAlarmIfNeeded();
    }
  }

  async webSocketClose(ws) {
    const att = ws.deserializeAttachment();
    if (!att || att.rejected || !att.clientId) return;
    const clientId = att.clientId;

    // If a newer socket already replaced this clientId, leave connected=1 intact
    for (const sock of this.ctx.getWebSockets()) {
      if (sock === ws) continue;
      const other = sock.deserializeAttachment();
      if (other && other.clientId === clientId && !other.rejected) return;
    }

    this.ctx.storage.sql.exec(
      'UPDATE room_players SET connected = 0, disconnected_at = ? WHERE client_id = ?',
      Date.now(), clientId
    );
    await this._scheduleCleanupAlarmIfNeeded();
  }

  async webSocketError(ws) {
    await this.webSocketClose(ws);
  }

  _roomSnapshot(roomCode, clientId, now = Date.now()) {
    const hostId = this._ensureHostAssigned();
    return {
      ok: true,
      clientId,
      roomCode: this._getMeta('roomCode', roomCode),
      role: hostId === clientId ? 'host' : 'guest',
      trackId: this._getMeta('selectedTrackId', 'starlight-hop'),
      players: this._getPlayersList(),
      coopBossDmg: this._getCoopBossDmg(),
      matchSeq: Number(this._getMeta('matchSeq', '0')) || 0,
      matchStartAt: Number(this._getMeta('matchStartAt', '0')) || 0,
      serverNow: now,
    };
  }

  async handleRpc(roomCode, body) {
    if (!body || typeof body !== 'object') {
      return { status: 400, body: { ok: false, error: 'Invalid request' } };
    }
    const action = String(body.action || '').trim();
    const rawCid = String(body.clientId || '').trim();
    const clientId = /^[a-zA-Z0-9_-]{6,48}$/.test(rawCid)
      ? rawCid
      : `c_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;

    const now = Date.now();
    this._pruneStale(now);

    if (action === 'create' || action === 'join') {
      const existingRows = this._getPlayersList();
      if (action === 'join' && existingRows.length === 0) {
        return {
          status: 404,
          body: { ok: false, code: 'not_found', message: 'Oda bulunamadı veya süresi doldu. Yeni oda kurabilirsin.' },
        };
      }
      const alreadyInRoom = existingRows.some((p) => p.id === clientId);
      if (!alreadyInRoom && existingRows.length >= 4) {
        return {
          status: 409,
          body: { ok: false, code: 'full', message: 'Bu oda dolu (en fazla 4 oyuncu).' },
        };
      }
      if (existingRows.length === 0) {
        this._setMeta('roomCode', roomCode);
        this._setMeta('createdAt', String(now));
        this._setMeta('selectedTrackId', 'starlight-hop');
        this._setMeta('matchSeq', '0');
        this._setMeta('matchStartAt', '0');
        this._setMeta('hostClientId', clientId);
      }
      const currentHostId = this._getMeta('hostClientId', '');
      const isHost = existingRows.length === 0 || currentHostId === clientId || (action === 'create' && !currentHostId);
      this.ctx.storage.sql.exec(
        `INSERT INTO room_players (client_id, name, member, skin, is_host, alive, x, y, grounded, score, gold, lap, hype, connected, disconnected_at, joined_at)
         VALUES (?, ?, ?, ?, ?, 1, 224, 234, 1, 0, 0, 1, 100, 0, ?, ?)
         ON CONFLICT(client_id) DO UPDATE SET
           name = excluded.name,
           member = excluded.member,
           skin = excluded.skin,
           is_host = CASE WHEN room_players.is_host = 1 OR excluded.is_host = 1 THEN 1 ELSE 0 END,
           disconnected_at = excluded.disconnected_at`,
        clientId, sanitizeRoomName(body.name), sanitizeRoomMember(body.member), sanitizeRoomSkin(body.skin),
        isHost ? 1 : 0, now, now
      );
      this._ensureHostAssigned();
      this._broadcastLobby();
      await this._scheduleCleanupAlarmIfNeeded();
      return { status: 200, body: this._roomSnapshot(roomCode, clientId, now) };
    }

    if (action === 'leave') {
      this.bossDmgMap.delete(clientId);
      this.ctx.storage.sql.exec('DELETE FROM room_players WHERE client_id = ?', clientId);
      this._ensureHostAssigned();
      this._broadcastLobby();
      await this._scheduleCleanupAlarmIfNeeded();
      return { status: 200, body: { ok: true } };
    }

    const row = this.ctx.storage.sql.exec('SELECT is_host FROM room_players WHERE client_id = ?', clientId).toArray()[0];
    if (!row) {
      return { status: 404, body: { ok: false, code: 'not_found', message: 'Oda bağlantısı sona erdi.' } };
    }
    const isHost = Boolean(row.is_host);

    if (action === 'profile') {
      const p = body.profile && typeof body.profile === 'object' ? body.profile : body;
      this.ctx.storage.sql.exec(
        'UPDATE room_players SET name = ?, member = ?, skin = ?, disconnected_at = ? WHERE client_id = ?',
        sanitizeRoomName(p.name), sanitizeRoomMember(p.member), sanitizeRoomSkin(p.skin), now, clientId
      );
      this._broadcastLobby();
      await this._scheduleCleanupAlarmIfNeeded();
      return { status: 200, body: this._roomSnapshot(roomCode, clientId, now) };
    }

    if (action === 'track') {
      if (isHost) {
        this._setMeta('selectedTrackId', sanitizeRoomTrack(body.trackId));
        this._broadcastLobby();
      }
      return { status: 200, body: this._roomSnapshot(roomCode, clientId, now) };
    }

    if (action === 'start') {
      if (!isHost) {
        return { status: 403, body: { ok: false, error: 'Only host can start' } };
      }
      const trackId = sanitizeRoomTrack(body.trackId || this._getMeta('selectedTrackId', 'starlight-hop'));
      this._setMeta('selectedTrackId', trackId);
      this.bossDmgMap.clear();
      this.ctx.storage.sql.exec(
        'UPDATE room_players SET alive = 1, score = 0, gold = 0, lap = 1, hype = 100, x = 224, y = 234, grounded = 1'
      );
      const startAt = now + 2400;
      const matchSeq = (Number(this._getMeta('matchSeq', '0')) || 0) + 1;
      this._setMeta('matchSeq', String(matchSeq));
      this._setMeta('matchStartAt', String(startAt));
      this._broadcast({
        type: 'start',
        trackId,
        startAt,
        serverNow: now,
        matchSeq,
      });
      return {
        status: 200,
        body: { ...this._roomSnapshot(roomCode, clientId, now), trackId, startAt, serverNow: now, matchSeq },
      };
    }

    if (action === 'sync') {
      if (body.state) {
        const clean = sanitizeRoomLiveState(body.state);
        if (clean) {
          const prevDmg = this.bossDmgMap.get(clientId) || 0;
          if (clean.bossDmg >= prevDmg) this.bossDmgMap.set(clientId, clean.bossDmg);
          else if (clean.bossDmg === 0) this.bossDmgMap.set(clientId, 0);
          this.ctx.storage.sql.exec(
            `UPDATE room_players
             SET x = ?, y = ?, grounded = ?, member = ?, skin = ?, score = ?, gold = ?, lap = ?, hype = ?, alive = ?, name = ?, disconnected_at = ?
             WHERE client_id = ?`,
            clean.x, clean.y, clean.grounded ? 1 : 0, clean.member, clean.skin,
            clean.score, clean.gold, clean.lap, clean.hype, clean.alive ? 1 : 0, clean.name, now, clientId
          );
          this._broadcast({ type: 'peer_state', id: clientId, state: clean, coopBossDmg: this._getCoopBossDmg() });
        }
      } else {
        this.ctx.storage.sql.exec('UPDATE room_players SET disconnected_at = ? WHERE client_id = ?', now, clientId);
      }
      await this._scheduleCleanupAlarmIfNeeded();
      return { status: 200, body: this._roomSnapshot(roomCode, clientId, now) };
    }

    return { status: 400, body: { ok: false, error: 'Unknown action' } };
  }

  async alarm() {
    const now = Date.now();
    const changed = this._pruneStale(now);
    const total = Number(this.ctx.storage.sql.exec('SELECT COUNT(*) AS cnt FROM room_players').one().cnt);
    if (total === 0) {
      this.ctx.storage.sql.exec('DELETE FROM room_meta');
      return;
    }
    if (changed) this._broadcastLobby();
    await this._scheduleCleanupAlarmIfNeeded();
  }
}

// === Global Cloud Player Accounts (PBKDF2-SHA256 + Bearer Sessions + SQLite Durable Object) ===
const ALLOWED_COSMETIC_IDS = new Set([
  'skin-classic', 'skin-season', 'skin-cyber', 'skin-gold',
  'stage-classic', 'stage-istanbul', 'stage-miami', 'stage-cairo', 'stage-tokyo', 'stage-custom',
]);
const ACCOUNT_SESSION_TTL_MS = 90 * 86400 * 1000;

function normalizeAccountUsername(raw) {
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

function bytesToHex(bytes) {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

function randomHex(byteLen = 16) {
  const buf = new Uint8Array(byteLen);
  crypto.getRandomValues(buf);
  return bytesToHex(buf);
}

async function sha256Hex(str) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(str || '')));
  return bytesToHex(digest);
}

async function pbkdf2HashHex(pin, saltHex) {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(String(pin || '')),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: new TextEncoder().encode(String(saltHex || '')),
      iterations: 100000,
    },
    key,
    256
  );
  return bytesToHex(bits);
}

function sanitizeCloudAccountData(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const unlocked = Array.from(new Set(
    ['starlight-hop', ...(Array.isArray(src.unlocked) ? src.unlocked : [])]
      .filter((id) => typeof id === 'string' && OFFICIAL_TRACK_IDS.has(id))
  ));
  const unlockedCosmetics = Array.from(new Set(
    ['skin-classic', 'stage-classic', ...(Array.isArray(src.unlockedCosmetics) ? src.unlockedCosmetics : [])]
      .filter((id) => typeof id === 'string' && ALLOWED_COSMETIC_IDS.has(id))
  ));
  const boostersRaw = src.boosters && typeof src.boosters === 'object' ? src.boosters : {};
  const bestScoresRaw = src.bestScores && typeof src.bestScores === 'object' ? src.bestScores : {};
  const bestScores = {};
  for (const tid of OFFICIAL_TRACK_IDS) {
    const val = Math.floor(clampRoomNum(bestScoresRaw[tid], 0, 50000000, 0));
    if (val > 0) bestScores[tid] = val;
  }
  const streakRaw = src.dailyStreak && typeof src.dailyStreak === 'object' ? src.dailyStreak : {};
  const lastClaimDate = typeof streakRaw.lastClaimDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(streakRaw.lastClaimDate)
    ? streakRaw.lastClaimDate
    : null;
  const dailyMp3Date = typeof src.dailyMp3Date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(src.dailyMp3Date)
    ? src.dailyMp3Date
    : utcDayKey(0);
  const processedSessions = (Array.isArray(src.processedSessions) ? src.processedSessions : [])
    .filter((s) => typeof s === 'string' && s.length > 0 && s.length <= 120)
    .slice(-50);
  const purchases = (Array.isArray(src.purchases) ? src.purchases : [])
    .filter((p) => p && typeof p === 'object' && typeof p.itemId === 'string')
    .slice(-80)
    .map((p) => ({
      itemId: String(p.itemId).slice(0, 40),
      title: String(p.title || '').slice(0, 80),
      priceTRY: clampRoomNum(p.priceTRY, 0, 99999, 0),
      sessionId: String(p.sessionId || 'manual').slice(0, 120),
      at: Math.floor(clampRoomNum(p.at, 0, 9999999999999, Date.now())),
    }));

  const equippedSkin = ALLOWED_SKINS.has(src.equippedSkin) ? src.equippedSkin : 'skin-classic';
  const equippedStage = ALLOWED_COSMETIC_IDS.has(src.equippedStage) && String(src.equippedStage).startsWith('stage-')
    ? src.equippedStage
    : 'stage-classic';
  const selectedTrackId = OFFICIAL_TRACK_IDS.has(src.selectedTrackId) ? src.selectedTrackId : 'starlight-hop';
  const ALLOWED_TROPHIES = new Set([
    'boss_mecha', 'boss_octo', 'boss_king',
    'city_istanbul', 'city_miami', 'city_cairo',
    'rooftop_climber', 'fever_master',
  ]);
  const selectedCharacter = sanitizeRoomMember(src.selectedCharacter);
  const trophies = Array.from(new Set(
    (Array.isArray(src.trophies) ? src.trophies : [])
      .filter((id) => typeof id === 'string' && ALLOWED_TROPHIES.has(id))
  )).slice(0, 16);
  const feverCountTotal = Math.floor(clampRoomNum(src.feverCountTotal, 0, 999999, 0));
  const wlRaw = src.weeklyLeague && typeof src.weeklyLeague === 'object' ? src.weeklyLeague : {};
  const wlWeek = typeof wlRaw.week === 'string' && /^\d{4}-W\d{2}$/.test(wlRaw.week) ? wlRaw.week : '';
  const weeklyLeague = {
    week: wlWeek,
    points: Math.floor(clampRoomNum(wlRaw.points, 0, 99999999, 0)),
  };

  return {
    points: Math.floor(clampRoomNum(src.points, 0, 999999999, 0)),
    totalGold: Math.floor(clampRoomNum(src.totalGold, 0, 99999999, 0)),
    unlocked,
    unlockedCosmetics,
    equippedSkin,
    equippedStage,
    vip: Boolean(src.vip),
    djUnlimited: Boolean(src.djUnlimited),
    noAds: Boolean(src.noAds),
    dailyMp3Date,
    dailyMp3Used: Math.floor(clampRoomNum(src.dailyMp3Used, 0, 50, 0)),
    dailyMp3Bonus: Math.floor(clampRoomNum(src.dailyMp3Bonus, 0, 50, 0)),
    boosters: {
      shield: Math.floor(clampRoomNum(boostersRaw.shield, 0, 999, 0)),
      magnet: Math.floor(clampRoomNum(boostersRaw.magnet, 0, 999, 0)),
      double: Math.floor(clampRoomNum(boostersRaw.double, 0, 999, 0)),
    },
    boostersMigratedV6: true,
    selectedTrackId,
    bestScores,
    bestLap: Math.floor(clampRoomNum(src.bestLap, 1, 999, 1)),
    clientId: typeof src.clientId === 'string' && /^[0-9a-f]{16,64}$/i.test(src.clientId)
      ? src.clientId
      : randomHex(16),
    dailyStreak: {
      count: Math.floor(clampRoomNum(streakRaw.count, 0, 7, 0)),
      lastClaimDate,
      freezeWeek: typeof streakRaw.freezeWeek === 'string' && /^\d{4}-W\d{2}$/.test(streakRaw.freezeWeek)
        ? streakRaw.freezeWeek
        : null,
    },
    trackStars: (() => {
      const ts = src.trackStars && typeof src.trackStars === 'object' ? src.trackStars : {};
      const out = {};
      for (const tid of OFFICIAL_TRACK_IDS) {
        const s = Math.floor(clampRoomNum(ts[tid], 0, 3, 0));
        if (s > 0) out[tid] = s;
      }
      return out;
    })(),
    charXp: {
      NOVA: Math.floor(clampRoomNum(src.charXp && src.charXp.NOVA, 0, 999999, 0)),
      LUNA: Math.floor(clampRoomNum(src.charXp && src.charXp.LUNA, 0, 999999, 0)),
      KAI: Math.floor(clampRoomNum(src.charXp && src.charXp.KAI, 0, 999999, 0)),
      ZARA: Math.floor(clampRoomNum(src.charXp && src.charXp.ZARA, 0, 999999, 0)),
    },
    missionsCompleted: Math.floor(clampRoomNum(src.missionsCompleted, 0, 999999, 0)),
    customCity: {
      name: String((src.customCity && src.customCity.name) || 'MY CITY')
        .replace(/[^a-zA-Z0-9çğıöşüÇĞİÖŞÜ _-]/g, '')
        .trim()
        .toUpperCase()
        .slice(0, 12) || 'MY CITY',
      sky: ['sunset', 'aurora', 'desert', 'ocean', 'bloodmoon'].includes(src.customCity && src.customCity.sky) ? src.customCity.sky : 'sunset',
      arch: ['istanbul', 'towers', 'palms', 'pyramids', 'fantasy'].includes(src.customCity && src.customCity.arch) ? src.customCity.arch : 'istanbul',
      neon: ['#ff3ea8', '#5ceeff', '#ffd24c', '#3ce88b', '#c678ff'].includes(src.customCity && src.customCity.neon) ? src.customCity.neon : '#ff3ea8',
      weather: ['stars', 'snow', 'fireflies', 'rain'].includes(src.customCity && src.customCity.weather) ? src.customCity.weather : 'stars',
      road: ['midnight', 'neon_grid', 'boardwalk'].includes(src.customCity && src.customCity.road) ? src.customCity.road : 'midnight',
    },
    runsPlayed: Math.floor(clampRoomNum(src.runsPlayed, 0, 999999, 0)),
    rookieGiftClaimed: Boolean(src.rookieGiftClaimed),
    selectedCharacter,
    trophies,
    feverCountTotal,
    weeklyLeague,
    dailyChallengeBest: {
      date: src.dailyChallengeBest && typeof src.dailyChallengeBest.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(src.dailyChallengeBest.date)
        ? src.dailyChallengeBest.date
        : null,
      score: Math.floor(clampRoomNum(src.dailyChallengeBest && src.dailyChallengeBest.score, 0, 50000000, 0)),
      claimedBonus: Boolean(src.dailyChallengeBest && src.dailyChallengeBest.claimedBonus),
    },
    missions: (Array.isArray(src.missions) ? src.missions : [])
      .filter((m) => m && typeof m === 'object' && typeof m.type === 'string')
      .slice(0, 3)
      .map((m) => ({
        id: String(m.id || m.type).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 36),
        type: String(m.type).replace(/[^a-z_]/g, '').slice(0, 24),
        target: Math.floor(clampRoomNum(m.target, 1, 1000000, 10)),
        progress: Math.floor(clampRoomNum(m.progress, 0, 1000000, 0)),
        rewardKind: ['points', 'shield', 'magnet', 'double'].includes(m.rewardKind) ? m.rewardKind : 'points',
        rewardAmount: Math.floor(clampRoomNum(m.rewardAmount, 1, 50000, 300)),
        completed: Boolean(m.completed),
      })),
    processedSessions,
    purchases,
  };
}

async function handleAccountRequest(request, url, env) {
  const origin = request.headers.get('origin') || '';
  if (!isAllowedRoomOrigin(origin, url.origin)) {
    return jsonResponse({ ok: false, reason: 'Invalid origin' }, 403);
  }
  const cors = roomCorsHeaders(request, url.origin);
  if (!env.ACCOUNTS) {
    return jsonResponse({ ok: false, reason: 'Hesap sunucusu şu anda kullanılamıyor.' }, 503, cors);
  }

  const action = url.pathname.slice('/api/account/'.length).trim().toLowerCase();
  const stub = env.ACCOUNTS.getByName('global-v1');
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (action === 'me' && request.method === 'GET') {
    const res = await stub.getMe(token);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if (action === 'invites' && request.method === 'GET') {
    const res = await stub.getInvites(token);
    return jsonResponse(res.body, res.status || 200, cors);
  }

  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, reason: 'Method not allowed' }, 405, cors);
  }

  if (action === 'logout') {
    const res = await stub.logout(token);
    return jsonResponse(res.body, res.status || 200, cors);
  }

  const bytes = await readBoundedBytes(request, 32768);
  if (!bytes) return jsonResponse({ ok: false, reason: 'Payload too large' }, 413, cors);
  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return jsonResponse({ ok: false, reason: 'Invalid JSON' }, 400, cors);
  }

  if (action === 'register') {
    const res = await stub.register(body);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if (action === 'login') {
    const res = await stub.login(body);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if (action === 'sync') {
    const res = await stub.syncState(token, body);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if (action === 'username') {
    const res = await stub.changeUsername(token, body);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if (action === 'invite') {
    const res = await stub.sendInvite(token, body);
    return jsonResponse(res.body, res.status || 200, cors);
  }
  if (action === 'invites/dismiss') {
    const res = await stub.dismissInvite(token, body);
    return jsonResponse(res.body, res.status || 200, cors);
  }

  return jsonResponse({ ok: false, reason: 'Not found' }, 404, cors);
}

export class AccountsDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this.ctx.storage.sql.exec(`
        CREATE TABLE IF NOT EXISTS accounts (
          username TEXT PRIMARY KEY,
          email TEXT NOT NULL DEFAULT '',
          pin_salt TEXT NOT NULL,
          pin_hash TEXT NOT NULL,
          data_json TEXT NOT NULL,
          failed_attempts INTEGER NOT NULL DEFAULT 0,
          locked_until INTEGER NOT NULL DEFAULT 0,
          created_at INTEGER NOT NULL,
          updated_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_accounts_email ON accounts (email);
        CREATE TABLE IF NOT EXISTS account_sessions (
          token_hash TEXT PRIMARY KEY,
          username TEXT NOT NULL,
          expires_at INTEGER NOT NULL,
          created_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_sessions_user ON account_sessions (username);
        CREATE TABLE IF NOT EXISTS room_invites (
          id TEXT PRIMARY KEY,
          to_username TEXT NOT NULL,
          from_name TEXT NOT NULL,
          from_username TEXT NOT NULL DEFAULT '',
          room_code TEXT NOT NULL,
          track_id TEXT NOT NULL DEFAULT 'starlight-hop',
          created_at INTEGER NOT NULL,
          expires_at INTEGER NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_invites_to ON room_invites (to_username, expires_at);
      `);
    });
  }

  async _createSession(username, now = Date.now()) {
    this.ctx.storage.sql.exec('DELETE FROM account_sessions WHERE expires_at <= ?', now);
    const token = randomHex(24);
    const tokenHash = await sha256Hex(token);
    this.ctx.storage.sql.exec(
      'INSERT INTO account_sessions (token_hash, username, expires_at, created_at) VALUES (?, ?, ?, ?)',
      tokenHash, username, now + ACCOUNT_SESSION_TTL_MS, now
    );
    return token;
  }

  async _verifySession(token, now = Date.now()) {
    const cleanToken = String(token || '').trim();
    if (!/^[0-9a-f]{32,96}$/i.test(cleanToken)) return null;
    const tokenHash = await sha256Hex(cleanToken);
    const row = this.ctx.storage.sql.exec(
      'SELECT username, expires_at FROM account_sessions WHERE token_hash = ?',
      tokenHash
    ).toArray()[0];
    if (!row || Number(row.expires_at) <= now) {
      if (row) this.ctx.storage.sql.exec('DELETE FROM account_sessions WHERE token_hash = ?', tokenHash);
      return null;
    }
    return String(row.username);
  }

  async register(body) {
    if (!body || typeof body !== 'object') {
      return { status: 400, body: { ok: false, reason: 'Geçersiz kayıt isteği.' } };
    }
    const cleanUser = normalizeAccountUsername(body.username);
    const cleanEmail = String(body.email || '').trim().toLowerCase().slice(0, 100);
    const cleanPin = String(body.pin || '').trim();

    if (cleanUser.length < 3 || cleanUser.length > 20) {
      return { status: 400, body: { ok: false, reason: 'Kullanıcı adı 3-20 karakter (harf/rakam) olmalı.' } };
    }
    if (cleanEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { status: 400, body: { ok: false, reason: 'Geçerli bir e-posta adresi gir (veya boş bırak).' } };
    }
    if (cleanPin.length < 4 || cleanPin.length > 64) {
      return { status: 400, body: { ok: false, reason: 'Şifre / PIN 4-64 karakter arası olmalı.' } };
    }

    const existsUser = this.ctx.storage.sql.exec(
      'SELECT username FROM accounts WHERE username = ?',
      cleanUser
    ).toArray()[0];
    if (existsUser) {
      return { status: 409, body: { ok: false, reason: 'Bu kullanıcı adı zaten kayıtlı — "Giriş Yap" sekmesini kullan.' } };
    }
    if (cleanEmail) {
      const existsEmail = this.ctx.storage.sql.exec(
        'SELECT username FROM accounts WHERE email = ?',
        cleanEmail
      ).toArray()[0];
      if (existsEmail) {
        return { status: 409, body: { ok: false, reason: 'Bu e-posta adresi zaten başka bir hesapla kayıtlı.' } };
      }
    }

    const now = Date.now();
    const salt = randomHex(16);
    const pinHash = await pbkdf2HashHex(cleanPin, salt);
    const data = sanitizeCloudAccountData(body.initialData);

    this.ctx.storage.sql.exec(
      `INSERT INTO accounts (username, email, pin_salt, pin_hash, data_json, failed_attempts, locked_until, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)`,
      cleanUser, cleanEmail, salt, pinHash, JSON.stringify(data), now, now
    );
    const token = await this._createSession(cleanUser, now);
    return {
      status: 200,
      body: {
        ok: true,
        token,
        user: { username: cleanUser, email: cleanEmail, createdAt: now },
        data,
        updatedAt: now,
      },
    };
  }

  async login(body) {
    if (!body || typeof body !== 'object') {
      return { status: 400, body: { ok: false, reason: 'Geçersiz giriş isteği.' } };
    }
    const rawId = String(body.identifier || '').trim().toLowerCase();
    const cleanPin = String(body.pin || '').trim();
    if (!rawId || !cleanPin) {
      return { status: 400, body: { ok: false, reason: 'Kullanıcı adı (veya e-posta) ve şifre gir.' } };
    }

    const normalizedUser = normalizeAccountUsername(rawId);
    let row = null;
    if (rawId.includes('@')) {
      row = this.ctx.storage.sql.exec(
        'SELECT * FROM accounts WHERE email = ?',
        rawId.slice(0, 100)
      ).toArray()[0];
    }
    if (!row && normalizedUser) {
      row = this.ctx.storage.sql.exec(
        'SELECT * FROM accounts WHERE username = ?',
        normalizedUser
      ).toArray()[0];
    }
    if (!row) {
      return {
        status: 404,
        body: { ok: false, code: 'not_found', reason: 'Hesap bulunamadı. Yeni hesap oluşturabilir ya da yedek kodunu yükleyebilirsin.' },
      };
    }

    const now = Date.now();
    if (Number(row.locked_until) > now) {
      return { status: 429, body: { ok: false, reason: 'Çok fazla hatalı deneme. Lütfen 2 dakika sonra tekrar dene.' } };
    }

    const computedHash = await pbkdf2HashHex(cleanPin, row.pin_salt);
    const valid = await constantTimeEqual(computedHash, String(row.pin_hash));
    if (!valid) {
      const nextFails = Number(row.failed_attempts || 0) + 1;
      const lockedUntil = nextFails >= 8 ? now + 120000 : 0;
      this.ctx.storage.sql.exec(
        'UPDATE accounts SET failed_attempts = ?, locked_until = ? WHERE username = ?',
        nextFails >= 8 ? 0 : nextFails, lockedUntil, row.username
      );
      return { status: 401, body: { ok: false, reason: 'Şifre / PIN hatalı.' } };
    }

    this.ctx.storage.sql.exec(
      'UPDATE accounts SET failed_attempts = 0, locked_until = 0 WHERE username = ?',
      row.username
    );
    const token = await this._createSession(row.username, now);
    let parsedData = {};
    try { parsedData = JSON.parse(row.data_json); } catch {}
    const data = sanitizeCloudAccountData(parsedData);

    return {
      status: 200,
      body: {
        ok: true,
        token,
        user: { username: row.username, email: row.email || '', createdAt: Number(row.created_at) },
        data,
        updatedAt: Number(row.updated_at),
      },
    };
  }

  async getMe(token) {
    const now = Date.now();
    const username = await this._verifySession(token, now);
    if (!username) {
      return { status: 401, body: { ok: false, code: 'unauthorized', reason: 'Oturum süresi doldu.' } };
    }
    const row = this.ctx.storage.sql.exec('SELECT * FROM accounts WHERE username = ?', username).toArray()[0];
    if (!row) {
      return { status: 401, body: { ok: false, code: 'unauthorized', reason: 'Hesap bulunamadı.' } };
    }
    let parsedData = {};
    try { parsedData = JSON.parse(row.data_json); } catch {}
    const data = sanitizeCloudAccountData(parsedData);
    return {
      status: 200,
      body: {
        ok: true,
        user: { username: row.username, email: row.email || '', createdAt: Number(row.created_at) },
        data,
        updatedAt: Number(row.updated_at),
      },
    };
  }

  async syncState(token, body) {
    const now = Date.now();
    const username = await this._verifySession(token, now);
    if (!username) {
      return { status: 401, body: { ok: false, code: 'unauthorized', reason: 'Oturum süresi doldu.' } };
    }
    const data = sanitizeCloudAccountData(body && body.data ? body.data : body);
    this.ctx.storage.sql.exec(
      'UPDATE accounts SET data_json = ?, updated_at = ? WHERE username = ?',
      JSON.stringify(data), now, username
    );
    return { status: 200, body: { ok: true, updatedAt: now } };
  }

  async logout(token) {
    const cleanToken = String(token || '').trim();
    if (/^[0-9a-f]{32,96}$/i.test(cleanToken)) {
      const tokenHash = await sha256Hex(cleanToken);
      this.ctx.storage.sql.exec('DELETE FROM account_sessions WHERE token_hash = ?', tokenHash);
    }
    return { status: 200, body: { ok: true } };
  }

  async changeUsername(token, body) {
    const now = Date.now();
    const currentUser = await this._verifySession(token, now);
    if (!currentUser) {
      return { status: 401, body: { ok: false, code: 'unauthorized', reason: 'Oturum süresi doldu.' } };
    }
    const nextUser = normalizeAccountUsername(body && body.username);
    if (nextUser.length < 3 || nextUser.length > 20) {
      return { status: 400, body: { ok: false, code: 'invalid_username', reason: 'Kullanıcı adı 3-20 karakter (harf/rakam) olmalı.' } };
    }
    if (nextUser === currentUser) {
      return { status: 200, body: { ok: true, username: currentUser, updatedAt: now } };
    }
    const exists = this.ctx.storage.sql.exec(
      'SELECT username FROM accounts WHERE username = ?',
      nextUser
    ).toArray()[0];
    if (exists) {
      return { status: 409, body: { ok: false, code: 'username_taken', reason: 'Bu kullanıcı adı başka biri tarafından kullanılıyor.' } };
    }
    this.ctx.storage.sql.exec(
      'UPDATE accounts SET username = ?, updated_at = ? WHERE username = ?',
      nextUser, now, currentUser
    );
    this.ctx.storage.sql.exec(
      'UPDATE account_sessions SET username = ? WHERE username = ?',
      nextUser, currentUser
    );
    this.ctx.storage.sql.exec(
      'UPDATE room_invites SET to_username = ? WHERE to_username = ?',
      nextUser, currentUser
    );
    this.ctx.storage.sql.exec(
      'UPDATE room_invites SET from_username = ? WHERE from_username = ?',
      nextUser, currentUser
    );
    return { status: 200, body: { ok: true, username: nextUser, updatedAt: now } };
  }

  async sendInvite(token, body) {
    if (!body || typeof body !== 'object') {
      return { status: 400, body: { ok: false, reason: 'Geçersiz davet isteği.' } };
    }
    const now = Date.now();
    const toUsername = normalizeAccountUsername(body.toUsername);
    const roomCode = String(body.roomCode || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
    const rawTrack = String(body.trackId || 'starlight-hop').trim().toLowerCase();
    const trackId = /^[a-z0-9-]{2,32}$/.test(rawTrack) ? rawTrack : 'starlight-hop';

    if (toUsername.length < 3 || toUsername.length > 20) {
      return { status: 400, body: { ok: false, code: 'invalid_username', reason: 'Geçerli bir kullanıcı adı gir (3-20 karakter).' } };
    }
    if (!/^[A-Z0-9]{4,8}$/.test(roomCode)) {
      return { status: 400, body: { ok: false, code: 'invalid_room', reason: 'Geçerli bir oda kodu bulunamadı.' } };
    }

    const fromUsername = (await this._verifySession(token, now)) || '';
    if (fromUsername && fromUsername === toUsername) {
      return { status: 400, body: { ok: false, code: 'self_invite', reason: 'Kendini odaya davet edemezsin.' } };
    }

    const target = this.ctx.storage.sql.exec(
      'SELECT username FROM accounts WHERE username = ?',
      toUsername
    ).toArray()[0];
    if (!target) {
      return {
        status: 404,
        body: { ok: false, code: 'user_not_found', reason: `@${toUsername} adında kayıtlı bir oyuncu bulunamadı.` },
      };
    }

    const cleanFrom = String(body.fromName || (fromUsername ? `@${fromUsername}` : 'Oyuncu'))
      .replace(/[<>&"'`\\\u0000-\u001F\u007F]/g, '')
      .trim()
      .slice(0, 20) || (fromUsername ? `@${fromUsername}` : 'Oyuncu');

    this.ctx.storage.sql.exec('DELETE FROM room_invites WHERE expires_at <= ?', now);
    this.ctx.storage.sql.exec(
      'DELETE FROM room_invites WHERE to_username = ? AND room_code = ?',
      toUsername, roomCode
    );

    const id = randomHex(8);
    const expiresAt = now + 15 * 60 * 1000;
    this.ctx.storage.sql.exec(
      `INSERT INTO room_invites (id, to_username, from_name, from_username, room_code, track_id, created_at, expires_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      id, toUsername, cleanFrom, fromUsername, roomCode, trackId, now, expiresAt
    );

    return {
      status: 200,
      body: {
        ok: true,
        invite: { id, toUsername, roomCode, trackId, fromName: cleanFrom, fromUsername, expiresAt },
      },
    };
  }

  async getInvites(token) {
    const now = Date.now();
    const username = await this._verifySession(token, now);
    if (!username) {
      return { status: 401, body: { ok: false, code: 'unauthorized', reason: 'Oturum süresi doldu.' } };
    }
    this.ctx.storage.sql.exec('DELETE FROM room_invites WHERE expires_at <= ?', now);
    const rows = this.ctx.storage.sql.exec(
      `SELECT id, to_username, from_name, from_username, room_code, track_id, created_at, expires_at
       FROM room_invites WHERE to_username = ? ORDER BY created_at DESC LIMIT 10`,
      username
    ).toArray();
    const invites = rows.map((r) => ({
      id: String(r.id),
      toUsername: String(r.to_username),
      fromName: String(r.from_name),
      fromUsername: String(r.from_username || ''),
      roomCode: String(r.room_code),
      trackId: String(r.track_id || 'starlight-hop'),
      createdAt: Number(r.created_at),
      expiresAt: Number(r.expires_at),
    }));
    return { status: 200, body: { ok: true, invites } };
  }

  async dismissInvite(token, body) {
    const now = Date.now();
    const username = await this._verifySession(token, now);
    if (!username) {
      return { status: 401, body: { ok: false, code: 'unauthorized', reason: 'Oturum süresi doldu.' } };
    }
    const inviteId = String((body && body.inviteId) || '').trim();
    if (inviteId === '*') {
      this.ctx.storage.sql.exec('DELETE FROM room_invites WHERE to_username = ?', username);
    } else if (inviteId) {
      this.ctx.storage.sql.exec(
        'DELETE FROM room_invites WHERE id = ? AND to_username = ?',
        inviteId, username
      );
    }
    return { status: 200, body: { ok: true } };
  }
}
