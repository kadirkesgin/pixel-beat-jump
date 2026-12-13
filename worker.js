// PIXEL BEAT JUMP - Hardened Cloudflare Worker (Security Headers, Anti-Cheat Payment Verify & Replay-Protected Webhooks)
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

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: API_SECURITY_HEADERS });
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
  return {
    mode: env.PADDLE_MODE,
    token,
    prices: live ? PADDLE_LIVE_PRICES : { 'neon-rush': env.PADDLE_NEON_RUSH_PRICE_ID },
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
      if (p === '/api/verify-session' && request.method === 'GET') {
        return await handleVerifySession(url, env);
      }
      if (p === '/api/webhook/lemonsqueezy' && request.method === 'POST') {
        return await handleLemonSqueezyWebhook(request, env);
      }
      if (p === '/api/webhook/stripe' && request.method === 'POST') {
        return await handleStripeWebhook(request, env);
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
