// База клиентов ресторана CHECHIL в Telegram.
// Хранится в Turso (libSQL/SQLite). Ключ — chat_id.
const { createClient } = require('@libsql/client/http');
const bonus = require('./bonus');

// Соединение создаётся один раз на invocation (Netlify Functions — stateless).
// Используем /http клиент — Netlify Lambda не поддерживает WebSocket.
// libsql:// → https:// чтобы принудительно включить HTTP-режим.
let _db = null;
function db() {
  if (!_db) {
    const url = (process.env.TURSO_URL || '').replace(/^libsql:\/\//, 'https://');
    _db = createClient({ url, authToken: process.env.TURSO_TOKEN });
  }
  return _db;
}

function normPhone(p) {
  let d = String(p || '').replace(/\D/g, '');
  if (d.length === 11 && d[0] === '7') d = '8' + d.slice(1);
  else if (d.length === 10) d = '8' + d;
  return d;
}

function ttlMs() {
  const days = bonus.cfg().ttlDays || 60;
  return days * 86400000;
}

function activeLots(c) {
  const cutoff = Date.now() - ttlMs();
  return (c.bonusLots || []).filter((l) => l && l.amount > 0 && l.earnedAt >= cutoff);
}

function refreshBalance(c) {
  c.bonusLots = activeLots(c);
  c.bonusBalance = c.bonusLots.reduce((s, l) => s + l.amount, 0);
  const earliest = c.bonusLots.reduce((m, l) => (m === null || l.earnedAt < m ? l.earnedAt : m), null);
  c.bonusExpiresAt = earliest ? earliest + ttlMs() : null;
  return c;
}

// SQLite row → JS profile object
function rowToProfile(r) {
  const c = {
    chatId: r.chat_id,
    name: r.name || '',
    phone: r.phone || '',
    address: r.address || '',
    birthday: r.birthday || '',
    phoneVerified: !!r.phone_verified,
    phoneVerifiedAt: r.phone_verified_at || null,
    firstOrderAt: r.first_order_at || null,
    firstOrderId: r.first_order_id || null,
    firstPromoGiven: !!r.first_promo_given,
    totalOrders: r.total_orders || 0,
    totalSpent: r.total_spent || 0,
    bonusBalance: r.bonus_balance || 0,
    bonusEarned: r.bonus_earned || 0,
    bonusSpent: r.bonus_spent || 0,
    bonusLots: JSON.parse(r.bonus_lots || '[]'),
    bonusExpiresAt: r.bonus_expires_at || null,
    orderIds: JSON.parse(r.order_ids || '[]'),
    createdAt: r.created_at || Date.now(),
    updatedAt: r.updated_at || Date.now(),
  };
  refreshBalance(c);
  return c;
}

function empty(chatId) {
  const now = Date.now();
  return {
    chatId: String(chatId),
    name: '', phone: '', address: '', birthday: '',
    phoneVerified: false, phoneVerifiedAt: null,
    firstOrderAt: null, firstOrderId: null, firstPromoGiven: false,
    totalOrders: 0, totalSpent: 0,
    bonusBalance: 0, bonusEarned: 0, bonusSpent: 0,
    bonusLots: [], bonusExpiresAt: null,
    orderIds: [],
    createdAt: now, updatedAt: now,
  };
}

async function get(chatId) {
  try {
    const res = await db().execute({
      sql: 'SELECT * FROM customers WHERE chat_id = ?',
      args: [String(chatId)],
    });
    if (!res.rows.length) return null;
    return rowToProfile(res.rows[0]);
  } catch (e) { console.error('[customers] get error:', e.message); return null; }
}

async function getByPhone(phone) {
  const d = normPhone(phone);
  if (!d) return null;
  try {
    const res = await db().execute({
      sql: 'SELECT * FROM customers WHERE phone = ? OR phone = ? OR phone = ? ORDER BY total_orders DESC LIMIT 1',
      args: [d, phone, '+7' + d.slice(1)],
    });
    if (!res.rows.length) return null;
    return rowToProfile(res.rows[0]);
  } catch (e) { return null; }
}

async function save(c) {
  c.updatedAt = Date.now();
  try {
    await db().execute({
      sql: `INSERT INTO customers (
        chat_id, name, phone, address, birthday,
        phone_verified, phone_verified_at, first_order_at, first_order_id, first_promo_given,
        total_orders, total_spent, bonus_balance, bonus_earned, bonus_spent,
        bonus_lots, bonus_expires_at, order_ids, created_at, updated_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(chat_id) DO UPDATE SET
        name=excluded.name, phone=excluded.phone, address=excluded.address, birthday=excluded.birthday,
        phone_verified=excluded.phone_verified, phone_verified_at=excluded.phone_verified_at,
        first_order_at=excluded.first_order_at, first_order_id=excluded.first_order_id,
        first_promo_given=excluded.first_promo_given,
        total_orders=excluded.total_orders, total_spent=excluded.total_spent,
        bonus_balance=excluded.bonus_balance, bonus_earned=excluded.bonus_earned,
        bonus_spent=excluded.bonus_spent, bonus_lots=excluded.bonus_lots,
        bonus_expires_at=excluded.bonus_expires_at, order_ids=excluded.order_ids,
        updated_at=excluded.updated_at`,
      args: [
        String(c.chatId), c.name || '', c.phone || '', c.address || '', c.birthday || '',
        c.phoneVerified ? 1 : 0, c.phoneVerifiedAt || null,
        c.firstOrderAt || null, c.firstOrderId || null, c.firstPromoGiven ? 1 : 0,
        c.totalOrders || 0, c.totalSpent || 0,
        c.bonusBalance || 0, c.bonusEarned || 0, c.bonusSpent || 0,
        JSON.stringify(c.bonusLots || []), c.bonusExpiresAt || null,
        JSON.stringify(c.orderIds || []),
        c.createdAt || Date.now(), c.updatedAt,
      ],
    });
  } catch (e) { console.error('[customers] save error:', e.message); }
}

async function remove(chatId) {
  try {
    const res = await db().execute({ sql: 'SELECT phone FROM customers WHERE chat_id=?', args: [String(chatId)] });
    const phone = res.rows[0]?.phone || '';
    await db().execute({ sql: 'DELETE FROM customers WHERE chat_id=?', args: [String(chatId)] });
    return phone;
  } catch (e) { return ''; }
}

async function ensure(chatId, partial) {
  let c = await get(chatId);
  if (!c) c = empty(chatId);
  if (partial) {
    if (partial.name) c.name = partial.name;
    if (partial.phone) c.phone = partial.phone;
    if (partial.address) c.address = partial.address;
    if (partial.birthday) c.birthday = partial.birthday;
    if (partial.phoneVerified) { c.phoneVerified = true; c.phoneVerifiedAt = Date.now(); }
  }
  await save(c);
  return c;
}

async function recordOrder(chatId, order) {
  let c = await get(chatId);
  if (!c) c = empty(chatId);

  const isFirst = c.totalOrders === 0;
  const orderId = order.id || order.orderId;
  let earned = 0;

  if (order.customer?.name) c.name = order.customer.name;
  if (order.customer?.phone) c.phone = order.customer.phone;
  if (order.customer?.address) c.address = order.customer.address;
  if (order.customer?.birthday) c.birthday = order.customer.birthday;
  if (order.phoneVerified) { c.phoneVerified = true; if (!c.phoneVerifiedAt) c.phoneVerifiedAt = Date.now(); }

  if (!c.orderIds.includes(orderId)) {
    const total = Math.round(order.total || 0);
    refreshBalance(c);

    let toSpend = Math.min(Math.max(0, Math.round(order.pointsUsed || 0)), c.bonusBalance);
    const spent = toSpend;
    c.bonusLots.sort((a, b) => a.earnedAt - b.earnedAt);
    for (const lot of c.bonusLots) {
      if (toSpend <= 0) break;
      const take = Math.min(lot.amount, toSpend);
      lot.amount -= take; toSpend -= take;
    }
    c.bonusLots = c.bonusLots.filter((l) => l.amount > 0);

    const realPaid = order.bonusBase != null ? Math.max(0, Math.round(order.bonusBase))
      : (order.amountToPay != null ? Math.max(0, Math.round(order.amountToPay)) : Math.max(0, total - spent));

    earned = bonus.accrue(realPaid, c.totalSpent);
    if (earned > 0) c.bonusLots.push({ amount: earned, earnedAt: Date.now(), orderId: String(orderId) });

    c.totalOrders += 1;
    c.totalSpent += realPaid;
    c.bonusSpent += spent;
    c.bonusEarned += earned;
    refreshBalance(c);
    c.orderIds.push(orderId);
    if (c.orderIds.length > 20) c.orderIds = c.orderIds.slice(-20);
  }
  if (isFirst && !c.firstOrderAt) {
    c.firstOrderAt = Date.now();
    c.firstOrderId = orderId;
  }
  await save(c);
  return { isFirst, customer: c, earned };
}

// Список клиентов с серверным поиском и пагинацией (для admin-panel).
async function list({ search = '', page = 1, pageSize = 20, all = false } = {}) {
  const q = String(search || '').trim();
  const d = q.replace(/\D/g, '');

  let where = '';
  const args = [];
  if (q) {
    where = ' WHERE name LIKE ? OR phone LIKE ?';
    args.push('%' + q + '%', '%' + (d || q) + '%');
  }

  const countRes = await db().execute({ sql: 'SELECT COUNT(*) as n FROM customers' + where, args });
  const total = Number(countRes.rows[0].n);

  const ps = all ? total || 1 : Math.min(100, Math.max(1, pageSize));
  const totalPages = Math.max(1, Math.ceil(total / ps));
  const p = Math.min(totalPages, Math.max(1, page));
  const offset = (p - 1) * ps;

  const rows = await db().execute({
    sql: `SELECT chat_id, name, phone, address, birthday, total_orders, total_spent, bonus_balance, created_at
          FROM customers${where} ORDER BY total_spent DESC LIMIT ? OFFSET ?`,
    args: [...args, ps, offset],
  });

  const customers = rows.rows.map((r) => ({
    chatId: r.chat_id,
    name: r.name || '',
    phone: r.phone || '',
    address: r.address || '',
    birthday: r.birthday || '',
    totalOrders: r.total_orders || 0,
    totalSpent: r.total_spent || 0,
    bonusBalance: r.bonus_balance || 0,
    createdAt: r.created_at || null,
  }));

  return { customers, total, page: p, pageSize: ps, totalPages };
}

// Агрегированная статистика для дашборда (один SQL-запрос вместо чтения всех профилей).
async function statsAll(since = 0) {
  try {
    const res = await db().execute({
      sql: `SELECT
              COUNT(*) as total,
              COALESCE(SUM(total_orders), 0) as total_orders,
              COALESCE(SUM(total_spent), 0) as total_spent,
              COUNT(CASE WHEN created_at > ? THEN 1 END) as new_in_period
            FROM customers`,
      args: [since],
    });
    const r = res.rows[0];
    return {
      total: Number(r.total),
      totalOrders: Number(r.total_orders),
      totalSpent: Number(r.total_spent),
      newInPeriod: Number(r.new_in_period),
    };
  } catch (e) { return { total: 0, totalOrders: 0, totalSpent: 0, newInPeriod: 0 }; }
}

function fmtDate(ts) {
  if (!ts) return '—';
  const d = new Date(ts);
  return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function fmtSum(n) {
  return Number(n || 0).toLocaleString('ru-RU') + ' ₸';
}

// Откат бонусов при отмене заказа в 5-минутном окне.
async function reverseOrderBonus(chatId, orderId) {
  if (!orderId) return;
  const oid = String(orderId);
  let c = await get(chatId);
  if (!c || !c.orderIds.includes(oid)) return;
  c.bonusLots = c.bonusLots.filter((l) => l.orderId !== oid);
  c.orderIds = c.orderIds.filter((id) => id !== oid);
  c.totalOrders = Math.max(0, c.totalOrders - 1);
  refreshBalance(c);
  await save(c);
}

module.exports = { get, getByPhone, save, ensure, recordOrder, reverseOrderBonus, remove, list, statsAll, fmtDate, fmtSum, normPhone, empty };
