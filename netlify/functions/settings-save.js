// Сохранение настроек бота из админки. Доступ только при действующей сессии.
const { parseCookies, getCookieHeader, verifySession } = require('./lib/session');
const settings = require('./lib/settings');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  const cookies = parseCookies(getCookieHeader(event));
  if (!verifySession(cookies.cms_session)) {
    return { statusCode: 401, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'unauthorized' }) };
  }

  let payload;
  try { payload = JSON.parse(event.body || '{}'); }
  catch (e) { return { statusCode: 400, body: JSON.stringify({ error: 'Некорректный JSON' }) }; }

  try {
    await settings.save(payload);
    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      body: JSON.stringify({ ok: true }),
    };
  } catch (e) {
    return { statusCode: 400, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: e.message }) };
  }
};
