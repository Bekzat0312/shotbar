// Выход: чистим сессию-cookie и возвращаем на страницу админки.
const { clearCookie } = require('./lib/session');

exports.handler = async () => ({
  statusCode: 302,
  multiValueHeaders: { 'Set-Cookie': [clearCookie('cms_session')] },
  headers: { Location: '/admin-beka.html' },
  body: '',
});
