// ─── Вкладка «Брони»: настройки бронирования столов + ручная постановка на бронь ───
const BK_KEYS = ['BOOKING_DEPOSIT_TABLE','BOOKING_DEPOSIT_VIP','BOOKING_MAX_DAYS','BOOKING_HOLD_SECONDS'];
let _bkClosed = [];   // закрытые даты (YYYY-MM-DD)
let _bkDate = '';
let _bkTables = [];

async function renderBookingPage() {
  const content = document.getElementById('content');
  content.innerHTML = '<div class="empty"><div class="eem">🪑</div><h3>Загрузка…</h3></div>';
  let op;
  try {
    const res = await fetch('/.netlify/functions/settings-get', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) throw new Error('Не удалось загрузить настройки');
    op = (await res.json()).operational || {};
  } catch (e) { content.innerHTML = '<div class="empty"><div class="eem">⚠️</div><h3>' + escH(e.message) + '</h3></div>'; return; }

  _bkClosed = String(op.BOOKING_CLOSED_DATES || '').split(/[\s,;]+/).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d)).sort();
  const today = new Date(Date.now() + 5 * 3600000).toISOString().slice(0, 10);
  if (!_bkDate || _bkDate < today) _bkDate = today;

  const num = (key, label, hint, unit) => `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;font-size:13px;margin-bottom:4px">${label}</label>
    <div style="display:flex;align-items:center;gap:8px"><input id="bk-${key}" type="number" min="0" value="${escH(op[key] != null ? op[key] : '')}" style="width:160px;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px"><span style="font-size:13px;color:#777">${unit}</span></div>
    <div style="font-size:11px;color:#999;margin-top:3px">${hint}</div></div>`;
  const card = (title, body) => `<div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:18px;margin-bottom:16px"><h3 style="margin:0 0 14px;font-size:15px">${title}</h3>${body}</div>`;
  const inp = 'padding:8px 10px;border:1px solid #ddd;border-radius:8px;font-size:13px';

  const wa = op.BOOKING_MODE === 'whatsapp';
  content.innerHTML = `<div style="max-width:720px;margin:0 auto">
    ${card('🔀 Способ брони на сайте',
      `<div style="font-size:12px;color:#999;margin-bottom:10px">Kaspi — гость вносит депозит. WhatsApp — гость выбирает стол/дату/время, кнопка «Бронь» открывает WhatsApp с готовым сообщением (без оплаты, стол на сайте не блокируется).</div>
       <select id="bk-BOOKING_MODE" style="${inp};min-width:240px;margin-bottom:12px"><option value="kaspi"${wa ? '' : ' selected'}>💳 Оплата депозита через Kaspi</option><option value="whatsapp"${wa ? ' selected' : ''}>💬 Бронь через WhatsApp</option></select>
       <div><label style="display:block;font-weight:600;font-size:13px;margin-bottom:4px">Номер WhatsApp</label>
       <input id="bk-BOOKING_WHATSAPP" type="tel" value="${escH(op.BOOKING_WHATSAPP || '')}" placeholder="77011234567" style="${inp};width:200px"></div>
       <div style="font-size:11px;color:#999;margin:3px 0 12px">В международном формате, только цифры (например 77011234567).</div>
       <button class="btn btn-y" onclick="saveBookingMode()" style="padding:11px 20px">💾 Сохранить</button>`)}
    ${card('💰 Сумма брони и сроки',
      num('BOOKING_DEPOSIT_TABLE', 'Депозит за обычный стол', 'идёт в счёт клиента; сумма выставляется в Kaspi', '₸') +
      num('BOOKING_DEPOSIT_VIP', 'Депозит за VIP', '', '₸') +
      num('BOOKING_MAX_DAYS', 'Бронь открыта на дней вперёд', 'от 1 до 365; клиент не сможет выбрать дату дальше', 'дн.') +
      num('BOOKING_HOLD_SECONDS', 'Удержание стола на время оплаты', 'от 30 до 900 секунд (по умолчанию 120)', 'сек.') +
      `<button class="btn btn-y" onclick="saveBookingSettings()" style="padding:11px 20px">💾 Сохранить</button>`)}
    ${card('📅 Даты, закрытые для брони',
      `<div style="font-size:12px;color:#999;margin-bottom:10px">Закрытая дата видна клиенту, но выбрать стол на неё нельзя (спецмероприятие, выходной, ремонт). Уже сделанные брони не отменяются.</div>
       <div id="bk-closed" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px"></div>
       <div style="display:flex;gap:8px;flex-wrap:wrap">
         <input id="bk-closed-from" type="date" min="${today}" style="${inp}"><span style="align-self:center">—</span>
         <input id="bk-closed-to" type="date" min="${today}" style="${inp}">
         <button type="button" onclick="bookingCloseAdd()" style="padding:8px 14px;background:#ffe57f;border:1px solid #ffd600;border-radius:8px;cursor:pointer;font-weight:600">+ Закрыть</button>
       </div>
       <div style="font-size:11px;color:#999;margin-top:4px">Одна дата — заполните только первое поле; диапазон — оба.</div>`)}
    ${card('🪑 Поставить стол на бронь вручную',
      `<div style="font-size:12px;color:#999;margin-bottom:10px">Для броней по телефону и гостей «с улицы»: стол сразу занят на сайте (без оплаты). Клиентские брони тоже видны здесь.</div>
       <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px">
         <input id="bk-date" type="date" min="${today}" value="${_bkDate}" onchange="bookingDateChanged(this.value)" style="${inp}">
         <button type="button" class="btn" onclick="loadBookingList()" style="padding:8px 14px">↻ Обновить</button>
       </div>
       <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px">
         <select id="bk-table" style="${inp};min-width:150px"></select>
         <input id="bk-time" type="time" step="7200" title="Время прихода (стол держится 2 часа; пусто — на весь день)" style="${inp};width:110px">
        <input id="bk-name" placeholder="Имя гостя" maxlength="60" style="${inp};flex:1;min-width:130px">
         <input id="bk-phone" placeholder="Телефон" maxlength="30" style="${inp};width:150px">
         <button type="button" class="btn btn-y" onclick="bookingAdd()" style="padding:8px 16px">+ Забронировать</button>
       </div>
       <div id="bk-list"></div>`)}
  </div>`;
  _renderClosedDates();
  loadBookingList();
}

