// Клиент LLM. Работает с любым OpenAI-совместимым API (DeepSeek, Grok/xAI, OpenAI).
// Настройки берутся из админки (settings): LLM_BASE_URL, LLM_API_KEY, LLM_MODEL.
const settings = require('./settings');

function endpoint() {
  const base = String(settings.get('LLM_BASE_URL') || 'https://api.deepseek.com').replace(/\/+$/, '');
  // допускаем как базу (.../v1), так и полный путь
  if (/\/chat\/completions$/.test(base)) return base;
  if (/\/v1$/.test(base)) return `${base}/chat/completions`;
  return `${base}/v1/chat/completions`;
}

// messages: [{role, content, tool_call_id?, tool_calls?}], tools: OpenAI tool spec
async function chat(messages, tools) {
  const key = settings.get('LLM_API_KEY');
  if (!key) throw new Error('LLM_API_KEY не задан (укажите в админке → Бот)');

  const body = {
    model: settings.get('LLM_MODEL') || 'deepseek-chat',
    messages,
    temperature: 0.4,
  };
  if (tools && tools.length) {
    body.tools = tools;
    body.tool_choice = 'auto';
  }

  const res = await fetch(endpoint(), {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${key}`,
    },
    body: JSON.stringify(body),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = (data && data.error && (data.error.message || data.error)) || JSON.stringify(data).slice(0, 200);
    console.error('[llm] error:', res.status, JSON.stringify(data).slice(0, 500));
    throw new Error(`LLM ${res.status}: ${detail}`);
  }
  return data.choices && data.choices[0] && data.choices[0].message;
}

module.exports = { chat };
