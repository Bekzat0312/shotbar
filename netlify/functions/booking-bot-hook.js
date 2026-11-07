// Админ: подключить вебхук и меню команд отдельного бота броней (BOOKING_TG_TOKEN). POST, сессия админа.
const crypto = require('crypto');
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin, getSiteUrl } = require('./lib/session');
const settings = require('./lib/settings');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false });
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  await settings.refresh(true);
  const tok = settings.get('BOOKING_TG_TOKEN');
  if (!tok) return json(400, { error: 'Сначала сохраните токен бота броней' });
  let secret = settings.get('TG_WEBHOOK_SECRET');
  if (!secret) { secret = crypto.randomBytes(32).toString('hex'); await settings.save({ TG_WEBHOOK_SECRET: secret }); }
  const url = `${getSiteUrl(event).replace(/\/+$/, '')}/.netlify/functions/booking-tg-webhook`;
  const api = (m, body) => fetch(`https://api.telegram.org/bot${tok}/${m}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).then((r) => r.json()).catch(() => ({}));
  const r = await api('setWebhook', { url, allowed_updates: ['message', 'edited_message'], drop_pending_updates: true, secret_token: secret });
  if (!r.ok) return json(400, { error: r.description || 'Telegram отклонил вебхук' });
  const commands = [
    { command: 'bookings', description: 'Список броней на дату: /bookings 15.11' },
    { command: 'book', description: 'Занять стол: /book 12 15.11 19:00 Иван 8700...' },
    { command: 'unbook', description: 'Снять бронь: /unbook 12 15.11 19:00' },
  ];
  for (const scope of [{ type: 'default' }, { type: 'all_group_chats' }, { type: 'all_chat_administrators' }]) await api('setMyCommands', { commands, scope });
  const wi = (await fetch(`https://api.telegram.org/bot${tok}/getWebhookInfo`).then((x) => x.json()).catch(() => ({}))).result || {};
  return json(200, { ok: true, url: wi.url || url, error: wi.last_error_message || '' });
};
