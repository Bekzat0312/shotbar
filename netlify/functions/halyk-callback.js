// Вебхук Halyk ePay (postLink). Помечает заказ оплаченным и завершает его.
// Безопасность: телу postLink НЕ доверяем — статус перепроверяем у ePay по invoiceId.
const halyk = require('./lib/halyk');
const store = require('./lib/store');
const settings = require('./lib/settings');
const fulfill = require('./lib/fulfill');
const tg = require('./lib/tg');

function ok(body) {
  return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || { ok: true }) };
}

exports.handler = async (event) => {
  await settings.refresh();

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}
  const params = event.queryStringParameters || {};
  const invoiceId = String(body.invoiceId || body.invoiceID || params.invoiceID || params.invoiceId || '').trim();
  if (!invoiceId) return ok({ ok: false, reason: 'no_invoice' });

  const order = await store.getOrder(invoiceId);
  if (!order) return ok({ ok: false, reason: 'order_not_found' });

  // Перепроверяем оплату на стороне ePay (защита от поддельного вызова postLink).
  const amount = Math.round(order.amountToPay != null ? order.amountToPay : order.total);
  const status = await halyk.checkStatus({ invoiceId, amount });

  if (status !== 'paid') {
    if (status === 'failed') {
      order.status = 'payment_failed';
      await store.saveOrder(order);
      if (order.chatId) await tg.sendMessage(order.chatId, `Оплата заказа #${order.id} картой не прошла 😕 Попробуем ещё раз?`);
    }
    return ok({ ok: true, status });
  }

  const r = await fulfill.markPaidAndFulfill(order);
  return ok({ ok: true, status: r.already ? 'already_processed' : 'processed' });
};
