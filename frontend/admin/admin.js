import { apiFetch, esc, setToken } from "/static/shared/api.js?v=20261218a";
import {
  renderBillingRevenueTab,
  renderOverviewTab,
  renderPartnersAdminTab,
  renderSupportAdminTab,
  renderSystemSettingsTab,
  renderUsersEnhancedTab,
  renderVoiceAITab,
} from "/static/admin/admin-ops.js?v=20261218a";

const statusEl = document.getElementById("admin-status");
const rolePill = document.getElementById("admin-role-pill");
const contentEl = document.getElementById("admin-content");
const pageTitleEl = document.getElementById("page-title");
const pageSubEl = document.getElementById("page-subtitle");
let activeTab = new URLSearchParams(window.location.search).get("tab") || "overview";

function initChrome() {
  if (window.lucide?.createIcons) window.lucide.createIcons();
  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("voicely-theme", next); } catch (e) {}
  });
  document.getElementById("sidebar-toggle")?.addEventListener("click", () => {
    document.getElementById("app-shell")?.classList.toggle("sidebar-collapsed");
  });
  document.getElementById("refresh-btn")?.addEventListener("click", () => render());
  document.getElementById("logout-btn")?.addEventListener("click", async () => {
    try { await apiFetch("/api/auth/logout", { method: "POST" }); } catch (e) {}
    setToken("");
    const adminLoginUrl = window.location.hostname.startsWith("admin.") ? "/login" : "/admin/login.html";
    window.location.href = adminLoginUrl;
  });
  document.getElementById("v2-global-search")?.addEventListener("input", (ev) => {
    const q = String(ev.target.value || "").toLowerCase().trim();
    contentEl.querySelectorAll("tbody tr").forEach((tr) => {
      tr.style.display = !q || tr.textContent.toLowerCase().includes(q) ? "" : "none";
    });
  });
}

function greetingLine() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

