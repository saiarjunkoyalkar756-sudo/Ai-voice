import { apiFetch, esc, setToken } from "/static/shared/api.js?v=20261218d";
import { renderAiAgentStudio } from "/static/client-crm/agent-studio.js?v=20261221";
import { openRazorpayOrder, renderBillingWorkspace } from "/static/client-crm/billing.js?v=20261215c";
import {
  renderAnalyticsWorkspace,
  renderCampaignsWorkspace,
  renderConversationsWorkspace,
  renderCrmDirectoryWorkspace,
  renderDevelopersWorkspace,
  renderIntegrationsWorkspace,
  renderKnowledgeWorkspace,
  renderLeadsWorkspace,
  renderSupportWorkspace,
  renderTeamWorkspace,
} from "/static/client-crm/workspace-ops.js?v=20261221b";

const statusEl = document.getElementById("crm-status");
const rolePill = document.getElementById("crm-role-pill");
const contentEl = document.getElementById("crm-content");
const pageTitleEl = document.getElementById("page-title");
const pageSubEl = document.getElementById("page-subtitle");
const brandNameEl = document.getElementById("crm-brand-name");
const breadcrumbsEl = document.getElementById("breadcrumbs");
const switcherEl = document.getElementById("workspace-switcher");
const notifBtn = document.getElementById("notif-btn");
const notifBadge = document.getElementById("notif-badge");
const notifPopover = document.getElementById("notif-popover");
const adminLinkBtn = document.getElementById("admin-link-btn");
const cmdOverlay = document.getElementById("cmd-overlay");
const cmdInput = document.getElementById("cmd-input");
const cmdList = document.getElementById("cmd-list");

const urlTab = new URLSearchParams(window.location.search).get("tab");
let activeTab = urlTab || "overview";
let currentOrgId = "";
let currentOrgName = "Workspace";
let selectedAgentId = null;
let agentWorkspaceTab = "overview";
let activeAbort = null;
let lastPreviewAudio = null;
let activeLiveRoom = null;
let activeLiveTimer = null;
let activeLiveSeconds = 0;
let activeLiveMuted = false;

function formatCallDuration(secs) {
  const m = String(Math.floor(secs / 60)).padStart(2, "0");
  const s = String(secs % 60).padStart(2, "0");
  return `${m}:${s}`;
}

async function stopActiveLiveCall(ui) {
  if (activeLiveTimer) {
    clearInterval(activeLiveTimer);
    activeLiveTimer = null;
  }
  activeLiveSeconds = 0;
  activeLiveMuted = false;
  if (activeLiveRoom) {
    const r = activeLiveRoom;
    activeLiveRoom = null;
    try { await r.disconnect(); } catch {}
  }
  const sink = document.getElementById("crm-demo-audio-sink");
  if (sink) sink.innerHTML = "";
  if (ui?.waves) ui.waves.classList.remove("active");
  if (ui?.pill) {
    ui.pill.className = "tag tag-muted";
    ui.pill.textContent = "Ended";
  }
  if (ui?.startBtn) {
    ui.startBtn.hidden = false;
    ui.startBtn.disabled = false;
  }
  if (ui?.muteBtn) {
    ui.muteBtn.hidden = true;
    ui.muteBtn.textContent = "Mute Mic";
  }
  if (ui?.endBtn) ui.endBtn.hidden = true;
}

function mountLiveBrowserCall(container, agentObj) {
  if (!container || !agentObj?.id) return;
  const agentName = agentObj.name || "AI Employee";
  const langLabel = Array.isArray(agentObj.languages) ? agentObj.languages[0] : (agentObj.language || "en-in");
  const voiceLabel = agentObj.tts_voice_id || "kavya";

  container.innerHTML = `
    <div class="vk-livecall-console">
      <div class="vk-livecall-status-row">
        <div>
          <strong>${esc(agentName)}</strong>
          <div class="muted" style="font-size:12px">${esc(langLabel)} · ${esc(voiceLabel)}</div>
        </div>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="tag tag-info" data-lc-pill>Ready</span>
          <span class="vk-livecall-timer" data-lc-timer>00:00</span>
        </div>
      </div>
      <div class="vk-livecall-waves" data-lc-waves aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="vk-livecall-controls">
        <button type="button" class="btn btn-primary btn-voicely btn-voicely--soft" data-lc-start>Start Live Browser Call</button>
        <button type="button" class="btn btn-secondary btn-sm" data-lc-mute hidden>Mute Mic</button>
        <button type="button" class="btn btn-sm vk-btn-endcall" data-lc-end hidden>End Call</button>
      </div>
      <div class="muted" style="font-size:12.5px" data-lc-status>Runs live right inside your Voicely dashboard — no phone credits required.</div>
    </div>`;

  const ui = {
    pill: container.querySelector("[data-lc-pill]"),
    timer: container.querySelector("[data-lc-timer]"),
    waves: container.querySelector("[data-lc-waves]"),
    startBtn: container.querySelector("[data-lc-start]"),
    muteBtn: container.querySelector("[data-lc-mute]"),
    endBtn: container.querySelector("[data-lc-end]"),
    status: container.querySelector("[data-lc-status]"),
  };

  ui.startBtn?.addEventListener("click", async () => {
    await stopActiveLiveCall(null);
    ui.startBtn.disabled = true;
    if (ui.pill) { ui.pill.className = "tag tag-warn"; ui.pill.textContent = "Connecting…"; }
    if (ui.status) ui.status.textContent = "Connecting to your AI Employee…";
    try {
      const data = await apiFetch(`/api/demo-token?agent_id=${encodeURIComponent(agentObj.id)}`);
      if (!data.token || !data.url) throw new Error(data.detail || "Missing voice room token");
      const LK = window.LivekitClient;
      if (!LK?.Room) throw new Error("Voice WebRTC client is still loading — try again in a second.");

      const room = new LK.Room({ adaptiveStream: true, dynacast: true });
      activeLiveRoom = room;
      room.on(LK.RoomEvent.TrackSubscribed, (track) => {
        if (track.kind === LK.Track.Kind.Audio) {
          const el = track.attach();
          el.autoplay = true;
          const sink = document.getElementById("crm-demo-audio-sink");
          if (sink) sink.appendChild(el);
          el.play?.().catch(() => {});
          ui.waves?.classList.add("active");
        }
      });
      room.on(LK.RoomEvent.Disconnected, () => {
        stopActiveLiveCall(ui);
        if (ui.status) ui.status.textContent = "Call disconnected cleanly.";
      });

      if (ui.status) ui.status.textContent = `Connecting audio channel (${data.room})…`;
      await room.connect(data.url, data.token);
      await room.localParticipant.setMicrophoneEnabled(true);

      activeLiveSeconds = 0;
      if (ui.timer) ui.timer.textContent = "00:00";
      activeLiveTimer = setInterval(() => {
        activeLiveSeconds += 1;
        if (ui.timer) ui.timer.textContent = formatCallDuration(activeLiveSeconds);
      }, 1000);

      if (ui.pill) { ui.pill.className = "tag tag-ok"; ui.pill.textContent = "LIVE"; }
      if (ui.status) ui.status.textContent = `Connected to ${agentName} in room ${data.room}. Speak into your microphone.`;
      ui.waves?.classList.add("active");
      ui.startBtn.hidden = true;
      if (ui.muteBtn) ui.muteBtn.hidden = false;
      if (ui.endBtn) ui.endBtn.hidden = false;
    } catch (err) {
      await stopActiveLiveCall(null);
      ui.startBtn.hidden = false;
      ui.startBtn.disabled = false;
      if (ui.pill) { ui.pill.className = "tag tag-danger"; ui.pill.textContent = "Error"; }
      if (ui.status) ui.status.textContent = `Could not start browser call: ${err.message}`;
    }
  });

  ui.muteBtn?.addEventListener("click", async () => {
    if (!activeLiveRoom?.localParticipant) return;
    activeLiveMuted = !activeLiveMuted;
    try {
      await activeLiveRoom.localParticipant.setMicrophoneEnabled(!activeLiveMuted);
      ui.muteBtn.textContent = activeLiveMuted ? "Unmute Mic" : "Mute Mic";
      if (ui.status) ui.status.textContent = activeLiveMuted ? "Microphone muted." : "Microphone unmuted — speaking live.";
    } catch {}
  });

  ui.endBtn?.addEventListener("click", async () => {
    await stopActiveLiveCall(ui);
    if (ui.status) ui.status.textContent = "Live browser call ended.";
  });
}

function openInDashboardCallModal(agentObj) {
  const modal = document.getElementById("live-call-modal");
  const titleEl = document.getElementById("live-call-title");
  const bodyEl = document.getElementById("live-call-body");
  if (!modal || !bodyEl) return;
  if (titleEl) titleEl.textContent = agentObj?.name || "AI Employee";
  modal.hidden = false;
  mountLiveBrowserCall(bodyEl, agentObj);
}

document.getElementById("live-call-close")?.addEventListener("click", async () => {
  await stopActiveLiveCall(null);
  const modal = document.getElementById("live-call-modal");
  if (modal) modal.hidden = true;
});

function showLoading(label = "Loading workspace…") {
  if (!contentEl) return;
  contentEl.innerHTML = `<div class="card crm-loading" role="status" aria-live="polite"><div class="crm-loading-bar"></div><h3>${esc(label)}</h3><p class="muted">Fetching the latest workspace data…</p></div>`;
}

function greetingLine() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

function selectTab(tab) {
  activeTab = tab;
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    const on = btn.dataset.tab === tab;
    btn.classList.toggle("active", on);
    btn.classList.toggle("btn-voicely", on);
    btn.classList.toggle("btn-voicely--soft", on);
    if (on) {
      if (pageTitleEl) pageTitleEl.textContent = btn.dataset.title || btn.textContent.trim();
      if (pageSubEl) pageSubEl.textContent = btn.dataset.subtitle || "";
      if (breadcrumbsEl) breadcrumbsEl.textContent = `Voicely / ${currentOrgName} / ${btn.dataset.title || tab}`;
    }
  });
  document.getElementById("app-shell")?.classList.remove("sidebar-open");
  document.getElementById("sidebar")?.classList.remove("open");
  const backdrop = document.getElementById("sidebar-backdrop");
  if (backdrop) backdrop.hidden = true;
  showLoading(`Loading ${pageTitleEl?.textContent || tab}…`);
  render();
}

function initCommandPalette() {
  const navButtons = Array.from(document.querySelectorAll("[data-tab]")).map((b) => ({
    tab: b.dataset.tab,
    title: b.dataset.title || b.textContent.trim(),
    subtitle: b.dataset.subtitle || "",
  }));

  function renderCmdList(q = "") {
    if (!cmdList) return;
    const ql = q.toLowerCase().trim();
    const matches = navButtons.filter((n) => !ql || n.title.toLowerCase().includes(ql) || n.subtitle.toLowerCase().includes(ql));
    cmdList.innerHTML = matches.map((m) => `
      <button type="button" class="vk-cmd-item" data-cmd-tab="${esc(m.tab)}">
        <span><strong>${esc(m.title)}</strong> <span class="muted" style="font-size:12px">${esc(m.subtitle)}</span></span>
        <span class="tag tag-info">Go →</span>
      </button>`).join("") || `<p class="muted" style="padding:8px">No matching sections.</p>`;
    cmdList.querySelectorAll("[data-cmd-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (cmdOverlay) cmdOverlay.hidden = true;
        selectTab(btn.dataset.cmdTab);
      });
    });
  }

  function openCmd() {
    if (!cmdOverlay) return;
    cmdOverlay.hidden = false;
    renderCmdList("");
    if (cmdInput) { cmdInput.value = ""; cmdInput.focus(); }
  }

  document.getElementById("cmd-search-btn")?.addEventListener("click", openCmd);
  document.getElementById("cmd-close")?.addEventListener("click", () => { if (cmdOverlay) cmdOverlay.hidden = true; });
  cmdOverlay?.addEventListener("click", (e) => { if (e.target === cmdOverlay) cmdOverlay.hidden = true; });
  cmdInput?.addEventListener("input", () => renderCmdList(cmdInput.value));
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdOverlay?.hidden) openCmd(); else cmdOverlay.hidden = true;
    } else if (e.key === "Escape" && cmdOverlay && !cmdOverlay.hidden) {
      cmdOverlay.hidden = true;
    }
  });
}

