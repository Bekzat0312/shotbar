const { createSession, sessionCookie } = require('./lib/session');
const adminUsers = require('./lib/adminUsers');
const throttle = require('./lib/loginThrottle');

function clientIp(event) {
  const h = event.headers || {};
  return h['x-nf-client-connection-ip'] || (h['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }
  let body;
  try { body = JSON.parse(event.body || '{}'); }
  catch (e) { return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'Некорректный запрос' }) }; }

  const { username, password } = body;
  if (!username || !password) {
    return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'Укажите логин и пароль' }) };
  }

  const ip = clientIp(event);
  const gate = await throttle.check(username, ip);
  if (gate.blocked) {
    return { statusCode: 429, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: `Слишком много попыток. Повторите через ${Math.ceil(gate.retryAfterSec / 60)} мин.` }) };
  }

  const user = await adminUsers.verify(String(username).trim(), String(password));
  if (!user) {
    await throttle.recordFailure(username, ip);
    return { statusCode: 401, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'Неверный логин или пароль' }) };
  }
  await throttle.recordSuccess(username, ip);

  const token = createSession(user.username, { role: 'subadmin', tabs: user.tabs });
  return {
    statusCode: 200,
    multiValueHeaders: { 'Set-Cookie': [sessionCookie(token)] },
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true }),
  };
};
