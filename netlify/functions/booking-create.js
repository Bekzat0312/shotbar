// POST {date, tableId, name, phone, birthday, eventId, fbp, fbc, url}
// Атомарно держит стол 2 минуты, выставляет счёт в Kaspi, возвращает id брони для опроса статуса.
const bookings = require('./lib/bookings');
const kaspi = require('./lib/kaspi');
const capi = require('./lib/capi');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false });
  await settings.refresh();
  let b = {};
  try { b = JSON.parse(event.body || '{}'); } catch (e) {}

  const name = String(b.name || '').trim().slice(0, 60);
  const phone = kaspi.normalizePhone(b.phone);
  const birthday = String(b.birthday || '');
  const time = String(b.time || '');
  const src = String(b.src || '').replace(/[^\w.\-\/]/g, '').slice(0, 60);
  const bdayGuest = ['yes', 'no', 'quiz'].includes(b.bdayGuest) ? b.bdayGuest : '';
  const guests = Math.round(Number(b.guests)) || 0;
  const t = bookings.tableById(b.tableId);
  const bd = Date.parse(birthday);
  if (!bookings.validDate(b.date) || !t) return json(400, { ok: false, reason: 'bad_request' });
  if (bookings.isClosed(b.date)) return json(400, { ok: false, reason: 'closed', message: 'На эту дату бронирование закрыто' });
  if (name.length < 2) return json(400, { ok: false, reason: 'bad_name', message: 'Укажите имя' });
  if (!/^8\d{10}$/.test(phone)) return json(400, { ok: false, reason: 'bad_phone', message: 'Введите номер Kaspi в формате 8 7XX XXX XX XX' });
  const age = (Date.now() - bd) / 31557600000;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || isNaN(bd) || age < 10 || age > 100) return json(400, { ok: false, reason: 'bad_birthday', message: 'Укажите дату рождения' });
  if (guests < 1 || guests > 50) return json(400, { ok: false, reason: 'bad_guests', message: 'Укажите, сколько человек придёт' });
  if (!bookings.validTime(time)) return json(400, { ok: false, reason: 'bad_time', message: 'Выберите время: 12:00, 14:00, 16:00, 18:00 или 20:00' });
  const test = settings.get('BOOKING_TEST') === 'on';
  if (!test && !kaspi.configured()) return json(503, { ok: false, reason: 'pay_unavailable', message: 'Оплата временно недоступна' });

  const h = event.headers || {};
  const amount = bookings.depositFor(t.type, t);
  const id = bookings.newId();
  try {
    await bookings.sweep(b.date); // освободить просроченные удержания перед проверкой
    const got = await bookings.claim({
      id, date: b.date, tableId: t.id, name, phone, birthday, amount,
      ip: capi.clientIp(h), ua: h['user-agent'] || '', fbp: b.fbp || '', fbc: b.fbc || '',
      time, src, bdayGuest, guests, eventId: String(b.eventId || ''), url: String(b.url || '').slice(0, 500),
    });
    if (!got) return json(409, { ok: false, reason: 'taken', message: 'На это время стол уже занят. Выберите другое время или стол.' });

    if (test) { // тестовый режим из админки: без оплаты
      const pb = await bookings.markPaidTest(id);
      await bookings.afterPaid(pb);
      return json(200, { ok: true, id, amount, test: true, expiresAt: Date.now() + bookings.holdSeconds() * 1000 });
    }

    let pay;
    try {
      pay = await kaspi.createPayment({ orderId: id, amount, phone, description: `Бронь ${t.label} на ${b.date} · CHECHIL` });
      if (!pay.paymentId) throw new Error('no paymentId');
    } catch (e) {
      await bookings.setStatus(id, 'failed'); // стол снова свободен
      console.error('[booking-create] invoice', e.message);
      return json(502, { ok: false, reason: 'invoice_failed', message: 'Не удалось выставить счёт Kaspi. Проверьте номер и попробуйте снова.' });
    }
    await bookings.attachPayment(id, pay.paymentId);

    capi.send({ eventName: 'InitiateCheckout', eventId: String(b.eventId || 'ic_' + id), url: b.url,
      user: { phone, name, birthday, ip: capi.clientIp(h), ua: h['user-agent'], fbp: b.fbp, fbc: b.fbc },
      custom: { value: amount, currency: 'KZT', content_name: 'table_booking' } }).catch((e) => console.error('[capi]', e.message));

    return json(200, { ok: true, id, amount, expiresAt: Date.now() + bookings.holdSeconds() * 1000 });
  } catch (e) {
    console.error('[booking-create]', e.message);
    return json(500, { ok: false, reason: 'server_error', message: 'Ошибка сервера, попробуйте ещё раз.' });
  }
};
