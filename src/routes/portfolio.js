const { getAssets } = require('../store');

function handlePortfolioRoutes(req, res) {
  const assets = getAssets();

  if (req.method === 'GET') {
    const allAssets = Array.from(assets.values()).map(a => a.toJSON());
    const totalValue = allAssets.reduce((sum, a) => sum + a.value, 0);

    const byType = {};
    for (const a of allAssets) {
      if (!byType[a.type]) byType[a.type] = { count: 0, value: 0 };
      byType[a.type].count++;
      byType[a.type].value += a.value;
    }

    const byStatus = {};
    for (const a of allAssets) {
      if (!byStatus[a.status]) byStatus[a.status] = 0;
      byStatus[a.status]++;
    }

    res.writeHead(200);
    res.end(JSON.stringify({
      summary: {
        totalAssets: allAssets.length,
        totalValue,
        byType,
        byStatus,
      },
      assets: allAssets,
    }));
    return;
  }

  res.writeHead(405);
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

module.exports = { handlePortfolioRoutes };
