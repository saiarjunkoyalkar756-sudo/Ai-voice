/* Voicely — AI-Powered Automatic Voice Agent Studio
 * Clean white, non-technical onboarding experience:
 *   1. Describe your business (with examples & auto-saved drafts)
 *   2. Contextual clarification (only asks missing details, no duplicate questions)
 *   3. Preview generated AI employee & regenerate individual sections
 *   4. Test live in browser (LiveKit WebRTC) & publish safely
 */
import { apiFetch, esc } from "/static/shared/api.js?v=20261218d";

const EXAMPLES = [
  {
    label: "Dental Clinic",
    lang: "en-IN",
    text: "I run SmileCare Dental Clinic in Hyderabad, open Mon-Sat 10 AM to 8 PM. We handle cleanings, root canals, braces, and implants. I want an AI receptionist to answer incoming calls, explain clinic timings, and book patient appointments.",
  },
  {
    label: "Real Estate",
    lang: "te-IN",
    text: "We are Sunrise Realty in Gachibowli selling 2BHK and 3BHK apartments. I want a Telugu and English AI employee to call new leads, check their budget and preferred move-in date, and book weekend site visits.",
  },
  {
    label: "E-Commerce COD",
    lang: "hi-IN",
    text: "I run an online fashion store shipping across India. I want a Hindi AI assistant to call Cash-on-Delivery customers before dispatch, confirm their order and delivery address, and reduce returns.",
  },
  {
    label: "Coaching Institute",
    lang: "en-IN",
    text: "We run Apex Academy offering JEE and NEET coaching. I need an AI counselor to handle student and parent inquiries, collect preferred batch timing, and schedule free demo classes.",
  },
];

const SECTION_LABELS = {
  greeting_closing: "Greeting & Closing",
  conversation_flow: "Conversation Flow",
  faqs: "FAQs & Knowledge",
  lead_fields: "Lead Collection",
  appointment_config: "Appointment Booking",
  escalation_rules: "Escalation & Handoff",
  identity: "Personality & Role",
  call_handling: "Call Handling",
};

let state = {
  step: 1, // 1=Describe, 2=Clarify, 3=Preview/Test/Publish
  draftId: null,
  description: "",
  preferredLanguage: "en-IN",
  answers: {},
  profile: null,
  questions: [],
  config: null,
  validation: null,
  generatorSource: "gemini",
  publishedAgent: null,
  busyMessage: "",
  error: "",
};

let previewAudio = null;

