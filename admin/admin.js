// ============================================================
//  SNAP & WRAP — ADMIN SCRIPT
// ============================================================

// ---- AUTH ----
function adminLogin() {
  const pass  = document.getElementById('adminPass').value;
  const error = document.getElementById('loginError');
  if (pass === CONFIG.ADMIN_PASSWORD) {
    sessionStorage.setItem('sw_admin', '1');
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminDash').style.display   = 'grid';
    loadOrders();
    loadStats();
  } else {
    error.style.display = 'block';
    document.getElementById('adminPass').value = '';
  }
}

document.getElementById('adminPass')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') adminLogin();
});

function adminLogout() {
  sessionStorage.removeItem('sw_admin');
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminDash').style.display   = 'none';
}

// Auto-login if session active
if (sessionStorage.getItem('sw_admin')) {
  document.getElementById('loginScreen').style.display = 'none';
  document.getElementById('adminDash').style.display   = 'grid';
}

// ---- TAB SWITCHING ----
document.querySelectorAll('.sidebar-link').forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const tab = link.dataset.tab;
    document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(t => t.style.display = 'none');
    link.classList.add('active');
    document.getElementById(`tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`).style.display = 'block';
    if (tab === 'stats') loadStats();
  });
});

// ---- LOAD ORDERS ----
function getOrders() {
  return JSON.parse(localStorage.getItem('snapwrap_orders') || '[]');
}
function saveOrders(orders) {
  localStorage.setItem('snapwrap_orders', JSON.stringify(orders));
}

let allOrders = [];

function loadOrders() {
  allOrders = getOrders();
  renderOrders(allOrders);
}

// ---- SEARCH & FILTER ----
document.getElementById('searchInput')?.addEventListener('input', filterOrders);
document.getElementById('statusFilter')?.addEventListener('change', filterOrders);

function filterOrders() {
  const q      = document.getElementById('searchInput').value.toLowerCase();
  const status = document.getElementById('statusFilter').value;
  const filtered = allOrders.filter(o => {
    const matchSearch = !q || [o.fullName, o.phone, o.email, o.occasion, o.id]
      .some(v => v?.toLowerCase().includes(q));
    const matchStatus = !status || o.status === status;
    return matchSearch && matchStatus;
  });
  renderOrders(filtered);
}

// ---- RENDER ORDERS TABLE ----
function renderOrders(orders) {
  const wrap = document.getElementById('ordersTable');
  const count = document.getElementById('orderCount');

  count.textContent = `${orders.length} order${orders.length !== 1 ? 's' : ''}`;

  if (!orders.length) {
    wrap.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">📋</div>
        <h3>No orders yet</h3>
        <p>Orders from your landing page will appear here.</p>
      </div>`;
    return;
  }

  wrap.innerHTML = `
    <table class="orders-table">
      <thead>
        <tr>
          <th>Customer</th>
          <th>Occasion</th>
          <th>Frame</th>
          <th>Qty</th>
          <th>City</th>
          <th>Status</th>
          <th>Date</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        ${orders.map(o => `
          <tr onclick="openOrder('${o.id}')">
            <td>
              <div class="order-name">${esc(o.fullName)}</div>
              <div class="order-id">${esc(o.id)}</div>
            </td>
            <td>${esc(o.occasion)}</td>
            <td>${esc(o.frameSize)}</td>
            <td>${esc(o.quantity)}</td>
            <td>${esc(o.city)}</td>
            <td><span class="badge ${badgeClass(o.status)}">${esc(o.status)}</span></td>
            <td>${formatDate(o.createdAt)}</td>
            <td><button class="btn-view" onclick="event.stopPropagation();openOrder('${o.id}')">View</button></td>
          </tr>`).join('')}
      </tbody>
    </table>`;
}

function badgeClass(status) {
  return {
    'New':         'badge-new',
    'In Progress': 'badge-inprogress',
    'Dispatched':  'badge-dispatched',
    'Delivered':   'badge-delivered',
    'Cancelled':   'badge-cancelled',
  }[status] || 'badge-new';
}

function esc(str) {
  if (!str) return '—';
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day:'2-digit', month:'short', year:'numeric' });
}

// ---- ORDER DETAIL MODAL ----
function openOrder(id) {
  const o = allOrders.find(x => x.id === id);
  if (!o) return;

  document.getElementById('modalContent').innerHTML = `
    <div class="modal-order-id">Order ${esc(o.id)}</div>
    <div class="modal-name">${esc(o.fullName)}</div>
    <div class="modal-date">${formatDate(o.createdAt)}</div>

    <div class="modal-grid">
      <div class="modal-field"><label>Phone</label><p>${esc(o.phone)}</p></div>
      <div class="modal-field"><label>Email</label><p>${esc(o.email)}</p></div>
      <div class="modal-field"><label>Occasion</label><p>${esc(o.occasion)}</p></div>
      <div class="modal-field"><label>Frame Size</label><p>${esc(o.frameSize)}</p></div>
      <div class="modal-field"><label>Quantity</label><p>${esc(o.quantity)}</p></div>
      <div class="modal-field"><label>Payment</label><p>${esc(o.payment)}</p></div>
    </div>

    <div class="modal-field" style="margin-bottom:16px">
      <label>Personal Message</label>
      <p>${esc(o.message) || '—'}</p>
    </div>

    <div class="modal-field" style="margin-bottom:24px">
      <label>Delivery Address</label>
      <p>${esc(o.address)}, ${esc(o.city)} — ${esc(o.pincode)}</p>
    </div>

    <div class="modal-section-title">Files</div>
    <div class="modal-files">
      ${o.photoUrl && o.photoUrl !== 'DEMO_PHOTO_URL'
        ? `<button class="modal-file-btn" onclick="window.open('${o.photoUrl}','_blank')">🖼️ View Photo</button>`
        : `<button class="modal-file-btn" disabled>🖼️ Photo (demo)</button>`}
      ${o.videoUrl && o.videoUrl !== 'DEMO_VIDEO_URL'
        ? `<button class="modal-file-btn" onclick="window.open('${o.videoUrl}','_blank')">🎬 View Video</button>`
        : `<button class="modal-file-btn" disabled>🎬 Video (demo)</button>`}
    </div>

    <div class="modal-section-title">Update Status</div>
    <div class="modal-status-wrap">
      <select id="statusSelect" onchange="">
        ${['New','In Progress','Dispatched','Delivered','Cancelled'].map(s =>
          `<option ${o.status === s ? 'selected' : ''}>${s}</option>`
        ).join('')}
      </select>
      <button class="btn btn-primary" onclick="updateStatus('${o.id}')">Save Status</button>
      <button class="btn btn-outline" onclick="whatsappCustomer('${o.id}')">💬 WhatsApp</button>
    </div>`;

  document.getElementById('orderModal').style.display = 'flex';
}

function closeModal(e) {
  if (!e || e.target === document.getElementById('orderModal')) {
    document.getElementById('orderModal').style.display = 'none';
  }
}

function updateStatus(id) {
  const newStatus = document.getElementById('statusSelect').value;
  const orders = getOrders();
  const idx = orders.findIndex(o => o.id === id);
  if (idx > -1) {
    orders[idx].status = newStatus;
    saveOrders(orders);
    allOrders = orders;
    renderOrders(allOrders);
    document.getElementById('orderModal').style.display = 'none';
  }
}

function whatsappCustomer(id) {
  const o = allOrders.find(x => x.id === id);
  if (!o) return;
  const phone = o.phone.replace(/\D/g, '');
  const msg = encodeURIComponent(
    `Hello ${o.fullName}! 👋\n\nThis is Snap & Wrap. We're reaching out about your order *${o.id}*.\n\nIs there anything we can help you with?`
  );
  window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
}

