// Управление промокодами из админки (list / save / delete). Только при сессии.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const promo = require('./lib/promo');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  await settings.refresh();

  let body = {}; try { body = JSON.parse(event.body || '{}'); } catch (e) {}
  const action = body.action || 'list';

  try {
    if (action === 'list') {
      const doc = await promo.all();
      return json(200, { codes: Object.values(doc.codes || {}) });
    }
    if (action === 'save') {
      const saved = await promo.upsert(body.promo || {});
      return json(200, { ok: true, promo: saved });
    }
    if (action === 'delete') {
      await promo.remove(body.code || '');
      return json(200, { ok: true });
    }
    return json(400, { error: 'unknown action' });
  } catch (e) {
    return json(400, { error: e.message });
  }
};
