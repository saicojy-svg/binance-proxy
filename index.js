const http = require("http");

const AUTH_PASS = "BNproxy";
const API_HOST = ["api", "binance", "com"].join(".");

const server = http.createServer(async (req, res) => {
  // 1. 驗證自訂密碼
  if (req.headers["x-proxy-auth"] !== AUTH_PASS) {
    res.writeHead(401, { "Content-Type": "text/plain" });
    return res.end("Unauthorized");
  }

  try {
    // 2. 重組 Binance 官方 API 完整網址
    const targetUrl = "https://" + API_HOST + req.url;
    const headers = {};
    if (req.headers["x-mbx-apikey"]) {
      headers["X-MBX-APIKEY"] = req.headers["x-mbx-apikey"];
    }

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
    });

    const data = await response.text();
    res.writeHead(response.status, { "Content-Type": "application/json" });
    res.end(data);
  } catch (err) {
    res.writeHead(500, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: err.message }));
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
