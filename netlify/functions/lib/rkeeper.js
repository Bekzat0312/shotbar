// Адаптер r_keeper Delivery API (RK7 API).
// Док: https://docs.rkeeper.ru/delivery/rk7-api-27843424.html
// База: https://dlv.ucs.ru/api/v1/  ·  авторизация заголовком  sid: <ключ>
// Настройки из админки (settings): RKEEPER_SID, RKEEPER_OBJECT_ID, RKEEPER_API_URL,
//   RKEEPER_ITEM_MAP (JSON sku→id блюда), RKEEPER_PAY_TYPE, RKEEPER_ORDER_TYPE,
//   RKEEPER_CITY, RKEEPER_COUNTRY, RKEEPER_TZ_OFFSET, RKEEPER_DELIVERY_MIN.
const settings = require('./settings');

function base() {
  return String(settings.get('RKEEPER_API_URL') || 'https://dlv.ucs.ru/api/v1').replace(/\/+$/, '');
}

function configured() {
  return !!(settings.get('RKEEPER_SID') && settings.get('RKEEPER_OBJECT_ID'));
}

function itemMap() {
  try { return JSON.parse(settings.get('RKEEPER_ITEM_MAP') || '{}'); }
  catch (e) { return {}; }
}

// delivery_time в формате YYYY-MM-DDTHH:mm:ss по локальному времени ресторана.
function deliveryTime() {
  const offset = parseFloat(settings.get('RKEEPER_TZ_OFFSET') || '5');
  const plus = settings.getInt('RKEEPER_DELIVERY_MIN') || 60;
  const d = new Date(Date.now() + offset * 3600000 + plus * 60000);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}T${p(d.getUTCHours())}:${p(d.getUTCMinutes())}:${p(d.getUTCSeconds())}`;
}

async function call(method, path, body) {
  const opts = { method, headers: { sid: settings.get('RKEEPER_SID') } };
  if (body !== undefined) {
    opts.headers['content-type'] = 'application/json';
    opts.body = JSON.stringify(body);
  }
  const res = await fetch(`${base()}${path}`, opts);
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, http: res.status, data };
}

// Справочник блюд точки — для построения RKEEPER_ITEM_MAP.
async function fetchDishes(objectid) {
  const oid = objectid || settings.get('RKEEPER_OBJECT_ID');
  const { data } = await call('GET', `/dishes?objectid=${encodeURIComponent(oid)}&lang=ru`);
  return data;
}

// Тестовый режим: заказ не отправляется в r_keeper, а имитируется как успешный.
function isTest() {
  const v = String(settings.get('RKEEPER_TEST_MODE') || '').toLowerCase();
  return ['1', 'on', 'true', 'yes', 'test', 'тест', 'да'].includes(v);
}

// order: { id, items:[{sku,name,qty,price}], customer:{name,phone,address,comment}, total }
// Возвращает { rkeeperId, raw } либо бросает ошибку.
async function pushOrder(order) {
  const testMode = isTest();
  if (!testMode && !configured()) {
    const err = new Error('RKEEPER_NOT_CONFIGURED');
    err.code = 'RKEEPER_NOT_CONFIGURED';
    throw err;
  }

  const map = itemMap();
  const unmapped = order.items.filter((it) => !map[it.sku]).map((it) => it.name);
  if (!testMode && unmapped.length) {
    // Частичный заказ в кассе опасен — лучше упасть, тогда сработает ручной фоллбэк.
    throw new Error(`нет кода r_keeper для: ${unmapped.join(', ')}`);
  }

  const orderLines = order.items.map((it) => ({
    id: map[it.sku] ? Number(map[it.sku]) : it.sku, // в тесте можно без карты
    type: 'd',                  // блюдо
    qnt: it.qty * 1000,         // r_keeper: количество в тысячах
    items: [],
  }));

  const c = order.customer || {};
  const payNote = 'ОПЛАЧЕНО ОНЛАЙН (Kaspi)';
  const body = {
    objectid: Number(settings.get('RKEEPER_OBJECT_ID')),
    delivery_time: deliveryTime(),
    order_type: settings.getInt('RKEEPER_ORDER_TYPE'),
    pay_type: settings.getInt('RKEEPER_PAY_TYPE'),
    comment: [payNote, `#${order.id}`, c.comment].filter(Boolean).join(' · '),
    client: {
      phone: (c.phone || '').replace(/\D/g, ''),
      ln: c.name || 'Клиент',     // ФИО/фамилия — обязательное поле
    },
    address: {
      country: settings.get('RKEEPER_COUNTRY') || 'Казахстан',
      city: settings.get('RKEEPER_CITY') || 'Уральск',
      street: c.address || '',    // адрес у нас свободной строкой
      house: '',
      building: '',
      entry: '',
      floor: '',
      apartments: '',
    },
    order: orderLines,
  };

  // 🧪 Тестовый режим — реальный r_keeper не вызывается, имитируем успех.
  if (testMode) {
    console.log('[rkeeper] TEST MODE — заказ НЕ отправлен в кассу:', JSON.stringify(body));
    return { rkeeperId: `TEST-${order.id}`, simulated: true, raw: { test: true, body } };
  }

  const { ok, http, data } = await call('POST', '/savedeliveryorder', body);
  const status = data && data.status;
  if (!ok || (status && String(status).toLowerCase() !== 'ok')) {
    const errs = data && data.errors ? JSON.stringify(data.errors) : `HTTP ${http}`;
    console.error('[rkeeper] savedeliveryorder error:', errs);
    throw new Error(`RKEEPER ${errs}`);
  }

  const d = data.data || {};
  return { rkeeperId: d.visit_id || d.visit_guid || null, raw: data };
}

// Статус заказа: GET /Order?objectId=&visitId=
async function getOrderStatus(visitId) {
  const { data } = await call('GET', `/Order?objectId=${encodeURIComponent(settings.get('RKEEPER_OBJECT_ID'))}&visitId=${encodeURIComponent(visitId)}`);
  return data;
}

module.exports = { configured, pushOrder, fetchDishes, getOrderStatus, itemMap, deliveryTime };
