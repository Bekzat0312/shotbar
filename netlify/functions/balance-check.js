// Проверка балансов внешних сервисов для вкладки «Баланс» в админке.
// Только для авторизованных сессий.
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const settings = require('./lib/settings');

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) {
    return {
      statusCode: 401,
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ error: 'unauthorized' }),
    };
  }
  if (!isSameOrigin(event)) {
    return { statusCode: 403, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ error: 'forbidden' }) };
  }

  await settings.refresh(true);

  const [tg, ds, pch] = await Promise.allSettled([
    checkTelegramGateway(),
    checkDeepSeek(),
    checkProverkacheka(),
  ]);

  return {
    statusCode: 200,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify({
      telegram_gateway: tg.status === 'fulfilled'
        ? tg.value
        : { configured: settings.isSet('TELEGRAM_GATEWAY_TOKEN'), error: tg.reason?.message || 'fetch error' },
      deepseek: ds.status === 'fulfilled'
        ? ds.value
        : { configured: false, error: ds.reason?.message || 'fetch error' },
      proverkacheka: pch.status === 'fulfilled'
        ? pch.value
        : { configured: settings.isSet('PROVERKACHEKA_API_KEY'), error: pch.reason?.message || 'fetch error' },
    }),
  };
};

async function checkTelegramGateway() {
  const token = settings.get('TELEGRAM_GATEWAY_TOKEN');
  if (!token) return { configured: false };
  const res = await fetch('https://gatewayapi.telegram.org/getBalance', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'authorization': 'Bearer ' + token },
    body: '{}',
  });
  const data = await res.json().catch(() => ({}));
  if (!data.ok) return { configured: true, error: data.description || `HTTP ${res.status}` };
  return { configured: true, ...data.result };
}

async function checkDeepSeek() {
  const llmKey = settings.get('LLM_API_KEY');
  const llmBase = String(settings.get('LLM_BASE_URL') || '');
  const adminKey = settings.get('ADMIN_AI_KEY');
  const adminBase = String(settings.get('ADMIN_AI_BASE_URL') || '');

  const botIsDeepSeek = llmBase.includes('deepseek') && !!llmKey;
  const adminIsDeepSeek = adminBase.includes('deepseek') && !!adminKey;

  if (!botIsDeepSeek && !adminIsDeepSeek) {
    const hasKey = !!(llmKey || adminKey);
    return { configured: hasKey, skip: true };
  }

  const key = botIsDeepSeek ? llmKey : adminKey;
  const res = await fetch('https://api.deepseek.com/user/balance', {
    headers: { 'authorization': 'Bearer ' + key },
  });
  if (res.status === 401) return { configured: true, error: 'Неверный ключ API' };
  const data = await res.json().catch(() => ({}));
  if (!res.ok) return { configured: true, error: data.message || `HTTP ${res.status}` };
  return {
    configured: true,
    is_available: data.is_available,
    balance_infos: data.balance_infos || [],
  };
}

async function checkProverkacheka() {
  const key = settings.get('PROVERKACHEKA_API_KEY');
  if (!key) return { configured: false };
  // proverkacheka не имеет публичного balance-endpoint — просто проверяем конфигурацию
  return { configured: true };
}
