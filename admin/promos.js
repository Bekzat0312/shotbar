async function renderPromosPage() {
  const p = promosData;
  const hh = p.happyHours;
  const fd = p.freeDelivery;

  let op = {};
  try {
    const res = await fetch('/.netlify/functions/settings-get', { credentials: 'same-origin' });
    if (res.ok) { const d = await res.json(); op = d.operational || {}; }
  } catch (e) { /* настройки бота недоступны — показываем поля пустыми */ }
  const bonusEnabled = op.BONUS_ENABLED !== 'off';

  const dailyHtml = p.daily.map(d => `
    <div class="daily-promo-item">
      <div class="daily-promo-day">${PROMO_DAYS_NAMES[d.day]}</div>
      <div class="daily-promo-body">
        <div class="daily-promo-name">${d.icon} ${escH(d.name)}</div>
        <div class="daily-promo-desc">${escH(d.desc)}</div>
      </div>
      ${d.badge ? `<div class="daily-promo-badge">${escH(d.badge)}</div>` : ''}
      <div class="daily-promo-acts">
        <button class="ib" onclick="openEditDailyPromo(${d.id})" title="Редактировать">✏️</button>
        <button class="ib danger" onclick="deleteDailyPromo(${d.id})" title="Удалить">🗑</button>
      </div>
    </div>`).join('');

  const dealsHtml = (p.itemDeals || []).map(d => {
    const dayName = (d.day === -1 || d.day == null) ? 'Всегда' : PROMO_DAYS_NAMES[d.day];
    const valTxt = d.type === 'price' ? `${(+d.value).toLocaleString('ru-RU')} ₸` : `−${d.value}%`;
    const isCat = d.scope === 'category';
    const targetName = isCat ? ('📂 ' + escH(d.catName || d.catId)) : escH(d.itemName || ('#' + d.itemId));
    const place = (d.isBar ? '🍺 Бар' : '🍽 Кухня') + (isCat ? ' · вся категория' : '');
    return `
    <div class="daily-promo-item">
      <div class="daily-promo-day">${dayName}</div>
      <div class="daily-promo-body">
        <div class="daily-promo-name">${targetName}</div>
        <div class="daily-promo-desc">${place} · ${valTxt}${d.enabled === false ? ' · выкл' : ''}</div>
      </div>
      <div class="daily-promo-badge">${valTxt}</div>
      <div class="daily-promo-acts">
        <button class="ib" onclick="openEditItemDeal(${d.id})" title="Редактировать">✏️</button>
        <button class="ib danger" onclick="deleteItemDeal(${d.id})" title="Удалить">🗑</button>
      </div>
    </div>`;
  }).join('');

  const bannersList = p.banners || [];
  const bannersHtml = bannersList.map((b, i) => {
    const where = (Array.isArray(b.pages) ? b.pages : ['menu','delivery']).map(x => x==='menu'?'Меню':'Доставка').join(', ');
    const title = b.type === 'image' ? '🖼 Фото-баннер' : escH(b.title || '(без заголовка)');
    return `
    <div class="daily-promo-item">
      <div class="daily-promo-day">${b.type === 'image' ? 'ФОТО' : 'ТЕКСТ'}</div>
      <div class="daily-promo-body">
        <div class="daily-promo-name">${b.type!=='image'&&b.icon?escH(b.icon)+' ':''}${title}</div>
        <div class="daily-promo-desc">${where}${b.enabled === false ? ' · выкл' : ''}</div>
      </div>
      <div class="daily-promo-acts">
        <button class="ib" onclick="moveBanner(${b.id},-1)" title="Выше" ${i===0?'disabled style="opacity:.3"':''}>⬆️</button>
        <button class="ib" onclick="moveBanner(${b.id},1)" title="Ниже" ${i===bannersList.length-1?'disabled style="opacity:.3"':''}>⬇️</button>
        <button class="ib" onclick="openEditBanner(${b.id})" title="Редактировать">✏️</button>
        <button class="ib danger" onclick="deleteBanner(${b.id})" title="Удалить">🗑</button>
      </div>
    </div>`;
  }).join('');

  document.getElementById('content').innerHTML = `
  <div class="promo-section">
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;flex-wrap:wrap">
      <div class="promo-page-title" style="margin-bottom:0">Акции & скидки</div>
      <button class="promo-logic-btn" onclick="showPromoLogicModal()">📋 Приоритет и логика</button>
    </div>
    <div class="promo-page-sub">Сохраните изменения, затем «Экспорт JSON → 🚀 Экспорт в GitHub» — и акции появятся на сайте у всех</div>

    <!-- Счастливые часы -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">⚡</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Счастливые часы</div>
          <div class="promo-card-sub">Скидка на кухню в определённое время</div>
        </div>
        <label class="promo-toggle" title="${hh.enabled?'Выключить':'Включить'}">
          <input type="checkbox" id="hh-enabled" ${hh.enabled?'checked':''} onchange="toggleHappyHours(this.checked)">
          <span class="promo-toggle-slider"></span>
        </label>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div><label>Начало</label><input type="time" id="hh-from" value="${hh.from}"></div>
          <div><label>Конец</label><input type="time" id="hh-to" value="${hh.to}"></div>
        </div>
        <div><label>Скидка (%)</label><input type="number" id="hh-discount" value="${hh.discount}" min="1" max="99" placeholder="20"></div>
      </div>
      <button class="promo-save-btn" onclick="saveHappyHours()">Сохранить</button>
    </div>

    <!-- Бесплатная доставка -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🚚</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Бесплатная доставка</div>
          <div class="promo-card-sub">Минимальная сумма для бесплатной доставки</div>
        </div>
        <label class="promo-toggle" title="${fd.enabled?'Выключить':'Включить'}">
          <input type="checkbox" id="fd-enabled" ${fd.enabled?'checked':''} onchange="toggleFreeDelivery(this.checked)">
          <span class="promo-toggle-slider"></span>
        </label>
      </div>
      <div class="promo-fields">
        <div><label>Сумма от (₸)</label><input type="number" id="fd-min" value="${fd.minSum}" min="0" placeholder="20000"></div>
      </div>
      <button class="promo-save-btn" onclick="saveFreeDelivery()">Сохранить</button>
    </div>

    <!-- Наценка Kaspi Red -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">💳</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Наценка Kaspi Red</div>
          <div class="promo-card-sub">+% к заказу при оплате в рассрочку (Kaspi Red)</div>
        </div>
      </div>
      <div class="promo-fields">
        <div><label>Наценка, %</label><input id="kr-pct" value="${escH(op.KASPI_RED_SURCHARGE_PCT||'')}" placeholder="7"></div>
      </div>
      <button class="promo-save-btn" onclick="saveKaspiRedSurcharge()">Сохранить</button>
    </div>

    <!-- Бонусная система -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">⭐</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Бонусная система (кэшбэк)</div>
          <div class="promo-card-sub">Кэшбэк баллами с покупок, уровни и сгорание баллов</div>
        </div>
        <label class="promo-toggle" title="${bonusEnabled?'Выключить':'Включить'}">
          <input type="checkbox" id="bn-enabled" ${bonusEnabled?'checked':''} onchange="toggleBonusEnabled(this.checked)">
          <span class="promo-toggle-slider"></span>
        </label>
      </div>
      <div class="promo-fields">
        <div class="fr">
          <div><label>Базовый кэшбэк, %</label><input id="bn-tier1-pct" value="${escH(op.BONUS_TIER1_PCT||'')}" placeholder="5"></div>
          <div><label>Порог 2 уровня, ₸</label><input id="bn-tier1-max" value="${escH(op.BONUS_TIER1_MAX||'')}" placeholder="100000"></div>
        </div>
        <div class="fr">
          <div><label>Кэшбэк 2 уровня, %</label><input id="bn-tier2-pct" value="${escH(op.BONUS_TIER2_PCT||'')}" placeholder="7"></div>
          <div><label>Порог 3 уровня, ₸</label><input id="bn-tier2-max" value="${escH(op.BONUS_TIER2_MAX||'')}" placeholder="300000"></div>
        </div>
        <div class="fr">
          <div><label>Кэшбэк 3 уровня (макс), %</label><input id="bn-tier3-pct" value="${escH(op.BONUS_TIER3_PCT||'')}" placeholder="10"></div>
          <div><label>Можно оплатить баллами, % от чека</label><input id="bn-redeem-max" value="${escH(op.BONUS_REDEEM_MAX_PCT||'')}" placeholder="50"></div>
        </div>
        <div><label>Баллы сгорают через, дней</label><input id="bn-ttl" value="${escH(op.BONUS_TTL_DAYS||'')}" placeholder="60"></div>
      </div>
      <button class="promo-save-btn" onclick="saveBonusSystem()">Сохранить</button>
    </div>

    <!-- Ежедневные акции -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🔥</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Ежедневные акции</div>
          <div class="promo-card-sub">Промо-полоска и акционные категории бара</div>
        </div>
      </div>
      <div class="daily-promos-list">${dailyHtml || '<div style="color:#aaa;font-size:13px;text-align:center;padding:12px">Нет ежедневных акций</div>'}</div>
      <button class="add-promo-btn" onclick="openAddDailyPromo()">+ Добавить акцию дня</button>
    </div>

    <!-- Скидки на конкретные товары -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">🏷️</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Скидки на товары</div>
          <div class="promo-card-sub">Скидка на конкретное блюдо или напиток — в выбранный день или каждый день</div>
        </div>
      </div>
      <div class="daily-promos-list">${dealsHtml || '<div style="color:#aaa;font-size:13px;text-align:center;padding:12px">Нет скидок на товары</div>'}</div>
      <button class="add-promo-btn" onclick="openAddItemDeal()">+ Добавить скидку на товар</button>
    </div>

    <!-- Баннеры -->
    <div class="promo-card">
      <div class="promo-card-hdr">
        <div class="promo-card-icon">📢</div>
        <div class="promo-card-info">
          <div class="promo-card-title">Баннеры</div>
          <div class="promo-card-sub">Промо-баннеры вверху меню и доставки — текстом или фото</div>
        </div>
      </div>
      <div class="daily-promos-list">${bannersHtml || '<div style="color:#aaa;font-size:13px;text-align:center;padding:12px">Нет баннеров</div>'}</div>
      <button class="add-promo-btn" onclick="openAddBanner()">+ Добавить баннер</button>
    </div>
  </div>`;
}