function initChrome() {
  if (window.lucide?.createIcons) window.lucide.createIcons();
  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("voicely-theme", next); } catch (e) {}
  });
  document.getElementById("sidebar-toggle")?.addEventListener("click", () => {
    const shell = document.getElementById("app-shell");
    const sb = document.getElementById("sidebar");
    if (window.innerWidth <= 960) {
      const opening = !shell?.classList.contains("sidebar-open");
      shell?.classList.toggle("sidebar-open", opening);
      sb?.classList.toggle("open", opening);
      const bd = document.getElementById("sidebar-backdrop");
      if (bd) bd.hidden = !opening;
    } else {
      shell?.classList.toggle("sidebar-collapsed");
    }
  });
  const closeMobileSidebar = () => {
    document.getElementById("app-shell")?.classList.remove("sidebar-open");
    document.getElementById("sidebar")?.classList.remove("open");
    const bd = document.getElementById("sidebar-backdrop");
    if (bd) bd.hidden = true;
  };
  document.getElementById("sidebar-close")?.addEventListener("click", closeMobileSidebar);
  document.getElementById("sidebar-backdrop")?.addEventListener("click", closeMobileSidebar);
  document.getElementById("refresh-btn")?.addEventListener("click", () => { showLoading("Refreshing workspace…"); render(); });
  document.getElementById("logout-btn")?.addEventListener("click", async () => {
    try { await apiFetch("/api/auth/logout", { method: "POST" }); } catch (e) {}
    setToken("");
    localStorage.removeItem("voicely-refresh-token");
    window.location.href = "/login";
  });
  notifBtn?.addEventListener("click", () => {
    if (!notifPopover) return;
    notifPopover.hidden = !notifPopover.hidden;
    notifBtn.setAttribute("aria-expanded", String(!notifPopover.hidden));
  });
  initCommandPalette();
}

async function syncWorkspaceChrome(me) {
  currentOrgId = me.org_id || me.current_organization?.id || "";
  currentOrgName = me.current_organization?.name || me.org_name || "Workspace";
  if (statusEl) statusEl.textContent = me.email || "Signed in";
  if (rolePill) rolePill.textContent = `${currentOrgName} (${me.role || "member"})`;
  if (adminLinkBtn) adminLinkBtn.hidden = !me.is_superadmin;
  if (brandNameEl) brandNameEl.textContent = currentOrgName;
  if (breadcrumbsEl) breadcrumbsEl.textContent = `Voicely / ${currentOrgName} / ${pageTitleEl?.textContent || activeTab}`;

  if (switcherEl && !switcherEl.dataset.bound) {
    switcherEl.dataset.bound = "1";
    const preloadedOrgs = Array.isArray(me.platform_organizations) && me.platform_organizations.length
      ? me.platform_organizations
      : (Array.isArray(me.organizations) && me.organizations.length ? me.organizations : null);
    if (preloadedOrgs) {
      switcherEl.innerHTML = preloadedOrgs.map((o) => `<option value="${esc(o.id)}" ${o.id === currentOrgId ? "selected" : ""}>${esc(o.name)}</option>`).join("") || `<option value="${esc(currentOrgId)}">${esc(currentOrgName)}</option>`;
    } else {
      try {
        const { organizations = [] } = await apiFetch("/api/organizations");
        switcherEl.innerHTML = organizations.map((o) => `<option value="${esc(o.id)}" ${o.id === currentOrgId ? "selected" : ""}>${esc(o.name)}</option>`).join("") || `<option value="${esc(currentOrgId)}">${esc(currentOrgName)}</option>`;
      } catch (e) {}
    }
    switcherEl.addEventListener("change", async () => {
      try {
        const res = await apiFetch("/api/auth/switch-org", { method: "POST", body: JSON.stringify({ org_id: switcherEl.value }) });
        if (res.access_token) setToken(res.access_token);
        if (res.refresh_token) localStorage.setItem("voicely-refresh-token", res.refresh_token);
        selectedAgentId = null;
        render();
      } catch (err) {
        alert(err.message || "Failed to switch workspace");
      }
    });
  }
}

function updateNotifications(bill, agents, numbers, leads) {
  const alerts = [];
  if (Number(bill.wallet?.available_balance || 0) < Number(bill.wallet?.low_balance_threshold || 50)) {
    alerts.push({ label: "Low credit balance", tab: "billing", detail: `Available: ${bill.currency} ${bill.wallet?.available_balance}` });
  }
  if (!agents.length) alerts.push({ label: "Create your first AI Employee", tab: "agents", detail: "Start with 13 industry templates" });
  if (numbers.some((n) => !n.assigned_agent_id)) alerts.push({ label: "Unassigned phone numbers", tab: "numbers", detail: "Route numbers to an AI employee" });
  if (!leads.length) alerts.push({ label: "Import leads CSV", tab: "leads", detail: "Add prospects with consent tracking" });
  if (notifBadge) notifBadge.textContent = String(alerts.length);
  if (notifPopover) {
    notifPopover.innerHTML = `<strong style="display:block;margin-bottom:8px">Workspace Alerts (${alerts.length})</strong>${alerts.map((a) => `<button type="button" class="vk-cmd-item" data-notif-tab="${esc(a.tab)}"><span><strong>${esc(a.label)}</strong><div class="muted" style="font-size:11.5px">${esc(a.detail)}</div></span><span>→</span></button>`).join("") || `<p class="muted" style="font-size:12px">All workspace checks healthy.</p>`}`;
    notifPopover.querySelectorAll("[data-notif-tab]").forEach((b) => {
      b.addEventListener("click", () => { notifPopover.hidden = true; selectTab(b.dataset.notifTab); });
    });
  }
}

async function renderOverview(me, signal) {
  const [ov, bill, camps, agentsRes, numsRes, leadsRes, crmSum] = await Promise.all([
    apiFetch("/api/v2/analytics/overview", { signal }),
    apiFetch("/api/v2/billing/summary", { signal }),
    apiFetch("/api/v2/campaigns", { signal }),
    apiFetch("/api/v2/agents", { signal }).catch(() => ({ agents: [] })),
    apiFetch("/api/v2/telephony/numbers", { signal }).catch(() => ({ numbers: [] })),
    apiFetch("/api/v2/leads", { signal }).catch(() => ({ leads: [] })),
    apiFetch("/api/v2/crm/summary", { signal }).catch(() => ({})),
  ]);
  const campList = camps.campaigns || [];
  const agents = agentsRes.agents || [];
  const numbers = numsRes.numbers || [];
  const leads = leadsRes.leads || [];
  updateNotifications(bill, agents, numbers, leads);

  const stepsDone = [
    Boolean(me.org_id),
    agents.length > 0,
    agents.some((a) => a.tts_voice_id),
    numbers.length > 0,
    numbers.some((n) => n.assigned_agent_id),
    ov.total_calls > 0,
    leads.length > 0,
    campList.length > 0,
  ];
  const wizardSteps = [
    ["1. Workspace Active", true, "settings"],
    ["2. Pick Industry & Describe Job", agents.length > 0, "agents"],
    ["3. Generate AI Employee", agents.length > 0, "agents"],
    ["4. Select Voice & Language", agents.some((a) => a.tts_voice_id), "voice_studio"],
    ["5. Buy a Phone Number", numbers.length > 0, "numbers"],
    ["6. Assign Number to AI Employee", numbers.some((n) => n.assigned_agent_id), "numbers"],
    ["7. Place Confirmed / Browser Test Call", ov.total_calls > 0, "agents"],
    ["8. Import Leads CSV", leads.length > 0, "leads"],
    ["9. Create First Campaign", campList.length > 0, "campaigns"],
  ];
  const completedCount = wizardSteps.filter((w) => w[1]).length;
  const firstAgent = agents[0] || null;
  const bal = Number(bill.wallet?.available_balance ?? bill.wallet?.balance_inr ?? 0);

  contentEl.innerHTML = `
    <div class="card" style="background:linear-gradient(135deg,#F8FAFF 0%,#F5F3FF 100%);border:1px solid #DDD6FE">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:14px">
        <div style="max-width:620px">
          <span class="section-label">Workspace Launch</span>
          <h2 style="margin:4px 0 6px">${ov.total_calls > 0 ? "Your AI calling workspace is live." : "Launch your AI calling team in 3 steps."}</h2>
          <p class="muted" style="margin:0 0 12px">${greetingLine()} · ${ov.total_leads} lead${ov.total_leads === 1 ? "" : "s"} · ${ov.total_calls} call${ov.total_calls === 1 ? "" : "s"} handled · Balance: <strong>${esc(bill.currency || "INR")} ${bal.toFixed(2)}</strong></p>
          <div style="display:flex;flex-wrap:wrap;gap:8px">
            <span class="tag ${agents.length ? "tag-ok" : "tag-muted"}">${agents.length ? "✓" : "1"} Create AI Employee</span>
            <span class="tag ${bal > 0 ? "tag-ok" : "tag-muted"}">${bal > 0 ? "✓" : "2"} Add credits</span>
            <span class="tag ${numbers.length ? "tag-ok" : "tag-muted"}">${numbers.length ? "✓" : "3"} Get your number</span>
            <span class="tag ${ov.total_calls > 0 ? "tag-ok" : "tag-muted"}">${ov.total_calls > 0 ? "✓" : "4"} Start calling</span>
          </div>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button type="button" class="btn btn-primary btn-voicely" id="hero-add-credits-btn">Add credits →</button>
          <button type="button" class="btn btn-secondary" id="hero-buy-number-btn">Buy a number</button>
        </div>
      </div>
    </div>

    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Calls</span><strong class="metric-value">${esc(crmSum.calls_made ?? ov.total_calls)}</strong><span class="metric-meta">${esc(crmSum.successful_calls ?? 0)} ok · ${esc(crmSum.failed_calls ?? 0)} failed · ${esc(ov.total_minutes)}m</span></div>
      <div class="metric-cell"><span class="section-label">Contacts &amp; Leads</span><strong class="metric-value">${esc(crmSum.total_contacts ?? 0)} / ${esc(crmSum.total_leads ?? ov.total_leads)}</strong><span class="metric-meta">${esc(crmSum.new_leads ?? 0)} new · ${esc(crmSum.open_follow_ups ?? 0)} follow-ups</span></div>
      <div class="metric-cell"><span class="section-label">AI Employees</span><strong class="metric-value">${agents.length}</strong><span class="metric-meta">${numbers.length} numbers · ${esc(crmSum.active_campaigns ?? 0)} active campaigns</span></div>
      <div class="metric-cell"><span class="section-label">Campaigns</span><strong class="metric-value">${campList.length}</strong><span class="metric-meta">${campList.filter((c) => c.status === "running").length} active</span></div>
    </div>

    <div class="card">
      <h3 style="margin:0 0 12px">Quick Actions</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">
        <button type="button" class="card" data-wiz-tab="agents" style="padding:14px;margin:0;text-align:left;cursor:pointer">
          <strong>${firstAgent ? `Open ${esc(firstAgent.name)}` : "Create AI Employee"}</strong>
          <div class="muted" style="font-size:12px;margin-top:4px">The call script, voice, and what it knows.</div>
        </button>
        <button type="button" class="card" data-wiz-tab="agents" style="padding:14px;margin:0;text-align:left;cursor:pointer">
          <strong>All employees (${agents.length})</strong>
          <div class="muted" style="font-size:12px;margin-top:4px">Everyone on your team, in one place.</div>
        </button>
        <button type="button" class="card" data-wiz-tab="billing" style="padding:14px;margin:0;text-align:left;cursor:pointer">
          <strong>Add credits</strong>
          <div class="muted" style="font-size:12px;margin-top:4px">Calls are paid by the minute.</div>
        </button>
        <button type="button" class="card" data-wiz-tab="numbers" style="padding:14px;margin:0;text-align:left;cursor:pointer">
          <strong>Get your number</strong>
          <div class="muted" style="font-size:12px;margin-top:4px">Buy a ₹549/mo number for inbound &amp; outbound calls.</div>
        </button>
        <button type="button" class="card" data-wiz-tab="voice_studio" style="padding:14px;margin:0;text-align:left;cursor:pointer">
          <strong>Voice Studio &amp; Cloning</strong>
          <div class="muted" style="font-size:12px;margin-top:4px">Telugu, Hindi, English voices or clone your own.</div>
        </button>
        <button type="button" class="card" data-wiz-tab="leads" style="padding:14px;margin:0;text-align:left;cursor:pointer">
          <strong>Leads &amp; Results (${leads.length})</strong>
          <div class="muted" style="font-size:12px;margin-top:4px">Import contacts, track outcomes, and follow up.</div>
        </button>
      </div>
    </div>

    <div class="card">
      <div class="card-header-row" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:12px">
        <div><span class="section-label">Launch Checklist</span><h3 style="margin:2px 0 0">Setup Progress (${completedCount}/9 complete)</h3></div>
        <button type="button" class="btn btn-primary btn-sm btn-voicely" id="wizard-go-next">${agents.length ? "Open AI Employees →" : "Hire AI Employee →"}</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">
        ${wizardSteps.map(([label, done, targetTab]) => `
          <button type="button" class="card" data-wiz-tab="${esc(targetTab)}" style="padding:10px 12px;margin:0;text-align:left;cursor:pointer;border-left:4px solid ${done ? "#10b981" : "#6366f1"}">
            <strong style="font-size:12.5px">${done ? "✓ " : ""}${esc(label)}</strong>
          </button>`).join("")}
      </div>
    </div>`;

  document.getElementById("hero-add-credits-btn")?.addEventListener("click", () => selectTab("billing"));
  document.getElementById("hero-buy-number-btn")?.addEventListener("click", () => selectTab("numbers"));
  document.getElementById("wizard-go-next")?.addEventListener("click", () => selectTab("agents"));
  contentEl.querySelectorAll("[data-wiz-tab]").forEach((b) => {
    b.addEventListener("click", () => selectTab(b.dataset.wizTab));
  });
}

