// Браузер → сервер → Meta CAPI (с тем же event_id, что и у пикселя, для дедупликации).
const capi = require('./lib/capi');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

const ALLOWED = new Set(['Lead', 'ViewContent', 'InitiateCheckout']);

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, {});
  let b = {};
  try { b = JSON.parse(event.body || '{}'); } catch (e) {}
  if (!ALLOWED.has(b.event_name) || !b.event_id) return json(400, {});
  const h = event.headers || {};
  const c = b.custom_data && typeof b.custom_data === 'object' ? b.custom_data : {};
  const custom = {};
  for (const k of ['value', 'currency', 'content_name', 'content_category']) if (c[k] !== undefined) custom[k] = c[k];
  try {
    await capi.send({ eventName: b.event_name, eventId: String(b.event_id).slice(0, 80), url: String(b.url || '').slice(0, 500),
      user: { ip: capi.clientIp(h), ua: h['user-agent'], fbp: String(b.fbp || ''), fbc: String(b.fbc || '') }, custom });
  } catch (e) { console.error('[capi-event]', e.message); }
  return json(200, { ok: true });
};
