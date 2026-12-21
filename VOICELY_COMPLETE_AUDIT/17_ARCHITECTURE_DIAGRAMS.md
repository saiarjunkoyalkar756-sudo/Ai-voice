# 17 — Architecture Diagrams (Evidence-Based)

All diagrams below reflect verified source code and live infrastructure as of 2026-12-19.

---

## 1. Overall Voicely Platform Architecture

```mermaid
flowchart TB
    Browser["User Browser"] -->|"HTTPS"| Vercel["Vercel Edge (voicely-frontend)"]
    Vercel -->|"Static / Framer / Bespoke HTML"| PublicPages["voicelyai.in Marketing & SEO"]
    Vercel -->|"Host: admin.voicelyai.in"| AdminSPA["frontend/admin/ SPA"]
    Vercel -->|"Host: app./crm.voicelyai.in"| ClientSPA["frontend/client-crm/ SPA"]
    Vercel -->|"/api/*, /static/*, /dashboard"| Caddy["AWS EC2 3.27.169.179 (Caddy :443)"]

    Caddy -->|"http://voicely:8000"| FastAPI["voicely_core: ui_server.py (1 worker)"]
    FastAPI -->|"LiveKit Dispatch"| Agent["supervisord: agent.py (4-16 idle procs)"]
    FastAPI <-->|"REST / Pooler SQL"| Supabase["Supabase nxztbipouwesdiewsnkk (Postgres 17 + S3)"]
    FastAPI <-->|"KV / Rate Limit"| Redis["Upstash Redis (rediss://)"]
    FastAPI <-->|"Local State (Needs Migration)"| LocalFiles["SQLite tenancy.db, auth_otps.db, config.json, campaigns/"]
    FastAPI <-->|"Orders & Verify"| Razorpay["Razorpay API v1 (Test Mode)"]

    Agent <-->|"WebRTC / SIP"| LiveKit["LiveKit Cloud + SIP Trunks"]
    LiveKit <-->|"PSTN"| Carriers["Twilio / Telnyx / Sarvam / Vobiz"]
    Agent <-->|"STT/LLM/TTS"| AI["Sarvam / Soniox / Gemini / Cartesia"]
    Agent -->|"Audio Egress"| Supabase
```

---

## 2. Authentication & Admin/Customer Separation Flow

```mermaid
flowchart LR
    subgraph AdminHost["admin.voicelyai.in"]
        ALogin["admin/login.html (No Google SSO)"] -->|"POST /api/auth/login (app_context=admin)"| AuthCheck{"is_superadmin?"}
        AuthCheck -->|"Yes"| AdminCookie["Set voicely_admin_auth (Host-Only, domain=None, sa=true)"]
        AuthCheck -->|"No"| Deny403["403 Forbidden"]
        AdminCookie --> AdminAPI["/api/admin/* -> require_superadmin"]
    end

    subgraph CustomerHost["app.voicelyai.in / crm.voicelyai.in"]
        CLogin["login.html (Password / OTP / Google SSO*)"] -->|"POST /api/auth/login"| CustCookie["Set voicely_auth (scope=customer)"]
        CustCookie --> CustAPI["/api/v2/* -> require_org_context"]
        CustCookie -.->|"Blocked by scope!=customer"| AdminAPI
    end
```
*\*Note: Google SSO currently fails with `NameError` at `ui_server.py:847`; `/api/auth/switch-org` and `/api/v2/auth/refresh` have scope-preservation gaps.*

---

## 3. AI Voice Call Lifecycle

```mermaid
sequenceDiagram
    participant U as Customer / Caller
    participant UI as CRM / SIP Trunk
    participant API as FastAPI ui_server.py
    participant LK as LiveKit Cloud
    participant AG as agent_runtime.py
    participant AI as STT / LLM / TTS
    participant DB as Supabase & S3

    U->>UI: Initiate Outbound Call or Inbound SIP
    UI->>API: POST /api/call/single (or SIP Dispatch)
    API->>DB: reserve_call_funds (₹25.00 in billing_wallets)
    API->>LK: create_dispatch -> agent.py
    LK->>AG: entrypoint(ctx) + BVC() + Egress S3
    AG-->>U: Cached Greeting / Intro
    loop Conversation Turns
        U->>AG: Audio Stream
        AG->>AI: STT (Sarvam/Soniox) -> LLM (Gemini + 1500/3000ms Guard) -> TTS (Gemini/Cartesia/Sarvam)
        AI-->>U: Audio PCM Frames
    end
    U->>AG: Hangup / Disconnect
    AG->>DB: unified_shutdown_hook -> Save call_logs, call_transcripts, S3 recording
    Note over AG,DB: GAP: LiveKit shutdown does NOT call usage_worker / finalize_call_charge
```

---

## 4. Billing & Wallet Ledger Flow

```mermaid
flowchart LR
    TopUp["Wallet Top-Up / ₹549 DID Buy"] -->|"POST /api/v2/billing/checkout"| RZP["Razorpay /orders (Test Mode)"]
    RZP -->|"Frontend Callback"| Verify["POST /api/v2/billing/verify-payment"]
    Verify -->|"HMAC-SHA256 OK"| PGWallet["pg_atomic_credit (SELECT FOR UPDATE)"]
    PGWallet --> Ledger["billing_ledger (Immutable Trigger)"]
    RZP -.->|"Webhook (CURRENTLY 401: Missing Secret)"| WH["POST /api/webhooks/razorpay"]
```

---

## 5. Database Relationships (Core Multi-Tenant SaaS)

```mermaid
erDiagram
    organizations ||--o{ org_members : has
    users ||--o{ org_members : belongs_to
    organizations ||--o{ agents : owns
    organizations ||--o{ phone_numbers : rents
    organizations ||--o{ billing_wallets : has
    billing_wallets ||--o{ billing_ledger : records
    organizations ||--o{ subscriptions : subscribes
    plans ||--o{ subscriptions : defines
    organizations ||--o{ call_logs : logs
    agents ||--o{ call_logs : handles
    call_logs ||--o{ call_transcripts : contains
    organizations ||--o{ leads : manages
    organizations ||--o{ crm_contacts : stores
    organizations ||--o{ support_tickets : opens
```
