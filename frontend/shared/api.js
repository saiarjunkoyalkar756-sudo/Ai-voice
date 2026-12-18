/** Shared API client for Voicely Admin & Client CRM workspaces. */
export function getToken() {
  return localStorage.getItem("voicely-auth-token") || "";
}

export function setToken(token) {
  if (token) localStorage.setItem("voicely-auth-token", token);
  else localStorage.removeItem("voicely-auth-token");
}

export async function apiFetch(path, options = {}) {
  const headers = { ...(options.headers || {}) };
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
    const refreshToken = localStorage.getItem("voicely-refresh-token");
    if (refreshToken) {
      const r2 = await fetch("/api/v2/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (r2.ok) {
        const tok = await r2.json();
        setToken(tok.access_token);
        if (tok.refresh_token) localStorage.setItem("voicely-refresh-token", tok.refresh_token);
        headers.Authorization = `Bearer ${tok.access_token}`;
        resp = await fetch(path, { ...options, headers, credentials: "include", signal: options.signal || controller.signal });
      } else {
        localStorage.removeItem("voicely-refresh-token");
      }
    }
  }
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const rawDetail = data.detail !== undefined ? data.detail : data.message;
    const msg =
      rawDetail && typeof rawDetail === "object"
        ? (rawDetail.error || rawDetail.message || rawDetail.detail || JSON.stringify(rawDetail))
        : (rawDetail || `HTTP ${resp.status}`);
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
    .replace(/"/g, "&quot;");
}
