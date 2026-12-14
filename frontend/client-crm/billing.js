import { apiFetch, esc } from "/static/shared/api.js";

function sym(cur) {
  return String(cur || "INR").toUpperCase() === "USD" ? "$" : "₹";
}

function money(val, cur = "INR") {
  const num = Number(val ?? 0);
  if (!Number.isFinite(num)) return `${sym(cur)}0.00`;
  return `${sym(cur)}${num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
  });
}

async function openRazorpayOrder(checkout, tx, bannerSlot, onVerified) {
  const loaded = await loadRazorpayScript();
  if (!loaded || !window.Razorpay) {
    if (bannerSlot) bannerSlot.innerHTML = `<div class="card" style="margin-bottom:14px">Razorpay order <code>${esc(checkout.order_id)}</code> ready. Enable external Razorpay script or webhook to complete.</div>`;
    return;
  }
  const rzp = new window.Razorpay({
    key: checkout.key_id,
    amount: checkout.amount,
    currency: checkout.currency,
    order_id: checkout.order_id,
    name: "Voicely Voice AI",
    handler: async (resp) => {
      await apiFetch("/api/v2/billing/verify-payment", {
        method: "POST",
        body: JSON.stringify({
          provider: "razorpay",
          transaction_id: tx?.id || null,
          provider_order_id: resp.razorpay_order_id,
          provider_payment_id: resp.razorpay_payment_id,
          provider_signature: resp.razorpay_signature,
        }),
      });
      await onVerified();
    },
  });
  rzp.open();
}

export async function renderBillingWorkspace(contentEl, me, { rerender } = {}) {
  let subTab = window.__voicelyBillingSubTab || "overview";
  const isAdmin = me?.is_superadmin || ["owner", "admin"].includes(String(me?.role || "").toLowerCase());

  const [summary, catalog, numPricing] = await Promise.all([
    apiFetch("/api/v2/billing/summary"),
    apiFetch("/api/v2/billing/plans"),
    apiFetch("/api/v2/billing/number-pricing"),
  ]);

  const plans = catalog.plans || [];
  const pricing = summary.pricing || catalog.pricing || {};
  const wallet = summary.wallet || {};
  const sub = summary.subscription || {};
  const plan = summary.plan || {};
  const cur = summary.currency || wallet.currency || "INR";
  const gw = summary.payment_provider || catalog.payment_provider || {};
  const isManualDev = gw.provider === "manual" && gw.configured;

  const subTabs = [
    ["overview", "Overview"],
    ["plans", "Plans & Subscription"],
    ["wallet", "Wallet & Ledger"],
    ["usage", "Usage Analytics"],
    ["invoices", "Invoices & Payments"],
    ["settings", "Settings"],
  ];

  contentEl.innerHTML = `
    <div id="billing-banner-slot"></div>
    ${wallet.low_balance_warning ? `
      <div class="card" style="border-left:4px solid #f59e0b;margin-bottom:16px">
        <strong>Low Balance Warning:</strong> Available balance is ${money(wallet.available_balance, wallet.currency)}
        (threshold ${money(wallet.low_balance_threshold, wallet.currency)}). Add credits to avoid campaign interruptions.
      </div>` : ""}
    <div class="card" style="padding:12px 16px;margin-bottom:16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between">
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        ${subTabs.map(([id, label]) => `
          <button type="button" class="btn btn-sm ${subTab === id ? "btn-primary btn-voicely btn-voicely--soft" : "btn-secondary"}" data-billing-subtab="${id}">
            ${esc(label)}
          </button>
        `).join("")}
      </div>
      <div class="muted" style="font-size:12px">
        Gateway: <strong>${esc(gw.provider || "none")}</strong>
        ${gw.configured ? `<span class="tag tag-ok">${isManualDev ? "Dev Manual Mode" : "Ready"}</span>` : `<span class="tag tag-muted">Unconfigured</span>`}
      </div>
    </div>
    <div id="billing-subtab-body"></div>
    <div id="billing-confirm-modal" class="modal" hidden role="dialog" aria-modal="true" style="position:fixed;inset:0;background:rgba(15,23,42,.55);display:none;align-items:center;justify-content:center;z-index:200">
      <div class="card" style="max-width:460px;width:92%;padding:22px">
        <h3 id="billing-confirm-title" style="margin:0 0 8px">Confirm Billing Action</h3>
        <div id="billing-confirm-desc" class="muted" style="margin-bottom:14px"></div>
        <div id="billing-confirm-status" class="muted" style="margin-bottom:10px"></div>
        <div style="display:flex;gap:10px;justify-content:flex-end">
          <button type="button" class="btn btn-secondary btn-sm" id="billing-confirm-cancel">Cancel</button>
          <button type="button" class="btn btn-primary btn-voicely btn-sm" id="billing-confirm-ok">Confirm</button>
        </div>
      </div>
    </div>
  `;

  // Check URL payment callback state & verify server-side
  const params = new URLSearchParams(window.location.search);
  const bannerSlot = document.getElementById("billing-banner-slot");
  if (params.get("payment") === "success" && params.get("session_id") && params.get("provider") === "stripe") {
    bannerSlot.innerHTML = `<div class="card" style="margin-bottom:16px">Verifying Stripe checkout with server…</div>`;
    try {
      await apiFetch("/api/v2/billing/verify-payment", {
        method: "POST",
        body: JSON.stringify({ provider: "stripe", session_id: params.get("session_id") }),
      });
      bannerSlot.innerHTML = `<div class="card" style="border-left:4px solid #10b981;margin-bottom:16px"><strong>Payment confirmed by Stripe.</strong> Your subscription/credits are updated.</div>`;
    } catch (err) {
      bannerSlot.innerHTML = `<div class="card" style="border-left:4px solid #ef4444;margin-bottom:16px"><strong>Verification failed:</strong> ${esc(err.message)}</div>`;
    }
  } else if (params.get("payment") === "canceled") {
    bannerSlot.innerHTML = `<div class="card" style="border-left:4px solid #f59e0b;margin-bottom:16px">Checkout was canceled. No charge was made.</div>`;
  }

  function showConfirm(title, htmlDesc, onConfirm) {
    const modal = document.getElementById("billing-confirm-modal");
    const tEl = document.getElementById("billing-confirm-title");
    const dEl = document.getElementById("billing-confirm-desc");
    const sEl = document.getElementById("billing-confirm-status");
    const okBtn = document.getElementById("billing-confirm-ok");
    const cancelBtn = document.getElementById("billing-confirm-cancel");
    if (!modal || !okBtn) return;
    tEl.textContent = title;
    dEl.innerHTML = htmlDesc;
    sEl.textContent = "";
    modal.hidden = false;
    modal.style.display = "flex";
    const close = () => {
      modal.hidden = true;
      modal.style.display = "none";
    };
    cancelBtn.onclick = close;
    okBtn.onclick = async () => {
      if (okBtn.disabled) return;
      okBtn.disabled = true;
      okBtn.textContent = "Processing…";
      sEl.textContent = "Contacting billing server…";
      try {
        await onConfirm(sEl);
        close();
      } catch (err) {
        sEl.innerHTML = `<span style="color:#ef4444">${esc(err.message || "Action failed")}</span>`;
      } finally {
        okBtn.disabled = false;
        okBtn.textContent = "Confirm";
      }
    };
  }

  const bodyEl = document.getElementById("billing-subtab-body");

  async function renderSubTab() {
    if (!bodyEl) return;
    if (subTab === "overview") {
      bodyEl.innerHTML = `
        <div class="metric-strip card">
          <div class="metric-cell">
            <span class="section-label">Plan &amp; Status</span>
            <strong class="metric-value">${esc(plan.name || "Starter")}</strong>
            <span class="metric-meta"><span class="tag ${sub.status === "active" ? "tag-ok" : "tag-muted"}">${esc(sub.status || "active")}</span></span>
          </div>
          <div class="metric-cell">
            <span class="section-label">Available Balance</span>
            <strong class="metric-value">${money(wallet.available_balance, wallet.currency)}</strong>
            <span class="metric-meta">Reserved: ${money(wallet.reserved_balance, wallet.currency)}</span>
          </div>
          <div class="metric-cell">
            <span class="section-label">Included Minutes</span>
            <strong class="metric-value">${esc(summary.minutes_used)} / ${esc(summary.included_minutes)}</strong>
            <span class="metric-meta">Remaining: ${esc(summary.remaining_minutes)} · Overage: ${esc(summary.overage_minutes)}m</span>
          </div>
          <div class="metric-cell">
            <span class="section-label">Est. Current Bill</span>
            <strong class="metric-value">${money(summary.current_estimated_bill, cur)}</strong>
            <span class="metric-meta">Calls: ${esc(summary.calls_this_month)} · Failed: ${esc(summary.failed_calls)}</span>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;margin-bottom:20px">
          <div class="card"><div class="section-label">Connected Minutes</div><strong>${esc(summary.total_connected_minutes)} min</strong><div class="muted">Avg duration: ${esc(summary.avg_call_duration_seconds)}s</div></div>
          <div class="card"><div class="section-label">Provider Costs</div><strong>${money(summary.provider_costs, cur)}</strong><div class="muted">STT + TTS + LLM + Telco</div></div>
          <div class="card"><div class="section-label">Platform Fees</div><strong>${money(summary.platform_fees, cur)}</strong><div class="muted">Rounding: ${esc(pricing.rounding_policy || "6_second")}</div></div>
          <div class="card"><div class="section-label">Number Rentals</div><strong>${money(summary.number_rental_charges, cur)}</strong><div class="muted">Effective voice: ${money(pricing.voice_per_min_inr, "INR")}/min</div></div>
        </div>
        <div class="card" style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">
          <div>
            <strong>Need more minutes or calling credits?</strong>
            <div class="muted">All plan &amp; wallet transactions use backend-verified rates (${esc(cur)} · Tax ${esc(pricing.tax_rate_pct || 0)}% ${esc(pricing.tax_display_mode || "exclusive")}).</div>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn btn-primary btn-voicely btn-sm" id="ov-go-plans">Manage Plan</button>
            <button type="button" class="btn btn-secondary btn-sm" id="ov-go-wallet">Top Up Wallet</button>
            ${isAdmin ? `<button type="button" class="btn btn-secondary btn-sm" id="ov-open-portal">Billing Portal</button>` : ""}
          </div>
        </div>
      `;
      document.getElementById("ov-go-plans")?.addEventListener("click", () => {
        window.__voicelyBillingSubTab = "plans";
        renderBillingWorkspace(contentEl, me, { rerender });
      });
      document.getElementById("ov-go-wallet")?.addEventListener("click", () => {
        window.__voicelyBillingSubTab = "wallet";
        renderBillingWorkspace(contentEl, me, { rerender });
      });
      document.getElementById("ov-open-portal")?.addEventListener("click", async () => {
        const res = await apiFetch("/api/v2/billing/portal", { method: "POST" });
        if (res.url) window.open(res.url, "_blank", "noopener");
        else bannerSlot.innerHTML = `<div class="card" style="margin-bottom:14px">${esc(res.limitation || "Portal unavailable.")}</div>`;
      });
    } else if (subTab === "plans") {
      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:16px;margin-bottom:20px">
          ${plans.map((p) => {
            const isCurrent = sub.plan_code === p.code;
            const monthly = cur === "USD" ? p.monthly_price_usd : p.monthly_price_inr;
            const overage = cur === "USD" ? p.overage_per_min_usd : p.overage_per_min_inr;
            return `
              <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <h3 style="margin:0">${esc(p.name)}</h3>
                  ${isCurrent ? `<span class="tag tag-ok">Current</span>` : ""}
                </div>
                <div style="font-size:28px;font-weight:700;margin:10px 0">${money(monthly, cur)}<span class="muted" style="font-size:13px">/mo</span></div>
                <p class="muted" style="margin:0 0 8px">${esc(p.included_minutes)} mins · ${esc(p.included_agents)} agents · ${esc(p.included_phone_numbers)} DIDs</p>
                <p class="muted" style="font-size:12px;margin:0 0 12px">Overage: ${money(overage, cur)}/min · Max concurrency: ${esc(p.max_campaign_concurrency)}</p>
                ${isAdmin ? `
                  <button type="button" class="btn ${isCurrent ? "btn-secondary" : "btn-primary btn-voicely"} btn-sm" data-plan-select="${esc(p.code)}" ${isCurrent ? "disabled" : ""}>
                    ${isCurrent ? "Active Plan" : "Select Plan"}
                  </button>
                ` : `<span class="muted" style="font-size:12px">Owner/Admin required to change plan</span>`}
              </div>
            `;
          }).join("")}
        </div>
        ${isAdmin ? `
          <div class="card">
            <h3 style="margin:0 0 10px">Subscription Management</h3>
            <p class="muted">Status: <strong>${esc(sub.status)}</strong> · Period ends: ${esc((sub.current_period_end || "").slice(0, 10))}
            ${sub.cancel_at_period_end ? " · <strong>Scheduled for cancellation at period end</strong>" : ""}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              ${sub.status === "paused"
                ? `<button type="button" class="btn btn-primary btn-sm" id="sub-resume-btn">Resume Subscription</button>`
                : `<button type="button" class="btn btn-secondary btn-sm" id="sub-pause-btn">Pause Subscription</button>`}
              <button type="button" class="btn btn-secondary btn-sm" id="sub-cancel-btn">Cancel Subscription</button>
            </div>
            <div id="sub-mgmt-msg" class="muted" style="margin-top:10px"></div>
          </div>
        ` : ""}
      `;

      bodyEl.querySelectorAll("[data-plan-select]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const code = btn.dataset.planSelect;
          const chosen = plans.find((p) => p.code === code) || {};
          const price = cur === "USD" ? chosen.monthly_price_usd : chosen.monthly_price_inr;
          showConfirm(
            `Switch to ${chosen.name || code}`,
            `<p>Plan: <strong>${esc(chosen.name || code)}</strong></p>
             <p>Monthly charge: <strong>${money(price, cur)}</strong> (Tax ${esc(pricing.tax_rate_pct || 0)}% ${esc(pricing.tax_display_mode || "exclusive")})</p>
             <p class="muted">Backend calculates final price; payment confirmation is required before gateway plan activation.</p>`,
            async () => {
              const res = await apiFetch("/api/v2/billing/upgrade", {
                method: "POST",
                body: JSON.stringify({ plan_code: code, idempotency_key: `upg_${me.org_id}_${code}_${Date.now()}` }),
              });
              if (res.checkout?.checkout_url) {
                window.location.href = res.checkout.checkout_url;
                return;
              }
              if (res.checkout?.order_id && res.checkout?.key_id) {
                await openRazorpayOrder(res.checkout, res.transaction, bannerSlot, () => renderBillingWorkspace(contentEl, me, { rerender }));
                return;
              } else if (res.checkout?.limitation) {
                bannerSlot.innerHTML = `<div class="card" style="margin-bottom:14px">${esc(res.checkout.limitation)}</div>`;
              }
              await renderBillingWorkspace(contentEl, me, { rerender });
            }
          );
        });
      });

      document.getElementById("sub-pause-btn")?.addEventListener("click", () => {
        showConfirm("Pause Subscription", "<p>Paid outbound calls will stop while paused. Existing call history stays intact.</p>", async () => {
          await apiFetch("/api/v2/billing/pause", { method: "POST" });
          await renderBillingWorkspace(contentEl, me, { rerender });
        });
      });
      document.getElementById("sub-resume-btn")?.addEventListener("click", () => {
        showConfirm("Resume Subscription", "<p>Re-enable calling on this workspace subscription.</p>", async () => {
          await apiFetch("/api/v2/billing/resume", { method: "POST" });
          await renderBillingWorkspace(contentEl, me, { rerender });
        });
      });
      document.getElementById("sub-cancel-btn")?.addEventListener("click", () => {
        showConfirm("Cancel Subscription", "<p>Access remains until the end of your current paid billing period, and call records are preserved.</p>", async () => {
          await apiFetch("/api/v2/billing/cancel", { method: "POST", body: JSON.stringify({ immediate: false, reason: "user_requested" }) });
          await renderBillingWorkspace(contentEl, me, { rerender });
        });
      });
    } else if (subTab === "wallet") {
      const { ledger = [] } = await apiFetch("/api/v2/billing/ledger");
      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;margin-bottom:20px">
          <div class="card">
            <h3 style="margin:0 0 8px">Wallet Credits</h3>
            <div style="font-size:28px;font-weight:700">${money(wallet.available_balance, wallet.currency)}</div>
            <p class="muted">Reserved: ${money(wallet.reserved_balance, wallet.currency)} · Credit limit: ${money(wallet.credit_limit, wallet.currency)}</p>
            ${isAdmin ? `
              <form id="wallet-topup-form" style="margin-top:12px;display:grid;gap:8px">
                <label class="field"><span>Add Credits (${esc(cur)})</span><input class="input" type="number" min="50" step="10" name="amount" value="500" required /></label>
                <button class="btn btn-primary btn-voicely btn-sm" type="submit">Proceed to Checkout</button>
              </form>
              <div id="topup-msg" class="muted" style="margin-top:8px"></div>
            ` : ""}
          </div>
          <div class="card">
            <h3 style="margin:0 0 8px">Auto-Recharge &amp; Thresholds</h3>
            ${isAdmin ? `
              <form id="auto-recharge-form" style="display:grid;gap:8px">
                <label class="field"><span>Low Balance Warning (${esc(cur)})</span><input class="input" name="low_balance_threshold" type="number" step="10" value="${esc(wallet.low_balance_threshold || 100)}" /></label>
                <label class="field"><span>Auto-Recharge Amount</span><input class="input" name="amount" type="number" step="10" value="${esc(wallet.auto_recharge_amount || 0)}" /></label>
                <label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="enabled" ${wallet.auto_recharge_enabled ? "checked" : ""} /> <span>Enable auto-recharge notifications</span></label>
                <button class="btn btn-secondary btn-sm" type="submit">Save Wallet Rules</button>
              </form>
              <div id="auto-recharge-msg" class="muted" style="margin-top:8px"></div>
            ` : `<p class="muted">Low balance warning at ${money(wallet.low_balance_threshold, wallet.currency)}.</p>`}
          </div>
        </div>
        <div class="card">
          <h3 style="margin:0 0 12px">Immutable Credit Ledger (${ledger.length})</h3>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Date</th><th>Type</th><th>Amount</th><th>Before</th><th>After</th><th>Reference</th><th>Description</th></tr></thead>
              <tbody>
                ${ledger.length ? ledger.map((e) => `
                  <tr>
                    <td class="muted">${esc((e.created_at || "").slice(0, 19).replace("T", " "))}</td>
                    <td><span class="tag tag-info">${esc(e.type)}</span></td>
                    <td><strong>${money(e.amount, e.currency)}</strong></td>
                    <td class="muted">${money(e.balance_before, e.currency)}</td>
                    <td class="muted">${money(e.balance_after, e.currency)}</td>
                    <td><code>${esc(e.reference_id || "—")}</code></td>
                    <td>${esc(e.description || "")}</td>
                  </tr>
                `).join("") : `<tr><td colspan="7" class="muted">No ledger entries yet.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      `;

      document.getElementById("wallet-topup-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const amt = String(fd.get("amount") || "0");
        const msgBox = document.getElementById("topup-msg");
        showConfirm("Confirm Credit Top-Up", `<p>Top-up amount: <strong>${money(amt, cur)}</strong></p><p class="muted">Credits are posted only after payment confirmation.</p>`, async () => {
          try {
            const res = await apiFetch("/api/v2/billing/checkout", {
              method: "POST",
              body: JSON.stringify({ checkout_type: "wallet_topup", topup_amount: amt, currency: cur, idempotency_key: `top_${me.org_id}_${amt}_${Date.now()}` }),
            });
            if (res.checkout?.checkout_url) {
              window.location.href = res.checkout.checkout_url;
            } else if (res.checkout?.order_id && res.checkout?.key_id) {
              await openRazorpayOrder(res.checkout, res.transaction, bannerSlot, () => renderBillingWorkspace(contentEl, me, { rerender }));
            } else if (msgBox) {
              msgBox.textContent = res.checkout?.order_id
                ? `Order ${res.checkout.order_id} created; awaiting gateway confirmation.`
                : (res.checkout?.limitation || "Checkout initiated.");
            }
          } catch (err) {
            if (msgBox) msgBox.innerHTML = `<span style="color:#ef4444">${esc(err.message)}</span>`;
            throw err;
          }
        });
      });

      document.getElementById("auto-recharge-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await apiFetch("/api/v2/billing/wallet/auto-recharge", {
          method: "POST",
          body: JSON.stringify({
            enabled: Boolean(fd.get("enabled")),
            amount: String(fd.get("amount") || "0"),
            low_balance_threshold: String(fd.get("low_balance_threshold") || "100"),
          }),
        });
        const m = document.getElementById("auto-recharge-msg");
        if (m) m.textContent = "Saved wallet thresholds.";
      });
    } else if (subTab === "usage") {
      const usage = await apiFetch("/api/v2/billing/usage");
      bodyEl.innerHTML = `
        <form id="usage-filter-form" class="card" style="margin-bottom:16px">
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;align-items:end">
            <label class="field"><span>From</span><input class="input" type="date" name="start_date" /></label>
            <label class="field"><span>To</span><input class="input" type="date" name="end_date" /></label>
            <label class="field"><span>Agent ID</span><input class="input" type="text" name="agent_id" placeholder="Agent ID" /></label>
            <label class="field"><span>Campaign ID</span><input class="input" type="text" name="campaign_id" placeholder="Campaign ID" /></label>
            <label class="field"><span>Phone Number</span><input class="input" type="text" name="phone_number_id" placeholder="+91..." /></label>
            <label class="field"><span>Lead ID</span><input class="input" type="text" name="lead_id" placeholder="Lead ID" /></label>
            <label class="field"><span>Provider</span><select class="input" name="provider"><option value="">All</option><option value="livekit_sip">LiveKit</option><option value="sarvam_vobiz">Sarvam</option></select></label>
            <label class="field"><span>Outcome</span><select class="input" name="outcome"><option value="">All</option><option value="completed">Completed</option><option value="failed">Failed</option><option value="reserved">Reserved</option></select></label>
            <button class="btn btn-primary btn-voicely btn-sm" type="submit">Apply Filters</button>
          </div>
        </form>
        <div id="usage-results"></div>
      `;
      function drawUsage(u) {
        const slot = document.getElementById("usage-results");
        if (!slot) return;
        slot.innerHTML = `
          <div class="metric-strip card" style="margin-bottom:16px">
            <div class="metric-cell"><span class="section-label">Calls</span><strong class="metric-value">${esc(u.count)}</strong></div>
            <div class="metric-cell"><span class="section-label">Billable Time</span><strong class="metric-value">${esc(u.total_billable_minutes)} min</strong><span class="metric-meta">${esc(u.total_billable_seconds)} sec</span></div>
            <div class="metric-cell"><span class="section-label">Total Charge</span><strong class="metric-value">${money(u.total_charge, cur)}</strong></div>
            <div class="metric-cell"><span class="section-label">Avg Cost / Min</span><strong class="metric-value">${u.average_cost_per_minute !== null ? money(u.average_cost_per_minute, cur) : "—"}</strong><span class="metric-meta">From actual charges</span></div>
          </div>
          <div class="card"><div class="table-wrap"><table class="data-table">
            <thead><tr><th>Call ID</th><th>Provider</th><th>Seconds</th><th>Policy</th><th>Provider Cost</th><th>Platform Fee</th><th>Total</th><th>Status</th></tr></thead>
            <tbody>
              ${(u.items || []).length ? u.items.map((c) => `
                <tr>
                  <td><code>${esc(c.call_id)}</code></td>
                  <td>${esc(c.provider)}</td>
                  <td>${esc(c.billable_seconds)}s</td>
                  <td>${esc(c.rounding_policy)}</td>
                  <td>${money(c.provider_cost, c.currency)}</td>
                  <td>${money(c.platform_charge, c.currency)}</td>
                  <td><strong>${money(c.total_charge, c.currency)}</strong></td>
                  <td><span class="tag ${c.status === "completed" ? "tag-ok" : "tag-muted"}">${esc(c.status)}</span></td>
                </tr>
              `).join("") : `<tr><td colspan="8" class="muted">No call charges match these filters.</td></tr>`}
            </tbody>
          </table></div></div>
        `;
      }
      drawUsage(usage);
      document.getElementById("usage-filter-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const q = new URLSearchParams();
        for (const [k, v] of fd.entries()) if (v) q.set(k, String(v));
        drawUsage(await apiFetch(`/api/v2/billing/usage?${q.toString()}`));
      });
    } else if (subTab === "invoices") {
      const { invoices = [] } = await apiFetch("/api/v2/billing/invoices");
      let paymentsHtml = `<p class="muted">Owner or Admin role required to view payment transactions &amp; methods.</p>`;
      if (isAdmin) {
        const [{ payments = [] }, { payment_methods = [] }] = await Promise.all([
          apiFetch("/api/v2/billing/payments"),
          apiFetch("/api/v2/billing/payment-methods"),
        ]);
        paymentsHtml = `
          <div class="card" style="margin-bottom:16px">
            <h3 style="margin:0 0 10px">Saved Payment Methods (${payment_methods.length})</h3>
            ${payment_methods.length ? payment_methods.map((pm) => `<div>${esc(pm.brand)} •••• ${esc(pm.last4)} (${esc(pm.provider)})</div>`).join("") : `<p class="muted">Payment methods are managed securely on hosted Stripe/Razorpay checkout.</p>`}
          </div>
          <div class="card">
            <h3 style="margin:0 0 12px">Payment History (${payments.length})</h3>
            <div class="table-wrap"><table class="data-table">
              <thead><tr><th>Date</th><th>Provider</th><th>Type</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
              <tbody>
                ${payments.length ? payments.map((p) => `
                  <tr>
                    <td class="muted">${esc((p.created_at || "").slice(0, 19).replace("T", " "))}</td>
                    <td>${esc(p.provider)}</td>
                    <td>${esc(p.transaction_type)}</td>
                    <td><strong>${money(p.amount, p.currency)}</strong></td>
                    <td><span class="tag ${p.status === "succeeded" ? "tag-ok" : "tag-muted"}">${esc(p.status)}</span></td>
                    <td>${p.status === "succeeded" ? `<button type="button" class="btn btn-secondary btn-sm" data-refund-tx="${esc(p.id)}" data-tx-amt="${esc(p.amount)}">Refund</button>` : "—"}</td>
                  </tr>
                `).join("") : `<tr><td colspan="6" class="muted">No payment transactions recorded.</td></tr>`}
              </tbody>
            </table></div>
          </div>
        `;
      }
      bodyEl.innerHTML = `
        <div class="card" style="margin-bottom:16px">
          <h3 style="margin:0 0 12px">Invoices (${invoices.length})</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Invoice #</th><th>Period</th><th>Subtotal</th><th>Tax</th><th>Total</th><th>Status</th><th>Download</th></tr></thead>
            <tbody>
              ${invoices.length ? invoices.map((inv) => `
                <tr>
                  <td><strong>${esc(inv.invoice_number)}</strong></td>
                  <td class="muted">${esc((inv.period_start || "").slice(0, 10))} → ${esc((inv.period_end || "").slice(0, 10))}</td>
                  <td>${money(inv.subtotal, inv.currency)}</td>
                  <td>${money(inv.tax_amount, inv.currency)}</td>
                  <td><strong>${money(inv.total_amount, inv.currency)}</strong></td>
                  <td><span class="tag ${inv.status === "paid" ? "tag-ok" : "tag-muted"}">${esc(inv.status)}</span></td>
                  <td><a class="btn btn-secondary btn-sm" href="/api/v2/billing/invoices/${esc(inv.id)}/download" target="_blank" rel="noopener">Download</a></td>
                </tr>
              `).join("") : `<tr><td colspan="7" class="muted">No invoices issued yet.</td></tr>`}
            </tbody>
          </table></div>
        </div>
        ${paymentsHtml}
      `;
      bodyEl.querySelectorAll("[data-refund-tx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          showConfirm("Confirm Refund", `<p>Refund <strong>${money(btn.dataset.txAmt, cur)}</strong> for transaction <code>${esc(btn.dataset.refundTx)}</code>?</p>`, async () => {
            await apiFetch("/api/v2/billing/refund", {
              method: "POST",
              body: JSON.stringify({ transaction_id: btn.dataset.refundTx, reason: "admin_refund" }),
            });
            await renderBillingWorkspace(contentEl, me, { rerender });
          });
        });
      });
    } else if (subTab === "settings") {
      const s = summary.settings || {};
      bodyEl.innerHTML = `
        <div class="card" style="max-width:620px">
          <h3 style="margin:0 0 12px">Organization Billing Settings</h3>
          <form id="billing-settings-form" style="display:grid;gap:12px">
            <label class="field"><span>Billing Currency</span><select class="input" name="currency"><option value="INR" ${s.currency === "INR" ? "selected" : ""}>INR (₹)</option><option value="USD" ${s.currency === "USD" ? "selected" : ""}>USD ($)</option></select></label>
            <label class="field"><span>Monthly Spend Cap (optional)</span><input class="input" type="number" step="10" name="monthly_spend_limit" value="${esc(s.monthly_spend_limit || "")}" placeholder="e.g. 50000" /></label>
            <label class="field"><span>Daily Call Limit (optional)</span><input class="input" type="number" name="daily_call_limit" value="${esc(s.daily_call_limit ?? "")}" placeholder="e.g. 500" /></label>
            <label class="field"><span>Billing Email</span><input class="input" type="email" name="billing_email" value="${esc(s.billing_email || "")}" /></label>
            <label class="field"><span>Tax ID / GSTIN</span><input class="input" name="tax_id" value="${esc(s.tax_id || "")}" /></label>
            ${isAdmin ? `<button class="btn btn-primary btn-voicely btn-sm" type="submit">Save Billing Settings</button>` : `<span class="muted">Owner/Admin role required to edit settings.</span>`}
          </form>
          <div id="billing-settings-msg" class="muted" style="margin-top:10px"></div>
        </div>
        <div class="card" style="margin-top:16px">
          <h3 style="margin:0 0 10px">Number Pricing Schedule</h3>
          <div class="table-wrap"><table class="data-table">
            <thead><tr><th>Provider</th><th>Flow</th><th>Monthly Rental</th><th>Details</th></tr></thead>
            <tbody>
              ${(numPricing.providers || []).map((np) => `
                <tr>
                  <td><strong>${esc(np.label)}</strong></td>
                  <td>${np.import_only ? "Import Only" : (np.supports_purchase ? "API Purchase + Import" : "BYO / Config Required")}</td>
                  <td>${np.monthly_rental ? money(np.monthly_rental, cur) : "Verified in Sarvam Console"}</td>
                  <td class="muted">${esc(np.message)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table></div>
        </div>
      `;
      document.getElementById("billing-settings-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        await apiFetch("/api/v2/billing/settings", {
          method: "PUT",
          body: JSON.stringify({
            currency: fd.get("currency"),
            monthly_spend_limit: fd.get("monthly_spend_limit") || "",
            daily_call_limit: fd.get("daily_call_limit") ? Number(fd.get("daily_call_limit")) : null,
            billing_email: fd.get("billing_email"),
            tax_id: fd.get("tax_id"),
          }),
        });
        await renderBillingWorkspace(contentEl, me, { rerender });
      });
    }
  }

  contentEl.querySelectorAll("[data-billing-subtab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      subTab = btn.dataset.billingSubtab;
      window.__voicelyBillingSubTab = subTab;
      contentEl.querySelectorAll("[data-billing-subtab]").forEach((b) => {
        const on = b === btn;
        b.className = `btn btn-sm ${on ? "btn-primary btn-voicely btn-voicely--soft" : "btn-secondary"}`;
      });
      renderSubTab();
    });
  });

  await renderSubTab();
}
