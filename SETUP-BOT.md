# CHECHIL — ИИ-бот заказов в Telegram

ИИ-консультант в Telegram: принимает заказы доставки, знает меню и стоп-листы от шефов,
доводит до оплаты Kaspi и отправляет оплаченный заказ в r_keeper (КИПЕР).

## Как это устроено

```
Клиент ⇄ Telegram ──▶ /.netlify/functions/tg-webhook  (мозг: LLM + инструменты)
                          ├─ menu.json (с сайта)         — что есть в меню
                          ├─ Netlify Blobs               — диалоги, корзины, стоп-листы, заказы
                          ├─ Kaspi Pay (lib/kaspi.js)    — выставление счёта
                          └─ r_keeper (lib/rkeeper.js)   — отправка заказа

Kaspi ──▶ /.netlify/functions/kaspi-callback  ──▶ помечает оплату → r_keeper → уведомления
```

Шефы (их Telegram-id в `CHEF_IDS`) пишут боту обычным текстом: «на стопе рибай и том-ям»,
«убери рибай», «что на стопе», «новая смена, очисти всё». Бот ведёт стоп-лист, и клиентам
эти позиции уже не предлагаются (предлагается замена).

## Файлы

| Файл | Назначение |
|---|---|
| `netlify/functions/tg-webhook.js` | приём сообщений Telegram, диалог, tool-loop |
| `netlify/functions/kaspi-callback.js` | вебхук оплаты Kaspi → r_keeper → уведомления |
| `netlify/functions/lib/llm.js` | клиент LLM (DeepSeek/Grok/OpenAI-совместимый) |
| `netlify/functions/lib/tools.js` | инструменты бота (меню, корзина, стопы, оплата) |
| `netlify/functions/lib/menu.js` | загрузка/поиск по menu.json |
| `netlify/functions/lib/store.js` | состояние на Netlify Blobs |
| `netlify/functions/lib/tg.js` | Telegram API |
| `netlify/functions/lib/kaspi.js` | адаптер Kaspi Pay (ApiPay) — готов |
| `netlify/functions/lib/rkeeper.js` | адаптер r_keeper (RK7 API) — готов |
| `netlify/functions/lib/settings.js` | настройки бота (Blobs → env → дефолт) |
| `netlify/functions/settings-get.js` / `settings-save.js` | чтение/запись настроек из админки |
| `netlify/functions/register-webhook.js` | регистрация вебхука кнопкой из админки |
| `netlify/functions/cart-handoff.js` | передача корзины с сайта в бота |
| `scripts/set-webhook.js` | регистрация вебхука Telegram (из консоли, резерв) |
| `scripts/rkeeper-dishes.js` | выгрузка блюд r_keeper для карты sku→id |

## Настройки — в админке (вкладка «🤖 Бот»)

Все ключи и параметры вводятся в **админке → вкладка «🤖 Бот»** и хранятся серверно
в Netlify Blobs. Секреты (токены/ключи) в браузер не возвращаются — показывается
только статус «задано/нет», пустое поле секрета = «не менять».

Приоритет значения: **Blobs (админка) → переменная окружения Netlify → дефолт.**
То есть при желании любой ключ можно задать и через env Netlify (как резерв).

**Секреты:** `TG_BOT_TOKEN`, `TG_WEBHOOK_SECRET`, `LLM_API_KEY`, `KASPI_API_KEY`,
`KASPI_WEBHOOK_SECRET`, `RKEEPER_SID`.

**Операционные:** `BOT_USERNAME` (username бота без @ — для кнопки на сайте),
`CHEF_IDS` (id шефов через запятую), `KITCHEN_CHAT_ID`, `LLM_BASE_URL`, `LLM_MODEL`,
`KASPI_API_URL`, `KASPI_PAYMENT_MODE` (phone/qr), `RKEEPER_OBJECT_ID`, `RKEEPER_API_URL`,
`RKEEPER_ITEM_MAP` (JSON sku→id блюда), `RKEEPER_ORDER_TYPE`, `RKEEPER_PAY_TYPE`,
`RKEEPER_CITY`, `RKEEPER_COUNTRY`, `RKEEPER_TZ_OFFSET`, `RKEEPER_DELIVERY_MIN`, `MENU_URL`.
> Порог бесплатной доставки бот берёт из `menu.json` (вкладка «Акции»), отдельной настройки нет.

> Системные секреты сайта (`GITHUB_CLIENT_ID/SECRET`, `SESSION_SECRET`, `GITHUB_TOKEN`)
> остаются переменными окружения Netlify — это вход в саму админку.

## Запуск

1. `npm install` (ставит `@netlify/blobs`), затем `git push` в `main` — Netlify задеплоит.
2. Открыть **админку → «🤖 Бот»**, заполнить ключи и настройки, нажать **«Сохранить»**.
3. Собрать карту блюд r_keeper: `RKEEPER_SID=xxx RKEEPER_OBJECT_ID=yyy node scripts/rkeeper-dishes.js`
   → вставить JSON в поле «Карта блюд» и сохранить.
4. Нажать в админке **«🔗 Подключить бота (вебхук)»** — зарегистрирует вебхук Telegram.
5. В кабинете ApiPay указать URL webhook оплаты:
   `https://chechil-uralsk.ru/.netlify/functions/kaspi-callback`

## Кнопка «Заказать в Telegram-боте» на сайте

На странице `delivery.html` в корзине есть кнопка, которая передаёт состав корзины и
данные клиента боту (через `cart-handoff` → ссылка `t.me/<BOT_USERNAME>?start=h_…`).
Бот при открытии сразу показывает заказ и ведёт к оплате. Нужен заданный `BOT_USERNAME`.

## Статус интеграций

Адаптеры **Kaspi Pay (ApiPay)** и **r_keeper (RK7 API)** реализованы под реальные API
и протестированы. Если ключи не заданы, бот не падает: заказ сохраняется и предлагается
ручное выставление счёта.
