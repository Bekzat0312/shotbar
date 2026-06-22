// ─── Вкладка «Клиенты» ───
// Дата рождения хранится в ISO (YYYY-MM-DD), показываем/вводим как ДД.ММ.ГГГГ
function clBdayToText(iso){ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso||'')); return m?`${m[3]}.${m[2]}.${m[1]}`:''; }
function clBdayToIso(text){ const d=String(text||'').replace(/\D/g,''); if(d.length!==8) return ''; const dd=d.slice(0,2),mm=d.slice(2,4),yy=d.slice(4,8); if(+mm<1||+mm>12||+dd<1||+dd>31) return ''; return `${yy}-${mm}-${dd}`; }

// Экспорт всей базы клиентов в CSV (для загрузки в CRM).
// Тянем ВСЮ базу с сервера (а не текущую страницу).
async function exportClientsCSV(){
  let list = [];
  try {
    const res = await fetch('/.netlify/functions/customers-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'list', all: true }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    list = data.customers || [];
  } catch (e) { notify('⚠️ ' + e.message); return; }
  if (!list.length) { notify('⚠️ База пуста'); return; }
  const esc = v => '"' + String(v==null?'':v).replace(/"/g,'""') + '"';
  const head = ['Имя','Телефон','Дата рождения','Заказов','Потрачено','Баллы','Адрес','chatId','Создан'];
  const fmtTs = ts => ts ? new Date(ts).toISOString().slice(0,10) : '';
  const rows = list.map(c => [c.name||'', c.phone||'', clBdayToText(c.birthday)||'', c.totalOrders||0, Math.round(c.totalSpent||0), Math.round(c.bonusBalance||0), c.address||'', c.chatId||'', fmtTs(c.createdAt)].map(esc).join(','));
  const csv = '﻿' + [head.map(esc).join(','), ...rows].join('\r\n');
  const blob = new Blob([csv], { type:'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'chechil-clients-' + new Date().toISOString().slice(0,10) + '.csv';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000);
}

// Состояние списка клиентов (поиск + пагинация — серверные, чтобы тянуть базу по частям)
window._clState = { search: '', page: 1, pageSize: 20, total: 0, totalPages: 1 };
let _clSearchTimer = null;

// Рисуем «оболочку» вкладки один раз (форма + поиск + контейнеры),
// а список грузим/перерисовываем отдельно — так не теряется фокус в поиске.
function renderClientsPage() {
  window._clState = { search: '', page: 1, pageSize: 20, total: 0, totalPages: 1 };
  const content = document.getElementById('content');
  content.innerHTML = `<style>
    .cl-list{display:flex;flex-direction:column;gap:8px}
    .cl-card{display:flex;align-items:center;gap:10px;padding:11px 12px;border:1px solid #eee;border-radius:12px;background:#fff;cursor:pointer;transition:background .12s}
    .cl-card:hover{background:#fafafa}
    .cl-main{flex:1;min-width:0}
    .cl-name{font-weight:700;font-size:14px;color:#222;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cl-sub{font-size:12px;color:#888;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .cl-meta{text-align:right;white-space:nowrap;font-size:12px;color:#555}
    .cl-meta .cl-spent{font-weight:700;color:#222}
    .cl-meta .cl-bonus{color:#a8810a;font-weight:700;margin-top:2px}
    .cl-pager{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;flex-wrap:wrap}
    .cl-pager button{min-width:38px;padding:7px 10px;border:1px solid #ddd;border-radius:8px;background:#fff;cursor:pointer;font-size:13px}
    .cl-pager button:disabled{opacity:.4;cursor:default}
    @media(max-width:520px){
      .cl-form-grid{grid-template-columns:1fr !important}
      .cl-form-grid .cl-wide{grid-column:1 !important}
    }
  </style>
  <div style="max-width:820px;margin:0 auto">
    <div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:18px;margin-bottom:16px">
      <h3 style="margin:0 0 12px;font-size:15px">➕ Добавить / изменить клиента</h3>
      <div style="font-size:12px;color:#888;margin-bottom:12px">Для теста: узнай свой <b>chatId</b> командой <b>/id</b> в боте, впиши его + имя + телефон + баллы.</div>
      <div class="cl-form-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label style="font-size:12px;font-weight:600">chatId *</label><input id="cl-chatId" placeholder="напр. 845239408" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Имя</label><input id="cl-name" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Телефон</label><input id="cl-phone" placeholder="+7 708 ..." style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Баллы (баланс)</label><input id="cl-balance" type="number" placeholder="0" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Дата рождения</label><input id="cl-birthday" placeholder="ДД.ММ.ГГГГ" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div class="cl-wide" style="grid-column:1/3"><label style="font-size:12px;font-weight:600">Адрес</label><input id="cl-address" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
      </div>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn btn-y" onclick="saveClient()" style="flex:1;padding:11px">💾 Сохранить</button>
        <button class="btn" onclick="clearClientForm()" style="padding:11px">Очистить</button>
      </div>
    </div>
    <div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:14px">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px;flex-wrap:wrap">
        <h3 id="cl-count" style="margin:0;font-size:15px">База клиентов</h3>
        <button class="btn btn-sm" onclick="exportClientsCSV()">📥 Экспорт CSV (для CRM)</button>
      </div>
      <input id="cl-search" type="search" placeholder="🔍 Поиск по имени или телефону…" autocomplete="off"
             oninput="onClientsSearch(this.value)"
             style="width:100%;padding:11px 12px;border:1px solid #ddd;border-radius:10px;font-size:14px;margin-bottom:14px">
      <div id="cl-list" class="cl-list"></div>
      <div id="cl-pager" class="cl-pager"></div>
    </div>
  </div>`;
  loadClients();
}

function onClientsSearch(val) {
  window._clState.search = val;
  window._clState.page = 1;
  clearTimeout(_clSearchTimer);
  _clSearchTimer = setTimeout(loadClients, 350);
}

function goClientsPage(p) {
  const st = window._clState;
  st.page = Math.min(st.totalPages, Math.max(1, p));
  loadClients();
}

// Загрузка/перерисовка только списка + пагинации (оболочка уже на месте).
async function loadClients() {
  const listEl = document.getElementById('cl-list');
  const pagerEl = document.getElementById('cl-pager');
  const countEl = document.getElementById('cl-count');
  if (!listEl) return;
  listEl.innerHTML = '<div style="padding:24px;text-align:center;color:#aaa">Загрузка…</div>';
  if (pagerEl) pagerEl.innerHTML = '';

  const st = window._clState;
  let data;
  try {
    const res = await fetch('/.netlify/functions/customers-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'list', search: st.search, page: st.page, pageSize: st.pageSize }),
    });
    data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
  } catch (e) { listEl.innerHTML = '<div style="padding:24px;text-align:center;color:#c00">⚠️ ' + escH(e.message) + '</div>'; return; }

  const list = data.customers || [];
  st.total = data.total || 0;
  st.totalPages = data.totalPages || 1;
  window._clientsList = list;

  if (countEl) countEl.textContent = `База — ${st.total} клиент(ов)`;

  if (!list.length) {
    listEl.innerHTML = st.search
      ? '<div style="padding:30px;text-align:center;color:#aaa">Ничего не найдено по запросу «' + escH(st.search) + '»</div>'
      : '<div style="padding:30px;text-align:center;color:#aaa">Пока пусто. Добавь первого клиента выше.</div>';
    return;
  }

  const fmt = (n) => Number(n || 0).toLocaleString('ru-RU');
  listEl.innerHTML = list.map(c => {
    const id = escH(String(c.chatId)).replace(/'/g,'');
    const sub = [c.phone ? escH(c.phone) : '', c.birthday ? '🎂 ' + escH(clBdayToText(c.birthday)) : ''].filter(Boolean).join(' · ') || '—';
    let expiryTag = '';
    if (c.bonusBalance > 0 && c.bonusExpiresAt) {
      const daysLeft = Math.ceil((c.bonusExpiresAt - Date.now()) / 86400000);
      if (daysLeft <= 7) expiryTag = `<span style="color:#e24b4a;font-size:10px;font-weight:700"> ⏳${daysLeft}д</span>`;
      else if (daysLeft <= 14) expiryTag = `<span style="color:#b8960a;font-size:10px"> ⏳${daysLeft}д</span>`;
    }
    return `<div class="cl-card" onclick="editClient('${id}')">
      <div class="cl-main">
        <div class="cl-name">${escH(c.name || '—')}</div>
        <div class="cl-sub">${sub}</div>
      </div>
      <div class="cl-meta">
        <div class="cl-spent">${fmt(c.totalSpent)} ₸</div>
        <div>${c.totalOrders || 0} зак. · <span class="cl-bonus">${fmt(c.bonusBalance)} б.${expiryTag}</span></div>
      </div>
      <button class="ib danger" onclick="deleteClient('${id}',event)" title="Удалить клиента">🗑</button>
    </div>`;
  }).join('');

  // Пагинация
  if (pagerEl && st.totalPages > 1) {
    const p = st.page, tp = st.totalPages;
    pagerEl.innerHTML = `
      <button onclick="goClientsPage(${p-1})" ${p<=1?'disabled':''}>‹</button>
      <span style="font-size:13px;color:#666">Стр. ${p} из ${tp}</span>
      <button onclick="goClientsPage(${p+1})" ${p>=tp?'disabled':''}>›</button>`;
  }
}

function editClient(chatId) {
  const c = (window._clientsList || []).find(x => String(x.chatId) === String(chatId));
  if (!c) return;
  showClientProfile(c);
}

function fillEditFormFromModal(chatId) {
  const c = (window._clientsList || []).find(x => String(x.chatId) === String(chatId));
  if (!c) return;
  document.getElementById('cl-chatId').value = c.chatId || '';
  document.getElementById('cl-name').value = c.name || '';
  document.getElementById('cl-phone').value = c.phone || '';
  document.getElementById('cl-balance').value = c.bonusBalance || 0;
  document.getElementById('cl-birthday').value = clBdayToText(c.birthday);
  document.getElementById('cl-address').value = c.address || '';
  closeMo();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showClientProfile(c) {
  const fmt = n => Number(n || 0).toLocaleString('ru-RU');
  const id = String(c.chatId || '').replace(/'/g, '');

  let expiryHtml = '';
  if (c.bonusBalance > 0 && c.bonusExpiresAt) {
    const daysLeft = Math.ceil((c.bonusExpiresAt - Date.now()) / 86400000);
    if (daysLeft <= 0) {
      expiryHtml = `<div style="font-size:11px;color:#e24b4a;margin-top:3px">⚠️ срок истёк</div>`;
    } else {
      const color = daysLeft <= 7 ? '#e24b4a' : daysLeft <= 14 ? '#b8960a' : '#888';
      expiryHtml = `<div style="font-size:11px;color:${color};margin-top:3px">⏳ сгорают через ${daysLeft} дн.</div>`;
    }
  }

  document.getElementById('md').innerHTML = `
    <div class="mh">
      <h3 style="font-size:15px">${escH(c.name || 'Клиент')}</h3>
      <button class="ib" onclick="closeMo()">✕</button>
    </div>
    <div class="mb" style="padding-top:4px">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:14px">
        <div style="background:#f5f4ef;border-radius:10px;padding:10px 12px">
          <div style="font-size:11px;color:#888;margin-bottom:4px">Статистика</div>
          <div style="font-size:16px;font-weight:800;color:#222">${c.totalOrders || 0} заказов</div>
          <div style="font-size:13px;font-weight:700;color:#444;margin-top:2px">${fmt(c.totalSpent)} ₸</div>
        </div>
        <div style="background:#f5f4ef;border-radius:10px;padding:10px 12px">
          <div style="font-size:11px;color:#888;margin-bottom:4px">Бонусный баланс</div>
          <div style="font-size:16px;font-weight:800;color:#a8810a">${fmt(c.bonusBalance)} б.</div>
          ${expiryHtml}
        </div>
      </div>
      <div style="font-size:13px;display:flex;flex-direction:column;gap:5px;margin-bottom:14px;color:#555">
        ${c.phone ? `<div>📞 ${escH(c.phone)}</div>` : ''}
        ${c.birthday ? `<div>🎂 ${escH(clBdayToText(c.birthday))}</div>` : ''}
        ${c.address ? `<div>📍 ${escH(c.address)}</div>` : ''}
        <div style="color:#bbb;font-size:11px">chatId: ${escH(String(c.chatId))}</div>
      </div>
      <div style="font-weight:700;font-size:13px;margin-bottom:8px;color:#222">История заказов</div>
      <div id="cl-orders-list"><div style="color:#aaa;font-size:13px;text-align:center;padding:14px">Загрузка…</div></div>
    </div>
    <div class="mf">
      <button class="btn" onclick="closeMo()">Закрыть</button>
      <button class="btn btn-y" onclick="fillEditFormFromModal('${id}')">✏️ Редактировать</button>
    </div>`;
  openMo();
  loadClientOrders(c.chatId);
}

async function loadClientOrders(chatId) {
  const box = document.getElementById('cl-orders-list');
  if (!box) return;
  try {
    const res = await fetch('/.netlify/functions/customers-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'get_orders', chatId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    const orders = data.orders || [];
    if (!orders.length) {
      box.innerHTML = '<div style="color:#aaa;font-size:13px;text-align:center;padding:14px">Заказов нет</div>';
      return;
    }
    const fmt = n => Number(n || 0).toLocaleString('ru-RU');
    const fmtDate = ts => {
      if (!ts) return '—';
      const d = new Date(ts);
      return d.toLocaleDateString('ru-RU', { day:'2-digit', month:'2-digit', year:'2-digit' })
           + ' ' + d.toLocaleTimeString('ru-RU', { hour:'2-digit', minute:'2-digit' });
    };
    const statusMap = { paid:'✅', sent_to_kitchen:'🍳', pending:'⏳', rkeeper_failed:'⚠️', sent_to_kitchen_test:'🧪' };
    box.innerHTML = orders.map(o => {
      const items = (o.items || []).map(it => escH(it.name) + (it.qty > 1 ? ` ×${it.qty}` : '')).join(', ');
      const total = o.total || o.amountToPay || 0;
      const status = statusMap[o.status] || '•';
      return `<div style="border:1px solid #eee;border-radius:10px;padding:9px 12px;margin-bottom:5px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:3px">
          <div style="font-size:11.5px;color:#888">${fmtDate(o.paidAt || o.createdAt)} ${status}</div>
          <div style="font-weight:700;font-size:13px">${fmt(total)} ₸${o.pointsUsed ? `<span style="color:#a8810a;font-weight:400;font-size:11px"> −${fmt(o.pointsUsed)}б.</span>` : ''}</div>
        </div>
        <div style="font-size:12px;color:#555;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${items}">${items || '—'}</div>
        ${o.promoCode ? `<div style="font-size:11px;color:#3b6d11;margin-top:2px">🎟 ${escH(o.promoCode)}</div>` : ''}
      </div>`;
    }).join('');
  } catch (e) {
    if (box) box.innerHTML = `<div style="color:#c00;font-size:13px;text-align:center;padding:8px">⚠️ ${escH(e.message)}</div>`;
  }
}

function clearClientForm() {
  ['cl-chatId', 'cl-name', 'cl-phone', 'cl-balance', 'cl-birthday', 'cl-address'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
}

async function saveClient() {
  const payload = {
    action: 'save',
    chatId: document.getElementById('cl-chatId').value.trim(),
    name: document.getElementById('cl-name').value.trim(),
    phone: document.getElementById('cl-phone').value.trim(),
    address: document.getElementById('cl-address').value.trim(),
    birthday: clBdayToIso(document.getElementById('cl-birthday').value.trim()),
    bonusBalance: document.getElementById('cl-balance').value,
  };
  if (!payload.chatId) { notify('⚠️ Укажите chatId (команда /id в боте)'); return; }
  try {
    const res = await fetch('/.netlify/functions/customers-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify('Клиент сохранён ✓');
    clearClientForm();
    loadClients();
  } catch (e) { notify('⚠️ ' + e.message); }
}

async function deleteClient(chatId, e) {
  if (e) e.stopPropagation();
  const c = (window._clientsList || []).find(x => String(x.chatId) === String(chatId));
  const name = c ? (c.name || c.phone || chatId) : chatId;
  if (!confirm(`Удалить клиента «${name}» из базы?\n\nЭто действие нельзя отменить.`)) return;
  try {
    const res = await fetch('/.netlify/functions/customers-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'delete', chatId }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify(`«${escH(name)}» удалён из базы`);
    loadClients();
  } catch (err) { notify('⚠️ ' + err.message); }
}
