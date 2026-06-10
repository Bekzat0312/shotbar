// Управление базой клиентов из админки (список / добавить-изменить / удалить).
// Доступ только при действующей сессии (вход через GitHub OAuth).
const { parseCookies, getCookieHeader, verifySession } = require('./lib/session');
const blobs = require('./lib/blobs');
const customers = require('./lib/customers');
const settings = require('./lib/settings');

const STORE = 'tg-customers';

function json(code, body) {
  return { statusCode: code, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(body) };
}

exports.handler = async (event) => {
  const cookies = parseCookies(getCookieHeader(event));
  if (!verifySession(cookies.cms_session)) return json(401, { error: 'unauthorized' });
  await settings.refresh();

  let body = {};
  try { body = JSON.parse(event.body || '{}'); } catch (e) {}
  const action = body.action || 'list';

  try {
    if (action === 'list') {
      let listing;
      try { listing = await blobs.store(STORE).list(); }
      catch (e) { return json(200, { customers: [], note: 'Blobs недоступны' }); }
      const out = [];
      for (const b of (listing.blobs || [])) {
        const c = await customers.get(b.key);
        if (c) out.push({
          chatId: c.chatId, name: c.name, phone: c.phone, address: c.address,
          birthday: c.birthday || '', phoneVerified: !!c.phoneVerified,
          totalOrders: c.totalOrders, totalSpent: c.totalSpent,
          bonusBalance: c.bonusBalance, bonusExpiresAt: c.bonusExpiresAt,
          createdAt: c.createdAt || null, orderIds: c.orderIds || [],
        });
      }
      out.sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0));
      return json(200, { customers: out });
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
      if (chatId) { try { await blobs.store(STORE).delete(chatId); } catch (e) {} }
      return json(200, { ok: true });
    }

    return json(400, { error: 'unknown action' });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
