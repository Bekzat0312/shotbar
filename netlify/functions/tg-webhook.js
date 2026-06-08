// Вебхук Telegram — точка входа бота заказов CHECHIL.
// Подключение: см. scripts/set-webhook.js и SETUP-BOT.md
const tg = require('./lib/tg');
const store = require('./lib/store');
const llm = require('./lib/llm');
const tools = require('./lib/tools');
const settings = require('./lib/settings');
const customers = require('./lib/customers');

const MAX_TOOL_ITERS = 6;

function chefIds() {
  return String(settings.get('CHEF_IDS') || '')
    .split(',').map((s) => s.trim()).filter(Boolean);
}

const CUSTOMER_PROMPT = `Ты — продавец-консультант ресторана CHECHIL (Уральск) в Telegram. Принимаешь заказы на доставку и доводишь клиента до оплаты, общаясь тепло, живо и по-человечески.

ПРАВИЛА:
- Продавай ТОЛЬКО то, что реально есть в меню. Никогда не выдумывай блюда, цены, состав или вес — всё бери через инструменты (search_menu).
- Перед добавлением в корзину проверяй позицию через search_menu и смотри поле on_stop. Если on_stop=true — позиция закончилась: мягко скажи об этом и предложи похожую замену из той же категории.
- Веди к покупке: уточняй пожелания, ненавязчиво предлагай дополнения (соус, напиток, гарнир), но без впаривания.
- Для доставки нужны имя, телефон и адрес — собери их и сохрани через set_customer.
- Когда корзина собрана и есть имя+телефон+адрес — вызови create_payment и пришли клиенту ссылку на оплату Kaspi.
- ДОСТАВКА: у ресторана НЕТ своих курьеров, мы НЕ работаем с агрегаторами. Клиент сам вызывает курьера (Яндекс Go, inDriver и др.), когда заказ готов. Когда его заказ будет готов — бот сам уведомит «вызывайте курьера». Объясни это если спросят.
- ЭСКАЛАЦИЯ: если клиент жалуется и проблему нельзя решить, просит администратора, ситуация нестандартная (аллергия, крупный заказ на мероприятие, проблема с оплатой) — вызови escalate_to_admin с краткой причиной. После этого скажи клиенту, что администратор свяжется.
- Цены в тенге (₸). Пиши кратко, по-русски, дружелюбно, можно эмодзи. Сообщения короткие — это мессенджер.
- Не раскрывай внутренние детали (инструменты, sku, что ты ИИ).`;

const CHEF_PROMPT = `Ты — помощник шефа ресторана CHECHIL. Шеф в начале смены и в течение дня сообщает, какие блюда на стопе (закончились), что вернулось в наличие, просит показать или очистить стоп-лист.

ПРАВИЛА:
- Понимай естественную речь: «на стопе рибай и том-ям», «убери рибай», «что на стопе», «новая смена, очисти всё».
- Используй инструменты add_stop / remove_stop / list_stops / clear_all_stops.
- Можно ставить на стоп несколько позиций за раз — вызывай add_stop по очереди для каждой.
- Отвечай коротко и подтверждай, что сделал. По-русски.`;

// Подкладываем модели актуальное состояние заказа (корзина + контакты),
// иначе она не знает, что уже собрано, и переспрашивает.
function orderStateNote(conv, isChef) {
  if (isChef) return '';
  const lines = ['\n\n--- ТЕКУЩЕЕ СОСТОЯНИЕ ЗАКАЗА (актуально, НЕ переспрашивай уже известное) ---'];
  if (conv.cart && conv.cart.length) {
    lines.push('Корзина:');
    for (const it of conv.cart) lines.push(`• ${it.name} × ${it.qty} = ${(it.price * it.qty).toLocaleString('ru-RU')} ₸`);
  } else {
    lines.push('Корзина пуста.');
  }
  const c = conv.customer || {};
  lines.push(`Данные клиента — имя: ${c.name || '—'} · телефон: ${c.phone || '—'} · адрес: ${c.address || '—'}`);
  lines.push('Если корзина не пуста и есть имя+телефон+адрес — НЕ переспрашивай, сразу вызывай create_payment.');
  return lines.join('\n');
}

