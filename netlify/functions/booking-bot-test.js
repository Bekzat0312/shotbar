// Админ: тестовое сообщение в чаты броней. POST, только с сессией админа.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const settings = require('./lib/settings');
const notify = require('./lib/bookingNotify');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false });
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  await settings.refresh(true);
  const fake = { amount: 5000, date: new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10), time: '19:00', name: 'Тест', phone: '8 700 000 00 00', birthday: '1995-05-05', bday_guest: 'yes', src: 'admin-test' };
  const r = await notify.send(notify.paidText(fake, '12', true));
  const who = await notify.whoami().catch(() => ({}));
  let hook = '';
  try {
    const tok = settings.get('BOOKING_TG_TOKEN') || settings.get('TG_BOT_TOKEN');
    const wi = (await fetch(`https://api.telegram.org/bot${tok}/getWebhookInfo`).then((x) => x.json())).result || {};
    const path = String(wi.url || '').split('/').pop();
    hook = ` Вебхук этого бота: ${wi.url ? '…/' + path : 'НЕ УСТАНОВЛЕН'}${wi.last_error_message ? ' · ошибка Telegram: ' + wi.last_error_message : ''} · ждёт: ${wi.pending_update_count || 0}.`;
  } catch (e) { hook = ' Вебхук: не удалось проверить.'; }
  const info = `Бот: ${who.bot} (${who.tokenFrom}). Чат: ${who.chatFrom}.${hook} ${(r.details || []).join('; ')}`;
  if (r.error && !r.sent) return json(400, { error: r.error + ' — ' + info });
  return json(200, { ok: true, sent: r.sent, failed: r.failed, error: r.error || '', info });
};
