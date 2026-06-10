// Агрегированная статистика для дашборда в админке.
const { parseCookies, getCookieHeader, verifySession } = require('./lib/session');
const blobs = require('./lib/blobs');
const customers = require('./lib/customers');

const CUST_STORE = 'tg-customers';
const STATS_STORE = 'site-stats';

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!verifySession(cookies.cms_session)) return json(401, { error: 'unauthorized' });

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}
  const days = Math.max(1, Math.min(365, parseInt(body.days, 10) || 30));
  const since = Date.now() - days * 24 * 3600 * 1000;

  try {
    // 1. Статистика клиентов (параллельные запросы)
    const custStats = { total: 0, totalOrders: 0, totalSpent: 0, newInPeriod: 0 };
    try {
      const listing = await blobs.store(CUST_STORE).list();
      const all = await Promise.all(
        (listing.blobs || []).map(b => customers.get(b.key).catch(() => null))
      );
      for (const c of all) {
        if (!c) continue;
        custStats.total++;
        custStats.totalOrders += c.totalOrders || 0;
        custStats.totalSpent  += c.totalSpent  || 0;
        if (c.createdAt && c.createdAt > since) custStats.newInPeriod++;
      }
    } catch (e) {}

    // 2. Статистика событий сайта за выбранный период
    const eventStats = {};
    try {
      const statsStore = blobs.store(STATS_STORE);
      const evListing = await statsStore.list();

      const validBlobs = (evListing.blobs || []).filter(b => {
        const parts = b.key.split('/');
        if (parts.length < 2) return false;
        const dayTs = new Date(parts[1]).getTime();
        return !isNaN(dayTs) && Date.now() - dayTs <= since + 24 * 3600 * 1000;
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
    } catch (e) {}

    return json(200, { custStats, eventStats, days });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
