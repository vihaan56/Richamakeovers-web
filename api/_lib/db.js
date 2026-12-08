import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PORTFOLIO_ITEMS, BEFORE_AFTER_PAIRS } from '../../src/data/portfolioData.js';

let DatabaseSync = null;
try {
  ({ DatabaseSync } = await import('node:sqlite'));
} catch {
  DatabaseSync = null;
}

const SRC_DATA_DIR = fileURLToPath(new URL('../../src/data', import.meta.url));
import {
  BUSINESS,
  SERVICES,
  PRICING_PACKAGES,
  CONSULTATION_SERVICES,
  WHY_CHOOSE,
  TESTIMONIALS,
} from '../../src/data/siteData.js';

const PRIMARY_DB_PATH = path.resolve(process.cwd(), 'data/richamakeovers.db');
const FALLBACK_DB_PATH = '/tmp/richamakeovers.db';

let dbInstance = null;
let activeDbPath = PRIMARY_DB_PATH;

function safeJsonParse(raw, fallback) {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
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

function openDatabase() {
  if (!DatabaseSync) {
    throw Object.assign(
      new Error('SQLite runtime (node:sqlite) requires Node.js 22.13+ in Vercel Project Settings.'),
      { statusCode: 500 }
    );
  }
  const candidates = [PRIMARY_DB_PATH, FALLBACK_DB_PATH];
  let lastErr = null;

  for (const candidate of candidates) {
    try {
      const dir = path.dirname(candidate);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const db = new DatabaseSync(candidate);
      db.exec('PRAGMA journal_mode = DELETE;');
      db.exec('PRAGMA foreign_keys = ON;');
      db.exec('PRAGMA busy_timeout = 5000;');
      activeDbPath = candidate;
      return db;
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr || new Error('Unable to initialize SQLite database.');
}

function createSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 10,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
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
    );

    CREATE TABLE IF NOT EXISTS portfolio_items (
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
    );

    CREATE TABLE IF NOT EXISTS inquiries (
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
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      url TEXT NOT NULL UNIQUE,
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      size_bytes INTEGER NOT NULL DEFAULT 0,
      alt TEXT NOT NULL DEFAULT '',
      folder TEXT NOT NULL DEFAULT 'uploads',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_posts_published_date ON posts(is_published, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_slug);
    CREATE INDEX IF NOT EXISTS idx_portfolio_order ON portfolio_items(is_published, sort_order ASC);
    CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at DESC);
  `);
}

function seedInitialData(db) {
  const now = new Date().toISOString();

  // 1. Seed categories if empty
  const catCount = db.prepare('SELECT COUNT(*) AS count FROM categories').get().count;
  if (catCount === 0) {
    const srcCats = readJsonFile(path.join(SRC_DATA_DIR, 'categories.json'), { categories: [] });
    const dataCats = readJsonFile(path.resolve(process.cwd(), 'data/categories.json'), { categories: [] });
    const mergedMap = new Map();
    for (const c of [...(srcCats.categories || []), ...(dataCats.categories || [])]) {
      if (c?.slug && !mergedMap.has(c.slug)) {
        mergedMap.set(c.slug, c);
      }
    }
    const insertCat = db.prepare(`
      INSERT OR IGNORE INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    let order = 1;
    for (const c of mergedMap.values()) {
      insertCat.run(
        c._id || `cat-${c.slug}`,
        c.title || c.slug,
        c.slug,
        c.description || '',
        order++,
        c.createdAt || now,
        c.createdAt || now
      );
    }
  }

  // 2. Seed posts if empty
  const postCount = db.prepare('SELECT COUNT(*) AS count FROM posts').get().count;
  if (postCount === 0) {
    const srcPosts = readJsonFile(path.join(SRC_DATA_DIR, 'posts.json'), { posts: [] });
    const publishedSnap = readJsonFile(path.join(SRC_DATA_DIR, 'publishedPosts.json'), { posts: [] });
    const postMap = new Map();
    for (const p of [...(srcPosts.posts || []), ...(publishedSnap.posts || [])]) {
      if (p?.slug && !postMap.has(p.slug)) {
        postMap.set(p.slug, p);
      }
    }

    const insertCatFallback = db.prepare(`
      INSERT OR IGNORE INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, '', 99, ?, ?)
    `);
    const insertPost = db.prepare(`
      INSERT OR IGNORE INTO posts (
        id, title, slug, excerpt, main_image_url, main_image_alt, main_image_width, main_image_height,
        category_slug, author_name, author_role, author_bio, author_instagram, author_image_url,
        body_json, is_published, is_featured, is_popular, related_articles_json,
        seo_title, seo_description, canonical_url, published_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const p of postMap.values()) {
      const catSlug = p.category?.slug || (typeof p.category === 'string' ? p.category : null);
      if (catSlug) {
        insertCatFallback.run(
          p.category?._id || `cat-${catSlug}`,
          p.category?.title || catSlug,
          catSlug,
          now,
          now
        );
      }

      insertPost.run(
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
        p.updatedAt || now
      );
    }
  }

  // 3. Seed portfolio_items if empty
  const portfolioCount = db.prepare('SELECT COUNT(*) AS count FROM portfolio_items').get().count;
  if (portfolioCount === 0) {
    const insertPortfolio = db.prepare(`
      INSERT OR IGNORE INTO portfolio_items (
        id, title, slug, category, image_url, full_image_url, alt, width, height, sort_order, is_published, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)
    `);

    PORTFOLIO_ITEMS.forEach((item, index) => {
      insertPortfolio.run(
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
        now
      );
    });
  }

  // 4. Seed site_settings if empty
  const settingsCount = db.prepare('SELECT COUNT(*) AS count FROM site_settings').get().count;
  if (settingsCount === 0) {
    const upsertSetting = db.prepare(`
      INSERT OR IGNORE INTO site_settings (key, value_json, updated_at)
      VALUES (?, ?, ?)
    `);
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
      upsertSetting.run(k, JSON.stringify(v), now);
    }
  }

  // 5. Scan local uploaded images if media_assets is empty
  const mediaCount = db.prepare('SELECT COUNT(*) AS count FROM media_assets').get().count;
  if (mediaCount === 0) {
    const uploadDir = path.resolve(process.cwd(), 'public/uploads/blog-images');
    if (fs.existsSync(uploadDir)) {
      const insertAsset = db.prepare(`
        INSERT OR IGNORE INTO media_assets (id, filename, url, mime_type, size_bytes, alt, folder, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const file of fs.readdirSync(uploadDir)) {
        if (file.startsWith('.')) continue;
        const full = path.join(uploadDir, file);
        const stat = fs.statSync(full);
        if (!stat.isFile()) continue;
        const ext = path.extname(file).toLowerCase();
        const mime =
          ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
        insertAsset.run(
          `asset-${file}`,
          file,
          `/uploads/blog-images/${file}`,
          mime,
          stat.size,
          file.replace(/^\d+-/, '').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
          'blog-images',
          new Date(stat.mtimeMs).toISOString()
        );
      }
    }
  }
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = openDatabase();
    createSchema(dbInstance);
    seedInitialData(dbInstance);
  }
  return dbInstance;
}

