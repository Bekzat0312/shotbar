// Система промокодов CHECHIL. Хранится в Netlify Blobs (tg-promos/all).
// Промокод: { code, type:'percent'|'fixed', value, minOrder,
//             scope:'all'|'kitchen'|'bar'|'item'|'category', itemSku, catId,
//             autoAddSku, autoAddQty, firstOrderOnly, maxUses, usedCount, expiresAt, enabled }
// scope 'category' — скидка на группу товаров (catId категории меню).
// autoAddSku — товар, который сам добавляется в корзину при применении кода.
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
  if (scope === 'category') return items.filter((i) => promo.catId != null && i.catId != null && String(i.catId) === String(promo.catId)).reduce((s, i) => s + i.price * i.qty, 0);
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
    return { valid: false, reason: (promo.scope === 'item' || promo.scope === 'category') ? 'Добавьте акционный товар в корзину' : 'Промокод не применим к товарам в корзине' };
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
  const promo = doc.codes[norm(code)];
  let enriched = (items || []).slice();
  let sub = subtotal || 0;
  let autoAdd = null;
  if (promo) {
    const menuLib = require('./menu');
    // Для scope=category добавляем catId позициям корзины
    if (promo.scope === 'category') {
      try {
        const cat = await menuLib.catalog();
        const bySku = new Map(cat.map((i) => [String(i.sku), i]));
        enriched = enriched.map((i) => (i.catId != null ? i : { ...i, catId: (bySku.get(String(i.sku)) || {}).catId }));
      } catch (e) {}
    }
    // Акционный товар, который добавляется автоматически при применении кода
    if (promo.autoAddSku) {
      try {
        const prod = await menuLib.findBySku(promo.autoAddSku);
        if (prod) {
          const qty = Math.max(1, promo.autoAddQty || 1);
          autoAdd = { sku: prod.sku, id: prod.id, source: prod.source, name: prod.name, price: prod.price, livePrice: prod.livePrice, qty };
          if (!enriched.some((i) => String(i.sku) === String(prod.sku))) {
            enriched.push({ sku: prod.sku, price: prod.price, qty, catId: prod.catId });
            sub += prod.price * qty;
          }
        }
      } catch (e) {}
    }
  }
  const r = evaluate(promo, enriched, sub, ctx);
  if (r.valid && autoAdd) r.autoAdd = autoAdd;
  return r;
}

// Атомарная проверка лимита + инкремент при создании заказа.
// Возвращает false если лимит уже исчерпан (гонка конкурентных запросов).
async function reserveUse(code) {
  const c = norm(code);
  if (!c) return true;
  const doc = await all();
  const promo = doc.codes[c];
  if (!promo) return true;
  if (promo.maxUses > 0 && (promo.usedCount || 0) >= promo.maxUses) return false;
  doc.codes[c].usedCount = (doc.codes[c].usedCount || 0) + 1;
  await saveAll(doc);
  return true;
}

// Оставлен для обратной совместимости; основная логика перенесена в reserveUse.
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
    scope: ['kitchen', 'bar', 'item', 'category'].includes(promo.scope) ? promo.scope : 'all',
    itemSku: promo.scope === 'item' ? String(promo.itemSku || '').trim() : '',
    catId: promo.scope === 'category' && promo.catId != null && promo.catId !== '' ? String(promo.catId) : null,
    autoAddSku: String(promo.autoAddSku || '').trim(),
    autoAddQty: Math.max(1, Number(promo.autoAddQty) || 1),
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

module.exports = { all, check, evaluate, reserveUse, markUsed, upsert, remove, norm };
