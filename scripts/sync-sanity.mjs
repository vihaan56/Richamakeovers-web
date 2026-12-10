import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listCategories, listPosts } from '../api/_lib/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const snapshotPath = path.join(rootDir, 'src/data/publishedPosts.json');
const sitemapPath = path.join(rootDir, 'public/sitemap.xml');

const PROJECT_ID = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || '';
const DATASET = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production';
const API_VERSION = process.env.VITE_SANITY_API_VERSION || '2025-01-01';
const TEST_BASE_URL = process.env.SANITY_TEST_ENDPOINT || '';

const PLACEHOLDER_IDS = new Set(['', 'YOUR_SANITY_PROJECT_ID', 'richa-makeovers', 'test-project-123']);

const PUBLISHED_POSTS_QUERY = `*[_type == "post" && !(_id in path("drafts.**")) && defined(slug.current)] | order(coalesce(publishedAt, _createdAt) desc) {
  _id,
  title,
  "slug": slug.current,
  excerpt,
  isFeatured,
  isPopular,
  publishedAt,
  "updatedAt": coalesce(updatedAt, _updatedAt),
  mainImage {
    alt,
    fallbackPath,
    asset->{
      _id,
      url,
      metadata { dimensions { width, height } }
    }
  },
  category->{
    _id,
    title,
    "slug": slug.current,
    description
  },
  author->{
    _id,
    name,
    role,
    bio,
    instagram,
    image {
      alt,
      asset->{ url }
    }
  },
  body[] {
    ...,
    _type == "image" => {
      ...,
      asset->{
        _id,
        url,
        metadata { dimensions { width, height } }
      }
    }
  },
  seo {
    seoTitle,
    seoDescription,
    canonicalUrl
  },
  relatedArticles[]-> {
    _id,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    mainImage {
      alt,
      fallbackPath,
      asset->{ url, metadata { dimensions { width, height } } }
    },
    category->{
      title,
      "slug": slug.current
    }
  }
}`;

const CATEGORIES_QUERY = `*[_type == "category"] | order(coalesce(order, 99) asc, title asc) {
  _id,
  title,
  "slug": slug.current,
  description
}`;

async function querySanity(groq) {
  const endpoint = TEST_BASE_URL
    ? `${TEST_BASE_URL.replace(/\/$/, '')}/v${API_VERSION}/data/query/${DATASET}?query=${encodeURIComponent(groq)}`
    : `https://${PROJECT_ID}.apicdn.sanity.io/v${API_VERSION}/data/query/${DATASET}?query=${encodeURIComponent(groq)}`;

  const res = await fetch(endpoint, { headers: { Accept: 'application/json' } });
  if (!res.ok) {
    throw new Error(`Sanity sync HTTP ${res.status}`);
  }
  const data = await res.json();
  return data.result || [];
}

function getStableLastMod(files = [], fallbackDate = '2026-12-10') {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], {
      cwd: rootDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(out)) {
      return out;
    }
  } catch {
    // Fall back cleanly when git history is unavailable (e.g., shallow build environment)
  }
  return fallbackDate;
}

