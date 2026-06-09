// Движок бонусной системы CHECHIL. Чистая логика, настраивается из админки.
//
// Модель (по ТЗ):
//  • Кэшбэк зависит от суммы, потраченной за всё время (lifetimeSpent):
//      < TIER1_MAX (100 000₸)            → TIER1_PCT (5%)
//      TIER1_MAX … TIER2_MAX (300 000₸)  → TIER2_PCT (7%)
//      ≥ TIER2_MAX                        → TIER3_PCT (10%)
//  • Списать баллами можно не больше REDEEM_MAX_PCT (50%) от суммы заказа.
//    (1 балл = 1 ₸. Чтобы потратить 10 000 баллов — нужен чек на 20 000₸.)
//  • Баллы начисляются ТОЛЬКО на реальные деньги (без части, оплаченной баллами).
const settings = require('./settings');

function num(key, def) {
  const n = parseFloat(settings.get(key));
  return Number.isFinite(n) ? n : def;
}

function cfg() {
  return {
    enabled: String(settings.get('BONUS_ENABLED') || 'on') !== 'off',
    t1max: num('BONUS_TIER1_MAX', 100000),
    t1pct: num('BONUS_TIER1_PCT', 5),
    t2max: num('BONUS_TIER2_MAX', 300000),
    t2pct: num('BONUS_TIER2_PCT', 7),
    t3pct: num('BONUS_TIER3_PCT', 10),
    redeemMaxPct: num('BONUS_REDEEM_MAX_PCT', 50),
    ttlDays: num('BONUS_TTL_DAYS', 60),   // баллы живут 2 месяца
  };
}

// % кэшбэка по сумме, потраченной за всё время
function cashbackPercent(lifetimeSpent) {
  const c = cfg();
  if (!c.enabled) return 0;
  const spent = Math.max(0, Number(lifetimeSpent) || 0);
  if (spent >= c.t2max) return c.t3pct;
  if (spent >= c.t1max) return c.t2pct;
  return c.t1pct;
}

// Максимум баллов к списанию: REDEEM_MAX_PCT% от заказа, но не больше баланса
function maxRedeemable(orderTotal, balance) {
  const c = cfg();
  if (!c.enabled) return 0;
  const cap = Math.floor((Number(orderTotal) || 0) * c.redeemMaxPct / 100);
  return Math.max(0, Math.min(Math.floor(Number(balance) || 0), cap));
}

// Начисление = % от реальных денег (orderTotal − списанные баллы)
function accrue(realMoneyPaid, lifetimeSpent) {
  const pct = cashbackPercent(lifetimeSpent);
  return Math.floor(Math.max(0, Number(realMoneyPaid) || 0) * pct / 100);
}

// Полный расчёт для баннера в корзине / превью в боте.
// Возвращает: процент, сколько можно списать, сколько денег к оплате, сколько начислим.
function quote(orderTotal, balance, lifetimeSpent, pointsToUse) {
  const total = Math.max(0, Number(orderTotal) || 0);
  const allowedRedeem = maxRedeemable(total, balance);
  const used = Math.max(0, Math.min(Math.floor(Number(pointsToUse) || 0), allowedRedeem));
  const moneyToPay = total - used;
  const willEarn = accrue(moneyToPay, lifetimeSpent);
  return {
    enabled: cfg().enabled,
    percent: cashbackPercent(lifetimeSpent),
    balance: Math.floor(Number(balance) || 0),
    maxRedeemable: allowedRedeem,
    pointsUsed: used,
    moneyToPay,
    willEarn,
  };
}

// Прогресс до следующего уровня кэшбэка (для баннера)
function nextTier(lifetimeSpent) {
  const c = cfg();
  const spent = Math.max(0, Number(lifetimeSpent) || 0);
  if (spent >= c.t2max) return null; // уже максимум
  if (spent >= c.t1max) return { pct: c.t3pct, need: c.t2max - spent, at: c.t2max };
  return { pct: c.t2pct, need: c.t1max - spent, at: c.t1max };
}

module.exports = { cfg, cashbackPercent, maxRedeemable, accrue, quote, nextTier };
