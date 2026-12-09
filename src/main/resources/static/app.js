const app = document.querySelector("#app");
const TOKEN_KEY = "pgs.jwt";
const state = {
  token: localStorage.getItem(TOKEN_KEY),
  page: "dashboard",
  payments: [],
  pageNumber: 0,
  totalPayments: 0,
  currentPayment: null,
  profile: null,
  notice: "",
  noticeType: "success",
  loading: false
};

const icons = {
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  card: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></svg>',
  user: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  refund: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-2"/></svg>',
  logout: '<svg viewBox="0 0 24 24"><path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14m-7-7 7 7-7 7"/></svg>',
  shield: '<svg viewBox="0 0 24 24"><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>',
  chevron: '<svg viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>'
};

function icon(name, extra = "") {
  return `<span class="icon ${extra}" aria-hidden="true">${icons[name] || ""}</span>`;
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function money(value) {
  const amount = Number(value || 0);
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

function dateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? escapeHtml(value) : date.toLocaleString([], {
    dateStyle: "medium", timeStyle: "short"
  });
}

function statusBadge(status = "UNKNOWN") {
  const normalized = String(status).toLowerCase();
  return `<span class="badge badge-${escapeHtml(normalized)}"><i></i>${escapeHtml(status.replaceAll("_", " "))}</span>`;
}

async function request(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (state.token) headers.Authorization = `Bearer ${state.token}`;
  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new Error("Could not reach the server. Check that the Spring Boot application is running.");
  }
  const text = await response.text();
  let data = text;
  try { data = text ? JSON.parse(text) : null; } catch { /* Plain-text API responses are supported. */ }
  if (!response.ok) {
    const message = typeof data === "string" ? data : data?.message || data?.error || `Request failed (${response.status})`;
    if (response.status === 401 && state.token) {
      localStorage.removeItem(TOKEN_KEY);
      state.token = null;
    }
    throw new Error(message);
  }
  return data;
}

function setNotice(message, type = "success") {
  state.notice = message;
  state.noticeType = type;
}

function clearNotice() {
  state.notice = "";
}

function showNotice() {
  if (!state.notice) return "";
  const markup = `<div class="toast toast-${state.noticeType}" role="status">${escapeHtml(state.notice)}<button class="toast-close" data-action="dismiss" aria-label="Dismiss">×</button></div>`;
  state.notice = "";
  return markup;
}

function render() {
  if (!state.token) {
    app.innerHTML = state.page === "register" || state.page === "login"
      ? renderAuth(state.page)
      : renderLanding();
  } else {
    app.innerHTML = renderShell();
  }
  bindEvents();
}

function renderLanding() {
  return `
    <main class="landing">
      <header class="landing-nav">
        <a class="brand" href="#" data-page="landing"><span class="brand-mark">P</span><span>PGS<span class="brand-dot">.</span></span></a>
        <nav class="landing-links" aria-label="Main navigation">
          <a href="#features">Features</a><a href="#how-it-works">How it works</a>
        </nav>
        <div class="nav-actions">
          <button class="button button-quiet" data-page="login">Log in</button>
          <button class="button button-primary button-small" data-page="register">Create account ${icon("arrow")}</button>
        </div>
      </header>
      <section class="hero">
        <div class="hero-copy">
          <div class="eyebrow"><span class="pulse-dot"></span> A better way to test payments</div>
          <h1>Payments made<br><span>simple.</span> Systems made<br>reliable.</h1>
          <p>Explore the complete payment lifecycle in a secure, developer-friendly simulator. No real payment provider required.</p>
          <div class="hero-actions">
            <button class="button button-primary" data-page="register">Get started ${icon("arrow")}</button>
            <button class="button button-outline" data-page="login">Sign in to your account</button>
          </div>
          <div class="hero-proof"><span class="proof-avatars"><i>D</i><i>A</i><i>M</i></span><span>Built for developers and curious minds</span></div>
        </div>
        <div class="hero-art" aria-label="Illustration of a protected digital payment">
          <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div>
          <div class="art-glow"></div>
          <div class="art-card"><span class="art-chip"></span><span class="art-card-line"></span><span class="art-card-line short"></span><span class="art-card-brand">PGS</span></div>
          <div class="art-shield">${icon("shield")}<span class="shield-check">✓</span></div>
          <span class="art-spark spark-one">✦</span><span class="art-spark spark-two">✧</span>
          <div class="art-caption"><span class="caption-check">✓</span><span><b>Transaction protected</b><small>Secure by design</small></span></div>
        </div>
      </section>
      <section class="feature-band" id="features">
        <div><span class="feature-icon">${icon("shield")}</span><b>Secure by design</b><small>JWT authentication and encrypted passwords</small></div>
        <div><span class="feature-icon">↗</span><b>Lifecycle ready</b><small>Payments, statuses, and refunds in one place</small></div>
        <div><span class="feature-icon">⌘</span><b>Developer friendly</b><small>Explore APIs without a real provider</small></div>
      </section>
      <section class="landing-bottom" id="how-it-works"><span class="eyebrow">YOUR PAYMENT WORKSPACE</span><h2>Every transaction, in view.</h2><p>Sign in to create payments, check transaction status, and request eligible refunds.</p><button class="button button-primary" data-page="register">Open your workspace ${icon("arrow")}</button></section>
      <footer class="landing-footer"><a class="brand" href="#" data-page="landing"><span class="brand-mark">P</span><span>PGS<span class="brand-dot">.</span></span></a><span>Payment Gateway Simulator · Built with Spring Boot</span></footer>
    </main>`;
}

