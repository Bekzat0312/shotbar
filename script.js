// ===== CONSTANTS =====
let FREE_DELIVERY_MIN = 20000;
// ===== END CONSTANTS =====

// Экранирование текста из menu.json перед вставкой через innerHTML — названия/описания
// задаёт админ через CMS, но кавычка или "<" в названии не должна ломать вёрстку.
function escH(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

// === CMS INTEGRATION ===
function filterHidden(arr) {
  return arr
    .filter(cat => !cat.hidden)
    .map(cat => ({ ...cat, items: cat.items.filter(it => !it.hidden) }))
    .filter(cat => cat.items.length > 0);
}
function loadCMS() {
  try {
    const rawK = localStorage.getItem('chechil_menu');
    const rawB = localStorage.getItem('chechil_bar');
    const kitchen = rawK ? JSON.parse(rawK) : null;
    const bar     = rawB ? JSON.parse(rawB) : null;

    return {
      kitchen: (kitchen && Array.isArray(kitchen) && kitchen.length) ? filterHidden(kitchen) : null,
      bar:     (bar     && Array.isArray(bar)     && bar.length)     ? filterHidden(bar)     : null,
    };
  } catch(e) { console.warn('CMS load error', e); return { kitchen: null, bar: null }; }
}
const _cms = loadCMS();
let MENU = _cms.kitchen || [];
// === END CMS INTEGRATION (part 1 of 2) ===

// Скрывает preloader как только меню отрисовано.
// window.load остаётся как страховка, но реально срабатывает этот вызов.
function _hidePreloader() {
  const p = document.getElementById('preloader');
  if (!p) return;
  p.classList.add('done');
  setTimeout(() => {
    p.remove();
    if (typeof window._chechilAnimReady === 'function') window._chechilAnimReady();
  }, 400);
}

// === FETCH menu.json + design.json — единый источник для всех устройств ===
// Оба файла загружаются параллельно. design.json хранит только themeSettings
// (отдельно от меню, чтобы экспорт меню не затирал дизайн).
// _menuFetchPending: пока fetch не завершился, enterMode() не вызывает buildMenu,
// чтобы избежать двойной отрисовки (мерцания при загрузке).
let _menuFetchPending = true;
(function() {
  const v = '?v=' + (window._menuV || Date.now());

  const menuPromise = fetch('menu.json' + v, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject('no file'))
    .then(data => {
      _menuFetchPending = false;
      document.documentElement.classList.toggle('no-photos', !!(data.indexSettings && data.indexSettings.menuPhotos === false));
      const kit = data.kitchen;
      const bar = data.bar;
      if (kit && Array.isArray(kit) && kit.length) {
        MENU = filterHidden(kit);
      }
      if (bar && Array.isArray(bar) && bar.length) {
        const filtered = filterHidden(bar);
        window._menuJsonBar = filtered;
        if (typeof BAR_MENU !== 'undefined') BAR_MENU = filtered;
      }
      if (data.promos && typeof data.promos === 'object' && typeof applyCmsPromos === 'function') {
        applyCmsPromos(data.promos);
      }
      if (typeof initPromoStrip === 'function') initPromoStrip();
      if (typeof initHappyHoursBanner === 'function') initHappyHoursBanner();
      if (typeof buildMenu === 'function') { buildCats(); buildMenu(); }
      _hidePreloader();
    })
    .catch(() => {
      _menuFetchPending = false;
      if (MENU.length || BAR_MENU.length) {
        if (typeof buildCats === 'function') { buildCats(); buildMenu(); }
      } else {
        const mc = document.getElementById('menu-content');
        if (mc) mc.innerHTML = '<div style="padding:52px 16px;text-align:center;color:#888;font-size:14px">Не удалось загрузить меню.<br>Проверьте соединение и обновите страницу.</div>';
      }
      _hidePreloader();
    });

  fetch('design.json' + v, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject('no file'))
    .then(data => {
      if (data.themeSettings && typeof data.themeSettings === 'object') {
        applyTheme(data.themeSettings);
      }
    })
    .catch(() => {});
})();

let mode='delivery', cart={}, isCartOpen=false;
const IS_IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const IS_MOBILE_SAFARI = IS_IOS && /Safari/i.test(navigator.userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent);
// Instagram in-app browser — отдельная UA-строка, не детектируется как Safari
const IS_INSTAGRAM = /Instagram/.test(navigator.userAgent);
// USE_LIGHT_IOS_MODE: отложенная загрузка фото для iOS Safari и Instagram
// (оба не любят одновременную загрузку большого кол-ва картинок)
const USE_LIGHT_IOS_MODE = IS_MOBILE_SAFARI || IS_INSTAGRAM || (IS_IOS && window.innerWidth < 768);
let _menuBuildToken = 0;
let _activeCatIndex = 0;

if (USE_LIGHT_IOS_MODE) {
  document.documentElement.classList.add('ios-safari');
}

function enterMode() {
  if (typeof initPromoStrip === 'function') initPromoStrip();
  if (typeof initHappyHoursBanner === 'function') initHappyHoursBanner();
  if (!_menuFetchPending) { buildCats(); buildMenu(); }
  // else: fetch завершится и сам вызовет buildCats/buildMenu
}

function buildCats() {
  const scroll = document.getElementById('cats');
  const allCats = [...MENU, ...BAR_MENU];
  _activeCatIndex = 0;
  scroll.innerHTML = allCats.map((c, i) => {
    const hasPromo = c.promoDay && c.promoDay === todayDay;
    const badge = hasPromo ? '<span aria-hidden="true">🔥</span>' : '';
    return `<button class="cat-pill ${i===0?'active':''}" onclick="scrollToSec('${c.id}',this)" aria-current="${i===0?'true':'false'}"><span aria-hidden="true">${c.emoji}</span>${badge} ${escH(c.name)}</button>`;
  }).join('');
}

function sortByPriceDesc(items) {
  return [...items].sort((a, b) => b.price - a.price);
}

function buildMenu() {
  rebuildItemCatMap(); // обновляем карту «товар → категория» для скидок на категории
  // Сбрасываем Observer — старые img[data-src] уже не нужны
  if (_menuImgObserver) { _menuImgObserver.disconnect(); _menuImgObserver = null; }
  const token = ++_menuBuildToken;
  const menuContent = document.getElementById('menu-content');
  menuContent.innerHTML = '';
  // Кастомные баннеры — вверху, до категорий (не .menu-section, скролл-спай их игнорирует)
  const _bannersHtml = renderCmsBanners();
  if (_bannersHtml) { menuContent.insertAdjacentHTML('afterbegin', _bannersHtml); if (typeof initCmsCarousel === 'function') initCmsCarousel(); }

  const appendSection = (cat, renderer, countText) => {
    if (token !== _menuBuildToken) return null;
    const sec = document.createElement('div');
    sec.className = 'menu-section';
    sec.id = 'sec-' + cat.id;
    const hasPromo = cat.promoDay && cat.promoDay === todayDay;
    const suffix = hasPromo ? ' 🔥' : '';
    sec.innerHTML = `<div class="sec-head"><h2 class="sec-title">${escH(cat.name)}</h2><span class="sec-count">${cat.items.length} ${countText}${suffix}</span></div><div class="cards-grid">${sortByPriceDesc(cat.items).map(it => renderer(it)).join('')}</div>`;
    menuContent.appendChild(sec);
    initDeferredMenuImages(sec);
    return sec;
  };

  const appendBarExtras = () => {
    if (token !== _menuBuildToken) return;
    const divider = document.createElement('div');
    divider.className = 'bar-divider';
    divider.innerHTML = '<div class="bar-divider-line"></div><div class="bar-divider-text">★ БАР ★</div><div class="bar-divider-line"></div>';
    menuContent.appendChild(divider);
  };

  const sections = [
    ...MENU.map(cat => ({ cat, renderer: card, countText: 'блюд', before: null })),
    { before: appendBarExtras },
    ...BAR_MENU.map(cat => ({ cat, renderer: barCard, countText: 'позиций', before: null }))
  ];

  // Строим меню синхронно — надёжнее chunked rAF на iOS
  sections.forEach(part => {
    if (part.before) part.before();
    else appendSection(part.cat, part.renderer, part.countText);
  });
  // Применяем стоп-лист после отрисовки
  if (typeof applyStops === 'function') applyStops();
}

function card(it) {
  const imgUrl = it.img && it.img.trim();
  const safeName = escH(it.name);
  const imgHtml = buildMenuImg(imgUrl, safeName, it.id);
  const emoji = it.emoji || '🍽️';
  const inCart = cart[it.id] || 0;
  const btn = inCart > 0
    ? `<div class="qty-ctrl" id="qc-${it.id}" aria-live="polite"><button onclick="chg(${it.id},-1,event)" aria-label="Убрать «${safeName}» из корзины">−</button><span id="qn-${it.id}">${inCart}</span><button onclick="chg(${it.id},1,event)" aria-label="Добавить ещё «${safeName}»">+</button></div>`
    : `<button class="add-btn" id="ab-${it.id}" onclick="add(${it.id},event)" aria-label="Добавить «${safeName}» в корзину, ${it.price.toLocaleString('ru-RU')} ₸">+</button>`;
  const deal = getActiveDeal(it.id);
  const hh = isHappyHour();
  const wt = it.weight ? `<div class="card-wt">${it.weight}</div>` : '';
  let priceHtml, saleTag = '';
  if (deal) {
    const sale = dealPrice(it, deal);
    const pct = Math.round((1 - sale / it.price) * 100);
    saleTag = `<div class="sale-tag" aria-hidden="true">${deal.label ? deal.label : '−' + pct + '%'}</div>`;
    priceHtml = `<div><span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span><span class="price-sale">${sale.toLocaleString('ru-RU')} ₸ <span class="sale-fire" aria-hidden="true">🔥</span></span>${wt}</div>`;
  } else if (hh) {
    const salePrice = Math.round(it.price * (1 - getHappyHourDiscount()));
    saleTag = `<div class="sale-tag" aria-hidden="true">−${Math.round(getHappyHourDiscount()*100)}%</div>`;
    priceHtml = `<div><span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span><span class="price-sale">${salePrice.toLocaleString('ru-RU')} ₸ <span class="sale-fire" aria-hidden="true">⚡</span></span>${wt}</div>`;
  } else {
    priceHtml = `<div><div class="card-price">${it.price.toLocaleString('ru-RU')}<span>₸</span></div>${wt}</div>`;
  }
  return `<div class="menu-card" id="card-${it.id}" data-sku="k:${it.id}" style="position:relative">
    ${saleTag}
    <button type="button" class="card-img" aria-label="Открыть фото: ${safeName}" onclick="(function(d){var i=d.querySelector('img');if(i)openLightbox(i.dataset.src||i.src,i.alt);})(this);event.stopPropagation();">${imgHtml}<span class="fallback" aria-hidden="true" style="display:${imgUrl?'none':'flex'}">${emoji}</span></button>
    <div class="card-body">
      <div><h3 class="card-name">${escH(it.name)}</h3>${it.desc?`<div class="card-desc">${escH(it.desc)}</div>`:''}</div>
      <div class="card-bottom">
        ${priceHtml}
        ${btn}
      </div>
    </div>
  </div>`;
}

function add(id, e) {
  if(e) e.stopPropagation();
  if (window._stops && (window._stops.has('k:'+id) || window._stops.has('b:'+id))) {
    toast('Это блюдо сейчас закончилось 😔'); return;
  }
  cart[id] = (cart[id]||0)+1;
  refreshCard(id); updateUI(); toast('Добавлено! 🎉');
}

function chg(id, d, e) {
  if(e) e.stopPropagation();
  cart[id] = (cart[id]||0)+d;
  if(cart[id]<=0) delete cart[id];
  refreshCard(id); updateUI();
  if(isCartOpen) renderSheet();
}

function refreshCard(id) {
  let it = null;
  for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
  if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
  const safeName = it ? escH(it.name) : '';

  const c2 = document.getElementById('card-' + id);
  if (!c2) return;
  const bottom = c2.querySelector('.card-bottom');
  const old = bottom.querySelector('.add-btn,.qty-ctrl');
  if (old) old.remove();
  const inCart = cart[id] || 0;
  let el;
  if (inCart > 0) {
    el = document.createElement('div');
    el.className = 'qty-ctrl'; el.id = 'qc-' + id; el.setAttribute('aria-live', 'polite');
    el.innerHTML = `<button onclick="chg(${id},-1,event)" aria-label="Убрать «${safeName}» из корзины">−</button><span id="qn-${id}">${inCart}</span><button onclick="chg(${id},1,event)" aria-label="Добавить ещё «${safeName}»">+</button>`;
  } else {
    el = document.createElement('button');
    el.type = 'button';
    el.className = 'add-btn'; el.id = 'ab-' + id; el.textContent = '+';
    el.setAttribute('aria-label', `Добавить «${safeName}» в корзину${it ? ', ' + it.price.toLocaleString('ru-RU') + ' ₸' : ''}`);
    el.onclick = (e) => add(id, e);
  }
  bottom.appendChild(el);
}

function qty() { return Object.values(cart).reduce((a,b)=>a+b,0); }
function total() {
  let t = 0;
  const promoApplied = hasAppliedPromo();
  for (const [idStr, q] of Object.entries(cart)) {
    const id = +idStr;
    let found = false;
    for (const cat of MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it) { t += (promoApplied ? it.price : getItemPrice(it, true)) * q; found = true; break; }
    }
    if (!found) for (const cat of BAR_MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it) { t += (promoApplied ? it.price : getItemPrice(it, false)) * q; break; }
    }
  }
  return t;
}

