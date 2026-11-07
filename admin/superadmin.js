// ===== СУПЕРАДМИН =====
const SA_TABS = [
  {id:'kitchen',label:'🍽 Кухня'},{id:'bar',label:'🍺 Бар'},
  {id:'promos',label:'🔥 Акции'},{id:'clients',label:'👥 Клиенты'},
  {id:'promocodes',label:'🎟 Промокоды'},{id:'index',label:'🏠 Сайт'},
  {id:'bot',label:'🤖 Бот'},{id:'booking',label:'🪑 Брони'},{id:'bkbot',label:'📨 Бот броней'},{id:'design',label:'🎨 Дизайн'},
  {id:'github',label:'🐙 GitHub'},
];

async function renderSuperAdminPage() {
  const content = document.getElementById('content');
  content.innerHTML = '<div class="empty"><div class="eem">🔐</div><h3>Загрузка…</h3></div>';
  let admins = [];
  try {
    const res = await fetch('/.netlify/functions/admin-users', { credentials: 'same-origin' });
    if (!res.ok) throw new Error('Ошибка загрузки');
    admins = await res.json();
  } catch(e) {
    content.innerHTML = `<div class="empty"><div class="eem">⚠️</div><h3>${escH(e.message)}</h3></div>`; return;
  }
  const loginUrl = location.origin + '/admin-beka.html';
  const adminRows = admins.length === 0
    ? '<div style="text-align:center;padding:20px;color:#888;font-size:13px">Нет администраторов. Нажмите «+ Добавить»</div>'
    : admins.map(a => `
      <div style="display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:.5px solid #f0f0f0">
        <div style="width:38px;height:38px;background:#f5f4ef;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;flex-shrink:0">👤</div>
        <div style="flex:1;min-width:0">
          <div style="font-weight:600;font-size:14px">${escH(a.username)}</div>
          <div style="font-size:11px;color:#888;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">
            ${a.tabs.length===0?'Нет доступа':a.tabs.map(t=>SA_TABS.find(x=>x.id===t)?.label||t).join(' · ')}
          </div>
          <div style="font-size:10.5px;color:#bbb;margin-top:2px">Создан: ${new Date(a.createdAt).toLocaleDateString('ru')}</div>
        </div>
        <button class="ib danger" onclick="deleteAdmin('${escH(a.id)}')" title="Удалить">🗑</button>
      </div>`).join('');
  content.innerHTML = `
  <div class="promo-section">
    <div class="promo-page-title">🔐 Суперадмин</div>
    <div class="promo-page-sub">Управление доступами сотрудников</div>
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">👥</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Администраторы</div>
          <div class="promo-card-sub">${admins.length} аккаунт${admins.length===1?'':'ов'}</div>
        </div>
        <button class="btn btn-y btn-sm" onclick="openCreateAdminModal()">+ Добавить</button>
      </div>
      <div id="sa-admin-list">${adminRows}</div>
    </div>
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🔗</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Ссылка для входа</div>
          <div class="promo-card-sub">Отправьте эту ссылку сотруднику</div>
        </div>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <input type="text" value="${escH(loginUrl)}" readonly onclick="this.select()"
          style="flex:1;padding:9px 12px;background:#f5f4ef;border:1px solid #e0e0e0;border-radius:8px;font-size:12px;font-family:monospace">
        <button class="btn btn-sm" onclick="navigator.clipboard.writeText('${escH(loginUrl)}').then(()=>notify('Ссылка скопирована'))">📋 Копировать</button>
      </div>
    </div>
  </div>`;
}

function genPass() {
  const c = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
  let p = '';
  for (let i=0;i<10;i++) p += c[Math.floor(Math.random()*c.length)];
  return p;
}

