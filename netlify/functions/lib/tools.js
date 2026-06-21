// Инструменты (function-calling) для LLM: отдельные наборы для клиента и для шефа.
const crypto = require('crypto');
const menu = require('./menu');
const store = require('./store');
const kaspi = require('./kaspi');
const settings = require('./settings');

// ---------- Спецификации инструментов (OpenAI tool format) ----------

const customerTools = [
  {
    type: 'function',
    function: {
      name: 'search_menu',
      description: 'Найти блюда/напитки в меню по названию или категории. Используй перед добавлением в корзину, чтобы получить точный sku и узнать, не на стопе ли позиция.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string', description: 'Что искать, напр. "рибай", "пиво", "паста"' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_categories',
      description: 'Получить список категорий меню (кухня и бар).',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'add_to_cart',
      description: 'Добавить позицию в корзину по sku (из search_menu). Нельзя добавлять позиции, которые на стопе.',
      parameters: {
        type: 'object',
        properties: {
          sku: { type: 'string', description: 'sku позиции, напр. "k:12"' },
          qty: { type: 'integer', description: 'Количество', minimum: 1 },
        },
        required: ['sku', 'qty'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'remove_from_cart',
      description: 'Убрать позицию из корзины по sku.',
      parameters: { type: 'object', properties: { sku: { type: 'string' } }, required: ['sku'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'view_cart',
      description: 'Показать текущую корзину и сумму.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_customer',
      description: 'Сохранить контактные данные клиента для доставки. Вызывай по мере получения данных.',
      parameters: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          phone: { type: 'string' },
          address: { type: 'string' },
          comment: { type: 'string' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'escalate_to_admin',
      description: 'Передать разговор администратору-человеку. Используй ТОЛЬКО когда: клиент явно недоволен и проблему нельзя решить; ситуация нестандартная (аллергия, особый запрос); клиент прямо просит позвать администратора или человека; проблема с оплатой которую ты не можешь решить.',
      parameters: {
        type: 'object',
        properties: { reason: { type: 'string', description: 'Краткая причина передачи (для администратора)' } },
        required: ['reason'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_payment_method',
      description: 'Выбрать способ оплаты по просьбе клиента: gold (Kaspi Gold), red (Kaspi Red, рассрочка +%), card (картой Visa/MC через Halyk ePay).',
      parameters: {
        type: 'object',
        properties: { method: { type: 'string', enum: ['gold', 'red', 'card'] } },
        required: ['method'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'set_payment_phone',
      description: 'Выставить счёт Kaspi на ДРУГОЙ номер телефона (по просьбе клиента — оплатит родственник/друг). Бонусы при этом всё равно начислятся на номер из заказа (set_customer), НЕ на этот. Передай пустую строку, чтобы вернуть оплату на номер заказа.',
      parameters: {
        type: 'object',
        properties: { phone: { type: 'string', description: 'Номер для оплаты Kaspi, например +7 707 ...' } },
        required: ['phone'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'apply_promo',
      description: 'Применить промокод к заказу. Вызывай когда клиент называет промокод. Вернёт скидку или причину отказа.',
      parameters: {
        type: 'object',
        properties: { code: { type: 'string', description: 'Промокод от клиента' } },
        required: ['code'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'use_bonus',
      description: 'Списать бонусные баллы клиента в счёт заказа или отменить списание. amount = сколько баллов списать; 0 = накопить (не списывать); без amount = списать максимум. Доступно только если у клиента есть баланс баллов.',
      parameters: {
        type: 'object',
        properties: { amount: { type: 'integer', description: 'Сколько баллов списать. 0 — накопить.' } },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_payment',
      description: 'Выставить счёт на оплату Kaspi. Вызывай ТОЛЬКО когда корзина не пуста и есть имя, телефон и адрес доставки. Вернёт ссылку/QR для оплаты.',
      parameters: { type: 'object', properties: {} },
    },
  },
];

const chefTools = [
  {
    type: 'function',
    function: {
      name: 'add_stop',
      description: 'Поставить позицию на стоп (закончилась). Можно по названию — найдём в меню.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Название блюда, напр. "рибай"' },
          note: { type: 'string', description: 'Заметка, напр. "до вечера"' },
        },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'remove_stop',
      description: 'Снять позицию со стопа (снова доступна).',
      parameters: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_stops',
      description: 'Показать текущий стоп-лист.',
      parameters: { type: 'object', properties: {} },
    },
  },
  {
    type: 'function',
    function: {
      name: 'clear_all_stops',
      description: 'Очистить весь стоп-лист (начало новой смены — всё снова доступно).',
      parameters: { type: 'object', properties: {} },
    },
  },
];

// ---------- Утилиты ----------

function today() {
  return new Date().toISOString().slice(0, 10);
}

function cartTotal(cart) {
  return cart.reduce((s, it) => s + it.price * it.qty, 0);
}

async function promoContext(ctx) {
  const customers = require('./customers');
  const c = (ctx && ctx.conv && ctx.conv.customer) || {};
  let prof = c.phone ? await customers.getByPhone(c.phone) : null;
  if (!prof && ctx && ctx.chatId) prof = await customers.get(ctx.chatId);
  return { isFirstOrder: !prof || Number(prof.totalOrders || 0) === 0 };
}

async function fullPriceItems(cart) {
  const items = [];
  for (const it of cart || []) {
    const m = await menu.findBySku(it.sku);
    const price = m ? m.price : it.price;
    items.push({ sku: it.sku, price, qty: it.qty });
  }
  return items;
}

async function formatCart(cart, promoCode = null, promoDiscount = 0) {
  if (!cart.length) return 'Корзина пуста.';
  const lines = cart.map((it) => it.price === 0
    ? `• ${it.name} × ${it.qty} — 🎁 Бесплатно`
    : `• ${it.name} × ${it.qty} = ${(it.price * it.qty).toLocaleString('ru-RU')} ₸`);
  const total = cartTotal(cart);
  const hasPromo = promoCode && promoDiscount > 0;
  if (hasPromo) {
    lines.push(`🎟 Промокод ${promoCode}: −${promoDiscount.toLocaleString('ru-RU')} ₸`);
    lines.push(`Итого: ${Math.max(0, total - promoDiscount).toLocaleString('ru-RU')} ₸`);
  } else {
    lines.push(`Итого: ${total.toLocaleString('ru-RU')} ₸`);
  }
  const fd = await menu.freeDelivery();
  const finalTotal = hasPromo ? Math.max(0, total - promoDiscount) : total;
  if (fd.enabled && finalTotal >= fd.minSum) lines.push('Доставка: бесплатно 🎉');
  return lines.join('\n');
}

async function isOnStop(sku) {
  const stops = await store.getStops();
  if (stops.date && stops.date !== today()) return false; // стоп-лист прошлой смены не действует
  return !!(stops.items && stops.items[sku]);
}

// ---------- Диспетчер ----------
// Возвращает строку-результат инструмента. Мутирует ctx.conv при необходимости.
async function execute(name, args, ctx) {
  args = args || {};
  switch (name) {
    case 'search_menu': {
      const items = await menu.search(args.query);
      if (!items.length) return JSON.stringify({ found: 0, items: [] });
      const stops = await store.getStops();
      const stopActive = stops.date === today() || !stops.date;
      const list = items.map((it) => ({
        sku: it.sku,
        name: it.name,
        price: it.price,
        unit: it.unit,
        category: it.cat,
        on_stop: stopActive && !!(stops.items && stops.items[it.sku]),
      }));
      return JSON.stringify({ found: list.length, items: list });
    }

    case 'list_categories': {
      const cats = await menu.categories();
      return JSON.stringify(cats.map((c) => ({ name: c.name, section: c.source === 'bar' ? 'бар' : 'кухня' })));
    }

    case 'add_to_cart': {
      const it = await menu.findBySku(args.sku);
      if (!it) return `Позиция ${args.sku} не найдена. Сначала вызови search_menu.`;
      if (await isOnStop(args.sku)) return `❌ «${it.name}» сейчас на стопе — нельзя заказать. Предложи замену из той же категории.`;
      const qty = Math.max(1, parseInt(args.qty, 10) || 1);
      const existing = ctx.conv.cart.find((c) => c.sku === args.sku);
      if (existing) existing.qty += qty;
      else ctx.conv.cart.push({ sku: it.sku, name: it.name, price: it.price, qty });
      return `Добавлено: ${it.name} × ${qty}.\n${await formatCart(ctx.conv.cart, ctx.conv.promoCode, ctx.conv.promoDiscount)}`;
    }

    case 'remove_from_cart': {
      const before = ctx.conv.cart.length;
      ctx.conv.cart = ctx.conv.cart.filter((c) => c.sku !== args.sku);
      if (ctx.conv.cart.length === before) return 'Такой позиции в корзине нет.';
      return `Убрано.\n${await formatCart(ctx.conv.cart, ctx.conv.promoCode, ctx.conv.promoDiscount)}`;
    }

    case 'view_cart':
      return await formatCart(ctx.conv.cart, ctx.conv.promoCode, ctx.conv.promoDiscount);

    case 'set_customer': {
      const c = ctx.conv.customer;
      if (args.name) c.name = args.name;
      if (args.phone) c.phone = args.phone;
      if (args.address) c.address = args.address;
      if (args.comment) c.comment = args.comment;
      return `Данные сохранены: ${JSON.stringify(c)}`;
    }

    case 'escalate_to_admin': {
      const adminChat = settings.get('ADMIN_CHAT_ID') || settings.get('KITCHEN_CHAT_ID');
      if (adminChat) {
        const tg = require('./tg');
        const mentions = String(settings.get('ADMIN_USERNAMES') || '').split(',')
          .map((s) => s.trim()).filter(Boolean).map((u) => '@' + u.replace(/^@/, '')).join(' ');
        const c = ctx.conv.customer || {};
        const cartSummary = ctx.conv.cart.map((it) => `• ${it.name} × ${it.qty}`).join('\n') || '—';
        await tg.sendMessage(adminChat,
          (mentions ? mentions + '\n' : '') +
          `⚡ <b>НУЖЕН АДМИНИСТРАТОР</b>\n` +
          `👤 ${tg.esc(c.name || '—')}${c.phone ? ' · ' + tg.esc(c.phone) : ''}\n` +
          `📋 Причина: ${tg.esc(args.reason || '—')}\n` +
          `🛒 Корзина:\n${tg.esc(cartSummary)}\n` +
          `💬 Chat ID клиента: <code>${ctx.chatId}</code>`
        );
      }
      return 'Передаю Ваш запрос администратору 👨‍💼 Он свяжется с Вами в ближайшее время (обычно пара минут). Менеджер уже уведомлён.';
    }

    case 'set_payment_phone': {
      const raw = String(args.phone || '').trim();
      if (!raw) { ctx.conv.paymentPhone = null; return 'Хорошо, счёт выставлю на номер из заказа.'; }
      const digits = raw.replace(/\D/g, '');
      if (digits.length < 10) return 'Похоже, номер неполный. Уточните номер для оплаты, пожалуйста.';
      ctx.conv.paymentPhone = raw;
      const own = (ctx.conv.customer && ctx.conv.customer.phone) || 'номер заказа';
      return `Счёт Kaspi выставлю на ${raw}. Важно: бонусы за заказ начислятся на ${own} (номер заказа), а не на ${raw}.`;
    }

    case 'set_payment_method': {
      const m = ['gold', 'red', 'card'].includes(args.method) ? args.method : 'gold';
      ctx.conv.paymentMethod = m;
      const names = { gold: 'Kaspi Gold', red: 'Kaspi Red (рассрочка)', card: 'оплата картой' };
      let note = `Способ оплаты: ${names[m]}.`;
      if (m === 'red') {
        const pct = parseFloat(settings.get('KASPI_RED_SURCHARGE_PCT')) || 0;
        if (pct) note += ` К сумме добавится наценка +${pct}% (за рассрочку Kaspi).`;
      }
      return note;
    }

    case 'apply_promo': {
      ctx.conv.cart = ctx.conv.cart || [];
      const promoLib = require('./promo');
      const items = await fullPriceItems(ctx.conv.cart);
      const subtotal = cartTotal(items);
      const r = await promoLib.check(args.code, items, subtotal, await promoContext(ctx));
      if (!r.valid) { ctx.conv.promoCode = null; ctx.conv.promoDiscount = 0; return `Промокод не подошёл: ${r.reason}.`; }
      ctx.conv.promoCode = r.code;
      ctx.conv.promoDiscount = r.discount || 0;
      // Акционный товар сам добавляется в корзину
      let added = '';
      if (r.autoAdd && r.autoAdd.sku) {
        const has = ctx.conv.cart.find((c) => String(c.sku) === String(r.autoAdd.sku));
        if (has) { has.qty = Math.max(has.qty, r.autoAdd.qty || 1); }
        else ctx.conv.cart.push({ sku: r.autoAdd.sku, name: r.autoAdd.name, price: r.autoAdd.livePrice != null ? r.autoAdd.livePrice : r.autoAdd.price, qty: r.autoAdd.qty || 1 });
        added = ` 🎁 Добавил в корзину акционный товар: ${r.autoAdd.name}.`;
      }
      const pay = cartTotal(await fullPriceItems(ctx.conv.cart)) - r.discount;
      return `Промокод ${r.code} применён ${r.label} — скидка ${r.discount.toLocaleString('ru-RU')} ₸.${added} Другие акции на товары не суммируются. К оплате ${Math.max(0, pay).toLocaleString('ru-RU')} ₸.`;
    }

    case 'use_bonus': {
      const bonus = require('./bonus');
      const customers = require('./customers');
      const c = ctx.conv.customer || {};
      if (!c.phone) return 'Сначала нужен телефон клиента, чтобы найти баллы.';
      if (!ctx.conv.cart.length) return 'Корзина пуста.';
      const total = cartTotal(ctx.conv.cart);
      const prof = await customers.getByPhone(c.phone);
      const balance = prof ? prof.bonusBalance : 0;
      if (balance <= 0) return 'У клиента нет баллов для списания.';
      const maxR = bonus.maxRedeemable(total, balance);
      const want = (args.amount === undefined || args.amount === null) ? maxR : Math.max(0, Math.floor(args.amount));
      const used = Math.min(want, maxR);
      ctx.conv.pointsUsed = used;
      const pay = total - used;
      return used > 0
        ? `Спишем ${used.toLocaleString('ru-RU')} баллов. К оплате будет ${pay.toLocaleString('ru-RU')} ₸ вместо ${total.toLocaleString('ru-RU')} ₸. (Бонусы начислятся только на реально оплаченные деньги.)`
        : `Хорошо, баллы накапливаем. К оплате ${total.toLocaleString('ru-RU')} ₸.`;
    }

    case 'create_payment': {
      const cart = ctx.conv.cart;
      const c = ctx.conv.customer;
      if (!cart.length) return 'Корзина пуста — нечего оплачивать.';
      if (!c.name || !c.phone || !c.address) {
        return `Не хватает данных для доставки. Нужно: ${[!c.name && 'имя', !c.phone && 'телефон', !c.address && 'адрес'].filter(Boolean).join(', ')}.`;
      }
      const bonus = require('./bonus');
      const customers = require('./customers');
      const promoLib = require('./promo');

      // Пересчёт цен с СЕРВЕРА (не доверяем клиенту). Считаем и полную, и живую сумму.
      let fullSub = 0, liveSub = 0;
      const fullItems = [], liveLines = [], fullLines = [];
      for (const it of cart) {
        const m = await menu.findBySku(it.sku);
        const full = m ? m.price : it.price;
        const live = m ? (m.livePrice != null ? m.livePrice : m.price) : it.price;
        fullSub += full * it.qty; liveSub += live * it.qty;
        fullItems.push({ sku: it.sku, price: full, qty: it.qty });
        fullLines.push({ sku: it.sku, name: it.name, qty: it.qty, price: full });
        liveLines.push({ sku: it.sku, name: it.name, qty: it.qty, price: live });
      }

      // Промокод считается от ПОЛНЫХ цен (акции не пересекаются — при промокоде акции на товары убираются)
      let promoDiscount = 0, promoCode = null, promoLabel = '', promoValid = false;
      if (ctx.conv.promoCode) {
        try {
          const r = await promoLib.check(ctx.conv.promoCode, fullItems, fullSub, await promoContext(ctx));
          if (r.valid) {
            const reserved = await promoLib.reserveUse(r.code);
            if (reserved) { promoValid = true; promoDiscount = r.discount; promoCode = r.code; promoLabel = r.label; }
          }
        } catch (e) {}
      }
      // С промокодом — полные цены; без — живые (с акциями)
      const subtotal = promoValid ? fullSub : liveSub;
      const orderLines = promoValid ? fullLines : liveLines;
      const afterPromo = Math.max(0, subtotal - promoDiscount);

      // Списание баллов — серверная перепроверка (не больше баланса и ≤50% от суммы после промо).
      // Баланс берём из профиля по chatId — именно с него recordOrder спишет баллы.
      // Раньше брали getByPhone(c.phone): скидку считали с баланса по номеру, а списывали
      // с профиля chatId — зная чужой номер с баллами, можно было получить скидку «из воздуха».
      let pointsUsed = 0;
      const wantPoints = Math.max(0, Math.floor(ctx.conv.pointsUsed || 0));
      if (wantPoints > 0) {
        const prof = await customers.get(ctx.chatId);
        const balance = prof ? prof.bonusBalance : 0;
        pointsUsed = Math.min(wantPoints, bonus.maxRedeemable(afterPromo, balance));
      }
      // «Голые» деньги за товар (на них начисляется кэшбэк, без наценки Red)
      const bonusBase = Math.max(0, afterPromo - pointsUsed);

      // Способ оплаты: gold (Kaspi), red (Kaspi + наценка %), card (Halyk ePay)
      const method = String(ctx.conv.paymentMethod || 'gold').toLowerCase();
      const redPct = method === 'red' ? (parseFloat(settings.get('KASPI_RED_SURCHARGE_PCT')) || 0) : 0;
      const redSurcharge = method === 'red' ? Math.round(bonusBase * redPct / 100) : 0;
      const amountToPay = bonusBase + redSurcharge;
      const total = subtotal;

      const order = {
        id: crypto.randomUUID().slice(0, 8),
        chatId: ctx.chatId,
        items: orderLines,
        customer: { ...c },
        phoneVerified: !!ctx.conv.phoneVerified,
        total, subtotal, promoCode, promoDiscount, pointsUsed,
        paymentMethod: method, redSurcharge,
        bonusBase,        // на эту сумму начисляется кэшбэк
        amountToPay,      // эту сумму платит клиент
        status: 'pending_payment',
        createdAt: Date.now(),
      };

      const parts = [];
      if (promoDiscount > 0) parts.push(`промокод ${promoCode} ${promoLabel} (−${promoDiscount.toLocaleString('ru-RU')} ₸)`);
      if (pointsUsed > 0) parts.push(`списано ${pointsUsed.toLocaleString('ru-RU')} баллов`);
      if (redSurcharge > 0) parts.push(`Kaspi Red +${redPct}% (+${redSurcharge.toLocaleString('ru-RU')} ₸)`);
      const disc = parts.length ? ` (${parts.join(', ')})` : '';

      const halyk = require('./halyk');

      // ── Оплата картой через Halyk ePay ──
      if (method === 'card') {
        if (halyk.configured()) {
          try {
            const pay = await halyk.createPayment({ orderId: order.id, amount: amountToPay, description: `Заказ CHECHIL #${order.id}`, phone: c.phone });
            order.paymentId = pay.paymentId; order.paymentUrl = pay.url;
            await store.saveOrder(order);
            return `Счёт #${order.id} на ${amountToPay.toLocaleString('ru-RU')} ₸${disc} создан. Ссылка на оплату картой: ${pay.url}. После оплаты заказ уйдёт на кухню.`;
          } catch (e) { /* падаем в фоллбэк ниже */ }
        }
        order.status = 'awaiting_manual_payment';
        await store.saveOrder(order);
        return `Заказ #${order.id} на ${amountToPay.toLocaleString('ru-RU')} ₸${disc} оформлен. Оплата картой сейчас недоступна — менеджер вышлет ссылку. Можешь предложить клиенту оплату через Kaspi.`;
      }

      // ── Оплата Kaspi (Gold / Red) ──
      // Счёт можно выставить на ДРУГОЙ номер (conv.paymentPhone), но бонусы и профиль
      // остаются на номере заказа (order.customer.phone) — см. recordOrder.
      const payPhone = (ctx.conv.paymentPhone || c.phone || '').replace(/\D/g, '');
      if (ctx.conv.paymentPhone) order.paymentPhone = ctx.conv.paymentPhone;
      ctx.conv.paymentPhone = null; // одноразовый override — только на этот счёт
      try {
        const pay = await kaspi.createPayment({
          orderId: order.id, amount: amountToPay,
          description: `Заказ CHECHIL #${order.id}`,
          phone: payPhone,
        });
        order.paymentId = pay.paymentId; order.paymentUrl = pay.url;
        await store.saveOrder(order);
        let msg = `Счёт #${order.id} на ${amountToPay.toLocaleString('ru-RU')} ₸${disc} создан. `;
        if (pay.url) { msg += `Ссылка на оплату Kaspi: ${pay.url}`; if (pay.qr) msg += ` (или QR: ${pay.qr})`; }
        else { msg += `Счёт отправлен в приложение Kaspi на номер ${c.phone} — клиенту открыть Kaspi.kz и подтвердить (активен 24ч).`; }
        msg += ` После оплаты заказ автоматически уйдёт на кухню.`;
        return msg;
      } catch (e) {
        // Kaspi не сработал. Gold → пробуем Halyk ePay (если включён). Red → строго админ.
        if (method === 'gold' && halyk.configured()) {
          try {
            const pay = await halyk.createPayment({ orderId: order.id, amount: amountToPay, description: `Заказ CHECHIL #${order.id}`, phone: c.phone });
            order.paymentMethod = 'card-fallback'; order.paymentId = pay.paymentId; order.paymentUrl = pay.url;
            await store.saveOrder(order);
            return `Kaspi не ответил, выставил оплату картой. Счёт #${order.id} на ${amountToPay.toLocaleString('ru-RU')} ₸: ${pay.url}`;
          } catch (e2) {}
        }
        order.status = method === 'red' ? 'kaspi_failed_admin' : 'awaiting_manual_payment';
        await store.saveOrder(order);
        if (method === 'red') {
          const adminChat = settings.get('ADMIN_CHAT_ID') || settings.get('KITCHEN_CHAT_ID');
          if (adminChat) {
            const tg = require('./tg');
            await tg.sendMessage(adminChat, `⚠️ Kaspi Red не сработал по заказу #${order.id} (${c.phone}, ${amountToPay} ₸). Нужно выставить вручную.`);
          }
          return `Заказ #${order.id} оформлен, но автосчёт Kaspi Red не прошёл — уже передал администратору, он выставит счёт вручную. Скажи клиенту, что с ним свяжутся.`;
        }
        return `Заказ #${order.id} на ${amountToPay.toLocaleString('ru-RU')} ₸${disc} оформлен. Автосчёт Kaspi недоступен — менеджер выставит счёт на номер ${c.phone}.`;
      }
    }

    // ----- Шеф -----
    case 'add_stop': {
      const found = await menu.search(args.query, 5);
      if (!found.length) {
        // нет точного совпадения — сохраняем как свободную заметку
        const stops = await store.getStops();
        stops.date = today();
        stops.notes = (stops.notes ? stops.notes + '; ' : '') + args.query + (args.note ? ` (${args.note})` : '');
        stops.updatedBy = ctx.chatId;
        await store.saveStops(stops);
        return `В меню точного совпадения нет — записал в заметки стопа: «${args.query}».`;
      }
      const it = found[0];
      const stops = await store.getStops();
      stops.date = today();
      stops.items = stops.items || {};
      stops.items[it.sku] = args.note || 'на стопе';
      stops.updatedBy = ctx.chatId;
      await store.saveStops(stops);
      return `На стоп: «${it.name}»${args.note ? ` (${args.note})` : ''}.`;
    }

    case 'remove_stop': {
      const found = await menu.search(args.query, 5);
      const stops = await store.getStops();
      stops.items = stops.items || {};
      if (found.length && stops.items[found[0].sku]) {
        delete stops.items[found[0].sku];
        await store.saveStops(stops);
        return `Снято со стопа: «${found[0].name}».`;
      }
      return `«${args.query}» не найдено в стоп-листе.`;
    }

    case 'list_stops': {
      const stops = await store.getStops();
      const active = !stops.date || stops.date === today();
      const items = active ? Object.entries(stops.items || {}) : [];
      if (!items.length && !(active && stops.notes)) return 'Стоп-лист пуст — всё доступно.';
      const lines = [];
      for (const [sku, note] of items) {
        const it = await menu.findBySku(sku);
        lines.push(`• ${it ? it.name : sku}${note && note !== 'на стопе' ? ` — ${note}` : ''}`);
      }
      if (active && stops.notes) lines.push(`Заметки: ${stops.notes}`);
      return 'Сейчас на стопе:\n' + lines.join('\n');
    }

    case 'clear_all_stops': {
      await store.saveStops({ date: today(), items: {}, notes: '', updatedBy: ctx.chatId });
      return 'Стоп-лист очищен — всё снова доступно.';
    }

    default:
      return `Неизвестный инструмент: ${name}`;
  }
}

module.exports = { customerTools, chefTools, execute, cartTotal, formatCart };
