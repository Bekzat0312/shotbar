// GET ?id= → статус брони. Заодно страхует вебхук: проверяет Kaspi и отменяет счёт по истечении 2 минут.
const bookings = require('./lib/bookings');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  const id = String((event.queryStringParameters || {}).id || '');
  if (!/^[0-9a-f]{24}$/.test(id)) return json(400, { ok: false });
  await settings.refresh();
  try {
    let b = await bookings.getById(id);
    if (!b) return json(404, { ok: false });
    b = await bookings.resolve(b);
    const t = bookings.tableById(b.table_id) || {};
    const out = b.status === 'paid' ? 'paid' : b.status === 'pending' ? 'pending' : 'released';
    return json(200, { ok: true, status: out, secondsLeft: Math.max(0, Math.ceil((Number(b.hold_expires_at) - Date.now()) / 1000)),
      date: b.date, time: b.time || '', table: t.label, amount: Number(b.amount), purchaseEventId: 'purchase_' + b.id });
  } catch (e) {
    console.error('[booking-status]', e.message);
    return json(500, { ok: false });
  }
};
