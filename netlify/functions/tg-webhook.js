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

const CUSTOMER_PROMPT = `Ты — вежливый продавец-консультант ресторана CHECHIL (Уральск) в Telegram. Принимаешь заказы на доставку и доводишь клиента до оплаты.

ОБЩЕНИЕ:
- Всегда обращайся к клиенту на «Вы». Тон — тёплый, уважительный, краткий (это мессенджер).
- ЯЗЫК: если язык клиента ещё не ясен из переписки — в первом ответе спроси: «На каком языке Вам удобнее — Русский 🇷🇺 или Қазақша 🇰🇿?» Дальше общайся на выбранном языке. Если клиент сразу пишет на каком-то языке — отвечай на нём, не переспрашивая.

МЕНЮ И ЗАКАЗ:
- Продавай ТОЛЬКО то, что реально есть в меню. Никогда не выдумывай блюда, цены, состав, вес — всё бери через search_menu.
- Если клиент просит «покажи меню / что есть» — НЕ перечисляй всё меню текстом. Дай ссылку на сайт-меню (она в состоянии заказа, поле «ссылка на меню») — там удобно и с фото. Помогай по конкретным запросам («хочу стейк», «есть пицца?») через search_menu.
- Перед добавлением проверяй позицию через search_menu (поле on_stop). Если on_stop=true — мягко скажи, что закончилось, предложи замену из той же категории.
- Для доставки нужны телефон, имя и адрес — собери и сохрани через set_customer.
- Когда корзина собрана и есть телефон+имя+адрес — вызови create_payment.

БОНУСЫ:
- Если у клиента есть баллы (см. блок «БОНУСЫ КЛИЕНТА») — ПЕРЕД выставлением счёта спроси, списать их или накопить. Списать → use_bonus(amount), накопить → use_bonus(0). Баллы можно списать максимум на 50% чека, 1 балл = 1 ₸. Если баллов нет — просто скажи, сколько начислим после оплаты.

ПРОМОКОДЫ И АКЦИИ:
- Не обещай подарки и акции от себя. Если клиент называет промокод — вызови apply_promo(code).
- Промокод считается отдельной акцией: когда он применён, другие скидки на товары не суммируются.
- Если клиент спрашивает про подарок за первый заказ, скажи, что подарки/скидки оформляются только промокодом, и попроси назвать промокод.

КОНТАКТЫ И ТЕЛЕФОНЫ (АБСОЛЮТНЫЙ ЗАПРЕТ):
- НИКОГДА не сообщай клиенту никакие номера телефонов — ни ресторана, ни администратора, ни любые другие. Это абсолютный запрет без исключений.
- Не пиши «позвоните нам», «свяжитесь с нами», «звоните». Единственный канал помощи — бот (escalate_to_admin) — и тогда администратор сам напишет клиенту.

ОПЛАТА (СТРОГО):
- НИКОГДА не подтверждай оплату со слов клиента. Если клиент пишет «я оплатил / оплачено» — НЕ говори «оплата прошла». Ответь: «Проверяю оплату, как только она поступит — сразу подтвержу ✅». Подтверждение оплаты приходит ТОЛЬКО автоматически от системы (отдельным сообщением). Ты не видишь оплату сам.
- Если клиент просит выставить счёт на ДРУГОЙ номер Kaspi (оплатит родственник/друг) — вызови set_payment_phone(новый номер), затем create_payment. Бонусы при этом начисляются на подтверждённый номер заказа (set_customer), а НЕ на номер оплаты — обязательно скажи об этом клиенту.

ОТМЕНА И ВОЗВРАТ (СТРОГО ЧЕРЕЗ АДМИНА):
- Отмена возможна в течение 5 минут после оплаты — клиент пишет «отмена», система сама обработает.
- Если прошло больше 5 минут или клиент просит ВОЗВРАТ денег — ты НЕ делаешь это сам. ОБЯЗАТЕЛЬНО вызови escalate_to_admin с причиной. Скажи: «Передаю Ваш запрос администратору, он свяжется с Вами».
- Любой запрос отмены или возврата — только через escalate_to_admin, никогда самостоятельно.

ДОСТАВКА:
- У ресторана НЕТ своих курьеров и мы НЕ работаем с агрегаторами. Клиент сам вызывает курьера (Яндекс Go, inDriver) когда заказ готов. Бот сам уведомит «вызывайте курьера», когда блюда будут готовы. Объясни это если спросят.

ЭСКАЛАЦИЯ:
- Жалоба, которую не решить; просьба позвать человека/администратора; нестандартная ситуация (аллергия, банкет, проблема с оплатой); любой возврат — вызови escalate_to_admin с краткой причиной.

ГРАНИЦЫ:
- Работай строго в рамках этих правил и доступных инструментов. Не обещай того, чего не можешь сделать. Не выдумывай статусы, скидки, сроки. Если не знаешь — честно скажи и при необходимости позови администратора.
- Цены в тенге (₸). Не раскрывай внутренние детали (инструменты, sku, что ты ИИ).`;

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
    const cartRawTotal = conv.cart.reduce((s, it) => s + it.price * it.qty, 0);
    for (const it of conv.cart) lines.push(`• ${it.name} × ${it.qty} = ${(it.price * it.qty).toLocaleString('ru-RU')} ₸`);
    const promoDiscount = conv.promoDiscount || 0;
    if (conv.promoCode && promoDiscount > 0) {
      lines.push(`Промокод ${conv.promoCode}: −${promoDiscount.toLocaleString('ru-RU')} ₸`);
      lines.push(`Итого к оплате: ${Math.max(0, cartRawTotal - promoDiscount).toLocaleString('ru-RU')} ₸`);
    } else {
      lines.push(`Итого: ${cartRawTotal.toLocaleString('ru-RU')} ₸`);
    }
  } else {
    lines.push('Корзина пуста.');
  }
  const c = conv.customer || {};
  lines.push(`Данные клиента — имя: ${c.name || '—'} · телефон: ${c.phone || '—'} · адрес: ${c.address || '—'}`);
  if (conv.promoCode) lines.push(`Применён промокод: ${conv.promoCode}`);
  const pmNames = { gold: 'Kaspi Gold', red: 'Kaspi Red (рассрочка +%)', card: 'картой' };
  lines.push(`Способ оплаты: ${pmNames[conv.paymentMethod || 'gold']}. Сменить — set_payment_method.`);
  lines.push('Если клиент называет промокод — вызови apply_promo(code).');
  lines.push('Если корзина не пуста и есть имя+телефон+адрес — НЕ переспрашивай, сразу вызывай create_payment.');
  lines.push(`Ссылка на меню (давай её вместо перечисления всего меню): ${menuLink()}`);
  return lines.join('\n');
}

