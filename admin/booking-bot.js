// ─── Вкладка «Бот броней»: Telegram-уведомления о бронях (подвкладки: Подключение / Сообщения / Проверка) ───
let _bbTab = 'conn';
let _bbData = { op: {}, secrets: {} };

async function renderBookingBotPage(keepTab) {
  const content = document.getElementById('content');
  if (!keepTab) content.innerHTML = '<div class="empty"><div class="eem">🪑</div><h3>Загрузка…</h3></div>';
  try {
    const res = await fetch('/.netlify/functions/settings-get', { credentials: 'same-origin', cache: 'no-store' });
    if (!res.ok) throw new Error('Не удалось загрузить настройки');
    const d = await res.json();
    _bbData = { op: d.operational || {}, secrets: d.secrets || {} };
  } catch (e) { content.innerHTML = '<div class="empty"><div class="eem">⚠️</div><h3>' + escH(e.message) + '</h3></div>'; return; }
  _bbDraw();
}

function bbSwitch(t) { _bbTab = t; _bbDraw(); }

function _bbDraw() {
  const op = _bbData.op, sc = _bbData.secrets;
  const inp = 'width:100%;padding:9px 11px;border:1px solid #ddd;border-radius:8px;font-size:13px';
  const lab = 'display:block;font-weight:600;font-size:13px;margin-bottom:4px';
  const hint = (h) => h ? `<div style="font-size:11px;color:#999;margin-top:3px">${h}</div>` : '';
  const fld = (k, l, h, ph) => `<div style="margin-bottom:14px"><label style="${lab}">${l}</label><input id="bb-${k}" value="${escH(op[k] != null ? op[k] : '')}" placeholder="${escH(ph || '')}" style="${inp}">${hint(h)}</div>`;
  const sec = (k, l, h) => `<div style="margin-bottom:14px"><label style="${lab}">${l} ${sc[k] ? '<span style="color:#1a8a3a;font-size:11px">● задано</span>' : '<span style="color:#999;font-size:11px">○ не задано</span>'}</label><input id="bb-${k}" type="password" autocomplete="new-password" placeholder="${sc[k] ? '•••••• (пусто — не менять)' : 'введите значение'}" style="${inp}">${hint(h)}</div>`;
  const tog = (k, l, h) => `<label style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;margin-bottom:14px"><input type="checkbox" id="bb-${k}" ${op[k] !== 'off' ? 'checked' : ''} style="width:20px;height:20px;margin-top:1px"><span><b style="font-size:13px">${l}</b>${hint(h)}</span></label>`;
  const card = (title, body) => `<div style="background:#fff;border:1px solid #eee;border-radius:14px;padding:18px;margin-bottom:16px"><h3 style="margin:0 0 14px;font-size:15px">${title}</h3>${body}</div>`;
  const save = '<button class="btn btn-y" onclick="saveBookingBot()" style="padding:11px 20px">💾 Сохранить</button>';
  const tabs = [['conn', '🔌 Подключение'], ['msg', '✉️ Сообщения'], ['test', '🧪 Проверка']];
  const bar = `<div style="display:flex;gap:6px;margin-bottom:16px;flex-wrap:wrap">${tabs.map(([id, l]) =>
    `<button type="button" onclick="bbSwitch('${id}')" style="padding:9px 16px;border-radius:20px;cursor:pointer;font-weight:600;font-size:13px;border:1px solid ${_bbTab === id ? '#ffd600' : '#ddd'};background:${_bbTab === id ? '#ffe57f' : '#fff'}">${l}</button>`).join('')}</div>`;

  let body = '';
  if (_bbTab === 'conn') {
    body = card('🤖 Бот',
      sec('BOOKING_TG_TOKEN', 'Токен отдельного бота для броней', 'от @BotFather. Если пусто — используется основной бот заказов (вкладка «Бот»).') ) +
      card('💬 Куда слать брони',
      fld('BOOKING_CHAT_ID', 'Основной чат броней', 'Напишите /id боту в нужной группе — он покажет id (например -100123…). Пусто — берётся «Чат администраторов», затем «Чат кухни».') +
      `<div style="margin:-4px 0 16px"><button type="button" onclick="findBookingChats()" style="padding:8px 14px;background:#fff;border:1px solid #ddd;border-radius:8px;cursor:pointer;font-weight:600;font-size:13px">🔎 Найти чат</button>
        <div style="font-size:11px;color:#999;margin-top:4px">Сначала сохраните токен, нажмите «Start» у бота (или добавьте его в группу и напишите там что-нибудь), потом нажмите кнопку.</div>
        <div id="bb-found" style="margin-top:8px"></div></div>` +
      fld('BOOKING_CHAT_IDS', 'Дополнительные получатели', 'id через запятую — каждый получит копию (например личный id менеджера).') + save);
  } else if (_bbTab === 'msg') {
    body = card('🔔 Когда уведомлять',
      tog('BOOKING_NOTIFY', 'Новая оплаченная бронь', 'Главный переключатель: выключите — в Telegram ничего о бронях не придёт.') +
      tog('BOOKING_NOTIFY_CANCEL', 'Бронь снята админом', 'Сообщение, когда бронь снимают в админке.') +
      tog('BOOKING_TG_COMMANDS', 'Команды броней в чате', 'Админы могут писать боту в чате персонала: <code>/бронь 12 15.11 19:00 Иван 8700…</code>, <code>/снять 12 15.11</code>, <code>/брони 15.11</code>. Работает в чате броней, администраторов и кухни, через основного бота (с вебхуком).') +
      tog('BOOKING_TG_AI', 'ИИ понимает обычные фразы', 'Например: <code>бот, забронируй 12 стол на завтра в 18:00 на Ивана</code> или <code>бот, сними бронь стола 5 на субботу в 16:00</code>. Нужен ключ в «ИИ-агент меню» (бесплатно: Groq). Бот всегда пишет, как понял запрос.')) +
      card('📝 Что показывать в сообщении',
      tog('BOOKING_MSG_PHONE', 'Телефон гостя', '') +
      tog('BOOKING_MSG_BIRTHDAY', 'Дата рождения и «именинник в компании»', '') +
      tog('BOOKING_MSG_SOURCE', 'Откуда пришёл гость', 'квиз, Instagram, прямая ссылка и т.д.') +
      fld('BOOKING_MSG_EXTRA', 'Строка в конце сообщения', 'необязательно, например «Позвоните гостю для подтверждения»') + save);
  } else {
    body = card('🧪 Тестовое сообщение',
      `<div style="font-size:13px;color:#555;margin-bottom:12px;line-height:1.5">Отправит пример брони во все указанные чаты с текущими (сохранёнными) настройками. Сначала нажмите «Сохранить» на других вкладках.</div>
       <button class="btn btn-y" id="bb-test-btn" onclick="testBookingBot()" style="padding:11px 20px">📨 Отправить тест</button>
       <div id="bb-test-res" style="font-size:13px;margin-top:12px"></div>`) +
      card('🔗 Команды в чате',
      `<div style="font-size:13px;color:#555;margin-bottom:12px;line-height:1.5">Подключает этого бота к командам <code>/бронь</code>, <code>/снять</code>, <code>/брони</code> и фразам «бот, …», а также меню по «/». Нажмите один раз после сохранения токена (и ещё раз, если бот перестал отвечать).</div>
       <button class="btn btn-y" id="bb-hook-btn" onclick="hookBookingBot()" style="padding:11px 20px">🔗 Подключить команды</button>
       <div id="bb-hook-res" style="font-size:13px;margin-top:12px"></div>`) +
      card('ℹ️ Как подключить',
      `<ol style="font-size:13px;line-height:1.7;color:#555;margin:0;padding-left:18px">
        <li>Создайте бота у @BotFather (или используйте основного).</li>
        <li>Создайте группу для броней и добавьте туда бота.</li>
        <li>Напишите в группе <code>/id</code> — бот ответит id чата.</li>
        <li>Вставьте токен и id на вкладке «Подключение», сохраните.</li>
        <li>Нажмите «Отправить тест». Для основного бота вебхук подключается во вкладке «Бот».</li></ol>`);
  }
  document.getElementById('content').innerHTML = `<div style="max-width:720px;margin:0 auto">${bar}${body}</div>`;
}

