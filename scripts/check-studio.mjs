// Exercise public and admin handlers against a fresh, disposable local database.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import auth from '../api/admin/auth.js';
import manage from '../api/admin/manage.js';
import content from '../api/admin/content.js';
import upload from '../api/admin/upload-image.js';
import media from '../api/media.js';
import site from '../api/public.js';
import { getDb, listMediaAssets } from '../api/_lib/db.js';
import { imageDescriptionError } from '../src/lib/studioImages.js';

import { PORTFOLIO_ITEMS } from '../src/data/portfolioData.js';
import { TESTIMONIALS } from '../src/data/siteData.js';

for (const photo of PORTFOLIO_ITEMS) {
  assert.equal(imageDescriptionError(photo.alt), '', photo.src);
  assert.notEqual(photo.alt, photo.title);
  for (const url of [photo.src, photo.fullSrc]) assert.ok(readFileSync('public' + url).length);
}
for (const review of TESTIMONIALS) {
  if (review.screenshot) assert.ok(readFileSync('public' + review.screenshot).length);
}
console.log('Checked', PORTFOLIO_ITEMS.length, 'portfolio photos and', TESTIMONIALS.filter(r => r.screenshot).length, 'review screenshots.');

const dir = mkdtempSync(join(tmpdir(), 'studio-check-'));
process.env.TURSO_DATABASE_URL = 'file:' + join(dir, 'test.db');
delete process.env.TURSO_AUTH_TOKEN;
process.env.ADMIN_PASSWORD = randomUUID();
process.env.ADMIN_SESSION_SECRET = randomUUID();
let cookie = '';
async function request(handler, route, method = 'GET', body, expected = 200, extra = {}) {
  const req = { query: { route }, headers: { cookie }, method, body, ...extra };
  const res = {
    setHeader(key, value) { if (key === 'Set-Cookie') cookie = value.split(';')[0]; },
    status(code) { this.code = code; return this; },
    json(value) { this.payload = value; }, end(value) { this.payload = value; },
  };
  await handler(req, res);
  assert.equal(res.code, expected, res.payload?.error);
  return res.payload;
}

try {
  await request(upload, '', 'POST', null, 401);
  await request(manage, 'settings', 'PATCH', {}, 401);
  await request(auth, 'login', 'POST', { password: process.env.ADMIN_PASSWORD });
  const photo = readFileSync('public/looks/IMG_4105-1-480.webp');
  const form = new FormData();
  form.append('folder', 'review-images');
  form.append('image', new Blob([photo], { type: 'image/webp' }), 'test.webp');
  const wire = new Response(form);
  const { assetId, assetUrl } = await request(upload, '', 'POST', Buffer.from(await wire.arrayBuffer()), 200,
    { headers: { cookie, 'content-type': wire.headers.get('content-type') } });
  const bytes = await request(media, '', 'GET', undefined, 200, { query: { id: assetId } });
  assert.deepEqual(bytes, photo);
  const original = (await request(manage, 'settings')).settings.testimonials;
  const review = { id: 'sample', name: 'Sample', quote: 'Test only', rating: 4, screenshot: assetUrl, alt: 'Example review screenshot', isPublished: false };
  const write = (previous, value, status = 200) => request(manage, 'settings', 'PATCH', { key: 'testimonials', value, previous }, status);
  const read = async () => (await request(site, 'site')).settings.testimonials;
  const hidden = [review, ...original];
  const live = [{ ...review, isPublished: true }, ...original];
  await write(original, hidden);
  assert.deepEqual(await read(), original);
  assert.equal((await listMediaAssets())[0].alt, review.alt);
  await write(hidden, live);
  assert.deepEqual(await read(), live);
  await write(live, original);
  assert.deepEqual(await read(), original);
  const item = (await request(content, 'portfolio')).items[0];
  const patch = { _id: item._id, imageUrl: item.image.asset.url, alt: 'Gold jewellery with red bridal draping' };
  await request(content, 'portfolio', 'PATCH', { ...patch, alt: 'IMG_0123.jpg' }, 400);
  const updated = (await request(content, 'portfolio', 'PATCH', patch)).item;
  assert.equal(updated.image.asset.fullUrl, item.image.asset.fullUrl);
  assert.equal(updated.image.alt, patch.alt);
  const changed = (await request(content, 'portfolio', 'PATCH', { ...patch, imageUrl: assetUrl, width: 480, height: 608 })).item;
  assert.equal(changed.image.asset.fullUrl, assetUrl);
  assert.equal(changed.image.asset.metadata.dimensions.width, 480);
  assert(imageDescriptionError('  '));
  console.log('Studio checks passed: sign-in, upload, image retrieval, review visibility, editing, deletion, alt text and full-size photos.');
} finally {
  (await getDb()).close();
  rmSync(dir, { recursive: true, force: true });
}