async function renderOrgs() {
  const { organizations = [] } = await apiFetch("/api/admin/organizations");
  const activeCount = organizations.filter((o) => o.status === "active").length;
  contentEl.innerHTML = `
    <section class="vk-briefing" aria-live="polite">
      <div class="vk-briefing-glow" aria-hidden="true"></div>
      <p class="vk-briefing-greeting">${greetingLine()}</p>
      <h2 class="vk-briefing-line">${organizations.length} tenant organization${organizations.length === 1 ? "" : "s"} registered — ${activeCount} active.</h2>
      <p class="vk-briefing-sub">Manage workspaces, assign phone numbers, and monitor subscription plans across Voicely.</p>
    </section>
    <div class="metric-strip card">
      <div class="metric-cell">
        <span class="section-label">Organizations</span>
        <strong class="metric-value">${organizations.length}</strong>
        <span class="metric-meta">Total tenants</span>
      </div>
      <div class="metric-cell">
        <span class="section-label">Active</span>
        <strong class="metric-value">${activeCount}</strong>
        <span class="metric-meta">Live workspaces</span>
      </div>
      <div class="metric-cell">
        <span class="section-label">Suspended</span>
        <strong class="metric-value">${organizations.length - activeCount}</strong>
        <span class="metric-meta">Restricted</span>
      </div>
      <div class="metric-cell">
        <span class="section-label">Access</span>
        <strong class="metric-value">RLS</strong>
        <span class="metric-meta">Isolated per org</span>
      </div>
    </div>
    <form id="create-org-form" class="card" style="padding:20px 22px;margin-bottom:20px">
      <div class="card-head-brand" style="margin-bottom:14px"><span class="section-label">Provisioning</span><h3>Create Tenant Organization</h3></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Organization name</span><input class="input" name="name" placeholder="Acme Health" required /></label>
        <label class="field"><span>Owner email (optional)</span><input class="input" name="owner_email" type="email" placeholder="owner@acme.com" /></label>
        <label class="field"><span>Owner password</span><input class="input" name="owner_password" type="password" placeholder="Min 8 chars" /></label>
        <button class="btn btn-primary btn-voicely btn-voicely--soft" type="submit">+ Create Organization</button>
      </div>
    </form>
    <div class="card" style="padding:20px 22px">
      <div class="card-head-brand" style="margin-bottom:12px"><span class="section-label">Directory</span><h3>All Organizations (${organizations.length})</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Slug</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${organizations.map((o) => `
              <tr>
                <td><strong>${esc(o.name)}</strong><div class="muted" style="font-size:12px"><code>${esc(o.id)}</code></div></td>
                <td>${esc(o.slug)}</td>
                <td><span class="tag ${o.status === "active" ? "tag-ok" : "tag-muted"}">${esc(o.status)}</span></td>
                <td style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="btn btn-secondary btn-sm" data-toggle-org="${esc(o.id)}" data-next="${o.status === "active" ? "suspended" : "active"}">
                    ${o.status === "active" ? "Suspend" : "Activate"}
                  </button>
                  <button type="button" class="btn btn-secondary btn-sm" data-impersonate-org="${esc(o.id)}" data-org-name="${esc(o.name)}">
                    Audited Support Access
                  </button>
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>`;

  document.getElementById("create-org-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/admin/organizations", {
      method: "POST",
      body: JSON.stringify({
        name: fd.get("name"),
        owner_email: fd.get("owner_email") || null,
        owner_password: fd.get("owner_password") || null,
      }),
    });
    await render();
  });

  contentEl.querySelectorAll("[data-toggle-org]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/admin/organizations/${btn.dataset.toggleOrg}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: btn.dataset.next }),
      });
      await render();
    });
  });

  contentEl.querySelectorAll("[data-impersonate-org]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const reason = prompt(`Audited support access into "${btn.dataset.orgName}". Enter ticket/reason (min 5 chars, logged to org_impersonations):`);
      if (!reason) return;
      const res = await apiFetch(`/api/admin/organizations/${encodeURIComponent(btn.dataset.impersonateOrg)}/impersonate`, {
        method: "POST",
        body: JSON.stringify({ reason, ttl_minutes: 15 }),
      });
      if (res.impersonation?.access_token) {
        setToken(res.impersonation.access_token);
        window.location.href = "/crm";
      }
    });
  });
}

async function renderUsers() {
  const { users = [] } = await apiFetch("/api/admin/users");
  contentEl.innerHTML = `
    <div class="card">
      <div class="card-header-row" style="margin-bottom:12px"><h3>Platform Users (${users.length})</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Email</th><th>Display Name</th><th>Role</th><th>Org ID</th></tr></thead>
          <tbody>
            ${users.map((u) => `
              <tr>
                <td><strong>${esc(u.email)}</strong></td>
                <td>${esc(u.display_name || "—")}</td>
                <td><span class="tag tag-info">${esc(u.role || "member")}</span></td>
                <td class="muted"><code>${esc(u.org_id || "—")}</code></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
}

async function renderNumbers() {
  const { numbers = [] } = await apiFetch("/api/admin/telephony/numbers");
  const availableCount = numbers.filter((n) => n.available_for_purchase).length;
  contentEl.innerHTML = `
    <div id="admin-pool-msg"></div>
    <form id="post-pool-did-form" class="card" style="margin-bottom:20px;border-left:4px solid #10b981">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px">
        <div>
          <span class="section-label">Sarvam Inventory Pool</span>
          <h3 style="margin:2px 0 0">Post Sarvam Number to Client Marketplace (₹549/mo Flat)</h3>
        </div>
        <span class="tag tag-ok">${availableCount} Available to Buy</span>
      </div>
      <p class="muted" style="margin:0 0 12px;font-size:13px">Purchase numbers in <a href="https://indus.sarvam.ai/samvaad" target="_blank" rel="noopener">Sarvam Console</a>, then post them here. Client workspaces can buy available DIDs directly from Phone Numbers using Wallet credits or Razorpay.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;align-items:end">
        <label class="field"><span>E.164 Number</span><input class="input" name="e164_number" placeholder="+918064273365" required /></label>
        <label class="field"><span>Monthly Price (INR)</span><input class="input" name="price_inr" type="number" step="1" min="1" value="549.00" required /></label>
        <label class="field"><span>Provider</span>
          <select class="input" name="provider">
            <option value="sarvam_vobiz" selected>Sarvam Vobiz</option>
            <option value="livekit_sip">LiveKit SIP</option>
            <option value="twilio">Twilio</option>
            <option value="telnyx">Telnyx</option>
          </select>
        </label>
        <label class="field"><span>Sarvam App ID (optional)</span><input class="input" name="sarvam_app_id" placeholder="Conversatio-..." /></label>
        <label class="field"><span>Connection ID (optional)</span><input class="input" name="sarvam_connection_id" placeholder="7759af64-..." /></label>
        <div style="display:flex;align-items:flex-end">
          <button class="btn btn-primary btn-voicely btn-voicely--soft" type="submit" style="width:100%">+ Post to ₹549 Pool</button>
        </div>
      </div>
    </form>
    <form id="add-did-form" class="card" style="margin-bottom:20px">
      <h3 style="margin:0 0 12px">Direct Assign DID to Specific Org (Optional)</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end">
        <label class="field"><span>E.164 Number</span><input class="input" name="e164_number" placeholder="+914012345678" required /></label>
        <label class="field"><span>Target Org ID</span><input class="input" name="org_id" placeholder="Org UUID" required /></label>
        <label class="field"><span>Provider</span>
          <select class="input" name="provider">
            <option value="sarvam_vobiz">Sarvam Vobiz</option>
            <option value="livekit_sip">LiveKit SIP</option>
            <option value="twilio">Twilio</option>
            <option value="telnyx">Telnyx</option>
          </select>
        </label>
        <button class="btn btn-secondary" type="submit">Assign to Org</button>
      </div>
    </form>
    <div class="card">
      <div class="card-header-row" style="margin-bottom:12px"><h3>Global Phone Number Pool (${numbers.length})</h3></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Number</th><th>Provider</th><th>Price (INR/mo)</th><th>Org ID</th><th>Assigned Agent</th><th>Status</th><th>Pool Action</th></tr></thead>
          <tbody>
            ${numbers.map((n) => `
              <tr>
                <td><strong>${esc(n.e164_number)}</strong></td>
                <td>${esc(n.provider)}</td>
                <td>₹${esc(n.pool_price_inr || "549.00")}</td>
                <td class="muted"><code>${esc(n.org_id || "public-pool")}</code></td>
                <td class="muted">${esc(n.assigned_agent_id || "—")}</td>
                <td><span class="tag ${n.available_for_purchase ? "tag-info" : (n.status === "active" ? "tag-ok" : "tag-muted")}">${n.available_for_purchase ? "Available in Pool" : esc(n.status)}</span></td>
                <td>
                  ${n.available_for_purchase
                    ? `<button type="button" class="btn btn-secondary btn-sm" data-pool-toggle="${esc(n.id)}" data-pool-avail="false" data-pool-price="${esc(n.pool_price_inr || "549.00")}">Unlist</button>`
                    : `<button type="button" class="btn btn-secondary btn-sm" data-pool-toggle="${esc(n.id)}" data-pool-avail="true" data-pool-release="${n.org_id ? "true" : "false"}" data-pool-price="${esc(n.pool_price_inr || "549.00")}">${n.org_id ? "Move to ₹549 Pool" : "List ₹549"}</button>`}
                </td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    </div>`;
  document.getElementById("post-pool-did-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const msg = document.getElementById("admin-pool-msg");
    try {
      await apiFetch("/api/admin/telephony/pool", {
        method: "POST",
        body: JSON.stringify({
          e164_number: fd.get("e164_number"),
          provider: fd.get("provider"),
          price_inr: fd.get("price_inr"),
          sarvam_app_id: fd.get("sarvam_app_id") || "",
          sarvam_connection_id: fd.get("sarvam_connection_id") || "",
          available: true,
        }),
      });
      await render();
    } catch (err) {
      if (msg) msg.innerHTML = `<div class="card" style="border-left:4px solid #ef4444;margin-bottom:14px">${esc(err.message)}</div>`;
    }
  });
  contentEl.querySelectorAll("[data-pool-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const releaseOrg = btn.dataset.poolRelease === "true";
      if (releaseOrg && !confirm("Move this number out of its current organization into the public ₹549 Pool?")) return;
      await apiFetch(`/api/admin/telephony/pool/${encodeURIComponent(btn.dataset.poolToggle)}`, {
        method: "PATCH",
        body: JSON.stringify({
          available: btn.dataset.poolAvail === "true",
          price_inr: btn.dataset.poolPrice || "549.00",
          release_unassigned: releaseOrg,
        }),
      });
      await render();
    });
  });
  document.getElementById("add-did-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/telephony/numbers", {
      method: "POST",
      body: JSON.stringify({
        e164_number: fd.get("e164_number"),
        org_id: fd.get("org_id"),
        provider: fd.get("provider"),
      }),
    });
    await render();
  });
}

