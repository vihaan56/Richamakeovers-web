import { randomUUID } from 'node:crypto';
import { requireAdmin } from '../_lib/auth.js';
import { getDb } from '../_lib/db.js';

const MAX_UPLOAD_BYTES = 1500 * 1024;

function detectImage(data) {
  if (data.length < 16) return null;
  if (data.subarray(0, 3).toString('hex') === 'ffd8ff') return 'jpeg';
  if (data.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'png';
  if (data.toString('ascii', 0, 4) === 'RIFF' && data.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (/^GIF8[79]a/.test(data.toString('ascii', 0, 6))) return 'gif';
  if (data.toString('ascii', 4, 12) === 'ftypavif') return 'avif';
  return null;
}

function parseMultipartImage(rawBuffer, contentType) {
  const boundaryMatch = contentType.match(/boundary=(?:"([^"]+)"|([^;\s]+))/i);
  if (!boundaryMatch) return null;

  const boundaryStr = boundaryMatch[1] || boundaryMatch[2];
  const boundaryBuf = Buffer.from(`--${boundaryStr}`);
  const headerSep = Buffer.from('\r\n\r\n');

  let pos = 0;
  let folder = 'blog-images';
  let imageFile = null;

  while (pos < rawBuffer.length) {
    const start = rawBuffer.indexOf(boundaryBuf, pos);
    if (start === -1) break;

    let partHeaderStart = start + boundaryBuf.length;
    if (rawBuffer[partHeaderStart] === 0x2d && rawBuffer[partHeaderStart + 1] === 0x2d) {
      break; // closing --boundary--
    }
    if (rawBuffer[partHeaderStart] === 0x0d && rawBuffer[partHeaderStart + 1] === 0x0a) {
      partHeaderStart += 2;
    }

    const headerEnd = rawBuffer.indexOf(headerSep, partHeaderStart);
    if (headerEnd === -1) break;

    const headersText = rawBuffer.slice(partHeaderStart, headerEnd).toString('utf-8');
    const bodyStart = headerEnd + headerSep.length;

    const nextBoundary = rawBuffer.indexOf(boundaryBuf, bodyStart);
    if (nextBoundary === -1) break;

    // Strip the preceding CRLF before the next boundary
    let bodyEnd = nextBoundary;
    if (rawBuffer[bodyEnd - 2] === 0x0d && rawBuffer[bodyEnd - 1] === 0x0a) {
      bodyEnd -= 2;
    }

    const nameMatch = headersText.match(/name="([^"]+)"/i);
    const fnameMatch = headersText.match(/filename="([^"]+)"/i);
    const ctMatch = headersText.match(/Content-Type:\s*([^\r\n]+)/i);
    const fieldName = nameMatch?.[1] || '';
    const partData = rawBuffer.slice(bodyStart, bodyEnd);

    if (fieldName === 'folder') {
      const requested = partData.toString('utf-8').trim();
      if (['portfolio-images', 'blog-images', 'review-images'].includes(requested)) {
        folder = requested;
      }
    } else if (fieldName === 'image' && fnameMatch) {
      imageFile = {
        data: partData,
        filename: fnameMatch[1] || 'upload.jpg',
        mimeType: (ctMatch?.[1] || 'image/jpeg').trim().toLowerCase(),
      };
    }

    pos = nextBoundary;
  }

  return imageFile ? { ...imageFile, folder } : null;
}

async function readRawBody(req) {
  if (Buffer.isBuffer(req?.body)) return req.body;
  if (typeof req?.body === 'string') return Buffer.from(req.body);
  if (typeof req?.on === 'function') {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
  return Buffer.alloc(0);
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, private');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  if (!requireAdmin(req, res)) return;

  const contentType = req.headers['content-type'] || '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return res.status(400).json({ ok: false, error: 'Expected multipart/form-data body.' });
  }

  const raw = await readRawBody(req);
  const parsed = parseMultipartImage(raw, contentType);

  if (!parsed || !parsed.data || parsed.data.length === 0) {
    return res.status(400).json({ ok: false, error: 'No image file found in request.' });
  }

  if (parsed.data.length > MAX_UPLOAD_BYTES) {
    return res.status(413).json({ ok: false, error: 'Use a smaller image (up to 1,500 KB after compression).' });
  }
  const format = detectImage(parsed.data);
  if (!format) return res.status(400).json({ ok: false, error: 'Use a valid JPG, PNG, WebP, GIF or AVIF image.' });

  const id = randomUUID();
  const assetUrl = '/api/media?id=' + id;
  const filename = id + '.' + format;
  const mime = 'image/' + format;
  try {
    const db = await getDb();
    // Keep bytes out of public JSON and save the media record in the same transaction.
    await db.batch([
      { sql: 'INSERT INTO image_files (id, mime_type, content) VALUES (?, ?, ?)', args: [id, mime, parsed.data] },
      {
        sql: 'INSERT INTO media_assets (id, filename, url, mime_type, size_bytes, folder, created_at) VALUES (?,?,?,?,?,?,?)',
        args: [id, filename, assetUrl, mime, parsed.data.length, parsed.folder, new Date().toISOString()],
      },
    ], 'write');
    return res.status(200).json({ ok: true, assetId: id, assetUrl, filename });
  } catch (err) {
    console.error('Image storage failed', err.message);
    return res.status(500).json({ ok: false, error: 'Could not store this image. Please try again.' });
  }
}