export function getDbFilePath() {
  getDb();
  return activeDbPath;
}

// ---------- Mappers ----------

function formatCategoryRow(row) {
  if (!row) return null;
  return {
    _id: row.id,
    title: row.title,
    slug: row.slug,
    description: row.description || '',
    order: row.sort_order,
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
              ? { metadata: { dimensions: { width: row.main_image_width, height: row.main_image_height } } }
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
    body: safeJsonParse(row.body_json, []),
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
    order: row.sort_order,
    isPublished: Boolean(row.is_published),
    image: {
      alt: row.alt || row.title,
      asset: {
        _id: row.id,
        url: row.image_url,
        fullUrl: row.full_image_url || row.image_url,
        metadata: {
          dimensions: {
            width: row.width || 1000,
            height: row.height || 1333,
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

// ---------- Categories CRUD ----------

export function listCategories() {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM categories ORDER BY sort_order ASC, title ASC')
    .all();
  return rows.map(formatCategoryRow);
}

export function createCategory({ title, slug, description = '', order = 10 }) {
  const db = getDb();
  const finalSlug = slugify(slug || title);
  if (!title || !finalSlug) {
    throw Object.assign(new Error('Category title is required.'), { statusCode: 400 });
  }
  const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(finalSlug);
  if (existing) {
    throw Object.assign(new Error('A category with this slug already exists.'), { statusCode: 409 });
  }
  const now = new Date().toISOString();
  const id = `cat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(`
    INSERT INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(id, title.trim(), finalSlug, String(description || ''), Number(order) || 10, now, now);

  return formatCategoryRow(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
}

export function updateCategory(id, patch) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(id);
  if (!existing) {
    throw Object.assign(new Error('Category not found.'), { statusCode: 404 });
  }

  const nextTitle = patch.title !== undefined ? String(patch.title).trim() : existing.title;
  const nextSlug = patch.slug !== undefined ? slugify(patch.slug) : existing.slug;
  const nextDesc = patch.description !== undefined ? String(patch.description) : existing.description;
  const nextOrder = patch.order !== undefined ? Number(patch.order) : existing.sort_order;

  if (!nextTitle || !nextSlug) {
    throw Object.assign(new Error('Category title and slug cannot be empty.'), { statusCode: 400 });
  }

  if (nextSlug !== existing.slug) {
    const conflict = db.prepare('SELECT id FROM categories WHERE slug = ? AND id != ?').get(nextSlug, id);
    if (conflict) {
      throw Object.assign(new Error('A category with this slug already exists.'), { statusCode: 409 });
    }
  }

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE categories
    SET title = ?, slug = ?, description = ?, sort_order = ?, updated_at = ?
    WHERE id = ?
  `).run(nextTitle, nextSlug, nextDesc, nextOrder, now, id);

  return formatCategoryRow(db.prepare('SELECT * FROM categories WHERE id = ?').get(id));
}

export function deleteCategory(id) {
  const db = getDb();
  const res = db.prepare('DELETE FROM categories WHERE id = ?').run(id);
  if (res.changes === 0) {
    throw Object.assign(new Error('Category not found.'), { statusCode: 404 });
  }
}

// ---------- Posts CRUD ----------

export function listPosts({ publishedOnly = false } = {}) {
  const db = getDb();
  const categories = listCategories();
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c]));
  const sql = publishedOnly
    ? 'SELECT * FROM posts WHERE is_published = 1 ORDER BY published_at DESC, created_at DESC'
    : 'SELECT * FROM posts ORDER BY published_at DESC, created_at DESC';
  const rows = db.prepare(sql).all();
  return rows.map((row) => formatPostRow(row, categoriesBySlug));
}

export function getPostBySlug(slug, { publishedOnly = false } = {}) {
  const db = getDb();
  const categories = listCategories();
  const categoriesBySlug = new Map(categories.map((c) => [c.slug, c]));
  const row = publishedOnly
    ? db.prepare('SELECT * FROM posts WHERE slug = ? AND is_published = 1').get(slug)
    : db.prepare('SELECT * FROM posts WHERE slug = ?').get(slug);
  return row ? formatPostRow(row, categoriesBySlug) : null;
}

function ensureCategoryExists(db, categoryInput) {
  if (!categoryInput) return null;
  const rawSlug = typeof categoryInput === 'string' ? categoryInput : categoryInput.slug;
  const rawTitle = typeof categoryInput === 'string' ? categoryInput : categoryInput.title || rawSlug;
  const catSlug = slugify(rawSlug || rawTitle);
  if (!catSlug) return null;

  const existing = db.prepare('SELECT slug FROM categories WHERE slug = ?').get(catSlug);
  if (!existing) {
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO categories (id, title, slug, description, sort_order, created_at, updated_at)
      VALUES (?, ?, ?, '', 99, ?, ?)
    `).run(`cat-${catSlug}`, rawTitle || catSlug, catSlug, now, now);
  }
  return catSlug;
}

export function createPost(input) {
  const db = getDb();
  const title = String(input.title || '').trim();
  const excerpt = String(input.excerpt || '').trim();
  if (!title || !excerpt) {
    throw Object.assign(new Error('Title and excerpt are required.'), { statusCode: 400 });
  }

  const finalSlug = slugify(input.slug || title);
  if (!finalSlug) {
    throw Object.assign(new Error('Valid slug is required.'), { statusCode: 400 });
  }

  const existing = db.prepare('SELECT id FROM posts WHERE slug = ?').get(finalSlug);
  if (existing) {
    throw Object.assign(new Error('A post with this slug already exists.'), { statusCode: 409 });
  }

  const now = new Date().toISOString();
  const id = `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const catSlug = ensureCategoryExists(db, input.category);

  const mainImageUrl = input.mainImage?.asset?.url || input.mainImage?.fallbackPath || input.mainImageUrl || null;
  const mainImageAlt = input.mainImage?.alt || input.mainImageAlt || title;
  const mainImageWidth = input.mainImage?.asset?.metadata?.dimensions?.width || null;
  const mainImageHeight = input.mainImage?.asset?.metadata?.dimensions?.height || null;

  db.prepare(`
    INSERT INTO posts (
      id, title, slug, excerpt, main_image_url, main_image_alt, main_image_width, main_image_height,
      category_slug, author_name, author_role, author_bio, author_instagram, author_image_url,
      body_json, is_published, is_featured, is_popular, related_articles_json,
      seo_title, seo_description, canonical_url, published_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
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
    JSON.stringify(Array.isArray(input.body) ? input.body : []),
    input.isPublished !== false ? 1 : 0,
    input.isFeatured === true ? 1 : 0,
    input.isPopular === true ? 1 : 0,
    JSON.stringify(Array.isArray(input.relatedArticles) ? input.relatedArticles : []),
    input.seo?.seoTitle || '',
    input.seo?.seoDescription || '',
    input.seo?.canonicalUrl || '',
    input.publishedAt ? new Date(input.publishedAt).toISOString() : now,
    now,
    now
  );

  const categoriesBySlug = new Map(listCategories().map((c) => [c.slug, c]));
  return formatPostRow(db.prepare('SELECT * FROM posts WHERE id = ?').get(id), categoriesBySlug);
}

export function updatePost(id, patch) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM posts WHERE id = ?').get(id);
  if (!existing) {
    throw Object.assign(new Error('Post not found.'), { statusCode: 404 });
  }

  const nextTitle = patch.title !== undefined ? String(patch.title).trim() : existing.title;
  const nextSlug = patch.slug !== undefined ? slugify(patch.slug) : existing.slug;
  if (!nextTitle || !nextSlug) {
    throw Object.assign(new Error('Title and slug cannot be empty.'), { statusCode: 400 });
  }

  if (nextSlug !== existing.slug) {
    const conflict = db.prepare('SELECT id FROM posts WHERE slug = ? AND id != ?').get(nextSlug, id);
    if (conflict) {
      throw Object.assign(new Error('A post with this slug already exists.'), { statusCode: 409 });
    }
  }

  const catSlug =
    patch.category !== undefined ? ensureCategoryExists(db, patch.category) : existing.category_slug;

  const nextMainImageUrl =
    patch.mainImage !== undefined
      ? patch.mainImage?.asset?.url || patch.mainImage?.fallbackPath || null
      : existing.main_image_url;
  const nextMainImageAlt =
    patch.mainImage !== undefined ? patch.mainImage?.alt || nextTitle : existing.main_image_alt;

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE posts SET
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
    WHERE id = ?
  `).run(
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
    patch.body !== undefined ? JSON.stringify(Array.isArray(patch.body) ? patch.body : []) : existing.body_json,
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
    id
  );

  const categoriesBySlug = new Map(listCategories().map((c) => [c.slug, c]));
  return formatPostRow(db.prepare('SELECT * FROM posts WHERE id = ?').get(id), categoriesBySlug);
}

export function deletePost(id) {
  const db = getDb();
  const res = db.prepare('DELETE FROM posts WHERE id = ?').run(id);
  if (res.changes === 0) {
    throw Object.assign(new Error('Post not found.'), { statusCode: 404 });
  }
}

// ---------- Portfolio CRUD ----------

export function listPortfolioItems({ publishedOnly = false } = {}) {
  const db = getDb();
  const sql = publishedOnly
    ? 'SELECT * FROM portfolio_items WHERE is_published = 1 ORDER BY sort_order ASC, created_at ASC'
    : 'SELECT * FROM portfolio_items ORDER BY sort_order ASC, created_at ASC';
  const rows = db.prepare(sql).all();
  return rows.map(formatPortfolioRow);
}

export function createPortfolioItem(input) {
  const db = getDb();
  const title = String(input.title || '').trim();
  const imageUrl = String(input.imageUrl || input.src || '').trim();
  if (!title || !imageUrl) {
    throw Object.assign(new Error('Title and image are required.'), { statusCode: 400 });
  }

  let finalSlug = slugify(input.slug || title);
  if (!finalSlug) finalSlug = `look-${Date.now()}`;

  const existing = db.prepare('SELECT id FROM portfolio_items WHERE slug = ?').get(finalSlug);
  if (existing) {
    finalSlug = `${finalSlug}-${Date.now().toString().slice(-4)}`;
  }

  const now = new Date().toISOString();
  const id = `port-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  db.prepare(`
    INSERT INTO portfolio_items (
      id, title, slug, category, image_url, full_image_url, alt, width, height, sort_order, is_published, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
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
    now
  );

  return formatPortfolioRow(db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id));
}

export function updatePortfolioItem(id, patch) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id);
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
    const conflict = db
      .prepare('SELECT id FROM portfolio_items WHERE slug = ? AND id != ?')
      .get(nextSlug, id);
    if (conflict) {
      throw Object.assign(new Error('A portfolio item with this slug already exists.'), {
        statusCode: 409,
      });
    }
  }

  const nextImageUrl = patch.imageUrl ? String(patch.imageUrl).trim() : existing.image_url;
  const nextFullImageUrl = patch.imageUrl ? String(patch.imageUrl).trim() : existing.full_image_url;
  const now = new Date().toISOString();

  db.prepare(`
    UPDATE portfolio_items SET
      title = ?,
      slug = ?,
      category = ?,
      image_url = ?,
      full_image_url = ?,
      alt = ?,
      sort_order = ?,
      is_published = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    nextTitle,
    nextSlug,
    patch.category !== undefined ? patch.category : existing.category,
    nextImageUrl,
    nextFullImageUrl,
    patch.alt !== undefined ? String(patch.alt) : existing.alt,
    patch.order !== undefined ? Number(patch.order) : existing.sort_order,
    patch.isPublished !== undefined ? (patch.isPublished ? 1 : 0) : existing.is_published,
    now,
    id
  );

  return formatPortfolioRow(db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(id));
}

export function deletePortfolioItem(id) {
  const db = getDb();
  const res = db.prepare('DELETE FROM portfolio_items WHERE id = ?').run(id);
  if (res.changes === 0) {
    throw Object.assign(new Error('Portfolio item not found.'), { statusCode: 404 });
  }
}

// ---------- Inquiries CRUD ----------

export function listInquiries() {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM inquiries ORDER BY created_at DESC').all();
  return rows.map(formatInquiryRow);
}

export function createInquiry({ name, phone, email, service = '', eventDate = '', message = '' }) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(`
    INSERT INTO inquiries (id, name, phone, email, service, event_date, message, status, notes, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, 'new', '', ?, ?)
  `).run(
    id,
    String(name).trim(),
    String(phone).trim(),
    String(email).trim(),
    String(service || '').trim(),
    String(eventDate || '').trim(),
    String(message || '').trim(),
    now,
    now
  );
  return formatInquiryRow(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id));
}

export function updateInquiry(id, patch) {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id);
  if (!existing) {
    throw Object.assign(new Error('Inquiry not found.'), { statusCode: 404 });
  }
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE inquiries SET status = ?, notes = ?, updated_at = ? WHERE id = ?
  `).run(
    patch.status !== undefined ? String(patch.status) : existing.status,
    patch.notes !== undefined ? String(patch.notes) : existing.notes,
    now,
    id
  );
  return formatInquiryRow(db.prepare('SELECT * FROM inquiries WHERE id = ?').get(id));
}

export function deleteInquiry(id) {
  const db = getDb();
  const res = db.prepare('DELETE FROM inquiries WHERE id = ?').run(id);
  if (res.changes === 0) {
    throw Object.assign(new Error('Inquiry not found.'), { statusCode: 404 });
  }
}

// ---------- Media Assets ----------

export function listMediaAssets() {
  const db = getDb();
  return db.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all();
}

export function recordMediaAsset({ filename, url, mimeType = 'image/jpeg', sizeBytes = 0, alt = '', folder = 'blog-images' }) {
  const db = getDb();
  const now = new Date().toISOString();
  const id = `asset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  db.prepare(`
    INSERT OR REPLACE INTO media_assets (id, filename, url, mime_type, size_bytes, alt, folder, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(id, filename, url, mimeType, sizeBytes, alt, folder, now);
  return db.prepare('SELECT * FROM media_assets WHERE url = ?').get(url);
}

// ---------- Site Settings ----------

export function getAllSettings() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value_json, updated_at FROM site_settings').all();
  const result = {};
  for (const row of rows) {
    result[row.key] = safeJsonParse(row.value_json, null);
  }
  return result;
}

export function updateSetting(key, value) {
  const db = getDb();
  if (!key) throw Object.assign(new Error('Setting key is required.'), { statusCode: 400 });
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO site_settings (key, value_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
  `).run(key, JSON.stringify(value), now);
  return value;
}

