import { a as Tt, b as Re } from "./chunk-FJ7VTCY2.mjs";
import {
  Jl as ie,
  Kl as Ct,
  Ml as ae,
  bd as gt,
  ed as Pe,
  fd as S,
  hd as J,
  ph as De,
  qh as vt,
  rh as bt,
} from "./chunk-ML2TCIPN.mjs";
import { i as yt, q as Le, t as Ie } from "./chunk-JVD735UD.mjs";
import { c as St } from "./chunk-QPASY3Z3.mjs";
import { Oc as Ce, _b as we, j as be, qc as L, vd as I } from "./chunk-Y7MPCX2M.mjs";
import { ba as lt } from "./chunk-JVAB556L.mjs";
import { c as pt } from "./chunk-4COKSSTX.mjs";
import { e as mt } from "./chunk-EXHYAYFW.mjs";
import { t as Te } from "./chunk-7UENTVQK.mjs";
import { Yg as ct, _a as oe } from "./chunk-5MRYMCD7.mjs";
import { Dl as at, Zl as Y, am as dt, eh as re, oe as nt } from "./chunk-E57GDMVZ.mjs";
import {
  $a as Ke,
  Bf as Se,
  Hb as Ge,
  Pb as qe,
  Qb as Xe,
  Sb as Qe,
  Zb as Ze,
  _a as We,
  jc as et,
  kb as Z,
  lb as Ye,
  mb as Je,
  oc as tt,
  qb as U,
  tf as ot,
  uf as te,
  vf as st,
  wb as ge,
  wl as ve,
  xb as ee,
  yf as K,
} from "./chunk-URVEOWDR.mjs";
import { A as rt, G as it, y as ye } from "./chunk-XNBMGWO2.mjs";
import { h as wt } from "./chunk-GL2E7SLO.mjs";
import { a as Ne } from "./chunk-5THC5LPC.mjs";
import { f as ne } from "./chunk-HWM4VY5Q.mjs";
import { g as ht } from "./chunk-HI5IKVKK.mjs";
import { a as f, d as se, i as ut } from "./chunk-LSLC6PWZ.mjs";
import { a as ft } from "./chunk-QOV6HQQT.mjs";
import { j as je } from "./chunk-G2VRQIW6.mjs";
import { o as $e } from "./chunk-6IU4XTYT.mjs";
import { c as He, j as C } from "./chunk-ZXPZRVKN.mjs";
import { b as B, f as O, g as k, j as x } from "./chunk-ARJ7WQTJ.mjs";
import { b as m } from "./chunk-4JY5UMT2.mjs";
var Xt = "local-overlay/",
  Pt = "localOnly",
  Nt = class {
    constructor(t) {
      this.mainStore = t;
      (m(t.branchId === f, "branch store registry must be seeded with the main store"),
        (this._activeBranchId = f),
        this.stores.set(f, t));
    }
    mainStore;
    _activeBranchId;
    stores = new Map();
    localOnlyLayers = new Map();
    localOnlyLayerOrder = [];
    localOnlyMetadataRowsByBranchId = new Map();
    reset() {
      for (let t of this.stores.values()) t.base?.detachBranch(t);
      ((this._activeBranchId = f),
        (this.stores = new Map([[f, this.mainStore]])),
        this.localOnlyLayers.clear(),
        (this.localOnlyLayerOrder = []),
        this.localOnlyMetadataRowsByBranchId.clear());
    }
    get activeBranchId() {
      return this._activeBranchId;
    }
    get activeStore() {
      return this.getStore(this.activeBranchId);
    }
    get effectiveViewBranchId() {
      return this.localOnlyLayerOrder.reduce(
        (t, e) => this.localOnlyLayers.get(e)?.branchId ?? t,
        this.activeBranchId
      );
    }
    get hasActiveLocalOnlyBranches() {
      return this.localOnlyLayerOrder.length > 0;
    }
    getStore(t) {
      return (
        this.stores.has(t) || this.resolveMaterializedBranchHierarchy(t),
        this.getOrCreateStore(t)
      );
    }
    peekStore(t) {
      return this.stores.get(t);
    }
    forgetStore(t) {
      m(t !== f, "Cannot forget the main branch store");
      let e = this.stores.get(t);
      (e?.base?.detachBranch(e),
        this.stores.delete(t),
        this._activeBranchId === t && (this._activeBranchId = f));
    }
    evictInactiveStores(t, e) {
      let r = [],
        o = e === void 0 ? void 0 : new Set(e);
      for (let [s, i] of [...this.stores].reverse())
        s === f ||
          s === this._activeBranchId ||
          (o !== void 0 && !o.has(s)) ||
          t(s) ||
          i.permanentError !== null ||
          i.branches.length > 0 ||
          (this.forgetStore(s), r.push(s));
      return r;
    }
    getBranchPath(t = this.activeBranchId) {
      return this.resolveBranchPath(t);
    }
    branchExists(t) {
      try {
        return (this.resolveBranchPath(t), !0);
      } catch {
        return !1;
      }
    }
    isBranchPruned(t) {
      return this.mainStore.getCurrentValue(t, se) === pt;
    }
    get materializedBranchIds() {
      return [...this.stores.keys()];
    }
    findFirstNonDeletedBranch(t) {
      if (!this.branchExists(t)) return f;
      let e = t;
      for (; e !== f;) {
        let r = this.getBaseId(e);
        if (typeof this.mainStore.getObjectKey(e, ut) != "number") return e;
        e = r;
      }
      return f;
    }
    resolveBranchHierarchy(t) {
      this.getStore(t).resolveOverlayHierarchy();
    }
    resolveMaterializedBranchHierarchy(t) {
      this.getDeepestMaterializedStore(t)?.resolveOverlayHierarchy();
    }
    switchActiveBranch(t) {
      let e = this.getStore(t);
      return ((this._activeBranchId = t), this.resolveBranchHierarchy(t), e);
    }
    rebaseStore(t) {
      m(t !== f, "Cannot rebase the main branch store");
      let e = [];
      for (let [r, o] of this.stores) (r === t || Zt(o, t)) && e.push([r, o]);
      for (let [r, o] of e) (o.base?.detachBranch(o), this.stores.delete(r));
      this.getDeepestMaterializedStore(this.getBaseId(t))?.resolveOverlayHierarchy();
      for (let [r] of e) this.getOrCreateStore(r);
    }
    rebaseStoresToMatchMetadata() {
      let t = [];
      for (let [e, r] of this.stores)
        e !== f && r.base?.branchId !== this.getBaseId(e) && t.push(e);
      for (let e of t)
        this.stores.get(e)?.base?.branchId !== this.getBaseId(e) && this.rebaseStore(e);
    }
    getLocalOnlyLayer(t) {
      return this.localOnlyLayers.get(t);
    }
    getOrCreateLocalOnlyLayer(t) {
      let e = this.localOnlyLayers.get(t);
      if (e) return e;
      let r = Qt(t),
        o = this.activeBranchId;
      this.createLocalOnlyBranchMetadata(r, this.effectiveViewBranchId);
      let s = { key: t, branchId: r, upstreamBranchId: o };
      return (
        this.localOnlyLayers.set(t, s),
        this.localOnlyLayerOrder.push(t),
        this.getStore(r),
        s
      );
    }
    removeLocalOnlyLayer(t) {
      let e = this.localOnlyLayers.get(t);
      if (e)
        return (
          this.localOnlyLayers.delete(t),
          (this.localOnlyLayerOrder = this.localOnlyLayerOrder.filter((r) => r !== t)),
          this.localOnlyMetadataRowsByBranchId.delete(e.branchId),
          this.forgetStore(e.branchId),
          this.rebaseLocalOnlyLayers(),
          e
        );
    }
    dropActiveLocalOnlyLayers() {
      for (let t of this.localOnlyLayers.values())
        (this.localOnlyMetadataRowsByBranchId.delete(t.branchId), this.forgetStore(t.branchId));
      (this.localOnlyLayers.clear(), (this.localOnlyLayerOrder = []));
    }
    clearLocalOnlyLayers() {
      this.dropActiveLocalOnlyLayers();
    }
    getLocalOnlyRows() {
      let t = [];
      for (let e of this.localOnlyLayerOrder) {
        let r = this.localOnlyLayers.get(e);
        if (!r) continue;
        this.localOnlyMetadataRowsByBranchId.get(r.branchId)?.forEach((i) => t.push(i));
        let s = this.getStore(r.branchId);
        for (let i of s.getSerializableRows()) t.push({ ...i, branchId: r.branchId });
      }
      return t;
    }
    isLocalOnlyBranch(t) {
      return this.mainStore.getObjectKey(t, Pt) === !0;
    }
    isLocalOnlyRow(t, e) {
      return this.isLocalOnlyBranch(t.branchId)
        ? !0
        : t.branchId === f && this.isLocalOnlyBranch(e.id);
    }
    getDeepestMaterializedStore(t) {
      let e;
      for (let r of this.getBranchPath(t)) {
        let o = this.stores.get(r);
        o && (e = o);
      }
      return e;
    }
    resolveBranchPath(t) {
      return t === f ? [f] : [...this.resolveBranchPath(this.getBaseId(t)), t];
    }
    getOrCreateStore(t) {
      let e = this.stores.get(t);
      if (e) return e;
      m(t !== f, "main store is missing from branch store registry");
      let o = this.getOrCreateStore(this.getBaseId(t)).branch(t);
      return (this.stores.set(t, o), o);
    }
    getBaseId(t) {
      return St(this.mainStore, t);
    }
    createLocalOnlyBranchMetadata(t, e) {
      let r = this.mainStore.getObjectKey(t, se);
      m(
        r === void 0 || this.isLocalOnlyBranch(t),
        "Local-only branch id collides with a persisted branch: " + t
      );
      let o = this.mainStore.length;
      this.mainStore.batch(() => {
        this.mainStore.importObject(t, { id: t, [se]: e, [Pt]: !0 });
      });
      let s = this.mainStore.getSerializableRows(o).filter((i) => i.id === t);
      if (s.length > 0) {
        this.localOnlyMetadataRowsByBranchId.set(t, s);
        return;
      }
      this.localOnlyMetadataRowsByBranchId.has(t) ||
        this.localOnlyMetadataRowsByBranchId.set(t, this.getBranchMetadataRows(t));
    }
    getBranchMetadataRows(t) {
      let e = [];
      for (let r of this.mainStore.getSerializableRows()) r.id === t && e.push(r);
      return e;
    }
    rebaseLocalOnlyLayers() {
      this.localOnlyLayerOrder.reduce((t, e) => {
        let r = this.localOnlyLayers.get(e);
        return r
          ? (this.createLocalOnlyBranchMetadata(r.branchId, t),
            this.forgetStore(r.branchId),
            this.getStore(r.branchId),
            r.branchId)
          : t;
      }, this.activeBranchId);
    }
  };
