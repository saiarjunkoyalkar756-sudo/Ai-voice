# Voicely — Live Production Architecture & Hosting Blueprint

> **Target Platform:** Voicely Enterprise Voice AI  
> **Architecture Version:** 3.0 (Hardened Production)  
> **Status:** Production-Ready Blueprint  

---

## 1. Executive Architecture Overview

Voicely is designed as a **decoupled, real-time voice infrastructure** separated into two distinct execution planes:
1. **The Signaling & Management Plane (FastAPI Core):** Stateless REST/WebSocket API handling authentication, CRM sync, analytics, campaign orchestration, and user dashboards.
2. **The Media & Voice Execution Plane (LiveKit Agent Workers):** Stateful, low-latency audio processing workers that stream bidirectional audio between telephone callers and real-time AI models.

```mermaid
flowchart TD
    subgraph EdgeLayer["1. Edge & DNS Layer"]
        CF["Cloudflare (DNS, DDoS Protection, WAF, SSL Termination)"]
        Caddy["Caddy Reverse Proxy (Auto TLS, Host Routing, Rate Limiting)"]
    end

    subgraph TelephonyLayer["2. Telephony & Audio Transport"]
        PSTN["Global PSTN / Mobile Networks"]
        Twilio["Twilio Elastic SIP Trunk (Caller ID: +17372508034)"]
        Telnyx["Telnyx SIP Trunk (Enterprise Backup)"]
        LKSIP["LiveKit SIP Gateway (3hut7r5rhrj.sip.livekit.cloud)"]
        LKMedia["LiveKit Cloud Media Engine (WebRTC / SFU)"]
    end

    subgraph ComputeLayer["3. Production Compute (Docker / VM / ECS)"]
        subgraph AppCluster["Stateless Web Service"]
            API1["FastAPI Core Instance A (:8000)"]
            API2["FastAPI Core Instance B (:8000)"]
        end
        subgraph WorkerCluster["Stateful Voice Worker Pool (Auto-Scaling)"]
            Worker1["Agent Worker 1 (LiveKit Runner)"]
            Worker2["Agent Worker 2 (LiveKit Runner)"]
            WorkerN["Agent Worker N (Auto-Scaled)"]
        end
    end

    subgraph DataLayer["4. Managed Data & Storage Layer"]
        SupabaseDB["Supabase Postgres (26 Tables + RLS, Port 6543 Supavisor)"]
        SupabaseS3["Supabase S3 Storage (call-recordings, private)"]
        UpstashRedis["Upstash Serverless Redis (State Cache & Rate Limits)"]
    end

    subgraph AICloud["5. Real-Time Model Cloud"]
        Gemini["Google Gemini 2.5 Flash (Conversational Reasoning)"]
        Groq["Groq Cloud Llama 3.3 (Sub-250ms Fast Turnaround)"]
        Sarvam["Sarvam AI (Indic STT & TTS: Telugu/Hindi)"]
        Soniox["Soniox (Streaming Speech-to-Text)"]
        Inworld["Inworld AI (Real-Time Caller Age & Emotion Profiler)"]
        CalCom["Cal.com v2 API (Autonomous Scheduling)"]
    end

    PSTN <--> Twilio & Telnyx
    Twilio & Telnyx <--> LKSIP
    LKSIP <--> LKMedia
    LKMedia <--> Worker1 & Worker2 & WorkerN

    CF --> Caddy
    Caddy --> AppCluster
    AppCluster <--> SupabaseDB & UpstashRedis & CalCom & Twilio

    WorkerCluster <--> LKMedia
    WorkerCluster <--> AICloud
    WorkerCluster --> SupabaseDB
    WorkerCluster --> SupabaseS3
```

---

## 2. Component Specifications

### 2.1. Ingress & Reverse Proxy Layer (Caddy + Cloudflare)
- **Role:** Handles SSL termination, gzip/brotli compression, HTTP/2 & HTTP/3 multiplexing, and reverse-proxies requests to the internal application port (`:8000`).
- **Security Policies:**
  - Strict Transport Security (HSTS) with 1-year preload.
  - Custom rate-limiting on sensitive endpoints (`/api/auth/*` max 5 req/min; `/api/call/*` max 10 req/min).
  - Masking internal error traces (500s converted to sanitized JSON responses).

