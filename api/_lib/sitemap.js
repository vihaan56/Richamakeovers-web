import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, listPosts } from './db.js';

import { SITE_ORIGIN, articleCanonical } from '../../src/lib/publicUrls.js';
export { SITE_ORIGIN };

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FALLBACK_SNAPSHOT_PATH = path.resolve(__dirname, '../../src/data/publishedPosts.json');

const CORE_ROUTE_BASELINES = {
  bridal: '2026-12-31T00:00:00+00:00',
  party: '2026-12-31T00:00:00+00:00',
  home: '2026-12-11T00:00:00+00:00',
  about: '2026-12-11T00:00:00+00:00',
  contact: '2026-12-31T00:00:00+00:00',
  prices: '2026-12-31T00:00:00+00:00',
  portfolio: '2026-12-07T19:50:49+00:00',
  blog: '2026-12-07T20:20:08+00:00',
};

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function formatSitemapDate(rawValue, fallback = '') {
  if (!rawValue) return fallback;
  const date = new Date(rawValue);
  if (Number.isNaN(date.getTime())) return fallback;
  return date.toISOString().replace(/\.\d{3}Z$/, '+00:00');
}

function pickLatestDate(...candidates) {
  let bestIso = '';
  let bestMs = -Infinity;
  for (const raw of candidates) {
    if (!raw) continue;
    const ms = Date.parse(raw);
    if (!Number.isNaN(ms) && ms > bestMs) {
      bestMs = ms;
      bestIso = formatSitemapDate(raw);
    }
  }
  return bestIso;
}

export function buildSitemapEntries({
  posts = [],
  portfolioLatestDate = '',
  settingsLatestDate = '',
} = {}) {
  const validPosts = (Array.isArray(posts) ? posts : []).filter(
    (p) => p?.slug && p.isPublished !== false && !String(p._id || '').startsWith('drafts.')
  );

  const latestPostDate = pickLatestDate(
    ...validPosts.map((p) => p.updatedAt || p.publishedAt),
    CORE_ROUTE_BASELINES.blog
  );
  const latestPortfolioDate = pickLatestDate(portfolioLatestDate, CORE_ROUTE_BASELINES.portfolio);
  const latestHomeDate = pickLatestDate(
    settingsLatestDate,
    latestPortfolioDate,
    latestPostDate,
    CORE_ROUTE_BASELINES.bridal,
    CORE_ROUTE_BASELINES.home
  );

  const entries = [
    { loc: `${SITE_ORIGIN}/`, lastmod: latestHomeDate },
    {
      loc: `${SITE_ORIGIN}/bridal-makeup-agra/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.bridal),
    },
    {
      loc: `${SITE_ORIGIN}/party-makeup-agra/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.party),
    },
    {
      loc: `${SITE_ORIGIN}/engagement-makeup-agra/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.party),
    },
    {
      loc: `${SITE_ORIGIN}/haldi-sangeet-makeup-agra/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.party),
    },
    {
      loc: `${SITE_ORIGIN}/about/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.about),
    },
    {
      loc: `${SITE_ORIGIN}/contact/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.contact),
    },
    {
      loc: `${SITE_ORIGIN}/prices/`,
      lastmod: pickLatestDate(settingsLatestDate, CORE_ROUTE_BASELINES.prices),
    },
    { loc: `${SITE_ORIGIN}/portfolio/`, lastmod: latestPortfolioDate },
    { loc: `${SITE_ORIGIN}/blog/`, lastmod: latestPostDate },
  ];

  const seenLocs = new Set(entries.map((e) => e.loc));

  for (const post of validPosts) {
    const loc = articleCanonical(post);
    if (!loc.startsWith(SITE_ORIGIN + '/blog/')) continue;
    if (seenLocs.has(loc)) continue;
    seenLocs.add(loc);
    entries.push({
      loc,
      lastmod: formatSitemapDate(post.updatedAt || post.publishedAt, latestPostDate),
    });
  }

  return entries;
}

export function buildPageSitemapXml(data) {
  const entries = buildSitemapEntries(data);
  const urlBlocks = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n${
          entry.lastmod ? `    <lastmod>${escapeXml(entry.lastmod)}</lastmod>\n` : ''
        }  </url>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlBlocks}\n</urlset>\n`;
}

export function buildSitemapIndexXml(data) {
  const entries = buildSitemapEntries(data);
  const latestMod = pickLatestDate(...entries.map((e) => e.lastmod), CORE_ROUTE_BASELINES.home);

  return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <sitemap>\n    <loc>${SITE_ORIGIN}/page-sitemap.xml</loc>\n${
    latestMod ? `    <lastmod>${escapeXml(latestMod)}</lastmod>\n` : ''
  }  </sitemap>\n</sitemapindex>\n`;
}

export async function loadPublicSitemapData() {
  try {
    const [posts, db] = await Promise.all([listPosts({ publishedOnly: true }), getDb()]);
    const [portLatestRes, setLatestRes] = await Promise.all([
      db.execute('SELECT MAX(updated_at) AS latest FROM portfolio_items WHERE is_published = 1'),
      db.execute('SELECT MAX(updated_at) AS latest FROM site_settings'),
    ]);

    return {
      posts,
      portfolioLatestDate: portLatestRes.rows[0]?.latest || '',
      settingsLatestDate: setLatestRes.rows[0]?.latest || '',
      source: 'turso',
    };
  } catch (err) {
    console.warn('Sitemap falling back to publishedPosts snapshot:', err.message);
    const raw = await fs.readFile(FALLBACK_SNAPSHOT_PATH, 'utf-8').catch(() => '{"posts":[]}');
    const parsed = JSON.parse(raw);
    return {
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      portfolioLatestDate: '',
      settingsLatestDate: '',
      source: 'snapshot',
    };
  }
}
