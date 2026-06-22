// ===== AI AGENT v2 (с бэкапами, файловым доступом, произвольными акциями) =====
const AI_BACKUP_KEY   = 'chechil_ai_backups';
const AI_MAX_BACKUPS  = 15;
let _aiOpen = false;
let _aiHistory = [];
let _lastBackupTs = null;

// ── Панель ───────────────────────────────────────────────────────────────────
function toggleAiPanel(){
  _aiOpen = !_aiOpen;
  document.getElementById('ai-panel').classList.toggle('open', _aiOpen);
  if (_aiOpen && !_botSecrets.ADMIN_AI_KEY) setTimeout(() => {
    aiAddMsg('bot err', '⚠️ API-ключ не настроен. Откройте <b>Настройки → ИИ-агент меню</b> и добавьте ADMIN_AI_KEY.');
  }, 400);
}
function clearAiChat(){
  _aiHistory = [];
  document.getElementById('ai-msgs').innerHTML =
    '<div class="ai-msg bot">Чат очищен. Готов к командам!</div>';
}
function aiQuickSend(el){
  document.getElementById('ai-input').value = el.textContent.replace(/^→\s*/,'');
  sendAiMsg();
}
function aiInputKey(e){
  if (e.key==='Enter' && !e.shiftKey){ e.preventDefault(); sendAiMsg(); }
}
function aiAddMsg(role, html, actions, backupTs){
  const msgs = document.getElementById('ai-msgs');
  const div  = document.createElement('div');
  div.className = 'ai-msg ' + role;
  div.innerHTML  = html;
  if (actions && actions.length){
    const tags = actions.map(a=>`<span class="ai-action-tag">${a}</span>`).join('');
    div.innerHTML += `<div class="ai-actions-done">Выполнено: ${tags}</div>`;
  }
  if (backupTs){
    div.innerHTML += `<div class="ai-actions-done" style="margin-top:4px">
      <span style="cursor:pointer;color:#e67e22;text-decoration:underline"
        onclick="restoreBackup('${backupTs}')">↩ Отменить</span>
    </div>`;
  }
  msgs.appendChild(div);
  msgs.scrollTop = msgs.scrollHeight;
}

// ── Бэкапы ───────────────────────────────────────────────────────────────────
function createBackup(label){
  const ts = Date.now().toString();
  const snap = {
    ts, label,
    kitchen:  JSON.parse(JSON.stringify(kitchenData)),
    bar:      JSON.parse(JSON.stringify(barData)),
    promos:   JSON.parse(JSON.stringify(promosData))
  };
  let backups = [];
  try { backups = JSON.parse(localStorage.getItem(AI_BACKUP_KEY)||'[]'); } catch(e){}
  backups.unshift(snap);
  if (backups.length > AI_MAX_BACKUPS) backups = backups.slice(0, AI_MAX_BACKUPS);
  try { localStorage.setItem(AI_BACKUP_KEY, JSON.stringify(backups)); } catch(e){}
  return ts;
}

function restoreBackup(ts){
  let backups = [];
  try { backups = JSON.parse(localStorage.getItem(AI_BACKUP_KEY)||'[]'); } catch(e){}
  const snap = backups.find(b=>b.ts===ts);
  if (!snap){ aiAddMsg('bot err','❌ Бэкап не найден'); return; }
  if (!confirm(`Восстановить состояние: «${snap.label}»?\nВсе текущие изменения будут отменены.`)) return;
  kitchenData = snap.kitchen;
  barData     = snap.bar;
  promosData  = snap.promos;
  save(); savePromos(promosData);
  renderSidebar(); renderContent();
  aiAddMsg('bot','✅ Восстановлено из бэкапа: «' + escH(snap.label) + '»');
}

