// Публичный эндпоинт: по номеру телефона вернуть профиль клиента для автозаполнения
// корзины на сайте (имя, адрес) и данные бонусов (баланс, % кэшбэка, лимит списания).
const customers = require('./lib/customers');
const bonus = require('./lib/bonus');
const settings = require('./lib/settings');

function json(code, body) {
  return {
    statusCode: code,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    body: JSON.stringify(body),
  };
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed' });
  try {
    await settings.refresh();
    let payload;
    try { payload = JSON.parse(event.body || '{}'); } catch (e) { return json(400, { error: 'bad json' }); }

    const digits = String(payload.phone || '').replace(/\D/g, '');
    // нормализуем к 10-значному казахстанскому
    const ten = digits.length === 11 ? digits.slice(1) : digits;
    if (ten.length !== 10 || ten[0] !== '7') {
      return json(200, { found: false, name: '', address: '', bonusBalance: 0,
        cashbackPercent: bonus.cashbackPercent(0), redeemMaxPct: bonus.cfg().redeemMaxPct, bonusEnabled: bonus.cfg().enabled });
    }

    const p = await customers.getByPhone(ten);
    const lifetime = p ? p.totalSpent : 0;
    const balance = p ? p.bonusBalance : 0;

    return json(200, {
      found: !!p,
      name: (p && p.name) || '',
      address: (p && p.address) || '',
      bonusBalance: Math.floor(balance || 0),
      bonusExpiresAt: (p && p.bonusExpiresAt) || null,
      cashbackPercent: bonus.cashbackPercent(lifetime),
      redeemMaxPct: bonus.cfg().redeemMaxPct,
      bonusEnabled: bonus.cfg().enabled,
      redSurchargePct: parseFloat(settings.get('KASPI_RED_SURCHARGE_PCT')) || 0,
      freedomEnabled: String(settings.get('FREEDOMPAY_ENABLED') || 'off') === 'on',
      birthday: (p && p.birthday) || '',
      verified: !!(p && p.phoneVerified) || await require('./lib/otp').isVerified(ten),
      otpEnabled: String(settings.get('OTP_ENABLED') || 'off') === 'on',
    });
  } catch (e) {
    // не валим корзину — возвращаем пустой профиль
    return json(200, { found: false, name: '', address: '', bonusBalance: 0,
      cashbackPercent: 5, redeemMaxPct: 50, bonusEnabled: true });
  }
};
