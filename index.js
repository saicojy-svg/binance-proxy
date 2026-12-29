const http = require("http");

const AUTH_PASS = "BNproxy";
const SUBDOMAINS = ["api1", "api2", "api3", "api4", "api"];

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

  for (const sub of SUBDOMAINS) {
    try {
      const host = [sub, "binance", "com"].join(".");
      const targetUrl = "https://" + host + req.url;
      const response = await fetch(targetUrl, { method: req.method, headers });
      lastStatus = response.status;
      lastData = await response.text();

      if (lastStatus === 200) {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(lastData);
      }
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
