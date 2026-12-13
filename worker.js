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
      pLower.startsWith('/.git') ||
      pLower.startsWith('/.env')
    ) {
      return new Response('Not Found', { status: 404, headers: { 'x-content-type-options': 'nosniff' } });
    }

    try {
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
