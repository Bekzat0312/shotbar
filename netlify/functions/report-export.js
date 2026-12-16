// Выгрузка отчёта за период: сводка + ежедневная разбивка → CSV
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const blobs = require('./lib/blobs');
const customers = require('./lib/customers');

const STATS_STORE = 'site-stats';

function todayStart() { const d = new Date(); d.setHours(0,0,0,0); return d.getTime(); }
function todayEnd()   { const d = new Date(); d.setHours(23,59,59,999); return d.getTime(); }

function fmtDate(ts) {
  if (!ts) return '';
  return new Date(ts).toLocaleDateString('ru-RU', { day:'2-digit', month:'2-digit', year:'numeric' });
}

function csvRow(...cells) {
  return cells.map(c => {
    const s = String(c ?? '');
    return s.includes(',') || s.includes('"') || s.includes('\n')
      ? '"' + s.replace(/"/g, '""') + '"'
      : s;
  }).join(',');
}

exports.handler = async (event) => {
  blobs.connect(event);
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) {
    return { statusCode: 401, body: 'Unauthorized' };
  }
  if (!isSameOrigin(event)) {
    return { statusCode: 403, body: 'Forbidden' };
  }

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}

  let fromTs, toTs, days;
  if (body.from && body.to) {
    fromTs = Math.max(0, parseInt(body.from, 10));
    toTs   = Math.min(Date.now(), parseInt(body.to, 10));
    days   = Math.max(1, Math.round((toTs - fromTs) / 86400000));
  } else {
    days   = Math.max(1, Math.min(365, parseInt(body.days, 10) || 30));
    toTs   = body.todayOnly ? todayEnd()   : Date.now();
    fromTs = body.todayOnly ? todayStart() : toTs - days * 86400000;
  }

  try {
    // 1. Статистика клиентов
    const custStats = await customers.statsAll(fromTs);

    // 2. Статистика событий сайта — агрегируем по дням
    const eventStats = {};
    const allDates = new Set();

    try {
      const statsStore = blobs.store(STATS_STORE);
      const evListing = await statsStore.list();

      const validBlobs = (evListing.blobs || []).filter(b => {
        const parts = b.key.split('/');
        if (parts.length < 2) return false;
        const dayTs = new Date(parts[1]).getTime();
        return !isNaN(dayTs) && dayTs >= fromTs - 86400000 && dayTs <= toTs;
      });

      const vals = await Promise.all(validBlobs.map(b => statsStore.get(b.key).catch(() => '0')));

      for (let i = 0; i < validBlobs.length; i++) {
        const parts = validBlobs[i].key.split('/');
        const evName = parts[0];
        const date   = parts[1];
        const count  = parseInt(vals[i] || '0', 10) || 0;
        if (!eventStats[evName]) eventStats[evName] = { total: 0, days: {} };
        eventStats[evName].total += count;
        eventStats[evName].days[date] = (eventStats[evName].days[date] || 0) + count;
        allDates.add(date);
      }
    } catch (e) {}

    const pageViews = (eventStats['page_view']      || {}).total || 0;
    const waClicks  = (eventStats['whatsapp_click'] || {}).total || 0;
    const pvDays = (eventStats['page_view']      || {}).days || {};
    const waDays = (eventStats['whatsapp_click'] || {}).days || {};

    // ── Генерация CSV ──────────────────────────────────────────────────────────
    const lines = [];

    // BOM для корректного открытия в Excel
    const BOM = '﻿';

    lines.push(csvRow('ОТЧЁТ CHECHIL'));
    lines.push(csvRow('Период', fmtDate(fromTs) + ' — ' + fmtDate(toTs)));
    lines.push(csvRow('Сформирован', fmtDate(Date.now())));
    lines.push('');

    // Сводная таблица
    lines.push(csvRow('СВОДКА'));
    lines.push(csvRow('Показатель', 'Значение', 'Примечание'));
    lines.push(csvRow('Всего клиентов в базе', custStats.total, 'все время'));
    lines.push(csvRow('Новых клиентов за период', custStats.newInPeriod, `${fmtDate(fromTs)} – ${fmtDate(toTs)}`));
    lines.push(csvRow('Заказов (доставка)', custStats.totalOrders, 'все время'));
    lines.push(csvRow('Оборот (доставка) ₸', custStats.totalSpent, 'все время'));
    lines.push(csvRow('Просмотров сайта (index)', pageViews, `${fmtDate(fromTs)} – ${fmtDate(toTs)}`));
    lines.push(csvRow('Кликов WhatsApp', waClicks, `${fmtDate(fromTs)} – ${fmtDate(toTs)}`));
    lines.push('');

    // Ежедневная разбивка
    lines.push(csvRow('ЕЖЕДНЕВНАЯ РАЗБИВКА'));
    lines.push(csvRow('Дата', 'Просмотры index', 'Клики WhatsApp'));

    // Строим список дат в диапазоне
    const dateList = [];
    const cur = new Date(fromTs); cur.setHours(0,0,0,0);
    const end = new Date(toTs);   end.setHours(0,0,0,0);
    while (cur <= end) {
      dateList.push(cur.toISOString().slice(0, 10));
      cur.setDate(cur.getDate() + 1);
    }

    for (const date of dateList) {
      const pv = pvDays[date] || 0;
      const wa = waDays[date] || 0;
      if (pv || wa) {
        lines.push(csvRow(date, pv, wa));
      }
    }

    const csv = BOM + lines.join('\n');

    const filename = `chechil-report-${new Date(fromTs).toISOString().slice(0,10)}_${new Date(toTs).toISOString().slice(0,10)}.csv`;

    return {
      statusCode: 200,
      headers: {
        'content-type': 'text/csv; charset=utf-8',
        'content-disposition': `attachment; filename="${filename}"`,
        'cache-control': 'no-store',
      },
      body: csv,
    };
  } catch (e) {
    return { statusCode: 500, body: 'Export error: ' + e.message };
  }
};
