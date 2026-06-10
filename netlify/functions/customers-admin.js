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
      // Читаем сводный индекс (1 запрос) вместо чтения тысяч блобов.
      let idx;
      try { idx = await customers.listIndex(); }
      catch (e) { return json(200, { customers: [], total: 0, page: 1, pageSize: 20, totalPages: 0, note: 'Blobs недоступны' }); }

      let all = Object.values(idx || {});
      // По убыванию суммы трат (лучшие клиенты сверху)
      all.sort((a, b) => (b.totalSpent || 0) - (a.totalSpent || 0));

      // Поиск по имени или телефону
      const q = String(body.search || '').trim().toLowerCase();
      if (q) {
        const qDigits = q.replace(/\D/g, '');
        all = all.filter((c) => {
          const name = String(c.name || '').toLowerCase();
          const phoneDigits = String(c.phone || '').replace(/\D/g, '');
          return name.includes(q) || (qDigits && phoneDigits.includes(qDigits));
        });
      }

      const total = all.length;

      // Экспорт CSV — отдаём всё без пагинации
      if (body.all) return json(200, { customers: all, total, page: 1, pageSize: total, totalPages: 1 });

      const pageSize = Math.min(100, Math.max(1, parseInt(body.pageSize, 10) || 20));
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const page = Math.min(totalPages, Math.max(1, parseInt(body.page, 10) || 1));
      const start = (page - 1) * pageSize;
      const items = all.slice(start, start + pageSize);
      return json(200, { customers: items, total, page, pageSize, totalPages });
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
        // 1) Профиль + индекс по телефону
        try { await customers.remove(chatId); } catch (e) {}
        // 2) Память диалога бота — иначе ИИ продолжит «помнить» старые баллы из переписки
        try { await blobs.store('tg-conversations').delete(chatId); } catch (e) {}
      }
      return json(200, { ok: true });
    }

    return json(400, { error: 'unknown action' });
  } catch (e) {
    return json(500, { error: e.message });
  }
};
