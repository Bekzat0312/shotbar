// Верификация телефона по одноразовому коду (OTP).
// Защищает акции (бесплатная пицца на первый заказ) от «левых» номеров.
// Каналы: telegram_gateway (gateway.telegram.org), test (код в ответе — только для проверки).
const crypto = require('crypto');
const blobs = require('./blobs');
const settings = require('./settings');
const STORE = 'tg-otp';

function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '7') d = '8' + d.slice(1);
  else if (d.length === 10) d = '8' + d;
  return d;
}
// Международный формат для Telegram Gateway: +7XXXXXXXXXX
function intlPhone(d) {
  d = normPhone(d);
  if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
  return '+' + d;
}

function enabled() { return String(settings.get('OTP_ENABLED') || 'off') === 'on'; }
function channel() { return String(settings.get('OTP_CHANNEL') || 'test'); }
// Без реального секрета в env подписанный токен бесполезен — фейлимся закрыто
// (как в lib/session.js), а не откатываемся на захардкоженную строку: иначе
// любой мог бы подделать токен «телефон подтверждён» и обойти OTP-защиту.
function secret() { return settings.get('TG_WEBHOOK_SECRET') || process.env.SESSION_SECRET || ''; }

// ── Подписанный токен «телефон подтверждён» (живёт 30 мин — на оформление) ──
function signToken(phoneDigits) {
  if (!secret()) return '';
  const payload = Buffer.from(phoneDigits + '|' + (Date.now() + 30 * 60000)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
  return payload + '.' + sig;
}
function verifyToken(token, phone) {
  if (!secret() || !token) return false;
  try {
    const d = normPhone(phone);
    const [payload, sig] = String(token).split('.');
    if (!payload || !sig) return false;
    const exp = crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
    if (sig.length !== exp.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(exp))) return false;
    const [ph, e] = Buffer.from(payload, 'base64url').toString().split('|');
    return ph === d && Date.now() < Number(e);
  } catch (e) { return false; }
}

// ── Провайдеры доставки ──
async function sendViaTelegramGateway(d, code) {
  const token = settings.get('TELEGRAM_GATEWAY_TOKEN');
  if (!token) return { ok: false, reason: 'TELEGRAM_GATEWAY_TOKEN не задан' };
  try {
    const res = await fetch('https://gatewayapi.telegram.org/sendVerificationMessage', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Bearer ' + token },
      body: JSON.stringify({ phone_number: intlPhone(d), code }),
    });
    const data = await res.json().catch(() => ({}));
    if (!data.ok) { console.error('[otp] tg-gateway:', JSON.stringify(data).slice(0, 200)); return { ok: false, reason: 'Не удалось отправить код' }; }
    return { ok: true, channel: 'telegram', requestId: data.result && data.result.request_id };
  } catch (e) { console.error('[otp] tg-gateway error:', e.message); return { ok: false, reason: 'Ошибка отправки кода' }; }
}

async function sendViaDirectGateway(d, code) {
  const token = settings.get('DIRECT_GATEWAY_TOKEN');
  if (!token) return { ok: false, reason: 'DIRECT_GATEWAY_TOKEN не задан' };
  const sender = settings.get('DIRECT_GATEWAY_SENDER') || 'Chechil';
  try {
    // API принимает массив; destination — только цифры, без '+'
    const destination = intlPhone(d).replace('+', '');
    const res = await fetch('https://direct.i-dgtl.ru/api/v1/message', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: 'Basic ' + token },
      body: JSON.stringify([{
        channelType: 'TELEGRAM_GATEWAY',
        senderName: sender,
        destination,
        content: code,
        ttl: 300,
      }]),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      console.error('[otp] direct-gateway HTTP', res.status, text.slice(0, 200));
      return { ok: false, reason: 'Не удалось отправить код (direct)' };
    }
    const data = await res.json().catch(() => ({}));
    return { ok: true, channel: 'telegram_direct', messageId: data.messageId || data.id };
  } catch (e) { console.error('[otp] direct-gateway error:', e.message); return { ok: false, reason: 'Ошибка отправки кода (direct)' }; }
}

