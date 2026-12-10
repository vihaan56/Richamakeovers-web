import fs from 'node:fs';
import path from 'node:path';
import { requireAdmin } from '../_lib/auth.js';
import { recordMediaAsset } from '../_lib/db.js';

const UPLOAD_ROOT = path.resolve(process.cwd(), 'public/uploads');
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024; // 12 MB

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
      if (requested === 'portfolio-images' || requested === 'blog-images') {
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
    return res.status(413).json({ ok: false, error: 'Image must be smaller than 12 MB.' });
  }

  if (!ALLOWED_MIME_TYPES.has(parsed.mimeType)) {
    return res.status(400).json({
      ok: false,
      error: 'Unsupported image format. Please upload JPG, PNG, WebP, GIF, or AVIF.',
    });
  }

  const safeName = path.basename(parsed.filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const savedFilename = `${Date.now()}-${safeName}`;
  const cleanAlt = safeName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();

  try {
    const targetDir = path.join(UPLOAD_ROOT, parsed.folder);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    const filePath = path.join(targetDir, savedFilename);
    fs.writeFileSync(filePath, parsed.data);

    const publicUrl = `/uploads/${parsed.folder}/${savedFilename}`;
    await recordMediaAsset({
      filename: savedFilename,
      url: publicUrl,
      mimeType: parsed.mimeType,
      sizeBytes: parsed.data.length,
      alt: cleanAlt,
      folder: parsed.folder,
    });

    return res.status(200).json({
      ok: true,
      assetId: publicUrl,
      assetUrl: publicUrl,
      filename: savedFilename,
      suggestedAlt: cleanAlt,
    });
  } catch (err) {
    if (err?.code === 'EROFS' || err?.code === 'EACCES' || err?.code === 'EPERM') {
      const MAX_INLINE_BYTES = 750 * 1024;
      if (parsed.data.length <= MAX_INLINE_BYTES) {
        const dataUrl = `data:${parsed.mimeType};base64,${parsed.data.toString('base64')}`;
        await recordMediaAsset({
          filename: savedFilename,
          url: dataUrl,
          mimeType: parsed.mimeType,
          sizeBytes: parsed.data.length,
          alt: cleanAlt,
          folder: parsed.folder,
        });
        return res.status(200).json({
          ok: true,
          assetId: dataUrl,
          assetUrl: dataUrl,
          filename: savedFilename,
          suggestedAlt: cleanAlt,
        });
      }
      return res.status(413).json({
        ok: false,
        error:
          'Serverless disk storage is read-only. Upload an image under 750 KB or paste an external image URL.',
      });
    }
    console.error('Admin upload error:', err);
    return res.status(500).json({ ok: false, error: err.message || 'Upload failed.' });
  }
}
