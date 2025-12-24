// src/setupProxy.js
const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = function (app) {
  app.use(
    "/prodapi",
    createProxyMiddleware({
      target: "https://hge2qzguqa.execute-api.ap-south-1.amazonaws.com",
      changeOrigin: true,
      secure: false,
      pathRewrite: {
        "^/prodapi": "",
      },
    })
  );
};
