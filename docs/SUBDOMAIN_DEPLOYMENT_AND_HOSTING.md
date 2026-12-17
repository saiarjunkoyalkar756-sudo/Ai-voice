# Subdomain Deployment, Security Review & Compliant Hosting Guide

**Status:** Draft for Review — **Do NOT apply production DNS, Caddy, Cloudflare, or DB migration changes without explicit operator approval.**

---

## 1. Vercel Hobby Commercial-Use Compliance & Hosting Alternatives

### Why Vercel Hobby Is Not Compliant for Voicely Production
Under **Vercel's Terms of Service (Section 4)**:
> *"You shall only use the Services under a Hobby plan for your personal or non-commercial use."*

Hosting a commercial SaaS marketing site (`voicelyai.in`), customer workspace (`app.voicelyai.in`), billing portal (`billing.voicelyai.in`), or admin console (`admin.voicelyai.in`) on **Vercel Hobby** violates Vercel's non-commercial clause regardless of bandwidth usage, creating suspension/takedown risk.

### Compliant Low-Cost Hosting Recommendations

| Option | Monthly Cost | Commercial Use Allowed? | Edge Middleware / Routing | Operational Overhead |
|---|---|---|---|---|
| **A. Cloudflare Pages + Workers (Recommended $0 Tier)** | **$0/mo** (Free tier) | **Yes** | Cloudflare Pages `_redirects`/`_headers` + optional Cloudflare Worker for host-based root routing | Very low — already using Cloudflare DNS/WAF/CDN on `voicelyai.in` |
| **B. Serve Frontend on Existing EC2 Caddy (`3.27.169.179`) behind Cloudflare CDN** | **$0/mo** extra (uses existing VPS) | **Yes** | Caddy `file_server` + `rewrite` blocks per host, cached globally via Cloudflare Edge (`proxied: true`) | Zero new vendors; shares VPS CPU/disk cleanly (`<150 MB` static assets) |
| **C. Vercel Pro** | **$20/seat/mo** | **Yes** | Native `middleware.js` + `vercel.json` + Vercel Firewall Pro features | Zero migration needed |

**Recommendation:** Migrate static + host-routed frontend subdomains from **Vercel Hobby** to **Cloudflare Pages Free** (or serve directly via **EC2 Caddy + Cloudflare Edge CDN**) to remain **100% commercially compliant at $0/month additional cost** without any Vercel ToS risk.

---

## 2. Proposed EC2 Caddyfile Changes (Not Yet Applied)

### Changes Needed When Approved:
1. **`engine.voicelyai.in` (Port 8081 Restriction — Rule #3 & #5):**
   - Replace unauthenticated proxy to `voicely:8081` with `respond 403` publicly so internal LiveKit worker HTTP port `8081` is **never** exposed publicly without auth (AWS Security Group already blocks direct `:8081` access).
2. **`voice.voicelyai.in` (Scoped & Authenticated Voice Engine API):**
   - Enforce `(cloudflare_only)` and `noindex` headers.
   - Allow **only** authenticated FastAPI voice routes (`/api/v2/agents/*`, `/api/call/*`, `/api/demo-token`, `/health`) → `voicely:8000`; return `403` for all admin/billing/internal paths.
3. **`webhooks.voicelyai.in` (Scoped Webhook Ingestion):**
   - Enforce `(cloudflare_only)` and `noindex` headers.
   - Allow **only** HMAC-verified webhook endpoints (`/api/webhooks/*`, `/api/v2/webhooks/*`, `/api/whatsapp/*`, `/health`) → `voicely:8000`; return `403` for all UI, dashboard, and admin paths.

```caddyfile
engine.voicelyai.in {
    import cloudflare_only
    header {
        X-Robots-Tag "noindex, nofollow"
        -Server
    }
    respond "Restricted internal engine endpoint" 403
}

voice.voicelyai.in {
    import cloudflare_only
    encode gzip zstd
    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
        X-Content-Type-Options "nosniff"
        X-Frame-Options "DENY"
        X-Robots-Tag "noindex, nofollow"
        -Server
    }
    @allowed_voice {
        path /api/v2/agents/* /api/call/* /api/demo-token /health
    }
    handle @allowed_voice {
        reverse_proxy voicely:8000 {
            header_up X-Forwarded-Proto https
            header_up X-Real-IP {remote_host}
        }
    }
    handle {
        respond "Forbidden on voice host" 403
    }
}

webhooks.voicelyai.in {
    import cloudflare_only
    header {
        X-Content-Type-Options "nosniff"
        X-Robots-Tag "noindex, nofollow"
        -Server
    }
    @allowed_webhooks {
        path /api/webhooks/* /api/v2/webhooks/* /api/whatsapp/* /health
    }
    handle @allowed_webhooks {
        reverse_proxy voicely:8000 {
            header_up X-Forwarded-Proto https
            header_up X-Real-IP {remote_host}
        }
    }
    handle {
        respond "Forbidden on webhooks host" 403
    }
}
```

---

## 3. Exact Proposed DNS Additions (Not Yet Applied)

| Subdomain | Record | Target | Cloudflare Proxy | Phase |
|---|---|---|---|---|
| `status.voicelyai.in` | `A` | `76.76.21.21` (or Cloudflare Pages CNAME if migrated) | DNS-only for TLS cert → Proxied | Phase 1 Deploy |
| `voice.voicelyai.in` | `A` | `3.27.169.179` | Proxied (`Full strict`) | Phase 2 |
| `webhooks.voicelyai.in` | `A` | `3.27.169.179` | Proxied (`Full strict`) | Phase 2 |
| `billing.voicelyai.in` | `A` | `76.76.21.21` (or Cloudflare Pages) | Proxied (`noindex`) | Phase 2 |
| `support.voicelyai.in` | `A` | `76.76.21.21` (or Cloudflare Pages) | Proxied (`noindex`) | Phase 2 |
| `partners.voicelyai.in` | `A` | `76.76.21.21` (or Cloudflare Pages) | Proxied (`noindex`) | Phase 2 |

---

## 4. Backups & Rollback Playbook

### Pre-Deployment Backups
1. **Git Backup Tag** (created before Phase 1 edits): `backup-pre-phase1` (`git checkout backup-pre-phase1` or `git revert HEAD` rolls back repo cleanly).
2. **EC2 Config Backup (run prior to touching EC2 Caddy or `.env`):**
   ```bash
   cp ~/voicely/Caddyfile ~/voicely/Caddyfile.bak-$(date +%Y%m%d-%H%M)
   cp ~/voicely/.env ~/voicely/.env.bak-$(date +%Y%m%d-%H%M)
   ```
3. **PostgreSQL Pre-Migration Backup (mandatory before Migration 010):**
   ```bash
   pg_dump "$DATABASE_URL" --format=custom --file="voicely_pre_010_$(date +%Y%m%d_%H%M).dump"
   ```

### Rollback Commands
- **Revert Git Branch:** `git checkout main && git reset --hard backup-pre-phase1`
- **Revert Vercel Frontend:** `vercel rollback <previous-deployment-url>`
- **Revert EC2 Caddy:** `cp ~/voicely/Caddyfile.bak-YYYYMMDD-HHMM ~/voicely/Caddyfile && docker exec voicely_caddy caddy reload --config /etc/caddy/Caddyfile`
- **Revert Migration 010 (if ever applied):** `psql "$DATABASE_URL" -f database/migrations/drafts/010_partners_and_support.down.sql`
