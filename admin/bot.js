// ─── Вкладка «Бот»: настройки ИИ-бота заказов ───
let _botSecrets = {};
// ── Управление списком доп. получателей оплаченных заказов ──────────────────
function _renderNotifyPaidList() {
  const list = document.getElementById('npci-list');
  if (!list) return;
  const hidden = document.getElementById('bot-NOTIFY_PAID_CHAT_IDS');
  const ids = hidden ? hidden.value.split(',').map(s => s.trim()).filter(Boolean) : [];
  list.innerHTML = ids.length
    ? ids.map(id => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
        <code style="flex:1;background:#f5f5f5;padding:5px 10px;border-radius:6px;font-size:13px">${escH(id)}</code>
        <button type="button" onclick="notifyPaidChatRemove('${escH(id)}')" style="background:#fee2e2;border:1px solid #fca5a5;border-radius:6px;padding:3px 9px;cursor:pointer;color:#dc2626;font-weight:700">✕</button>
      </div>`).join('')
    : '<div style="font-size:12px;color:#aaa;padding:4px 0">Нет дополнительных получателей</div>';
}
function notifyPaidChatAdd() {
  const inp = document.getElementById('npci-new-input');
  if (!inp) return;
  const val = inp.value.trim();
  if (!val) return;
  const hidden = document.getElementById('bot-NOTIFY_PAID_CHAT_IDS');
  const ids = hidden.value.split(',').map(s => s.trim()).filter(Boolean);
  if (!ids.includes(val)) ids.push(val);
  hidden.value = ids.join(',');
  inp.value = '';
  _renderNotifyPaidList();
}
function notifyPaidChatRemove(id) {
  const hidden = document.getElementById('bot-NOTIFY_PAID_CHAT_IDS');
  const ids = hidden.value.split(',').map(s => s.trim()).filter(Boolean).filter(v => v !== id);
  hidden.value = ids.join(',');
  _renderNotifyPaidList();
}

async function renderBotPage() {
  const content = document.getElementById('content');
  content.innerHTML = '<div class="empty"><div class="eem">🤖</div><h3>Загрузка настроек…</h3></div>';
  let data;
  try {
    const res = await fetch('/.netlify/functions/settings-get', { credentials: 'same-origin' });
    if (!res.ok) throw new Error('Не удалось загрузить настройки');
    data = await res.json();
  } catch (e) { content.innerHTML = '<div class="empty"><div class="eem">⚠️</div><h3>'+escH(e.message)+'</h3></div>'; return; }

  const op = data.operational || {};
  _botSecrets = data.secrets || {};

  const fld = (key, label, hint) => {
    const v = escH(op[key] != null ? op[key] : '');
    return `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;font-size:13px;margin-bottom:4px">${label}</label>
      <input id="bot-${key}" value="${v}" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px">
      ${hint?`<div style="font-size:11px;color:#999;margin-top:3px">${hint}</div>`:''}</div>`;
  };
  const sec = (key, label, hint) => {
    const isSet = !!_botSecrets[key];
    return `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;font-size:13px;margin-bottom:4px">${label} ${isSet?'<span style="color:#1a8a3a;font-size:11px">● задано</span>':'<span style="color:#c00;font-size:11px">○ не задано</span>'}</label>
      <input id="bot-${key}" type="password" autocomplete="new-password" placeholder="${isSet?'•••••• (оставьте пустым — не менять)':'введите значение'}" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px">
      ${hint?`<div style="font-size:11px;color:#999;margin-top:3px">${hint}</div>`:''}</div>`;
  };
  const selField = (key, label, opts, hint) => {
    const cur = op[key] != null ? String(op[key]) : '';
    const options = opts.map(o => `<option value="${escH(o.v)}" ${o.v===cur?'selected':''}>${escH(o.t)}</option>`).join('');
    return `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;font-size:13px;margin-bottom:4px">${label}</label>
      <select id="bot-${key}" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px">${options}</select>
      ${hint?`<div style="font-size:11px;color:#999;margin-top:3px">${hint}</div>`:''}</div>`;
  };
  const area = (key, label, hint) => {
    const v = escH(op[key] != null ? op[key] : '');
    return `<div style="margin-bottom:14px"><label style="display:block;font-weight:600;font-size:13px;margin-bottom:4px">${label}</label>
      <textarea id="bot-${key}" rows="4" style="width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:12px;font-family:monospace">${v}</textarea>
      ${hint?`<div style="font-size:11px;color:#999;margin-top:3px">${hint}</div>`:''}</div>`;
  };
  const card = (title, body) => `<div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:18px;margin-bottom:16px">
    <h3 style="margin:0 0 14px;font-size:15px">${title}</h3>${body}</div>`;

  content.innerHTML = `<div style="max-width:720px;margin:0 auto">
    <div style="background:#fff8e1;border:1px solid #ffe082;border-radius:12px;padding:12px 14px;margin-bottom:16px;font-size:13px;color:#7a5b00">
      Секреты (токены/ключи) хранятся на сервере и в браузер не возвращаются. Поле секрета пустое = «не менять». Стоп-листы и приём заказов ведутся в самом боте.
    </div>
    ${card('💬 Telegram',
      sec('TG_BOT_TOKEN','Токен бота','от @BotFather') +
      sec('TG_WEBHOOK_SECRET','Секрет вебхука','любая случайная строка — защита') +
      fld('BOT_USERNAME','Username бота','без @, напр. chechil_order_bot — для кнопки на сайте') +
      fld('CHEF_IDS','Telegram-id шефов','через запятую — они ставят стопы в боте; /id в боте чтобы узнать') +
      fld('KITCHEN_CHAT_ID','Чат кухни/менеджера','id чата для дублей оплаченных заказов; в группе работает «готов e1920201» или «готов» ответом на заказ') +
      `<div style="margin-bottom:14px">
        <label style="display:block;font-weight:600;font-size:13px;margin-bottom:6px">Доп. получатели оплаченных заказов</label>
        <input type="hidden" id="bot-NOTIFY_PAID_CHAT_IDS" value="${escH(op.NOTIFY_PAID_CHAT_IDS||'')}">
        <div id="npci-list"></div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <input id="npci-new-input" placeholder="Telegram chat ID (напр. 845239408)" style="flex:1;padding:8px 10px;border:1px solid #ddd;border-radius:8px;font-size:13px" onkeydown="if(event.key==='Enter'){event.preventDefault();notifyPaidChatAdd();}">
          <button type="button" onclick="notifyPaidChatAdd()" style="padding:8px 14px;background:#ffe57f;border:1px solid #ffd600;border-radius:8px;cursor:pointer;font-weight:600;white-space:nowrap">+ Добавить</button>
        </div>
        <div style="font-size:11px;color:#999;margin-top:4px">Напишите /id боту — узнает свой ID. Каждый из этих чатов получит копию каждого оплаченного заказа.</div>
      </div>` +
      fld('ADMIN_CHAT_ID','Чат администраторов','группа куда бот шлёт эскалации/отмены (если пусто — чат кухни)') +
      fld('ADMIN_USERNAMES','Username админов для тега','через запятую, без @ — бот тегнёт их при эскалации') +
      fld('MENU_LINK','Ссылка на меню','бот даёт её вместо перечисления меню — экономит токены'))}
    ${card('🔐 Подтверждение телефона (OTP)',
      selField('OTP_ENABLED','Проверка номера кодом',[{v:'off',t:'Выключена'},{v:'on',t:'Включена (защита от фейков)'}],'при заказе с сайта клиент вводит код — защищает акции (пицца на 1-й заказ) от левых номеров') +
      selField('OTP_CHANNEL','Канал отправки',[{v:'test',t:'🧪 Тест (код показывается на сайте)'},{v:'notisend',t:'NotiSend (SMS + Telegram Gateway)'},{v:'telegram_gateway',t:'Telegram Gateway (gateway.telegram.org)'},{v:'direct_gateway',t:'Direct Gateway (direct.i-dgtl.ru)'}],'notisend — рекомендуется: SMS с автоматическим роутингом через Telegram') +
      sec('NOTISEND_API_KEY','API-ключ NotiSend','Профиль → API → Ключ доступа на sms.notisend.ru') +
      fld('NOTISEND_PROJECT','Проект NotiSend','название проекта, напр. chechil_oral') +
      sec('TELEGRAM_GATEWAY_TOKEN','Токен Telegram Gateway','из gateway.telegram.org') +
      sec('DIRECT_GATEWAY_TOKEN','Токен Direct Gateway','из кабинета direct.i-dgtl.ru (Basic auth)') +
      fld('DIRECT_GATEWAY_SENDER','Имя отправителя (Direct)','senderName в API direct.i-dgtl.ru, напр. Chechil'))}
    ${card('🧠 ИИ бота (LLM)',
      fld('LLM_BASE_URL','API URL','DeepSeek: https://api.deepseek.com · Grok: https://api.x.ai/v1') +
      fld('LLM_MODEL','Модель','напр. deepseek-chat или grok-2-latest') +
      sec('LLM_API_KEY','API-ключ',''))}
    ${card('🤖 ИИ-агент меню (редактор в админке)',
      fld('ADMIN_AI_BASE_URL','API URL','DeepSeek: https://api.deepseek.com/v1 · Groq: https://api.groq.com/openai/v1') +
      fld('ADMIN_AI_MODEL','Модель','напр. deepseek-chat · deepseek-reasoner · llama-3.3-70b-versatile') +
      sec('ADMIN_AI_KEY','API-ключ','ключ хранится на сервере — в браузер не попадает'))}
    ${card('💳 Kaspi Pay (pay.proverkacheka.kz) — основной',
      fld('PROVERKACHEKA_API_URL','API URL','по умолчанию https://pay.proverkacheka.kz/api') +
      sec('PROVERKACHEKA_API_KEY','API-ключ (X-API-Key)','из кабинета pay.proverkacheka.kz') +
      sec('PROVERKACHEKA_WEBHOOK_SECRET','Секрет вебхука','для проверки подписи оплаты (вебхук на /.netlify/functions/kaspi-callback)') +
      `<div style="font-size:12px;color:#999">Наценка Kaspi Red перенесена во вкладку «Акции»</div>`)}
    ${card('🟢 Halyk ePay (карты Visa/MC + авария)',
      selField('HALYK_ENABLED','Оплата картой',[{v:'off',t:'Выключена'},{v:'on',t:'Включена'}],'второй способ оплаты + аварийный, если Kaspi не сработал (Gold)') +
      selField('HALYK_TEST','Режим',[{v:'on',t:'🧪 Тест (test-epay)'},{v:'off',t:'Боевой (homebank)'}],'тестовые vs боевые эндпоинты ePay') +
      sec('HALYK_CLIENT_ID','ClientID','из кабинета Halyk ePay') +
      sec('HALYK_CLIENT_SECRET','ClientSecret','из кабинета Halyk ePay') +
      fld('HALYK_TERMINAL_ID','Terminal ID','UUID терминала из кабинета Halyk ePay'))}
    ${card('🧪 Тестовый режим броней',
      `<label style="display:flex;align-items:center;gap:12px;cursor:pointer;margin-bottom:10px">
        <input type="checkbox" id="bookingTestToggle" ${op.BOOKING_TEST==='on'?'checked':''} onchange="toggleBookingTest(this.checked)" style="width:22px;height:22px">
        <b style="font-size:14px">Брони без оплаты Kaspi</b>
        <span style="font-size:12px;font-weight:700;color:${op.BOOKING_TEST==='on'?'#c2410c':'#1a8a3a'}">${op.BOOKING_TEST==='on'?'● ВКЛЮЧЁН — реальные клиенты тоже бронируют бесплатно!':'○ выключен'}</span></label>
       <div style="font-size:12px;color:#999;margin-bottom:12px">Включён: бронь сразу «оплачена», стол занимается, в Telegram и Google-таблицу уходит с пометкой ТЕСТ, Meta-событие не шлётся. Выключайте после проверки.</div>
       <button class="btn" onclick="clearTestBookings()" style="padding:10px 16px">🗑 Удалить тестовые брони (освободить столы)</button>`)}
    ${card('🍳 r_keeper (КИПЕР)',
      selField('RKEEPER_TEST_MODE','Режим',[{v:'',t:'Боевой (реальный r_keeper)'},{v:'on',t:'🧪 Тест (имитация, без отправки в кассу)'}],'в тесте заказ НЕ уходит в КИПЕР — проверка всего потока без реального r_keeper') +
      sec('RKEEPER_SID','Ключ авторизации (sid)','из кабинета dlv.ucs.ru') +
      fld('RKEEPER_OBJECT_ID','objectid точки','id ресторана в r_keeper') +
      fld('RKEEPER_API_URL','API URL','') +
      area('RKEEPER_ITEM_MAP','Карта блюд sku→id r_keeper','JSON, напр. {"k:64":"1000162","b:5":"1000418"}. sku: k:&lt;id&gt; кухня, b:&lt;id&gt; бар') +
      selField('RKEEPER_ORDER_TYPE','Тип заказа',[{v:'1',t:'Доставка'},{v:'0',t:'Самовывоз'}],'') +
      selField('RKEEPER_PAY_TYPE','Тип оплаты в кассе',[{v:'0',t:'Наличные'},{v:'1',t:'Карта курьеру'}],'заказ помечается «ОПЛАЧЕНО ОНЛАЙН (Kaspi)» в комментарии') +
      fld('RKEEPER_CITY','Город','') +
      fld('RKEEPER_COUNTRY','Страна','') +
      fld('RKEEPER_TZ_OFFSET','Часовой пояс (UTC+)','Уральск = 5') +
      fld('RKEEPER_DELIVERY_MIN','Плановая доставка через, мин',''))}
    ${card('🛵 Прочее',
      selField('BOT_DEBUG','Режим отладки',[{v:'',t:'Выкл'},{v:'on',t:'🐞 Вкл — слать текст ошибок в чат'}],'включи на время настройки — бот будет присылать реальную причину ошибки') +
      fld('MENU_URL','URL меню','порог бесплатной доставки настраивается во вкладке «Акции»'))}
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:40px">
      <button class="btn btn-y" onclick="saveBotSettings()" style="flex:1;min-width:160px;padding:12px">💾 Сохранить настройки</button>
      <button class="btn" onclick="registerBotWebhook()" style="flex:1;min-width:160px;padding:12px">🔗 Подключить бота (вебхук)</button>
    </div>
  </div>`;
  _renderNotifyPaidList();
}

const BOT_KEYS = ['TG_BOT_TOKEN','TG_WEBHOOK_SECRET','BOT_USERNAME','CHEF_IDS','KITCHEN_CHAT_ID','NOTIFY_PAID_CHAT_IDS','ADMIN_CHAT_ID','ADMIN_USERNAMES','MENU_LINK','OTP_ENABLED','OTP_CHANNEL','NOTISEND_API_KEY','NOTISEND_PROJECT','TELEGRAM_GATEWAY_TOKEN','DIRECT_GATEWAY_TOKEN','DIRECT_GATEWAY_SENDER','LLM_BASE_URL','LLM_MODEL','LLM_API_KEY','ADMIN_AI_BASE_URL','ADMIN_AI_MODEL','ADMIN_AI_KEY','PROVERKACHEKA_API_URL','PROVERKACHEKA_API_KEY','PROVERKACHEKA_WEBHOOK_SECRET','HALYK_ENABLED','HALYK_TEST','HALYK_CLIENT_ID','HALYK_CLIENT_SECRET','HALYK_TERMINAL_ID','RKEEPER_TEST_MODE','RKEEPER_SID','RKEEPER_OBJECT_ID','RKEEPER_API_URL','RKEEPER_ITEM_MAP','RKEEPER_ORDER_TYPE','RKEEPER_PAY_TYPE','RKEEPER_CITY','RKEEPER_COUNTRY','RKEEPER_TZ_OFFSET','RKEEPER_DELIVERY_MIN','BOT_DEBUG','MENU_URL'];
const BOT_SECRET_KEYS = ['TG_BOT_TOKEN','TG_WEBHOOK_SECRET','LLM_API_KEY','RKEEPER_SID','PROVERKACHEKA_API_KEY','PROVERKACHEKA_WEBHOOK_SECRET','HALYK_CLIENT_ID','HALYK_CLIENT_SECRET','NOTISEND_API_KEY','TELEGRAM_GATEWAY_TOKEN','DIRECT_GATEWAY_TOKEN','ADMIN_AI_KEY'];

async function saveBotSettings() {
  const payload = {};
  for (const k of BOT_KEYS) {
    const el = document.getElementById('bot-' + k);
    if (!el) continue;
    const val = el.value;
    // секрет с пустым полем не отправляем — чтобы не затереть существующий
    if (BOT_SECRET_KEYS.includes(k) && val.trim() === '') continue;
    payload[k] = val;
  }
  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST', credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
    notify('Настройки сохранены ✓');
    renderBotPage();
  } catch (e) { notify('⚠️ ' + e.message); }
}

async function registerBotWebhook() {
  notify('Подключаю вебхук…');
  try {
    const res = await fetch('/.netlify/functions/register-webhook', { method: 'POST', credentials: 'same-origin' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify('Бот подключён ✓ ' + (data.url || '') + (data.bookingBot ? ' | Бот броней: ' + data.bookingBot : ' | Бот броней: токен не задан'));
  } catch (e) { notify('⚠️ ' + e.message); }
}

async function toggleBookingTest(on) {
  try {
    const res = await fetch('/.netlify/functions/settings-save', {
      method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ BOOKING_TEST: on ? 'on' : 'off' }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка сохранения');
    notify(on ? '🧪 Тестовый режим броней ВКЛЮЧЁН' : 'Тестовый режим выключен ✓');
  } catch (e) { notify('⚠️ ' + e.message); }
  renderBotPage();
}
async function clearTestBookings() {
  if (!confirm('Удалить все тестовые брони? Реальные брони не затрагиваются.')) return;
  try {
    const res = await fetch('/.netlify/functions/booking-test-clear', { method: 'POST', credentials: 'same-origin' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Ошибка');
    notify('Удалено тестовых броней: ' + data.deleted);
  } catch (e) { notify('⚠️ ' + e.message); }
}
