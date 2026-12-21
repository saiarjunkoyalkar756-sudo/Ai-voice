# 03 — Complete Website Page Inventory

**Audit Date:** 2026-12-19  
**Scope:** All 95 HTML files in `Ai-voice/` plus inline HTML routes in `ui_server.py` and `platform_routes.py`. Planned/missing pages are separated in Section 5.

---

## 1. Public Marketing Pages — Framer Export (`frontend/index.html` & `frontend/subpages/*.html`)

All 27 Framer pages share Framer static runtime JS, `shared/voicely-audio.js` (on audio-enabled pages), and responsive breakpoints (`>=1200px`, `810–1199.98px`, `<=809.98px`).

| URL (Vercel) | File Path | `<title>` | Type | Functionality & API Deps | SEO | Mobile | Status | Missing / Issues |
|---|---|---|---|---|---|---|---|---|
| `/` | `frontend/index.html` | `Voicely \| AI phone agents for Indian businesses` | Public | Hero, audio demos (`/audio/usecases/*.mp3`), workflow preview | Canonical `voicelyai.in/`, desc present, `index` | Yes | **Partial** | Contains `"Illustrative outcome"` and `"Placeholder showcase... Customer name / Role and company pending"` (`:674,692`) |
| `/solutions` | `frontend/subpages/solutions.html` | `Voicely solutions \| AI calling for your business workflows` | Public | Framer solutions overview | Canonical, desc | Yes | **Partial** | Shadows bespoke `frontend/solutions/index.html` via `middleware.js:125` |
| `/pricing` | `frontend/subpages/pricing.html` | `Voicely pricing \| AI calling from ₹3.99 per live minute` | Public | Framer pricing overview | Canonical, desc | Yes | **Partial** | Shadows `frontend/pricing.html` on Vercel (FastAPI serves `frontend/pricing.html` — split rendering!) |
| `/features` | `frontend/subpages/features.html` | `Voicely features \| Multilingual calling and CRM automation` | Public | Feature showcase | Canonical, desc, in `sitemap.xml` | Yes | **Working** | No bespoke counterpart |
| `/integrations` | `frontend/subpages/integrations.html` | `Voicely integrations \| Connect calls to your existing stack` | Public | Integration showcase | Canonical, desc, in `sitemap.xml` | Yes | **Working** | No bespoke counterpart |
| `/about` | `frontend/subpages/about.html` | `About Voicely \| Built for Indian business conversations` | Public | Company page | Canonical, desc | Yes | **Partial** | Shadows `frontend/about.html` |
| `/contact` | `frontend/subpages/contact.html` | `Book a live demo \| Voicely AI phone agents` | Public | **Broken form** (`method="post"` no backend `action`) | Canonical, desc | Yes | **Broken** | Form does not call `/api/public/contact`; has `mailto:*@example.com`; shadows working `frontend/contact.html` |
| `/customers` | `frontend/subpages/customers.html` | `Voicely customer stories \| Showcase placeholders` | Public | Template placeholder cards | Canonical, desc | Yes | **Broken / Placeholder** | Explicitly says `"not verified customer results"`; shadows `frontend/customers.html` |
| `/blog` | `frontend/subpages/blog.html` | `Voicely blog \| Editorial placeholders` | Public | Template blog cards | Canonical, desc | Yes | **Broken / Placeholder** | Shadows `frontend/blog.html` and orphans the 3 real `/blog/*.html` guides |
| `/security` | `frontend/subpages/security.html` | `Voicely security \| Review and approval pending` | Public | Placeholder security copy | Canonical, desc | Yes | **Broken / Placeholder** | Shadows `frontend/security.html` |
| `/privacy` | `frontend/subpages/privacy.html` | `Privacy policy \| Voicely \| Review pending` | Public | Placeholder privacy policy | Canonical, desc | Yes | **Broken / Placeholder** | Critical legal bug: shadows real `frontend/privacy.html` on Vercel |
| `/terms` | `frontend/subpages/terms.html` | `Terms of service \| Voicely \| Review pending` | Public | Placeholder terms | Canonical, desc | Yes | **Broken / Placeholder** | Critical legal bug: shadows real `frontend/terms.html` on Vercel |
| `/compare` | `frontend/subpages/compare.html` | `Compare calling workflows \| Voicely` | Public | Placeholder comparison | In `sitemap.xml` | Yes | **Broken / Placeholder** | Template placeholder in sitemap |
| `/changelog` | `frontend/subpages/changelog.html` | `Voicely product updates \| Release placeholders` | Public | Placeholder releases | Not in `sitemap.xml` | Yes | **Broken / Placeholder** | Retained template examples |
| `/download` | `frontend/subpages/download.html` | `Get started with Voicely \| Book a live demo` | Public | Placeholder app download | Not in `sitemap.xml` | Yes | **Broken / Placeholder** | States app download sections are placeholders |
| `/solutions/sales` | `frontend/subpages/solutions_sales.html` | `Voicely for Lead follow-up \| AI calling workflows` | Public | Lead follow-up page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `sales` slug mismatch |
| `/solutions/customer-success` | `frontend/subpages/solutions_customer-success.html` | `Voicely for Appointments \| AI calling workflows` | Public | Appointments page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `customer-success` slug mismatch |
| `/solutions/founders` | `frontend/subpages/solutions_founders.html` | `Voicely for EMI reminders \| AI calling workflows` | Public | EMI reminders page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `founders` slug mismatch |
| `/solutions/managers` | `frontend/subpages/solutions_managers.html` | `Voicely for Site visits \| AI calling workflows` | Public | Site visits page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `managers` slug mismatch |
| `/solutions/product-teams` | `frontend/subpages/solutions_product-teams.html` | `Voicely for Policy renewals \| AI calling workflows` | Public | Policy renewals page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `product-teams` slug mismatch |
| `/solutions/recruiting` | `frontend/subpages/solutions_recruiting.html` | `Voicely for COD confirmation \| AI calling workflows` | Public | COD confirmation page | Not in `sitemap.xml` | Yes | **Partial** | Legacy `recruiting` slug mismatch |
| `/blog/why-we-never-send-a-bot` (+ 5 other `subpages/blog_*.html`) | `frontend/subpages/blog_*.html` (6 files) | Meeting notetaker template titles | Public | Leftover Framer meeting-notetaker template articles | Not in `sitemap.xml` | Yes | **Broken / Irrelevant** | Off-brand meeting-notes template leftovers |