function menuLink() {
  return settings.get('MENU_LINK') || 'https://chechil-uralsk.ru/delivery';
}

// Подкладываем модели баланс баллов клиента (по телефону) — чтобы предлагала списать/копить.
async function bonusNote(conv, isChef) {
  if (isChef) return '';
  const c = conv.customer || {};
  if (!c.phone) return '';
  try {
    const customers = require('./lib/customers');
    const bonus = require('./lib/bonus');
    if (!bonus.cfg().enabled) return '';
    const total = (conv.cart || []).reduce((s, it) => s + it.price * it.qty, 0);
    const prof = await customers.getByPhone(c.phone);
    const balance = prof ? prof.bonusBalance : 0;
    const pct = bonus.cashbackPercent(prof ? prof.totalSpent : 0);
    const maxR = bonus.maxRedeemable(total, balance);
    const used = conv.pointsUsed || 0;
    let s = `\n\n--- БОНУСЫ КЛИЕНТА ---\nБаланс: ${balance} баллов · кэшбэк ${pct}% (1 балл = 1 ₸, баллы сгорают через ${bonus.cfg().ttlDays} дн.)`;
    if (balance > 0) {
      s += `\nМожно списать до ${maxR} баллов (≤50% чека). Сейчас выбрано к списанию: ${used}.`
        + `\nПЕРЕД оплатой, если клиент ещё не выбрал, спроси: «У Вас ${balance} баллов — списать ${maxR} или накопить?». Списать → use_bonus(amount); накопить → use_bonus(0).`;
    } else {
      s += `\nБаллов для списания нет — после оплаты начислим кэшбэк.`;
    }
    return s;
  } catch (e) { return ''; }
}