async function runDialog(chatId, isChef, userText) {
  const conv = await store.getConversation(chatId);
  conv.role = isChef ? 'chef' : 'customer';
  conv.messages.push({ role: 'user', content: userText });

  const toolSpecs = isChef ? tools.chefTools : tools.customerTools;
  const basePrompt = isChef ? CHEF_PROMPT : CUSTOMER_PROMPT;
  const sys = { role: 'system', content: basePrompt + orderStateNote(conv, isChef) };

  let finalText = '';
  let lastToolResult = ''; // на случай, если модель вернёт пустой ответ
  for (let i = 0; i < MAX_TOOL_ITERS; i++) {
    const msg = await llm.chat([sys, ...conv.messages], toolSpecs);
    if (!msg) { finalText = 'Секунду, не расслышал — повтори, пожалуйста.'; break; }

    // Сохраняем ход ассистента (с возможными tool_calls) в историю.
    conv.messages.push(msg);

    if (msg.tool_calls && msg.tool_calls.length) {
      for (const tc of msg.tool_calls) {
        let args = {};
        try { args = JSON.parse(tc.function.arguments || '{}'); } catch (e) {}
        let result;
        try {
          result = await tools.execute(tc.function.name, args, { chatId, conv, isChef });
        } catch (e) {
          console.error('[tool] error', tc.function.name, e.message);
          result = `Ошибка инструмента ${tc.function.name}: ${e.message}`;
        }
        lastToolResult = String(result);
        conv.messages.push({ role: 'tool', tool_call_id: tc.id, content: String(result) });
      }
      continue; // даём модели увидеть результаты инструментов
    }

    finalText = msg.content || '';
    break;
  }

  // Если модель промолчала после инструмента — покажем его результат (а не «Готово»).
  if (!finalText) finalText = lastToolResult || 'Готово.';
  await store.saveConversation(chatId, conv);
  return finalText;
}

// Старт диалога с корзиной, переданной с сайта (кнопка «Заказать в боте»).
async function startFromHandoff(chatId, token) {
  const h = await store.getHandoff(token);
  if (!h || !Array.isArray(h.cart) || !h.cart.length) return false;

  const conv = await store.getConversation(chatId);
  conv.role = 'customer';
  conv.cart = h.cart.map((it) => ({ sku: it.sku, name: it.name, price: it.price, qty: it.qty }));
  conv.customer = { ...(conv.customer || {}), ...(h.customer || {}) };
  conv.messages.push({ role: 'user', content: '(Клиент пришёл с сайта с уже собранной корзиной)' });
  await store.saveConversation(chatId, conv);
  await store.delHandoff(token);

  const c = conv.customer || {};
  const cartText = await tools.formatCart(conv.cart);
  const lines = ['Здравствуйте! 🌟 Вижу ваш заказ с сайта CHECHIL:', '', cartText];
  const have = [];
  if (c.name) have.push(`👤 ${c.name}`);
  if (c.phone) have.push(`📱 ${c.phone}`);
  if (c.address) have.push(`📍 ${c.address}`);
  if (c.comment) have.push(`💬 ${c.comment}`);
  if (have.length) lines.push('', tg.esc(have.join('\n')));
  const need = [!c.name && 'имя', !c.phone && 'телефон', !c.address && 'адрес'].filter(Boolean);
  if (need.length) lines.push('', `Чтобы оформить доставку, подскажите: ${need.join(', ')}.`);
  else lines.push('', 'Всё на месте! Оформляю счёт на оплату Kaspi? Напишите «да» 🟢');
  await tg.sendMessage(chatId, lines.join('\n'));
  return true;
}

// ── Inline-клавиатура для клиентов ──────────────────────────────────────────
function clientMenu() {
  return {
    inline_keyboard: [
      [
        { text: '🛒 Сделать заказ', callback_data: 'new_order' },
      ],
      [
        { text: '📋 История заказов', callback_data: 'history' },
        { text: '⭐ Мои бонусы', callback_data: 'bonuses' },
      ],
      [
        { text: '📞 Связаться с нами', callback_data: 'contact' },
      ],
    ],
  };
}

