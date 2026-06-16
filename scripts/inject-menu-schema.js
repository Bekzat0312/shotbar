#!/usr/bin/env node
// Достраивает Restaurant-схему (JSON-LD) до полноценного Menu с разделами, блюдами
// и ценами из menu.json — чтобы у краулеров была структура меню без выполнения JS.
// Запускается в [build] command в netlify.toml, как scripts/inject-version.js:
// меняет файлы только в эфемерной сборке Netlify, в репозиторий изменения не попадают.
const fs = require('fs');

const SITE = 'https://chechil-uralsk.ru';
const TARGET_FILES = ['menu.html', 'delivery.html'];

function buildSection(cat) {
  return {
    '@type': 'MenuSection',
    name: cat.name,
    hasMenuItem: (cat.items || [])
      .filter(it => !it.hidden)
      .map(it => ({
        '@type': 'MenuItem',
        name: it.name,
        description: it.desc || undefined,
        image: it.img || undefined,
        offers: {
          '@type': 'Offer',
          price: it.price,
          priceCurrency: 'KZT',
        },
      })),
  };
}

function buildMenuSchema(menu) {
  const sections = [
    ...(menu.kitchen || []).filter(cat => !cat.hidden).map(buildSection),
    ...(menu.bar || []).filter(cat => !cat.hidden).map(buildSection),
  ];
  return {
    '@type': 'Menu',
    name: 'Меню CHECHIL',
    url: SITE + '/menu',
    hasMenuSection: sections,
  };
}

function main() {
  if (!fs.existsSync('menu.json')) { console.log('[menu-schema] menu.json не найден, пропуск'); return; }
  let menu;
  try { menu = JSON.parse(fs.readFileSync('menu.json', 'utf8')); }
  catch (e) { console.error('[menu-schema] menu.json не парсится, пропуск:', e.message); return; }

  const menuSchema = buildMenuSchema(menu);
  const itemCount = menuSchema.hasMenuSection.reduce((s, sec) => s + sec.hasMenuItem.length, 0);

  let changed = 0;
  for (const file of TARGET_FILES) {
    if (!fs.existsSync(file)) continue;
    const html = fs.readFileSync(file, 'utf8');
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) continue;
    let data;
    try { data = JSON.parse(m[1]); }
    catch (e) { console.error(`[menu-schema] ${file}: битый JSON-LD, пропуск`); continue; }
    data.hasMenu = menuSchema;
    const updated = html.replace(m[0], `<script type="application/ld+json">\n${JSON.stringify(data, null, 2)}\n</script>`);
    fs.writeFileSync(file, updated);
    changed++;
    console.log(`[menu-schema] ✓ ${file}`);
  }
  console.log(`[menu-schema] Меню встроено в JSON-LD: ${changed} файл(ов), позиций: ${itemCount}`);
}

main();
