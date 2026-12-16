import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const gscToken = (process.env.GOOGLE_SITE_VERIFICATION || "").trim();
const gaId = (process.env.NEXT_PUBLIC_GA_ID || "").trim();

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

if (!gscToken && !gaId) {
  console.log("seo_build: GOOGLE_SITE_VERIFICATION and NEXT_PUBLIC_GA_ID unset; static HTML kept clean.");
  process.exit(0);
}

const files = walkHtml(root);
let updated = 0;

for (const file of files) {
  let txt = fs.readFileSync(file, "utf8");
  if (!txt.includes("</head>")) continue;

  // Idempotent strip of previously injected blocks
  txt = txt.replace(/<!-- voicely-google-tools:start -->[\s\S]*?<!-- voicely-google-tools:end -->/g, "");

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
  if (tags.length > 0) {
    const block = `<!-- voicely-google-tools:start -->${tags.join("")}<!-- voicely-google-tools:end -->`;
    txt = txt.replace("</head>", `${block}</head>`);
    fs.writeFileSync(file, txt, "utf8");
    updated += 1;
  }
}

console.log(`seo_build: injected Google tools into ${updated} HTML files (gsc=${Boolean(gscToken)}, ga=${Boolean(gaId)}).`);
