// Общее завершение оплаченного заказа: пометить оплаченным (идемпотентно),
// уведомить клиента, записать в базу клиентов, отправить в r_keeper, продублировать
// на кухню. Используется и Kaspi (proverkacheka), и Halyk ePay вебхуками.
const rkeeper = require('./rkeeper');
const store = require('./store');
const tg = require('./tg');
const settings = require('./settings');
const customers = require('./customers');

// Возвращает { processed: true } или { already: true }.
async function markPaidAndFulfill(order) {
  if (order.status === 'paid' || order.status === 'sent_to_kitchen' || order.status === 'sent_to_kitchen_test') {
    return { already: true };
  }

  order.status = 'paid';
  order.paidAt = Date.now();
  await store.saveOrder(order);

  // Засчитываем использование промокода
  if (order.promoCode) {
    try { await require('./promo').markUsed(order.promoCode); } catch (e) {}
  }

  // ── 1. Уведомляем клиента об оплате ──────────────────────────────────────
  if (order.chatId) {
    await tg.sendMessage(order.chatId,
      `✅ Оплата заказа <b>#${tg.esc(order.id)}</b> получена!\nПередаём на кухню, скоро будет готово 🔥\n\n` +
      `↩️ Отменить заказ можно <b>в течение 5 минут</b> — просто напишите «отмена». Позже отмену оформляет администратор.`);
  }

  // ── 2. База клиентов ──────────────────────────────────────────────────────
  if (order.chatId) {
    await customers.recordOrder(order.chatId, order);
  }

  // ── 3. Отправляем в r_keeper ──────────────────────────────────────────────
  let kitchenNote = '';
  try {
    const r = await rkeeper.pushOrder(order);
    order.status = r.simulated ? 'sent_to_kitchen_test' : 'sent_to_kitchen';
    order.rkeeperId = r.rkeeperId;
    await store.saveOrder(order);
    kitchenNote = r.simulated
      ? `🧪 ТЕСТ: заказ #${order.id} имитирован (id ${r.rkeeperId}).`
      : `✅ Заказ #${order.id} → r_keeper${r.rkeeperId ? ` (${r.rkeeperId})` : ''}.`;
  } catch (e) {
    order.status = 'rkeeper_failed';
    await store.saveOrder(order);
    kitchenNote = `⚠️ Заказ #${order.id} ОПЛАЧЕН, но не ушёл в r_keeper (${e.message}). Заведите вручную!`;
  }

  // ── 4. Дублируем на кухню ────────────────────────────────────────────────
  const kitchenChat = settings.get('KITCHEN_CHAT_ID');
  if (kitchenChat) {
    const lines = [
      `🧾 ЗАКАЗ #${order.id}`,
      `👤 ${order.customer.name} · ${order.customer.phone}`,
      `📍 ${order.customer.address || '—'}`,
      order.customer.comment ? `💬 ${order.customer.comment}` : '',
      '',
      ...order.items.map((it) => `• ${it.name} × ${it.qty} = ${(it.price * it.qty).toLocaleString('ru-RU')} ₸`),
      `💰 Итого: ${order.total.toLocaleString('ru-RU')} ₸`,
      '',
      kitchenNote,
    ].filter(Boolean);
    await tg.sendMessage(kitchenChat, lines.join('\n'));
    // Запоминаем последний заказ → шеф может ответить просто «готов» без номера
    try { await store.setLastKitchenOrder(order.id); } catch (e) {}
  }

  // ── 5. Дублируем доп. получателям (настраивается в админке) ──────────────
  const extraIds = (settings.get('NOTIFY_PAID_CHAT_IDS') || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
  for (const chatId of extraIds) {
    try {
      const lines = [
        `📋 КОПИЯ ЗАКАЗА #${order.id}`,
        `👤 ${order.customer.name} · ${order.customer.phone}`,
        `📍 ${order.customer.address || '—'}`,
        order.customer.comment ? `💬 ${order.customer.comment}` : '',
        '',
        ...order.items.map((it) => `• ${it.name} × ${it.qty} = ${(it.price * it.qty).toLocaleString('ru-RU')} ₸`),
        `💰 Итого: ${order.total.toLocaleString('ru-RU')} ₸`,
      ].filter(Boolean);
      await tg.sendMessage(chatId, lines.join('\n'));
    } catch (e) { /* не блокируем основной флоу */ }
  }

  return { processed: true };
}

module.exports = { markPaidAndFulfill };