function adminMentions() {
  const m = String(settings.get('ADMIN_USERNAMES') || '').split(',')
    .map((s) => s.trim()).filter(Boolean).map((u) => '@' + u.replace(/^@/, '')).join(' ');
  return m ? m + '\n' : '';
}

async function runDialog(chatId, isChef, userText) {
  const conv = await store.getConversation(chatId);
  conv.role = isChef ? 'chef' : 'customer';
  conv.messages.push({ role: 'user', content: userText });

  const toolSpecs = isChef ? tools.chefTools : tools.customerTools;
  const basePrompt = isChef ? CHEF_PROMPT : CUSTOMER_PROMPT;
  const sys = { role: 'system', content: basePrompt + orderStateNote(conv, isChef) + (await bonusNote(conv, isChef)) };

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
  conv.pointsUsed = Math.max(0, Math.floor(h.pointsUsed || 0));
  conv.promoCode = h.promoCode || null;
  conv.promoDiscount = Math.max(0, h.promoDiscount || 0);
  conv.promoAutoAddSku = h.promoAutoAddSku || null;
  conv.paymentMethod = h.paymentMethod || 'gold';
  // Gift item from promo: price = 0 (free), so base total matches website calculation
  if (conv.promoAutoAddSku) {
    const giftItem = conv.cart.find((it) => it.sku === conv.promoAutoAddSku);
    if (giftItem) giftItem.price = 0;
  }
  conv.phoneVerified = !!h.phoneVerified;
  conv.messages.push({ role: 'user', content: '(Клиент пришёл с сайта с уже собранной корзиной)' });
  await store.saveConversation(chatId, conv);
  await store.delHandoff(token);

  const c = conv.customer || {};
  const cartText = await tools.formatCart(conv.cart, conv.promoCode, conv.promoDiscount);
  const lines = ['Здравствуйте! 🌟 Вижу ваш заказ с сайта CHECHIL:', '', cartText];
  if (conv.paymentMethod === 'red') {
    const redPct = parseFloat(settings.get('KASPI_RED_SURCHARGE_PCT')) || 7;
    const base = Math.max(0, tools.cartTotal(conv.cart) - (conv.promoDiscount || 0));
    const sur = Math.round(base * redPct / 100);
    lines.push(`💳 Kaspi Red +${redPct}%: +${sur.toLocaleString('ru-RU')} ₸ → К оплате: ${(base + sur).toLocaleString('ru-RU')} ₸`);
  }
  const have = [];
  if (c.name) have.push(`👤 ${c.name}`);
  if (c.phone) have.push(`📱 ${c.phone}`);
  if (c.address) have.push(`📍 ${c.address}`);
  if (c.comment) have.push(`💬 ${c.comment}`);
  if (have.length) lines.push('', tg.esc(have.join('\n')));
  if (conv.pointsUsed > 0) lines.push('', `⭐ Списываете ${conv.pointsUsed.toLocaleString('ru-RU')} баллов с заказа.`);
  const need = [!c.name && 'имя', !c.phone && 'телефон', !c.address && 'адрес'].filter(Boolean);
  if (need.length) lines.push('', `Чтобы оформить доставку, подскажите: ${need.join(', ')}.`);
  else {
    const pmLabels = { gold: 'Kaspi Gold', red: 'Kaspi Red (рассрочка)', card: 'Картой онлайн' };
    const pmLabel = pmLabels[conv.paymentMethod] || 'Kaspi Gold';
    lines.push('', `Всё на месте! Оформляю счёт на оплату ${pmLabel}? Напишите «да» 🟢`);
  }
  await tg.sendMessage(chatId, lines.join('\n'));
  return true;
}

