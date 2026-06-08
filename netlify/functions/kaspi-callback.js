// Вебхук Kaspi об оплате. При успехе — помечаем заказ оплаченным,
// отправляем в r_keeper и уведомляем клиента и кухню.
//
// URL колбэка укажите в настройках мерчанта Kaspi:
//   https://<ваш-сайт>/.netlify/functions/kaspi-callback
const kaspi = require('./lib/kaspi');
const rkeeper = require('./lib/rkeeper');
const store = require('./lib/store');
const tg = require('./lib/tg');
const settings = require('./lib/settings');

function ok(body) {
  return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body || { ok: true }) };
}

exports.handler = async (event) => {
  await settings.refresh();

  // Сырое тело нужно для проверки HMAC-подписи до парсинга.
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
  if (!parsed || !parsed.orderId) return ok({ ok: false, reason: 'no_order' });

  const order = await store.getOrder(parsed.orderId);
  if (!order) return ok({ ok: false, reason: 'order_not_found' });

  if (parsed.status !== 'paid') {
    if (parsed.status === 'failed') {
      order.status = 'payment_failed';
      await store.saveOrder(order);
      if (order.chatId) await tg.sendMessage(order.chatId, `Оплата заказа #${order.id} не прошла 😕 Попробуем ещё раз?`);
    }
    return ok({ ok: true, status: parsed.status });
  }

  if (order.status === 'paid' || order.status === 'sent_to_kitchen') {
    return ok({ ok: true, status: 'already_processed' });
  }

  order.status = 'paid';
  order.paidAt = Date.now();
  await store.saveOrder(order);

  // Уведомляем клиента сразу.
  if (order.chatId) {
    await tg.sendMessage(order.chatId, `✅ Оплата заказа #${order.id} получена! Передаём на кухню, скоро будет готово 🔥`);
  }

  // Отправляем в r_keeper.
  let kitchenNote = '';
  try {
    const r = await rkeeper.pushOrder(order);
    order.status = r.simulated ? 'sent_to_kitchen_test' : 'sent_to_kitchen';
    order.rkeeperId = r.rkeeperId;
    await store.saveOrder(order);
    kitchenNote = r.simulated
      ? `🧪 ТЕСТ: заказ #${order.id} имитирован (r_keeper НЕ вызывался, id ${r.rkeeperId}).`
      : `✅ Заказ #${order.id} ушёл в r_keeper${r.rkeeperId ? ` (id ${r.rkeeperId})` : ''}.`;
  } catch (e) {
    order.status = 'rkeeper_failed';
    await store.saveOrder(order);
    kitchenNote = `⚠️ Заказ #${order.id} ОПЛАЧЕН, но не ушёл в r_keeper (${e.message}). Заведите вручную!`;
  }

  // Дублируем кухне/менеджеру в Telegram (если задан чат).
  const kitchenChat = settings.get('KITCHEN_CHAT_ID');
  if (kitchenChat) {
    const lines = [
      `🧾 ОПЛАЧЕННЫЙ ЗАКАЗ #${order.id}`,
      `👤 ${order.customer.name} · ${order.customer.phone}`,
      `📍 ${order.customer.address || '-'}`,
      order.customer.comment ? `💬 ${order.customer.comment}` : '',
      '',
      ...order.items.map((it) => `• ${it.name} × ${it.qty} = ${(it.price * it.qty).toLocaleString('ru-RU')} ₸`),
      `💰 Итого: ${order.total.toLocaleString('ru-RU')} ₸`,
      '',
      kitchenNote,
    ].filter(Boolean);
    await tg.sendMessage(kitchenChat, lines.join('\n'));
  }

  return ok({ ok: true, status: 'processed' });
};
