// Команды админов в Telegram для броней (чтобы не заходить на сайт):
//   /бронь <стол> <дата> [время] [имя] [телефон]   — занять стол
//   /снять <стол> <дата> [время]                        — снять бронь
//   /брони [дата]                                  — список броней на дату
// Дата: 15.11 | 15.11.2026 | 2026-11-15 | сегодня | завтра. Стол — как на схеме (12, VIP 1…).
const bookings = require('./bookings');
const tg = require('./tg');

const CMD = /^\/?(бронь|book|снять|unbook|брони|bookings)(@\w+)?(?=\s|$)/i;
const e = tg.esc;
const HELP = '🪑 <b>Брони из Telegram</b>\n' +
  '<code>/бронь 12 15.11 19:00 Иван 87001234567</code> — занять стол\n' +
  '<code>/снять 12 15.11 19:00</code> — снять бронь (время нужно, если на столе несколько броней)\n' +
  'Латиницей: /book, /unbook, /bookings\n' +
  '<code>/брони 15.11</code> — список на дату\n' +
  'Дата: 15.11, 2026-11-15, сегодня, завтра. Время, имя и телефон — по желанию.\n' +
  'Предоплата: добавьте <code>оплачено 42000</code> в конец брони.\n' +
  'Гости: <code>3 чел</code>.';

