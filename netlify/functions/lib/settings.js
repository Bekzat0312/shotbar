// Единый слой настроек бота. Все ключи и параметры хранятся серверно в
// Netlify Blobs и редактируются из админки. Приоритет значения:
//   Blobs (админка)  >  process.env  >  DEFAULTS
// Секреты тоже в Blobs, но наружу (в админку) их значения не отдаются —
// только статус «задано/нет». В браузер секреты никогда не попадают.
const blobs = require('./blobs');

const STORE = 'tg-settings';
const KEY = 'config';

const DEFAULTS = {
  // --- секреты ---
  TG_BOT_TOKEN: '',
  TG_WEBHOOK_SECRET: '',
  LLM_API_KEY: '',
  RKEEPER_SID: '',
  // --- операционные ---
  BOT_USERNAME: '',
  CHEF_IDS: '',
  KITCHEN_CHAT_ID: '',
  NOTIFY_PAID_CHAT_IDS: '',  // доп. получатели копии оплаченного заказа (через запятую)
  ADMIN_CHAT_ID: '',
  ADMIN_USERNAMES: '',
  MENU_LINK: 'https://chechil-uralsk.ru/delivery',
  LLM_BASE_URL: 'https://api.deepseek.com',
  LLM_MODEL: 'deepseek-chat',
  // --- платежи ---
  // Kaspi через pay.proverkacheka.kz (основной провайдер; ApiPay убран)
  KASPI_RED_SURCHARGE_PCT: '7',      // +% к заказу при оплате Kaspi Red (рассрочка)
  PROVERKACHEKA_API_URL: 'https://pay.proverkacheka.kz/api',
  PROVERKACHEKA_API_KEY: '',          // секрет (X-API-Key)
  PROVERKACHEKA_WEBHOOK_SECRET: '',   // секрет (подпись вебхука)
  // Halyk ePay (карты Visa/MC + аварийный канал; FreedomPay убран)
  HALYK_ENABLED: 'off',
  HALYK_TEST: 'on',                   // on=тестовые эндпоинты, off=боевые
  HALYK_CLIENT_ID: '',                // секрет
  HALYK_CLIENT_SECRET: '',            // секрет
  HALYK_TERMINAL_ID: '',              // UUID терминала
  RKEEPER_API_URL: 'https://dlv.ucs.ru/api/v1',
  RKEEPER_TEST_MODE: '',
  RKEEPER_OBJECT_ID: '',
  RKEEPER_ITEM_MAP: '{}',
  RKEEPER_PAY_TYPE: '0',
  RKEEPER_ORDER_TYPE: '1',
  RKEEPER_CITY: 'Уральск',
  RKEEPER_COUNTRY: 'Казахстан',
  RKEEPER_TZ_OFFSET: '5',
  RKEEPER_DELIVERY_MIN: '60',
  MENU_URL: 'https://chechil-uralsk.ru/menu.json',
  BOT_DEBUG: '',
  // --- AI-агент меню (админка) ---
  ADMIN_AI_KEY: '',              // секрет — Groq/DeepSeek/OpenAI API-ключ
  ADMIN_AI_BASE_URL: 'https://api.groq.com/openai/v1',
  ADMIN_AI_MODEL: 'llama-3.3-70b-versatile',
  // --- GitHub экспорт ---
  GITHUB_TOKEN: '',              // секрет — Personal Access Token или Fine-grained token
  GITHUB_REPO: 'Bekzat0312/chechil-full',
  GITHUB_BRANCH: 'main',
  GITHUB_MENU_PATH: 'menu.json',
  GITHUB_DESIGN_PATH: 'design.json',
  // --- Meta Conversions API ---
  META_PIXEL_ID: '2143626936474556',
  META_CAPI_TOKEN: '',              // секрет — Events Manager → Settings → Conversions API
  META_TEST_EVENT_CODE: '',          // для проверки в Test Events (потом очистить)
  // --- тест броней ---
  BOOKING_MODE: 'kaspi',            // kaspi = оплата депозита Kaspi; whatsapp = кнопка ведёт в WhatsApp с заполненными данными
  BOOKING_WHATSAPP: '',             // номер WhatsApp для режима whatsapp (7701XXXXXXX)
  BOOKING_TEST: 'off',
  BOOKING_DEPOSIT_TABLE: '5000',    // депозит за обычный стол, ₸
  BOOKING_DEPOSIT_VIP: '20000',     // депозит за VIP, ₸
  BOOKING_MAX_DAYS: '60',           // на сколько дней вперёд можно бронировать
  BOOKING_HOLD_SECONDS: '120',      // сколько удерживается стол на время оплаты
  BOOKING_CLOSED_DATES: '',         // даты, на которые бронь закрыта (YYYY-MM-DD через запятую)              // on = бронь без оплаты (сразу «оплачено», помечена ТЕСТ)
  // --- Telegram-бот броней ---
  BOOKING_TG_TOKEN: '',             // секрет — отдельный бот для броней (если пусто — основной TG_BOT_TOKEN)
  BOOKING_NOTIFY: 'on',             // слать ли уведомления о бронях
  BOOKING_CHAT_ID: '',              // основной чат броней (если пусто — чат админов → чат кухни)
  BOOKING_CHAT_IDS: '',             // доп. получатели через запятую
  BOOKING_NOTIFY_CANCEL: 'on',      // уведомлять о снятии брони админом
  BOOKING_MSG_PHONE: 'on',          // в сообщении: телефон
  BOOKING_MSG_BIRTHDAY: 'on',       // в сообщении: дата рождения и пометка «именинник»
  BOOKING_MSG_SOURCE: 'on',         // в сообщении: откуда пришёл гость
  BOOKING_TG_COMMANDS: 'on',        // команды /бронь /снять /брони в чате персонала
  BOOKING_TG_AI: 'on',              // ИИ-разбор фраз «бот, забронируй…» в чате персонала
  BOOKING_MSG_EXTRA: '',            // произвольная строка в конце сообщения
  // --- Google Таблицы (копия броней) ---
  GOOGLE_SHEETS_URL: '',            // секрет — URL веб-приложения Apps Script
  GOOGLE_SHEETS_SECRET: '',         // секрет — общий с Apps Script
  GOOGLE_CRM_URL: '',               // секрет — URL Apps Script «CRM»-таблицы (только добавление, без удаления)
  GOOGLE_CRM_SECRET: '',            // секрет — общий с Apps Script CRM
  // --- бонусная система ---
  BONUS_ENABLED: 'on',
  BONUS_TIER1_MAX: '100000',
  BONUS_TIER1_PCT: '5',
  BONUS_TIER2_MAX: '300000',
  BONUS_TIER2_PCT: '7',
  BONUS_TIER3_PCT: '10',
  BONUS_REDEEM_MAX_PCT: '50',
  BONUS_TTL_DAYS: '60',
  // --- подтверждение телефона (OTP) ---
  OTP_ENABLED: 'off',
  OTP_CHANNEL: 'test',               // test | notisend | telegram_gateway | direct_gateway
  NOTISEND_API_KEY: '',              // секрет — sms.notisend.ru → Профиль → API
  NOTISEND_PROJECT: 'chechil_oral',  // название проекта в NotiSend
  TELEGRAM_GATEWAY_TOKEN: '',        // секрет — gateway.telegram.org
  DIRECT_GATEWAY_TOKEN: '',          // секрет — direct.i-dgtl.ru (Basic auth)
  DIRECT_GATEWAY_SENDER: 'Chechil', // имя отправителя для direct.i-dgtl.ru
};

