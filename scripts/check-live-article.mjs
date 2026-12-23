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
  async function request(slug) {
    const res = {
      headers: {},
      setHeader(name, value) { this.headers[name] = value; },
      status(code) { this.code = code; return this; },
      end(html) { this.html = html; },
    };
    await handler({ query: { slug } }, res);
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
  console.log('Live article and draft checks passed');
} finally {
  await rm(dir, { recursive: true, force: true });
}
