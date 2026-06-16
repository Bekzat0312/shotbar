// ===== БОНУСЫ В КОРЗИНЕ: телефон первым, автозаполнение, баннер баллов =====
window._profile = null;
window._pointsToUse = 0;
let _lookupTimer = null, _lastLookupPhone = '';

window._verified = false; window._otpToken = null; window._verifiedPhone = '';

function setFieldsEnabled(on) {
  ['fname', 'faddr', 'fbday'].forEach(id => { const el = document.getElementById(id); if (el) el.disabled = !on; });
  if (on) {
    const nameEl = document.getElementById('fname'), addrEl = document.getElementById('faddr');
    if (nameEl && nameEl.placeholder.indexOf('Сначала') === 0) nameEl.placeholder = 'Ваше имя';
    if (addrEl && addrEl.placeholder.indexOf('Сначала') === 0) addrEl.placeholder = 'Улица, дом, квартира';
  }
}

// ── Дата рождения свободным вводом: маска ДД.ММ.ГГГГ ⇄ ISO YYYY-MM-DD ──
function maskBday(v) {
  const d = String(v || '').replace(/\D/g, '').slice(0, 8);
  let out = d.slice(0, 2);
  if (d.length > 2) out += '.' + d.slice(2, 4);
  if (d.length > 4) out += '.' + d.slice(4, 8);
  return out;
}
function bdayToISO(s) { // "ДД.ММ.ГГГГ" → "YYYY-MM-DD" (или '' если некорректно)
  const d = String(s || '').replace(/\D/g, '');
  if (d.length !== 8) return '';
  const dd = d.slice(0, 2), mm = d.slice(2, 4), yyyy = d.slice(4, 8);
  const day = +dd, mon = +mm, yr = +yyyy;
  if (mon < 1 || mon > 12 || day < 1 || day > 31 || yr < 1900 || yr > 2100) return '';
  return `${yyyy}-${mm}-${dd}`;
}
function isoToBday(iso) { // "YYYY-MM-DD" → "ДД.ММ.ГГГГ"
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
}

function autofillProfile() {
  const data = window._profile || {};
  const nameEl = document.getElementById('fname'), addrEl = document.getElementById('faddr'), bdayEl = document.getElementById('fbday');
  if (data.name && nameEl && !nameEl.value) { nameEl.value = data.name; sessionStorage.setItem('chechil_fname', data.name); }
  if (data.address && addrEl && !addrEl.value) { addrEl.value = data.address; sessionStorage.setItem('chechil_faddr', data.address); }
  if (data.birthday && bdayEl && !bdayEl.value) { const b = isoToBday(data.birthday); bdayEl.value = b; sessionStorage.setItem('chechil_fbday', b); }
}

function onPhoneInput() {
  const phoneEl = document.getElementById('fphone');
  if (!phoneEl) return;
  const digits = phoneEl.value.replace(/\D/g, '');
  const valid = digits.length === 10 && digits[0] === '7';

  // Сменился номер → сбрасываем подтверждение
  if (digits !== window._verifiedPhone) { window._verified = false; window._otpToken = null; }

  if (!valid) {
    setFieldsEnabled(true);
    window._profile = null; window._pointsToUse = 0;
    renderOtpArea('hidden'); renderBonusBanner();
    return;
  }
  if (digits === _lastLookupPhone) return;
  _lastLookupPhone = digits;

  clearTimeout(_lookupTimer);
  renderOtpArea('loading'); // звёздочка загрузки, пока ищем номер в базе
  _lookupTimer = setTimeout(async () => {
    try {
      const r = await fetch('/.netlify/functions/customer-lookup', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: digits }),
      });
      const data = await r.json();
      window._profile = data;
      window._pointsToUse = 0;

      // Только подтверждённый код (сейчас или ранее, до 60 дней) открывает автозаполнение —
      // одного факта «номер уже заказывал» недостаточно, иначе ПДн можно собрать перебором номеров.
      const verified = !!(data.verified || window._verified);
      const needOtp = data.otpEnabled && !verified;
      if (needOtp) {
        setFieldsEnabled(false);
        renderOtpArea('initial');
      } else {
        setFieldsEnabled(true);
        autofillProfile();
        renderOtpArea(verified && data.otpEnabled ? 'done' : 'hidden');
      }
      renderBonusBanner();
      renderPayMethods();
    } catch (e) { renderOtpArea('hidden'); }
  }, 350);
}

