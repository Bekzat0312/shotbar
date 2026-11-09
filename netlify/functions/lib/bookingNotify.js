// Уведомления о бронях в Telegram. Настраивается во вкладке админки «Бот броней».
// Бот: BOOKING_TG_TOKEN (если пусто — основной TG_BOT_TOKEN).
// Получатели: BOOKING_CHAT_ID (или ADMIN_CHAT_ID → KITCHEN_CHAT_ID) + BOOKING_CHAT_IDS.
const tg = require('./tg');
const settings = require('./settings');

const on = (k) => settings.get(k) !== 'off';

function recipients() {
  const main = settings.get('BOOKING_CHAT_ID') || settings.get('ADMIN_CHAT_ID') || settings.get('KITCHEN_CHAT_ID');
  const extra = String(settings.get('BOOKING_CHAT_IDS') || '').split(/[\s,;]+/).filter(Boolean);
  return [...new Set([main, ...extra].filter(Boolean).map(String))];
}

// Отправить текст всем получателям. Возвращает { sent, failed, error? }.
async function send(text) {
  const tok = settings.get('BOOKING_TG_TOKEN') || undefined;
  const chats = recipients();
  if (!chats.length) return { sent: 0, failed: 0, error: 'Не указан чат для броней' };
  if (!tok && !settings.get('TG_BOT_TOKEN')) return { sent: 0, failed: 0, error: 'Не задан токен бота' };
  let sent = 0, failed = 0, error;
  const details = [];
  for (const c of chats) {
    const r = await tg.sendMessage(c, text, {}, tok).catch((e) => ({ ok: false, description: e.message }));
    if (r && r.ok) { sent++; details.push(`${c}: ок`); }
    else { failed++; error = (r && r.description) || 'ошибка отправки'; details.push(`${c}: ${error}`); }
  }
  return { sent, failed, error, details };
}

function paidText(b, label, test) {
  const e = tg.esc;
  let t = `${test ? '🧪 <b>ТЕСТ</b> · ' : ''}🪑 <b>Новая бронь</b> (оплачено ${Number(b.amount).toLocaleString('ru-RU')} ₸)\n` +
    `📅 ${e(b.date)}${b.time ? ' ' + e(b.time) : ''} · стол ${e(label)}\n👤 ${e(b.name)}`;
  if (Number(b.guests) > 0) t += `\n👥 Ожидается: ${Number(b.guests)} чел.`;
  if (on('BOOKING_MSG_PHONE')) t += ` · ${e(b.phone)}`;
  if (on('BOOKING_MSG_BIRTHDAY')) t += `\n🎂 ${e(b.birthday)}${b.bday_guest === 'yes' ? ' · 🎈 именинник в компании' : ''}`;
  if (on('BOOKING_MSG_SOURCE') && b.src) t += `\n🔗 ${e(b.src)}`;
  const extra = settings.get('BOOKING_MSG_EXTRA');
  if (extra) t += `\n${e(extra)}`;
  return t;
}

async function paid(b, label, test) {
  if (!on('BOOKING_NOTIFY')) return;
  const r = await send(paidText(b, label, test));
  if (r.error) console.error('[bookingNotify]', r.error);
}
async function cancelled(info) {
  if (!on('BOOKING_NOTIFY') || !on('BOOKING_NOTIFY_CANCEL')) return;
  const e = tg.esc;
  await send(`❌ <b>Бронь снята админом</b>\n📅 ${e(info.date || '')} · стол ${e(info.table || '')}\n👤 ${e(info.name || '')}${info.phone ? ' · ' + e(info.phone) : ''}`)
    .catch((err) => console.error('[bookingNotify]', err.message));
}

// Кто отправляет и откуда взят чат — для диагностики в админке.
async function whoami() {
  const own = settings.get('BOOKING_TG_TOKEN');
  const tok = own || settings.get('TG_BOT_TOKEN');
  let bot = '—';
  if (tok) { const r = await tg.call('getMe', {}, tok).catch(() => null); bot = r && r.ok ? '@' + r.result.username : 'токен не принят Telegram'; }
  const src = settings.get('BOOKING_CHAT_ID') ? 'чат броней' : settings.get('ADMIN_CHAT_ID') ? 'чат администраторов (чат броней пуст!)' : 'чат кухни (чат броней пуст!)';
  return { bot, tokenFrom: own ? 'токен бота броней' : 'основной токен бота', chatFrom: src };
}

module.exports = { whoami, send, paid, paidText, cancelled, recipients };
