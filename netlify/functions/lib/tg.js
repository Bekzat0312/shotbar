// Тонкая обёртка над Telegram Bot API. Только то, что нужно боту заказов.
const settings = require('./settings');
const API = (token, method) => `https://api.telegram.org/bot${token}/${method}`;

function token() {
  const t = settings.get('TG_BOT_TOKEN');
  if (!t) throw new Error('TG_BOT_TOKEN не задан (укажите в админке → Бот)');
  return t;
}

async function call(method, payload, tok) {
  const res = await fetch(API(tok || token(), method), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) {
    console.error(`[tg] ${method} failed:`, data.description || res.status);
  }
  return data;
}

// Telegram режет сообщения длиннее 4096 символов — бьём на части.
async function sendMessage(chatId, text, extra = {}, tok) {
  const chunks = [];
  let rest = String(text || '');
  while (rest.length > 4000) {
    let cut = rest.lastIndexOf('\n', 4000);
    if (cut < 2000) cut = 4000;
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }
  chunks.push(rest);
  let last;
  for (const c of chunks) {
    last = await call('sendMessage', { chat_id: chatId, text: c, parse_mode: 'HTML', ...extra }, tok);
  }
  return last;
}

function sendChatAction(chatId, action = 'typing') {
  return call('sendChatAction', { chat_id: chatId, action });
}

function answerCallbackQuery(id, text) {
  return call('answerCallbackQuery', { callback_query_id: id, text });
}

// Экранирование под parse_mode=HTML.
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

module.exports = { call, sendMessage, sendChatAction, answerCallbackQuery, esc };