// ── OTP: отправка и проверка кода ──
function renderOtpArea(state, extra) {
  extra = extra || {};
  const el = document.getElementById('otp-area'); if (!el) return;
  if (state === 'hidden') { el.innerHTML = ''; return; }
  if (state === 'loading') {
    el.innerHTML = '<div style="display:flex;align-items:center;gap:9px;padding:8px 2px;color:var(--text-muted,#888);font-size:13px"><span style="font-size:18px;display:inline-block;animation:starSpin 1s linear infinite">⭐</span> Проверяем номер…</div>';
    return;
  }
  if (state === 'done') {
    el.innerHTML = '<div style="background:rgba(26,138,58,.12);color:#1a8a3a;border-radius:12px;padding:10px 12px;font-size:13px;font-weight:700;margin:2px 0 8px">✅ Номер подтверждён</div>';
    return;
  }
  const box = s => `<div style="background:var(--gray2,#f0f0f0);border-radius:12px;padding:12px;margin:2px 0 8px;color:var(--black)">${s}</div>`;
  if (state === 'initial') {
    el.innerHTML = box(`<div style="font-size:13px;margin-bottom:8px">📲 Подтвердите номер — отправим код в Telegram</div>
      <button type="button" class="geo-btn" onclick="sendOtp(this)" style="width:100%">Получить код</button>
      <div id="otp-msg" style="font-size:12px;margin-top:6px"></div>`);
    return;
  }
  if (state === 'code') {
    const dev = extra.devCode ? `<div style="font-size:12px;color:#c47d00;margin-top:7px">🧪 Тест-режим, код: <b>${extra.devCode}</b></div>` : '';
    el.innerHTML = box(`<div style="font-size:13px;margin-bottom:8px">Введите код из Telegram:</div>
      <div style="display:flex;gap:8px">
        <input type="tel" id="fotp" inputmode="numeric" maxlength="6" placeholder="● ● ● ● ● ●" autocomplete="one-time-code" style="flex:1;letter-spacing:3px;font-size:16px;text-align:center">
        <button type="button" class="geo-btn" onclick="verifyOtp()">Подтвердить</button>
      </div>
      <div id="otp-msg" style="font-size:12px;margin-top:6px"></div>
      <button type="button" onclick="sendOtp(this)" style="background:none;border:none;color:var(--text-muted,#888);font-size:12px;margin-top:6px;cursor:pointer;padding:0">Отправить код заново</button>${dev}`);
    setTimeout(() => { const f = document.getElementById('fotp'); if (f) f.focus(); }, 50);
    return;
  }
}

async function sendOtp(btn) {
  const digits = (document.getElementById('fphone')?.value || '').replace(/\D/g, '');
  if (digits.length !== 10) return;
  if (btn) { btn.disabled = true; btn.style.opacity = .6; }
  try {
    const r = await fetch('/.netlify/functions/otp-send', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: '+7' + digits }) });
    const data = await r.json();
    if (data.ok) { renderOtpArea('code', { devCode: data.devCode }); }
    else if (data.disabled) { window._verified = true; window._verifiedPhone = digits; setFieldsEnabled(true); autofillProfile(); renderOtpArea('hidden'); }
    else { renderOtpArea('initial'); const m = document.getElementById('otp-msg'); if (m) { m.style.color = '#c0392b'; m.textContent = '✕ ' + (data.reason || 'не удалось отправить'); } }
  } catch (e) { const m = document.getElementById('otp-msg'); if (m) m.textContent = 'Ошибка сети'; if (btn) { btn.disabled = false; btn.style.opacity = 1; } }
}

