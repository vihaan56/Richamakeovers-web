import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const snapshotPath = path.join(rootDir, 'src/data/publishedPosts.json');
const sitemapPath = path.join(rootDir, 'public/sitemap.xml');

const PROJECT_ID = process.env.SANITY_PROJECT_ID || process.env.VITE_SANITY_PROJECT_ID || '';
const DATASET = process.env.SANITY_DATASET || process.env.VITE_SANITY_DATASET || 'production';
const API_VERSION = process.env.VITE_SANITY_API_VERSION || '2025-01-01';
const TEST_BASE_URL = process.env.SANITY_TEST_ENDPOINT || '';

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

function buildSitemapXml(publishedPosts = []) {
  const today = new Date().toISOString().slice(0, 10);
  const coreUrls = [
    { loc: 'https://richamakeovers.com/', lastmod: today, changefreq: 'weekly', priority: '1.0' },
    { loc: 'https://richamakeovers.com/about/', lastmod: today, changefreq: 'monthly', priority: '0.8' },
    { loc: 'https://richamakeovers.com/portfolio/', lastmod: today, changefreq: 'weekly', priority: '0.9' },
    { loc: 'https://richamakeovers.com/prices/', lastmod: today, changefreq: 'monthly', priority: '0.8' },
    { loc: 'https://richamakeovers.com/blog/', lastmod: today, changefreq: 'weekly', priority: '0.9' },
    { loc: 'https://richamakeovers.com/contact/', lastmod: today, changefreq: 'monthly', priority: '0.8' },
  ];

  // Filter strictly for non-draft published posts with slugs
  const articleUrls = publishedPosts
    .filter((p) => p?.slug && !String(p._id || '').startsWith('drafts.'))
    .map((p) => ({
      loc: `https://richamakeovers.com/blog/${p.slug}/`,
      lastmod: (p.updatedAt || p.publishedAt || today).slice(0, 10),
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

async function sync() {
  let posts = [];
  let categories = [];

  if (TEST_BASE_URL || (PROJECT_ID && PROJECT_ID !== 'YOUR_SANITY_PROJECT_ID')) {
    try {
      const [fetchedPosts, fetchedCategories] = await Promise.all([
        querySanity(PUBLISHED_POSTS_QUERY),
        querySanity(CATEGORIES_QUERY),
      ]);
      posts = Array.isArray(fetchedPosts)
        ? fetchedPosts.filter((p) => p?.slug && !String(p._id || '').startsWith('drafts.'))
        : [];
      categories = Array.isArray(fetchedCategories) ? fetchedCategories : [];
      console.log(`Synced ${posts.length} published article(s) and ${categories.length} category(ies) from Sanity.`);
    } catch (err) {
      console.warn('Sanity sync skipped (using existing snapshot):', err.message);
      const existing = JSON.parse(await fs.readFile(snapshotPath, 'utf-8').catch(() => '{}'));
      posts = Array.isArray(existing.posts) ? existing.posts : [];
      categories = Array.isArray(existing.categories) ? existing.categories : [];
    }
  } else {
    const existing = JSON.parse(await fs.readFile(snapshotPath, 'utf-8').catch(() => '{}'));
    posts = Array.isArray(existing.posts) ? existing.posts : [];
    categories = Array.isArray(existing.categories) ? existing.categories : [];
    console.log(`Sanity project ID not configured; keeping snapshot with ${posts.length} published article(s).`);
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
