import { b as g } from "./chunk-PMESDX5V.mjs";
import { a as y } from "./chunk-LSLC6PWZ.mjs";
import { s as M } from "./chunk-7TIAP3O4.mjs";
import { b as f, f as b, g as a } from "./chunk-ARJ7WQTJ.mjs";
var w = "CanvasEventTarget";
var d = { mobile: 480, tabletSmall: 640, tabletMedium: 750, tabletBig: 1100 };
var q = d.tabletSmall,
  V = d.mobile,
  k = d.tabletMedium,
  U = 900;
var p = typeof window < "u" && window.self !== window.top && !M();
function h() {
  return p || g.isOn("simulateMcpEmbeddedEditor");
}
function D() {
  if (!p) return;
  let e = new URLSearchParams(window.location.search).get("claimWidgetOrigin");
  if (e)
    try {
      let t = new URL(e);
      if (
        t.origin === e &&
        (t.protocol === "https:" || (t.protocol === "http:" && t.hostname === "localhost"))
      )
        return e;
    } catch {
      return;
    }
}
var u = D(),
  C = 25e3;
function z(e, t) {
  u &&
    (window.addEventListener(
      "message",
      ({ data: n, origin: o, source: r }) => {
        r !== window.parent ||
          o !== u ||
          !a(n) ||
          n.apiVersion !== 1 ||
          (n.type === "guestClaimAvailable" && e());
      },
      { signal: t }
    ),
    window.parent.postMessage({ apiVersion: 1, type: "getGuestClaimAvailability" }, u));
}
async function J() {
  let e = u;
  if (!e) return;
  let t = AbortSignal.timeout(C),
    n = crypto.randomUUID();
  return new Promise((o) => {
    let r = new AbortController();
    (window.addEventListener(
      "message",
      (s) => {
        let { data: i, source: x } = s;
        if (
          x !== window.parent ||
          s.origin !== e ||
          !a(i) ||
          i.apiVersion !== 1 ||
          i.type !== "guestClaimTokenResult" ||
          i.requestId !== n
        )
          return;
        r.abort();
        let l = i.guestClaimToken;
        o(f(l) && /^[\w-]{43}$/u.test(l) ? l : void 0);
      },
      { signal: r.signal }
    ),
      t.addEventListener(
        "abort",
        () => {
          (r.abort(), o(void 0));
        },
        { signal: r.signal }
      ),
      window.parent.postMessage({ apiVersion: 1, type: "getGuestClaimToken", requestId: n }, e));
  });
}
g.addListener("simulateMcpEmbeddedEditor", () => window.location.reload());
function v(e) {
  return b(e) && e >= 0;
}
function H(e) {
  return e === "inline" || e === "pip";
}
function K(e, t) {
  return h() && (H(e) || t <= k);
}
function T(e) {
  return e === "inline" || e === "pip" || e === "fullscreen";
}
function Q(e, t) {
  if (!h() || (e.target instanceof Element && e.target.closest(`#${w}`))) return !1;
  let { menu: n } = t;
  return !(n && n.startTime >= e.timeStamp);
}
function X() {
  c({ type: "goToDashboard" });
}
function Y() {
  return c({ type: "signedOut" });
}
function c(e) {
  return p ? (window.parent.postMessage({ apiVersion: 1, ...e }, "*"), !0) : !1;
}
var I = {
  getDisplayMode: { type: "displayMode", read: ({ displayMode: e }) => (T(e) ? e : void 0) },
  getSafeAreaInsets: {
    type: "safeAreaInsets",
    read: ({ safeAreaInsets: e }) => {
      if (!a(e)) return;
      let { top: t, bottom: n } = e;
      if (v(t) && v(n)) return { top: t, bottom: n };
    },
  },
  getDashboard: { type: "dashboard", read: () => !0 },
};
function m(e, t, n) {
  if (!p) return;
  let o = I[e];
  (window.addEventListener(
    "message",
    ({ source: r, data: s }) => {
      if (r !== window.parent || !a(s) || s.apiVersion !== 1 || s.type !== o.type) return;
      let i = o.read(s);
      i !== void 0 && t(i);
    },
    { signal: n }
  ),
    c({ type: e }));
}
function Z(e, t) {
  m("getDisplayMode", e, t);
}
function ee(e, t) {
  m("getSafeAreaInsets", e, t);
}
function te(e, t) {
  m("getDashboard", e, t);
}
function S(e) {
  return L(e) && c({ type: "openLink", url: e });
}
function L(e) {
  try {
    let { protocol: t } = new URL(e);
    return t === "https:" || t === "http:";
  } catch {
    return !1;
  }
}
var E = !1;
function ne() {
  if (!p || E) return;
  E = !0;
  let e = window.open;
  ((window.open = (t, n, o) =>
    !(n === "_self" || n === "_parent" || n === "_top") && S(String(t))
      ? null
      : e.call(window, t, n, o)),
    document.addEventListener("click", (t) => {
      if (t.defaultPrevented || !(t.target instanceof Element)) return;
      let n = t.target.closest('a[target="_blank"]');
      n && S(n.href) && t.preventDefault();
    }));
}
function oe(e, t) {
  p &&
    (window.addEventListener(
      "message",
      ({ source: n, data: o }) => {
        n !== window.parent ||
          !a(o) ||
          o.apiVersion !== 1 ||
          o.type !== "switchBranch" ||
          !f(o.branchId) ||
          e(o.branchId || y);
      },
      { signal: t }
    ),
    c({ type: "getAgentState" }));
}
export {
  w as a,
  d as b,
  q as c,
  V as d,
  U as e,
  h as f,
  C as g,
  z as h,
  J as i,
  H as j,
  K as k,
  Q as l,
  X as m,
  Y as n,
  Z as o,
  ee as p,
  te as q,
  S as r,
  ne as s,
  oe as t,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-OCTOV4R2.mjs.map
