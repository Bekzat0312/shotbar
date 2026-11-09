// Копия оплаченной брони в Google Таблицу через Apps Script (см. docs/google-sheets-apps-script.gs).
const settings = require('./settings');

async function appendBooking(b, tableLabel) {
  await settings.refresh();
  const url = settings.get('GOOGLE_SHEETS_URL');
  if (!url) return { skipped: true };
  const row = [
    new Date(Number(b.paid_at) || Date.now()).toLocaleString('ru-RU', { timeZone: 'Asia/Oral' }),
    b.date + (b.time ? ' ' + b.time : ''), tableLabel, b.name, b.phone, b.birthday, Number(b.amount), b.payment_id, b.id,
  ];
  if (Number(b.guests) > 0) row.push(Number(b.guests)); // колонка J «Гостей»
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ secret: settings.get('GOOGLE_SHEETS_SECRET'), row }),
    });
    if (!res.ok) throw new Error('Sheets ' + res.status);
    return { ok: true };
  } finally { clearTimeout(t); }
}

// Бронь снята — убрать её строку из таблицы (нужен обновлённый скрипт Apps Script, см. docs/).
async function removeBooking(id) {
  await settings.refresh();
  const url = settings.get('GOOGLE_SHEETS_URL');
  if (!url || !id) return { skipped: true };
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ secret: settings.get('GOOGLE_SHEETS_SECRET'), action: 'delete', id }),
    });
    if (!res.ok) throw new Error('Sheets ' + res.status);
    const txt = await res.text();
    if (!/^deleted/.test(txt)) throw new Error('Sheets delete: ' + txt.slice(0, 80) + ' (обновите скрипт Apps Script)');
    return { ok: true };
  } finally { clearTimeout(t); }
}

// CRM-таблица: только добавление оплаченных броней. Никогда не удаляется и не редактируется
// (снятие брони сюда не передаётся), поэтому там копится полная история.
async function appendCrm(b, tableLabel) {
  await settings.refresh();
  const url = settings.get('GOOGLE_CRM_URL');
  if (!url) return { skipped: true };
  const row = [
    new Date(Number(b.paid_at) || Date.now()).toLocaleString('ru-RU', { timeZone: 'Asia/Oral' }),
    b.date + (b.time ? ' ' + b.time : ''), tableLabel, b.name, b.phone, b.birthday, Number(b.amount), b.payment_id, b.id,
    Number(b.guests) > 0 ? Number(b.guests) : '',
  ];
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(url, {
      method: 'POST', signal: ctrl.signal, headers: { 'content-type': 'text/plain' },
      body: JSON.stringify({ secret: settings.get('GOOGLE_CRM_SECRET'), row }),
    });
    if (!res.ok) throw new Error('CRM ' + res.status);
    return { ok: true };
  } finally { clearTimeout(t); }
}
module.exports = { appendBooking, removeBooking, appendCrm };
