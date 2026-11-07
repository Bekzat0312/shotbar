// Вызывается из блока AUTH после успешной проверки сессии.
// Грузим menu.json с сервера — он всегда актуален. localStorage
// обновляется следом и используется только как кэш.
async function bootCMS() {
  try {
    const res = await fetch('/menu.json?_=' + Date.now());
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.kitchen) && data.kitchen.length) {
        kitchenData = data.kitchen;
        localStorage.setItem('chechil_menu', JSON.stringify(kitchenData));
      }
      if (Array.isArray(data.bar) && data.bar.length) {
        barData = data.bar;
        localStorage.setItem('chechil_bar', JSON.stringify(barData));
      }
      if (data.promos && typeof data.promos === 'object') {
        promosData = data.promos;
        if (!Array.isArray(promosData.daily))     promosData.daily = [];
        if (!Array.isArray(promosData.itemDeals)) promosData.itemDeals = [];
        if (!Array.isArray(promosData.banners))   promosData.banners = [];
        localStorage.setItem('chechil_promos', JSON.stringify(promosData));
      }
      if (data.indexSettings && typeof data.indexSettings === 'object') {
        indexSettings = { ...DEFAULT_INDEX_SETTINGS, ...data.indexSettings };
        localStorage.setItem(INDEX_SETTINGS_KEY, JSON.stringify(indexSettings));
      }
    }
  } catch(e) {
    console.warn('[CMS] Не удалось загрузить menu.json, используется кэш:', e.message);
  }
  // Загружаем дизайн отдельно из design.json
  try {
    const dRes = await fetch('/design.json?_=' + Date.now());
    if (dRes.ok) {
      const dData = await dRes.json();
      if (dData.themeSettings && typeof dData.themeSettings === 'object') {
        themeSettings = mergeThemeSettings(dData.themeSettings);
        localStorage.setItem(THEME_SETTINGS_KEY, JSON.stringify(themeSettings));
      }
    }
  } catch(e) {
    console.warn('[CMS] Не удалось загрузить design.json:', e.message);
  }
  currentUser = window._initUserData || null;
  applyPermissions();
  renderSidebar();
  checkBase64Present();
}

function applyPermissions() {
  if (!currentUser) return;
  const isSuperAdmin = !currentUser.tabs; // tabs=null означает полный доступ
  document.getElementById('sbn-system-section').style.display = isSuperAdmin ? '' : 'none';
  document.getElementById('tab-balance').style.display = isSuperAdmin ? '' : 'none';
  document.getElementById('tab-superadmin').style.display = isSuperAdmin ? '' : 'none';
  if (isSuperAdmin) {
    switchTab('dashboard');
    return;
  }
  if (currentUser.tabs && Array.isArray(currentUser.tabs)) {
    const allTabs = ['dashboard','kitchen','bar','promos','clients','promocodes','index','bot','bkbot','booking','design','github','superadmin'];
    allTabs.forEach(t => {
      const el = document.getElementById('tab-' + t);
      if (el) el.style.display = (t === 'dashboard' || currentUser.tabs.includes(t)) ? '' : 'none';
    });
    // Скрыть пустые секции
    const hasMenu = currentUser.tabs.some(t => ['kitchen','bar'].includes(t));
    const hasMkt  = currentUser.tabs.some(t => ['promos','clients','promocodes'].includes(t));
    const hasSettings = currentUser.tabs.some(t => ['index','bot','bkbot','booking','design','github'].includes(t));
    document.getElementById('sbn-sec-menu').style.display = hasMenu ? '' : 'none';
    document.getElementById('sbn-sec-mkt').style.display = hasMkt ? '' : 'none';
    document.getElementById('sbn-sec-settings').style.display = hasSettings ? '' : 'none';
    // Перейти на дашборд или первую разрешённую вкладку
    switchTab('dashboard');
  }
}