// ===== ANIMATED COUNTER FOR STICKY BAR =====
let _animSumFrame = null;
let _animCountFrame = null;
let _currentDisplaySum = 0;
let _currentDisplayCount = 0;

function animateValue(from, to, duration, onUpdate, onDone) {
  const start = performance.now();
  const diff = to - from;
  function step(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease out cubic
    const ease = 1 - Math.pow(1 - progress, 3);
    const val = Math.round(from + diff * ease);
    onUpdate(val);
    if (progress < 1) {
      return requestAnimationFrame(step);
    } else {
      onUpdate(to);
      if (onDone) onDone();
    }
  }
  return requestAnimationFrame(step);
}

function updateStickyAnimated(newSum, newCount) {
  const sumEl = document.getElementById('s-sum');
  const countEl = document.getElementById('s-count');
  if (!sumEl || !countEl) return;

  // Cancel ongoing animations
  if (_animSumFrame) cancelAnimationFrame(_animSumFrame);
  if (_animCountFrame) cancelAnimationFrame(_animCountFrame);

  const fromSum = _currentDisplaySum;
  const fromCount = _currentDisplayCount;

  // Short duration: 300ms — feels snappy but visible
  _animSumFrame = animateValue(fromSum, newSum, 300, val => {
    sumEl.textContent = val.toLocaleString('ru-RU') + ' ₸';
  });
  _animCountFrame = animateValue(fromCount, newCount, 200, val => {
    countEl.textContent = val;
  });

  _currentDisplaySum = newSum;
  _currentDisplayCount = newCount;
}
// ===== END ANIMATED COUNTER =====

function updateUI() {
  const q=qty(), t=total();
  const cc=document.getElementById('cart-count');
  if(q>0){cc.style.display='flex';cc.textContent=q;}else{cc.style.display='none';}
  const sb=document.getElementById('sticky-bar');
  if(q>0){
    sb.classList.add('show');
    updateStickyAnimated(t, q);
    updateStickyDeliveryRing(t);
  }else{
    sb.classList.remove('show');
    _currentDisplaySum = 0;
    _currentDisplayCount = 0;
    removeStickyDeliveryRing();
  }
}

