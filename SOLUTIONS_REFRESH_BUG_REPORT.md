# SOLUTIONS_REFRESH_BUG_REPORT.md

**Branch:** `fix/solutions-refresh-consistency`  
**Backup Branch:** `backup/pre-solutions-fix` (`737a399`)  
**Vercel Staging/Preview Verified:** `dpl_21SXQaPbRPemEehDqJKpebw3cK3b` (`https://voicely-frontend-7g2av6pz0-dart-ais-projects.vercel.app`)  
**Production Status:** **Not yet deployed** (awaiting your explicit approval).

---

## 1. Root Cause

Two different `/solutions` implementations existed in `frontend/`:
1. **Version A (Canonical Framer SPA Page):** Rendered client-side by `scripts/vendor/script_main.Ku381NAe.mjs` when clicking **Solutions** from `/` and exported statically at [frontend/subpages/solutions.html](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/subpages/solutions.html) (`Title: Voicely solutions | AI calling for your business workflows`, `H1: One voice platform. Every business conversation.`).
2. **Version B (Static Directory Index):** An older SEO directory index at `frontend/solutions/index.html` (`Title: Industry AI Voice Solutions (From ₹3.99/min) · Voicely`, `H1: Industry-tailored voice workflows built for Indian compliance`).

Although [frontend/vercel.json](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/vercel.json) contained `"source": "/solutions", "destination": "/subpages/solutions"`, **Vercel serves static filesystem files (`frontend/solutions/index.html`) before applying `vercel.json` `rewrites`**. As a result:
- Client-side SPA navigation from `/` rendered **Version A**.
- Direct URL access, refresh (`Ctrl+R`), hard refresh (`Ctrl+Shift+R`), incognito, and `/solutions/` hit `frontend/solutions/index.html` and rendered **Version B**.

---

## 2. Files Changed

| File | Change |
|---|---|
| [frontend/middleware.js](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/middleware.js) | Added `/solutions` and `/solutions/` to `matcher`. On marketing hosts, `/solutions/` issues a `308` redirect to canonical `/solutions`, and `/solutions` rewrites at the Edge Middleware layer (before static filesystem resolution) to `/subpages/solutions`. Sub-routes like `/solutions/ecommerce` pass through untouched. |
| [frontend/vercel.json](file:///c:/Users/koyal/Downloads/SAIARJUN_GITHUB/Ai-voice/frontend/vercel.json) | Added `Cache-Control: public, max-age=0, must-revalidate` for marketing HTML routes (`/solutions`, `/subpages/:path*`, etc.) to prevent stale HTML after deployments, and `Cache-Control: public, max-age=31536000, immutable` for `/scripts/vendor/*`, `/assets/*`, and `/_next/static/*`. |

*(No auth, cookies, Supabase, admin/customer separation, database schemas, or backend services were modified.)*

---

## 3. Before / After Behavior

| Scenario | Before (Production `voicelyai.in`) | After (Staging Preview `dpl_21SXQaPbRPemEehDqJKpebw3cK3b`) |
|---|---|---|
| Click `Solutions` from `/` | Version A (`One voice platform...`) | Version A (`One voice platform...`) |
| Direct open `/solutions` | Version B (`Industry-tailored...`) | Version A (`One voice platform...`) |
| Refresh (`Ctrl+R`) | Switched A → Version B | Version A (`One voice platform...`) |
| Hard Refresh (`Ctrl+Shift+R`) | Version B | Version A (`One voice platform...`) |
| Incognito `/solutions` | Version B | Version A (`One voice platform...`) |
| `/solutions/` (trailing slash) | Version B (no redirect) | `308` → `/solutions` → Version A |
| Back / Forward navigation | `/` ↔ Version A | `/` ↔ Version A |
| `/solutions/ecommerce` | `200` E-commerce page | `200` E-commerce page (preserved) |

---

## 4. Test Results

1. **Automated Local Tests (`python -m pytest tests/test_public_marketing_pages.py tests/test_admin_customer_separation.py --tb=short -v`):**
   - **48 passed in 9.67s** (0 failures).
2. **Edge Middleware Unit Check (`node`):**
   - `https://voicelyai.in/solutions` → `x-middleware-rewrite: https://voicelyai.in/subpages/solutions`
   - `https://voicelyai.in/solutions/` → `308` `location: https://voicelyai.in/solutions`
   - `https://voicelyai.in/solutions/ecommerce` → `x-middleware-next: 1`
3. **Live Chrome Verification on Vercel Staging Preview (`https://voicely-frontend-7g2av6pz0-dart-ais-projects.vercel.app`):**
   - All 7 `/solutions` scenarios rendered `Title: Voicely solutions | AI calling for your business workflows` and `H1: One voice platform. Every business conversation.`
   - `/solutions/ecommerce` returned `200` (`E-commerce & D2C Voice AI Solutions · Voicely`).

---

## 5. Deployment Steps (On Your Approval)
1. Merge `fix/solutions-refresh-consistency` into `fix/admin-customer-separation` / `main`.
2. Deploy `frontend/` to Vercel production:
   ```powershell
   cd frontend; vercel --prod --yes
   ```
3. Verify `https://voicelyai.in/solutions` and `https://voicelyai.in/solutions/` live in Chrome.

---

## 6. Rollback Steps
- **Vercel:** `cd frontend; vercel rollback` (restores `dpl_8FT31KpKubjM6w6Qtrx4Ybsi7Pp8`).
- **Git:** `git revert <commit>` (non-destructive).
