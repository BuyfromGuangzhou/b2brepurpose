const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const db = require('../db');

// POST /api/webhook/lemonsqueezy
router.post('/lemonsqueezy', express.raw({ type: 'application/json' }), (req, res) => {
  const secret = process.env.LEMONSQUEEZY_WEBHOOK_SECRET;

  if (secret) {
    const signature = req.headers['x-signature'];
    if (!signature) {
      return res.status(401).json({ error: 'Missing signature' });
    }

    const hmac = crypto.createHmac('sha256', secret);
    const digest = hmac.update(req.body).digest('hex');

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest))) {
      return res.status(401).json({ error: 'Invalid signature' });
    }
  }

  let payload;
  try {
    payload = JSON.parse(req.body.toString());
  } catch {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  const eventName = payload.meta?.event_name;

  if (eventName === 'order_created') {
    const email = payload.data?.attributes?.user_email;
    if (email) {
      db.prepare('UPDATE users SET is_paid = 1 WHERE email = ?').run(email);
      console.log(`[Webhook] Upgraded user: ${email}`);
    }
  }

  res.json({ received: true });
});

module.exports = router;
