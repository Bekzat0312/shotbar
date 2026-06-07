#!/usr/bin/env node
// Выгрузка справочника блюд r_keeper точки — чтобы вручную собрать RKEEPER_ITEM_MAP.
// Использование:
//   RKEEPER_SID=xxx RKEEPER_OBJECT_ID=199994335 node scripts/rkeeper-dishes.js
const rkeeper = require('../netlify/functions/lib/rkeeper.js');

async function main() {
  if (!process.env.RKEEPER_SID || !process.env.RKEEPER_OBJECT_ID) {
    console.error('Нужны env RKEEPER_SID и RKEEPER_OBJECT_ID');
    process.exit(1);
  }
  const data = await rkeeper.fetchDishes();
  const list = (data && (data.data || data)) || [];
  const dishes = Array.isArray(list) ? list : (list.dishes || []);
  console.log(`Блюд: ${dishes.length}\n`);
  for (const d of dishes) {
    console.log(`${d.id}\t${d.code || ''}\t${d.name}`);
  }
  console.log('\nСопоставьте sku из menu.json (k:<id> / b:<id>) с id выше и заполните RKEEPER_ITEM_MAP, напр.:');
  console.log('{"k:64":"1000162","b:5":"1000418"}');
}

main().catch((e) => { console.error(e); process.exit(1); });
