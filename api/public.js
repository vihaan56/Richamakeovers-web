
import { getRequestRoute } from './_lib/auth.js';

import {
  getAllSettings,
  listCategories,
  listPortfolioItems,
  listPosts,
} from './_lib/db.js';
import {
  buildPageSitemapXml,
  buildSitemapIndexXml,
  loadPublicSitemapData,
} from './_lib/sitemap.js';

export default async function handler(req, res) {
  const route = getRequestRoute(req);
  const sitemap = route === 'sitemap-index' || route === 'page-sitemap';
  if (req.method !== 'GET' && !(sitemap && req.method === 'HEAD')) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Allow', sitemap ? 'GET, HEAD' : 'GET');
    return res.status(405).json({
      ok: false,
      error: 'Method not allowed.',
    });
  }

  try {
    if (sitemap) {
      const sitemapData = await loadPublicSitemapData();
      const xml =
        route === 'sitemap-index'
          ? buildSitemapIndexXml(sitemapData)
          : buildPageSitemapXml(sitemapData);

      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).end(req.method === 'HEAD' ? undefined : xml);
    }

    res.setHeader('Cache-Control', 'no-store');

    if (route === 'blog') {
      const [posts, categories] = await Promise.all([
        listPosts({ publishedOnly: true }),
        listCategories(),
      ]);

      return res.status(200).json({
        ok: true,
        posts,
        categories,
      });
    }

    if (route === 'portfolio') {
      const items = await listPortfolioItems({
        publishedOnly: true,
      });

      return res.status(200).json({
        ok: true,
        items,
      });
    }

    if (route === 'site') {
      const settings = await getAllSettings();
      if (Array.isArray(settings.testimonials)) {
        settings.testimonials = settings.testimonials.filter(review => review.isPublished !== false);
      }

      return res.status(200).json({
        ok: true,
        settings,
      });
    }

    return res.status(404).json({
      ok: false,
      error: 'Not found.',
    });

  } catch (err) {
    console.error(`Public API (${route}) error:`, err);

    return res.status(500).json({
      ok: false,
      error: err.message || 'Request failed.',
    });
  }
}