function _renderClosedDates() {
  const box = document.getElementById('bk-closed');
  if (!box) return;
  box.innerHTML = _bkClosed.length ? _bkClosed.map(d => `<span style="display:inline-flex;align-items:center;gap:6px;background:#fee2e2;border:1px solid #fca5a5;border-radius:8px;padding:4px 6px 4px 10px;font-size:13px">${escH(d.split('-').reverse().join('.'))}
      <button type="button" onclick="bookingCloseRemove('${escH(d)}')" style="background:none;border:none;cursor:pointer;color:#dc2626;font-weight:700">✕</button></span>`).join('')
    : '<span style="font-size:12px;color:#aaa">Закрытых дат нет</span>';
}

async function _saveBookingKeys(payload, okMsg) {
  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
    notify(okMsg);
    return true;
  } catch (e) { notify('⚠️ ' + e.message); return false; }
}

async function saveBookingMode() {
  const mode = document.getElementById('bk-BOOKING_MODE').value;
  const wa = (document.getElementById('bk-BOOKING_WHATSAPP').value || '').replace(/\D/g, '');
  if (mode === 'whatsapp' && wa.length < 10) return notify('⚠️ Укажите номер WhatsApp');
  if (await _saveBookingKeys({ BOOKING_MODE: mode, BOOKING_WHATSAPP: wa }, 'Способ брони сохранён ✓')) renderBookingPage();
}

async function saveBookingSettings() {
  const payload = {};
  for (const k of BK_KEYS) payload[k] = (document.getElementById('bk-' + k).value || '').trim();
  const lim = { BOOKING_MAX_DAYS: [1, 365, 'Дней вперёд'], BOOKING_HOLD_SECONDS: [30, 900, 'Удержание'] };
  for (const [k, [a, b, n]] of Object.entries(lim)) {
    const v = payload[k]; if (v !== '' && !(Number(v) >= a && Number(v) <= b)) return notify(`⚠️ ${n}: от ${a} до ${b}`);
  }
  if (await _saveBookingKeys(payload, 'Настройки броней сохранены ✓')) renderBookingPage();
}

function bookingCloseAdd() {
  const from = document.getElementById('bk-closed-from').value;
  const to = document.getElementById('bk-closed-to').value || from;
  if (!from) return notify('⚠️ Выберите дату');
  if (to < from) return notify('⚠️ Конец диапазона раньше начала');
  const set = new Set(_bkClosed);
  for (let d = new Date(from + 'T00:00:00Z'), n = 0; d.toISOString().slice(0, 10) <= to && n < 366; d = new Date(d.getTime() + 86400000), n++) set.add(d.toISOString().slice(0, 10));
  _bkClosed = [...set].sort();
  _saveBookingKeys({ BOOKING_CLOSED_DATES: _bkClosed.join(',') }, 'Даты закрыты ✓').then(() => { _renderClosedDates(); });
  document.getElementById('bk-closed-from').value = ''; document.getElementById('bk-closed-to').value = '';
}
function bookingCloseRemove(d) {
  _bkClosed = _bkClosed.filter(x => x !== d);
  // пустая строка = дефолт (''), т.е. «нет закрытых» — сохраняется корректно
  _saveBookingKeys({ BOOKING_CLOSED_DATES: _bkClosed.join(',') }, 'Дата открыта ✓').then(() => { _renderClosedDates(); });
}