function updateStickyDeliveryRing(t) {
  if (mode !== 'delivery') { removeStickyDeliveryRing(); return; }
  // Скрываем кружок если доставка недоступна из-за акций
  if (!shouldShowFreeDeliveryProgress()) { removeStickyDeliveryRing(); return; }
  const sb = document.getElementById('sticky-bar');
  if (!sb) return;

  let ringEl = document.getElementById('sticky-dring');
  const r = 14, circ = +(2 * Math.PI * r).toFixed(2);
  const pct = Math.min(t / FREE_DELIVERY_MIN, 1);
  const offset = +(circ - pct * circ).toFixed(2);
  const isDone = pct >= 1;

  if (!ringEl) {
    ringEl = document.createElement('div');
    ringEl.id = 'sticky-dring';
    ringEl.className = 'sticky-delivery-ring';
    ringEl.innerHTML = `<svg viewBox="0 0 36 36"><circle class="sdr-track" cx="18" cy="18" r="${r}"/><circle class="sdr-progress${isDone?' done':''}" id="sdr-p" cx="18" cy="18" r="${r}" stroke-dasharray="${circ}" stroke-dashoffset="${offset}"/></svg><span class="sdr-emoji">${isDone?'🎁':'🛵'}</span>`;
    // Insert before sticky-btn
    const btn = sb.querySelector('.sticky-btn');
    if (btn) sb.insertBefore(ringEl, btn);
    else sb.appendChild(ringEl);
  } else {
    const prog = document.getElementById('sdr-p');
    if (prog) {
      prog.style.strokeDashoffset = offset;
      prog.className = 'sdr-progress' + (isDone ? ' done' : '');
    }
    const emoji = ringEl.querySelector('.sdr-emoji');
    if (emoji) emoji.textContent = isDone ? '🎁' : '🛵';
  }
}

function removeStickyDeliveryRing() {
  const el = document.getElementById('sticky-dring');
  if (el) el.remove();
}

// Legacy stubs (no longer used but kept to avoid errors)
function updateDeliveryRing() {}
function removeDeliveryRing() {}

// ===== ФОКУС-ЛОВУШКА ДЛЯ МОДАЛОК (корзина, лайтбокс, "закрыто") =====
let _focusTrapHandler = null;
let _focusTrapTrigger = null;
function trapFocus(container) {
  _focusTrapTrigger = document.activeElement;
  function handler(e) {
    if (e.key !== 'Tab') return;
    const els = Array.from(container.querySelectorAll('button,[href],input,select,textarea,[tabindex]:not([tabindex="-1"])'))
      .filter(el => !el.disabled && el.offsetParent !== null);
    if (!els.length) return;
    const first = els[0], last = els[els.length - 1];
    if (e.shiftKey) { if (document.activeElement === first) { last.focus(); e.preventDefault(); } }
    else { if (document.activeElement === last) { first.focus(); e.preventDefault(); } }
  }
  if (_focusTrapHandler) document.removeEventListener('keydown', _focusTrapHandler);
  _focusTrapHandler = handler;
  document.addEventListener('keydown', handler);
}
function releaseFocusTrap() {
  if (_focusTrapHandler) { document.removeEventListener('keydown', _focusTrapHandler); _focusTrapHandler = null; }
  if (_focusTrapTrigger) { _focusTrapTrigger.focus(); _focusTrapTrigger = null; }
}

let _scrollY = 0;
function openCart() {
  isCartOpen = true;
  // Instagram Android: используем position:fixed вместо overflow:hidden
  // чтобы избежать полного relayout при открытии/закрытии
  _scrollY = window.scrollY || window.pageYOffset;
  document.body.style.top = -_scrollY + 'px';
  document.body.classList.add('scroll-locked');
  document.getElementById('overlay').classList.add('open');
  const sheet = document.getElementById('sheet');
  sheet.classList.add('open');
  renderSheet();
  trapFocus(sheet);
  setTimeout(() => { const btn = sheet.querySelector('.cart-action-btn:not(.trash)'); if (btn) btn.focus(); }, 60);
}

function closeCart() {
  isCartOpen = false;
  document.getElementById('overlay').classList.remove('open');
  const sheet = document.getElementById('sheet');
  sheet.classList.remove('open');
  sheet.style.bottom = '';
  sheet.style.height = '';
  // Восстанавливаем скролл без relayout
  document.body.classList.remove('scroll-locked');
  document.body.style.top = '';
  window.scrollTo(0, _scrollY);
  releaseFocusTrap();
}

// ===== KEYBOARD HANDLING FOR SHEET (Instagram, Safari, Chrome) =====
(function() {
  var sheet = null;
  var baseHeight = null;
  var viewportFrame = null;

  function getSheet() {
    if (!sheet) sheet = document.getElementById('sheet');
    return sheet;
  }

  function applyViewportResize() {
    var s = getSheet();
    if (!s || !s.classList.contains('open')) return;
    if (!isCartOpen) return; // Instagram Android: игнорируем если корзина закрыта

    var vvh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    var vvOffsetTop = window.visualViewport ? window.visualViewport.offsetTop : 0;

    // Available height from top of visible viewport
    var availH = vvh;

    // Sheet should be max 88% of available viewport
    var maxH = Math.round(availH * 0.88);

    s.style.height = maxH + 'px';
    s.style.maxHeight = maxH + 'px';

    // Position sheet at bottom of visual viewport
    // bottom = distance from bottom of layout viewport to bottom of visual viewport
    var layoutH = window.innerHeight;
    var sheetBottom = layoutH - vvOffsetTop - vvh;
    s.style.bottom = Math.max(0, sheetBottom) + 'px';
  }

  function onViewportResize() {
    if (viewportFrame) return;
    viewportFrame = requestAnimationFrame(function() {
      viewportFrame = null;
      applyViewportResize();
    });
  }

  function onViewportScroll() {
    onViewportResize();
  }

  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', onViewportResize, { passive: true });
    window.visualViewport.addEventListener('scroll', onViewportScroll, { passive: true });
  }

  // Fallback: window resize (for browsers without visualViewport)
  window.addEventListener('resize', function() {
    if (!window.visualViewport) onViewportResize();
  }, { passive: true });
})();
// ===== END KEYBOARD HANDLING =====

const BONUS_PERCENT = 10; // кэшбэк %

function buildBonusBar(t) {
  if (!t || t <= 0) return '';
  const bonus = Math.floor(t * BONUS_PERCENT / 100);
  if (bonus <= 0) return '';
  return `<div class="bonus-bar">
    <div class="bonus-icon">⭐</div>
    <div class="bonus-text">
      <div class="bonus-label">Бонусы за заказ</div>
      <div class="bonus-amount"><span class="bonus-prefix">до </span>${bonus.toLocaleString('ru-RU')}<span>бонусов</span></div>
      <div class="bonus-hint">Точное количество уточните у менеджера</div>
    </div>
    <div class="bonus-badge">до ${BONUS_PERCENT}%</div>
  </div>`;
}

function buildFreeDeliveryBar(t) {
  if (mode !== 'delivery') return '';

  // Правило: при HappyHour или барной акции в корзине — доставка платная, не показываем
  if (!shouldShowFreeDeliveryProgress()) {
    // Показываем объяснение почему доставки нет
    const reason = hasAppliedPromo()
      ? '🎟 Промокод применён — доставку уточните у менеджера'
      : cartHasBarPromo()
      ? '🔥 Акционный товар в корзине — доставку уточните у менеджера'
      : `⚡ Счастливые часы −${Math.round(getHappyHourDiscount()*100)}% — доставку уточните у менеджера`;
    return `<div class="free-delivery-bar fdb-notice">
      <div class="fdb-text-wrap">
        <div class="fdb-title" style="color:#888">${reason}</div>
      </div>
    </div>`;
  }

  const r = 18, circ = 2 * Math.PI * r;
  const pct = Math.min(t / FREE_DELIVERY_MIN, 1);
  const offset = circ - pct * circ;
  const isDone = pct >= 1;
  const remain = FREE_DELIVERY_MIN - t;

  if (isDone) {
    return `<div class="free-delivery-bar fdb-done">
      <div class="fdb-ring-wrap">
        <svg width="44" height="44" viewBox="0 0 44 44">
          <circle class="fdb-track" cx="22" cy="22" r="${r}"/>
          <circle class="fdb-progress done" cx="22" cy="22" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="0"/>
        </svg>
      </div>
      <div class="fdb-text-wrap">
        <div class="fdb-title">🎉 Бесплатная доставка!</div>
        <div class="fdb-subtitle">Вы набрали на ${t.toLocaleString('ru-RU')} ₸ — доставка бесплатно</div>
      </div>
    </div>`;
  }

  return `<div class="free-delivery-bar">
    <div class="fdb-ring-wrap">
      <svg width="44" height="44" viewBox="0 0 44 44">
        <circle class="fdb-track" cx="22" cy="22" r="${r}"/>
        <circle class="fdb-progress" cx="22" cy="22" r="${r}" stroke-dasharray="${circ.toFixed(2)}" stroke-dashoffset="${offset.toFixed(2)}"/>
      </svg>
    </div>
    <div class="fdb-text-wrap">
      <div class="fdb-title">До бесплатной доставки</div>
      <div class="fdb-subtitle">Ещё <strong>${remain.toLocaleString('ru-RU')} ₸</strong> до бесплатной доставки от 25 000 ₸</div>
    </div>
  </div>`;
}

