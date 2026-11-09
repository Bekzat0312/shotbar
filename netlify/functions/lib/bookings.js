// Брони столов в Turso. Источник правды о занятости — таблица bookings.
// Стол занят на дату, если есть бронь status='paid' или status='pending' (удержание 2 мин).
// Просроченные pending разбирает sweep(): сначала cancel счёта в Kaspi, и только при
// успешной отмене стол освобождается (чтобы не освободить стол, который клиент уже оплачивает).
const crypto = require('crypto');
const { createClient } = require('@libsql/client/http');
const kaspi = require('./kaspi');
const config = require('../../../booking-config.json');

let _db = null;
function db() {
  if (!_db) {
    const url = (process.env.TURSO_URL || '').replace(/^libsql:\/\//, 'https://');
    _db = createClient({ url, authToken: process.env.TURSO_TOKEN });
  }
  return _db;
}

let _ready = null;
function init() {
  if (!_ready) {
    _ready = db().batch([
      `CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY, date TEXT NOT NULL, table_id TEXT NOT NULL,
        name TEXT, phone TEXT, birthday TEXT,
        amount INTEGER, status TEXT NOT NULL, payment_id TEXT,
        hold_expires_at INTEGER, created_at INTEGER, paid_at INTEGER, last_check_at INTEGER,
        ip TEXT, ua TEXT, fbp TEXT, fbc TEXT, event_id TEXT, source_url TEXT)`,
      `CREATE INDEX IF NOT EXISTS idx_bookings_slot ON bookings(date, table_id, status)`,
      `CREATE INDEX IF NOT EXISTS idx_bookings_payment ON bookings(payment_id)`,
      `CREATE TABLE IF NOT EXISTS guests (
        phone TEXT PRIMARY KEY, name TEXT, birthday TEXT, bookings_count INTEGER DEFAULT 0,
        first_seen INTEGER, last_seen INTEGER)`,
    ], 'write').then(async () => {
      for (const c of ['time TEXT', 'src TEXT', 'bday_guest TEXT', 'guests INTEGER']) {
        try { await db().execute(`ALTER TABLE bookings ADD COLUMN ${c}`); } catch (e) { /* уже есть */ }
      }
    }).catch((e) => { _ready = null; throw e; });
  }
  return _ready;
}

// Бронь держит стол STAY_MIN минут с прихода. Приём броней: 12:00–20:00 (позже гость сидит до закрытия).
const STAY_MIN = 120;
const SLOT_FIRST = 12 * 60, SLOT_LAST = 20 * 60, SLOT_STEP = 120;
const toMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; };
const fromMin = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const validTime = (t) => { const m = toMin(t); return m !== null && m >= SLOT_FIRST && m <= SLOT_LAST && (m - SLOT_FIRST) % SLOT_STEP === 0; };
// Брони без времени (старые / админские) блокируют стол на весь день.
const conflicts = (a, b) => a === null || b === null || Math.abs(a - b) < STAY_MIN;
// SQL-условие пересечения новой брони (минуты = ?) с уже существующими.
const SQL_MIN = "(CAST(substr(time,1,2) AS INTEGER)*60 + CAST(substr(time,4,2) AS INTEGER))";
const SQL_CONFLICT = `(time IS NULL OR time = '' OR ABS(${SQL_MIN} - ?) < ${STAY_MIN})`;

const tableById = (id) => config.tables.find((t) => t.id === id);

// Настройки из админки (Blobs) поверх booking-config.json. Нужен settings.refresh() до вызова.
function cfgInt(key, fallback, min, max) {
  const n = parseInt(require('./settings').get(key), 10);
  return Number.isFinite(n) && n >= min && n <= max ? n : fallback;
}
const depositFor = (type, table) => (table && Number.isFinite(table.deposit)) ? table.deposit : type === 'vip'
  ? cfgInt('BOOKING_DEPOSIT_VIP', config.deposit.vip, 0, 10000000)
  : cfgInt('BOOKING_DEPOSIT_TABLE', config.deposit.table, 0, 10000000);
const maxDays = () => cfgInt('BOOKING_MAX_DAYS', config.maxAdvanceDays, 1, 365);
const holdSeconds = () => cfgInt('BOOKING_HOLD_SECONDS', config.holdSeconds, 30, 900);
const closedDates = () => String(require('./settings').get('BOOKING_CLOSED_DATES') || '')
  .split(/[\s,;]+/).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));

