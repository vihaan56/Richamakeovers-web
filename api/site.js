import { getAllSettings } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    const settings = getAllSettings();
    return res.status(200).json({ ok: true, settings });
  } catch (err) {
    console.error('Public site settings API error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to load site data.' });
  }
}
