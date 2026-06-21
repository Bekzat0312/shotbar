// Подписанная сессия для админки CHECHIL.
// Используется функциями github-callback, me, logout и export-menu.
const crypto = require('crypto');

const SECRET = process.env.SESSION_SECRET || '';
const MAX_AGE = 7 * 24 * 60 * 60; // 7 дней, в секундах

function sign(data) {
  return crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
}

function createSession(login, extra = {}) {
  const payload = Buffer
    .from(JSON.stringify({ login, ...extra, exp: Date.now() + MAX_AGE * 1000 }))
    .toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function verifySession(token) {
  if (!token || !SECRET) return null;
  const idx = token.lastIndexOf('.');
  if (idx < 0) return null;
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = sign(payload);
  if (sig.length !== expected.length) return null;
  try {
    if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  } catch (e) {
    return null;
  }
  let data;
  try {
    data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch (e) {
    return null;
  }
  if (!data || !data.exp || Date.now() > data.exp) return null;
  return data;
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  header.split(';').forEach((part) => {
    const i = part.indexOf('=');
    if (i > -1) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  });
  return out;
}

function getCookieHeader(event) {
  const h = event.headers || {};
  return h.cookie || h.Cookie || '';
}

// Origin того домена, на котором реально открыта админка (Host из запроса),
// с откатом на Netlify-переменную URL. Нужно, чтобы redirect_uri совпадал
// и на кастомном домене, и на *.netlify.app.
function getSiteUrl(event) {
  const h = (event && event.headers) || {};
  const proto = h['x-forwarded-proto'] || 'https';
  const host = h['x-forwarded-host'] || h.host || h.Host;
  if (host) return `${proto}://${host}`;
  return process.env.URL || '';
}

function sessionCookie(token) {
  return `cms_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${MAX_AGE}`;
}

function clearCookie(name) {
  return `${name}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}

// Проверяет сессию и блокирует субадминов. Возвращает объект сессии или null.
function requireAdmin(token) {
  const s = verifySession(token);
  if (!s) return null;
  if (s.role === 'subadmin') return null;
  return s;
}

// Проверяет, что запрос пришёл с того же домена (защита от CSRF).
function isSameOrigin(event) {
  const origin = ((event.headers || {}).origin || '').toLowerCase();
  if (!origin) return true;
  const host = ((event.headers || {})['x-forwarded-host'] || (event.headers || {}).host || '').toLowerCase();
  if (!host) return true;
  return origin === 'https://' + host || origin === 'http://' + host;
}

module.exports = {
  MAX_AGE,
  createSession,
  verifySession,
  requireAdmin,
  isSameOrigin,
  parseCookies,
  getCookieHeader,
  getSiteUrl,
  sessionCookie,
  clearCookie,
};