async function renderAgents() {
  const [{ agents = [] }, templatesRes, catalogRes] = await Promise.all([
    apiFetch("/api/v2/agents"),
    apiFetch("/api/v2/agents/templates").catch(() => ({ templates: [] })),
    apiFetch("/api/assistants/settings/catalog").catch(() => ({})),
  ]);
  const templates = templatesRes.templates || [];
  const allVoiceGroups = [
    ...(catalogRes.voices?.recommended || []),
    ...(catalogRes.voices?.sarvam || []),
    ...(catalogRes.voices?.google || []),
    ...(catalogRes.voices?.cartesia || []),
    ...(catalogRes.voices?.elevenlabs || []),
  ];
  const seenVoices = new Set();
  const voiceOptions = [];
  for (const v of allVoiceGroups) {
    const prov = v.provider || "sarvam";
    const key = `${prov}|${v.id}`;
    if (!v.id || seenVoices.has(key)) continue;
    seenVoices.add(key);
    voiceOptions.push(v);
  }
  const liveCount = agents.filter((a) => a.is_active).length;
  const draftCount = agents.length - liveCount;
  const defaultVoiceByLang = { "te-IN": "sarvam|kavya", "hi-IN": "sarvam|priya", "en-IN": "sarvam|ritu", "ta-IN": "sarvam|shruti", "kn-IN": "sarvam|suhani" };

  contentEl.innerHTML = `
    <div id="ai-studio-mount"></div>
    <div class="card" style="margin-bottom:18px">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:12px">
        <div>
          <h3 style="margin:0">AI employees</h3>
          <div class="muted" style="font-size:12.5px">One employee per job. Give it a number to go live.</div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input class="input input-sm" id="ag-search-input" placeholder="Search name or role…" style="width:180px" />
          <button type="button" class="btn btn-primary btn-voicely btn-sm" id="ag-scroll-hire">+ New employee</button>
        </div>
      </div>
      <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap">
        <button type="button" class="vp-chip active" data-ag-filter="all">All ${agents.length}</button>
        <button type="button" class="vp-chip" data-ag-filter="live">Live ${liveCount}</button>
        <button type="button" class="vp-chip" data-ag-filter="draft">Draft ${draftCount}</button>
      </div>
      <div id="ag-cards-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
        ${agents.map((a) => {
          const initials = esc((a.name || "A").slice(0, 1).toUpperCase());
          const st = a.is_active ? "live" : "draft";
          return `
          <div class="card" data-ag-card="${st}" data-ag-name="${esc((a.name || "") + " " + (a.purpose || "")).toLowerCase()}" style="margin:0;padding:16px">
            <div style="display:flex;justify-content:space-between;align-items:start;gap:8px">
              <div style="display:flex;gap:10px;align-items:center">
                <div style="width:38px;height:38px;border-radius:10px;background:#EDE9FE;color:#5B21B6;font-weight:700;display:flex;align-items:center;justify-content:center">${initials}</div>
                <div>
                  <strong style="font-size:15px">${esc(a.name || a.id)}</strong>
                  <div class="muted" style="font-size:12px">${esc((a.languages || ["te-IN"]).join(", "))} · ${esc(a.tts_voice_id || "kavya")}</div>
                </div>
              </div>
              <span class="tag ${a.is_active ? "tag-ok" : "tag-muted"}">${a.is_active ? "Live" : "Draft"}</span>
            </div>
            <p class="muted" style="font-size:12.5px;margin:10px 0">${esc((a.purpose || a.description || "AI Voice Employee").slice(0, 110))}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
              <button type="button" class="btn btn-secondary btn-sm" data-demo-agent="${esc(a.id)}">Test call</button>
              <button type="button" class="btn btn-primary btn-voicely btn-sm" data-open-agent="${esc(a.id)}">Open →</button>
            </div>
          </div>`;
        }).join("")}
        <button type="button" id="ag-dashed-hire" style="border:2px dashed #C4B5FD;border-radius:14px;background:#FAF5FF;padding:22px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:150px">
          <span style="width:36px;height:36px;border-radius:999px;background:#5B4BFF;color:#fff;font-size:20px;display:inline-flex;align-items:center;justify-content:center">+</span>
          <strong>Hire a new employee</strong>
          <span class="muted" style="font-size:12px">Describe a job in one sentence — ready in seconds</span>
        </button>
      </div>
    </div>

    <div id="hire-employee-box" style="background:linear-gradient(135deg,#1E1B4B 0%,#312E81 55%,#1E1B4B 100%);color:#fff;border-radius:16px;padding:22px;margin-bottom:18px;box-shadow:0 12px 32px rgba(30,27,75,.22)">
      <form id="create-agent-form">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:12px">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
            <h3 style="margin:0;color:#fff;font-size:18px">What should your AI employee do?</h3>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:#E0E7FF">in
              <select name="language" id="builder-lang-select" style="background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.25);border-radius:8px;padding:4px 8px">
                <option value="te-IN" style="color:#111" selected>Telugu</option>
                <option value="hi-IN" style="color:#111">Hindi</option>
                <option value="en-IN" style="color:#111">English</option>
                <option value="ta-IN" style="color:#111">Tamil</option>
                <option value="kn-IN" style="color:#111">Kannada</option>
              </select>
            </label>
            <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;color:#C7D2FE">
              <input type="checkbox" name="natural_spoken" checked /> Natural spoken
            </label>
          </div>
          <span class="tag" style="background:rgba(255,255,255,.14);color:#E0E7FF">Easy Builder</span>
        </div>

        <textarea class="input" name="description" rows="3" minlength="10" maxlength="8000" required
          placeholder="Call my old customer list and ask if they are still interested in booking a demo or visit..."
          style="background:rgba(15,23,42,.45);color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:12px;padding:12px;font-size:14px;width:100%"></textarea>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:12px 0">
          ${[["instant","Instant","Calls new leads in seconds"],["bulk","Bulk","Works through a list"],["inbound","Inbound","Answers your incoming calls"]].map(([m, title, sub], i) => `
            <label style="display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:10px;border:1px solid ${i === 1 ? "#818CF8" : "rgba(255,255,255,.16)"};background:${i === 1 ? "rgba(91,75,255,.32)" : "rgba(255,255,255,.06)"};cursor:pointer" data-mode-card="${m}">
              <input type="radio" name="call_mode" value="${m}" ${i === 1 ? "checked" : ""} style="margin-top:3px" />
              <div><strong style="display:block;font-size:13px;color:#fff">${title}</strong><span style="font-size:11.5px;color:#C7D2FE">${sub}</span></div>
            </label>`).join("")}
        </div>

        <details style="margin:8px 0 12px;background:rgba(255,255,255,.06);border-radius:10px;padding:8px 12px">
          <summary style="cursor:pointer;font-size:12.5px;color:#E0E7FF">Optional: Customize name, voice &amp; questions</summary>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-top:10px">
            <label class="field"><span style="color:#E0E7FF">Business Name</span><input class="input" name="business_name" value="${esc(currentOrgName || "My Business")}" /></label>
            <label class="field"><span style="color:#E0E7FF">Employee Name</span><input class="input" name="agent_name" placeholder="Auto-generated (e.g. Kavya)" /></label>
            <label class="field"><span style="color:#E0E7FF">Voice</span>
              <select class="input" name="voice" id="builder-voice-select">
                ${voiceOptions.map((v) => `<option value="${esc(v.provider)}|${esc(v.id)}">${esc(v.name)} (${esc(v.gender || "neutral")})</option>`).join("") || `<option value="sarvam|kavya">Kavya (female)</option>`}
              </select>
            </label>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-top:8px">
            <label class="field"><span style="color:#E0E7FF">Greeting</span><input class="input" name="greeting" placeholder="Optional custom greeting…" /></label>
            <label class="field"><span style="color:#E0E7FF">Key Questions (one per line)</span><textarea class="input" name="qualification_questions" rows="2" placeholder="Optional questions…"></textarea></label>
          </div>
        </details>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
          <div style="display:flex;gap:8px;align-items:center">
            <button type="button" class="btn btn-secondary btn-sm" id="preview-voice-btn">▶ Preview Voice</button>
            <span id="create-agent-status" style="font-size:12.5px;color:#E0E7FF" role="status"></span>
          </div>
          <button class="btn btn-primary" type="submit" style="background:#fff;color:#1E1B4B;font-weight:700">Continue →</button>
        </div>
      </form>
    </div>

    <div class="card">
      <h3 style="margin:0 0 10px">Templates</h3>
      <div class="vk-template-grid">
        ${templates.map((t) => `
          <button type="button" class="card" data-tpl-id="${esc(t.id)}" style="margin:0;text-align:left;cursor:pointer">
            <strong style="font-size:13.5px">${esc(t.name)}</strong>
            <span class="muted" style="display:block;font-size:12px;margin-top:4px">${esc(t.purpose.slice(0, 85))}…</span>
          </button>`).join("")}
      </div>
    </div>`;

  const studioMount = document.getElementById("ai-studio-mount");
  if (studioMount) {
    renderAiAgentStudio(studioMount, {
      currentOrgName: currentOrgName || "My Business",
      onTestAgent: (agent) => openInDashboardCallModal(agent),
      onPublished: () => {
        setTimeout(() => renderAgents(), 1200);
      },
    });
  }

  document.getElementById("ag-scroll-hire")?.addEventListener("click", () => {
    document.getElementById("ai-studio-mount")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("vs-biz-desc")?.focus();
  });
  document.getElementById("ag-dashed-hire")?.addEventListener("click", () => {
    document.getElementById("ai-studio-mount")?.scrollIntoView({ behavior: "smooth" });
    document.getElementById("vs-biz-desc")?.focus();
  });

  contentEl.querySelectorAll("[data-ag-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const f = btn.dataset.agFilter;
      contentEl.querySelectorAll("[data-ag-filter]").forEach((b) => b.classList.toggle("active", b === btn));
      contentEl.querySelectorAll("[data-ag-card]").forEach((c) => {
        c.style.display = f === "all" || c.dataset.agCard === f ? "" : "none";
      });
    });
  });
  document.getElementById("ag-search-input")?.addEventListener("input", (e) => {
    const q = e.target.value.toLowerCase().trim();
    contentEl.querySelectorAll("[data-ag-card]").forEach((c) => {
      c.style.display = !q || (c.dataset.agName || "").includes(q) ? "" : "none";
    });
  });

  document.getElementById("builder-lang-select")?.addEventListener("change", (e) => {
    const targetVoice = defaultVoiceByLang[e.target.value] || "sarvam|kavya";
    const voiceEl = document.getElementById("builder-voice-select");
    if (voiceEl && [...voiceEl.options].some((o) => o.value === targetVoice)) voiceEl.value = targetVoice;
  });

  contentEl.querySelectorAll("[data-tpl-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = templates.find((x) => x.id === btn.dataset.tplId);
      if (!t) return;
      const descEl = contentEl.querySelector("#create-agent-form textarea[name=description]");
      const nameEl = contentEl.querySelector("#create-agent-form input[name=agent_name]");
      const qEl = contentEl.querySelector("#create-agent-form textarea[name=qualification_questions]");
      const langEl = document.getElementById("builder-lang-select");
      const voiceEl = document.getElementById("builder-voice-select");
      if (descEl) { descEl.value = t.description; descEl.focus(); }
      if (nameEl && !nameEl.value.trim()) nameEl.value = `${t.name.split(" ")[0]} AI`;
      if (qEl) qEl.value = (t.qualification_questions || []).join("\n");
      if (langEl && [...langEl.options].some((o) => o.value === t.language)) langEl.value = t.language;
      const targetVoice = `${t.tts_provider}|${t.tts_voice_id}`;
      if (voiceEl && [...voiceEl.options].some((o) => o.value === targetVoice)) voiceEl.value = targetVoice;
      document.getElementById("hire-employee-box")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.getElementById("preview-voice-btn")?.addEventListener("click", async () => {
    const sel = document.getElementById("builder-voice-select");
    const val = sel?.value || "sarvam|kavya";
    const [provider, voice_id] = val.split("|");
    const voiceLabel = sel?.options?.[sel.selectedIndex]?.textContent || voice_id;
    const lang = document.getElementById("builder-lang-select")?.value || "te-IN";
    const box = document.getElementById("create-agent-status");
    if (box) box.textContent = `Testing voice sample for ${voiceLabel}…`;
    const res = await apiFetch("/api/v2/agents/voices/preview", {
      method: "POST",
      body: JSON.stringify({ provider, voice_id, language: lang }),
    });
    if (res.supported && res.audio_base64) {
      if (lastPreviewAudio) lastPreviewAudio.pause();
      lastPreviewAudio = new Audio(`data:${res.mime_type || "audio/wav"};base64,${res.audio_base64}`);
      lastPreviewAudio.play().catch(() => {});
      if (box) box.textContent = `Playing voice sample (${voiceLabel}).`;
    } else {
      if (box) box.textContent = res.limitation || "Using browser speech preview.";
      if (window.speechSynthesis && res.fallback_text) {
        const u = new SpeechSynthesisUtterance(res.fallback_text);
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      }
    }
  });

  document.getElementById("create-agent-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const status = document.getElementById("create-agent-status");
    const submitBtn = form.querySelector("button[type=submit]");
    const lang = String(fd.get("language") || "te-IN");
    const voiceParts = String(fd.get("voice") || defaultVoiceByLang[lang] || "sarvam|kavya").split("|");
    const qList = String(fd.get("qualification_questions") || "")
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean);
    const autoName = String(fd.get("agent_name") || "").trim() || (lang === "te-IN" ? "Kavya AI" : lang === "hi-IN" ? "Priya AI" : "Ritu AI");
    const bizName = String(fd.get("business_name") || "").trim() || currentOrgName || "My Business";
    if (status) status.textContent = "Building your AI employee…";
    if (submitBtn) submitBtn.disabled = true;
    try {
      const created = await apiFetch("/api/agents/create-from-description", {
        method: "POST",
        timeoutMs: 60000,
        body: JSON.stringify({
          description: fd.get("description"),
          use_cases: ["lead qualification", "appointment booking", "CRM summary"],
          language: lang,
          tts_provider: voiceParts[0],
          tts_voice_id: voiceParts[1],
          business_name: bizName,
          agent_name: autoName,
          greeting: fd.get("greeting") || null,
          qualification_questions: qList,
          escalation_rule: null,
        }),
      });
      const newAgent = created?.data?.agent || created?.agent || {};
      selectedAgentId = newAgent.id || null;
      if (selectedAgentId) {
        agentWorkspaceTab = "test";
        await renderAgentWorkspace();
        return;
      }
      if (status) status.textContent = "Agent created.";
      await renderAgents();
    } catch (err) {
      if (status) status.textContent = `Error: ${err.message}`;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  contentEl.querySelectorAll("[data-demo-agent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = agents.find((x) => String(x.id) === String(btn.dataset.demoAgent));
      if (target) openInDashboardCallModal(target);
    });
  });

  contentEl.querySelectorAll("[data-open-agent]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedAgentId = btn.dataset.openAgent;
      agentWorkspaceTab = "overview";
      renderAgentWorkspace();
    });
  });
}

