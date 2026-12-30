import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@libsql/client';
import { PORTFOLIO_ITEMS, BEFORE_AFTER_PAIRS } from '../../src/data/portfolioData.js';
import {
  BUSINESS,
  SERVICES,
  PRICING_PACKAGES,
  CONSULTATION_SERVICES,
  WHY_CHOOSE,
  TESTIMONIALS,
} from '../../src/data/siteData.js';

const SRC_DATA_DIR = fileURLToPath(new URL('../../src/data', import.meta.url));

let clientInstance = null;
let clientConfigKey = '';
let initPromise = null;

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function parsePostBody(raw) {
  if (!raw) return [];
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[') || trimmed.startsWith('"')) {
      const parsed = safeJsonParse(trimmed, null);
      if (Array.isArray(parsed) || typeof parsed === 'string') return parsed;
    }
    return raw;
  }
  return Array.isArray(raw) ? raw : [];
}

function serializePostBody(body) {
  if (typeof body === 'string') return JSON.stringify(body);
  if (Array.isArray(body)) return JSON.stringify(body);
  return '[]';
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function readJsonFile(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    const raw = fs.readFileSync(filePath, 'utf-8');
    if (!raw.trim()) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function maskDatabaseUrl(rawUrl) {
  if (!rawUrl) return 'Not configured';
  if (rawUrl.startsWith('file:') || rawUrl === ':memory:') return rawUrl;
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.protocol}//${parsed.host}`;
  } catch {
    return 'Turso libSQL';
  }
}

function ensureLocalEnvLoaded() {
  if (process.env.VERCEL || process.env.TURSO_DATABASE_URL?.trim()) {
    return;
  }

  for (const envName of ['.env.local', '.env']) {
    const envPath = path.resolve(process.cwd(), envName);
    if (!fs.existsSync(envPath)) continue;
    try {
      const lines = fs.readFileSync(envPath, 'utf-8').split(/\r?\n/);
      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || line.startsWith('#')) continue;
        const eqIdx = line.indexOf('=');
        if (eqIdx <= 0) continue;
        const key = line.slice(0, eqIdx).trim();
        let value = line.slice(eqIdx + 1).trim();
        if (
          (value.startsWith('"') && value.endsWith('"')) ||
          (value.startsWith("'") && value.endsWith("'"))
        ) {
          value = value.slice(1, -1);
        }
        if (!process.env[key]?.trim() && value) {
          process.env[key] = value;
        }
      }
    } catch {
      // Ignore unreadable local env files; missing URL is reported below
    }
  }
}

function getClient() {
  ensureLocalEnvLoaded();
  const url = process.env.TURSO_DATABASE_URL?.trim();
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;

  if (!url) {
    throw Object.assign(
      new Error('TURSO_DATABASE_URL is not configured. Check your local .env or Vercel environment variables.'),
      { statusCode: 500 }
    );
  }

  const nextKey = `${url}|${authToken || ''}`;
  if (!clientInstance || clientConfigKey !== nextKey) {
    clientInstance = createClient({ url, authToken });
    clientConfigKey = nextKey;
    initPromise = null;
  }

  return clientInstance;
}

