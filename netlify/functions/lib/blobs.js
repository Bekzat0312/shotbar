// Обёртка над Netlify Blobs.
// В норме на Netlify Blobs конфигурируется автоматически. Если авто-конфигурация
// недоступна (ошибка «environment has not been configured to use Netlify Blobs»),
// используем ручные креды из env:
//   BLOBS_SITE_ID — Site ID (Netlify → Site configuration → General → Site ID)
//   BLOBS_TOKEN   — Netlify Personal Access Token (User settings → Applications)
const { getStore, connectLambda } = require('@netlify/blobs');

// Функции в Lambda-стиле (exports.handler) получают контекст Blobs только из event.
// Вызывать в начале handler: blobs.connect(event).
function connect(event) {
  try { if (event && typeof connectLambda === 'function') connectLambda(event); }
  catch (e) { console.error('[blobs] connectLambda', e.message); }
}

function store(name) {
  const opts = { name };
  const siteID = process.env.BLOBS_SITE_ID || process.env.NETLIFY_BLOBS_SITE_ID;
  const token = process.env.BLOBS_TOKEN || process.env.NETLIFY_BLOBS_TOKEN;
  if (siteID && token) {
    opts.siteID = siteID;
    opts.token = token;
    opts.consistency = 'strong';
  }
  // Без ручных кредов (режим connectLambda) strong-консистентность недоступна — нужен uncachedEdgeURL.
  return getStore(opts);
}

module.exports = { store, connect };
