const API = '/api/v1';

// Navigation
function navigateTo(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById(`page-${page}`).classList.add('active');
  document.querySelector(`.nav-item[data-page="${page}"]`).classList.add('active');

  if (page === 'dashboard') loadDashboard();
  if (page === 'assets') loadAssets();
  if (page === 'portfolio') loadPortfolio();
  if (page === 'transactions') loadTransactions();
  if (page === 'compliance') loadCompliance();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => navigateTo(item.dataset.page));
});

// Formatting
function formatCurrency(val) {
  if (val >= 1e9) return '$' + (val / 1e9).toFixed(2) + 'B';
  if (val >= 1e6) return '$' + (val / 1e6).toFixed(2) + 'M';
  if (val >= 1e3) return '$' + (val / 1e3).toFixed(1) + 'K';
  return '$' + Number(val).toLocaleString();
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function badgeClass(status) {
  const map = { pending: 'badge-pending', active: 'badge-active', tokenized: 'badge-tokenized', confirmed: 'badge-confirmed' };
  return map[status] || 'badge-pending';
}

// Dashboard
async function loadDashboard() {
  const [assetsRes, txRes, compRes] = await Promise.all([
    fetch(`${API}/assets`).then(r => r.json()),
    fetch(`${API}/transactions`).then(r => r.json()),
    fetch(`${API}/compliance`).then(r => r.json()),
  ]);

  const assets = assetsRes.assets || [];
  const txs = txRes.transactions || [];
  const totalValue = assets.reduce((s, a) => s + a.value, 0);

  document.getElementById('stat-total-assets').textContent = assets.length;
  document.getElementById('stat-total-value').textContent = formatCurrency(totalValue);
  document.getElementById('stat-total-txs').textContent = txs.length;
  document.getElementById('stat-compliance').textContent = compRes.status === 'operational' ? 'OK' : compRes.status;

  // Allocation chart
  const byType = {};
  assets.forEach(a => { byType[a.type] = (byType[a.type] || 0) + a.value; });
  const chartEl = document.getElementById('chart-allocation');
  const maxVal = Math.max(...Object.values(byType), 1);
  chartEl.innerHTML = Object.entries(byType).map(([type, val]) =>
    `<div class="chart-bar-group">
      <div class="chart-bar" style="height:${Math.max((val / maxVal) * 140, 4)}px"></div>
      <div class="chart-bar-label">${type}</div>
    </div>`
  ).join('') || '<div class="empty-state"><p>No data yet</p></div>';

  // Recent assets table
  const tableEl = document.getElementById('dashboard-assets-table');
  const emptyEl = document.getElementById('dashboard-empty');
  if (assets.length === 0) {
    tableEl.innerHTML = '';
    emptyEl.style.display = 'block';
  } else {
    emptyEl.style.display = 'none';
    tableEl.innerHTML = assets.slice(-5).reverse().map(a =>
      `<tr>
        <td>${escapeHtml(a.name)}</td>
        <td>${escapeHtml(a.type)}</td>
        <td>${formatCurrency(a.value)}</td>
        <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
      </tr>`
    ).join('');
  }
}

// Assets
async function loadAssets() {
  const res = await fetch(`${API}/assets`).then(r => r.json());
  const assets = res.assets || [];
  const tableEl = document.getElementById('assets-table');
  const emptyEl = document.getElementById('assets-empty');

  if (assets.length === 0) {
    tableEl.innerHTML = '';
    emptyEl.style.display = 'block';
  } else {
    emptyEl.style.display = 'none';
    tableEl.innerHTML = assets.map(a =>
      `<tr>
        <td>${escapeHtml(a.id)}</td>
        <td>${escapeHtml(a.name)}</td>
        <td>${escapeHtml(a.type)}</td>
        <td>${formatCurrency(a.value)}</td>
        <td>${escapeHtml(a.owner)}</td>
        <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
        <td>${formatDate(a.createdAt)}</td>
      </tr>`
    ).join('');
  }
}

// Portfolio
async function loadPortfolio() {
  const res = await fetch(`${API}/portfolio`).then(r => r.json());
  const { summary, assets } = res;

  // Stats
  const statsEl = document.getElementById('portfolio-stats');
  statsEl.innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Holdings</div>
      <div class="stat-value primary">${summary.totalAssets}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Portfolio Value</div>
      <div class="stat-value success">${formatCurrency(summary.totalValue)}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Asset Types</div>
      <div class="stat-value accent">${Object.keys(summary.byType).length}</div>
    </div>
  `;

  // Chart
  const chartEl = document.getElementById('portfolio-chart');
  const maxVal = Math.max(...Object.values(summary.byType).map(t => t.value), 1);
  chartEl.innerHTML = Object.entries(summary.byType).map(([type, data]) =>
    `<div class="chart-bar-group">
      <div class="chart-bar" style="height:${Math.max((data.value / maxVal) * 140, 4)}px"></div>
      <div class="chart-bar-label">${type} (${data.count})</div>
    </div>`
  ).join('') || '<div class="empty-state"><p>No holdings</p></div>';

  // Table
  const tableEl = document.getElementById('portfolio-table');
  tableEl.innerHTML = assets.map(a => {
    const pct = summary.totalValue > 0 ? ((a.value / summary.totalValue) * 100).toFixed(1) : 0;
    return `<tr>
      <td>${escapeHtml(a.name)}</td>
      <td>${escapeHtml(a.type)}</td>
      <td>${formatCurrency(a.value)}</td>
      <td>${pct}%</td>
      <td><span class="badge ${badgeClass(a.status)}">${a.status}</span></td>
    </tr>`;
  }).join('');
}

// Transactions
async function loadTransactions() {
  const res = await fetch(`${API}/transactions`).then(r => r.json());
  const txs = res.transactions || [];
  const tableEl = document.getElementById('tx-table');
  const emptyEl = document.getElementById('tx-empty');

  if (txs.length === 0) {
    tableEl.innerHTML = '';
    emptyEl.style.display = 'block';
  } else {
    emptyEl.style.display = 'none';
    tableEl.innerHTML = txs.map(t =>
      `<tr>
        <td>${escapeHtml(t.id)}</td>
        <td>#${escapeHtml(t.assetId)}</td>
        <td>${escapeHtml(t.type)}</td>
        <td>${escapeHtml(t.from)}</td>
        <td>${escapeHtml(t.to)}</td>
        <td>${formatCurrency(t.amount)}</td>
        <td><span class="badge ${badgeClass(t.status)}">${t.status}</span></td>
        <td>${formatDate(t.timestamp)}</td>
      </tr>`
    ).join('');
  }
}

// Compliance
async function loadCompliance() {
  const res = await fetch(`${API}/compliance`).then(r => r.json());
  document.getElementById('compliance-status').textContent = res.status === 'operational' ? 'Operational' : res.status;
  document.getElementById('compliance-count').textContent = res.checks.length;

  const checkNames = { kyc: 'Know Your Customer (KYC)', aml: 'Anti-Money Laundering (AML)', accreditation: 'Investor Accreditation' };
  document.getElementById('compliance-checks').innerHTML = res.checks.map(c =>
    `<li class="check-item">
      <span class="check-icon" style="color:var(--success)">&#10003;</span>
      <span class="check-name">${checkNames[c] || c}</span>
      <span class="check-status">Active</span>
    </li>`
  ).join('');
}

// Modals
function openAddAssetModal() {
  document.getElementById('modal-add-asset').classList.add('open');
}

function openAddTxModal() {
  document.getElementById('modal-add-tx').classList.add('open');
}

function closeModals() {
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
}

// Submit asset
async function submitAsset() {
  const name = document.getElementById('asset-name').value.trim();
  const type = document.getElementById('asset-type').value;
  const value = parseFloat(document.getElementById('asset-value').value);
  const owner = document.getElementById('asset-owner').value.trim();

  if (!name || !type || !value || !owner) {
    alert('Please fill in all fields.');
    return;
  }

  const res = await fetch(`${API}/assets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, type, value, owner }),
  });

  if (res.ok) {
    closeModals();
    document.getElementById('asset-name').value = '';
    document.getElementById('asset-value').value = '';
    document.getElementById('asset-owner').value = '';
    loadAssets();
    loadDashboard();
  } else {
    const err = await res.json();
    alert('Error: ' + (err.errors || [err.error]).join(', '));
  }
}

// Submit transaction
async function submitTransaction() {
  const assetId = document.getElementById('tx-asset-id').value.trim();
  const type = document.getElementById('tx-type').value;
  const from = document.getElementById('tx-from').value.trim();
  const to = document.getElementById('tx-to').value.trim();
  const amount = parseFloat(document.getElementById('tx-amount').value);

  if (!assetId || !from || !to || !amount) {
    alert('Please fill in all fields.');
    return;
  }

  const res = await fetch(`${API}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ assetId, type, from, to, amount }),
  });

  if (res.ok) {
    closeModals();
    document.getElementById('tx-asset-id').value = '';
    document.getElementById('tx-from').value = '';
    document.getElementById('tx-to').value = '';
    document.getElementById('tx-amount').value = '';
    loadTransactions();
  } else {
    const err = await res.json();
    alert('Error: ' + (err.errors || [err.error]).join(', '));
  }
}

// XSS protection
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModals();
  });
});

// Initial load
loadDashboard();
