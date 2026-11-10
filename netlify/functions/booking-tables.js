// GET ?date=YYYY-MM-DD → схема зала + актуальная занятость столов на дату.
const bookings = require('./lib/bookings');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  const date = (event.queryStringParameters || {}).date;
  if (!bookings.validDate(date)) return json(400, { ok: false, reason: 'bad_date' });
  await settings.refresh();
  try {
    const closed = bookings.isClosed(date);
    const o = closed ? { state: {}, busy: {} } : await bookings.occupancy(date);
    const occ = o.state;
    const c = bookings.config;
    const deposit = { table: bookings.depositFor('table'), vip: bookings.depositFor('vip') };
    const mode = settings.get('BOOKING_MODE') === 'whatsapp' && String(settings.get('BOOKING_WHATSAPP') || '').replace(/\D/g, '').length >= 10 ? 'whatsapp' : 'kaspi';
    const whatsapp = mode === 'whatsapp' ? String(settings.get('BOOKING_WHATSAPP')).replace(/\D/g, '') : '';
    return json(200, { ok: true, mode, whatsapp, date, today: bookings.todayLocal(), maxDays: bookings.maxDays(), floors: c.floors, deposit, holdSeconds: bookings.holdSeconds(),
      closed, closedDates: bookings.closedDates(), stayMinutes: bookings.STAY_MIN, lastTime: '20:00',
      tables: c.tables.map((t) => ({ ...t, state: closed ? 'closed' : (occ[t.id] || 'free'), deposit: bookings.depositFor(t.type, t), busy: o.busy[t.id] || [] })) });
  } catch (e) {
    console.error('[booking-tables]', e.message);
    return json(500, { ok: false, reason: 'db_error' });
  }
};
