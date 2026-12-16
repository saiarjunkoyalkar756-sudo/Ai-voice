import { a as T } from "./chunk-7ACVJZDT.mjs";
import { f as y, o as g } from "./chunk-XNBMGWO2.mjs";
import { g as p } from "./chunk-HI5IKVKK.mjs";
import { a as S } from "./chunk-K6OVAZNO.mjs";
import { j as f } from "./chunk-ZXPZRVKN.mjs";
import { s as I } from "./chunk-ARJ7WQTJ.mjs";
import { b as E } from "./chunk-4JY5UMT2.mjs";
function R() {
  return window.HeadlessAPI ?? null;
}
var P;
function C() {
  return P !== void 0 ? P : R() !== null;
}
var M = new WeakMap();
function L(e) {
  if (!C()) return !1;
  let o = M.get(e);
  return o === void 0 ? !1 : e.modulesRevision > o ? (M.delete(e), !1) : !0;
}
function Y(e) {
  return L(e);
}
function b(e, o) {
  C() && (e.modulesRevision >= o || M.set(e, e.modulesRevision));
}
var H = f("waitForComponentLoaderToCatchUp"),
  w = 2e4,
  j = 50;
var d = class extends Error {
  constructor(t, n, r, i, a = !1) {
    super(t);
    this.callSite = n;
    this.missing = r;
    this.error = i;
    this.wasTimeout = a;
  }
  callSite;
  missing;
  error;
  wasTimeout;
  get extras() {
    return {
      callSite: this.callSite,
      wasTimeout: this.wasTimeout,
      missing: this.missing,
      error: this.error,
    };
  }
};
function $(e) {
  return e instanceof d;
}
function A(e, o, t, n = w) {
  return v(e, o, t, "all-modules", n);
}
function W(e, o, t, n = w) {
  return v(e, o, t, "pending-evaluations", n);
}
function q(e, o, t, n = w) {
  return v(e, o, t, "revision", n);
}
async function v(e, o, t, n, r) {
  let i = performance.now(),
    a = n !== "revision";
  if (L(e))
    throw new d(
      "ensureComponentsInLoader: Component loader not updated in time (sandbox not syncing).",
      t,
      [],
      [],
      !0
    );
  let c,
    s = await O(
      () =>
        new Promise((u) => {
          c = setTimeout(u, r, "timeout");
        }),
      async () => {
        n !== "pending-evaluations" && (await o.whenIdle());
        let u = o.revision;
        E(u >= 0, "moduleStore.revision cannot be negative");
        let l = e.modulesUpdateSequence,
          m = o.hasPendingLocalModuleEvaluations || e.modulesRevision < u;
        return (
          a &&
            ((e.modulesRevision < u || o.localModuleEvaluationMode === "waiting") &&
              (await q(e, o, t, Math.max(0, r - (performance.now() - i)))),
            await o.loadAllLocalModules()),
          { revision: u, modulesUpdateSequenceBeforeLoad: l, expectsEvaluationUpdate: m }
        );
      }
    );
  if ((clearTimeout(c), s === "timeout"))
    throw (
      p("component_loader_wait_failed", {
        callSite: t,
        reason: "modules-store-not-ready",
        durationMs: performance.now() - i,
        missingCount: 0,
        errorCount: 0,
      }),
      new d("ensureComponentsInLoader: Modules store not ready in time.", t, [], [], !0)
    );
  let x = () =>
    s.revision <= e.modulesRevision &&
    (!s.expectsEvaluationUpdate ||
      (!a && T(o.localModuleEvaluationMode)) ||
      (!o.hasPendingLocalModuleEvaluations &&
        e.modulesUpdateSequence > s.modulesUpdateSequenceBeforeLoad));
  for (; !x();) {
    if (performance.now() - i > r)
      throw (
        b(e, s.revision),
        H.debug(
          "component loader not updated in time: want:",
          s.revision,
          "got:",
          e.modulesRevision
        ),
        p("component_loader_wait_failed", {
          callSite: t,
          reason: "loader-not-updated",
          durationMs: performance.now() - i,
          missingCount: 0,
          errorCount: 0,
        }),
        new d("ensureComponentsInLoader: Component loader not updated in time.", t, [], [], !0)
      );
    await S(j);
  }
}
async function O(...e) {
  return Promise.race(e.map(async (o) => o()));
}
var U = f("ensureComponentsInLoader"),
  B = 30 * 1e3;
async function _(e, o, t, n, r) {
  let i = F(o, e),
    a = i.length;
  if (a === 0) return;
  let c = performance.now(),
    s = r ?? B + a * 2e3;
  (U.debug("modules:", o.length, ", new:", a, ", timeout:", s),
    await (
      i.every((k) => {
        let h = g(k);
        return y(h) && t.isLocalModuleAwaitingEvaluation(h.localId);
      })
        ? W
        : A
    )(e, t, n, s));
  let l = F(o, e);
  if (l.length === 0) return;
  let m = N(o, e);
  throw (
    U.debug("components loaded, but some are missing", { missing: l, errors: m }),
    p("component_loader_wait_failed", {
      callSite: n,
      reason: "modules-missing",
      durationMs: performance.now() - c,
      missingCount: l.length,
      errorCount: m.length,
    }),
    new d("ensureComponentsInLoader: Some modules are missing.", n, l, m)
  );
}
function F(e, o) {
  let t = new Set();
  for (let n of e) o.componentForIdentifier(n) || t.add(n);
  return Array.from(t);
}
function N(e, o) {
  let t = new Set();
  for (let n of e) I(o.errorForIdentifier(n)) || t.add(n);
  return Array.from(t);
}
async function ue(e, o, t, n) {
  let r = [];
  (e.forEach((i) => {
    let a = g(i);
    a?.kind === "externalModuleExport" && r.push(a);
  }),
    r.length && (await o.preloadExternalModules(r)),
    await _(t, e, o, n));
}
export { R as a, C as b, Y as c, b as d, d as e, $ as f, A as g, _ as h, F as i, ue as j };
//# sourceMappingURL=https://app.framerstatic.com/chunk-ZVQYZFYE.mjs.map