---

## 2. Bespoke SEO, Industry, Language & Utility Pages (`frontend/`)

All bespoke pages use `shared/voicely-theme.css` + `shared/site-nav.js`, full OG/Twitter/JSON-LD SEO tags, and responsive `@media` grids.

| URL | File Path | `<title>` | Status | Notes |
|---|---|---|---|---|
| `/platform` | `frontend/platform.html` | `Platform & Control Tower · Voicely (From ₹3.99/min)` | **Working** | Live on Vercel & FastAPI |
| `/careers` | `frontend/careers.html` | `Careers · Voicely` | **Working** | Live |
| `/thank-you` | `frontend/thank-you.html` | `Demo Request Received · Voicely` | **Working** | `noindex, nofollow` |
| `/404` | `frontend/404.html` | `Page Not Found (404) · Voicely` | **Working** | `noindex, nofollow` |
| `/demo` | `frontend/demo.html` | `Voicely Live Interactive Voice Demo` | **Broken** | Line `:109` calls dead `fetch('/api/contact.php')` (masked by `.catch()` fallback) |
| `/lab` | `frontend/lab/index.html` | `Voice Lab Archive · Voicely` | **Working** | `noindex, nofollow` |
| `/status` (`status.voicelyai.in`) | `frontend/status/index.html` | `System Status — Voicely AI` | **Working** | Calls `GET /api/public/status` (`:164`) |
| `/solutions` *(shadowed)* | `frontend/solutions/index.html` | `Industry AI Voice Solutions (From ₹3.99/min) · Voicely` | **Shadowed** | Shadowed by Framer `subpages/solutions.html` |
| `/solutions/{real-estate,bfsi-lending,ecommerce,healthcare,insurance}` | `frontend/solutions/*.html` (5 files) | Industry-specific titles | **Working** | Live, indexed, in `sitemap.xml` |
| `/use-cases` + 4 subpages | `frontend/use-cases/*.html` (5 files) | Use-case titles (`emi-reminders`, `cod-confirmation`, `lead-followup`, `appointment-booking`) | **Working** | Live, indexed, in `sitemap.xml` |
| `/languages` + 10 subpages | `frontend/languages/*.html` (11 files) | `hindi`, `hinglish`, `marathi`, `telugu`, `tamil`, `gujarati`, `kannada`, `bengali`, `malayalam`, `punjabi` | **Working** | `explore.html` 308-redirects -> `/languages` |
| `/blog/{dnd-compliance-ai-calling-india,hinglish-voice-ai-lead-qualification,reduce-rto-cod-confirmation-calls}` | `frontend/blog/*.html` (3 files) | Indian Voice AI guides | **Working (Orphaned)** | Live at direct URLs, but orphaned by `subpages/blog.html` shadowing `frontend/blog.html` |
| `/contact`, `/pricing`, `/privacy`, `/terms`, `/security`, `/customers`, `/about`, `/blog` *(bespoke)* | `frontend/*.html` (8 files) | Bespoke titles | **Shadowed** | Replaced on Vercel by Framer `subpages/*` via `middleware.js:124-135` |
| `/docs`, `/docs/view` | `docs_html/index.html` | `Voicely API & Voice Engine Documentation` | **Partial** | Collides with FastAPI `/docs`; lacks mobile `@media` CSS; back-link goes to `/` |

