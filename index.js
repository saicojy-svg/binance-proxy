const http = require("http");

const AUTH_PASS = "BNproxy";
const HOSTS = ["https://binance.com", "https://binance.com", "https://binance.com", "https://binance.com"];

const server = http.createServer(async (req, res) => {
  if (req.headers["x-proxy-auth"] !== AUTH_PASS) {
    res.writeHead(401, { "Content-Type": "text/plain" });
    return res.end("Unauthorized");
  }

  const headers = {};
  if (req.headers["x-mbx-apikey"]) {
    headers["X-MBX-APIKEY"] = req.headers["x-mbx-apikey"];
  }

  let lastStatus = 500;
  let lastData = "";

  // 依序嘗試 api1 ~ api4 四個獨立配額叢集，避開單一叢集限流
  for (const host of HOSTS) {
    try {
      const targetUrl = `https://${host}${req.url}`;
      const response = await fetch(targetUrl, { method: req.method, headers });
      lastStatus = response.status;
      lastData = await response.text();

      if (lastStatus === 200) {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(lastData);
      }
      // 若非 418/429 限流錯誤（例如金鑰錯誤），直接回傳不重試
      if (lastStatus !== 418 && lastStatus !== 429) break;
    } catch (err) {
      lastData = JSON.stringify({ error: err.message });
    }
  }

  res.writeHead(lastStatus, { "Content-Type": "application/json" });
  res.end(lastData);
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
