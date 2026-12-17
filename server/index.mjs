import './env.mjs';
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getDb, getPortfolioSnapshot, incrementStat } from './db.mjs';
import { buildCvPdf } from './cvPdf.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 4000);
const RAW_ADMIN_KEY = (process.env.ADMIN_KEY || '').trim();
const INSECURE_PLACEHOLDERS = new Set([
  'replace-with-a-strong-random-secret',
  'changeme',
  'your-admin-key',
  'your-secret-key',
  'admin',
  'password',
  'secret',
]);
const ADMIN_KEY_VALID =
  RAW_ADMIN_KEY.length >= 16 && !INSECURE_PLACEHOLDERS.has(RAW_ADMIN_KEY.toLowerCase());
const ADMIN_KEY = ADMIN_KEY_VALID ? RAW_ADMIN_KEY : '';
const SESSION_SECRET = crypto.randomBytes(32);
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const CORS_ORIGIN = (process.env.CORS_ORIGIN || '*').trim() || '*';
const MAX_BODY_BYTES = 64 * 1024;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (RAW_ADMIN_KEY && !ADMIN_KEY_VALID) {
  console.warn(
    'Warning: ADMIN_KEY is using a placeholder or is shorter than 16 characters; admin endpoints remain disabled.',
  );
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
};

const ALLOWED_DELETE_TABLES = new Set([
  'projects',
  'achievements',
  'certificates',
  'skills',
  'services',
  'experiences',
]);

function createRateLimiter({ windowMs, maxRequests }) {
  const buckets = new Map();

  return function checkLimit(key) {
    const now = Date.now();
    if (buckets.size > 500) {
      for (const [entryKey, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(entryKey);
      }
    }
    const existing = buckets.get(key);
    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      return { allowed: true, retryAfterSec: 0 };
    }
    if (existing.count >= maxRequests) {
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
      };
    }
    existing.count += 1;
    return { allowed: true, retryAfterSec: 0 };
  };
}

const adminAuthLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 15 });
const contactLimiter = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });

function getClientIp(req) {
  return req.socket?.remoteAddress || 'unknown';
}

function corsHeaders() {
  const headers = {
    'Access-Control-Allow-Origin': CORS_ORIGIN,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-key',
  };
  if (CORS_ORIGIN !== '*') {
    headers.Vary = 'Origin';
  }
  return headers;
}

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    ...SECURITY_HEADERS,
    ...corsHeaders(),
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large'), { statusCode: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        const parsed = JSON.parse(Buffer.concat(chunks).toString('utf-8'));
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return reject(Object.assign(new Error('JSON body must be an object'), { statusCode: 400 }));
        }
        resolve(parsed);
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload'), { statusCode: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function timingSafeMatch(expected, provided) {
  if (!expected || typeof provided !== 'string' || !provided) return false;
  const expectedDigest = crypto.createHash('sha256').update(expected, 'utf8').digest();
  const providedDigest = crypto.createHash('sha256').update(provided, 'utf8').digest();
  return crypto.timingSafeEqual(expectedDigest, providedDigest);
}

function issueAdminSessionToken() {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({ sub: 'admin', exp: expiresAt, nonce: crypto.randomBytes(12).toString('hex') }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(expiresAt).toISOString(),
  };
}

function verifyAdminSessionToken(token) {
  if (typeof token !== 'string' || !token.includes('.')) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  if (!timingSafeMatch(expectedSig, sig)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return parsed?.sub === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function extractAdminToken(req) {
  const headerKey = req.headers['x-admin-key'];
  if (typeof headerKey === 'string' && headerKey.trim()) {
    return headerKey.trim();
  }
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.toLowerCase().startsWith('bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function isAdmin(req) {
  if (!ADMIN_KEY) return false;
  const token = extractAdminToken(req);
  if (!token) return false;
  return timingSafeMatch(ADMIN_KEY, token) || verifyAdminSessionToken(token);
}

function requireString(value, field, maxLen = 500) {
  if (typeof value !== 'string') {
    throw Object.assign(new Error(`${field} must be a string`), { statusCode: 400 });
  }
  const trimmed = value.trim();
  if (!trimmed) {
    throw Object.assign(new Error(`${field} is required`), { statusCode: 400 });
  }
  if (trimmed.length > maxLen) {
    throw Object.assign(new Error(`${field} exceeds ${maxLen} characters`), { statusCode: 400 });
  }
  return trimmed;
}

function optionalString(value, maxLen = 1000) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function optionalHttpUrl(value, field, maxLen = 300) {
  const str = optionalString(value, maxLen);
  if (!str) return '';
  let parsed;
  try {
    parsed = new URL(str);
  } catch {
    throw Object.assign(new Error(`${field} must be a valid URL`), { statusCode: 400 });
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw Object.assign(new Error(`${field} must use http:// or https://`), { statusCode: 400 });
  }
  return str;
}

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id) || id <= 0) {
    throw Object.assign(new Error('Invalid resource ID'), { statusCode: 400 });
  }
  return id;
}