async function renderAgentWorkspace() {
  if (!selectedAgentId) return renderAgents();
  const [cfgRes, statsRes, verRes, numsRes] = await Promise.allSettled([
    apiFetch(`/api/agents/${encodeURIComponent(selectedAgentId)}`),
    apiFetch(`/api/agents/${encodeURIComponent(selectedAgentId)}/stats`),
    apiFetch(`/api/agents/${encodeURIComponent(selectedAgentId)}/versions`),
    apiFetch("/api/v2/telephony/numbers"),
  ]);
  if (cfgRes.status === "rejected") throw cfgRes.reason;
  const config = cfgRes.value.data || cfgRes.value;
  const agent = config.agent || {};
  const flow = config.conversational_flow || {};
  const stats = statsRes.status === "fulfilled" ? (statsRes.value.data || statsRes.value) : {};
  const versions = verRes.status === "fulfilled" ? (verRes.value.data || verRes.value || []) : [];
  const numbers = numsRes.status === "fulfilled" ? (numsRes.value.numbers || []) : [];
  const assignedNum = numbers.find((n) => String(n.assigned_agent_id || "") === String(selectedAgentId));
  const lifecycle = agent.metadata?.lifecycle_state || (agent.is_active ? "published" : "draft");
  const guardrails = agent.metadata?.safety_guardrails || {};

  const tabs = [
    ["overview", "Overview"],
    ["script", "Call Script"],
    ["training", "Training"],
    ["actions", "Actions"],
    ["outcomes", "Outcomes"],
    ["voice", "Voice"],
    ["safety", "Guardrails & Hours"],
    ["versions", "Versions"],
    ["test", "Test / Rehearse"],
  ];

  contentEl.innerHTML = `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <button type="button" class="btn btn-secondary btn-sm" id="agent-workspace-back">← AI Employees</button>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <span class="tag ${agent.is_active ? "tag-ok" : "tag-muted"}">${esc(lifecycle)}</span>
          <button type="button" class="btn btn-primary btn-sm btn-voicely" id="agent-publish-btn">${agent.is_active ? "Pause Agent" : "Publish Agent"}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="agent-archive-btn">Archive</button>
        </div>
      </div>
      <div style="margin-top:12px">
        <span class="section-label">AI Employee Workspace</span>
        <h2 style="margin:2px 0">${esc(agent.name || "Voice Agent")}</h2>
        <p class="muted">${esc(agent.description || agent.purpose || "")} · <strong>Number:</strong> ${esc(assignedNum?.e164_number || "Unassigned")}</p>
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:14px">
        ${tabs.map(([k, lbl]) => `<button type="button" class="btn btn-sm ${agentWorkspaceTab === k ? "btn-primary btn-voicely btn-voicely--soft" : "btn-secondary"}" data-agent-tab="${k}">${lbl}</button>`).join("")}
      </div>
    </div>
    <div id="agent-workspace-content"></div>`;

  document.getElementById("agent-workspace-back")?.addEventListener("click", () => { selectedAgentId = null; renderAgents(); });
  document.getElementById("agent-publish-btn")?.addEventListener("click", async () => {
    await apiFetch(`/api/v2/agents/${encodeURIComponent(selectedAgentId)}/lifecycle`, {
      method: "PATCH",
      body: JSON.stringify({ lifecycle_state: agent.is_active ? "draft" : "published", is_active: !agent.is_active }),
    });
    renderAgentWorkspace();
  });
  document.getElementById("agent-archive-btn")?.addEventListener("click", async () => {
    await apiFetch(`/api/v2/agents/${encodeURIComponent(selectedAgentId)}/lifecycle`, {
      method: "PATCH",
      body: JSON.stringify({ lifecycle_state: "archived", is_active: false }),
    });
    renderAgentWorkspace();
  });
  contentEl.querySelectorAll("[data-agent-tab]").forEach((b) => {
    b.addEventListener("click", () => { agentWorkspaceTab = b.dataset.agentTab; renderAgentWorkspace(); });
  });

  const panel = document.getElementById("agent-workspace-content");
  if (!panel) return;
  if (agentWorkspaceTab === "overview") {
    panel.innerHTML = `
      <div class="metric-strip card">
        <div class="metric-cell"><span class="section-label">Calls</span><strong class="metric-value">${esc(stats.calls ?? stats.total_calls ?? 0)}</strong></div>
        <div class="metric-cell"><span class="section-label">Leads</span><strong class="metric-value">${esc(stats.leads ?? stats.qualified_leads ?? 0)}</strong></div>
        <div class="metric-cell"><span class="section-label">Avg Duration</span><strong class="metric-value">${esc(stats.avg_duration_seconds ?? 0)}s</strong></div>
        <div class="metric-cell"><span class="section-label">Versions</span><strong class="metric-value">${versions.length}</strong></div>
      </div>
      <div class="card"><h3>System Prompt &amp; Objectives</h3><p class="muted" style="white-space:pre-wrap">${esc(config.merged_system_prompt || agent.system_prompt || "—")}</p></div>`;
  } else if (agentWorkspaceTab === "script") {
    const sections = flow.sections || [];
    panel.innerHTML = `<div class="card"><h3>Greeting &amp; Script</h3><p class="muted">${esc(agent.welcome_message || "Default greeting")}</p>${sections.map((s, i) => `<div class="card" style="padding:12px;margin-top:10px"><span class="section-label">Step ${i + 1}</span><h4>${esc(s.title)}</h4><p class="muted">${esc(s.content)}</p></div>`).join("") || `<p class="muted">No structured flow steps saved yet.</p>`}</div>`;
  } else if (agentWorkspaceTab === "training") {
    panel.innerHTML = `<div class="card"><h3>Agent Training &amp; Grounding</h3><p class="muted">Upload PDFs, DOCX, TXT, CSV or URLs in the <strong>Knowledge</strong> tab and link documents to this agent ID: <code>${esc(agent.id || selectedAgentId)}</code>.</p><button type="button" class="btn btn-secondary btn-sm" id="open-kb-tab">Open Knowledge Base →</button></div>`;
    document.getElementById("open-kb-tab")?.addEventListener("click", () => selectTab("knowledge"));
  } else if (agentWorkspaceTab === "actions") {
    const call = config.call_configuration || {};
    panel.innerHTML = `<div class="card"><h3>Call Actions</h3><p class="muted">Transfer routing: <strong>${call.transfer_routing?.enabled ? "Enabled" : "Disabled"}</strong> · Max Duration: <strong>${esc(agent.max_call_duration_seconds || 1800)}s</strong></p></div>`;
  } else if (agentWorkspaceTab === "outcomes") {
    const post = config.post_call_action || {};
    panel.innerHTML = `<div class="card"><h3>Post-Call Outcomes</h3><p class="muted">Delivery: <strong>${esc(post.delivery_method || "webhook")}</strong> · Summary: ${post.include_summary ? "Yes" : "No"} · Transcript: ${post.include_full_transcript ? "Yes" : "No"}</p></div>`;
  } else if (agentWorkspaceTab === "voice") {
    const curLang = (Array.isArray(agent.languages) && agent.languages[0]) || "te-IN";
    const curAlso = new Set(Array.isArray(agent.languages) ? agent.languages : [curLang]);
    const curVoice = agent.tts_voice_id || "kavya";
    const curAmbient = agent.metadata?.ambient_sound || "call_centre";
    const curVol = agent.metadata?.ambient_volume ?? 15;
    panel.innerHTML = `
      <div class="vp-grid">
        <div class="card">
          <h3 style="margin-top:0">Language &amp; Ambient</h3>
          <label class="field"><span>Primary language</span>
            <select class="input" id="ag-v-lang">
              <optgroup label="Primary Languages">
                <option value="te-IN" ${curLang === "te-IN" ? "selected" : ""}>Telugu</option>
                <option value="hi-IN" ${curLang === "hi-IN" ? "selected" : ""}>Hindi</option>
                <option value="en-IN" ${curLang === "en-IN" ? "selected" : ""}>English</option>
              </optgroup>
              <optgroup label="Other Languages">
                <option value="ta-IN" ${curLang === "ta-IN" ? "selected" : ""}>Tamil</option>
                <option value="kn-IN" ${curLang === "kn-IN" ? "selected" : ""}>Kannada</option>
                <option value="ml-IN" ${curLang === "ml-IN" ? "selected" : ""}>Malayalam</option>
                <option value="mr-IN" ${curLang === "mr-IN" ? "selected" : ""}>Marathi</option>
              </optgroup>
            </select>
          </label>
          <div style="margin:10px 0">
            <div class="muted" style="font-size:12px;margin-bottom:6px">Also speaks</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px" id="ag-v-also">
              ${[["te-IN","Telugu"],["hi-IN","Hindi"],["en-IN","English"],["ta-IN","Tamil"],["kn-IN","Kannada"],["ml-IN","Malayalam"],["mr-IN","Marathi"]].map(([code, lbl]) =>
                `<button type="button" class="vp-chip ${curAlso.has(code) ? "active" : ""}" data-also-code="${code}">${lbl}</button>`
              ).join("")}
            </div>
          </div>
          <div style="margin-top:14px">
            <div class="muted" style="font-size:12px;margin-bottom:6px">Ambient sound</div>
            ${[["office","Office","Phone, typing, quiet paperwork"],["call_centre","Call centre","Busy floor, murmur of agents"],["cafe","Restaurant / café","Chatter, clinking plates"],["quiet","Quiet room","Calm room tone, no chatter"],["retail","Retail store","Store floor, distant voices"]].map(([id, title, sub]) =>
              `<div class="vp-ambient-item ${curAmbient === id ? "active" : ""}" data-amb="${id}"><div><strong>${title}</strong><div class="muted" style="font-size:11.5px">${sub}</div></div><span>${curAmbient === id ? "✓" : ""}</span></div>`
            ).join("")}
            <label class="field" style="margin-top:8px"><span>Volume (<span id="ag-v-vol-lbl">${curVol}%</span>)</span>
              <input type="range" id="ag-v-vol" min="0" max="50" value="${curVol}" />
            </label>
          </div>
          <button type="button" class="btn btn-primary btn-voicely" id="ag-v-save" style="width:100%;margin-top:10px">Save Voice Settings</button>
          <div id="ag-v-msg" class="muted" style="font-size:12px;margin-top:6px"></div>
        </div>
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
            <h3 style="margin:0">Select Voice</h3>
            <span class="tag tag-info">Selected: <strong id="ag-v-selected-lbl">${esc(curVoice)}</strong></span>
          </div>
          <p class="muted" style="font-size:12.5px;margin:4px 0 10px">Organized by language &amp; quality. Open <strong>Voice Studio &amp; Cloning</strong> to clone your own voice.</p>
          <audio id="ag-v-audio" controls hidden style="width:100%;margin-bottom:10px"></audio>
          <div id="ag-v-catalog" class="muted">Loading voices…</div>
        </div>
      </div>`;

    let chosenVoice = curVoice;
    let chosenProv = agent.tts_provider || "sarvam";
    let chosenAmbient = curAmbient;

    panel.querySelectorAll("#ag-v-also [data-also-code]").forEach((ch) => {
      ch.addEventListener("click", () => ch.classList.toggle("active"));
    });
    panel.querySelectorAll("[data-amb]").forEach((el) => {
      el.addEventListener("click", () => {
        chosenAmbient = el.dataset.amb;
        panel.querySelectorAll("[data-amb]").forEach((x) => x.classList.toggle("active", x === el));
      });
    });
    document.getElementById("ag-v-vol")?.addEventListener("input", (e) => {
      const lbl = document.getElementById("ag-v-vol-lbl");
      if (lbl) lbl.textContent = `${e.target.value}%`;
    });

    const loadAgentVoices = async () => {
      const lang = document.getElementById("ag-v-lang")?.value || "te-IN";
      const out = await apiFetch(`/api/v2/voice-studio/voices?language=${encodeURIComponent(lang)}`).catch(() => ({ voices: [] }));
      const list = out.voices || [];
      const prem = list.filter((v) => v.tier === "premium");
      const std = list.filter((v) => v.tier !== "premium");
      const renderCol = (items, title, badge) => `
        <div class="vp-col">
          <div class="vp-col-head"><strong>${title} (${items.length})</strong><span class="tag tag-muted">${badge}</span></div>
          ${items.slice(0, 10).map((v) => {
            const vid = v.voice_id || v.id;
            const prov = v.provider || "sarvam";
            const isSel = String(chosenVoice) === String(vid);
            return `<div class="vp-voice-card ${isSel ? "selected" : ""}" data-pick-vid="${esc(vid)}" data-pick-prov="${esc(prov)}">
              <button type="button" class="vp-play-btn" data-play-vid="${esc(vid)}" data-play-prov="${esc(prov)}" title="Preview">▶</button>
              <div style="flex:1;min-width:0">
                <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                  <strong>${esc(v.name || vid)}</strong>
                  ${v.gender ? `<span class="tag tag-muted">${esc(v.gender)}</span>` : ""}
                  ${v.badge ? `<span class="vp-badge">${esc(v.badge)}</span>` : ""}
                </div>
                <div class="muted" style="font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(v.description || "")}</div>
              </div>
            </div>`;
          }).join("") || `<p class="muted" style="font-size:12px">No voices in this tier for this language.</p>`}
        </div>`;
      const cat = document.getElementById("ag-v-catalog");
      if (cat) cat.innerHTML = `<div class="vp-cols">${renderCol(prem, "Premium voices", "Most lifelike")}${renderCol(std, "Standard voices", "Everyday")}</div>`;
      cat?.querySelectorAll("[data-pick-vid]").forEach((card) => {
        card.addEventListener("click", (e) => {
          if (e.target.closest("[data-play-vid]")) return;
          chosenVoice = card.dataset.pickVid;
          chosenProv = card.dataset.pickProv;
          cat.querySelectorAll("[data-pick-vid]").forEach((c) => c.classList.toggle("selected", c === card));
          const lbl = document.getElementById("ag-v-selected-lbl");
          if (lbl) lbl.textContent = chosenVoice;
        });
      });
      cat?.querySelectorAll("[data-play-vid]").forEach((btn) => {
        btn.addEventListener("click", async (e) => {
          e.stopPropagation();
          const res = await apiFetch("/api/v2/voice-studio/preview", {
            method: "POST",
            body: JSON.stringify({ provider: btn.dataset.playProv, voice: btn.dataset.playVid, text: lang === "te-IN" ? "నమస్కారం! Voicely AI కి స్వాగతం." : lang === "hi-IN" ? "नमस्ते! Voicely AI में आपका स्वागत है।" : "Hello! Welcome to Voicely AI.", language: lang }),
          });
          if (res.audio_base64) {
            const a = document.getElementById("ag-v-audio");
            a.src = `data:${res.audio_mime || "audio/mpeg"};base64,${res.audio_base64}`;
            a.hidden = false;
            a.play().catch(() => {});
          }
        });
      });
    };
    document.getElementById("ag-v-lang")?.addEventListener("change", loadAgentVoices);
    loadAgentVoices();

    document.getElementById("ag-v-save")?.addEventListener("click", async () => {
      const primary = document.getElementById("ag-v-lang")?.value || "te-IN";
      const also = [...panel.querySelectorAll("#ag-v-also .vp-chip.active")].map((c) => c.dataset.alsoCode);
      if (!also.includes(primary)) also.unshift(primary);
      await apiFetch(`/api/agents/${encodeURIComponent(selectedAgentId)}`, {
        method: "PATCH",
        body: JSON.stringify({
          languages: also,
          tts_provider: chosenProv,
          tts_voice_id: chosenVoice,
          metadata: { ...(agent.metadata || {}), ambient_sound: chosenAmbient, ambient_volume: Number(document.getElementById("ag-v-vol")?.value || 15) },
        }),
      });
      const m = document.getElementById("ag-v-msg");
      if (m) m.textContent = "Saved voice & ambient settings.";
    });
  } else if (agentWorkspaceTab === "safety") {
    panel.innerHTML = `
      <form id="agent-safety-form" class="card">
        <h3>Safety Guardrails, Working Hours &amp; Compliance</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin:10px 0">
          <label><input type="checkbox" name="prompt_injection_shield" ${guardrails.prompt_injection_shield !== false ? "checked" : ""} /> Prompt injection shield</label>
          <label><input type="checkbox" name="never_invent_pricing_or_legal" ${guardrails.never_invent_pricing_or_legal !== false ? "checked" : ""} /> Never invent pricing/legal</label>
          <label><input type="checkbox" name="pii_redaction" ${guardrails.pii_redaction !== false ? "checked" : ""} /> PII redaction</label>
          <label><input type="checkbox" name="recording_consent_required" ${guardrails.recording_consent_required !== false ? "checked" : ""} /> Recording consent notice</label>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
          <label class="field"><span>Working Start</span><input class="input" type="time" name="working_hours_start" value="${esc(guardrails.working_hours_start || "09:00")}" /></label>
          <label class="field"><span>Working End</span><input class="input" type="time" name="working_hours_end" value="${esc(guardrails.working_hours_end || "20:00")}" /></label>
          <label class="field"><span>Timezone</span><input class="input" name="timezone" value="${esc(guardrails.timezone || "Asia/Kolkata")}" /></label>
        </div>
        <label class="field" style="margin-top:8px"><span>Fallback Response</span><input class="input" name="fallback_response" value="${esc(guardrails.fallback_response || "Let me verify that with a specialist and follow up shortly.")}" /></label>
        <button class="btn btn-primary btn-sm btn-voicely" type="submit" style="margin-top:10px">Save Safety Guardrails</button>
        <div id="safety-save-msg" class="muted" style="margin-top:6px"></div>
      </form>`;
    document.getElementById("agent-safety-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      await apiFetch(`/api/v2/agents/${encodeURIComponent(selectedAgentId)}/safety`, {
        method: "POST",
        body: JSON.stringify({
          prompt_injection_shield: Boolean(fd.get("prompt_injection_shield")),
          never_invent_pricing_or_legal: Boolean(fd.get("never_invent_pricing_or_legal")),
          pii_redaction: Boolean(fd.get("pii_redaction")),
          recording_consent_required: Boolean(fd.get("recording_consent_required")),
          working_hours_start: fd.get("working_hours_start") || "09:00",
          working_hours_end: fd.get("working_hours_end") || "20:00",
          timezone: fd.get("timezone") || "Asia/Kolkata",
          fallback_response: fd.get("fallback_response") || "",
        }),
      });
      const m = document.getElementById("safety-save-msg");
      if (m) m.textContent = "Safety guardrails saved.";
    });
  } else if (agentWorkspaceTab === "versions") {
    panel.innerHTML = `
      <div class="card">
        <h3>Version History (${versions.length})</h3>
        ${versions.map((v, idx) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border,#eee)">
            <div><strong>${esc(v.summary || v.source || `Version ${idx + 1}`)}</strong> <span class="muted">${esc(v.created_at || "")}</span></div>
            <button type="button" class="btn btn-secondary btn-sm" data-restore-ver="${esc(v.id)}">Restore</button>
          </div>`).join("") || `<p class="muted">No saved versions yet.</p>`}
        ${versions.length >= 2 ? `<button type="button" class="btn btn-secondary btn-sm" id="diff-latest-btn" style="margin-top:12px">Compare Latest 2 Versions</button><pre id="version-diff-out" class="muted" style="white-space:pre-wrap;font-size:12px;margin-top:10px"></pre>` : ""}
      </div>`;
    panel.querySelectorAll("[data-restore-ver]").forEach((b) => {
      b.addEventListener("click", async () => {
        await apiFetch(`/api/agents/${encodeURIComponent(selectedAgentId)}/versions/${encodeURIComponent(b.dataset.restoreVer)}/restore`, { method: "POST" });
        renderAgentWorkspace();
      });
    });
    document.getElementById("diff-latest-btn")?.addEventListener("click", async () => {
      const res = await apiFetch(`/api/v2/agents/${encodeURIComponent(selectedAgentId)}/versions/diff?from_id=${encodeURIComponent(versions[1].id)}&to_id=${encodeURIComponent(versions[0].id)}`);
      const out = document.getElementById("version-diff-out");
      if (out) out.textContent = (res.diff || []).join("\n") || "Prompts are identical across both versions.";
    });
  } else {
    const est = await apiFetch("/api/v2/billing/estimate-call", {
      method: "POST",
      body: JSON.stringify({ estimated_minutes: 2 }),
    }).catch(() => ({ estimated_total: "7.98", currency: "INR" }));
    panel.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">
        <div class="card">
          <span class="section-label">Browser Voice</span>
          <h3 style="margin:2px 0 6px">Live Browser Voice Call</h3>
          <p class="muted" style="margin:0 0 12px;font-size:13px">Talk directly to <strong>${esc(agent.name || "this agent")}</strong> inside your dashboard — zero page redirects and zero PSTN credits used.</p>
          <div id="agent-inline-livecall"></div>
        </div>
        <form id="sip-outbound-test-form" class="card">
          <span class="section-label">Direct Outbound</span>
          <h3 style="margin:2px 0 6px">Outbound Phone Call</h3>
          <p class="muted">Dial any phone number directly from your workspace trunk. Est. 2-min cost: <strong>${esc(est.currency || "INR")} ${esc(est.estimated_total || "7.98")}</strong>.</p>
          <label class="field"><span>Destination Number</span><input class="input" name="phone" placeholder="+919876543210" required /></label>
          <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" name="confirmed" required /> <span>I confirm placing a live PSTN call and accept credit usage.</span></label>
          <button class="btn btn-primary btn-voicely" type="submit">Place Outbound Call</button>
          <div id="sip-test-status" class="muted" style="margin-top:8px"></div>
        </form>
        <form id="sarvam-confirmed-test-form" class="card">
          <h3>Verified Number Test Call (Confirmation Required)</h3>
          <p class="muted">Need a live PSTN number? ${assignedNum ? `Using assigned DID <strong>${esc(assignedNum.e164_number)}</strong>.` : `Buy a ₹549/mo number &amp; assign it to go live.`} Est. 2-min cost: <strong>${esc(est.currency || "INR")} ${esc(est.estimated_total || "7.98")}</strong>.</p>
          ${!assignedNum ? `<button type="button" class="btn btn-secondary btn-sm" id="test-buy-number-btn" style="margin-bottom:10px">Buy ₹549 Number &amp; Assign →</button>` : ""}
          <label class="field"><span>From Number</span><select class="input" name="from_number">${numbers.map((n) => `<option value="${esc(n.e164_number)}" ${String(n.assigned_agent_id || "") === String(selectedAgentId) ? "selected" : ""}>${esc(n.e164_number)}</option>`).join("") || `<option value="">Buy a ₹549/mo number first</option>`}</select></label>
          <label class="field"><span>Destination Number (E.164)</span><input class="input" name="to_number" placeholder="+919876543210" required /></label>
          <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" name="confirmed" required /> <span>I confirm placing a real phone call and accept credit usage.</span></label>
          <button class="btn btn-secondary" type="submit" ${numbers.length ? "" : "disabled"}>Confirm &amp; Dial Test Call</button>
          <div id="sarvam-test-status" class="muted" style="margin-top:8px"></div>
        </form>
      </div>`;
    mountLiveBrowserCall(document.getElementById("agent-inline-livecall"), {
      id: selectedAgentId,
      name: agent.name,
      languages: agent.languages,
      tts_provider: agent.tts_provider,
      tts_voice_id: agent.tts_voice_id,
    });
    document.getElementById("test-buy-number-btn")?.addEventListener("click", () => selectTab("numbers"));
    document.getElementById("sip-outbound-test-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const box = document.getElementById("sip-test-status");
      if (box) box.textContent = "Dispatching call via LiveKit SIP…";
      try {
        const res = await apiFetch("/api/call/single", {
          method: "POST",
          body: JSON.stringify({
            phone: String(fd.get("phone") || "").trim(),
            agent_id: selectedAgentId,
          }),
        });
        if (res.status === "ok") {
          if (box) box.textContent = `Dispatched: ${res.call_id} (room ${res.room})`;
        } else {
          if (box) box.textContent = res.message || "Call not dispatched";
        }
      } catch (err) {
        if (box) box.textContent = `Blocked: ${err.message}`;
      }
    });
    document.getElementById("sarvam-confirmed-test-form")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const box = document.getElementById("sarvam-test-status");
      if (box) box.textContent = "Placing confirmed Sarvam test call…";
      try {
        const res = await apiFetch("/api/v2/telephony/sarvam/outbound", {
          method: "POST",
          body: JSON.stringify({
            from_number: fd.get("from_number"),
            to_number: fd.get("to_number"),
            confirmed: Boolean(fd.get("confirmed")),
            require_confirmation: true,
            cooldown_seconds: 15,
          }),
        });
        if (box) box.textContent = res.triggered ? `Triggered: ${res.call_id}` : `Not triggered: ${res.limitation || "Check Sarvam credentials"}`;
      } catch (err) {
        if (box) box.textContent = `Blocked: ${err.message}`;
      }
    });
  }
}

