import crypto from 'node:crypto';

const SESSION_COOKIE_NAME = 'admin_session';
const SESSION_TTL_SECONDS = 8 * 60 * 60; // 8 hours

function getSigningSecret() {
  return process.env.ADMIN_SESSION_SECRET || process.env.ADMIN_PASSWORD || '';
}

// Vercel sets these headers itself, so a visitor cannot choose the address.
export function clientId(req, action = 'login') {
  const address = req?.headers?.['x-real-ip'] ||
    String(req?.headers?.['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  return signPayload(action + ':' + address);
}

function signPayload(payload) {
  return crypto
    .createHmac('sha256', getSigningSecret())
    .update(payload)
    .digest('base64url');
}

function isHttpsRequest(req) {
  const proto = String(req?.headers?.['x-forwarded-proto'] || '').toLowerCase();
  return proto === 'https' || process.env.NODE_ENV === 'production' && process.env.VERCEL === '1';
}

export function createSessionCookieHeader(req) {
  const expiresAt = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payload = String(expiresAt);
  const sig = signPayload(payload);
  const token = `${payload}.${sig}`;
  const secureFlag = isHttpsRequest(req) ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookieHeader(req) {
  const secureFlag = isHttpsRequest(req) ? '; Secure' : '';
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`;
}

export function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of String(cookieHeader || '').split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

export function isAdminAuthenticated(req) {
  // Without a secret anyone could sign their own session.
  if (!getSigningSecret()) return false;
  const cookies = parseCookies(req?.headers?.cookie || '');
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [expiresStr, sig] = parts;
  const expiresAt = Number(expiresStr);
  if (!Number.isFinite(expiresAt) || expiresAt < Math.floor(Date.now() / 1000)) {
    return false;
  }

  const expectedSig = signPayload(expiresStr);
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function requireAdmin(req, res) {
  if (!isAdminAuthenticated(req)) {
    res.status(401).json({
      ok: false,
      error: 'Unauthorized. Please sign in to the studio dashboard.',
    });
    return false;
  }
  return true;
}

export function getRequestRoute(req) {
  if (req?.query?.route) {
    return String(req.query.route).replace(/^\/+|\/+$/g, '');
  }
  const rawUrl = String(req?.url || '');
  const [pathname, queryStr = ''] = rawUrl.split('?');
  const params = new URLSearchParams(queryStr);
  if (params.get('route')) {
    return String(params.get('route')).replace(/^\/+|\/+$/g, '');
  }
  const segments = pathname.replace(/^\/+|\/+$/g, '').split('/').filter(Boolean);
  return segments[segments.length - 1] || '';
}

export async function parseJsonBody(req) {
  if (req?.body !== undefined && req?.body !== null) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    if (Buffer.isBuffer(req.body)) {
      const text = req.body.toString('utf8').trim();
      return text ? JSON.parse(text) : {};
    }
    if (typeof req.body === 'object') {
      return req.body;
    }
  }

  if (typeof req?.on === 'function') {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const text = Buffer.concat(chunks).toString('utf8').trim();
    return text ? JSON.parse(text) : {};
  }

  return {};
}