function renderSheet() {
  document.getElementById('sheet-title').textContent = '🛒 Корзина';
  const keys = Object.keys(cart);
  let html='', t=0;
  const hhCart = isHappyHour();
  const promoApplied = hasAppliedPromo();
  for(const idStr of keys) {
    const id=+idStr, q=cart[id]; let it; let isMain=false;
    for(const cat of MENU){it=cat.items.find(i=>i.id===id);if(it){isMain=true;break;}}
    if(!it){
      for(const cat of BAR_MENU){it=cat.items.find(i=>i.id===id);if(it)break;}
    }
    if(!it)continue;
    const itemPrice = promoApplied ? it.price : getItemPrice(it, isMain);
    const sub=itemPrice*q; t+=sub;
    // Метка скидки: 🔥 для персональной скидки, ⚡ для кухни в HH, 🔥 для бара в день акции
    const hhActive = hhCart && !(_rule('barPromoBlocksHH') && cartHasBarPromo());
    const saleMark = promoApplied ? '' : (getActiveDeal(it.id) ? ' 🔥' : ((isMain && hhActive) ? ' ⚡' : ((!isMain && it.saleDay === todayDay && it.salePrice) ? ' 🔥' : '')));
    const imgUrl = it.img && it.img.trim();
    const safeItName = escH(it.name);
    html+=`<div class="ci">
      <div class="ci-img">${imgUrl?`<img src="${imgUrl}" alt="${safeItName}" loading="lazy" style="width:100%;height:100%;object-fit:cover" onerror="this.parentElement.innerHTML='<span aria-hidden=\"true\" style=\"font-size:24px;display:flex;align-items:center;justify-content:center;height:100%\">${it.emoji||'🍽️'}</span>'">`:'<span aria-hidden="true" style="font-size:24px;display:flex;align-items:center;justify-content:center;height:100%">'+(it.emoji||'🍽️')+'</span>'}</div>
      <div class="ci-info"><div class="ci-name">${safeItName}</div><div class="ci-price">${itemPrice.toLocaleString('ru-RU')} ₸ × ${q} = ${sub.toLocaleString('ru-RU')} ₸${saleMark}</div></div>
      <div class="ci-qty" aria-live="polite"><button onclick="chg(${id},-1,event)" aria-label="Убрать «${safeItName}» из корзины">−</button><span>${q}</span><button onclick="chg(${id},1,event)" aria-label="Добавить ещё «${safeItName}»">+</button></div>
    </div>`;
  }
  if(!keys.length) {
    document.getElementById('sheet-body').innerHTML=`<div class="empty-cart"><div class="ei">🛒</div><p>Корзина пуста. Добавьте что-нибудь!</p></div>`;
    return;
  }
  window._cartTotal = t;
  const totalHtml=`<div class="total-row"><span class="total-label">Итого</span><span class="total-sum">${t.toLocaleString('ru-RU')} ₸</span></div>${buildFreeDeliveryBar(t)}`;
  const formHtml = `<div class="order-form">
    <div class="form-section">Оформить заказ</div>
      <div class="field"><label for="fphone">Телефон *</label>
<div class="phone-wrap">
<span class="phone-prefix" aria-hidden="true">+7</span>
<input type="tel" id="fphone" placeholder="777 123 45 67" maxlength="10" inputmode="numeric" required aria-required="true" autocomplete="tel-national">
</div>
</div>
      <div id="otp-area"></div>
      <div id="bonus-banner"></div>
      <div class="field"><label for="fname">Имя *</label><input type="text" id="fname" placeholder="Ваше имя" required aria-required="true" autocomplete="name"></div>
      <div class="field"><label for="faddr">Адрес доставки *</label>
<input type="text" id="faddr" placeholder="Улица, дом, квартира" required aria-required="true" autocomplete="street-address">
</div>
      <div class="field"><label for="fbday">Дата рождения</label>
<input type="text" id="fbday" inputmode="numeric" maxlength="10" placeholder="ДД.ММ.ГГГГ" autocomplete="bday" aria-describedby="fbday-hint">
<div id="fbday-hint" style="font-size:12px;color:var(--text-muted,#888);margin-top:5px">🎂 Укажите дату рождения — в день рождения подарим подарок и поздравим вас!</div>
</div>
      <div class="field"><label for="fcomment">Комментарий</label><textarea id="fcomment" placeholder="Пожелания к заказу..."></textarea></div>
      <div class="field"><label for="fpromo">Промокод</label>
<div style="display:flex;gap:8px">
<input type="text" id="fpromo" placeholder="Если есть промокод" autocomplete="off" style="flex:1" oninput="this.value=this.value.toUpperCase()" aria-describedby="promo-msg">
<button type="button" class="geo-btn" onclick="applyPromo()">Применить</button>
</div>
<div id="promo-msg" style="font-size:12px;margin-top:5px" aria-live="polite"></div>
</div>
      <div class="field"><label id="pay-methods-label">Способ оплаты</label><div id="pay-methods" role="group" aria-labelledby="pay-methods-label"></div></div>
    <button class="order-btn" onclick="sendOrderViaBot(this)"><span>Оформить доставку</span><span aria-hidden="true" style="font-size:22px">💬</span></button>
  </div>`;
  document.getElementById('sheet-body').innerHTML = html + totalHtml + formHtml;
  setTimeout(()=>{
   ['fphone','fname','faddr','fcomment','fbday'].forEach(id=>{
     const el=document.getElementById(id);
     if(!el) return;
     el.value=sessionStorage.getItem('chechil_'+id)||'';
     el.oninput=()=>{ if(id==='fbday') el.value=maskBday(el.value); sessionStorage.setItem('chechil_'+id,el.value); if(id==='fphone') onPhoneInput(); };
   });
   renderPayMethods();
   // промокод восстанавливаем и пере-применяем
   const fp=document.getElementById('fpromo');
   if(fp){ fp.value=sessionStorage.getItem('chechil_fpromo')||''; if(fp.value) applyPromo(true); }
   // если телефон уже сохранён — разблокировать поля и подтянуть профиль/бонусы
   const ph=(document.getElementById('fphone')?.value||'').replace(/\D/g,'');
   if(ph.length===10) onPhoneInput();
  },0);
}



function toast(msg) {
  const t=document.getElementById('toast');
  t.textContent=msg; t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'),2000);
}

let _isProgrammaticScroll = false;
let _programmaticScrollTimer = null;

function scrollToSec(id, btn) {
  document.querySelectorAll('.cat-pill').forEach(p=>{p.classList.remove('active');p.setAttribute('aria-current','false');});
  btn.classList.add('active');
  btn.setAttribute('aria-current', 'true');
  _activeCatIndex = Array.prototype.indexOf.call(btn.parentElement.children, btn);
  const el = document.getElementById('sec-' + id);
  if (!el) return;
  // Блокируем scroll-listener на время программного скролла
  _isProgrammaticScroll = true;
  clearTimeout(_programmaticScrollTimer);
  _programmaticScrollTimer = setTimeout(() => { _isProgrammaticScroll = false; }, 900);
  // window.scrollTo не вызывает белую вспышку на iOS Safari в отличие от scrollIntoView
  const header = document.querySelector('.app-header');
  const headerH = header ? header.offsetHeight : 0;
  const top = el.getBoundingClientRect().top + window.scrollY - headerH - 4;
  window.scrollTo({ top: top, behavior: 'smooth' });
}