// ─── Счастливые часы ───
function toggleHappyHours(enabled) {
  promosData.happyHours.enabled = enabled;
  savePromos(promosData);
}
function saveHappyHours() {
  const from = document.getElementById('hh-from').value;
  const to   = document.getElementById('hh-to').value;
  const disc = parseInt(document.getElementById('hh-discount').value) || 20;
  if (!from || !to) { alert('Укажите время начала и конца'); return; }
  promosData.happyHours = { ...promosData.happyHours, from, to, discount: disc };
  savePromos(promosData);
}

// ─── Бесплатная доставка ───
function toggleFreeDelivery(enabled) {
  promosData.freeDelivery.enabled = enabled;
  savePromos(promosData);
}
function saveFreeDelivery() {
  const minSum = parseInt(document.getElementById('fd-min').value) || 0;
  promosData.freeDelivery = { ...promosData.freeDelivery, minSum };
  savePromos(promosData);
}

// ─── Наценка Kaspi Red (серверные настройки бота) ───
async function saveKaspiRedSurcharge() {
  const pct = document.getElementById('kr-pct').value.trim();
  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ KASPI_RED_SURCHARGE_PCT: pct }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
    notify('✅ Наценка Kaspi Red сохранена');
  } catch (e) { notify('⚠️ ' + e.message); }
}

