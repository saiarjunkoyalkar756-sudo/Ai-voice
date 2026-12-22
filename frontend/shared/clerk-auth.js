/* Voicely — Progressive Clerk Browser Auth Adapter
 * Activates ONLY when GET /api/auth/clerk/config reports clerk_enabled=true.
 * Preserves legacy login in `legacy` mode and offers Clerk above legacy in `dual` mode.
 */
import { setToken } from "/static/shared/api.js?v=20261218d";

function _deriveClerkHost(publishableKey) {
  const pk = String(publishableKey || "").trim();
  const prefix = pk.startsWith("pk_live_") ? "pk_live_" : pk.startsWith("pk_test_") ? "pk_test_" : "";
  if (!prefix) return "";
  try {
    const raw = atob(pk.slice(prefix.length)).replace(/\$$/, "").trim();
    return raw && raw.includes(".") && !raw.includes(" ") ? raw : "";
  } catch {
    return "";
  }
}

function _loadScript(src, publishableKey) {
  return new Promise((resolve, reject) => {
    if (window.Clerk) return resolve();
    const s = document.createElement("script");
    s.async = true;
    s.crossOrigin = "anonymous";
    s.setAttribute("data-clerk-publishable-key", publishableKey);
    s.src = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Failed to load Clerk JS SDK"));
    document.head.appendChild(s);
  });
}

export async function initClerkOnLoginPage({
  mountId = "clerk-sign-in-mount",
  legacyBoxSelector = ".va-form-box",
  redirectUrl = "/crm",
} = {}) {
  let cfg;
  try {
    const r = await fetch("/api/auth/clerk/config", { credentials: "include" });
    if (!r.ok) return { enabled: false };
    cfg = await r.json();
  } catch {
    return { enabled: false };
  }
  if (!cfg?.clerk_enabled || !cfg?.publishable_key) {
    return { enabled: false, auth_provider: cfg?.auth_provider || "legacy" };
  }

  const host = _deriveClerkHost(cfg.publishable_key);
  if (!host) return { enabled: false, reason: "invalid_publishable_key" };

  let mount = document.getElementById(mountId);
  if (!mount) {
    mount = document.createElement("div");
    mount.id = mountId;
    mount.style.marginBottom = "18px";
    const box = document.querySelector(legacyBoxSelector);
    if (box) box.prepend(mount);
    else document.body.prepend(mount);
  }

  try {
    await _loadScript(`https://${host}/npm/@clerk/clerk-js@5/dist/clerk.browser.js`, cfg.publishable_key);
    await window.Clerk.load();
    if (window.Clerk.user && window.Clerk.session) {
      const tok = await window.Clerk.session.getToken();
      if (tok) setToken(tok);
      window.location.href = redirectUrl;
      return { enabled: true, signedIn: true };
    }
    if (cfg.auth_provider === "clerk") {
      const box = document.querySelector(legacyBoxSelector);
      if (box) {
        Array.from(box.children).forEach((el) => {
          if (el !== mount) el.style.display = "none";
        });
      }
    }
    window.Clerk.mountSignIn(mount, {
      afterSignInUrl: redirectUrl,
      afterSignUpUrl: redirectUrl,
      forceRedirectUrl: redirectUrl,
    });
    return { enabled: true, signedIn: false, auth_provider: cfg.auth_provider };
  } catch (err) {
    mount.textContent = "Clerk sign-in could not load. Please check DNS/network configuration.";
    return { enabled: false, error: err?.message || "clerk_load_failed" };
  }
}
