import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const snapshotPath = path.join(rootDir, 'src/data/publishedPosts.json');
const serverEntryUrl = pathToFileURL(path.join(rootDir, 'dist-server', 'entry-server.js')).href;

const STATIC_ROUTES = ['/', '/about/', '/portfolio/', '/prices/', '/blog/', '/contact/'];

async function prerender() {
  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
  const snapshot = JSON.parse(await fs.readFile(snapshotPath, 'utf-8').catch(() => '{"posts":[]}'));
  const publishedPosts = Array.isArray(snapshot.posts)
    ? snapshot.posts.filter((p) => p?.slug && !String(p._id || '').startsWith('drafts.'))
    : [];

  const articleRoutes = publishedPosts.map((p) => `/blog/${p.slug}/`);
  const allRoutes = [...STATIC_ROUTES, ...articleRoutes];

  const { render } = await import(serverEntryUrl);

  for (const route of allRoutes) {
    const { appHtml, headTags } = render(route);
    const html = template
      .replace('<!--SEO_HEAD-->', headTags)
      .replace('<!--SSR_OUTLET-->', appHtml);

    const outPath =
      route === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, route.replace(/^\/|\/$/g, ''), 'index.html');

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, html, 'utf-8');
    console.log(`Pre-rendered ${route} -> ${path.relative(rootDir, outPath)}`);
  }

  await fs.rm(path.join(rootDir, 'dist-server'), { recursive: true, force: true });
}

prerender().catch((err) => {
  console.error('Pre-render failed:', err);
  process.exit(1);
});