// ─── Бонусная система (серверные настройки бота) ───
async function toggleBonusEnabled(enabled) {
  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ BONUS_ENABLED: enabled ? 'on' : 'off' }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
    notify('✅ Сохранено');
  } catch (e) { notify('⚠️ ' + e.message); }
}
async function saveBonusSystem() {
  const payload = {
    BONUS_TIER1_PCT: document.getElementById('bn-tier1-pct').value.trim(),
    BONUS_TIER1_MAX: document.getElementById('bn-tier1-max').value.trim(),
    BONUS_TIER2_PCT: document.getElementById('bn-tier2-pct').value.trim(),
    BONUS_TIER2_MAX: document.getElementById('bn-tier2-max').value.trim(),
    BONUS_TIER3_PCT: document.getElementById('bn-tier3-pct').value.trim(),
    BONUS_REDEEM_MAX_PCT: document.getElementById('bn-redeem-max').value.trim(),
    BONUS_TTL_DAYS: document.getElementById('bn-ttl').value.trim(),
  };
  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
    notify('✅ Бонусная система сохранена');
  } catch (e) { notify('⚠️ ' + e.message); }
}

// ─── Ежедневные акции: модалка ───
function openAddDailyPromo()    { _editDailyId = null; showDailyPromoModal(null); }
function openEditDailyPromo(id) { _editDailyId = id;   showDailyPromoModal(promosData.daily.find(d=>d.id===id)); }
let _editDailyId = null;

