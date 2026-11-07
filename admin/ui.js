function switchTab(tab){
  activeTab=tab; activeCatId=null; searchQ='';
  document.querySelectorAll('.sbn-item').forEach(el=>el.classList.remove('active'));
  const tabEl = document.getElementById('tab-'+tab);
  if (tabEl) tabEl.classList.add('active');
  document.getElementById('add-item-btn').style.display='none';
  document.getElementById('add-cat-btn').style.display = (tab==='dashboard'||tab==='promos'||tab==='index'||tab==='bot'||tab==='booking'||tab==='bkbot'||tab==='clients'||tab==='promocodes'||tab==='design'||tab==='superadmin'||tab==='balance'||tab==='github') ? 'none' : '';
  if (tab === 'dashboard') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Дашборд';
    renderDashboard();
    closeSidebar();
    return;
  }
  if (tab === 'promos') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Акции & скидки';
    renderPromosPage();
    closeSidebar();
    return;
  }
  if (tab === 'index') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Управление главной страницей';
    renderIndexPage();
    closeSidebar();
    return;
  }
  if (tab === 'booking') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Брони столов';
    renderBookingPage();
    closeSidebar();
    return;
  }
  if (tab === 'bkbot') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Бот броней в Telegram';
    renderBookingBotPage();
    closeSidebar();
    return;
  }
  if (tab === 'bot') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'ИИ-бот заказов в Telegram';
    renderBotPage();
    closeSidebar();
    return;
  }
  if (tab === 'clients') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'База клиентов';
    renderClientsPage();
    closeSidebar();
    return;
  }
  if (tab === 'promocodes') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Промокоды';
    renderPromoCodesPage();
    closeSidebar();
    return;
  }
  if (tab === 'design') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Дизайн & оформление';
    renderDesignPage();
    closeSidebar();
    return;
  }
  if (tab === 'balance') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Баланс сервисов';
    renderBalancePage();
    closeSidebar();
    return;
  }
  if (tab === 'superadmin') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Суперадмин';
    renderSuperAdminPage();
    closeSidebar();
    return;
  }
  if (tab === 'github') {
    document.getElementById('cat-list').innerHTML = '';
    document.getElementById('topbar-title').textContent = 'Настройки GitHub';
    renderGitHubPage();
    closeSidebar();
    return;
  }
  document.getElementById('topbar-title').textContent='Выберите категорию';
  document.getElementById('content').innerHTML='<div class="empty"><div class="eem">📋</div><h3>Выберите категорию</h3></div>';
  renderSidebar();
}

function renderSidebar(){
  document.getElementById('cat-list').innerHTML=getData().map(c=>`
    <div class="cat-item${c.id===activeCatId?' active':''}" onclick="selectCat('${c.id}')">
      <span class="ci-em">${c.emoji||'📦'}</span>
      <span class="ci-name">${c.name}${c.promoDay!=null?' 🔥':''}</span>
      <span class="ci-cnt">${c.items.length}</span>
      <span class="ci-dot${c.hidden?' off':''}" title="${c.hidden?'Скрыта':'Видима'}"></span>
    </div>`).join('');
}
