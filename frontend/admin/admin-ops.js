import { apiFetch, esc } from "/static/shared/api.js?v=20261218b";

function renderBarChart(items, valueKey, labelKey, color = "#287BFF") {
  const max = Math.max(1, ...items.map((x) => Number(x[valueKey] || 0)));
  return `
    <div style="display:flex;align-items:flex-end;gap:8px;height:120px;padding-top:12px">
      ${items.map((it) => {
        const val = Number(it[valueKey] || 0);
        const h = Math.max(4, Math.round((val / max) * 90));
        return `<div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:4px">
          <span class="muted" style="font-size:10px">${val}</span>
          <div style="width:100%;max-width:32px;height:${h}px;background:${color};border-radius:6px 6px 2px 2px" title="${esc(it[labelKey])}: ${val}"></div>
          <span class="muted" style="font-size:10px">${esc(String(it[labelKey] || "").slice(5))}</span>
        </div>`;
      }).join("")}
    </div>`;
}

export async function renderOverviewTab(contentEl) {
  const data = await apiFetch("/api/admin/overview");
  const k = data.kpis || {};
  const daily = data.charts?.daily_activity || [];
  const subs = data.charts?.subscriptions || {};
  const regs = data.recent_registrations || [];
  const txns = data.recent_transactions || [];
  const events = data.recent_events || [];

  contentEl.innerHTML = `
    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Users (Active / Total)</span><strong class="metric-value">${esc(k.active_users ?? 0)} / ${esc(k.total_users ?? 0)}</strong><span class="metric-meta">+${esc(k.new_registrations_7d ?? 0)} new (7d)</span></div>
      <div class="metric-cell"><span class="section-label">Organizations</span><strong class="metric-value">${esc(k.total_organizations ?? 0)}</strong><span class="metric-meta">${esc(k.paid_plan_users ?? 0)} paid · ${esc(k.free_plan_users ?? 0)} free</span></div>
      <div class="metric-cell"><span class="section-label">Revenue / MRR</span><strong class="metric-value">₹${esc(k.total_revenue_inr ?? 0)}</strong><span class="metric-meta">MRR: ₹${esc(k.mrr_inr ?? 0)} · ${esc(k.failed_payments ?? 0)} failed</span></div>
      <div class="metric-cell"><span class="section-label">Voice Calls &amp; Mins</span><strong class="metric-value">${esc(k.total_calls ?? 0)} (${esc(k.total_voice_minutes ?? 0)}m)</strong><span class="metric-meta">${esc(k.successful_calls ?? 0)} ok · ${esc(k.failed_calls ?? 0)} failed · ${esc(k.system_health)}</span></div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>User Growth (Last 7 Days)</h3>
        ${renderBarChart(daily, "registrations", "date", "#287BFF")}
      </div>
      <div class="card">
        <h3>Call Activity (Last 7 Days)</h3>
        ${renderBarChart(daily, "calls", "date", "#773BFF")}
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <h3>Subscription Mix &amp; API Usage</h3>
        <p class="muted">Active subscriptions: <strong>${esc(k.active_subscriptions ?? 0)}</strong> · Paid: <strong>${esc(subs.paid ?? 0)}</strong> · Free: <strong>${esc(subs.free ?? 0)}</strong> · Active API Keys: <strong>${esc(k.api_keys_active ?? 0)}</strong></p>
        <h4 style="margin:12px 0 8px">Recent Registrations</h4>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Email</th><th>Org</th><th>Role</th></tr></thead><tbody>
          ${regs.map((r) => `<tr><td>${esc(r.email)}</td><td>${esc(r.org_name || r.org_id || "—")}</td><td>${esc(r.role)}</td></tr>`).join("") || `<tr><td colspan="3" class="muted">No registrations yet.</td></tr>`}
        </tbody></table></div>
      </div>

      <div class="card">
        <h3>Recent Transactions &amp; System Events</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Event / Txn</th><th>Status</th><th>Time</th></tr></thead><tbody>
          ${txns.map((t) => `<tr><td>Txn ₹${esc(t.amount || 0)} (${esc(t.provider || "gateway")})</td><td><span class="tag tag-info">${esc(t.status)}</span></td><td class="muted">${esc(String(t.created_at || "").slice(0, 16))}</td></tr>`).join("")}
          ${events.map((e) => `<tr><td>${esc(e.action)} · ${esc(e.actor_email)}</td><td><span class="tag tag-success">audit</span></td><td class="muted">${esc(String(e.created_at || "").slice(0, 16))}</td></tr>`).join("")}
          ${(!txns.length && !events.length) ? `<tr><td colspan="3" class="muted">No recent transactions or audit events yet.</td></tr>` : ""}
        </tbody></table></div>
      </div>
    </div>`;
}