const iso = (d) => d.toISOString().slice(0, 10);
function parseDate(tok) {
  const t = String(tok || '').toLowerCase();
  const today = bookings.todayLocal();
  if (t === 'сегодня') return today;
  if (t === 'завтра') return iso(new Date(Date.parse(today) + 86400000));
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return t;
  m = t.match(/^(\d{1,2})[./](\d{1,2})(?:[./](\d{2,4}))?$/);
  if (!m) return null;
  let y = m[3] ? Number(m[3]) : Number(today.slice(0, 4));
  if (y < 100) y += 2000;
  let d = `${y}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
  if (!m[3] && d < today) d = `${y + 1}-${d.slice(5)}`; // без года и уже прошло → следующий год
  return isNaN(Date.parse(d)) ? null : d;
}
// Стол — самое длинное совпадение подписи с началом списка слов («VIP 1», «12»).
function takeTable(words) {
  const tables = bookings.config.tables;
  for (let n = Math.min(3, words.length); n >= 1; n--) {
    const cand = words.slice(0, n).join(' ').toLowerCase();
    const t = tables.find((x) => x.label.toLowerCase() === cand || x.id.toLowerCase() === cand || ('т' + x.label).toLowerCase() === cand);
    if (t) return { table: t, rest: words.slice(n) };
  }
  return null;
}

// Предоплата в тексте: «оплачено 42.000», «предоплата 42 000», «внесли 42000₸». Возвращает { amount, text без этой фразы }.
const PREPAY = /(?:пред\s*оплат[аыуе]?|оплат[аыуе]|оплачено|оплатил[аи]?|внес[лё]\w*|внесено|депозит|аванс|залог|сумма|сумму|prepay|paid)\s*[:=-]?\s*(\d{1,3}(?:[ .,\u00a0]\d{3})+|\d+)(?:\s*(?:₸|тг|тенге|т\b))?/i;
function extractPrepay(text) {
  const m = String(text || '').match(PREPAY);
  if (!m) return { amount: 0, text };
  return { amount: Number(m[1].replace(/\D/g, '')) || 0, text: String(text).replace(m[0], ' ') };
}

// Число гостей: «3 чел», «5 человек», «на 4 персоны», «2 гостя».
const GUESTS = /(?:\bна\s+)?(\d{1,3})\s*(?:чел[а-яё]*|персон[а-яё]*|гост[а-яё]*|pax|ppl)(?![а-яёa-z])/i;
function extractGuests(text) {
  const m = String(text || '').match(GUESTS);
  if (!m) return { guests: 0, text };
  return { guests: Number(m[1]) || 0, text: String(text).replace(m[0], ' ') };
}

// Возвращает текст ответа или null, если это не команда броней.
async function handle(text, opts = {}) {
  const pg = extractGuests(text);
  const guests = opts.guests != null ? Number(opts.guests) || 0 : pg.guests;
  text = pg.text;
  const pp = extractPrepay(text);
  const prepay = opts.prepay != null ? Number(opts.prepay) || 0 : pp.amount;
  text = pp.text;
  const m = String(text || '').trim().match(CMD);
  if (!m) return null;
  const cmd = m[1].toLowerCase();
  const words = String(text).trim().slice(m[0].length).trim().split(/\s+/).filter(Boolean);

  if (cmd === 'брони' || cmd === 'bookings') {
    const date = words.length ? parseDate(words[0]) : bookings.todayLocal();
    if (!date) return HELP;
    await bookings.sweep(date);
    const rows = await bookings.listByDate(date);
    if (!rows.length) return `📅 ${e(date)} — броней нет.`;
    return `📅 <b>${e(date)}</b> · броней: ${rows.length}\n` + rows.map((r) => {
      const t = bookings.tableById(r.table_id) || { label: r.table_id };
      return `• ${e(t.label)} — ${e(r.name || '—')}${r.phone ? ' · ' + e(r.phone) : ''}${r.time ? ' · ' + e(r.time) : ''}${Number(r.guests) > 0 ? ' · 👥 ' + Number(r.guests) : ''}${r.status === 'pending' ? ' (ждёт оплаты)' : ''}`;
    }).join('\n');
  }

  const tk = takeTable(words);
  if (!tk && (cmd === 'снять' || cmd === 'unbook')) {
    // «/снять 21.11 14:00» — без стола: ищем по дате и времени
    const dt = words.map(parseDate).find(Boolean);
    const tw = words.find((w) => /^\d{1,2}[:.]\d{2}$/.test(w) && !parseDate(w));
    if (dt && tw) {
      const time = tw.replace('.', ':').replace(/^(\d):/, '0$1:');
      await bookings.sweep(dt);
      const rows = (await bookings.listByDate(dt)).filter((r) => r.time === time);
      if (!rows.length) return `На ${e(dt)} в ${e(time)} броней нет.`;
      if (rows.length > 1) return `На ${e(dt)} в ${e(time)} несколько броней — укажите стол:\n` + rows.map((r) => `• ${e((bookings.tableById(r.table_id) || { label: r.table_id }).label)} — ${e(r.name || '—')}`).join('\n');
      const r = rows[0];
      const paidSite = r.status === 'paid' && !/^(admin_|test_)/.test(String(r.payment_id || ''));
      await bookings.adminRelease(r.id);
      return `✅ Бронь снята: стол ${e((bookings.tableById(r.table_id) || { label: r.table_id }).label)}, ${e(dt)} ${e(time)}, ${e(r.name || '—')}.` + (paidSite ? '\n⚠️ Это была оплаченная бронь с сайта — депозит нужно вернуть вручную.' : '');
    }
  }
  if (!tk) return HELP + '\n\n⚠️ Не нашёл стол. Укажите номер как на схеме.';
  const dateTok = tk.rest[0];
  const date = parseDate(dateTok);
  if (!date) return HELP + '\n\n⚠️ Не понял дату.';
  if (date < bookings.todayLocal()) return '⚠️ Дата в прошлом.';
  let rest = tk.rest.slice(1);
  const t = tk.table;

  if (cmd === 'снять' || cmd === 'unbook') {
    await bookings.sweep(date);
    const tm = rest.find((w) => /^\d{1,2}[:.]\d{2}$/.test(w));
    const time = tm ? tm.replace('.', ':').replace(/^(\d):/, '0$1:') : '';
    let rows = (await bookings.listByDate(date)).filter((r) => r.table_id === t.id);
    if (!rows.length) return `На ${e(date)} стол ${e(t.label)} не забронирован.`;
    if (time) {
      rows = rows.filter((r) => r.time === time);
      if (!rows.length) return `На ${e(date)} в ${e(time)} стол ${e(t.label)} не забронирован.`;
    } else if (rows.length > 1) {
      return `На столе ${e(t.label)} на ${e(date)} несколько броней — укажите время:\n` + rows.map((r) => `• ${e(r.time || 'без времени')} — ${e(r.name || '—')}`).join('\n') + `\nНапример: <code>/снять ${e(t.label)} ${e(date)} ${e(rows[0].time || '12:00')}</code>`;
    }
    const row = rows[0];
    const paidSite = row.status === 'paid' && !String(row.payment_id || '').startsWith('admin_') && !String(row.payment_id || '').startsWith('test_');
    await bookings.adminRelease(row.id);
    return `✅ Бронь снята: стол ${e(t.label)}, ${e(date)}${row.time ? ' ' + e(row.time) : ''}, ${e(row.name || '—')}.` +
      (paidSite ? '\n⚠️ Это была оплаченная бронь с сайта — депозит нужно вернуть вручную.' : '');
  }

  // бронь
  let time = '';
  const ti = rest.findIndex((w) => /^\d{1,2}[:.]\d{2}$/.test(w));
  if (ti >= 0) { const [h, mi] = rest[ti].split(/[:.]/); time = `${String(h).padStart(2, '0')}:${mi}`; rest.splice(ti, 1); }
  const pi = rest.findIndex((w) => w.replace(/\D/g, '').length >= 10);
  const phone = pi >= 0 ? rest.splice(pi, 1)[0] : '';
  const name = rest.join(' ').slice(0, 60) || 'Бронь админа';
  const id = await bookings.adminBook({ date, tableId: t.id, name, phone, time, amount: prepay, guests });
  if (!id) return `⚠️ Стол ${e(t.label)} на ${e(date)}${time ? ' в ' + e(time) : ''} уже занят (бронь держит стол 2 часа).`;
  return `✅ Забронировано: стол ${e(t.label)}, ${e(date)}${time ? ' ' + e(time) : ''}\n👤 ${e(name)}${phone ? ' · ' + e(phone) : ''}${guests ? ' · 👥 ' + guests + ' чел.' : ''}${prepay ? '\n💰 Предоплата: ' + prepay.toLocaleString('ru-RU') + ' ₸' : ''}\nНа сайте стол уже отмечен занятым.`;
}

module.exports = { handle, HELP, extractPrepay, extractGuests, parseDate };