function renderAuth(mode) {
  const register = mode === "register";
  return `
    <main class="auth-page">
      <section class="auth-brand-panel">
        <a class="brand brand-light" href="#" data-page="landing"><span class="brand-mark">P</span><span>PGS<span class="brand-dot">.</span></span></a>
        <div class="auth-brand-copy">
          <span class="eyebrow eyebrow-light">PAYMENT GATEWAY SIMULATOR</span>
          <h1>${register ? "Make payments<br>feel simple." : "Welcome back<br>to your workspace."}</h1>
          <p>${register ? "Create your account and explore secure, simulated transactions." : "Your payment workspace is ready when you are."}</p>
          <div class="auth-shield">${icon("shield")}<span>Protected by secure authentication</span></div>
        </div>
        <span class="auth-panel-footer">A safe place to test what moves money.</span>
      </section>
      <section class="auth-form-panel">
        <div class="auth-form-wrap">
          <button class="back-link" data-page="landing">${icon("back")} Back to home</button>
          <div class="auth-form-heading"><span class="eyebrow">${register ? "LET'S GET STARTED" : "GOOD TO SEE YOU"}</span><h2>${register ? "Create your account" : "Log in to your account"}</h2><p>${register ? "Use a username and password to get started." : "Enter your credentials to continue."}</p></div>
          ${state.notice ? `<div class="form-alert alert-${state.noticeType}" role="alert">${escapeHtml(state.notice)}</div>` : ""}
          <form id="auth-form" class="form-stack">
            <label>Username<input name="username" autocomplete="username" placeholder="Choose a username" required minlength="2"></label>
            <label>Password<input name="password" type="password" autocomplete="${register ? "new-password" : "current-password"}" placeholder="${register ? "Create a password" : "Enter your password"}" required minlength="6"></label>
            <button class="button button-primary button-wide" type="submit" ${state.loading ? "disabled" : ""}>${state.loading ? "Please wait…" : register ? "Create account" : "Log in"} ${icon("arrow")}</button>
          </form>
          <p class="auth-switch">${register ? "Already have an account?" : "New to PGS?"} <button class="text-button" data-page="${register ? "login" : "register"}">${register ? "Log in" : "Create an account"}</button></p>
          <div class="auth-note">${icon("shield")} Your credentials are protected with secure authentication.</div>
        </div>
      </section>
    </main>`;
}

