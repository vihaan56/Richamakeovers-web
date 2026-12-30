import { readFile } from 'node:fs/promises';
import { getPostBySlug, listCategories, listPosts } from './_lib/db.js';
import { fillTemplate } from './_lib/page.js';
import { archivePath, POSTS_PER_PAGE } from '../src/lib/blogPagination.js';
import { publicPosts } from '../src/lib/publicUrls.js';

let template;

// The blog list, including posts published since the last build.
async function blogPage(number, res) {
  if (!/^[1-9]\d{0,3}$/.test(number)) return res.status(404).end('Page not found');
  const path = archivePath(Number(number));
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  try {
    const [stored, categories] = await Promise.all([listPosts({ publishedOnly: true }), listCategories()]);
    const { render, summarizePosts } = await import('../dist-server/entry-server.js');
    const posts = publicPosts(stored.filter(post => !String(post._id).startsWith('drafts.')));
    if (number > 1 && number > Math.ceil(posts.length / POSTS_PER_PAGE)) {
      return res.status(404).end('Page not found');
    }
    const blog = { posts: summarizePosts(posts), categories };
    template ??= await readFile('dist-server/article.html', 'utf8');
    const page = render(path, null, blog);
    if (page.appHtml.includes('<!--$!-->')) throw new Error('Incomplete blog render');
    const data = JSON.stringify(blog).replace(/</g, '\\u003c');
    const html = fillTemplate(template, page,
      '<script type="application/json" id="initial-blog">' + data + '</script>');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
    return res.status(200).end(html);
  } catch (error) {
    console.error('Blog list render failed', error.message);
    const saved = await readFile('dist-server' + path + 'index.html', 'utf8').catch(() => null);
    res.setHeader('Cache-Control', 'no-store');
    if (saved) return res.status(200).end(saved);
    res.setHeader('Retry-After', '60');
    return res.status(503).end('Blog temporarily unavailable');
  }
}

export default async function handler(req, res) {
  if (req.query.archive !== undefined) return blogPage(String(req.query.archive), res);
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