async function sendViaNotiSend(d, code) {
  const apikey = settings.get('NOTISEND_API_KEY');
  if (!apikey) return { ok: false, reason: 'NOTISEND_API_KEY не задан' };
  const project = settings.get('NOTISEND_PROJECT') || 'chechil_oral';
  // NotiSend принимает номер без '+': 7XXXXXXXXXX
  const recipient = intlPhone(d).replace('+', '');
  try {
    const url = new URL('https://sms.notisend.ru/api/message/send');
    url.searchParams.set('project', project);
    url.searchParams.set('recipients', recipient);
    url.searchParams.set('message', code);
    url.searchParams.set('apikey', apikey);
    const res = await fetch(url.toString());
    const data = await res.json().catch(() => ({}));
    if (data.status !== 'success') {
      const detail = data.message || data.error || '';
      console.error('[otp] notisend:', JSON.stringify(data).slice(0, 200));
      return { ok: false, reason: 'NotiSend: ' + (detail || 'неизвестная ошибка') };
    }
    return { ok: true, channel: 'notisend', messageId: data.messages_id && data.messages_id[0] };
  } catch (e) {
    console.error('[otp] notisend error:', e.message);
    return { ok: false, reason: 'Ошибка отправки кода (NotiSend)' };
  }
}

// ── Создать и отправить код ──
async function sendCode(phone) {
  const d = normPhone(phone);
  if (d.length !== 11) return { ok: false, reason: 'Некорректный номер' };

  // Анти-спам: не чаще раза в 60 сек
  const prev = await blobs.store(STORE).get('code:' + d, { type: 'json' }).catch(() => null);
  if (prev && Date.now() - prev.sentAt < 60000) {
    return { ok: false, reason: 'Код уже отправлен, подождите минуту' };
  }

  const ch = channel();

  // На проде test-канал запрещён: он возвращает код прямо в браузер и полностью
  // обходит OTP. Требуем настроить реальный канал доставки (Telegram Gateway).
  if (ch === 'test' && process.env.CONTEXT === 'production') {
    return { ok: false, reason: 'OTP в тестовом режиме недоступен на проде — настройте Telegram Gateway' };
  }

  const code = String(crypto.randomInt(100000, 1000000)); // 6 цифр, криптостойкий ГСЧ
  const rec = { code, expiresAt: Date.now() + 5 * 60000, attempts: 0, sentAt: Date.now() };
  await blobs.store(STORE).setJSON('code:' + d, rec);

  if (ch === 'telegram_gateway') {
    const r = await sendViaTelegramGateway(d, code);
    if (r.ok) return r;
    // Автофоллбэк на direct.i-dgtl.ru если основной канал упал
    const fallback = await sendViaDirectGateway(d, code);
    if (fallback.ok) return fallback;
    return r; // возвращаем исходную ошибку gateway.telegram.org
  }

  if (ch === 'direct_gateway') {
    return sendViaDirectGateway(d, code);
  }

  if (ch === 'notisend') {
    return sendViaNotiSend(d, code);
  }

  // test-режим — код не отправляется, возвращаем для проверки на сайте
  return { ok: true, channel: 'test', devCode: code };
}

// ── Проверить код. Успех → токен подтверждения + помечаем клиента verified ──
async function verifyCode(phone, code) {
  const d = normPhone(phone);
  const rec = await blobs.store(STORE).get('code:' + d, { type: 'json' }).catch(() => null);
  if (!rec) return { ok: false, reason: 'Код не запрашивался или истёк' };
  if (Date.now() > rec.expiresAt) { await blobs.store(STORE).delete('code:' + d).catch(() => {}); return { ok: false, reason: 'Код истёк, запросите новый' }; }
  if (rec.attempts >= 5) return { ok: false, reason: 'Слишком много попыток, запросите новый код' };
  rec.attempts++;
  await blobs.store(STORE).setJSON('code:' + d, rec);
  if (String(code).trim() !== rec.code) return { ok: false, reason: 'Неверный код' };

  await blobs.store(STORE).delete('code:' + d).catch(() => {});
  await markVerified(d);
  return { ok: true, token: signToken(d) };
}

// Отметка «номер подтверждён» (живёт 60 дней) — чтобы вернувшийся клиент не вводил код заново
async function markVerified(phone) {
  const d = normPhone(phone);
  try { await blobs.store(STORE).setJSON('verified:' + d, { at: Date.now() }); } catch (e) {}
}
async function isVerified(phone) {
  const d = normPhone(phone);
  try { const v = await blobs.store(STORE).get('verified:' + d, { type: 'json' }); return !!(v && Date.now() - v.at < 60 * 86400000); }
  catch (e) { return false; }
}

module.exports = { enabled, channel, normPhone, sendCode, verifyCode, verifyToken, signToken, markVerified, isVerified };