function renderShell() {
  const nav = [
    ["dashboard", "Overview", "grid"],
    ["create", "Create payment", "plus"],
    ["payments", "Payments", "card"],
    ["refunds", "Refunds", "refund"],
    ["profile", "Profile", "user"]
  ];
  return `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand brand-light sidebar-brand" href="#" data-page="dashboard"><span class="brand-mark">P</span><span>PGS<span class="brand-dot">.</span></span></a>
        <div class="workspace-label">WORKSPACE</div>
        <nav class="side-nav" aria-label="Workspace navigation">
          ${nav.map(([page, label, symbol]) => `<button class="side-link ${state.page === page || (state.page === "detail" && page === "payments") ? "active" : ""}" data-page="${page}">${icon(symbol)}<span>${label}</span>${state.page === page ? '<span class="nav-active-mark"></span>' : ""}</button>`).join("")}
        </nav>
        <div class="sidebar-bottom">
          <div class="sidebar-tip"><span class="tip-icon">${icon("shield")}</span><b>Safe sandbox</b><small>Payments are simulated. No real funds are moved.</small></div>
          <button class="side-link logout-link" data-action="logout">${icon("logout")}<span>Log out</span></button>
        </div>
      </aside>
      <main class="workspace">
        <header class="topbar">
          <div class="mobile-brand"><button class="mobile-menu" data-action="menu" aria-label="Toggle menu">☰</button><a class="brand" href="#" data-page="dashboard"><span class="brand-mark">P</span><span>PGS<span class="brand-dot">.</span></span></a></div>
          <div class="breadcrumb"><span>Workspace</span>${icon("chevron")}<b>${escapeHtml(pageTitle())}</b></div>
          <div class="topbar-right"><span class="environment-pill"><i></i> Sandbox</span><button class="profile-trigger" data-page="profile" aria-label="Open profile"><span class="profile-avatar">${escapeHtml((localStorage.getItem("pgs.username") || "U").slice(0, 1).toUpperCase())}</span><span class="profile-name">${escapeHtml(localStorage.getItem("pgs.username") || "Account")}<small>${escapeHtml(state.profile?.role || "View profile")}</small></span></button></div>
        </header>
        ${showNotice()}
        <div class="page-content">${renderPage()}</div>
      </main>
    </div>`;
}

function pageTitle() {
  return ({ dashboard: "Overview", create: "Create payment", payments: "Payments", detail: "Payment details", refunds: "Refunds", profile: "Profile" })[state.page] || "Overview";
}

function renderPage() {
  if (state.page === "create") return renderCreatePayment();
  if (state.page === "payments") return renderPayments();
  if (state.page === "detail") return renderPaymentDetail();
  if (state.page === "refunds") return renderRefunds();
  if (state.page === "profile") return renderProfile();
  return renderDashboard();
}

function renderProfile() {
  if (state.loading && !state.profile) return loadingBlock();
  if (!state.profile) {
    return `<div class="page-heading"><span class="eyebrow">ACCOUNT</span><h1>Profile</h1><p>We couldn't load your account details.</p></div><section class="panel profile-panel">${state.notice ? `<div class="form-alert alert-error">${escapeHtml(state.notice)}</div>` : ""}<button class="button button-outline" data-action="reload-profile">Try again</button></section>`;
  }
  const username = escapeHtml(state.profile.username);
  const role = escapeHtml(state.profile.role);
  return `<div class="page-heading"><span class="eyebrow">ACCOUNT SETTINGS</span><h1>Profile</h1><p>Your account information and access level.</p></div>
    <section class="profile-layout">
      <article class="panel profile-card"><div class="profile-card-cover"></div><div class="profile-card-body"><div class="profile-large-avatar">${escapeHtml(username.slice(0, 1).toUpperCase())}</div><h2>${username}</h2><p>Payment Gateway Simulator account</p><span class="role-pill">${role}</span></div></article>
      <article class="panel profile-details"><div class="panel-heading"><div><h2>Account details</h2><p>Information associated with your signed-in account</p></div></div><dl class="detail-list"><div><dt>Username</dt><dd>${username}</dd></div><div><dt>Account role</dt><dd>${role}</dd></div><div><dt>Account status</dt><dd><span class="badge badge-success"><i></i>ACTIVE</span></dd></div></dl><div class="profile-security">${icon("shield")}<span><b>Protected account</b><small>Your session is authenticated with a secure access token.</small></span></div></article>
    </section>`;
}