function showDailyPromoModal(d) {
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>${d ? 'Редактировать акцию' : 'Новая акция дня'}</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div class="fg"><label>День недели</label>
        <select id="dp-day">
          ${[1,2,3,4,5,6,0].map(i=>`<option value="${i}" ${d&&d.day===i?'selected':''}>${PROMO_DAYS_FULL[i]}</option>`).join('')}
        </select>
      </div>
      <div class="fr">
        <div class="fg"><label>Иконка (emoji)</label><input id="dp-icon" value="${escH(d?.icon||'🔥')}" maxlength="4" placeholder="🔥"></div>
        <div class="fg"><label>Бейдж / вход</label><input id="dp-badge" value="${escH(d?.badge||'')}" placeholder="2+1 · вход свободный · столы по брони"></div>
      </div>
      <div class="fr">
        <div class="fg"><label>Название *</label><input id="dp-name" value="${escH(d?.name||'')}" placeholder="Red Night"></div>
        <div class="fg"><label>Старт</label><input id="dp-time" type="time" value="${escH(d?.time||'')}"></div>
      </div>
      <div class="fg"><label>Описание (строка настроения)</label><input id="dp-desc" value="${escH(d?.desc||'')}" placeholder="DJ set, красный дресс-код"></div>
      <div><button type="button" class="promo-logic-btn" style="width:100%;justify-content:center" onclick="togglePromoLogic(this)">📋 Приоритет и логика ▼</button>${promoLogicHtml()}</div>
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Отмена</button><button class="btn btn-y" onclick="saveDailyPromo()">Сохранить</button></div>`;
  openMo();
}

function saveDailyPromo() {
  const name = document.getElementById('dp-name').value.trim();
  if (!name) { alert('Введите название'); return; }
  const item = {
    id:    _editDailyId || Date.now(),
    day:   parseInt(document.getElementById('dp-day').value),
    icon:  document.getElementById('dp-icon').value.trim() || '🔥',
    name,
    desc:  document.getElementById('dp-desc').value.trim(),
    badge: document.getElementById('dp-badge').value.trim(),
    time:  (document.getElementById('dp-time')?.value || '').trim(),
  };
  const isNew = !_editDailyId;
  if (_editDailyId) {
    const idx = promosData.daily.findIndex(d=>d.id===_editDailyId);
    promosData.daily[idx] = item;
  } else {
    promosData.daily.push(item);
  }
  savePromos(promosData);
  renderPromosPage();
  showPromoTestModal(item, isNew);
}

// ─── Модалка с кодом для теста акции в консоли ───
function showPromoTestModal(d, isNew) {
  const everyDay = d.day === -1 || d.day == null;
  const code = `testPromo(${everyDay ? 0 : d.day})`;
  const whenTxt = everyDay ? 'действует <b>каждый день</b>' : `видна <b>только в ${PROMO_DAYS_FULL[d.day]}</b>`;
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>${isNew ? '✅ Акция добавлена' : '✅ Акция сохранена'}</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div style="background:#eaf3de;border-radius:10px;padding:12px 14px;margin-bottom:12px;font-size:12.5px;line-height:1.6;color:#2d5a11">
        Акция ${whenTxt}.<br>
        Чтобы проверить её прямо сейчас — откройте <b>страницу меню сайта</b>, нажмите <b>F12 → Console</b> и вставьте код:
      </div>
      <div style="background:#1a1a18;color:#fecc00;border-radius:8px;padding:14px 16px;font-family:ui-monospace,Menlo,monospace;font-size:15px;font-weight:700;word-break:break-all;text-align:center">
        <span id="promo-test-code">${code}</span>
      </div>
      <div style="font-size:11.5px;color:#888;margin-top:10px;line-height:1.6">
        <b>${code}</b> — показать меню так, будто сегодня ${everyDay ? 'обычный день' : PROMO_DAYS_FULL[d.day]}.<br>
        <b>testPromo(0)</b> — вернуть реальный день недели.<br>
        <b style="color:#b8960a">Важно:</b> сначала опубликуйте через «Экспорт в GitHub», иначе на сайте акции ещё нет.
      </div>
    </div>
    <div class="mf">
      <button class="btn" onclick="closeMo()">Закрыть</button>
      <button class="btn btn-y" onclick="copyPromoTestCode('${code}')">📋 Копировать код</button>
    </div>`;
  openMo();
}
function copyPromoTestCode(code) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(()=>notify('✅ Код скопирован')).catch(()=>notify('Скопируйте вручную: ' + code));
  } else {
    notify('Скопируйте вручную: ' + code);
  }
}

function deleteDailyPromo(id) {
  const d = promosData.daily.find(x=>x.id===id);
  if (!confirm(`Удалить «${d?.name}»?`)) return;
  promosData.daily = promosData.daily.filter(x=>x.id!==id);
  savePromos(promosData);
  renderPromosPage();
}

// ─── Скидки на конкретные товары ───
const DEAL_DAYS = [[-1,'Каждый день'],[1,'Понедельник'],[2,'Вторник'],[3,'Среда'],[4,'Четверг'],[5,'Пятница'],[6,'Суббота'],[0,'Воскресенье']];
let _editDealId = null;

