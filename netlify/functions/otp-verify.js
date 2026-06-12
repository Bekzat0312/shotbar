// Проверка кода. POST { phone, code } → { ok, token } | { ok:false, reason }
// При успехе помечаем клиента как подтверждённого (phoneVerified).
const otp = require('./lib/otp');
const customers = require('./lib/customers');
const settings = require('./lib/settings');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { ok: false, reason: 'Method not allowed' });
  try {
    await settings.refresh();
    let payload; try { payload = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { ok: false, reason: 'bad json' }); }
    const r = await otp.verifyCode(payload.phone, payload.code);
    if (r.ok) {
      // Сохраняем клиента в Turso сразу при подтверждении номера.
      // Это позволяет не тратить токены SMS/TG Gateway при повторных визитах:
      // customer-lookup найдёт запись (found=true) и не потребует OTP снова.
      const phone = otp.normPhone(payload.phone);
      await customers.ensure('web_' + phone, { phone, phoneVerified: true }).catch(() => {});
    }
    return json(200, r);
  } catch (e) {
    return json(200, { ok: false, reason: 'Сервис недоступен' });
  }
};
