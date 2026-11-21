/* ==========================================================================
   SafeSphere — Dashboard logic
   ========================================================================== */

let session = null;

(function guard() {
  session = SS.getSession();
  if (!session) {
    window.location.href = 'index.html';
    return;
  }
  if (session.role === 'admin') {
    window.location.href = 'admin.html';
  }
})();

document.getElementById('sessionUser').textContent = session ? `${session.name.toUpperCase()} · USER` : '';

// ---------- clock ----------
function tickClock() {
  const el = document.getElementById('clock');
  if (el) el.textContent = new Date().toLocaleTimeString();
}
tickClock();
setInterval(tickClock, 1000);

// ---------- tabs ----------
function showView(name) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('view-' + name).classList.add('active');
  document.querySelector(`.tab-btn[data-view="${name}"]`).classList.add('active');

  if (name === 'history') renderHistory();
  if (name === 'profile') fillProfile();
  if (name === 'assistant' && document.getElementById('chatWindow').children.length === 0) {
    appendChat('bot', "Hi, I'm the SafeSphere safety assistant. Tell me what's happening — fire, medical, crime, flood, earthquake, or an accident — and I'll give you immediate steps.");
  }
}

function logout() {
  SS.logout();
  window.location.href = 'index.html';
}

// ---------- report emergency ----------
function submitReport(e) {
  e.preventDefault();
  const type = document.getElementById('rType').value;
  const severity = document.getElementById('rSeverity').value;
  const location = document.getElementById('rLocation').value.trim();
  const description = document.getElementById('rDesc').value.trim();

  const report = SS.createReport({
    userId: session.id,
    userName: session.name,
    type, severity, location, description,
  });

  const msg = document.getElementById('reportMsg');
  msg.textContent = `Report submitted — case ${report.id}. A responder will review it shortly.`;
  msg.className = 'form-msg show success';
  e.target.reset();
  document.getElementById('rSeverity').value = 'critical';
  return false;
}

// ---------- AI assistant ----------
function appendChat(who, text) {
  const win = document.getElementById('chatWindow');
  const div = document.createElement('div');
  div.className = 'chat-msg ' + who;
  div.textContent = text;
  win.appendChild(div);
  win.scrollTop = win.scrollHeight;
}

function sendChat() {
  const input = document.getElementById('chatInput');
  const text = input.value.trim();
  if (!text) return;
  appendChat('user', text);
  input.value = '';
  setTimeout(() => {
    appendChat('bot', ASSISTANT.respond(text));
  }, 300);
}

function askAssistant(text) {
  showView('assistant');
  appendChat('user', text);
  setTimeout(() => {
    appendChat('bot', ASSISTANT.respond(text));
  }, 300);
}

// ---------- history ----------
function severityTagClass(sev) {
  return sev === 'critical' ? 'tag-critical' : sev === 'moderate' ? 'tag-moderate' : 'tag-low';
}
function statusTagClass(status) {
  return status === 'pending' ? 'tag-pending' : status === 'in-progress' ? 'tag-in-progress' : 'tag-resolved';
}

function renderHistory() {
  const list = document.getElementById('historyList');
  const reports = SS.getReportsForUser(session.id);

  if (reports.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="es-icon">🗂️</div>No reports yet. Anything you submit will show up here.</div>`;
    return;
  }

  list.innerHTML = reports.map(r => `
    <div class="report-card" data-severity="${r.severity}">
      <div class="report-card-top">
        <div>
          <div class="report-type">${escapeHtml(r.type)}</div>
        </div>
        <div class="report-case-id">${r.id}</div>
      </div>
      <div>
        <span class="tag ${severityTagClass(r.severity)}">${r.severity}</span>
        <span class="tag ${statusTagClass(r.status)}">${r.status.replace('-', ' ')}</span>
      </div>
      <div class="report-desc">${escapeHtml(r.description)}</div>
      <div class="report-meta">
        <span>📍 ${escapeHtml(r.location)}</span>
        <span>🕒 ${SS.formatDate(r.createdAt)}</span>
      </div>
    </div>
  `).join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ---------- profile ----------
function fillProfile() {
  document.getElementById('pName').value = session.name;
  document.getElementById('pPhone').value = session.phone || '';
  document.getElementById('pEmail').value = session.email;
}

function saveProfile(e) {
  e.preventDefault();
  const name = document.getElementById('pName').value.trim();
  const phone = document.getElementById('pPhone').value.trim();

  const result = SS.updateUser(session.id, { name, phone });
  const msg = document.getElementById('profileMsg');
  if (result.ok) {
    session = SS.getSession();
    document.getElementById('sessionUser').textContent = `${session.name.toUpperCase()} · USER`;
    msg.textContent = 'Profile updated.';
    msg.className = 'form-msg show success';
  } else {
    msg.textContent = result.error;
    msg.className = 'form-msg show error';
  }
  return false;
}