// Плоский список всех товаров (кухня + бар) с пометкой категории
function allItemsFlat() {
  const out = [];
  kitchenData.forEach(c => c.items.forEach(it => out.push({ sku: 'k:' + it.id, id: it.id, name: it.name, price: it.price, cat: c.name, isBar: false })));
  barData.forEach(c => c.items.forEach(it => out.push({ sku: 'b:' + it.id, id: it.id, name: it.name, price: it.price, cat: c.name, isBar: true })));
  return out;
}

function promoItemName(sku) {
  const it = allItemsFlat().find(x => x.sku === sku);
  return it ? `${it.isBar ? 'Бар' : 'Кухня'} · ${it.name}` : '';
}

function promoCatSelectOptions(selectedCatId) {
  let html = '<option value="">— выберите группу —</option>';
  [['🍽 Кухня', kitchenData], ['🍺 Бар', barData]].forEach(([label, data]) => {
    (data || []).forEach(cat => {
      html += `<option value="${escH(String(cat.id))}" ${String(cat.id)===String(selectedCatId)?'selected':''}>${escH(label + ' · ' + cat.name)}</option>`;
    });
  });
  return html;
}
function promoCatName(catId) {
  let name = '';
  [['Кухня', kitchenData], ['Бар', barData]].forEach(([label, data]) => {
    (data || []).forEach(cat => { if (String(cat.id) === String(catId)) name = label + ' · ' + cat.name; });
  });
  return name;
}

function promoItemSelectOptions(selectedSku) {
  let html = '<option value="">— выберите позицию —</option>';
  [['🍽 Кухня', 'k', kitchenData], ['🍺 Бар', 'b', barData]].forEach(([label, prefix, data]) => {
    data.forEach(cat => {
      if (!cat.items.length) return;
      html += `<optgroup label="${escH(label + ' · ' + cat.name)}">`;
      cat.items.forEach(it => {
        const sku = prefix + ':' + it.id;
        html += `<option value="${sku}" ${sku===selectedSku?'selected':''}>${escH(it.name)} — ${(+it.price).toLocaleString('ru-RU')}₸</option>`;
      });
      html += '</optgroup>';
    });
  });
  return html;
}
// <option> с группировкой по категориям для выбора товара
function itemSelectOptions(selectedId) {
  let html = '<option value="">— выберите товар —</option>';
  [['🍽 Кухня', kitchenData], ['🍺 Бар', barData]].forEach(([label, data]) => {
    data.forEach(cat => {
      if (!cat.items.length) return;
      html += `<optgroup label="${escH(label + ' · ' + cat.name)}">`;
      cat.items.forEach(it => {
        html += `<option value="${it.id}" ${it.id===selectedId?'selected':''}>${escH(it.name)} — ${(+it.price).toLocaleString('ru-RU')}₸</option>`;
      });
      html += '</optgroup>';
    });
  });
  return html;
}

// <option> категорий (кухня + бар) для скидки на всю категорию
function catSelectOptions(selectedCatId) {
  let html = '<option value="">— выберите категорию —</option>';
  [['🍽 Кухня', kitchenData], ['🍺 Бар', barData]].forEach(([label, data]) => {
    html += `<optgroup label="${escH(label)}">`;
    data.forEach(c => {
      html += `<option value="${escH(c.id)}" ${c.id===selectedCatId?'selected':''}>${escH(c.name)} (${c.items.length})</option>`;
    });
    html += '</optgroup>';
  });
  return html;
}
function findCatById(catId) {
  let cat = kitchenData.find(c=>c.id===catId);
  if (cat) return { cat, isBar:false };
  cat = barData.find(c=>c.id===catId);
  if (cat) return { cat, isBar:true };
  return null;
}

function openAddItemDeal()    { _editDealId = null; showItemDealModal(null); }
function openEditItemDeal(id) { _editDealId = id;   showItemDealModal(promosData.itemDeals.find(d=>d.id===id)); }

