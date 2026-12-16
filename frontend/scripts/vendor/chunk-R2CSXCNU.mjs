import {
  da as ye,
  ib as Ie,
  jb as Ee,
  kb as xe,
  nb as H,
  ob as B,
  pb as V,
  sa as he,
} from "./chunk-ML2TCIPN.mjs";
import { Cd as ge, U as le, vd as me } from "./chunk-Y7MPCX2M.mjs";
import { Bb as ue, Gb as ce, _b as fe } from "./chunk-FN6WTCSS.mjs";
import { b as de, c as Ce } from "./chunk-DCPM3XK4.mjs";
import { Vk as ae, _j as w, rg as ne } from "./chunk-E57GDMVZ.mjs";
import {
  Cf as re,
  Cl as M,
  El as se,
  Nj as v,
  bk as N,
  el as ie,
  pc as b,
  qb as T,
  rb as D,
  wl as S,
} from "./chunk-URVEOWDR.mjs";
import { c as Q, d as X, f as E, g as Y, h as Z, i as ee, o as p } from "./chunk-XNBMGWO2.mjs";
import { a as De } from "./chunk-B6DPCWXW.mjs";
import { a as pe } from "./chunk-LSLC6PWZ.mjs";
import { c as oe } from "./chunk-UG4USCCD.mjs";
import { i as x } from "./chunk-G2VRQIW6.mjs";
import { b as Te } from "./chunk-TZKD73DV.mjs";
import { a as te } from "./chunk-TRW2XYGY.mjs";
import { k as J } from "./chunk-7TIAP3O4.mjs";
import { j as $ } from "./chunk-ZXPZRVKN.mjs";
import { b as y, g as I } from "./chunk-ARJ7WQTJ.mjs";
import { b as f, c as G } from "./chunk-4JY5UMT2.mjs";
function ft(e) {
  return typeof e.versionHostname == "string";
}
function pt(e) {
  return ["ssg-pipeline-failed", "ssg-user-code-failed"].includes(e);
}
function _e(e) {
  return (
    e.status === "ssg-ready-with-warnings" ||
    e.searchIndexStatus === "failed" ||
    !!(e.status === "ssg-ready" && e.messages?.length)
  );
}
function mt(e) {
  let t = _e(e);
  return { ...e, hasWarnings: t };
}
function O({ identifier: e, file: t, error: r, custom: i }) {
  let n = Ke(t);
  return {
    depth: e.startsWith(".") ? 0 : 1,
    error: r,
    file: t,
    identifier: e,
    name: n,
    packageIdentifier: "<unknown>",
    properties: {},
    type: "component",
    update: 0,
    ...i,
  };
}
function Ke(e) {
  return e.startsWith("./") ? e.slice(2) : e;
}
var be = $("componentloader");
function ve(e) {
  return x(
    v({
      type: e.type,
      name: e.name,
      title: "title" in e ? e.title : void 0,
      annotations: e.annotations,
      properties: e.properties,
      ...(H(e) ? { outputs: e.outputs } : void 0),
    })
  );
}
var Ne = class {
  environment = "editor";
  activeBundleHash = void 0;
  modulesRevision = -1;
  _modulesUpdateSequence = 0;
  entities = new Map();
  definitionHashes = new Map();
  readTrackers = new Set();
  constructor(t) {
    t &&
      ((this.entities = new Map(t.entities)),
      (this.definitionHashes = new Map(t.definitionHashes)),
      (this.activeBundleHash = t.activeBundleHash),
      (this.modulesRevision = t.modulesRevision),
      (this._modulesUpdateSequence = t.modulesUpdateSequence));
  }
  localPackageIdentifier() {
    return "|local|";
  }
  getAllEntities() {
    return this.entities.values();
  }
  *getAllLocalModules() {
    for (let t of this.entities.values()) t.packageIdentifier === "|local|" && (yield t);
  }
  get modulesUpdateSequence() {
    return this._modulesUpdateSequence;
  }
  setModuleRevision(t, r) {
    ((this.activeBundleHash = `${t}_${r}`),
      (this.modulesRevision = t),
      (this._modulesUpdateSequence += 1));
  }
  updateEntity(t, r) {
    (be.trace("updateEntity:", t, r),
      f(r.properties, () => `Entities must have properties: ${JSON.stringify(r)}`),
      this.entities.set(t, r),
      this.definitionHashes.set(t, ve(r)));
  }
  deleteEntity(t) {
    (be.trace("deleteEntity:", t), this.entities.delete(t), this.definitionHashes.delete(t));
  }
  componentForIdentifier(t) {
    for (let r of this.readTrackers) r.add(t);
    return this.entities.get(t) ?? null;
  }
  getDefinitionHash(t) {
    return this.definitionHashes.get(t) ?? 0;
  }
  trackEntityReads(t, r) {
    this.readTrackers.add(t);
    try {
      return r();
    } finally {
      this.readTrackers.delete(t);
    }
  }
  reactComponentForIdentifier(t) {
    let r = this.componentForIdentifier(t);
    return !r || !Ee(r) ? null : r;
  }
  shaderForIdentifier(t) {
    let r = this.componentForIdentifier(t);
    return !r || !Ie(r) ? null : r;
  }
  getPropertyControlsForIdentifier(t) {
    return this.componentForIdentifier(t)?.properties ?? null;
  }
  hookForIdentifier(t) {
    let r = this.componentForIdentifier(t);
    return H(r) ? r : null;
  }
  actionForIdentifier(t) {
    let r = this.componentForIdentifier(t);
    return !r || !xe(r) ? null : r;
  }
  dataForIdentifier(t) {
    if (!t) return null;
    let r = this.componentForIdentifier(t);
    return !r || !B(r) ? null : r;
  }
  getData() {
    let t = [];
    for (let r of this.entities.values()) B(r) && t.push(r);
    return t;
  }
  errorForIdentifier(t) {
    let r = this.entities.get(t);
    if (r) return V(r) ? r : null;
    let i = p(t);
    if (!i)
      return O({ identifier: t, file: t, error: "Components that are not modules do not exist." });
    let n = Q(i),
      o = i.value === n,
      s = this.entities.get(n);
    if (V(s)) return s;
    if (E(i) || o) {
      let a = "Component does not exist.";
      return (
        E(i) && i.type === "codeFile" && (a = "Component file does not exist."),
        O({ identifier: t, file: i.value, error: a })
      );
    }
    return null;
  }
  testing = {
    setEntity: (t) => {
      let r = { properties: {}, ...t };
      (this.entities.set(r.identifier, r),
        this.definitionHashes.set(r.identifier, ve(r)),
        (this.activeBundleHash = Math.random().toString(36).substring(2)));
    },
    clearEntities: () => {
      (this.entities.clear(), this.definitionHashes.clear(), (this.activeBundleHash = void 0));
    },
  };
};
function Re(e, t) {
  return `${e ?? ""}.${t}`;
}
function ke(e, t) {
  return `${e ?? ""}[${t}]`;
}
function P(e) {
  let t = [],
    r = e.split(".");
  for (let i of r) {
    let [n, o] = i.split("[");
    if ((n.length !== 0 && t.push({ type: "object", key: n }), o)) {
      let s = o.slice(0, -1);
      (f(s.length > 0), t.push({ type: "array", id: s }));
    }
  }
  return t;
}
function kt(e) {
  return new URL(`/multiplayer${e}`, Te().api).href;
}
function Lt(e) {
  try {
    return new URL(e).pathname.startsWith("/multiplayer");
  } catch {
    return !1;
  }
}
var Ue = J() && navigator.userAgent.includes("Version/16"),
  Ht = window.CompressionStream && !Ue;
