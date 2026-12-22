import { apiFetch, esc } from "/static/shared/api.js?v=20261218d";

const LEAD_STATUSES = [
  "new",
  "contacted",
  "interested",
  "qualified",
  "booked",
  "not_interested",
  "callback_requested",
  "wrong_number",
  "do_not_call",
  "converted",
  "failed",
  "won",
  "lost",
];

let leadsViewMode = "list";
let leadsSearchTerm = "";

export async function renderLeadsWorkspace(contentEl, rerender) {
  const { leads = [] } = await apiFetch("/api/v2/leads");
  const searchable = (l) => `${l.name || ""} ${l.phone || ""} ${l.email || ""} ${l.source || ""} ${l.stage || ""}`.toLowerCase();
  const visible = leads.filter((l) => !leadsSearchTerm || searchable(l).includes(leadsSearchTerm));

  contentEl.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px">
      <form id="add-lead-form" class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">CRM</span><h3>Add Lead</h3></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
          <label class="field"><span>Name</span><input class="input" name="name" placeholder="Prospect name" required /></label>
          <label class="field"><span>Phone (E.164)</span><input class="input" name="phone" placeholder="+919876543210" required /></label>
          <label class="field"><span>Email</span><input class="input" name="email" type="email" placeholder="name@company.com" /></label>
          <label class="field"><span>Consent</span>
            <select class="input" name="consent_status">
              <option value="granted">Granted</option>
              <option value="pending">Pending</option>
              <option value="revoked">Revoked (DNC)</option>
            </select>
          </label>
        </div>
        <button class="btn btn-primary btn-voicely btn-voicely--soft" style="margin-top:10px" type="submit">+ Add Lead</button>
      </form>

      <form id="csv-import-form" class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Bulk Import</span><h3>CSV Upload &amp; Column Mapping</h3></div>
        <label class="field"><span>Upload .csv or paste CSV rows</span><input class="input input-sm" type="file" id="csv-file-input" accept=".csv,text/csv" /></label>
        <textarea class="input" name="csv_text" id="csv-text-area" rows="3" placeholder="full_name,mobile,email&#10;Rohan,+919811122233,rohan@example.com"></textarea>
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-top:8px">
          <label class="field"><span>Name Col</span><input class="input input-sm" name="col_name" value="name" /></label>
          <label class="field"><span>Phone Col</span><input class="input input-sm" name="col_phone" value="phone" /></label>
          <label class="field"><span>Email Col</span><input class="input input-sm" name="col_email" value="email" /></label>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px">
          <span id="csv-import-status" class="muted" style="font-size:12px"></span>
          <button class="btn btn-secondary btn-sm" type="submit">Import CSV</button>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-header-row" style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
        <h3 style="margin:0" id="leads-count">Leads &amp; Pipeline (${visible.length}${visible.length !== leads.length ? ` of ${leads.length}` : ""})</h3>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <input class="input input-sm" id="leads-search" type="search" value="${esc(leadsSearchTerm)}" placeholder="Search leads…" aria-label="Search leads" />
          <button type="button" class="btn btn-sm ${leadsViewMode === "list" ? "btn-primary btn-voicely btn-voicely--soft" : "btn-secondary"}" id="leads-view-list">List</button>
          <button type="button" class="btn btn-sm ${leadsViewMode === "pipeline" ? "btn-primary btn-voicely btn-voicely--soft" : "btn-secondary"}" id="leads-view-pipe">Pipeline</button>
          <a class="btn btn-secondary btn-sm" href="/api/v2/leads/export.csv" target="_blank" rel="noopener">Export CSV</a>
        </div>
      </div>
      ${leadsViewMode === "pipeline" ? `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
          ${["new", "contacted", "interested", "qualified", "booked", "converted", "do_not_call"].map((st) => {
            const col = visible.filter((l) => l.stage === st);
            return `<div style="background:var(--bg-subtle,rgba(0,0,0,0.03));border-radius:12px;padding:10px">
              <div class="section-label" style="margin-bottom:8px">${esc(st)} (${col.length})</div>
              ${col.map((l) => `<div class="card" style="padding:10px;margin-bottom:6px;cursor:pointer" data-view-lead="${esc(l.id)}"><strong style="font-size:13px">${esc(l.name)}</strong><div class="muted" style="font-size:12px">${esc(l.phone)}</div></div>`).join("") || `<div class="muted" style="font-size:12px">Empty</div>`}
            </div>`;
          }).join("")}
        </div>
      ` : `
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Phone</th><th>Stage</th><th>Consent / DNC</th><th>Source</th></tr></thead>
          <tbody>
            ${visible.map((l) => `
              <tr data-view-lead="${esc(l.id)}">
                <td><strong>${esc(l.name)}</strong><div class="muted" style="font-size:12px">${esc(l.email || "")}</div></td>
                <td>${esc(l.phone)}</td>
                <td>
                  <select class="input input-sm" data-lead-stage="${esc(l.id)}">
                    ${LEAD_STATUSES.map((st) => `<option value="${st}" ${l.stage === st ? "selected" : ""}>${st}</option>`).join("")}
                  </select>
                </td>
                <td><span class="tag ${l.dnc || l.stage === "do_not_call" ? "tag-warn" : "tag-ok"}">${l.dnc || l.stage === "do_not_call" ? "DNC Blocked" : esc(l.consent_status || l.metadata?.consent_status || "granted")}</span></td>
                <td><span class="tag tag-info">${esc(l.source)}</span></td>
              </tr>`).join("") || `<tr><td colspan="5" class="muted">No leads found. Add or import CSV leads above.</td></tr>`}
          </tbody>
        </table>
      </div>`}
    </div>
    <div id="lead-details" class="card"><p class="muted">Select a lead row to inspect timeline &amp; follow-up notes.</p></div>`;

  document.getElementById("csv-file-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const area = document.getElementById("csv-text-area");
    if (area) area.value = text;
  });

  document.getElementById("csv-import-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const box = document.getElementById("csv-import-status");
    if (box) box.textContent = "Importing & normalizing phones…";
    try {
      const res = await apiFetch("/api/v2/leads/import-csv", {
        method: "POST",
        body: JSON.stringify({
          csv_text: fd.get("csv_text") || "",
          column_map: {
            name: fd.get("col_name") || "name",
            phone: fd.get("col_phone") || "phone",
            email: fd.get("col_email") || "email",
          },
        }),
      });
      if (box) box.textContent = `Imported ${res.imported_count}, skipped ${res.duplicate_count} dupes, ${res.error_count} errors.`;
      await rerender();
    } catch (err) {
      if (box) box.textContent = err.message;
    }
  });

  document.getElementById("leads-search")?.addEventListener("input", (ev) => {
    leadsSearchTerm = String(ev.target.value || "").toLowerCase().trim();
    const pos = ev.target.selectionStart || 0;
    rerender().then(() => {
      const el = document.getElementById("leads-search");
      if (el) {
        el.focus();
        try { el.setSelectionRange(pos, pos); } catch {}
      }
    });
  });
  document.getElementById("leads-view-list")?.addEventListener("click", () => { leadsViewMode = "list"; rerender(); });
  document.getElementById("leads-view-pipe")?.addEventListener("click", () => { leadsViewMode = "pipeline"; rerender(); });
  document.getElementById("add-lead-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/leads", {
      method: "POST",
      body: JSON.stringify({
        name: fd.get("name"),
        phone: fd.get("phone"),
        email: fd.get("email") || "",
        consent_status: fd.get("consent_status") || "granted",
        dnc: fd.get("consent_status") === "revoked",
      }),
    });
    await rerender();
  });

  contentEl.querySelectorAll("[data-lead-stage]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      await apiFetch(`/api/v2/leads/${sel.dataset.leadStage}/stage`, {
        method: "PATCH",
        body: JSON.stringify({ stage: sel.value }),
      });
      await rerender();
    });
  });

  contentEl.querySelectorAll("[data-view-lead]").forEach((row) => {
    row.addEventListener("click", async (ev) => {
      if (ev.target.closest("select")) return;
      const lead = leads.find((item) => item.id === row.dataset.viewLead);
      if (!lead) return;
      const details = document.getElementById("lead-details");
      if (!details) return;
      const { activities = [] } = await apiFetch(`/api/v2/crm/activities?lead_id=${encodeURIComponent(lead.id)}`);
      details.innerHTML = `
        <div class="card-header-row" style="margin-bottom:10px">
          <div><h3 style="margin:0">${esc(lead.name)}</h3><p class="muted" style="margin:2px 0 0">${esc(lead.phone)} ${lead.email ? `· ${esc(lead.email)}` : ""}</p></div>
          <div style="display:flex;gap:8px;align-items:center">
            ${lead.phone ? `<button type="button" class="btn btn-primary btn-voicely btn-sm" id="call-lead-sip-btn">Call Lead</button>` : ""}
            <span class="tag tag-info">${esc(lead.stage)}</span>
          </div>
        </div>
        <div id="lead-call-status" class="muted" style="margin-bottom:8px;font-size:12.5px"></div>
        <form id="lead-note-form" style="display:flex;gap:8px;margin-bottom:12px">
          <input class="input" name="summary" placeholder="Add call follow-up note…" required />
          <button class="btn btn-primary btn-sm" type="submit">Add Note</button>
        </form>
        ${activities.map((a) => `<div class="card" style="padding:10px;margin-bottom:6px"><strong>${esc(a.activity_type || "note")}</strong> <span class="muted" style="font-size:12px">${esc(a.created_at || "")}</span><p style="margin:4px 0 0">${esc(a.summary)}</p></div>`).join("") || `<p class="muted">No logged activities yet.</p>`}`;
      document.getElementById("call-lead-sip-btn")?.addEventListener("click", async () => {
        const st = document.getElementById("lead-call-status");
        if (st) st.textContent = `Placing outbound call to ${lead.phone}…`;
        try {
          const res = await apiFetch("/api/call/single", {
            method: "POST",
            body: JSON.stringify({ phone: lead.phone }),
          });
          if (st) st.textContent = res.status === "ok" ? `Dispatched: ${res.call_id} (room ${res.room})` : (res.message || "Call failed");
        } catch (err) {
          if (st) st.textContent = `Blocked: ${err.message}`;
        }
      });
      document.getElementById("lead-note-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const summary = new FormData(e.target).get("summary");
        await apiFetch("/api/v2/crm/activities", { method: "POST", body: JSON.stringify({ lead_id: lead.id, activity_type: "note", summary }) });
        row.click();
      });
    });
  });
}

export async function renderConversationsWorkspace(contentEl) {
  const { calls = [] } = await apiFetch("/api/v2/calls");
  contentEl.innerHTML = `
    <div class="card" id="live-calls-card" style="border-left:4px solid #10b981">
      <div class="card-header-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
        <div style="display:flex;align-items:center;gap:8px">
          <span class="tag tag-ok">● LIVE</span>
          <h3 style="margin:0">Active Calls &amp; Live Transcripts</h3>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <label style="font-size:12.5px;display:inline-flex;align-items:center;gap:5px;cursor:pointer">
            <input type="checkbox" id="live-transcript-toggle" checked /> Auto-refresh (3s)
          </label>
          <button type="button" class="btn btn-secondary btn-sm" id="live-transcript-refresh">Refresh</button>
        </div>
      </div>
      <div id="live-calls-body" class="muted" style="font-size:13px">Checking active calls…</div>
    </div>

    <div class="card">
      <div class="card-header-row" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px">
        <h3 style="margin:0">Conversations (${calls.length})</h3>
        <div style="display:flex;gap:8px;align-items:center">
          <input class="input input-sm" id="calls-filter-phone" type="search" placeholder="Filter phone or summary…" />
          <a class="btn btn-secondary btn-sm" href="/api/v2/calls/export.csv" target="_blank" rel="noopener">Export CSV</a>
        </div>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Caller</th><th>Direction</th><th>Status</th><th>Duration</th><th>Summary</th><th>Transcript &amp; Audio</th></tr></thead>
          <tbody>
            ${calls.map((c, idx) => `
              <tr data-call-row data-q="${esc((c.caller_phone || c.phone_number || "") + " " + (c.summary || c.call_summary || ""))}">
                <td><strong>${esc(c.caller_phone || c.phone_number || c.phone || "—")}</strong></td>
                <td class="muted">${esc(c.call_direction || c.provider || "inbound")}</td>
                <td><span class="tag tag-info">${esc(c.call_status || c.status || "completed")}</span></td>
                <td>${esc(c.duration_seconds || 0)}s</td>
                <td class="muted">${esc(c.summary || c.call_summary || "—")}</td>
                <td><button type="button" class="btn btn-secondary btn-sm" data-call-idx="${idx}">Inspect</button></td>
              </tr>`).join("") || `<tr><td colspan="6" class="muted">No calls recorded for this organization yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
    <div id="call-drawer" class="card" hidden>
      <div class="card-header-row" style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <h3 style="margin:0">Conversation Detail</h3>
        <button type="button" class="btn btn-secondary btn-sm" id="call-drawer-close">Close</button>
      </div>
      <div id="call-drawer-body"></div>
    </div>`;

  async function refreshLiveCalls() {
    const host = document.getElementById("live-calls-body");
    if (!host) return false;
    try {
      const data = await apiFetch("/api/v2/calls/live");
      const active = data.active_calls || [];
      const tMap = data.transcripts || {};
      if (!active.length) {
        host.innerHTML = `<span class="muted">No live calls in progress right now. Real-time turns appear here automatically during active calls.</span>`;
        return true;
      }
      host.innerHTML = active.map((ac) => {
        const turns = tMap[ac.room_id] || [];
        return `
          <div style="border:1px solid var(--border,#e5e7eb);border-radius:10px;padding:10px 12px;margin-top:8px;background:var(--bg-subtle,rgba(0,0,0,.02))">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <strong>${esc(ac.caller_name || ac.phone || ac.room_id)}</strong>
              <span class="tag tag-ok">Live · ${esc(ac.phone || "")}</span>
            </div>
            <div style="max-height:180px;overflow:auto;font-size:12.5px;display:flex;flex-direction:column;gap:4px">
              ${turns.length ? turns.map((t) => `
                <div><strong>${t.role === "user" ? "Customer" : "AI"}:</strong> ${esc(t.content || "")}</div>
              `).join("") : `<span class="muted">Call connected — listening for speech…</span>`}
            </div>
          </div>`;
      }).join("");
    } catch {
      host.textContent = "Unable to check live call stream.";
    }
    return true;
  }

  await refreshLiveCalls();
  const liveTimer = setInterval(async () => {
    const card = document.getElementById("live-calls-card");
    if (!card || !document.body.contains(card)) {
      clearInterval(liveTimer);
      return;
    }
    const tog = document.getElementById("live-transcript-toggle");
    if (tog && tog.checked) await refreshLiveCalls();
  }, 3000);
  document.getElementById("live-transcript-refresh")?.addEventListener("click", refreshLiveCalls);

  document.getElementById("calls-filter-phone")?.addEventListener("input", (e) => {
    const q = String(e.target.value || "").toLowerCase().trim();
    contentEl.querySelectorAll("[data-call-row]").forEach((tr) => {
      tr.hidden = Boolean(q && !tr.dataset.q.toLowerCase().includes(q));
    });
  });

  const drawer = document.getElementById("call-drawer");
  const drawerBody = document.getElementById("call-drawer-body");
  document.getElementById("call-drawer-close")?.addEventListener("click", () => { if (drawer) drawer.hidden = true; });
  contentEl.querySelectorAll("[data-call-idx]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      let c = calls[Number(btn.dataset.callIdx)];
      if (!c || !drawer || !drawerBody) return;
      drawer.hidden = false;
      drawerBody.innerHTML = `<p class="muted">Loading full transcript &amp; recording…</p>`;
      if (c.id && !c.transcript) {
        try {
          const detail = await apiFetch(`/api/calls/${encodeURIComponent(c.id)}`);
          if (detail?.data) c = { ...c, ...detail.data };
        } catch {}
      }
      const rawStreamUrl = c.recording_stream_url || (c.id && (c.recording_url || c.room_id) ? `/api/calls/${encodeURIComponent(c.id)}/recording` : "");
      const streamUrl = /^(\/(?!\/)|https?:\/\/)/i.test(String(rawStreamUrl || "")) ? String(rawStreamUrl) : "";
      const transcriptText = Array.isArray(c.transcript)
        ? c.transcript.map((t) => `${t.role || t.speaker || "Speaker"}: ${t.content || t.text || ""}`).join("\n")
        : (typeof c.transcript === "string" && c.transcript.trim() ? c.transcript : "No transcript available yet.");

      drawerBody.innerHTML = `
        <p class="muted"><strong>Call ID:</strong> <code>${esc(c.id || "—")}</code> · <strong>Duration:</strong> ${esc(c.duration_seconds || 0)}s</p>
        ${streamUrl
          ? `<audio id="crm-rec-audio" controls style="width:100%;margin:10px 0" src="${esc(streamUrl)}"></audio>`
          : `<p class="muted">No recording attached for this call.</p>`}
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin:8px 0 12px">
          ${streamUrl ? `<button type="button" class="btn btn-primary btn-sm" id="btn-download-rec">Download Recording (.ogg)</button>` : ""}
          <button type="button" class="btn btn-secondary btn-sm" id="btn-download-txt">Download Transcript (.txt)</button>
          <span id="rec-dl-status" class="muted" style="font-size:12px;align-self:center"></span>
        </div>
        <p><strong>AI Summary:</strong> ${esc(c.summary || c.call_summary || "—")}</p>
        <pre style="white-space:pre-wrap;font-size:12.5px;max-height:280px;overflow:auto;background:var(--bg-subtle,rgba(0,0,0,.03));padding:12px;border-radius:8px">${esc(transcriptText)}</pre>`;

      drawer.scrollIntoView({ behavior: "smooth", block: "nearest" });

      document.getElementById("btn-download-rec")?.addEventListener("click", async () => {
        const st = document.getElementById("rec-dl-status");
        if (st) st.textContent = "Downloading recording…";
        try {
          const tok = localStorage.getItem("voicely-token") || "";
          const res = await fetch(`${streamUrl}?download=1`, {
            credentials: "include",
            headers: tok ? { Authorization: `Bearer ${tok}` } : {},
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = objUrl;
          a.download = `voicely-call-${c.id || "recording"}.ogg`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
          if (st) st.textContent = "Recording downloaded.";
        } catch (err) {
          if (st) st.textContent = `Download unavailable: ${err.message}`;
        }
      });

      document.getElementById("btn-download-txt")?.addEventListener("click", () => {
        const content = `Voicely Call Transcript\nCall ID: ${c.id || "-"}\nPhone: ${c.caller_phone || c.phone_number || "-"}\nDuration: ${c.duration_seconds || 0}s\n\nSummary:\n${c.summary || c.call_summary || "-"}\n\nTranscript:\n${transcriptText}\n`;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const objUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = objUrl;
        a.download = `voicely-transcript-${c.id || "call"}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
      });
    });
  });
}

export async function renderCampaignsWorkspace(contentEl, rerender) {
  const [{ campaigns = [] }, { agents = [] }, { numbers = [] }] = await Promise.all([
    apiFetch("/api/v2/campaigns"),
    apiFetch("/api/v2/agents"),
    apiFetch("/api/v2/telephony/numbers"),
  ]);
  contentEl.innerHTML = `
    <form id="create-camp-form" class="card">
      <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Safety-Gated Outreach</span><h3>Create Outbound Campaign</h3></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Campaign Name</span><input class="input" name="name" placeholder="Weekend Site Visit Follow-up" required /></label>
        <label class="field"><span>AI Employee</span>
          <select class="input" name="agent_id">
            ${agents.map((a) => `<option value="${esc(a.id)}">${esc(a.name)}</option>`).join("") || `<option value="default">Default Active Agent</option>`}
          </select>
        </label>
        <label class="field"><span>Caller Number</span>
          <select class="input" name="phone_number_id">
            ${numbers.map((n) => `<option value="${esc(n.id)}">${esc(n.e164_number)} (${esc(n.provider)})</option>`).join("") || `<option value="">Assign number first</option>`}
          </select>
        </label>
        <label class="field"><span>Concurrency (Default 1)</span><input class="input" type="number" name="concurrency" min="1" max="20" value="1" /></label>
        <label class="field"><span>Calling Start</span><input class="input" type="time" name="calling_hours_start" value="09:00" /></label>
        <label class="field"><span>Calling End</span><input class="input" type="time" name="calling_hours_end" value="20:00" /></label>
        <label class="field"><span>Retry Attempts</span><input class="input" type="number" name="retry_attempts" min="0" max="5" value="2" /></label>
        <label class="field"><span>Voicemail Rule</span>
          <select class="input" name="voicemail_behavior"><option value="hangup">Hang up cleanly</option><option value="leave_message">Leave brief greeting</option></select>
        </label>
      </div>
      <label class="field" style="margin-top:10px"><span>Target Phone Numbers (comma-separated E.164 — DNC numbers auto-excluded)</span>
        <input class="input" name="phones" placeholder="+919876543210, +919811122233" required />
      </label>
      <button class="btn btn-primary btn-voicely" style="margin-top:10px" type="submit">+ Create Draft Campaign</button>
    </form>

    <div class="card">
      <div class="card-header-row" style="margin-bottom:12px"><h3>Campaigns (${campaigns.length})</h3></div>
      <div id="campaign-action-msg" class="muted" style="margin-bottom:8px"></div>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Name</th><th>Status</th><th>Eligible</th><th>Est. Spend</th><th>Window &amp; Retries</th><th>Actions</th></tr></thead>
          <tbody>
            ${campaigns.map((c) => `
              <tr>
                <td><strong>${esc(c.name)}</strong><div class="muted" style="font-size:12px">Concurrency: ${esc(c.concurrency || 1)}</div></td>
                <td><span class="tag ${c.status === "running" ? "tag-ok" : "tag-muted"}">${esc(c.status)}</span></td>
                <td>${esc(c.eligible_count ?? (c.contacts || []).filter((x) => x.status === "pending").length)} / ${esc((c.contacts || []).length)}</td>
                <td>₹${esc(c.estimated_total_spend || "0.00")}</td>
                <td class="muted">${esc(c.calling_hours_start || "09:00")}–${esc(c.calling_hours_end || "20:00")} · ${esc(c.retry_attempts ?? 2)} retries</td>
                <td style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="btn btn-secondary btn-sm" data-camp-validate="${esc(c.id)}">Validate</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-camp-id="${esc(c.id)}" data-next="${c.status === "running" ? "paused" : "running"}">${c.status === "running" ? "Pause" : "Launch"}</button>
                  <button type="button" class="btn btn-secondary btn-sm" style="color:#b91c1c" data-camp-stop="${esc(c.id)}">Emergency Stop</button>
                </td>
              </tr>`).join("") || `<tr><td colspan="6" class="muted">No campaigns created yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;

  document.getElementById("create-camp-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const contacts = String(fd.get("phones") || "").split(",").map((p) => p.trim()).filter(Boolean).map((phone) => ({ phone }));
    await apiFetch("/api/v2/campaigns", {
      method: "POST",
      body: JSON.stringify({
        name: fd.get("name"),
        agent_id: fd.get("agent_id"),
        phone_number_id: fd.get("phone_number_id") || "",
        concurrency: Number(fd.get("concurrency") || 1),
        calling_hours_start: fd.get("calling_hours_start") || "09:00",
        calling_hours_end: fd.get("calling_hours_end") || "20:00",
        retry_attempts: Number(fd.get("retry_attempts") || 2),
        voicemail_behavior: fd.get("voicemail_behavior") || "hangup",
        contacts,
      }),
    });
    await rerender();
  });

  const msgBox = document.getElementById("campaign-action-msg");
  contentEl.querySelectorAll("[data-camp-validate]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const res = await apiFetch(`/api/v2/campaigns/${btn.dataset.campValidate}/validate`, { method: "POST" });
      if (msgBox) msgBox.textContent = res.valid ? "Campaign passed pre-launch validation!" : `Blocked: ${(res.reasons || []).join("; ")}`;
    });
  });
  contentEl.querySelectorAll("[data-camp-id]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/v2/campaigns/${btn.dataset.campId}/status`, {
          method: "PATCH",
          body: JSON.stringify({ status: btn.dataset.next, validate_first: btn.dataset.next === "running" }),
        });
        await rerender();
      } catch (err) {
        if (msgBox) msgBox.textContent = err.message;
      }
    });
  });
  contentEl.querySelectorAll("[data-camp-stop]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/v2/campaigns/${btn.dataset.campStop}/emergency-stop`, { method: "POST" });
      await rerender();
    });
  });
}

