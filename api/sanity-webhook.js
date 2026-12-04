import crypto from 'node:crypto';

function verifySanitySignature(rawBody, signatureHeader, secret) {
  if (!signatureHeader || !secret) return false;

  // Sanity signature format: t=<timestamp>,v1=<base64url_hmac>
  const parts = Object.fromEntries(
    String(signatureHeader)
      .split(',')
      .map((kv) => kv.split('='))
      .filter(([k, v]) => k && v)
  );

  if (!parts.t || !parts.v1) return false;

  const payload = `${parts.t}.${rawBody}`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const a = Buffer.from(parts.v1);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const webhookSecret = process.env.SANITY_WEBHOOK_SECRET;
  const deployHookUrl = process.env.VERCEL_DEPLOY_HOOK_URL;

  if (!webhookSecret || !deployHookUrl) {
    return res.status(503).json({
      ok: false,
      error: 'SANITY_WEBHOOK_SECRET or VERCEL_DEPLOY_HOOK_URL is not configured.',
    });
  }

  const rawBody =
    typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  const signatureHeader = req.headers['sanity-webhook-signature'];
  const headerToken = req.headers['x-webhook-secret'];

  const sigValid = signatureHeader
    ? verifySanitySignature(rawBody, signatureHeader, webhookSecret)
    : false;
  const tokenValid =
    typeof headerToken === 'string' &&
    headerToken.length === webhookSecret.length &&
    crypto.timingSafeEqual(Buffer.from(headerToken), Buffer.from(webhookSecret));

  if (!sigValid && !tokenValid) {
    return res.status(401).json({ ok: false, error: 'Invalid webhook signature.' });
  }

  try {
    const deployRes = await fetch(deployHookUrl, { method: 'POST' });
    if (!deployRes.ok) {
      return res.status(502).json({
        ok: false,
        error: `Vercel deploy hook failed (${deployRes.status}).`,
      });
    }
    const deployData = await deployRes.json().catch(() => ({}));
    return res.status(200).json({
      ok: true,
      message: 'Rebuild triggered to publish latest Sanity articles and sitemap.',
      job: deployData.job || null,
    });
  } catch {
    return res.status(502).json({
      ok: false,
      error: 'Failed to invoke Vercel deploy hook.',
    });
  }
}
