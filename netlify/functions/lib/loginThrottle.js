// Защита входа в админку от перебора паролей: блокировка по логину+IP
// после нескольких неудачных попыток (тот же подход, что в lib/otp.js).
const blobs = require('./blobs');

const STORE = 'login-throttle';
const MAX_ATTEMPTS = 5;
const BLOCK_MS = 15 * 60000;

function key(username, ip) {
  return String(username).toLowerCase() + ':' + ip;
}

async function check(username, ip) {
  const rec = await blobs.store(STORE).get(key(username, ip), { type: 'json' }).catch(() => null);
  if (rec && rec.count >= MAX_ATTEMPTS && Date.now() - rec.lastAt < BLOCK_MS) {
    return { blocked: true, retryAfterSec: Math.ceil((BLOCK_MS - (Date.now() - rec.lastAt)) / 1000) };
  }
  return { blocked: false };
}

async function recordFailure(username, ip) {
  const k = key(username, ip);
  const rec = (await blobs.store(STORE).get(k, { type: 'json' }).catch(() => null)) || { count: 0 };
  if (rec.lastAt && Date.now() - rec.lastAt > BLOCK_MS) rec.count = 0;
  rec.count++;
  rec.lastAt = Date.now();
  await blobs.store(STORE).setJSON(k, rec).catch(() => {});
}

async function recordSuccess(username, ip) {
  await blobs.store(STORE).delete(key(username, ip)).catch(() => {});
}

module.exports = { check, recordFailure, recordSuccess };
