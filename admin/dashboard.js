// ─── Дашборд SHOT BAR ───
// Сегодня в баре · воронка таплинка · брони · гости · меню.
let _dashPeriod = 7;
let _dashFrom   = null; // ms timestamp | null
let _dashTo     = null; // ms timestamp | null

const DASH_PERIODS = [
  { days: 0,   label: 'Сегодня' },
  { days: 7,   label: '7 дней' },
  { days: 30,  label: '30 дней' },
  { days: 90,  label: '90 дней' },
  { days: 365, label: 'Год' },
];

// Ссылки таплинка → событие трекинга (netlify/functions/track.js)
const TAPLINK_EVENTS = [
  { ev: 'whatsapp_click',     label: 'Бронь в WhatsApp', main: true },
  { ev: 'menu_click',         label: 'Шот-карта' },
  { ev: 'instagram_dm_click', label: 'Instagram' },
  { ev: 'afisha_click',       label: 'Афиша недели' },
  { ev: 'call_click',         label: 'Звонок' },
  { ev: 'gis_click',          label: '2ГИС — маршрут' },
];

(function injectDashCss() {
  if (document.getElementById('dash-css')) return;
  const st = document.createElement('style');
  st.id = 'dash-css';
  st.textContent = `
  .dsh{max-width:980px;margin:0 auto;font-variant-numeric:tabular-nums}
  .dsh-top{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px}
  .dsh-h{font-family:'Enthalpy 298',sans-serif;font-size:34px;line-height:1;text-transform:uppercase;color:#0B0B0C}
  .dsh-h em{font-style:normal;color:#B20305}
  .dsh-per{display:flex;gap:4px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid rgba(11,11,12,.08);border-radius:12px;padding:4px}
  .dsh-per button{border:0;background:none;padding:6px 11px;border-radius:9px;font:inherit;font-size:12.5px;color:#5c5a57;cursor:pointer;min-height:32px}
  .dsh-per button.on{background:#0B0B0C;color:#F2EFEA;font-weight:600}
  .dsh-per .sep{width:1px;height:18px;background:rgba(11,11,12,.1);margin:0 2px}
  .dsh-sec{font-family:'Enthalpy 298',sans-serif;font-size:21px;text-transform:uppercase;color:#0B0B0C;margin:28px 0 10px;display:flex;align-items:baseline;gap:10px}
  .dsh-sec small{font-family:'Onest',sans-serif;font-size:12px;text-transform:none;color:#8a8784;font-weight:400}
  .dsh-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
  .dsh-card{background:#fff;border:1px solid rgba(11,11,12,.07);border-radius:14px;padding:16px 18px;display:flex;flex-direction:column;gap:4px;min-height:108px}
  .dsh-v{font-size:30px;font-weight:700;letter-spacing:-.02em;line-height:1.05;color:#0B0B0C}
  .dsh-l{font-size:13px;font-weight:600;color:#3a3836}
  .dsh-s{font-size:11.5px;color:#8a8784}
  .dsh-spark{display:flex;align-items:flex-end;gap:2px;height:30px;margin-top:auto;padding-top:8px}
  .dsh-spark i{flex:1;min-width:2px;max-width:14px;border-radius:2px;background:rgba(178,3,5,.28)}
  .dsh-spark i.last{background:#B20305}

  .dsh-tonight{position:relative;overflow:hidden;border-radius:18px;padding:22px 24px;color:#F2EFEA;
    background:radial-gradient(90% 120% at 90% -20%,rgba(178,3,5,.6),transparent 60%),linear-gradient(150deg,#3a040b,#1A0507 60%,#0B0B0C);
    display:grid;grid-template-columns:1fr auto;gap:16px;align-items:end}
  .dsh-tonight .ghost{position:absolute;right:12px;top:-26px;font-family:'Enthalpy 298',sans-serif;font-size:170px;line-height:1;color:transparent;-webkit-text-stroke:1px rgba(242,239,234,.08);pointer-events:none}
  .dsh-eye{font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:rgba(242,239,234,.6)}
  .dsh-eye b{color:#ff4a55;font-weight:600}
  .dsh-ev{font-family:'Enthalpy 298',sans-serif;font-size:46px;line-height:.95;text-transform:uppercase;margin-top:10px}
  .dsh-ev span{color:#E21220}
  .dsh-evd{font-family:'Cormorant Garamond',Georgia,serif;font-style:italic;font-size:19px;color:#C9CBCE;margin-top:6px}
  .dsh-meta{display:flex;gap:24px;margin-top:16px;padding-top:12px;border-top:1px solid rgba(226,18,32,.3)}
  .dsh-meta span{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:rgba(242,239,234,.55)}
  .dsh-meta strong{display:block;font-family:'Enthalpy 298',sans-serif;font-weight:400;font-size:20px;text-transform:uppercase;margin-top:2px}
  .dsh-acts{display:flex;flex-direction:column;gap:6px;position:relative}
  .dsh-acts a,.dsh-acts button{display:flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:0 14px;border-radius:10px;font:inherit;font-size:13px;font-weight:600;text-decoration:none;cursor:pointer;white-space:nowrap;border:1px solid rgba(242,239,234,.18);color:#F2EFEA;background:rgba(11,11,12,.35)}
  .dsh-acts a.pri{background:#B20305;border-color:#B20305}

  .dsh-funnel{background:#fff;border:1px solid rgba(11,11,12,.07);border-radius:14px;padding:6px 18px}
  .fn-row{display:grid;grid-template-columns:150px 1fr 64px 52px;align-items:center;gap:12px;padding:11px 0;border-bottom:1px solid rgba(11,11,12,.06)}
  .fn-row:last-child{border-bottom:0}
  .fn-l{font-size:13.5px;font-weight:500;color:#26241f}
  .fn-l.main{font-weight:700}
  .fn-bar{height:8px;border-radius:99px;background:#f1eeea;overflow:hidden}
  .fn-bar i{display:block;height:100%;border-radius:99px;background:#5A0710}
  .fn-row.main .fn-bar i{background:#B20305}
  .fn-n{text-align:right;font-weight:700;font-size:14px;color:#0B0B0C}
  .fn-p{text-align:right;font-size:12px;color:#8a8784}
  .fn-head{display:flex;justify-content:space-between;align-items:baseline;padding:12px 0 6px;border-bottom:1px solid rgba(11,11,12,.08)}
  .fn-head b{font-size:28px;font-weight:700;color:#0B0B0C}
  .fn-head span{font-size:12.5px;color:#8a8784}
  .dsh-empty{font-size:12.5px;color:#8a8784;padding:14px 0}
  .dsh-btn{border:1px solid rgba(11,11,12,.12);background:#fff;border-radius:10px;min-height:36px;padding:0 12px;font:inherit;font-size:12.5px;cursor:pointer;color:#26241f}
  .dsh-btn.red{background:#B20305;border-color:#B20305;color:#F2EFEA;font-weight:600}
  @media (max-width:640px){
    .dsh-tonight{grid-template-columns:1fr}
    .dsh-acts{flex-direction:row;flex-wrap:wrap}
    .fn-row{grid-template-columns:110px 1fr 48px 40px;gap:8px}
    .dsh-ev{font-size:38px}
  }`;
  document.head.appendChild(st);
  if (!document.getElementById('dash-fonts')) {
    const l = document.createElement('link');
    l.id = 'dash-fonts'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,400&display=swap';
    document.head.appendChild(l);
  }
})();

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

