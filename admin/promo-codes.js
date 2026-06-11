// ─── Вкладка «Промокоды» ───
async function renderPromoCodesPage() {
  const content = document.getElementById('content');
  content.innerHTML = '<div class="empty"><div class="eem">🎟</div><h3>Загрузка…</h3></div>';
  let codes = [];
  try {
    const res = await fetch('/.netlify/functions/promo-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'list' }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    codes = data.codes || [];
  } catch (e) { content.innerHTML = '<div class="empty"><div class="eem">⚠️</div><h3>' + escH(e.message) + '</h3></div>'; return; }

  window._promoList = codes;
  const fmt = (n) => Number(n || 0).toLocaleString('ru-RU');
  const scopeRu = { all: 'всё меню', kitchen: 'кухня', bar: 'бар', item: 'позиция', category: 'группа' };
  const rows = codes.map(p => `
    <tr style="border-bottom:1px solid #eee;cursor:pointer" onclick="editPromo('${escH(p.code).replace(/'/g,'')}')">
      <td style="padding:9px 8px;font-weight:700">${escH(p.code)} ${p.enabled === false ? '<span style="color:#c00;font-size:11px">(выкл)</span>' : ''}</td>
      <td style="padding:9px 8px">${p.type === 'fixed' ? fmt(p.value) + ' ₸' : p.value + '%'}</td>
      <td style="padding:9px 8px">${scopeRu[p.scope] || 'всё'}${p.scope === 'item' ? '<div style="font-size:11px;color:#888">' + escH(p.itemName || promoItemName(p.itemSku) || p.itemSku || '') + '</div>' : ''}${p.scope === 'category' ? '<div style="font-size:11px;color:#888">' + escH(promoCatName(p.catId) || ('кат. ' + p.catId)) + '</div>' : ''}${p.autoAddSku ? '<div style="font-size:11px;color:#1a8a3a">🎁 +' + escH(promoItemName(p.autoAddSku) || p.autoAddSku) + (p.autoAddQty > 1 ? ' ×' + p.autoAddQty : '') + '</div>' : ''}${p.firstOrderOnly ? '<div style="font-size:11px;color:#b8960a">только 1-й заказ</div>' : ''}</td>
      <td style="padding:9px 8px">${p.minOrder ? 'от ' + fmt(p.minOrder) : '—'}</td>
      <td style="padding:9px 8px;text-align:center">${p.usedCount || 0}${p.maxUses ? '/' + p.maxUses : ''}</td>
    </tr>`).join('');

  content.innerHTML = `<div style="max-width:820px;margin:0 auto">
    <div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:18px;margin-bottom:16px">
      <h3 style="margin:0 0 12px;font-size:15px">➕ Добавить / изменить промокод</h3>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
        <div><label style="font-size:12px;font-weight:600">Код *</label><input id="pc-code" placeholder="WELCOME10" oninput="this.value=this.value.toUpperCase()" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Тип</label><select id="pc-type" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"><option value="percent">Процент %</option><option value="fixed">Фикс. сумма ₸</option></select></div>
        <div><label style="font-size:12px;font-weight:600">Значение (% или ₸)</label><input id="pc-value" type="number" placeholder="10" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">На что</label><select id="pc-scope" onchange="onPromoScopeChange()" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"><option value="all">Всё меню</option><option value="kitchen">Только кухня</option><option value="bar">Только бар</option><option value="category">Группа товаров (напр. пиццы)</option><option value="item">Конкретная позиция</option></select></div>
        <div id="pc-item-wrap" style="display:none"><label style="font-size:12px;font-weight:600">Позиция</label><select id="pc-item" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px">${promoItemSelectOptions()}</select></div>
        <div id="pc-cat-wrap" style="display:none"><label style="font-size:12px;font-weight:600">Группа (категория)</label><select id="pc-cat" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px">${promoCatSelectOptions()}</select></div>
        <div><label style="font-size:12px;font-weight:600">Мин. заказ, ₸</label><input id="pc-min" type="number" placeholder="0" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Лимит использований (0=∞)</label><input id="pc-max" type="number" placeholder="0" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Действует до (дата)</label><input id="pc-exp" type="date" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
        <div><label style="font-size:12px;font-weight:600">Статус</label><select id="pc-enabled" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"><option value="1">Включён</option><option value="0">Выключен</option></select></div>
      </div>
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:10px;margin-top:10px">
        <div><label style="font-size:12px;font-weight:600">🎁 Авто-добавить товар при применении (необязательно)</label><select id="pc-autoadd" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px">${promoItemSelectOptions()}</select></div>
        <div><label style="font-size:12px;font-weight:600">Кол-во</label><input id="pc-autoadd-qty" type="number" min="1" value="1" style="width:100%;padding:9px;border:1px solid #ddd;border-radius:8px"></div>
      </div>
      <div style="font-size:11px;color:#888;margin-top:5px">Акционный товар сам добавится в корзину, когда клиент введёт код (напр. «пицца в подарок»).</div>
      <label style="display:flex;align-items:center;gap:9px;margin-top:12px;font-size:13px;font-weight:600;color:#333"><input type="checkbox" id="pc-first" style="width:18px;height:18px"> Только для первого заказа клиента</label>
      <div style="display:flex;gap:10px;margin-top:14px">
        <button class="btn btn-y" onclick="savePromo()" style="flex:1;padding:11px">💾 Сохранить</button>
        <button class="btn" onclick="clearPromoForm()" style="padding:11px">Очистить</button>
        <button class="btn" onclick="deletePromo()" style="padding:11px;color:#c0392b">🗑 Удалить</button>
      </div>
    </div>
    <div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:8px 14px 14px">
      <h3 style="margin:12px 4px;font-size:15px">Промокоды — ${codes.length}</h3>
      ${codes.length ? `<table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;color:#999;font-size:11px"><th style="padding:6px 8px">Код</th><th style="padding:6px 8px">Скидка</th><th style="padding:6px 8px">На что</th><th style="padding:6px 8px">Мин</th><th style="padding:6px 8px;text-align:center">Исп.</th></tr></thead>
        <tbody>${rows}</tbody></table><div style="font-size:11px;color:#aaa;margin-top:10px">Нажми на строку, чтобы изменить</div>`
      : '<div style="padding:30px;text-align:center;color:#aaa">Промокодов пока нет. Добавь первый выше.</div>'}
    </div>
  </div>`;
  onPromoScopeChange();
}

function editPromo(code) {
  const p = (window._promoList || []).find(x => x.code === code);
  if (!p) return;
  document.getElementById('pc-code').value = p.code;
  document.getElementById('pc-type').value = p.type || 'percent';
  document.getElementById('pc-value').value = p.value || 0;
  document.getElementById('pc-scope').value = p.scope || 'all';
  onPromoScopeChange();
  document.getElementById('pc-item').value = p.itemSku || '';
  document.getElementById('pc-cat').value = p.catId != null ? String(p.catId) : '';
  document.getElementById('pc-autoadd').value = p.autoAddSku || '';
  document.getElementById('pc-autoadd-qty').value = p.autoAddQty || 1;
  document.getElementById('pc-min').value = p.minOrder || 0;
  document.getElementById('pc-max').value = p.maxUses || 0;
  document.getElementById('pc-exp').value = p.expiresAt ? new Date(p.expiresAt).toISOString().slice(0, 10) : '';
  document.getElementById('pc-enabled').value = p.enabled === false ? '0' : '1';
  document.getElementById('pc-first').checked = p.firstOrderOnly === true;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function clearPromoForm() {
  ['pc-code', 'pc-value', 'pc-min', 'pc-max', 'pc-exp'].forEach(id => { const e = document.getElementById(id); if (e) e.value = ''; });
  document.getElementById('pc-type').value = 'percent';
  document.getElementById('pc-scope').value = 'all';
  document.getElementById('pc-item').value = '';
  document.getElementById('pc-cat').value = '';
  document.getElementById('pc-autoadd').value = '';
  document.getElementById('pc-autoadd-qty').value = '1';
  document.getElementById('pc-enabled').value = '1';
  document.getElementById('pc-first').checked = false;
  onPromoScopeChange();
}

function onPromoScopeChange() {
  const scope = document.getElementById('pc-scope')?.value || 'all';
  const iw = document.getElementById('pc-item-wrap');
  const cw = document.getElementById('pc-cat-wrap');
  if (iw) iw.style.display = scope === 'item' ? '' : 'none';
  if (cw) cw.style.display = scope === 'category' ? '' : 'none';
}

async function savePromo() {
  const expDate = document.getElementById('pc-exp').value;
  const scope = document.getElementById('pc-scope').value;
  const promo = {
    code: document.getElementById('pc-code').value.trim(),
    type: document.getElementById('pc-type').value,
    value: document.getElementById('pc-value').value,
    scope,
    itemSku: scope === 'item' ? document.getElementById('pc-item').value : '',
    catId: scope === 'category' ? document.getElementById('pc-cat').value : '',
    autoAddSku: document.getElementById('pc-autoadd').value || '',
    autoAddQty: document.getElementById('pc-autoadd-qty').value || 1,
    minOrder: document.getElementById('pc-min').value,
    maxUses: document.getElementById('pc-max').value,
    expiresAt: expDate ? new Date(expDate + 'T23:59:59').getTime() : null,
    enabled: document.getElementById('pc-enabled').value === '1',
    firstOrderOnly: document.getElementById('pc-first').checked,
  };
  if (!promo.code) { notify('⚠️ Укажите код'); return; }
  if (promo.scope === 'item' && !promo.itemSku) { notify('⚠️ Выберите позицию для промокода'); return; }
  if (promo.scope === 'category' && !promo.catId) { notify('⚠️ Выберите группу товаров'); return; }
  try {
    const res = await fetch('/.netlify/functions/promo-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'save', promo }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify('Промокод сохранён ✓');
    renderPromoCodesPage();
  } catch (e) { notify('⚠️ ' + e.message); }
}

async function deletePromo() {
  const code = document.getElementById('pc-code').value.trim();
  if (!code) { notify('Выберите промокод'); return; }
  if (!confirm('Удалить промокод ' + code + '?')) return;
  try {
    await fetch('/.netlify/functions/promo-admin', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'delete', code }),
    });
    notify('Удалён');
    clearPromoForm();
    renderPromoCodesPage();
  } catch (e) { notify('⚠️ ' + e.message); }
}

