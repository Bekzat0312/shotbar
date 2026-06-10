// База клиентов ресторана CHECHIL в Telegram.
// Хранится в Netlify Blobs (бесплатно), ключ = chatId.
// Используется для: история заказов, бонусы, статистика.
const blobs = require('./blobs');
const bonus = require('./bonus');
const STORE = 'tg-customers';
const PHONE_INDEX = 'tg-customers-byphone'; // phone(digits) → chatId
const INDEX = 'tg-customers-index';         // сводный «срез» всех клиентов в одном блобе
const INDEX_KEY = 'all';                    // ключ внутри стора INDEX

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
    // Сводный индекс (для списка/статистики без чтения тысяч блобов)
    await indexPut(profile);
  } catch (e) { console.error('[customers] save error:', e.message); }
}

// ── Сводный индекс клиентов ──────────────────────────────────────────────
// Чтобы при 1000+ клиентов не читать каждый блоб по отдельности (медленно и
// упирается в лимит времени функции), держим один блоб со «срезом» всех
// клиентов. Обновляется при каждом save/remove; при пустом индексе —
// собирается заново из всех профилей (разовая миграция существующей базы).
function summarize(c) {
  return {
    chatId: String(c.chatId),
    name: c.name || '',
    phone: c.phone || '',
    address: c.address || '',
    birthday: c.birthday || '',
    totalOrders: c.totalOrders || 0,
    totalSpent: c.totalSpent || 0,
    bonusBalance: c.bonusBalance || 0,
    createdAt: c.createdAt || null,
  };
}

async function readIndex() {
  try { return (await blobs.store(INDEX).get(INDEX_KEY, { type: 'json' })) || {}; }
  catch (e) { return {}; }
}

async function writeIndex(idx) {
  try { await blobs.store(INDEX).setJSON(INDEX_KEY, idx); }
  catch (e) { console.error('[customers] index write error:', e.message); }
}

async function indexPut(c) {
  const idx = await readIndex();
  idx[String(c.chatId)] = summarize(c);
  await writeIndex(idx);
}

async function indexRemove(chatId) {
  const idx = await readIndex();
  if (idx[String(chatId)]) { delete idx[String(chatId)]; await writeIndex(idx); }
}

// Полная пересборка индекса из всех профилей. Тяжёлая операция —
// вызывается один раз, когда индекс пуст (после деплоя на готовой базе).
async function rebuildIndex() {
  const idx = {};
  try {
    const listing = await blobs.store(STORE).list();
    const keys = (listing.blobs || []).map((b) => b.key);
    const BATCH = 50;
    for (let i = 0; i < keys.length; i += BATCH) {
      const chunk = keys.slice(i, i + BATCH);
      const profs = await Promise.all(chunk.map((k) => get(k).catch(() => null)));
      for (const c of profs) if (c) idx[String(c.chatId)] = summarize(c);
    }
    await writeIndex(idx);
  } catch (e) { console.error('[customers] rebuild error:', e.message); }
  return idx;
}

// Прочитать индекс, при пустоте — собрать из профилей (ленивая миграция).
async function listIndex() {
  let idx = await readIndex();
  if (!idx || Object.keys(idx).length === 0) idx = await rebuildIndex();
  return idx;
}

// Полностью удалить клиента: профиль + индекс по телефону.
// Возвращает phone удалённого клиента (или '') — пригодится для очистки связанных данных.
async function remove(chatId) {
  let phone = '';
  try {
    const c = await blobs.store(STORE).get(String(chatId), { type: 'json' });
    if (c) phone = c.phone || '';
  } catch (e) {}
  try { await blobs.store(STORE).delete(String(chatId)); } catch (e) {}
  // Чистим индекс телефон→chatId, только если он указывает на ЭТОТ chatId.
  const d = normPhone(phone);
  if (d) {
    try {
      const idx = await blobs.store(PHONE_INDEX).get(d, { type: 'text' });
      if (String(idx) === String(chatId)) await blobs.store(PHONE_INDEX).delete(d);
    } catch (e) {}
  }
  // Убираем из сводного индекса
  try { await indexRemove(chatId); } catch (e) {}
  return phone;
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

module.exports = { get, getByPhone, save, ensure, recordOrder, remove, fmtDate, fmtSum, normPhone, empty, readIndex, rebuildIndex, listIndex };