async function verifyOtp() {
  const digits = (document.getElementById('fphone')?.value || '').replace(/\D/g, '');
  const code = (document.getElementById('fotp')?.value || '').trim();
  const msg = document.getElementById('otp-msg');
  if (code.length < 4) { if (msg) { msg.style.color = '#c0392b'; msg.textContent = 'Введите код'; } return; }
  if (msg) { msg.style.color = '#888'; msg.textContent = 'Проверяем…'; }
  try {
    const r = await fetch('/.netlify/functions/otp-verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: '+7' + digits, code }) });
    const data = await r.json();
    if (data.ok) {
      window._verified = true; window._otpToken = data.token; window._verifiedPhone = digits;
      // Первый ответ customer-lookup не содержал ПДн (номер ещё не был подтверждён) —
      // перезапрашиваем профиль с токеном, чтобы получить имя/адрес/баланс для автозаполнения.
      try {
        const r2 = await fetch('/.netlify/functions/customer-lookup', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ phone: digits, otpToken: data.token }),
        });
        window._profile = await r2.json();
      } catch (e) {}
      renderOtpArea('done'); setFieldsEnabled(true); autofillProfile(); renderBonusBanner();
    } else { if (msg) { msg.style.color = '#c0392b'; msg.textContent = '✕ ' + (data.reason || 'неверный код'); } }
  } catch (e) { if (msg) msg.textContent = 'Ошибка сети'; }
}

function renderBonusBanner() {
  const el = document.getElementById('bonus-banner');
  if (!el) return;
  const p = window._profile, total = window._cartTotal || 0;
  const discount = (window._promo && window._promo.discount) || 0;
  const afterPromo = Math.max(0, total - discount);
  const hasBonus = !!(p && p.bonusEnabled);
  if (!hasBonus && discount <= 0) { el.innerHTML = ''; return; }

  const pct = hasBonus ? (p.cashbackPercent || 0) : 0;
  const balance = hasBonus ? (p.bonusBalance || 0) : 0;
  const earn = Math.floor(afterPromo * pct / 100);
  let expHint = '';
  if (balance > 0 && p.bonusExpiresAt) {
    const d = new Date(p.bonusExpiresAt);
    expHint = ` · сгорят ${d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit' })}`;
  }

  let h = '<div style="background:linear-gradient(135deg,#fff3cd,#ffe79a);border-radius:14px;padding:12px 14px;margin:4px 0 10px;color:#5a4500">';
  if (discount > 0) {
    h += `<div style="font-weight:700;font-size:13px">🎟 Промокод ${window._promo.code}: <b>−${discount.toLocaleString('ru-RU')} ₸</b></div>`;
  }
  if (hasBonus) {
    h += `<div style="display:flex;justify-content:space-between;font-weight:700;font-size:13px;${discount > 0 ? 'margin-top:6px' : ''}"><span>⭐ Кэшбэк ${pct}%</span><span>Баланс: ${balance.toLocaleString('ru-RU')} б.${expHint}</span></div>`;
    h += `<div style="margin-top:6px;font-size:13px">За заказ начислим <b>+${earn.toLocaleString('ru-RU')}</b> баллов 🎁</div>`;
    if (balance > 0) h += `<div style="margin-top:5px;font-size:12px;opacity:.8">💡 Списать баллы или накопить — выберете в боте</div>`;
  }
  h += '</div>';
  el.innerHTML = h;
}