export const SCHEMA_STATEMENTS = [
  'PRAGMA foreign_keys = ON',
  `CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 10,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS posts (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    excerpt TEXT NOT NULL DEFAULT '',
    main_image_url TEXT DEFAULT NULL,
    main_image_alt TEXT NOT NULL DEFAULT '',
    main_image_width INTEGER DEFAULT NULL,
    main_image_height INTEGER DEFAULT NULL,
    category_slug TEXT DEFAULT NULL,
    author_name TEXT NOT NULL DEFAULT 'Richa Chhabra',
    author_role TEXT NOT NULL DEFAULT 'Bridal Makeup Artist · Agra',
    author_bio TEXT NOT NULL DEFAULT '',
    author_instagram TEXT NOT NULL DEFAULT 'https://www.instagram.com/richa_makeovers_/',
    author_image_url TEXT DEFAULT '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp',
    body_json TEXT NOT NULL DEFAULT '[]',
    is_published INTEGER NOT NULL DEFAULT 1,
    is_featured INTEGER NOT NULL DEFAULT 0,
    is_popular INTEGER NOT NULL DEFAULT 0,
    related_articles_json TEXT NOT NULL DEFAULT '[]',
    seo_title TEXT NOT NULL DEFAULT '',
    seo_description TEXT NOT NULL DEFAULT '',
    canonical_url TEXT NOT NULL DEFAULT '',
    published_at TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (category_slug) REFERENCES categories(slug) ON UPDATE CASCADE ON DELETE SET NULL
  )`,
  `CREATE TABLE IF NOT EXISTS portfolio_items (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    category TEXT NOT NULL DEFAULT 'Bridal',
    image_url TEXT NOT NULL,
    full_image_url TEXT DEFAULT NULL,
    alt TEXT NOT NULL DEFAULT '',
    width INTEGER DEFAULT 1000,
    height INTEGER DEFAULT 1333,
    sort_order INTEGER NOT NULL DEFAULT 10,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT NOT NULL,
    service TEXT NOT NULL DEFAULT '',
    event_date TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'new',
    notes TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS image_files (
    id TEXT PRIMARY KEY,
    mime_type TEXT NOT NULL,
    content BLOB NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS media_assets (
    id TEXT PRIMARY KEY,
    filename TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
    size_bytes INTEGER NOT NULL DEFAULT 0,
    alt TEXT NOT NULL DEFAULT '',
    folder TEXT NOT NULL DEFAULT 'uploads',
    created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    client TEXT PRIMARY KEY,
    attempts INTEGER NOT NULL,
    reset_at INTEGER NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS idx_posts_published_date ON posts(is_published, published_at DESC)',
  'CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_slug)',
  'CREATE INDEX IF NOT EXISTS idx_portfolio_order ON portfolio_items(is_published, sort_order ASC)',
  'CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at DESC)',
];

export async function ensureSchema(client) {
  await client.batch(SCHEMA_STATEMENTS, 'write');
}

async function seedInitialData(client) {
  const now = new Date().toISOString();

  // Check all table counts once
  const [catRes, postRes, portRes, setRes] = await Promise.all([
    client.execute('SELECT COUNT(*) AS count FROM categories'),
    client.execute('SELECT COUNT(*) AS count FROM posts'),
    client.execute('SELECT COUNT(*) AS count FROM portfolio_items'),
    client.execute("SELECT COUNT(*) AS count, COUNT(CASE WHEN key = 'testimonials' THEN 1 END) AS reviews FROM site_settings"),
  ]);

  const catCount = Number(catRes.rows[0]?.count || 0);
  const postCount = Number(postRes.rows[0]?.count || 0);
  const portfolioCount = Number(portRes.rows[0]?.count || 0);
  const settingsCount = Number(setRes.rows[0]?.count || 0);

  if (settingsCount && !Number(setRes.rows[0].reviews)) {
    await client.execute({
      sql: "INSERT OR IGNORE INTO site_settings (key, value_json, updated_at) VALUES ('testimonials', ?, ?)",
      args: [JSON.stringify(TESTIMONIALS), now],
    });
  }

  if (catCount > 0 && postCount > 0 && portfolioCount > 0 && settingsCount > 0) {
    return;
  }

  const tx = await client.transaction('write');
  try {
    if (catCount === 0) {
      const srcCats = readJsonFile(path.join(SRC_DATA_DIR, 'categories.json'), { categories: [] });
      const dataCats = readJsonFile(path.resolve(process.cwd(), 'data/categories.json'), { categories: [] });
      const mergedMap = new Map();
      for (const c of [...(srcCats.categories || []), ...(dataCats.categories || [])]) {
        if (c?.slug && !mergedMap.has(c.slug)) {
          mergedMap.set(c.slug, c);
        }
      }
      let order = 1;
      for (const c of mergedMap.values()) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [
            c._id || `cat-${c.slug}`,
            c.title || c.slug,
            c.slug,
            c.description || '',
            order++,
            c.createdAt || now,
            c.createdAt || now,
          ],
        });
      }
    }

    if (postCount === 0) {
      const srcPosts = readJsonFile(path.join(SRC_DATA_DIR, 'posts.json'), { posts: [] });
      const publishedSnap = readJsonFile(path.join(SRC_DATA_DIR, 'publishedPosts.json'), { posts: [] });
      const postMap = new Map();
      for (const p of [...(srcPosts.posts || []), ...(publishedSnap.posts || [])]) {
        if (p?.slug && !postMap.has(p.slug)) {
          postMap.set(p.slug, p);
        }
      }

      for (const p of postMap.values()) {
        const catSlug = p.category?.slug || (typeof p.category === 'string' ? p.category : null);
        if (catSlug) {
          await tx.execute({
            sql: `INSERT OR IGNORE INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
                  VALUES (?, ?, ?, '', 99, ?, ?)`,
            args: [p.category?._id || `cat-${catSlug}`, p.category?.title || catSlug, catSlug, now, now],
          });
        }

        await tx.execute({
          sql: `INSERT OR IGNORE INTO posts (
            id, title, slug, excerpt, main_image_url, main_image_alt, main_image_width, main_image_height,
            category_slug, author_name, author_role, author_bio, author_instagram, author_image_url,
            body_json, is_published, is_featured, is_popular, related_articles_json,
            seo_title, seo_description, canonical_url, published_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            p._id || `post-${p.slug}`,
            p.title || 'Untitled Post',
            p.slug,
            p.excerpt || '',
            p.mainImage?.asset?.url || p.mainImage?.fallbackPath || null,
            p.mainImage?.alt || p.title || '',
            p.mainImage?.asset?.metadata?.dimensions?.width || null,
            p.mainImage?.asset?.metadata?.dimensions?.height || null,
            catSlug,
            p.author?.name || 'Richa Chhabra',
            p.author?.role || 'Bridal Makeup Artist · Agra',
            p.author?.bio || 'Founder of Richa Makeovers in Agra, specializing in personalized bridal, HD, airbrush, and party makeup.',
            p.author?.instagram || 'https://www.instagram.com/richa_makeovers_/',
            p.author?.image?.asset?.url || '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp',
            JSON.stringify(Array.isArray(p.body) ? p.body : []),
            p.isPublished === false ? 0 : 1,
            p.isFeatured ? 1 : 0,
            p.isPopular ? 1 : 0,
            JSON.stringify(Array.isArray(p.relatedArticles) ? p.relatedArticles : []),
            p.seo?.seoTitle || '',
            p.seo?.seoDescription || '',
            p.seo?.canonicalUrl || '',
            p.publishedAt || p.createdAt || now,
            p.createdAt || now,
            p.updatedAt || now,
          ],
        });
      }
    }

    if (portfolioCount === 0) {
      for (let index = 0; index < PORTFOLIO_ITEMS.length; index++) {
        const item = PORTFOLIO_ITEMS[index];
        await tx.execute({
          sql: `INSERT OR IGNORE INTO portfolio_items (
            id, title, slug, category, image_url, full_image_url, alt, width, height, sort_order, is_published, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`,
          args: [
            item.id || `portfolio-${index + 1}`,
            item.title,
            slugify(item.id || item.title) || `look-${index + 1}`,
            item.category || 'Bridal',
            item.src,
            item.fullSrc || item.src,
            item.alt || item.title,
            item.width || 1000,
            item.height || 1333,
            (index + 1) * 10,
            now,
            now,
          ],
        });
      }
    }

    if (settingsCount === 0) {
      const defaults = {
        business: BUSINESS,
        services: SERVICES,
        pricing: PRICING_PACKAGES,
        consultationServices: CONSULTATION_SERVICES,
        whyChoose: WHY_CHOOSE,
        testimonials: TESTIMONIALS,
        beforeAfter: BEFORE_AFTER_PAIRS,
      };
      for (const [k, v] of Object.entries(defaults)) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO site_settings (key, value_json, updated_at)
                VALUES (?, ?, ?)`,
          args: [k, JSON.stringify(v), now],
        });
      }
    }

    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }
}

export async function getDb() {
  const client = getClient();
  if (!initPromise) {
    initPromise = (async () => {
      await ensureSchema(client);
      await seedInitialData(client);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  await initPromise;
  return client;
}

// ---------- Mappers ----------

function formatCategoryRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || '',
    order: Number(row.sort_order ?? 10),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatPostRow(row, categoriesBySlug) {
  const cat = row.category_slug ? categoriesBySlug.get(row.category_slug) : null;
  const fallbackImg = row.main_image_url || null;
  return {
    _id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt || '',
    mainImage: fallbackImg
      ? {
          alt: row.main_image_alt || row.title,
          asset: {
            _id: `img-${row.id}`,
            url: fallbackImg,
            ...(row.main_image_width && row.main_image_height
              ? {
                  metadata: {
                    dimensions: {
                      width: Number(row.main_image_width),
                      height: Number(row.main_image_height),
                    },
                  },
                }
              : {}),
          },
          fallbackPath: fallbackImg,
        }
      : null,
    category: cat
      ? { _id: cat._id, title: cat.title, slug: cat.slug, description: cat.description }
      : row.category_slug
        ? { _id: `cat-${row.category_slug}`, title: row.category_slug, slug: row.category_slug }
        : null,
    author: {
      _id: 'author-richa',
      name: row.author_name || 'Richa Chhabra',
      role: row.author_role || 'Bridal Makeup Artist · Agra',
      bio:
        row.author_bio ||
        'Founder of Richa Makeovers in Agra, specializing in personalized bridal, HD, airbrush, and party makeup.',
      instagram: row.author_instagram || 'https://www.instagram.com/richa_makeovers_/',
      image: row.author_image_url
        ? {
            alt: row.author_name || 'Richa Chhabra',
            asset: { url: row.author_image_url },
          }
        : null,
    },
    body: parsePostBody(row.body_json),
    isPublished: Boolean(row.is_published),
    isFeatured: Boolean(row.is_featured),
    isPopular: Boolean(row.is_popular),
    relatedArticles: safeJsonParse(row.related_articles_json, []),
    publishedAt: row.published_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    seo: {
      seoTitle: row.seo_title || '',
      seoDescription: row.seo_description || '',
      canonicalUrl: row.canonical_url || '',
    },
  };
}

function formatPortfolioRow(row) {
  return {
    _id: row.id,
    title: row.title,
    slug: { current: row.slug },
    category: row.category,
    order: Number(row.sort_order ?? 10),
    isPublished: Boolean(row.is_published),
    image: {
      alt: row.alt || row.title,
      asset: {
        _id: row.id,
        url: row.image_url,
        fullUrl: row.full_image_url || row.image_url,
        metadata: {
          dimensions: {
            width: Number(row.width || 1000),
            height: Number(row.height || 1333),
          },
        },
      },
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatInquiryRow(row) {
  return {
    _id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    service: row.service,
    eventDate: row.event_date,
    message: row.message,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatMediaAssetRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    filename: row.filename,
    url: row.url,
    mime_type: row.mime_type,
    size_bytes: Number(row.size_bytes ?? 0),
    alt: row.current_alt ?? row.alt,
    folder: row.folder,
    created_at: row.created_at,
  };
}

// ---------- Categories CRUD ----------

export async function listCategories() {
  const db = await getDb();
  const res = await db.execute('SELECT * FROM categories ORDER BY sort_order ASC, title ASC');
  return res.rows.map(formatCategoryRow);
}

export async function createCategory({ title, slug, description = '', order = 10 }) {
  const db = await getDb();
  const finalSlug = slugify(slug || title);
  if (!title || !finalSlug) {
    throw Object.assign(new Error('Category title is required.'), { statusCode: 400 });
  }
  const existing = await db.execute({
    sql: 'SELECT id FROM categories WHERE slug = ?',
    args: [finalSlug],
  });
  if (existing.rows.length > 0) {
    throw Object.assign(new Error('A category with this slug already exists.'), { statusCode: 409 });
  }

  const now = new Date().toISOString();
  const id = `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)`,
    args: [id, title.trim(), finalSlug, String(description || ''), Number(order) || 10, now, now],
  });

  const created = await db.execute({ sql: 'SELECT * FROM categories WHERE id = ?', args: [id] });
  return formatCategoryRow(created.rows[0]);
}

export async function updateCategory(id, patch) {
  const db = await getDb();
  const existingRes = await db.execute({ sql: 'SELECT * FROM categories WHERE id = ?', args: [id] });
  const existing = existingRes.rows[0];
  if (!existing) {
    throw Object.assign(new Error('Category not found.'), { statusCode: 404 });
  }

  const nextTitle = patch.title !== undefined ? String(patch.title).trim() : existing.title;
  const nextSlug = patch.slug !== undefined ? slugify(patch.slug) : existing.slug;
  const nextDesc = patch.description !== undefined ? String(patch.description) : existing.description;
  const nextOrder = patch.order !== undefined ? Number(patch.order) : Number(existing.sort_order);

  if (!nextTitle || !nextSlug) {
    throw Object.assign(new Error('Category title and slug cannot be empty.'), { statusCode: 400 });
  }

  if (nextSlug !== existing.slug) {
    const conflict = await db.execute({
      sql: 'SELECT id FROM categories WHERE slug = ? AND id != ?',
      args: [nextSlug, id],
    });
    if (conflict.rows.length > 0) {
      throw Object.assign(new Error('A category with this slug already exists.'), { statusCode: 409 });
    }
  }

  const now = new Date().toISOString();
  await db.execute({
    sql: `UPDATE categories
          SET title = ?, slug = ?, description = ?, sort_order = ?, updated_at = ?
          WHERE id = ?`,
    args: [nextTitle, nextSlug, nextDesc, nextOrder, now, id],
  });

  const updated = await db.execute({ sql: 'SELECT * FROM categories WHERE id = ?', args: [id] });
  return formatCategoryRow(updated.rows[0]);
}

export async function deleteCategory(id) {
  const db = await getDb();
  const res = await db.execute({ sql: 'DELETE FROM categories WHERE id = ?', args: [id] });
  if (res.rowsAffected === 0) {
    throw Object.assign(new Error('Category not found.'), { statusCode: 404 });
  }
}

// ---------- Posts CRUD ----------

export async function listPosts({ publishedOnly = false } = {}) {
  const db = await getDb();
  const [categories, postsRes] = await Promise.all([
    listCategories(),
    db.execute(
      publishedOnly
        ? 'SELECT * FROM posts WHERE is_published = 1 ORDER BY published_at DESC, created_at DESC'
        : 'SELECT * FROM posts ORDER BY published_at DESC, created_at DESC'
    ),
  ]);
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c]));
  return postsRes.rows.map((row) => formatPostRow(row, categoriesBySlug));
}

export async function getPostBySlug(slug, { publishedOnly = false } = {}) {
  const db = await getDb();
  const [categories, postRes] = await Promise.all([
    listCategories(),
    db.execute({
      sql: publishedOnly
        ? 'SELECT * FROM posts WHERE slug = ? AND is_published = 1'
        : 'SELECT * FROM posts WHERE slug = ?',
      args: [slug],
    }),
  ]);
  const row = postRes.rows[0];
  if (!row) return null;
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c]));
  return formatPostRow(row, categoriesBySlug);
}

async function ensureCategoryExists(executor, categoryInput) {
  if (!categoryInput) return null;
  const rawSlug = typeof categoryInput === 'string' ? categoryInput : categoryInput.slug;
  const rawTitle = typeof categoryInput === 'string' ? categoryInput : categoryInput.title || rawSlug;
  const catSlug = slugify(rawSlug || rawTitle);
  if (!catSlug) return null;

  const existing = await executor.execute({
    sql: 'SELECT slug FROM categories WHERE slug = ?',
    args: [catSlug],
  });
  if (existing.rows.length === 0) {
    const now = new Date().toISOString();
    await executor.execute({
      sql: `INSERT OR IGNORE INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
            VALUES (?, ?, ?, '', 99, ?, ?)`,
      args: [`cat-${catSlug}`, rawTitle || catSlug, catSlug, now, now],
    });
  }
  return catSlug;
}

export async function createPost(input) {
  const db = await getDb();
  const title = String(input.title || '').trim();
  const excerpt = String(input.excerpt || '').trim();
  if (!title || !excerpt) {
    throw Object.assign(new Error('Title and excerpt are required.'), { statusCode: 400 });
  }

  const finalSlug = slugify(input.slug || title);
  if (!finalSlug) {
    throw Object.assign(new Error('Valid slug is required.'), { statusCode: 400 });
  }

  const existing = await db.execute({
    sql: 'SELECT id FROM posts WHERE slug = ?',
    args: [finalSlug],
  });
  if (existing.rows.length > 0) {
    throw Object.assign(new Error('A post with this slug already exists.'), { statusCode: 409 });
  }

  const now = new Date().toISOString();
  const id = `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const mainImageUrl = input.mainImage?.asset?.url || input.mainImage?.fallbackPath || input.mainImageUrl || null;
  const mainImageAlt = input.mainImage?.alt || input.mainImageAlt || title;
  const mainImageWidth = input.mainImage?.asset?.metadata?.dimensions?.width || null;
  const mainImageHeight = input.mainImage?.asset?.metadata?.dimensions?.height || null;

  const tx = await db.transaction('write');
  try {
    const catSlug = await ensureCategoryExists(tx, input.category);

    await tx.execute({
      sql: `INSERT INTO posts (
        id, title, slug, excerpt, main_image_url, main_image_alt, main_image_width, main_image_height,
        category_slug, author_name, author_role, author_bio, author_instagram, author_image_url,
        body_json, is_published, is_featured, is_popular, related_articles_json,
        seo_title, seo_description, canonical_url, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        title,
        finalSlug,
        excerpt,
        mainImageUrl,
        mainImageAlt,
        mainImageWidth,
        mainImageHeight,
        catSlug,
        input.author?.name || 'Richa Chhabra',
        input.author?.role || 'Bridal Makeup Artist · Agra',
        input.author?.bio || 'Founder of Richa Makeovers in Agra, specializing in personalized bridal, HD, airbrush, and party makeup.',
        input.author?.instagram || 'https://www.instagram.com/richa_makeovers_/',
        input.author?.image?.asset?.url || '/wp-content/uploads/2026/01/WhatsApp-Image-2026-01-03-at-16.04.20.webp',
        serializePostBody(input.body),
        input.isPublished !== false ? 1 : 0,
        input.isFeatured === true ? 1 : 0,
        input.isPopular === true ? 1 : 0,
        JSON.stringify(Array.isArray(input.relatedArticles) ? input.relatedArticles : []),
        input.seo?.seoTitle || '',
        input.seo?.seoDescription || '',
        input.seo?.canonicalUrl || '',
        input.publishedAt ? new Date(input.publishedAt).toISOString() : now,
        now,
        now,
      ],
    });
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }

  const [categories, created] = await Promise.all([
    listCategories(),
    db.execute({ sql: 'SELECT * FROM posts WHERE id = ?', args: [id] }),
  ]);
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c]));
  return formatPostRow(created.rows[0], categoriesBySlug);
}

export async function updatePost(id, patch) {
  const db = await getDb();
  const existingRes = await db.execute({ sql: 'SELECT * FROM posts WHERE id = ?', args: [id] });
  const existing = existingRes.rows[0];
  if (!existing) {
    throw Object.assign(new Error('Post not found.'), { statusCode: 404 });
  }

  const nextTitle = patch.title !== undefined ? String(patch.title).trim() : existing.title;
  const nextSlug = patch.slug !== undefined ? slugify(patch.slug) : existing.slug;
  if (!nextTitle || !nextSlug) {
    throw Object.assign(new Error('Title and slug cannot be empty.'), { statusCode: 400 });
  }

  if (nextSlug !== existing.slug) {
    const conflict = await db.execute({
      sql: 'SELECT id FROM posts WHERE slug = ? AND id != ?',
      args: [nextSlug, id],
    });
    if (conflict.rows.length > 0) {
      throw Object.assign(new Error('A post with this slug already exists.'), { statusCode: 409 });
    }
  }

  const nextMainImageUrl =
    patch.mainImage !== undefined
      ? patch.mainImage?.asset?.url || patch.mainImage?.fallbackPath || null
      : existing.main_image_url;
  const nextMainImageAlt =
    patch.mainImage !== undefined ? patch.mainImage?.alt || nextTitle : existing.main_image_alt;

  const now = new Date().toISOString();
  const tx = await db.transaction('write');
  try {
    const catSlug =
      patch.category !== undefined
        ? await ensureCategoryExists(tx, patch.category)
        : existing.category_slug;

    await tx.execute({
      sql: `UPDATE posts SET
        title = ?,
        slug = ?,
        excerpt = ?,
        main_image_url = ?,
        main_image_alt = ?,
        category_slug = ?,
        author_name = ?,
        author_role = ?,
        author_bio = ?,
        author_instagram = ?,
        author_image_url = ?,
        body_json = ?,
        is_published = ?,
        is_featured = ?,
        is_popular = ?,
        related_articles_json = ?,
        seo_title = ?,
        seo_description = ?,
        canonical_url = ?,
        published_at = ?,
        updated_at = ?
      WHERE id = ?`,
      args: [
        nextTitle,
        nextSlug,
        patch.excerpt !== undefined ? String(patch.excerpt).trim() : existing.excerpt,
        nextMainImageUrl,
        nextMainImageAlt,
        catSlug,
        patch.author?.name ?? existing.author_name,
        patch.author?.role ?? existing.author_role,
        patch.author?.bio ?? existing.author_bio,
        patch.author?.instagram ?? existing.author_instagram,
        patch.author?.image?.asset?.url ?? existing.author_image_url,
        patch.body !== undefined
          ? serializePostBody(patch.body)
          : existing.body_json,
        patch.isPublished !== undefined ? (patch.isPublished ? 1 : 0) : existing.is_published,
        patch.isFeatured !== undefined ? (patch.isFeatured ? 1 : 0) : existing.is_featured,
        patch.isPopular !== undefined ? (patch.isPopular ? 1 : 0) : existing.is_popular,
        patch.relatedArticles !== undefined
          ? JSON.stringify(Array.isArray(patch.relatedArticles) ? patch.relatedArticles : [])
          : existing.related_articles_json,
        patch.seo?.seoTitle ?? existing.seo_title,
        patch.seo?.seoDescription ?? existing.seo_description,
        patch.seo?.canonicalUrl ?? existing.canonical_url,
        patch.publishedAt ? new Date(patch.publishedAt).toISOString() : existing.published_at,
        now,
        id,
      ],
    });
    await tx.commit();
  } catch (err) {
    await tx.rollback();
    throw err;
  }

  const [categories, updated] = await Promise.all([
    listCategories(),
    db.execute({ sql: 'SELECT * FROM posts WHERE id = ?', args: [id] }),
  ]);
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c]));
  return formatPostRow(updated.rows[0], categoriesBySlug);
}

export async function deletePost(id) {
  const db = await getDb();
  const res = await db.execute({ sql: 'DELETE FROM posts WHERE id = ?', args: [id] });
  if (res.rowsAffected === 0) {
    throw Object.assign(new Error('Post not found.'), { statusCode: 404 });
  }
}

// ---------- Portfolio CRUD ----------

export async function listPortfolioItems({ publishedOnly = false } = {}) {
  const db = await getDb();
  const sql = publishedOnly
    ? 'SELECT * FROM portfolio_items WHERE is_published = 1 ORDER BY sort_order ASC, created_at ASC'
    : 'SELECT * FROM portfolio_items ORDER BY sort_order ASC, created_at ASC';
  const res = await db.execute(sql);
  return res.rows.map(formatPortfolioRow);
}

export async function createPortfolioItem(input) {
  const db = await getDb();
  const title = String(input.title || '').trim();
  const imageUrl = String(input.imageUrl || input.src || '').trim();
  if (!title || !imageUrl) {
    throw Object.assign(new Error('Title and image are required.'), { statusCode: 400 });
  }

  let finalSlug = slugify(input.slug || title);
  if (!finalSlug) finalSlug = `look-${Date.now()}`;

  const existing = await db.execute({
    sql: 'SELECT id FROM portfolio_items WHERE slug = ?',
    args: [finalSlug],
  });
  if (existing.rows.length > 0) {
    finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
  }

  const now = new Date().toISOString();
  const id = `port-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  await db.execute({
    sql: `INSERT INTO portfolio_items (
      id, title, slug, category, image_url, full_image_url, alt, width, height, sort_order, is_published, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    args: [
      id,
      title,
      finalSlug,
      input.category || 'Bridal',
      imageUrl,
      input.fullImageUrl || imageUrl,
      String(input.alt || title),
      Number(input.width) || 1000,
      Number(input.height) || 1333,
      Number(input.order) || 10,
      input.isPublished !== false ? 1 : 0,
      now,
      now,
    ],
  });

  const created = await db.execute({ sql: 'SELECT * FROM portfolio_items WHERE id = ?', args: [id] });
  return formatPortfolioRow(created.rows[0]);
}

export async function updatePortfolioItem(id, patch) {
  const db = await getDb();
  const existingRes = await db.execute({
    sql: 'SELECT * FROM portfolio_items WHERE id = ?',
    args: [id],
  });
  const existing = existingRes.rows[0];
  if (!existing) {
    throw Object.assign(new Error('Portfolio item not found.'), { statusCode: 404 });
  }

  const nextTitle = patch.title !== undefined ? String(patch.title).trim() : existing.title;
  const rawSlug = typeof patch.slug === 'object' ? patch.slug?.current : patch.slug;
  const nextSlug = rawSlug !== undefined ? slugify(rawSlug) : existing.slug;
  if (!nextTitle || !nextSlug) {
    throw Object.assign(new Error('Title and slug cannot be empty.'), { statusCode: 400 });
  }

  if (nextSlug !== existing.slug) {
    const conflict = await db.execute({
      sql: 'SELECT id FROM portfolio_items WHERE slug = ? AND id != ?',
      args: [nextSlug, id],
    });
    if (conflict.rows.length > 0) {
      throw Object.assign(new Error('A portfolio item with this slug already exists.'), {
        statusCode: 409,
      });
    }
  }

  const nextImageUrl = patch.imageUrl ? String(patch.imageUrl).trim() : existing.image_url;
  const nextFullImageUrl = nextImageUrl === existing.image_url ? existing.full_image_url : nextImageUrl;
  const now = new Date().toISOString();

  await db.execute({
    sql: `UPDATE portfolio_items SET
      title = ?,
      slug = ?,
      category = ?,
      image_url = ?,
      full_image_url = ?,
      width = ?, height = ?,
      alt = ?,
      sort_order = ?,
      is_published = ?,
      updated_at = ?
    WHERE id = ?`,
    args: [
      nextTitle,
      nextSlug,
      patch.category !== undefined ? patch.category : existing.category,
      nextImageUrl,
      nextFullImageUrl,
      Number(patch.width) || existing.width, Number(patch.height) || existing.height,
      patch.alt !== undefined ? String(patch.alt) : existing.alt,
      patch.order !== undefined ? Number(patch.order) : Number(existing.sort_order),
      patch.isPublished !== undefined ? (patch.isPublished ? 1 : 0) : existing.is_published,
      now,
      id,
    ],
  });

  const updated = await db.execute({ sql: 'SELECT * FROM portfolio_items WHERE id = ?', args: [id] });
  return formatPortfolioRow(updated.rows[0]);
}

export async function deletePortfolioItem(id) {
  const db = await getDb();
  const res = await db.execute({ sql: 'DELETE FROM portfolio_items WHERE id = ?', args: [id] });
  if (res.rowsAffected === 0) {
    throw Object.assign(new Error('Portfolio item not found.'), { statusCode: 404 });
  }
}

// ---------- Admin sign-in limit ----------

// Counts the attempt before the password is checked, so parallel guesses cannot slip through.
export async function countLoginAttempt(client, windowMs) {
  const db = await getDb();
  const now = Date.now();
  await db.execute({ sql: 'DELETE FROM login_attempts WHERE reset_at <= ?', args: [now] });
  const res = await db.execute({
    sql: `INSERT INTO login_attempts (client, attempts, reset_at) VALUES (?, 1, ?)
          ON CONFLICT(client) DO UPDATE SET attempts = attempts + 1
          RETURNING attempts, reset_at`,
    args: [client, now + windowMs],
  });
  return { attempts: Number(res.rows[0].attempts), waitMs: Number(res.rows[0].reset_at) - now };
}

export async function clearLoginAttempts(client) {
  const db = await getDb();
  await db.execute({ sql: 'DELETE FROM login_attempts WHERE client = ?', args: [client] });
}

// ---------- Inquiries CRUD ----------

export async function listInquiries() {
  const db = await getDb();
  const res = await db.execute('SELECT * FROM inquiries ORDER BY created_at DESC');
  return res.rows.map(formatInquiryRow);
}

export async function createInquiry({ name, phone, email, service = '', eventDate = '', message = '' }) {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO inquiries (id, name, phone, email, service, event_date, message, status, notes, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?)`,
    args: [
      id,
      String(name).trim(),
      String(phone).trim(),
      String(email).trim(),
      String(service || '').trim(),
      String(eventDate || '').trim(),
      String(message || '').trim(),
      now,
      now,
    ],
  });
  const created = await db.execute({ sql: 'SELECT * FROM inquiries WHERE id = ?', args: [id] });
  return formatInquiryRow(created.rows[0]);
}

export async function updateInquiry(id, patch) {
  const db = await getDb();
  const existingRes = await db.execute({ sql: 'SELECT * FROM inquiries WHERE id = ?', args: [id] });
  const existing = existingRes.rows[0];
  if (!existing) {
    throw Object.assign(new Error('Inquiry not found.'), { statusCode: 404 });
  }
  const now = new Date().toISOString();
  await db.execute({
    sql: 'UPDATE inquiries SET status = ?, notes = ?, updated_at = ? WHERE id = ?',
    args: [
      patch.status !== undefined ? String(patch.status) : existing.status,
      patch.notes !== undefined ? String(patch.notes) : existing.notes,
      now,
      id,
    ],
  });
  const updated = await db.execute({ sql: 'SELECT * FROM inquiries WHERE id = ?', args: [id] });
  return formatInquiryRow(updated.rows[0]);
}

export async function deleteInquiry(id) {
  const db = await getDb();
  const res = await db.execute({ sql: 'DELETE FROM inquiries WHERE id = ?', args: [id] });
  if (res.rowsAffected === 0) {
    throw Object.assign(new Error('Inquiry not found.'), { statusCode: 404 });
  }
}

// ---------- Media Assets ----------

export async function listMediaAssets() {
  const db = await getDb();
  const res = await db.execute(`SELECT m.*,
    COALESCE((SELECT alt FROM portfolio_items WHERE image_url = m.url LIMIT 1),
      (SELECT main_image_alt FROM posts WHERE main_image_url = m.url LIMIT 1),
      (SELECT json_extract(j.value, '$.alt') FROM site_settings s, json_each(s.value_json) j
       WHERE s.key = 'testimonials' AND json_extract(j.value, '$.screenshot') = m.url LIMIT 1),
      m.alt) AS current_alt
    FROM media_assets m ORDER BY m.created_at DESC`);
  return res.rows.map(formatMediaAssetRow);
}

export async function recordMediaAsset({
  filename,
  url,
  mimeType = 'image/jpeg',
  sizeBytes = 0,
  alt = '',
  folder = 'blog-images',
}) {
  const db = await getDb();
  const now = new Date().toISOString();
  const id = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db.execute({
    sql: `INSERT INTO media_assets (id, filename, url, mime_type, size_bytes, alt, folder, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(url) DO UPDATE SET
            filename = excluded.filename,
            mime_type = excluded.mime_type,
            size_bytes = excluded.size_bytes,
            alt = excluded.alt,
            folder = excluded.folder`,
    args: [id, filename, url, mimeType, sizeBytes, alt, folder, now],
  });
  const saved = await db.execute({ sql: 'SELECT * FROM media_assets WHERE url = ?', args: [url] });
  return formatMediaAssetRow(saved.rows[0]);
}

// ---------- Site Settings ----------

export async function getAllSettings() {
  const db = await getDb();
  const res = await db.execute('SELECT key, value_json, updated_at FROM site_settings');
  const result = {};
  for (const row of res.rows) {
    result[row.key] = safeJsonParse(row.value_json, null);
  }
  return result;
}

export async function updateSetting(key, value) {
  const db = await getDb();
  if (!key) throw Object.assign(new Error('Setting key is required.'), { statusCode: 400 });
  const now = new Date().toISOString();
  await db.execute({
    sql: `INSERT INTO site_settings (key, value_json, updated_at)
          VALUES (?, ?, ?)
          ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
    args: [key, JSON.stringify(value), now],
  });
  return value;
}

// ---------- Database Summary & Backup ----------

export async function getDatabaseStats() {
  const db = await getDb();
  const [
    posts,
    publishedPosts,
    categories,
    portfolio,
    publishedPortfolio,
    inquiries,
    newInquiries,
    mediaAssets,
  ] = await Promise.all([
    db.execute('SELECT COUNT(*) AS c FROM posts'),
    db.execute('SELECT COUNT(*) AS c FROM posts WHERE is_published = 1'),
    db.execute('SELECT COUNT(*) AS c FROM categories'),
    db.execute('SELECT COUNT(*) AS c FROM portfolio_items'),
    db.execute('SELECT COUNT(*) AS c FROM portfolio_items WHERE is_published = 1'),
    db.execute('SELECT COUNT(*) AS c FROM inquiries'),
    db.execute("SELECT COUNT(*) AS c FROM inquiries WHERE status = 'new'"),
    db.execute('SELECT COUNT(*) AS c FROM media_assets'),
  ]);

  return {
    engine: 'Turso (libSQL)',
    dbPath: maskDatabaseUrl(process.env.TURSO_DATABASE_URL),
    fileSizeBytes: 0,
    counts: {
      posts: Number(posts.rows[0]?.c || 0),
      publishedPosts: Number(publishedPosts.rows[0]?.c || 0),
      categories: Number(categories.rows[0]?.c || 0),
      portfolio: Number(portfolio.rows[0]?.c || 0),
      publishedPortfolio: Number(publishedPortfolio.rows[0]?.c || 0),
      inquiries: Number(inquiries.rows[0]?.c || 0),
      newInquiries: Number(newInquiries.rows[0]?.c || 0),
      mediaAssets: Number(mediaAssets.rows[0]?.c || 0),
    },
  };
}

export async function exportFullBackup() {
  const [stats, categories, posts, portfolio, inquiries, mediaAssets, settings] = await Promise.all([
    getDatabaseStats(),
    listCategories(),
    listPosts({ publishedOnly: false }),
    listPortfolioItems({ publishedOnly: false }),
    listInquiries(),
    listMediaAssets(),
    getAllSettings(),
  ]);

  return {
    exportedAt: new Date().toISOString(),
    stats,
    categories,
    posts,
    portfolio,
    inquiries,
    mediaAssets,
    settings,
  };
}
