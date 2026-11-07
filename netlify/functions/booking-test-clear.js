// Админ: удалить все тестовые брони (освободить столы). POST, только с сессией админа.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const bookings = require('./lib/bookings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false });
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  try { return json(200, { ok: true, deleted: await bookings.clearTest() }); }
  catch (e) { console.error('[booking-test-clear]', e.message); return json(500, { error: 'db_error' }); }
};
