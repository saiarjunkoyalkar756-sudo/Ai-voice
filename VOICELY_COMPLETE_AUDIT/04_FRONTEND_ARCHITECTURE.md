# 04 — Frontend Architecture Audit

**Audit Date:** 2026-12-19  
**Frontend Root:** `c:\Users\koyal\Downloads\SAIARJUN_GITHUB\Ai-voice\frontend`

---

## 1. Framework, Stack & Build Configuration

- **Architecture:** No React/Next.js build in `Ai-voice/frontend/` (`package.json` is minimal for `seo_build.mjs`). Instead, `frontend/` is a **hybrid multi-app static bundle** combining:
  1. **Customer & Admin SPAs** (`client-crm/`, `admin/`): Vanilla ES6 Modules (`<script type="module">`), shared helper `frontend/shared/api.js`, shared CSS (`styles.css`, `vercel-ui.css`), Lucide icons (`/static/vendor/lucide/lucide.min.js`), and LiveKit WebRTC UMD (`livekit-client.umd.min.js`).
  2. **Framer Static Export** (`index.html`, `subpages/*.html`): Pre-rendered Framer HTML/React hydration bundles + `shared/voicely-audio.js` (`:1-416`).
  3. **Bespoke Static SEO Pages** (`solutions/*.html`, `use-cases/*.html`, `languages/*.html`, `blog/*.html`, `pricing.html`, `contact.html`, `privacy.html`, `terms.html`): Pure HTML5 + `shared/voicely-theme.css` + `shared/site-nav.js`.
  4. **Legacy Cyberhost/VK Realty App** (`dashboard.html`, `tinglish-vk-realty/`, `app.js`, `dashboard.js`, `whatsapp-connect.js`).
- **Build Command (`vercel.json:2-4`):** `node scripts/seo_build.mjs`, `outputDirectory: "."`, `cleanUrls: true`.
- **Edge Middleware (`frontend/middleware.js:1-146`):** Runs before static files and `vercel.json` rewrites. Isolates `ADMIN_HOSTS` (`admin.voicelyai.in`) from `CUSTOMER_HOSTS` (`app.`, `crm.`, `clients.`, `billing.voicelyai.in`) and marketing hosts.

---

## 2. State Management, API Communication & Auth Handling

- **Shared API Client (`frontend/shared/api.js`):**
  - Sends `credentials: "include"` (cookies) + optional `Authorization: Bearer` header + `X-Voicely-App` header (`customer` or `admin`) on every request (`api.js:36`).
  - Automatically attempts token refresh via `POST /api/v2/auth/refresh` on `401`.
  - **CORS Mismatch Risk (`ui_server.py:108`):** `CORSMiddleware` omits `X-Voicely-App` from `allow_headers`. Currently masked because Vercel proxies `/api/*` same-origin, but direct cross-origin requests to `api.voicelyai.in` fail preflight.
- **Session Storage:**
  - Customer portal uses `voicely_auth` (`HttpOnly` cookie) + `voicely-auth-token` / `voicely_org_id` in `localStorage`.
  - Admin portal uses host-only `voicely_admin_auth` (`HttpOnly` cookie) + `voicely-admin-auth-token`.
  - **Legacy Mismatch:** `platform_routes.py:492` (`/admin/compiler`) reads `voicely-auth-token` instead of `voicely-admin-auth-token`.

---

## 3. Refresh Behavior, Dual-Personality Routing & Hydration Bugs

1. **`middleware.js` vs `vercel.json` vs `ui_server.py` Dual-Personality Split:**
   - `frontend/middleware.js:124-135` unconditionally rewrites 9 slugs (`/solutions`, `/pricing`, `/security`, `/blog`, `/about`, `/contact`, `/customers`, `/privacy`, `/terms`) to `/subpages/${slug}.html`.
   - Meanwhile `ui_server.py:3898-3907` only prefers `subpages/` for 5 slugs (`solutions`, `security`, `customers`, `about`, `blog`).
   - **Impact:** `/pricing`, `/privacy`, `/terms` render **bespoke HTML on EC2 FastAPI** and **Framer placeholder HTML on Vercel**. On `/contact`, `subpages/contact.html:538` shadows `frontend/contact.html`, breaking `POST /api/public/contact`.
2. **Framer Direct-Link Navigation vs Refresh:**
   - `frontend/index.html:674,692` and Framer navbars link directly to `/subpages/*.html` in places while clean URLs rewrite via `middleware.js`/`vercel.json` (`SOLUTIONS_REFRESH_BUG_REPORT.md:1-74`).
3. **Cache-Busting Strategy:**
   - `client-crm/index.html` and `admin/index.html` use manual query-string cache busters (`?v=20261218e`). Any edit without bumping the query string risks stale browser module caching.
4. **DOM XSS Risks:**
   - `ui_server.py:2941,2953` (`DEMO_PAGE_HTML`) injects `e.message` via `innerHTML`.
   - `frontend/login.html:1323` writes `data.message` into `errorEl.innerHTML`.

---

## 4. Accessibility, Responsive Design & Dead Code

- **Responsive Design:**
  - `client-crm/index.html:32-39` and `styles.css:7947-8010` collapse sidebars/tables at `960px`, `900px`, `640px`.
  - Bespoke SEO pages collapse cleanly across `720px–1020px` via `voicely-theme.css`.
  - Framer pages handle `1200px` / `810px` / `809px` breakpoints.
  - **Gap:** `docs_html/index.html` uses `.grid { grid-template-columns: 1fr 1fr }` with **no `@media` mobile breakpoint**.
- **Dead Code & Unused Assets:**
  - `frontend/admin/admin.js:156-177`: Unused `renderUsers()` function.
  - `frontend/demo.html:109`: Calls dead `/api/contact.php`.
  - `frontend/whatsapp-connect.js:87,93`: 3 `"Coming soon"` placeholder integration cards.
  - `frontend/app.js:28-37,57`: Hardcoded `Cyberhost Main Agent` & fallback site-visit properties.
  - `Ai-voice/Voicely_landing/`: Duplicate Framer export archive retaining `particular-reassurance-420724.framer.app` canonicals.
