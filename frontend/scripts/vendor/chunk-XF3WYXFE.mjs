import { a as y } from "./chunk-SOHNNFFX.mjs";
import { k as a, q as d } from "./chunk-6IU4XTYT.mjs";
import { a as l } from "./chunk-EQBCTBZ3.mjs";
import { e as u } from "./chunk-ZXPZRVKN.mjs";
import { i as f, l as E, z as g } from "./chunk-ARJ7WQTJ.mjs";
import { a as m } from "./chunk-4JY5UMT2.mjs";
var T = [
    "intent",
    "email",
    "access",
    "member",
    "request",
    "font",
    "domain",
    "apiKey",
    "staging",
    "protectedStaging",
  ],
  S = "https://base.invalid";
function o(r) {
  if (!r.includes("intent")) return r;
  let e;
  try {
    e = new URL(r, S);
  } catch {
    return r;
  }
  let t = !1;
  if (e.searchParams.has("intent")) {
    for (let n of T) e.searchParams.delete(n);
    t = !0;
  }
  for (let [n, i] of Array.from(e.searchParams)) {
    let s = o(i);
    s !== i && (e.searchParams.set(n, s), (t = !0));
  }
  return t ? (e.origin === S ? `${e.pathname}${e.search}${e.hash}` : e.href) : r;
}
var v = "https://ec6f39c7d6654defa8ab3d67acd9f94f@o20425.ingest.sentry.io/1860728";
var P = 0.1;
function x(r) {
  return !!r?.originalException?.skipSentry;
}
function h(r, e) {
  let t = e.originalException;
  if (t instanceof m) return ["assert", "{{ stack.filename }}", "{{ stack.function }}"];
  if (r.tags?.handler === "logger") {
    if (t instanceof u) return ["reported-message", "{{ stack.filename }}", "{{ stack.function }}"];
    if (t instanceof Error)
      return [
        "logger-report",
        "{{ error.type }}",
        "{{ stack.filename }}",
        "{{ stack.function }}",
        y(t.message),
      ];
  }
}
function b(r) {
  return (r.request?.url && (r.request.url = o(r.request.url)), r);
}
function D(r) {
  r.request?.url && (r.request.url = o(r.request.url));
  for (let e of r.spans ?? []) {
    if (e.description) {
      let t = e.description.lastIndexOf(" ") + 1;
      e.description = e.description.slice(0, t) + o(e.description.slice(t));
    }
    for (let t of ["url", "http.url"]) {
      let n = e.data?.[t];
      e.data && typeof n == "string" && (e.data[t] = o(n));
    }
  }
  return r;
}
function k(r) {
  if (r.data)
    for (let e of ["from", "to", "url"]) {
      let t = r.data[e];
      typeof t == "string" && (r.data[e] = o(t));
    }
  return r;
}
function B(r) {
  return r?.override === "preview" ? "preview" : "production";
}
function _(r, e) {
  let t = e.originalException;
  if (!(t instanceof Error)) return;
  let { tags: n, extras: i } = t;
  if (f(n)) {
    let s = {},
      p = !1;
    for (let [I, c] of Object.entries(n)) c !== void 0 && g(c) && ((s[I] = c), (p = !0));
    p && (r.tags = { ...s, ...r.tags });
  }
  f(i) && Object.keys(i).length > 0 && (r.extra = { ...i, ...r.extra });
}
function L(r) {
  let e = r.originalException;
  if (!(e instanceof Error)) return;
  let { fingerprint: t } = e;
  if (!(!E(t) || t.length === 0)) return [...t];
}
function U(r, e) {
  return x(e)
    ? null
    : (_(r, e), r.fingerprint?.length || (r.fingerprint = L(e) ?? h(r, e)), d(r, e), b(r));
}
function W() {
  a({
    dsn: v,
    release: globalThis.framerBuildInfo.buildId,
    environment: B(l(window)),
    tracePropagationTargets: [],
    tracesSampler: ({ name: r, parentSampled: e }) => (r === "castle.token" ? 1 : (e ?? P)),
    beforeSend: U,
    beforeSendTransaction: D,
    beforeBreadcrumb: k,
  });
}
function C() {
  a({
    dsn: "https://6673e0d10436437a91575c80a59959cc@o20425.ingest.sentry.io/5026406",
    release: globalThis.framerBuildInfo.buildId,
    environment: "production",
    ignoreErrors: ["Component exceeded time limit"],
    integrations: (r) => r.filter((e) => e.name !== "GlobalHandlers"),
    tracesSampleRate: P,
    tracePropagationTargets: [],
    beforeSend(r, e) {
      return x(e) ? null : r;
    },
  });
}
function $() {
  a({
    dsn: "https://66e90dac3a594415ba30098b9f9fcac4@sentry.io/92817",
    environment: "production",
    release: globalThis.framerBuildInfo.buildId,
  });
}
function z() {
  a({
    dsn: "https://6334759d5f8d49868b7d831eef45097b@sentry.io/1365185",
    release: globalThis.framerBuildInfo.buildId,
    environment: "production",
  });
}
export { W as a, C as b, $ as c, z as d };
//# sourceMappingURL=https://app.framerstatic.com/chunk-XF3WYXFE.mjs.map
