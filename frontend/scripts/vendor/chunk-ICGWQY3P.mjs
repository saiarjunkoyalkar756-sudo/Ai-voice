import { a as L, b as f, c as d, f as c, l as N, v as D, w as g } from "./chunk-4COKSSTX.mjs";
import { b as S } from "./chunk-PBRF42YU.mjs";
import { c as A } from "./chunk-LSLC6PWZ.mjs";
import { b as s } from "./chunk-4JY5UMT2.mjs";
var U = ((i) => (
    (i[(i.Unknown = 0)] = "Unknown"),
    (i[(i.User = 1)] = "User"),
    (i[(i.Agent = 2)] = "Agent"),
    (i[(i.Plugin = 3)] = "Plugin"),
    (i[(i.System = 4)] = "System"),
    (i[(i.Mixed = 5)] = "Mixed"),
    i
  ))(U || {}),
  y = 27,
  _ = 2 ** y - 1,
  l = 1,
  x = 23,
  T = 2 ** x - 1,
  E = 1,
  B = 3,
  b = 2 ** B - 1,
  m = 2 ** y,
  p = 2 ** x,
  Y = 2 ** (y + x);
function $({ batchNo: t, rowCount: e, origin: o = 0 }) {
  return (
    s(e >= l && e <= _, () => `rowCount out of range: ${e}`),
    s(t >= E && t <= T, () => `batchNo out of range: ${t}`),
    s(o >= 0 && o <= b, () => `origin out of range: ${o}`),
    s(Number.isSafeInteger(t), () => `batchNo is not a safe integer: ${t}`),
    s(Number.isSafeInteger(e), () => `rowCount is not a safe integer: ${e}`),
    s(Number.isSafeInteger(o), () => `origin is not a safe integer: ${o}`),
    (o * p + t) * m + e
  );
}
function ye(t) {
  if (!Number.isSafeInteger(t) || t < 0) return !1;
  let e = h(t),
    o = Math.floor(e / p),
    r = e % p,
    n = t - e * m;
  return o <= b && r >= E && r <= T && n >= l && n <= _;
}
function h(t) {
  return (
    s(Number.isSafeInteger(t), () => `batchId not safe integer: ${t}`),
    s(t >= 0, () => `batchId is negative: ${t}`),
    Math.floor(t / m)
  );
}
function _e(t) {
  return h(t) % p;
}
function xe(t) {
  let e = h(t);
  return { rowCount: t - e * m, batchNo: e % p, origin: G(t) };
}
function G(t) {
  let e = Math.floor(t / Y);
  return e <= 5 ? e : 0;
}
var Te = {
  ROW_COUNT_MIN: l,
  ROW_COUNT_MAX: _,
  BATCH_NO_MIN: E,
  BATCH_NO_MAX: T,
  MIN_BATCH_ID: $({ batchNo: E, rowCount: l }),
};
function Ce(t, e = 0) {
  if (t.length === 0) return e;
  for (let o = 0, r = t.length; o < r; o++) {
    let n = t.charCodeAt(o);
    e = ((e << 5) - e + n) | 0;
  }
  return e;
}
var C = "__$$framerCrdtNativeField$$__",
  K = new Map([...N].map(([t, e]) => [e, t]));
function j(t) {
  return typeof t == "object" && t !== null && C in t;
}
function Ae(t) {
  return { [C]: N.get(t) };
}
function z(t) {
  return K.get(t[C]);
}
function Le(t) {
  return j(t) ? z(t) : t;
}
var X = ["blockquote", "table", "tableRow", "bulletedList", "numberedList"],
  V = new Set(X);
