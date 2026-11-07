// Регистрация вебхука Telegram кнопкой из админки. Только при действующей сессии.
// Берёт токен и секрет из настроек, ставит вебхук на текущий домен.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin, getSiteUrl } = require('./lib/session');
const crypto = require('crypto');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });

  await settings.refresh(true);
  const token = settings.get('TG_BOT_TOKEN');
  if (!token) return json(400, { error: 'Сначала укажите TG_BOT_TOKEN в настройках бота' });

  // Генерируем секрет при первой регистрации — он нужен для fail-close в tg-webhook
  let secret = settings.get('TG_WEBHOOK_SECRET');
  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
    await settings.save({ TG_WEBHOOK_SECRET: secret });
  }

  const site = getSiteUrl(event).replace(/\/+$/, '');
  const url = `${site}/.netlify/functions/tg-webhook`;

  const body = {
    url,
    allowed_updates: ['message', 'edited_message', 'callback_query'],
    drop_pending_updates: true,
    secret_token: secret,
  };

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (!data.ok) return json(400, { error: data.description || 'Telegram отклонил вебхук', url });
    // Отдельный бот броней — свой вебхук, команды броней приходят ему
    const bTok = settings.get('BOOKING_TG_TOKEN');
    let bookingBot = null;
    if (bTok) {
      const br = await fetch(`https://api.telegram.org/bot${bTok}/setWebhook`, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url: `${site}/.netlify/functions/booking-tg-webhook`, allowed_updates: ['message', 'edited_message'], drop_pending_updates: true, secret_token: secret }),
      }).then((r) => r.json()).catch(() => ({}));
      bookingBot = br.ok ? 'ok' : (br.description || 'ошибка');
      if (br.ok) {
        const wi = await fetch(`https://api.telegram.org/bot${bTok}/getWebhookInfo`).then((r) => r.json()).catch(() => ({}));
        const r = wi.result || {};
        bookingBot = `ok · ${r.url || 'нет url'}` + (r.last_error_message ? ` · ошибка Telegram: ${r.last_error_message}` : '') + ` · ждёт: ${r.pending_update_count || 0}`;
      }
    }
    // Меню команд по нажатию «/» (в меню Telegram допустима только латиница)
    const commands = [
      { command: 'bookings', description: 'Список броней на дату: /bookings 15.11' },
      { command: 'book', description: 'Занять стол: /book 12 15.11 19:00 Иван 8700...' },
      { command: 'unbook', description: 'Снять бронь: /unbook 12 15.11 19:00' },
    ];
    for (const tk of [token, bTok].filter(Boolean)) {
      for (const scope of [{ type: 'default' }, { type: 'all_group_chats' }, { type: 'all_chat_administrators' }]) {
        await fetch(`https://api.telegram.org/bot${tk}/setMyCommands`, {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ commands, scope }),
        }).catch(() => {});
      }
    }
    return json(200, { ok: true, url, description: data.description, bookingBot });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