export async function renderUsersEnhancedTab(contentEl, rerender) {
  const { users = [] } = await apiFetch("/api/admin/users");
  contentEl.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
        <h3 style="margin:0">Platform Users (${users.length})</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="input input-sm" id="admin-user-filter" placeholder="Search email, name, or org..." style="max-width:220px" />
          <a class="btn btn-secondary btn-sm" href="/api/admin/users/export" target="_blank" rel="noopener">Export CSV</a>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Email</th><th>Name</th><th>Organization</th><th>Role</th><th>Status</th><th>Notes</th><th>Actions</th></tr></thead>
          <tbody id="admin-users-tbody">
            ${users.map((u) => {
              const active = u.is_active !== false;
              return `<tr data-user-search="${esc((u.email + " " + u.display_name + " " + u.org_name).toLowerCase())}">
                <td><strong>${esc(u.email)}</strong></td>
                <td>${esc(u.display_name || "—")}</td>
                <td class="muted">${esc(u.org_name || u.org_id || "—")}</td>
                <td><span class="tag tag-info">${esc(u.role)}</span></td>
                <td><span class="tag ${active ? "tag-success" : "tag-warn"}">${active ? "active" : "suspended"}</span></td>
                <td class="muted" style="max-width:160px;overflow:hidden;text-overflow:ellipsis">${esc(u.admin_notes || "—")}</td>
                <td style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="btn btn-secondary btn-sm" data-user-toggle="${esc(u.user_id)}" data-user-next="${active ? "false" : "true"}">${active ? "Suspend" : "Reactivate"}</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-user-note="${esc(u.user_id)}" data-cur-note="${esc(u.admin_notes || "")}">Note</button>
                </td>
              </tr>`;
            }).join("") || `<tr><td colspan="7" class="muted">No users found.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;

  document.getElementById("admin-user-filter")?.addEventListener("input", (ev) => {
    const q = String(ev.target.value || "").toLowerCase().trim();
    document.querySelectorAll("#admin-users-tbody tr[data-user-search]").forEach((tr) => {
      tr.style.display = !q || tr.dataset.userSearch.includes(q) ? "" : "none";
    });
  });

  contentEl.querySelectorAll("[data-user-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const nextActive = btn.dataset.userNext === "true";
      if (!nextActive && !confirm("Suspend this user account? They will be blocked from logging in.")) return;
      await apiFetch(`/api/admin/users/${btn.dataset.userToggle}/status`, {
        method: "PATCH",
        body: JSON.stringify({ is_active: nextActive }),
      });
      await rerender();
    });
  });

  contentEl.querySelectorAll("[data-user-note]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const note = prompt("Internal admin note for user:", btn.dataset.curNote || "");
      if (note === null) return;
      await apiFetch(`/api/admin/users/${btn.dataset.userNote}/notes`, {
        method: "PATCH",
        body: JSON.stringify({ admin_notes: note }),
      });
      await rerender();
    });
  });
}

export async function renderBillingRevenueTab(contentEl) {
  const rev = await apiFetch("/api/admin/billing/revenue");
  const txns = rev.recent_transactions || [];
  const invs = rev.recent_invoices || [];
  contentEl.innerHTML = `
    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Total Revenue</span><strong class="metric-value">₹${esc(rev.total_revenue_inr ?? 0)}</strong><span class="metric-meta">${esc(rev.successful_payments ?? 0)} successful payments</span></div>
      <div class="metric-cell"><span class="section-label">Monthly Recurring (MRR)</span><strong class="metric-value">₹${esc(rev.mrr_inr ?? 0)}</strong><span class="metric-meta">${esc(rev.active_subscriptions ?? 0)} active subscriptions</span></div>
      <div class="metric-cell"><span class="section-label">Failed &amp; Refunded</span><strong class="metric-value">${esc(rev.failed_payments ?? 0)} / ${esc(rev.refunds_count ?? 0)}</strong><span class="metric-meta">Gateway: ${esc(rev.providers?.active_gateway || "razorpay")}</span></div>
      <div class="metric-cell"><span class="section-label">Provider Status</span><strong class="metric-value">${rev.providers?.razorpay_configured ? "Razorpay ✓" : "Razorpay ○"}</strong><span class="metric-meta">${rev.providers?.stripe_configured ? "Stripe ✓" : "Stripe ○"}</span></div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Recent Transactions (${txns.length})</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Org</th><th>Amount</th><th>Provider</th><th>Status</th></tr></thead><tbody>
          ${txns.map((t) => `<tr><td class="muted">${esc(t.org_id || "—")}</td><td>${esc(t.currency || "INR")} ${esc(t.amount)}</td><td>${esc(t.provider)}</td><td><span class="tag tag-info">${esc(t.status)}</span></td></tr>`).join("") || `<tr><td colspan="4" class="muted">No payment transactions recorded yet.</td></tr>`}
        </tbody></table></div>
      </div>
      <div class="card">
        <h3>Invoices (${invs.length})</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Invoice #</th><th>Org</th><th>Total</th><th>Status</th></tr></thead><tbody>
          ${invs.map((i) => `<tr><td>${esc(i.invoice_number || i.id)}</td><td class="muted">${esc(i.org_id)}</td><td>${esc(i.total_amount)}</td><td>${esc(i.status)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">No invoices generated yet.</td></tr>`}
        </tbody></table></div>
      </div>
    </div>`;
}

export async function renderVoiceAITab(contentEl, rerender) {
  const [data, provData] = await Promise.all([
    apiFetch("/api/admin/voice/overview"),
    apiFetch("/api/admin/providers").catch(() => ({ providers: [] })),
  ]);
  const providers = data.providers || {};
  const catalog = provData.providers || [];
  const m = data.metrics || {};
  const calls = data.recent_calls || [];
  contentEl.innerHTML = `
    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Total Calls</span><strong class="metric-value">${esc(m.total_calls ?? 0)}</strong><span class="metric-meta">Avg ${esc(m.avg_duration_seconds ?? 0)}s</span></div>
      <div class="metric-cell"><span class="section-label">Total Voice Minutes</span><strong class="metric-value">${esc(m.total_minutes ?? 0)}</strong><span class="metric-meta">Failed calls: ${esc(m.failed_calls ?? 0)}</span></div>
    </div>
    <div class="card">
      <h3>AI Provider Control Center (LLM · STT · TTS)</h3>
      <div id="admin-provider-msg" class="muted" style="margin-bottom:8px"></div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Provider</th><th>Category</th><th>Key</th><th>Health</th><th>Usage / Cost</th><th>Primary</th><th>Actions</th></tr></thead>
        <tbody>
          ${catalog.map((p) => `<tr>
            <td><strong>${esc(p.label || p.name)}</strong><br/><span class="muted" style="font-size:11px">${esc(p.name)}</span></td>
            <td><span class="tag tag-info">${esc((p.category || "").toUpperCase())}</span></td>
            <td><span class="tag ${p.key_configured ? "tag-success" : "tag-warn"}">${p.key_configured ? esc(p.key_masked || "configured") : "missing"}</span></td>
            <td><span class="tag ${p.health ? "tag-success" : "tag-muted"}">${esc(p.status || "unknown")}</span>${p.last_error ? `<br/><span class="muted" style="font-size:11px">${esc(p.last_error)}</span>` : ""}</td>
            <td class="muted">${esc(p.requests ?? 0)} req · $${esc((p.estimated_cost_usd ?? 0).toFixed(4))}</td>
            <td>${p.is_primary ? `<span class="tag tag-success">Primary</span>` : `<button type="button" class="btn btn-secondary btn-sm" data-prov-primary="${esc(p.name)}">Set Primary</button>`}</td>
            <td>
              <div class="vk-row-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-prov-test="${esc(p.name)}">Test</button>
                <button type="button" class="btn btn-secondary btn-sm" data-prov-key="${esc(p.name)}">${p.key_configured ? "Update Key" : "Add Key"}</button>
                <button type="button" class="btn btn-secondary btn-sm" data-prov-toggle="${esc(p.name)}" data-next="${!p.enabled}">${p.enabled ? "Disable" : "Enable"}</button>
              </div>
            </td>
          </tr>`).join("") || `<tr><td colspan="7" class="muted">No provider catalog loaded.</td></tr>`}
        </tbody>
      </table></div>
    </div>
    <div class="card">
      <h3>Legacy Voice Runtime Toggles (Audit Logged)</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Provider</th><th>Type</th><th>API Key</th><th>Runtime Status</th><th>Action</th></tr></thead><tbody>
        ${Object.entries(providers).map(([key, p]) => `<tr>
          <td><strong>${esc(p.label || key)}</strong></td>
          <td class="muted">${esc(p.kind)}</td>
          <td><span class="tag ${p.configured ? "tag-success" : "tag-warn"}">${p.configured ? "configured" : "missing"}</span></td>
          <td><span class="tag ${p.enabled ? "tag-success" : "tag-warn"}">${p.enabled ? "enabled" : "disabled"}</span></td>
          <td><button type="button" class="btn btn-secondary btn-sm" data-vp-key="${esc(key)}" data-vp-next="${!p.enabled}">${p.enabled ? "Disable" : "Enable"}</button></td>
        </tr>`).join("")}
      </tbody></table></div>
    </div>
    <div class="card">
      <h3>Recent Voice Calls (${calls.length})</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Call ID</th><th>Org</th><th>Status</th><th>Duration</th></tr></thead><tbody>
        ${calls.map((c) => `<tr><td class="muted">${esc(c.id || c.call_id || "—")}</td><td class="muted">${esc(c.org_id || "—")}</td><td>${esc(c.status || "—")}</td><td>${esc(c.duration_seconds || 0)}s</td></tr>`).join("") || `<tr><td colspan="4" class="muted">No calls logged yet.</td></tr>`}
      </tbody></table></div>
    </div>`;

  contentEl.querySelectorAll("[data-prov-test]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const msg = document.getElementById("admin-provider-msg");
      if (msg) msg.textContent = `Testing ${btn.dataset.provTest}…`;
      const res = await apiFetch(`/api/admin/providers/${encodeURIComponent(btn.dataset.provTest)}/test`, { method: "POST" });
      if (msg) msg.textContent = `${res.provider}: ${res.health ? "HEALTHY" : "UNHEALTHY"} ${res.error ? `(${res.error})` : ""}`;
      await rerender();
    });
  });
  contentEl.querySelectorAll("[data-prov-key]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = prompt(`Enter API key for ${btn.dataset.provKey} (stored encrypted, never shown in full):`);
      if (!val || !val.trim()) return;
      await apiFetch(`/api/admin/providers/${encodeURIComponent(btn.dataset.provKey)}/key`, {
        method: "POST",
        body: JSON.stringify({ api_key: val.trim() }),
      });
      await rerender();
    });
  });
  contentEl.querySelectorAll("[data-prov-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/admin/providers/${encodeURIComponent(btn.dataset.provToggle)}/toggle`, {
        method: "POST",
        body: JSON.stringify({ enabled: btn.dataset.next === "true" }),
      });
      await rerender();
    });
  });
  contentEl.querySelectorAll("[data-prov-primary]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/admin/providers/${encodeURIComponent(btn.dataset.provPrimary)}/primary`, { method: "POST" });
      await rerender();
    });
  });
  contentEl.querySelectorAll("[data-vp-key]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch("/api/admin/voice/providers", {
        method: "POST",
        body: JSON.stringify({ provider: btn.dataset.vpKey, enabled: btn.dataset.vpNext === "true" }),
      });
      await rerender();
    });
  });
}

