const { parseBody } = require('../utils/validation');

const transactions = new Map();
let nextId = 1;

function handleTransactionRoutes(req, res) {
  if (req.method === 'GET') {
    const all = Array.from(transactions.values());
    res.writeHead(200);
    res.end(JSON.stringify({ transactions: all }));
    return;
  }

  if (req.method === 'POST') {
    parseBody(req, (err, body) => {
      if (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: 'Invalid request body' }));
        return;
      }

      const errors = [];
      if (!body.assetId) errors.push('assetId is required');
      if (!body.from) errors.push('from is required');
      if (!body.to) errors.push('to is required');
      if (typeof body.amount !== 'number' || body.amount <= 0) {
        errors.push('amount must be a positive number');
      }

      if (errors.length > 0) {
        res.writeHead(400);
        res.end(JSON.stringify({ errors }));
        return;
      }

      const tx = {
        id: String(nextId++),
        assetId: body.assetId,
        from: body.from,
        to: body.to,
        amount: body.amount,
        type: body.type || 'transfer',
        status: 'confirmed',
        timestamp: new Date().toISOString(),
      };

      transactions.set(tx.id, tx);
      res.writeHead(201);
      res.end(JSON.stringify(tx));
    });
    return;
  }

  res.writeHead(405);
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

module.exports = { handleTransactionRoutes };
