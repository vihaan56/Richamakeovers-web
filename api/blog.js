import { listCategories, listPosts } from './_lib/db.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    const posts = listPosts({ publishedOnly: true });
    const categories = listCategories();
    return res.status(200).json({ ok: true, posts, categories });
  } catch (err) {
    console.error('Public blog API error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Failed to load blog posts.' });
  }
}
