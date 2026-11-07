// Вебхук отдельного бота броней (BOOKING_TG_TOKEN): команды /бронь /снять /брони и фразы «бот, …»
// в чатах персонала. Основной бот заказов обрабатывает те же команды в своём tg-webhook.
const settings = require('./lib/settings');
const tg = require('./lib/tg');

exports.handler = async (event) => {
  await settings.refresh();
  const secret = settings.get('TG_WEBHOOK_SECRET');
  if (!secret) return { statusCode: 403, body: 'webhook secret not configured' };
  if ((event.headers || {})['x-telegram-bot-api-secret-token'] !== secret) return { statusCode: 401, body: 'unauthorized' };
  const tok = settings.get('BOOKING_TG_TOKEN');
  if (!tok) return { statusCode: 200, body: 'ok' };

  let update;
  try { update = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 200, body: 'ok' }; }
  const msg = update.message || update.edited_message;
  if (!msg || !msg.chat || !msg.text) return { statusCode: 200, body: 'ok' };
  const chatId = msg.chat.id;

  const staff = [settings.get('BOOKING_CHAT_ID'), settings.get('ADMIN_CHAT_ID'), settings.get('KITCHEN_CHAT_ID')]
    .concat(String(settings.get('BOOKING_CHAT_IDS') || '').split(/[\s,;]+/)).filter(Boolean).map(String);
  if (!staff.includes(String(chatId)) || settings.get('BOOKING_TG_COMMANDS') === 'off') return { statusCode: 200, body: 'ok' };

  try {
    let reply = await require('./lib/tgBooking').handle(msg.text);
    if (!reply) reply = await require('./lib/bookingAi').handle(msg.text, { replyToBot: !!(msg.reply_to_message && msg.reply_to_message.from && msg.reply_to_message.from.is_bot) });
    if (reply) await tg.sendMessage(chatId, reply, {}, tok);
  } catch (e) { console.error('[booking-tg-webhook]', e.message); }
  return { statusCode: 200, body: 'ok' };
};