function openCreateAdminModal() {
  const md = document.getElementById('md');
  const mo = document.getElementById('mo');
  const pass = genPass();
  md.innerHTML = `
    <div class="mh"><h3>Новый администратор</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div class="fg">
        <label>Логин</label>
        <input id="sa-new-login" type="text" placeholder="например: anna_bar" autocomplete="off">
      </div>
      <div class="fg">
        <label>Пароль</label>
        <div style="display:flex;gap:6px">
          <input id="sa-new-pass" type="text" value="${escH(pass)}" autocomplete="off" style="flex:1;font-family:monospace">
          <button class="btn btn-sm" onclick="document.getElementById('sa-new-pass').value=genPass()" title="Сгенерировать новый">🎲</button>
        </div>
      </div>
      <div class="fg">
        <label>Доступы</label>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px">
          ${SA_TABS.map(t=>`
            <label style="display:flex;align-items:center;gap:5px;padding:6px 11px;background:#f5f4ef;border-radius:20px;cursor:pointer;font-size:12.5px;user-select:none;border:.5px solid transparent;transition:border-color .15s" onmousedown="this.style.borderColor='var(--y)'" onmouseup="this.style.borderColor='transparent'">
              <input type="checkbox" id="sa-tab-${t.id}" checked style="width:auto;margin:0;accent-color:var(--y)">
              ${t.label}
            </label>`).join('')}
        </div>
      </div>
    </div>
    <div class="mf">
      <button class="btn" onclick="closeMo()">Отмена</button>
      <button class="btn btn-y" onclick="createAdmin()">Создать</button>
    </div>`;
  mo.classList.add('open');
}

async function createAdmin() {
  const username = (document.getElementById('sa-new-login').value||'').trim();
  const password = (document.getElementById('sa-new-pass').value||'').trim() || genPass();
  const tabs = SA_TABS.map(t=>t.id).filter(t=>document.getElementById('sa-tab-'+t)?.checked);
  if (!username) { alert('Введите логин'); return; }
  try {
    const res = await fetch('/.netlify/functions/admin-users', {
      method:'POST', credentials:'same-origin',
      headers:{'content-type':'application/json'},
      body: JSON.stringify({action:'create', username, password, tabs}),
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) { alert(data.error||'Ошибка'); return; }
    const loginUrl = location.origin + '/admin-beka.html';
    const md = document.getElementById('md');
    md.innerHTML = `
      <div class="mh"><h3>Администратор создан</h3></div>
      <div class="mb">
        <div style="background:#eaf3de;border-radius:10px;padding:14px;margin-bottom:14px;text-align:center">
          <div style="font-size:28px;margin-bottom:4px">✅</div>
          <div style="font-size:13px;font-weight:600;color:#3b6d11">Аккаунт успешно создан</div>
        </div>
        ${credRow('Ссылка для входа', loginUrl)}
        ${credRow('Логин', data.user.username)}
        ${credRow('Пароль', data.password)}
        <div style="background:#faeeda;border-radius:8px;padding:10px 12px;font-size:12px;color:#633806;margin-top:4px">
          ⚠️ Сохраните пароль — он больше не будет показан
        </div>
      </div>
      <div class="mf">
        <button class="btn btn-y" onclick="closeMo();renderSuperAdminPage()">Готово</button>
      </div>`;
  } catch(e) { alert('Ошибка: '+e.message); }
}

function credRow(label, val) {
  return `<div class="fg">
    <label>${label}</label>
    <div style="display:flex;gap:6px">
      <input type="text" value="${escH(val)}" readonly onclick="this.select()"
        style="flex:1;background:#f5f4ef;border:1px solid #e0e0e0;border-radius:8px;padding:8px 10px;font-size:13px;font-family:monospace;font-weight:600">
      <button class="btn btn-sm" onclick="navigator.clipboard.writeText('${escH(val)}').then(()=>notify('Скопировано'))">📋</button>
    </div>
  </div>`;
}

async function deleteAdmin(id) {
  if (!confirm('Удалить этого администратора?')) return;
  try {
    const res = await fetch('/.netlify/functions/admin-users', {
      method:'POST', credentials:'same-origin',
      headers:{'content-type':'application/json'},
      body: JSON.stringify({action:'delete', id}),
    });
    const data = await res.json().catch(()=>({}));
    if (!res.ok) { alert(data.error||'Ошибка'); return; }
    notify('Администратор удалён');
    renderSuperAdminPage();
  } catch(e) { alert('Ошибка: '+e.message); }
}
