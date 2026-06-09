// Адаптер FreedomPay (оплата картой / запасной канал).
// Заготовка: пока нет ключей — configured() = false, createPayment бросает понятную ошибку.
// Когда будут ключи (FREEDOMPAY_MERCHANT_ID + FREEDOMPAY_SECRET_KEY) и доки — допишем init_payment.
const crypto = require('crypto');
const settings = require('./settings');

function enabled() { return String(settings.get('FREEDOMPAY_ENABLED') || 'off') === 'on'; }

function configured() {
  return enabled() && !!(settings.get('FREEDOMPAY_MERCHANT_ID') && settings.get('FREEDOMPAY_SECRET_KEY'));
}

function base() {
  return String(settings.get('FREEDOMPAY_API_URL') || 'https://api.freedompay.kz').replace(/\/+$/, '');
}

// PayBox/FreedomPay подпись: md5(script;sorted_params;secret)
function sign(scriptName, params, secret) {
  const keys = Object.keys(params).filter((k) => k !== 'pg_sig').sort();
  const arr = [scriptName, ...keys.map((k) => params[k]), secret];
  return crypto.createHash('md5').update(arr.join(';')).digest('hex');
}

// Создать платёж. Возвращает { paymentId, url } либо бросает ошибку.
async function createPayment({ orderId, amount, description, phone }) {
  if (!configured()) {
    const err = new Error('FREEDOMPAY_NOT_CONFIGURED');
    err.code = 'FREEDOMPAY_NOT_CONFIGURED';
    throw err;
  }

  const merchant = settings.get('FREEDOMPAY_MERCHANT_ID');
  const secret = settings.get('FREEDOMPAY_SECRET_KEY');
  const scriptName = 'init_payment.php';
  const params = {
    pg_merchant_id: merchant,
    pg_order_id: String(orderId),
    pg_amount: String(amount),
    pg_currency: 'KZT',
    pg_description: description || `Заказ CHECHIL #${orderId}`,
    pg_salt: crypto.randomBytes(8).toString('hex'),
    pg_user_phone: (phone || '').replace(/\D/g, ''),
    pg_testing_mode: String(settings.get('FREEDOMPAY_TEST') === 'on' ? 1 : 0),
  };
  params.pg_sig = sign(scriptName, params, secret);

  const body = new URLSearchParams(params).toString();
  const res = await fetch(`${base()}/${scriptName}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body,
  });
  const text = await res.text();
  // Ответ — XML. Достаём pg_redirect_url и pg_payment_id простым парсингом.
  const url = (text.match(/<pg_redirect_url>(.*?)<\/pg_redirect_url>/) || [])[1];
  const pid = (text.match(/<pg_payment_id>(.*?)<\/pg_payment_id>/) || [])[1];
  const status = (text.match(/<pg_status>(.*?)<\/pg_status>/) || [])[1];
  if (status !== 'ok' || !url) {
    const errMsg = (text.match(/<pg_error_description>(.*?)<\/pg_error_description>/) || [])[1] || 'unknown';
    throw new Error(`FREEDOMPAY: ${errMsg}`);
  }
  return { paymentId: pid, url };
}

module.exports = { enabled, configured, createPayment, sign };