let _scrollTicking = false;
// Подсветка активной категории. Используем getBoundingClientRect (как в
// scrollToSec) — единая система координат, устойчива к подгрузке фото,
// которое меняет высоту секций. Выбираем последнюю секцию, чей верх прошёл
// линию-«щуп» под шапкой; на самом низу страницы — всегда последняя.
function _updateActiveCat() {
  const pills = document.querySelectorAll('.cat-pill');
  const secs = document.querySelectorAll('.menu-section');
  if (!pills.length || !secs.length) return;
  const headerH = (document.querySelector('.app-header') || {}).offsetHeight || 0;
  const probe = window.scrollY + headerH + 16;
  let idx = 0;
  for (let i = 0; i < secs.length; i++) {
    const top = secs[i].getBoundingClientRect().top + window.scrollY;
    if (top - 8 <= probe) idx = i; else break;
  }
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
    idx = secs.length - 1; // докрутили до низа — последняя категория
  }
  idx = Math.min(idx, pills.length - 1);
  if (idx !== _activeCatIndex) {
    if (pills[_activeCatIndex]) { pills[_activeCatIndex].classList.remove('active'); pills[_activeCatIndex].setAttribute('aria-current', 'false'); }
    if (pills[idx]) { pills[idx].classList.add('active'); pills[idx].setAttribute('aria-current', 'true'); pills[idx].scrollIntoView({ block: 'nearest', inline: 'center' }); }
    _activeCatIndex = idx;
  }
}
window.addEventListener('scroll', () => {
  if (_scrollTicking || _isProgrammaticScroll) return;
  _scrollTicking = true;
  requestAnimationFrame(() => { _updateActiveCat(); _scrollTicking = false; });
}, { passive: true });

// ===== PROMO DAYS =====
// JS getDay(): 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu
// ===== CMS PROMOS (читаем из localStorage, сохранённого CMS-админкой) =====
(function() {
  try {
    const raw = localStorage.getItem('chechil_promos');
    if (!raw) return;
    const p = JSON.parse(raw);
    // Перезаписываем FREE_DELIVERY_MIN из CMS
    if (p.freeDelivery && typeof p.freeDelivery.minSum === 'number') {
      window._CMS_FREE_DELIVERY_MIN = p.freeDelivery.minSum;
      window._CMS_FREE_DELIVERY_ENABLED = p.freeDelivery.enabled !== false;
    }
    // Сохраняем настройки happy hours
    if (p.happyHours) window._CMS_HH = p.happyHours;
    // Сохраняем ежедневные акции
    if (Array.isArray(p.daily)) window._CMS_DAILY = p.daily;
    // Скидки на конкретные товары
    if (Array.isArray(p.itemDeals)) buildItemDeals(p.itemDeals);
    // Кастомные баннеры
    if (Array.isArray(p.banners)) window._CMS_BANNERS = p.banners;
    // Правила совмещения акций
    if (p.rules && typeof p.rules === 'object') window._CMS_RULES = p.rules;
  } catch(e) {}
})();

// Применяем FREE_DELIVERY_MIN из CMS если есть
if (typeof window._CMS_FREE_DELIVERY_MIN === 'number') {
  FREE_DELIVERY_MIN = window._CMS_FREE_DELIVERY_ENABLED ? window._CMS_FREE_DELIVERY_MIN : Infinity;
}

// PROMOS для промо-полоски: сначала из CMS, затем хардкод
const _PROMOS_DEFAULT = {
  1: { icon:'🥃', name:'Крепкий понедельник', desc:'Спеццены на крепкий алкоголь' },
  2: { icon:'🍺', name:'Пивной вторник',      desc:'Пиво за полцены!',             badge:'−50%' },
  3: { icon:'🍹', name:'Коктейльная среда',   desc:'Спеццены на коктейли' },
  4: { icon:'🍷', name:'Винный четверг',      desc:'Спеццены на вино' },
};
let PROMOS = (function() {
  if (!window._CMS_DAILY || !window._CMS_DAILY.length) return _PROMOS_DEFAULT;
  const map = {};
  window._CMS_DAILY.forEach(d => { map[d.day] = { icon: d.icon, name: d.name, desc: d.desc, badge: d.badge }; });
  return map;
})();

// Применяет блок акций из menu.json (или localStorage) ко всем производным
// настройкам: счастливые часы, бесплатная доставка, акции дня. Вызывается
// и при загрузке menu.json — тогда настройки видят все посетители сайта.
function applyCmsPromos(p) {
  if (!p || typeof p !== 'object') return;
  // Бесплатная доставка: наличие (enabled) + условие (минимальная сумма)
  if (p.freeDelivery && typeof p.freeDelivery.minSum === 'number') {
    window._CMS_FREE_DELIVERY_MIN = p.freeDelivery.minSum;
    window._CMS_FREE_DELIVERY_ENABLED = p.freeDelivery.enabled !== false;
    FREE_DELIVERY_MIN = window._CMS_FREE_DELIVERY_ENABLED ? window._CMS_FREE_DELIVERY_MIN : Infinity;
  }
  // Счастливые часы: наличие (enabled) + процент (discount) + условие (from/to)
  if (p.happyHours) window._CMS_HH = p.happyHours;
  // Акции дня: полный список (добавление/удаление/правки приходят отсюда)
  if (Array.isArray(p.daily)) {
    window._CMS_DAILY = p.daily;
    const map = {};
    p.daily.forEach(d => { if (d && d.day != null) map[d.day] = { icon: d.icon, name: d.name, desc: d.desc, badge: d.badge }; });
    PROMOS = map;
    if (typeof todayDay !== 'undefined') todayPromo = PROMOS[todayDay];
  }
  // Скидки на конкретные товары (блюдо/напиток): день -1 = каждый день
  if (Array.isArray(p.itemDeals)) buildItemDeals(p.itemDeals);
  // Кастомные баннеры (текст/фото) — показываются вверху меню/доставки
  if (Array.isArray(p.banners)) window._CMS_BANNERS = p.banners;
  // Правила совмещения акций
  if (p.rules && typeof p.rules === 'object') window._CMS_RULES = p.rules;
}

// Читает правило из CMS с дефолтом true (всё включено по умолчанию)
function _rule(name) {
  return !(window._CMS_RULES && window._CMS_RULES[name] === false);
}

// На какой странице мы сейчас — баннеры можно таргетировать отдельно
const CURRENT_PAGE = /delivery/i.test(location.pathname) ? 'delivery' : 'menu';
// HTML кастомных баннеров для текущей страницы (вставляется вверху меню)
function renderCmsBanners() {
  const list = window._CMS_BANNERS;
  if (!Array.isArray(list) || !list.length) return '';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;' }[c]));
  const items = list.filter(b => b && b.enabled !== false && (!Array.isArray(b.pages) || b.pages.includes(CURRENT_PAGE)));
  if (!items.length) return '';
  const buildOne = b => {
    let inner;
    if (b.type === 'image' && b.image) {
      inner = `<div class="cms-banner image"><img src="${esc(b.image)}" alt="${esc(b.title || 'Акция')}" loading="lazy"></div>`;
    } else {
      const icon = b.icon ? `<span class="cb-icon">${esc(b.icon)}</span>` : '';
      const sub = b.subtitle ? `<div class="cb-sub">${esc(b.subtitle)}</div>` : '';
      const badge = b.badge ? `<div class="cb-badge">${esc(b.badge)}</div>` : '';
      inner = `<div class="cms-banner text">${icon}<div class="cb-body"><div class="cb-title">${esc(b.title || '')}</div>${sub}</div>${badge}</div>`;
    }
    if (b.link) {
      const ext = /^https?:/i.test(b.link);
      return `<a href="${esc(b.link)}" class="cms-banner-link" style="display:block;text-decoration:none;color:inherit;cursor:pointer"${ext ? ' target="_blank" rel="noopener"' : ''}>${inner}</a>`;
    }
    return inner;
  };

  // Один баннер — обычный блок. Несколько — карусель (крутится слева направо).
  if (items.length === 1) return `<div class="cms-banners">${buildOne(items[0])}</div>`;
  const slides = items.map(b => `<div class="cms-slide">${buildOne(b)}</div>`).join('');
  const dots = items.map((_, i) => `<button type="button" class="cms-dot${i === 0 ? ' active' : ''}" data-i="${i}" aria-label="Баннер ${i + 1}"></button>`).join('');
  return `<div class="cms-carousel" id="cms-carousel"><div class="cms-viewport"><div class="cms-track" id="cms-track">${slides}</div></div><div class="cms-dots">${dots}</div></div>`;
}

