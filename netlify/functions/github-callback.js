// Шаг 2 OAuth: GitHub возвращает code, меняем его на токен, проверяем логин,
// выдаём подписанную сессию-cookie и возвращаем пользователя в админку.
const {
  parseCookies,
  getCookieHeader,
  getSiteUrl,
  createSession,
  sessionCookie,
  clearCookie,
} = require('./lib/session');

exports.handler = async (event) => {
  const params = event.queryStringParameters || {};
  const code = params.code;
  const state = params.state;
  const cookies = parseCookies(getCookieHeader(event));
  const siteUrl = getSiteUrl(event);

  const fail = (reason) => ({
    statusCode: 302,
    headers: { Location: `${siteUrl}/admin-beka.html?denied=${encodeURIComponent(reason)}` },
    body: '',
  });

  if (!code) return fail('nocode');
  if (!state || state !== cookies.oauth_state) return fail('state');

  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const allowed = process.env.ALLOWED_GITHUB_LOGIN || 'Bekzat0312';

  if (!clientId || !clientSecret) return fail('config');

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${siteUrl}/.netlify/functions/github-callback`,
      }),
    });
    const tokenData = await tokenRes.json().catch(() => ({}));
    const accessToken = tokenData.access_token;
    if (!accessToken) return fail('token');

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        authorization: `Bearer ${accessToken}`,
        accept: 'application/vnd.github+json',
        'user-agent': 'chechil-admin',
      },
    });
    const user = await userRes.json().catch(() => ({}));
    const login = user && user.login;
    if (!login || login.toLowerCase() !== allowed.toLowerCase()) return fail('forbidden');

    const token = createSession(login);
    return {
      statusCode: 302,
      multiValueHeaders: {
        'Set-Cookie': [sessionCookie(token), clearCookie('oauth_state')],
      },
      headers: { Location: `${siteUrl}/admin-beka.html` },
      body: '',
    };
  } catch (e) {
    return fail('error');
  }
};