async function Bt(e) {
  return new Response(new Blob([e]).stream().pipeThrough(new window.CompressionStream("gzip")), {
    headers: { "Content-Type": "application/gzip" },
  }).blob();
}
async function Ft(e, t, r) {
  let i = t && t !== pe ? { branchId: t } : void 0;
  return De.get(`/web/v1/sites/hostnames/${e}`, i, r);
}
var Le = class {
  constructor(t) {
    this.scheduler = t;
  }
  scheduler;
};
function qe(e) {
  return T(e) || D(e);
}
function F(e) {
  if (T(e)) return e.codeComponentIdentifier;
  if (D(e)) return e.shaderModuleIdentifier;
}
function $e(e, t) {
  (T(e) && e.set({ codeComponentIdentifier: t }), D(e) && e.set({ shaderModuleIdentifier: t }));
}
function Je(e, t) {
  return t.moduleId === e.moduleId && t.saveId !== e.saveId;
}
function Ae(e, t) {
  switch (t?.type) {
    case "canvasComponent":
    case "codeFile":
    case "shader": {
      if (e.saveId === t.updateSaveId) return !1;
      let r = p(t.codeComponentIdentifier);
      return Je(e, r);
    }
    default:
      return !1;
  }
}
function Ge(e, t) {
  let r = p(e),
    i = p(t);
  return (
    f(r.moduleId === i.moduleId, "Module id should be the same"),
    f(r.saveId !== i.saveId, "Module identifier should have a different save id than the instance"),
    ee(r.moduleId, i.saveId, r.file, r.exportSpecifier).value
  );
}
function Ut(e, t) {
  let r = e.tree.getNodeWithTrait(t, qe);
  if (!r) return;
  f(!re(r), "Module instance node should not be a replica or replica child");
  let i = F(r),
    n = p(i);
  f(n?.kind === "externalModuleExport", "Module identifier should be external");
  let o = e.tree.getNodeWithTrait(n.moduleId, b);
  f(o, "Module node should exist");
  let s = Ge(n.value, o.codeComponentIdentifier);
  $e(r, s);
}
function He(e, t, r, i, n) {
  let o = p(e);
  if (!Z(o)) return;
  let s = X(o);
  if (s && !o.moduleId) return;
  let a = s ? r.getNodeWithTrait(o.moduleId, b) : null,
    d = s ? (a?.type ?? "codeFile") : o.type,
    c = d === "shader" ? !!t.shaderForIdentifier(o.value) : !!t.componentForIdentifier(o.value);
  return s
    ? {
        type: d,
        hasDefinition: c,
        hasModuleEntry: i.hasModuleForIdentifier(o),
        isAwaitingEvaluation: !1,
        outdatedInstance: Ae(o, a),
      }
    : {
        type: d,
        hasDefinition: c,
        hasModuleEntry: !!n.getModuleEntryByLocalId(o.localId),
        isAwaitingEvaluation: n.isLocalModuleAwaitingEvaluation(o.localId),
        outdatedInstance: !1,
      };
}
function Qe(e, t, r, i, n) {
  let o = F(e);
  if (!o) return;
  let s = He(o, t, r, i, n);
  if (!s) return;
  let {
    hasDefinition: a,
    hasModuleEntry: d,
    isAwaitingEvaluation: c,
    type: m,
    outdatedInstance: u,
  } = s;
  if (!a || !d)
    switch (m) {
      case "codeFile":
        if (d) {
          if (a) break;
          return { kind: "code", codeError: 2 };
        } else return { kind: "code", codeError: 5 };
      case "shader":
        if (d) {
          if (a) break;
          return { kind: "code", codeError: 4 };
        } else return { kind: "code", codeError: 6 };
      case "canvasComponent":
        return c ? void 0 : { kind: "code", codeError: 3 };
      default:
        return { kind: "code", codeError: 1 };
    }
  if (u) return { kind: "outdatedInstance", originalNodeId: e.getPrimaryId() };
}
function Xe(e, t, r, i, n) {
  if (!ne(e)) return;
  let o = He(e.codeOverrideIdentifier, t, r, i, n);
  if (!o) return;
  let { hasDefinition: s, hasModuleEntry: a } = o;
  if (!s) return a ? { kind: "code", codeError: 7 } : { kind: "code", codeError: 8 };
}
function Ye(e, t) {
  let r = t[e.id];
  if (r)
    switch (r.type) {
      case "Form":
        return { kind: "form", reason: r.reason };
      case "CodeGeneration":
        return r.reason === "FileTooLarge" ? { kind: "code", codeError: 0 } : void 0;
      default:
        G(r.type);
    }
}
function nr(e, t, r, i, n, o) {
  return Qe(e, t, r, i, n) || Xe(e, t, r, i, n) || (o && Ye(e, o));
}
function Ze(e) {
  switch (e.type) {
    case "Form":
      return !0;
    case "CodeGeneration":
      return e.reason === "FileTooLarge";
    default:
      return !1;
  }
}
var et = Object.freeze({}),
  we = new WeakMap();
