// Загрузка и поиск по меню CHECHIL.
// Берём menu.json по публичному URL (он отдаётся с Cache-Control: no-store),
// чтобы бот всегда видел актуальное меню после Export из админки.
const settings = require('./settings');

let _cache = null;
let _cacheAt = 0;
const TTL = 60 * 1000; // 1 минута на инстанс функции

async function loadRaw() {
  const now = Date.now();
  if (_cache && now - _cacheAt < TTL) return _cache;
  const url = settings.get('MENU_URL') || 'https://chechil-uralsk.ru/menu.json';
  const res = await fetch(url + '?t=' + now);
  if (!res.ok) throw new Error(`Не удалось загрузить меню (${res.status})`);
  _cache = await res.json();
  _cacheAt = now;
  return _cache;
}

// Плоский каталог: [{ sku, source, id, cat, name, price, desc, unit, img }]
// sku = 'k:<id>' для кухни, 'b:<id>' для бара (id могут пересекаться).
async function catalog() {
  const raw = await loadRaw();
  const out = [];
  const push = (source, prefix, categories) => {
    for (const cat of categories || []) {
      for (const it of cat.items || []) {
        if (it.hidden) continue;
        out.push({
          sku: `${prefix}:${it.id}`,
          source,
          id: it.id,
          cat: cat.name,
          emoji: cat.emoji || '',
          name: it.name,
          price: it.price,
          desc: it.desc || '',
          unit: it.weight || it.volume || '',
          img: it.img || '',
        });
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
