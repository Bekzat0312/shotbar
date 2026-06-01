exports.handler = async (event) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      body: "Method not allowed"
    };
  }

  const { login, password } = JSON.parse(event.body);

  const ok =
    login === process.env.ADMIN_LOGIN &&
    password === process.env.ADMIN_PASSWORD;

  return {
    statusCode: ok ? 200 : 401,
    body: JSON.stringify({
      success: ok
    })
  };
};