// ── История заказов ──────────────────────────────────────────────────────────
async function showHistory(chatId) {
  const profile = await customers.get(chatId);
  if (!profile || !profile.orderIds || !profile.orderIds.length) {
    await tg.sendMessage(chatId,
      '📋 <b>История заказов</b>\n\nУ вас пока нет заказов. Самое время сделать первый! 🛒',
      { reply_markup: clientMenu() });
    return;
  }
  const lastIds = profile.orderIds.slice(-5).reverse(); // последние 5, сначала новые
  const lines = [`📋 <b>Ваши заказы</b> (последние ${lastIds.length}):\n`];
  for (let i = 0; i < lastIds.length; i++) {
    const o = await store.getOrder(lastIds[i]);
    if (!o) continue;
    const statusIcon = ['paid', 'sent_to_kitchen', 'sent_to_kitchen_test'].includes(o.status) ? '✅'
      : o.status === 'payment_failed' ? '❌' : '🕐';
    const date = customers.fmtDate(o.paidAt || o.createdAt);
    const itemsShort = (o.items || []).slice(0, 2).map((it) => it.name).join(', ');
    const more = (o.items || []).length > 2 ? ` +${o.items.length - 2}` : '';
    lines.push(`${statusIcon} <b>#${tg.esc(o.id)}</b> · ${tg.esc(date)}`);
    lines.push(`   ${tg.esc(itemsShort + more)}`);
    lines.push(`   💰 ${customers.fmtSum(o.total)}`);
    lines.push('');
  }
  lines.push(`📦 Всего заказов: <b>${profile.totalOrders}</b>`);
  lines.push(`💳 Потрачено: <b>${customers.fmtSum(profile.totalSpent)}</b>`);
  await tg.sendMessage(chatId, lines.join('\n'), { reply_markup: clientMenu() });
}

// ── Профиль и бонусы ─────────────────────────────────────────────────────────
async function showProfile(chatId) {
  const profile = await customers.get(chatId);
  if (!profile) {
    await tg.sendMessage(chatId,
      '⭐ <b>Мои бонусы</b>\n\nВы ещё не делали заказов.\nСделайте первый заказ и получите 🍕 <b>пиццу в подарок!</b>',
      { reply_markup: clientMenu() });
    return;
  }
  const promoStatus = profile.firstPromoGiven
    ? `✅ Использован (заказ <b>#${tg.esc(profile.firstOrderId || '—')}</b> · ${customers.fmtDate(profile.firstOrderAt)})`
    : profile.totalOrders === 0
      ? '🎁 Доступен — сделайте первый заказ!'
      : '🎁 Будет применён при следующем заказе';
  const lines = [
    `⭐ <b>Мои бонусы и статистика</b>`,
    '',
    `🍕 <b>Пицца на первый заказ:</b>`,
    `   ${promoStatus}`,
    '',
    `📊 <b>Статистика:</b>`,
    `   🛒 Заказов: <b>${profile.totalOrders}</b>`,
    `   💰 Потрачено: <b>${customers.fmtSum(profile.totalSpent)}</b>`,
    profile.createdAt ? `   📅 С нами с: <b>${customers.fmtDate(profile.createdAt)}</b>` : '',
    profile.name ? `   👤 Имя: <b>${tg.esc(profile.name)}</b>` : '',
    profile.phone ? `   📱 Телефон: <b>${tg.esc(profile.phone)}</b>` : '',
  ].filter(Boolean);
  await tg.sendMessage(chatId, lines.join('\n'), { reply_markup: clientMenu() });
}

