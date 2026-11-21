/* ==========================================================================
   SafeSphere — Data layer (localStorage)
   NOTE: this is a client-only demo store. Passwords are kept in plain text
   in the browser's localStorage, which is fine for a static prototype but
   is NOT secure — a real deployment needs a real backend with hashed
   passwords and server-side sessions before handling real user data.
   ========================================================================== */

const SS = {
  KEYS: {
    USERS: 'safesphere_users',
    SESSION: 'safesphere_session',
    REPORTS: 'safesphere_reports',
    SEQ: 'safesphere_report_seq',
  },

  // ---------- bootstrap ----------
  init() {
    if (!localStorage.getItem(this.KEYS.USERS)) {
      const seedUsers = [
        {
          id: 'u_admin',
          name: 'System Admin',
          email: 'admin@safesphere.io',
          phone: '+880 1000-000000',
          password: 'admin123',
          role: 'admin',
          createdAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem(this.KEYS.USERS, JSON.stringify(seedUsers));
    }
    if (!localStorage.getItem(this.KEYS.REPORTS)) {
      localStorage.setItem(this.KEYS.REPORTS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.KEYS.SEQ)) {
      localStorage.setItem(this.KEYS.SEQ, '0');
    }
  },

  // ---------- users ----------
  getUsers() {
    return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
  },
  saveUsers(users) {
    localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
  },
  findUserByEmail(email) {
    return this.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());
  },
  registerUser({ name, email, phone, password }) {
    if (this.findUserByEmail(email)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const users = this.getUsers();
    const user = {
      id: 'u_' + Date.now(),
      name, email, phone, password,
      role: 'user',
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    this.saveUsers(users);
    return { ok: true, user };
  },
  updateUser(userId, patch) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return { ok: false, error: 'User not found.' };
    users[idx] = { ...users[idx], ...patch };
    this.saveUsers(users);
    if (this.getSession()?.id === userId) {
      this.setSession(users[idx]);
    }
    return { ok: true, user: users[idx] };
  },

  // ---------- session ----------
  login(email, password) {
    const user = this.findUserByEmail(email);
    if (!user || user.password !== password) {
      return { ok: false, error: 'Incorrect email or password.' };
    }
    this.setSession(user);
    return { ok: true, user };
  },
  setSession(user) {
    const { password, ...safe } = user;
    localStorage.setItem(this.KEYS.SESSION, JSON.stringify(safe));
  },
  getSession() {
    const raw = localStorage.getItem(this.KEYS.SESSION);
    return raw ? JSON.parse(raw) : null;
  },
  logout() {
    localStorage.removeItem(this.KEYS.SESSION);
  },

  // ---------- reports ----------
  getReports() {
    return JSON.parse(localStorage.getItem(this.KEYS.REPORTS) || '[]');
  },
  saveReports(reports) {
    localStorage.setItem(this.KEYS.REPORTS, JSON.stringify(reports));
  },
  nextCaseId() {
    const n = parseInt(localStorage.getItem(this.KEYS.SEQ) || '0', 10) + 1;
    localStorage.setItem(this.KEYS.SEQ, String(n));
    const year = new Date().getFullYear();
    return `SS-${year}-${String(n).padStart(4, '0')}`;
  },
  createReport({ userId, userName, type, severity, location, description }) {
    const reports = this.getReports();
    const report = {
      id: this.nextCaseId(),
      userId, userName, type, severity, location, description,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    reports.unshift(report);
    this.saveReports(reports);
    return report;
  },
  getReportsForUser(userId) {
    return this.getReports().filter(r => r.userId === userId);
  },
  updateReportStatus(reportId, status) {
    const reports = this.getReports();
    const idx = reports.findIndex(r => r.id === reportId);
    if (idx === -1) return { ok: false };
    reports[idx].status = status;
    reports[idx].updatedAt = new Date().toISOString();
    this.saveReports(reports);
    return { ok: true, report: reports[idx] };
  },

  // ---------- helpers ----------
  timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  },
  formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  },
};

SS.init();
