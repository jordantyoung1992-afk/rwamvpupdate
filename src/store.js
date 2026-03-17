// Shared in-memory data store
const assets = new Map();
let assetNextId = 1;

function getAssets() { return assets; }
function getNextAssetId() { return String(assetNextId++); }

module.exports = { getAssets, getNextAssetId };
