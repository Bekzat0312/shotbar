// Чтение настроек бота для админки. Доступ только при действующей сессии.
// Секреты НЕ отдаются — только статус «задано/нет».
const { parseCookies, getCookieHeader, verifySession } = require('./lib/session');
const settings = require('./lib/settings');

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!verifySession(cookies.cms_session)) {
    return { statusCode: 401, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'unauthorized' }) };
  }
  const data = await settings.getForAdmin();
  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify(data),
  };
};
