// Шаг 1 OAuth: перенаправляем пользователя на страницу авторизации GitHub.
const crypto = require('crypto');

exports.handler = async () => {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const siteUrl = process.env.URL;

  if (!clientId || !siteUrl) {
    return {
      statusCode: 500,
      body: 'OAuth не настроен: задайте в Netlify переменные GITHUB_CLIENT_ID (URL Netlify выставляет сам).',
    };
  }

  const state = crypto.randomBytes(16).toString('hex');
  const redirectUri = `${siteUrl}/.netlify/functions/github-callback`;
  const authUrl =
    'https://github.com/login/oauth/authorize' +
    `?client_id=${encodeURIComponent(clientId)}` +
    `&redirect_uri=${encodeURIComponent(redirectUri)}` +
    '&scope=read:user' +
    `&state=${state}` +
    '&allow_signup=false';

  return {
    statusCode: 302,
    multiValueHeaders: {
      'Set-Cookie': [`oauth_state=${state}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600`],
    },
    headers: { Location: authUrl },
    body: '',
  };
};
