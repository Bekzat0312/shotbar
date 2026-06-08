// База клиентов ресторана CHECHIL в Telegram.
// Хранится в Netlify Blobs (бесплатно), ключ = chatId.
// Используется для: история заказов, акция первого заказа (пицца), статистика.
const blobs = require('./blobs');
const STORE = 'tg-customers';

function empty(chatId) {
  return {
    chatId: String(chatId),
    name: '',
    phone: '',
    firstOrderAt: null,
    firstOrderId: null,
    firstPromoGiven: false,   // пицца на первый заказ — выдали?
    totalOrders: 0,
    totalSpent: 0,
    orderIds: [],             // последние 20 orderId
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

async function get(chatId) {
  try { return await blobs.store(STORE).get(String(chatId), { type: 'json' }) || null; }
  catch (e) { return null; }
}

async function save(profile) {
  profile.updatedAt = Date.now();
  try { await blobs.store(STORE).setJSON(String(profile.chatId), profile); }
  catch (e) { console.error('[customers] save error:', e.message); }
}

// Создать профиль если нет, обновить поля если переданы.
async function ensure(chatId, partial) {
  let c = await get(chatId);
  if (!c) c = empty(chatId);
  if (partial) {
    if (partial.name) c.name = partial.name;
    if (partial.phone) c.phone = partial.phone;
  }
  await save(c);
  return c;
}

// Записать завершённый (оплаченный) заказ в профиль клиента.
// Возвращает { isFirst, customer }.
async function recordOrder(chatId, order) {
  let c = await get(chatId);
  if (!c) c = empty(chatId);

  const isFirst = c.totalOrders === 0;
  const orderId = order.id || order.orderId;

  // Обновляем контакты если пришли новые
  if (order.customer?.name) c.name = order.customer.name;
  if (order.customer?.phone) c.phone = order.customer.phone;

  // Не считаем повторно если заказ уже записан
  if (!c.orderIds.includes(orderId)) {
    c.totalOrders += 1;
    c.totalSpent += Math.round(order.total || 0);
    c.orderIds.push(orderId);
    if (c.orderIds.length > 20) c.orderIds = c.orderIds.slice(-20);
  }
  if (isFirst && !c.firstOrderAt) {
    c.firstOrderAt = Date.now();
    c.firstOrderId = orderId;
  }
  await save(c);
  return { isFirst, customer: c };
}

// Форматирование даты для истории
function fmtDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// Форматирование суммы
function fmtSum(n) {
  return Number(n || 0).toLocaleString('ru-RU') + ' ₸';
}

module.exports = { get, save, ensure, recordOrder, fmtDate, fmtSum };