// ─── Рендер страницы акций ───
function promoLogicHtml() {
  const fd = promosData.freeDelivery;
  const hh = promosData.happyHours;
  const r  = promosData.rules || DEFAULT_PROMOS.rules;
  const minSum = fd && fd.minSum ? (+fd.minSum).toLocaleString('ru-RU') : '20 000';
  const hhDisc = hh && hh.discount ? hh.discount : 20;
  const hhFrom = hh && hh.from ? hh.from : '13:00';
  const hhTo   = hh && hh.to   ? hh.to   : '18:00';
  const on  = v => v ? '<span style="color:#3b6d11;font-weight:700">✓ вкл</span>' : '<span style="color:#c0392b;font-weight:700">✗ выкл</span>';
  return `<div class="promo-logic-panel">
    <div style="font-size:12px;font-weight:700;color:#888;letter-spacing:.5px;text-transform:uppercase;margin-bottom:8px">Приоритет (высший → низший)</div>
    <div class="plp-row"><div class="plp-num">1</div><div class="plp-body"><div class="plp-title">🎟 Промокод</div><div class="plp-desc">Отключает ВСЕ акции. Цены базовые, вычитается только сумма промокода. Доставка → «уточнит менеджер»</div></div></div>
    <div class="plp-row"><div class="plp-num">2</div><div class="plp-body"><div class="plp-title">🏷️ Персональная скидка на товар</div><div class="plp-desc">Приоритет над HH и акциями дня. Если задана скидка на товар — применяется только она.</div></div></div>
    <div class="plp-row"><div class="plp-num">3</div><div class="plp-body"><div class="plp-title">🔥 Барная акция отключает HH — ${on(r.barPromoBlocksHH)}</div><div class="plp-desc">Если в чеке есть акционный барный товар → HH на кухню ${r.barPromoBlocksHH ? 'НЕ работает' : 'работает (совмещаются)'}. Доставка → «уточнит менеджер»</div></div></div>
    <div class="plp-row"><div class="plp-num">4</div><div class="plp-body"><div class="plp-title">⚡ Счастливые часы (−${hhDisc}%, ${hhFrom}–${hhTo})</div><div class="plp-desc">Скидка на всю кухню. Доставка при HH → ${r.hhBlocksFreeDelivery ? '«уточнит менеджер»' : 'бесплатная если набрана сумма'}</div></div></div>
    <div class="plp-row"><div class="plp-num">5</div><div class="plp-body"><div class="plp-title">🍺 Акция дня бара</div><div class="plp-desc">Барный товар по акционной цене в свой день. Доставка при барной акции → ${r.barPromoBlocksFreeDelivery ? '«уточнит менеджер»' : 'бесплатная если набрана сумма'}</div></div></div>
    <div class="plp-row"><div class="plp-num">—</div><div class="plp-body"><div class="plp-title">⭐ Бонусы</div><div class="plp-desc">Независимы. Не влияют на скидки. Начисляются на итоговую сумму после всех скидок.</div></div></div>
    <div style="margin-top:10px;padding-top:8px;border-top:1px solid rgba(0,0,0,.07);font-size:12px;color:#666"><b>🚚 Бесплатная доставка от ${minSum} ₸</b> отключается при: промокоде${r.hhBlocksFreeDelivery ? ' · HH + кухня' : ''}${r.barPromoBlocksFreeDelivery ? ' · барная акция' : ''}</div>
  </div>`;
}

