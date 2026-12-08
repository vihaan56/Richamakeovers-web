import { getRequestRoute } from './_lib/auth.js';
import {
  getAllSettings,
  listCategories,
  listPortfolioItems,
  listPosts,
} from './_lib/db.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  const route = getRequestRoute(req);

  try {
    if (route === 'blog') {
      const posts = listPosts({ publishedOnly: true });
      const categories = listCategories();
      return res.status(200).json({ ok: true, posts, categories });
    }

    if (route === 'portfolio') {
      const items = listPortfolioItems({ publishedOnly: true });
      return res.status(200).json({ ok: true, items });
    }

    if (route === 'site') {
      const settings = getAllSettings();
      return res.status(200).json({ ok: true, settings });
    }

    return res.status(404).json({ ok: false, error: 'Not found.' });
  } catch (err) {
    console.error(`Public API (${route}) error:`, err);
    return res.status(500).json({ ok: false, error: err.message || 'Request failed.' });
  }
}