const SECRET_KEYS = [
  'TG_BOT_TOKEN', 'TG_WEBHOOK_SECRET', 'LLM_API_KEY', 'RKEEPER_SID',
  'PROVERKACHEKA_API_KEY', 'PROVERKACHEKA_WEBHOOK_SECRET',
  'HALYK_CLIENT_ID', 'HALYK_CLIENT_SECRET',
  'NOTISEND_API_KEY',
  'TELEGRAM_GATEWAY_TOKEN', 'DIRECT_GATEWAY_TOKEN', 'ADMIN_AI_KEY',
  'GITHUB_TOKEN', 'META_CAPI_TOKEN', 'BOOKING_TG_TOKEN',
  'GOOGLE_SHEETS_URL', 'GOOGLE_SHEETS_SECRET', 'GOOGLE_CRM_URL', 'GOOGLE_CRM_SECRET',
];

const ALL_KEYS = Object.keys(DEFAULTS);
const OPERATIONAL_KEYS = ALL_KEYS.filter((k) => !SECRET_KEYS.includes(k));

let _cache = null;
let _at = 0;
const TTL = 15000; // 15с кэш на инстанс функции

function blobStore() {
  return blobs.store(STORE);
}

// Загружает настройки из Blobs в кэш. Вызывать в начале обработчика функции.
async function refresh(force) {
  const now = Date.now();
  if (!force && _cache && now - _at < TTL) return _cache;
  let blob = {};
  try { blob = (await blobStore().get(KEY, { type: 'json' })) || {}; }
  catch (e) { /* вне Netlify или нет доступа — работаем на env/defaults */ }
  _cache = blob;
  _at = now;
  return _cache;
}

function get(key) {
  if (_cache && _cache[key] !== undefined && _cache[key] !== null && _cache[key] !== '') return _cache[key];
  const e = process.env[key];
  if (e !== undefined && e !== '') return e;
  return DEFAULTS[key];
}

function getInt(key) {
  const n = parseInt(get(key), 10);
  return Number.isFinite(n) ? n : parseInt(DEFAULTS[key], 10) || 0;
}

function isSet(key) {
  const v = get(key);
  return v !== undefined && v !== null && v !== '';
}

// Для админки: операционные значения + статус секретов (без значений).
async function getForAdmin() {
  await refresh(true);
  const operational = {};
  for (const k of OPERATIONAL_KEYS) operational[k] = get(k);
  const secrets = {};
  for (const k of SECRET_KEYS) secrets[k] = isSet(k);
  return { operational, secrets };
}

// Сохранение из админки. Операционные — пишем как есть (пусто = сброс к дефолту).
// Секреты — обновляем только если пришло непустое значение (пустое не затирает).
async function save(partial) {
  await refresh(true);
  const next = { ...(_cache || {}) };
  for (const [k, vRaw] of Object.entries(partial || {})) {
    if (!ALL_KEYS.includes(k)) continue; // белый список
    const v = vRaw == null ? '' : String(vRaw);
    if (SECRET_KEYS.includes(k)) {
      if (v.trim() !== '') next[k] = v.trim();
    } else {
      next[k] = v;
    }
  }
  // Валидация карты блюд r_keeper.
  if (next.RKEEPER_ITEM_MAP) {
    try { JSON.parse(next.RKEEPER_ITEM_MAP); }
    catch (e) { throw new Error('RKEEPER_ITEM_MAP: невалидный JSON'); }
  }
  await blobStore().setJSON(KEY, next);
  _cache = next;
  _at = Date.now();
  return true;
}

module.exports = {
  refresh, get, getInt, isSet, getForAdmin, save,
  ALL_KEYS, SECRET_KEYS, OPERATIONAL_KEYS, DEFAULTS,
};