export async function renderSupportAdminTab(contentEl, rerender) {
  const [{ tickets = [] }, demoRes] = await Promise.all([
    apiFetch("/api/admin/support/tickets").catch(() => ({ tickets: [] })),
    apiFetch("/api/admin/demo-requests").catch(() => ({ requests: [] })),
  ]);
  const demoRequests = demoRes.requests || [];
  contentEl.innerHTML = `
    <div class="card">
      <h3>Landing Page Demo Requests (${demoRequests.length})</h3>
      <p class="muted" style="margin:0 0 10px">Requests submitted from the public contact / demo form (<code>voicelyai.in/contact</code>).</p>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Contact</th><th>Company</th><th>Email / Phone</th><th>Volume</th><th>Message</th><th>Received</th></tr></thead>
        <tbody>
          ${demoRequests.map((r) => `<tr>
            <td><strong>${esc(r.name || "—")}</strong><div class="muted" style="font-size:11px"><code>${esc(r.contact_id || "")}</code></div></td>
            <td>${esc(r.company || "—")}</td>
            <td>${esc(r.email || "—")}<div class="muted" style="font-size:11.5px">${esc(r.phone || "")}</div></td>
            <td>${esc(r.call_volume || "—")}</td>
            <td style="max-width:260px">${esc(String(r.message || "").slice(0, 140))}</td>
            <td class="muted" style="white-space:nowrap">${esc(String(r.created_at || "").slice(0, 19).replace("T", " "))}</td>
          </tr>`).join("") || `<tr><td colspan="6" class="muted">No demo requests yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>

    <div class="card">
      <h3>Customer Support Tickets (${tickets.length})</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Subject</th><th>Email</th><th>Category</th><th>Priority</th><th>Status</th><th>Update</th></tr></thead>
        <tbody>
          ${tickets.map((t) => `<tr>
            <td><strong>${esc(t.subject)}</strong><div class="muted" style="font-size:11.5px">${esc(String(t.description || "").slice(0, 90))}</div></td>
            <td>${esc(t.email)}</td>
            <td>${esc(t.category)}</td>
            <td>${esc(t.priority)}</td>
            <td><span class="tag tag-info">${esc(t.status)}</span></td>
            <td>
              <select class="input input-sm" data-ticket-status="${esc(t.id)}">
                ${["open", "in_progress", "waiting_customer", "resolved", "closed"].map((st) => `<option value="${st}" ${t.status === st ? "selected" : ""}>${st}</option>`).join("")}
              </select>
            </td>
          </tr>`).join("") || `<tr><td colspan="6" class="muted">No support tickets yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;

  contentEl.querySelectorAll("[data-ticket-status]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      await apiFetch(`/api/admin/support/tickets/${sel.dataset.ticketStatus}`, {
        method: "PATCH",
        body: JSON.stringify({ status: sel.value }),
      });
      await rerender();
    });
  });
}

export async function renderPartnersAdminTab(contentEl, rerender) {
  const [{ partners = [] }, { commissions = [] }] = await Promise.all([
    apiFetch("/api/admin/partners"),
    apiFetch("/api/admin/partners/commissions").catch(() => ({ commissions: [] })),
  ]);
  contentEl.innerHTML = `
    <div class="card">
      <h3>Registered Partners (${partners.length})</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Company</th><th>Code</th><th>Commission</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          ${partners.map((p) => `<tr>
            <td><strong>${esc(p.company_name)}</strong></td>
            <td><code>${esc(p.referral_code)}</code></td>
            <td>${((p.commission_rate_bps || 1500) / 100).toFixed(1)}%</td>
            <td><span class="tag ${p.status === "active" ? "tag-success" : "tag-warn"}">${esc(p.status)}</span></td>
            <td style="display:flex;gap:6px">
              <button type="button" class="btn btn-secondary btn-sm" data-partner-status="${esc(p.id)}" data-next="${p.status === "active" ? "suspended" : "active"}">${p.status === "active" ? "Suspend" : "Approve"}</button>
            </td>
          </tr>`).join("") || `<tr><td colspan="5" class="muted">No partners registered yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>
    <div class="card">
      <h3>Commissions &amp; Payouts (${commissions.length})</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Partner ID</th><th>Txn</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${commissions.map((c) => `<tr>
            <td class="muted">${esc(c.partner_id)}</td>
            <td>${esc(c.transaction_id)}</td>
            <td>₹${esc(c.amount_inr)}</td>
            <td><span class="tag tag-info">${esc(c.status)}</span></td>
            <td>${c.status !== "paid" ? `<button type="button" class="btn btn-primary btn-sm" data-comm-pay="${esc(c.id)}">Mark Paid</button>` : "Paid"}</td>
          </tr>`).join("") || `<tr><td colspan="5" class="muted">No commissions recorded yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;

  contentEl.querySelectorAll("[data-partner-status]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/admin/partners/${btn.dataset.partnerStatus}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: btn.dataset.next }),
      });
      await rerender();
    });
  });
  contentEl.querySelectorAll("[data-comm-pay]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Mark this partner commission as paid?")) return;
      await apiFetch(`/api/admin/partners/commissions/${btn.dataset.commPay}?status=paid`, { method: "PATCH" });
      await rerender();
    });
  });
}

