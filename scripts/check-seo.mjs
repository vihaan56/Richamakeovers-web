// Run after npm run build. Checks the public HTML without connecting to the database.
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { buildSitemapEntries, SITE_ORIGIN } from '../api/_lib/sitemap.js';
import { publicPosts } from '../src/lib/publicUrls.js';

const read = file => readFileSync(file, 'utf8');
const { posts } = JSON.parse(read('src/data/publishedPosts.json'));
const { redirects } = JSON.parse(read('vercel.json'));
const entries = buildSitemapEntries({ posts });
const titles = new Set();
assert(read('public/robots.txt').includes(SITE_ORIGIN + '/sitemap_index.xml'));
for (const { loc } of entries) {
  const path = new URL(loc).pathname;
  const html = read('dist' + path + 'index.html');
  assert(html.includes('rel="canonical" href="' + loc + '"'), loc);
  assert(html.includes('property="og:url" content="' + loc + '"'), loc);
  assert.equal(html.match(/<h1\b/g)?.length, 1, loc);
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  assert(title && !titles.has(title), loc);
  titles.add(title);
  if (path === '/') assert.match(title, /best makeup artist in agra/i);
  for (const [, data] of html.matchAll(/<script type="application\/ld\+json">([\s\S]+?)<\/script>/g)) JSON.parse(data);
  assert(!html.includes('href="/blog/hd-vs-airbrush-makeup/"'), loc);
  for (const [, file] of html.matchAll(/(\/looks\/[\w.-]+\.webp) /g)) assert(existsSync('dist' + file), file);
}
const slug = 'hd-vs-airbrush-makeup';
const legacy = { slug, seo: { canonicalUrl: 'https://richamakeovers.com/blog/' + slug + '/' } };
const current = { slug: slug + '-agra', seo: legacy.seo };
assert.equal(publicPosts([legacy])[0].slug, current.slug);
assert.equal(publicPosts([legacy, current]).length, 1);
const guide = '/blog/' + current.slug + '/';
assert(buildSitemapEntries({ posts: [current] }).some(entry => entry.loc === SITE_ORIGIN + guide));
for (const [from, to] of [['/conta', '/contact/'], ['/blog/' + slug, guide]]) {
  for (const source of [from, from + '/']) {
    assert(redirects.some(r => r.source === source && r.permanent && r.destination === to), source);
  }
}
console.log('SEO checks passed for', entries.length, 'sitemap URLs and four redirect rules');