// Сегодня по Уральску (UTC+5)
function todayLocal() {
  return new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
}
// Дата в пределах окна бронирования (не в прошлом, не дальше maxDays).
function validDate(d) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d || '')) return false;
  const t = todayLocal();
  const max = new Date(Date.parse(t) + maxDays() * 86400000).toISOString().slice(0, 10);
  return d >= t && d <= max && !isNaN(Date.parse(d));
}
const isClosed = (d) => closedDates().includes(d);

async function getById(id) {
  await init();
  const r = await db().execute({ sql: 'SELECT * FROM bookings WHERE id = ?', args: [id] });
  return r.rows[0] || null;
}
async function getByPayment(paymentId) {
  await init();
  const r = await db().execute({ sql: 'SELECT * FROM bookings WHERE payment_id = ?', args: [String(paymentId)] });
  return r.rows[0] || null;
}

// Атомарно занять стол: INSERT выполняется только если на дату нет paid/pending брони.
async function claim(b) {
  await init();
  const now = Date.now();
  const r = await db().execute({
    sql: `INSERT INTO bookings (id,date,table_id,name,phone,birthday,amount,status,hold_expires_at,created_at,ip,ua,fbp,fbc,event_id,source_url,time,src,bday_guest,guests)
          SELECT ?,?,?,?,?,?,?,'pending',?,?,?,?,?,?,?,?,?,?,?,?
          WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE date = ? AND table_id = ? AND status IN ('paid','pending') AND ${SQL_CONFLICT})`,
    args: [b.id, b.date, b.tableId, b.name, b.phone, b.birthday, b.amount,
      now + holdSeconds() * 1000 + 15000, now, b.ip, b.ua, b.fbp, b.fbc, b.eventId, b.url, b.time || '', b.src || '', b.bdayGuest || '', Number(b.guests) || 0, b.date, b.tableId, toMin(b.time)],
  });
  return r.rowsAffected === 1;
}

async function attachPayment(id, paymentId) {
  // таймер 2 минуты стартует, когда счёт реально создан
  await db().execute({
    sql: 'UPDATE bookings SET payment_id = ?, hold_expires_at = ? WHERE id = ? AND status = ?',
    args: [String(paymentId), Date.now() + holdSeconds() * 1000, id, 'pending'],
  });
}

async function setStatus(id, status, fromStatus = 'pending') {
  await init();
  const r = await db().execute({ sql: 'UPDATE bookings SET status = ? WHERE id = ? AND status = ?', args: [status, id, fromStatus] });
  return r.rowsAffected === 1;
}

// Оплата подтверждена. Возвращает { booking, firstTime, lost }.
// lost=true — деньги пришли, но бронь уже освобождена (нужен ручной возврат).
async function markPaid(paymentId) {
  await init();
  const now = Date.now();
  const r = await db().execute({
    sql: `UPDATE bookings SET status='paid', paid_at=? WHERE payment_id=? AND status='pending'`,
    args: [now, String(paymentId)],
  });
  const booking = await getByPayment(paymentId);
  if (!booking) return { booking: null };
  if (r.rowsAffected === 1) {
    await db().execute({
      sql: `INSERT INTO guests (phone,name,birthday,bookings_count,first_seen,last_seen) VALUES (?,?,?,1,?,?)
            ON CONFLICT(phone) DO UPDATE SET name=excluded.name, birthday=excluded.birthday,
              bookings_count=bookings_count+1, last_seen=excluded.last_seen`,
      args: [booking.phone, booking.name, booking.birthday, now, now],
    });
    return { booking, firstTime: true };
  }
  return { booking, firstTime: false, lost: booking.status !== 'paid' };
}

// Тестовая бронь: сразу «оплачено», без Kaspi, гостя в базу не пишем.
async function markPaidTest(id) {
  await init();
  await db().execute({ sql: `UPDATE bookings SET status='paid', paid_at=?, payment_id=? WHERE id=? AND status='pending'`, args: [Date.now(), 'test_' + id, id] });
  return getById(id);
}
// Удалить все тестовые брони (освободить столы).
async function clearTest() {
  await init();
  const r = await db().execute({ sql: `DELETE FROM bookings WHERE payment_id LIKE 'test\\_%' ESCAPE '\\'`, args: [] });
  return r.rowsAffected;
}

