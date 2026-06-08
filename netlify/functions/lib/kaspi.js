// Адаптер оплаты Kaspi Pay через ApiPay (https://apipay.kz/kaspi-api).
// API: https://bpapi.bazarbay.site/api/v1 — авторизация заголовком X-API-Key.
// Настройки из админки (settings):
//   KASPI_API_KEY        — ключ X-API-Key (обязательно)
//   KASPI_API_URL        — база API
//   KASPI_WEBHOOK_SECRET — секрет для проверки подписи webhook (HMAC-SHA256)
//   KASPI_PAYMENT_MODE   — 'phone' (push-счёт по номеру, TTL 24ч) или 'qr' (ссылка/QR)
const crypto = require('crypto');
const settings = require('./settings');

function base() {
  return String(settings.get('KASPI_API_URL') || 'https://bpapi.bazarbay.site/api/v1').replace(/\/+$/, '');
}

function configured() {
  return !!settings.get('KASPI_API_KEY');
}

function headers() {
  return {
    'content-type': 'application/json',
    'X-API-Key': settings.get('KASPI_API_KEY'),
  };
}

// Kaspi/ApiPay принимает 8XXXXXXXXXX; нормализуем +7/7/8 и мусор.
function normalizePhone(phone) {
  let d = String(phone || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '7') d = '8' + d.slice(1);
  else if (d.length === 10) d = '8' + d;
  return d;
}

// Статусы ApiPay → наши: 'paid' | 'pending' | 'failed'
function mapStatus(s) {
  s = String(s || '').toLowerCase();
  if (s === 'paid') return 'paid';
  if (['cancelled', 'canceled', 'expired', 'error'].includes(s)) return 'failed';
  return 'pending'; // pending, processing, refunded, partially_refunded
}

// Создать счёт. Возвращает { paymentId, status, url, qr, raw } либо бросает ошибку.
async function createPayment({ orderId, amount, description, phone }) {
  if (!configured()) {
    const err = new Error('KASPI_NOT_CONFIGURED');
    err.code = 'KASPI_NOT_CONFIGURED';
    throw err;
  }

  const mode = String(settings.get('KASPI_PAYMENT_MODE') || 'phone').toLowerCase();
  // Тестовая имитация оплаты (sandbox ApiPay): счёт сразу станет paid.
  const simulate = String(settings.get('KASPI_SIMULATE') || '').trim();
  // Если аккаунт ApiPay требует каталог — шлём одну универсальную позицию
  // с переопределённой ценой = сумме заказа (id позиции из настроек).
  const catalogId = String(settings.get('KASPI_CATALOG_ITEM_ID') || '').trim();
  // Поля суммы: либо amount, либо cart_items (нельзя оба).
  const amountFields = catalogId
    ? { cart_items: [{ catalog_item_id: Number(catalogId), count: 1, price: amount }] }
    : { amount };

  if (mode === 'qr') {
    const payload = { description, external_order_id: String(orderId), ...amountFields };
    if (simulate) payload.simulate = simulate;
    const res = await fetch(`${base()}/invoices/qr`, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const detail = (data && (data.message || data.error || JSON.stringify(data))) || '';
      console.error('[kaspi] qr error:', res.status, JSON.stringify(data).slice(0, 400));
      throw new Error(`KASPI_${res.status}: ${String(detail).slice(0, 250)}`);
    }
    return {
      paymentId: data.id,
      status: mapStatus(data.status),
      url: data.qr_token_url || null,
      qr: data.qr_image_url || null,
      raw: data,
    };
  }

  // mode === 'phone' — счёт-пуш в приложение Kaspi по номеру (TTL 24ч).
  const payload = {
    phone_number: normalizePhone(phone),
    description,
    external_order_id: String(orderId),
    ...amountFields,
  };
  if (simulate) payload.simulate = simulate;
  const res = await fetch(`${base()}/invoices`, {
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
    paymentId: data.id,
    status: mapStatus(data.status),
    url: null, // push-счёт без ссылки — клиент подтверждает в приложении Kaspi
    qr: null,
    raw: data,
  };
}

// Проверить статус оплаты по id счёта. Возвращает 'paid' | 'pending' | 'failed'.
async function checkStatus(paymentId) {
  if (!configured()) return 'pending';
  try {
    const res = await fetch(`${base()}/invoices/${encodeURIComponent(paymentId)}`, { headers: headers() });
    const data = await res.json().catch(() => ({}));
    return mapStatus(data.status);
  } catch (e) {
    return 'pending';
  }
}

// Проверка подписи webhook: заголовок X-Webhook-Signature = 'sha256=<hex>',
// HMAC-SHA256 от сырого тела с секретом KASPI_WEBHOOK_SECRET.
function verifySignature(rawBody, signatureHeader) {
  const secret = settings.get('KASPI_WEBHOOK_SECRET');
  if (!secret) return true; // секрет не задан — пропускаем (но лучше задать)
  if (!signatureHeader) return false;
  const expected = 'sha256=' + crypto.createHmac('sha256', secret).update(rawBody, 'utf8').digest('hex');
  try {
    return crypto.timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(expected));
  } catch (e) {
    return false;
  }
}

// Разобрать тело webhook ApiPay. Возвращает { orderId, paymentId, status, kaspiId } | null.
function parseCallback(body) {
  if (!body || !body.invoice) return null;
  const inv = body.invoice;
  return {
    orderId: inv.external_order_id || null,
    paymentId: inv.id || null,
    kaspiId: inv.kaspi_invoice_id || null,
    status: mapStatus(inv.status),
  };
}

module.exports = { configured, createPayment, checkStatus, verifySignature, parseCallback, normalizePhone, mapStatus };
