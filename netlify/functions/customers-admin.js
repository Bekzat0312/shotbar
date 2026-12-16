// Управление базой клиентов из админки (список / добавить-изменить / удалить).
// Доступ только при действующей сессии (вход через GitHub OAuth).
const { parseCookies, getCookieHeader, requireAdmin, isSameOrigin } = require('./lib/session');
const blobs = require('./lib/blobs');
const customers = require('./lib/customers');
const settings = require('./lib/settings');
const store = require('./lib/store');

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  blobs.connect(event);
  const cookies = parseCookies(getCookieHeader(event));
  if (!requireAdmin(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  if (!isSameOrigin(event)) return json(403, { error: 'forbidden' });
  await settings.refresh();

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}
  const action = body.action || 'list';

  try {
    if (action === 'list') {
      const result = await customers.list({
        search: body.search || '',
        page: parseInt(body.page, 10) || 1,
        pageSize: parseInt(body.pageSize, 10) || 20,
        all: !!body.all,
      });
      return json(200, result);
    }

    if (action === 'save') {
      const chatId = String(body.chatId || '').trim();
      if (!chatId) return json(400, { error: 'Укажите chatId (узнать: команда /id в боте)' });
      let c = await customers.get(chatId);
      if (!c) c = customers.empty(chatId);
      if (body.name !== undefined) c.name = String(body.name);
      if (body.phone !== undefined) c.phone = String(body.phone);
      if (body.address !== undefined) c.address = String(body.address);
      if (body.birthday !== undefined) c.birthday = String(body.birthday);
      if (body.bonusBalance !== undefined) {
        const bal = Math.max(0, Math.floor(Number(body.bonusBalance) || 0));
        c.bonusLots = bal > 0 ? [{ amount: bal, earnedAt: Date.now() }] : [];
        c.bonusBalance = bal;
      }
      await customers.save(c);
      return json(200, { ok: true });
    }

    if (action === 'delete') {
      const chatId = String(body.chatId || '');
      if (chatId) {
        try { await customers.remove(chatId); } catch (e) {}
        // Память диалога бота — иначе ИИ продолжит «помнить» старые баллы из переписки
        try { await blobs.store('tg-conversations').delete(chatId); } catch (e) {}
      }
      return json(200, { ok: true });
    }

    if (action === 'get_orders') {
      const chatId = String(body.chatId || '').trim();
      if (!chatId) return json(400, { error: 'Укажите chatId' });
      const c = await customers.get(chatId);
      if (!c || !(c.orderIds || []).length) return json(200, { orders: [] });
      const fetched = await Promise.all(c.orderIds.map(id => store.getOrder(id).catch(() => null)));
      const orders = fetched
        .filter(Boolean)
        .sort((a, b) => (b.paidAt || b.createdAt || 0) - (a.paidAt || a.createdAt || 0));
      return json(200, { orders });
    }

    return json(400, { error: 'unknown action' });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
