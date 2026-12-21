# 10 — Hosting and DevOps Audit

**Audit Date:** 2026-12-19  
**Note:** Live AWS EC2 Console billing/security groups, Vercel Dashboard env vars, and Cloudflare Dashboard DNS/WAF settings are **NOT VERIFIED** (read-only API/dashboard access unavailable). Local Docker, Caddy, Vercel config, and EC2 SSH host inspection (performed earlier in session) are **VERIFIED**.

---

## 1. Current Hosting Topology

| Layer | Provider / Host | Verified Configuration | Status & Risks |
|---|---|---|---|
| **Frontend & Edge Routing** | **Vercel** (`dart-ais-projects/voicely-frontend`) | `frontend/vercel.json` (`seo_build.mjs`, `cleanUrls: true`) + `frontend/middleware.js` | **Active** (latest prod deploy `dpl_FH9MzJft9oofV6z3fi3MASnYZNnU`). Proxies `/api/*`, `/static/*`, `/health`, `/dashboard` to `https://api.voicelyai.in`. |
| **Backend & Voice Engine** | **AWS EC2** (`3.27.169.179`, `ubuntu`, `docker-compose.yml`) | 2 containers: `voicely_core` (`python:3.11-slim` + `supervisord`) and `voicely_caddy` (`caddy:2-alpine`) | **Active** (`agent` pid 7 running 11+ days; `ui_server` running `:8000`). **Billing Risk:** EC2 free-trial period ended; generates ongoing AWS charges. |
| **Database, Auth JWKS & S3** | **Supabase** (`nxztbipouwesdiewsnkk`, `ap-northeast-2`) | Postgres 17.12, S3 (`call-recordings`, `knowledge-files`), Realtime | **Active & Healthy** (verified via Supabase MCP). Shared with unrelated student/hub tables. |
| **Cache / KV** | **Upstash Redis** (`rediss://` + REST) | `REDIS_URL`, `UPSTASH_REDIS_REST_*` | **Configured** in `.env` & EC2. |
| **DNS / CDN / WAF** | **Cloudflare** | Historical setup | **NOT VERIFIED** (no Cloudflare API credentials configured in this audit). |
| **CI/CD** | **GitHub Actions** | **NONE** (`.github/` directory does not exist in `Ai-voice/`) | **Missing** — deployments are manual (`vercel --prod` + `scp`/`docker cp`). |

---

## 2. Docker, Supervisord & Caddyfile Analysis

- **`Dockerfile` (`1-39`):** Multi-stage `python:3.11-slim`; installs `build-essential`, `libopus-dev`, `ffmpeg` in builder and `supervisor`, `ffmpeg`, `libopus0`, `curl` in runtime; exposes `8000 8081`; entrypoint `supervisord`.
- **`docker-compose.yml` (`1-47`):**
  - `voicely` (`voicely_core`): `restart: always`, `ports: "8000:8000", "8081:8081"`, `env_file: .env`, healthcheck `curl -f http://localhost:8000/health` (30s interval). **No CPU/memory resource limits** (`deploy.resources` unset).
  - `caddy` (`voicely_caddy`): `restart: always`, `ports: "80:80", "443:443"`, mounts `./Caddyfile`, `caddy_data`, `caddy_config`.
- **`supervisord.conf` (`1-37`):**
  - `[program:agent]`: `python agent.py start` (`stopwaitsecs=30`, `startretries=10`).
  - `[program:ui_server]`: `uvicorn ui_server:app --host 0.0.0.0 --port 8000 --workers 1` (`stopwaitsecs=15`, `startretries=5`).
- **`Caddyfile` (`1-42`):**
  - Proxies `api.voicelyai.in` and `app.voicelyai.in` to `localhost:8000` (Note: on EC2 `docker-compose.yml`, `caddy` proxies to `voicely:8000`; `app.voicelyai.in` in `Caddyfile` is redundant with Vercel's `app.voicelyai.in` host routing).
  - **Missing in Caddyfile:** No rate limiting, no stripping of `X-Voicely-App` / `X-Forwarded-Host` spoofable headers.

---

## 3. Infrastructure & Operational Gaps

1. **Port `8081` Exposed in `docker-compose.yml:12`:** Exposes Prometheus metrics port publicly on the Docker host unless blocked by AWS Security Group (`NOT VERIFIED`).
2. **Broken Rollout Script:** `scripts/canary_rollout.sh:23` runs `docker compose restart agent` (invalid service name; should be `docker exec voicely_core supervisorctl restart agent`).
3. **Env Sync Trap:** `docker-compose.yml` uses `env_file: .env` (not a volume mount), while `ui_server.py:56` calls `load_dotenv("/app/.env")`. Updating `~/voicely/.env` on EC2 without `docker cp` to `/app/.env` or `docker compose up -d` leaves `voicely_core` stale.
4. **Local State Outside Postgres:** `data/tenancy.db`, `data/auth_otps.db`, `data/campaigns/*.json`, `data/agent_config_versions.json`, `config.json`, `MEMORY_DIR` live inside container/host filesystem with no automated off-box backup cron.
5. **No Automated CI/CD or Offsite Backup Pipeline:** Zero GitHub Actions workflows for `pytest`, linting, `vercel` deploy, or `pg_dump`/volume snapshots.