---

## 3. Private Portals, Auth, Customer App, Admin App & Legacy Dashboards

| URL | File Path | Purpose | Auth Required | API Deps | Status & Issues |
|---|---|---|---|---|---|
| `/login` | `frontend/login.html` | Customer login, Google SSO, OTP, forgot password, signup | Public | `/api/auth/*` | **Partial**: Google SSO fails with `NameError` at `ui_server.py:847` |
| `app.voicelyai.in/` (`crm.voicelyai.in/`, `/crm`, `/client-crm`) | `frontend/client-crm/index.html` | 14-tab Customer Workspace (Overview, AI Employees, Leads, Contacts & Tasks, Conversations, Campaigns, Phone Numbers, Knowledge, Analytics, Integrations, Team, Billing, Settings, Developers) | Customer JWT (`voicely_auth`) | `/api/v2/*`, `/api/auth/*`, `/api/demo-token`, `/api/call/single`, `/api/organizations/*` | **Working** (verified in Chrome); `whatsapp-connect.js` has 3 "Coming soon" cards |
| `admin.voicelyai.in/login` (`/admin/login`) | `frontend/admin/login.html` | Superadmin login (Google SSO disabled) | Public (admin host) | `/api/auth/{login,me,sync-cookie}` | **Working** |
| `admin.voicelyai.in/` (`/admin`) | `frontend/admin/index.html` | Superadmin Control Tower (Orgs, Users, Number Pool, Billing, Voice AI, Support, Partners, Webhooks, Health, Governance, Settings) | Superadmin JWT (`voicely_admin_auth`) | `/api/admin/*`, `/api/system/health-details` | **Working**; dead `renderUsers()` at `admin.js:156-177` |
| `/admin/compiler` | `platform_routes.py:492` | Client cartridge/KB compiler UI | **Missing Auth** | `/api/admin/compiler*` | **Broken / Unsecured**: 404 on Vercel; no auth check; reads wrong token key |
| `support.voicelyai.in/` (`/support`) | `frontend/support/index.html` | Customer & public support tickets | Optional | `/api/v2/support/*` | **Working** |
| `partners.voicelyai.in/` (`/partners`) | `frontend/partners/index.html` | Partner & reseller dashboard | Customer JWT | `/api/v2/partners/*` | **Working** |
| `/dashboard` | `frontend/dashboard.html` | Legacy Cyberhost / VK Realty dashboard | JWT | `/api/agents*`, `/api/calls*`, `/api/whatsapp/*` | **Outdated / Duplicate**: hardcoded "Cyberhost" branding |
| `/tinglish-vk-realty*` | `frontend/tinglish-vk-realty/{index,login,dashboard}.html` | Legacy Hyderabad real-estate microsite | Mixed | `/api/auth/*`, `/api/*` | **Outdated / Duplicate**: `login.html` lacks `noindex` |

---

## 4. Missing / Registered-but-404 Routes & Planned Pages

- **Registered in `ui_server.py` but target HTML missing (404):** `/v2` (`index-v2.html`), `/realestate`, `/insurance`, `/fintech` (`frontend/{realestate,insurance,fintech}/index.html`).
- **Broken Vercel rewrite:** `billing.voicelyai.in/` -> `/billing` (`vercel.json:126` has no `billing.html`).
- **Planned / Not Built as Standalone Pages:** Refund Policy (`/refund-policy`), Cookie Policy (`/cookie-policy`), Dedicated Voice Cloning UI page (only voice ID config exists in `cartesia_tts.py`), Dedicated `docs.voicelyai.in` host routing.
