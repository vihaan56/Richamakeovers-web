import { readFile } from 'node:fs/promises';
import { getPostBySlug } from './_lib/db.js';
import { publicPosts } from '../src/lib/publicUrls.js';

let template;
export default async function handler(req, res) {
  const slug = req.query.slug;
  res.setHeader('Cache-Control', 'no-store');
  if (typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) {
    return res.status(404).end('Article not found');
  }
  try {
    const post = await getPostBySlug(slug, { publishedOnly: true });
    if (!post || !post.isPublished || post._id.startsWith('drafts.')) {
      res.setHeader('X-Robots-Tag', 'noindex');
      return res.status(404).end('Article not found');
    }
    const [article] = publicPosts([post]);
    const { render } = await import('../dist-server/entry-server.js');
    template ??= await readFile('dist-server/article.html', 'utf8');
    const { appHtml, headTags } = render('/blog/' + article.slug + '/', article);
    if (appHtml.includes('<!--$!-->') || headTags.includes('content="noindex')) {
      throw new Error('Incomplete article render');
    }
    const data = JSON.stringify(article).replace(/</g, '\\u003c');
    const html = template.replace(/<!--SEO_HEAD-->|<!--SSR_OUTLET-->/g, marker =>
      marker === '<!--SEO_HEAD-->'
        ? headTags + '<script type="application/json" id="initial-article">' + data + '</script>'
        : appHtml);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).end(html);
  } catch (error) {
    console.error('Article render failed', slug, error.message);
    res.setHeader('Retry-After', '60');
    return res.status(503).end('Article temporarily unavailable');
  }
}
