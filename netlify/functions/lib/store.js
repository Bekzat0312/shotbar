// Хранилище состояния бота поверх Netlify Blobs.
// Netlify Blobs доступны функциям автоматически на задеплоенном сайте.
// Локально (netlify dev) тоже работают. Никаких внешних сервисов не нужно.
const blobs = require('./blobs');

function store(name) {
  return blobs.store(name);
}

async function getJSON(name, key, fallback = null) {
  try {
    const v = await store(name).get(key, { type: 'json' });
    return v == null ? fallback : v;
  } catch (e) {
    console.error(`[store] get ${name}/${key}:`, e.message);
    return fallback;
  }
}

async function setJSON(name, key, value) {
  await store(name).setJSON(key, value);
}

async function del(name, key) {
  try { await store(name).delete(key); } catch (e) {}
}

// ---- Диалоговое состояние (история сообщений + корзина + контакты) ----
const CONV = 'tg-conversations';

function emptyConversation() {
  return {
    role: null,            // 'customer' | 'chef' — определяется по sender id
    messages: [],          // история для LLM (роли user/assistant/tool)
    cart: [],              // [{ sku, name, price, qty }]
    customer: {},          // { name, phone, address, comment }
    updatedAt: Date.now(),
  };
}

async function getConversation(chatId) {
  return (await getJSON(CONV, String(chatId))) || emptyConversation();
}

async function saveConversation(chatId, conv) {
  conv.updatedAt = Date.now();
  // Не даём истории расти бесконечно — держим последние ~40 ходов.
  if (conv.messages.length > 40) conv.messages = conv.messages.slice(-40);
  // После обрезки нельзя начинать с 'tool' (оно должно следовать за assistant
  // с tool_calls) — иначе LLM API вернёт ошибку. Срезаем такие хвосты в начале.
  while (conv.messages.length && conv.messages[0].role === 'tool') conv.messages.shift();
  await setJSON(CONV, String(chatId), conv);
}

async function resetConversation(chatId) {
  await del(CONV, String(chatId));
}

// ---- Стоп-лист смены (что нельзя заказать) ----
const STOPS = 'tg-stops';
const STOP_KEY = 'current';

// { date: 'YYYY-MM-DD', items: { 'k:12': 'причина/заметка', ... }, notes: 'свободный текст', updatedBy, updatedAt }
async function getStops() {
  const s = await getJSON(STOPS, STOP_KEY);
  return s || { date: null, items: {}, notes: '', updatedBy: null, updatedAt: null };
}

async function saveStops(s) {
  s.updatedAt = Date.now();
  await setJSON(STOPS, STOP_KEY, s);
}

// ---- Заказы ----
const ORDERS = 'tg-orders';

async function getOrder(id) { return getJSON(ORDERS, String(id)); }
async function saveOrder(order) {
  await setJSON(ORDERS, String(order.id), order);
  // Индекс paymentId → orderId: вебхук proverkacheka/Halyk присылает только id платежа.
  if (order.paymentId) { try { await setJSON(PAY_INDEX, String(order.paymentId), { orderId: String(order.id) }); } catch (e) {} }
}

// Найти заказ по id платежа (для вебхука оплаты).
const PAY_INDEX = 'tg-payments';
async function getOrderByPayment(paymentId) {
  const ref = await getJSON(PAY_INDEX, String(paymentId));
  return ref && ref.orderId ? getOrder(ref.orderId) : null;
}

// ---- Хэндовер корзины с сайта (кнопка «Заказать в боте») ----
// { cart:[{sku,name,price,qty}], customer:{name,phone,address,comment}, createdAt }
const HANDOFF = 'tg-handoff';

async function getHandoff(token) { return getJSON(HANDOFF, String(token)); }
async function saveHandoff(token, data) { await setJSON(HANDOFF, String(token), data); }
async function delHandoff(token) { await del(HANDOFF, String(token)); }

// ---- Последний заказ, отправленный на кухню (для «готов» без reply) ----
const KITCHEN_STATE = 'tg-kitchen';
const KITCHEN_LAST_KEY = 'last_order';

async function getLastKitchenOrder() {
  return getJSON(KITCHEN_STATE, KITCHEN_LAST_KEY);
}

async function setLastKitchenOrder(orderId) {
  await setJSON(KITCHEN_STATE, KITCHEN_LAST_KEY, { orderId: String(orderId), setAt: Date.now() });
}

module.exports = {
  getConversation, saveConversation, resetConversation,
  getStops, saveStops,
  getOrder, saveOrder, getOrderByPayment,
  getHandoff, saveHandoff, delHandoff,
  getLastKitchenOrder, setLastKitchenOrder,
};
