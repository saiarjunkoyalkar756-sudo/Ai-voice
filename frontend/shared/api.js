/** Shared API client for Voicely Admin & Client CRM workspaces with strict surface isolation. */
export function isAdminSurface() {
  if (typeof window === "undefined") return false;
  const host = (window.location.hostname || "").toLowerCase();
  const path = window.location.pathname || "";
  return host.startsWith("admin.") || path === "/admin" || path.startsWith("/admin/");
}

export function getAppContext() {
  return isAdminSurface() ? "admin" : "customer";
}

function tokenStorageKey() {
  return isAdminSurface() ? "voicely-admin-auth-token" : "voicely-auth-token";
}

function refreshStorageKey() {
  return isAdminSurface() ? "voicely-admin-refresh-token" : "voicely-refresh-token";
}

export function getToken() {
  return localStorage.getItem(tokenStorageKey()) || "";
}

export function setToken(token) {
  const key = tokenStorageKey();
  if (token) localStorage.setItem(key, token);
  else {
    localStorage.removeItem(key);
    localStorage.removeItem(refreshStorageKey());
  }
}

export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  headers["X-Voicely-App"] = getAppContext();
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (options.body && !(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || 15000);
  let resp;
  try {
    resp = await fetch(path, { ...options, headers, credentials: "include", signal: options.signal || controller.signal });
  } catch (err) {
    if (err?.name === "AbortError") throw new Error("Request timed out. Please retry.");
    throw err;
  } finally {
    clearTimeout(timeout);
  }
  if (resp.status === 401) {
    const rKey = refreshStorageKey();
    const refreshToken = localStorage.getItem(rKey);
    if (refreshToken) {
      const r2 = await fetch("/api/v2/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Voicely-App": getAppContext() },
        credentials: "include",
        body: JSON.stringify({ refresh_token: refreshToken, app_context: getAppContext() }),
      });
      if (r2.ok) {
        const tok = await r2.json();
        setToken(tok.access_token);
        if (tok.refresh_token) localStorage.setItem(rKey, tok.refresh_token);
        headers.Authorization = `Bearer ${tok.access_token}`;
        resp = await fetch(path, { ...options, headers, credentials: "include", signal: options.signal || controller.signal });
      } else {
        localStorage.removeItem(rKey);
      }
    }
  }
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const rawDetail = data.detail !== undefined ? data.detail : data.message;
    let msg = `HTTP ${resp.status}`;
    if (Array.isArray(rawDetail)) {
      msg = rawDetail
        .map((item) => {
          if (typeof item === "string") return item;
          const loc = Array.isArray(item?.loc) ? item.loc.filter((x) => x !== "body").join(".") : "";
          const m = item?.msg || item?.message || "Invalid value";
          return loc ? `${loc}: ${m}` : m;
        })
        .join("; ");
    } else if (rawDetail && typeof rawDetail === "object") {
      msg = rawDetail.error || rawDetail.message || rawDetail.detail || `Request failed (${resp.status})`;
    } else if (rawDetail) {
      msg = String(rawDetail);
    }
    const err = new Error(msg);
    err.status = resp.status;
    throw err;
  }
  return data;
}

export function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
