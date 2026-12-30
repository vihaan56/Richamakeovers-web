import { publicPosts } from '../src/lib/publicUrls.js';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { publicTestimonials } from '../src/lib/publicSettings.js';
import { getAllSettings, listCategories, listPosts } from '../api/_lib/db.js';
import { buildSitemapEntries } from '../api/_lib/sitemap.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const snapshotPath = path.join(rootDir, 'src/data/publishedPosts.json');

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

async function readLocalJsonFallback() {
  // Retain published guides when an offline build has no CMS credentials.
  const snapshot = JSON.parse(await fs.readFile(snapshotPath, 'utf8').catch(() => '{}'));
  if (snapshot.posts?.length && Array.isArray(snapshot.categories)) {
    return {
      posts: snapshot.posts.filter(p => p?.slug && p.isPublished !== false && !String(p._id || '').startsWith('drafts.')),
      categories: snapshot.categories,
    };
  }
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
  let reviews = null;
  let sourceLabel = 'local JSON fallback';

  if (process.env.TURSO_DATABASE_URL?.trim()) {
    try {
      let settings;
      [posts, categories, settings] = await Promise.all([
        listPosts({ publishedOnly: true }),
        listCategories(),
        getAllSettings(),
      ]);
      if (Array.isArray(settings.testimonials)) reviews = publicTestimonials(settings.testimonials);
      sourceLabel = 'Turso database';
    } catch (err) {
      if (process.env.VERCEL_ENV === 'production') throw err;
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

  posts = publicPosts(posts);
  await fs.writeFile(
    snapshotPath,
    JSON.stringify({ generatedAt: new Date().toISOString(), categories, posts }, null, 2) + '\n',
    'utf-8'
  );
  if (reviews) {
    await fs.writeFile(path.join(rootDir, 'src/data/publishedReviews.json'), JSON.stringify(reviews, null, 2) + '\n');
    console.log(`Synced ${reviews.length} published review(s).`);
  }
  const sitemapEntries = buildSitemapEntries({ posts });
  console.log(
    `Validated dynamic sitemap entries for /sitemap_index.xml -> /page-sitemap.xml (${sitemapEntries.length} URLs).`
  );
}

sync();