async function renderNumbers() {
  const [{ numbers = [] }, poolRes, billSummary, numPricing, { agents = [] }] = await Promise.all([
    apiFetch("/api/v2/telephony/numbers"),
    apiFetch("/api/v2/telephony/pool").catch(() => ({ numbers: [] })),
    apiFetch("/api/v2/billing/summary").catch(() => ({ wallet: { available_balance: "0.00" } })),
    apiFetch("/api/v2/billing/number-pricing"),
    apiFetch("/api/v2/agents").catch(() => ({ agents: [] })),
  ]);
  const poolNumbers = poolRes.numbers || [];
  const walletAvail = Number(billSummary?.wallet?.available_balance || 0);
  const sarvamInfo = (numPricing.providers || []).find((p) => p.provider === "sarvam_vobiz") || {};
  const agentOpts = agents.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("");

  contentEl.innerHTML = `
    <div id="pool-purchase-banner"></div>
    <div class="card" style="border-left:4px solid #10b981">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
        <div>
          <span class="section-label">Voicely Number Marketplace</span>
          <h3 style="margin:2px 0 0">Choose &amp; Buy a Calling Number (₹549/mo Flat)</h3>
        </div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <div class="btn-group" id="pool-type-filter" role="group" aria-label="Number type filter" style="display:inline-flex;gap:4px">
            <button type="button" class="btn btn-primary btn-sm" data-pool-filter="all">All</button>
            <button type="button" class="btn btn-secondary btn-sm" data-pool-filter="mobile">Mobile</button>
            <button type="button" class="btn btn-secondary btn-sm" data-pool-filter="landline">Landline</button>
          </div>
          <span class="tag tag-info">Wallet: ₹${walletAvail.toFixed(2)}</span>
          <button type="button" class="btn btn-secondary btn-sm" id="numbers-topup-btn">+ Add Credits</button>
        </div>
      </div>
      <p class="muted" style="margin:0 0 12px;font-size:13px">Ready-to-activate calling numbers posted by Voicely. Pay cleanly from Wallet (or open Razorpay ₹549 checkout if Wallet balance is below ₹549). Tax-inclusive flat monthly rental.</p>
      <div id="pool-buy-status" class="muted" style="margin-bottom:10px"></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Number</th><th>Type &amp; Region</th><th>Monthly Rental</th><th>Assign AI Employee</th><th>Action</th></tr></thead>
          <tbody>
            ${poolNumbers.length ? poolNumbers.map((pn) => {
              const pAmt = Number(pn.pool_price_inr || 549);
              const viaWallet = walletAvail >= pAmt;
              const digits = String(pn.e164_number || "").replace(/\D/g, "");
              const isMobile = digits.startsWith("91") ? /^[6-9]/.test(digits.slice(2)) : true;
              const numType = isMobile ? "mobile" : "landline";
              return `
                <tr data-pool-row-type="${numType}">
                  <td><strong>${esc(pn.e164_number)}</strong></td>
                  <td><span class="tag tag-muted">${numType === "mobile" ? "Mobile" : "Landline"}</span> · ${esc(pn.country || "IN")}</td>
                  <td><strong>₹${esc(pn.pool_price_inr || "549.00")}</strong> <span class="muted" style="font-size:11.5px">/mo flat</span></td>
                  <td>
                    <select class="input input-sm" data-pool-agent="${esc(pn.id)}">
                      <option value="">Assign later</option>
                      ${agentOpts}
                    </select>
                  </td>
                  <td>
                    <button type="button" class="btn btn-primary btn-voicely btn-sm" data-buy-pool="${esc(pn.id)}" data-pool-e164="${esc(pn.e164_number)}" data-pool-price="${esc(pn.pool_price_inr || "549.00")}">
                      ${viaWallet ? `Buy via Wallet (₹${esc(pn.pool_price_inr || "549.00")})` : `Pay &amp; Buy (₹${esc(pn.pool_price_inr || "549.00")})`}
                    </button>
                  </td>
                </tr>`;
            }).join("") : `<tr><td colspan="5" class="muted">No available pool numbers right now — ask Platform Admin to post calling numbers, or import your own DID below.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <div class="card">
      <h3>Your Workspace Phone Numbers (${numbers.length})</h3>
      <p class="muted" style="margin:2px 0 8px;font-size:12.5px">Assign any active DID to an AI Employee to enable real inbound &amp; outbound phone calling and campaigns.</p>
      <div id="num-health-banner" class="muted" style="margin-bottom:8px"></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Number</th><th>Channel</th><th>Assigned AI Employee</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${numbers.map((n) => `
              <tr>
                <td><strong>${esc(n.e164_number)}</strong>${n.from_pool ? ` <span class="tag tag-info">₹${esc(n.pool_price_inr || "549.00")}/mo</span>` : ""}</td>
                <td><span class="tag tag-muted">Voicely Voice</span></td>
                <td>
                  <select class="input input-sm" data-assign-num="${esc(n.id)}">
                    <option value="">Unassigned</option>
                    ${agents.map((a) => `<option value="${esc(a.id)}" ${String(n.assigned_agent_id || "") === String(a.id) ? "selected" : ""}>${esc(a.name)}</option>`).join("")}
                  </select>
                </td>
                <td><span class="tag ${n.status === "active" ? "tag-ok" : "tag-muted"}">${esc(n.status)}</span></td>
                <td>
                  <div class="vk-row-actions">
                    <button type="button" class="btn btn-secondary btn-sm" data-num-health="${esc(n.id)}">Health</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-num-toggle="${esc(n.id)}" data-next="${n.status === "active" ? "disabled" : "active"}">${n.status === "active" ? "Disable" : "Enable"}</button>
                    ${n.from_pool
                      ? `<button type="button" class="btn btn-secondary btn-sm btn-danger-outline" data-num-release="${esc(n.id)}" data-num-label="${esc(n.e164_number)}">Return to Pool</button>`
                      : `<button type="button" class="btn btn-secondary btn-sm btn-danger-outline" data-num-remove="${esc(n.id)}" data-num-label="${esc(n.e164_number)}">Remove</button>`}
                  </div>
                </td>
              </tr>`).join("") || `<tr><td colspan="5" class="muted">No workspace phone numbers yet. Buy a ₹549/mo number above or add an existing number below.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <form id="import-sarvam-number-form" class="card">
      <div class="card-head-brand" style="margin-bottom:8px"><span class="section-label">Bring Your Own DID</span><h3>Add Existing Business Number</h3></div>
      <p class="muted" style="margin:0 0 10px;font-size:12.5px">Already own an active E.164 number? Connect it to your workspace and assign it to an AI Employee.</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Number (E.164)</span><input class="input" name="e164_number" placeholder="+919876543210" pattern="\\+[1-9][0-9]{7,14}" required /></label>
        <label class="field"><span>Assign AI Employee (optional)</span><select class="input" name="assigned_agent_id"><option value="">Unassigned</option>${agentOpts}</select></label>
        <button class="btn btn-secondary" type="submit">Add Existing Number</button>
      </div>
      <div id="import-sarvam-status" class="muted" style="margin-top:8px"></div>
    </form>`;

  document.getElementById("numbers-topup-btn")?.addEventListener("click", () => selectTab("billing"));

  contentEl.querySelectorAll("[data-pool-filter]").forEach((fbtn) => {
    fbtn.addEventListener("click", () => {
      const target = fbtn.dataset.poolFilter || "all";
      contentEl.querySelectorAll("[data-pool-filter]").forEach((b) => {
        b.classList.toggle("btn-primary", b === fbtn);
        b.classList.toggle("btn-secondary", b !== fbtn);
      });
      contentEl.querySelectorAll("tr[data-pool-row-type]").forEach((row) => {
        row.style.display = target === "all" || row.dataset.poolRowType === target ? "" : "none";
      });
    });
  });

  contentEl.querySelectorAll("[data-buy-pool]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const numberId = btn.dataset.buyPool;
      const e164 = btn.dataset.poolE164;
      const priceStr = btn.dataset.poolPrice || "549.00";
      const agentSel = contentEl.querySelector(`[data-pool-agent="${numberId}"]`);
      const agentId = agentSel?.value || null;
      const statusBox = document.getElementById("pool-buy-status");
      const bannerSlot = document.getElementById("pool-purchase-banner");
      const payText = walletAvail >= Number(priceStr)
        ? `Debit ₹${priceStr} from your Wallet`
        : `Open Razorpay ₹${priceStr} Checkout (Wallet ₹${walletAvail.toFixed(2)} < ₹${priceStr})`;
      if (!confirm(`Buy calling number ${e164} for ₹${priceStr}/month flat?\nPayment: ${payText}`)) return;
      btn.disabled = true;
      if (statusBox) statusBox.textContent = `Reserving ${e164}…`;
      try {
        const res = await apiFetch("/api/v2/billing/pool-numbers/purchase", {
          method: "POST",
          body: JSON.stringify({
            number_id: numberId,
            assigned_agent_id: agentId,
            payment_mode: "auto",
            confirmed: true,
            idempotency_key: `pool_${currentOrgId}_${numberId}_${Date.now()}`,
          }),
        });
        if (res.mode === "razorpay_checkout" && res.checkout?.order_id) {
          if (statusBox) statusBox.textContent = `Complete ₹${priceStr} Razorpay payment to activate ${e164}…`;
          await openRazorpayOrder(
            res.checkout,
            res.transaction,
            bannerSlot,
            async (vRes) => {
              if (vRes?.pool_claim_error) {
                alert(vRes.pool_claim_error);
              }
              await renderNumbers();
            },
            `Phone Number ${e164} (₹${priceStr}/mo)`
          );
          btn.disabled = false;
          return;
        }
        await renderNumbers();
      } catch (err) {
        if (statusBox) statusBox.innerHTML = `<span style="color:#ef4444">${esc(err.message)}</span>`;
        btn.disabled = false;
      }
    });
  });

  document.getElementById("import-sarvam-number-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const box = document.getElementById("import-sarvam-status");
    try {
      await apiFetch("/api/v2/telephony/numbers", {
        method: "POST",
        body: JSON.stringify({
          e164_number: fd.get("e164_number"),
          provider: "sarvam_vobiz",
          country: "IN",
          assigned_agent_id: fd.get("assigned_agent_id") || null,
        }),
      });
      await renderNumbers();
    } catch (err) {
      if (box) box.textContent = err.message;
    }
  });
  contentEl.querySelectorAll("[data-assign-num]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      await apiFetch(`/api/v2/telephony/numbers/${sel.dataset.assignNum}/agent`, { method: "PATCH", body: JSON.stringify({ agent_id: sel.value || null }) });
      await renderNumbers();
    });
  });
  contentEl.querySelectorAll("[data-num-health]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const res = await apiFetch(`/api/v2/telephony/numbers/${btn.dataset.numHealth}/health`, { method: "POST" });
      const b = document.getElementById("num-health-banner");
      if (b && res.health) b.textContent = `${res.health.e164_number}: ${res.health.healthy ? "Healthy" : "Attention Needed"} · ${res.health.note}`;
    });
  });
  contentEl.querySelectorAll("[data-num-toggle]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/v2/telephony/numbers/${btn.dataset.numToggle}/status`, { method: "PATCH", body: JSON.stringify({ status: btn.dataset.next }) });
      await renderNumbers();
    });
  });
  contentEl.querySelectorAll("[data-num-release]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm(`Return ${btn.dataset.numLabel} to the Voicely Pool? This unassigns the number from your workspace.`)) return;
      await apiFetch("/api/v2/billing/number-release", {
        method: "POST",
        body: JSON.stringify({ number_id: btn.dataset.numRelease, confirmed: true }),
      });
      await renderNumbers();
    });
  });
  contentEl.querySelectorAll("[data-num-remove]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm(`Remove ${btn.dataset.numLabel} from this workspace? Purchase/billing inside Sarvam Console must still be managed in Sarvam.`)) return;
      await apiFetch(`/api/v2/telephony/numbers/${btn.dataset.numRemove}?confirmed=true`, { method: "DELETE" });
      await renderNumbers();
    });
  });
}

