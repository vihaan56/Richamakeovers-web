import { requireAdmin } from '../_lib/auth.js';
import { getAllSettings, updateSetting } from '../_lib/db.js';

export default async function handler(req, res) {
  const allowedMethods = ['GET', 'PATCH'];
  if (!allowedMethods.includes(req.method)) {
    res.setHeader('Allow', allowedMethods.join(', '));
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === 'GET') {
      return res.status(200).json({ ok: true, settings: getAllSettings() });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const { key, value } = body;
    if (!key) {
      return res.status(400).json({ ok: false, error: 'Setting key is required.' });
    }
    const saved = updateSetting(key, value);
    return res.status(200).json({ ok: true, key, value: saved });
  } catch (err) {
    console.error('Admin settings API error:', err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Settings request failed.' });
  }
}
