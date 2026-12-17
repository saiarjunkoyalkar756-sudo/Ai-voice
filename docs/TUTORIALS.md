# Integration Tutorials

Step-by-step guides to integrate Voicely AI into your website, CRM, and telephony stack.

---

## Tutorial 1: 5-Minute Workspace & Agent Launch
1. Open `https://app.voicelyai.in` and sign in with **Google** or email/password.
2. Open **AI Employees** in the sidebar and create or customize an agent (system prompt, greeting, voice TTS provider `cartesia` / `sarvam` / `gemini`, and STT `sarvam` / `soniox`).
3. Click **Start Demo Call** inside the workspace (`GET /api/demo-token`) to test live WebRTC voice conversation directly from your browser.
4. Upload product/company brochures or URLs under **Knowledge Base** (`POST /api/v2/knowledge/upload`) so the agent answers domain questions accurately.

---

## Tutorial 2: Auto-Ingest Leads from Meta Ads / Website Forms
Use an Organization API key (`vk_live_...`) to push incoming leads directly into your Voicely CRM pipeline:

1. In `https://app.voicelyai.in` → **Developers**, generate an API key (`POST /api/v2/auth/api-keys`) with `leads:write` scope.
2. Configure Zapier, Make, or your backend form handler to send a POST request to:
   `POST https://api.voicelyai.in/api/v2/leads/ingest/<YOUR_ORG_ID>`
   with header `X-Voicely-API-Key: vk_live_...`.
3. Every ingested lead automatically appears in your **Leads** board (`stage: "new"`) scoped to your organization.

---

## Tutorial 3: Sync Call Transcripts & Outcomes to Your CRM via Webhooks
1. In **Developers** → **Webhooks**, add your HTTPS receiver URL (`POST /api/v2/webhooks`) subscribed to `["call.completed", "lead.created"]`.
2. Copy the returned `whsec_...` secret and verify `X-Voicely-Signature` on incoming POSTs (see the Webhook Documentation guide).
3. Trigger a sample payload with `POST /api/v2/webhooks/{endpoint_id}/test` and inspect response logs under `GET /api/v2/webhooks/deliveries`.

---

## Tutorial 4: Sarvam Samvaad Number Provisioning & Inbound Calls
1. Top up your wallet under **Credits and Billing** (`POST /api/v2/billing/checkout` via Razorpay).
2. Open **Phone Numbers**, purchase a ₹549/mo Sarvam pool number (or import an existing E.164 DID via `POST /api/v2/telephony/numbers`), and assign it to your active AI Employee.
3. Point your telephony provider's callback webhook to `https://webhooks.voicelyai.in/api/v2/webhooks/sarvam` with your configured `SARVAM_WEBHOOK_SECRET` so every completed call logs transcripts and meters duration cleanly.