function serveStatic(res, pathname) {
  if (!fs.existsSync(DIST_DIR)) {
    return sendJson(res, 404, { error: 'Not found' });
  }
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return sendJson(res, 400, { error: 'Invalid request path' });
  }
  if (/(^|[\\/])\./.test(decodedPath)) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }
  const cleanPath = decodedPath === '/' ? '/index.html' : decodedPath;
  const resolved = path.resolve(DIST_DIR, `.${cleanPath}`);
  if (resolved !== DIST_DIR && !resolved.startsWith(`${DIST_DIR}${path.sep}`)) {
    return sendJson(res, 403, { error: 'Forbidden' });
  }
  const target = fs.existsSync(resolved) && fs.statSync(resolved).isFile()
    ? resolved
    : path.join(DIST_DIR, 'index.html');
  const ext = path.extname(target).toLowerCase();
  res.writeHead(200, {
    ...SECURITY_HEADERS,
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
  });
  fs.createReadStream(target).pipe(res);
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      ...SECURITY_HEADERS,
      ...corsHeaders(),
    });
    return res.end();
  }

  try {
    const url = new URL(req.url || '/', 'http://localhost');
    const pathname = url.pathname;
    const db = getDb();

    if (!pathname.startsWith('/api')) {
      return serveStatic(res, pathname);
    }

    if (req.method === 'GET' && pathname === '/api/health') {
      db.prepare('SELECT 1').get();
      return sendJson(res, 200, { status: 'ok', database: 'connected', timestamp: new Date().toISOString() });
    }

    if (req.method === 'GET' && pathname === '/api/portfolio') {
      const snapshot = getPortfolioSnapshot(db);
      return sendJson(res, 200, {
        profile: snapshot.profile,
        skills: snapshot.skills,
        services: snapshot.services,
        experiences: snapshot.experiences,
        projects: snapshot.projects,
        achievements: snapshot.achievements,
        certificates: snapshot.certificates,
      });
    }

    if (req.method === 'POST' && pathname === '/api/stats/visit') {
      const visits = incrementStat('visits', db);
      return sendJson(res, 200, { visits });
    }

    if (req.method === 'GET' && pathname === '/api/cv') {
      incrementStat('cv_downloads', db);
      const resumePath = path.resolve(__dirname, '..', 'public', 'Tanushka_Gupta_Resume.pdf');
      const pdfBuffer = fs.existsSync(resumePath)
        ? fs.readFileSync(resumePath)
        : buildCvPdf(getPortfolioSnapshot(db));
      const disposition = url.searchParams.get('view') === '1' ? 'inline' : 'attachment';
      res.writeHead(200, {
        ...SECURITY_HEADERS,
        ...corsHeaders(),
        'Content-Type': 'application/pdf',
        'Content-Disposition': `${disposition}; filename="Tanushka_Gupta_Resume.pdf"`,
        'Content-Length': pdfBuffer.length,
      });
      return res.end(pdfBuffer);
    }

    const likeMatch = pathname.match(/^\/api\/projects\/(\d+)\/like$/);
    if (req.method === 'POST' && likeMatch) {
      const id = parseId(likeMatch[1]);
      const result = db.prepare('UPDATE projects SET likes = likes + 1 WHERE id = ?').run(id);
      if (result.changes === 0) return sendJson(res, 404, { error: 'Project not found' });
      const updated = db.prepare('SELECT id, likes FROM projects WHERE id = ?').get(id);
      return sendJson(res, 200, updated);
    }

    if (req.method === 'POST' && pathname === '/api/contact') {
      const limit = contactLimiter(getClientIp(req));
      if (!limit.allowed) {
        return sendJson(
          res,
          429,
          { error: 'Too many messages submitted. Please wait before trying again.' },
          { 'Retry-After': String(limit.retryAfterSec) },
        );
      }
      const body = await readJsonBody(req);
      const name = requireString(body.name, 'Full Name', 120);
      const email = requireString(body.email, 'Email Address', 160);
      if (!EMAIL_REGEX.test(email)) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' });
      }
      const subject = requireString(body.subject, 'Subject', 200);
      const message = requireString(body.message, 'Message', 4000);
      const createdAt = new Date().toISOString();
      const info = db
        .prepare('INSERT INTO contact_messages (name, email, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .run(name, email, subject, message, 'unread', createdAt);
      return sendJson(res, 201, {
        ok: true,
        id: Number(info.lastInsertRowid),
        created_at: createdAt,
        message: 'Thank you! Your message has been saved and sent.',
      });
    }

    if (req.method === 'POST' && pathname === '/api/admin/login') {
      if (!ADMIN_KEY) {
        return sendJson(res, 503, { error: 'Admin authentication is disabled: ADMIN_KEY is not configured.' });
      }
      const limit = adminAuthLimiter(getClientIp(req));
      if (!limit.allowed) {
        return sendJson(
          res,
          429,
          { error: 'Too many login attempts. Please try again later.' },
          { 'Retry-After': String(limit.retryAfterSec) },
        );
      }
      const body = await readJsonBody(req);
      const candidate = extractAdminToken(req) || (typeof body.adminKey === 'string' ? body.adminKey.trim() : '');
      if (!timingSafeMatch(ADMIN_KEY, candidate)) {
        return sendJson(res, 401, { error: 'Unauthorized: invalid admin credentials.' });
      }
      const session = issueAdminSessionToken();
      return sendJson(res, 200, {
        ok: true,
        authenticated: true,
        token: session.token,
        tokenType: 'Bearer',
        expiresAt: session.expiresAt,
      });
    }

    // Protected admin routes below require ADMIN_KEY to be configured and provided
    if (!ADMIN_KEY) {
      return sendJson(res, 503, { error: 'Admin API disabled: ADMIN_KEY is not configured.' });
    }
    if (!isAdmin(req)) {
      const limit = adminAuthLimiter(getClientIp(req));
      if (!limit.allowed) {
        return sendJson(
          res,
          429,
          { error: 'Too many unauthorized requests. Please try again later.' },
          { 'Retry-After': String(limit.retryAfterSec) },
        );
      }
      return sendJson(res, 401, { error: 'Unauthorized: invalid or missing admin credentials.' });
    }

    if (req.method === 'GET' && pathname === '/api/admin/verify') {
      return sendJson(res, 200, { ok: true, authenticated: true });
    }

    if (req.method === 'GET' && pathname === '/api/stats') {
      const snapshot = getPortfolioSnapshot(db);
      const messagesCount = db.prepare('SELECT COUNT(*) AS count FROM contact_messages').get()?.count ?? 0;
      const unreadCount = db.prepare("SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'unread'").get()?.count ?? 0;
      return sendJson(res, 200, {
        ...snapshot.stats,
        messages_count: messagesCount,
        unread_count: unreadCount,
        projects_count: snapshot.projects.length,
      });
    }

    if (req.method === 'GET' && pathname === '/api/contact') {
      const rows = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all();
      return sendJson(res, 200, { messages: rows });
    }

    const contactIdMatch = pathname.match(/^\/api\/contact\/(\d+)$/);
    if (contactIdMatch && req.method === 'PATCH') {
      const id = parseId(contactIdMatch[1]);
      const body = await readJsonBody(req);
      if (body.status !== 'read' && body.status !== 'unread') {
        return sendJson(res, 400, { error: 'Status must be "read" or "unread".' });
      }
      const result = db.prepare('UPDATE contact_messages SET status = ? WHERE id = ?').run(body.status, id);
      if (result.changes === 0) return sendJson(res, 404, { error: 'Message not found' });
      return sendJson(res, 200, { id, status: body.status });
    }
    if (contactIdMatch && req.method === 'DELETE') {
      const id = parseId(contactIdMatch[1]);
      const result = db.prepare('DELETE FROM contact_messages WHERE id = ?').run(id);
      if (result.changes === 0) return sendJson(res, 404, { error: 'Message not found' });
      return sendJson(res, 200, { deleted: id });
    }

    if (req.method === 'PUT' && pathname === '/api/profile') {
      const body = await readJsonBody(req);
      const current = db.prepare('SELECT * FROM profile WHERE id = 1').get();
      if (!current) {
        return sendJson(res, 404, { error: 'Profile not found' });
      }
      if (typeof body.email === 'string' && body.email.trim() && !EMAIL_REGEX.test(body.email.trim())) {
        return sendJson(res, 400, { error: 'Please enter a valid email address.' });
      }
      if (typeof body.linkedin_url === 'string' && body.linkedin_url.trim()) {
        optionalHttpUrl(body.linkedin_url, 'LinkedIn URL', 300);
      }
      if (typeof body.github_url === 'string' && body.github_url.trim()) {
        optionalHttpUrl(body.github_url, 'GitHub URL', 300);
      }
      const fields = [
        'name', 'tagline', 'subtitle', 'location', 'about_bio', 'availability_text',
        'email', 'linkedin_url', 'github_url', 'institution', 'field_of_study',
        'core_interests', 'professional_focus',
      ];
      const next = {};
      for (const field of fields) {
        next[field] = typeof body[field] === 'string' && body[field].trim()
          ? body[field].trim().slice(0, 2000)
          : current[field];
      }
      const updatedAt = new Date().toISOString();
      db.prepare(`
        UPDATE profile SET
          name = ?, tagline = ?, subtitle = ?, location = ?, about_bio = ?, availability_text = ?,
          email = ?, linkedin_url = ?, github_url = ?, institution = ?, field_of_study = ?,
          core_interests = ?, professional_focus = ?, updated_at = ?
        WHERE id = 1
      `).run(
        next.name, next.tagline, next.subtitle, next.location, next.about_bio, next.availability_text,
        next.email, next.linkedin_url, next.github_url, next.institution, next.field_of_study,
        next.core_interests, next.professional_focus, updatedAt,
      );
      return sendJson(res, 200, db.prepare('SELECT * FROM profile WHERE id = 1').get());
    }

    if (req.method === 'POST' && pathname === '/api/projects') {
      const body = await readJsonBody(req);
      const title = requireString(body.title, 'Title', 160);
      const kicker = optionalString(body.kicker, 80) || 'Featured Project';
      const summary = requireString(body.summary, 'Summary', 800);
      const details = optionalString(body.details, 2500) || summary;
      const tags = Array.isArray(body.tags)
        ? body.tags.filter((t) => typeof t === 'string').map((t) => t.trim()).filter(Boolean).slice(0, 10)
        : [];
      const repoUrl = optionalHttpUrl(body.repo_url, 'Repository URL', 300);
      const liveUrl = optionalHttpUrl(body.live_url, 'Live URL', 300);
      const info = db
        .prepare('INSERT INTO projects (title, kicker, summary, details, tags_json, repo_url, live_url, likes, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, 0, 99)')
        .run(title, kicker, summary, details, JSON.stringify(tags), repoUrl, liveUrl);
      return sendJson(res, 201, { id: Number(info.lastInsertRowid), title, kicker, summary, details, tags, repo_url: repoUrl, live_url: liveUrl });
    }

    if (req.method === 'POST' && pathname === '/api/achievements') {
      const body = await readJsonBody(req);
      const title = requireString(body.title, 'Title', 200);
      const issuer = optionalString(body.issuer, 160);
      const dateLabel = optionalString(body.date_label, 80);
      const description = optionalString(body.description, 800);
      const info = db
        .prepare('INSERT INTO achievements (title, issuer, date_label, description, sort_order) VALUES (?, ?, ?, ?, 99)')
        .run(title, issuer, dateLabel, description);
      return sendJson(res, 201, { id: Number(info.lastInsertRowid), title, issuer, date_label: dateLabel, description });
    }

    if (req.method === 'POST' && pathname === '/api/certificates') {
      const body = await readJsonBody(req);
      const title = requireString(body.title, 'Title', 200);
      const issuer = optionalString(body.issuer, 160);
      const dateLabel = optionalString(body.date_label, 80);
      const credentialUrl = optionalHttpUrl(body.credential_url, 'Credential URL', 300);
      const info = db
        .prepare('INSERT INTO certificates (title, issuer, date_label, credential_url, sort_order) VALUES (?, ?, ?, ?, 99)')
        .run(title, issuer, dateLabel, credentialUrl);
      return sendJson(res, 201, { id: Number(info.lastInsertRowid), title, issuer, date_label: dateLabel, credential_url: credentialUrl });
    }

    const deleteMatch = pathname.match(/^\/api\/(projects|achievements|certificates|skills|services|experiences)\/(\d+)$/);
    if (req.method === 'DELETE' && deleteMatch && ALLOWED_DELETE_TABLES.has(deleteMatch[1])) {
      const table = deleteMatch[1];
      const id = parseId(deleteMatch[2]);
      const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);
      if (result.changes === 0) return sendJson(res, 404, { error: 'Item not found' });
      return sendJson(res, 200, { deleted: id });
    }

    return sendJson(res, 404, { error: 'API route not found' });
  } catch (err) {
    const status = err.statusCode || 500;
    const message = status >= 500 ? 'Internal server error' : (err.message || 'Request failed');
    return sendJson(res, status, { error: message });
  }
});

// Initialize database before listening so startup fails fast if DB path is invalid.
getDb();

server.listen(PORT, () => {
  console.log(`Portfolio API server listening on http://localhost:${PORT}`);
});