function openBackupList(){
  let backups = [];
  try { backups = JSON.parse(localStorage.getItem(AI_BACKUP_KEY)||'[]'); } catch(e){}
  if (!backups.length){ alert('Бэкапов пока нет'); return; }
  const list = backups.map(b=>{
    const d = new Date(+b.ts);
    const t = d.toLocaleString('ru',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'});
    return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #f0f0f0">
      <div style="flex:1;font-size:12.5px"><b>${t}</b><br><span style="color:#888">${escH(b.label)}</span></div>
      <button class="btn btn-sm" onclick="restoreBackup('${b.ts}');closeMo()">Восстановить</button>
    </div>`;
  }).join('');
  document.getElementById('md').innerHTML = `
    <div class="mh"><h3>📦 Бэкапы ИИ агента</h3><button class="ib" onclick="closeMo()">✕</button></div>
    <div class="mb" style="max-height:400px;overflow-y:auto">${list}</div>
    <div class="mf"><button class="btn btn-y" onclick="closeMo()">Закрыть</button></div>`;
  openMo();
}

// ── Автоэкспорт в GitHub после изменений агента ───────────────────────────────
async function aiAutoExport(label){
  const gh = getGitHubCfg();
  if (!gh.repo || !gh.path) return; // GitHub не настроен — пропускаем
  try {
    await fetch('/.netlify/functions/export-menu', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        repo: gh.repo,
        branch: gh.branch || 'main',
        path: gh.path,
        content: buildMenuPayload(),
        message: `[ИИ агент] ${label}`
      })
    });
  } catch(e){ /* тихая ошибка — не мешать пользователю */ }
}

// ── Чтение актуального menu.json с сервера ────────────────────────────────────
async function fetchCurrentMenuJson(){
  try {
    const r = await fetch('/menu.json?_=' + Date.now());
    if (!r.ok) return null;
    return await r.json();
  } catch(e){ return null; }
}

// ── Сводка меню для промпта ──────────────────────────────────────────────────
function buildMenuSummary(){
  const fmt = (c, prefix) => {
    if (!c.items?.length) return `[${c.id}]${c.hidden?'[скрыта]':''}: (пусто)`;
    const items = c.items.map(i =>
      `${prefix}:${i.id}:"${i.name}" ₸${i.price}${i.hidden?' [скрыт]':''}${i.salePrice?` (акц₸${i.salePrice} д${i.saleDay})':''}`
    ).join(', ');
    return `[${c.id}]${c.hidden?'[скрыта]':''}: ${items}`;
  };
  return 'КУХНЯ (sku=k:ID):\n' + (kitchenData||[]).map(c=>fmt(c,'k')).join('\n') +
         '\nБАР (sku=b:ID):\n' + (barData||[]).map(c=>fmt(c,'b')).join('\n');
}

function formatStatsHtml(d){
  if (!d) return '<div style="color:red;font-size:12px">Нет данных</div>';
  if (d.error) return `<div style="color:red;font-size:12px">Ошибка: ${escH(d.error)}</div>`;
  const cs = d.custStats || {};
  const ev = d.eventStats || {};
  const evRows = Object.entries(ev).map(([k,v])=>
    `<tr><td style="padding:3px 8px">${escH(k)}</td><td style="padding:3px 8px;text-align:right"><b>${v.total||0}</b></td></tr>`
  ).join('');
  return `<div style="font-size:12px;margin-top:6px">
    <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:6px">
      <span>👤 Клиентов: <b>${cs.total||0}</b> (новых: ${cs.new||0})</span>
      <span>🛒 Всего заказов: <b>${cs.totalOrders||0}</b></span>
      <span>💰 Сумма: <b>₸${Number(cs.totalSpent||0).toLocaleString('ru-RU')}</b></span>
    </div>
    ${evRows?`<table style="border-collapse:collapse;font-size:11.5px"><tr style="background:rgba(0,0,0,.06)"><th style="padding:3px 8px;text-align:left">Событие</th><th style="padding:3px 8px;text-align:right">Кол-во</th></tr>${evRows}</table>`:''}
  </div>`;
}

function buildPromosSummary(){
  const p = promosData;
  const hh = p.happyHours;
  const fd = p.freeDelivery;
  const daily = (p.daily||[]).map(d=>`  день ${d.day}: ${d.icon} "${d.name}" — ${d.desc} [badge:${d.badge||'-'}]`).join('\n');
  const deals = (p.itemDeals||[]).map(d=>`  item_id=${d.itemId} скидка ${d.discount}% до ${d.validTo||'∞'}`).join('\n');
  const banners = (p.banners||[]).map((b,i)=>`  [${i}] type=${b.type} "${b.title||b.image||''}" ${b.text||''}`).join('\n');
  const custom = (p.custom||[]).map((c,i)=>`  [${i}] "${c.title}" active=${c.active} days=${(c.days||[]).join(',')||'все'}`).join('\n');
  return `HappyHours: ${hh.enabled?`${hh.from}–${hh.to} −${hh.discount}%`:'выкл'}
FreeDelivery: ${fd.enabled?`от ₸${fd.minSum}`:'выкл'}
Ежедневные акции:\n${daily||'  нет'}
Скидки на позиции:\n${deals||'  нет'}
Баннеры:\n${banners||'  нет'}
Кастомные акции:\n${custom||'  нет'}`;
}


function buildIndexSummary(){
  const s = indexSettings;
  return `Кнопки главной страницы:
  WhatsApp: "${s.whatsappTitle}" → ${s.whatsapp} (описание: "${s.whatsappDesc}")
  Доставка: ${s.deliveryEnabled!==false?'показана':'СКРЫТА'} | "${s.deliveryTitle}" → ${s.deliveryUrl} (описание: "${s.deliveryDesc}")
  Меню: "${s.menuTitle}" → ${s.menuUrl} (описание: "${s.menuDesc}")
  Именинник: ${s.quizEnabled!==false?'показан':'СКРЫТ'} | → ${s.quizUrl} | возраст: ${s.quizMinAge||18}–${s.quizMaxAge||99} лет
  Лояльность: ${s.loyaltyUrl}
  2GIS: ${s.gisUrl}
Соцсети:
  Instagram: ${s.instagram}
  TikTok: ${s.tiktok}
  YouTube: ${s.youtube}
  Threads: ${s.threads}`;
}
// ── Системный промпт ─────────────────────────────────────────────────────────
function buildSystemPrompt(){
  return `Ты ИИ-агент управления рестораном CHECHIL (Алматы). Принимаешь команды от администратора и возвращаешь JSON с действиями.

МЕНЮ (сокращённо):
${buildMenuSummary()}

АКЦИИ И НАСТРОЙКИ:
${buildPromosSummary()}

НАСТРОЙКИ ГЛАВНОЙ СТРАНИЦЫ (index.html):
${buildIndexSummary()}

ДОСТУПНЫЕ ДЕЙСТВИЯ (массив "actions"):
Меню:
- {"type":"hide_all"} / {"type":"show_all"} — закрыть/открыть ресторан
- {"type":"hide_category","id":"grill"} / {"type":"show_category","id":"grill"}
- {"type":"hide_all_in_category","id":"grill"} / {"type":"show_all_in_category","id":"grill"}
- {"type":"hide_item","id":60} / {"type":"show_item","id":60}
- {"type":"update_price","id":60,"price":6500}
- {"type":"update_item","id":60,"fields":{"name":"...","desc":"...","price":6500,"weight":"300г"}}
- {"type":"set_sale_price","id":60,"saleDay":4,"salePrice":4500} — скидка в конкретный день (1=Пн…7=Вс)
- {"type":"remove_sale_price","id":60} — убрать акционную цену с позиции
- {"type":"add_item","catId":"grill","item":{"name":"Новое блюдо","desc":"...","price":5000,"weight":"300г"}}
- {"type":"delete_item","id":60}

Баннеры:
- {"type":"add_banner","banner":{"type":"text","title":"Закрыты!","text":"Вернёмся 10 июня","color":"#e24b4a"}}
- {"type":"add_banner","banner":{"type":"image","image":"https://..."}}
- {"type":"remove_banner","index":0}
- {"type":"clear_banners"}

Happy Hours и доставка:
- {"type":"set_happy_hours","enabled":true,"from":"17:00","to":"21:00","discount":20,"label":"Вечерние часы"}
- {"type":"set_free_delivery","enabled":true,"minSum":15000}

Ежедневные акции (день 1=Пн…7=Вс):
- {"type":"set_daily_promo","promo":{"id":5,"day":5,"icon":"🍷","name":"Пятничное вино","desc":"−20% на всё вино","badge":"−20%"}}
- {"type":"remove_daily_promo","id":5}

Скидки на позиции:
- {"type":"add_item_deal","deal":{"itemId":60,"discount":15,"validTo":"2024-12-31","label":"Специальная цена"}}
- {"type":"remove_item_deal","itemId":60}

Главная страница (index.html):
- {"type":"set_index_whatsapp","url":"https://wa.me/7...","title":"Забронировать","desc":"Ответим в WhatsApp"}
- {"type":"show_delivery_btn"} / {"type":"hide_delivery_btn"}
- {"type":"set_index_delivery","url":"delivery.html","title":"Доставка","desc":"Заказ на дом"}
- {"type":"show_quiz_btn"} / {"type":"hide_quiz_btn"}
- {"type":"set_quiz_age","minAge":21,"maxAge":60} — ограничение возраста именинника
- {"type":"set_index_social","platform":"instagram","url":"https://instagram.com/..."}  — platform: instagram|tiktok|youtube|threads
- {"type":"set_index_loyalty","url":"https://..."} 
- {"type":"set_index_gis","url":"https://2gis.kz/..."}
- {"type":"set_index_menu","url":"menu.html","title":"Меню","desc":"Книга удовольствий"}

Произвольные акции (полностью гибкая структура):
- {"type":"set_custom_promo","promo":{
    "id":"уникальный_ключ",
    "active":true,
    "title":"Название акции",
    "icon":"🔥",
    "desc":"Полное описание",
    "badge":"−20%",
    "days":[1,2,3,4,5],
    "validFrom":"2024-06-01",
    "validTo":"2024-08-31",
    "discount_type":"percent",
    "discount":20,
    "scope":"category",
    "category_ids":["salaty","supy"],
    "item_ids":[],
    "note":"Любые дополнительные заметки"
  }}
- {"type":"remove_custom_promo","id":"уникальный_ключ"}
- {"type":"toggle_custom_promo","id":"уникальный_ключ","active":false}

Категории меню:
- {"type":"add_category","source":"kitchen","cat":{"id":"deserty","name":"Десерты","emoji":"🍰"}} — source: kitchen | bar
- {"type":"delete_category","id":"deserty"} — удаляет категорию и ВСЕ позиции в ней!
- {"type":"rename_category","id":"deserty","name":"Тёплые десерты"}

Стоп-лист (временная блокировка позиций; sku = k:ID кухня, b:ID бар):
- {"type":"get_stops"} — показать текущий стоп-лист
- {"type":"add_stop","sku":"k:60","note":"нет рыбы"} — добавить позицию в стоп
- {"type":"remove_stop","sku":"k:60"} — убрать из стопа
- {"type":"clear_stops"} — очистить весь стоп-лист

Промокоды:
- {"type":"list_promo_codes"} — показать все промокоды
- {"type":"save_promo_code","promo":{"code":"SUMMER20","type":"percent","value":20,"minOrder":5000,"scope":"all","maxUses":100,"firstOrderOnly":false,"enabled":true}}
  type: percent (% от суммы) | fixed (фиксированная ₸)
  scope: all | kitchen | bar | item (itemSku="k:60") | category (catId="grill")
  maxUses: 0 = без ограничений; expiresAt: timestamp мс или null
- {"type":"delete_promo_code","code":"SUMMER20"}
- {"type":"toggle_promo_code","code":"SUMMER20","enabled":false}

Статистика:
- {"type":"get_stats","days":7} — статистика за N дней (7, 14, 30, 90...)
- {"type":"get_stats_today"} — только сегодня

Клиенты (база Telegram):
- {"type":"search_clients","query":"Аня Коваль"} — поиск по имени или номеру
- {"type":"get_clients_count"} — общее число клиентов

ФОРМАТ ОТВЕТА (строго JSON без markdown):
{"message":"Краткое объяснение что сделано","actions":[...]}

Правила:
- Если команда неоднозначна — уточни в message, actions оставь []
- Пиши по-русски, будь кратким
- Для произвольных акций придумай уникальный id из латиницы_snake_case
- get_stops/list_promo_codes/get_stats/search_clients — данные покажутся администратору автоматически`;
}

// ── Отправка сообщения ───────────────────────────────────────────────────────
async function sendAiMsg(){
  const inp  = document.getElementById('ai-input');
  const text = inp.value.trim();
  if (!text) return;
  if (!_botSecrets.ADMIN_AI_KEY){
    aiAddMsg('bot err', '⚠️ API-ключ не настроен. Откройте <b>Настройки → ИИ-агент меню</b> и добавьте ADMIN_AI_KEY.');
    return;
  }

  inp.value = '';
  inp.style.height = 'auto';
  aiAddMsg('user', escH(text));

  const typing = document.getElementById('ai-typing');
  typing.style.display = 'block';
  document.getElementById('ai-msgs').scrollTop = 9999;

  _aiHistory.push({ role:'user', content:text });

  try {
    const res = await fetch('/.netlify/functions/ai-proxy', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          ..._aiHistory.slice(-10)
        ]
      })
    });

    if (!res.ok){
      const err = await res.json().catch(()=>({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }

    const data = await res.json();
    const raw  = data.choices[0].message.content.trim();
    _aiHistory.push({ role:'assistant', content:raw });

    let parsed;
    try {
      const clean = raw.replace(/^```json\s*/,'').replace(/\s*```$/,'').trim();
      parsed = JSON.parse(clean);
    } catch(e){ throw new Error('Некорректный JSON от агента:\n' + raw.slice(0,200)); }

    const acts = parsed.actions || [];
    let backupTs = null;

    if (acts.length){
      backupTs = createBackup(text.slice(0,60));
      const { labels, resultBlocks } = await executeAiActions(acts);
      save();
      savePromos(promosData);
      renderSidebar();
      renderContent();
      aiAutoExport(text.slice(0,80));
      typing.style.display = 'none';
      const msgHtml = escH(parsed.message||'') +
        (resultBlocks.length ? '<div style="margin-top:8px;border-top:1px solid rgba(255,255,255,.15);padding-top:8px">' + resultBlocks.join('') + '</div>' : '');
      aiAddMsg('bot', msgHtml, labels, backupTs);
    } else {
      typing.style.display = 'none';
      aiAddMsg('bot', escH(parsed.message||'Готово'));
    }

  } catch(e){
    typing.style.display = 'none';
    aiAddMsg('bot err', '❌ ' + escH(e.message));
  }
}

// ── Выполнение действий ──────────────────────────────────────────────────────
async function executeAiActions(actions){
  const labels = [];
  const resultBlocks = [];
  const allCats = ()=> [...kitchenData, ...barData];
  const findItem = id => { let r; allCats().forEach(c=>c.items.forEach(i=>{ if(i.id===id||i.id===+id) r=i; })); return r; };
  const findCat  = id => allCats().find(c=>c.id===id);

  for (const a of actions){
    switch(a.type){

      // ── Ресторан ──
      case 'hide_all':
        allCats().forEach(c=>c.hidden=true);
        labels.push('Ресторан закрыт'); break;
      case 'show_all':
        allCats().forEach(c=>{ c.hidden=false; c.items.forEach(i=>i.hidden=false); });
        labels.push('Ресторан открыт'); break;

      // ── Категории ──
      case 'hide_category':{ const c=findCat(a.id); if(c){c.hidden=true; labels.push(`Скрыт раздел «${c.name}»`);} break; }
      case 'show_category':{ const c=findCat(a.id); if(c){c.hidden=false; labels.push(`Показан «${c.name}»`);} break; }
      case 'hide_all_in_category':{ const c=findCat(a.id); if(c){c.items.forEach(i=>i.hidden=true); labels.push(`Скрыты все в «${c.name}»`);} break; }
      case 'show_all_in_category':{ const c=findCat(a.id); if(c){c.items.forEach(i=>i.hidden=false); labels.push(`Открыты все в «${c.name}»`);} break; }

      // ── Позиции ──
      case 'hide_item':{ const i=findItem(a.id); if(i){i.hidden=true; labels.push(`Скрыт «${i.name}»`);} break; }
      case 'show_item':{ const i=findItem(a.id); if(i){i.hidden=false; labels.push(`Показан «${i.name}»`);} break; }
      case 'update_price':{ const i=findItem(a.id); if(i){i.price=+a.price; labels.push(`Цена «${i.name}»→₸${a.price}`);} break; }
      case 'update_item':{ const i=findItem(a.id); if(i){Object.assign(i,a.fields||{}); labels.push(`Обновлён «${i.name}»`);} break; }
      case 'set_sale_price':{ const i=findItem(a.id); if(i){i.saleDay=a.saleDay; i.salePrice=+a.salePrice; labels.push(`Акц.цена «${i.name}»→₸${a.salePrice}`);} break; }
      case 'remove_sale_price':{ const i=findItem(a.id); if(i){delete i.saleDay; delete i.salePrice; labels.push(`Убрана акц.цена «${i.name}»`);} break; }
      case 'add_item':{
        const c=findCat(a.catId);
        if(c){ const item={id:nextId(),...(a.item||{})}; c.items.push(item); labels.push(`Добавлен «${item.name}»`); }
        break;
      }
      case 'delete_item':{
        let label='';
        [...kitchenData,...barData].forEach(c=>{ c.items=c.items.filter(i=>{ if(i.id===a.id||i.id===+a.id){label=i.name;return false;} return true; }); });
        if(label) labels.push(`Удалён «${label}»`);
        break;
      }

      // ── Баннеры ──
      case 'add_banner':
        if(!promosData.banners) promosData.banners=[];
        promosData.banners.push(a.banner);
        labels.push('Добавлен баннер'); break;
      case 'remove_banner':
        if(promosData.banners?.[a.index]!==undefined){ promosData.banners.splice(a.index,1); labels.push('Удалён баннер'); }
        break;
      case 'clear_banners':
        promosData.banners=[]; labels.push('Все баннеры удалены'); break;

      // ── Happy Hours ──
      case 'set_happy_hours':
        Object.assign(promosData.happyHours, {
          enabled: a.enabled!==false,
          from: a.from||promosData.happyHours.from,
          to:   a.to||promosData.happyHours.to,
          discount: a.discount!=null?+a.discount:promosData.happyHours.discount,
          label: a.label||promosData.happyHours.label
        });
        labels.push(`HappyHours: ${a.from}–${a.to} −${a.discount}%`); break;

      // ── Доставка ──
      case 'set_free_delivery':
        Object.assign(promosData.freeDelivery, { enabled:a.enabled!==false, minSum:+a.minSum||promosData.freeDelivery.minSum });
        labels.push(`Бесплатная доставка от ₸${a.minSum}`); break;

      // ── Ежедневные акции ──
      case 'set_daily_promo':{
        if(!promosData.daily) promosData.daily=[];
        const idx=promosData.daily.findIndex(d=>d.id===a.promo.id||d.day===a.promo.day);
        if(idx>=0) promosData.daily[idx]=a.promo; else promosData.daily.push(a.promo);
        labels.push(`Акция дня: «${a.promo.name}»`); break;
      }
      case 'remove_daily_promo':
        promosData.daily=(promosData.daily||[]).filter(d=>d.id!==a.id);
        labels.push('Удалена акция дня'); break;

      // ── Скидки на позиции ──
      case 'add_item_deal':{
        if(!promosData.itemDeals) promosData.itemDeals=[];
        const idx=promosData.itemDeals.findIndex(d=>d.itemId===a.deal.itemId);
        if(idx>=0) promosData.itemDeals[idx]=a.deal; else promosData.itemDeals.push(a.deal);
        labels.push(`Скидка на id=${a.deal.itemId}: −${a.deal.discount}%`); break;
      }
      case 'remove_item_deal':
        promosData.itemDeals=(promosData.itemDeals||[]).filter(d=>d.itemId!==a.itemId);
        labels.push(`Убрана скидка id=${a.itemId}`); break;

      // ── Кастомные акции ──
      case 'set_custom_promo':{
        if(!promosData.custom) promosData.custom=[];
        const idx=promosData.custom.findIndex(c=>c.id===a.promo.id);
        if(idx>=0) promosData.custom[idx]=a.promo; else promosData.custom.push(a.promo);
        labels.push(`Кастомная акция: «${a.promo.title}»`); break;
      }
      case 'remove_custom_promo':
        promosData.custom=(promosData.custom||[]).filter(c=>c.id!==a.id);
        labels.push(`Удалена акция: ${a.id}`); break;
      case 'toggle_custom_promo':{
        const cp=(promosData.custom||[]).find(c=>c.id===a.id);
        if(cp){ cp.active=a.active!==false; labels.push(`Акция ${a.id}: ${cp.active?'вкл':'выкл'}`); }
        break;
      }

      // ── Главная страница ──
      case 'set_index_whatsapp':
        if(a.url) indexSettings.whatsapp = a.url;
        if(a.title) indexSettings.whatsappTitle = a.title;
        if(a.desc) indexSettings.whatsappDesc = a.desc;
        saveIndexSettings(); labels.push(`WhatsApp → ${a.url||indexSettings.whatsapp}`); break;

      case 'show_delivery_btn':
        indexSettings.deliveryEnabled = true;
        saveIndexSettings(); labels.push('Кнопка доставки показана'); break;
      case 'hide_delivery_btn':
        indexSettings.deliveryEnabled = false;
        saveIndexSettings(); labels.push('Кнопка доставки скрыта'); break;

      case 'set_index_delivery':
        if(a.url) indexSettings.deliveryUrl = a.url;
        if(a.title) indexSettings.deliveryTitle = a.title;
        if(a.desc) indexSettings.deliveryDesc = a.desc;
        saveIndexSettings(); labels.push(`Доставка: "${a.title||indexSettings.deliveryTitle}"`); break;

      case 'set_index_menu':
        if(a.url) indexSettings.menuUrl = a.url;
        if(a.title) indexSettings.menuTitle = a.title;
        if(a.desc) indexSettings.menuDesc = a.desc;
        saveIndexSettings(); labels.push(`Меню: "${a.title||indexSettings.menuTitle}"`); break;

      case 'show_quiz_btn':
        indexSettings.quizEnabled = true;
        saveIndexSettings(); labels.push('Кнопка именинника показана'); break;
      case 'hide_quiz_btn':
        indexSettings.quizEnabled = false;
        saveIndexSettings(); labels.push('Кнопка именинника скрыта'); break;

      case 'set_quiz_age':
        if(a.minAge!=null) indexSettings.quizMinAge = +a.minAge;
        if(a.maxAge!=null) indexSettings.quizMaxAge = +a.maxAge;
        saveIndexSettings();
        labels.push(`Возраст именинника: ${indexSettings.quizMinAge}–${indexSettings.quizMaxAge} лет`); break;

      case 'set_index_social':
        if(a.platform && a.url) {
          const map = {instagram:'instagram',tiktok:'tiktok',youtube:'youtube',threads:'threads'};
          if(map[a.platform]) { indexSettings[map[a.platform]] = a.url; saveIndexSettings(); labels.push(`${a.platform}: ${a.url}`); }
        } break;

      case 'set_index_loyalty':
        if(a.url) { indexSettings.loyaltyUrl = a.url; saveIndexSettings(); labels.push(`Лояльность: ${a.url}`); } break;
      case 'set_index_gis':
        if(a.url) { indexSettings.gisUrl = a.url; saveIndexSettings(); labels.push(`2GIS: ${a.url}`); } break;

      // ── Категории ──
      case 'add_category':{
        const src = (a.source||'kitchen').toLowerCase();
        const nc = { id:String(a.cat?.id||''), name:String(a.cat?.name||''), items:[], hidden:false };
        if(a.cat?.emoji) nc.emoji = a.cat.emoji;
        if(!nc.id||!nc.name) break;
        if(src==='bar') barData.push(nc); else kitchenData.push(nc);
        labels.push(`Добавлена категория «${nc.name}»`);
        break;
      }
      case 'delete_category':{
        const before = kitchenData.length + barData.length;
        kitchenData = kitchenData.filter(c=>c.id!==a.id);
        barData = barData.filter(c=>c.id!==a.id);
        if(kitchenData.length+barData.length < before) labels.push(`Категория ${a.id} удалена`);
        break;
      }
      case 'rename_category':{
        const cat = [...kitchenData,...barData].find(c=>c.id===a.id);
        if(cat){ cat.name=a.name; labels.push(`Категория → «${a.name}»`); }
        break;
      }

      // ── Стоп-лист ──
      case 'get_stops':{
        try {
          const r = await fetch('/.netlify/functions/stops-admin', { credentials:'same-origin' });
          const d = await r.json();
          const items = Object.entries(d.items||{});
          const tbl = items.length
            ? `<table style="width:100%;border-collapse:collapse;font-size:12px;margin-top:6px">
                <tr style="background:rgba(0,0,0,.06)"><th style="padding:3px 8px;text-align:left">SKU</th><th style="padding:3px 8px;text-align:left">Заметка</th></tr>
                ${items.map(([sku,note])=>`<tr style="border-top:1px solid rgba(0,0,0,.08)"><td style="padding:3px 8px"><code>${escH(sku)}</code></td><td style="padding:3px 8px">${escH(note||'—')}</td></tr>`).join('')}
              </table>${d.notes?`<div style="font-size:11px;color:rgba(255,255,255,.6);margin-top:4px">Заметка: ${escH(d.notes)}</div>`:''}`
            : '<div style="font-size:12px;opacity:.7;margin-top:4px">Стоп-лист пуст ✅</div>';
          resultBlocks.push(`<div style="margin-top:8px"><b>🛑 Стоп-лист:</b>${tbl}</div>`);
          labels.push('Стоп-лист загружен');
        } catch(e){ labels.push('⚠️ Ошибка стоп-листа'); }
        break;
      }
      case 'add_stop':{
        try {
          const r = await fetch('/.netlify/functions/stops-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'add',sku:a.sku,note:a.note||''})
          });
          if(!r.ok) throw new Error();
          labels.push(`Стоп: ${a.sku}${a.note?' ('+a.note+')':''}`);
        } catch(e){ labels.push('⚠️ Ошибка стоп-листа'); }
        break;
      }
      case 'remove_stop':{
        try {
          const r = await fetch('/.netlify/functions/stops-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'remove',sku:a.sku})
          });
          if(!r.ok) throw new Error();
          labels.push(`Убран из стопа: ${a.sku}`);
        } catch(e){ labels.push('⚠️ Ошибка стоп-листа'); }
        break;
      }
      case 'clear_stops':{
        try {
          const r = await fetch('/.netlify/functions/stops-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'clear'})
          });
          if(!r.ok) throw new Error();
          labels.push('Стоп-лист очищен');
        } catch(e){ labels.push('⚠️ Ошибка стоп-листа'); }
        break;
      }

      // ── Промокоды ──
      case 'list_promo_codes':{
        try {
          const r = await fetch('/.netlify/functions/promo-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'list'})
          });
          const d = await r.json();
          const codes = d.codes||[];
          const tbl = codes.length
            ? `<table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-top:6px">
                <tr style="background:rgba(0,0,0,.06)"><th style="padding:3px 6px;text-align:left">Код</th><th style="padding:3px 6px;text-align:left">Скидка</th><th style="padding:3px 6px;text-align:left">Мин.заказ</th><th style="padding:3px 6px;text-align:right">Исп.</th><th style="padding:3px 6px">Статус</th></tr>
                ${codes.map(c=>`<tr style="border-top:1px solid rgba(0,0,0,.08)">
                  <td style="padding:3px 6px"><b>${escH(c.code)}</b></td>
                  <td style="padding:3px 6px">${c.type==='percent'?`−${c.value}%`:`−${c.value}₸`} (${escH(c.scope||'all')})</td>
                  <td style="padding:3px 6px">${c.minOrder?`₸${Number(c.minOrder).toLocaleString('ru')}`:'-'}</td>
                  <td style="padding:3px 6px;text-align:right">${c.usedCount||0}${c.maxUses?'/'+c.maxUses:''}</td>
                  <td style="padding:3px 6px;text-align:center">${c.enabled!==false?'✅':'❌'}</td>
                </tr>`).join('')}
              </table>`
            : '<div style="font-size:12px;opacity:.7;margin-top:4px">Промокодов нет</div>';
          resultBlocks.push(`<div style="margin-top:8px"><b>🎟 Промокоды (${codes.length}):</b>${tbl}</div>`);
          labels.push(`Промокодов: ${codes.length}`);
        } catch(e){ labels.push('⚠️ Ошибка загрузки промокодов'); }
        break;
      }
      case 'save_promo_code':{
        try {
          const r = await fetch('/.netlify/functions/promo-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'save',promo:a.promo})
          });
          const d = await r.json();
          if(!r.ok) throw new Error(d.error||'Ошибка');
          labels.push(`Промокод ${a.promo?.code} сохранён`);
        } catch(e){ labels.push('⚠️ '+escH(e.message)); }
        break;
      }
      case 'delete_promo_code':{
        try {
          const r = await fetch('/.netlify/functions/promo-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'delete',code:a.code})
          });
          if(!r.ok) throw new Error();
          labels.push(`Промокод ${a.code} удалён`);
        } catch(e){ labels.push('⚠️ Ошибка удаления промокода'); }
        break;
      }
      case 'toggle_promo_code':{
        try {
          const lr = await fetch('/.netlify/functions/promo-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'list'})
          });
          const ld = await lr.json();
          const existing = (ld.codes||[]).find(c=>c.code===String(a.code||'').toUpperCase());
          if(!existing){ labels.push(`⚠️ Промокод ${a.code} не найден`); break; }
          existing.enabled = a.enabled !== false;
          const r = await fetch('/.netlify/functions/promo-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'save',promo:existing})
          });
          if(!r.ok) throw new Error();
          labels.push(`Промокод ${a.code}: ${existing.enabled?'вкл':'выкл'}`);
        } catch(e){ labels.push('⚠️ Ошибка изменения промокода'); }
        break;
      }

      // ── Статистика ──
      case 'get_stats':{
        try {
          const days = Math.max(1,Math.min(90,+(a.days)||7));
          const r = await fetch('/.netlify/functions/stats-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({days})
          });
          const d = await r.json();
          resultBlocks.push(`<div style="margin-top:8px"><b>📊 Статистика за ${days} дн.:</b>${formatStatsHtml(d)}</div>`);
          labels.push(`Статистика за ${days} дн.`);
        } catch(e){ labels.push('⚠️ Ошибка статистики'); }
        break;
      }
      case 'get_stats_today':{
        try {
          const r = await fetch('/.netlify/functions/stats-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({todayOnly:true})
          });
          const d = await r.json();
          resultBlocks.push(`<div style="margin-top:8px"><b>📊 Статистика за сегодня:</b>${formatStatsHtml(d)}</div>`);
          labels.push('Статистика за сегодня');
        } catch(e){ labels.push('⚠️ Ошибка статистики'); }
        break;
      }

      // ── Клиенты ──
      case 'search_clients':{
        try {
          const r = await fetch('/.netlify/functions/customers-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'list',search:a.query||'',pageSize:10})
          });
          const d = await r.json();
          const clients = d.customers||[];
          const tbl = clients.length
            ? `<table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-top:6px">
                <tr style="background:rgba(0,0,0,.06)"><th style="padding:3px 6px;text-align:left">Имя</th><th style="padding:3px 6px;text-align:left">Телефон</th><th style="padding:3px 6px;text-align:right">Заказов</th><th style="padding:3px 6px;text-align:right">Сумма</th></tr>
                ${clients.slice(0,10).map(c=>`<tr style="border-top:1px solid rgba(0,0,0,.08)">
                  <td style="padding:3px 6px">${escH(c.name||'—')}</td>
                  <td style="padding:3px 6px">${escH(c.phone||'—')}</td>
                  <td style="padding:3px 6px;text-align:right">${c.totalOrders||0}</td>
                  <td style="padding:3px 6px;text-align:right">${c.totalSpent?'₸'+Number(c.totalSpent).toLocaleString('ru'):'—'}</td>
                </tr>`).join('')}
              </table>${d.total>10?`<div style="font-size:11px;opacity:.6;margin-top:4px">Всего: ${d.total}</div>`:''}`
            : '<div style="font-size:12px;opacity:.7;margin-top:4px">Клиенты не найдены</div>';
          resultBlocks.push(`<div style="margin-top:8px"><b>👥 Клиенты (найдено: ${d.total||clients.length}):</b>${tbl}</div>`);
          labels.push(`Найдено: ${d.total||clients.length}`);
        } catch(e){ labels.push('⚠️ Ошибка поиска клиентов'); }
        break;
      }
      case 'get_clients_count':{
        try {
          const r = await fetch('/.netlify/functions/customers-admin', {
            method:'POST', credentials:'same-origin',
            headers:{'content-type':'application/json'},
            body:JSON.stringify({action:'list',pageSize:1})
          });
          const d = await r.json();
          const total = d.total||0;
          resultBlocks.push(`<div style="margin-top:8px"><b>👥 Клиентов в базе: ${total}</b></div>`);
          labels.push(`Клиентов: ${total}`);
        } catch(e){ labels.push('⚠️ Ошибка'); }
        break;
      }
    }
  }
  return { labels, resultBlocks };
}

// ── FAB появляется после логина ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', ()=>{
  const obs = new MutationObserver(()=>{
    const visible = document.getElementById('cms-app')?.style.display !== 'none';
    document.getElementById('ai-fab').style.display = visible ? 'flex' : 'none';
  });
  const cmsApp = document.getElementById('cms-app');
  if (cmsApp) obs.observe(cmsApp, { attributes:true, attributeFilter:['style'] });
});

