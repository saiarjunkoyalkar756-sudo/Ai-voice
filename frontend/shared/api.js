/** Shared API client for Voicely Admin & Client CRM workspaces. */
export function getToken() {
  return localStorage.getItem("voicely-auth-token") || "";
}

/** Identify the signed-in user in PostHog (stable user_id as distinct id; email etc. as person properties). */
export function identifyPostHogUser(me) {
  const ph = window.posthog;
  if (!ph || !me || !me.user_id) return;
  const distinctId = String(me.user_id);
  if (typeof ph.get_distinct_id === "function" && ph.get_distinct_id() === distinctId) return;
  ph.identify(distinctId, {
    email: me.email,
    role: me.role,
    org_id: me.org_id,
    org_name: me.org_name,
    is_superadmin: me.is_superadmin,
  });
}

function resetPostHogUser() {
  const ph = window.posthog;
  if (!ph || typeof ph.get_property !== "function") return;
  if (ph.get_property("$user_state") === "identified") ph.reset();
}

export function setToken(token) {
  if (token) localStorage.setItem("voicely-auth-token", token);
  else {
    localStorage.removeItem("voicely-auth-token");
    resetPostHogUser();
  }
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
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (r2.ok) {
        const tok = await r2.json();
        setToken(tok.access_token);
        if (tok.refresh_token) localStorage.setItem("voicely-refresh-token", tok.refresh_token);
        headers.Authorization = `Bearer ${tok.access_token}`;
        resp = await fetch(path, { ...options, headers, credentials: "include" });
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
