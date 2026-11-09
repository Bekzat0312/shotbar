// Админ: брони на дату + ручная постановка стола на бронь / снятие брони.
// GET ?date=YYYY-MM-DD → список; POST {action:'add', date, tableId, name, phone} | {action:'release', id}
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const bookings = require('./lib/bookings');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  await settings.refresh();
  const dateOk = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d || '') && !isNaN(Date.parse(d)) && d >= bookings.todayLocal();
  try {
    if (event.httpMethod === 'GET') {
      const date = (event.queryStringParameters || {}).date;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return json(400, { error: 'Некорректная дата' });
      await bookings.sweep(date);
      const rows = await bookings.listByDate(date);
      return json(200, {
        ok: true, date, today: bookings.todayLocal(),
        tables: bookings.config.tables.map((t) => ({ id: t.id, label: t.label, type: t.type, floor: t.floor || 1, seats: t.seats })),
        bookings: rows.map((r) => ({
          id: r.id, tableId: r.table_id, name: r.name, phone: r.phone, amount: Number(r.amount), guests: Number(r.guests) || 0,
          status: r.status, time: r.time || '', source: String(r.payment_id || '').startsWith('admin_') ? 'admin' : String(r.payment_id || '').startsWith('test_') ? 'test' : 'site',
        })),
      });
    }
    if (event.httpMethod !== 'POST') return json(405, { ok: false });
    if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
    let b = {};
    try { b = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'Некорректный JSON' }); }

    if (b.action === 'add') {
      if (!dateOk(b.date)) return json(400, { error: 'Некорректная дата' });
      if (!bookings.tableById(b.tableId)) return json(400, { error: 'Нет такого стола' });
      const name = String(b.name || '').trim().slice(0, 60) || 'Бронь админа';
      const phone = String(b.phone || '').trim().slice(0, 30);
      const time = /^\d{1,2}:\d{2}$/.test(String(b.time || '')) ? String(b.time) : '';
      const id = await bookings.adminBook({ date: b.date, tableId: b.tableId, name, phone, time });
      if (!id) return json(409, { error: 'Этот стол уже занят на это время' });
      return json(200, { ok: true, id });
    }
    if (b.action === 'release') {
      if (!/^[0-9a-f]{24}$/.test(String(b.id || ''))) return json(400, { error: 'Некорректный id' });
      const prev = await bookings.getById(b.id);
      const ok = await bookings.adminRelease(b.id);
      if (ok && prev) {
        const t = bookings.tableById(prev.table_id) || {};
        await require('./lib/bookingNotify').cancelled({ date: prev.date, table: t.label || prev.table_id, name: prev.name, phone: prev.phone });
      }
      return json(ok ? 200 : 404, ok ? { ok: true } : { error: 'Бронь не найдена или уже снята' });
    }
    return json(400, { error: 'Неизвестное действие' });
  } catch (e) {
    console.error('[booking-admin]', e.message);
    return json(500, { error: 'db_error' });
  }
};