function showItemDealModal(d) {
  const isCat = d && d.scope === 'category';
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>${d ? 'Редактировать скидку' : 'Новая скидка'}</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div class="fg"><label>Применить к</label>
        <select id="idl-scope" onchange="onDealScopeChange()">
          <option value="item" ${isCat?'':'selected'}>Конкретному товару</option>
          <option value="category" ${isCat?'selected':''}>Целой категории</option>
        </select>
      </div>
      <div class="fg" id="idl-item-wrap"><label>Товар *</label>
        <select id="idl-item" onchange="updateDealPreview()">${itemSelectOptions(d&&d.scope!=='category'?d.itemId:undefined)}</select>
      </div>
      <div class="fg" id="idl-cat-wrap"><label>Категория *</label>
        <select id="idl-cat" onchange="updateDealPreview()">${catSelectOptions(isCat?d.catId:undefined)}</select>
      </div>
      <div class="fr">
        <div class="fg"><label>День</label>
          <select id="idl-day">${DEAL_DAYS.map(([v,n])=>`<option value="${v}" ${(d?d.day===v:v===-1)?'selected':''}>${n}</option>`).join('')}</select>
        </div>
        <div class="fg"><label>Тип скидки</label>
          <select id="idl-type" onchange="updateDealPreview()">
            <option value="percent" ${!d||d.type!=='price'?'selected':''}>Процент %</option>
            <option value="price" ${d&&d.type==='price'?'selected':''}>Фикс. цена ₸</option>
          </select>
        </div>
      </div>
      <div class="fg"><label>Значение *</label><input id="idl-value" type="number" min="1" value="${d?escH(String(d.value)):''}" oninput="updateDealPreview()" placeholder="напр. 30"></div>
      <div class="fg"><label>Бейдж на карточке (необяз.)</label><input id="idl-label" value="${escH(d?.label||'')}" placeholder="напр. −30% или ХИТ"></div>
      <div id="idl-preview" style="background:#f9f9f7;border-radius:8px;padding:11px 13px;font-size:12.5px;color:#555;line-height:1.5"></div>
      <div><button type="button" class="promo-logic-btn" style="width:100%;justify-content:center" onclick="togglePromoLogic(this)">📋 Приоритет и логика ▼</button>${promoLogicHtml()}</div>
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Отмена</button><button class="btn btn-y" onclick="saveItemDeal()">Сохранить</button></div>`;
  openMo();
  onDealScopeChange();
}

// Переключение «товар / категория»: показываем нужный select; для категории — только процент
function onDealScopeChange() {
  const isCat = document.getElementById('idl-scope').value === 'category';
  document.getElementById('idl-item-wrap').style.display = isCat ? 'none' : '';
  document.getElementById('idl-cat-wrap').style.display  = isCat ? '' : 'none';
  const typeSel = document.getElementById('idl-type');
  const priceOpt = typeSel.querySelector('option[value="price"]');
  if (isCat) { typeSel.value = 'percent'; if (priceOpt) priceOpt.disabled = true; }
  else if (priceOpt) { priceOpt.disabled = false; }
  updateDealPreview();
}

function updateDealPreview() {
  const box = document.getElementById('idl-preview');
  if (!box) return;
  const scope = document.getElementById('idl-scope').value;
  const type = document.getElementById('idl-type').value;
  const val = parseFloat(document.getElementById('idl-value').value) || 0;
  if (scope === 'category') {
    const found = findCatById(document.getElementById('idl-cat').value);
    if (!found) { box.textContent = 'Выберите категорию.'; return; }
    if (!val) { box.innerHTML = `Категория <b>${escH(found.cat.name)}</b> — ${found.cat.items.length} товаров. Введите процент скидки.`; return; }
    const ex = found.cat.items[0];
    let exLine = '';
    if (ex) { const sale = Math.round(ex.price * (1 - val/100)); exLine = `<br>Пример: «${escH(ex.name)}» ${ex.price.toLocaleString('ru-RU')} → <b style="color:#3b6d11">${sale.toLocaleString('ru-RU')} ₸</b>`; }
    box.innerHTML = `Скидка <b>−${val}%</b> на всю категорию <b>${escH(found.cat.name)}</b> (${found.cat.items.length} товаров).${exLine}`;
    return;
  }
  const it = allItemsFlat().find(x=>x.id===parseInt(document.getElementById('idl-item').value));
  if (!it) { box.textContent = 'Выберите товар — покажу итоговую цену.'; return; }
  if (!val) { box.innerHTML = `Текущая цена: <b>${it.price.toLocaleString('ru-RU')} ₸</b>. Введите значение скидки.`; return; }
  let sale = type==='price' ? Math.round(val) : Math.round(it.price * (1 - val/100));
  if (sale < 0) sale = 0;
  const pct = it.price>0 ? Math.round((1 - sale/it.price)*100) : 0;
  box.innerHTML = `<b>${escH(it.name)}</b><br>Было: <b>${it.price.toLocaleString('ru-RU')} ₸</b> → станет: <b style="color:#3b6d11">${sale.toLocaleString('ru-RU')} ₸</b> (−${pct}%)`;
}

function saveItemDeal() {
  const scope = document.getElementById('idl-scope').value;
  const day = parseInt(document.getElementById('idl-day').value);
  const value = parseFloat(document.getElementById('idl-value').value);
  const label = document.getElementById('idl-label').value.trim();
  if (!value || value <= 0) { alert('Введите значение скидки'); return; }
  let deal, testName;
  if (scope === 'category') {
    const found = findCatById(document.getElementById('idl-cat').value);
    if (!found) { alert('Выберите категорию'); return; }
    if (value >= 100) { alert('Процент должен быть меньше 100'); return; }
    deal = { id: _editDealId || Date.now(), enabled: true, day, scope: 'category', catId: found.cat.id, catName: found.cat.name, isBar: found.isBar, type: 'percent', value, label };
    testName = found.cat.name;
  } else {
    const it = allItemsFlat().find(x=>x.id===parseInt(document.getElementById('idl-item').value));
    if (!it) { alert('Выберите товар'); return; }
    const type = document.getElementById('idl-type').value;
    if (type==='percent' && value >= 100) { alert('Процент должен быть меньше 100'); return; }
    if (type==='price' && value >= it.price) { alert('Фиксированная цена должна быть меньше текущей цены товара'); return; }
    deal = { id: _editDealId || Date.now(), enabled: true, day, scope: 'item', itemId: it.id, isBar: it.isBar, itemName: it.name, type, value, label };
    testName = it.name;
  }
  if (_editDealId) {
    const idx = promosData.itemDeals.findIndex(x=>x.id===_editDealId);
    promosData.itemDeals[idx] = deal;
  } else {
    promosData.itemDeals.push(deal);
  }
  savePromos(promosData);
  renderPromosPage();
  showPromoTestModal({ day: deal.day, name: testName }, !_editDealId);
}

function deleteItemDeal(id) {
  const d = promosData.itemDeals.find(x=>x.id===id);
  const nm = d ? (d.scope==='category' ? d.catName : d.itemName) : '';
  if (!confirm(`Удалить скидку на «${nm || ''}»?`)) return;
  promosData.itemDeals = promosData.itemDeals.filter(x=>x.id!==id);
  savePromos(promosData);
  renderPromosPage();
}

// ─── Баннеры (текст / фото) ───
let _editBannerId = null;
function openAddBanner()    { _editBannerId = null; showBannerModal(null); }
function openEditBanner(id) { _editBannerId = id;   showBannerModal(promosData.banners.find(b=>b.id===id)); }

function showBannerModal(b) {
  const isImg = b && b.type === 'image';
  const pages = b && Array.isArray(b.pages) ? b.pages : ['menu','delivery'];
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>${b ? 'Редактировать баннер' : 'Новый баннер'}</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div class="fg"><label>Тип</label>
        <select id="bnr-type" onchange="onBannerTypeChange()">
          <option value="text" ${isImg?'':'selected'}>Текстовый (как «Счастливые часы»)</option>
          <option value="image" ${isImg?'selected':''}>Фото</option>
        </select>
      </div>
      <div class="fg"><label>Где показывать</label>
        <div style="display:flex;gap:18px;padding-top:5px">
          <label style="display:flex;gap:6px;align-items:center;font-weight:500;cursor:pointer"><input type="checkbox" id="bnr-pg-menu" ${pages.includes('menu')?'checked':''}> Меню</label>
          <label style="display:flex;gap:6px;align-items:center;font-weight:500;cursor:pointer"><input type="checkbox" id="bnr-pg-delivery" ${pages.includes('delivery')?'checked':''}> Доставка</label>
        </div>
      </div>
      <div class="fg"><label>Ссылка при клике (необяз.)</label><input id="bnr-link" value="${escH(b?.link||'')}" placeholder="https://instagram.com/... или /delivery — баннер станет кликабельным"><div style="font-size:11px;color:#aaa;margin-top:4px">Если указать — баннер кликабельный. Внешние ссылки (https://) откроются в новой вкладке.</div></div>
      <div id="bnr-text-fields">
        <div class="fr">
          <div class="fg"><label>Иконка (emoji)</label><input id="bnr-icon" value="${escH(b?.icon||'🍕')}" maxlength="4" placeholder="🍕"></div>
          <div class="fg"><label>Бейдж (необяз.)</label><input id="bnr-badge" value="${escH(b?.badge||'')}" placeholder="напр. −50%"></div>
        </div>
        <div class="fg"><label>Заголовок *</label><input id="bnr-title" value="${escH(b?.title||'')}" placeholder="АКЦИЯ НА ПЕРВЫЙ ЗАКАЗ"></div>
        <div class="fg"><label>Подзаголовок (необяз.)</label><input id="bnr-sub" value="${escH(b?.subtitle||'')}" placeholder="Закажите сейчас и получите скидку"></div>
      </div>
      <div id="bnr-image-fields">
        <div class="fg"><label>Фото баннера</label>
          <div style="display:flex;gap:6px">
            <input id="bnr-image" value="${escH(b?.image||'')}" oninput="prvBanner()" placeholder="https://... или загрузите файл" style="flex:1">
            <label style="cursor:pointer;padding:7px 10px;background:#f5f4ef;border:1px solid #e0e0e0;border-radius:var(--r);font-size:12px;color:#555;white-space:nowrap;display:flex;align-items:center;gap:4px" title="Загрузить на Cloudinary">📤<input type="file" accept="image/*" style="display:none" onchange="uploadBannerImg(this)"></label>
          </div>
          <div style="font-size:11px;color:#aaa;margin-top:4px;line-height:1.5">Рекомендуемый размер: <b>1080×360 px</b> (соотношение <b>3:1</b>, JPG или PNG). Фото уйдёт на Cloudinary, в меню сохранится ссылка.</div>
          <div id="bnr-prv" style="margin-top:8px"></div>
        </div>
      </div>
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Отмена</button><button class="btn btn-y" onclick="saveBanner()">Сохранить</button></div>`;
  openMo();
  onBannerTypeChange();
  if (isImg) prvBanner();
}

