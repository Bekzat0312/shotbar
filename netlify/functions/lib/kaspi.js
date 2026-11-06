// Адаптер оплаты Kaspi Pay через pay.proverkacheka.kz (основной провайдер).
// ApiPay полностью убран. Док: https://pay.proverkacheka.kz/docs/
//
// Поток: создаём счёт → клиенту в приложение Kaspi прилетает push (отдельной
// ссылки нет, клиент подтверждает в Kaspi.kz). Оплата подтверждается вебхуком.
//
// Настройки (админка → вкладка «Бот», блок «Kaspi (proverkacheka.kz)»):
//   PROVERKACHEKA_API_URL      — база API (по умолч. https://pay.proverkacheka.kz/api)
//   PROVERKACHEKA_API_KEY      — ключ X-API-Key (секрет, обязателен)
//   PROVERKACHEKA_WEBHOOK_SECRET — секрет для проверки подписи вебхука (HMAC-SHA256)
const crypto = require('crypto');
const settings = require('./settings');

function base() {
  return String(settings.get('PROVERKACHEKA_API_URL') || 'https://pay.proverkacheka.kz/api').replace(/\/+$/, '');
}

function configured() {
  return !!settings.get('PROVERKACHEKA_API_KEY');
}

function headers() {
  return {
    'content-type': 'application/json',
    'X-API-Key': settings.get('PROVERKACHEKA_API_KEY'),
  };
}

// proverkacheka принимает 87XXXXXXXXX / 77XXXXXXXXX; нормализуем +7/7/8 и мусор.
function normalizePhone(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '7') d = '8' + d.slice(1);
  else if (d.length === 10) d = '8' + d;
  return d;
}

// Статусы proverkacheka → наши: 'paid' | 'pending' | 'failed'
function mapStatus(s) {
  s = String(s || '').toLowerCase();
  if (s === 'processed') return 'paid';
  if (['remotepaymentrejected', 'remotepaymentcanceled', 'remotepaymentexpired', 'rejected', 'canceled', 'cancelled', 'expired', 'error', 'failed'].includes(s)) return 'failed';
  return 'pending'; // RemotePaymentCreated, Refunded, PartiallyRefunded
}

// Создать счёт. Возвращает { paymentId, status, url, qr, raw } либо бросает ошибку.
// Заказ уходит одной позицией с ценой = сумме (proverkacheka считает amount по items).
async function createPayment({ orderId, amount, description, phone }) {
  if (!configured()) {
    const err = new Error('KASPI_NOT_CONFIGURED');
    err.code = 'KASPI_NOT_CONFIGURED';
    throw err;
  }

  const payload = {
    phoneNumber: normalizePhone(phone),
    comment: description || `Заказ CHECHIL #${orderId}`,
    items: [{ name: description || `Заказ CHECHIL #${orderId}`, price: Math.round(amount), count: 1 }],
  };

  const res = await fetch(`${base()}/v1/invoice/create`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = (data && (data.message || data.error || JSON.stringify(data))) || '';
    console.error('[kaspi] invoice error:', res.status, JSON.stringify(data).slice(0, 400));
    throw new Error(`KASPI_${res.status}: ${String(detail).slice(0, 250)}`);
  }
  return {
    paymentId: data.paymentId || data.id,
    status: mapStatus(data.status),
    url: null, // push-счёт без ссылки — клиент подтверждает в приложении Kaspi
    qr: null,
    raw: data,
  };
}

// Отменить неоплаченный счёт. true — ТОЛЬКО если Kaspi вернул 200 (счёт точно не будет оплачен).
// Любая другая ситуация (клиент уже платит/оплатил, сеть) → false, статус локально не меняем.
async function cancelPayment(paymentId) {
  if (!configured()) return false;
  try {
    const res = await fetch(`${base()}/v1/invoice/${encodeURIComponent(paymentId)}/cancel`, { method: 'POST', headers: headers() });
    if (!res.ok) return false;
    const data = await res.json().catch(() => ({}));
    return data.cancelled === true;
  } catch (e) {
    return false;
  }
}

// Проверить статус оплаты по id счёта. Возвращает 'paid' | 'pending' | 'failed'.
async function checkStatus(paymentId) {
  if (!configured()) return 'pending';
  try {
    const res = await fetch(`${base()}/v1/invoice/${encodeURIComponent(paymentId)}`, { headers: headers() });
    const data = await res.json().catch(() => ({}));
    return mapStatus(data.status);
  } catch (e) {
    return 'pending';
  }
}

// Проверка подписи вебхука: заголовок X-Webhook-Signature = 'sha256=<hex>',
// HMAC-SHA256 от сырого тела с секретом PROVERKACHEKA_WEBHOOK_SECRET.
function verifySignature(rawBody, signatureHeader) {
  const secret = settings.get('PROVERKACHEKA_WEBHOOK_SECRET');
  if (!secret) return false;
  if (!signatureHeader) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(expected));
  } catch (e) {
    return false;
  }
}

// Разобрать тело вебхука proverkacheka (плоское). Поле order id вебхук НЕ присылает —
// заказ ищем по paymentId (store.getOrderByPayment). Возвращает { paymentId, status, clientMobile } | null.
function parseCallback(body) {
  if (!body || !(body.paymentId || body.id)) return null;
  return {
    paymentId: body.paymentId || body.id,
    status: mapStatus(body.status),
    clientMobile: body.clientMobile || null,
    event: body.event || null,
  };
}

module.exports = { configured, createPayment, cancelPayment, checkStatus, verifySignature, parseCallback, normalizePhone, mapStatus };