async function renderPlans() {
  const [{ plans = [] }, pricingResp, { organizations = [] }] = await Promise.all([
    apiFetch("/api/admin/billing/plans"),
    apiFetch("/api/admin/billing/pricing"),
    apiFetch("/api/admin/organizations"),
  ]);
  const pr = pricingResp.active || {};
  const orgOpts = organizations.map((o) => `<option value="${esc(o.id)}">${esc(o.name)} (${esc(o.slug)})</option>`).join("");
  contentEl.innerHTML = `
    <div id="admin-billing-msg"></div>
    <div class="card" style="margin-bottom:20px">
      <h3 style="margin:0 0 12px">Backend Usage Pricing &amp; Rounding Policy</h3>
      <form id="admin-pricing-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Default Currency</span><select class="input" name="currency"><option value="INR" ${pr.currency === "INR" ? "selected" : ""}>INR</option><option value="USD" ${pr.currency === "USD" ? "selected" : ""}>USD</option></select></label>
        <label class="field"><span>Voice / min (INR)</span><input class="input" name="voice_per_min_inr" value="${esc(pr.voice_per_min_inr || "3.9900")}" /></label>
        <label class="field"><span>Voice / min (USD)</span><input class="input" name="voice_per_min_usd" value="${esc(pr.voice_per_min_usd || "0.0480")}" /></label>
        <label class="field"><span>Number Rental (INR)</span><input class="input" name="number_rental_inr" value="${esc(pr.number_rental_inr || "499.00")}" /></label>
        <label class="field"><span>Min Wallet Balance</span><input class="input" name="min_wallet_balance" value="${esc(pr.min_wallet_balance || "50.0000")}" /></label>
        <label class="field"><span>Call Reservation</span><input class="input" name="call_reservation_amount" value="${esc(pr.call_reservation_amount || "25.0000")}" /></label>
        <label class="field"><span>Platform Markup %</span><input class="input" name="platform_markup_pct" value="${esc(pr.platform_markup_pct || "15.0000")}" /></label>
        <label class="field"><span>Tax Rate %</span><input class="input" name="tax_rate_pct" value="${esc(pr.tax_rate_pct || "18.00")}" /></label>
        <label class="field"><span>Tax Display</span><select class="input" name="tax_display_mode"><option value="exclusive" ${pr.tax_display_mode === "exclusive" ? "selected" : ""}>Exclusive</option><option value="inclusive" ${pr.tax_display_mode === "inclusive" ? "selected" : ""}>Inclusive</option><option value="none" ${pr.tax_display_mode === "none" ? "selected" : ""}>None</option></select></label>
        <label class="field"><span>Rounding Policy</span><select class="input" name="rounding_policy"><option value="6_second" ${pr.rounding_policy === "6_second" ? "selected" : ""}>6-Second Increments</option><option value="per_minute" ${pr.rounding_policy === "per_minute" ? "selected" : ""}>Per-Minute</option><option value="exact_seconds" ${pr.rounding_policy === "exact_seconds" ? "selected" : ""}>Exact Seconds</option><option value="provider_duration" ${pr.rounding_policy === "provider_duration" ? "selected" : ""}>Provider Duration</option></select></label>
        <label class="field"><span>Effective Date</span><input class="input" type="datetime-local" name="effective_date" /></label>
        <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="is_active" ${pr.is_active !== false ? "checked" : ""} /> <span>Active</span></label>
        <button class="btn btn-primary btn-voicely btn-sm" type="submit">Save Pricing Config</button>
      </form>
    </div>

    <div class="card" style="margin-bottom:20px">
      <h3 style="margin:0 0 12px">Superadmin Manual Wallet Credit</h3>
      <form id="admin-credit-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Organization</span><select class="input" name="org_id" required>${orgOpts}</select></label>
        <label class="field"><span>Entry Type</span><select class="input" name="entry_type"><option value="manual_credit">Manual Credit</option><option value="promotional_credit">Promotional Credit</option><option value="adjustment">Adjustment</option></select></label>
        <label class="field"><span>Amount</span><input class="input" name="amount" type="number" step="10" placeholder="500" required /></label>
        <label class="field"><span>Currency</span><select class="input" name="currency"><option value="INR">INR</option><option value="USD">USD</option></select></label>
        <label class="field"><span>Description</span><input class="input" name="description" placeholder="Test credits / onboarding" required /></label>
        <button class="btn btn-secondary btn-sm" type="submit">Issue Credit</button>
      </form>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px">
      ${plans.map((p) => `
        <form class="card admin-plan-form" data-plan-code="${esc(p.code)}">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
            <h3 style="margin:0">${esc(p.name)}</h3>
            <span class="tag ${p.is_active ? "tag-ok" : "tag-muted"}">${p.is_active ? "Active" : "Inactive"}</span>
          </div>
          <div style="display:grid;gap:8px">
            <label class="field"><span>INR / month</span><input class="input" name="monthly_price_inr" value="${esc(p.monthly_price_inr)}" /></label>
            <label class="field"><span>USD / month</span><input class="input" name="monthly_price_usd" value="${esc(p.monthly_price_usd)}" /></label>
            <label class="field"><span>Included Minutes</span><input class="input" type="number" name="included_minutes" value="${esc(p.included_minutes)}" /></label>
            <label class="field"><span>Overage / min (INR)</span><input class="input" name="overage_per_min_inr" value="${esc(p.overage_per_min_inr)}" /></label>
            <label class="field"><span>Overage / min (USD)</span><input class="input" name="overage_per_min_usd" value="${esc(p.overage_per_min_usd)}" /></label>
            <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="is_active" ${p.is_active ? "checked" : ""} /> <span>Plan Active</span></label>
            <button type="submit" class="btn btn-secondary btn-sm">Update ${esc(p.name)}</button>
          </div>
        </form>
      `).join("")}
    </div>`;

  const msgBox = document.getElementById("admin-billing-msg");
  document.getElementById("admin-pricing-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      currency: fd.get("currency"),
      voice_per_min_inr: fd.get("voice_per_min_inr"),
      voice_per_min_usd: fd.get("voice_per_min_usd"),
      number_rental_inr: fd.get("number_rental_inr"),
      min_wallet_balance: fd.get("min_wallet_balance"),
      call_reservation_amount: fd.get("call_reservation_amount"),
      platform_markup_pct: fd.get("platform_markup_pct"),
      tax_rate_pct: fd.get("tax_rate_pct"),
      tax_display_mode: fd.get("tax_display_mode"),
      rounding_policy: fd.get("rounding_policy"),
      is_active: Boolean(fd.get("is_active")),
    };
    if (fd.get("effective_date")) body.effective_date = new Date(String(fd.get("effective_date"))).toISOString();
    await apiFetch("/api/admin/billing/pricing", { method: "PUT", body: JSON.stringify(body) });
    if (msgBox) msgBox.innerHTML = `<div class="card" style="border-left:4px solid #10b981;margin-bottom:14px">Backend pricing configuration updated.</div>`;
  });

  document.getElementById("admin-credit-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await apiFetch("/api/admin/billing/credits", {
      method: "POST",
      body: JSON.stringify({
        org_id: fd.get("org_id"),
        entry_type: fd.get("entry_type"),
        amount: String(fd.get("amount")),
        currency: fd.get("currency"),
        description: fd.get("description"),
      }),
    });
    if (msgBox) msgBox.innerHTML = `<div class="card" style="border-left:4px solid #10b981;margin-bottom:14px">Credited wallet. New available balance: ${esc(res.wallet?.currency)} ${esc(res.wallet?.available_balance)}</div>`;
  });

  contentEl.querySelectorAll(".admin-plan-form").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      await apiFetch(`/api/admin/billing/plans/${encodeURIComponent(form.dataset.planCode)}`, {
        method: "PUT",
        body: JSON.stringify({
          monthly_price_inr: fd.get("monthly_price_inr"),
          monthly_price_usd: fd.get("monthly_price_usd"),
          included_minutes: Number(fd.get("included_minutes")),
          overage_per_min_inr: fd.get("overage_per_min_inr"),
          overage_per_min_usd: fd.get("overage_per_min_usd"),
          is_active: Boolean(fd.get("is_active")),
        }),
      });
      await renderPlans();
    });
  });
}

