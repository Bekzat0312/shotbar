#!/usr/bin/env node
// Авто-версионирование при деплое на Netlify.
// Запускается через [build] command в netlify.toml ПЕРЕД деплоем.
// Заменяет все ?v=XXXX в HTML файлах и window._menuV на DEPLOY_ID,
// чтобы браузеры всех пользователей гарантированно подтягивали свежие JS/CSS/меню.
const fs = require('fs');
const path = require('path');

// DEPLOY_ID — уникальный хэш деплоя Netlify (задаётся автоматически).
// Берём первые 10 символов; если запуск локальный — используем timestamp.
const version = (
  process.env.DEPLOY_ID ||
  process.env.COMMIT_REF ||
  Date.now().toString(36)
).slice(0, 10);

const htmlFiles = fs.readdirSync('.')
  .filter(f => f.endsWith('.html') && fs.statSync(f).isFile());

let totalChanged = 0;

for (const file of htmlFiles) {
  const original = fs.readFileSync(file, 'utf8');

  const updated = original
    // ?v=ANYTHING → ?v=<version>  (script.js?v=..., style.css?v=..., и т.п.)
    .replace(/(\?v=)[a-zA-Z0-9]+/g, `$1${version}`)
    // window._menuV = 'ANYTHING'  → window._menuV = '<version>'
    .replace(/(window\._menuV\s*=\s*')[^']+(')/g, `$1${version}$2`);

  if (updated !== original) {
    fs.writeFileSync(file, updated);
    totalChanged++;
    console.log(`[version] ✓ ${file}`);
  }
}

console.log(`[version] Версия: ${version} · обновлено файлов: ${totalChanged}`);
