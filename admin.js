/* ==========================================================================
   SafeSphere — Admin dashboard logic
   ========================================================================== */

let session = null;

(function guard() {
  session = SS.getSession();
  if (!session || session.role !== 'admin') {
    window.location.href = 'index.html';
  }
})();

document.getElementById('sessionUser').textContent = session ? `${session.name.toUpperCase()} · ADMIN` : '';

function tickClock() {
  const el = document.getElementById('clock');
  if (el) el.textContent = new Date().toLocaleTimeString();
}
tickClock();
setInterval(tickClock, 1000);

function logout() {
  SS.logout();
  window.location.href = 'index.html';
}

function severityTagClass(sev) {
  return sev === 'critical' ? 'tag-critical' : sev === 'moderate' ? 'tag-moderate' : 'tag-low';
}
function statusTagClass(status) {
  return status === 'pending' ? 'tag-pending' : status === 'in-progress' ? 'tag-in-progress' : 'tag-resolved';
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function renderStats() {
  const reports = SS.getReports();
  document.getElementById('statTotal').textContent = reports.length;
  document.getElementById('statPending').textContent = reports.filter(r => r.status === 'pending').length;
  document.getElementById('statProgress').textContent = reports.filter(r => r.status === 'in-progress').length;
  document.getElementById('statResolved').textContent = reports.filter(r => r.status === 'resolved').length;
}

function renderTable() {
  const statusFilter = document.getElementById('filterStatus').value;
  const severityFilter = document.getElementById('filterSeverity').value;
  const search = document.getElementById('filterSearch').value.trim().toLowerCase();

  let reports = SS.getReports();
  if (statusFilter) reports = reports.filter(r => r.status === statusFilter);
  if (severityFilter) reports = reports.filter(r => r.severity === severityFilter);
  if (search) {
    reports = reports.filter(r =>
      r.location.toLowerCase().includes(search) ||
      r.userName.toLowerCase().includes(search) ||
      r.id.toLowerCase().includes(search)
    );
  }

  const wrap = document.getElementById('tableWrap');

  if (reports.length === 0) {
    wrap.innerHTML = `<div class="empty-state"><div class="es-icon">🗂️</div>No reports match these filters.</div>`;
    return;
  }

  wrap.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Case</th>
          <th>Type</th>
          <th>Reporter</th>
          <th>Location</th>
          <th>Severity</th>
          <th>Status</th>
          <th>Reported</th>
          <th>Update</th>
        </tr>
      </thead>
      <tbody>
        ${reports.map(r => `
          <tr>
            <td class="mono small">${r.id}</td>
            <td>${escapeHtml(r.type)}<div class="small text-dim">${escapeHtml(r.description).slice(0, 60)}${r.description.length > 60 ? '…' : ''}</div></td>
            <td>${escapeHtml(r.userName)}</td>
            <td>${escapeHtml(r.location)}</td>
            <td><span class="tag ${severityTagClass(r.severity)}">${r.severity}</span></td>
            <td><span class="tag ${statusTagClass(r.status)}">${r.status.replace('-', ' ')}</span></td>
            <td class="small text-dim mono">${SS.timeAgo(r.createdAt)}</td>
            <td>
              <select onchange="updateStatus('${r.id}', this.value)" style="background:var(--bg-panel); border:1px solid var(--border); color:var(--text); border-radius:6px; padding:6px 8px; font-size:12.5px;">
                <option value="pending" ${r.status === 'pending' ? 'selected' : ''}>Pending</option>
                <option value="in-progress" ${r.status === 'in-progress' ? 'selected' : ''}>In progress</option>
                <option value="resolved" ${r.status === 'resolved' ? 'selected' : ''}>Resolved</option>
              </select>
            </td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function updateStatus(reportId, status) {
  SS.updateReportStatus(reportId, status);
  renderStats();
  renderTable();
}

renderStats();
renderTable();
