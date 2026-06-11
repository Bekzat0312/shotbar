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
  // Только кухня + первые 5 категорий бара для экономии токенов
  const kitchSummary = kitchenData.map(c => {
    const items = c.items.map(i =>
      `id=${i.id}:"${i.name}" ₸${i.price}${i.hidden?' [скрыт]':''}`
    ).join(', ');
    return `[${c.id}]${c.hidden?'[скрыта]':''}: ${items}`;
  }).join('\n');
  const barSummary = barData.slice(0,3).map(c => {
    const items = c.items.slice(0,5).map(i =>
      `id=${i.id}:"${i.name}" ₸${i.price}${i.salePrice?`(акц₸${i.salePrice}д${i.saleDay})`:''}`
    ).join(', ');
    return `[${c.id}]: ${items}...`;
  }).join('\n');
  return 'КУХНЯ:\n' + kitchSummary + '\nБАР (сокращённо):\n' + barSummary;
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

ФОРМАТ ОТВЕТА (строго JSON без markdown):
{"message":"Краткое объяснение что сделано","actions":[...]}

Правила:
- Если команда неоднозначна — уточни в message, actions оставь []
- Пиши по-русски, будь кратким
- Для произвольных акций придумай уникальный id из латиницы_snake_case`;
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
      const labels = await executeAiActions(acts);
      save();
      savePromos(promosData);
      renderSidebar();
      renderContent();
      aiAutoExport(text.slice(0,80));
      typing.style.display = 'none';
      aiAddMsg('bot', escH(parsed.message||''), labels, backupTs);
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
    }
  }
  return labels;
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