function renderDashboard() {
  const all = state.payments;
  const successful = all.filter(item => item.paymentStatus === "SUCCESS");
  const initiated = all.filter(item => item.paymentStatus === "INITIATED");
  const refunded = all.filter(item => item.paymentStatus === "REFUNDED");
  const total = all.reduce((sum, item) => sum + Number(item.amount || 0), 0);
  return `
    <div class="page-heading heading-row"><div><span class="eyebrow">YOUR PAYMENT SPACE</span><h1>Overview</h1><p>Here's what's happening with your transactions.</p></div><button class="button button-primary" data-page="create">${icon("plus")} New payment</button></div>
    ${state.loading ? loadingBlock() : state.payments.length || state.totalPayments ? `
    <section class="stats-grid">
      ${statCard("Total payments", state.totalPayments, "Across your workspace", "card", "stat-blue")}
      ${statCard("Successful", successful.length, `${money(successful.reduce((sum, item) => sum + Number(item.amount || 0), 0))} processed`, "✓", "stat-green")}
      ${statCard("Refunded", refunded.length, "Fully refunded payments", "refund", "stat-purple")}
      ${statCard("In progress", initiated.length, "Awaiting completion", "↗", "stat-amber")}
    </section>
    <section class="content-grid">
      <div class="panel transaction-panel">
        <div class="panel-heading"><div><h2>Recent payments</h2><p>Your latest payment activity</p></div><button class="link-button" data-page="payments">View all ${icon("arrow")}</button></div>
        ${renderPaymentTable(all.slice(0, 5), false)}
      </div>
      <aside class="panel balance-panel"><span class="balance-kicker">TOTAL PAYMENT VOLUME</span><strong>${money(total)}</strong><span class="balance-subtitle">From the latest ${all.length} loaded payments</span><div class="balance-chart" aria-hidden="true"><div class="chart-lines"></div><svg viewBox="0 0 360 120" preserveAspectRatio="none"><path d="M0 94 C30 86 37 96 62 70 S94 75 118 54 S151 78 182 47 S223 62 250 32 S285 60 313 24 S342 39 360 10" fill="none" stroke="currentColor" stroke-width="3"/><path d="M0 94 C30 86 37 96 62 70 S94 75 118 54 S151 78 182 47 S223 62 250 32 S285 60 313 24 S342 39 360 10 L360 120 L0 120Z" fill="url(#chart-fill)" opacity=".25"/><defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#557cf5"/><stop offset="1" stop-color="#557cf5" stop-opacity="0"/></linearGradient></defs></svg></div><button class="button button-outline button-wide" data-page="payments">Explore payments ${icon("arrow")}</button></aside>
    </section>` : `
    <section class="empty-state dashboard-empty"><div class="empty-illustration">${icon("card")}</div><h2>Your payment workspace starts here</h2><p>Once you create a payment, you'll see activity, statuses, and totals in this overview.</p><button class="button button-primary" data-page="create">${icon("plus")} Create a payment</button></section>`}
    <section class="dashboard-footer-note">${icon("shield")} <span><b>You're in the sandbox.</b> This simulator does not connect to a real payment provider or move real money.</span></section>`;
}

function statCard(title, value, subtitle, symbol, color) {
  const art = icons[symbol] ? icon(symbol) : `<span class="stat-symbol">${symbol}</span>`;
  return `<article class="stat-card"><div class="stat-top"><span>${escapeHtml(title)}</span><span class="stat-icon ${color}">${art}</span></div><strong>${escapeHtml(value)}</strong><small>${escapeHtml(subtitle)}</small></article>`;
}

function renderPayments() {
  return `
    <div class="page-heading heading-row"><div><span class="eyebrow">TRANSACTION ACTIVITY</span><h1>Payments</h1><p>Review and track your payment transactions.</p></div><button class="button button-primary" data-page="create">${icon("plus")} New payment</button></div>
    <section class="panel list-panel">
      <div class="list-toolbar"><div class="search-wrap">${icon("search")}<input id="payment-search" type="search" placeholder="Search transaction ID…" aria-label="Search transaction ID"></div><select id="status-filter" aria-label="Filter by status"><option value="">All statuses</option><option>INITIATED</option><option>SUCCESS</option><option>FAILED</option><option>REFUNDED</option></select><button class="button button-outline button-small" data-action="refresh">Refresh ${icon("arrow")}</button></div>
      <div id="payments-table">${state.loading ? loadingBlock() : renderPaymentTable(state.payments, true)}</div>
      <div class="pagination"><span>Showing ${state.payments.length ? state.pageNumber * 20 + 1 : 0}–${state.pageNumber * 20 + state.payments.length} of ${state.totalPayments}</span><div><button class="page-arrow" data-action="prev-page" ${state.pageNumber <= 0 ? "disabled" : ""} aria-label="Previous page">‹</button><span class="page-current">${state.pageNumber + 1}</span><button class="page-arrow" data-action="next-page" ${(state.pageNumber + 1) * 20 >= state.totalPayments ? "disabled" : ""} aria-label="Next page">›</button></div></div>
    </section>`;
}