async function renderVoiceStudio() {
  const [libRes, agentsRes, consentsRes] = await Promise.all([
    apiFetch("/api/v2/voice-studio/library").catch(() => ({ profiles: [] })),
    apiFetch("/api/v2/agents").catch(() => ({ agents: [] })),
    apiFetch("/api/v2/voice-studio/clone/consent").catch(() => ({ consents: [] })),
  ]);
  const profiles = libRes.profiles || [];
  const agents = agentsRes.agents || [];
  const consents = (consentsRes.consents || []).filter((c) => !c.consent_revoked_at);
  const agentOpts = agents.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("");
  const sampleTexts = {
    "te-IN": "నమస్కారం! Voicely AI కి స్వాగతం.",
    "hi-IN": "नमस्ते! Voicely AI में आपका स्वागत है।",
    "en-IN": "Hello! Welcome to Voicely AI.",
    "ta-IN": "வணக்கம்! Voicely AI க்கு வரவேற்கிறோம்.",
    "kn-IN": "ನಮಸ್ಕಾರ! Voicely AI ಗೆ ಸ್ವಾಗತ.",
  };

  contentEl.innerHTML = `
    <div id="vs-crm-status" class="muted" style="margin-bottom:10px"></div>
    <div class="vp-grid">
      <div class="card">
        <span class="section-label">Language &amp; Environment</span>
        <h3 style="margin:2px 0 12px">Voice Configuration</h3>
        <label class="field"><span>Primary language</span>
          <select class="input" id="vs-crm-lang">
            <optgroup label="Primary Languages">
              <option value="te-IN" selected>Telugu (te-IN)</option>
              <option value="hi-IN">Hindi (hi-IN)</option>
              <option value="en-IN">English (en-IN)</option>
            </optgroup>
            <optgroup label="Other Languages">
              <option value="ta-IN">Tamil (ta-IN)</option>
              <option value="kn-IN">Kannada (kn-IN)</option>
              <option value="ml-IN">Malayalam (ml-IN)</option>
              <option value="mr-IN">Marathi (mr-IN)</option>
              <option value="gu-IN">Gujarati (gu-IN)</option>
              <option value="bn-IN">Bengali (bn-IN)</option>
              <option value="pa-IN">Punjabi (pa-IN)</option>
            </optgroup>
          </select>
        </label>
        <div style="margin:12px 0">
          <div class="muted" style="font-size:12px;margin-bottom:6px">Also speaks</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px" id="vs-also-speaks">
            ${[["te-IN","Telugu",true],["hi-IN","Hindi",true],["en-IN","English",true],["ta-IN","Tamil",false],["kn-IN","Kannada",false],["ml-IN","Malayalam",false],["mr-IN","Marathi",false]].map(([c,l,on]) =>
              `<button type="button" class="vp-chip ${on ? "active" : ""}" data-vs-also="${c}">${l}</button>`
            ).join("")}
          </div>
        </div>
        <div style="margin-top:14px">
          <div class="muted" style="font-size:12px;margin-bottom:6px">Ambient sound</div>
          ${[["office","Office","Phone, typing, quiet paperwork"],["call_centre","Call centre","Busy floor, murmur of agents"],["cafe","Restaurant / café","Chatter, clinking plates"],["quiet","Quiet room","Calm room tone, no chatter"],["retail","Retail store","Store floor, distant voices"]].map(([id, title, sub], idx) =>
            `<div class="vp-ambient-item ${idx === 1 ? "active" : ""}" data-vs-amb="${id}"><div><strong>${title}</strong><div class="muted" style="font-size:11.5px">${sub}</div></div></div>`
          ).join("")}
        </div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:10px">
          <div>
            <span class="section-label">Perfect Talking Voices</span>
            <h3 style="margin:2px 0">Voice Picker</h3>
          </div>
          <span class="tag tag-info" id="vs-selected-pill">Ready</span>
        </div>
        <div style="display:grid;grid-template-columns:2fr 1fr 1fr 2fr;gap:8px;align-items:end;margin-bottom:10px">
          <label class="field"><span>Search voices</span><input class="input" id="vs-crm-search" placeholder="Search by name, style, or accent…" /></label>
          <label class="field"><span>Mood</span>
            <select class="input" id="vs-crm-mood">
              <option value="">Any mood</option>
              <option value="Warm">Warm</option>
              <option value="Professional">Professional</option>
              <option value="Confident">Confident</option>
              <option value="Friendly">Friendly</option>
            </select>
          </label>
          <label class="field"><span>Gender</span>
            <select class="input" id="vs-crm-gender">
              <option value="">Any gender</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
            </select>
          </label>
          <label class="field"><span>Preview text</span><input class="input" id="vs-crm-text" value="నమస్కారం! Voicely AI కి స్వాగతం." /></label>
        </div>
        <audio id="vs-crm-audio" controls hidden style="width:100%;margin-bottom:10px"></audio>
        <div id="vs-crm-explore" class="muted">Loading voices…</div>
      </div>
    </div>

    <div class="card" style="border-left:4px solid #5B4BFF">
      <div class="card-head-brand" style="margin-bottom:10px">
        <span class="section-label">Custom Voice Cloning</span>
        <h3>Clone Your Own Voice (Consent Verified)</h3>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px">
        <form id="vs-consent-form" style="border:1px solid var(--outpero-border);border-radius:12px;padding:14px">
          <h4 style="margin-top:0">Step 1 · Voice Owner Consent</h4>
          <p class="muted" style="font-size:12.5px">Required before cloning. Recorded with timestamp &amp; audit trail.</p>
          <label class="field"><span>Consent Declaration</span>
            <textarea class="input" name="consent_text" rows="2" required>I confirm that I am the voice owner or have explicit written permission to clone this voice for authorized business calls.</textarea>
          </label>
          <label style="display:flex;gap:8px;align-items:center;margin:8px 0;font-size:12.5px">
            <input type="checkbox" required /> I authorize Voicely to generate speech from my voice sample.
          </label>
          <button type="submit" class="btn btn-secondary btn-sm">Grant Consent (${consents.length} active)</button>
        </form>

        <form id="vs-clone-form" style="border:1px solid var(--outpero-border);border-radius:12px;padding:14px">
          <h4 style="margin-top:0">Step 2 · Upload Voice Sample &amp; Clone</h4>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
            <label class="field"><span>Cloned Voice Name</span><input class="input" name="name" required placeholder="e.g. Arjun Telugu Voice" /></label>
            <label class="field"><span>Primary Language</span>
              <select class="input" name="language">
                <option value="te-IN" selected>Telugu (te-IN)</option>
                <option value="hi-IN">Hindi (hi-IN)</option>
                <option value="en-IN">English (en-IN)</option>
                <option value="ta-IN">Tamil (ta-IN)</option>
                <option value="kn-IN">Kannada (kn-IN)</option>
              </select>
            </label>
          </div>
          <label class="field" style="margin-top:8px"><span>Active Consent Record</span>
            <select class="input" name="consent_record_id" id="vs-clone-consent-id" required>
              ${consents.map((c) => `<option value="${esc(c.id)}">Consent ${esc(String(c.id).slice(0,8))} (${esc(String(c.consent_given_at || "").slice(0,10))})</option>`).join("") || `<option value="">Grant Step 1 Consent first…</option>`}
            </select>
          </label>
          <label class="field" style="margin-top:8px"><span>Clean Audio Sample (MP3 / WAV / M4A, 30s–2m recommended)</span>
            <input class="input" type="file" name="file" accept=".mp3,.wav,.m4a,.ogg,.webm,audio/*" required />
          </label>
          <button type="submit" class="btn btn-primary btn-voicely btn-sm" style="margin-top:10px" ${consents.length ? "" : "disabled"}>Clone Voice Now</button>
        </form>
      </div>
    </div>

    <div class="card">
      <h3>My Voice Library (${profiles.length})</h3>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Voice Name</th><th>Type</th><th>Language</th><th>Assign to AI Employee</th><th>Action</th></tr></thead>
        <tbody>
          ${profiles.map((p) => `<tr>
            <td><strong>${esc(p.name)}</strong></td>
            <td><span class="tag ${p.voice_type === "cloned" ? "tag-info" : "tag-muted"}">${esc(p.voice_type === "cloned" ? "Cloned" : "Saved")}</span></td>
            <td>${esc(p.language || "te-IN")}</td>
            <td>
              <select class="input input-sm" data-vs-agent="${esc(p.id)}">
                <option value="">Select AI employee…</option>
                ${agentOpts}
              </select>
            </td>
            <td>
              <div class="vk-row-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-vs-lib-prev-prov="${esc(p.provider || "sarvam")}" data-vs-lib-prev-vid="${esc(p.provider_voice_id || "kavya")}" data-vs-lib-prev-lang="${esc(p.language || "te-IN")}">Preview</button>
                <button type="button" class="btn btn-primary btn-sm" data-vs-assign="${esc(p.id)}">Assign</button>
                <button type="button" class="btn btn-secondary btn-sm btn-danger-outline" data-vs-del="${esc(p.id)}">Delete</button>
              </div>
            </td>
          </tr>`).join("") || `<tr><td colspan="5" class="muted">No saved or cloned voices yet. Save any voice above or clone your own voice.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;

  const statusBox = document.getElementById("vs-crm-status");
  const langSelect = document.getElementById("vs-crm-lang");
  const previewTextInput = document.getElementById("vs-crm-text");
  let cachedVoices = [];

  contentEl.querySelectorAll("[data-vs-also]").forEach((ch) => {
    ch.addEventListener("click", () => ch.classList.toggle("active"));
  });
  contentEl.querySelectorAll("[data-vs-amb]").forEach((el) => {
    el.addEventListener("click", () => contentEl.querySelectorAll("[data-vs-amb]").forEach((x) => x.classList.toggle("active", x === el)));
  });

  const playVoicePreview = async (prov, vid, langCode) => {
    if (statusBox) statusBox.textContent = "Generating voice preview…";
    const text = previewTextInput?.value || sampleTexts[langCode] || "Hello! Welcome to Voicely AI.";
    try {
      const res = await apiFetch("/api/v2/voice-studio/preview", {
        method: "POST",
        body: JSON.stringify({ provider: prov, voice: vid, text, language: langCode || "te-IN" }),
      });
      if (res.audio_base64) {
        const audio = document.getElementById("vs-crm-audio");
        if (audio) {
          audio.src = `data:${res.audio_mime || "audio/mpeg"};base64,${res.audio_base64}`;
          audio.hidden = false;
          audio.play().catch(() => {});
        }
        if (statusBox) statusBox.textContent = "Playing voice preview.";
      } else if (statusBox) {
        statusBox.textContent = `Preview unavailable (${res.status || "no_audio"}).`;
      }
    } catch (err) {
      if (statusBox) statusBox.textContent = err?.message || "Voice preview is unavailable right now. Please try another voice.";
    }
  };

  const renderVoiceColumns = () => {
    const q = (document.getElementById("vs-crm-search")?.value || "").toLowerCase().trim();
    const mood = (document.getElementById("vs-crm-mood")?.value || "").toLowerCase();
    const gender = (document.getElementById("vs-crm-gender")?.value || "").toLowerCase();
    const lang = langSelect?.value || "te-IN";

    const filtered = cachedVoices.filter((v) => {
      if (mood && String(v.mood || "").toLowerCase() !== mood) return false;
      if (gender && String(v.gender || "").toLowerCase() !== gender) return false;
      if (q) {
        const hay = `${v.name || ""} ${v.description || ""} ${v.mood || ""} ${v.code || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const premium = filtered.filter((v) => v.tier === "premium");
    const standard = filtered.filter((v) => v.tier !== "premium");

    const buildCol = (items, title, sub) => `
      <div class="vp-col">
        <div class="vp-col-head">
          <div><strong>${title}</strong> <span class="muted">(${items.length})</span></div>
          <span class="muted" style="font-size:11.5px">${sub}</span>
        </div>
        ${items.slice(0, 14).map((v) => {
          const vid = v.voice_id || v.id || "kavya";
          const prov = v.provider || "sarvam";
          return `<div class="vp-voice-card">
            <button type="button" class="vp-play-btn" data-vs-prev-prov="${esc(prov)}" data-vs-prev-vid="${esc(vid)}" title="Preview voice">▶</button>
            <div style="flex:1;min-width:0">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">
                <strong>${esc(v.code || "")} ${esc(v.name || vid)}</strong>
                ${v.gender ? `<span class="tag tag-muted">${esc(v.gender)}</span>` : ""}
                ${v.badge ? `<span class="vp-badge">${esc(v.badge)}</span>` : ""}
              </div>
              <div class="muted" style="font-size:11.5px">${esc(v.description || v.language || "")}</div>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-vs-save-prov="${esc(prov)}" data-vs-save-vid="${esc(vid)}" data-vs-save-name="${esc(v.name || vid)}" data-vs-save-lang="${esc(v.language || lang)}">Save</button>
          </div>`;
        }).join("") || `<p class="muted" style="font-size:12.5px">No voices matched this filter.</p>`}
      </div>`;

    const exploreEl = document.getElementById("vs-crm-explore");
    exploreEl.innerHTML = `<div class="vp-cols">${buildCol(premium, "Premium voices", "Most natural-sounding")}${buildCol(standard, "Standard voices", "Great everyday quality")}</div>`;

    exploreEl.querySelectorAll("[data-vs-prev-vid]").forEach((btn) => {
      btn.addEventListener("click", () => playVoicePreview(btn.dataset.vsPrevProv, btn.dataset.vsPrevVid, lang));
    });
    exploreEl.querySelectorAll("[data-vs-save-vid]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        await apiFetch("/api/v2/voice-studio/library", {
          method: "POST",
          body: JSON.stringify({
            name: `${btn.dataset.vsSaveName} (${btn.dataset.vsSaveLang})`,
            provider: btn.dataset.vsSaveProv,
            provider_voice_id: btn.dataset.vsSaveVid,
            language: btn.dataset.vsSaveLang || lang,
          }),
        });
        await renderVoiceStudio();
      });
    });
  };

  const loadCatalog = async () => {
    const lang = langSelect?.value || "te-IN";
    const out = await apiFetch(`/api/v2/voice-studio/voices?language=${encodeURIComponent(lang)}`).catch(() => ({ voices: [] }));
    cachedVoices = out.voices || [];
    renderVoiceColumns();
  };

  langSelect?.addEventListener("change", () => {
    const chosen = langSelect.value;
    if (previewTextInput && sampleTexts[chosen]) previewTextInput.value = sampleTexts[chosen];
    loadCatalog();
  });
  document.getElementById("vs-crm-search")?.addEventListener("input", renderVoiceColumns);
  document.getElementById("vs-crm-mood")?.addEventListener("change", renderVoiceColumns);
  document.getElementById("vs-crm-gender")?.addEventListener("change", renderVoiceColumns);
  loadCatalog();

  document.getElementById("vs-consent-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/voice-studio/clone/consent", {
      method: "POST",
      body: JSON.stringify({ consent_text: String(fd.get("consent_text") || "") }),
    });
    await renderVoiceStudio();
  });

  document.getElementById("vs-clone-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector("button[type=submit]");
    if (submitBtn) submitBtn.disabled = true;
    if (statusBox) statusBox.textContent = "Cloning your voice sample… this takes a few seconds.";
    const fd = new FormData(form);
    try {
      await apiFetch("/api/v2/voice-studio/clone", {
        method: "POST",
        body: fd,
        timeoutMs: 60000,
      });
      if (statusBox) statusBox.textContent = "Voice cloned and added to your library!";
      await renderVoiceStudio();
    } catch (err) {
      if (statusBox) statusBox.textContent = `Clone failed: ${err.message || "Unable to clone voice."}`;
      if (submitBtn) submitBtn.disabled = false;
    }
  });

  contentEl.querySelectorAll("[data-vs-lib-prev-vid]").forEach((btn) => {
    btn.addEventListener("click", () => playVoicePreview(btn.dataset.vsLibPrevProv, btn.dataset.vsLibPrevVid, btn.dataset.vsLibPrevLang));
  });

  contentEl.querySelectorAll("[data-vs-assign]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pid = btn.dataset.vsAssign;
      const agentId = contentEl.querySelector(`[data-vs-agent="${pid}"]`)?.value || "";
      if (!agentId) return alert("Select an AI Employee first.");
      await apiFetch("/api/v2/voice-studio/assign", {
        method: "POST",
        body: JSON.stringify({ agent_id: agentId, voice_profile_id: pid }),
      });
      if (statusBox) statusBox.textContent = "Voice assigned to AI Employee.";
    });
  });

  contentEl.querySelectorAll("[data-vs-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Delete this voice profile?")) return;
      await apiFetch(`/api/v2/voice-studio/library/${encodeURIComponent(btn.dataset.vsDel)}`, { method: "DELETE" });
      await renderVoiceStudio();
    });
  });
}

async function renderSettings() {
  const { phones = [] } = await apiFetch("/api/v2/campaigns/dnc");
  contentEl.innerHTML = `
    <div class="card">
      <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Compliance</span><h3>Organization Do-Not-Call (DNC) Blocklist (${phones.length})</h3></div>
      <form id="add-dnc-form" style="display:flex;gap:8px;margin-bottom:12px">
        <input class="input" name="phone" placeholder="+919999999999" required />
        <button class="btn btn-primary btn-sm btn-voicely" type="submit">Add DNC</button>
      </form>
      <div class="table-wrap"><table class="data-table"><tbody>
        ${phones.map((p) => `<tr><td><code>${esc(p)}</code></td><td><button type="button" class="btn btn-secondary btn-sm" data-del-dnc="${esc(p)}">Remove</button></td></tr>`).join("") || `<tr><td class="muted">No blocked numbers yet.</td></tr>`}
      </tbody></table></div>
    </div>`;
  document.getElementById("add-dnc-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    await apiFetch("/api/v2/campaigns/dnc", { method: "POST", body: JSON.stringify({ phones: [new FormData(e.target).get("phone")] }) });
    renderSettings();
  });
  contentEl.querySelectorAll("[data-del-dnc]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/v2/campaigns/dnc?phone=${encodeURIComponent(btn.dataset.delDnc)}`, { method: "DELETE" });
      renderSettings();
    });
  });
}

