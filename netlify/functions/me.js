// Проверка текущей сессии: вызывается админкой при загрузке страницы.
const { parseCookies, getCookieHeader, verifySession } = require('./lib/session');

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  const data = verifySession(cookies.cms_session);
  if (!data) {
    return {
      statusCode: 401,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      body: JSON.stringify({ error: 'unauthorized' }),
    };
  }
  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify({
      login: data.login,
      role: data.role || 'superadmin',
      tabs: data.tabs || null,
    }),
  };
};