function renderPaymentTable(payments, interactive) {
  if (!payments.length) return `<div class="table-empty"><span class="empty-illustration">${icon("card")}</span><b>No payments yet</b><span>Create your first payment to see it here.</span>${interactive ? '<button class="link-button" data-page="create">Create a payment →</button>' : ""}</div>`;
  return `<div class="table-scroll"><table><thead><tr><th>Transaction</th><th>Amount</th><th>Method</th><th>Status</th><th>Created</th>${interactive ? "<th>Actions</th>" : ""}</tr></thead><tbody>${payments.map(payment => `
    <tr>
      <td><button class="transaction-link" data-payment="${escapeHtml(payment.id)}">${escapeHtml(payment.transactionId || `PAY-${payment.id}`)}</button></td>
      <td class="amount-cell">${money(payment.amount)}</td>
      <td>${escapeHtml((payment.paymentMethod || "—").replaceAll("_", " "))}</td>
      <td>${statusBadge(payment.paymentStatus)}</td>
      <td class="date-cell">${dateTime(payment.createdAt)}</td>
      ${interactive ? `<td><div class="row-actions">${["INITIATED", "PROCESSING"].includes(payment.paymentStatus) ? `<button class="mini-action mini-success" data-action="set-status" data-status="SUCCESS" data-id="${escapeHtml(payment.id)}">Succeed</button><button class="mini-action mini-fail" data-action="set-status" data-status="FAILED" data-id="${escapeHtml(payment.id)}">Fail</button>` : ""}<button class="row-arrow" data-payment="${escapeHtml(payment.id)}" aria-label="Open payment details">${icon("arrow")}</button></div></td>` : ""}
    </tr>`).join("")}</tbody></table></div>`;
}

function renderCreatePayment() {
  return `
    <div class="page-heading"><span class="eyebrow">SIMULATE A TRANSACTION</span><h1>Create payment</h1><p>Enter payment details to start a new simulated transaction.</p></div>
    <section class="form-layout">
      <div class="panel form-panel">
        ${state.notice ? `<div class="form-alert alert-${state.noticeType}" role="alert">${escapeHtml(state.notice)}</div>` : ""}
        <form id="payment-form" class="form-stack">
          <label>Amount<div class="amount-input"><span>$</span><input name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div></label>
          <label>Payment method<select name="paymentMethod" required><option value="" disabled selected>Select a payment method</option><option value="CARD">Card</option><option value="UPI">UPI</option><option value="WALLET">Wallet</option><option value="NET_BANKING">Net banking</option></select></label>
          <div class="form-info">${icon("shield")}<span>Demo transaction only. No card or banking details are collected.</span></div>
          <button class="button button-primary button-wide" type="submit" ${state.loading ? "disabled" : ""}>${state.loading ? "Processing…" : "Create payment"} ${icon("arrow")}</button>
        </form>
      </div>
      <aside class="panel side-info"><span class="info-icon">${icon("shield")}</span><h2>Safe to explore</h2><p>This simulator records a test transaction in your database. It never contacts a bank, card network, or payment provider.</p><div class="info-rule"></div><div class="info-step"><span>01</span><p><b>Choose an amount</b><small>Enter any positive test amount.</small></p></div><div class="info-step"><span>02</span><p><b>Select a method</b><small>Card, UPI, wallet, or net banking.</small></p></div><div class="info-step"><span>03</span><p><b>Track the result</b><small>Find the transaction in Payments.</small></p></div></aside>
    </section>`;
}

