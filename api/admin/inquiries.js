import { requireAdmin } from '../_lib/auth.js';
import { deleteInquiry, listInquiries, updateInquiry } from '../_lib/db.js';

export default async function handler(req, res) {
  const allowedMethods = ['GET', 'PATCH', 'DELETE'];
  if (!allowedMethods.includes(req.method)) {
    res.setHeader('Allow', allowedMethods.join(', '));
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === 'GET') {
      return res.status(200).json({ ok: true, inquiries: listInquiries() });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (req.method === 'PATCH') {
      const { _id, ...patch } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Inquiry ID is required.' });
      }
      const inquiry = updateInquiry(_id, patch);
      return res.status(200).json({ ok: true, inquiry });
    }

    if (req.method === 'DELETE') {
      const { _id } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Inquiry ID is required.' });
      }
      deleteInquiry(_id);
      return res.status(200).json({ ok: true });
    }
  } catch (err) {
    console.error('Admin inquiries API error:', err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Inquiry request failed.' });
  }
}