// Бар живёт после полуночи: до 6 утра считаем вчерашний вечер
function _barDay() { const d = new Date(); if (d.getHours() < 6) d.setDate(d.getDate() - 1); return d; }

function _dashTonightHtml() {
  const DAYS = ['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'];
  const FULL = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
  const bd = _barDay(), wd = bd.getDay();
  const s = (typeof indexSettings === 'object' && indexSettings) || {};
  const ev = ((typeof promosData === 'object' && promosData && promosData.daily) || []).find(d => (+d.day % 7) === wd);
  const words = String(ev?.name || 'Без события').trim().split(/\s+/);
  const title = words.length > 1
    ? `${escH(words.slice(0,-1).join(' '))} <span>${escH(words[words.length-1])}</span>`
    : escH(words[0]);
  const openT = s.hoursOpen || '18:00';
  return `
  <div class="dsh-tonight">
    <div class="ghost" aria-hidden="true">${DAYS[wd]}</div>
    <div style="position:relative">
      <div class="dsh-eye"><b>Сегодня в баре</b> · ${FULL[wd]}, ${bd.toLocaleDateString('ru-RU',{day:'numeric',month:'long'})}</div>
      <div class="dsh-ev">${title}</div>
      ${ev?.desc ? `<div class="dsh-evd">${escH(ev.desc)}</div>` : `<div class="dsh-evd">Добавьте событие дня в «Афиша и акции»</div>`}
      <div class="dsh-meta">
        <div><span>Старт</span><strong>${escH(ev?.time || openT)}</strong></div>
        <div><span>Открыто</span><strong>${escH(openT)}–${escH(s.hoursClose || '04:00')}</strong></div>
        ${ev?.badge ? `<div><span>Метка</span><strong>${escH(ev.badge)}</strong></div>` : ''}
      </div>
    </div>
    <div class="dsh-acts">
      <a class="pri" href="/" target="_blank" rel="noopener">Открыть таплинк ↗</a>
      <a href="/menu.html" target="_blank" rel="noopener">Шот-карта ↗</a>
      <button type="button" onclick="switchTab('promos')">Изменить афишу</button>
    </div>
  </div>`;
}

