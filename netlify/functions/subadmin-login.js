const { createSession, sessionCookie } = require('./lib/session');
const adminUsers = require('./lib/adminUsers');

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

  const user = await adminUsers.verify(String(username).trim(), String(password));
  if (!user) {
    return { statusCode: 401, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'Неверный логин или пароль' }) };
  }

  const token = createSession(user.username, { role: 'subadmin', tabs: user.tabs });
  return {
    statusCode: 200,
    multiValueHeaders: { 'Set-Cookie': [sessionCookie(token)] },
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ ok: true }),
  };
};