// ---- STATS ----
function loadStats() {
  const orders = getOrders();
  const total   = orders.length;
  const newOrds = orders.filter(o => o.status === 'New').length;
  const delivered = orders.filter(o => o.status === 'Delivered').length;
  const pending   = orders.filter(o => o.payment === 'Pending').length;

  // Occasion breakdown
  const occasions = {};
  orders.forEach(o => {
    occasions[o.occasion] = (occasions[o.occasion] || 0) + 1;
  });
  const maxOcc = Math.max(...Object.values(occasions), 1);

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="stat-label">Total Orders</div>
      <div class="stat-value">${total}</div>
      <div class="stat-sub">All time</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">New Orders</div>
      <div class="stat-value" style="color:var(--gold)">${newOrds}</div>
      <div class="stat-sub">Awaiting action</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Delivered</div>
      <div class="stat-value" style="color:var(--success)">${delivered}</div>
      <div class="stat-sub">Completed</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Payment Pending</div>
      <div class="stat-value" style="color:var(--error)">${pending}</div>
      <div class="stat-sub">Awaiting payment</div>
    </div>

    ${total > 0 ? `
    <div class="occasion-chart" style="grid-column:1/-1">
      <h3>Orders by Occasion</h3>
      ${Object.entries(occasions).sort((a,b) => b[1]-a[1]).map(([occ, cnt]) => `
        <div class="occasion-row">
          <div class="occasion-label">${esc(occ)}</div>
          <div class="occasion-bar-wrap">
            <div class="occasion-bar" style="width:${Math.round((cnt/maxOcc)*100)}%"></div>
          </div>
          <div class="occasion-count">${cnt}</div>
        </div>`).join('')}
    </div>` : ''}`;
}

// ---- EXPORT CSV ----
function exportCSV() {
  const orders = getOrders();
  if (!orders.length) { alert('No orders to export.'); return; }

  const headers = ['Order ID','Date','Name','Phone','Email','Occasion','Frame','Qty','Message','Address','City','PIN','Status','Payment','Photo URL','Video URL'];
  const rows = orders.map(o => [
    o.id, o.createdAt, o.fullName, o.phone, o.email, o.occasion,
    o.frameSize, o.quantity, o.message, o.address, o.city, o.pincode,
    o.status, o.payment, o.photoUrl, o.videoUrl
  ].map(v => `"${String(v||'').replace(/"/g,'""')}"`));

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `snapwrap-orders-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ---- INIT ----
if (sessionStorage.getItem('sw_admin')) {
  loadOrders();
  loadStats();
}
