// ─── Вкладка «Баланс» ───

async function renderBalancePage() {
  const content = document.getElementById('content');
  content.innerHTML = `<div style="max-width:760px;margin:0 auto">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;flex-wrap:wrap;gap:8px">
      <div style="font-size:15px;font-weight:700">Баланс сервисов</div>
      <button onclick="renderBalancePage()" style="padding:5px 14px;border-radius:8px;border:.5px solid rgba(0,0,0,.12);background:#fff;font-size:12px;cursor:pointer;font-family:inherit">↻ Обновить</button>
    </div>
    <div id="balance-cards" style="display:grid;gap:16px">
      ${_balSkeleton('Telegram Gateway')}
      ${_balSkeleton('DeepSeek API')}
      ${_balSkeleton('Kaspi Pay · proverkacheka.kz')}
    </div>
  </div>`;

  let data;
  try {
    const res = await fetch('/.netlify/functions/balance-check', { credentials: 'same-origin' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (e) {
    content.innerHTML = `<div class="empty"><div class="eem">⚠️</div><h3>Не удалось загрузить данные</h3><p>${escH(e.message)}</p></div>`;
    return;
  }

  document.getElementById('balance-cards').innerHTML = [
    _balTgCard(data.telegram_gateway),
    _balDsCard(data.deepseek),
    _balPchCard(data.proverkacheka),
  ].join('');
}

function _balSkeleton(title) {
  return `<div style="background:#fff;border-radius:14px;padding:20px;border:1px solid #eee">
    <div style="font-weight:600;font-size:14px;margin-bottom:12px;color:#ccc">${escH(title)}</div>
    <div style="color:#ddd;font-size:13px">Загрузка…</div>
  </div>`;
}

function _balBadge(configured, ok) {
  if (!configured) return `<span style="background:#f5f5f5;color:#aaa;border-radius:20px;padding:3px 11px;font-size:11px;font-weight:600">Не настроено</span>`;
  if (!ok)         return `<span style="background:#fee2e2;color:#dc2626;border-radius:20px;padding:3px 11px;font-size:11px;font-weight:600">● Ошибка</span>`;
  return             `<span style="background:#dcfce7;color:#16a34a;border-radius:20px;padding:3px 11px;font-size:11px;font-weight:600">● Активен</span>`;
}

function _balTopupBtn(label, url) {
  return `<a href="${url}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;background:var(--y,#f5c518);color:#222;border-radius:8px;padding:7px 16px;font-size:13px;font-weight:700;text-decoration:none">${escH(label)} ↗</a>`;
}

function _balSettingsBtn() {
  return `<button onclick="switchTab('bot')" style="display:inline-flex;align-items:center;gap:5px;background:#f5f5f5;color:#555;border-radius:8px;padding:7px 14px;font-size:13px;font-weight:600;border:none;cursor:pointer;font-family:inherit">Настройки</button>`;
}

function _balCard(icon, iconBg, title, subtitle, badge, body, buttons) {
  return `<div style="background:#fff;border-radius:14px;padding:20px;border:1px solid #eee">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;flex-wrap:wrap;gap:8px">
      <div style="display:flex;align-items:center;gap:11px">
        <div style="width:40px;height:40px;border-radius:12px;background:${iconBg};display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">${icon}</div>
        <div>
          <div style="font-weight:700;font-size:15px">${escH(title)}</div>
          <div style="font-size:11px;color:#999;margin-top:1px">${escH(subtitle)}</div>
        </div>
      </div>
      ${badge}
    </div>
    ${body}
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">${buttons}</div>
  </div>`;
}

function _balTgCard(d) {
  const ok = d.configured && !d.error;
  let body;
  if (!d.configured) {
    body = `<div style="font-size:12px;color:#aaa;margin-bottom:14px">Токен не задан — перейдите в Настройки → Бот</div>`;
  } else if (d.error) {
    body = `<div style="font-size:12px;color:#dc2626;margin-bottom:14px">⚠️ ${escH(d.error)}</div>`;
  } else if (d.available_balance != null) {
    body = `<div style="font-size:32px;font-weight:800;letter-spacing:-.5px;margin-bottom:2px">$${escH(String(d.available_balance))}</div>
      <div style="font-size:11px;color:#888;margin-bottom:16px">Доступный баланс · USD</div>`;
  } else {
    body = `<div style="font-size:12px;color:#aaa;margin-bottom:14px">Баланс недоступен</div>`;
  }
  return _balCard('✈️', '#229ED9', 'Telegram Gateway', 'OTP — подтверждение номера',
    _balBadge(d.configured, ok), body,
    _balTopupBtn('Пополнить', 'https://gateway.telegram.org') + ' ' + _balSettingsBtn());
}

function _balDsCard(d) {
  const ok = d.configured && !d.error && !d.skip && d.is_available !== false;
  let body;
  if (!d.configured || d.skip) {
    body = `<div style="font-size:12px;color:#aaa;margin-bottom:14px">${d.skip ? 'LLM не настроен на DeepSeek' : 'API-ключ не задан — перейдите в Настройки → Бот'}</div>`;
  } else if (d.error) {
    body = `<div style="font-size:12px;color:#dc2626;margin-bottom:14px">⚠️ ${escH(d.error)}</div>`;
  } else if (d.balance_infos && d.balance_infos.length) {
    const b = d.balance_infos[0];
    const sym = b.currency === 'CNY' ? '¥' : b.currency === 'USD' ? '$' : (b.currency + ' ');
    body = `<div style="font-size:32px;font-weight:800;letter-spacing:-.5px;margin-bottom:2px">${sym}${escH(String(b.total_balance || '0'))}</div>
      <div style="font-size:11px;color:#888;margin-bottom:4px">Общий баланс · ${escH(b.currency || '')}</div>
      <div style="font-size:11px;color:#aaa;margin-bottom:4px">Пополнено: ${sym}${escH(String(b.topped_up_balance || '0'))} &nbsp;·&nbsp; Подарочный: ${sym}${escH(String(b.granted_balance || '0'))}</div>
      <div style="font-size:11px;margin-bottom:14px">${d.is_available === false ? '<span style="color:#dc2626">● API недоступен</span>' : '<span style="color:#16a34a">● API доступен</span>'}</div>`;
  } else {
    body = `<div style="font-size:12px;color:#aaa;margin-bottom:14px">Баланс недоступен</div>`;
  }
  return _balCard('🤖', '#4B5EDB', 'DeepSeek API', 'ИИ-бот заказов в Telegram',
    _balBadge(d.configured && !d.skip, ok), body,
    _balTopupBtn('Пополнить', 'https://platform.deepseek.com/top_up') + ' ' + _balSettingsBtn());
}

function _balPchCard(d) {
  const ok = d.configured && !d.error;
  let body;
  if (!d.configured) {
    body = `<div style="font-size:12px;color:#aaa;margin-bottom:14px">API-ключ не задан — перейдите в Настройки → Бот</div>`;
  } else if (d.error) {
    body = `<div style="font-size:12px;color:#dc2626;margin-bottom:14px">⚠️ ${escH(d.error)}</div>`;
  } else {
    body = `<div style="font-size:12px;color:#888;margin-bottom:14px">Подключено. Баланс и статистику смотрите в личном кабинете.</div>`;
  }
  return _balCard('💳', '#FF5500', 'Kaspi Pay', 'pay.proverkacheka.kz',
    _balBadge(d.configured, ok), body,
    _balTopupBtn('Личный кабинет', 'https://pay.proverkacheka.kz') + ' ' + _balSettingsBtn());
}
