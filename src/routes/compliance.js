function handleComplianceRoutes(req, res) {
  if (req.method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify({
      status: 'operational',
      checks: ['kyc', 'aml', 'accreditation'],
    }));
    return;
  }

  res.writeHead(405);
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

module.exports = { handleComplianceRoutes };
