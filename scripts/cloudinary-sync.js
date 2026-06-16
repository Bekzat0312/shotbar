#!/usr/bin/env node
// Запусти: node scripts/cloudinary-sync.js
// Получает реальный список файлов из Cloudinary и обновляет menu.json

const https = require('https');
const fs = require('fs');
const path = require('path');

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'dggq4pjq2';
const API_KEY = process.env.CLOUDINARY_API_KEY;
const API_SECRET = process.env.CLOUDINARY_API_SECRET;
const FOLDER = 'chechil';

if (!API_KEY || !API_SECRET) {
  console.error('Задайте CLOUDINARY_API_KEY и CLOUDINARY_API_SECRET в окружении (.env, не в коде).');
  process.exit(1);
}
const CLOUD_BASE = `https://res.cloudinary.com/${CLOUD_NAME}/image/upload/${FOLDER}/`;
const MENU_PATH = path.join(__dirname, 'menu.json');

function fetchPage(nextCursor) {
  return new Promise((resolve, reject) => {
    const auth = Buffer.from(`${API_KEY}:${API_SECRET}`).toString('base64');
    let url = `/v1_1/${CLOUD_NAME}/resources/image?prefix=${FOLDER}&max_results=500&type=upload`;
    if (nextCursor) url += `&next_cursor=${nextCursor}`;
    const req = https.request({
      hostname: 'api.cloudinary.com',
      path: url,
      headers: { 'Authorization': `Basic ${auth}` }
    }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.end();
  });
}

async function getAllFiles() {
  const files = [];
  let cursor = null;
  do {
    const page = await fetchPage(cursor);
    for (const r of page.resources || []) {
      const name = r.public_id.replace(`${FOLDER}/`, '');
      files.push({ name, format: r.format });
    }
    cursor = page.next_cursor;
    process.stdout.write(`\rЗагружено: ${files.length} файлов...`);
  } while (cursor);
  console.log();
  return files;
}

async function main() {
  console.log('Получаю список файлов из Cloudinary...');
  const files = await getAllFiles();
  console.log(`Всего файлов: ${files.length}`);

  const byName = {};
  for (const f of files) {
    byName[f.name] = f;
    byName[`${f.name}.${f.format}`] = f;
  }

  const menu = JSON.parse(fs.readFileSync(MENU_PATH, 'utf8'));
  let updated = 0, missing = 0, alreadyOk = 0;
  const missingList = [];

  for (const section of ['kitchen', 'bar']) {
    if (!menu[section]) continue;
    for (const cat of menu[section]) {
      for (const item of cat.items) {
        if (!item.img) continue;
        const filename = item.img.split('/').pop();
        const nameNoExt = filename.replace(/\.[^.]+$/, '');
        const found = byName[filename] || byName[nameNoExt];
        if (found) {
          const newUrl = `${CLOUD_BASE}${found.name}.${found.format}`;
          if (item.img !== newUrl) { item.img = newUrl; updated++; }
          else alreadyOk++;
        } else {
          missingList.push(`id=${item.id} "${item.name}" → ${filename}`);
          missing++;
        }
      }
    }
  }

  fs.writeFileSync(MENU_PATH, JSON.stringify(menu, null, 2));
  console.log(`\n✅ Готово!`);
  console.log(`   Обновлено URL: ${updated}`);
  console.log(`   Уже верных: ${alreadyOk}`);
  console.log(`   Не найдено в Cloudinary: ${missing}`);
  if (missingList.length) {
    console.log('\nОтсутствующие файлы:');
    missingList.forEach(l => console.log(' ⚠️ ', l));
  }
}

main().catch(console.error);
