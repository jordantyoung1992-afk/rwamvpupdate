const http = require('http');
const fs = require('fs');
const path = require('path');
const config = require('./config');
const { handleAssetRoutes } = require('./routes/assets');
const { handleComplianceRoutes } = require('./routes/compliance');
const { handleTransactionRoutes } = require('./routes/transactions');
const { handlePortfolioRoutes } = require('./routes/portfolio');

const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

const publicDir = path.join(__dirname, '..', 'public');

function serveStatic(req, res) {
  let filePath = req.url === '/' ? '/index.html' : req.url;
  // Strip query strings
  filePath = filePath.split('?')[0];
  const fullPath = path.join(publicDir, filePath);

  // Prevent directory traversal
  if (!fullPath.startsWith(publicDir)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  const ext = path.extname(fullPath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';

  fs.readFile(fullPath, (err, data) => {
    if (err) {
      // If no static file found, serve index.html for SPA routing
      if (err.code === 'ENOENT' && !ext) {
        fs.readFile(path.join(publicDir, 'index.html'), (err2, html) => {
          if (err2) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Not found' }));
            return;
          }
          res.writeHead(200, { 'Content-Type': 'text/html' });
          res.end(html);
        });
        return;
      }
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not found' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API routes
  if (req.url.startsWith(`${config.apiPrefix}/`)) {
    res.setHeader('Content-Type', 'application/json');

    if (req.url.startsWith(`${config.apiPrefix}/assets`)) {
      return handleAssetRoutes(req, res);
    }
    if (req.url.startsWith(`${config.apiPrefix}/compliance`)) {
      return handleComplianceRoutes(req, res);
    }
    if (req.url.startsWith(`${config.apiPrefix}/transactions`)) {
      return handleTransactionRoutes(req, res);
    }
    if (req.url.startsWith(`${config.apiPrefix}/portfolio`)) {
      return handlePortfolioRoutes(req, res);
    }

    res.writeHead(200);
    res.end(JSON.stringify({ message: 'RWA MVP API', version: '1.0.0' }));
    return;
  }

  // Static file serving
  serveStatic(req, res);
});

server.listen(config.port, () => {
  console.log(`RWA MVP server running on port ${config.port}`);
  console.log(`Dashboard: http://localhost:${config.port}`);
  console.log(`API: http://localhost:${config.port}${config.apiPrefix}`);
});

module.exports = server;