function or(e) {
  let t = e.get(le);
  if (!t) return et;
  let r = [];
  t.children?.forEach((o) => r.push(o));
  let i = we.get(t);
  if (i && oe(i.errorNodes, r)) return i.errorsByNodeId;
  let n = {};
  for (let o of r)
    o.nodeId &&
      (!o.type ||
        !Ze(o) ||
        !o.reason ||
        o.nodeId in n ||
        (n[o.nodeId] = { type: o.type, reason: o.reason }));
  return (we.set(t, { errorNodes: r, errorsByNodeId: n }), n);
}
var g = new Set();
function lr(e) {
  let t = {
    resolvedCount: 0,
    unresolvedCountsByModuleType: new Map(),
    unresolvedLocalizableCount: 0,
  };
  g.add(t);
  try {
    return { result: e(), lookups: t };
  } finally {
    g.delete(t);
  }
}
function ur() {
  let e = {
    resolvedCount: 0,
    unresolvedCountsByModuleType: new Map(),
    unresolvedLocalizableCount: 0,
  };
  return (g.add(e), { lookups: e, [te()]: () => g.delete(e) });
}
function cr(e) {
  if (e !== 0) for (let t of g) t.unresolvedLocalizableCount += e;
}
function Be(e, t, r) {
  if (g.size === 0) return;
  if (t) {
    for (let s of g) s.resolvedCount++;
    return;
  }
  let i = p(e),
    n = i ? ("type" in i ? i.type : i.kind) : "unparsed",
    o = tt(r());
  for (let s of g) {
    let a = s.unresolvedCountsByModuleType;
    (a.set(n, (a.get(n) ?? 0) + 1), o && s.unresolvedLocalizableCount++);
  }
}
function tt(e) {
  for (let t of e)
    switch (t) {
      case void 0:
        continue;
      case null:
      case "string":
      case "richtext":
      case "image":
      case "responsiveimage":
      case "link":
      case "array":
      case "object":
        return !0;
      default:
        continue;
    }
  return !1;
}
var W = "framer-module[data-module-identifier]",
  Oe = "framer-module-translation-text",
  k = "framer-module-translation-richtext",
  Pe = "data-module-control-key",
  Fe = "data-module-control-ancestor-path",
  je = "data-module-control-storage-type",
  rt = ue(ce),
  C = class extends Error {
    name = "RichTextModuleTranslationError";
  };
