// GET ?date=YYYY-MM-DD → схема зала + актуальная занятость столов на дату.
const bookings = require('./lib/bookings');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  const date = (event.queryStringParameters || {}).date;
  if (!bookings.validDate(date)) return json(400, { ok: false, reason: 'bad_date' });
  await settings.refresh();
  try {
    const occ = await bookings.occupancy(date);
    const c = bookings.config;
    return json(200, { ok: true, date, today: bookings.todayLocal(), maxDays: c.maxAdvanceDays, view: c.view, zones: c.zones, deposit: c.deposit, holdSeconds: c.holdSeconds,
      tables: c.tables.map((t) => ({ ...t, state: occ[t.id] || 'free', deposit: c.deposit[t.type] })) });
  } catch (e) {
    console.error('[booking-tables]', e.message);
    return json(500, { ok: false, reason: 'db_error' });
  }
};