export async function renderKnowledgeWorkspace(contentEl, rerender) {
  const { documents = [] } = await apiFetch("/api/v2/knowledge");
  contentEl.innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:16px">
      <form id="kb-upload-form" class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Private Storage</span><h3>Upload Document (TXT / CSV / PDF / DOCX)</h3></div>
        <label class="field"><span>Document Title</span><input class="input" name="title" placeholder="Pricing Brochure 2026" required /></label>
        <label class="field"><span>Type</span><select class="input" name="source_type"><option value="txt">TXT</option><option value="csv">CSV</option><option value="pdf">PDF</option><option value="docx">DOCX</option></select></label>
        <label class="field"><span>Choose File (max 10MB)</span><input class="input input-sm" type="file" id="kb-file-input" accept=".txt,.csv,.pdf,.docx" /></label>
        <label class="field"><span>Or Paste Knowledge Text</span><textarea class="input" name="content" id="kb-text-area" rows="3" placeholder="Verified pricing, locations, working hours…"></textarea></label>
        <button class="btn btn-primary btn-voicely" type="submit">Upload &amp; Index</button>
      </form>

      <form id="kb-url-form" class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">SSRF-Protected</span><h3>Ingest Website URL</h3></div>
        <label class="field"><span>Public URL (https://)</span><input class="input" name="url" type="url" placeholder="https://example.com/faq" required /></label>
        <label class="field"><span>Title</span><input class="input" name="title" placeholder="Company FAQ" /></label>
        <button class="btn btn-secondary" type="submit">Fetch &amp; Index URL</button>
        <hr style="margin:14px 0;border:none;border-top:1px solid var(--border,#e5e7eb)" />
        <div style="display:flex;gap:8px;align-items:end;flex-wrap:wrap">
          <label class="field" style="flex:1;min-width:180px;margin:0"><span>Test Knowledge Grounding</span><input class="input" id="kb-query-input" placeholder="Ask e.g. site visit hours?" /></label>
          <button type="button" class="btn btn-primary btn-sm" id="kb-search-btn">Search</button>
        </div>
        <div id="kb-search-results" class="muted" style="margin-top:10px;font-size:12.5px"></div>
      </form>
    </div>

    <div class="card">
      <h3 style="margin:0 0 12px">Indexed Documents (${documents.length})</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Title</th><th>Type</th><th>Chunks</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${documents.map((d) => `
              <tr>
                <td><strong>${esc(d.title)}</strong><div class="muted" style="font-size:12px">${esc(d.source_uri || "")}</div></td>
                <td>${esc(d.source_type)}</td>
                <td>${esc(d.chunk_count)}</td>
                <td><span class="tag ${d.status === "indexed" ? "tag-ok" : "tag-muted"}">${esc(d.status)}</span></td>
                <td style="display:flex;gap:6px">
                  <button type="button" class="btn btn-secondary btn-sm" data-kb-reprocess="${esc(d.id)}">Reprocess</button>
                  <button type="button" class="btn btn-secondary btn-sm" data-kb-del="${esc(d.id)}">Delete</button>
                </td>
              </tr>`).join("") || `<tr><td colspan="5" class="muted">No training documents uploaded yet.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>`;

  let uploadedBase64 = "";
  document.getElementById("kb-file-input")?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = new Uint8Array(await file.arrayBuffer());
    let bin = "";
    buf.forEach((b) => { bin += String.fromCharCode(b); });
    uploadedBase64 = btoa(bin);
  });

  document.getElementById("kb-upload-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/knowledge/upload", {
      method: "POST",
      body: JSON.stringify({
        title: fd.get("title"),
        source_type: fd.get("source_type"),
        content: fd.get("content") || "",
        content_base64: uploadedBase64,
      }),
    });
    await rerender();
  });

  document.getElementById("kb-url-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/knowledge/url", {
      method: "POST",
      body: JSON.stringify({ url: fd.get("url"), title: fd.get("title") || "" }),
    });
    await rerender();
  });

  document.getElementById("kb-search-btn")?.addEventListener("click", async () => {
    const q = document.getElementById("kb-query-input")?.value || "";
    const out = document.getElementById("kb-search-results");
    if (!out) return;
    const res = await apiFetch("/api/v2/knowledge/search", { method: "POST", body: JSON.stringify({ query: q }) });
    out.innerHTML = res.grounding_available
      ? res.hits.map((h) => `<div style="margin-bottom:6px"><strong>[${esc(h.title)} #${h.chunk_index}]</strong> ${esc(h.excerpt.slice(0, 180))}…</div>`).join("")
      : `<em>${esc(res.guidance)}</em>`;
  });

  contentEl.querySelectorAll("[data-kb-reprocess]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/v2/knowledge/${btn.dataset.kbReprocess}/reprocess`, { method: "POST" });
      await rerender();
    });
  });
  contentEl.querySelectorAll("[data-kb-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      await apiFetch(`/api/v2/knowledge/${btn.dataset.kbDel}`, { method: "DELETE" });
      await rerender();
    });
  });
}

