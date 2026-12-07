import { requireAdmin } from '../_lib/auth.js';
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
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
      return res.status(200).json({ ok: true, categories: listCategories() });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (req.method === 'POST') {
      const category = createCategory(body);
      return res.status(200).json({ ok: true, category });
    }

    if (req.method === 'PATCH') {
      const { _id, ...patch } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Category ID is required.' });
      }
      const category = updateCategory(_id, patch);
      return res.status(200).json({ ok: true, category });
    }

    if (req.method === 'DELETE') {
      const { _id } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Category ID is required.' });
      }
      deleteCategory(_id);
      return res.status(200).json({ ok: true });
    }
  } catch (err) {
    console.error('Admin blog categories API error:', err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Request failed.' });
  }
}
