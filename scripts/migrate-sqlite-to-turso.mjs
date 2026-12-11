import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { createClient } from '@libsql/client';
import { SCHEMA_STATEMENTS } from '../api/_lib/db.js';

function loadDotEnvIfPresent() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) continue;
    const eqIdx = trimmed.indexOf('=');
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim();
    if (key && val && !process.env[key]) {
      process.env[key] = val;
    }
  }
}

const TABLES = [
  { name: 'categories', pk: 'id' },
  { name: 'posts', pk: 'id' },
  { name: 'portfolio_items', pk: 'id' },
  { name: 'inquiries', pk: 'id' },
  { name: 'media_assets', pk: 'id' },
  { name: 'site_settings', pk: 'key' },
];

async function getTursoCounts(turso) {
  const counts = {};
  for (const { name } of TABLES) {
    const res = await turso.execute(`SELECT COUNT(*) AS c FROM ${name}`);
    counts[name] = Number(res.rows[0]?.c || 0);
  }
  return counts;
}

function getSqliteCounts(sqlite) {
  const counts = {};
  for (const { name } of TABLES) {
    const row = sqlite.prepare(`SELECT COUNT(*) AS c FROM ${name}`).get();
    counts[name] = Number(row?.c || 0);
  }
  return counts;
}

