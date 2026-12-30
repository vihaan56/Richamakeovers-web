import crypto from 'node:crypto';
import {
  clearSessionCookieHeader,
  clientId,
  createSessionCookieHeader,
  getRequestRoute,
  isAdminAuthenticated,
  parseJsonBody,
} from '../_lib/auth.js';
import { clearLoginAttempts, countLoginAttempt } from '../_lib/db.js';

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  const route = getRequestRoute(req);

  if (route === 'session') {
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET');
      return res.status(405).json({ ok: false, error: 'Method not allowed.' });
    }
    return res.status(200).json({ ok: true, authenticated: isAdminAuthenticated(req) });
  }

  if (route === 'logout') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ ok: false, error: 'Method not allowed.' });
    }
    res.setHeader('Set-Cookie', clearSessionCookieHeader(req));
    return res.status(200).json({ ok: true, message: 'Signed out.' });
  }

  if (route === 'login') {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({ ok: false, error: 'Method not allowed.' });
    }

    const expectedPassword = process.env.ADMIN_PASSWORD;
    if (!expectedPassword) {
      return res.status(500).json({ ok: false, error: 'Admin password is not configured.' });
    }

    const body = await parseJsonBody(req);
    const password = String(body.password || '');

    if (!password) {
      return res.status(400).json({ ok: false, error: 'Password is required.' });
    }

    const client = clientId(req);
    let attempt;
    try {
      attempt = await countLoginAttempt(client, WINDOW_MS);
    } catch (err) {
      console.error('Sign-in limit unavailable:', err.message);
      return res.status(503).json({ ok: false, error: 'Sign-in is unavailable right now. Please try again shortly.' });
    }
    if (attempt.attempts > MAX_ATTEMPTS) {
      const minutes = Math.max(1, Math.ceil(attempt.waitMs / 60000));
      res.setHeader('Retry-After', String(minutes * 60));
      return res.status(429).json({ ok: false, error: `Too many attempts. Try again in ${minutes} minute${minutes === 1 ? '' : 's'}.` });
    }

    const a = Buffer.from(password);
    const b = Buffer.from(expectedPassword);
    const matches = a.length === b.length && crypto.timingSafeEqual(a, b);

    if (!matches) {
      return res.status(401).json({ ok: false, error: 'Incorrect password.' });
    }

    await clearLoginAttempts(client).catch(err => console.error('Could not reset sign-in limit:', err.message));
    res.setHeader('Set-Cookie', createSessionCookieHeader(req));
    return res.status(200).json({ ok: true, message: 'Signed in.' });
  }

  return res.status(404).json({ ok: false, error: 'Not found.' });
}