function ensureStudioStyles() {
  if (document.getElementById("voicely-ai-studio-css")) return;
  const style = document.createElement("style");
  style.id = "voicely-ai-studio-css";
  style.textContent = `
    .vs-wrap{background:#ffffff;border:1px solid #E2E8F0;border-radius:18px;padding:28px;margin-bottom:20px;box-shadow:0 8px 30px rgba(15,23,42,.05);position:relative;overflow:hidden}
    .vs-wrap::before{content:"";position:absolute;inset:0 0 auto 0;height:4px;background:linear-gradient(90deg,#5B4BFF,#8B5CF6,#06B6D4)}
    .vs-hero{max-width:760px;margin:0 auto 22px;text-align:center}
    .vs-pill{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#5B4BFF;background:#F5F3FF;border:1px solid #DDD6FE;padding:4px 12px;border-radius:999px;margin-bottom:12px}
    .vs-h1{font-size:clamp(22px,3vw,30px);font-weight:800;letter-spacing:-.02em;color:#0F172A;margin:0 0 8px;line-height:1.18}
    .vs-sub{color:#475569;font-size:14.5px;margin:0;line-height:1.55}
    .vs-stepper{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:18px 0 22px}
    .vs-step-pill{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;padding:6px 13px;border-radius:999px;border:1px solid #E2E8F0;color:#64748B;background:#F8FAFC}
    .vs-step-pill.active{background:#5B4BFF;border-color:#5B4BFF;color:#fff;box-shadow:0 4px 14px rgba(91,75,255,.28)}
    .vs-step-pill.done{background:#ECFDF5;border-color:#A7F3D0;color:#047857}
    .vs-textarea{width:100%;min-height:132px;border:1.5px solid #CBD5E1;border-radius:14px;padding:14px 16px;font-size:14.5px;line-height:1.55;color:#0F172A;background:#fff;resize:vertical;transition:border-color .15s,box-shadow .15s;box-sizing:border-box}
    .vs-textarea:focus{outline:none;border-color:#5B4BFF;box-shadow:0 0 0 4px rgba(91,75,255,.12)}
    .vs-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    .vs-chip{border:1px solid #E2E8F0;background:#F8FAFC;color:#334155;border-radius:999px;padding:6px 12px;font-size:12.5px;font-weight:600;cursor:pointer;transition:all .15s}
    .vs-chip:hover{border-color:#A5B4FC;background:#F5F3FF;color:#4338CA}
    .vs-chip.selected{border-color:#5B4BFF;background:#EDE9FE;color:#4338CA}
    .vs-btn-primary{background:linear-gradient(135deg,#5B4BFF,#7C3AED);color:#fff;border:none;border-radius:11px;padding:11px 22px;font-size:14px;font-weight:700;cursor:pointer;box-shadow:0 6px 18px rgba(91,75,255,.28);transition:transform .12s,box-shadow .12s}
    .vs-btn-primary:hover:not(:disabled){transform:translateY(-1px);box-shadow:0 8px 22px rgba(91,75,255,.35)}
    .vs-btn-primary:disabled{opacity:.55;cursor:not-allowed}
    .vs-btn-ghost{background:#fff;color:#334155;border:1px solid #CBD5E1;border-radius:11px;padding:9px 15px;font-size:13px;font-weight:600;cursor:pointer}
    .vs-btn-ghost:hover{background:#F8FAFC;border-color:#94A3B8}
    .vs-progress{display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;background:#F5F3FF;border:1px solid #DDD6FE;color:#4338CA;font-size:13.5px;font-weight:600;margin-top:14px}
    .vs-spinner{width:16px;height:16px;border-radius:999px;border:2.5px solid #C4B5FD;border-top-color:#5B4BFF;animation:vs-spin .75s linear infinite;flex-shrink:0}
    @keyframes vs-spin{to{transform:rotate(360deg)}}
    .vs-error{padding:11px 14px;border-radius:10px;background:#FEF2F2;border:1px solid #FECACA;color:#B91C1C;font-size:13px;margin-top:12px}
    .vs-card{border:1px solid #E2E8F0;border-radius:14px;padding:16px;background:#fff;margin-bottom:12px}
    .vs-card-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap}
    .vs-card-title{font-size:14.5px;font-weight:700;color:#0F172A;margin:0}
    .vs-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    .vs-meta-pill{display:inline-flex;align-items:center;padding:4px 10px;border-radius:999px;background:#F1F5F9;color:#334155;font-size:12px;font-weight:600}
    .vs-badge-pass{background:#ECFDF5;color:#047857;border:1px solid #A7F3D0}
    .vs-badge-warn{background:#FFFBEB;color:#B45309;border:1px solid #FDE68A}
    .vs-badge-fail{background:#FEF2F2;color:#B91C1C;border:1px solid #FECACA}
    .vs-flow-step{display:flex;gap:10px;padding:9px 11px;border-radius:10px;background:#F8FAFC;border:1px solid #E2E8F0;margin-bottom:7px;font-size:13px}
    .vs-flow-num{width:24px;height:24px;border-radius:999px;background:#5B4BFF;color:#fff;font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0}
    .vs-regen{font-size:11.5px;font-weight:600;color:#5B4BFF;background:#F5F3FF;border:1px solid #DDD6FE;border-radius:8px;padding:4px 9px;cursor:pointer}
    .vs-regen:hover{background:#EDE9FE}
    @media (max-width:768px){.vs-wrap{padding:18px 14px}.vs-grid-2{grid-template-columns:1fr}}
  `;
  document.head.appendChild(style);
}

