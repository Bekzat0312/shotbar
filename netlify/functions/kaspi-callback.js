// Вебхук Kaspi об оплате. При успехе — помечаем заказ оплаченным,
// отправляем в r_keeper, уведомляем клиента и кухню,
// записываем в базу клиентов и проверяем акцию первого заказа.
const kaspi = require('./lib/kaspi');
const store = require('./lib/store');
const tg = require('./lib/tg');
const settings = require('./lib/settings');
const fulfill = require('./lib/fulfill');

function ok(body) {
  return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || { ok: true }) };
}

exports.handler = async (event) => {
  await settings.refresh();

  const raw = event.isBase64Encoded
    ? Buffer.from(event.body || '', 'base64').toString('utf8')
    : (event.body || '');

  const sig = (event.headers || {})['x-webhook-signature'];
  if (!kaspi.verifySignature(raw, sig)) {
    console.warn('[kaspi-callback] неверная подпись webhook');
    return { statusCode: 401, body: 'invalid signature' };
  }

  let body;
  try { body = JSON.parse(raw || '{}'); } catch (e) { body = {}; }

  const parsed = kaspi.parseCallback(body);
  if (!parsed || !parsed.paymentId) return ok({ ok: false, reason: 'no_payment' });

  // proverkacheka присылает только id платежа → ищем заказ по индексу paymentId→order.
  const order = await store.getOrderByPayment(parsed.paymentId);
  if (!order) return ok({ ok: false, reason: 'order_not_found' });

  if (parsed.status !== 'paid') {
    if (parsed.status === 'failed') {
      order.status = 'payment_failed';
      await store.saveOrder(order);
      if (order.chatId) await tg.sendMessage(order.chatId, `Оплата заказа #${order.id} не прошла 😕 Попробуем ещё раз?`);
    }
    return ok({ ok: true, status: parsed.status });
  }

  const r = await fulfill.markPaidAndFulfill(order);
  return ok({ ok: true, status: r.already ? 'already_processed' : 'processed' });
};