let _cmsCarouselTimer = null;
function initCmsCarousel() {
  if (_cmsCarouselTimer) { clearInterval(_cmsCarouselTimer); _cmsCarouselTimer = null; }
  const track = document.getElementById('cms-track');
  if (!track) return;
  const n = track.children.length;
  if (n < 2) return;
  const dots = Array.prototype.slice.call(document.querySelectorAll('#cms-carousel .cms-dot'));
  let idx = 0;
  const go = i => {
    idx = (i % n + n) % n;
    track.style.transform = 'translateX(-' + (idx * 100) + '%)';
    dots.forEach((d, j) => d.classList.toggle('active', j === idx));
  };
  const start = () => { _cmsCarouselTimer = setInterval(() => go(idx + 1), 4500); };
  const stop = () => { if (_cmsCarouselTimer) { clearInterval(_cmsCarouselTimer); _cmsCarouselTimer = null; } };
  start();
  dots.forEach((d, j) => d.addEventListener('click', () => { go(j); stop(); start(); }));
  // свайп пальцем
  let sx = null;
  track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; stop(); }, { passive: true });
  track.addEventListener('touchend', e => {
    if (sx != null) { const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); }
    sx = null; start();
  }, { passive: true });
}

// Строит индексы скидок: по id товара и по id категории.
function buildItemDeals(deals) {
  window._ITEM_DEALS = deals;
  const im = {}, cm = {};
  deals.forEach(d => {
    if (!d || d.enabled === false) return;
    if (d.scope === 'category' && d.catId != null) {
      (cm[d.catId] = cm[d.catId] || []).push(d);
    } else if (d.itemId != null) {
      (im[d.itemId] = im[d.itemId] || []).push(d);
    }
  });
  window._ITEM_DEALS_MAP = im;
  window._CAT_DEALS_MAP = cm;
}
// Карта «товар → категория» — нужна, чтобы применять скидки на категорию.
function rebuildItemCatMap() {
  const m = {};
  try {
    (MENU || []).forEach(c => c.items.forEach(it => { m[it.id] = c.id; }));
    (typeof BAR_MENU !== 'undefined' ? BAR_MENU : []).forEach(c => c.items.forEach(it => { m[it.id] = c.id; }));
  } catch (e) {}
  window._ITEM_CAT_MAP = m;
}
function _dealActiveToday(d) { return d.day === -1 || d.day == null || d.day === todayDay; }
// Возвращает активную сегодня скидку для товара (или null).
// Приоритет: персональная скидка на товар > скидка на его категорию.
function getActiveDeal(itemId) {
  const im = window._ITEM_DEALS_MAP;
  if (im && im[itemId]) {
    for (const d of im[itemId]) if (_dealActiveToday(d)) return d;
  }
  const cm = window._CAT_DEALS_MAP;
  if (cm) {
    if (!window._ITEM_CAT_MAP) rebuildItemCatMap();
    const catId = window._ITEM_CAT_MAP[itemId];
    if (catId != null && cm[catId]) {
      for (const d of cm[catId]) if (_dealActiveToday(d)) return d;
    }
  }
  return null;
}
// Итоговая цена товара с учётом скидки: процент или фиксированная цена.
function dealPrice(it, deal) {
  if (!deal) return it.price;
  if (deal.type === 'price') return Math.max(0, Math.round(deal.value));
  return Math.round(it.price * (1 - (deal.value || 0) / 100));
}

// ===== HAPPY HOURS =====

function getHappyHourDiscount() {
  return (window._CMS_HH && window._CMS_HH.discount) ? window._CMS_HH.discount / 100 : 0.20;
}

// ===== CENTRAL PRICE LOGIC =====
// Правила:
// 1. Промокод → отключает ВСЕ скидки (цены базовые), только сумма промокода вычитается
// 2. Акционный барный товар в корзине → HH на кухню НЕ действует (акции не пересекаются)
// 3. Кухня в HappyHour (13-18) → −20%, только если в корзине нет акционных барных товаров
// 4. Бар в день акции → акционная цена, независимо от HappyHour
// 5. Персональная скидка (itemDeal) → приоритет над всем остальным
// 6. Бонусы → независимы, не влияют на скидки
// 7. Бесплатная доставка НЕ даётся если: промокод, или HH+кухня, или барная акция в корзине

function getItemPrice(it, isMainMenu) {
  // Персональная скидка на товар имеет приоритет над всем остальным
  const deal = getActiveDeal(it.id);
  if (deal) return dealPrice(it, deal);
  const hh = isHappyHour();
  if (isMainMenu) {
    // Кухня: HH даёт −20%; барная акция блокирует HH только если правило включено
    const hhBlocked = _rule('barPromoBlocksHH') && cartHasBarPromo();
    return (hh && !hhBlocked) ? Math.round(it.price * (1 - getHappyHourDiscount())) : it.price;
  } else {
    // Бар: только акция дня, HH не влияет
    return (it.saleDay === todayDay && it.salePrice) ? it.salePrice : it.price;
  }
}

function cartHasBarPromo() {
  // Есть ли в корзине хоть один барный товар по акции дня
  for (const idStr of Object.keys(cart)) {
    const id = +idStr;
    for (const cat of BAR_MENU) {
      const it = cat.items.find(i => i.id === id);
      if (it && it.saleDay === todayDay && it.salePrice) return true;
    }
  }
  return false;
}

function cartHasKitchenItems() {
  for (const idStr of Object.keys(cart)) {
    const id = +idStr;
    for (const cat of MENU) {
      if (cat.items.find(i => i.id === id)) return true;
    }
  }
  return false;
}

function isFreeDeliveryAvailable(cartTotal) {
  if (hasAppliedPromo()) return false;
  if (_rule('hhBlocksFreeDelivery') && isHappyHour() && cartHasKitchenItems()) return false;
  if (_rule('barPromoBlocksFreeDelivery') && cartHasBarPromo()) return false;
  return cartTotal >= FREE_DELIVERY_MIN;
}

function shouldShowFreeDeliveryProgress() {
  if (hasAppliedPromo()) return false;
  if (_rule('hhBlocksFreeDelivery') && isHappyHour() && cartHasKitchenItems()) return false;
  if (_rule('barPromoBlocksFreeDelivery') && cartHasBarPromo()) return false;
  return true;
}
// ===== END CENTRAL PRICE LOGIC =====

function initHappyHoursBanner() {
  const banner = document.getElementById('happy-hours-banner');
  if (!banner) return;
  if (isHappyHour()) {
    banner.classList.add('active');
  } else {
    banner.classList.remove('active');
  }
}
// ===== END HAPPY HOURS =====

// === CMS INTEGRATION (part 2 of 2) ===
// Применяем барное меню из CMS, если оно есть
let BAR_MENU = window._menuJsonBar || _cms.bar || [];
// === END CMS INTEGRATION ===

// ===== TODAY'S PROMO =====
let todayDay = new Date().getDay(); // 0=Sun,1=Mon,2=Tue,3=Wed,4=Thu
let todayPromo = PROMOS[todayDay];

function initPromoStrip() {
  const strip = document.getElementById('promo-strip');
  if (!strip) return;
  if (!todayPromo) { strip.classList.add('hidden'); return; }
  strip.classList.remove('hidden');
  document.getElementById('aps-icon').textContent = todayPromo.icon || '🔥';
  document.getElementById('aps-text').textContent = todayPromo.name + ' — ' + todayPromo.desc;
}

function scrollToBar() {
  let targetId = '';

  switch (todayDay) {
    case 1:
      targetId = 'sec-krepkoe';
      break;
    case 2:
      targetId = 'sec-razliv';
      break;
    case 3:
      targetId = 'sec-kokteyli';
      break;
    case 4:
      targetId = 'sec-igristye';
      break;
    default:
      targetId = 'sec-krepkoe';
  }

  const el = document.getElementById(targetId);
  if (el) {
    el.scrollIntoView({ behavior: USE_LIGHT_IOS_MODE ? 'auto' : 'smooth', block: 'start' });
  }
}

