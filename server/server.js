// PIXEL BEAT JUMP (BiBLoX) - Production Stripe Verification & Webhook Server Blueprint
// Run locally or deploy to Render / Railway / Fly.io / Cloud Run when switching to Live Mode.
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');

const STRIPE_SECRET_KEY = process.env.STRIPE_SECRET_KEY;
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;
const FRONTEND_URL = (process.env.FRONTEND_URL || 'https://pixel-beat-jump.jumpbeatarcade.workers.dev').replace(/\/+$/, '');
const ENABLE_AUTOMATIC_TAX = process.env.ENABLE_AUTOMATIC_TAX === 'true';
const PORT = Number(process.env.PORT || 4242);

if (!STRIPE_SECRET_KEY) {
  console.error('Missing STRIPE_SECRET_KEY in environment variables.');
  process.exit(1);
}

const stripe = new Stripe(STRIPE_SECRET_KEY);
const app = express();

// Map internal item IDs to Stripe Price IDs (override via env for Live Mode!)
const PRICE_MAP = {
  'neon-rush': process.env.PRICE_NEON_RUSH || 'price_1Um9J1QofIADABmaU8HeOLYi',
  'venom-pulse': process.env.PRICE_VENOM_PULSE || 'price_1Um9J2QofIADABma1Z9m5SN2',
  'classic-bit': process.env.PRICE_CLASSIC_BIT || 'price_1Um9J3QofIADABmakjYEV6Aw',
  'hyper-bounce': process.env.PRICE_HYPER_BOUNCE || 'price_1Um9J4QofIADABmaPDVRH3nj',
  'vip-pass': process.env.PRICE_VIP_PASS || 'price_1Um9JWQofIADABmaFggClRZX',
  'dj-unlimited': process.env.PRICE_DJ_UNLIMITED || 'price_1UmAeZQofIADABmaORGH9XLc',
  'skin-cyber': process.env.PRICE_SKIN_CYBER || 'price_1UmAeaQofIADABma1pWQn2Bi',
  'skin-gold': process.env.PRICE_SKIN_GOLD || 'price_1UmAebQofIADABmas2HxSEha',
  'stage-tokyo': process.env.PRICE_STAGE_TOKYO || 'price_1UmAecQofIADABmaXQHe4VV2',
  'booster-pack': process.env.PRICE_BOOSTER_PACK || 'price_1UmAedQofIADABmaGnd7W7F1',
  'no-ads': process.env.PRICE_NO_ADS || 'price_1UmAedQofIADABmaCeb4MPy0',
  'pack-80000': process.env.PRICE_PACK_80000 || 'price_1Um9JXQofIADABmaP5XpHYQ8',
  'pack-250000': process.env.PRICE_PACK_250000 || 'price_1Um9JYQofIADABma64s4YVGQ',
  'pack-800000': process.env.PRICE_PACK_800000 || 'price_1Um9JZQofIADABmaO7S5upUp',
};

// In-memory fulfilled sessions cache (replace with Firestore / PostgreSQL in multi-instance production)
const fulfilledSessions = new Map();

// 1. Stripe Webhook Endpoint (MUST receive raw body before express.json())
app.post('/webhook', express.raw({ type: 'application/json' }), (req, res) => {
  if (!STRIPE_WEBHOOK_SECRET) {
    return res.status(500).send('STRIPE_WEBHOOK_SECRET not configured.');
  }
  const sig = req.headers['stripe-signature'];
  let event;
  try {
    event = stripe.webhooks.constructEvent(req.body, sig, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    if (session.payment_status === 'paid') {
      fulfilledSessions.set(session.id, {
        paid: true,
        itemId: session.metadata && session.metadata.itemId ? session.metadata.itemId : null,
        amountTotal: session.amount_total,
        currency: session.currency,
        fulfilledAt: Date.now(),
      });
    }
  }

  return res.json({ received: true });
});

// Standard JSON & CORS for API routes
app.use(cors({ origin: [FRONTEND_URL, 'http://localhost:8767', 'http://127.0.0.1:8767'] }));
app.use(express.json());

// 2. Create Stripe Checkout Session (Dynamic alternative to Payment Links)
app.post('/api/create-checkout-session', async (req, res) => {
  try {
    const { itemId } = req.body || {};
    const priceId = PRICE_MAP[itemId];
    if (!priceId) {
      return res.status(400).json({ error: 'Invalid itemId' });
    }

    const params = {
      mode: 'payment',
      line_items: [{ price: priceId, quantity: 1 }],
      allow_promotion_codes: true,
      metadata: { itemId },
      success_url: `${FRONTEND_URL}/?paid=${encodeURIComponent(itemId)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${FRONTEND_URL}/`,
    };

    // Enable after setting head_office + tax registrations in Stripe Dashboard
    if (ENABLE_AUTOMATIC_TAX) {
      params.automatic_tax = { enabled: true };
    }

    const session = await stripe.checkout.sessions.create(params);
    return res.json({ url: session.url, sessionId: session.id });
  } catch (err) {
    console.error('Checkout creation error:', err.message);
    return res.status(500).json({ error: 'Unable to create checkout session' });
  }
});

// 3. Server-side Verification Endpoint for ?session_id=...
app.get('/api/verify-session', async (req, res) => {
  try {
    const sessionId = String(req.query.session_id || '').trim();
    if (!sessionId) {
      return res.status(400).json({ paid: false, error: 'Missing session_id' });
    }

    if (fulfilledSessions.has(sessionId)) {
      return res.json(fulfilledSessions.get(sessionId));
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);
    const paid = session.payment_status === 'paid';
    const itemId = (session.metadata && session.metadata.itemId) || null;
    if (paid) {
      fulfilledSessions.set(sessionId, {
        paid: true,
        itemId,
        amountTotal: session.amount_total,
        currency: session.currency,
        fulfilledAt: Date.now(),
      });
    }
    return res.json({ paid, itemId, status: session.payment_status });
  } catch (err) {
    return res.status(404).json({ paid: false, error: 'Session not found' });
  }
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'pixel-beat-jump-stripe-server' });
});

app.listen(PORT, () => {
  console.log(`PIXEL BEAT JUMP Stripe server listening on port ${PORT}`);
});
