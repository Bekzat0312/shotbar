// Выдаёт токен ePay + объект платежа для страницы оплаты картой (/pay.html).
// Публичный: идентификатор заказа (8-симв. uuid) — одноразовый хэндл.
// GET/POST ?order=<orderId> → { ok, widgetJs, invoice } | { ok:false, reason }
const halyk = require('./lib/halyk');
const store = require('./lib/store');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  try {
    await settings.refresh();
    const orderId = String((event.queryStringParameters && event.queryStringParameters.order) || '').trim();
    if (!orderId) return json(400, { ok: false, reason: 'no_order' });
    if (!halyk.configured()) return json(200, { ok: false, reason: 'Оплата картой временно недоступна' });

    const order = await store.getOrder(orderId);
    if (!order) return json(404, { ok: false, reason: 'order_not_found' });
    if (order.status === 'paid' || order.status === 'sent_to_kitchen' || order.status === 'sent_to_kitchen_test') {
      return json(200, { ok: false, reason: 'Заказ уже оплачен' });
    }

    const amount = Math.round(order.amountToPay != null ? order.amountToPay : order.total);
    const token = await halyk.getToken({ invoiceId: order.id, amount });
    const invoice = halyk.buildInvoice({
      orderId: order.id, amount,
      description: `Заказ CHECHIL #${order.id}`,
      phone: order.customer && order.customer.phone,
      token,
    });
    return json(200, { ok: true, widgetJs: halyk.widgetJs(), invoice });
  } catch (e) {
    console.error('[halyk-token] error:', e.message);
    return json(200, { ok: false, reason: 'Не удалось подготовить оплату' });
  }
};
