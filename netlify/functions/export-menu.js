const { parseCookies, getCookieHeader, verifySession } = require('./lib/session');
const settings = require('./lib/settings');

function json(statusCode, body) {
  return {
    statusCode,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store'
    },
    body: JSON.stringify(body)
  };
}

function toBase64Utf8(str) {
  return Buffer.from(str, 'utf8').toString('base64');
}

async function readJson(res) {
  try { return await res.json(); } catch (e) { return {}; }
}

function gitHubError(status, message) {
  if (status === 401) return 'GitHub не принял GITHUB_TOKEN. Проверьте переменную окружения Netlify.';
  if (status === 403) return 'У GITHUB_TOKEN нет прав на запись. Нужен Contents: Read and write.';
  if (status === 404) return 'GitHub не нашёл репозиторий, ветку или файл. Проверьте доступ token к репозиторию.';
  return message || `GitHub вернул ${status}`;
}
exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return json(405, { error: 'Method not allowed' });
  }

  // Доступ только при действующей сессии (вход через GitHub OAuth).
  const cookies = parseCookies(getCookieHeader(event));
  const session = verifySession(cookies.cms_session);
  if (!session) {
    return json(401, { error: 'Не авторизованы. Войдите через GitHub и попробуйте снова.' });
  }

  await settings.refresh();
  const token = settings.get('GITHUB_TOKEN') || process.env.GITHUB_TOKEN;
  if (!token) {
    return json(500, { error: 'GITHUB_TOKEN не задан. Укажите его в настройках GitHub в админке или в переменных Netlify.' });
  }

  let payload;
  try {
    payload = JSON.parse(event.body || '{}');
  } catch (e) {
    return json(400, { error: 'Некорректный JSON запроса' });
  }

  const defaultRepo = settings.get('GITHUB_REPO') || 'Bekzat0312/chechil-full';
  const defaultBranch = settings.get('GITHUB_BRANCH') || 'main';
  const defaultPath = settings.get('GITHUB_MENU_PATH') || 'menu.json';
  const repo = String(payload.repo || defaultRepo).replace(/\.git$/i, '').replace(/^https:\/\/github\.com\//i, '').replace(/\/+$/, '');
  const [owner, name] = repo.split('/');
  const branch = String(payload.branch || defaultBranch);
  const path = String(payload.path || defaultPath).replace(/^\/+/, '');
  const content = payload.content;

  if (!owner || !name) return json(400, { error: 'Некорректный репозиторий' });
  if (!content || typeof content !== 'object') return json(400, { error: 'Нет данных menu.json' });

  const headers = {
    accept: 'application/vnd.github+json',
    authorization: `Bearer ${token}`,
    'x-github-api-version': '2022-11-28',
    'user-agent': 'chechil-admin-export'
  };

  const repoApi = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
  const fileApi = `${repoApi}/contents/${path.split('/').map(encodeURIComponent).join('/')}`;

  try {
    const repoRes = await fetch(repoApi, { headers });
    const repoData = await readJson(repoRes);
    if (!repoRes.ok) return json(repoRes.status, { error: gitHubError(repoRes.status, repoData.message) });

    const actualBranch = branch || repoData.default_branch || DEFAULT_BRANCH;
    let sha;
    const current = await fetch(`${fileApi}?ref=${encodeURIComponent(actualBranch)}`, { headers });
    if (current.ok) {
      const currentData = await readJson(current);
      sha = currentData.sha;
    } else if (current.status !== 404) {
      const err = await readJson(current);
      return json(current.status, { error: gitHubError(current.status, err.message) });
    }

    const body = {
      message: `Update menu.json from CHECHIL admin ${new Date().toISOString()}`,
      content: toBase64Utf8(JSON.stringify(content, null, 2)),
      branch: actualBranch
    };
    if (sha) body.sha = sha;

    const put = await fetch(fileApi, {
      method: 'PUT',
      headers,
      body: JSON.stringify(body)
    });
    const putData = await readJson(put);
    if (!put.ok) return json(put.status, { error: gitHubError(put.status, putData.message) });

    return json(200, {
      ok: true,
      repo: `${owner}/${name}`,
      branch: actualBranch,
      path,
      commit: putData.commit && putData.commit.sha
    });
  } catch (e) {
    return json(500, { error: e.message || 'Ошибка экспорта' });
  }
};
