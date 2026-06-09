// Система промокодов CHECHIL. Хранится в Netlify Blobs (tg-promos/all).
// Промокод: { code, type:'percent'|'fixed', value, minOrder, scope:'all'|'kitchen'|'bar'|'item',
//             itemSku, firstOrderOnly, maxUses, usedCount, expiresAt, enabled }
const blobs = require('./blobs');
const STORE = 'tg-promos';
const KEY = 'all';

function norm(code) { return String(code || '').trim().toUpperCase(); }

async function all() {
  try { return (await blobs.store(STORE).get(KEY, { type: 'json' })) || { codes: {} }; }
  catch (e) { return { codes: {} }; }
}

async function saveAll(doc) {
  await blobs.store(STORE).setJSON(KEY, doc || { codes: {} });
}

// Сумма по «области действия» промокода
function scopeSubtotal(items, promo) {
  const scope = promo.scope || 'all';
  if (scope === 'kitchen') return items.filter((i) => String(i.sku).startsWith('k:')).reduce((s, i) => s + i.price * i.qty, 0);
  if (scope === 'bar') return items.filter((i) => String(i.sku).startsWith('b:')).reduce((s, i) => s + i.price * i.qty, 0);
  if (scope === 'item') return items.filter((i) => String(i.sku) === String(promo.itemSku)).reduce((s, i) => s + i.price * i.qty, 0);
  return items.reduce((s, i) => s + i.price * i.qty, 0);
}

// Проверка промокода. items: [{sku,price,qty}], subtotal — общая сумма корзины.
// ctx: { isFirstOrder } — для промокодов «только первый заказ».
function evaluate(promo, items, subtotal, ctx) {
  ctx = ctx || {};
  if (!promo) return { valid: false, reason: 'Промокод не найден' };
  if (promo.enabled === false) return { valid: false, reason: 'Промокод отключён' };
  if (promo.expiresAt && Date.now() > promo.expiresAt) return { valid: false, reason: 'Срок промокода истёк' };
  if (promo.maxUses > 0 && (promo.usedCount || 0) >= promo.maxUses) return { valid: false, reason: 'Лимит использований исчерпан' };
  if (promo.firstOrderOnly && ctx.isFirstOrder === false) return { valid: false, reason: 'Промокод только для первого заказа' };
  if (promo.minOrder > 0 && subtotal < promo.minOrder) return { valid: false, reason: `Минимальный заказ ${Number(promo.minOrder).toLocaleString('ru-RU')} ₸` };

  const sum = scopeSubtotal(items, promo);
  if (sum <= 0) {
    return { valid: false, reason: promo.scope === 'item' ? 'Добавьте акционный товар в корзину' : 'Промокод не применим к товарам в корзине' };
  }

  let discount = promo.type === 'fixed'
    ? Math.min(Math.round(promo.value), sum)
    : Math.floor(sum * Number(promo.value) / 100);
  discount = Math.max(0, Math.min(discount, subtotal));
  if (discount <= 0) return { valid: false, reason: 'Скидка не применима' };

  return {
    valid: true, code: promo.code, discount,
    type: promo.type, value: promo.value, scope: promo.scope || 'all', itemSku: promo.itemSku || null,
    label: promo.type === 'percent' ? `−${promo.value}%` : `−${Number(promo.value).toLocaleString('ru-RU')} ₸`,
  };
}

async function check(code, items, subtotal, ctx) {
  const doc = await all();
  return evaluate(doc.codes[norm(code)], items || [], subtotal || 0, ctx);
}

// Пометить использование (после успешной оплаты)
async function markUsed(code) {
  const c = norm(code);
  if (!c) return;
  const doc = await all();
  if (doc.codes[c]) { doc.codes[c].usedCount = (doc.codes[c].usedCount || 0) + 1; await saveAll(doc); }
}

// CRUD для админки
async function upsert(promo) {
  const doc = await all();
  const code = norm(promo.code);
  if (!code) throw new Error('Пустой код');
  const prev = doc.codes[code] || {};
  doc.codes[code] = {
    code,
    type: promo.type === 'fixed' ? 'fixed' : 'percent',
    value: Math.max(0, Number(promo.value) || 0),
    minOrder: Math.max(0, Number(promo.minOrder) || 0),
    scope: ['kitchen', 'bar', 'item'].includes(promo.scope) ? promo.scope : 'all',
    itemSku: promo.scope === 'item' ? String(promo.itemSku || '').trim() : '',
    firstOrderOnly: promo.firstOrderOnly === true,
    maxUses: Math.max(0, Number(promo.maxUses) || 0),
    usedCount: prev.usedCount || 0,
    expiresAt: promo.expiresAt ? Number(promo.expiresAt) : null,
    enabled: promo.enabled !== false,
  };
  await saveAll(doc);
  return doc.codes[code];
}

async function remove(code) {
  const doc = await all();
  delete doc.codes[norm(code)];
  await saveAll(doc);
}

module.exports = { all, check, evaluate, markUsed, upsert, remove, norm };