async function renderWebhooksAndAudit() {
  const [{ events = [] }, { audit_logs = [] }] = await Promise.all([
    apiFetch("/api/admin/billing/webhooks"),
    apiFetch("/api/admin/billing/audit-logs"),
  ]);
  contentEl.innerHTML = `
    <div class="card" style="margin-bottom:20px">
      <h3 style="margin:0 0 12px">Payment Webhook Events &amp; DLQ (${events.length})</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Date</th><th>Provider</th><th>Event Type</th><th>Org ID</th><th>Attempts</th><th>Status</th><th>Error</th><th>Action</th></tr></thead>
        <tbody>
          ${events.length ? events.map((ev) => `
            <tr>
              <td class="muted">${esc((ev.created_at || "").slice(0, 19).replace("T", " "))}</td>
              <td>${esc(ev.provider)}</td>
              <td><code>${esc(ev.event_type)}</code></td>
              <td class="muted"><code>${esc(ev.org_id || "—")}</code></td>
              <td>${esc(ev.attempt_count)}</td>
              <td><span class="tag ${ev.status === "processed" ? "tag-ok" : "tag-muted"}">${esc(ev.status)}</span></td>
              <td class="muted">${esc(ev.last_error || "—")}</td>
              <td>${ev.status !== "processed" ? `<button type="button" class="btn btn-secondary btn-sm" data-retry-wh="${esc(ev.id)}">Retry</button>` : "—"}</td>
            </tr>
          `).join("") : `<tr><td colspan="8" class="muted">No payment webhook events received yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>
    <div class="card">
      <h3 style="margin:0 0 12px">Billing Audit Logs (${audit_logs.length})</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Date</th><th>Actor</th><th>Action</th><th>Target</th><th>Org ID</th></tr></thead>
        <tbody>
          ${audit_logs.length ? audit_logs.map((a) => `
            <tr>
              <td class="muted">${esc((a.created_at || "").slice(0, 19).replace("T", " "))}</td>
              <td>${esc(a.actor_email || a.actor_user_id)} <span class="muted">(${esc(a.actor_role)})</span></td>
              <td><code>${esc(a.action)}</code></td>
              <td>${esc(a.target_type)} ${esc(a.target_id)}</td>
              <td class="muted"><code>${esc(a.org_id || "platform")}</code></td>
            </tr>
          `).join("") : `<tr><td colspan="5" class="muted">No billing audit events logged yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;

  contentEl.querySelectorAll("[data-retry-wh]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/admin/billing/webhooks/${encodeURIComponent(btn.dataset.retryWh)}/retry`, { method: "POST" });
      await renderWebhooksAndAudit();
    });
  });
}

