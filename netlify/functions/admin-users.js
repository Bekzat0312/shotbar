const { parseCookies, getCookieHeader, verifySession, isSameOrigin } = require('./lib/session');
const adminUsers = require('./lib/adminUsers');
const crypto = require('crypto');

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  const session = verifySession(cookies.cms_session);
  // Только суперадмин (owner через GitHub OAuth или старые сессии без role)
  if (!session || session.role === 'subadmin') {
    return { statusCode: 401, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'unauthorized' }) };
  }
  if (!isSameOrigin(event)) {
    return { statusCode: 403, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'forbidden' }) };
  }

  if (event.httpMethod === 'GET') {
    const users = await adminUsers.list();
    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      body: JSON.stringify(users.map(u => ({ id: u.id, username: u.username, tabs: u.tabs, createdAt: u.createdAt }))),
    };
  }

  if (event.httpMethod === 'POST') {
    let body;
    try { body = JSON.parse(event.body || '{}'); }
    catch (e) { return { statusCode: 400, body: JSON.stringify({ error: 'Некорректный JSON' }) }; }

    if (body.action === 'create') {
      const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
      let autoPass = '';
      for (let i = 0; i < 10; i++) autoPass += chars[Math.floor(Math.random() * chars.length)];
      const password = (body.password || '').trim() || autoPass;
      try {
        const user = await adminUsers.create({ username: body.username, password, tabs: body.tabs });
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: true, user, password }) };
      } catch (e) {
        return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: e.message }) };
      }
    }

    if (body.action === 'delete') {
      try {
        await adminUsers.remove(body.id);
        return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ok: true }) };
      } catch (e) {
        return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: e.message }) };
      }
    }

    return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'Неизвестное действие' }) };
  }

  return { statusCode: 405, body: 'Method not allowed' };
};