export async function renderAnalyticsWorkspace(contentEl) {
  const data = await apiFetch("/api/v2/analytics/detailed");
  const s = data.summary || {};
  contentEl.innerHTML = `
    <div style="display:flex;justify-content:flex-end;margin-bottom:12px">
      <a class="btn btn-secondary btn-sm" href="/api/v2/analytics/export.csv" target="_blank" rel="noopener">Export Analytics CSV</a>
    </div>
    <div class="metric-strip card">
      <div class="metric-cell"><span class="section-label">Total Calls</span><strong class="metric-value">${esc(s.total_calls ?? 0)}</strong><span class="metric-meta">${esc(s.answer_rate ?? 0)}% answer rate</span></div>
      <div class="metric-cell"><span class="section-label">Avg Duration</span><strong class="metric-value">${esc(s.avg_duration_seconds ?? 0)}s</strong><span class="metric-meta">${esc(s.connected_calls ?? 0)} connected</span></div>
      <div class="metric-cell"><span class="section-label">Qualified Leads</span><strong class="metric-value">${esc(s.qualified_leads ?? 0)}</strong><span class="metric-meta">${esc(s.conversion_rate ?? 0)}% conversion</span></div>
      <div class="metric-cell"><span class="section-label">Credits Used</span><strong class="metric-value">₹${esc(s.credits_used ?? "0.00")}</strong><span class="metric-meta">₹${esc(s.cost_per_qualified_lead ?? 0)} / qualified</span></div>
    </div>
    <div class="bento-grid">
      <div class="card">
        <h3>Conversion Funnel</h3>
        ${(data.funnel || []).map((f) => `<div style="margin:10px 0"><div style="display:flex;justify-content:space-between;font-size:13px"><span>${esc(f.stage)}</span><strong>${esc(f.count)}</strong></div><div style="height:8px;border-radius:99px;background:rgba(16,185,129,.14);margin-top:5px"><div style="height:8px;border-radius:99px;background:#10b981;width:${Math.min(100, Math.max(8, Number(f.count || 0) * 10))}%"></div></div></div>`).join("")}
      </div>
      <div class="card">
        <h3>Calls by Outcome</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Outcome</th><th>Count</th></tr></thead><tbody>
          ${Object.entries(data.calls_by_outcome || {}).map(([k, v]) => `<tr><td>${esc(k)}</td><td><strong>${esc(v)}</strong></td></tr>`).join("") || `<tr><td colspan="2" class="muted">No call outcomes yet.</td></tr>`}
        </tbody></table></div>
      </div>
    </div>`;
}