function Qt(n) {
  return `${Xt}${encodeURIComponent(n)}`;
}
function Zt(n, t) {
  for (let e = n.base; e; e = e.base) if (e.branchId === t) return !0;
  return !1;
}
function Lt(n) {
  return Map.groupBy(n, (t) => t.branchId ?? f);
}
var T = ',"children":[';
var V = [
  "contentManagement",
  "analyticsScope",
  "externalModules",
  "localModules",
  "presets",
  "colorStyles",
  "sharedEnums",
  "routeSegmentRoot",
  "abTestsEntityRoot",
  "assetsEntityRoot",
  "blockquoteStyleEntityRoot",
  "cmsStyleEntityRoot",
  "codeFileEntityRoot",
  "codeStyleEntityRoot",
  "colorStyleTokenEntityRoot",
  "componentInstanceEntityRoot",
  "contentManagementEntityRoot",
  "designPageEntityRoot",
  "funnelsEntityRoot",
  "layoutTemplateEntityRoot",
  "linkStyleEntityRoot",
  "textStyleEntityRoot",
  "vectorSetEntityRoot",
  "customCodeScope",
  "branches",
  "agentSkills",
  "databases",
  "errors",
];
var er = "last-active-branch:";
function Rt(n) {
  return `${er}${n}`;
}
function It(n, t) {
  try {
    return n.getItem(t);
  } catch {
    return null;
  }
}
function Dt(n, t, e) {
  try {
    e === null ? n.removeItem(t) : n.setItem(t, e);
  } catch {}
}
function Cr(n) {
  let t = Rt(n),
    e = It(sessionStorage, t) ?? It(localStorage, t);
  return e && e !== f ? e : null;
}
function At(n, t) {
  let e = Rt(n);
  (Dt(sessionStorage, e, t), Dt(localStorage, e, t === f ? null : t));
}
function Ae(n, t, e) {
  return n.slice(t, e + T.length) + "]}";
}
function Be(n, t) {
  let e = `"id":"${t}"`;
  return n.indexOf(e) >= 0;
}
function de(n, t = 1) {
  return n.startsWith(`{"v":${t},`) && n.indexOf(T) >= 0 && n.endsWith("]}}");
}
function tr(n, t) {
  if (n !== "children") return t;
}
function rr(n, t) {
  let e = JSON.stringify(n, tr),
    r = `${T}${t.join(",")}]`;
  return `${e.slice(0, -1)}${r}}`;
}
function Nr(n) {
  if (!n.children) return JSON.stringify(n);
  let t = n.children.map((e) => JSON.stringify(e));
  return rr(n, t);
}
function D(n, t) {
  return n == null || typeof n != "object" ? !1 : Object.hasOwnProperty.call(n, t);
}
function R(n, t, e, r, o = new Set()) {
  (o.add(t.id), e.delete(t.id));
  let s = D(t, "replicaInfo") && typeof t.replicaInfo == "object" && t.replicaInfo;
  if (
    (s && D(s, "master") && typeof s.master == "string" && (o.has(s.master) || e.add(s.master)),
    r && t.codeComponentIdentifier === "framer/Prototype")
  ) {
    let i =
      D(t, "$control__children") && typeof t.$control__children == "object" && t.$control__children;
    if (i && (D(i, "type") && i.type) === "componentinstance") {
      let a = D(i, "value") && i.value;
      if (typeof a == "string" && !o.has(a)) e.add(a);
      else if (Array.isArray(a)) {
        let c = a[0];
        (D(c, "type") && c.type) === "componentinstance" &&
          typeof c.value == "string" &&
          (o.has(c.value) || e.add(c.value));
      }
    }
  }
  if (t.children) for (let i of t.children) R(n, i, e, r, o);
}
var Bt = 300 * 1024 * 1024,
  _ = {
    ASCII: 128,
    TWO_BYTE: 224,
    TWO_BYTE_VALUE: 192,
    THREE_BYTE: 240,
    THREE_BYTE_VALUE: 224,
    FOUR_BYTE: 248,
    FOUR_BYTE_VALUE: 240,
    CONTINUATION: 192,
    CONTINUATION_VALUE: 128,
  },
  or = 2155905152,
  $ = 4,
  A = {
    QUOTE: 34,
    BACKSLASH: 92,
    OPEN_BRACE: 123,
    CLOSE_BRACE: 125,
    OPEN_BRACKET: 91,
    CLOSE_BRACKET: 93,
    COMMA: 44,
    SPACE: 32,
    TAB: 9,
    NEWLINE: 10,
    CARRIAGE_RETURN: 13,
  },
  j = new Uint8Array(256);
j[A.SPACE] = 1;
j[A.TAB] = 1;
j[A.NEWLINE] = 1;
j[A.CARRIAGE_RETURN] = 1;
var Ee = class {
    bytes;
    u32View;
    constructor(t) {
      this.bytes = t;
      let e = Math.floor(t.length / $);
      this.u32View = new Uint32Array(t.buffer, t.byteOffset, e);
    }
    scanUtf16UnitsToByteOffset(t, e) {
      if (e === 0) return t;
      let r = this.tryFastAsciiScan(t, e);
      if (r !== null) return r;
      let o = 0,
        s = t;
      for (; o < e && s < this.bytes.length;) {
        let i = this.bytes[s];
        i < _.ASCII
          ? (o++, s++)
          : (i & _.TWO_BYTE) === _.TWO_BYTE_VALUE
            ? (o++, (s += 2))
            : (i & _.THREE_BYTE) === _.THREE_BYTE_VALUE
              ? (o++, (s += 3))
              : (i & _.FOUR_BYTE) === _.FOUR_BYTE_VALUE
                ? ((o += 2), (s += 4))
                : s++;
      }
      return s;
    }
    tryFastAsciiScan(t, e) {
      if (t % $ !== 0) return null;
      let r = t / $,
        o = e,
        s = r;
      for (; o >= $ && s < this.u32View.length;)
        if ((this.u32View[s] & or) === 0) ((o -= $), s++);
        else return null;
      return o === 0 ? s * $ : null;
    }
  },
  Oe = class {
    bytes;
    decoder = new TextDecoder();
    encoder = new TextEncoder();
    childrenKeyBytes = this.encoder.encode(T);
    childrenKeyTable = null;
    constructor(t) {
      this.bytes = t;
    }
    parseJsonSlice(t, e) {
      let r = this.bytes.subarray(t, e),
        o = this.decoder.decode(r);
      return JSON.parse(o);
    }
    parseShallowPage(t, e) {
      return this.parsePageInternal(t, e, !1);
    }
    parseFullPage(t, e) {
      return this.parsePageInternal(t, e, !0);
    }
    parsePageInternal(t, e, r) {
      let o = this.indexOfPattern(this.childrenKeyBytes, t, e);
      if (o === -1) return this.parseJsonSlice(t, e);
      let s = o + this.childrenKeyBytes.length,
        i = this.parseShallowObject(t, s);
      if (r) {
        let d = o + this.childrenKeyBytes.length - 1,
          a = e - 1;
        i.children = this.parseChildrenArray(d, a);
      } else i.children = [];
      return i;
    }
    parseShallowObject(t, e) {
      let r = this.bytes.subarray(t, e),
        o = this.decoder.decode(r) + "]}";
      return JSON.parse(o);
    }
    parseChildrenArray(t, e) {
      return e - t < Bt ? this.parseJsonSlice(t, e) : this.parseChildrenByteLevel(t, e);
    }
    parseChildrenByteLevel(t, e) {
      let r = [],
        o = t + 1;
      for (; o < e && j[this.bytes[o]] === 1;) o++;
      for (; o < e - 1 && this.bytes[o] !== A.CLOSE_BRACKET;) {
        let s = o,
          i = 0,
          d = !1,
          a = !1;
        for (; o < e;) {
          let c = this.bytes[o];
          if (a) a = !1;
          else if (c === A.BACKSLASH) a = !0;
          else if (c === A.QUOTE && !a) d = !d;
          else if (!d) {
            if (c === A.OPEN_BRACE) i++;
            else if (c === A.CLOSE_BRACE && (i--, i === 0)) {
              o++;
              break;
            }
          }
          o++;
        }
        if (o > s)
          if (o - s >= Bt) r.push(this.parsePageInternal(s, o, !0));
          else {
            let h = this.bytes.subarray(s, o),
              u = this.decoder.decode(h),
              l = JSON.parse(u);
            r.push(l);
          }
        o = this.skipCommaAndWhitespace(o, e);
      }
      return r;
    }
    skipCommaAndWhitespace(t, e) {
      for (; t < e;) {
        let r = this.bytes[t];
        if (r === A.COMMA || this.isWhitespace(r)) t++;
        else break;
      }
      return t;
    }
    isWhitespace(t) {
      return j[t] === 1;
    }
    indexOfPattern(t, e, r) {
      if (t.length === 0) return e;
      if (t.length === 1) {
        for (let a = e; a < r; a++) if (this.bytes[a] === t[0]) return a;
        return -1;
      }
      let o;
      t === this.childrenKeyBytes
        ? (this.childrenKeyTable || (this.childrenKeyTable = this.createBadCharTable(t)),
          (o = this.childrenKeyTable))
        : (o = this.createBadCharTable(t));
      let s = r - e,
        i = t.length,
        d = 0;
      for (; d <= s - i;) {
        let a = i - 1;
        for (; a >= 0 && t[a] === this.bytes[e + d + a];) a--;
        if (a < 0) return e + d;
        {
          let c = this.bytes[e + d + a],
            h = o[c] ?? -1;
          d += Math.max(1, a - h);
        }
      }
      return -1;
    }
    createBadCharTable(t) {
      let e = new Int32Array(256);
      e.fill(-1);
      for (let r = 0; r < t.length - 1; r++) {
        let o = t[r];
        o !== void 0 && (e[o] = r);
      }
      return e;
    }
  },
  ce = class {
    bytes;
    scanner;
    jsonParser;
    decoder = new TextDecoder();
    encoder = new TextEncoder();
    root;
    version;
    pageLengthsUtf16;
    pageBoundaries = [];
    shallowPages = new Map();
    parsedPages = new Map();
    pageBoundaryMap = new Map();
    dependencies;
    chunkingHints = new Set();
    constructor(t, e = {}) {
      ((this.bytes = t),
        (this.dependencies = e.dependencies ?? []),
        (this.scanner = new Ee(t)),
        (this.jsonParser = new Oe(t)));
      let {
        root: r,
        version: o,
        header: s,
        childrenStartByteOffset: i,
      } = this.parseHeaderAndRoot();
      if (
        ((this.root = r),
        (this.version = o),
        (this.pageLengthsUtf16 = s),
        e.mustBeVersion && this.version !== e.mustBeVersion)
      )
        throw new Error(`Version mismatch: expected ${e.mustBeVersion}, got ${this.version}.
                Document version does not match required version.`);
      (this.calculatePageBoundaries(i), e.headerOnly || this.initializeShallowPages());
    }
    parseHeaderAndRoot() {
      let t = this.encoder.encode(T),
        e = this.jsonParser.indexOfPattern(t, 0, this.bytes.length);
      if (e === -1)
        throw new Error(
          `Document format error: '${T}' key not found in ${this.bytes.length} byte document`
        );
      let r = e + t.length,
        o = this.bytes.slice(0, r),
        s = this.decoder.decode(o) + "]}}",
        i = JSON.parse(s);
      if (i.v !== 1)
        throw new Error(`Invalid document version: expected ${1}, got ${i.v}
                Document may be from a different version or corrupted.`);
      if (!i.header || !Array.isArray(i.header))
        throw new Error(`Invalid document header: expected array, got ${typeof i.header}.
                Header contains page length information required for parsing.`);
      if (!i.root || typeof i.root != "object" || !i.root.__class)
        throw new Error(`Invalid document root: missing root object or __class property.
                Root: ${JSON.stringify(i.root).slice(0, 100)}...`);
      return (
        (i.root.children = []),
        {
          root: i.root,
          version: i.version,
          header: i.header,
          childrenStartByteOffset: e + t.length,
        }
      );
    }
    calculatePageBoundaries(t) {
      let e = t;
      for (let r = 0; r < this.pageLengthsUtf16.length; r++) {
        let o = this.pageLengthsUtf16[r],
          s = this.scanner.tryFastAsciiScan(e, o);
        s === null && (s = this.scanner.scanUtf16UnitsToByteOffset(e, o));
        let i = { pageIndex: r, startByteOffset: e, endByteOffset: s, utf16UnitLength: o };
        (this.pageBoundaries.push(i), (e = s + 1));
      }
    }
    initializeShallowPages() {
      for (let t of this.pageBoundaries) {
        let e = this.jsonParser.parseShallowPage(t.startByteOffset, t.endByteOffset);
        (this.shallowPages.set(e.id, e),
          this.pageBoundaryMap.set(e.id, t),
          this.root.children.push(e),
          t.utf16UnitLength > 2e8 && this.chunkingHints.add(e.id));
      }
    }
    parseFullPage(t) {
      if (this.parsedPages.has(t)) return this.parsedPages.get(t) ?? null;
      let e = this.pageBoundaryMap.get(t);
      if (!e) return null;
      let r = this.jsonParser.parseFullPage(e.startByteOffset, e.endByteOffset);
      this.parsedPages.set(t, r);
      let o = this.root.children.findIndex((s) => s.id === t);
      return (o !== -1 && (this.root.children[o] = r), r);
    }
    getPagesToLoad() {
      let t = new Set();
      for (let e of this.shallowPages.keys()) this.parsedPages.has(e) || t.add(e);
      return t;
    }
    getHomePageNodeID() {
      if (D(this.root, "homePageNodeId") && typeof this.root.homePageNodeId == "string")
        return this.root.homePageNodeId;
    }
    getShallowPages() {
      return Array.from(this.shallowPages.values());
    }
    getShallowPage(t) {
      return this.shallowPages.get(t);
    }
    getParsedPageById(t) {
      let e = this.parsedPages.get(t);
      return e || this.parsePageWithId(t);
    }
    parsePageWithId(t) {
      return this.parsedPages.has(t) ? null : (this.parseFullPage(t) ?? null);
    }
    parseNextPage() {
      for (let [t, e] of this.shallowPages)
        if (!this.parsedPages.has(t)) return this.parseFullPage(t) || void 0;
    }
    getPagesContainingId(t) {
      if (this.shallowPages.has(t)) return [t];
      let e = [],
        r = this.encoder.encode(`"id":"${t}"`);
      for (let [o, s] of this.pageBoundaryMap)
        this.jsonParser.indexOfPattern(r, s.startByteOffset, s.endByteOffset) !== -1 && e.push(o);
      return e;
    }
    parsePagesContainingId(t) {
      let e = this.getPagesContainingId(t),
        r = [];
      for (let o of e) {
        let s = this.parseFullPage(o);
        s && r.push(s);
      }
      return r;
    }
    getPartialDocumentForPageIds(t) {
      for (let r of V) this.parseFullPage(r);
      let e = new Set();
      for (let r of this.dependencies) {
        let o = this.parseFullPage(r);
        o && R(o, o, e, !0);
      }
      for (let r of t) {
        let o = this.parseFullPage(r);
        o && R(o, o, e, !0);
      }
      return (this.parseDependentPages(e), this.root);
    }
    parseDependentPages(t) {
      let e = new Set();
      for (let r of t) {
        if (this.parsedPages.has(r)) continue;
        let o = this.parseFullPage(r);
        if (o) {
          R(o, o, e, !1);
          continue;
        }
        for (let s of this.parsePagesContainingId(r)) R(s, s, e, !1);
      }
      e.size > 0 && this.parseDependentPages(e);
    }
    getChunkingHints() {
      return this.chunkingHints;
    }
  };