function bookingDateChanged(v) { if (v) { _bkDate = v; loadBookingList(); } }

async function loadBookingList() {
  const box = document.getElementById('bk-list');
  if (!box) return;
  box.innerHTML = '<div style="font-size:12px;color:#aaa">Загрузка…</div>';
  try {
    const res = await fetch('/.netlify/functions/booking-admin?date=' + encodeURIComponent(_bkDate), { credentials: 'same-origin', cache: 'no-store' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    _bkTables = data.tables;
    const busy = new Set(data.bookings.filter(b => !b.time).map(b => b.tableId));
    const sel = document.getElementById('bk-table');
    if (sel) {
      const floors = [...new Set(_bkTables.map(t => t.floor))].sort();
      sel.innerHTML = floors.map(f => `<optgroup label="${f === 3 ? 'ТИХИЙ ЗАЛ' : f === 5 ? 'КАРАОКЕ VIP' : f + ' этаж'}">` + _bkTables.filter(t => t.floor === f).map(t =>
        `<option value="${escH(t.id)}" ${busy.has(t.id) ? 'disabled' : ''}>${t.type === 'vip' ? escH(t.label) : 'Стол ' + escH(t.label)} · ${t.seats} мест${busy.has(t.id) ? ' (занят)' : ''}</option>`).join('') + '</optgroup>').join('');
    }
    const label = id => { const t = _bkTables.find(x => x.id === id); return t ? (t.type === 'vip' ? t.label : 'Стол ' + t.label) : id; };
    const src = { admin: '🧑‍💼 админ', test: '🧪 тест', site: '🌐 сайт' };
    box.innerHTML = data.bookings.length
      ? `<div style="font-weight:600;font-size:13px;margin-bottom:6px">Брони на ${escH(_bkDate.split('-').reverse().join('.'))}: ${data.bookings.length}</div>` + data.bookings.map(b =>
        `<div style="display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid #f0f0f0;font-size:13px">
          <b style="min-width:80px">${escH(label(b.tableId))}</b>
          <span style="flex:1">${b.time ? '<b>' + escH(b.time) + '</b> · ' : ''}${escH(b.name || '—')} ${b.phone ? '· ' + escH(b.phone) : ''}${b.guests ? ' · 👥 ' + b.guests : ''}<br><span style="font-size:11px;color:#999">${src[b.source]} · ${b.status === 'pending' ? 'ждёт оплаты' : b.amount ? Number(b.amount).toLocaleString('ru-RU') + ' ₸' : 'без оплаты'}</span></span>
          <button type="button" onclick="bookingRelease('${escH(b.id)}', ${b.source === 'site' && b.status === 'paid' ? 'true' : 'false'})" style="background:#fee2e2;border:1px solid #fca5a5;border-radius:6px;padding:4px 10px;cursor:pointer;color:#dc2626;font-weight:600">Снять</button>
        </div>`).join('')
      : '<div style="font-size:12px;color:#aaa">На эту дату броней нет</div>';
  } catch (e) { box.innerHTML = '<div style="color:#c00;font-size:13px">⚠️ ' + escH(e.message) + '</div>'; }
}

async function bookingAdd() {
  const tableId = document.getElementById('bk-table').value;
  if (!tableId) return notify('⚠️ Выберите свободный стол');
  const body = { action: 'add', date: _bkDate, tableId, name: document.getElementById('bk-name').value, phone: document.getElementById('bk-phone').value, time: document.getElementById('bk-time').value };
  try {
    const res = await fetch('/.netlify/functions/booking-admin', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify('Стол поставлен на бронь ✓');
    document.getElementById('bk-name').value = ''; document.getElementById('bk-phone').value = '';
  } catch (e) { notify('⚠️ ' + e.message); }
  loadBookingList();
}

async function bookingRelease(id, paidOnSite) {
  const msg = paidOnSite
    ? 'Это бронь клиента с оплаченным депозитом. Снять бронь? Деньги автоматически НЕ возвращаются — вернуть нужно вручную.'
    : 'Снять бронь и освободить стол?';
  if (!confirm(msg)) return;
  try {
    const res = await fetch('/.netlify/functions/booking-admin', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'release', id }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify('Бронь снята ✓');
  } catch (e) { notify('⚠️ ' + e.message); }
  loadBookingList();
}