### 2.2. FastAPI Application Core (`ui_server.py`)
- **Container Strategy:** Docker container running Gunicorn with Uvicorn workers (`uvicorn.workers.UvicornWorker`).
- **Resource Allocation:** 2 vCPU, 4GB RAM per container (stateless; easily scaled horizontally behind a round-robin load balancer).
- **Key Responsibilities:**
  - Exposes customer dashboards, admin panels, and CRM integrations.
  - Programmatic call dispatch (`POST /api/call/single`, `POST /api/call/bulk`).
  - Webhook processing with HMAC signature verification.

### 2.3. LiveKit Agent Worker Pool (`agent.py`)
- **Container Strategy:** Dedicated worker container running `python agent.py start`.
- **Scaling Metric:** Scales based on **active concurrent calls**.
  - 1 vCPU and 1.5GB RAM handles ~15–20 concurrent WebRTC voice streams with local VAD (Silero).
  - Workers establish persistent outbound WebSocket connections to LiveKit Cloud (`wss://voicely-eq2rrk4q.livekit.cloud`). No inbound ports need to be exposed on the worker host!
- **Audio Pipeline Latency Budget (<600ms End-to-End):**
  - **Voice Activity Detection (Silero VAD):** ~50ms
  - **STT (Soniox / Sarvam Streaming):** ~120ms
  - **LLM First-Token Generation (Gemini 2.5 / Groq):** ~180ms
  - **TTS First Audio Chunk (Sarvam / Smallest / Cartesia):** ~150ms
  - **Network / WebRTC Transit:** ~80ms

### 2.4. Telephony & SIP Interconnect
- **Primary Carrier:** Twilio Elastic SIP Trunking.
  - Numbers: `+17372508034` (US Outbound) & Indian DID (optional expansion).
  - Dispatch URI: `sip:3hut7r5rhrj.sip.livekit.cloud`
- **Secondary Carrier:** Telnyx SIP Connection `3094577098304521681` (*"Forward Only"*).
  - Automatic failover if Twilio experiences carrier-level route exhaustion.

---

## 3. Production Deployment Topologies

Depending on your budget and scaling phase, choose between **Tier 1 (Single Production VM)** or **Tier 2 (Cloud Managed Cluster)**:

### Topology A: Cost-Effective Production VM ($40–$80/mo)
*Ideal for up to 50 concurrent calls (~5,000 calls/day).*

- **Host Provider:** Hetzner Cloud (CPX41: 8 vCPU, 16GB RAM) or AWS EC2 (`c6i.xlarge`) or DigitalOcean Droplet.
- **OS:** Ubuntu 24.04 LTS (x86_64).
- **Orchestration:** Docker Compose + Systemd watchdog + Docker auto-restart.

```
/opt/voicely/
├── docker-compose.prod.yml
├── .env.production
├── Caddyfile
├── data/
└── logs/
```

### Topology B: Enterprise Cloud Kubernetes / AWS ECS ($250+/mo)
*Ideal for scaling from 50 to 1,000+ concurrent calls.*

- **API Layer:** AWS ECS Fargate or Google Cloud Run (stateless, autoscaling 1–10 tasks).
- **Worker Layer:** AWS ECS on EC2 with Autoscaling Groups (scaling out on CPU/Worker load).
- **Database:** Supabase Enterprise (Dedicated Postgres instance with automated PITR backups).

---

## 4. Production Docker Architecture

### 4.1. Multi-Stage Production Dockerfile

```dockerfile
# ── Stage 1: Build & Dependencies ──
FROM python:3.10-slim AS builder

WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    git \
    curl \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --prefix=/install -r requirements.txt
RUN pip install --no-cache-dir --prefix=/install twilio redis boto3 gunicorn uvicorn

# ── Stage 2: Runtime Image ──
FROM python:3.10-slim AS runner

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    libopus0 \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Non-root security user
RUN groupadd -g 1001 voicely && useradd -u 1001 -g voicely -s /bin/bash -m voicely

COPY --from=builder /install /usr/local
COPY . /app

RUN chown -R voicely:voicely /app
USER voicely

EXPOSE 8000

# Health check probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1

CMD ["uvicorn", "ui_server:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "4"]
```

### 4.2. Production `docker-compose.prod.yml`

