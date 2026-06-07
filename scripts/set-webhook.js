#!/usr/bin/env node
// Регистрация/удаление вебхука Telegram.
// Использование:
//   TG_BOT_TOKEN=... SITE_URL=https://chechil-uralsk.ru TG_WEBHOOK_SECRET=... node scripts/set-webhook.js
//   node scripts/set-webhook.js delete
const token = process.env.TG_BOT_TOKEN;
const site = (process.env.SITE_URL || 'https://chechil-uralsk.ru').replace(/\/+$/, '');
const secret = process.env.TG_WEBHOOK_SECRET || '';
const mode = process.argv[2];

if (!token) { console.error('Нужен TG_BOT_TOKEN'); process.exit(1); }

async function main() {
  if (mode === 'delete') {
    const r = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
    console.log(await r.json());
    return;
  }
  const url = `${site}/.netlify/functions/tg-webhook`;
  const body = {
    url,
    allowed_updates: ['message', 'edited_message', 'callback_query'],
    drop_pending_updates: true,
  };
  if (secret) body.secret_token = secret;
  const r = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  console.log('setWebhook ->', url);
  console.log(await r.json());
  const info = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
  console.log(await info.json());
}

main().catch((e) => { console.error(e); process.exit(1); });
