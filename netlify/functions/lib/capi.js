// Meta Conversions API. Дедупликация с браузерным пикселем — по одинаковому event_id.
const crypto = require('crypto');
const settings = require('./settings');

const sha = (v) => crypto.createHash('sha256').update(String(v).trim().toLowerCase()).digest('hex');

function userData(u = {}) {
  const d = {};
  if (u.phone) { const p = String(u.phone).replace(/\D/g, ''); d.ph = [sha(p.length === 11 && p[0] === '8' ? '7' + p.slice(1) : p)]; d.external_id = [sha(p)]; }
  if (u.name) d.fn = [sha(String(u.name).split(/\s+/)[0])];
  if (u.birthday) d.db = [sha(String(u.birthday).replace(/-/g, ''))];
  d.country = [sha('kz')]; d.ct = [sha('uralsk')];
  if (u.ip) d.client_ip_address = u.ip;
  if (u.ua) d.client_user_agent = u.ua;
  if (u.fbp) d.fbp = u.fbp;
  if (u.fbc) d.fbc = u.fbc;
  return d;
}

async function send({ eventName, eventId, url, user, custom }) {
  await settings.refresh();
  const token = settings.get('META_CAPI_TOKEN');
  const pixel = settings.get('META_PIXEL_ID');
  if (!token || !pixel) return { skipped: true };
  const payload = {
    data: [{
      event_name: eventName, event_time: Math.floor(Date.now() / 1000), event_id: eventId,
      action_source: 'website', event_source_url: url || 'https://chechil-uralsk.ru/',
      user_data: userData(user), custom_data: custom || {},
    }],
  };
  const test = settings.get('META_TEST_EVENT_CODE');
  if (test) payload.test_event_code = test;
  const res = await fetch(`https://graph.facebook.com/v21.0/${pixel}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`CAPI ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return { ok: true };
}

const clientIp = (h = {}) => h['x-nf-client-connection-ip'] || (h['x-forwarded-for'] || '').split(',')[0].trim() || '';

module.exports = { send, clientIp };
