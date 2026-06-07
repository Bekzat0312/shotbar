// Регистрация вебхука Telegram кнопкой из админки. Только при действующей сессии.
// Берёт токен и секрет из настроек, ставит вебхук на текущий домен.
const { parseCookies, getCookieHeader, verifySession, getSiteUrl } = require('./lib/session');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!verifySession(cookies.cms_session)) return json(401, { error: 'unauthorized' });

  await settings.refresh(true);
  const token = settings.get('TG_BOT_TOKEN');
  if (!token) return json(400, { error: 'Сначала укажите TG_BOT_TOKEN в настройках бота' });
  const secret = settings.get('TG_WEBHOOK_SECRET');

  const site = getSiteUrl(event).replace(/\/+$/, '');
  const url = `${site}/.netlify/functions/tg-webhook`;

  const body = {
    url,
    allowed_updates: ['message', 'edited_message', 'callback_query'],
    drop_pending_updates: true,
  };
  if (secret) body.secret_token = secret;

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await r.json().catch(() => ({}));
    if (!data.ok) return json(400, { error: data.description || 'Telegram отклонил вебхук', url });
    return json(200, { ok: true, url, description: data.description });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
