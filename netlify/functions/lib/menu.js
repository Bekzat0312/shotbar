// Загрузка и поиск по меню CHECHIL.
// Берём menu.json по публичному URL (он отдаётся с Cache-Control: no-store),
// чтобы бот всегда видел актуальное меню после Export из админки.
const fs = require('fs');
const path = require('path');
const settings = require('./settings');

let _cache = null;
let _cacheAt = 0;
const TTL = 60 * 1000; // 1 минута на инстанс функции

// menu.json бандлится в функцию (included_files в netlify.toml). Читаем с диска,
// чтобы не ходить на сайт за Cloudflare (он 403-ит серверные запросы).
function readLocalMenu() {
  const candidates = [
    path.join(process.cwd(), 'menu.json'),
    path.resolve(__dirname, '../../menu.json'),
    path.resolve(__dirname, '../../../menu.json'),
    '/var/task/menu.json',
  ];
  for (const p of candidates) {
    try {
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch (e) { /* пробуем следующий путь */ }
  }
  return null;
}

async function loadRaw() {
  const now = Date.now();
  if (_cache && now - _cacheAt < TTL) return _cache;

  // 1) Локальный файл из бандла — без сети.
  const local = readLocalMenu();
  if (local) { _cache = local; _cacheAt = now; return _cache; }

  // 2) Запасной вариант — HTTP (если бандл недоступен).
  const url = settings.get('MENU_URL') || 'https://chechil-uralsk.ru/menu.json';
  const res = await fetch(url + '?t=' + now, {
    headers: {
      'user-agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'accept': 'application/json,text/plain,*/*',
    },
  });
  if (!res.ok) throw new Error(`Не удалось загрузить меню (${res.status})`);
  _cache = await res.json();
  _cacheAt = now;
  return _cache;
}

// ── Серверный расчёт цен с акциями (зеркало клиентской логики getItemPrice) ──
// Текущие день недели и минуты в часовом поясе ресторана.
function localDayMin() {
  const off = parseFloat(settings.get('RKEEPER_TZ_OFFSET')) || 5;
  const d = new Date(Date.now() + off * 3600000);
  return { day: d.getUTCDay(), minutes: d.getUTCHours() * 60 + d.getUTCMinutes() };
}

function dealActiveToday(d, day) { return d.day === -1 || d.day == null || d.day === day; }

function activeDeal(item, promos, day) {
  const deals = Array.isArray(promos.itemDeals) ? promos.itemDeals : [];
  for (const d of deals) { if (d.enabled === false || !dealActiveToday(d, day)) continue; if (d.scope !== 'category' && d.itemId === item.id) return d; }
  for (const d of deals) { if (d.enabled === false || !dealActiveToday(d, day)) continue; if (d.scope === 'category' && d.catId != null && String(d.catId) === String(item.catId)) return d; }
  return null;
}

function hhActive(hh, minutes) {
  if (hh && hh.enabled === false) return false;
  if (hh && hh.from && hh.to) {
    const [fh, fm] = String(hh.from).split(':').map(Number);
    const [th, tm] = String(hh.to).split(':').map(Number);
    return minutes >= fh * 60 + fm && minutes < th * 60 + tm;
  }
  const h = Math.floor(minutes / 60);
  return h >= 13 && h < 18;
}

// Живая цена товара с учётом акций (персональная скидка > счастливые часы (кухня) > акция дня (бар))
function livePriceFor(item, raw, dm) {
  const promos = (raw && raw.promos) || {};
  const deal = activeDeal(item, promos, dm.day);
  if (deal) return deal.type === 'price' ? Math.max(0, Math.round(deal.value)) : Math.round(item.price * (1 - (deal.value || 0) / 100));
  if (item.source === 'kitchen') {
    if (hhActive(promos.happyHours, dm.minutes)) {
      const disc = (promos.happyHours && promos.happyHours.discount) ? promos.happyHours.discount / 100 : 0.20;
      return Math.round(item.price * (1 - disc));
    }
    return item.price;
  }
  if (item.saleDay === dm.day && item.salePrice) return item.salePrice;
  return item.price;
}

// Плоский каталог: [{ sku, source, id, cat, catId, name, price(full), livePrice, ... }]
// sku = 'k:<id>' для кухни, 'b:<id>' для бара (id могут пересекаться).
async function catalog() {
  const raw = await loadRaw();
  const dm = localDayMin();
  const out = [];
  const push = (source, prefix, categories) => {
    for (const cat of categories || []) {
      for (const it of cat.items || []) {
        if (it.hidden) continue;
        const item = {
          sku: `${prefix}:${it.id}`,
          source,
          id: it.id,
          cat: cat.name,
          catId: cat.id,
          emoji: cat.emoji || '',
          name: it.name,
          price: it.price,                 // полная цена
          saleDay: it.saleDay,
          salePrice: it.salePrice,
          desc: it.desc || '',
          unit: it.weight || it.volume || '',
          img: it.img || '',
        };
        item.livePrice = livePriceFor(item, raw, dm);  // цена с акциями
        out.push(item);
      }
    }
  };
  push('kitchen', 'k', raw.kitchen);
  push('bar', 'b', raw.bar);
  return out;
}

async function findBySku(sku) {
  const all = await catalog();
  return all.find((i) => i.sku === sku) || null;
}

// Простой нечёткий поиск по названию/категории/описанию (рус).
function norm(s) {
  return String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9 ]/gi, ' ').trim();
}

async function search(query, limit = 12) {
  const q = norm(query);
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);
  const all = await catalog();
  const scored = all.map((it) => {
    const hayName = norm(it.name);
    const hayAll = norm(`${it.name} ${it.cat} ${it.desc}`);
    let score = 0;
    for (const t of terms) {
      if (hayName.includes(t)) score += 3;
      else if (hayAll.includes(t)) score += 1;
    }
    if (hayName === q) score += 5;
    return { it, score };
  }).filter((x) => x.score > 0);
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((x) => x.it);
}

// Порог бесплатной доставки берём из menu.json (настраивается в «Акциях»).
async function freeDelivery() {
  const raw = await loadRaw();
  const fd = (raw.promos && raw.promos.freeDelivery) || {};
  return {
    enabled: fd.enabled !== false,
    minSum: typeof fd.minSum === 'number' ? fd.minSum : 25000,
  };
}

async function categories() {
  const all = await catalog();
  const map = new Map();
  for (const it of all) {
    if (!map.has(it.cat)) map.set(it.cat, { name: it.cat, emoji: it.emoji, source: it.source, count: 0 });
    map.get(it.cat).count++;
  }
  return [...map.values()];
}

module.exports = { catalog, findBySku, search, categories, loadRaw, freeDelivery };
