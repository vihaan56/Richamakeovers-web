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
import contact, { ALERT_FAILED_NOTE } from '../api/contact.js';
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

  // A rejected email is flagged for the studio and the visitor.
  const enquiry = { name: 'Test Bride', phone: '9999999999', email: 'bride@example.com' };
  const realFetch = globalThis.fetch;
  delete process.env.CONTACT_WEBHOOK_URL;
  process.env.RESEND_API_KEY = 'test';
  try {
    globalThis.fetch = async () => new Response('{}', { status: 200 });
    assert.equal((await request(contact, '', 'POST', enquiry)).notified, true);
    globalThis.fetch = async () => new Response('{}', { status: 403 });
    assert.equal((await request(contact, '', 'POST', enquiry)).notified, false);
    globalThis.fetch = async () => { throw new Error('offline'); };
    assert.equal((await request(contact, '', 'POST', enquiry)).notified, false);
  } finally {
    globalThis.fetch = realFetch;
  }
  const notes = (await request(manage, 'inquiries')).inquiries.map(item => item.notes).sort();
  assert.deepEqual(notes, ['', ALERT_FAILED_NOTE, ALERT_FAILED_NOTE]);

  // The Brand Buddies relay sends each saved enquiry with its id, retries once and flags a failure.
  process.env.BB_CRM_URL = 'https://crm.test/enquiries';
  process.env.BB_CRM_KEY = 'crm-test';
  try {
    for (const [statuses, forwarded] of [[[200], true], [[500, 200], true], [[500, 500], false]]) {
      const calls = [];
      globalThis.fetch = async (url, options) => {
        if (url !== process.env.BB_CRM_URL) return new Response('{}', { status: 200 });
        calls.push(options);
        return new Response('{}', { status: statuses[calls.length - 1] });
      };
      const result = await request(contact, '', 'POST', { ...enquiry, eventDate: '2027-02-01' });
      assert.equal(result.notified, true);
      assert.equal(calls.length, statuses.length);
      const sent = JSON.parse(calls[0].body);
      assert.equal(calls[0].headers.Authorization, 'Bearer crm-test');
      assert.equal(sent.submission_id, result.inquiryId);
      assert.equal(sent.phone, enquiry.phone);
      assert.match(sent.notes, /Preferred date: 2027-02-01/);
      const saved = (await request(manage, 'inquiries')).inquiries.find(item => item._id === result.inquiryId);
      assert.equal(saved.notes, forwarded ? '' : 'CRM sync failed. Check the website enquiry.');
    }
  } finally {
    globalThis.fetch = realFetch;
    delete process.env.BB_CRM_URL;
    delete process.env.BB_CRM_KEY;
  }

  // Five wrong passwords block that address, even with the right one, and nobody else.
  const signIn = (password, ip, status) =>
    request(auth, 'login', 'POST', { password }, status, { headers: { 'x-real-ip': ip } });
  for (let i = 0; i < 5; i++) await signIn('wrong', '192.0.2.1', 401);
  await signIn(process.env.ADMIN_PASSWORD, '192.0.2.1', 429);
  await signIn(process.env.ADMIN_PASSWORD, '192.0.2.2', 200);
  const db = await getDb();
  await db.execute('UPDATE login_attempts SET reset_at = 0');
  await signIn(process.env.ADMIN_PASSWORD, '192.0.2.1', 200);
  assert.equal((await db.execute('SELECT * FROM login_attempts')).rows.length, 0);

  // Ten enquiries an hour per address. Typing mistakes do not count, and other visitors are unaffected.
  const enquire = (ip, status, extra = {}) =>
    request(contact, '', 'POST', { ...enquiry, ...extra }, status, { headers: { 'x-real-ip': ip } });
  delete process.env.RESEND_API_KEY;
  await enquire('192.0.2.3', 400, { message: 'x'.repeat(4001) });
  await enquire('192.0.2.3', 400, { phone: '123' });
  for (let i = 0; i < 10; i++) await enquire('192.0.2.3', 200);
  const before = (await request(manage, 'inquiries')).inquiries.length;
  await enquire('192.0.2.3', 429);
  assert.equal((await request(manage, 'inquiries')).inquiries.length, before);
  await enquire('192.0.2.4', 200);
  await signIn(process.env.ADMIN_PASSWORD, '192.0.2.3', 200);
  await db.execute('UPDATE login_attempts SET reset_at = 0');
  await enquire('192.0.2.3', 200);
  console.log('Studio checks passed: enquiry limit, sign-in, upload, image retrieval, review visibility, enquiry relay, editing, deletion, alt text and full-size photos.');
} finally {
  (await getDb()).close();
  rmSync(dir, { recursive: true, force: true });
}
