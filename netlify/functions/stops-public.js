// Публичный эндпоинт стоп-листа для сайта (delivery.html).
// Возвращает массив sku-позиций, которые сейчас на стопе (кухня блокирует на сайте).
const store = require('./lib/store');
const settings = require('./lib/settings');

exports.handler = async () => {
  try {
    await settings.refresh();
    const stops = await store.getStops();
    const today = new Date().toISOString().slice(0, 10);
    const active = !stops.date || stops.date === today;
    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'public, max-age=30' },
      body: JSON.stringify({
        items: active ? Object.keys(stops.items || {}) : [],
        notes: active ? (stops.notes || '') : '',
        updatedAt: stops.updatedAt || null,
      }),
    };
  } catch (e) {
    // Если Blobs недоступен — возвращаем пустой стоп-лист, сайт работает нормально
    return {
      statusCode: 200,
      headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
      body: JSON.stringify({ items: [], notes: '' }),
    };
  }
};
