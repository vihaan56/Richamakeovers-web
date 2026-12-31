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
const bridalPath = '/bridal-makeup-agra/';
const servicePaths = [bridalPath, '/engagement-makeup-agra/', '/haldi-sangeet-makeup-agra/', '/party-makeup-agra/'];
for (const path of servicePaths) {
  assert(entries.some(entry => entry.loc === SITE_ORIGIN + path), path);
  assert(redirects.some(r => r.source === path.slice(0, -1) && r.destination === path && r.permanent), path);
}
assert(entries.some(entry => entry.loc === SITE_ORIGIN + bridalPath));
assert(redirects.some(r => r.source === bridalPath.slice(0, -1) && r.destination === bridalPath && r.permanent));
assert(read('public/robots.txt').includes(SITE_ORIGIN + '/sitemap_index.xml'));
for (const { loc } of entries) {
  const path = new URL(loc).pathname;
  const html = read((path === '/blog/' ? 'dist-server' : 'dist') + path + 'index.html');
  if (path.startsWith('/blog/') && path !== '/blog/') {
    assert(html.includes('richa-markdown'), 'Missing article body at ' + path);
    for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) {
      assert(html.includes('id="' + id + '"'), 'Broken anchor at ' + path + '#' + id);
    }
  }
  assert(html.includes('rel="canonical" href="' + loc + '"'), loc);
  assert(html.includes('property="og:url" content="' + loc + '"'), loc);
  assert.equal(html.match(/<h1\b/g)?.length, 1, loc);
  const title = html.match(/<title>(.+?)<\/title>/)?.[1];
  assert(title && !titles.has(title), loc);
  titles.add(title);
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert(main, path);
  for (const target of [...servicePaths, '/prices/']) {
    assert(html.match(/<header\b[\s\S]*?<\/header>/)[0].includes('href="' + target + '"'), 'Missing menu link ' + target + ' on ' + path);
  }
  // Every main page links to every service page in its content, not only in the menu.
  if (!path.startsWith('/blog/') || path === '/blog/') {
    for (const target of servicePaths) {
      assert(target === path || main.includes('href="' + target + '"'), 'Missing link to ' + target + ' on ' + path);
    }
  }
  // Internal links must lead to a page in the sitemap. Newer articles may be missing from this build.
  for (const [, href] of main.matchAll(/href="(\/(?!\/)[^"#?]*)/g)) {
    if (/^\/(wp-content|blog)\//.test(href)) continue;
    assert(entries.some(entry => entry.loc === SITE_ORIGIN + href), 'Broken link ' + href + ' on ' + path);
  }
  if (path === '/') {
    const description = html.match(/<meta name="description" content="([^"]+)"/)?.[1];
    assert.equal(title, 'Best Makeup Artist in Agra | Richa Makeovers');
    assert.match(description, /best makeup artist in agra/i);
    assert.match(description, /bridal makeup artist/i);
    assert.match(main, /best makeup artist in agra/i);
  }
  if (['/', '/about/', '/portfolio/', '/prices/', '/blog/hd-vs-airbrush-makeup-agra/'].includes(path)) {
    assert(main.includes('href="' + bridalPath + '"'), 'Missing contextual bridal link on ' + path);
  }
  if (path === '/' || path === bridalPath) {
    const reviews = JSON.parse(read('src/data/publishedReviews.json'));
    assert(reviews.length && main.includes(reviews[0].name), 'Missing reviews on ' + path);
  }
  if (['/', bridalPath, '/prices/', '/contact/', '/portfolio/'].includes(path)) {
    assert(main.includes('href="/party-makeup-agra/"'), 'Missing party link on ' + path);
  }
  if ([...servicePaths, '/prices/', '/contact/'].includes(path)) {
    assert(main.includes('reviews on'), 'Missing review proof on ' + path);
  }
  if (servicePaths.includes(path)) {
    const { '@graph': graph } = JSON.parse(html.match(/<script id="structured-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const service = graph.find(item => item['@type'] === 'Service');
    assert.equal(service.url, loc);
    assert.equal(graph.find(item => item['@type'] === 'WebPage').mainEntity['@id'], service['@id']);
  }
  if (path === bridalPath) {
    for (const target of ['/portfolio/', '/prices/', '/about/', '/blog/hd-vs-airbrush-makeup-agra/', '/contact/?service=Bridal%20Makeup']) {
      assert(main.includes('href="' + target + '"'), target);
      assert(existsSync('dist' + new URL(target, SITE_ORIGIN).pathname + 'index.html'), target);
    }
    const { '@graph': graph } = JSON.parse(html.match(/<script id="structured-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
    const page = graph.find(item => item['@type'] === 'WebPage');
    const service = graph.find(item => item['@type'] === 'Service');
    assert.equal(page.mainEntity['@id'], service['@id']);
    assert.equal(service.url, loc);
  }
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
console.log('SEO checks passed for', entries.length, 'sitemap URLs and five redirect rules');