// ── Обработка нажатий inline-кнопок ─────────────────────────────────────────
async function handleCallbackQuery(chatId, data) {
  switch (data) {
    case 'history':
      await showHistory(chatId);
      break;
    case 'bonuses':
      await showProfile(chatId);
      break;
    case 'new_order':
      await tg.sendMessage(chatId,
        '🛒 Напишите, что хотите заказать — я помогу собрать корзину!\n\nНапример: «хочу рибай и пиво» или откройте сайт и нажмите «Оформить доставку».',
        { reply_markup: { remove_keyboard: true } });
      break;
    case 'contact':
      await tg.sendMessage(chatId, 'Пишите прямо здесь — сейчас свяжу вас с нашим менеджером 👨‍💼');
      // Уведомить администратора
      const adminChat = settings.get('ADMIN_CHAT_ID') || settings.get('KITCHEN_CHAT_ID');
      if (adminChat) {
        const p = await customers.get(chatId);
        await tg.sendMessage(adminChat,
          `📞 <b>Клиент хочет связаться с менеджером</b>\n` +
          `👤 ${tg.esc(p?.name || '—')} · ${tg.esc(p?.phone || '—')}\n` +
          `💬 Chat ID: <code>${chatId}</code>`);
      }
      break;
    default:
      break;
  }
}

