import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

// Simulate the daily publisher adding an article after the static build.
const dir = await mkdtemp(join(tmpdir(), 'article-test-'));
process.env.TURSO_DATABASE_URL = 'file:' + join(dir, 'test.db');
delete process.env.TURSO_AUTH_TOKEN;

try {
  const { createPost } = await import('../api/_lib/db.js');
  const { default: handler } = await import('../api/article.js');
  async function request(slug, query = { slug }) {
    const res = {
      headers: {},
      setHeader(name, value) { this.headers[name] = value; },
      status(code) { this.code = code; return this; },
      end(html) { this.html = html; },
    };
    await handler({ query }, res);
    return res;
  }
  const fixture = { title: 'Fresh article', excerpt: 'Bridal tips', body: 'Fresh advice </script><script>unsafe</script>' };
  await createPost({ ...fixture, slug: 'after-build' });
  await createPost({ ...fixture, slug: 'private-draft', isPublished: false });
  const res = await request('after-build');
  assert.equal(res.code, 200);
  assert.match(res.html, /<h1[^>]*>Fresh article/);
  assert.match(res.html, /<meta name="robots" content="index/);
  assert.match(res.html, /rel="canonical" href="https:\/\/richamakeovers\.com\/blog\/after-build\/"/);
  assert.match(res.html, /id="initial-article"/);
  assert.doesNotMatch(res.html, /noindex|<script>unsafe/i);
  assert.equal((await request('private-draft')).code, 404);
  assert.equal((await request('missing-post')).code, 404);
  // The blog list includes the new article and never the draft.
  const list = await request(null, { archive: '1' });
  assert.equal(list.code, 200);
  assert.match(list.html, /href="\/blog\/after-build\/"/);
  assert.match(list.html, /id="initial-blog"/);
  assert.doesNotMatch(list.html, /private-draft|<script>unsafe/i);
  assert.match(list.html, /rel="canonical" href="https:\/\/richamakeovers\.com\/blog\/"/);
  assert.equal((await request(null, { archive: '99' })).code, 404);
  assert.equal((await request(null, { archive: '../x' })).code, 404);
  // With no database, visitors still get the copy saved at build time.
  process.env.TURSO_DATABASE_URL = 'file:' + join(dir, 'missing', 'none.db');
  const saved = await request(null, { archive: '1' });
  assert.equal(saved.code, 200);
  assert.match(saved.html, /<h1/);
  assert.equal(saved.headers['Cache-Control'], 'no-store');
  console.log('Live article and draft checks passed');
} finally {
  await rm(dir, { recursive: true, force: true });
}
