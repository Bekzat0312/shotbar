// ИИ-разбор свободного текста в чате персонала: «бот, забронируй 12 стол на завтра в 19 на Ивана».
// Бесплатная модель (по умолчанию Groq llama-3.3-70b) только переводит фразу в команду;
// выполняет её обычный парсер tgBooking с теми же проверками, что и ручные команды.
// Ключ/адрес/модель берём из тех же настроек, что у ИИ-агента меню (ADMIN_AI_*).
const settings = require('./settings');
const bookings = require('./bookings');
const tgBooking = require('./tgBooking');
const tg = require('./tg');

const ADDRESSED = /^\s*(бот|bot|чечил|chechil)(?=[\s,:;!.-]|$)[\s,:;!.-]*/i; // \b не работает с кириллицей

function addressed(text) {
  const t = String(text || '');
  const u = String(settings.get('BOT_USERNAME') || '').replace(/^@/, '');
  if (ADDRESSED.test(t)) return t.replace(ADDRESSED, '');
  if (u && new RegExp('@' + u + '\\b', 'i').test(t)) return t.replace(new RegExp('@' + u + '\\b', 'ig'), '').trim();
  return null;
}

function systemPrompt() {
  const today = bookings.todayLocal();
  const labels = bookings.config.tables.map((t) => t.label).join(', ');
  return `Ты разбираешь сообщения администратора ресторана про брони столов. Сегодня ${today} (Уральск). Столы: ${labels}.
Ответь ТОЛЬКО одним JSON без пояснений:
{"action":"book"|"unbook"|"list"|"none","table":"метка стола как в списке","date":"YYYY-MM-DD","time":"HH:MM или пусто","name":"имя гостя или пусто","phone":"цифры телефона или пусто"}
book — занять стол, unbook — снять бронь, list — показать брони на дату (table не нужен), none — это не про брони.
Время приходит только 12:00, 14:00, 16:00, 18:00 или 20:00 (бронь держит стол 2 часа); если сказали «в 19» — так и напиши 19:00, не округляй.
«завтра», «послезавтра», «в субботу» переводи в дату от сегодняшней.`;
}

async function ask(text) {
  const key = settings.get('ADMIN_AI_KEY');
  if (!key) throw new Error('no_key');
  const base = String(settings.get('ADMIN_AI_BASE_URL') || 'https://api.groq.com/openai/v1').replace(/\/+$/, '');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: settings.get('ADMIN_AI_MODEL') || 'llama-3.3-70b-versatile', temperature: 0,
        messages: [{ role: 'system', content: systemPrompt() }, { role: 'user', content: text.slice(0, 500) }],
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Groq ${res.status}: ${String((data.error && data.error.message) || '').slice(0, 120)}`);
    const out = String(data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '');
    const m = out.match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : null;
  } finally { clearTimeout(timer); }
}

// Возвращает текст ответа или null, если сообщение не обращено к боту.
async function handle(text, opts = {}) {
  if (settings.get('BOOKING_TG_AI') === 'off') return null;
  const body = opts.replyToBot && addressed(text) === null ? String(text || '').trim() : addressed(text);
  if (body === null || !body) return null;
  let p;
  try { p = await ask(body); }
  catch (e) {
    console.error('[bookingAi]', e.message);
    return e.message === 'no_key' ? '🤖 ИИ не подключён: добавьте ключ в админке (ИИ-агент меню, ADMIN_AI_KEY). Команды /бронь, /снять, /брони работают без него.' : `🤖 Не получилось понять запрос (${tg.esc(e.name === 'AbortError' ? 'ИИ не ответил за 8 с' : e.message)}). Попробуйте командой: /бронь 12 15.11 19:00 Иван`;
  }
  if (!p || p.action === 'none' || !['book', 'unbook', 'list'].includes(p.action)) return '🤖 Не понял, что сделать с бронями. Пример: «бот, сними бронь стола 12 на 21.11 в 14:00» или команда /снять 12 21.11 14:00.';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : '';
  const time = /^\d{1,2}:\d{2}$/.test(p.time || '') ? p.time : '';
  const clean = (s, n) => String(s || '').replace(/[\r\n\/<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const phone = String(p.phone || '').replace(/[^\d+]/g, '');
  let cmd;
  if (p.action === 'list') cmd = `/брони ${date}`.trim();
  else {
    const table = clean(p.table, 20);
    if (!table || !date) return '🤖 Не понял стол или дату. Пример: «бот, забронируй 12 стол на завтра в 18:00 на Ивана».';
    cmd = p.action === 'book'
      ? `/бронь ${table} ${date} ${time} ${clean(p.name, 40)} ${phone}`
      : `/снять ${table} ${date} ${time}`;
  }
  cmd = cmd.replace(/\s+/g, ' ').trim();
  const reply = await tgBooking.handle(cmd);
  return reply ? `🤖 <i>Понял как:</i> <code>${tg.esc(cmd)}</code>\n${reply}` : null;
}

module.exports = { handle };