// Разобрать одну просроченную/зависшую бронь. Возвращает актуальную запись.
async function resolve(b, { force } = {}) {
  if (b.status !== 'pending') return b;
  const now = Date.now();
  const expired = Number(b.hold_expires_at) < now;
  if (!b.payment_id) {
    // счёт так и не создался (упала функция) — освобождаем через минуту
    if (now - Number(b.created_at) > 60000) await setStatus(b.id, 'expired');
    return getById(b.id);
  }
  if (!expired && !force) {
    // страховка на случай, если вебхук задержался: проверяем статус у Kaspi не чаще раза в 6 с
    if (now - Number(b.last_check_at || 0) > 6000) {
      await db().execute({ sql: 'UPDATE bookings SET last_check_at=? WHERE id=?', args: [now, b.id] });
      const st = await kaspi.checkStatus(b.payment_id);
      if (st === 'paid') { const r = await markPaid(b.payment_id); if (r.firstTime) await afterPaid(r.booking); }
      else if (st === 'failed') await setStatus(b.id, 'failed');
    }
    return getById(b.id);
  }
  // время вышло: отменяем счёт; освобождаем стол только если Kaspi подтвердил отмену
  const cancelled = await kaspi.cancelPayment(b.payment_id);
  if (cancelled) { await setStatus(b.id, 'expired'); return getById(b.id); }
  const st = await kaspi.checkStatus(b.payment_id);
  if (st === 'paid') { const r = await markPaid(b.payment_id); if (r.firstTime) await afterPaid(r.booking); }
  else if (st === 'failed') await setStatus(b.id, 'failed');
  return getById(b.id); // иначе остаётся pending — повторим при следующем sweep
}

// Разобрать все просроченные брони (вызывается при чтении занятости).
async function sweep(date) {
  await init();
  const args = [Date.now()];
  let sql = `SELECT * FROM bookings WHERE status='pending' AND hold_expires_at < ?`;
  if (date) { sql += ' AND date = ?'; args.push(date); }
  const r = await db().execute({ sql: sql + ' LIMIT 20', args });
  await Promise.all(r.rows.map((b) => resolve(b).catch((e) => console.error('[bookings] resolve', e.message))));
}

// Занятость на дату: busy[table] = занятые часы прихода (слот недоступен, если |слот - бронь| < 2 ч);
// state[table] = 'booked'/'held', только если свободных слотов за день не осталось.
async function occupancy(date) {
  await sweep(date);
  const r = await db().execute({ sql: `SELECT table_id, status, time FROM bookings WHERE date = ? AND status IN ('paid','pending')`, args: [date] });
  const rows = {};
  for (const row of r.rows) (rows[row.table_id] = rows[row.table_id] || []).push({ t: toMin(row.time), paid: row.status === 'paid' });
  const now = new Date(Date.now() + 5 * 3600000);
  const nowMin = date === todayLocal() ? now.getUTCHours() * 60 + now.getUTCMinutes() : -1;
  const state = {}, busy = {};
  for (const [id, list] of Object.entries(rows)) {
    const slots = [];
    let freeLeft = 0, allPending = true;
    for (let m = SLOT_FIRST; m <= SLOT_LAST; m += SLOT_STEP) {
      const hit = list.filter((x) => conflicts(x.t, m));
      if (hit.length) { slots.push(fromMin(m)); if (hit.some((x) => x.paid)) allPending = false; }
      else if (m > nowMin) freeLeft++;
    }
    busy[id] = slots;
    if (!freeLeft) state[id] = allPending ? 'held' : 'booked';
  }
  return { state, busy };
}

// Действия после подтверждённой оплаты: CAPI Purchase + уведомление админу.
async function afterPaid(b) {
  const capi = require('./capi');
  const t = tableById(b.table_id) || { label: b.table_id };
  const test = String(b.payment_id || '').startsWith('test_');
  await Promise.all([
    test ? Promise.resolve() : capi.send({
      eventName: 'Purchase', eventId: 'purchase_' + b.id, url: b.source_url,
      user: { phone: b.phone, name: b.name, birthday: b.birthday, ip: b.ip, ua: b.ua, fbp: b.fbp, fbc: b.fbc },
      custom: { value: Number(b.amount), currency: 'KZT', content_name: 'table_booking', content_ids: [b.table_id] },
    }).catch((e) => console.error('[capi]', e.message)),
    require('./sheets').appendBooking(b, t.label + (test ? ' (ТЕСТ)' : '')).catch((e) => console.error('[sheets]', e.message)),
    require('./sheets').appendCrm(b, t.label + (test ? ' (ТЕСТ)' : '')).catch((e) => console.error('[crm]', e.message)),
    require('./bookingNotify').paid(b, t.label, test).catch((e) => console.error('[tg]', e.message)),
  ]);
}