async function render() {
  if (activeAbort) activeAbort.abort();
  const thisAbort = new AbortController();
  activeAbort = thisAbort;
  const { signal } = thisAbort;

  let me;
  try {
    me = await apiFetch("/api/auth/me", { signal });
    if (activeAbort !== thisAbort) return;
    document.getElementById("auth-gate-style")?.remove();
    await syncWorkspaceChrome(me);
  } catch (err) {
    if (activeAbort !== thisAbort) return;
    document.getElementById("auth-gate-style")?.remove();
    if (err.status === 401 || /not authenticated|unauthorized|invalid.*token|expired|revoked/i.test(err.message || "")) {
      setToken("");
      localStorage.removeItem("voicely-refresh-token");
      const nextUrl = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace(`/login?next=${nextUrl}`);
      return;
    }
    if (statusEl) statusEl.textContent = "Connection issue";
    contentEl.innerHTML = `<div class="card"><h3>Unable to load workspace</h3><p class="muted">${esc(err.message || "Session check timed out.")}</p><button class="btn btn-primary btn-voicely" type="button" onclick="window.location.reload()">Retry</button></div>`;
    return;
  }

  try {
    if (activeTab === "overview") await renderOverview(me, signal);
    else if (activeTab === "agents") await (selectedAgentId ? renderAgentWorkspace() : renderAgents());
    else if (activeTab === "voice_studio") await renderVoiceStudio();
    else if (activeTab === "leads") await renderLeadsWorkspace(contentEl, render);
    else if (activeTab === "crm_ops") await renderCrmDirectoryWorkspace(contentEl, render);
    else if (activeTab === "calls") await renderConversationsWorkspace(contentEl);
    else if (activeTab === "campaigns") await renderCampaignsWorkspace(contentEl, render);
    else if (activeTab === "numbers") await renderNumbers();
    else if (activeTab === "knowledge") await renderKnowledgeWorkspace(contentEl, render);
    else if (activeTab === "analytics") await renderAnalyticsWorkspace(contentEl);
    else if (activeTab === "integrations") await renderIntegrationsWorkspace(contentEl, render);
    else if (activeTab === "team") await renderTeamWorkspace(contentEl, me, render);
    else if (activeTab === "billing") await renderBillingWorkspace(contentEl, me, { rerender: render });
    else if (activeTab === "settings") await renderSettings();
    else if (activeTab === "developers") await renderDevelopersWorkspace(contentEl, currentOrgId, render);
    else if (activeTab === "support") await renderSupportWorkspace(contentEl, render);
  } catch (err) {
    if (activeAbort !== thisAbort || err.name === "AbortError") return;
    if (err.status === 401) {
      setToken("");
      const nextUrl = encodeURIComponent(window.location.pathname + window.location.search);
      window.location.replace(`/login?next=${nextUrl}`);
      return;
    }
    contentEl.innerHTML = `<div class="card"><h3>${err.status === 403 ? "Access restricted" : "Error loading view"}</h3><p class="muted">${esc(err.message)}</p></div>`;
  }
}

document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => selectTab(btn.dataset.tab));
});
document.getElementById("sidebar-add-credits-btn")?.addEventListener("click", () => selectTab("billing"));
apiFetch("/api/v2/billing/summary").then((b) => {
  const bal = Number(b?.wallet?.available_balance ?? b?.wallet?.balance_inr ?? b?.balance_inr ?? 0);
  const vEl = document.getElementById("sidebar-credits-value");
  const mEl = document.getElementById("sidebar-credits-mins");
  if (vEl) vEl.textContent = `₹${bal.toFixed(0)}`;
  if (mEl) mEl.textContent = `${Math.max(0, Math.floor(bal / 5))}–${Math.max(0, Math.floor(bal / 4))} min of calls`;
}).catch(() => {});

initChrome();
selectTab(activeTab);
