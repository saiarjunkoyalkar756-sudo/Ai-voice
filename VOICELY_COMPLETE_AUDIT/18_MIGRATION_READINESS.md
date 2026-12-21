# 18 — Migration Readiness Assessment (AWS EC2 Free-Trial End)

**Audit Date:** 2026-12-19  
**Context:** AWS EC2 free-trial period has ended; `3.27.169.179` (`voicely_core` + `voicely_caddy`) now incurs ongoing AWS compute/EIP/egress charges. **No migration was executed in this audit.**

---

## 1. Current Workload Profile & Architecture Compatibility

- **Workloads on EC2:**
  1. `voicely_core` (`python:3.11-slim` + `supervisord`): `ui_server` (FastAPI/Uvicorn, 1 worker) + `agent.py` (LiveKit worker, 4–16 idle processes, Silero VAD + ONNX Runtime + LiveKit BVC noise cancellation + FFmpeg/libopus).
  2. `voicely_caddy` (`caddy:2-alpine`): TLS termination & reverse proxy.
- **State Stored on EC2 Filesystem (Must Migrate or Snapshot):**
  - `~/voicely/.env`
  - Inside container/data volumes: `data/tenancy.db` (SQLite), `data/auth_otps.db` (SQLite), `data/campaigns/*.json`, `data/agent_config_versions.json`, `config.json`, `MEMORY_DIR` (`re_voice_memory/` Markdown/YAML + `.kv_store.db`).
  - `caddy_data` & `caddy_config` Docker volumes (TLS certs).
- **External Managed Services (Keep Separate):**
  - **Supabase** (`nxztbipouwesdiewsnkk`, Postgres 17 + S3) and **Upstash Redis** (`rediss://`) should remain external managed services during any compute migration.

---

## 2. x86_64 vs. ARM64 Compatibility Assessment

Before recommending Oracle Cloud (OCI) Always Free Ampere A1 (`arm64`) vs. x86_64 VMs:
- **Verified Native Binary Dependencies in `Ai-voice/requirements.txt` & `Dockerfile`:**
  - `livekit-plugins-noise-cancellation` (BVC DSP native binary), `livekit-plugins-silero`, `onnxruntime>=1.24.0`, `av>=16.0.0`, `numpy>=2.4.0`, `grpcio>=1.78.0`, `cryptography>=46.0.0`, `pydantic_core>=2.41.0`, `passlib[bcrypt]`, `sounddevice>=0.5.0`, plus `libopus0` and `ffmpeg`.
- **Risk:** `livekit-plugins-noise-cancellation` (BVC) and `onnxruntime` rely on prebuilt wheels. While `linux/arm64` wheels exist for many packages, **BVC wheel availability and audio/VAD performance on `arm64` have NOT been verified in this repo** (no multi-arch `Dockerfile` or CI build exists).
- **Recommendation:** Test `docker buildx build --platform linux/arm64` on a staging VM before committing to an ARM64 production host; otherwise target low-cost **x86_64** compute first for zero-risk parity.

---

## 3. Hosting Alternatives Comparison

| Option | Specs & Cost | Pros | Cons / Risks |
|---|---|---|---|
| **OCI Always Free Ampere A1 (`arm64`)** | Up to 4 OCPU / 24 GB RAM (`$0/mo` Always Free tier) | Huge RAM for 4–16 LiveKit idle processes | **ARM64 wheel verification required** for `livekit-plugins-noise-cancellation` & `onnxruntime`; Always Free capacity/reclamation rules |
| **Low-Cost x86_64 VPS (Hetzner / DigitalOcean / Lightsail)** | 4 vCPU / 8 GB RAM (~`$12–$24/mo`) | **100% x86_64 binary parity** with current EC2; predictable flat pricing | Paid monthly (not free), but far cheaper than on-demand EC2 + egress |
| **Frontend Commercial Hosting (Cloudflare Pages / Caddy)** | `$0/mo` (CF Pages commercial-friendly) vs Vercel Pro (`$20/mo/seat`) | Resolves Vercel Hobby commercial-use restriction | Requires migrating `frontend/middleware.js` + `vercel.json` rules to CF Pages Functions/Workers |

---

## 4. Pre-Migration Prerequisites
1. Migrate `tenancy.db`, `auth_otps.db`, `campaigns/*.json`, and `SessionManager` out of local container disk into Supabase Postgres & Upstash Redis so compute is stateless.
2. Take verified backups (`pg_dump` + tarball of `~/voicely/data` and `~/voicely/.env`).
3. Keep TTL low on DNS (`api.voicelyai.in`) before cutover and run parallel smoke tests on the target host.
