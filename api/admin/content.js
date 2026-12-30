import { imageDescriptionError } from '../../src/lib/studioImages.js';
import { getRequestRoute, parseJsonBody, requireAdmin } from '../_lib/auth.js';
import {
  createCategory,
  createPortfolioItem,
  createPost,
  deleteCategory,
  deletePortfolioItem,
  deletePost,
  listCategories,
  listPortfolioItems,
  listPosts,
  updateCategory,
  updatePortfolioItem,
  updatePost,
} from '../_lib/db.js';

const ALLOWED_METHODS = ['GET', 'POST', 'PATCH', 'DELETE'];

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  if (!ALLOWED_METHODS.includes(req.method)) {
    res.setHeader('Allow', ALLOWED_METHODS.join(', '));
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  const route = getRequestRoute(req);

  try {
    const body = req.method === 'GET' ? {} : await parseJsonBody(req);

    if (req.method === 'POST' || req.method === 'PATCH') {
      const portfolioImage = route === 'portfolio' && (req.method === 'POST' || body.imageUrl || body.alt !== undefined);
      if (portfolioImage || (route === 'blog' && body.mainImage)) {
        const alt = portfolioImage ? body.alt : body.mainImage.alt;
        const problem = imageDescriptionError(typeof alt === 'string' ? alt : '');
        if (problem) return res.status(400).json({ ok: false, error: problem });
      }
    }
    if (route === 'blog') {
      if (req.method === 'GET') {
        const [posts, categories] = await Promise.all([
          listPosts({ publishedOnly: false }),
          listCategories(),
        ]);
        return res.status(200).json({ ok: true, posts, categories });
      }
      if (req.method === 'POST') {
        const post = await createPost(body);
        return res.status(200).json({ ok: true, post });
      }
      if (req.method === 'PATCH') {
        const { _id, ...patch } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Post ID is required.' });
        }
        const post = await updatePost(_id, patch);
        return res.status(200).json({ ok: true, post });
      }
      if (req.method === 'DELETE') {
        const { _id } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Post ID is required.' });
        }
        await deletePost(_id);
        return res.status(200).json({ ok: true });
      }
    }

    if (route === 'blog-categories') {
      if (req.method === 'GET') {
        return res.status(200).json({ ok: true, categories: await listCategories() });
      }
      if (req.method === 'POST') {
        const category = await createCategory(body);
        return res.status(200).json({ ok: true, category });
      }
      if (req.method === 'PATCH') {
        const { _id, ...patch } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Category ID is required.' });
        }
        const category = await updateCategory(_id, patch);
        return res.status(200).json({ ok: true, category });
      }
      if (req.method === 'DELETE') {
        const { _id } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Category ID is required.' });
        }
        await deleteCategory(_id);
        return res.status(200).json({ ok: true });
      }
    }

    if (route === 'portfolio') {
      if (req.method === 'GET') {
        const items = await listPortfolioItems({ publishedOnly: false });
        return res.status(200).json({ ok: true, items });
      }
      if (req.method === 'POST') {
        const item = await createPortfolioItem(body);
        return res.status(200).json({ ok: true, item });
      }
      if (req.method === 'PATCH') {
        const { _id, ...patch } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Document ID is required.' });
        }
        const item = await updatePortfolioItem(_id, patch);
        return res.status(200).json({ ok: true, item });
      }
      if (req.method === 'DELETE') {
        const { _id } = body;
        if (!_id) {
          return res.status(400).json({ ok: false, error: 'Document ID is required.' });
        }
        await deletePortfolioItem(_id);
        return res.status(200).json({ ok: true });
      }
    }

    return res.status(404).json({ ok: false, error: 'Not found.' });
  } catch (err) {
    console.error(`Admin content API (${route}) error:`, err);
    return res
      .status(err.statusCode || 500)
      .json({ ok: false, error: err.message || 'Request failed.' });
  }
}
