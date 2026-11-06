const H = { 'content-type': 'application/json', 'cache-control': 'no-store' };
module.exports = {
  json: (code, body) => ({ statusCode: code, headers: H, body: JSON.stringify(body) }),
};