var le = class {
  shallowPageToChildrenStrings = new Map();
  idToShallowPage = new Map();
  dependencies;
  chunkingHints = new Set();
  idToParsedPage = new Map();
  root;
  version;
  getPagesToLoad() {
    let t = new Set();
    for (let e of this.idToShallowPage.keys()) this.idToParsedPage.has(e) || t.add(e);
    return t;
  }
  constructor(t, { dependencies: e, mustBeVersion: r } = {}) {
    m(de(t, 1), "The passed document string is not parsable");
    let o = t.indexOf(T),
      s = Ae(t, 0, o),
      i = JSON.parse(s + "}"),
      d = i.header;
    ((this.root = i.root),
      (this.version = i.version ?? 0),
      (this.dependencies = e ?? []),
      r && m(this.version === r, "The passed document has an invalid version"),
      m(d && Array.isArray(d), "The header from the Byte Addressable document is missing"),
      m(this.root.__class, "The document is missing a shallow root and a __class property"),
      this.populateShallowPagesData(t, d, o + T.length),
      this.identifyLargePages(d));
  }
  identifyLargePages(t) {
    let e = 0;
    for (let r of t) {
      if (r > 2e8) {
        let o = this.root.children[e];
        o && this.chunkingHints.add(o.id);
      }
      e++;
    }
  }
  parsePage(t) {
    if (this.idToParsedPage.has(t)) return;
    let e = this.idToShallowPage.get(t);
    e && this.parseShallowPage(e);
  }
  parseAndAnalyzePage(t, e, r, o) {
    if (this.idToParsedPage.has(t)) return;
    let s = this.idToShallowPage.get(t);
    if (!s) {
      if (o) return;
      m(s, "page id does not match tracked shallow pages");
    }
    let i = this.parseShallowPage(s);
    R(i, i, e, r);
  }
  deconstructPageAndChildren(t, e, r) {
    let o = t.indexOf(T, e);
    if (o < 0 || o > e + r) return [JSON.parse(t.slice(e, e + r)), ""];
    let s = JSON.parse(Ae(t, e, o)),
      i = t.slice(o + T.length - 1, e + r - 1);
    return [s, i];
  }
  populateShallowPagesData(t, e, r) {
    let o = r;
    for (let s of e) {
      let [i, d] = this.deconstructPageAndChildren(t, o, s);
      (this.root.children.push(i),
        this.idToShallowPage.set(i.id, i),
        this.shallowPageToChildrenStrings.set(i, d),
        (o += s + 1));
    }
  }
  parsePageWithChildren(t, e) {
    return (e.length > 0 && (t.children = JSON.parse(e)), this.idToParsedPage.set(t.id, t), t);
  }
  parseShallowPage(t) {
    let e = this.idToParsedPage.get(t.id);
    if (e) return e;
    let r = this.shallowPageToChildrenStrings.get(t);
    if (r === void 0) throw Error("Shallow page is not available in the map");
    return this.parsePageWithChildren(t, r);
  }
  parseDependentPages(t) {
    let e = new Set();
    for (let r of t) {
      if (this.idToParsedPage.has(r)) continue;
      let o = this.idToShallowPage.get(r);
      if (o) {
        let s = this.parseShallowPage(o);
        R(s, s, e, !1);
        continue;
      }
      for (let s of this.parsePagesContainingId(r)) R(s, s, e, !1);
    }
    e.size > 0 && this.parseDependentPages(e);
  }
  getHomePageNodeID() {
    if (D(this.root, "homePageNodeId") && typeof this.root.homePageNodeId == "string")
      return this.root.homePageNodeId;
  }
  getShallowPages() {
    return [...this.shallowPageToChildrenStrings.keys()];
  }
  getShallowPage(t) {
    return this.idToShallowPage.get(t);
  }
  getPartialDocumentForPageIds(t) {
    for (let r of V) this.parsePage(r);
    let e = new Set();
    for (let r of this.dependencies) this.parseAndAnalyzePage(r, e, !0, !0);
    for (let r of t) this.parseAndAnalyzePage(r, e, !0, !1);
    return (this.parseDependentPages(e), this.root);
  }
  getParsedPageById(t) {
    let e = this.idToParsedPage.get(t);
    return e || this.parsePageWithId(t);
  }
  parsePageWithId(t) {
    if (this.idToParsedPage.has(t)) return null;
    let e = this.idToShallowPage.get(t);
    if (!e) return null;
    let r = this.shallowPageToChildrenStrings.get(e);
    return typeof r != "string" ? null : this.parsePageWithChildren(e, r);
  }
  parseNextPage() {
    for (let [t, e] of this.shallowPageToChildrenStrings)
      if (!this.idToParsedPage.has(t.id)) return this.parsePageWithChildren(t, e);
  }
  parsePagesContainingId(t) {
    let e = [];
    for (let [r, o] of this.shallowPageToChildrenStrings)
      this.idToParsedPage.has(r.id) || (Be(o, t) && e.push(this.parsePageWithChildren(r, o)));
    return e;
  }
  getPagesContainingId(t) {
    if (this.idToShallowPage.has(t)) return [t];
    let e = [];
    for (let [r, o] of this.shallowPageToChildrenStrings) Be(o, t) && e.push(r.id);
    return e;
  }
  getChunkingHints() {
    return this.chunkingHints;
  }
};
var ke = class extends Error {
    constructor(t, e) {
      super(`Document version is too low. Expected ${e}, got ${t}.`);
    }
  },
  xe = class extends Error {
    constructor(t, e) {
      super(`Document version is too high. Expected ${e}, got ${t}.`);
    }
  };
