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
{"action":"book"|"unbook"|"unbook_all"|"list"|"help"|"none","table":"метка стола как в списке","date":"YYYY-MM-DD","time":"HH:MM или пусто","name":"имя гостя или пусто","phone":"цифры телефона или пусто"}
book — занять стол, unbook — снять бронь, list — показать брони на дату (table не нужен), unbook_all — снять ВСЕ брони на дату (нужна date), help — вопрос что ты умеешь, none — это не про брони.
Время приходит только 12:00, 14:00, 16:00, 18:00 или 20:00 (бронь держит стол 2 часа); если сказали «в 19» — так и напиши 19:00, не округляй.
«завтра», «послезавтра», «в субботу» переводи в дату от сегодняшней.`;
}

// Если настроенной модели у Groq больше нет (404), берём из /models подходящую текстовую.
const PREFER = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'openai/gpt-oss-20b', 'llama-3.1-8b-instant', 'qwen/qwen3-32b'];
let _fallbackModel = null;
async function pickModel(base, key, signal) {
  const r = await fetch(`${base}/models`, { headers: { authorization: `Bearer ${key}` }, signal });
  const d = await r.json().catch(() => ({}));
  const ids = ((d && d.data) || []).map((m) => m.id).filter((id) => !/whisper|tts|guard|embed|orpheus|playai|distil/i.test(id));
  return PREFER.find((m) => ids.includes(m)) || ids[0] || null;
}

async function ask(text) {
  const key = settings.get('ADMIN_AI_KEY');
  if (!key) throw new Error('no_key');
  const base = String(settings.get('ADMIN_AI_BASE_URL') || 'https://api.groq.com/openai/v1').replace(/\/+$/, '');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 9000);
  const call = async (model) => {
    const res = await fetch(`${base}/chat/completions`, {
      method: 'POST', signal: ctrl.signal,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, temperature: 0, messages: [{ role: 'system', content: systemPrompt() }, { role: 'user', content: text.slice(0, 500) }] }),
    });
    const data = await res.json().catch(() => ({}));
    return { res, data };
  };
  try {
    let model = _fallbackModel || settings.get('ADMIN_AI_MODEL') || 'openai/gpt-oss-120b';
    let { res, data } = await call(model);
    if (res.status === 404 || (res.status === 400 && /model/i.test(JSON.stringify(data)))) {
      const alt = await pickModel(base, key, ctrl.signal);
      if (alt && alt !== model) { _fallbackModel = alt; ({ res, data } = await call(alt)); }
    }
    if (!res.ok) throw new Error(`Groq ${res.status}: ${String((data.error && data.error.message) || '').slice(0, 120)}`);
    const out = String(data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content || '');
    const m = out.replace(/<think>[\s\S]*?<\/think>/g, '').match(/\{[\s\S]*\}/);
    return m ? JSON.parse(m[0]) : null;
  } finally { clearTimeout(timer); }
}

// Возвращает текст ответа или null, если сообщение не обращено к боту.
async function handle(text, opts = {}) {
  if (settings.get('BOOKING_TG_AI') === 'off') return null;
  const body0 = opts.replyToBot && addressed(text) === null ? String(text || '').trim() : addressed(text);
  if (body0 === null || !body0) return null;
  // «отмени все брони» без даты — снять все предстоящие брони на все даты.
  // «отмени все брони на сегодня / на 21.11» — только на эту дату.
  const cm = body0.trim().match(/^(?:отмени\w*|сними\w*|снять|удали\w*|отмена|cancel)\s+(?:вообще\s+)?(?:все|всё)\s+(?:активные\s+|текущие\s+|предстоящие\s+)?брони(?:\s+на\s+(все\s+даты|все\s+дни|\S+))?(?:\s+везде)?\s*[.!]*$/i);
  const scope = cm && cm[1] && !/^все/i.test(cm[1]) ? cm[1].replace(/[.!]+$/, '') : '';
  const scopeDate = scope ? tgBooking.parseDate(scope) : null;
  if (cm && (!scope || scopeDate)) {
    const rows = scopeDate
      ? (await bookings.sweep(scopeDate), await bookings.listByDate(scopeDate))
      : await bookings.listUpcoming(bookings.todayLocal());
    if (!rows.length) return scopeDate ? `🤖 На ${tg.esc(scopeDate)} броней нет.` : '🤖 Предстоящих броней нет — снимать нечего.';
    let paidSite = 0;
    const flag = (r) => r.status === 'paid' && !/^(admin_|test_)/.test(String(r.payment_id || ''));
    rows.forEach((r) => { if (flag(r)) paidSite++; });
    for (let i = 0; i < rows.length; i += 10) await Promise.all(rows.slice(i, i + 10).map((r) => bookings.adminRelease(r.id)));
    const dates = new Set(rows.map((r) => r.date)).size;
    if (scopeDate) return `✅ Сняты все брони на ${tg.esc(scopeDate)}: ${rows.length}.` + (paidSite ? `\n⚠️ Оплаченных броней с сайта: ${paidSite} — депозиты нужно вернуть вручную.` : '');
    return `✅ Сняты все предстоящие брони: ${rows.length} (дат: ${dates}).` + (paidSite ? `\n⚠️ Оплаченных броней с сайта: ${paidSite} — депозиты нужно вернуть вручную.` : '');
  }
  // Предоплату («Оплачено 42.000») берём детерминированно, а ИИ отдаём текст без неё.
  const pp = tgBooking.extractPrepay(body0);
  const pg = tgBooking.extractGuests(pp.text);
  const body = pg.text.trim() || body0;
  let p;
  try { p = await ask(body); }
  catch (e) {
    console.error('[bookingAi]', e.message);
    return e.message === 'no_key' ? '🤖 ИИ не подключён: добавьте ключ в админке (ИИ-агент меню, ADMIN_AI_KEY). Команды /бронь, /снять, /брони работают без него.' : `🤖 Не получилось понять запрос (${tg.esc(e.name === 'AbortError' ? 'ИИ не ответил за 8 с' : e.message)}). Попробуйте командой: /бронь 12 15.11 19:00 Иван`;
  }
  if (p && p.action === 'help') return tgBooking.HELP + '\n🤖 Можно и словами: «бот, забронируй 12 стол на завтра в 18:00 на Ивана», «бот, сними бронь стола 5 на субботу», «бот, сними все брони на 21.11».';
  if (!p || p.action === 'none' || !['book', 'unbook', 'unbook_all', 'list'].includes(p.action)) return '🤖 Не понял, что сделать с бронями. Пример: «бот, сними бронь стола 12 на 21.11 в 14:00» или команда /снять 12 21.11 14:00.';
  const date = /^\d{4}-\d{2}-\d{2}$/.test(p.date || '') ? p.date : '';
  const time = /^\d{1,2}:\d{2}$/.test(p.time || '') ? p.time : '';
  const clean = (s, n) => String(s || '').replace(/[\r\n\/<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
  const phone = String(p.phone || '').replace(/[^\d+]/g, '');
  if (p.action === 'unbook_all') {
    if (!date) return '🤖 На какую дату снять все брони? Например: «бот, сними все брони на 21.11».';
    await bookings.sweep(date);
    const rows = await bookings.listByDate(date);
    if (!rows.length) return `На ${tg.esc(date)} броней нет.`;
    let paidSite = 0;
    for (const r of rows) {
      if (r.status === 'paid' && !/^(admin_|test_)/.test(String(r.payment_id || ''))) paidSite++;
      await bookings.adminRelease(r.id);
    }
    return `✅ Сняты все брони на ${tg.esc(date)}: ${rows.length}.` + (paidSite ? `\n⚠️ Оплаченных броней с сайта: ${paidSite} — депозиты нужно вернуть вручную.` : '');
  }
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
  const shown = cmd + (p.action === 'book' && pg.guests ? ` ${pg.guests} чел` : '') + (p.action === 'book' && pp.amount ? ` оплачено ${pp.amount}` : '');
  const reply = await tgBooking.handle(cmd, { prepay: p.action === 'book' ? pp.amount : 0, guests: p.action === 'book' ? pg.guests : 0 });
  return reply ? `🤖 <i>Понял как:</i> <code>${tg.esc(shown)}</code>\n${reply}` : null;
}

module.exports = { handle };