async function migrate() {
  loadDotEnvIfPresent();

  const sqlitePath = path.resolve(process.cwd(), 'data/richamakeovers.db');
  if (!fs.existsSync(sqlitePath)) {
    throw new Error(`Source SQLite database not found at ${sqlitePath}`);
  }

  const tursoUrl = process.env.TURSO_DATABASE_URL?.trim();
  const tursoToken = process.env.TURSO_AUTH_TOKEN?.trim();

  if (!tursoUrl) {
    throw new Error(
      'TURSO_DATABASE_URL is not set. Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN to .env or your environment before running this script.'
    );
  }
  if (tursoUrl.startsWith('libsql://') && !tursoToken) {
    throw new Error('TURSO_AUTH_TOKEN is required for remote libsql:// Turso databases.');
  }

  // Open source SQLite strictly read-only — never modifies data/richamakeovers.db
  const sqlite = new DatabaseSync(sqlitePath, { readOnly: true });
  const turso = createClient({
    url: tursoUrl,
    authToken: tursoToken || undefined,
  });

  try {
    console.log('1. Creating schema in Turso (if not exists)...');
    await turso.batch(SCHEMA_STATEMENTS, 'write');

    const sourceCounts = getSqliteCounts(sqlite);
    const tursoBeforeCounts = await getTursoCounts(turso);

    console.log('\n2. Record counts BEFORE migration:');
    for (const { name } of TABLES) {
      console.log(`   - ${name.padEnd(16)} SQLite: ${sourceCounts[name]} | Turso (before): ${tursoBeforeCounts[name]}`);
    }

    const categories = sqlite.prepare('SELECT * FROM categories').all();
    const posts = sqlite.prepare('SELECT * FROM posts').all();
    const portfolioItems = sqlite.prepare('SELECT * FROM portfolio_items').all();
    const inquiries = sqlite.prepare('SELECT * FROM inquiries').all();
    const mediaAssets = sqlite.prepare('SELECT * FROM media_assets').all();
    const siteSettings = sqlite.prepare('SELECT * FROM site_settings').all();

    console.log('\n3. Copying records inside transaction (idempotent INSERT OR IGNORE)...');
    const tx = await turso.transaction('write');
    try {
      for (const row of categories) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO categories (
            id, title, slug, description, sort_order, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          args: [
            row.id,
            row.title,
            row.slug,
            row.description ?? '',
            row.sort_order ?? 10,
            row.created_at,
            row.updated_at,
          ],
        });
      }

      for (const row of posts) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO posts (
            id, title, slug, excerpt, main_image_url, main_image_alt, main_image_width, main_image_height,
            category_slug, author_name, author_role, author_bio, author_instagram, author_image_url,
            body_json, is_published, is_featured, is_popular, related_articles_json,
            seo_title, seo_description, canonical_url, published_at, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            row.id,
            row.title,
            row.slug,
            row.excerpt ?? '',
            row.main_image_url ?? null,
            row.main_image_alt ?? '',
            row.main_image_width ?? null,
            row.main_image_height ?? null,
            row.category_slug ?? null,
            row.author_name ?? 'Richa Chhabra',
            row.author_role ?? 'Bridal Makeup Artist · Agra',
            row.author_bio ?? '',
            row.author_instagram ?? 'https://www.instagram.com/richa_makeovers_/',
            row.author_image_url ?? null,
            row.body_json ?? '[]',
            row.is_published ?? 1,
            row.is_featured ?? 0,
            row.is_popular ?? 0,
            row.related_articles_json ?? '[]',
            row.seo_title ?? '',
            row.seo_description ?? '',
            row.canonical_url ?? '',
            row.published_at,
            row.created_at,
            row.updated_at,
          ],
        });
      }

      for (const row of portfolioItems) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO portfolio_items (
            id, title, slug, category, image_url, full_image_url, alt, width, height, sort_order, is_published, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            row.id,
            row.title,
            row.slug,
            row.category ?? 'Bridal',
            row.image_url,
            row.full_image_url ?? row.image_url,
            row.alt ?? '',
            row.width ?? 1000,
            row.height ?? 1333,
            row.sort_order ?? 10,
            row.is_published ?? 1,
            row.created_at,
            row.updated_at,
          ],
        });
      }

      for (const row of inquiries) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO inquiries (
            id, name, phone, email, service, event_date, message, status, notes, created_at, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            row.id,
            row.name,
            row.phone,
            row.email,
            row.service ?? '',
            row.event_date ?? '',
            row.message ?? '',
            row.status ?? 'new',
            row.notes ?? '',
            row.created_at,
            row.updated_at,
          ],
        });
      }

      for (const row of mediaAssets) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO media_assets (
            id, filename, url, mime_type, size_bytes, alt, folder, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          args: [
            row.id,
            row.filename,
            row.url,
            row.mime_type ?? 'image/jpeg',
            row.size_bytes ?? 0,
            row.alt ?? '',
            row.folder ?? 'uploads',
            row.created_at,
          ],
        });
      }

      for (const row of siteSettings) {
        await tx.execute({
          sql: `INSERT OR IGNORE INTO site_settings (key, value_json, updated_at)
                VALUES (?, ?, ?)`,
          args: [row.key, row.value_json, row.updated_at],
        });
      }

      await tx.commit();
    } catch (err) {
      await tx.rollback();
      throw err;
    }

    const tursoAfterCounts = await getTursoCounts(turso);
    console.log('\n4. Record counts AFTER migration:');
    for (const { name } of TABLES) {
      console.log(`   - ${name.padEnd(16)} SQLite: ${sourceCounts[name]} | Turso (after): ${tursoAfterCounts[name]}`);
    }

    // 5. Verify every SQLite primary key exists in Turso
    console.log('\n5. Verifying imported primary keys & integrity against SQLite...');
    for (const { name, pk } of TABLES) {
      const srcRows = sqlite.prepare(`SELECT ${pk} AS pk FROM ${name}`).all();
      const dstRes = await turso.execute(`SELECT ${pk} AS pk FROM ${name}`);
      const dstSet = new Set(dstRes.rows.map((r) => String(r.pk)));
      const missing = srcRows.filter((r) => !dstSet.has(String(r.pk)));
      if (missing.length > 0) {
        throw new Error(
          `Verification failed on table "${name}": ${missing.length} SQLite record(s) missing in Turso (${missing
            .map((m) => m.pk)
            .join(', ')}).`
        );
      }
      if (tursoAfterCounts[name] < sourceCounts[name]) {
        throw new Error(
          `Verification failed on table "${name}": Turso count (${tursoAfterCounts[name]}) < SQLite count (${sourceCounts[name]}).`
        );
      }
    }

    console.log('\nMigration and verification succeeded. Original data/richamakeovers.db was left untouched.');
  } finally {
    sqlite.close();
    await turso.close();
  }
}

migrate().catch((err) => {
  console.error('\nMigration failed:', err.message);
  process.exit(1);
});