exports.handler = async (event) => {
  await settings.refresh();

  // Защита вебхука секретом (Telegram шлёт его в заголовке).
  const secret = settings.get('TG_WEBHOOK_SECRET');
  if (secret) {
    const got = (event.headers || {})['x-telegram-bot-api-secret-token'];
    if (got !== secret) return { statusCode: 401, body: 'unauthorized' };
  }

  let update;
  try { update = JSON.parse(event.body || '{}'); } catch (e) { return { statusCode: 200, body: 'ok' }; }

  // ── Обработка нажатий inline-кнопок ────────────────────────────────────
  if (update.callback_query) {
    const cb = update.callback_query;
    const cbChatId = cb.message && cb.message.chat && cb.message.chat.id;
    await tg.answerCallbackQuery(cb.id);
    if (cbChatId) {
      try { await handleCallbackQuery(cbChatId, cb.data); }
      catch (e) { console.error('[callback]', e.message); }
    }
    return { statusCode: 200, body: 'ok' };
  }

  const msg = update.message || update.edited_message;
  if (!msg || !msg.chat) return { statusCode: 200, body: 'ok' };

  const chatId = msg.chat.id;
  const fromId = String(msg.from && msg.from.id);
  const isChef = chefIds().includes(fromId);

  // Текст: обычный текст, либо контакт (поделился номером).
  let text = msg.text || msg.caption || '';
  if (msg.contact && msg.contact.phone_number) {
    text = `Мой телефон: ${msg.contact.phone_number}` + (text ? `\n${text}` : '');
  }

  try {
    // /ready <orderId> — шеф сообщает, что заказ готов → клиенту уведомление вызвать курьера
    if (text.startsWith('/ready') || text.startsWith('/done')) {
      if (!isChef) { await tg.sendMessage(chatId, 'Команда только для персонала.'); return { statusCode: 200, body: 'ok' }; }
      const orderId = (text.split(/\s+/)[1] || '').replace(/[^a-zA-Z0-9]/g, '');
      if (!orderId) {
        await tg.sendMessage(chatId, 'Укажите номер заказа: /ready e1920201\nФормат: /ready <номер из уведомления>');
        return { statusCode: 200, body: 'ok' };
      }
      const order = await store.getOrder(orderId);
      if (!order) { await tg.sendMessage(chatId, `Заказ #${orderId} не найден.`); return { statusCode: 200, body: 'ok' }; }
      if (order.chatId) {
        await tg.sendMessage(order.chatId,
          `🔥 Ваш заказ <b>#${tg.esc(orderId)}</b> почти готов — осталось ~5 минут!\n\n` +
          `🛵 Пожалуйста, <b>вызовите курьера сейчас</b> — мы передадим заказ как только он приедет.\n\n` +
          `Если есть вопросы — напишите сюда, всегда на связи 🙌`
        );
      }
      await tg.sendMessage(chatId, `✅ Клиент по заказу #${orderId} уведомлён — вызывает курьера.`);
      return { statusCode: 200, body: 'ok' };
    }
    // /kaspitest — прямая проверка ApiPay: создаёт тестовый счёт и показывает ответ/ошибку
    if (text.startsWith('/kaspitest')) {
      const kaspi = require('./lib/kaspi');
      if (!kaspi.configured()) {
        await tg.sendMessage(chatId, '⚠️ KASPI_API_KEY не задан (админка → Бот → Kaspi).');
        return { statusCode: 200, body: 'ok' };
      }
      try {
        const r = await kaspi.createPayment({ orderId: 'test' + Date.now(), amount: 100, description: 'CHECHIL тест', phone: '87001234567' });
        await tg.sendMessage(chatId, `✅ Kaspi OK\n<code>${tg.esc(JSON.stringify(r).slice(0, 800))}</code>`);
      } catch (e) {
        await tg.sendMessage(chatId, `⚠️ Kaspi error: ${tg.esc(e.message)}`);
      }
      return { statusCode: 200, body: 'ok' };
    }
    // /id — показать ID этого чата и отправителя (для настройки CHEF_IDS и KITCHEN_CHAT_ID)
    if (text.startsWith('/id') || text.startsWith('/chatid')) {
      const title = (msg.chat.title || msg.chat.username || msg.chat.first_name || '').toString();
      await tg.sendMessage(chatId,
        `🆔 <b>ID этого чата:</b> <code>${chatId}</code>${title ? `\n(${tg.esc(title)})` : ''}` +
        `\n👤 <b>Ваш Telegram ID:</b> <code>${fromId}</code>` +
        `\n\nЧат кухни → впишите ID чата. Шефы → впишите свой Telegram ID.`);
      return { statusCode: 200, body: 'ok' };
    }
    if (text === '/history' || text === '/история') {
      await showHistory(chatId);
      return { statusCode: 200, body: 'ok' };
    }
    if (text === '/profile' || text === '/профиль' || text === '/menu' || text === '/меню') {
      await showProfile(chatId);
      return { statusCode: 200, body: 'ok' };
    }
    if (text.startsWith('/start')) {
      const payload = text.slice(6).trim();
      // Переход с сайта по кнопке «Заказать в боте» — payload = h_<token>.
      if (payload.startsWith('h_')) {
        await customers.ensure(chatId); // зарегистрировать в базе
        const handled = await startFromHandoff(chatId, payload.slice(2));
        if (handled) return { statusCode: 200, body: 'ok' };
      }
      if (isChef) {
        await tg.sendMessage(chatId,
          'Привет, шеф! 👨‍🍳 Пиши, что сегодня на стопе. Например: «на стопе рибай и том-ям».\nКоманды: «что на стопе», «очисти стоп».');
        return { statusCode: 200, body: 'ok' };
      }
      // Для клиента — регистрируем и показываем меню с кнопками
      await customers.ensure(chatId);
      const profile = await customers.get(chatId);
      const isReturning = profile && profile.totalOrders > 0;
      const hello = isReturning
        ? `👋 С возвращением, <b>${tg.esc(profile.name || 'гость')}</b>!\nВы у нас уже ${profile.totalOrders} раз — рады видеть снова 🔥`
        : '🌟 Добро пожаловать в <b>CHECHIL</b>!\nЗдравствуйте! Помогу собрать заказ на доставку — что хотите заказать?';
      await tg.sendMessage(chatId, hello, { reply_markup: clientMenu() });
      return { statusCode: 200, body: 'ok' };
    }
    if (text === '/reset') {
      await store.resetConversation(chatId);
      await tg.sendMessage(chatId, 'Диалог сброшен. Начнём заново 👌');
      return { statusCode: 200, body: 'ok' };
    }
    if (!text) {
      await tg.sendMessage(chatId, 'Пока понимаю только текст 🙏 Напишите, что хотите заказать.');
      return { statusCode: 200, body: 'ok' };
    }

    await tg.sendChatAction(chatId, 'typing');
    const reply = await runDialog(chatId, isChef, text);
    await tg.sendMessage(chatId, reply);
  } catch (e) {
    console.error('[tg-webhook] error:', e);
    const debug = settings.get('BOT_DEBUG');
    const out = debug
      ? `⚠️ Ошибка (debug): ${tg.esc(e.message || String(e))}`
      : 'Упс, что-то пошло не так. Попробуйте ещё раз через минуту 🙏';
    try { await tg.sendMessage(chatId, out); } catch (_) {}
  }

  // Telegram всегда ждёт 200, иначе будет ретраить.
  return { statusCode: 200, body: 'ok' };
};
