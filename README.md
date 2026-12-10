# SHOT BAR Уральск — таплинк, шот-карта и панель управления

Сайт бара SHOT BAR (Уральск) по брендбуку «Красный свет после полуночи»:
таплинк для шапки Instagram, онлайн шот-карта и админка с дашбордом.

## Страницы

- `index.html` — таплинк: событие дня, бронь в WhatsApp, ссылки, афиша недели
- `menu.html` — шот-карта (бар + кухня), читает `menu.json`
- `admin-beka.html` — панель управления: меню, афиша и акции, таплинк, дашборд
- `css/shotbar.css` — токены бренда (палитра, шрифты), `img/shotbar/`, `fonts/shotbar/` — ассеты брендбука

Всё содержимое (меню, афиша по дням, контакты, часы) хранится в `menu.json`
и правится из админки → «Экспорт JSON → GitHub».

## Архитектура

```
Netlify (статика + Functions)
│
├── Публичный сайт (HTML/CSS/JS)
│   ├── index.html       — лендинг ресторана
│   ├── menu.html        — интерактивное меню (кухня + бар)
│   ├── delivery.html    — доставка с корзиной
│   ├── pay.html         — страница ожидания оплаты
│   └── quiz.html        — квиз/опрос
│
├── Данные
│   ├── menu.json        — меню (экспортируется из админки)
│   └── design.json      — тема и SEO-настройки
│
├── Netlify Functions (бэкенд, /netlify/functions/)
│   ├── Авторизация      — GitHub OAuth (admin), OTP (клиенты)
│   ├── ИИ-бот           — tg-webhook.js + lib/ (LLM + инструменты)
│   ├── Оплата           — Kaspi (proverkacheka.kz) + Halyk ePay
│   ├── r_keeper         — передача оплаченного заказа в кассу
│   ├── CRM              — Turso (libSQL) — клиенты, бонусы
│   └── Админка API      — меню, дизайн, настройки, статистика
│
└── admin-beka.html      — панель управления (меню, тема, бот, клиенты)
```

## Переменные окружения Netlify

### Обязательные (инфраструктура)

| Переменная | Назначение |
|---|---|
| `SESSION_SECRET` | Подпись cookie-сессий (любая длинная строка) |
| `GITHUB_CLIENT_ID` | GitHub OAuth App — Client ID (вход в админку) |
| `GITHUB_CLIENT_SECRET` | GitHub OAuth App — Client Secret |
| `GITHUB_TOKEN` | Personal Access Token — пуш menu.json в репозиторий |
| `ALLOWED_GITHUB_LOGIN` | GitHub-логин, которому разрешён вход в админку |
| `TURSO_URL` | libsql://... — URL базы данных Turso (CRM клиентов) |
| `TURSO_TOKEN` | Токен Turso |

### Опциональные (резерв — можно задать в Netlify вместо админки)

Все ключи ниже можно задать и через **админку → «🤖 Бот»** (хранятся в Netlify Blobs).
Переменная окружения работает как резерв: Blobs > env > дефолт.

| Переменная | Назначение |
|---|---|
| `TG_BOT_TOKEN` | Токен Telegram-бота (от @BotFather) |
| `TG_WEBHOOK_SECRET` | Подпись вебхука Telegram (любая строка) |
| `LLM_API_KEY` | API-ключ LLM (DeepSeek / Grok / OpenAI) |
| `RKEEPER_SID` | Токен r_keeper RK7 API |
| `RKEEPER_OBJECT_ID` | ID объекта в r_keeper |

## Настройки бота (в админке → «🤖 Бот»)

Полный список и описание — в [SETUP-BOT.md](SETUP-BOT.md).

Краткий список ключей:

**Telegram / LLM**
`TG_BOT_TOKEN`, `TG_WEBHOOK_SECRET`, `BOT_USERNAME`, `LLM_BASE_URL`, `LLM_MODEL`, `LLM_API_KEY`

**Чаты**
`KITCHEN_CHAT_ID`, `ADMIN_CHAT_ID`, `ADMIN_USERNAMES`, `CHEF_IDS`, `NOTIFY_PAID_CHAT_IDS`

**Kaspi Pay (proverkacheka.kz)**
`PROVERKACHEKA_API_KEY`, `PROVERKACHEKA_WEBHOOK_SECRET`, `PROVERKACHEKA_API_URL`, `KASPI_RED_SURCHARGE_PCT`

**Halyk ePay (карты Visa/MC)**
`HALYK_ENABLED`, `HALYK_TEST`, `HALYK_CLIENT_ID`, `HALYK_CLIENT_SECRET`, `HALYK_TERMINAL_ID`

**r_keeper (RK7 API)**
`RKEEPER_API_URL`, `RKEEPER_TEST_MODE`, `RKEEPER_OBJECT_ID`, `RKEEPER_SID`, `RKEEPER_ITEM_MAP`,
`RKEEPER_CITY`, `RKEEPER_COUNTRY`, `RKEEPER_TZ_OFFSET`, `RKEEPER_DELIVERY_MIN`

**Бонусная система**
`BONUS_ENABLED`, `BONUS_TIER1_MAX`, `BONUS_TIER1_PCT`, `BONUS_TIER2_MAX`, `BONUS_TIER2_PCT`