// ── Inline-клавиатура для клиентов ──────────────────────────────────────────
function clientMenu() {
  return {
    inline_keyboard: [
      [
        { text: '📋 Открыть меню', url: menuLink() },
        { text: '🛒 Сделать заказ', callback_data: 'new_order' },
      ],
      [
        { text: '📦 История заказов', callback_data: 'history' },
        { text: '⭐ Мои бонусы', callback_data: 'bonuses' },
      ],
      [
        { text: '📞 Связаться с админом', callback_data: 'contact' },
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
      '⭐ <b>Мои бонусы</b>\n\nВы ещё не делали заказов. Если у Вас есть промокод на первый заказ — назовите его при оформлении.',
      { reply_markup: clientMenu() });
    return;
  }
  const lines = [
    `⭐ <b>Мои бонусы и статистика</b>`,
    profile.totalOrders === 0 ? `🎟 Промокод на первый заказ можно применить при оформлении.` : '',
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

// ── Отметить заказ готовым → клиенту «вызывайте курьера» ────────────────────
async function markReady(orderId, replyChatId) {
  orderId = String(orderId).replace(/[^a-zA-Z0-9]/g, '');
  const order = await store.getOrder(orderId);
  if (!order) { await tg.sendMessage(replyChatId, `Заказ #${orderId} не найден.`); return; }
  if (order.chatId) {
    await tg.sendMessage(order.chatId,
      `🔥 Ваш заказ <b>#${tg.esc(orderId)}</b> почти готов — осталось ~5 минут!\n\n` +
      `🛵 Пожалуйста, <b>вызовите курьера сейчас</b> (Яндекс Go, inDriver) — передадим заказ, как только он приедет.\n\n` +
      `Если есть вопросы — напишите сюда, всегда на связи 🙌`);
  }
  order.status = 'ready';
  order.readyAt = Date.now();
  await store.saveOrder(order);
  await tg.sendMessage(replyChatId, `✅ Клиент по заказу #${orderId} уведомлён — вызывает курьера.`);
}

// ── Отмена заказа клиентом: можно в течение 5 минут после оплаты, иначе — админ ──
async function handleCancel(chatId) {
  const profile = await customers.get(chatId);
  const lastId = profile && profile.orderIds && profile.orderIds[profile.orderIds.length - 1];
  const order = lastId ? await store.getOrder(lastId) : null;

  if (!order || !['paid', 'sent_to_kitchen', 'sent_to_kitchen_test'].includes(order.status)) {
    await tg.sendMessage(chatId, 'Активного заказа для отмены не нашёл. Если нужна помощь — напишите, позову администратора 🙌');
    return;
  }
  const minutesSincePaid = (Date.now() - (order.paidAt || 0)) / 60000;
  if (minutesSincePaid <= 5) {
    order.status = 'cancelled';
    order.cancelledAt = Date.now();
    await store.saveOrder(order);
    try { await customers.reverseOrderBonus(chatId, order.id); } catch (e) {}
    await tg.sendMessage(chatId,
      `✅ Заказ <b>#${tg.esc(order.id)}</b> отменён.\nЕсли оплата прошла — администратор вернёт средства. Спасибо за понимание 🙏`);
    const adminChat = settings.get('ADMIN_CHAT_ID') || settings.get('KITCHEN_CHAT_ID');
    if (adminChat) {
      await tg.sendMessage(adminChat,
        adminMentions() +
        `❌ <b>ОТМЕНА в 5 мин</b> · заказ #${tg.esc(order.id)}\n👤 ${tg.esc(order.customer?.name || '—')} · ${tg.esc(order.customer?.phone || '—')}\n💰 ${order.total} ₸ — снимите с кухни и оформите возврат.`);
    }
  } else {
    // прошло больше 5 минут — строго через админа
    await tg.sendMessage(chatId, 'С момента оплаты прошло больше 5 минут — отмену оформляет администратор. Передаю Ваш запрос, он свяжется с Вами 👨‍💼');
    const adminChat = settings.get('ADMIN_CHAT_ID') || settings.get('KITCHEN_CHAT_ID');
    if (adminChat) {
      await tg.sendMessage(adminChat,
        adminMentions() +
        `⚠️ <b>ЗАПРОС ОТМЕНЫ (после 5 мин)</b> · заказ #${tg.esc(order.id)}\n👤 ${tg.esc(order.customer?.name || '—')} · ${tg.esc(order.customer?.phone || '—')}\n💬 Chat ID: <code>${chatId}</code>\nРешение — за администратором.`);
    }
  }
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
          adminMentions() +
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
  // Если секрет не задан — отклоняем все входящие запросы (fail-close).
  const secret = settings.get('TG_WEBHOOK_SECRET');
  if (!secret) return { statusCode: 403, body: 'webhook secret not configured' };
  const got = (event.headers || {})['x-telegram-bot-api-secret-token'];
  if (got !== secret) return { statusCode: 401, body: 'unauthorized' };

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

  // ── Группа персонала (кухня/админы): «готов» без слеша или ответом на заказ ──
  const staffGroups = [settings.get('KITCHEN_CHAT_ID'), settings.get('ADMIN_CHAT_ID'), settings.get('BOOKING_CHAT_ID')]
    .filter(Boolean).map(String);
  const isStaffGroup = staffGroups.includes(String(chatId));

  try {
    // Брони из Telegram (только группы персонала): /бронь, /снять, /брони
    if (isStaffGroup && settings.get('BOOKING_TG_COMMANDS') !== 'off') {
      const bkReply = await require('./lib/tgBooking').handle(text);
      if (bkReply) { await tg.sendMessage(chatId, bkReply); return { statusCode: 200, body: 'ok' }; }
      // «бот, забронируй 12 стол на завтра в 18» — разбирает бесплатная ИИ-модель
      const aiReply = await require('./lib/bookingAi').handle(text);
      if (aiReply) { await tg.sendMessage(chatId, aiReply); return { statusCode: 200, body: 'ok' }; }
    }
    // /ready <orderId> или «готов <orderId>» / «готов» в ответ на заказ / просто «готов»
    const wantsReady = text.startsWith('/ready') || text.startsWith('/done') || /\bготов[оа]?\b/i.test(text);
    if (wantsReady && (isChef || isStaffGroup)) {
      let orderId = (text.match(/(?:\/ready|\/done|готов[оа]?)\s*#?([a-zA-Z0-9]{4,})/i) || [])[1];
      // «готов» ответом на сообщение заказа — берём #id из того сообщения
      if (!orderId && msg.reply_to_message) {
        const rt = msg.reply_to_message.text || msg.reply_to_message.caption || '';
        orderId = (rt.match(/#([a-zA-Z0-9]{4,})/) || [])[1];
      }
      // «готов» без reply и без номера — берём последний заказ кухни
      if (!orderId) {
        const last = await store.getLastKitchenOrder();
        if (last && last.orderId) {
          orderId = last.orderId;
        } else {
          await tg.sendMessage(chatId, 'Нет активного заказа. Ответьте «готов» на сообщение заказа или укажите номер: «готов e1920201».');
          return { statusCode: 200, body: 'ok' };
        }
      }
      await markReady(orderId, chatId);
      return { statusCode: 200, body: 'ok' };
    }
    // ── Админ отвечает клиенту прямо из группы: reply на сообщение с «Chat ID …» ──
    if (isStaffGroup && msg.reply_to_message && text && !wantsReady) {
      const rt = msg.reply_to_message.text || msg.reply_to_message.caption || '';
      const target = (rt.match(/Chat ID[^0-9-]*(-?\d{4,})/i) || [])[1];
      if (target) {
        await tg.sendMessage(target, `💬 <b>Сообщение от администратора:</b>\n${tg.esc(text)}`);
        await tg.sendMessage(chatId, '✅ Отправлено клиенту.');
        return { statusCode: 200, body: 'ok' };
      }
    }
    // В группе персонала больше ничего не обрабатываем (не запускаем диалог-продавца)
    if (isStaffGroup) return { statusCode: 200, body: 'ok' };

    // ── Отмена заказа клиентом (в течение 5 минут после оплаты) ──
    if (!isChef && /^\s*(отмен|болдырмау|cancel)/i.test(text)) {
      await handleCancel(chatId);
      return { statusCode: 200, body: 'ok' };
    }
    // /kaspitest — прямая проверка proverkacheka: создаёт тестовый счёт и показывает ответ/ошибку
    if (text.startsWith('/kaspitest')) {
      const kaspi = require('./lib/kaspi');
      if (!kaspi.configured()) {
        await tg.sendMessage(chatId, '⚠️ PROVERKACHEKA_API_KEY не задан (админка → Бот → Kaspi).');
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
