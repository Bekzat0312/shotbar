exports.handler = async () => {
  return {
    statusCode: 200,
    body: JSON.stringify({
      clientId: process.env.GITHUB_CLIENT_ID
    })
  };
};