**AI-агент меню (в админке)**
`ADMIN_AI_KEY`, `ADMIN_AI_BASE_URL`, `ADMIN_AI_MODEL`

**Прочее**
`MENU_LINK`, `MENU_URL`, `OTP_ENABLED`, `OTP_CHANNEL`, `TELEGRAM_GATEWAY_TOKEN`, `BOT_DEBUG`

## Деплой

1. Форкнуть/клонировать репозиторий
2. Подключить к Netlify (ветка `main`, команда сборки: `node scripts/inject-version.js`)
3. Добавить переменные окружения из раздела выше
4. `npm install` — устанавливает `@libsql/client` и `@netlify/blobs`
5. Создать GitHub OAuth App:
   - Homepage URL: `https://<ваш-домен>`
   - Callback URL: `https://<ваш-домен>/.netlify/functions/github-callback`
6. Создать базу в [Turso](https://turso.tech), запустить миграцию:
   ```
   node scripts/migrate-blobs-to-turso.js
   ```
7. Открыть **админку** (`/admin-beka.html`) и заполнить настройки бота
8. Подключить бота — кнопка **«🔗 Подключить бота (вебхук)»** в админке
9. В кабинете proverkacheka.kz указать URL вебхука оплаты:
   `https://<ваш-домен>/.netlify/functions/kaspi-callback`

## Обновление меню

Меню редактируется через **админку → «🍽 Меню»**.  
Кнопка **«Опубликовать»** коммитит `menu.json` в GitHub → Netlify автоматически деплоит.

## Структура файлов

```
/
├── netlify/
│   └── functions/
│       ├── lib/              # Shared-модули (LLM, Kaspi, Halyk, r_keeper, Turso, ...)
│       ├── tg-webhook.js     # ИИ-бот (точка входа Telegram)
│       ├── kaspi-callback.js # Вебхук оплаты Kaspi
│       ├── halyk-callback.js # Вебхук оплаты Halyk
│       ├── export-menu.js    # Экспорт меню в GitHub
│       ├── export-design.js  # Экспорт темы в GitHub
│       └── ...               # Остальные функции
├── scripts/
│   ├── inject-version.js     # Вставляет версию в HTML при билде
│   ├── set-webhook.js        # Регистрация вебхука Telegram (CLI)
│   └── rkeeper-dishes.js     # Выгрузка блюд r_keeper для карты sku→id
├── menu.json                 # Меню (генерируется из админки)
├── design.json               # Тема и SEO (генерируется из админки)
├── style.css                 # Глобальные стили
├── script.js                 # Логика меню и доставки
└── netlify.toml              # Заголовки безопасности, кэш, настройки билда
```

## Технологии

- **Хостинг**: Netlify (статика + Serverless Functions)
- **База данных**: Turso (libSQL / edge SQLite) — CRM клиентов
- **Хранилище состояний**: Netlify Blobs — диалоги бота, стоп-листы, настройки
- **LLM**: DeepSeek / Grok / OpenAI (любой OpenAI-совместимый провайдер)
- **Оплата**: Kaspi Pay (proverkacheka.kz), Halyk ePay
- **Касса**: r_keeper (RK7 API)
- **Авторизация**: GitHub OAuth (admin), OTP через Telegram Gateway (клиенты)
- **Изображения**: Cloudinary (CDN, авто-сжатие)


## Реклама → квиз → бронь стола (CAPI + Kaspi + Turso)

Поток: реклама Meta → `quiz.html` (событие **Lead**) → `booking.html` (выбор даты и стола на схеме,
**ViewContent / InitiateCheckout**) → счёт Kaspi (удержание стола 2 мин) → вебхук → **Purchase** (CAPI).

- Схема зала, депозиты, горизонт брони: `booking-config.json` (поправьте столы под реальный зал).
- БД: таблицы `bookings` и `guests` в Turso создаются автоматически (имя, телефон, дата рождения).
- Занятость: стол занят, если есть бронь `paid` или `pending`. Просроченный `pending` разбирается при
  каждом чтении схемы/статуса: сначала `POST /invoice/{id}/cancel` в Kaspi, и только при успехе стол свободен.
  Атомарность — `INSERT … WHERE NOT EXISTS`, двойной брони не будет.
- Вебхук Kaspi тот же `kaspi-callback` (брони ищутся по `paymentId` раньше заказов доставки).
- CAPI: `META_CAPI_TOKEN` (секрет), `META_PIXEL_ID`, `META_TEST_EVENT_CODE` — env в Netlify или настройки бота.
  Дедупликация с пикселем по `event_id`; Purchase отправляется сервером после оплаты (+ fbp/fbc/IP/UA, сохранённые при брони).
- Google Таблицы: оплаченные брони копируются через Apps Script (`docs/google-sheets-apps-script.gs`), env `GOOGLE_SHEETS_URL`, `GOOGLE_SHEETS_SECRET`.
- CRM-таблица (только добавление, строки не удаляются при снятии брони): `docs/google-crm-apps-script.gs`, env `GOOGLE_CRM_URL`, `GOOGLE_CRM_SECRET`.
