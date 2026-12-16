// Публичный endpoint для трекинга событий (клики, просмотры страниц).
// Данные хранятся в Netlify Blobs как ежедневные счётчики: site-stats / {event}/{YYYY-MM-DD}
const blobs = require('./lib/blobs');

const STORE = 'site-stats';
const ALLOWED_EVENTS = new Set(['whatsapp_click', 'instagram_dm_click', 'page_view', 'delivery_click', 'menu_click', 'quiz_click', 'call_click', 'gis_click', 'afisha_click']);

exports.handler = async (event) => {
  blobs.connect(event);
  const headers = { 'content-type': 'application/json', 'access-control-allow-origin': '*' };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 204, headers };
  if (event.httpMethod !== 'POST') return { statusCode: 405, headers, body: '{}' };

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}

  const ev = String(body.event || '');
  if (!ALLOWED_EVENTS.has(ev)) return { statusCode: 400, headers, body: '{}' };

  const today = new Date().toISOString().slice(0, 10);
  // Каждое событие — отдельный ключ без чтения: нет гонок и потерь счётчика.
  // stats-admin суммирует значения по {event}/{date}/*.
  const key = `${ev}/${today}/${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

  try {
    await blobs.store(STORE).set(key, '1');
  } catch (e) {
    console.error('[track] blobs', ev, e.message);
    return { statusCode: 500, headers, body: '{}' };
  }

  return { statusCode: 200, headers, body: '{}' };
};
