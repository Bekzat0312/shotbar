// Публичный эндпоинт: по номеру телефона вернуть профиль клиента для автозаполнения
// корзины на сайте (имя, адрес) и данные бонусов (баланс, % кэшбэка, лимит списания).
const customers = require('./lib/customers');
const bonus = require('./lib/bonus');
const settings = require('./lib/settings');
const otp = require('./lib/otp');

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

    // ПДн (имя/адрес/дата рождения/бонусный баланс) отдаём только подтверждённому
    // владельцу номера — иначе любой может перебором номеров собрать базу гостей.
    const tokenOk = payload.otpToken ? otp.verifyToken(payload.otpToken, ten) : false;
    const verified = !!(p && p.phoneVerified) || tokenOk || await otp.isVerified(ten);

    const lifetime = verified && p ? p.totalSpent : 0;
    const balance = verified && p ? p.bonusBalance : 0;

    return json(200, {
      found: !!p,
      name: verified ? ((p && p.name) || '') : '',
      address: verified ? ((p && p.address) || '') : '',
      bonusBalance: Math.floor(balance || 0),
      bonusExpiresAt: verified ? ((p && p.bonusExpiresAt) || null) : null,
      cashbackPercent: bonus.cashbackPercent(lifetime),
      redeemMaxPct: bonus.cfg().redeemMaxPct,
      bonusEnabled: bonus.cfg().enabled,
      redSurchargePct: parseFloat(settings.get('KASPI_RED_SURCHARGE_PCT')) || 0,
      cardEnabled: String(settings.get('HALYK_ENABLED') || 'off') === 'on',
      birthday: verified ? ((p && p.birthday) || '') : '',
      verified,
      otpEnabled: String(settings.get('OTP_ENABLED') || 'off') === 'on',
    });
  } catch (e) {
    // не валим корзину — возвращаем пустой профиль
    return json(200, { found: false, name: '', address: '', bonusBalance: 0,
      cashbackPercent: 5, redeemMaxPct: 50, bonusEnabled: true });
  }
};
