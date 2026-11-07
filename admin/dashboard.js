// ─── Дашборд ───
let _dashPeriod = 30;
let _dashFrom   = null; // ms timestamp | null
let _dashTo     = null; // ms timestamp | null

const DASH_PERIODS = [
  { days: 0,   label: 'Сегодня' },
  { days: 7,   label: '7 дней' },
  { days: 30,  label: '30 дней' },
  { days: 90,  label: '90 дней' },
  { days: 365, label: '1 год' },
];

// ── Вспомогательные функции ──────────────────────────────────────────────────

function _todayStart() {
  const d = new Date(); d.setHours(0,0,0,0); return d.getTime();
}

function _dashLabel() {
  if (_dashFrom !== null && _dashTo !== null) {
    const fmt = ts => new Date(ts).toLocaleDateString('ru-RU', { day:'2-digit', month:'2-digit', year:'numeric' });
    return `${fmt(_dashFrom)} – ${fmt(_dashTo)}`;
  }
  return DASH_PERIODS.find(p => p.days === _dashPeriod)?.label || `${_dashPeriod} дней`;
}

function _isToday() { return _dashPeriod === 0 && _dashFrom === null; }
function _isPreset(days) { return days !== 0 && _dashPeriod === days && _dashFrom === null; }
function _isCustom() { return _dashFrom !== null; }

// ── Рендер ───────────────────────────────────────────────────────────────────