export async function renderIntegrationsWorkspace(contentEl, rerender) {
  let integrations = [];
  let audit = [];
  try {
    const [intRes, audRes] = await Promise.all([
      apiFetch("/api/v2/integrations"),
      apiFetch("/api/v2/integrations/audit").catch(() => ({ audit: [] })),
    ]);
    integrations = intRes.integrations || [];
    audit = audRes.audit || [];
  } catch (err) {
    contentEl.innerHTML = `<div class="card"><h3>Integrations</h3><p class="muted" style="margin:8px 0">${esc(err.message || "Could not load integrations right now.")}</p><button type="button" class="btn btn-secondary btn-sm" id="integ-retry">Retry</button></div>`;
    document.getElementById("integ-retry")?.addEventListener("click", () => rerender());
    return;
  }
  contentEl.innerHTML = `
    <div id="integ-status" class="muted" style="margin-bottom:10px"></div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:14px">
      ${integrations.map((i) => `
        <div class="card">
          <strong>${esc(i.display_name)}</strong>
          <div class="muted" style="margin:6px 0">Status: <span class="tag ${i.status === "connected" ? "tag-ok" : "tag-muted"}">${esc(i.status)}</span></div>
          ${i.masked_credentials?.api_key ? `<div class="muted" style="font-size:12px">Key: <code>${esc(i.masked_credentials.api_key)}</code></div>` : ""}
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
            ${i.status === "connected"
              ? `<button type="button" class="btn btn-secondary btn-sm" data-test-int="${esc(i.provider)}">Test</button>
                 <button type="button" class="btn btn-secondary btn-sm" data-rot-int="${esc(i.provider)}">Rotate</button>
                 <button type="button" class="btn btn-secondary btn-sm" data-disc="${esc(i.provider)}">Disconnect</button>`
              : `<button type="button" class="btn btn-primary btn-sm btn-voicely" data-conn="${esc(i.provider)}">Connect</button>
                 <button type="button" class="btn btn-secondary btn-sm" data-test-int="${esc(i.provider)}">Check</button>`}
          </div>
        </div>`).join("")}
    </div>
    <div class="card">
      <h3>Integration Change Audit (${audit.length})</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Provider</th><th>Action</th><th>Actor</th><th>Time</th></tr></thead><tbody>
        ${audit.slice(0, 15).map((a) => `<tr><td>${esc(a.provider)}</td><td>${esc(a.action)}</td><td>${esc(a.actor)}</td><td class="muted">${esc(a.created_at)}</td></tr>`).join("") || `<tr><td colspan="4" class="muted">No integration events recorded.</td></tr>`}
      </tbody></table></div>
    </div>`;

  const statusBox = document.getElementById("integ-status");
  const openCredModal = (prov, isRotate) => {
    const existing = document.getElementById("voicely-integ-modal");
    if (existing) existing.remove();
    const overlay = document.createElement("div");
    overlay.id = "voicely-integ-modal";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.55);z-index:1000;display:flex;align-items:center;justify-content:center;padding:16px";
    overlay.innerHTML = `
      <form id="voicely-integ-form" style="background:#fff;color:#0f172a;border-radius:14px;padding:22px;width:min(440px,96vw);box-shadow:0 24px 60px rgba(0,0,0,.25)">
        <h3 style="margin:0 0 6px">${isRotate ? "Rotate" : "Connect"} ${esc(prov)}</h3>
        <p class="muted" style="margin:0 0 12px;font-size:13px">Stored encrypted in the vault. The full key is never shown again.</p>
        <label class="field" style="display:block;margin-bottom:12px">
          <span>API Key / Credential</span>
          <input class="input" id="voicely-integ-key" type="password" autocomplete="off" required minlength="6" placeholder="Paste API key..." />
        </label>
        <div id="voicely-integ-err" style="color:#b91c1c;font-size:12.5px;margin-bottom:10px"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn btn-secondary btn-sm" id="voicely-integ-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary btn-sm btn-voicely" id="voicely-integ-save">${isRotate ? "Rotate Key" : "Save & Connect"}</button>
        </div>
      </form>`;
    const closeModal = () => {
      document.removeEventListener("keydown", onEsc);
      overlay.remove();
    };
    const onEsc = (ev) => {
      if (ev.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onEsc);
    document.body.appendChild(overlay);
    overlay.querySelector("#voicely-integ-cancel")?.addEventListener("click", closeModal);
    overlay.addEventListener("click", (ev) => { if (ev.target === overlay) closeModal(); });
    overlay.querySelector("#voicely-integ-form")?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const errEl = overlay.querySelector("#voicely-integ-err");
      const saveBtn = overlay.querySelector("#voicely-integ-save");
      const origLabel = saveBtn ? saveBtn.textContent : "";
      const apiKey = String(overlay.querySelector("#voicely-integ-key")?.value || "").trim();
      if (!apiKey) return;
      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = "Saving…";
      }
      if (errEl) errEl.textContent = "";
      try {
        const endpoint = isRotate
          ? `/api/v2/integrations/${encodeURIComponent(prov)}/rotate`
          : `/api/v2/integrations/${encodeURIComponent(prov)}`;
        await apiFetch(endpoint, {
          method: isRotate ? "POST" : "PUT",
          body: JSON.stringify({ credentials: { api_key: apiKey }, config: {} }),
        });
        closeModal();
        await rerender();
      } catch (err) {
        if (errEl) errEl.textContent = err.message || "Failed to save integration credentials.";
        if (saveBtn) {
          saveBtn.disabled = false;
          saveBtn.textContent = origLabel;
        }
      }
    });
    overlay.querySelector("#voicely-integ-key")?.focus();
  };

  contentEl.querySelectorAll("[data-conn],[data-rot-int]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prov = btn.dataset.conn || btn.dataset.rotInt;
      openCredModal(prov, Boolean(btn.dataset.rotInt));
    });
  });
  contentEl.querySelectorAll("[data-test-int]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        const res = await apiFetch(`/api/v2/integrations/${encodeURIComponent(btn.dataset.testInt)}/test`, { method: "POST" });
        if (statusBox) statusBox.textContent = `${res.provider}: ${res.message}`;
      } catch (err) {
        if (statusBox) statusBox.textContent = err.message || "Integration test failed.";
      }
    });
  });
  contentEl.querySelectorAll("[data-disc]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await apiFetch(`/api/v2/integrations/${encodeURIComponent(btn.dataset.disc)}`, { method: "DELETE" });
        await rerender();
      } catch (err) {
        if (statusBox) statusBox.textContent = err.message || "Failed to disconnect integration.";
      }
    });
  });
}