window._promo = null;
function hasAppliedPromo() {
  return !!(window._promo && Number(window._promo.discount || 0) > 0);
}
async function applyPromo(silent) {
  const inp = document.getElementById('fpromo');
  const msg = document.getElementById('promo-msg');
  const code = (inp ? inp.value : '').trim().toUpperCase();
  if (!code) {
    window._promo = null;
    if (msg) msg.textContent = '';
    sessionStorage.removeItem('chechil_fpromo');
    if (!silent && isCartOpen) { renderSheet(); updateUI(); } else { renderBonusBanner(); if(document.getElementById("pay-methods")) renderPayMethods(); updateUI(); }
    return;
  }
  sessionStorage.setItem('chechil_fpromo', code);
  const items = [];
  for (const [idStr, q] of Object.entries(cart)) { const sku = cartSkuFor(+idStr); if (sku) items.push({ sku, qty: q }); }
  const customer = { phone: document.getElementById('fphone')?.value || '' };
  try {
    const r = await fetch('/.netlify/functions/promo-check', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, items, customer }),
    });
    const data = await r.json();
    if (data.valid) {
      window._promo = { code, discount: data.discount, label: data.label, autoAddSku: data.autoAdd ? (cartSkuFor(+data.autoAdd.id) || null) : null };
      // Акционный товар сам добавляется в корзину при применении кода
      if (data.autoAdd && data.autoAdd.id != null) {
        const aid = +data.autoAdd.id, aq = Math.max(1, data.autoAdd.qty || 1);
        if ((cart[aid] || 0) < aq) { cart[aid] = aq; refreshCard(aid); }
      }
      if (msg) {
        msg.style.color = '#1a8a3a';
        msg.textContent = `✓ ${data.label} · −${data.discount.toLocaleString('ru-RU')} ₸` + (data.autoAdd ? ` · 🎁 ${data.autoAdd.name} добавлен` : '');
      }
    } else {
      window._promo = null;
      if (msg) { msg.style.color = '#c0392b'; msg.textContent = '✕ ' + (data.reason || 'не подошёл'); }
    }
  } catch (e) { window._promo = null; }
  if (!silent && isCartOpen) { renderSheet(); updateUI(); } else { renderBonusBanner(); if(document.getElementById("pay-methods")) renderPayMethods(); updateUI(); }
}
// ===== END БОНУСЫ =====

// ===== СПОСОБ ОПЛАТЫ =====
window._payMethod = sessionStorage.getItem('chechil_paymethod') || 'gold';
function renderPayMethods() {
  const el = document.getElementById('pay-methods'); if (!el) return;
  const redPct = (window._profile && window._profile.redSurchargePct) || 7;
  const cardOn = window._profile ? !!window._profile.cardEnabled : false;
  if (!['gold', 'red', 'card'].includes(window._payMethod)) window._payMethod = 'gold';
  if (window._payMethod === 'card' && !cardOn) window._payMethod = 'gold';
  const opts = [
    { id: 'gold', title: 'Kaspi Gold / Карта Казахстана', sub: 'Обычная оплата', accent: '#f3b000',
      brand: 'Kaspi', badge: 'Gold', badgeBg: 'linear-gradient(135deg,#ffd54a,#f3a400)', badgeColor: '#3a2c00' },
    { id: 'red', title: 'Kaspi Red', sub: 'Рассрочка +' + redPct + '%', accent: '#f14635',
      brand: 'Kaspi', badge: 'RED', badgeBg: 'linear-gradient(135deg,#ff5a47,#e0301f)', badgeColor: '#fff' },
  ];
  if (cardOn) opts.push({ id: 'card', title: 'Картой онлайн', sub: 'Visa / Mastercard', accent: '#2aa05a',
    brand: 'Visa', badge: 'MC', badgeBg: 'linear-gradient(135deg,#34c06b,#1f8a4c)', badgeColor: '#fff' });
  const btns = opts.map(o => {
    const sel = window._payMethod === o.id;
    return `<button type="button" onclick="selectPay('${o.id}')" style="display:flex;align-items:center;gap:11px;text-align:left;padding:12px;border:2px solid ${sel ? o.accent : 'var(--gray2,#ddd)'};border-radius:14px;background:${sel ? o.accent + '14' : 'transparent'};color:var(--black);cursor:pointer;transition:border-color .15s,background .15s">
      <span style="flex-shrink:0;display:inline-flex;align-items:center;gap:4px;font-weight:800;font-size:11px;line-height:1;padding:6px 9px;border-radius:9px;background:${o.badgeBg};color:${o.badgeColor};box-shadow:0 1px 4px rgba(0,0,0,.15)">${o.brand}<span style="font-size:10px;opacity:.92">${o.badge}</span></span>
      <span style="flex:1;min-width:0"><b style="font-size:13.5px;display:block;line-height:1.25;color:var(--black)">${o.title}</b><span style="font-size:12px;color:var(--text-muted,#888)">${o.sub}</span></span>
      <span style="flex-shrink:0;width:20px;height:20px;border-radius:50%;border:2px solid ${sel ? o.accent : '#999'};display:flex;align-items:center;justify-content:center">${sel ? `<span style="width:10px;height:10px;border-radius:50%;background:${o.accent}"></span>` : ''}</span>
    </button>`;
  }).join('');
  // Итог к оплате с учётом промокода и наценки Red
  const afterPromo = Math.max(0, (window._cartTotal || 0) - ((window._promo && window._promo.discount) || 0));
  let payTotal = afterPromo, note = '';
  if (window._payMethod === 'red') {
    const sur = Math.round(afterPromo * redPct / 100);
    payTotal = afterPromo + sur;
    note = ` · +${sur.toLocaleString('ru-RU')} ₸ за рассрочку`;
  }
  el.innerHTML = `<div class="pm-opts">${btns}</div>
    <div class="pm-total" style="color:var(--black)">К оплате: ${payTotal.toLocaleString('ru-RU')} ₸<span style="font-weight:400;font-size:12px;color:var(--text-muted,#888)">${note}</span></div>`;
}
function selectPay(m) { window._payMethod = m; sessionStorage.setItem('chechil_paymethod', m); renderPayMethods(); }
// ===== END СПОСОБ ОПЛАТЫ =====