function showPromoLogicModal() {
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>📋 Приоритет и логика акций</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      ${promoLogicHtml()}
    </div>
    <div class="mf"><button class="btn" onclick="closeMo()">Закрыть</button><button class="btn btn-y" onclick="showPromoRulesModal()">✏️ Изменить правила</button></div>`;
  openMo();
}

function showPromoRulesModal() {
  const r = promosData.rules || DEFAULT_PROMOS.rules;
  const row = (key, label, desc) => `
    <div style="display:flex;align-items:flex-start;gap:12px;padding:11px 0;border-bottom:1px solid #f0f0f0">
      <label class="promo-toggle" style="margin-top:2px;flex-shrink:0">
        <input type="checkbox" id="rule-${key}" ${r[key] ? 'checked' : ''}>
        <span class="promo-toggle-slider"></span>
      </label>
      <div>
        <div style="font-size:13px;font-weight:600">${label}</div>
        <div style="font-size:11.5px;color:#888;margin-top:2px">${desc}</div>
      </div>
    </div>`;
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>✏️ Правила совмещения акций</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb">
      <div style="font-size:12px;color:#888;margin-bottom:4px">Выключите правило, чтобы разрешить совмещение акций</div>
      ${row('barPromoBlocksHH',
        '🔥 Барная акция отключает HH на кухню',
        'Если в корзине акционный барный товар — скидка Счастливых часов на блюда кухни НЕ применяется')}
      ${row('hhBlocksFreeDelivery',
        '⚡ HH блокирует бесплатную доставку',
        'При активных Счастливых часах с кухонными блюдами — бесплатная доставка недоступна')}
      ${row('barPromoBlocksFreeDelivery',
        '🍺 Барная акция блокирует бесплатную доставку',
        'При акционном барном товаре в корзине — бесплатная доставка недоступна')}
    </div>
    <div class="mf"><button class="btn" onclick="showPromoLogicModal()">← Назад</button><button class="btn btn-y" onclick="savePromoRules()">Сохранить правила</button></div>`;
  openMo();
}

function savePromoRules() {
  promosData.rules = {
    barPromoBlocksHH:            !!document.getElementById('rule-barPromoBlocksHH').checked,
    hhBlocksFreeDelivery:        !!document.getElementById('rule-hhBlocksFreeDelivery').checked,
    barPromoBlocksFreeDelivery:  !!document.getElementById('rule-barPromoBlocksFreeDelivery').checked,
  };
  savePromos(promosData);
  showPromoLogicModal();
}

function togglePromoLogic(btn) {
  const panel = btn.nextElementSibling;
  const open = panel.style.display !== 'none';
  panel.style.display = open ? 'none' : 'block';
  btn.innerHTML = (open ? '📋 Приоритет и логика ▼' : '📋 Приоритет и логика ▲');
}
