import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const gscToken = (process.env.GOOGLE_SITE_VERIFICATION || "").trim();
const gaId = (process.env.NEXT_PUBLIC_GA_ID || "").trim();
const posthogToken = (process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN || "").trim();
const posthogHost = (process.env.NEXT_PUBLIC_POSTHOG_HOST || "").trim();
const posthogEnabled = /^phc_[A-Za-z0-9]+$/.test(posthogToken) && /^https?:\/\/[^\s"'<>]+$/.test(posthogHost);

if (!posthogEnabled) {
  console.warn(
    "seo_build: NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN / NEXT_PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This warning stops appearing once both are configured."
  );
}

// PostHog JS snippet (loads array.js from the PostHog assets host, then initializes once per page)
function posthogSnippet() {
  const methods = [
    "capture", "identify", "setPersonProperties", "group", "reset", "alias", "register", "register_once",
    "unregister", "getFeatureFlag", "getFeatureFlagPayload", "isFeatureEnabled", "reloadFeatureFlags",
    "onFeatureFlags", "captureException", "opt_in_capturing", "opt_out_capturing", "has_opted_out_capturing",
    "startSessionRecording", "stopSessionRecording", "get_distinct_id", "get_session_id", "set_config", "on", "debug",
    "captureLog",
  ];
  const cfg = JSON.stringify({ api_host: posthogHost, defaults: "2025-11-30", capture_exceptions: true, logs: { serviceName: "voicely-frontend" } }).replace(/</g, "\\u003c");
  const token = JSON.stringify(posthogToken);
  return (
    `<script>!function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}` +
    `(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);` +
    `var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},` +
    `o=${JSON.stringify(methods.join(" "))}.split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);` +
    `posthog.init(${token},${cfg});</script>`
  );
}

function escapeAttr(val) {
  return val.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function walkHtml(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "_next" || entry.name === "node_modules") continue;
      walkHtml(full, out);
    } else if (entry.name.endsWith(".html")) {
      out.push(full);
    }
  }
  return out;
}

if (!gscToken && !gaId && !posthogEnabled) {
  console.log("seo_build: GOOGLE_SITE_VERIFICATION, NEXT_PUBLIC_GA_ID and PostHog env unset; static HTML kept clean.");
  process.exit(0);
}

const files = walkHtml(root);
let updated = 0;

for (const file of files) {
  let txt = fs.readFileSync(file, "utf8");
  if (!txt.includes("</head>")) continue;

  // Idempotent strip of previously injected blocks
  txt = txt.replace(/<!-- voicely-google-tools:start -->[\s\S]*?<!-- voicely-google-tools:end -->/g, "");
  txt = txt.replace(/<!-- voicely-posthog:start -->[\s\S]*?<!-- voicely-posthog:end -->/g, "");

  const tags = [];
  const isIndexable = !/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(txt);
  if (gscToken && isIndexable) {
    tags.push(`<meta name="google-site-verification" content="${escapeAttr(gscToken)}"/>`);
  }
  if (gaId && /^[A-Z0-9-]+$/i.test(gaId)) {
    const safeGa = escapeAttr(gaId);
    tags.push(
      `<script async src="https://www.googletagmanager.com/gtag/js?id=${safeGa}"></script>` +
      `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${safeGa}');</script>`
    );
  }
  let changed = false;
  if (tags.length > 0) {
    const block = `<!-- voicely-google-tools:start -->${tags.join("")}<!-- voicely-google-tools:end -->`;
    txt = txt.replace("</head>", `${block}</head>`);
    changed = true;
  }
  if (posthogEnabled) {
    const block = `<!-- voicely-posthog:start -->${posthogSnippet()}<!-- voicely-posthog:end -->`;
    txt = txt.replace("</head>", () => `${block}</head>`);
    changed = true;
  }
  if (changed) {
    fs.writeFileSync(file, txt, "utf8");
    updated += 1;
  }
}

console.log(`seo_build: injected Google tools into ${updated} HTML files (gsc=${Boolean(gscToken)}, ga=${Boolean(gaId)}).`);
