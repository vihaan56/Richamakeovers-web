import { requireAdmin } from '../_lib/auth.js';
import {
  createPortfolioItem,
  deletePortfolioItem,
  listPortfolioItems,
  updatePortfolioItem,
} from '../_lib/db.js';

export default async function handler(req, res) {
  const allowedMethods = ['GET', 'POST', 'PATCH', 'DELETE'];
  if (!allowedMethods.includes(req.method)) {
    res.setHeader('Allow', allowedMethods.join(', '));
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === 'GET') {
      const items = listPortfolioItems({ publishedOnly: false });
      return res.status(200).json({ ok: true, items });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (req.method === 'POST') {
      const item = createPortfolioItem(body);
      return res.status(200).json({ ok: true, item });
    }

    if (req.method === 'PATCH') {
      const { _id, ...patch } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Document ID is required.' });
      }
      const item = updatePortfolioItem(_id, patch);
      return res.status(200).json({ ok: true, item });
    }

    if (req.method === 'DELETE') {
      const { _id } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Document ID is required.' });
      }
      deletePortfolioItem(_id);
      return res.status(200).json({ ok: true });
    }
  } catch (err) {
    console.error('Admin portfolio API error:', err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Portfolio request failed.' });
  }
}