// ── Рендер ───────────────────────────────────────────────────────────────────

async function renderDashboard(days) {
  if (days !== undefined) {
    _dashPeriod = days;
    _dashFrom   = null;
    _dashTo     = null;
  }
  const content = document.getElementById('content');

  const periodBtns = DASH_PERIODS.map(p => {
    const on = p.days === 0 ? _isToday() : _isPreset(p.days);
    return `<button type="button" class="${on ? 'on' : ''}" onclick="renderDashboard(${p.days})">${p.label}</button>`;
  }).join('');
  const calOn = _isCustom();
  const calBtn = `<button type="button" class="${calOn ? 'on' : ''}" onclick="_openDatePicker(this)" aria-label="Выбрать период">
    ${calOn ? escH(_dashLabel()) : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-2px"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>'}
  </button>`;

  content.innerHTML = `<div class="dsh" id="dash-wrap">
    ${_dashTonightHtml()}
    <div class="dsh-top" style="margin-top:26px">
      <div class="dsh-h">Цифры <em>бара</em></div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <div class="dsh-per">${periodBtns}<span class="sep"></span>${calBtn}</div>
        <button type="button" class="dsh-btn" onclick="renderDashboard()" aria-label="Обновить">↻</button>
        <button type="button" class="dsh-btn red" onclick="_exportReport(this)">CSV</button>
      </div>
    </div>
    <div id="dash-body"><div class="dsh-empty" style="text-align:center;padding:40px">Загрузка…</div></div>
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
  const fmtK = n => { n = Number(n || 0); return n >= 10000 ? (n / 1000).toFixed(1).replace('.0','') + 'K' : fmt(n); };
  const periodLabel = _dashLabel();
  const ev = name => eventStats[name] || { total: 0, days: {} };

  const spark = (periodD, data) => {
    if (!data || !Object.keys(data).length) return '';
    const barCount  = Math.min(Math.max(periodD, 1), 30);
    const groupSize = Math.ceil(Math.max(periodD, 1) / barCount);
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
    return `<div class="dsh-spark">${buckets.map((b, i) =>
      `<i class="${i === buckets.length - 1 ? 'last' : ''}" title="${b.label}: ${b.sum}" style="height:${Math.max(Math.round((b.sum / max) * 28), 2)}px"></i>`
    ).join('')}</div>`;
  };

  const card = (label, value, sub, sparkHtml) => `
    <div class="dsh-card">
      <div class="dsh-v">${value}</div>
      <div class="dsh-l">${label}</div>
      ${sub ? `<div class="dsh-s">${sub}</div>` : ''}
      ${sparkHtml || ''}
    </div>`;

  // ── Воронка таплинка ──
  const views = ev('page_view').total;
  const clicks = TAPLINK_EVENTS.map(t => ({ ...t, n: ev(t.ev).total }));
  const maxClick = Math.max(...clicks.map(c => c.n), 1);
  const totalClicks = clicks.reduce((s, c) => s + c.n, 0);
  const pct = n => views ? Math.round(n / views * 100) + '%' : '—';
  const funnel = `
    <div class="dsh-funnel">
      <div class="fn-head"><div><b>${fmtK(views)}</b> <span>открытий таплинка</span></div><span>${fmtK(totalClicks)} кликов · CTR ${pct(totalClicks)}</span></div>
      ${clicks.map(c => `
        <div class="fn-row${c.main ? ' main' : ''}">
          <div class="fn-l${c.main ? ' main' : ''}">${c.label}</div>
          <div class="fn-bar"><i style="width:${Math.round(c.n / maxClick * 100)}%"></i></div>
          <div class="fn-n">${fmtK(c.n)}</div>
          <div class="fn-p">${pct(c.n)}</div>
        </div>`).join('')}
      ${!views && !totalClicks ? `<div class="dsh-empty">Пока нет данных за ${periodLabel.toLowerCase()} — клики начнут считаться, как только таплинк поставят в шапку Instagram.</div>` : ''}
    </div>`;

  // ── Меню ──
  const countItems = list => list.reduce((s, c) => s + (c.items || []).filter(i => !i.hidden).length, 0);
  const countHidden = list => list.reduce((s, c) => s + (c.items || []).filter(i => i.hidden).length + (c.hidden ? 1 : 0), 0);
  const barItems = countItems(barData), kitItems = countItems(kitchenData);
  const hiddenAll = countHidden(barData) + countHidden(kitchenData);

  const dash = document.getElementById('dash-body');
  if (!dash) return;
  dash.innerHTML = `
    <div class="dsh-sec">Таплинк <small>${periodLabel}</small></div>
    <div class="dsh-grid" style="margin-bottom:10px">
      ${card('Открытий таплинка', fmtK(views), '', spark(periodDays, ev('page_view').days))}
      ${card('Броней через WhatsApp', fmtK(ev('whatsapp_click').total), `конверсия ${pct(ev('whatsapp_click').total)}`, spark(periodDays, ev('whatsapp_click').days))}
      ${card('Открыли шот-карту', fmtK(ev('menu_click').total), `конверсия ${pct(ev('menu_click').total)}`, spark(periodDays, ev('menu_click').days))}
    </div>
    ${funnel}

    <div class="dsh-sec">Брони столов <small>${periodLabel}</small></div>
    ${bookStats ? `<div class="dsh-grid">
      ${card('Броней', fmt(bookStats.paid), `сайт: ${fmt(bookStats.site)} · админ: ${fmt(bookStats.admin)}`, spark(periodDays, bookStats.days))}
      ${card('Предстоящих', fmt(bookStats.upcoming), 'дата ещё впереди', '')}
      ${card('Депозиты', fmt(bookStats.revenue) + ' ₸', 'оплачено онлайн', '')}
      ${card('Не подтверждено', fmt(bookStats.pending + bookStats.cancelled), `ждут: ${fmt(bookStats.pending)} · отмена: ${fmt(bookStats.cancelled)}`, '')}
    </div>` : `<div class="dsh-empty">Брони пока не подключены или не загрузились</div>`}

    <div class="dsh-sec">Гости</div>
    <div class="dsh-grid">
      ${card('Гостей в базе', fmt(custStats.total), 'всего', '')}
      ${card('Новых гостей', fmt(custStats.newInPeriod), `за ${periodLabel.toLowerCase()}`, '')}
    </div>

    <div class="dsh-sec">Меню</div>
    <div class="dsh-grid">
      ${card('Позиций в баре', fmt(barItems), `${barData.filter(c => !c.hidden).length} категорий`, '')}
      ${card('Позиций на кухне', fmt(kitItems), `${kitchenData.filter(c => !c.hidden).length} категорий`, '')}
      ${card('Скрыто', fmt(hiddenAll), hiddenAll ? 'позиций и категорий в стопе' : 'всё в продаже', '')}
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
      if (ts === s.getTime()) { bg = '#B20305'; color = '#F2EFEA'; fw = '700'; }
      else if (ts === e.getTime()) { bg = '#B20305'; color = '#F2EFEA'; fw = '700'; }
      else if (ts > s.getTime() && ts < e.getTime()) { bg = '#f8dcdc'; color = '#333'; radius = '0'; }
    } else if (_dpPickStart) {
      const s = new Date(_dpPickStart); s.setHours(0,0,0,0);
      if (date.getTime() === s.getTime()) { bg = '#B20305'; color = '#F2EFEA'; fw = '700'; }
    }

    if (isToday && bg === 'transparent') color = '#B20305';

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
    ? 'background:#B20305;color:#F2EFEA;cursor:pointer;opacity:1'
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
    const filename = nameMatch ? nameMatch[1] : 'shotbar-report.csv';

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
