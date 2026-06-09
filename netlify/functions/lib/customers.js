// База клиентов ресторана CHECHIL в Telegram.
// Хранится в Netlify Blobs (бесплатно), ключ = chatId.
// Используется для: история заказов, бонусы, статистика.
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

function ttlMs() {
  const days = bonus.cfg().ttlDays || 60; // баллы живут 2 месяца
  return days * 86400000;
}

// Партии активных (несгоревших) баллов
function activeLots(c) {
  const cutoff = Date.now() - ttlMs();
  return (c.bonusLots || []).filter((l) => l && l.amount > 0 && l.earnedAt >= cutoff);
}

// Пересчитать баланс по активным партиям (ленивое сгорание). Мутирует c.
function refreshBalance(c) {
  c.bonusLots = activeLots(c);
  c.bonusBalance = c.bonusLots.reduce((s, l) => s + l.amount, 0);
  // ближайшая дата сгорания
  const earliest = c.bonusLots.reduce((m, l) => (m === null || l.earnedAt < m ? l.earnedAt : m), null);
  c.bonusExpiresAt = earliest ? earliest + ttlMs() : null;
  return c;
}

function empty(chatId) {
  return {
    chatId: String(chatId),
    name: '',
    phone: '',
    address: '',
    birthday: '',             // дата рождения YYYY-MM-DD — для акции именинника
    phoneVerified: false,     // телефон подтверждён кодом
    phoneVerifiedAt: null,
    firstOrderAt: null,
    firstOrderId: null,
    firstPromoGiven: false,   // legacy: старый флаг акции первого заказа
    totalOrders: 0,
    totalSpent: 0,            // сумма РЕАЛЬНЫХ денег за всё время (для уровня кэшбэка)
    bonusBalance: 0,          // текущий баланс баллов (несгоревших)
    bonusEarned: 0,           // всего начислено
    bonusSpent: 0,            // всего потрачено
    bonusLots: [],            // партии: [{ amount, earnedAt }] — для сгорания через 2 мес
    bonusExpiresAt: null,     // когда сгорит ближайшая партия
    orderIds: [],             // последние 20 orderId
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

async function get(chatId) {
  try {
    const c = await blobs.store(STORE).get(String(chatId), { type: 'json' });
    if (!c) return null;
    refreshBalance(c); // ленивое сгорание при чтении (для показа баланса)
    return c;
  } catch (e) { return null; }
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
    if (partial.birthday) c.birthday = partial.birthday;
    if (partial.phoneVerified) { c.phoneVerified = true; c.phoneVerifiedAt = Date.now(); }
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
  if (order.customer?.birthday) c.birthday = order.customer.birthday;
  if (order.phoneVerified) { c.phoneVerified = true; if (!c.phoneVerifiedAt) c.phoneVerifiedAt = Date.now(); }

  // Не считаем повторно если заказ уже записан
  if (!c.orderIds.includes(orderId)) {
    const total = Math.round(order.total || 0);
    const realPaid0 = Math.max(0, total - Math.max(0, Math.round(order.pointsUsed || 0)));

    // Сгорание: оставляем только активные партии, баланс пересчитан
    refreshBalance(c);

    // Списание FIFO из самых старых партий (не больше баланса)
    let toSpend = Math.min(Math.max(0, Math.round(order.pointsUsed || 0)), c.bonusBalance);
    const spent = toSpend;
    c.bonusLots.sort((a, b) => a.earnedAt - b.earnedAt);
    for (const lot of c.bonusLots) {
      if (toSpend <= 0) break;
      const take = Math.min(lot.amount, toSpend);
      lot.amount -= take; toSpend -= take;
    }
    c.bonusLots = c.bonusLots.filter((l) => l.amount > 0);

    // Кэшбэк начисляется на стоимость товара (после промо и баллов, но БЕЗ наценки Kaspi Red)
    const realPaid = order.bonusBase != null ? Math.max(0, Math.round(order.bonusBase))
      : (order.amountToPay != null ? Math.max(0, Math.round(order.amountToPay)) : Math.max(0, total - spent));
    // Начисление по уровню кэшбэка ДО этого заказа, только на реальные деньги
    earned = bonus.accrue(realPaid, c.totalSpent);
    if (earned > 0) c.bonusLots.push({ amount: earned, earnedAt: Date.now() });

    c.totalOrders += 1;
    c.totalSpent += realPaid;            // уровень растёт только от реальных денег
    c.bonusSpent += spent;
    c.bonusEarned += earned;
    refreshBalance(c);                   // пересчитать баланс + дату сгорания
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

module.exports = { get, getByPhone, save, ensure, recordOrder, fmtDate, fmtSum, normPhone, empty };
