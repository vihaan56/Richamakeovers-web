import { listPortfolioItems } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    const items = listPortfolioItems({ publishedOnly: true });
    return res.status(200).json({ ok: true, items });
  } catch (err) {
    console.error('Public portfolio API error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to load portfolio.' });
  }
}
