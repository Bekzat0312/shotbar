// Отправка кода подтверждения телефона. POST { phone } → { ok, channel, devCode? }
const otp = require('./lib/otp');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false, reason: 'Method not allowed' });
  try {
    await settings.refresh();
    let payload; try { payload = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { ok: false, reason: 'bad json' }); }
    if (!otp.enabled()) return json(200, { ok: false, reason: 'Подтверждение отключено', disabled: true });
    const r = await otp.sendCode(payload.phone);
    // devCode возвращаем только в test-режиме (для проверки без провайдера)
    return json(200, r);
  } catch (e) {
    return json(200, { ok: false, reason: 'Сервис недоступен' });
  }
};