export async function renderSystemSettingsTab(contentEl, rerender) {
  const s = await apiFetch("/api/admin/system/settings");
  const rows = [
    ["Environment", s.environment],
    ["Maintenance Mode", s.maintenance_mode ? "ENABLED (tenant mutations paused)" : "Off"],
    ["Public Registration", s.public_registration_enabled ? "Enabled" : "Disabled"],
    ["Cookie Domain", s.auth_cookie_domain],
    ["Google OAuth", s.google_oauth_configured ? "Configured" : "Not configured"],
    ["SMTP Email", s.email_smtp_configured ? "Configured" : "Not configured"],
    ["Razorpay", s.razorpay_configured ? "Configured" : "Not configured"],
    ["Stripe", s.stripe_configured ? "Configured" : "Not configured"],
    ["LiveKit Engine", s.livekit_configured ? "Configured" : "Not configured"],
    ["Supabase DB", s.supabase_configured ? "Configured" : "Not configured"],
  ];
  contentEl.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
        <div>
          <h3 style="margin:0">Maintenance Mode</h3>
          <p class="muted" style="margin:4px 0 0">Pause tenant write operations during maintenance while keeping admin and health checks online.</p>
        </div>
        <button type="button" class="btn ${s.maintenance_mode ? "btn-primary" : "btn-secondary"}" id="toggle-maint-btn">
          ${s.maintenance_mode ? "Disable Maintenance Mode" : "Enable Maintenance Mode"}
        </button>
      </div>
    </div>
    <div class="card">
      <h3>Sanitized Platform Configuration</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Setting</th><th>Status</th></tr></thead><tbody>
        ${rows.map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`).join("")}
      </tbody></table></div>
    </div>`;

  document.getElementById("toggle-maint-btn")?.addEventListener("click", async () => {
    const next = !s.maintenance_mode;
    if (next && !confirm("Enable Maintenance Mode? Tenant mutations will return 503 until disabled.")) return;
    await apiFetch("/api/admin/system/maintenance", {
      method: "POST",
      body: JSON.stringify({ enabled: next }),
    });
    await rerender();
  });
}