function Ar(e) {
  return e instanceof C;
}
function nt(e, t) {
  let i = N(e).querySelectorAll(W);
  if (i.length === 0) return "";
  let n = [];
  for (let o of i) {
    let s = o.getAttribute("data-module-identifier");
    if (!y(s)) continue;
    let a = o.getAttribute("data-module-props");
    if (!y(a)) continue;
    let d;
    try {
      d = JSON.parse(a);
    } catch {
      continue;
    }
    if (!d) continue;
    let c = _(s, t, d);
    if (!c) continue;
    let m = w(c, d),
      u = [];
    (ze(m, c, u, { suppressGeneratedIds: !0 }), u.length !== 0 && (u.sort(ot), n.push(u)));
  }
  return n.length === 0 ? "" : v(n);
}
function wr(e, t) {
  let r = ye(e);
  if (!y(e) || !e.includes("data-module-identifier")) return r;
  let i = nt(e, t);
  return i.length === 0 ? r : x(`${r}:${i}`);
}
function ot(e, t) {
  return (
    R(e.controlPropKey, t.controlPropKey) ||
    R(e.ancestorControlKeyPath, t.ancestorControlKeyPath) ||
    R(e.tagName, t.tagName) ||
    R(e.storageType, t.storageType)
  );
}
function R(e, t) {
  let r = e ?? "",
    i = t ?? "";
  return r < i ? -1 : r > i ? 1 : 0;
}
function Hr(e, t) {
  let r = N(e),
    i = r.querySelectorAll(W);
  for (let n of i) {
    let o = n.getAttribute("data-module-identifier");
    if (!y(o)) continue;
    let s = n.getAttribute("data-module-props");
    if (!y(s)) continue;
    let a;
    try {
      a = JSON.parse(s);
    } catch {
      continue;
    }
    if (!a) continue;
    let d = _(o, t, a);
    if (!d) continue;
    let c = w(d, a),
      m = [];
    ze(c, d, m);
    for (let u of m) {
      let l = r.ownerDocument.createElement(u.tagName);
      (l.setAttribute(Pe, u.controlPropKey),
        u.ancestorControlKeyPath && l.setAttribute(Fe, u.ancestorControlKeyPath),
        u.storageType && l.setAttribute(je, u.storageType),
        u.tagName === k ? (l.innerHTML = u.value) : (l.textContent = u.value),
        n.append(l));
    }
  }
  return r.innerHTML;
}
function Br(e, t, { strict: r = !0 } = {}) {
  let i = N(e),
    n = i.querySelectorAll(W);
  for (let o of n) {
    let s = o.getAttribute("data-module-identifier");
    if (!y(s)) continue;
    let a = o.getAttribute("data-module-props");
    if (!y(a)) continue;
    let d = Array.from(o.querySelectorAll(`${Oe}, ${k}`));
    if (d.length === 0) continue;
    let c;
    try {
      c = JSON.parse(a);
    } catch {
      if (!r) continue;
      throw new C("Translated module props are no longer valid JSON.");
    }
    if (!c || !_(s, t, c)) continue;
    let u = c;
    for (let l of d) {
      if (l.parentElement !== o) {
        if (!r) continue;
        throw new C(
          "Translated module controls must remain direct children of the module element."
        );
      }
      let h = l.getAttribute(Pe);
      if (!y(h) || h.length === 0) {
        if (!r) continue;
        throw new C("Translated module control key is missing or invalid.");
      }
      let U = l.getAttribute(Fe) ?? void 0;
      if (l.tagName.toLowerCase() === k) {
        let q = st(l.getAttribute(je));
        if (!q) {
          if (!r) continue;
          throw new C("Translated rich text module control storage type is missing or invalid.");
        }
        u = Ve(u, h, U, at(l.innerHTML, q), "richtext");
      } else u = Ve(u, h, U, l.textContent, "string");
      l.remove();
    }
    u !== c && o.setAttribute("data-module-props", JSON.stringify(u));
  }
  return i.innerHTML;
}
function ze(e, t, r, { suppressGeneratedIds: i = !1 } = {}) {
  for (let [n, o] of Object.entries(e)) {
    if (!o) continue;
    let s = t[n];
    s && j(n, o, s, void 0, r, i);
  }
}
function j(e, t, r, i, n, o) {
  switch (r.type) {
    case "array": {
      if (!se(t)) return;
      for (let s of t.value) M(s) && j(e, s, r.control, it(i, s.id, o), n, o);
      return;
    }
    case "object": {
      if (t.type !== "object" || !I(t.value)) return;
      for (let [s, a] of Object.entries(t.value)) {
        let d = r.controls[s];
        d && j(e, a, d, Re(i, s), n, o);
      }
      return;
    }
    case "string": {
      if (r.preventLocalization || t.type !== "string" || !y(t.value) || t.value.length === 0)
        return;
      n.push({
        controlPropKey: e,
        ancestorControlKeyPath: i,
        tagName: Oe,
        storageType: void 0,
        value: t.value,
      });
      return;
    }
    case "richtext": {
      if (r.preventLocalization || t.type !== "richtext" || !ie(t.value)) return;
      let s = typeof t.value == "string" ? "html" : "json",
        a = typeof t.value == "string" ? t.value : fe(t.value, rt);
      if (a.length === 0) return;
      n.push({
        controlPropKey: e,
        ancestorControlKeyPath: i,
        tagName: k,
        storageType: s,
        value: a,
      });
      return;
    }
    default:
      return;
  }
}
function it(e, t, r) {
  return r ? `${e ?? ""}[]` : ke(e, t);
}
function st(e) {
  return e === "html" || e === "json" ? e : null;
}
function _(e, t, r) {
  Be(e, t.componentForIdentifier(e) !== null, () => Object.values(r).map((n) => n?.type));
  let i = t.reactComponentForIdentifier(e);
  return i ? Ce(de(i, "onlyNonPresets")) : null;
}
function at(e, t) {
  return t === "json" ? ge(e, "collectionControlPropLocalized") : e;
}
function Ve(e, t, r, i, n) {
  let o = e[t];
  if (!o) {
    if (!r) return { ...e, [t]: { type: n, value: i } };
    let a = P(r);
    return { ...e, [t]: L(a, n, i) };
  }
  let s = dt(o, r, i, n);
  return s === o ? e : { ...e, [t]: s };
}
function L(e, t, r) {
  if (e.length === 0) return { type: t, value: r };
  let [i, ...n] = e;
  f(i);
  let o = L(n, t, r);
  return i.type === "array"
    ? { type: "array", value: [{ ...o, id: i.id }] }
    : { type: "object", value: { [i.key]: o } };
}
function dt(e, t, r, i) {
  return t ? z(e, P(t), r, i) : We(e, r, i);
}
function z(e, t, r, i) {
  let [n, ...o] = t;
  if (!n) return We(e, r, i);
  if (n.type === "array") {
    if ((e.type !== "array" && e.type !== null) || !Array.isArray(e.value)) return e;
    let d = e.value,
      c = !1,
      m = !1,
      u = he(d, (l) => {
        if (!S(l) || !M(l) || l.id !== n.id) return l;
        c = !0;
        let h = z(l, o, r, i);
        return ((m ||= h !== l), h);
      });
    if (!c && d.some((l) => S(l) && !M(l))) return e;
    if (!c) {
      let l = L(o, i, r);
      return { ...e, value: [...d, { ...l, id: n.id }] };
    }
    return m ? { ...e, value: u } : e;
  }
  if ((e.type !== "object" && e.type !== null) || !I(e.value)) return e;
  let s = e.value[n.key];
  if (!S(s)) {
    let d = L(o, i, r);
    return { ...e, value: { ...e.value, [n.key]: d } };
  }
  let a = z(s, o, r, i);
  return a === s ? e : { ...e, value: { ...e.value, [n.key]: a } };
}
function We(e, t, r) {
  return e.type !== r && e.type !== null
    ? e
    : r === "string"
      ? typeof t == "string" && e.value !== t
        ? { ...e, type: r, value: t }
        : e
      : e.value !== t
        ? { ...e, type: r, value: t }
        : e;
}
var K = Symbol("backingDataTree");
function Pr(e) {
  return e[K];
}
function Fr(e) {
  let t = me.createEmpty(),
    r = {
      [K]: e,
      isDataTree: () => !0,
      equals: (n) => {
        let o = n?.[K];
        return o ? e.equals(o) : !1;
      },
      getAccessor: (n) => e.getAccessor(n),
      get: (n) => e.get(n),
      getLoaded: (n) => e.get(n),
      getLinks: (n) => e.getLinks(n),
      getNode: (n) => e.getNode(n),
      getNodeAtStart: (n) => e.getCommittedNode(n),
      getNodeAsDraft: (n) => e.getNodeAsDraft(n),
      getCurrentOrDraft: (n) => e.getCommittedNode(n) ?? e.get(n),
      has: (n) => e.has(n),
      hasNodeAnywhere: (n) => e.hasNodeAnywhere(n),
      getSubtreeChecksum: (n) => e.getSubtreeChecksum(n),
      latestTree: () => e.latestTree(),
      get editClosed() {
        return e.editClosed;
      },
      get isViewOnly() {
        return e.isViewOnly;
      },
      get inEditor() {
        return e.inEditor;
      },
      insertNode: (n, o, s) => e.insertNode(n, o, s),
      unsafeInsertNode: (n, o) => e.insertReplicaChild(n, o),
      unsafeRemoveNode: (n) => e.removeReplicaChild(n),
      size: () => e.hierarchy.sizeWithoutReplicas(),
      sizeAtStart: () => e.hierarchy.sizeWithoutReplicas(),
      hasUncommittedChanges: () => e.hasUncommittedChanges(),
      unsafeGetDraftNodes: () => [],
      getNodesChangedByCommit: () => [],
      withPersistedCaches: (n) => e.withPersistedCaches(n),
      persistCaches: () => e.persistCaches(),
    },
    i = new Proxy(t, {
      get(n, o, s) {
        if (o === "isLoaded") return () => !0;
        if (o === "root" || o === "rootAtStart") return e.root;
        if (o === "commit") return () => s;
        if (o === "remove") return (d) => (e.remove(d), s);
        if (o === "move")
          return (d, c, m, u) => {
            let l = e.get(d);
            return (c || (c = e.root.id), l && e.move(l.id, c, m, u), s);
          };
        if (o in r) return r[o];
        let a = Reflect.get(n, o, s);
        return typeof a == "function" ? a.bind(s) : a;
      },
    });
  return ((t.lineage.latestTree = i), i);
}
function zr(e, t, r) {
  let i = e.getObject(t);
  return lt(i, r) ? i : void 0;
}
function lt(e, t) {
  return e?.__class === t;
}
function A(e, t, r) {
  return e.getObjectKey(t, "__class") === r;
}
function Gr(e, t, r) {
  let i = p(r);
  if (!E(i) || A(e, i.localId, "LocalModuleNode")) return r;
  if (!A(e, t, "ExternalModuleNode")) return;
  let n = e.getObjectKey(t, "annotations");
  if (!I(n)) return;
  let o = n.framerVectorSet;
  if (!ae(o)) return;
  let s = o.items.find((d) => d.id === i.localIdName);
  if (!s || !A(e, s.moduleId, "ExternalModuleNode")) return;
  let a = e.getObjectKey(s.moduleId, "codeComponentIdentifier");
  if (!(!y(a) || !Y(a))) return a;
}
function Yr(e, t) {
  f(t > 0, "Invalid chunk size");
  let r = [],
    i = 0;
  for (; i < e.length;) {
    let n = i + t,
      o = e.slice(i, n);
    (r.push(o), (i = n));
  }
  return r;
}
function Zr(e, { maxCount: t, maxSize: r, getSize: i }) {
  f(t > 0, "Invalid chunk size");
  let n = [],
    o = [],
    s = 0;
  for (let a of e) {
    let d = i(a);
    ((o.length === t || (o.length > 0 && s + d > r)) && (n.push(o), (o = []), (s = 0)),
      o.push(a),
      (s += d));
  }
  return (o.length > 0 && n.push(o), n);
}
export {
  ve as a,
  Ne as b,
  Re as c,
  ke as d,
  P as e,
  lr as f,
  ur as g,
  cr as h,
  Be as i,
  Ar as j,
  wr as k,
  Hr as l,
  Br as m,
  ft as n,
  pt as o,
  _e as p,
  mt as q,
  Pr as r,
  Fr as s,
  zr as t,
  A as u,
  Gr as v,
  kt as w,
  Lt as x,
  Ht as y,
  Bt as z,
  Ft as A,
  Le as B,
  Yr as C,
  Zr as D,
  Ut as E,
  nr as F,
  or as G,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-R2CSXCNU.mjs.map
