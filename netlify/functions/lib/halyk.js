// Адаптер Halyk ePay (epayment.kz) — оплата картой Visa/MC и аварийный канал,
// когда Kaspi (proverkacheka) не сработал. FreedomPay полностью убран.
// Док: https://epayment.kz/docs/cryptogram-payment
//
// Поток (card / fallback): создаём ссылку на нашу страницу оплаты /pay.html?order=<id>,
// которая через виджет ePay (payment-api.js) открывает форму ввода карты. Токен и
// объект платежа страница берёт у функции halyk-token.js (OAuth client_credentials).
//
// Настройки (админка → «Бот», блок «Halyk ePay»):
//   HALYK_ENABLED        — on|off (второй способ оплаты + авария)
//   HALYK_TEST           — on|off (тестовые vs боевые эндпоинты)
//   HALYK_CLIENT_ID      — ClientID (секрет)
//   HALYK_CLIENT_SECRET  — ClientSecret (секрет)
//   HALYK_TERMINAL_ID    — UUID терминала
const settings = require('./settings');

function enabled() { return String(settings.get('HALYK_ENABLED') || 'off') === 'on'; }
function testMode() { return String(settings.get('HALYK_TEST') || 'on') === 'on'; }

function configured() {
  return enabled() && !!(settings.get('HALYK_CLIENT_ID') && settings.get('HALYK_CLIENT_SECRET') && settings.get('HALYK_TERMINAL_ID'));
}

// Эндпоинты: тест vs прод
function oauthBase() { return testMode() ? 'https://test-epay-oauth.epayment.kz' : 'https://epay-oauth.homebank.kz'; }
function apiBase() { return testMode() ? 'https://test-epay-api.epayment.kz' : 'https://epay-api.homebank.kz'; }
function widgetJs() { return testMode() ? 'https://test-epay.homebank.kz/payform/payment-api.js' : 'https://epay.homebank.kz/payform/payment-api.js'; }

const SCOPE = 'webapi usermanagement email_send verification statement statistics payment';

// База сайта (для postLink/ссылки на страницу оплаты) — берём origin из MENU_LINK.
function siteOrigin() {
  try { return new URL(String(settings.get('MENU_LINK') || 'https://chechil-uralsk.ru')).origin; }
  catch (e) { return 'https://chechil-uralsk.ru'; }
}

// OAuth client_credentials → access_token. amount/invoiceId привязывают токен к платежу.
async function getToken({ invoiceId, amount, currency = 'KZT' }) {
  if (!configured()) { const e = new Error('HALYK_NOT_CONFIGURED'); e.code = 'HALYK_NOT_CONFIGURED'; throw e; }
  const form = new URLSearchParams({
    grant_type: 'client_credentials',
    scope: SCOPE,
    client_id: settings.get('HALYK_CLIENT_ID'),
    client_secret: settings.get('HALYK_CLIENT_SECRET'),
    invoiceID: String(invoiceId),
    amount: String(Math.round(amount)),
    currency,
    terminal: settings.get('HALYK_TERMINAL_ID'),
  });
  const res = await fetch(`${oauthBase()}/oauth2/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(`HALYK_OAUTH_${res.status}: ${String(data.error_description || data.error || JSON.stringify(data)).slice(0, 200)}`);
  }
  return data.access_token;
}

// Статусы ePay → наши
function mapStatus(s) {
  s = String(s || '').toUpperCase();
  if (['CHARGE', 'AUTH', 'PAID', 'SUCCESS'].includes(s)) return 'paid';
  if (['CANCEL', 'REJECT', 'REJECTED', 'FAILED'].includes(s)) return 'failed';
  return 'pending';
}

// Перепроверка статуса платежа на стороне ePay (не доверяем телу postLink).
async function checkStatus({ invoiceId, amount }) {
  if (!configured()) return 'pending';
  try {
    const token = await getToken({ invoiceId, amount: amount || 0 });
    const res = await fetch(`${apiBase()}/check-status/payment/transaction/${encodeURIComponent(invoiceId)}`, {
      headers: { authorization: 'Bearer ' + token },
    });
    const data = await res.json().catch(() => ({}));
    const st = (data.transaction && (data.transaction.statusName || data.transaction.status)) || data.status;
    return mapStatus(st);
  } catch (e) { return 'pending'; }
}

// Объект для виджета ePay (halyk.pay(invoice)) на странице оплаты.
function buildInvoice({ orderId, amount, description, phone, email, token, currency = 'KZT' }) {
  const origin = siteOrigin();
  return {
    invoiceId: String(orderId),
    backLink: `${origin}/delivery`,
    failureBackLink: `${origin}/delivery`,
    postLink: `${origin}/.netlify/functions/halyk-callback`,        // серверное уведомление об оплате
    failurePostLink: `${origin}/.netlify/functions/halyk-callback`,
    language: 'rus',
    description: description || `Заказ CHECHIL #${orderId}`,
    accountId: (phone || '').replace(/\D/g, ''),
    terminal: settings.get('HALYK_TERMINAL_ID'),
    amount: Math.round(amount),
    currency,
    phone: (phone || '').replace(/\D/g, ''),
    email: email || '',
    auth: token,                  // access_token из getToken
  };
}

// Прямой charge по криптограмме (если форма карты на нашей стороне). Возвращает ответ ePay.
async function cryptopay({ token, amount, currency = 'KZT', name, cryptogram, invoiceId, description, phone, email, postLink }) {
  const body = {
    amount: Math.round(amount), currency, name, cryptogram,
    invoiceId: String(invoiceId), description: description || `Заказ CHECHIL #${invoiceId}`,
    accountId: (phone || '').replace(/\D/g, ''), email: email || '', phone: (phone || '').replace(/\D/g, ''),
    postLink: postLink || `${siteOrigin()}/.netlify/functions/halyk-callback`,
    failurePostLink: postLink || `${siteOrigin()}/.netlify/functions/halyk-callback`,
  };
  const res = await fetch(`${apiBase()}/payment/cryptopay`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HALYK_PAY_${res.status}: ${String(data.message || JSON.stringify(data)).slice(0, 200)}`);
  return data;
}

// Для маршрутизатора оплат (tools.js): возвращает { paymentId, url } — ссылку на
// страницу оплаты картой. Реальную форму открывает виджет ePay на /pay.html.
async function createPayment({ orderId, amount, description, phone }) {
  if (!configured()) { const e = new Error('HALYK_NOT_CONFIGURED'); e.code = 'HALYK_NOT_CONFIGURED'; throw e; }
  // Токен проверяем заранее, чтобы при неверных ключах сразу упасть в фоллбэк.
  await getToken({ invoiceId: orderId, amount });
  const url = `${siteOrigin()}/pay.html?order=${encodeURIComponent(orderId)}`;
  return { paymentId: String(orderId), url };
}

module.exports = { enabled, configured, testMode, oauthBase, apiBase, widgetJs, getToken, buildInvoice, cryptopay, createPayment, checkStatus, mapStatus, siteOrigin };
