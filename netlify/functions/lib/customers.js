// База клиентов ресторана CHECHIL в Telegram.
// Хранится в Netlify Blobs (бесплатно), ключ = chatId.
// Используется для: история заказов, акция первого заказа (пицца), статистика.
const blobs = require('./blobs');
const bonus = require('./bonus');
const STORE = 'tg-customers';
const PHONE_INDEX = 'tg-customers-byphone'; // phone(digits) → chatId

function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '7') d = '8' + d.slice(1);
  else if (d.length === 10) d = '8' + d;
  return d;
}

function empty(chatId) {
  return {
    chatId: String(chatId),
    name: '',
    phone: '',
    address: '',
    firstOrderAt: null,
    firstOrderId: null,
    firstPromoGiven: false,   // пицца на первый заказ — выдали?
    totalOrders: 0,
    totalSpent: 0,            // сумма РЕАЛЬНЫХ денег за всё время (для уровня кэшбэка)
    bonusBalance: 0,          // текущий баланс баллов
    bonusEarned: 0,           // всего начислено
    bonusSpent: 0,            // всего потрачено
    orderIds: [],             // последние 20 orderId
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

async function get(chatId) {
  try { return await blobs.store(STORE).get(String(chatId), { type: 'json' }) || null; }
  catch (e) { return null; }
}

// Найти профиль по номеру телефона (для автозаполнения корзины на сайте).
async function getByPhone(phone) {
  const d = normPhone(phone);
  if (!d) return null;
  try {
    const chatId = await blobs.store(PHONE_INDEX).get(d, { type: 'text' });
    if (!chatId) return null;
    return await get(chatId);
  } catch (e) { return null; }
}

async function save(profile) {
  profile.updatedAt = Date.now();
  try {
    await blobs.store(STORE).setJSON(String(profile.chatId), profile);
    // Индекс по телефону
    const d = normPhone(profile.phone);
    if (d) await blobs.store(PHONE_INDEX).set(d, String(profile.chatId));
  } catch (e) { console.error('[customers] save error:', e.message); }
}

// Создать профиль если нет, обновить поля если переданы.
async function ensure(chatId, partial) {
  let c = await get(chatId);
  if (!c) c = empty(chatId);
  if (partial) {
    if (partial.name) c.name = partial.name;
    if (partial.phone) c.phone = partial.phone;
    if (partial.address) c.address = partial.address;
  }
  await save(c);
  return c;
}

// Записать завершённый (оплаченный) заказ в профиль клиента + бонусы.
// order.pointsUsed — сколько баллов списано (опц.).
// Бонусы начисляются на РЕАЛЬНЫЕ деньги: realPaid = total − pointsUsed.
// Возвращает { isFirst, customer, earned }.
async function recordOrder(chatId, order) {
  let c = await get(chatId);
  if (!c) c = empty(chatId);

  const isFirst = c.totalOrders === 0;
  const orderId = order.id || order.orderId;
  let earned = 0;

  // Обновляем контакты если пришли новые
  if (order.customer?.name) c.name = order.customer.name;
  if (order.customer?.phone) c.phone = order.customer.phone;
  if (order.customer?.address) c.address = order.customer.address;

  // Не считаем повторно если заказ уже записан
  if (!c.orderIds.includes(orderId)) {
    const total = Math.round(order.total || 0);
    const pointsUsed = Math.max(0, Math.round(order.pointsUsed || 0));
    const realPaid = Math.max(0, total - pointsUsed);

    // Начисление считаем по уровню кэшбэка ДО этого заказа
    earned = bonus.accrue(realPaid, c.totalSpent);

    c.totalOrders += 1;
    c.totalSpent += realPaid;            // уровень растёт только от реальных денег
    c.bonusSpent += pointsUsed;
    c.bonusEarned += earned;
    c.bonusBalance = Math.max(0, (c.bonusBalance || 0) - pointsUsed + earned);
    c.orderIds.push(orderId);
    if (c.orderIds.length > 20) c.orderIds = c.orderIds.slice(-20);
  }
  if (isFirst && !c.firstOrderAt) {
    c.firstOrderAt = Date.now();
    c.firstOrderId = orderId;
  }
  await save(c);
  return { isFirst, customer: c, earned };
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