async function renderIntegrations() {
  const { organizations = [], supported_providers = {} } = await apiFetch("/api/admin/integrations");
  const connectedTotal = organizations.reduce((sum, org) => sum + org.connected, 0);
  contentEl.innerHTML = `
    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Tenants</span><strong class="metric-value">${organizations.length}</strong><span class="metric-meta">Monitored</span></div>
      <div class="metric-cell"><span class="section-label">Connections</span><strong class="metric-value">${connectedTotal}</strong><span class="metric-meta">Active integrations</span></div>
      <div class="metric-cell"><span class="section-label">Providers</span><strong class="metric-value">${Object.keys(supported_providers).length}</strong><span class="metric-meta">Available adapters</span></div>
      <div class="metric-cell"><span class="section-label">Credentials</span><strong class="metric-value">Hidden</strong><span class="metric-meta">Never exposed here</span></div>
    </div>
    <div class="card">
      <div class="card-header-row" style="margin-bottom:12px"><h3>Tenant Integration Status</h3></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Organization</th><th>Slug</th><th>Connected</th><th>Providers</th></tr></thead><tbody>
        ${organizations.map((org) => `<tr><td><strong>${esc(org.organization)}</strong></td><td>${esc(org.slug)}</td><td><span class="tag ${org.connected ? "tag-ok" : "tag-muted"}">${esc(org.connected)}</span></td><td>${org.providers.length ? org.providers.map((p) => `<span class="tag tag-info" style="margin-right:4px">${esc(supported_providers[p] || p)}</span>`).join("") : `<span class="muted">None connected</span>`}</td></tr>`).join("")}
      </tbody></table></div>
    </div>`;
}

