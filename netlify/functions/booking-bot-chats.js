// Админ: какие чаты писали боту броней (по getUpdates) — чтобы выбрать id без угадывания. POST.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const settings = require('./lib/settings');
const tg = require('./lib/tg');
const { json } = require('./lib/http');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false });
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  await settings.refresh(true);
  const tok = settings.get('BOOKING_TG_TOKEN') || settings.get('TG_BOT_TOKEN');
  if (!tok) return json(400, { error: 'Сначала сохраните токен бота' });
  const r = await tg.call('getUpdates', { limit: 100, timeout: 0 }, tok).catch((e) => ({ ok: false, description: e.message }));
  if (!r.ok) {
    const hook = /webhook/i.test(r.description || '');
    return json(400, { error: hook ? 'У этого бота подключён вебхук (это основной бот), поэтому список чатов недоступен. Используйте /id в группе или @getidsbot.' : (r.description || 'Ошибка Telegram') });
  }
  const seen = new Map();
  for (const u of r.result || []) {
    const m = u.message || u.edited_message || u.channel_post || u.my_chat_member;
    const c = m && m.chat; if (!c) continue;
    const name = c.title || [c.first_name, c.last_name].filter(Boolean).join(' ') || c.username || '';
    seen.set(String(c.id), { id: String(c.id), type: c.type, name: name + (c.username ? ' @' + c.username : '') });
  }
  return json(200, { ok: true, chats: [...seen.values()] });
};
