// Передача корзины с сайта (delivery.html) в Telegram-бота.
// Публичная: сайт шлёт состав корзины и (опц.) данные клиента, получает ссылку
// вида https://t.me/<bot>?start=h_<token>. Бот по токену подхватывает заказ.
const crypto = require('crypto');
const menu = require('./lib/menu');
const store = require('./lib/store');
const settings = require('./lib/settings');

function json(code, body) {
  return {
    statusCode: code,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify(body),
  };
}

// Номер уже есть в базе клиентов? (ordered/added ранее → подтверждать заново не нужно)
async function customerKnown(phone) {
  try { return !!(await require('./lib/customers').getByPhone(phone)); }
  catch (e) { return false; }
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });

  try {
    await settings.refresh();

    const botUsername = String(settings.get('BOT_USERNAME') || '').replace(/^@/, '');
    if (!botUsername) return json(400, { error: 'BOT_USERNAME не задан в настройках бота' });

    let payload;
    try { payload = JSON.parse(event.body || '{}'); }
    catch (e) { return json(400, { error: 'Некорректный JSON' }); }

    const items = Array.isArray(payload.items) ? payload.items : [];
    if (!items.length) return json(400, { error: 'Пустая корзина' });

    // Сверяем позиции с актуальным меню (цены/названия берём с сервера, не с клиента).
    const cart = [];
    for (const it of items) {
      const found = await menu.findBySku(String(it.sku || ''));
      const qty = Math.max(1, parseInt(it.qty, 10) || 1);
      // цена с учётом акций (счастливые часы / скидки); при промокоде пересчитается в create_payment
      if (found) cart.push({ sku: found.sku, name: found.name, price: found.livePrice != null ? found.livePrice : found.price, qty });
    }
    if (!cart.length) return json(400, { error: 'Позиции не найдены в меню' });

    const c = payload.customer || {};
    const bday = String(c.birthday || '').slice(0, 10);
    const customer = {
      name: (c.name || '').toString().slice(0, 100),
      phone: (c.phone || '').toString().slice(0, 30),
      address: (c.address || '').toString().slice(0, 300),
      comment: (c.comment || '').toString().slice(0, 300),
      birthday: /^\d{4}-\d{2}-\d{2}$/.test(bday) ? bday : '',
    };

    // Подтверждение телефона: если OTP включён — пропускаем, если выполнено ЛЮБОЕ:
    //  1) валидный свежий токен из текущей сессии,
    //  2) номер уже подтверждался ранее (отметка живёт 60 дней),
    //  3) номер уже есть в базе клиентов («если номер в базе есть — подтверждать не нужно»).
    // Раньше принимался только токен (п.1) — поэтому вернувшийся клиент, которому
    // сайт показывал «✅ подтверждён», на оформлении получал «номер не подтверждён».
    const otp = require('./lib/otp');
    let phoneVerified = false;
    if (otp.enabled()) {
      phoneVerified =
        otp.verifyToken(payload.otpToken || '', customer.phone) ||
        (await otp.isVerified(customer.phone)) ||
        (await customerKnown(customer.phone));
      if (!phoneVerified) return json(400, { error: 'Подтвердите номер телефона кодом', needOtp: true });
    }

    const pointsUsed = Math.max(0, Math.floor(Number(payload.pointsUsed) || 0));
    const promoCode = String(payload.promoCode || '').trim().toUpperCase().slice(0, 40) || null;
    const promoDiscount = Math.max(0, Math.floor(Number(payload.promoDiscount) || 0));
    const promoAutoAddSku = String(payload.promoAutoAddSku || '').trim() || null;
    const pm = String(payload.paymentMethod || 'gold').toLowerCase();
    const paymentMethod = ['gold', 'red', 'card'].includes(pm) ? pm : 'gold';
    const token = crypto.randomBytes(5).toString('hex');
    await store.saveHandoff(token, { cart, customer, pointsUsed, promoCode, promoDiscount, promoAutoAddSku, paymentMethod, phoneVerified, createdAt: Date.now() });

    return json(200, { ok: true, url: `https://t.me/${botUsername}?start=h_${token}` });
  } catch (e) {
    console.error('[cart-handoff] error:', e);
    return json(500, { error: e.message || 'Внутренняя ошибка' });
  }
};