export async function renderAiAgentStudio(containerEl, opts = {}) {
  ensureStudioStyles();
  const { onTestAgent, onPublished, currentOrgName = "My Business" } = opts;
  let drafts = [];
  try {
    const res = await apiFetch("/api/v2/agents/builder/drafts");
    drafts = res.drafts || [];
  } catch (e) {}

  function paint() {
    const p1 = state.step === 1 ? "active" : state.step > 1 ? "done" : "";
    const p2 = state.step === 2 ? "active" : state.step > 2 ? "done" : "";
    const p3 = state.step === 3 ? "active" : "";

    let bodyHtml = "";
    if (state.step === 1) {
      bodyHtml = `
        <div style="max-width:760px;margin:0 auto">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px">
            <label for="vs-biz-desc" style="font-size:13px;font-weight:700;color:#0F172A">Tell us about your business in plain words</label>
            <label style="font-size:12.5px;color:#475569;display:inline-flex;align-items:center;gap:6px">
              Language
              <select id="vs-lang-select" class="input input-sm" style="width:auto">
                ${[["en-IN","English"],["te-IN","Telugu"],["hi-IN","Hindi"],["ta-IN","Tamil"],["kn-IN","Kannada"]].map(([v, l]) => `<option value="${v}" ${state.preferredLanguage === v ? "selected" : ""}>${l}</option>`).join("")}
              </select>
            </label>
          </div>
          <textarea id="vs-biz-desc" class="vs-textarea" placeholder="Example: I run a dental clinic in Hyderabad open Mon–Sat 10 AM to 8 PM. We offer cleanings, root canals, and braces. I want an AI receptionist to answer calls, share timings, and book appointments...">${esc(state.description)}</textarea>
          <div class="vs-chips">
            <span style="font-size:12px;color:#64748B;align-self:center">Try an example:</span>
            ${EXAMPLES.map((ex, i) => `<button type="button" class="vs-chip" data-vs-example="${i}">${esc(ex.label)}</button>`).join("")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-top:18px">
            <span style="font-size:12.5px;color:#64748B">No prompts or technical setup needed. Drafts auto-save.</span>
            <button type="button" class="vs-btn-primary" id="vs-start-btn" ${state.busyMessage ? "disabled" : ""}>Build My AI Employee →</button>
          </div>
          ${drafts.length ? `
            <div style="margin-top:18px;padding-top:14px;border-top:1px solid #E2E8F0">
              <div style="font-size:12px;font-weight:700;color:#64748B;text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px">Resume saved draft</div>
              <div style="display:flex;flex-wrap:wrap;gap:8px">
                ${drafts.slice(0, 4).map((d) => `<button type="button" class="vs-chip" data-vs-resume="${esc(d.id)}">${esc((d.config?.agent_name || d.business_profile?.business_name || d.description || "Draft").slice(0, 34))}</button>`).join("")}
              </div>
            </div>` : ""}
        </div>`;
    } else if (state.step === 2) {
      const prof = state.profile || {};
      const understoodPills = [
        prof.business_name && `Business: ${prof.business_name}`,
        prof.industry && `Industry: ${prof.industry}`,
        prof.location && `Location: ${prof.location}`,
        prof.operating_hours && `Hours: ${prof.operating_hours}`,
        (prof.products_services || []).length && `Services: ${prof.products_services.slice(0, 3).join(", ")}`,
      ].filter(Boolean);
      bodyHtml = `
        <div style="max-width:740px;margin:0 auto">
          <div class="vs-card" style="background:#F8FAFC">
            <div class="vs-card-head">
              <h4 class="vs-card-title">What Voicely understood so far</h4>
              <button type="button" class="vs-regen" id="vs-edit-desc">Edit description</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px">
              ${understoodPills.map((t) => `<span class="vs-meta-pill">${esc(t)}</span>`).join("") || `<span class="muted" style="font-size:13px">Just a couple quick details below so we don't invent anything.</span>`}
            </div>
          </div>

          <h4 style="margin:14px 0 8px;font-size:15px;color:#0F172A">Quick follow-up questions (${state.questions.length})</h4>
          <p class="muted" style="margin:0 0 12px;font-size:13px">Answer what you can — we'll leave anything skipped blank instead of guessing.</p>
          <div id="vs-questions-list">
            ${state.questions.map((q) => {
              const val = state.answers[q.field] || "";
              return `
                <div class="vs-card">
                  <div style="font-size:14px;font-weight:700;color:#0F172A;margin-bottom:4px">${esc(q.question)} ${q.required ? `<span style="color:#5B4BFF">*</span>` : `<span class="muted" style="font-weight:500;font-size:12px">(optional)</span>`}</div>
                  ${q.hint ? `<div class="muted" style="font-size:12px;margin-bottom:8px">${esc(q.hint)}</div>` : ""}
                  <input class="input" data-vs-ans="${esc(q.field)}" value="${esc(val)}" placeholder="Type your answer..." />
                  ${(q.options || []).length ? `
                    <div class="vs-chips" style="margin-top:8px">
                      ${q.options.map((opt) => `<button type="button" class="vs-chip ${val === opt ? "selected" : ""}" data-vs-opt-field="${esc(q.field)}" data-vs-opt-val="${esc(opt)}">${esc(opt)}</button>`).join("")}
                    </div>` : ""}
                </div>`;
            }).join("")}
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:16px">
            <button type="button" class="vs-btn-ghost" id="vs-skip-btn">Skip &amp; Generate Now</button>
            <button type="button" class="vs-btn-primary" id="vs-generate-btn" ${state.busyMessage ? "disabled" : ""}>Generate My AI Employee →</button>
          </div>
        </div>`;
    } else if (state.step === 3 && state.config) {
      const cfg = state.config;
      const val = state.validation || { valid: true, checks: [], critical_errors: [], warnings: [] };
      const initials = (cfg.agent_name || "V").slice(0, 1).toUpperCase();
      bodyHtml = `
        <div class="vs-card" style="background:linear-gradient(135deg,#F5F3FF,#EEF2FF 55%,#F0FDFA);border-color:#DDD6FE">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap">
            <div style="display:flex;align-items:center;gap:14px">
              <div style="width:52px;height:52px;border-radius:14px;background:linear-gradient(135deg,#5B4BFF,#7C3AED);color:#fff;font-size:22px;font-weight:800;display:flex;align-items:center;justify-content:center">${esc(initials)}</div>
              <div>
                <h4 style="margin:0;font-size:18px;color:#0F172A">${esc(cfg.agent_name)}</h4>
                <div style="font-size:13px;color:#475569">${esc(cfg.role_title)} · <strong>${esc(cfg.language_voice?.primary_language || "en-IN")}</strong> · Voice: ${esc(cfg.language_voice?.voice_label || cfg.language_voice?.tts_voice_id || "Ritu")}</div>
                <div style="font-size:12px;color:#64748B;margin-top:2px">${esc(cfg.personality_style)}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <button type="button" class="vs-btn-ghost" id="vs-preview-voice">▶ Preview Voice</button>
              <button type="button" class="vs-btn-ghost" id="vs-test-call">🎙 Test Live in Browser</button>
              <button type="button" class="vs-btn-primary" id="vs-publish-btn" ${!val.valid || state.busyMessage ? "disabled" : ""}>${state.publishedAgent ? "Update Published Agent" : "Publish AI Employee"}</button>
            </div>
          </div>
          ${state.publishedAgent ? `<div style="margin-top:10px;padding:8px 12px;border-radius:10px;background:#ECFDF5;border:1px solid #A7F3D0;color:#047857;font-size:13px;font-weight:600">Published! Your AI employee is saved and ready to receive calls or be assigned a phone number.</div>` : ""}
        </div>

        <div class="vs-grid-2">
          <div class="vs-card">
            <div class="vs-card-head">
              <h4 class="vs-card-title">Greeting &amp; Closing</h4>
              <button type="button" class="vs-regen" data-vs-regen="greeting_closing">↻ Regenerate</button>
            </div>
            <div style="font-size:12px;font-weight:700;color:#64748B;margin-bottom:3px">Opening greeting</div>
            <p style="margin:0 0 10px;font-size:13.5px;color:#0F172A">${esc(cfg.greeting_message)}</p>
            <div style="font-size:12px;font-weight:700;color:#64748B;margin-bottom:3px">Closing message</div>
            <p style="margin:0;font-size:13.5px;color:#0F172A">${esc(cfg.closing_message)}</p>
          </div>

          <div class="vs-card">
            <div class="vs-card-head">
              <h4 class="vs-card-title">Readiness Checklist</h4>
              <span class="vs-meta-pill ${val.valid ? "vs-badge-pass" : "vs-badge-fail"}">${val.valid ? "Ready to Publish" : "Fix Critical Items"}</span>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px">
              ${(val.checks || []).map((c) => `
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12.5px">
                  <span style="color:#0F172A;font-weight:600">${esc(c.label)}</span>
                  <span class="vs-meta-pill ${c.status === "pass" ? "vs-badge-pass" : c.status === "warn" ? "vs-badge-warn" : "vs-badge-fail"}">${esc(c.detail)}</span>
                </div>`).join("")}
            </div>
          </div>
        </div>

        <div class="vs-grid-2">
          <div class="vs-card">
            <div class="vs-card-head">
              <h4 class="vs-card-title">Conversation Flow</h4>
              <button type="button" class="vs-regen" data-vs-regen="conversation_flow">↻ Regenerate</button>
            </div>
            ${(cfg.conversation_flow || []).map((s) => `
              <div class="vs-flow-step">
                <span class="vs-flow-num">${esc(s.step)}</span>
                <div><strong style="color:#0F172A">${esc(s.title)}</strong><div style="color:#475569;margin-top:2px">${esc(s.instructions)}</div></div>
              </div>`).join("")}
          </div>

          <div class="vs-card">
            <div class="vs-card-head">
              <h4 class="vs-card-title">FAQs &amp; Missing Knowledge</h4>
              <button type="button" class="vs-regen" data-vs-regen="faqs">↻ Regenerate</button>
            </div>
            ${(cfg.faqs || []).map((f) => `<div style="margin-bottom:8px;font-size:13px"><strong style="color:#0F172A">Q: ${esc(f.question)}</strong><div style="color:#475569">A: ${esc(f.answer)}</div></div>`).join("")}
            ${(cfg.missing_knowledge || []).length ? `
              <div style="margin-top:10px;padding:10px;border-radius:10px;background:#FFFBEB;border:1px solid #FDE68A;font-size:12.5px;color:#92400E">
                <strong>Missing info (agent won't guess):</strong>
                <ul style="margin:4px 0 0 16px;padding:0">${cfg.missing_knowledge.map((m) => `<li>${esc(m)}</li>`).join("")}</ul>
              </div>` : ""}
          </div>
        </div>

        <div class="vs-grid-2">
          <div class="vs-card">
            <div class="vs-card-head">
              <h4 class="vs-card-title">Configured Actions &amp; Lead Capture</h4>
              <button type="button" class="vs-regen" data-vs-regen="lead_fields">↻ Regenerate</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
              ${(cfg.allowed_tools || []).map((t) => `<span class="vs-meta-pill vs-badge-pass">✓ ${esc(t.replace(/_/g, " "))}</span>`).join("")}
            </div>
            <div style="font-size:12.5px;color:#475569">
              <strong>Collects:</strong> ${(cfg.lead_collection_fields || []).map((f) => esc(f.label)).join(", ") || "Name, Phone"}
            </div>
            ${cfg.appointment_config?.enabled ? `<div style="font-size:12.5px;color:#475569;margin-top:6px"><strong>Appointments:</strong> Enabled (${esc(cfg.appointment_config.duration_minutes)} min slots)</div>` : ""}
          </div>

          <div class="vs-card">
            <div class="vs-card-head">
              <h4 class="vs-card-title">Escalation &amp; Human Handoff</h4>
              <button type="button" class="vs-regen" data-vs-regen="escalation_rules">↻ Regenerate</button>
            </div>
            <div style="font-size:13px;color:#475569;margin-bottom:6px"><strong>Triggers:</strong> ${(cfg.escalation_rules?.triggers || []).map(esc).join(" · ")}</div>
            <div style="font-size:13px;color:#0F172A">“${esc(cfg.escalation_rules?.handoff_message || "")}”</div>
          </div>
        </div>

        <details class="vs-card" style="background:#F8FAFC">
          <summary style="cursor:pointer;font-weight:700;font-size:13.5px;color:#334155">Advanced: View or edit generated system prompt</summary>
          <textarea id="vs-prompt-editor" class="vs-textarea" style="margin-top:10px;min-height:180px;font-family:ui-monospace,monospace;font-size:12.5px">${esc(cfg.system_prompt || "")}</textarea>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
            <button type="button" class="vs-btn-ghost" id="vs-save-prompt">Save Prompt Changes</button>
          </div>
        </details>

        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px">
          <button type="button" class="vs-btn-ghost" id="vs-back-btn">← Edit Description &amp; Answers</button>
          <span class="muted" style="font-size:12px">Built with ${esc(state.generatorSource === "gemini" ? "Voicely AI (Gemini)" : "Voicely Smart Builder")} · Draft auto-saved</span>
        </div>`;
    }

    containerEl.innerHTML = `
      <div class="vs-wrap">
        <div class="vs-hero">
          <div class="vs-pill">AI Employee Studio</div>
          <h2 class="vs-h1">Describe your business. We'll build your AI employee.</h2>
          <p class="vs-sub">Just explain what your business does in plain language. Voicely handles the prompt, call flow, voice, FAQs, and safety checks automatically.</p>
          <div class="vs-stepper">
            <span class="vs-step-pill ${p1}">1. Describe</span>
            <span class="vs-step-pill ${p2}">2. Clarify</span>
            <span class="vs-step-pill ${p3}">3. Preview, Test &amp; Publish</span>
          </div>
        </div>
        ${bodyHtml}
        ${state.busyMessage ? `<div class="vs-progress"><span class="vs-spinner"></span><span>${esc(state.busyMessage)}</span></div>` : ""}
        ${state.error ? `<div class="vs-error">${esc(state.error)}</div>` : ""}
      </div>`;

    bindEvents();
  }

  function bindEvents() {
    containerEl.querySelectorAll("[data-vs-example]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ex = EXAMPLES[Number(btn.dataset.vsExample)];
        if (!ex) return;
        state.description = ex.text;
        state.preferredLanguage = ex.lang;
        paint();
      });
    });

    containerEl.querySelectorAll("[data-vs-resume]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        state.error = "";
        state.busyMessage = "Loading your saved draft…";
        paint();
        try {
          const res = await apiFetch(`/api/v2/agents/builder/drafts/${encodeURIComponent(btn.dataset.vsResume)}`);
          const d = res.draft;
          state.draftId = d.id;
          state.description = d.description || "";
          state.preferredLanguage = d.preferred_language || "en-IN";
          state.answers = d.answers || {};
          state.profile = d.business_profile || null;
          state.questions = d.questions || [];
          state.config = d.config || null;
          state.validation = d.validation || null;
          state.generatorSource = d.generator_source || "gemini";
          state.step = d.config ? 3 : (state.questions.length ? 2 : 1);
        } catch (err) {
          state.error = err.message || "Could not load draft.";
        }
        state.busyMessage = "";
        paint();
      });
    });

    document.getElementById("vs-biz-desc")?.addEventListener("input", (e) => { state.description = e.target.value; });
    document.getElementById("vs-lang-select")?.addEventListener("change", (e) => { state.preferredLanguage = e.target.value; });

    document.getElementById("vs-start-btn")?.addEventListener("click", async () => {
      const desc = (state.description || "").trim();
      if (desc.length < 10) {
        state.error = "Please write at least a short sentence describing your business.";
        paint();
        return;
      }
      state.error = "";
      state.busyMessage = "Understanding your business with AI…";
      paint();
      try {
        const res = await apiFetch("/api/v2/agents/builder/understand", {
          method: "POST",
          timeoutMs: 60000,
          body: JSON.stringify({
            draft_id: state.draftId,
            description: desc,
            preferred_language: state.preferredLanguage,
            answers: state.answers,
          }),
        });
        state.draftId = res.draft_id;
        state.profile = res.business_profile;
        state.questions = res.questions || [];
        state.generatorSource = res.generator_source || "gemini";
        if (state.questions.length > 0) {
          state.step = 2;
          state.busyMessage = "";
          paint();
        } else {
          await runGenerate();
        }
      } catch (err) {
        state.error = err.message || "Could not analyze your business right now.";
        state.busyMessage = "";
        paint();
      }
    });

    containerEl.querySelectorAll("[data-vs-ans]").forEach((inp) => {
      inp.addEventListener("input", () => { state.answers[inp.dataset.vsAns] = inp.value; });
    });
    containerEl.querySelectorAll("[data-vs-opt-field]").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.answers[chip.dataset.vsOptField] = chip.dataset.vsOptVal;
        paint();
      });
    });

    document.getElementById("vs-edit-desc")?.addEventListener("click", () => { state.step = 1; paint(); });
    document.getElementById("vs-back-btn")?.addEventListener("click", () => { state.step = state.questions.length ? 2 : 1; paint(); });
    document.getElementById("vs-skip-btn")?.addEventListener("click", () => runGenerate());
    document.getElementById("vs-generate-btn")?.addEventListener("click", () => runGenerate());

    containerEl.querySelectorAll("[data-vs-regen]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const section = btn.dataset.vsRegen;
        state.error = "";
        state.busyMessage = `Refining ${SECTION_LABELS[section] || section}…`;
        paint();
        try {
          const res = await apiFetch("/api/v2/agents/builder/regenerate-section", {
            method: "POST",
            timeoutMs: 60000,
            body: JSON.stringify({ draft_id: state.draftId, section }),
          });
          state.config = res.config;
          state.validation = res.validation;
          state.generatorSource = res.generator_source || state.generatorSource;
        } catch (err) {
          state.error = err.message || "Failed to regenerate section.";
        }
        state.busyMessage = "";
        paint();
      });
    });

    document.getElementById("vs-preview-voice")?.addEventListener("click", async () => {
      const lv = state.config?.language_voice || {};
      try {
        const res = await apiFetch("/api/v2/agents/voices/preview", {
          method: "POST",
          timeoutMs: 30000,
          body: JSON.stringify({
            provider: lv.tts_provider || "cartesia",
            voice_id: lv.tts_voice_id || "",
            language: lv.primary_language || "en-IN",
            text: (state.config?.greeting_message || "Hello from Voicely!").slice(0, 200),
          }),
        });
        if (res.supported && res.audio_base64) {
          if (previewAudio) previewAudio.pause();
          previewAudio = new Audio(`data:${res.mime_type || "audio/wav"};base64,${res.audio_base64}`);
          previewAudio.play().catch(() => {});
        } else if (window.speechSynthesis && res.fallback_text) {
          window.speechSynthesis.cancel();
          window.speechSynthesis.speak(new SpeechSynthesisUtterance(res.fallback_text));
        }
      } catch (err) {
        state.error = "Voice preview unavailable right now.";
        paint();
      }
    });

    document.getElementById("vs-save-prompt")?.addEventListener("click", async () => {
      const promptTxt = document.getElementById("vs-prompt-editor")?.value || "";
      state.config.system_prompt = promptTxt;
      state.busyMessage = "Validating & saving prompt…";
      paint();
      try {
        const res = await apiFetch(`/api/v2/agents/builder/drafts/${encodeURIComponent(state.draftId)}/config`, {
          method: "PUT",
          body: JSON.stringify({ config: state.config }),
        });
        state.config = res.config;
        state.validation = res.validation;
      } catch (err) {
        state.error = err.message || "Failed to save prompt changes.";
      }
      state.busyMessage = "";
      paint();
    });

    document.getElementById("vs-test-call")?.addEventListener("click", async () => {
      state.error = "";
      state.busyMessage = "Preparing live browser voice test…";
      paint();
      try {
        const res = await apiFetch(`/api/v2/agents/builder/drafts/${encodeURIComponent(state.draftId)}/publish`, {
          method: "POST",
          timeoutMs: 30000,
          body: JSON.stringify({ mode: "draft" }),
        });
        state.busyMessage = "";
        paint();
        if (onTestAgent && res.agent) onTestAgent(res.agent);
      } catch (err) {
        state.error = err.message || "Could not start test call.";
        state.busyMessage = "";
        paint();
      }
    });

    document.getElementById("vs-publish-btn")?.addEventListener("click", async () => {
      state.error = "";
      state.busyMessage = "Publishing your AI employee…";
      paint();
      try {
        const res = await apiFetch(`/api/v2/agents/builder/drafts/${encodeURIComponent(state.draftId)}/publish`, {
          method: "POST",
          timeoutMs: 30000,
          body: JSON.stringify({ mode: "published" }),
        });
        state.publishedAgent = res.agent;
        state.validation = res.validation;
        state.busyMessage = "";
        paint();
        if (onPublished && res.agent) onPublished(res.agent);
      } catch (err) {
        state.error = err.message || "Cannot publish until critical errors are resolved.";
        state.busyMessage = "";
        paint();
      }
    });
  }

  async function runGenerate() {
    state.error = "";
    state.busyMessage = "Designing conversation flow, FAQs, greeting & safety checks…";
    paint();
    try {
      const res = await apiFetch("/api/v2/agents/builder/generate", {
        method: "POST",
        timeoutMs: 60000,
        body: JSON.stringify({
          draft_id: state.draftId,
          description: state.description,
          preferred_language: state.preferredLanguage,
          answers: state.answers,
          business_profile: state.profile,
        }),
      });
      state.draftId = res.draft_id;
      state.config = res.config;
      state.validation = res.validation;
      state.profile = res.business_profile || state.profile;
      state.generatorSource = res.generator_source || "gemini";
      state.step = 3;
    } catch (err) {
      state.error = err.message || "Failed to generate AI employee.";
    }
    state.busyMessage = "";
    paint();
  }

  paint();
}
