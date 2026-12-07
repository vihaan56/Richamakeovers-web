import { requireAdmin } from '../_lib/auth.js';
import { exportFullBackup, getDatabaseStats, listMediaAssets } from '../_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  try {
    if (req.query?.backup === '1') {
      const backup = exportFullBackup();
      return res.status(200).json({ ok: true, backup });
    }

    const stats = getDatabaseStats();
    const mediaAssets = listMediaAssets();
    return res.status(200).json({ ok: true, stats, mediaAssets });
  } catch (err) {
    console.error('Admin database API error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Database status failed.' });
  }
}