```yaml
version: '3.8'

services:
  caddy:
    image: caddy:2-alpine
    container_name: voicely_caddy
    restart: always
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - caddy_data:/data
      - caddy_config:/config
    depends_on:
      - api
    networks:
      - voicely_net

  api:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: voicely_api
    restart: always
    env_file: .env.production
    environment:
      - ENVIRONMENT=production
      - LOG_LEVEL=INFO
    expose:
      - "8000"
    networks:
      - voicely_net

  voice_worker:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: voicely_agent_worker
    restart: always
    command: ["python", "agent.py", "start"]
    env_file: .env.production
    environment:
      - ENVIRONMENT=production
      - LOG_LEVEL=INFO
    networks:
      - voicely_net

networks:
  voicely_net:
    driver: bridge

volumes:
  caddy_data:
  caddy_config:
```

### 4.3. Production `Caddyfile`

```caddy
voicely.yourdomain.com {
    encode gzip zstd

    # Rate Limiting & Security Headers
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        Referrer-Policy "strict-origin-when-cross-origin"
        -Server
    }

    # API and Dashboard Proxy
    reverse_proxy api:8000 {
        header_up X-Forwarded-Proto {scheme}
        header_up X-Real-IP {remote_host}
    }
}
```

---

## 5. Security & Isolation Hardening (Pentest Remediation)

To prevent the vulnerabilities discovered in legacy Voicely from existing in Voicely:

| Component | Pentest Threat | Voicely Production Hardening Policy |
| :--- | :--- | :--- |
| **Supabase Storage** | Public read bucket leak (114 call audios) | `call-recordings` bucket is `public: False`. Audio files are uploaded with signed expiring URLs (max 15 min TTL). |
| **Database Access** | Broken tenant isolation | Strict Row-Level-Security (RLS) policies on all 26 tables. No direct queries bypass `org_id` parameterization. |
| **Call Transcripts** | Sequential ID brute-force | Transcripts keyed by random UUIDv4 (`019283a1-7b...`). Sequential bigint IDs disabled for public endpoints. |
| **Live Call Monitoring** | Phone number leakage in room IDs | Room names use opaque identifiers (`call_hash_...`) instead of plain phone numbers. |
| **Toll Fraud & Abuse** | Unrestricted outbound call triggering | Outbound API endpoints locked behind Admin JWT authentication with per-client daily spend limits ($50/day hard cap). |
| **Agent Process Control** | SIGKILL via `/api/system/kill-agent` | System control endpoints removed or locked behind Superadmin HMAC token validation. |
| **Knowledge Compiler** | Local file read & SSRF | Knowledge sources disallow local file absolute paths; external HTTP ingestion strictly restricted to an allowlist. |

---

## 6. Observability, Telemetry & Alerts

1. **Error Tracking (Sentry):**
   - Sentry SDK integrated into `agent.py` and `ui_server.py`.
   - Captures unhandled voice exceptions, failed STT handshakes, and telephony drop-offs.
2. **Real-Time Metrics (Prometheus / Grafana):**
   - Active calls gauge (`active_calls_count`).
   - Turn latency histogram (`voice_turn_latency_ms`).
   - Error count per provider (`provider_error_total{provider="sarvam"}`).
3. **Database Health & Auditing:**
   - Every outbound and inbound call logs timestamps, duration, estimated cost (USD/INR), caller sentiment, and Cal.com booking confirmation.

---

## 7. Step-by-Step Production Launch Runbook

### Step 1: Provision Cloud Server
- Launch an Ubuntu 24.04 LTS instance with at least 4 vCPU, 8GB RAM.
- Attach a static Public Elastic IP.

### Step 2: Configure DNS Records
- `A` Record: `voicely.yourdomain.com` ➔ Server Elastic IP.
- Cloudflare Proxy: Enabled (Orange Cloud) with Full (Strict) SSL.

### Step 3: Server Bootstrap
```bash
# Update and install Docker
sudo apt update && sudo apt upgrade -y
sudo apt install -y curl git ufw
curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh
sudo usermod -aG docker $USER

# Configure Firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### Step 4: Clone & Populate Secrets
```bash
git clone https://github.com/your-org/Voicely.git /opt/voicely
cd /opt/voicely
cp .env.example .env.production
# Fill in verified credentials (LiveKit, Supabase, Twilio, Gemini, Sarvam, Redis, S3)
chmod 600 .env.production
```

### Step 5: Launch Container Stack
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

### Step 6: Verify Live Operation
```bash
# Verify containers are running healthy
docker ps

# Check API health
curl -s https://voicely.yourdomain.com/health | jq .

# Check LiveKit Worker logs
docker logs -f voicely_agent_worker
```