function buildSitemapXml(publishedPosts = []) {
  const validPosts = publishedPosts.filter(
    (p) => p?.slug && !String(p._id || '').startsWith('drafts.')
  );
  const latestPostDate = validPosts.reduce((latest, p) => {
    const d = String(p.updatedAt || p.publishedAt || '').slice(0, 10);
    return d && d > latest ? d : latest;
  }, '');

  const coreUrls = [
    {
      loc: 'https://richamakeovers.com/',
      lastmod: getStableLastMod(['src/pages/HomePage.jsx', 'src/data/siteData.js'], '2026-12-11'),
      changefreq: 'weekly',
      priority: '1.0',
    },
    {
      loc: 'https://richamakeovers.com/about/',
      lastmod: getStableLastMod(['src/pages/AboutPage.jsx', 'src/data/siteData.js'], '2026-12-08'),
      changefreq: 'monthly',
      priority: '0.8',
    },
    {
      loc: 'https://richamakeovers.com/portfolio/',
      lastmod: getStableLastMod(['src/pages/PortfolioPage.jsx', 'src/data/portfolioData.js'], '2026-12-08'),
      changefreq: 'weekly',
      priority: '0.9',
    },
    {
      loc: 'https://richamakeovers.com/prices/',
      lastmod: getStableLastMod(['src/pages/PricesPage.jsx', 'src/data/siteData.js'], '2026-12-08'),
      changefreq: 'monthly',
      priority: '0.8',
    },
    {
      loc: 'https://richamakeovers.com/blog/',
      lastmod:
        latestPostDate ||
        getStableLastMod(['src/pages/BlogIndexPage.jsx', 'src/data/posts.json'], '2026-12-08'),
      changefreq: 'weekly',
      priority: '0.9',
    },
    {
      loc: 'https://richamakeovers.com/contact/',
      lastmod: getStableLastMod(['src/pages/ContactPage.jsx', 'src/data/siteData.js'], '2026-12-08'),
      changefreq: 'monthly',
      priority: '0.8',
    },
  ];

  const articleUrls = validPosts.map((p) => ({
    loc: `https://richamakeovers.com/blog/${p.slug}/`,
    lastmod: String(p.updatedAt || p.publishedAt || '2026-12-01').slice(0, 10),
    changefreq: 'monthly',
    priority: '0.7',
  }));

  const entries = [...coreUrls, ...articleUrls]
    .map(
      (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`;
}

async function readLocalJsonFallback() {
  const postsRaw = await fs.readFile(path.join(rootDir, 'src/data/posts.json'), 'utf-8').catch(() => '{}');
  const catsRaw = await fs.readFile(path.join(rootDir, 'src/data/categories.json'), 'utf-8').catch(() => '{}');
  const parsedPosts = JSON.parse(postsRaw);
  const parsedCats = JSON.parse(catsRaw);
  const posts = (Array.isArray(parsedPosts.posts) ? parsedPosts.posts : []).filter(
    (p) => p?.slug && p.isPublished !== false && !String(p._id || '').startsWith('drafts.')
  );
  const categories = Array.isArray(parsedCats.categories) ? parsedCats.categories : [];
  return { posts, categories };
}

async function sync() {
  let posts = [];
  let categories = [];
  let sourceLabel = 'local JSON fallback';

  if (process.env.TURSO_DATABASE_URL?.trim()) {
    try {
      [posts, categories] = await Promise.all([
        listPosts({ publishedOnly: true }),
        listCategories(),
      ]);
      sourceLabel = 'Turso database';
    } catch (err) {
      console.warn('Turso sync skipped (falling back to local JSON):', err.message);
      ({ posts, categories } = await readLocalJsonFallback());
    }
  } else {
    ({ posts, categories } = await readLocalJsonFallback());
  }

  if (TEST_BASE_URL || !PLACEHOLDER_IDS.has(PROJECT_ID)) {
    try {
      const [fetchedPosts, fetchedCategories] = await Promise.all([
        querySanity(PUBLISHED_POSTS_QUERY),
        querySanity(CATEGORIES_QUERY),
      ]);
      if (Array.isArray(fetchedPosts) && fetchedPosts.length > 0) {
        posts = fetchedPosts.filter((p) => p?.slug && !String(p._id || '').startsWith('drafts.'));
      }
      if (Array.isArray(fetchedCategories) && fetchedCategories.length > 0) {
        categories = fetchedCategories;
      }
      console.log(`Synced ${posts.length} published article(s) and ${categories.length} category(ies) from Sanity.`);
    } catch (err) {
      console.warn(`Sanity sync skipped (using ${sourceLabel}):`, err.message);
    }
  } else {
    console.log(
      `Synced ${posts.length} published article(s) and ${categories.length} category(ies) from ${sourceLabel}.`
    );
  }

  await fs.writeFile(
    snapshotPath,
    JSON.stringify({ generatedAt: new Date().toISOString(), categories, posts }, null, 2) + '\n',
    'utf-8'
  );
  await fs.writeFile(sitemapPath, buildSitemapXml(posts), 'utf-8');
  console.log(`Updated public/sitemap.xml (${6 + posts.length} URLs).`);
}

sync();
