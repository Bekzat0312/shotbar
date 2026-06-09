// Публичная проверка промокода для корзины на сайте.
// POST { code, items:[{sku,qty}] } → { valid, discount, label, reason }
const menu = require('./lib/menu');
const promo = require('./lib/promo');
const settings = require('./lib/settings');
const customers = require('./lib/customers');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  try {
    await settings.refresh();
    let payload; try { payload = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { valid: false, reason: 'bad json' }); }
    const code = String(payload.code || '').trim();
    if (!code) return json(200, { valid: false, reason: 'Введите промокод' });

    // Цены берём с сервера (меню), не доверяем клиенту
    const items = [];
    for (const it of (payload.items || [])) {
      const found = await menu.findBySku(String(it.sku || ''));
      const qty = Math.max(1, parseInt(it.qty, 10) || 1);
      if (found) items.push({ sku: found.sku, price: found.price, qty });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    let ctx = {};
    const phone = payload.customer && payload.customer.phone;
    if (phone) {
      const prof = await customers.getByPhone(phone);
      ctx.isFirstOrder = !prof || Number(prof.totalOrders || 0) === 0;
    }
    const r = await promo.check(code, items, subtotal, ctx);
    return json(200, r);
  } catch (e) {
    return json(200, { valid: false, reason: 'Сервис недоступен' });
  }
};