async function renderHealth() {
  const health = await apiFetch("/api/system/health-details");
  const setup = health.setup || {};
  const checks = [
    ["Service status", health.status],
    ["Frontend assets", Object.values(setup.frontend_assets || {}).every(Boolean) ? "ok" : "degraded"],
    ["Knowledge pack", health.knowledge_packs ? "ok" : "missing"],
    ["LiveKit", health.providers?.livekit ? "configured" : "missing"],
    ["Speech provider", health.providers?.sarvam || health.providers?.soniox ? "configured" : "missing"],
    ["Recording storage", !(setup.missing_recording_env || []).length ? "configured" : "missing"],
  ];
  contentEl.innerHTML = `<div class="card"><div class="card-header-row" style="margin-bottom:12px"><h3>Production Health Checks</h3><span class="tag ${health.status === "ok" ? "tag-ok" : "tag-muted"}">${esc(health.status)}</span></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Check</th><th>Status</th></tr></thead><tbody>${checks.map(([label, value]) => `<tr><td>${esc(label)}</td><td><span class="tag ${["ok", "configured"].includes(value) ? "tag-ok" : "tag-muted"}">${esc(value)}</span></td></tr>`).join("")}</tbody></table></div><p class="muted" style="margin-top:12px">Last checked: ${esc(health.timestamp || "now")}</p></div>`;
}

