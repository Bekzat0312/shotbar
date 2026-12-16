// Агрегированная статистика для дашборда в админке.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const blobs = require('./lib/blobs');
const customers = require('./lib/customers');
const bookings = require('./lib/bookings');

const STATS_STORE = 'site-stats';

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  blobs.connect(event);
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}

  let fromTs, toTs, days;
  if (body.from && body.to) {
    fromTs = Math.max(0, parseInt(body.from, 10));
    toTs   = Math.min(Date.now(), parseInt(body.to, 10));
    days   = Math.max(1, Math.round((toTs - fromTs) / (24 * 3600 * 1000)));
  } else {
    days   = Math.max(1, Math.min(365, parseInt(body.days, 10) || 30));
    toTs   = body.todayOnly ? _todayEnd() : Date.now();
    fromTs = body.todayOnly ? _todayStart() : toTs - days * 24 * 3600 * 1000;
  }

  function _todayStart() { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); }
  function _todayEnd()   { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); }

  try {
    // 1. Статистика клиентов — один SQL-запрос (COUNT + SUM)
    const custStats = await customers.statsAll(fromTs);

    // 2. Статистика событий сайта за выбранный период
    const eventStats = {};
    try {
      const statsStore = blobs.store(STATS_STORE);
      const evListing = await statsStore.list();

      const validBlobs = (evListing.blobs || []).filter(b => {
        const parts = b.key.split('/');
        if (parts.length < 2) return false;
        const dayTs = new Date(parts[1]).getTime();
        return !isNaN(dayTs) && dayTs >= fromTs - 24 * 3600 * 1000 && dayTs <= toTs;
      });

      const vals = await Promise.all(validBlobs.map(b => statsStore.get(b.key).catch(() => '0')));

      for (let i = 0; i < validBlobs.length; i++) {
        const parts = validBlobs[i].key.split('/');
        const evName = parts[0];
        const date   = parts[1];
        const count  = parseInt(vals[i] || '0', 10) || 0;
        if (!eventStats[evName]) eventStats[evName] = { total: 0, days: {} };
        eventStats[evName].total += count;
        eventStats[evName].days[date] = (eventStats[evName].days[date] || 0) + count;
      }
    } catch (e) { console.error('[stats-admin] events', e.message); }

    let bookStats = null;
    try { bookStats = await bookings.statsPeriod(fromTs, toTs); } catch (e) { console.error('[stats-admin] bookings', e.message); }

    return json(200, { custStats, eventStats, bookStats, days });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