function onBannerTypeChange() {
  const isImg = document.getElementById('bnr-type').value === 'image';
  document.getElementById('bnr-text-fields').style.display = isImg ? 'none' : '';
  document.getElementById('bnr-image-fields').style.display = isImg ? '' : 'none';
}

function prvBanner() {
  const url = document.getElementById('bnr-image').value.trim();
  const box = document.getElementById('bnr-prv');
  if (!box) return;
  box.innerHTML = url ? `<img src="${escH(url)}" style="width:100%;border-radius:10px;aspect-ratio:3/1;object-fit:cover;border:1px solid #eee" onerror="this.style.display='none'">` : '';
}

async function uploadBannerImg(input) {
  const file = input.files[0]; if (!file) return; input.value = '';
  const cfg = getCloudinaryCfg();
  if (!cfg || !cfg.cloudName || !cfg.preset) {
    alert('Сначала настройте Cloudinary (кнопка «☁️ Cloudinary» вверху).');
    openCloudinarySettings(); return;
  }
  const box = document.getElementById('bnr-prv'); if (box) box.innerHTML = '<div style="color:#888;font-size:12px">⏳ Загрузка…</div>';
  try {
    const blob = await compressImage(file, 900, 200);
    const url = await uploadBlobToCloudinary(blob);
    const inp = document.getElementById('bnr-image'); if (inp) inp.value = url;
    prvBanner();
    notify('☁️ Фото загружено');
  } catch (e) {
    if (box) box.innerHTML = '';
    alert('Не удалось загрузить фото: ' + e.message);
  }
}

