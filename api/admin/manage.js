import { saveTestimonials } from '../_lib/reviews.js';
import { getRequestRoute, parseJsonBody, requireAdmin } from '../_lib/auth.js';
import {
  deleteInquiry,
  exportFullBackup,
  getAllSettings,
  getDatabaseStats,
  listInquiries,
  listMediaAssets,
  updateInquiry,
  updateSetting,
} from '../_lib/db.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  const route = getRequestRoute(req);

  const methodRules = {
    inquiries: ['GET', 'PATCH', 'DELETE'],
    settings: ['GET', 'PATCH'],
    database: ['GET'],
  };

  const allowedMethods = methodRules[route];
  if (!allowedMethods) {
    return res.status(404).json({ ok: false, error: 'Not found.' });
  }

  if (!allowedMethods.includes(req.method)) {
    res.setHeader('Allow', allowedMethods.join(', '));
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  try {
    if (route === 'inquiries') {
      if (req.method === 'GET') {
        return res.status(200).json({ ok: true, inquiries: await listInquiries() });
      }
      const body = await parseJsonBody(req);
      if (req.method === 'PATCH') {
        const { _id, ...patch } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Inquiry ID is required.' });
        }
        const inquiry = await updateInquiry(_id, patch);
        return res.status(200).json({ ok: true, inquiry });
      }
      if (req.method === 'DELETE') {
        const { _id } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Inquiry ID is required.' });
        }
        await deleteInquiry(_id);
        return res.status(200).json({ ok: true });
      }
    }

    if (route === 'settings') {
      if (req.method === 'GET') {
        return res.status(200).json({ ok: true, settings: await getAllSettings() });
      }
      if (req.method === 'PATCH') {
        const body = await parseJsonBody(req);
        const { key, value } = body;
        if (!key) {
          return res.status(400).json({ ok: false, error: 'Setting key is required.' });
        }
        const saved = key === 'testimonials'
          ? await saveTestimonials(value, body.previous)
          : await updateSetting(key, value);
        return res.status(200).json({ ok: true, key, value: saved });
      }
    }

    if (route === 'database') {
      const backupFlag =
        req.query?.backup === '1' ||
        new URLSearchParams(String(req.url || '').split('?')[1] || '').get('backup') === '1';

      if (backupFlag) {
        const backup = await exportFullBackup();
        return res.status(200).json({ ok: true, backup });
      }

      const [stats, mediaAssets] = await Promise.all([
        getDatabaseStats(),
        listMediaAssets(),
      ]);
      return res.status(200).json({ ok: true, stats, mediaAssets });
    }
  } catch (err) {
    console.error(`Admin manage API (${route}) error:`, err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Request failed.' });
  }
}