function Et(n) {
  if (!vt(n) || n === null) throw Error("Invalid document.");
  if (!O(n.version)) throw Error("Unable to read document.version");
  if (!n.root) throw Error("Unable to read document.root");
  if (n.version < I.minimumLegacySerializationVersion)
    throw new ke(n.version, I.minimumLegacySerializationVersion);
  if (n.version > Ce) throw new xe(n.version, Ce);
}
function G(n, t) {
  let e = !1;
  function r(i, d, a) {
    if (!i) return;
    let c = i.id;
    if (a.has(c)) {
      ((e = !0), t && t.push({ id: c, stack: d.slice() }));
      return;
    }
    if ((a.add(c), d.push(c), U(i))) {
      let u = i.getRawControlProps(),
        l = Object.keys(u);
      for (let y of l) {
        let p = u[y];
        if (p) {
          if (p.type === "slot" && x(p.value))
            for (let b of p.value) {
              if (!k(b)) continue;
              let N = b["reference"];
              if (!B(N)) continue;
              let z = n.get(N);
              r(z, d, a);
            }
          else if (p.type === "componentinstance" && B(p.value)) {
            let b = n.get(p.value);
            r(b, d, a);
          } else if (x(p.value))
            for (let b of p.value) {
              if (!k(b) || b.type !== "componentinstance") continue;
              let w = b.value;
              if (!B(w)) continue;
              let N = n.get(w);
              r(N, d, a);
            }
        }
      }
    }
    let h = i.children;
    if (h) for (let u of h) r(u, d, a);
    (a.delete(c), d.pop());
  }
  let o = new Set(),
    s = [];
  return (r(n.root, s, o), e);
}
var nr = C("TreeRepair"),
  ir = 100;
function E(n) {
  n.length !== 0 &&
    nr.reportErrorOnceEveryTenMinutes(
      He(new Error("TreeRepair caught errors"), ["TreeRepair caught errors"]),
      { errorCount: n.length, errors: n.slice(0, ir) }
    );
}
function Ot(n, t, e) {
  Et(n);
  let r = bt(n),
    o = L(r.root, null, { extraChecksAndFixes: !0, errors: e, warnings: e });
  if (!o) throw Error("Unable to create load document");
  _t(o, e);
  let s = new Map();
  (ue(s, e, o, ye), zt(s, o, e));
  let i = I.createByAdoptingRoot(o);
  (i.verify(), (i = re.treeDidLoad(i, t, e).didNonLinearMove(t)));
  let d = [];
  return (
    G(i, d) &&
      (d.forEach((a) => {
        (e.push(`${a.id}: code component links itself via ${a.stack}`), he(i, a.id, a.stack));
      }),
      (i = i.commit(t))),
    i
  );
}
function kt(n, t) {
  _t(n, t);
  let e = new Map();
  (ue(e, t, n, ye), zt(e, n, t));
}
function M(n, t) {
  let e = new Map();
  (ue(e, t, n, n.parentid), ar(e, n, t));
}
function xt(n) {
  return Je(n) || Z(n);
}
function _t(n, t = []) {
  let e = n.children,
    r = e.find(xt);
  r === void 0 &&
    (t.push(`${n.id}: Root does not contain a page`), (r = new be({ id: De(n) })), e.push(r));
  for (let o = 0; o < e.length; o++) {
    let s = e.at(o);
    if (s && !Mt(s)) {
      if (ge(s)) {
        (t.push(`${s.id}: BranchNode is not under BranchesNode`), e.splice(o--, 1));
        let i = n.children.find(ee);
        (i || ((i = new we()), n.children.push(i)),
          i.children.push(s),
          s.setProp("parentid", i.id));
        continue;
      }
      (t.push(`${s.id}: Ground node is not on a page`),
        e.splice(o--, 1),
        r.children.push(s),
        s.setProp("parentid", r.id));
    }
  }
}
function Mt(n) {
  return (
    oe(n) ||
    st(n) ||
    tt(n) ||
    dt(n) ||
    Ze(n) ||
    Ge(n) ||
    qe(n) ||
    Xe(n) ||
    et(n) ||
    lt(n) ||
    Qe(n) ||
    ee(n) ||
    We(n) ||
    Ke(n)
  );
}
function Ft(n, t) {
  let e = n.root,
    r = e.children.find(xt),
    o = e.children.find(ee);
  for (let s of e.children.filter((i) => !Mt(i))) {
    if (ge(s)) {
      (t.push(`${s.id}: BranchNode is not under BranchesNode`),
        (o ??= n.insertNode(new we(), e.id)),
        n.move(s.id, o.id));
      continue;
    }
    (t.push(`${s.id}: Ground node is not on a page`),
      r ||
        (t.push(`${e.id}: Root does not contain a page`),
        (r = n.insertNode(new be({ id: De(e) }), e.id))),
      n.move(s.id, r.id));
  }
}
function he(n, t, e) {
  let r = n.get(e[e.length - 1]);
  if (!U(r)) return;
  let o = r.getRawControlProps(),
    s = {};
  for (let d in o) {
    let a = o[d];
    if (!a) continue;
    let { type: c, value: h } = a;
    if (c === "slot" && x(h)) {
      let u = h.filter((l) => (k(l) ? l["reference"] !== t : !0));
      u.length !== h.length && (s[d] = { type: "slot", value: u });
    } else if (c === "componentinstance" && h === t) s[d] = { type: "slot", value: [] };
    else if (x(h)) {
      let u = h.filter((l) => (!k(l) || l.type !== "componentinstance" ? !0 : l.value !== t));
      u.length !== h.length && (s[d] = { type: "array", value: u });
    }
  }
  if (it(s)) return;
  let i = nt(s);
  r.set(i);
}
function ue(n, t, e, r) {
  for (e.setProp("parentid", r); n.has(e.id);)
    (t.push(`${e.id}: duplicate id in document`), (e.id = rt()));
  n.set(e.id, e);
  let o = e.children;
  if (o) for (let s of o) ue(n, t, s, e.id);
}
function zt(n, t, e) {
  for (let r of t.walk())
    (m(r.isMutable()),
      U(r) && Ut(n, r.id, new Set([r.id]), r, e),
      te(r) && Vt(n, r, r, e),
      K(r) && (Ht(n, r, e), $t(n, r, e)),
      Se(r) && jt(r, e));
}
function ar(n, t, e) {
  for (let r of t.walk()) (m(r.isMutable()), K(r) ? $t(n, r, e) : Se(r) && jt(r, e));
}
function Ut(n, t, e, r, o) {
  function s(a) {
    if (!B(a)) return !1;
    if (e.has(a)) return (o.push(`${t}: code component links itself via ${r.id}`), !0);
    let c = n.get(a);
    if (!c) return (o.push(`${r.id}: code component has bad link at ${a}`), !0);
    let h = !1;
    for (let u of c.walk())
      e.has(u.id)
        ? (o.push(`${t}: code component links itself via ${r.id} via ${a}`), (h = !0))
        : U(u) && Ut(n, t, new Set([...e, u.id]), u, o);
    return h;
  }
  let i = r.getRawControlProps(),
    d = Object.keys(i);
  for (let a of d) {
    let c = i[a];
    if (!ve(c)) continue;
    if (c.type === "slot" && x(c.value)) {
      let l = [];
      for (let y = 0; y < c.value.length; y++) {
        let p = c.value[y];
        if (!k(p)) continue;
        let w = p["reference"];
        B(w) && s(w) && l.push(y);
      }
      for (; l.length > 0;) c.value.splice(l.pop(), 1);
      continue;
    }
    if (c.type === "componentinstance" && B(c.value)) {
      if (!s(c.value)) continue;
      c.value = void 0;
      continue;
    }
    let h = c.value;
    if (!Array.isArray(h)) continue;
    let u = [];
    for (let l = 0, y = h.length; l < y; l++) {
      let p = h[l];
      ve(p) && p.type === "componentinstance" && B(p.value) && s(p.value) && u.push(l);
    }
    for (; u.length > 0;) h.splice(u.pop(), 1);
  }
}
function _e(n) {
  (n.setProp("originalid", null), n.setProp("replicaInfo", null));
}
function Vt(n, t, e, r) {
  for (let o of e.walk())
    if (o !== e && ot(o) && K(o)) {
      let s = Ht(n, o, r);
      if (!s) continue;
      if (t === s) {
        (r.push(`${t.id}: template component links itself via ${e.id}`), _e(o));
        continue;
      }
      Vt(n, t, s, r);
    }
}
function Ht(n, t, e) {
  let r = t.replicaInfo.master,
    o = n.get(r);
  return o
    ? te(o)
      ? (t.originalid !== r &&
          (e.push(`${t.id}: template originalid doesn't point to master id: ${t.originalid}`),
          t.setProp("originalid", r)),
        o)
      : (e.push(`${t.id}: template references a node that is not a master: ${r}`), _e(t), null)
    : (e.push(`${t.id}: template references a master that doesn't exist: ${r}`), _e(t), null);
}
function $t(n, t, e) {
  if (!t.replicaInfo) return;
  let r = t.replicaInfo.inheritsFrom;
  if (!r) return;
  let o = n.get(r);
  o
    ? !te(o) &&
      !K(o) &&
      (e.push(`${t.id}: template references an inherit that isn't a master or a replica: ${r}`),
      (t.replicaInfo.inheritsFrom = void 0))
    : (e.push(`${t.id}: template references an inherit that doesn't exist: ${r}`),
      (t.replicaInfo.inheritsFrom = void 0));
}
function jt(n, t) {
  n.originalid &&
    (n.setProp("originalid", null),
    t.push(`${n.id}: removing original id from orphan replica child`));
}
var pe = C("remote:verify");
function Wt(n, t, e, r) {
  let o = n.getPartialDocumentForPageIds(e),
    s = [],
    i = pe.isLoggingTraceMessages() ? [] : void 0,
    d = L(o, null, { extraChecksAndFixes: !0, errors: s, warnings: i });
  (S("parsingRootNode"), m(d, () => `error loading root node: ${o.id} ${JSON.stringify(s)}`));
  for (let c of d.children ?? []) c.children && c.children.length > 0 && M(c, s);
  (s.length > 0 &&
    pe.warn(
      "errors loading server tree: " +
        s.join(`
`)
    ),
    E(s),
    i &&
      i.length > 0 &&
      pe.trace(
        "warnings loading server tree: " +
          i.join(`
`)
      ));
  let a = I.createByAdoptingRoot(d, r);
  return (
    a.loadReplicasAndCodeComponents(a.root),
    S("parsingReplicasExpansion"),
    a.hasUncommittedChanges() && (a = a.commit(t)),
    a
  );
}
function bo(n, t) {
  let e = n.parseNextPage();
  if (!e) return !0;
  let r = [],
    o = L(e, n.root.id, { extraChecksAndFixes: !0, errors: r });
  return (
    m(o, () => `error loading page node: ${e.id} ${JSON.stringify(r)}`),
    M(o, r),
    r.length > 0 &&
      pe.warn(
        "warnings loading server tree: " +
          r.join(`
`)
      ),
    E(r),
    t.set(o.id, o),
    !1
  );
}
function wo(n, t, e) {
  return (
    n.makeLatest(),
    (n.editClosed = !1),
    (n.isViewOnly = !1),
    n.root.children.forEach((r, o) => {
      let s = e.get(r.id);
      s && (n.remove(s.id), n.insertNode(s, n.root.id, o));
    }),
    (n.inEditor = !1),
    n.loadReplicasAndCodeComponents(n.root),
    n.hasUncommittedChanges() && (n = n.commit(t)),
    (n.inEditor = !0),
    n
  );
}
var cr = C("DocumentLoader"),
  Me = C("remote:verify"),
  fe = class n {
    constructor(t, e, r) {
      this.componentLoader = t;
      this.parser = e;
      this.settings = r;
      ((this.canvasTreeVersion = this.parser.version),
        (this.chunkingHints = this.parser.getChunkingHints()));
    }
    componentLoader;
    parser;
    settings;
    canvasTreeVersion = 0;
    chunkingHints;
    static async createPartialParser(t, e, r) {
      if (typeof t == "string") {
        let o = new le(t);
        return new n(e, o, r);
      } else {
        let o = new ce(t);
        return new n(e, o, r);
      }
    }
    readFirstPage() {
      let t = !1,
        e = [];
      if (
        (this.settings.activeNodeId &&
          (e.push(...this.parser.getPagesContainingId(this.settings.activeNodeId)),
          (t = e.some((r) => ae(this.parser.getShallowPage(r))))),
        !t)
      ) {
        let r = this.parser.getShallowPages(),
          { maybeFirstPage: o } = ie(r, this.parser.getHomePageNodeID());
        e.push(o.id);
        let s = 0,
          i;
        for (let d of r) {
          if ((Z(d, !0) && s++, s > 1)) break;
          Ye(d, !0) && (i ??= d.id);
        }
        s === 1 && i && i !== o.id && e.push(i);
      }
      return (
        cr.debug("loadPartialDocument():", e),
        Wt(this.parser, this.componentLoader, e, this.settings.treeServices)
      );
    }
    getScopesToLoad() {
      return this.parser.getPagesToLoad();
    }
    getParsedPageById(t) {
      return this.parser.getParsedPageById(t);
    }
    buildPage(t) {
      if (!t) return;
      let e = [],
        r = Me.isLoggingTraceMessages() ? [] : void 0,
        o = L(t, this.parser.root.id, { extraChecksAndFixes: !0, errors: e, warnings: r });
      if (
        (o && M(o, e),
        e.length > 0 &&
          Me.warn(
            "errors loading server tree: " +
              e.join(`
`)
          ),
        E(e),
        r &&
          r.length > 0 &&
          Me.trace(
            "warnings loading server tree: " +
              r.join(`
`)
          ),
        !!o)
      )
        return o;
    }
  };
