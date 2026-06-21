// Прокси к LLM для AI-агента меню в админке.
// Ключ хранится на сервере (Netlify Blobs) — в браузер не попадает.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const settings = require('./lib/settings');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: JSON.stringify({ error: 'Method not allowed' }) };
  }
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) {
    return { statusCode: 401, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'unauthorized' }) };
  }
  if (!isSameOrigin(event)) {
    return { statusCode: 403, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'forbidden' }) };
  }

  await settings.refresh(true);
  const apiKey = settings.get('ADMIN_AI_KEY');
  if (!apiKey) {
    return {
      statusCode: 503,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ error: 'ADMIN_AI_KEY не настроен. Добавьте его в Настройки → ИИ-агент меню.' }),
    };
  }

  const baseUrl = (settings.get('ADMIN_AI_BASE_URL') || 'https://api.deepseek.com/v1').replace(/\/$/, '');
  const model   = settings.get('ADMIN_AI_MODEL') || 'deepseek-chat';

  let payload;
  try { payload = JSON.parse(event.body || '{}'); }
  catch (e) { return { statusCode: 400, body: JSON.stringify({ error: 'Некорректный JSON' }) }; }

  const { messages } = payload;
  if (!Array.isArray(messages) || messages.length === 0) {
    return { statusCode: 400, body: JSON.stringify({ error: 'messages обязателен' }) };
  }

  const upstream = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ model, max_tokens: 2048, messages }),
  });

  const data = await upstream.json();
  return {
    statusCode: upstream.status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify(data),
  };
};