// ===== BAR CARD =====
function barCard(it) {
  const deal = getActiveDeal(it.id);
  const dealSale = deal ? dealPrice(it, deal) : null;
  const onSale = dealSale != null || (it.saleDay === todayDay && it.salePrice);
  const salePrice = dealSale != null ? dealSale : it.salePrice;
  const saleTag = dealSale != null ? (deal.label || ('−' + Math.round((1 - dealSale / it.price) * 100) + '%')) : 'СКИДКА';
  const emoji = it.emoji || '🍹';
  const imgUrl = it.img && it.img.trim();
  const safeName = escH(it.name);
  const fallbackIcon = it.volume && it.volume.includes('л') && parseFloat(it.volume) >= 0.5 ? '🍾' : emoji;
  const imgHtml = buildMenuImg(imgUrl, safeName, it.id);

  const priceHtml = onSale
    ? `<div>
        <span class="price-old">${it.price.toLocaleString('ru-RU')} ₸</span>
        <span class="price-sale">${salePrice.toLocaleString('ru-RU')} ₸ <span class="sale-fire">🔥</span></span>
        ${it.volume ? `<div class="card-wt">${it.volume}</div>` : ''}
      </div>`
    : `<div>
        <div class="card-price">${it.price.toLocaleString('ru-RU')}<span>₸</span></div>
        ${it.volume ? `<div class="card-wt">${it.volume}</div>` : ''}
      </div>`;

  const inCart = cart[it.id] || 0;
  const btn = inCart > 0
    ? `<div class="qty-ctrl" id="qc-${it.id}" aria-live="polite"><button onclick="chg(${it.id},-1,event)" aria-label="Убрать «${safeName}» из корзины">−</button><span id="qn-${it.id}">${inCart}</span><button onclick="chg(${it.id},1,event)" aria-label="Добавить ещё «${safeName}»">+</button></div>`
    : `<button class="add-btn" id="ab-${it.id}" onclick="add(${it.id},event)" aria-label="Добавить «${safeName}» в корзину, ${it.price.toLocaleString('ru-RU')} ₸">+</button>`;

  return `<div class="menu-card" id="card-${it.id}" data-sku="b:${it.id}" style="position:relative">
    ${onSale ? `<div class="sale-tag" aria-hidden="true">${saleTag}</div>` : ''}
    <div class="card-img" style="background:#1a1a1a;font-size:38px;display:flex;align-items:center;justify-content:center;color:#fecc00">
      ${imgHtml}<span class="fallback" aria-hidden="true" style="display:${imgUrl?'none':'flex'}">${fallbackIcon}</span>
    </div>
    <div class="card-body">
      <div>
        <h3 class="card-name">${escH(it.name)}</h3>
        ${it.desc ? `<div class="card-desc">${escH(it.desc)}</div>` : ''}
      </div>
      <div class="card-bottom">
        ${priceHtml}
        ${btn}
      </div>
    </div>
  </div>`;
}


// Сводка заказа (для уведомления в отслеживающий бот)
function buildOrderLines() {
  const fname = document.getElementById('fname')?.value?.trim();
  const fphone = document.getElementById('fphone')?.value?.trim();
  const faddr = document.getElementById('faddr')?.value?.trim();
  const ftable = document.getElementById('ftable')?.value?.trim();
  const fcomment = document.getElementById('fcomment')?.value?.trim();
  const fbdayVal = document.getElementById('fbday')?.value?.trim();
  const payLabels = { gold: 'Kaspi Gold', red: 'Kaspi Red (рассрочка)', card: 'Картой онлайн' };
  const payLabel = payLabels[window._payMethod] || window._payMethod || 'Kaspi Gold';
  let lines = ['🌟 *ЗАКАЗ CHECHIL*\n'];
  lines.push('📋 *Тип:* Доставка');
  if (fname) lines.push(`👤 *Имя:* ${fname}`);
  if (fphone) lines.push(`📱 *Телефон:* +7${fphone.replace(/\D/g,'')}`);
  if (fbdayVal) lines.push(`🎂 *Дата рождения:* ${fbdayVal}`);
  lines.push(`💳 *Оплата:* ${payLabel}`);
  if (faddr) lines.push(`📍 *Адрес:* ${faddr}`);
  if (ftable) lines.push(`🪑 *Стол:* ${ftable}`);
  const hhOrder = isHappyHour();
  const hasBarPromo = cartHasBarPromo();
  const promoApplied = hasAppliedPromo();
  if (promoApplied) lines.push(`🎟 *Промокод ${window._promo.code}: −${window._promo.discount.toLocaleString('ru-RU')} ₸*`);
  else {
    if (hasBarPromo) lines.push('🔥 *В заказе акционный товар бара*');
    else if (hhOrder) lines.push(`⚡ *Счастливые часы: скидка ${Math.round(getHappyHourDiscount()*100)}% на основное меню*`);
  }
  // Доставка
  const orderTotal = Object.entries(cart).reduce((sum, [idStr, q]) => {
    const id = +idStr;
    let it = null; let isMain = false;
    for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) { isMain = true; break; } }
    if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
    return it ? sum + (promoApplied ? it.price : getItemPrice(it, isMain)) * q : sum;
  }, 0);
  if (promoApplied || hhOrder || hasBarPromo) {
    lines.push('🚗 *Доставка:* уточнит менеджер');
  } else if (orderTotal >= FREE_DELIVERY_MIN) {
    lines.push('🚗 *Доставка: БЕСПЛАТНО* 🎉');
  }
  lines.push('\n🍽️ *Состав заказа:*');
  let t = 0;
  for (const [idStr, q] of Object.entries(cart)) {
    const id = +idStr; let it = null; let isMain = false;
    for (const cat of MENU) { it = cat.items.find(i => i.id === id); if (it) { isMain = true; break; } }
    if (!it) for (const cat of BAR_MENU) { it = cat.items.find(i => i.id === id); if (it) break; }
    if (!it) continue;
    const p = promoApplied ? it.price : getItemPrice(it, isMain);
    const sub = p * q; t += sub;
    const saleMark = promoApplied ? '' : (getActiveDeal(it.id) ? ' 🔥' : ((isMain && hhOrder && !hasBarPromo) ? ' ⚡' : ((!isMain && it.saleDay === todayDay && it.salePrice) ? ' 🔥' : '')));
    lines.push(`• ${it.name}${it.volume ? ' (' + it.volume + ')' : ''} × ${q} = ${sub.toLocaleString('ru-RU')} ₸${saleMark}`);
  }
  if (promoApplied) lines.push(`\n💰 *Итого без промокода: ${t.toLocaleString('ru-RU')} ₸*`);
  if (promoApplied) lines.push(`🎟 *Промокод: −${window._promo.discount.toLocaleString('ru-RU')} ₸*`);
  lines.push(`\n💰 *Итого: ${Math.max(0, t - (promoApplied ? window._promo.discount : 0)).toLocaleString('ru-RU')} ₸*`);
  if (fcomment) lines.push(`\n💬 *Комментарий:* ${fcomment}`);
  return lines;
}

// Уведомление в отслеживающий бот — чтобы владелец видел все заказы с сайта
function notifyTrackingBot(lines) {
  const TG_TOKEN = '8881119666:AAHOLdxrJ5lnggZvepSrGb2_6wYk4hOqNyM';
  const TG_CHAT  = '845239408';
  const tgText   = lines.join('\n').replace(/\*/g, ''); // убираем markdown
  return fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: TG_CHAT, text: tgText, parse_mode: 'HTML' })
  }).catch(() => {}); // тихая ошибка — заказ всё равно уйдёт в ИИ-бота
}

// sku позиции для бота: k:<id> — кухня, b:<id> — бар
function cartSkuFor(id) {
  for (const cat of MENU) if (cat.items.find(i => i.id === id)) return 'k:' + id;
  for (const cat of BAR_MENU) if (cat.items.find(i => i.id === id)) return 'b:' + id;
  return null;
}

// Оформление заказа: уведомление в отслеживающий бот + передача в ИИ-бота
// ===== СТОП-ЛИСТ НА САЙТЕ =====
window._stops = new Set();

async function applyStops() {
  try {
    const r = await fetch('/.netlify/functions/stops-public', { cache: 'no-store' });
    if (!r.ok) return;
    const data = await r.json();
    window._stops = new Set(data.items || []);
    document.querySelectorAll('[data-sku]').forEach(function(cardEl) {
      const sku = cardEl.getAttribute('data-sku');
      if (window._stops.has(sku)) _dimCard(cardEl);
      else _undimCard(cardEl);
    });
  } catch(e) {}
}

function _dimCard(cardEl) {
  if (cardEl.querySelector('.stop-overlay')) return;
  const ov = document.createElement('div');
  ov.className = 'stop-overlay';
  ov.innerHTML = '<span>Нет<br>в наличии</span>';
  ov.style.cssText = 'position:absolute;inset:0;background:rgba(0,0,0,0.58);border-radius:16px;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:13px;text-align:center;z-index:10;pointer-events:none;letter-spacing:.5px;';
  cardEl.style.position = 'relative';
  cardEl.appendChild(ov);
  const btn = cardEl.querySelector('.add-btn');
  if (btn) { btn.disabled = true; btn.style.opacity = '0.25'; btn.style.pointerEvents = 'none'; }
}