var Fe = C("app");
function Oo(n, t) {
  let e,
    r = new XMLHttpRequest();
  r.open("GET", n.toString(), !1);
  try {
    (r.send(), (e = JSON.parse(r.responseText)));
  } catch (o) {
    Fe.error(`Retrieving document \u201C${n}\u201D failed. (${o})`);
  }
  return ze(e, t);
}
function Kt(n) {
  $e.isTest ||
    n.forEach((t) => {
      Fe.warn("[repaired]", t);
    });
}
function ze(n, t) {
  let e = [];
  try {
    let r = Ot(n, t, e);
    return (Kt(e), r);
  } catch (r) {
    throw (Kt(e), Fe.warn("tree failed to verify:", r), r);
  }
}
var g = C("DocumentLoader"),
  Q = 10,
  q = 1e3;
function F(n) {
  return n < 1024 * 0.75
    ? `${Math.round(n)}b`
    : n < 1024 * 1024 * 0.75
      ? `${(n / 1024).toFixed(2)}kb`
      : `${(n / 1024 / 1024).toFixed(2)}Mb`;
}
function P(n) {
  return n < 200
    ? `${n.toFixed(1)}ms`
    : n < 20 * 1e3
      ? `${(n / 1e3).toFixed(3)}s`
      : `${Math.round(n / 1e3)}s`;
}
var me = class extends mt.default {
  constructor(e, r, o, s) {
    super();
    this.componentLoader = e;
    this.treeVersion = r;
    this.documentURL = o;
    this.settings = s;
    ((this.scheduler = new Tt(s.isUserIdleCallback)),
      g.debug("new:", this.treeVersion, this.documentURL));
  }
  componentLoader;
  treeVersion;
  documentURL;
  settings;
  scheduler;
  activelyLoadingScope = !1;
  retryCount = 0;
  scopesToLoad = new Set();
  prioritizedScopeIds = new Set();
  currentLoadingScope = void 0;
  partialParser;
  canvasTreeVersion = 0;
  documentSize = 0;
  loadedFirstScope = !1;
  loadingDuration = 0;
  parsingDuration = 0;
  debugPaused = !1;
  loadingScopesPaused = !1;
  loadAllDataPriority = 0;
  loadedAllData = !1;
  updatePauseResumeState = () => {
    if (!this.loadedFirstScope) {
      (this.scheduler.fast(), this.scheduler.resume());
      return;
    }
    let e = this.loadAllDataPriority > 0 || this.prioritizedScopeIds.size > 0,
      r = this.loadingScopesPaused || this.debugPaused;
    (e ? this.scheduler.fast() : this.scheduler.slow(),
      e || !r || this.scopesToLoad.size <= 0 ? this.scheduler.resume() : this.scheduler.pause());
  };
  pauseLoadingScopes() {
    this.loadingScopesPaused ||
      ((this.loadingScopesPaused = !0),
      g.debug("pauseLoadingScopes"),
      this.updatePauseResumeState());
  }
  resumeLoadingScopes() {
    this.loadingScopesPaused &&
      ((this.loadingScopesPaused = !1),
      g.debug("resumeLoadingScopes"),
      this.updatePauseResumeState());
  }
  prioritizeLoadingAllData(e) {
    let r = "preload" in e && e.preload;
    if (r) return () => {};
    let o = performance.now(),
      s = this.numberOfScopesToLoad();
    ((this.loadAllDataPriority = Math.max(1, this.loadAllDataPriority + 1)),
      g.debug("prioritizeLoadingScopes:", this.loadAllDataPriority),
      this.updatePauseResumeState());
    let i = r || ("doNotTrack" in e && e.doNotTrack),
      d = !1,
      a = i
        ? void 0
        : this.afterAllDataLoaded(() => {
            if (d) return;
            m("operationName" in e, "operationName is required");
            let u = performance.now() - o;
            ht("fulltree_force_load", {
              operationName: e.operationName,
              durationMs: Math.round(u),
              background: e.operationInBackground,
              shallowScopesCount: s,
            });
          }),
      c = this.afterAllDataLoaded(() => {
        if (d) return;
        m(!("preload" in e), "preload should never load all data");
        let h = {
          operationName: e.operationName,
          durationMs: Math.round(performance.now() - o),
          background: e.operationInBackground,
          shallowScopesCount: s,
        };
        g.reportError(new Error("Full tree loaded"), h, { operationName: e.operationName });
      });
    return () => {
      d || ((d = !0), a?.(), c(), this.stopPrioritizingLoadingAllData());
    };
  }
  stopPrioritizingLoadingAllData() {
    ((this.loadAllDataPriority -= 1),
      g.debug("stopPrioritizingLoadingScopes:", this.loadAllDataPriority),
      this.updatePauseResumeState());
  }
  debugPause() {
    this.debugPaused ||
      ((this.debugPaused = !0), g.debug("debugPause"), this.updatePauseResumeState());
  }
  debugResume() {
    this.debugPaused &&
      ((this.debugPaused = !1), g.debug("debugResume"), this.updatePauseResumeState());
  }
  isDebugPaused() {
    return this.debugPaused;
  }
  afterAllDataLoaded(e) {
    if (e) {
      let r = !1,
        o = () => {
          queueMicrotask(() => {
            r || e();
          });
        };
      return this.loadedAllData
        ? (o(),
          () => {
            r = !0;
          })
        : (this.once("loadedAllData", o),
          () => {
            ((r = !0), this.off("loadedAllData", o));
          });
    }
    return this.loadedAllData
      ? Promise.resolve()
      : new Promise((r) => {
          let o = () => {
            queueMicrotask(r);
          };
          this.once("loadedAllData", o);
        });
  }
  tree;
  async start() {
    return this.scheduler.run(async () => {
      (g.debug("start"), S("parsingInit"), this.updatePauseResumeState());
      let e = performance.now(),
        r = await this.loadData();
      ((this.loadingDuration = performance.now() - e), S("documentBytesReady"));
      let o = typeof r == "string" ? r.length : r.byteLength;
      if (
        (J({
          format: r instanceof Uint8Array ? "crdt" : "json",
          strategy: "full-load",
          sources: ["tree-download"],
          snapshotBytes: o,
          snapshotSource: "downloaded",
          cachedRows: 0,
          cachedRowBytes: 0,
          downloadedRows: 0,
          downloadedRowBytes: 0,
        }),
        await this.scheduler.throwIfErrored(),
        !this.settings.partialParsing || (typeof r == "string" && !de(r)))
      )
        return this.parseFullDocumentSync(r);
      let s = await this.loadDocumentVersion(r);
      (await this.scheduler.yield(),
        (this.tree = await this.loadFirstTree(s)),
        await this.loadAllScopesAsync());
    });
  }
  async loadAllScopesAsync() {
    ((this.loadedFirstScope = !0),
      this.updatePauseResumeState(),
      await this.scheduler.yield(),
      S("parsingResume"));
    let e;
    for (; (e = this.nextScopeIdToLoad()) !== void 0;)
      (await this.loadScopeAsync(e), this.updatePauseResumeState(), await this.scheduler.yield());
    (await this.emitWrapped(() => {
      (m(this.tree, "tree must have been set"),
        this.tree.setService("loader", void 0),
        (this.loadedAllData = !0),
        this.emit("loadedAllData"));
    }),
      g.debug(
        "done",
        F(this.documentSize),
        "loading:",
        P(this.loadingDuration),
        "parsing:",
        P(this.parsingDuration)
      ));
  }
  async loadData() {
    if (this.settings.loadedData) return this.settings.loadedData;
    g.debug("Document in cache is not up to date. Tree version:", this.treeVersion);
    let e = this.settings.initData,
      r = e?.version === this.treeVersion,
      o = e?.prefetchPromise;
    if ((e && (e.prefetchPromise = void 0), r && o)) {
      g.debug("loadData: prefetch");
      let a = await o;
      if (
        (o
          .then((c) => c.duration)
          .then((c) => {
            S("dataLoad", c);
          })
          .catch(() => {}),
        await this.scheduler.resumeOrThrow(),
        a.buffer)
      ) {
        g.debug("loadData: prefetch bytes parser");
        let c = await a.buffer;
        return (
          await this.scheduler.resumeOrThrow(),
          a.status < 200 || a.status >= 300
            ? this.handleErrorAndRetry(a.status, "Error loading project data")
            : c
        );
      }
      if (a.text) {
        let c = await a.text;
        return (
          await this.scheduler.resumeOrThrow(),
          a.status < 200 || a.status >= 300 ? this.handleErrorAndRetry(a.status, c) : c
        );
      }
    }
    g.debug("loadData: fetch");
    let s;
    this.settings.refreshAccessToken &&
      ((s = await this.settings.refreshAccessToken({})), await this.scheduler.resumeOrThrow());
    let i = await fetch(this.documentURL, s);
    await this.scheduler.resumeOrThrow();
    function d(a) {
      if (!a.body) return !1;
      let c = new URLSearchParams(window.location.search).has("bytes"),
        h = document.cookie.includes("bytes-parser=true"),
        u = parseInt(a.headers.get("Uncompressed-Content-Length") ?? "0", 10) > 2e8;
      return (c && (document.cookie = "bytes-parser=true; path=/;"), c || h || u);
    }
    if ((S("dataLoad"), i.status < 200 || i.status >= 300)) {
      let a = await i.text();
      return this.handleErrorAndRetry(i.status, a);
    }
    if (d(i)) {
      g.debug("loadData: using streaming parser");
      let a = await i.arrayBuffer();
      return new Uint8Array(a);
    } else {
      g.debug("loadData: using text parser");
      let a = await i.text();
      return (await this.scheduler.resumeOrThrow(), a);
    }
  }
  async handleErrorAndRetry(e, r) {
    let o = !1;
    try {
      o = JSON.parse(r).retry;
    } catch {}
    if (o && this.retryCount < Q)
      return (
        g.debug("onErrorStatusLoaded, retry:", this.retryCount),
        await this.scheduler.sleep(this.retryCount * q + Math.random() * q),
        (this.retryCount += 1),
        this.loadData()
      );
    throw Error(o ? "Too many retries" : `Fetch Error: ${e} - ${r}`);
  }
  parseFullDocumentSync(e) {
    if (typeof e != "string")
      throw new Error("Full document sync parsing requires string data, not ReadableStream");
    let r = performance.now();
    this.documentSize = e.length;
    let o = JSON.parse(e);
    if (!O(o.version)) throw Error("cannot read document version");
    if (
      ((this.canvasTreeVersion = o.version),
      g.debug(
        "parseFullDocumentSync",
        this.canvasTreeVersion,
        F(this.documentSize),
        P(this.loadingDuration)
      ),
      this.emit("loadedDocumentVersion", o.version),
      this.scheduler.isDone())
    )
      return;
    let s = ze(o, this.componentLoader);
    (this.emit("loadedFirstData", s),
      !this.scheduler.isDone() &&
        (this.emit("loadedAllData"),
        (this.parsingDuration += performance.now() - r),
        S("parsingFirstPage"),
        g.debug(
          "done",
          F(this.documentSize),
          "loading:",
          P(this.loadingDuration),
          "parsing:",
          P(this.parsingDuration)
        )));
  }
  hasLoadedScope(e) {
    if (this.removedByDiff.has(e)) {
      let s = this.tree?.latestTree().get(e);
      return oe(s) && s.isLoaded();
    }
    let r = this.scopesToLoad.has(e),
      o = this.currentLoadingScope?.id === e;
    return !r && !o;
  }
  numberOfScopesToLoad() {
    return this.scopesToLoad.size + (this.currentLoadingScope ? 1 : 0);
  }
  prioritizeLoadingScope(e, r) {
    let o, s;
    if (typeof r == "function") this.addScopeLoadCallback(e, r);
    else if (r && "onLoaded" in r) (this.addScopeLoadCallback(e, r.onLoaded), (s = r));
    else {
      let i = new ft();
      ((o = i), this.addScopeLoadCallback(e, i.resolve), (s = r));
    }
    if (!s?.preload)
      return (
        this.scopesToLoad.has(e) &&
          (this.prioritizedScopeIds.add(e),
          this.updatePauseResumeState(),
          this.addScopeLoadCallback(e, this.updatePauseResumeState)),
        o
      );
  }
  nextScopeIdToLoad() {
    for (let o of this.prioritizedScopeIds)
      if ((this.prioritizedScopeIds.delete(o), !!this.scopesToLoad.has(o)))
        return (this.scopesToLoad.delete(o), this.scheduler.fast(), o);
    let e = this.loadAllDataPriority > 0;
    this.settings.loadInBackground && !e ? this.scheduler.slow() : this.scheduler.fast();
    let r = ct(this.scopesToLoad);
    if (r !== void 0) return (this.scopesToLoad.delete(r), r);
  }
  async loadDocumentVersion(e) {
    let r = performance.now(),
      o = await fe.createPartialParser(e, this.componentLoader, this.settings);
    return (
      typeof e == "string" ? (this.documentSize = e.length) : (this.documentSize = 0),
      (this.canvasTreeVersion = o.canvasTreeVersion),
      (this.parsingDuration += performance.now() - r),
      g.debug(
        "loadDocumentVersion",
        this.canvasTreeVersion,
        typeof e == "string" ? F(this.documentSize) : "stream",
        P(this.loadingDuration)
      ),
      await this.emitWrapped(() => {
        if (this.scheduler.isDone()) return;
        let s = performance.now();
        (this.emit("loadedDocumentVersion", this.canvasTreeVersion),
          (this.parsingDuration += performance.now() - s));
      }),
      (this.partialParser = o),
      o
    );
  }
  async loadFirstTree(e) {
    let r = performance.now(),
      o = e.readFirstPage();
    this.scopesToLoad = e.getScopesToLoad();
    for (let s of this.scopesToLoad) {
      let i = o.get(s);
      i && (i.treeState.isShallowLoad = !0);
    }
    return (
      (this.parsingDuration += performance.now() - r),
      g.debug("loadFirstTree", P(this.parsingDuration)),
      await this.emitWrapped(() => {
        if (this.scheduler.isDone()) return;
        let s = performance.now();
        (o.setService("loader", this),
          (o.chunkingHints = e.chunkingHints),
          this.emit("loadedFirstData", o),
          S("parsingFirstPage"),
          (this.parsingDuration += performance.now() - s));
      }),
      o
    );
  }
  async loadScopeAsync(e) {
    let r = performance.now();
    (m(!this.currentLoadingScope, "already have a currently loading scope"),
      (this.activelyLoadingScope = !0));
    let o = (this.currentLoadingScope = this.createLoadingScope(e));
    await this.emitWrapped(() => {
      if (
        ((this.activelyLoadingScope = !1),
        (this.currentLoadingScope = void 0),
        this.scheduler.isDone())
      )
        return;
      let s = performance.now(),
        i = o.force(),
        d = i.take();
      if (!d) return;
      this.emit("loadedScope", d);
      let a = performance.now();
      ((this.parsingDuration += i.duration + a - s),
        this.signalScopeLoadCallbacks(d.id),
        g.debug(
          "loadScopeAsync:",
          e,
          P(i.duration),
          "scheduler priority:",
          this.scheduler.currentPriority()
        ),
        Te("loadScopeAsync", r, a, "vekter"));
    });
  }
  createLoadingScope(e) {
    return (
      m(this.partialParser, "loadScope before the parser is available"),
      new Ue(e, this.partialParser)
    );
  }
  reloadScope(e) {
    return (this.scopesToLoad.add(e), this.loadScope(e));
  }
  invalidateScopeForReload(e) {}
  loadScope(e) {
    let r = performance.now();
    if (this.currentLoadingScope?.id === e) {
      let i = this.currentLoadingScope.force();
      return ((this.parsingDuration += i.duration), (this.currentLoadingScope = void 0), i.take());
    }
    if ((this.prioritizedScopeIds.delete(e), !this.scopesToLoad.has(e))) return;
    this.scopesToLoad.delete(e);
    let o = this.createLoadingScope(e).force(),
      s = performance.now();
    return (
      (this.parsingDuration += o.duration + s - r),
      g.debug("loadScope:", e, P(o.duration)),
      this.signalScopeLoadCallbacks(e),
      Te("loadScope", r, s, "vekter"),
      o.take()
    );
  }
  loadCallbacksPerScope = new Map();
  addScopeLoadCallback(e, r) {
    if (!r) return;
    if (this.hasLoadedScope(e)) {
      setTimeout(r);
      return;
    }
    let o = this.loadCallbacksPerScope.get(e) ?? [];
    (o.push(r), this.loadCallbacksPerScope.set(e, o));
  }
  signalScopeLoadCallbacks(e) {
    setTimeout(() => {
      let r = this.loadCallbacksPerScope.get(e);
      if (r) {
        for (let o of r) o();
        this.loadCallbacksPerScope.delete(e);
      }
    });
  }
  async emitWrapped(e) {
    (await this.scheduler.resumeOrThrow(),
      this.settings.asyncEventWrapper ? await this.settings.asyncEventWrapper(e) : e());
  }
  async nodeIdsToLoad() {
    let e = performance.now(),
      r = new Set();
    if (!this.partialParser) return r;
    for (let o of this.scopesToLoad) {
      let s = ne({ batch: !0, continueAfter: "paint" });
      s && (await s);
      let i = this.partialParser.getParsedPageById(o);
      Yt(r, i);
    }
    for (let o of this.addedByDiff) r.add(o);
    for (let o of this.removedByDiff) r.delete(o);
    return (g.debug("nodeIdsToLoad", r.size, P(performance.now() - e)), r);
  }
  addedByDiff = new Set();
  removedByDiff = new Set();
  addNodeChanges(e) {
    for (let r of e) {
      let o = r.id;
      r.added
        ? (this.addedByDiff.add(o), this.removedByDiff.delete(o))
        : r.removed && (this.addedByDiff.delete(o), this.removedByDiff.add(o));
    }
  }
};
function Yt(n, t) {
  if (t && (n.add(t.id), !!t.children)) for (let e of t.children) Yt(n, e);
}
var X = class {
    constructor(t, e) {
      this.node = t;
      this.duration = e;
    }
    node;
    duration;
    take() {
      let t = this.node;
      return ((this.node = void 0), t);
    }
  },
  Ue = class {
    constructor(t, e) {
      this.id = t;
      this.parser = e;
    }
    id;
    parser;
    data = void 0;
    loadedScope = void 0;
    force() {
      if (this.loadedScope) return this.loadedScope;
      let t = performance.now();
      this.data || (this.data = this.parser.getParsedPageById(this.id));
      let e = this.parser.buildPage(this.data);
      return (
        e && (e.treeState.isShallowLoad = !1),
        (this.loadedScope = new X(e, performance.now() - t)),
        this.loadedScope
      );
    }
  };