// ---------- Database Summary & Backup ----------

export function getDatabaseStats() {
  const db = getDb();
  const counts = {
    posts: db.prepare('SELECT COUNT(*) AS c FROM posts').get().c,
    publishedPosts: db.prepare('SELECT COUNT(*) AS c FROM posts WHERE is_published = 1').get().c,
    categories: db.prepare('SELECT COUNT(*) AS c FROM categories').get().c,
    portfolio: db.prepare('SELECT COUNT(*) AS c FROM portfolio_items').get().c,
    publishedPortfolio: db.prepare('SELECT COUNT(*) AS c FROM portfolio_items WHERE is_published = 1').get().c,
    inquiries: db.prepare('SELECT COUNT(*) AS c FROM inquiries').get().c,
    newInquiries: db.prepare("SELECT COUNT(*) AS c FROM inquiries WHERE status = 'new'").get().c,
    mediaAssets: db.prepare('SELECT COUNT(*) AS c FROM media_assets').get().c,
  };
  let fileSizeBytes = 0;
  try {
    fileSizeBytes = fs.statSync(activeDbPath).size;
  } catch {
    fileSizeBytes = 0;
  }
  return {
    engine: 'SQLite (node:sqlite)',
    dbPath: path.relative(process.cwd(), activeDbPath),
    fileSizeBytes,
    counts,
  };
}

export function exportFullBackup() {
  return {
    exportedAt: new Date().toISOString(),
    stats: getDatabaseStats(),
    categories: listCategories(),
    posts: listPosts({ publishedOnly: false }),
    portfolio: listPortfolioItems({ publishedOnly: false }),
    inquiries: listInquiries(),
    mediaAssets: listMediaAssets(),
    settings: getAllSettings(),
  };
}