async function renderGovernance() {
  const [{ kill_switches = [] }, { feature_flags = {} }, { impersonations = [] }, { audit_logs = [] }, { organizations = [] }] = await Promise.all([
    apiFetch("/api/admin/kill-switch"),
    apiFetch("/api/admin/feature-flags"),
    apiFetch("/api/admin/impersonations"),
    apiFetch("/api/admin/audit-logs"),
    apiFetch("/api/admin/organizations"),
  ]);
  const globalSwitch = kill_switches.find((k) => k.scope === "global:outbound");
  const globalBlocked = Boolean(globalSwitch?.outbound_disabled);
  contentEl.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
      <div class="card" style="border-left:4px solid ${globalBlocked ? "#ef4444" : "#10b981"}">
        <span class="section-label">Emergency Stop</span>
        <h3>Platform Outbound Calling Kill Switch</h3>
        <p class="muted">Current state: <strong>${globalBlocked ? "OUTBOUND DISABLED GLOBALLY" : "Normal Operations"}</strong></p>
        <button type="button" class="btn ${globalBlocked ? "btn-primary btn-voicely" : "btn-secondary"}" style="${globalBlocked ? "" : "color:#b91c1c"}" id="toggle-global-kill-btn">
          ${globalBlocked ? "Lift Global Kill Switch" : "Trigger Emergency Outbound Kill Switch"}
        </button>
      </div>
      <form id="org-kill-form" class="card">
        <span class="section-label">Tenant Safety</span>
        <h3>Per-Organization Outbound Pause</h3>
        <div style="display:grid;gap:8px">
          <label class="field"><span>Organization</span><select class="input" name="org_id">${organizations.map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join("")}</select></label>
          <label class="field"><span>Action</span><select class="input" name="outbound_disabled"><option value="true">Pause Outbound Calls</option><option value="false">Resume Outbound Calls</option></select></label>
          <label class="field"><span>Reason</span><input class="input" name="reason" placeholder="Abuse / rate-limit threshold exceeded" required /></label>
          <button class="btn btn-secondary btn-sm" type="submit">Apply Org Kill Switch</button>
        </div>
      </form>
    </div>

    <div class="card">
      <h3>Feature Flags</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Flag</th><th>Description</th><th>Status</th><th>Toggle</th></tr></thead><tbody>
        ${Object.entries(feature_flags).map(([k, v]) => `
          <tr>
            <td><code>${esc(k)}</code></td>
            <td class="muted">${esc(v.description || "")}</td>
            <td><span class="tag ${v.enabled ? "tag-ok" : "tag-muted"}">${v.enabled ? "Enabled" : "Disabled"}</span></td>
            <td><button type="button" class="btn btn-secondary btn-sm" data-flag-key="${esc(k)}" data-flag-next="${!v.enabled}">${v.enabled ? "Disable" : "Enable"}</button></td>
          </tr>`).join("")}
      </tbody></table></div>
    </div>

    <div class="bento-grid">
      <div class="card">
        <h3>Audited Impersonation Sessions (${impersonations.length})</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Admin</th><th>Org</th><th>Reason</th><th>Expires</th></tr></thead><tbody>
          ${impersonations.map((i) => `<tr><td>${esc(i.admin_email)}</td><td>${esc(i.org_name || i.org_id)}</td><td class="muted">${esc(i.reason)}</td><td class="muted">${esc((i.expires_at || "").slice(0, 19).replace("T", " "))}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">No impersonation sessions logged.</td></tr>`}
        </tbody></table></div>
      </div>
      <div class="card">
        <h3>Governance Audit Logs (${audit_logs.length})</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Target</th></tr></thead><tbody>
          ${audit_logs.slice(0, 20).map((a) => `<tr><td class="muted">${esc((a.created_at || "").slice(0, 19).replace("T", " "))}</td><td>${esc(a.actor_email)}</td><td><code>${esc(a.action)}</code></td><td class="muted">${esc(a.target_id || "")}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">No governance events logged yet.</td></tr>`}
        </tbody></table></div>
      </div>
    </div>`;

  document.getElementById("toggle-global-kill-btn")?.addEventListener("click", async () => {
    const reason = globalBlocked ? "Emergency kill switch lifted by superadmin" : (prompt("Reason for triggering global outbound kill switch:") || "Emergency abuse mitigation");
    await apiFetch("/api/admin/kill-switch", {
      method: "POST",
      body: JSON.stringify({ scope: "global:outbound", outbound_disabled: !globalBlocked, reason }),
    });
    await renderGovernance();
  });
  document.getElementById("org-kill-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/admin/kill-switch", {
      method: "POST",
      body: JSON.stringify({
        scope: `org:${fd.get("org_id")}:outbound`,
        outbound_disabled: fd.get("outbound_disabled") === "true",
        reason: fd.get("reason"),
      }),
    });
    await renderGovernance();
  });
  contentEl.querySelectorAll("[data-flag-key]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch("/api/admin/feature-flags", {
        method: "POST",
        body: JSON.stringify({ key: btn.dataset.flagKey, enabled: btn.dataset.flagNext === "true" }),
      });
      await renderGovernance();
    });
  });
}

async function render() {
  const adminLoginUrl = window.location.hostname.startsWith("admin.") ? "/login" : "/admin/login.html";
  try {
    const me = await apiFetch("/api/auth/me");
    if (!me.is_superadmin) {
      document.getElementById("auth-gate-style")?.remove();
      setToken("");
      if (statusEl) statusEl.textContent = me.email || "Unauthorized";
      if (rolePill) rolePill.textContent = "Access Denied";
      contentEl.innerHTML = `
        <div class="card" style="max-width:560px;margin:24px auto">
          <h3>403 — Superadmin Access Required</h3>
          <p class="muted" style="margin:8px 0 16px">Signed in as <strong>${esc(me.email || "customer")}</strong>, which does not have platform superadmin privileges. Customer workspaces live on <strong>app.voicelyai.in</strong>.</p>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button class="btn btn-primary btn-voicely" id="admin-switch-btn">Sign Out &amp; Sign In as Superadmin</button>
            <a class="btn btn-secondary" href="https://app.voicelyai.in/">Go to Customer App</a>
          </div>
        </div>`;
      document.getElementById("admin-switch-btn")?.addEventListener("click", async () => {
        try { await apiFetch("/api/auth/logout", { method: "POST" }); } catch (e) {}
        setToken("");
        window.location.replace(adminLoginUrl);
      });
      return;
    }
    document.getElementById("auth-gate-style")?.remove();
    statusEl.textContent = me.email;
    rolePill.textContent = "Superadmin";
    if (activeTab === "overview") await renderOverviewTab(contentEl);
    else if (activeTab === "orgs") await renderOrgs();
    else if (activeTab === "users") await renderUsersEnhancedTab(contentEl, render);
    else if (activeTab === "numbers") await renderNumbers();
    else if (activeTab === "plans") await renderPlans();
    else if (activeTab === "billing_rev") await renderBillingRevenueTab(contentEl);
    else if (activeTab === "voice_ai") await renderVoiceAITab(contentEl, render);
    else if (activeTab === "support") await renderSupportAdminTab(contentEl, render);
    else if (activeTab === "partners") await renderPartnersAdminTab(contentEl, render);
    else if (activeTab === "webhooks") await renderWebhooksAndAudit();
    else if (activeTab === "integrations") await renderIntegrations();
    else if (activeTab === "health") await renderHealth();
    else if (activeTab === "governance") await renderGovernance();
    else if (activeTab === "settings") await renderSystemSettingsTab(contentEl, render);
  } catch (err) {
    if (err.status === 401 || err.status === 403 || /not authenticated|unauthorized|invalid.*token|expired/i.test(err.message || "")) {
      setToken("");
      const nextUrl = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace(`${adminLoginUrl}?next=${nextUrl}`);
      return;
    }
    document.getElementById("auth-gate-style")?.remove();
    statusEl.textContent = "Signed out";
    contentEl.innerHTML = `<div class="card"><h3>Sign-in required</h3><p class="muted">${esc(err.message)}</p><a class="btn btn-primary btn-voicely" href="${adminLoginUrl}">Sign in</a></div>`;
  }
}

document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    activeTab = btn.dataset.tab;
    document.querySelectorAll("[data-tab]").forEach((b) => {
      const on = b === btn;
      b.classList.toggle("active", on);
      b.classList.toggle("btn-voicely", on);
      b.classList.toggle("btn-voicely--soft", on);
    });
    if (pageTitleEl) pageTitleEl.textContent = btn.dataset.title || btn.textContent.trim();
    if (pageSubEl) pageSubEl.textContent = btn.dataset.subtitle || "";
    render();
  });
});

initChrome();
render();
