export default async function handler(req, res) {
  // 1. 驗證自訂密碼
  const authHeader = req.headers['x-proxy-auth'];
  if (authHeader !== 'BNproxy') {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // 2. 取得原始查詢參數並重組 Binance 官方 API 網址
    const targetPath = req.query.path || '/api/v3/account';
    const urlObj = new URL(req.url, `http://${req.headers.host}`);
    urlObj.searchParams.delete('path');

    const apiHost = ['api', 'binance', 'com'].join('.');
    const targetUrl = `https://${apiHost}${targetPath}?${urlObj.searchParams.toString()}`;

    // 3. 僅帶入 Binance API Key
    const headers = {};
    if (req.headers['x-mbx-apikey']) {
      headers['X-MBX-APIKEY'] = req.headers['x-mbx-apikey'];
    }

    const response = await fetch(targetUrl, {
      method: req.method,
      headers: headers,
    });

    const data = await response.text();
    res.status(response.status).setHeader('Content-Type', 'application/json').send(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