function renderPaymentDetail() {
  const payment = state.currentPayment;
  if (!payment && state.loading) return loadingBlock();
  if (!payment) return `<div class="page-heading"><button class="back-link" data-page="payments">${icon("back")} Back to payments</button><h1>Payment not found</h1><p>We couldn't load this transaction.</p></div>`;
  return `
    <div class="page-heading"><button class="back-link" data-page="payments">${icon("back")} Back to payments</button><div class="detail-title"><div><span class="eyebrow">TRANSACTION DETAILS</span><h1>${escapeHtml(payment.transactionId || `PAY-${payment.id}`)}</h1></div>${statusBadge(payment.paymentStatus)}</div></div>
    <section class="detail-grid">
      <div class="panel detail-panel"><div class="panel-heading"><div><h2>Payment details</h2><p>Information about this transaction</p></div></div>
        <dl class="detail-list">
          <div><dt>Payment ID</dt><dd>${escapeHtml(payment.id)}</dd></div>
          <div><dt>Transaction reference</dt><dd class="mono">${escapeHtml(payment.transactionId || "—")}</dd></div>
          <div><dt>Amount</dt><dd class="detail-amount">${money(payment.amount)}</dd></div>
          <div><dt>Payment method</dt><dd>${escapeHtml((payment.paymentMethod || "—").replaceAll("_", " "))}</dd></div>
          <div><dt>Created</dt><dd>${dateTime(payment.createdAt)}</dd></div>
          <div><dt>Last updated</dt><dd>${dateTime(payment.updatedAt)}</dd></div>
        </dl>
      </div>
      <aside class="panel detail-aside">${["INITIATED", "PROCESSING"].includes(payment.paymentStatus) ? `<span class="info-icon">${icon("card")}</span><h2>Simulate payment result</h2><p>This simulator doesn't contact a bank. Choose an outcome to move the payment through its lifecycle.</p><div class="simulate-actions"><button class="button button-primary button-wide" data-action="set-status" data-status="SUCCESS" data-id="${escapeHtml(payment.id)}">Mark as successful</button><button class="button button-outline button-wide" data-action="set-status" data-status="FAILED" data-id="${escapeHtml(payment.id)}">Mark as failed</button></div>` : `<span class="info-icon">${icon("card")}</span><h2>Payment outcome</h2><p>This transaction is ${escapeHtml(String(payment.paymentStatus).toLowerCase())}. Payment outcomes cannot be changed from this screen.</p>`}${payment.paymentStatus === "SUCCESS" ? `<div class="refund-callout"><h2>Need to refund this payment?</h2><p>Request a refund up to the original payment amount.</p><button class="button button-primary button-wide" data-action="refund-this" data-payment="${escapeHtml(payment.id)}">Request a refund ${icon("arrow")}</button></div>` : payment.paymentStatus !== "SUCCESS" ? `<span class="muted-note">Refunds are available after a payment succeeds.</span>` : ""}</aside>
    </section>`;
}

function renderRefunds() {
  const eligible = state.payments.filter(payment => payment.paymentStatus === "SUCCESS");
  const refunded = state.payments.filter(payment => payment.paymentStatus === "REFUNDED");
  return `
    <div class="page-heading"><span class="eyebrow">PAYMENT REVERSALS</span><h1>Refunds</h1><p>Request a refund for an eligible successful payment.</p></div>
    <section class="panel refund-intro"><span class="info-icon">${icon("refund")}</span><div><h2>Refunds in your simulator</h2><p>The API supports refund creation. It doesn't currently provide a refund-history endpoint, so this page shows eligible payments and fully refunded payments.</p></div></section>
    <div class="refund-columns">
      <section class="panel list-panel"><div class="panel-heading"><div><h2>Eligible payments</h2><p>Successful payments that may be refunded</p></div></div>${eligible.length ? renderRefundPaymentList(eligible, "eligible") : '<div class="table-empty"><b>No eligible payments</b><span>Successful payments will appear here.</span></div>'}</section>
      <section class="panel list-panel"><div class="panel-heading"><div><h2>Refunded payments</h2><p>Payments marked as fully refunded</p></div></div>${refunded.length ? renderRefundPaymentList(refunded, "refunded") : '<div class="table-empty"><b>No refunded payments</b><span>Fully refunded payments will appear here.</span></div>'}</section>
    </div>`;
}

function renderRefundPaymentList(payments, kind) {
  return `<div class="refund-payment-list">${payments.map(payment => `<div class="refund-payment-row"><div class="refund-row-icon">${icon("card")}</div><div class="refund-row-copy"><button class="transaction-link" data-payment="${escapeHtml(payment.id)}">${escapeHtml(payment.transactionId || `PAY-${payment.id}`)}</button><small>${money(payment.amount)} · ${escapeHtml((payment.paymentMethod || "—").replaceAll("_", " "))}</small></div>${kind === "eligible" ? `<button class="button button-outline button-small" data-action="refund-this" data-payment="${escapeHtml(payment.id)}">Refund</button>` : statusBadge("REFUNDED")}</div>`).join("")}</div>`;
}

function loadingBlock() {
  return `<div class="loading-block"><span class="spinner"></span><span>Loading your workspace…</span></div>`;
}

async function loadPayments(page = 0) {
  state.loading = true;
  state.pageNumber = page;
  render();
  try {
    const data = await request(`/api/payments?page=${page}&size=20&sort=createdAt,desc`);
    state.payments = Array.isArray(data) ? data : (data?.content || []);
    state.totalPayments = data?.totalElements ?? state.payments.length;
  } catch (error) {
    setNotice(error.message, "error");
    if (!state.token) {
      state.page = "login";
      render();
      return;
    }
    state.payments = [];
    state.totalPayments = 0;
  } finally {
    state.loading = false;
  }
  render();
}

async function loadPayment(id) {
  state.currentPayment = null;
  state.loading = true;
  render();
  try {
    state.currentPayment = await request(`/api/payments/${encodeURIComponent(id)}`);
    clearNotice();
  } catch (error) {
    setNotice(error.message, "error");
  } finally {
    state.loading = false;
    render();
  }
}

function go(page) {
  state.page = page;
  clearNotice();
  if (page === "landing" || page === "register" || page === "login") {
    state.token = null;
    render();
  } else if (state.token) {
    render();
    if (page === "profile") loadProfile();
    else if (state.payments.length === 0 || state.totalPayments === 0) loadPayments();
  } else {
    state.page = "login";
    render();
  }
}

function bindEvents() {
  app.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", event => {
    event.preventDefault();
    go(button.dataset.page);
  }));
  app.querySelectorAll("[data-payment]").forEach(button => button.addEventListener("click", () => {
    state.page = "detail";
    loadPayment(button.dataset.payment);
  }));
  app.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => handleAction(button)));
  app.querySelector("#auth-form")?.addEventListener("submit", submitAuth);
  app.querySelector("#payment-form")?.addEventListener("submit", submitPayment);
  app.querySelector("#payment-search")?.addEventListener("input", filterPayments);
  app.querySelector("#status-filter")?.addEventListener("change", filterPayments);
  app.querySelector(".toast-close")?.addEventListener("click", clearAndRender);
}

function clearAndRender() {
  clearNotice();
  render();
}

function handleAction(button) {
  const action = button.dataset.action;
  if (action === "logout") {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem("pgs.username");
    state.token = null;
    state.payments = [];
    state.totalPayments = 0;
    state.page = "landing";
    clearNotice();
    render();
  } else if (action === "refresh") loadPayments(state.pageNumber);
  else if (action === "next-page") loadPayments(state.pageNumber + 1);
  else if (action === "prev-page") loadPayments(Math.max(0, state.pageNumber - 1));
  else if (action === "refund-this") {
    const paymentId = button.dataset.payment;
    const payment = state.payments.find(item => String(item.id) === String(paymentId)) || state.currentPayment;
    if (payment) showRefundForm(payment);
  } else if (action === "set-status") {
    simulatePaymentStatus(button.dataset.id, button.dataset.status);
  } else if (action === "reload-profile") {
    loadProfile();
  } else if (action === "menu") {
    app.querySelector(".sidebar")?.classList.toggle("sidebar-open");
  } else if (action === "dismiss") clearAndRender();
}

async function loadProfile() {
  state.loading = true;
  state.profile = null;
  render();
  try {
    state.profile = await request("/api/auth/me");
    clearNotice();
  } catch (error) {
    setNotice(error.message, "error");
  } finally {
    state.loading = false;
    render();
  }
}

async function simulatePaymentStatus(id, status) {
  state.loading = true;
  clearNotice();
  render();
  try {
    const updated = await request(`/api/payments/${encodeURIComponent(id)}/status`, {
      method: "PUT",
      body: JSON.stringify({ status })
    });
    state.currentPayment = state.page === "detail" ? updated : state.currentPayment;
    setNotice(`Payment marked ${status.toLowerCase()}.`);
    await loadPayments(state.pageNumber);
  } catch (error) {
    state.loading = false;
    setNotice(error.message, "error");
    render();
  }
}

async function submitAuth(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  const username = String(form.get("username") || "").trim();
  const password = String(form.get("password") || "");
  const register = state.page === "register";
  state.loading = true;
  state.notice = "";
  render();
  try {
    const result = await request(`/api/auth/${register ? "register" : "login"}`, {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
    if (register) {
      state.page = "login";
      setNotice("Account created. Log in with your new credentials.");
    } else {
      state.token = result?.token;
      if (!state.token) throw new Error("The server did not return an authentication token.");
      localStorage.setItem(TOKEN_KEY, state.token);
      localStorage.setItem("pgs.username", username);
      state.page = "dashboard";
      setNotice(`Welcome back, ${username}.`);
    }
  } catch (error) {
    setNotice(error.message, "error");
  } finally {
    state.loading = false;
  }
  render();
  if (state.token && state.page === "dashboard") loadPayments();
}

async function submitPayment(event) {
  event.preventDefault();
  const form = new FormData(event.currentTarget);
  state.loading = true;
  state.notice = "";
  render();
  try {
    const payment = await request("/api/payments", {
      method: "POST",
      body: JSON.stringify({
        amount: Number(form.get("amount")),
        paymentMethod: String(form.get("paymentMethod"))
      })
    });
    state.currentPayment = payment;
    state.page = "detail";
    setNotice("Payment created successfully.");
    await loadPayments();
  } catch (error) {
    state.loading = false;
    setNotice(error.message, "error");
    render();
  }
}

function showRefundForm(payment) {
  const modal = document.createElement("dialog");
  modal.className = "refund-dialog";
  modal.innerHTML = `<form method="dialog" class="dialog-close-form"><button class="dialog-x" aria-label="Close">×</button></form>
    <span class="eyebrow">PAYMENT REFUND</span><h2>Request a refund</h2><p>Refunding <b>${escapeHtml(payment.transactionId || `PAY-${payment.id}`)}</b> for up to ${money(payment.amount)}.</p>
    <form id="refund-form" class="form-stack"><label>Refund amount<div class="amount-input"><span>$</span><input name="amount" type="number" min="0.01" max="${Number(payment.amount)}" step="0.01" value="${Number(payment.amount)}" required></div></label><div class="form-alert hidden" id="refund-error" role="alert"></div><button class="button button-primary button-wide" type="submit">Submit refund ${icon("arrow")}</button></form>`;
  document.body.append(modal);
  modal.showModal();
  modal.querySelector("#refund-form").addEventListener("submit", async event => {
    event.preventDefault();
    const amount = Number(new FormData(event.currentTarget).get("amount"));
    const errorBox = modal.querySelector("#refund-error");
    const submit = event.currentTarget.querySelector("button[type=submit]");
    submit.disabled = true;
    try {
      await request(`/api/payments/${encodeURIComponent(payment.id)}/refunds`, {
        method: "POST", body: JSON.stringify({ amount })
      });
      modal.close();
      modal.remove();
      setNotice("Refund created successfully.");
      state.page = "refunds";
      await loadPayments();
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.classList.remove("hidden");
      submit.disabled = false;
    }
  });
  modal.addEventListener("close", () => modal.remove(), { once: true });
}

function filterPayments() {
  const query = (app.querySelector("#payment-search")?.value || "").trim().toLowerCase();
  const status = app.querySelector("#status-filter")?.value || "";
  const filtered = state.payments.filter(payment =>
    (!query || String(payment.transactionId || "").toLowerCase().includes(query)) &&
    (!status || payment.paymentStatus === status)
  );
  const table = app.querySelector("#payments-table");
  if (table) table.innerHTML = renderPaymentTable(filtered, true);
  table?.querySelectorAll("[data-payment]").forEach(button => button.addEventListener("click", () => {
    state.page = "detail";
    loadPayment(button.dataset.payment);
  }));
}

if (state.token) loadPayments();
else render();