async function sendOrderViaBot(btn) {
  const items = [];
  for (const [idStr, q] of Object.entries(cart)) {
    const sku = cartSkuFor(+idStr);
    if (sku) items.push({ sku, qty: q });
  }
  if (!items.length) { toast('Корзина пуста'); return; }
  const fname = document.getElementById('fname')?.value?.trim() || '';
  const fphone = document.getElementById('fphone')?.value?.trim() || '';
  const digits = fphone.replace(/\D/g, '');

  // Имя: только буквы (кирилл/латин), мин 2 символа
  if (!fname || fname.length < 2) { toast('Укажите имя'); return; }
  if (!/^[a-zA-Zа-яёА-ЯЁ\s\-']+$/.test(fname)) { toast('Имя должно содержать только буквы'); return; }

  // Телефон: ровно 10 цифр, начинается с 7 (казахстанский номер: 7ХХ ХХХ ХХ ХХ)
  if (!digits || digits.length !== 10 || digits[0] !== '7') {
    toast('Введите номер: 10 цифр начиная с 7 (напр. 7081234567)'); return;
  }

  // Подтверждение телефона (если включено и номер не в базе и ещё не пройдено)
  if (window._profile && window._profile.otpEnabled && !window._profile.verified && !window._profile.found && !window._verified) {
    toast('Подтвердите номер кодом из Telegram'); return;
  }

  // Адрес: обязателен для доставки
  const faddr = document.getElementById('faddr')?.value?.trim() || '';
  if (mode === 'delivery' && faddr.length < 5) { toast('Укажите адрес доставки'); return; }

  const fcomment = document.getElementById('fcomment')?.value?.trim() || '';
  const fbday = document.getElementById('fbday')?.value || '';
  const customer = { name: fname, phone: '+7' + digits, address: faddr, comment: fcomment, birthday: bdayToISO(fbday) };

  // 1) Отслеживающий бот — учёт всех заказов с сайта
  notifyTrackingBot(buildOrderLines());

  // 2) ИИ-бот — открыть Telegram с уже собранной корзиной
  if (btn) { btn.disabled = true; btn.style.opacity = .6; }
  try {
    const res = await fetch('/.netlify/functions/cart-handoff', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items, customer, pointsUsed: window._pointsToUse || 0, promoCode: (window._promo && window._promo.code) || '', promoDiscount: (window._promo && window._promo.discount) || 0, promoAutoAddSku: (window._promo && window._promo.autoAddSku) || null, paymentMethod: window._payMethod || 'gold', otpToken: window._otpToken || '' }),
    });
    const data = await res.json();
    if (!res.ok || !data.url) throw new Error(data.error || 'сервис недоступен');
    window.location.href = data.url; // открыть Telegram-бота с заказом
  } catch (e) {
    toast('Не удалось открыть бота: ' + e.message);
    if (btn) { btn.disabled = false; btn.style.opacity = 1; }
  }
}


