// ─── Дашборд ───
let _dashPeriod = 30;

const DASH_PERIODS = [
  { days: 7,   label: '7 дней' },
  { days: 30,  label: '30 дней' },
  { days: 90,  label: '90 дней' },
  { days: 365, label: '1 год' },
];

async function renderDashboard(days) {
  if (days !== undefined) _dashPeriod = days;
  const content = document.getElementById('content');

  // Рендерим скелет с селектором периода сразу, данные догрузим
  const periodBtns = DASH_PERIODS.map(p =>
    `<button onclick="renderDashboard(${p.days})" style="padding:4px 12px;border-radius:20px;border:.5px solid rgba(0,0,0,.12);background:${_dashPeriod===p.days?'var(--y)':'#fff'};color:${_dashPeriod===p.days?'var(--dk)':'#555'};font-size:12px;font-weight:${_dashPeriod===p.days?'700':'400'};cursor:pointer;font-family:inherit;transition:all .15s">${p.label}</button>`
  ).join('');

  content.innerHTML = `<div style="max-width:900px;margin:0 auto" id="dash-wrap">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:20px">
      <div style="font-size:15px;font-weight:700">Обзор</div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        ${periodBtns}
        <button class="btn btn-sm" onclick="renderDashboard()" style="margin-left:4px">↻</button>
      </div>
    </div>
    <div id="dash-body"><div style="text-align:center;padding:40px;color:#aaa;font-size:13px">Загрузка…</div></div>
  </div>`;

  let custStats = { total: 0, totalOrders: 0, totalSpent: 0, newInPeriod: 0 };
  let eventStats = {};
  let periodDays = _dashPeriod;
  try {
    const res = await fetch('/.netlify/functions/stats-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ days: _dashPeriod }),
    });
    if (res.ok) {
      const d = await res.json();
      custStats  = d.custStats  || custStats;
      eventStats = d.eventStats || {};
      periodDays = d.days       || _dashPeriod;
    }
  } catch (e) {}

  const fmt  = n => Number(n || 0).toLocaleString('ru-RU');
  const fmtK = n => { n = Number(n || 0); return n >= 1000 ? (n / 1000).toFixed(1).replace('.0','') + 'K' : String(n); };
  const periodLabel = DASH_PERIODS.find(p => p.days === periodDays)?.label || `${periodDays} дней`;

  const pvDays = (eventStats['page_view']       || {}).days || {};
  const waDays = (eventStats['whatsapp_click']  || {}).days || {};

  // Спарклайн: до 30 столбцов, при периоде > 30 — группируем
  const sparkLine = (periodD, data, color) => {
    const barCount  = Math.min(periodD, 30);
    const groupSize = Math.ceil(periodD / barCount);
    const buckets = Array.from({ length: barCount }, (_, bi) => {
      const startOff = (barCount - 1 - bi) * groupSize;
      let sum = 0, label = '';
      for (let j = 0; j < groupSize; j++) {
        const dd = new Date(); dd.setDate(dd.getDate() - (startOff + j));
        const key = dd.toISOString().slice(0, 10);
        sum += data[key] || 0;
        if (j === 0) label = key;
      }
      return { sum, label };
    });
    const max = Math.max(...buckets.map(b => b.sum), 1);
    return buckets.map((b, i) => {
      const h = Math.max(Math.round((b.sum / max) * 28), 2);
      const isLast = i === buckets.length - 1;
      const tip = groupSize > 1 ? `${b.label} +${groupSize-1}д: ${b.sum}` : `${b.label}: ${b.sum}`;
      return `<div title="${tip}" style="flex:1;min-width:2px;max-width:14px;height:${h}px;background:${isLast?color:color+'77'};border-radius:2px;align-self:flex-end"></div>`;
    }).join('');
  };

  const waClicks  = (eventStats['whatsapp_click'] || {}).total || 0;
  const pageViews = (eventStats['page_view']       || {}).total || 0;
  const hasWaSpark = Object.keys(waDays).length > 0;
  const hasPvSpark = Object.keys(pvDays).length > 0;

  const card = (icon, label, value, sub, sparkHtml) => `
    <div style="background:#fff;border:.5px solid rgba(0,0,0,.08);border-radius:14px;padding:18px 20px;display:flex;flex-direction:column;gap:5px">
      <div style="font-size:20px">${icon}</div>
      <div style="font-size:28px;font-weight:800;letter-spacing:-1px;line-height:1">${value}</div>
      <div style="font-size:13px;font-weight:600;color:#444;margin-top:2px">${label}</div>
      ${sub ? `<div style="font-size:11.5px;color:#999">${sub}</div>` : ''}
      ${sparkHtml ? `<div style="display:flex;align-items:flex-end;gap:2px;height:30px;margin-top:6px">${sparkHtml}</div>` : ''}
    </div>`;

  const dash = document.getElementById('dash-body');
  if (!dash) return;
  dash.innerHTML = `
    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#888;text-transform:uppercase;margin-bottom:10px">Доставка · Telegram-бот</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:24px">
      ${card('👥', 'Клиентов в базе', fmt(custStats.total), 'всего в базе', '')}
      ${card('🆕', 'Новых клиентов', fmt(custStats.newInPeriod), `за ${periodLabel}`, '')}
      ${card('📦', 'Заказов (доставка)', fmt(custStats.totalOrders), 'за всё время', '')}
      ${card('💰', 'Оборот (доставка)', fmt(Math.round(custStats.totalSpent)) + ' ₸', 'за всё время', '')}
    </div>

    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#888;text-transform:uppercase;margin-bottom:10px">Сайт · Главная страница · ${periodLabel}</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:24px">
      ${card('👁', 'Просмотров index', fmtK(pageViews), hasPvSpark ? '' : 'трекинг только что запущен', hasPvSpark ? sparkLine(periodDays, pvDays, '#fecc00') : '')}
      ${card('💬', 'Кликов WhatsApp', fmtK(waClicks), hasWaSpark ? '' : 'трекинг только что запущен', hasWaSpark ? sparkLine(periodDays, waDays, '#25d366') : '')}
    </div>

    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#888;text-transform:uppercase;margin-bottom:10px">Меню</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:24px">
      ${card('🍽', 'Категорий кухни', fmt(kitchenData.length), kitchenData.reduce((s,c)=>s+c.items.length,0) + ' позиций', '')}
      ${card('🍺', 'Категорий бара', fmt(barData.length), barData.reduce((s,c)=>s+c.items.length,0) + ' позиций', '')}
    </div>`;
}
