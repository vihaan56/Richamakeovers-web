import { requireAdmin } from '../_lib/auth.js';
import { createPost, deletePost, listCategories, listPosts, updatePost } from '../_lib/db.js';

export default async function handler(req, res) {
  const allowedMethods = ['GET', 'POST', 'PATCH', 'DELETE'];
  if (!allowedMethods.includes(req.method)) {
    res.setHeader('Allow', allowedMethods.join(', '));
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  try {
    if (req.method === 'GET') {
      const posts = listPosts({ publishedOnly: false });
      const categories = listCategories();
      return res.status(200).json({ ok: true, posts, categories });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};

    if (req.method === 'POST') {
      const post = createPost(body);
      return res.status(200).json({ ok: true, post });
    }

    if (req.method === 'PATCH') {
      const { _id, ...patch } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Post ID is required.' });
      }
      const post = updatePost(_id, patch);
      return res.status(200).json({ ok: true, post });
    }

    if (req.method === 'DELETE') {
      const { _id } = body;
      if (!_id) {
        return res.status(400).json({ ok: false, error: 'Post ID is required.' });
      }
      deletePost(_id);
      return res.status(200).json({ ok: true });
    }
  } catch (err) {
    console.error('Admin blog API error:', err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Request failed.' });
  }
}