function saveBanner() {
  const type = document.getElementById('bnr-type').value;
  const pages = [];
  if (document.getElementById('bnr-pg-menu').checked) pages.push('menu');
  if (document.getElementById('bnr-pg-delivery').checked) pages.push('delivery');
  if (!pages.length) { alert('Выберите, где показывать баннер (меню и/или доставка)'); return; }
  const link = document.getElementById('bnr-link').value.trim();
  let banner;
  if (type === 'image') {
    const image = document.getElementById('bnr-image').value.trim();
    if (!image) { alert('Загрузите фото или вставьте ссылку'); return; }
    banner = { id: _editBannerId || Date.now(), enabled: true, type: 'image', pages, image, link, title: document.getElementById('bnr-title').value.trim() };
  } else {
    const title = document.getElementById('bnr-title').value.trim();
    if (!title) { alert('Введите заголовок'); return; }
    banner = {
      id: _editBannerId || Date.now(), enabled: true, type: 'text', pages, link,
      icon: document.getElementById('bnr-icon').value.trim(),
      title,
      subtitle: document.getElementById('bnr-sub').value.trim(),
      badge: document.getElementById('bnr-badge').value.trim()
    };
  }
  if (_editBannerId) {
    const i = promosData.banners.findIndex(x=>x.id===_editBannerId);
    promosData.banners[i] = banner;
  } else {
    promosData.banners.push(banner);
  }
  savePromos(promosData);
  closeMo();
  renderPromosPage();
}

function deleteBanner(id) {
  const b = promosData.banners.find(x=>x.id===id);
  if (!confirm(`Удалить баннер «${b?.title || 'фото'}»?`)) return;
  promosData.banners = promosData.banners.filter(x=>x.id!==id);
  savePromos(promosData);
  renderPromosPage();
}

function moveBanner(id, dir) {
  const list = promosData.banners;
  const i = list.findIndex(x => x.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  savePromos(promosData);
  renderPromosPage();
}
