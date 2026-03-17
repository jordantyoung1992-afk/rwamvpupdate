const { Asset } = require('../models/asset');
const { parseBody } = require('../utils/validation');
const { getAssets, getNextAssetId } = require('../store');

function handleAssetRoutes(req, res) {
  const assets = getAssets();

  if (req.method === 'GET') {
    const allAssets = Array.from(assets.values()).map(a => a.toJSON());
    res.writeHead(200);
    res.end(JSON.stringify({ assets: allAssets }));
    return;
  }

  if (req.method === 'POST') {
    parseBody(req, (err, body) => {
      if (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid request body' }));
        return;
      }

      const asset = new Asset({ ...body, id: getNextAssetId() });
      const errors = asset.validate();

      if (errors.length > 0) {
        res.writeHead(400);
        res.end(JSON.stringify({ errors }));
        return;
      }

      assets.set(asset.id, asset);
      res.writeHead(201);
      res.end(JSON.stringify(asset.toJSON()));
    });
    return;
  }

  res.writeHead(405);
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

module.exports = { handleAssetRoutes };
