// Управление стоп-листом из админки (view / add / remove / clear).
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const store = require('./lib/store');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  await settings.refresh();

  const today = new Date().toISOString().slice(0, 10);

  if (event.httpMethod === 'GET') {
    const stops = await store.getStops();
    const active = !stops.date || stops.date === today;
    return json(200, {
      items: active ? (stops.items || {}) : {},
      notes: active ? (stops.notes || '') : '',
      date: stops.date,
      active,
      updatedAt: stops.updatedAt || null,
    });
  }

  if (event.httpMethod !== 'POST') return json(405, { error: 'method not allowed' });

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}

  const stops = await store.getStops();

  if (body.action === 'add') {
    if (!body.sku) return json(400, { error: 'sku required' });
    stops.date = today;
    stops.items = stops.items || {};
    stops.items[String(body.sku)] = String(body.note || '');
    await store.saveStops(stops);
    return json(200, { ok: true });
  }

  if (body.action === 'remove') {
    if (!body.sku) return json(400, { error: 'sku required' });
    stops.items = stops.items || {};
    delete stops.items[String(body.sku)];
    await store.saveStops(stops);
    return json(200, { ok: true });
  }

  if (body.action === 'clear') {
    stops.items = {};
    stops.notes = '';
    await store.saveStops(stops);
    return json(200, { ok: true });
  }

  return json(400, { error: 'unknown action' });
};
