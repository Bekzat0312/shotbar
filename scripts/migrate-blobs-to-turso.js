#!/usr/bin/env node
// Разовая миграция клиентов из Netlify Blobs → Turso.
// Запускать ОДИН РАЗ после деплоя нового кода на Netlify.
//
// Использование:
//   TURSO_URL=libsql://... TURSO_TOKEN=... BLOBS_SITE_ID=... BLOBS_TOKEN=... node scripts/migrate-blobs-to-turso.js
//
// Все переменные можно взять из Netlify → Site → Environment variables.

require('dotenv').config({ path: '.env.local' }); // если есть .env.local

const { getStore }    = require('@netlify/blobs');
const { createClient } = require('@libsql/client');

const TURSO_URL   = process.env.TURSO_URL;
const TURSO_TOKEN = process.env.TURSO_TOKEN;
const SITE_ID     = process.env.BLOBS_SITE_ID || process.env.NETLIFY_BLOBS_SITE_ID;
const BLOBS_TOKEN = process.env.BLOBS_TOKEN   || process.env.NETLIFY_BLOBS_TOKEN;

if (!TURSO_URL || !TURSO_TOKEN) { console.error('Нужны TURSO_URL и TURSO_TOKEN'); process.exit(1); }
if (!SITE_ID   || !BLOBS_TOKEN) { console.error('Нужны BLOBS_SITE_ID и BLOBS_TOKEN'); process.exit(1); }

const db = createClient({ url: TURSO_URL, authToken: TURSO_TOKEN });

function blobsStore(name) {
  return getStore({ name, siteID: SITE_ID, token: BLOBS_TOKEN, consistency: 'strong' });
}

async function main() {
  const store = blobsStore('tg-customers');
  const listing = await store.list();
  const keys = (listing.blobs || []).map((b) => b.key);
  console.log(`Найдено ${keys.length} клиентов в Blobs`);

  let ok = 0, skip = 0, err = 0;
  const BATCH = 20;

  for (let i = 0; i < keys.length; i += BATCH) {
    const chunk = keys.slice(i, i + BATCH);
    const profiles = await Promise.all(
      chunk.map((k) => store.get(k, { type: 'json' }).catch(() => null))
    );

    for (const c of profiles) {
      if (!c || !c.chatId) { skip++; continue; }
      try {
        await db.execute({
          sql: `INSERT INTO customers (
            chat_id, name, phone, address, birthday,
            phone_verified, phone_verified_at, first_order_at, first_order_id, first_promo_given,
            total_orders, total_spent, bonus_balance, bonus_earned, bonus_spent,
            bonus_lots, bonus_expires_at, order_ids, created_at, updated_at
          ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
          ON CONFLICT(chat_id) DO UPDATE SET
            name=excluded.name, phone=excluded.phone, address=excluded.address, birthday=excluded.birthday,
            phone_verified=excluded.phone_verified, phone_verified_at=excluded.phone_verified_at,
            first_order_at=excluded.first_order_at, first_order_id=excluded.first_order_id,
            first_promo_given=excluded.first_promo_given,
            total_orders=excluded.total_orders, total_spent=excluded.total_spent,
            bonus_balance=excluded.bonus_balance, bonus_earned=excluded.bonus_earned,
            bonus_spent=excluded.bonus_spent, bonus_lots=excluded.bonus_lots,
            bonus_expires_at=excluded.bonus_expires_at, order_ids=excluded.order_ids,
            updated_at=excluded.updated_at`,
          args: [
            String(c.chatId), c.name || '', c.phone || '', c.address || '', c.birthday || '',
            c.phoneVerified ? 1 : 0, c.phoneVerifiedAt || null,
            c.firstOrderAt || null, c.firstOrderId || null, c.firstPromoGiven ? 1 : 0,
            c.totalOrders || 0, c.totalSpent || 0,
            c.bonusBalance || 0, c.bonusEarned || 0, c.bonusSpent || 0,
            JSON.stringify(c.bonusLots || []), c.bonusExpiresAt || null,
            JSON.stringify(c.orderIds || []),
            c.createdAt || Date.now(), c.updatedAt || Date.now(),
          ],
        });
        ok++;
        process.stdout.write(`\r  Перенесено: ${ok} / ${keys.length}`);
      } catch (e) {
        console.error(`\nОшибка для chatId ${c.chatId}:`, e.message);
        err++;
      }
    }
  }

  console.log(`\n\nГотово! Перенесено: ${ok}, пропущено: ${skip}, ошибок: ${err}`);
  const count = await db.execute('SELECT COUNT(*) as n FROM customers');
  console.log(`Итого в Turso: ${count.rows[0].n} клиентов`);
  db.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