const BB_KEYS = ['BOOKING_TG_TOKEN', 'BOOKING_CHAT_ID', 'BOOKING_CHAT_IDS', 'BOOKING_NOTIFY', 'BOOKING_NOTIFY_CANCEL', 'BOOKING_TG_COMMANDS', 'BOOKING_TG_AI', 'BOOKING_MSG_PHONE', 'BOOKING_MSG_BIRTHDAY', 'BOOKING_MSG_SOURCE', 'BOOKING_MSG_EXTRA'];
async function saveBookingBot() {
  const payload = {};
  for (const k of BB_KEYS) {
    const el = document.getElementById('bb-' + k);
    if (!el) continue; // поле на другой подвкладке — не трогаем
    payload[k] = el.type === 'checkbox' ? (el.checked ? 'on' : 'off') : el.value.trim();
    if (k === 'BOOKING_TG_TOKEN' && !payload[k]) delete payload[k];
  }
  try {
    const res = await fetch('/.netlify/functions/settings-save', { method: 'POST', credentials: 'same-origin', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error || 'Ошибка сохранения');
    notify('Сохранено ✓');
    renderBookingBotPage(true);
  } catch (e) { notify('⚠️ ' + e.message); }
}
async function testBookingBot() {
  const btn = document.getElementById('bb-test-btn'), out = document.getElementById('bb-test-res');
  btn.disabled = true; out.textContent = 'Отправляю…';
  try {
    const res = await fetch('/.netlify/functions/booking-bot-test', { method: 'POST', credentials: 'same-origin' });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error || 'Ошибка');
    out.innerHTML = d.failed ? `<span style="color:#c2410c">Отправлено: ${d.sent}, не удалось: ${d.failed} (${escH(d.error)})</span>` : `<span style="color:#1a8a3a">✓ Отправлено получателям: ${d.sent}</span>`;
    if (d.info) out.innerHTML += `<div style="font-size:12px;color:#777;margin-top:6px">${escH(d.info)}</div>`;
  } catch (e) { out.innerHTML = `<span style="color:#c00">⚠️ ${escH(e.message)}</span>`; }
  btn.disabled = false;
}

