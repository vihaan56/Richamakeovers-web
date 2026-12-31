import { archivePath, POSTS_PER_PAGE } from '../src/lib/blogPagination.js';
import { fillTemplate } from '../api/_lib/page.js';
import { publicPosts } from '../src/lib/publicUrls.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const snapshotPath = path.join(rootDir, 'src/data/publishedPosts.json');
const serverEntryUrl = pathToFileURL(path.join(rootDir, 'dist-server', 'entry-server.js')).href;

const STATIC_ROUTES = ['/', '/bridal-makeup-agra/', '/party-makeup-agra/', '/engagement-makeup-agra/', '/haldi-sangeet-makeup-agra/', '/about/', '/portfolio/', '/prices/', '/blog/', '/contact/'];

async function prerender() {
  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');

  // Preserve a clean un-hydrated SPA shell for dynamic blog slugs
  const spaShellHtml = template
    .replace('<!--SEO_HEAD-->', '<title>Richa Makeovers</title>')
    .replace('<!--SSR_OUTLET-->', '');
  await fs.writeFile(path.join(distDir, 'app-shell.html'), spaShellHtml, 'utf-8');
  console.log('Generated SPA shell -> dist/app-shell.html');

  // Generate dedicated /admin/index.html shell (noindex, no hydration mismatch)
  const adminShellHtml = template
    .replace(
      '<!--SEO_HEAD-->',
      '<title>Studio Admin | Richa Makeovers</title>\n    <meta name="robots" content="noindex, nofollow" />'
    )
    .replace('<!--SSR_OUTLET-->', '');
  const adminOutPath = path.join(distDir, 'admin', 'index.html');
  await fs.mkdir(path.dirname(adminOutPath), { recursive: true });
  await fs.writeFile(adminOutPath, adminShellHtml, 'utf-8');
  console.log('Generated Admin shell -> dist/admin/index.html');

  const snapshot = JSON.parse(await fs.readFile(snapshotPath, 'utf-8').catch(() => '{"posts":[]}'));
  const publishedPosts = Array.isArray(snapshot.posts)
    ? snapshot.posts.filter((p) => p?.slug && !String(p._id || '').startsWith('drafts.'))
    : [];

  const articleRoutes = publishedPosts.map((p) => `/blog/${p.slug}/`);
  const count = publicPosts(publishedPosts.filter(post => post.isPublished !== false)).length;
  const archives = Array.from({ length: Math.ceil(count / POSTS_PER_PAGE) - 1 }, (_, i) => archivePath(i + 2));
  const allRoutes = [...STATIC_ROUTES, ...archives, ...articleRoutes];

  const { render } = await import(serverEntryUrl);

  for (const route of allRoutes) {
    const { appHtml, headTags } = render(route);
    if (appHtml.includes('<!--$!-->')) throw new Error('Incomplete page: ' + route);
    const html = fillTemplate(template, { appHtml, headTags });
    // A file in dist would hide newer posts, so api/article.js serves the blog list
    // from the database and keeps this copy for when the database is unavailable.
    const outDir = route === '/blog/' || archives.includes(route) ? path.join(rootDir, 'dist-server') : distDir;

    const outPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(outDir, route.replace(/^\/|\/$/g, ''), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, html, 'utf-8');
    console.log(`Pre-rendered ${route} -> ${path.relative(rootDir, outPath)}`);
  }

  await fs.writeFile(path.join(rootDir, 'dist-server', 'article.html'), template);
}

prerender().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