export async function renderTeamWorkspace(contentEl, me, rerender) {
  const orgId = String(me?.org_id || "").trim();
  if (!orgId) {
    contentEl.innerHTML = `<div class="card"><h3>Team Management</h3><p class="muted" style="margin:8px 0">Select a workspace to manage team members.</p></div>`;
    return;
  }
  let members = [];
  try {
    const res = await apiFetch(`/api/organizations/${encodeURIComponent(orgId)}/members`);
    members = res.members || [];
  } catch (err) {
    contentEl.innerHTML = `<div class="card"><h3>Team Management</h3><p class="muted" style="margin:8px 0">${esc(err.message || "Unable to load team members right now.")}</p><button type="button" class="btn btn-secondary btn-sm" id="team-retry">Retry</button></div>`;
    document.getElementById("team-retry")?.addEventListener("click", () => rerender());
    return;
  }
  const roles = ["owner", "admin", "member", "viewer"];
  contentEl.innerHTML = `
    <form id="invite-member-form" class="card">
      <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Workspace RBAC</span><h3>Add / Invite Team Member</h3></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;align-items:end">
        <label class="field"><span>Email</span><input class="input" name="email" type="email" placeholder="teammate@company.com" required /></label>
        <label class="field"><span>Name</span><input class="input" name="display_name" placeholder="Full Name" /></label>
        <label class="field"><span>Initial Password</span><input class="input" name="password" type="password" minlength="8" placeholder="TempPass123" required /></label>
        <label class="field"><span>Role</span><select class="input" name="role">${roles.map((r) => `<option value="${r}" ${r === "member" ? "selected" : ""}>${r}</option>`).join("")}</select></label>
        <button class="btn btn-primary btn-voicely" type="submit">+ Add Member</button>
      </div>
      <div id="team-msg" class="muted" style="margin-top:8px"></div>
    </form>
    <div class="card">
      <h3>Workspace Members (${members.length})</h3>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Email</th><th>Name</th><th>Role</th><th>Action</th></tr></thead><tbody>
        ${members.map((m) => `
          <tr>
            <td><strong>${esc(m.email)}</strong></td>
            <td>${esc(m.display_name || "—")}</td>
            <td><select class="input input-sm" data-member-role="${esc(m.id)}">${roles.map((r) => `<option value="${r}" ${m.role === r ? "selected" : ""}>${r}</option>`).join("")}</select></td>
            <td>${m.id !== me.user_id ? `<button type="button" class="btn btn-secondary btn-sm" data-remove-member="${esc(m.id)}">Remove</button>` : `<span class="muted">You</span>`}</td>
          </tr>`).join("")}
      </tbody></table></div>
    </div>`;

  document.getElementById("invite-member-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await apiFetch(`/api/organizations/${encodeURIComponent(orgId)}/members`, {
        method: "POST",
        body: JSON.stringify({
          email: fd.get("email"),
          display_name: fd.get("display_name") || "",
          password: fd.get("password"),
          role: fd.get("role") || "member",
        }),
      });
      await rerender();
    } catch (err) {
      const msg = document.getElementById("team-msg");
      if (msg) msg.textContent = err.message;
    }
  });
  contentEl.querySelectorAll("[data-member-role]").forEach((sel) => {
    sel.addEventListener("change", async () => {
      const msg = document.getElementById("team-msg");
      sel.disabled = true;
      try {
        await apiFetch(`/api/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(sel.dataset.memberRole)}`, {
          method: "PATCH",
          body: JSON.stringify({ role: sel.value }),
        });
        await rerender();
      } catch (err) {
        if (msg) msg.textContent = err.message || "Failed to update member role.";
        sel.disabled = false;
      }
    });
  });
  contentEl.querySelectorAll("[data-remove-member]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Remove this member from the workspace?")) return;
      const msg = document.getElementById("team-msg");
      btn.disabled = true;
      try {
        await apiFetch(`/api/organizations/${encodeURIComponent(orgId)}/members/${encodeURIComponent(btn.dataset.removeMember)}`, { method: "DELETE" });
        await rerender();
      } catch (err) {
        if (msg) msg.textContent = err.message || "Failed to remove team member.";
        btn.disabled = false;
      }
    });
  });
}