function Jt(n, t) {
  if (
    !n.getHierarchy().inTree(t) ||
    !n.isMaterializableNode(t) ||
    n.getObjectKey(t, "__class") !== "LocalModuleNode"
  )
    return;
  let r = n.getObjectKey(t, "save");
  if (
    !(!r || typeof r.moduleId != "string" || typeof r.saveId != "string") &&
    !(!r.moduleId || !r.saveId)
  )
    return { localId: t, moduleId: r.moduleId, saveId: r.saveId };
}
var Ve = class {
    constructor(t, e, r) {
      this.id = t;
      this.store = e;
      this.trackSerializedCache = r;
    }
    id;
    store;
    trackSerializedCache;
    loadedScope;
    loadScopeDataFromStore() {
      let t = this.store.getObject(this.id);
      if (!t) {
        v.debug("No object with id " + this.id + " in the store");
        return;
      }
      return t;
    }
    createNodeFromData(t) {
      let e = this.buildPage(t);
      if (e)
        return (
          (e.treeState.isShallowLoad = !1),
          e.treeState.setSerializedCache(e, t),
          this.trackSerializedCache(e),
          e
        );
    }
    force() {
      if (this.loadedScope) return this.loadedScope;
      let t = performance.now(),
        e = this.loadScopeDataFromStore(),
        r = this.createNodeFromData(e),
        o = performance.now() - t;
      return ((this.loadedScope = new X(r, o)), this.loadedScope);
    }
    buildPage(t) {
      if (!t) return;
      let e = [],
        r = v.isLoggingTraceMessages() ? [] : void 0,
        o = L(t, void 0, { extraChecksAndFixes: !0, errors: e, warnings: r });
      if (
        (o && M(o, e),
        e.length > 0 &&
          v.warn(
            "errors loading server tree: " +
              e.join(`
`)
          ),
        E(e),
        r &&
          r.length > 0 &&
          v.trace(
            "warnings loading server tree: " +
              r.join(`
`)
          ),
        !!o)
      )
        return o;
    }
  },
  v = C("CrdtDocumentLoader"),
  Gt = class {
    constructor(t, e) {
      this.mainStore = t;
      this.branches = e;
    }
    mainStore;
    branches;
    get store() {
      return this.branches?.activeStore ?? this.mainStore;
    }
    loadSnapshot(t) {
      ((this.branches?.getStore(f) ?? this.mainStore).fromBuffer(t), this.branches?.reset());
    }
    reset() {
      ((this.branches?.getStore(f) ?? this.mainStore).reset(), this.branches?.reset());
    }
    install() {}
  },
  hr = 2,
  qt = class extends me {
    constructor(e, r, o, s, i, d) {
      super(o, s, i, d);
      this.storeTarget = e;
      this.projectId = r;
    }
    storeTarget;
    projectId;
    parsedIds = new Set();
    serializedScopeNodes = new Set();
    serializedCacheClearScheduled = !1;
    storeTargetInstalled = !1;
    get store() {
      return this.storeTarget.store;
    }
    get branches() {
      return this.storeTarget.branches;
    }
    switchToInitialBranch() {
      if (!this.branches) return;
      let e = this.settings.activeBranchId;
      !e || e === f || this.branches.switchActiveBranch(this.branches.findFirstNonDeletedBranch(e));
    }
    loadFirstCrdtTreeFromStore(e) {
      if (je.isOn("canvasTreeCrdtDriver")) return this.loadStoreBackedTree(e.rootId);
      let r = [],
        o = [],
        i = this.store.getObjectWithShallowChildren(e.rootId, 1);
      m(i, "Root object not found in store");
      let { pagesToLoad: d, firstFoundPages: a } = this.findFirstPagesToLoad(i, e.rootId),
        c = L(i, null, { extraChecksAndFixes: !0, errors: r, warnings: o });
      m(c, "Unable to load document");
      for (let l of c.children)
        ((l.treeState.isShallowLoad = !0), V.includes(l.id) && d.push(l.id));
      for (let l of d) {
        if (!l) continue;
        let y = this.store.getObject(l);
        if (!y) {
          v.debug("No value for " + l);
          continue;
        }
        let p = L(y);
        (m(p, "Scope node instance could not be created"),
          (p.treeState.isShallowLoad = !1),
          p.treeState.setSerializedCache(p, y),
          this.trackSerializedScopeCache(p));
        let b = c.children.findIndex((N) => N.id === l);
        (b >= 0 && c.children.splice(b, 1, p), this.parsedIds.add(l));
        let w = p;
        l === a?.maybeFirstPage.id &&
          a.firstDesignPage &&
          Ct(w, a.firstDesignPage) !== w &&
          d.push(a.firstDesignPage.id);
      }
      kt(c, r);
      for (let l of c.children) this.parsedIds.has(l.id) || this.scopesToLoad.add(l.id);
      if (r.length > 0 || o.length > 0)
        for (let l of c.children) l.treeState.serialized = { hadError: !0 };
      let h = I.createByAdoptingRoot(c, this.settings.treeServices);
      (h.verify(),
        (h = re.treeDidLoad(h, this.componentLoader, []).didNonLinearMove(this.componentLoader)));
      let u = [];
      return (
        G(h, u) &&
          (u.forEach((l) => {
            (r.push(`${l.id}: code component links itself via ${l.stack}`), he(h, l.id, l.stack));
          }),
          (h = h.commit(this.componentLoader))),
        E(r),
        (h.chunkingHints = this.computeChunkingHints()),
        h.setService("loader", this),
        h
      );
    }
    findFirstPagesToLoad(e, r) {
      let s = [],
        i,
        d = this.settings.activeNodeId,
        a =
          d && this.store.getHierarchy().inTree(d)
            ? this.store.getObjectWithShallowChildren(d, 1)
            : void 0;
      for (; a && a.parentid !== r;) {
        if (!a.parentid) throw Error("active node has no parent");
        a = this.store.getObjectWithShallowChildren(a.parentid, 1);
      }
      return (
        ae(a)
          ? s.push(a.id)
          : ((i = ie(e.children ?? [], e?.homePageNodeId)), s.push(i.maybeFirstPage.id)),
        { pagesToLoad: s, firstFoundPages: i }
      );
    }
    loadStoreBackedTree(e) {
      m(this.store.hasDefinedObjectKey(e, "__class"), "Root object not found in store");
      let r = I.createFromStore(this.store, this.settings.treeServices),
        o = [];
      (Ft(r, o), o.length > 0 && (r = r.commit(this.componentLoader)));
      for (let s of this.store.getChildrenIds(e)) this.parsedIds.add(s);
      return (
        E(o),
        (r.chunkingHints = this.computeChunkingHints()),
        r.setService("loader", this),
        r
      );
    }
    computeChunkingHints() {
      if (this.documentSize < 0)
        return (
          v.warn("document size not set, skipping chunking hints:", this.documentSize),
          new Set()
        );
      let e = new Set();
      if (this.documentSize < 2e8) return e;
      let r = this.store.getHierarchy(),
        o = r.getRootId();
      if (!o) return e;
      let s = r.sizeWithoutReplicas(),
        i = this.documentSize / s,
        d = r.getChildrenIds(o);
      for (let a of d) {
        if (a === at) {
          e.add(a);
          continue;
        }
        r.getSubtreeCount(a) * i * hr > 2e8 && e.add(a);
      }
      return e;
    }
    async loadFirstCrdtTree(e) {
      await this.emitLocalModuleReferencesAndYield();
      let r = this.loadFirstCrdtTreeFromStore(e);
      return (
        await this.emitWrapped(() => {
          if (this.scheduler.isDone()) return;
          let o = performance.now();
          (this.storeTarget.install(),
            (this.storeTargetInstalled = !0),
            this.projectId && this.branches && At(this.projectId, this.branches.activeBranchId),
            this.emit("loadedFirstData", r),
            S("parsingFirstPage"),
            (this.parsingDuration += performance.now() - o));
        }),
        r
      );
    }
    async emitLocalModuleReferencesAndYield() {
      if (this.listenerCount("loadedLocalModuleReferences") === 0) return;
      let e = ur(this.store);
      e.length !== 0 &&
        (this.emit("loadedLocalModuleReferences", e),
        await this.scheduler.resumeOrThrow(),
        await ne({
          continueAfter: "yield",
          priority: "user-blocking",
          signal: this.scheduler.signal,
        }),
        await this.scheduler.resumeOrThrow());
    }
    async createTreeFromBuffer(e) {
      (m(e, "createTreeFromBuffer requires document bytes"), (this.documentSize = e.byteLength));
      let r = Ie.loadVersionFromBuffer(e);
      if ((this.emit("loadedFormatVersion", r), this.scheduler.isCancelled())) {
        this.storeTarget.reset();
        return;
      }
      try {
        (this.storeTarget.loadSnapshot(e), S("buildStore"), this.switchToInitialBranch());
        let o = this.store.getObject("meta");
        if (!o) throw new Error("Meta field not found");
        if (!O(o.version)) throw Error("cannot read document version");
        if (
          ((this.canvasTreeVersion = o.version),
          v.debug(
            "createTree",
            this.canvasTreeVersion,
            F(this.documentSize),
            P(this.loadingDuration)
          ),
          this.emit("loadedDocumentVersion", o.version),
          this.scheduler.isCancelled())
        ) {
          this.storeTarget.reset();
          return;
        }
        ((this.tree = await this.loadFirstCrdtTree(o)),
          this.settings.localCache?.storeSnapshot(e, this.treeVersion, {
            syncStrategy: "full-load",
          }),
          (e = void 0),
          await this.loadAllScopesAsync());
      } catch (o) {
        if (this.scheduler.isCancelled()) {
          this.storeTargetInstalled || this.storeTarget.reset();
          return;
        }
        throw (this.storeTarget.reset(), o);
      }
    }
    async createTreeFromCachedState(e, r = 0) {
      this.documentSize = e.snapshot.byteLength;
      let o = Ie.loadVersionFromBuffer(e.snapshot);
      if (o < Le)
        return (
          v.reportError(
            "cached binary format is behind current version, falling back to full document load",
            {
              version: this.treeVersion,
              cachedBinaryVersion: o,
              currentBinaryVersion: Le,
              documentSize: this.documentSize,
            }
          ),
          this.settings.localCache?.abortAndClearCache(),
          this.storeTarget.reset(),
          !1
        );
      if ((this.emit("loadedFormatVersion", o), this.scheduler.isCancelled()))
        return (this.storeTarget.reset(), !0);
      try {
        (this.storeTarget.loadSnapshot(e.snapshot),
          S("buildStore"),
          (e.binaryRows.length > 0 || e.rows.length > 0) &&
            (this.addCachedRowsToStores(e.binaryRows, e.rows), S("addedRows")));
        let s = e;
        if (((s.snapshot = void 0), (s.binaryRows = void 0), r)) {
          let d = this.store.getHierarchy().computeTreeHash();
          if (r !== d)
            return (
              v.reportCriticalError("hierarchy hash mismatch, falling back to full document load", {
                version: this.treeVersion,
                hierarchyHash: r,
                computedHierarchyHash: d,
                documentSize: this.documentSize,
              }),
              this.settings.localCache?.abortAndClearCache(),
              this.storeTarget.reset(),
              !1
            );
        }
        this.switchToInitialBranch();
        let i = this.store.getObject("meta");
        if (!i) throw new Error("Meta field not found");
        if (!O(i.version)) throw Error("cannot read document version");
        return (
          (this.canvasTreeVersion = i.version),
          v.debug(
            "createTreeFromCachedState",
            this.canvasTreeVersion,
            F(this.documentSize),
            P(this.loadingDuration)
          ),
          this.emit("loadedDocumentVersion", i.version),
          this.scheduler.isCancelled()
            ? (this.storeTarget.reset(), !0)
            : ((this.tree = await this.loadFirstCrdtTree(i)), await this.loadAllScopesAsync(), !0)
        );
      } catch (s) {
        if (this.scheduler.isCancelled())
          return (this.storeTargetInstalled || this.storeTarget.reset(), !0);
        throw (this.storeTarget.reset(), s);
      }
    }
    addCachedRowsToStores(e, r) {
      this.branches && m(this.store === this.branches.getStore(f), "main store mismatch");
      let o = [],
        s = new Map();
      for (let u of e) {
        let l = new yt(u.data);
        if (l.length === 0) continue;
        let y = !1;
        for (let w = 0; w < l.length; w++) {
          let N = l.branchIds[w];
          if (N !== null && N !== f) {
            y = !0;
            break;
          }
        }
        if (!y) {
          o.push({ rows: l });
          continue;
        }
        let p = Map.groupBy(l.indices(), (w) => l.branchIds[w] ?? f),
          b = p.get(f);
        (b && o.push({ rows: l, indices: b }), p.delete(f));
        for (let [w, N] of p) {
          let z = s.get(w);
          (z || ((z = []), s.set(w, z)), z.push({ rows: l, indices: N }));
        }
      }
      o.length > 0 && this.store.addBinaryRowBatches(o);
      let i;
      if (r.length > 0) {
        function* u(y) {
          for (let p of y) for (let b of p.rows) yield b;
        }
        i = Lt(u(r));
        let l = i.get(f);
        (l && this.store.addSerializableRows(l), i.delete(f));
      }
      let d = new Set(s.keys());
      if (i) for (let u of i.keys()) d.add(u);
      if (d.size === 0) return;
      let a = this.branches;
      m(a, "branch registry is required to load cached branch rows");
      for (let u of d) a.isBranchPruned(u) && d.delete(u);
      let c = a.getStore(f),
        h = [...d].sort((u, l) => a.getBranchPath(u).length - a.getBranchPath(l).length);
      for (let u of h) {
        let l = a.peekStore(u),
          y = s.get(u),
          p = i?.get(u);
        if (l) (y && l.addBinaryRowBatches(y), p && l.addSerializableRows(p));
        else {
          a.getBranchPath(u);
          let b = c.table.getOrCreateBranch(u);
          (y && b.appendBinaryRowBatches(y), p && b.appendSerializableRows(p));
        }
      }
    }
    async start() {
      await this.scheduler.run(async () => {
        (v.debug("start"), S("parsingInit"), this.updatePauseResumeState());
        let e = [],
          r = performance.now(),
          o = this.settings.localCache;
        if (o && !o.aborted)
          try {
            let d = !!this.settings.initData?.prefetchSyncPromise;
            e.push(d ? "prefetch-sync" : "sync");
            let a = this.settings.initData?.prefetchSyncPromise ?? this.fetchTreeSync();
            (this.settings.initData && delete this.settings.initData.prefetchSyncPromise,
              a
                .then((h) => h.duration)
                .then((h) => S("dataLoad", h))
                .catch(() => {}));
            let c = await o.syncCrdtData(a);
            if (((a = void 0), c && c.version >= this.treeVersion)) {
              if (
                ((this.loadingDuration = performance.now() - r),
                S("documentBytesReady"),
                J({
                  format: "crdt",
                  strategy: c.syncStrategy,
                  sources: e,
                  snapshotBytes: c.snapshot.byteLength,
                  snapshotSource: c.snapshotSource,
                  cacheBackend: c.cacheBackend,
                  cachedRows: c.cachedRows,
                  cachedRowBytes: c.cachedRowBytes,
                  downloadedRows: c.downloadedRows,
                  downloadedRowBytes: c.downloadedRowBytes,
                }),
                await this.scheduler.yield(),
                await this.createTreeFromCachedState(c, c.hierarchyHash))
              )
                return;
              v.warn("local cache failed to create tree, falling back to full document load");
            } else
              c
                ? v.warn(
                    "local cache behind websocket init tree version, falling back to full document load"
                  )
                : v.warn("local cache failed, falling back to full document load");
          } catch (d) {
            if (this.storeTargetInstalled) throw (o.abortAndClearCache(), d);
            v.warn("tree/sync failed, falling back to full document load:", d);
          }
        let s = await this.loadCrdtData(e);
        ((this.loadingDuration = performance.now() - r),
          S("documentBytesReady"),
          J({
            format: "crdt",
            strategy: "full-load",
            sources: e,
            snapshotBytes: s.byteLength,
            snapshotSource: "downloaded",
            cachedRows: 0,
            cachedRowBytes: 0,
            downloadedRows: 0,
            downloadedRowBytes: 0,
          }),
          await this.scheduler.yield());
        let i = this.createTreeFromBuffer(s);
        ((s = void 0), await i);
      });
    }
    startFromStore() {
      let e = this.store.getObject("meta");
      if (!e) throw Error("Meta field not found");
      return (
        (this.storeTargetInstalled = !0),
        (this.tree = this.loadFirstCrdtTreeFromStore(e)),
        this.pauseLoadingScopes(),
        this.scheduler
          .run(async () => {
            await this.loadAllScopesAsync();
          })
          .catch((r) => {
            this.scheduler.isCancelled() || this.emit("error", r);
          }),
        this.tree
      );
    }
    async fetchTreeSync() {
      let e = this.settings.localCache;
      m(e, "fetchTreeSync requires localCache");
      let r = e.getCachedTreeVersion(),
        o = this.settings.initData?.syncURL;
      m(o, "Expected syncURL in tree init data");
      let s = new URL(o);
      s.searchParams.set("version", r.toString());
      let i = e.getCachedSnapshotSize();
      r > 0 && i !== void 0 && s.searchParams.set("snapshotSize", i.toString());
      let d = performance.now();
      Pe && !Pe.isComplete() && (d = gt);
      let a;
      this.settings.refreshAccessToken && (a = await this.settings.refreshAccessToken({}));
      let c = await fetch(s, a),
        h = "Sync-Strategy";
      return {
        status: c.status,
        headers: c.headers,
        duration: Promise.resolve(performance.now() - d),
        updates: c.headers.get(h) === "incremental" ? c.json() : void 0,
        snapshot: c.headers.get(h) === "snapshot" ? Re(c) : void 0,
      };
    }
    async loadCrdtData(e = []) {
      if (this.settings.loadedData && this.settings.loadedData instanceof Uint8Array)
        return (v.debug("loadData: loadedData"), e.push("loaded-data"), this.settings.loadedData);
      let r = this.settings.initData;
      if ((v.debug("loadData: prefetch"), r?.prefetchPromise)) {
        let s = r.prefetchPromise;
        if ((delete r.prefetchPromise, r.version === this.treeVersion)) {
          e.push("prefetch-tree");
          let i = await s;
          if (
            (i.duration.then((d) => S("dataLoad", d)).catch(() => {}),
            i.status < 200 || i.status >= 300)
          )
            throw new Error(`Failed to fetch project data. Status code: ${i.status}`);
          if (i.buffer) {
            v.debug("loadData: prefetch bytes parser");
            let d = await i.buffer;
            return (await this.scheduler.yield(), d);
          }
        }
      }
      if (r?.prefetchSyncPromise) {
        let s = r.prefetchSyncPromise;
        delete r.prefetchSyncPromise;
        let i = await s;
        if (Number(i.headers.get("Tree-Version")) === this.treeVersion) {
          if (
            (i.duration.then((a) => S("dataLoad", a)).catch(() => {}),
            i.status < 200 || i.status >= 300)
          )
            throw new Error(`Failed to fetch project data. Status code: ${i.status}`);
          if (i.snapshot) {
            (e.push("prefetch-sync"), v.debug("loadData: prefetch sync snapshot"));
            let a = await i.snapshot;
            return (await this.scheduler.yield(), a);
          }
        }
      }
      (e.push("tree-download"), v.debug("loadData: fetch"));
      let o;
      this.settings.refreshAccessToken &&
        ((o = await this.settings.refreshAccessToken({})), await this.scheduler.yield());
      for (let s = 0; s < Q; ++s)
        try {
          return await this.downloadTreeData(o);
        } catch (i) {
          if (!(i instanceof Ne) || !i.isTemporary || s === Q - 1) throw i;
          (v.debug("temporary error loading document, retry:", s),
            await this.scheduler.sleep(s * q + Math.random() * q));
        }
      throw Error(`Failed to fetch project data after attempting ${Q} times`);
    }
    async downloadTreeData(e) {
      let { signal: r } = this.scheduler,
        o;
      try {
        o = await fetch(this.documentURL, { ...e, signal: r });
      } catch (i) {
        throw r.aborted ? r.reason : wt(i);
      }
      if (o.status < 200 || o.status >= 300)
        throw new Ne({
          isTemporary: !0,
          message: `Failed to download document (status ${o.status})`,
          status: o.status,
          skipSentry: !0,
        });
      await this.scheduler.yield();
      let s = await Re(o);
      return (await this.scheduler.yield(), s);
    }
    addNodeChanges(e) {
      super.addNodeChanges(e);
      for (let r of e) r.removed && this.parsedIds.delete(r.id);
    }
    invalidateScopeForReload(e) {
      (this.parsedIds.delete(e), this.scopesToLoad.add(e));
      let r = this.tree?.get(e);
      r && r.treeState.clearSerializedCache();
    }
    createLoadingScope(e) {
      return new Ve(e, this.store, (r) => this.trackSerializedScopeCache(r));
    }
    trackSerializedScopeCache(e) {
      if ((this.serializedScopeNodes.add(e), this.serializedCacheClearScheduled)) return;
      ((this.serializedCacheClearScheduled = !0),
        (this.settings.isUserIdleCallback ?? ((o) => setTimeout(o, 0)))(() =>
          this.clearSerializedScopeCaches()
        ));
    }
    clearSerializedScopeCaches() {
      for (let e of this.serializedScopeNodes) e.treeState.clearSerializedCache();
      (this.serializedScopeNodes.clear(), (this.serializedCacheClearScheduled = !1));
    }
  };
function ur(n) {
  if (!n.getHierarchy().inTree(Y)) return [];
  if (!n.isMaterializableNode(Y)) return [];
  if (n.getObjectKey(Y, "__class") !== "LocalModulesListNode") return [];
  let t = [];
  for (let e of n.getChildrenIds(Y)) {
    let r = Jt(n, e);
    r && t.push({ moduleId: r.moduleId, saveId: r.saveId });
  }
  return t;
}
export {
  Cr as a,
  At as b,
  Nt as c,
  Lt as d,
  rr as e,
  Nr as f,
  le as g,
  Ot as h,
  Wt as i,
  bo as j,
  wo as k,
  Oo as l,
  ze as m,
  me as n,
  Jt as o,
  Gt as p,
  qt as q,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-5OWTKFAP.mjs.map