async function renderDashboard(days) {
  if (days !== undefined) {
    _dashPeriod = days;
    _dashFrom   = null;
    _dashTo     = null;
  }
  const content = document.getElementById('content');

  const activeStyle  = 'background:var(--y);color:var(--dk);font-weight:700;';
  const normalStyle  = 'background:#fff;color:#555;font-weight:400;';
  const baseStyle    = 'padding:4px 12px;border-radius:20px;border:.5px solid rgba(0,0,0,.12);font-size:12px;cursor:pointer;font-family:inherit;transition:all .15s;';

  const periodBtns = DASH_PERIODS.map(p => {
    const active = p.days === 0 ? _isToday() : _isPreset(p.days);
    return `<button onclick="renderDashboard(${p.days})" style="${baseStyle}${active ? activeStyle : normalStyle}">${p.label}</button>`;
  }).join('');

  const calActive = _isCustom();
  const calLabel  = calActive ? _dashLabel() : '';
  const calBtn    = `<button onclick="_openDatePicker(this)" style="${baseStyle}${calActive ? activeStyle : normalStyle};position:relative">
    ${calActive ? calLabel : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:middle"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'}
  </button>`;

  content.innerHTML = `<div style="max-width:900px;margin:0 auto" id="dash-wrap">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:20px">
      <div style="font-size:15px;font-weight:700">Обзор</div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">
        ${periodBtns}
        ${calBtn}
        <button class="btn btn-sm" onclick="renderDashboard()" style="margin-left:4px">↻</button>
        <button onclick="_exportReport(this)" style="${baseStyle}background:var(--y);color:var(--dk);font-weight:700;margin-left:4px">⬇ CSV</button>
      </div>
    </div>
    <div id="dash-body"><div style="text-align:center;padding:40px;color:#aaa;font-size:13px">Загрузка…</div></div>
  </div>`;

  // ── Фетч данных ──
  let custStats  = { total: 0, totalOrders: 0, totalSpent: 0, newInPeriod: 0 };
  let eventStats = {};
  let bookStats  = null;
  let periodDays = _dashPeriod;

  try {
    const payload = _dashFrom !== null
      ? { from: _dashFrom, to: _dashTo }
      : { days: _dashPeriod === 0 ? 1 : _dashPeriod, todayOnly: _dashPeriod === 0 };

    const res = await fetch('/.netlify/functions/stats-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const d = await res.json();
      custStats  = d.custStats  || custStats;
      eventStats = d.eventStats || {};
      bookStats  = d.bookStats  || null;
      periodDays = d.days       || _dashPeriod;
    }
  } catch (e) {}

  const fmt  = n => Number(n || 0).toLocaleString('ru-RU');
  const fmtK = n => { n = Number(n || 0); return n >= 1000 ? (n / 1000).toFixed(1).replace('.0','') + 'K' : String(n); };
  const periodLabel = _dashLabel();

  const pvDays = (eventStats['page_view']       || {}).days || {};
  const waDays = (eventStats['whatsapp_click']  || {}).days || {};
  const igDays = (eventStats['instagram_dm_click'] || {}).days || {};

  const sparkLine = (periodD, data, color) => {
    const barCount  = Math.min(Math.max(periodD, 1), 30);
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
  const igClicks  = (eventStats['instagram_dm_click'] || {}).total || 0;
  const hasIgSpark = Object.keys(igDays).length > 0;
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
      ${card('📸', 'Кликов Instagram Direct', fmtK(igClicks), hasIgSpark ? '' : 'трекинг только что запущен', hasIgSpark ? sparkLine(periodDays, igDays, '#E1306C') : '')}
    </div>

    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#888;text-transform:uppercase;margin-bottom:10px">Брони столов · ${periodLabel}</div>
    ${bookStats ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:24px">
      ${card('📅', 'Оплаченных броней', fmt(bookStats.paid), `сайт: ${fmt(bookStats.site)} · админ: ${fmt(bookStats.admin)}`, Object.keys(bookStats.days||{}).length ? sparkLine(periodDays, bookStats.days, '#fecc00') : '')}
      ${card('🪑', 'Предстоящих', fmt(bookStats.upcoming), 'оплачены, дата не прошла', '')}
      ${card('💳', 'Депозиты (сайт)', fmt(bookStats.revenue) + ' ₸', 'оплачено онлайн', '')}
      ${card('⏳', 'Не оплачено', fmt(bookStats.pending + bookStats.cancelled), `ожидают: ${fmt(bookStats.pending)} · отменено: ${fmt(bookStats.cancelled)}`, '')}
    </div>` : `<div style="font-size:12.5px;color:#999;margin-bottom:24px">Не удалось загрузить данные броней</div>`}

    <div style="font-size:11px;font-weight:700;letter-spacing:1.2px;color:#888;text-transform:uppercase;margin-bottom:10px">Меню</div>
    <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;margin-bottom:24px">
      ${card('🍽', 'Категорий кухни', fmt(kitchenData.length), kitchenData.reduce((s,c)=>s+c.items.length,0) + ' позиций', '')}
      ${card('🍺', 'Категорий бара', fmt(barData.length), barData.reduce((s,c)=>s+c.items.length,0) + ' позиций', '')}
    </div>`;
}

// ── Date-range picker ────────────────────────────────────────────────────────

let _dpPickStart = null; // Date | null
let _dpPickEnd   = null; // Date | null
let _dpMonth     = null; // Date (first day of displayed month)

function _openDatePicker(anchor) {
  // Закрыть, если уже открыт
  const existing = document.getElementById('_dp_popup');
  if (existing) { existing.remove(); return; }

  _dpPickStart = _dashFrom ? new Date(_dashFrom) : null;
  _dpPickEnd   = _dashTo   ? new Date(_dashTo)   : null;
  _dpMonth     = _dpPickStart ? new Date(_dpPickStart.getFullYear(), _dpPickStart.getMonth(), 1)
                              : new Date(new Date().getFullYear(), new Date().getMonth(), 1);

  const popup = document.createElement('div');
  popup.id = '_dp_popup';
  popup.style.cssText = `
    position:fixed;z-index:9999;background:#fff;border-radius:16px;
    box-shadow:0 8px 32px rgba(0,0,0,.18);padding:16px;
    font-family:inherit;min-width:280px;
  `;

  // Позиционируем под кнопкой
  const rect = anchor.getBoundingClientRect();
  const top  = rect.bottom + 8;
  const left = Math.min(rect.left, window.innerWidth - 300);
  popup.style.top  = top + 'px';
  popup.style.left = Math.max(8, left) + 'px';

  document.body.appendChild(popup);
  _dpRender();

  // Клик вне — закрыть
  const onOut = e => {
    if (!document.getElementById('_dp_popup')?.contains(e.target) && !anchor.contains(e.target)) {
      document.getElementById('_dp_popup')?.remove();
      document.removeEventListener('mousedown', onOut);
    }
  };
  setTimeout(() => document.addEventListener('mousedown', onOut), 0);
}

function _dpRender() {
  const popup = document.getElementById('_dp_popup');
  if (!popup) return;

  const y = _dpMonth.getFullYear();
  const m = _dpMonth.getMonth(); // 0-based
  const firstDay = new Date(y, m, 1).getDay(); // 0=вс
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const today = new Date(); today.setHours(0,0,0,0);

  const MONTHS = ['Январь','Февраль','Март','Апрель','Май','Июнь',
                  'Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  const WDAYS  = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

  // Сдвигаем: 0=вс → 6, 1=пн → 0 ...
  const startOffset = (firstDay + 6) % 7;

  let cells = '';
  // Пустые ячейки в начале
  for (let i = 0; i < startOffset; i++) cells += `<div></div>`;

  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(y, m, d);
    const isToday = date.getTime() === today.getTime();
    const isFuture = date > today;

    let bg = 'transparent', color = isFuture ? '#ccc' : '#222', fw = '400', radius = '50%';

    if (_dpPickStart && _dpPickEnd) {
      const ts = date.getTime();
      const s  = new Date(_dpPickStart); s.setHours(0,0,0,0);
      const e  = new Date(_dpPickEnd);   e.setHours(0,0,0,0);
      if (ts === s.getTime()) { bg = 'var(--y)'; color = 'var(--dk)'; fw = '700'; }
      else if (ts === e.getTime()) { bg = 'var(--y)'; color = 'var(--dk)'; fw = '700'; }
      else if (ts > s.getTime() && ts < e.getTime()) { bg = '#fff9c4'; color = '#333'; radius = '0'; }
    } else if (_dpPickStart) {
      const s = new Date(_dpPickStart); s.setHours(0,0,0,0);
      if (date.getTime() === s.getTime()) { bg = 'var(--y)'; color = 'var(--dk)'; fw = '700'; }
    }

    if (isToday && bg === 'transparent') color = 'var(--y)';

    cells += `<div onclick="_dpClick(${y},${m},${d})" style="
      display:flex;align-items:center;justify-content:center;
      width:32px;height:32px;border-radius:${radius};
      background:${bg};color:${color};font-weight:${fw};
      font-size:12px;cursor:${isFuture?'default':'pointer'};
      transition:background .1s;
      ${!isFuture && bg==='transparent'?'&:hover{background:#f5f5f5}':''}
    " ${isFuture ? '' : `onmouseover="this.style.opacity='.8'" onmouseout="this.style.opacity='1'"`}>${d}</div>`;
  }

  const canApply = _dpPickStart && _dpPickEnd;
  const applyStyle = canApply
    ? 'background:var(--y);color:var(--dk);cursor:pointer;opacity:1'
    : 'background:#eee;color:#aaa;cursor:default;opacity:.6';

  popup.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
      <button onclick="_dpPrevMonth()" style="background:none;border:none;cursor:pointer;font-size:16px;padding:4px 8px;border-radius:8px;color:#444" onmouseover="this.style.background='#f5f5f5'" onmouseout="this.style.background='none'">‹</button>
      <div style="font-size:13px;font-weight:700">${MONTHS[m]} ${y}</div>
      <button onclick="_dpNextMonth()" style="background:none;border:none;cursor:pointer;font-size:16px;padding:4px 8px;border-radius:8px;color:#444" onmouseover="this.style.background='#f5f5f5'" onmouseout="this.style.background='none'">›</button>
    </div>
    <div style="display:grid;grid-template-columns:repeat(7,32px);gap:2px;margin-bottom:8px">
      ${WDAYS.map(w => `<div style="text-align:center;font-size:10px;color:#aaa;font-weight:600;height:20px;display:flex;align-items:center;justify-content:center">${w}</div>`).join('')}
      ${cells}
    </div>
    <div style="font-size:11px;color:#aaa;text-align:center;min-height:16px;margin-bottom:10px">
      ${_dpPickStart && _dpPickEnd
        ? _fmtDate(_dpPickStart) + ' — ' + _fmtDate(_dpPickEnd)
        : _dpPickStart
          ? 'Выберите конец периода'
          : 'Выберите начало периода'}
    </div>
    <div style="display:flex;gap:8px">
      <button onclick="_dpClear()" style="flex:1;padding:8px;border-radius:10px;border:.5px solid #ddd;background:#fff;cursor:pointer;font-size:12px;font-family:inherit;color:#666">Сбросить</button>
      <button onclick="_dpApply()" style="flex:1;padding:8px;border-radius:10px;border:none;font-size:12px;font-family:inherit;font-weight:700;${applyStyle}">Применить</button>
    </div>`;
}

function _fmtDate(d) {
  return d.toLocaleDateString('ru-RU', { day:'2-digit', month:'2-digit', year:'numeric' });
}

function _dpClick(y, m, d) {
  const clicked = new Date(y, m, d);
  if (clicked > new Date()) return; // будущее — игнорируем

  if (!_dpPickStart || (_dpPickStart && _dpPickEnd)) {
    _dpPickStart = clicked;
    _dpPickEnd   = null;
  } else {
    if (clicked < _dpPickStart) {
      _dpPickEnd   = _dpPickStart;
      _dpPickStart = clicked;
    } else {
      _dpPickEnd = clicked;
    }
  }
  _dpRender();
}

function _dpPrevMonth() {
  _dpMonth = new Date(_dpMonth.getFullYear(), _dpMonth.getMonth() - 1, 1);
  _dpRender();
}

function _dpNextMonth() {
  const next = new Date(_dpMonth.getFullYear(), _dpMonth.getMonth() + 1, 1);
  if (next <= new Date()) { _dpMonth = next; _dpRender(); }
}

function _dpClear() {
  _dpPickStart = null;
  _dpPickEnd   = null;
  document.getElementById('_dp_popup')?.remove();
  _dashFrom = null;
  _dashTo   = null;
  renderDashboard(30);
}

function _dpApply() {
  if (!_dpPickStart || !_dpPickEnd) return;
  const from = new Date(_dpPickStart); from.setHours(0, 0, 0, 0);
  const to   = new Date(_dpPickEnd);   to.setHours(23, 59, 59, 999);
  _dashFrom   = from.getTime();
  _dashTo     = to.getTime();
  _dashPeriod = -1;
  document.getElementById('_dp_popup')?.remove();
  renderDashboard();
}

// ── Экспорт отчёта ──────────────────────────────────────────────────────────

async function _exportReport(btn) {
  const orig = btn.textContent;
  btn.textContent = '⏳ …';
  btn.disabled = true;

  try {
    const payload = _dashFrom !== null
      ? { from: _dashFrom, to: _dashTo }
      : { days: _dashPeriod === 0 ? 1 : _dashPeriod, todayOnly: _dashPeriod === 0 };

    const res = await fetch('/.netlify/functions/report-export', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) throw new Error('Ошибка сервера: ' + res.status);

    const blob = await res.blob();
    const disposition = res.headers.get('content-disposition') || '';
    const nameMatch = disposition.match(/filename="([^"]+)"/);
    const filename = nameMatch ? nameMatch[1] : 'chechil-report.csv';

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  } catch (e) {
    alert('Не удалось выгрузить отчёт: ' + e.message);
  } finally {
    btn.textContent = orig;
    btn.disabled = false;
  }
}