function R(t) {
  return t === "richText";
}
function W(t) {
  return R(t.type);
}
function Me(t) {
  s(W(t), "Only rich-text documents can be packed");
  let e = (o) => {
    if (!Array.isArray(o.childNodes)) return o;
    let r;
    for (let n = 0; n < o.childNodes.length; n++) {
      let a = o.childNodes[n];
      if (!S(a) || a instanceof D) continue;
      let i = V.has(a.type) ? e(a) : new g(a);
      i !== a && ((r ??= o.childNodes.slice()), (r[n] = i));
    }
    return r ? { ...o, childNodes: r } : o;
  };
  return e(t);
}
var Z = "abTestsEntityRoot",
  q = "agentSkills",
  J = "analyticsScope",
  Q = "assetsEntityRoot",
  ee = "colorStyles",
  te = "contentManagementEntityRoot",
  oe = "contentManagement",
  re = "customCodeScope",
  ne = "databases",
  ie = "designPageEntityRoot",
  se = "errors",
  ae = "externalModules",
  de = "funnelsEntityRoot",
  ce = "localModules",
  pe = "localizationGlossary",
  Ie = "presets",
  fe = "routeSegmentRoot",
  Se = "routes",
  le = "sharedEnums",
  He = {
    [Z]: "AbTestsEntityTypeRootNode",
    [q]: "AgentSkillsListNode",
    [J]: "AnalyticsScopeNode",
    [Q]: "AssetsEntityTypeRootNode",
    [A]: "BranchesNode",
    [ee]: "ColorStyleTokenListNode",
    [te]: "ContentManagementEntityTypeRootNode",
    [oe]: "ContentManagementNode",
    [re]: "CustomCodeScopeNode",
    [ne]: "DatabaseListNode",
    [ie]: "DesignPageEntityTypeRootNode",
    [se]: "ErrorListNode",
    [ae]: "ExternalModulesListNode",
    [de]: "FunnelsEntityTypeRootNode",
    [ce]: "LocalModulesListNode",
    [pe]: "LocalizationGlossaryNode",
    [Ie]: "PresetsListNode",
    [fe]: "RouteSegmentRootNode",
    [Se]: "RoutesNode",
    [le]: "SharedEnumListNode",
  },
  ke = ["LayoutTemplateNode", "SmartComponentNode", "VectorSetNode"],
  we = "CollectionNode",
  Ee = "CollectionItemNode",
  Ue = ["CodeComponentNode", "WebPageNode"],
  Be = "CustomCodeNode",
  me = "EntityFolderNode",
  Ye = [me, "EntityReferenceNode"],
  $e = "EntityTypeRootNode",
  Ge = ["CanvasPageNode", "DesignPageNode", "WebPageNode"],
  Ke = ["WebPageNode", Ee],
  je = "$control__",
  ze = ["string", "richtext"],
  P = "Localized",
  M = "localeConfig",
  v = "pageEffects";