export async function renderDevelopersWorkspace(contentEl, currentOrgId, rerender) {
  const [{ api_keys = [] }, { webhooks = [] }, { deliveries = [] }] = await Promise.all([
    apiFetch("/api/v2/auth/api-keys"),
    apiFetch("/api/v2/webhooks"),
    apiFetch("/api/v2/webhooks/deliveries"),
  ]);
  const ingestUrl = `${window.location.origin}/api/v2/leads/ingest/${encodeURIComponent(currentOrgId || "ORG_ID")}`;
  contentEl.innerHTML = `
    <div class="card">
      <div class="card-head-brand" style="margin-bottom:8px"><span class="section-label">Lead Ingest API</span><h3>External Ads &amp; Form Webhook URL</h3></div>
      <p class="muted">POST JSON leads from Meta Ads, Google Ads, IndiaMART, or forms with header <code>X-Voicely-API-Key</code>:</p>
      <code style="display:block;padding:10px;border-radius:8px;background:var(--bg-subtle,rgba(0,0,0,.04));word-break:break-all">${esc(ingestUrl)}</code>
    </div>
    <div class="card">
      <h3>Scoped API Keys (${api_keys.length})</h3>
      <form id="add-key-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:12px">
        <input class="input" name="name" placeholder="CRM Sync Key" required />
        <input class="input" name="expires_in_days" type="number" min="1" max="365" placeholder="Days (90)" value="90" />
        <input class="input" name="scopes" value="leads:write,calls:write,read:basic" placeholder="Scopes" />
        <button class="btn btn-primary btn-sm btn-voicely" type="submit">Create Key</button>
      </form>
      <div id="new-key-banner" class="muted" style="margin-bottom:10px"></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Name</th><th>Prefix</th><th>Scopes</th><th>Expires</th><th>Action</th></tr></thead><tbody>
        ${api_keys.map((k) => `<tr><td>${esc(k.name)}</td><td><code>${esc(k.prefix)}…</code></td><td class="muted">${esc((k.scopes || []).join(", "))}</td><td class="muted">${esc((k.expires_at || "Never").slice(0, 10))}</td><td><button type="button" class="btn btn-secondary btn-sm" data-del-key="${esc(k.id)}">Revoke</button></td></tr>`).join("") || `<tr><td colspan="5" class="muted">No API keys created.</td></tr>`}
      </tbody></table></div>
    </div>
    <div class="card">
      <h3>Outbound Webhooks &amp; Delivery Retries (${webhooks.length})</h3>
      <form id="add-wh-form" style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
        <input class="input" name="url" type="url" placeholder="https://your-app.com/webhooks/voicely" required />
        <button class="btn btn-primary btn-sm btn-voicely" type="submit">+ Add Webhook</button>
      </form>
      <div id="wh-secret-banner" class="muted" style="margin-bottom:10px"></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>URL</th><th>Events</th><th>Actions</th></tr></thead><tbody>
        ${webhooks.map((w) => `<tr><td><strong>${esc(w.url)}</strong></td><td class="muted">${esc((w.events || []).join(", "))}</td><td style="display:flex;gap:6px"><button type="button" class="btn btn-secondary btn-sm" data-wh-test="${esc(w.id)}">Test</button><button type="button" class="btn btn-secondary btn-sm" data-wh-rot="${esc(w.id)}">Rotate Secret</button><button type="button" class="btn btn-secondary btn-sm" data-wh-del="${esc(w.id)}">Delete</button></td></tr>`).join("") || `<tr><td colspan="3" class="muted">No webhooks registered.</td></tr>`}
      </tbody></table></div>
      <h4 style="margin:14px 0 8px">Delivery Logs (${deliveries.length})</h4>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Event</th><th>Status</th><th>Attempts</th><th>Action</th></tr></thead><tbody>
        ${deliveries.slice(0, 15).map((d) => `<tr><td>${esc(d.event_type)}</td><td><span class="tag tag-info">${esc(d.status)}</span></td><td>${esc(d.attempt_count || 0)}</td><td><button type="button" class="btn btn-secondary btn-sm" data-wh-retry="${esc(d.id)}">Retry</button></td></tr>`).join("") || `<tr><td colspan="4" class="muted">No webhook deliveries yet.</td></tr>`}
      </tbody></table></div>
    </div>`;

  document.getElementById("add-key-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const scopes = String(fd.get("scopes") || "read:basic").split(",").map((s) => s.trim()).filter(Boolean);
    const res = await apiFetch("/api/v2/auth/api-keys", {
      method: "POST",
      body: JSON.stringify({ name: fd.get("name"), expires_in_days: Number(fd.get("expires_in_days") || 90), scopes }),
    });
    await rerender();
    const banner = document.getElementById("new-key-banner");
    if (banner && res.api_key?.api_key) {
      banner.innerHTML = `<strong>Copy API Key now (shown once):</strong> <code>${esc(res.api_key.api_key)}</code>`;
    }
  });
  contentEl.querySelectorAll("[data-del-key]").forEach((btn) => {
    btn.addEventListener("click", async () => { await apiFetch(`/api/v2/auth/api-keys/${btn.dataset.delKey}`, { method: "DELETE" }); await rerender(); });
  });
  document.getElementById("add-wh-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const res = await apiFetch("/api/v2/webhooks", { method: "POST", body: JSON.stringify({ url: fd.get("url"), events: ["call.completed", "lead.created"] }) });
    await rerender();
    const b = document.getElementById("wh-secret-banner");
    if (b && res.webhook?.secret) b.innerHTML = `<strong>Signing Secret:</strong> <code>${esc(res.webhook.secret)}</code>`;
  });
  contentEl.querySelectorAll("[data-wh-test]").forEach((btn) => {
    btn.addEventListener("click", async () => { await apiFetch(`/api/v2/webhooks/${btn.dataset.whTest}/test`, { method: "POST" }); await rerender(); });
  });
  contentEl.querySelectorAll("[data-wh-rot]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const res = await apiFetch(`/api/v2/webhooks/${btn.dataset.whRot}/rotate-secret`, { method: "POST" });
      const b = document.getElementById("wh-secret-banner");
      const newSec = res.webhook?.secret || res.webhook?.signing_secret;
      if (b && newSec) b.innerHTML = `<strong>New Signing Secret:</strong> <code>${esc(newSec)}</code>`;
    });
  });
  contentEl.querySelectorAll("[data-wh-del]").forEach((btn) => {
    btn.addEventListener("click", async () => { await apiFetch(`/api/v2/webhooks/${btn.dataset.whDel}`, { method: "DELETE" }); await rerender(); });
  });
  contentEl.querySelectorAll("[data-wh-retry]").forEach((btn) => {
    btn.addEventListener("click", async () => { await apiFetch(`/api/v2/webhooks/deliveries/${btn.dataset.whRetry}/retry`, { method: "POST" }); await rerender(); });
  });
}

