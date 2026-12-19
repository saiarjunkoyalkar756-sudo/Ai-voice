import { apiFetch, esc, setToken } from "/static/shared/api.js?v=20261218d";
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
  renderTeamWorkspace,
} from "/static/client-crm/workspace-ops.js?v=20261218d";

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
      <div class="muted" style="font-size:12.5px" data-lc-status>Runs live over LiveKit WebRTC right inside your Voicely dashboard — no phone credits required.</div>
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
    if (ui.status) ui.status.textContent = "Provisioning agent-scoped LiveKit room…";
    try {
      const data = await apiFetch(`/api/demo-token?agent_id=${encodeURIComponent(agentObj.id)}`);
      if (!data.token || !data.url) throw new Error(data.detail || "Missing LiveKit room token");
      const LK = window.LivekitClient;
      if (!LK?.Room) throw new Error("LiveKit WebRTC client is still loading — try again in a second.");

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
    ["4. Select Voice & Language", agents.some((a) => a.tts_voice_id), "agents"],
    ["5. Import Sarvam Phone Number", numbers.length > 0, "numbers"],
    ["6. Assign Number to Agent", numbers.some((n) => n.assigned_agent_id), "numbers"],
    ["7. Place Confirmed / WebRTC Test Call", ov.total_calls > 0, "agents"],
    ["8. Import Leads CSV", leads.length > 0, "leads"],
    ["9. Create First Campaign", campList.length > 0, "campaigns"],
  ];
  const completedCount = wizardSteps.filter((w) => w[1]).length;

  contentEl.innerHTML = `
    <section class="vk-briefing" aria-live="polite">
      <div class="vk-briefing-glow" aria-hidden="true"></div>
      <p class="vk-briefing-greeting">${greetingLine()}</p>
      <h2 class="vk-briefing-line">${ov.total_leads} lead${ov.total_leads === 1 ? "" : "s"} in your pipeline — ${ov.total_calls} call${ov.total_calls === 1 ? "" : "s"} handled.</h2>
      <p class="vk-briefing-sub">Plan: ${esc(bill.plan.name)} (${esc(bill.minutes_used)} / ${esc(bill.included_minutes)} included minutes · Wallet: ${esc(bill.currency)} ${esc(bill.wallet?.available_balance)}).</p>
    </section>

    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Calls</span><strong class="metric-value">${esc(crmSum.calls_made ?? ov.total_calls)}</strong><span class="metric-meta">${esc(crmSum.successful_calls ?? 0)} ok · ${esc(crmSum.failed_calls ?? 0)} failed · ${esc(ov.total_minutes)}m</span></div>
      <div class="metric-cell"><span class="section-label">Contacts &amp; Leads</span><strong class="metric-value">${esc(crmSum.total_contacts ?? 0)} / ${esc(crmSum.total_leads ?? ov.total_leads)}</strong><span class="metric-meta">${esc(crmSum.new_leads ?? 0)} new · ${esc(crmSum.open_follow_ups ?? 0)} follow-ups</span></div>
      <div class="metric-cell"><span class="section-label">AI Employees</span><strong class="metric-value">${agents.length}</strong><span class="metric-meta">${numbers.length} numbers · ${esc(crmSum.active_campaigns ?? 0)} active campaigns</span></div>
      <div class="metric-cell"><span class="section-label">Campaigns</span><strong class="metric-value">${campList.length}</strong><span class="metric-meta">${campList.filter((c) => c.status === "running").length} active</span></div>
    </div>

    <div class="card">
      <div class="card-header-row" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:12px">
        <div><span class="section-label">9-Step Launch Checklist</span><h3 style="margin:2px 0 0">First-Login Onboarding Wizard (${completedCount}/9 complete)</h3></div>
        <button type="button" class="btn btn-primary btn-sm btn-voicely" id="wizard-go-next">${agents.length ? "Open AI Employees →" : "Hire AI Employee →"}</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px">
        ${wizardSteps.map(([label, done, targetTab]) => `
          <button type="button" class="card" data-wiz-tab="${esc(targetTab)}" style="padding:10px 12px;margin:0;text-align:left;cursor:pointer;border-left:4px solid ${done ? "#10b981" : "#6366f1"}">
            <strong style="font-size:12.5px">${done ? "✓ " : ""}${esc(label)}</strong>
          </button>`).join("")}
      </div>
    </div>`;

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
  const languageOptions = (catalogRes.languages || [{ code: "en-in", label: "English (India)" }, { code: "hi", label: "Hindi" }, { code: "te", label: "Telugu" }]).slice(0, 12);

  contentEl.innerHTML = `
    <div id="agent-ready-banner"></div>
    <div class="card">
      <div class="card-header-row" style="margin-bottom:8px">
        <div><span class="section-label">Guided AI Employee Setup</span><h3 style="margin:4px 0 0">Answer Setup Questions or Pick an Industry Template</h3></div>
        <span class="tag tag-info">Voicely Builder</span>
      </div>
      <p class="muted" style="margin:4px 0 10px;font-size:12.5px">Click any industry template below to prefill answers, customize your questions, generate your AI Employee, and launch a <strong>Browser Demo Call</strong> immediately.</p>
      <div class="vk-template-grid">
        ${templates.map((t) => `
          <button type="button" class="card" data-tpl-id="${esc(t.id)}">
            <strong style="font-size:13px">${esc(t.name)}</strong>
            <span class="muted" style="display:block;font-size:11.5px">${esc(t.purpose.slice(0, 72))}…</span>
          </button>`).join("")}
      </div>
      <form id="create-agent-form" style="display:grid;gap:12px;margin-top:12px">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
          <label class="field"><span>Q1. What is your Business / Brand Name?</span><input class="input" name="business_name" placeholder="e.g. Green Park Realty" required /></label>
          <label class="field"><span>Q2. What should your AI Employee be named?</span><input class="input" name="agent_name" placeholder="e.g. Priya" required /></label>
        </div>
        <label class="field"><span>Q3. What should this AI employee do on calls? (Goal &amp; workflow)</span>
          <textarea class="input" name="description" rows="2" minlength="10" maxlength="8000" placeholder="Greet leads politely, qualify budget and location, answer verified questions, and book an appointment." required></textarea>
        </label>
        <label class="field"><span>Q4. How should the agent greet callers?</span>
          <input class="input" name="greeting" placeholder="Namaste! Thanks for calling. How can I help you today?" />
        </label>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px">
          <label class="field"><span>Q5. Key questions the agent must ask callers</span>
            <textarea class="input" name="qualification_questions" rows="2" placeholder="What is your budget?&#10;Which location or branch do you prefer?"></textarea>
          </label>
          <label class="field"><span>Q6. Rules &amp; when to escalate to a human</span>
            <textarea class="input" name="escalation_rule" rows="2" placeholder="Never invent unverified prices or discounts; escalate urgent complaints to a manager."></textarea>
          </label>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end">
          <label class="field"><span>Primary Language</span><select class="input" name="language">${languageOptions.map((l) => `<option value="${esc(l.code)}">${esc(l.label)}</option>`).join("")}</select></label>
          <label class="field"><span>Voice</span>
            <select class="input" name="voice" id="builder-voice-select">
              ${voiceOptions.map((v) => `<option value="${esc(v.provider)}|${esc(v.id)}">${esc(v.name)} (${esc(v.gender || "neutral")}${v.quality ? ` · ${esc(v.quality)}` : ""})</option>`).join("") || `<option value="sarvam|kavya">Kavya (female)</option>`}
            </select>
          </label>
          <button type="button" class="btn btn-secondary" id="preview-voice-btn">▶ Preview Voice</button>
          <button class="btn btn-primary btn-voicely btn-voicely--soft" type="submit">Create &amp; Unlock Browser Demo</button>
        </div>
        <div id="create-agent-status" class="muted" style="margin-top:4px" role="status"></div>
      </form>
    </div>

    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:14px">
      ${agents.map((a) => `
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:start;gap:8px">
            <h3 style="margin:0">${esc(a.name || a.id)}</h3>
            <span class="tag ${a.is_active ? "tag-ok" : "tag-muted"}">${esc(a.metadata?.lifecycle_state || (a.is_active ? "published" : "draft"))}</span>
          </div>
          <p class="muted" style="margin:6px 0">${esc((a.languages || ["en-in"]).join(", "))} · ${esc(a.tts_voice_id || "kavya")}</p>
          <p class="muted" style="font-size:13px">${esc(a.purpose || a.description || "AI Voice Employee")}</p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
            <button type="button" class="btn btn-primary btn-voicely btn-sm" data-demo-agent="${esc(a.id)}">Browser Demo Call</button>
            <button type="button" class="btn btn-secondary btn-sm" data-open-agent="${esc(a.id)}">Open Workspace →</button>
          </div>
        </div>`).join("") || `<div class="card muted">No AI employees created yet. Answer the setup questions above to build your first agent.</div>`}
    </div>`;

  contentEl.querySelectorAll("[data-tpl-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = templates.find((x) => x.id === btn.dataset.tplId);
      if (!t) return;
      const bizEl = contentEl.querySelector("input[name=business_name]");
      const nameEl = contentEl.querySelector("input[name=agent_name]");
      const descEl = contentEl.querySelector("textarea[name=description]");
      const greetEl = contentEl.querySelector("input[name=greeting]");
      const qEl = contentEl.querySelector("textarea[name=qualification_questions]");
      const escEl = contentEl.querySelector("textarea[name=escalation_rule]");
      const langEl = contentEl.querySelector("select[name=language]");
      const voiceEl = document.getElementById("builder-voice-select");
      if (bizEl && !bizEl.value.trim()) bizEl.value = currentOrgName || `${t.name} Team`;
      if (nameEl && !nameEl.value.trim()) nameEl.value = `${t.name.split(" ")[0]} AI`;
      if (descEl) { descEl.value = t.description; descEl.focus(); }
      if (greetEl) greetEl.value = `Namaste! Welcome to ${bizEl?.value || currentOrgName || t.name}. I am ${nameEl?.value || "your AI assistant"} — how can I assist you today?`;
      if (qEl) qEl.value = (t.qualification_questions || []).join("\n");
      if (escEl) escEl.value = t.compliance_message || "Never invent unverified quotes; escalate complex requests to a human specialist.";
      if (langEl && [...langEl.options].some((o) => o.value === t.language)) langEl.value = t.language;
      const targetVoice = `${t.tts_provider}|${t.tts_voice_id}`;
      if (voiceEl && [...voiceEl.options].some((o) => o.value === targetVoice)) voiceEl.value = targetVoice;
    });
  });

  document.getElementById("preview-voice-btn")?.addEventListener("click", async () => {
    const sel = document.getElementById("builder-voice-select");
    const val = sel?.value || "sarvam|kavya";
    const [provider, voice_id] = val.split("|");
    const voiceLabel = sel?.options?.[sel.selectedIndex]?.textContent || voice_id;
    const lang = contentEl.querySelector("select[name=language]")?.value || "en-in";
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
    const voiceParts = String(fd.get("voice") || "sarvam|kavya").split("|");
    const qList = String(fd.get("qualification_questions") || "")
      .split(/\n|;/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (status) status.textContent = "Generating AI employee from your setup answers…";
    if (submitBtn) submitBtn.disabled = true;
    try {
      const created = await apiFetch("/api/agents/create-from-description", {
        method: "POST",
        body: JSON.stringify({
          description: fd.get("description"),
          use_cases: ["lead qualification", "appointment booking", "CRM summary"],
          language: fd.get("language"),
          tts_provider: voiceParts[0],
          tts_voice_id: voiceParts[1],
          business_name: fd.get("business_name"),
          agent_name: fd.get("agent_name"),
          greeting: fd.get("greeting") || null,
          qualification_questions: qList,
          escalation_rule: fd.get("escalation_rule") || null,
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
    panel.innerHTML = `<div class="card"><h3>Voice &amp; Language</h3><p class="muted">Voice: <strong>${esc(agent.tts_voice_id || "kavya")}</strong> · Languages: ${esc((agent.languages || []).join(", "))}</p></div>`;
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
          <span class="section-label">LiveKit WebRTC</span>
          <h3 style="margin:2px 0 6px">Live Browser Voice Call</h3>
          <p class="muted" style="margin:0 0 12px;font-size:13px">Talk directly to <strong>${esc(agent.name || "this agent")}</strong> inside your dashboard — zero page redirects and zero PSTN credits used.</p>
          <div id="agent-inline-livecall"></div>
        </div>
        <form id="sip-outbound-test-form" class="card">
          <span class="section-label">LiveKit SIP / Twilio</span>
          <h3 style="margin:2px 0 6px">Outbound Phone Call (No Sarvam)</h3>
          <p class="muted">Dial any phone number directly via your configured LiveKit SIP / Twilio trunk (<code>OUTBOUND_TRUNK_ID</code>). Est. 2-min cost: <strong>${esc(est.currency || "INR")} ${esc(est.estimated_total || "7.98")}</strong>.</p>
          <label class="field"><span>Destination Number</span><input class="input" name="phone" placeholder="+919876543210" required /></label>
          <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" name="confirmed" required /> <span>I confirm placing a live PSTN call and accept credit usage.</span></label>
          <button class="btn btn-primary btn-voicely" type="submit">Call via LiveKit SIP</button>
          <div id="sip-test-status" class="muted" style="margin-top:8px"></div>
        </form>
        <form id="sarvam-confirmed-test-form" class="card">
          <h3>Sarvam Phone Test Call (Confirmation Required)</h3>
          <p class="muted">Need a live PSTN number? ${assignedNum ? `Using assigned DID <strong>${esc(assignedNum.e164_number)}</strong>.` : `Buy a ₹549 Sarvam number &amp; assign it to go live.`} Est. 2-min cost: <strong>${esc(est.currency || "INR")} ${esc(est.estimated_total || "7.98")}</strong>.</p>
          ${!assignedNum ? `<button type="button" class="btn btn-secondary btn-sm" id="test-buy-number-btn" style="margin-bottom:10px">Buy ₹549 Number &amp; Assign →</button>` : ""}
          <label class="field"><span>From Number</span><select class="input" name="from_number">${numbers.map((n) => `<option value="${esc(n.e164_number)}" ${String(n.assigned_agent_id || "") === String(selectedAgentId) ? "selected" : ""}>${esc(n.e164_number)}</option>`).join("") || `<option value="">Buy a ₹549 Sarvam number first</option>`}</select></label>
          <label class="field"><span>Destination Number (E.164)</span><input class="input" name="to_number" placeholder="+919876543210" required /></label>
          <label style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" name="confirmed" required /> <span>I confirm placing a real Sarvam call and accept credit usage.</span></label>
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
          <thead><tr><th>Number</th><th>Type &amp; Carrier</th><th>Monthly Rental</th><th>Assign AI Employee</th><th>Action</th></tr></thead>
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
                  <td><span class="tag tag-muted">${numType === "mobile" ? "Mobile" : "Landline"}</span> · ${esc(pn.provider)} · ${esc(pn.country || "IN")}</td>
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
          <thead><tr><th>Number</th><th>Provider</th><th>Assigned Agent</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${numbers.map((n) => `
              <tr>
                <td><strong>${esc(n.e164_number)}</strong>${n.from_pool ? ` <span class="tag tag-info">Pool ₹${esc(n.pool_price_inr || "549.00")}</span>` : ""}</td>
                <td>${esc(n.provider)}</td>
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
              </tr>`).join("") || `<tr><td colspan="5" class="muted">No workspace phone numbers yet. Buy one from the ₹549 pool above or import your own Sarvam DID below.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>

    <form id="import-sarvam-number-form" class="card">
      <div class="card-head-brand" style="margin-bottom:8px"><span class="section-label">Bring Your Own DID</span><h3>Import Already-Owned Sarvam Number</h3></div>
      <p class="muted" style="margin:0 0 10px;font-size:12.5px">${esc(sarvamInfo.message || "Purchase the number in Sarvam Console, then import it here.")}</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Number (E.164)</span><input class="input" name="e164_number" placeholder="+919876543210" pattern="\\+[1-9][0-9]{7,14}" required /></label>
        <label class="field"><span>Assign Agent (optional)</span><select class="input" name="assigned_agent_id"><option value="">Unassigned</option>${agentOpts}</select></label>
        <button class="btn btn-secondary" type="submit">Import Sarvam Number</button>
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
            `Sarvam Number ${e164} (₹${priceStr}/mo)`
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

initChrome();
selectTab(activeTab);