function ue(t, e) {
  return (
    R(t) && (e === "collectionControlProp" || (typeof e == "string" && e.endsWith("Localized")))
  );
}
function qe(t) {
  return S(t) && ue(t.type, t.variant);
}
function Je(t) {
  return t.endsWith(P) || t === M || t === v;
}
var F = class {
  map;
  constructor(e) {
    this.map = f(e?.map);
  }
  iterateMasterIds() {
    return this.map.keys();
  }
  *iterateReplicaOwners(e) {
    let o = this.map.get(e);
    o && (yield* o);
  }
  has(e, o) {
    return this.map.get(e)?.has(o) ?? !1;
  }
  syncChangedField(e, o, r, n, a, i) {
    if (o === "replicaInfoMaster") {
      if (i) {
        (r && this.map.reset(r, e), n && this.map.reset(n, e));
        return;
      }
      r !== n && (r && this.map.deleteOwn(r, e), n && this.map.add(n, e, !0));
    }
  }
};
var I = "@";
function nt(t) {
  return t !== void 0 && t !== d && t !== c;
}
function it(t) {
  if (t === d || t === c) return !0;
  if (typeof t != "string") return !1;
  let e = t.lastIndexOf(I);
  return e > 0 && e < t.length - 1;
}
function st(t, e) {
  return `${t}${I}${e}`;
}
function at(t) {
  (s(t !== d, "trying to get positionId of deleted child"),
    s(t !== c, "trying to get positionId of inherited child"));
  let e = t.lastIndexOf(I);
  return t.slice(e + 1);
}
function dt(t) {
  if (t === d) return d;
  if (t === c) return c;
  let e = t.lastIndexOf(I);
  return t.slice(0, e);
}
function ct(t) {
  if (typeof t != "string") return;
  let e = t.lastIndexOf(I);
  if (!(e <= 0 || e >= t.length - 1)) return t.slice(0, e);
}
function It(t, e) {
  if (e < 0 || e >= t.length) throw new Error(`Index ${e} out of bounds`);
  let o = t[e];
  if (o === void 0) throw new Error(`Index ${e} not present`);
  return o;
}
var H = class {
  map;
  constructor(e) {
    this.map = f(e?.map);
  }
  *iterateByIdentifier(e) {
    let o = this.map.get(e);
    o && (yield* o);
  }
  has(e, o) {
    return this.map.get(e)?.has(o) ?? !1;
  }
  syncAddedNode(e, o, r) {
    o.dataIdentifier && this.map.add(o.dataIdentifier, e, r);
  }
  syncRemovedNode(e, o) {
    o.dataIdentifier && this.map.remove(o.dataIdentifier, e, !1, !0);
  }
  syncChangedField(e, o, r, n, a) {
    o === "dataIdentifier" &&
      (r && this.map.remove(r, e, !1, !0),
      n && (a.inTree ? this.map.add(n, e) : this.map.remove(n, e, !1, !0)));
  }
};
function u(t) {
  return new O(t);
}
var O = class {
  ids;
  base;
  constructor(e) {
    ((this.base = e), (this.ids = e ? new L(e) : new Set()));
  }
  get size() {
    return this.ids.size;
  }
  has(e) {
    return this.ids.has(e);
  }
  values() {
    return this.ids.values();
  }
  keys() {
    return this.ids.keys();
  }
  entries() {
    return this.ids.entries();
  }
  forEach(e, o) {
    this.ids.forEach(e, o);
  }
  [Symbol.iterator]() {
    return this.ids[Symbol.iterator]();
  }
  add(e, o = !1) {
    !o && (this.base?.has(e) ?? !1) ? this.ids.reset?.(e) : this.ids.add(e);
  }
  remove(e, o = !1) {
    if (!this.base) {
      this.ids.delete(e);
      return;
    }
    !o && (this.base?.has(e) ?? !1) ? this.ids.delete(e) : this.ids.reset?.(e);
  }
};
var k = class {
  set;
  constructor(e) {
    this.set = u(e?.set);
  }
  *iterateAll() {
    yield* this.set;
  }
  has(e) {
    return this.set.has(e);
  }
  syncAddedNode(e, o, r) {
    o.isFormContainer && this.set.add(e, r);
  }
  syncRemovedNode(e) {
    this.set.remove(e);
  }
  syncChangedField(e, o, r, n, a) {
    if (o === "isFormContainer") {
      if (!a.inTree) {
        (r || n) && this.set.remove(e);
        return;
      }
      n ? this.set.add(e) : this.set.remove(e);
    }
  }
};
var w = class {
  set;
  constructor(e) {
    this.set = u(e?.set);
  }
  *iterateAll() {
    yield* this.set;
  }
  has(e) {
    return this.set.has(e);
  }
  syncAddedNode(e, o, r) {
    o.dataIdentifier !== void 0 && this.set.add(e, r);
  }
  syncRemovedNode(e) {
    this.set.remove(e);
  }
  syncChangedField(e, o, r, n, a) {
    if (o === "dataIdentifier") {
      if (!a.inTree) {
        (r !== void 0 || n !== void 0) && this.set.remove(e);
        return;
      }
      r === void 0 && n !== void 0
        ? this.set.add(e)
        : r !== void 0 && n === void 0 && this.set.remove(e);
    }
  }
};
export {
  Ce as a,
  F as b,
  nt as c,
  it as d,
  st as e,
  at as f,
  dt as g,
  ct as h,
  It as i,
  H as j,
  k,
  w as l,
  U as m,
  $ as n,
  ye as o,
  _e as p,
  xe as q,
  G as r,
  j as s,
  Ae as t,
  z as u,
  Le as v,
  Z as w,
  q as x,
  J as y,
  Q as z,
  ee as A,
  te as B,
  oe as C,
  re as D,
  ie as E,
  se as F,
  ae as G,
  de as H,
  ce as I,
  pe as J,
  Ie as K,
  fe as L,
  Se as M,
  le as N,
  He as O,
  ke as P,
  we as Q,
  Ee as R,
  Ue as S,
  Be as T,
  me as U,
  Ye as V,
  $e as W,
  Ge as X,
  Ke as Y,
  je as Z,
  ze as _,
  P as $,
  M as aa,
  X as ba,
  W as ca,
  Me as da,
  qe as ea,
  Je as fa,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-ICGWQY3P.mjs.map
