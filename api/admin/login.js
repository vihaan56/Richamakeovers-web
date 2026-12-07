import crypto from 'node:crypto';
import { createSessionCookieHeader } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword) {
    return res.status(500).json({ ok: false, error: 'Admin password is not configured.' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  const password = String(body.password || '');

  if (!password) {
    return res.status(400).json({ ok: false, error: 'Password is required.' });
  }

  const a = Buffer.from(password);
  const b = Buffer.from(expectedPassword);
  const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

  if (!matches) {
    return res.status(401).json({ ok: false, error: 'Incorrect password.' });
  }

  res.setHeader('Set-Cookie', createSessionCookieHeader());
  return res.status(200).json({ ok: true, message: 'Signed in.' });
}