function _undimCard(cardEl) {
  const ov = cardEl.querySelector('.stop-overlay');
  if (ov) ov.remove();
  const btn = cardEl.querySelector('.add-btn');
  if (btn) { btn.disabled = false; btn.style.opacity = ''; btn.style.pointerEvents = ''; }
}
// ===== END СТОП-ЛИСТ =====


// ===== TEST HELPER =====
function testPromo(day) {
  todayDay = (day === 0) ? new Date().getDay() : day;
  todayPromo = PROMOS[todayDay];
  const names = {1:'🥃 Понедельник', 2:'🍺 Вторник', 3:'🍹 Среда', 4:'🍷 Четверг', 5:'Пятница', 6:'Суббота', 0:'Воскресенье'};
  console.log('%c ТЕСТ: ' + (names[todayDay] || todayDay), 'background:#fecc00;color:#000;padding:4px 8px;border-radius:4px;font-weight:bold');
  document.getElementById('menu-content').innerHTML = '';
  buildCats();
  buildMenu();
  initPromoStrip();
  initHappyHoursBanner();
}

// Тест счастливых часов прямо из консоли
// testHappyHours(true)  — включить скидку 20%
// testHappyHours(false) — выключить
// testHappyHours()      — вернуть реальное время
let _hhOverride = null;
function isHappyHour() {
  if (_hhOverride !== null) return _hhOverride;
  const cfg = window._CMS_HH;
  if (cfg && cfg.enabled === false) return false;
  const now = new Date();
  const cur = now.getHours() * 60 + now.getMinutes();
  if (cfg && cfg.from && cfg.to) {
    const [fh, fm] = cfg.from.split(':').map(Number);
    const [th, tm] = cfg.to.split(':').map(Number);
    return cur >= fh * 60 + fm && cur < th * 60 + tm;
  }
  return now.getHours() >= 13 && now.getHours() < 18;
}
function testHappyHours(state) {
  if (state === undefined) {
    _hhOverride = null;
    console.log('%c ⚡ Счастливые часы: РЕАЛЬНОЕ ВРЕМЯ (' + (isHappyHour() ? 'АКТИВНЫ' : 'не активны') + ')', 'background:#111;color:#fecc00;padding:4px 8px;border-radius:4px;font-weight:bold');
  } else {
    _hhOverride = !!state;
    console.log('%c ⚡ Счастливые часы: ' + (_hhOverride ? 'ВКЛЮЧЕНЫ (скидка 20%)' : 'ВЫКЛЮЧЕНЫ'), 'background:' + (_hhOverride ? '#fecc00' : '#333') + ';color:' + (_hhOverride ? '#000' : '#fecc00') + ';padding:4px 8px;border-radius:4px;font-weight:bold');
  }
  document.getElementById('menu-content').innerHTML = '';
  buildCats();
  buildMenu();
  initHappyHoursBanner();
}

// ===== LIGHTBOX =====
function openLightbox(src, name) {
  const lb = document.getElementById('lightbox');
  const img = document.getElementById('lb-img');
  const nm = document.getElementById('lb-name');
  img.src = src;
  img.alt = name || '';
  nm.textContent = name || '';
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
  trapFocus(lb);
  setTimeout(() => { const btn = lb.querySelector('.lb-close'); if (btn) btn.focus(); }, 60);
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb.classList.contains('open')) return;
  lb.classList.remove('open');
  document.body.style.overflow = '';
  document.getElementById('lb-img').removeAttribute('src');
  releaseFocusTrap();
}

// Close on Escape: лайтбокс → корзина → модалка "закрыто", в порядке приоритета
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (document.getElementById('lightbox').classList.contains('open')) { closeLightbox(); return; }
  if (isCartOpen) { closeCart(); return; }
  const closedOverlay = document.getElementById('closed-modal-overlay');
  if (closedOverlay && closedOverlay.style.display !== 'none') closeClosedModal();
});

// ===== CLEAR CART =====
function clearCart() {
  if (!Object.keys(cart).length) return;
  cart = {};
  updateUI();
  renderSheet();
  // Refresh all card controls
  document.querySelectorAll('.qty-ctrl').forEach(el => {
    const id = +el.id.replace('qc-','');
    refreshCard(id);
  });
  toast('Корзина очищена');
}



function updateWorkingStatus(){
 const now=new Date();
 const day=now.getDay(); //0 sun 1 mon
 const mins=now.getHours()*60+now.getMinutes();
 let open=false;
 let message='';
 if(day===1){
   open = mins>=18*60 && mins<=24*60+30;
   message = open ? '🟢 Сейчас принимаем заказы (до 00:30)' : '🔴 В понедельник принимаем заказы с 18:00 до 00:30';
 } else {
   open = mins>=13*60 && mins<=24*60+30;
   message = open ? '🟢 Сейчас принимаем заказы (до 00:30)' : '🔴 Сегодня принимаем заказы с 13:00 до 00:30';
 }
 let el=document.getElementById('workStatus');
 if(!el){
   el=document.createElement('div');
   el.id='workStatus';
   el.style.cssText='position:relative;top:0;z-index:9999;padding:12px;text-align:center;font-weight:700;background:#111;color:#fff';
   document.body.prepend(el);
 }
 el.textContent=message;
}
document.addEventListener('DOMContentLoaded',updateWorkingStatus);

// ===== CLOSED MODAL JS =====
function isRestaurantOpen() {
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
  const mins = now.getHours() * 60 + now.getMinutes();
  if (day === 1) { // Monday
    return mins >= 18 * 60 && mins <= 24 * 60 + 30;
  }
  return mins >= 13 * 60 && mins <= 24 * 60 + 30;
}

function closeClosedModal() {
  const overlay = document.getElementById('closed-modal-overlay');
  if (overlay) {
    overlay.style.opacity = '0';
    overlay.style.transition = 'opacity .25s';
    setTimeout(() => { overlay.style.display = 'none'; }, 250);
    releaseFocusTrap();
  }
}

document.addEventListener('DOMContentLoaded', function() {
  if (!isRestaurantOpen()) {
    const overlay = document.getElementById('closed-modal-overlay');
    if (overlay) {
      overlay.style.display = 'flex';
      trapFocus(overlay);
      setTimeout(() => { const btn = overlay.querySelector('.closed-modal-btn'); if (btn) btn.focus(); }, 60);
    }
  }
});
// ===== END CLOSED MODAL JS =====

document.addEventListener('DOMContentLoaded',()=>{try{enterMode();}catch(e){console.error(e)}});

(function(){
function scrollFocused(){
 const el=document.activeElement;
 if(el && (el.tagName==='INPUT' || el.tagName==='TEXTAREA')){
   setTimeout(()=>{el.scrollIntoView({block:'center',behavior:USE_LIGHT_IOS_MODE?'auto':'smooth'});},300);
 }
}
if(window.visualViewport){
 function updateVH(){
   document.documentElement.style.setProperty('--vvh', window.visualViewport.height+'px');
 }
 updateVH();
 window.visualViewport.addEventListener('resize', ()=>{updateVH();scrollFocused();});
}
document.addEventListener('focusin', scrollFocused);
})();

// ===== NIGHT MODE =====
(function() {
  var saved = localStorage.getItem('chechil_night');
  var hour = new Date().getHours();
  var isNight = saved !== null ? saved === '1' : (hour >= 22 || hour < 7);
  if (isNight) {
    document.body.classList.add('night');
    var btn = document.getElementById('night-toggle');
    if (btn) btn.textContent = '☀️';
  }
})();

function toggleNight() {
  var body = document.body;
  var btn = document.getElementById('night-toggle');
  var isNight = body.classList.toggle('night');
  btn.textContent = isNight ? '☀️' : '🌙';
  localStorage.setItem('chechil_night', isNight ? '1' : '0');
}

// Auto night mode hint (shown once per session)
window.addEventListener('load', function() {
  var hour = new Date().getHours();
  if ((hour >= 22 || hour < 7) && !sessionStorage.getItem('night_hint_shown')) {
    sessionStorage.setItem('night_hint_shown', '1');
    var hint = document.createElement('div');
    hint.className = 'night-hint';
    hint.textContent = '🌙 Включён ночной режим';
    document.body.appendChild(hint);
    setTimeout(function() { hint.classList.add('show'); }, 500);
    setTimeout(function() { hint.classList.remove('show'); setTimeout(function() { hint.remove(); }, 400); }, 3000);
  }
});