// Админ вручную ставит стол на бронь (звонок/гость на месте) — сразу «оплачено», в гостях не учитывается.
async function adminBook({ date, tableId, name, phone, time, amount, guests }) {
  guests = Math.max(0, Math.min(500, Math.round(Number(guests) || 0)));
  amount = Math.max(0, Math.min(100000000, Math.round(Number(amount) || 0)));
  await init();
  const id = newId();
  const now = Date.now();
  const r = await db().execute({
    sql: `INSERT INTO bookings (id,date,table_id,name,phone,birthday,amount,status,created_at,paid_at,payment_id,time,guests)
          SELECT ?,?,?,?,?,'',?,'paid',?,?,?,?,?
          WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE date = ? AND table_id = ? AND status IN ('paid','pending') AND ${SQL_CONFLICT})`,
    args: [id, date, tableId, name, phone, amount, now, now, 'admin_' + id, time || '', guests, date, tableId, toMin(time)],
  });
  if (r.rowsAffected !== 1) return null;
  const t = tableById(tableId) || { label: tableId };
  await require('./sheets').appendBooking({ id, date, time: time || '', name, phone, birthday: '', amount, guests, paid_at: now, payment_id: 'admin_' + id }, t.label + ' (админ)')
    .catch((e) => console.error('[sheets]', e.message));
  await require('./sheets').appendCrm({ id, date, time: time || '', name, phone, birthday: '', amount, guests, paid_at: now, payment_id: 'admin_' + id }, t.label + ' (админ)')
    .catch((e) => console.error('[crm]', e.message));
  return id;
}
// Админ снимает бронь (освобождает стол). Любая paid/pending бронь на дату.
async function adminRelease(id) {
  await init();
  const r = await db().execute({ sql: `UPDATE bookings SET status='cancelled' WHERE id=? AND status IN ('paid','pending')`, args: [id] });
  if (r.rowsAffected === 1) await require('./sheets').removeBooking(id).catch((e) => console.error('[sheets]', e.message));
  return r.rowsAffected === 1;
}
// Все активные брони, начиная с даты from (включительно), по всем датам.
async function listUpcoming(from) {
  await init();
  const r = await db().execute({ sql: `SELECT id,date,table_id,name,phone,amount,status,payment_id,time FROM bookings WHERE date>=? AND status IN ('paid','pending') ORDER BY date, time`, args: [from] });
  return r.rows;
}
async function listByDate(date) {
  await init();
  const r = await db().execute({ sql: `SELECT id,table_id,name,phone,amount,status,payment_id,created_at,time,guests FROM bookings WHERE date=? AND status IN ('paid','pending') ORDER BY CASE WHEN time IS NULL OR time = '' THEN 1 ELSE 0 END, time, created_at`, args: [date] });
  return r.rows;
}
// Статистика броней за период (по дате создания). Оплаченные = status 'paid'.
// Разбивка по источнику: сайт / админ (payment_id admin_*) / тест (test_*).
async function statsPeriod(fromTs, toTs) {
  await init();
  const today = todayLocal();
  const r = await db().execute({
    sql: `SELECT date, status, amount, payment_id, created_at FROM bookings WHERE created_at >= ? AND created_at <= ?`,
    args: [fromTs, toTs],
  });
  const out = { created: 0, paid: 0, pending: 0, cancelled: 0, revenue: 0, site: 0, admin: 0, upcoming: 0, days: {} };
  for (const row of r.rows) {
    const pid = String(row.payment_id || '');
    if (pid.startsWith('test_')) continue;
    out.created++;
    if (row.status === 'paid') {
      out.paid++;
      if (pid.startsWith('admin_')) out.admin++; else { out.site++; out.revenue += Number(row.amount) || 0; }
      if (row.date >= today) out.upcoming++;
      const d = new Date(Number(row.created_at)); d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
      const key = d.toISOString().slice(0, 10);
      out.days[key] = (out.days[key] || 0) + 1;
    } else if (row.status === 'pending') out.pending++;
    else out.cancelled++;
  }
  return out;
}
const newId = () => crypto.randomBytes(12).toString('hex');

module.exports = { validTime, STAY_MIN, SLOT_FIRST, SLOT_LAST, SLOT_STEP, adminBook, adminRelease, listByDate, listUpcoming, statsPeriod, depositFor, maxDays, holdSeconds, closedDates, isClosed, config, tableById, validDate, todayLocal, getById, getByPayment, claim, attachPayment, setStatus, markPaid, resolve, sweep, occupancy, afterPaid, markPaidTest, clearTest, newId };
