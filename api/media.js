import { getDb } from './_lib/db.js';

// Only immutable, randomly named image uploads are served by this endpoint.
export default async function media(req, res) {
  if (!['GET', 'HEAD'].includes(req.method)) return res.status(405).end();
  const id = String(req.query?.id || '');
  if (!/^[a-f0-9-]{36}$/.test(id)) return res.status(404).end();
  const db = await getDb();
  const { rows } = await db.execute({
    sql: 'SELECT content, mime_type FROM image_files WHERE id = ?', args: [id],
  });
  if (!rows.length) return res.status(404).end();
  res.setHeader('Content-Type', rows[0].mime_type);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  return res.status(200).end(req.method === 'HEAD' ? undefined : Buffer.from(rows[0].content));
}
