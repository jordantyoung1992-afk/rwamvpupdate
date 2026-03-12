const http = require('http');
const config = require('./config');
const { handleAssetRoutes } = require('./routes/assets');
const { handleComplianceRoutes } = require('./routes/compliance');

const server = http.createServer((req, res) => {
  res.setHeader('Content-Type', 'application/json');

  if (req.url.startsWith(`${config.apiPrefix}/assets`)) {
    return handleAssetRoutes(req, res);
  }

  if (req.url.startsWith(`${config.apiPrefix}/compliance`)) {
    return handleComplianceRoutes(req, res);
  }

  res.writeHead(200);
  res.end(JSON.stringify({ message: 'RWA MVP API', version: '1.0.0' }));
});

server.listen(config.port, () => {
  console.log(`RWA MVP server running on port ${config.port}`);
});

module.exports = server;