export async function renderCrmDirectoryWorkspace(contentEl, rerender) {
  const [contactsRes, companiesRes, tasksRes, notesRes] = await Promise.all([
    apiFetch("/api/v2/crm/contacts").catch(() => ({ contacts: [] })),
    apiFetch("/api/v2/crm/companies").catch(() => ({ companies: [] })),
    apiFetch("/api/v2/crm/tasks").catch(() => ({ tasks: [] })),
    apiFetch("/api/v2/crm/notes").catch(() => ({ notes: [] })),
  ]);
  const contacts = contactsRes.contacts || [];
  const companies = companiesRes.companies || [];
  const tasks = tasksRes.tasks || [];
  const notes = notesRes.notes || [];

  contentEl.innerHTML = `
    <div class="grid-2">
      <form id="add-contact-form" class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">CRM Directory</span><h3>Add Contact</h3></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
          <label class="field"><span>Full Name</span><input class="input" name="name" required placeholder="Priya Nair" /></label>
          <label class="field"><span>Phone</span><input class="input" name="phone" placeholder="+919876543210" /></label>
          <label class="field"><span>Email</span><input class="input" name="email" type="email" placeholder="priya@company.in" /></label>
          <label class="field"><span>Company</span><input class="input" name="company_name" placeholder="Apex Realty" /></label>
        </div>
        <button class="btn btn-primary btn-sm btn-voicely" type="submit" style="margin-top:8px">Save Contact</button>
      </form>

      <form id="add-company-form" class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Accounts</span><h3>Add Company</h3></div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px">
          <label class="field"><span>Company Name</span><input class="input" name="name" required placeholder="Apex Realty Pvt Ltd" /></label>
          <label class="field"><span>Industry</span><input class="input" name="industry" placeholder="Real Estate" /></label>
          <label class="field"><span>Website</span><input class="input" name="website" placeholder="https://apexrealty.in" /></label>
          <label class="field"><span>Phone</span><input class="input" name="phone" placeholder="+918040001234" /></label>
        </div>
        <button class="btn btn-secondary btn-sm" type="submit" style="margin-top:8px">Save Company</button>
      </form>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
        <h3 style="margin:0">Contacts (${contacts.length}) &amp; Companies (${companies.length})</h3>
        <input class="input input-sm" id="crm-contact-filter" placeholder="Filter contacts..." style="max-width:220px" />
      </div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Name</th><th>Phone</th><th>Email</th><th>Company</th><th>Action</th></tr></thead>
        <tbody id="crm-contacts-tbody">
          ${contacts.map((c) => `<tr data-contact-text="${esc((c.name + " " + c.phone + " " + c.email + " " + c.company_name).toLowerCase())}"><td><strong>${esc(c.name)}</strong></td><td>${esc(c.phone || "—")}</td><td class="muted">${esc(c.email || "—")}</td><td>${esc(c.company_name || "—")}</td><td><button type="button" class="btn btn-secondary btn-sm" data-del-contact="${esc(c.id)}">Delete</button></td></tr>`).join("") || `<tr><td colspan="5" class="muted">No contacts yet.</td></tr>`}
        </tbody>
      </table></div>
      ${companies.length ? `<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">${companies.map((co) => `<span class="tag tag-info">${esc(co.name)}${co.industry ? " · " + esc(co.industry) : ""} <button type="button" style="border:none;background:none;cursor:pointer;color:inherit" data-del-company="${esc(co.id)}" aria-label="Delete company">×</button></span>`).join("")}</div>` : ""}
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Follow-ups</span><h3>Tasks &amp; Reminders (${tasks.length})</h3></div>
        <form id="add-task-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-bottom:12px">
          <input class="input" name="title" placeholder="Follow up on site visit" required />
          <input class="input" name="due_at" type="datetime-local" />
          <select class="input" name="priority"><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select>
          <button class="btn btn-primary btn-sm btn-voicely" type="submit">+ Add Task</button>
        </form>
        <div class="table-wrap"><table class="data-table">
          <thead><tr><th>Task</th><th>Priority</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            ${tasks.map((t) => `<tr><td><strong>${esc(t.title)}</strong>${t.due_at ? `<div class="muted" style="font-size:11px">Due: ${esc(String(t.due_at).slice(0, 16).replace("T", " "))}</div>` : ""}</td><td>${esc(t.priority)}</td><td><span class="tag ${t.status === "done" ? "tag-success" : "tag-info"}">${esc(t.status)}</span></td><td style="display:flex;gap:6px"><button type="button" class="btn btn-secondary btn-sm" data-toggle-task="${esc(t.id)}" data-next-status="${t.status === "done" ? "open" : "done"}">${t.status === "done" ? "Reopen" : "Complete"}</button><button type="button" class="btn btn-secondary btn-sm" data-del-task="${esc(t.id)}">×</button></td></tr>`).join("") || `<tr><td colspan="4" class="muted">No tasks scheduled.</td></tr>`}
          </tbody>
        </table></div>
      </div>

      <div class="card">
        <div class="card-head-brand" style="margin-bottom:10px"><span class="section-label">Workspace Log</span><h3>CRM Notes (${notes.length})</h3></div>
        <form id="add-note-form" style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap">
          <input class="input" name="body" placeholder="Add internal call follow-up note..." required style="flex:1;min-width:180px" />
          <button class="btn btn-secondary btn-sm" type="submit">Add Note</button>
        </form>
        <div style="display:flex;flex-direction:column;gap:8px;max-height:260px;overflow-y:auto">
          ${notes.map((n) => `<div style="padding:8px 10px;border:1px solid var(--border,#e5e7eb);border-radius:8px"><div>${esc(n.body)}</div><div class="muted" style="font-size:11px;margin-top:4px">${esc(String(n.created_at || "").slice(0, 19).replace("T", " "))}</div></div>`).join("") || `<p class="muted">No notes yet.</p>`}
        </div>
      </div>
    </div>`;

  document.getElementById("crm-contact-filter")?.addEventListener("input", (ev) => {
    const q = String(ev.target.value || "").toLowerCase().trim();
    document.querySelectorAll("#crm-contacts-tbody tr[data-contact-text]").forEach((tr) => {
      tr.style.display = !q || tr.dataset.contactText.includes(q) ? "" : "none";
    });
  });

  document.getElementById("add-contact-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/crm/contacts", { method: "POST", body: JSON.stringify(Object.fromEntries(fd.entries())) });
    await rerender();
  });
  document.getElementById("add-company-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/crm/companies", { method: "POST", body: JSON.stringify(Object.fromEntries(fd.entries())) });
    await rerender();
  });
  document.getElementById("add-task-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/crm/tasks", { method: "POST", body: JSON.stringify(Object.fromEntries(fd.entries())) });
    await rerender();
  });
  document.getElementById("add-note-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    await apiFetch("/api/v2/crm/notes", { method: "POST", body: JSON.stringify({ body: fd.get("body") }) });
    await rerender();
  });
  contentEl.querySelectorAll("[data-del-contact]").forEach((b) => b.addEventListener("click", async () => { await apiFetch(`/api/v2/crm/contacts/${b.dataset.delContact}`, { method: "DELETE" }); await rerender(); }));
  contentEl.querySelectorAll("[data-del-company]").forEach((b) => b.addEventListener("click", async () => { await apiFetch(`/api/v2/crm/companies/${b.dataset.delCompany}`, { method: "DELETE" }); await rerender(); }));
  contentEl.querySelectorAll("[data-toggle-task]").forEach((b) => b.addEventListener("click", async () => { await apiFetch(`/api/v2/crm/tasks/${b.dataset.toggleTask}`, { method: "PATCH", body: JSON.stringify({ status: b.dataset.nextStatus }) }); await rerender(); }));
  contentEl.querySelectorAll("[data-del-task]").forEach((b) => b.addEventListener("click", async () => { await apiFetch(`/api/v2/crm/tasks/${b.dataset.delTask}`, { method: "DELETE" }); await rerender(); }));
}

export async function renderSupportWorkspace(contentEl, rerender) {
  const { tickets = [] } = await apiFetch("/api/v2/support/tickets").catch(() => ({ tickets: [] }));
  const statusTag = (st) => {
    const s = String(st || "open").toLowerCase();
    if (s === "resolved" || s === "closed") return "tag-success";
    if (s === "in_progress" || s === "waiting_customer") return "tag-warn";
    return "tag-info";
  };
  contentEl.innerHTML = `
    <div class="card">
      <div class="card-head-brand" style="margin-bottom:12px">
        <span class="section-label">Help Desk</span>
        <h3>Contact Voicely Support</h3>
        <p class="muted" style="margin:4px 0 0">Report a calling issue, billing question, number setup request, or technical problem.</p>
      </div>
      <form id="crm-support-form" style="display:grid;gap:12px;max-width:680px">
        <label class="field">
          <span>Subject</span>
          <input class="input" name="subject" required minlength="3" maxlength="160" placeholder="e.g. Call audio delay on outbound campaign" />
        </label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <label class="field">
            <span>Category</span>
            <select class="input" name="category">
              <option value="technical">Technical / Calling Issue</option>
              <option value="billing">Billing &amp; Credits</option>
              <option value="numbers">Phone Numbers</option>
              <option value="voices">Voices &amp; Cloning</option>
              <option value="general">General Question</option>
            </select>
          </label>
          <label class="field">
            <span>Priority</span>
            <select class="input" name="priority">
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
              <option value="low">Low</option>
            </select>
          </label>
        </div>
        <label class="field">
          <span>Describe the issue</span>
          <textarea class="input" name="description" rows="4" required minlength="10" maxlength="4000" placeholder="Include any call ID, phone number, or steps to reproduce (at least 10 characters)..."></textarea>
        </label>
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
          <button class="btn btn-primary btn-voicely" type="submit" id="crm-support-submit">Submit Support Ticket</button>
          <span class="muted" id="crm-support-status" style="font-size:13px"></span>
        </div>
      </form>
    </div>

    <div class="card">
      <div class="card-head-brand" style="margin-bottom:10px">
        <span class="section-label">Ticket History</span>
        <h3>Your Support Tickets (${tickets.length})</h3>
      </div>
      <div class="table-wrap"><table class="data-table">
        <thead><tr><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th><th>Created</th></tr></thead>
        <tbody>
          ${tickets.map((t) => `<tr>
            <td><strong>${esc(t.subject)}</strong><div class="muted" style="font-size:12px;margin-top:2px">${esc(String(t.description || "").slice(0, 120))}</div></td>
            <td>${esc(t.category || "general")}</td>
            <td>${esc(t.priority || "normal")}</td>
            <td><span class="tag ${statusTag(t.status)}">${esc(String(t.status || "open").replace(/_/g, " "))}</span></td>
            <td class="muted">${esc(String(t.created_at || "").slice(0, 19).replace("T", " "))}</td>
          </tr>`).join("") || `<tr><td colspan="5" class="muted">No support tickets raised yet.</td></tr>`}
        </tbody>
      </table></div>
    </div>`;

  document.getElementById("crm-support-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.target;
    const btn = document.getElementById("crm-support-submit");
    const status = document.getElementById("crm-support-status");
    const fd = new FormData(form);
    if (btn) btn.disabled = true;
    if (status) status.textContent = "Submitting ticket…";
    try {
      await apiFetch("/api/v2/support/tickets", {
        method: "POST",
        body: JSON.stringify({
          subject: String(fd.get("subject") || "").trim(),
          category: String(fd.get("category") || "general"),
          priority: String(fd.get("priority") || "normal"),
          description: String(fd.get("description") || "").trim(),
        }),
      });
      await rerender();
    } catch (err) {
      if (status) status.textContent = err.message || "Failed to submit ticket.";
      if (btn) btn.disabled = false;
    }
  });
}