async function hookBookingBot() {
  const btn = document.getElementById('bb-hook-btn'), out = document.getElementById('bb-hook-res');
  btn.disabled = true; out.textContent = 'Подключаю…';
  try {
    const res = await fetch('/.netlify/functions/booking-bot-hook', { method: 'POST', credentials: 'same-origin' });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error || 'Ошибка');
    out.innerHTML = `<span style="color:#1a8a3a">✓ Подключено: ${escH(d.url)}</span>` + (d.error ? `<div style="color:#c2410c;font-size:12px">Telegram: ${escH(d.error)}</div>` : '');
  } catch (e) { out.innerHTML = `<span style="color:#c00">⚠️ ${escH(e.message)}</span>`; }
  btn.disabled = false;
}

async function findBookingChats() {
  const box = document.getElementById('bb-found');
  box.textContent = 'Ищу…';
  try {
    const res = await fetch('/.netlify/functions/booking-bot-chats', { method: 'POST', credentials: 'same-origin' });
    const d = await res.json();
    if (!res.ok) throw new Error(d.error || 'Ошибка');
    if (!d.chats.length) { box.innerHTML = '<span style="font-size:13px;color:#c2410c">Пока ничего. Откройте бота в Telegram, нажмите «Start» (или напишите в группе с ботом) и повторите.</span>'; return; }
    box.innerHTML = d.chats.map(c => `<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:13px">
      <code style="background:#f5f5f5;padding:4px 8px;border-radius:6px">${escH(c.id)}</code><span style="flex:1">${escH(c.name || '—')} · ${c.type === 'private' ? 'личный' : 'группа'}</span>
      <button type="button" onclick="bbPickChat('BOOKING_CHAT_ID','${escH(c.id)}')" style="padding:4px 10px;background:#ffe57f;border:1px solid #ffd600;border-radius:6px;cursor:pointer;font-weight:600">Основной</button>
      <button type="button" onclick="bbPickChat('BOOKING_CHAT_IDS','${escH(c.id)}')" style="padding:4px 10px;background:#fff;border:1px solid #ddd;border-radius:6px;cursor:pointer">+ Доп.</button></div>`).join('');
  } catch (e) { box.innerHTML = `<span style="font-size:13px;color:#c00">⚠️ ${escH(e.message)}</span>`; }
}
function bbPickChat(key, id) {
  const el = document.getElementById('bb-' + key); if (!el) return;
  if (key === 'BOOKING_CHAT_IDS') { const ids = el.value.split(/[\s,;]+/).filter(Boolean); if (!ids.includes(id)) ids.push(id); el.value = ids.join(','); }
  else el.value = id;
  notify('Подставлено — нажмите «Сохранить»');
}
