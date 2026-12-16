import { y as ve, z as be } from "./chunk-JIGM6LMR.mjs";
import { c as Ce } from "./chunk-D3BIVQHH.mjs";
import { x as Ee } from "./chunk-RIE4K4FB.mjs";
import { J as le, Oc as fe, Yc as F, pb as pe, xc as me, xd as ge } from "./chunk-Y7MPCX2M.mjs";
import { G as de } from "./chunk-JVAB556L.mjs";
import { O as ue } from "./chunk-QZ6ZRXV5.mjs";
import { c as D } from "./chunk-4COKSSTX.mjs";
import { f as Se, j as xe } from "./chunk-EZNSZFKE.mjs";
import { a as O, b as g } from "./chunk-U5KF45EG.mjs";
import { _a as ce } from "./chunk-5MRYMCD7.mjs";
import { Dl as h, Nl as I, Sl as ie, Yd as ee, Zl as ae, me as te } from "./chunk-E57GDMVZ.mjs";
import { Jk as se, hk as oe, vb as N } from "./chunk-URVEOWDR.mjs";
import { G as ne } from "./chunk-XNBMGWO2.mjs";
import { a as M } from "./chunk-B6DPCWXW.mjs";
import { i as ye } from "./chunk-GL2E7SLO.mjs";
import { a as b } from "./chunk-5THC5LPC.mjs";
import { a as L, b as x } from "./chunk-PMESDX5V.mjs";
import { a as he } from "./chunk-QOV6HQQT.mjs";
import { a as J } from "./chunk-2SJNZB5P.mjs";
import { b as R, j as S } from "./chunk-G2VRQIW6.mjs";
import { a as re } from "./chunk-MSHSIAEI.mjs";
import { r as q } from "./chunk-7TIAP3O4.mjs";
import { b as X, j as H } from "./chunk-ZXPZRVKN.mjs";
import { b as G, g as Z } from "./chunk-ARJ7WQTJ.mjs";
import { b as p } from "./chunk-4JY5UMT2.mjs";
function E(n) {
  let e = 0,
    t = !1,
    r = (o) => {
      let i = o;
      return (n && (i -= 1), Math.max(0, i));
    },
    s = () => e + (t ? 1 : 0);
  return {
    addText(o) {
      if (!o) return r(s());
      for (let i = 0; i < o.length; i++)
        o[i] ===
        `
`
          ? (e++, (t = !1))
          : (t = !0);
      return r(s());
    },
    finish() {
      return (t && (e++, (t = !1)), r(e));
    },
  };
}
var _ = "text/csv;charset=utf-8",
  Ke = "X-Next-Cursor",
  We = 1e4,
  T = 4,
  Ye = 500,
  A = class extends Error {
    name = "AnalyticsExportIncompleteError";
  };
function Xe(n) {
  return n.headers.get(Ke)?.trim() || void 0;
}
function Ae(n) {
  return n === 429 || n >= 500;
}
function ke(n) {
  let e = n.status ?? 0;
  return e >= 400 && e < 500 && e !== 429 ? !1 : Ae(e);
}
function He(n) {
  if (!ke(n)) {
    let { message: e, status: t, data: r, code: s, ref: o, skipSentry: i } = n;
    return new b({
      message: e,
      status: t,
      data: r,
      code: s,
      ref: o,
      isTemporary: !1,
      skipSentry: i,
    });
  }
  return n;
}
async function qe(n) {
  let e = n.statusText || "Analytics export request failed",
    t = {};
  try {
    let s = await n.text();
    if (s)
      try {
        let o = JSON.parse(s);
        (typeof o.error?.message == "string" && (e = o.error.message), Z(o.data) && (t = o.data));
      } catch {
        e = s;
      }
  } catch {}
  let r = n.status;
  return new b({ message: e, status: r, data: t, isTemporary: Ae(r) });
}
async function Ge(n, e, t) {
  let r = `/web/analytics/${n}/events-export`;
  for (let s = 0; s < T; s++) {
    if (s > 0) {
      if (t?.aborted) throw new DOMException("The operation was aborted.", "AbortError");
      await ee(s, Ye);
    }
    try {
      let o = await M.getRaw(r, e, t);
      if (o.ok) return o;
      let i = await qe(o);
      if (!i.isTemporary || s === T - 1) throw i;
    } catch (o) {
      if (ye(o)) throw o;
      if (o instanceof b) {
        let i = He(o);
        if (!ke(i) || s === T - 1) throw i;
        continue;
      }
      if (s === T - 1) throw o;
    }
  }
  throw new Error("Analytics export page fetch exhausted retries");
}
async function* Ze(n, { startDate: e, endDate: t }, r, s) {
  let o,
    i = !0,
    a = new Set();
  for (let c = 0; c < We; c++) {
    s?.(c + 1);
    let l = await Ge(n, { startDate: e, endDate: t, includeHeader: i, cursor: o }, r);
    yield l;
    let u = Xe(l);
    if (!u) return;
    if (a.has(u)) throw new A("Export pagination repeated; try again or use a smaller date range.");
    (a.add(u), (o = u), (i = !1));
  }
  throw new A("Export is too large to download in one file. Try a smaller date range.");
}
async function we(n, e, t, r) {
  let s = 0,
    o = 0;
  for await (let i of Ze(n, e, t.signal, t.onPageStarted)) {
    let a = o,
      l = await r(i, s === 0, (u) => {
        t.onTransferredEvents?.(a + u);
      });
    ((o += l), s++, t.onPageComplete?.(s, o));
  }
}
async function Je(n, e, t) {
  let r = [],
    s = Re(e);
  return (
    await we(n, e, t, async (o, i, a) => {
      let c = await o.text();
      r.push(new Blob([c], { type: _ }));
      let l = E(i);
      l.addText(c);
      let u = l.finish();
      return (a(u), u);
    }),
    { blob: new Blob(r, { type: _ }), filename: s }
  );
}
function Pe() {
  let n = globalThis.showSaveFilePicker;
  if (typeof n == "function") return n.bind(globalThis);
}
function et() {
  return !q() && Pe() !== void 0;
}
async function tt(n, e) {
  if (e?.aborted) throw new DOMException("The operation was aborted.", "AbortError");
  let t = Pe();
  if (!t) throw new Error("File System Access API is not available");
  let r = await t({
    suggestedName: Re(n),
    types: [{ description: "CSV", accept: { "text/csv": [".csv"] } }],
  });
  if (e?.aborted) throw new DOMException("The operation was aborted.", "AbortError");
  return r.createWritable();
}
async function Et(n, e, t = {}) {
  if (et()) {
    await rt(n, e, t);
    return;
  }
  let { blob: r, filename: s } = await Je(n, e, t);
  Ce(r, s);
}
async function rt(n, e, t) {
  let r = t.writable;
  r || (r = await tt(e, t.signal));
  try {
    (await we(n, e, t, async (s, o, i) =>
      nt({ response: s, writable: r, includesHeader: o, onPageProgress: i })
    ),
      p(r),
      await r.close());
  } catch (s) {
    throw (await r?.abort().catch(() => {}), s);
  }
}
async function nt({ response: n, writable: e, includesHeader: t, onPageProgress: r }) {
  if (!n.body) {
    let c = await n.text(),
      l = new Blob([c], { type: _ });
    await e.write(l);
    let u = E(t);
    u.addText(c);
    let f = u.finish();
    return (r(f), f);
  }
  let s = n.body.getReader(),
    o = new TextDecoder(),
    i = E(t);
  for (;;) {
    let { done: c, value: l } = await s.read();
    if (c) break;
    (await e.write(l), r(i.addText(o.decode(l, { stream: !0 }))));
  }
  i.addText(o.decode());
  let a = i.finish();
  return (r(a), a);
}
function Te(n) {
  let [e, t, r] = n.split("-");
  return `${r}-${t}-${e.slice(-2)}`;
}
function Re({ startDate: n, endDate: e }) {
  let t = Te(n),
    r = Te(e);
  return `Analytics Export \u2014 ${t} \u2192 ${r}.csv`;
}
async function Tt(n, { startDate: e, endDate: t }, r) {
  return await M.get(`/web/analytics/${n}/events-export-count`, { startDate: e, endDate: t }, r);
}
var Ne = "2024-11-01",
  ot = /^\d{4}-\d{2}-\d{2}$/,
  st = 1440 * 60 * 1e3;
function wt(n, e) {
  return !(n === void 0 || (n !== null && n <= 0) || e === void 0 || (e !== null && e <= 0));
}
function Pt(n) {
  return n === null ? null : n === void 0 || n <= 0 ? 0 : n;
}
function it(n = new Date()) {
  return Fe(new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate())));
}
function Rt(n, e = new Date()) {
  if (n === null) return Ne;
  let t = it(e);
  if (n === void 0 || n <= 0) return t;
  let r = y(t, -(n - 1));
  return k(r, Ne, t);
}
function k(n, e, t) {
  return n < e ? e : n > t ? t : n;
}
function at(n, e, t) {
  return n < y(e, -t);
}
function y(n, e) {
  let t = new Date(U(n));
  return (t.setUTCDate(t.getUTCDate() + e), Fe(t));
}
function Ie(n) {
  return n === null ? null : n - 1;
}
function Nt(n, e, t) {
  let { fromDay: r } = De({ ...t, fromDay: n, toDay: e });
  return { fromDay: r };
}
function It(n, e, t, r) {
  return De({ ...r, fromDay: n, toDay: k(t, n, r.maxExportDay) });
}
function Dt(n, e, t) {
  if (!ot.test(n)) throw new Error(`${t} expected '${e}' to be a UTC calendar day (YYYY-MM-DD).`);
  let r = new Date(`${n}T00:00:00.000Z`);
  if (Number.isNaN(r.getTime()) || r.toISOString().slice(0, 10) !== n)
    throw new Error(`${t} expected '${e}' to be a valid UTC calendar day.`);
}
function Ft(n, e, t, r) {
  if (t === null) return;
  let s = t - 1,
    o = y(e, -s);
  if (n < o) throw new Error(r);
}
function De({ fromDay: n, toDay: e, minDay: t, maxExportDay: r, maxExportInclusiveDays: s }) {
  let o = e > r ? r : e,
    i = k(n, t, o),
    a = Ie(s);
  return (
    a !== null && at(i, o, a) && ((i = y(o, -a)), i < t && (i = t)),
    { fromDay: i, toDay: o }
  );
}
function Lt(n, e, t, r) {
  return n > e
    ? { canExport: !1, message: "The start date must be before the end date." }
    : n > r || e > r
      ? { canExport: !1, message: "Export dates must be on or before today (UTC)." }
      : n < t
        ? {
            canExport: !1,
            message: `The selected range is outside your analytics retention. Earliest available date is ${t} (UTC).`,
          }
        : { canExport: !0 };
}
function Mt(n, e, t, r) {
  let s = k(n, e, t),
    o = e,
    i = Ie(r);
  if (i !== null) {
    let a = y(n, -i);
    a > o && (o = a);
  }
  return (o > s && (o = s), { min: o, max: s });
}
function U(n) {
  let [e, t, r] = n.split("-").map(Number);
  return (p(e && t && r, "day must be a valid yyyy-MM-dd string"), Date.UTC(e, t - 1, r));
}
function Fe(n) {
  let e = n.getUTCFullYear(),
    t = String(n.getUTCMonth() + 1).padStart(2, "0"),
    r = String(n.getUTCDate()).padStart(2, "0");
  return `${e}-${t}-${r}`;
}
function Ot(n, e) {
  let t = U(n),
    r = U(e);
  return Math.floor((r - t) / st) + 1;
}
var ct = { valueLocalized: !0, altLocalized: !0 };
function z(n, e) {
  let t = {};
  for (let r in n) {
    if (!te(r)) continue;
    let s = n[r];
    ge(s) && (t[r] = Me(s, e));
  }
  return t;
}
function Me(n, e) {
  switch (n.type) {
    case "array":
      return n.value
        ? { ...n, value: n.value.map((t) => t && { ...t, value: Le(t.value, e) }) }
        : n;
    case "object":
      return { ...n, value: Le(n.value, e) };
    default: {
      let t = n,
        r = {};
      for (let s of J(ct)) {
        let o = t[s];
        o && (r[s] = oe(o, e));
      }
      return { ...n, ...r };
    }
  }
}
function Le(n, e) {
  if (!n) return n;
  let t = {};
  for (let [r, s] of Object.entries(n)) t[r] = Me(s, e);
  return t;
}
var lt = 3,
  d = H("PartialTreeSender"),
  w = re();
function je(n) {
  if (G(n)) return n.length;
  if (typeof n != "object" || n === null) return 8;
  let e = 0;
  for (let t of Object.values(n)) e += je(t);
  return e;
}
function Oe() {
  return new Promise((n, e) => {
    if (typeof MessageChannel < "u") {
      let t = new MessageChannel();
      ((t.port1.onmessage = () => n()),
        (t.port1.onmessageerror = () => e()),
        t.port2.postMessage(null));
    } else setTimeout(n, 0);
  });
}
var _e = class {
  constructor(e, t, r, s = {}) {
    this.treeUpdater = e;
    this.options = s;
    ((this.name = t + "-" + String(Math.round(Math.random() * 1e3))),
      (this.stopKeepingScopes = e.keepScopes(() => this.scopesToKeep())),
      (this.chunkingConfig = {
        maxNodesPerChunk: r?.maxNodesPerChunk ?? 1e3,
        maxSizePerChunk: r?.maxSizePerChunk ?? 5e7,
      }));
  }
  treeUpdater;
  options;
  name;
  currentScopeId = "";
  timelineCursor;
  scopeBufferMap = new Map();
  changedCollectionIds = new Set();
  chunkQueue = [];
  chunkIndex = 0;
  chunkingConfig;
  drainingPromise;
  localesToSend = [];
  needsFullResend = !1;
  stopKeepingScopes;
  *scopesToKeep() {
    if (this.scopeBufferMap.size !== 0)
      for (let e of new Set([...this.scopeBufferMap.keys(), ...C()]))
        yield { id: e, omitCollectionItems: this.omitsCollectionItems(e) };
  }
  dispose() {
    this.stopKeepingScopes();
  }
  get crdtStore() {
    return this.treeUpdater.store;
  }
  setActiveLocale(e) {
    let t = this.treeUpdater.tree.root,
      r = t.getNonDefaultLocale(e),
      s = r ? pe(r, t.locales ?? []) : [];
    (s.length === this.localesToSend.length &&
      s.every((i, a) => i.id === this.localesToSend[a]?.id)) ||
      ((this.localesToSend = s), (this.needsFullResend = !0));
  }
  getScopeAsValue(e, t) {
    let r = e.get(t);
    if (r) return this.scopeAsValue(e, r);
  }
  scopeAsValue(e, t) {
    if (e.driver instanceof me) {
      let s = this.omitsCollectionItems(t.id);
      for (let { node: o, skipChildren: i } of t.walkWithSkipChildren())
        s && o.parentid === t.id && i();
    }
    let r = this.serializeScope(t, e.root.id, e.getService("metadata")?.version !== void 0);
    return t.id !== h ? r : Ue(r, (s) => Ue(s, (o) => ({ ...o, ...z(o, this.localesToSend) })));
  }
  serializeScope(e, t, r) {
    if (
      (p(e.parentid === t, "Scope must be a direct child of the root"),
      ce(e) && p(e.isLoaded(), "Scope must be loaded"),
      this.omitsCollectionItems(e.id))
    )
      return this.contentManagementWithoutItemsAsValue(e, r);
    let s = e.treeState.getSerializedCache(e);
    if (s) return s;
    if (!r) {
      let o = this.crdtStore,
        i = e.treeState.serialized?.hadError;
      if (o && !i) {
        let a = o.getObject(e.id);
        if (a && a.parentid !== D) return a;
      }
    }
    return F.valueFromNode(e);
  }
  omitsCollectionItems(e) {
    return !!this.options.omitCollectionItems && e === h;
  }
  contentManagementWithoutItemsAsValue(e, t) {
    let r =
        t || e.treeState.serialized?.hadError
          ? void 0
          : this.crdtStore.getObjectWithShallowChildren(e.id, 1),
      s = r && r.parentid !== D ? r : F.valueFromNode(e);
    return { ...s, children: (s.children ?? w).map((o) => ({ ...o, children: [] })) };
  }
  takeChangedCollectionIds() {
    let e = this.changedCollectionIds;
    return ((this.changedCollectionIds = new Set()), e);
  }
  recordItemChange(e, t) {
    for (let r of [t.to.parentid, t.from?.parentid, e.get(t.id)?.parentid])
      typeof r == "string" && this.changedCollectionIds.add(r);
  }
  shouldUseChunking(e, t) {
    if (this.timelineCursor) return !1;
    let r = e.chunkingHints;
    if (!r || r.size === 0) return !1;
    let s = C();
    t && s.add(t);
    for (let o of s)
      if (!this.omitsCollectionItems(o) && r.has(o))
        return (d.debug(this.name, `chunking required - large page hint: ${o}`), !0);
    return !1;
  }
  serializeTreeChunks(e, t) {
    let r = [],
      s = crypto.randomUUID(),
      o = new Map(),
      i = new Map(),
      a = 0,
      c = 0,
      l = C();
    t && l.add(t);
    let u = () =>
        o.size >= this.chunkingConfig.maxNodesPerChunk || a >= this.chunkingConfig.maxSizePerChunk,
      f = () => {
        o.size > 0 &&
          (r.push({
            name: this.name,
            timestamp: Date.now(),
            treeChunks: {
              chunkId: s,
              chunkIndex: r.length,
              totalChunks: -1,
              nodes: o,
              childrenMap: i,
              rootId: r.length === 0 ? e.root.id : void 0,
            },
          }),
          (o = new Map()),
          (i = new Map()),
          (a = 0));
      },
      V = (m) => {
        let K = m.children ?? w,
          W = { ...m, children: w },
          Y = je(W);
        (a + Y > this.chunkingConfig.maxSizePerChunk && f(),
          o.set(m.id, W),
          i.set(
            m.id,
            K.map((P) => P.id)
          ),
          (a += Y),
          c++,
          u() && f());
        for (let P of K) V(P);
      },
      B = e.root,
      v,
      $ = {};
    for (v in B) I.has(v) || ($[v] = B[v]);
    let Q = e.getNodes(l),
      $e = { ...$, __class: "RootNode", id: e.root.id, children: w };
    (o.set(e.root.id, $e),
      i.set(
        e.root.id,
        Q.map((m) => m.id)
      ),
      c++,
      u() && f());
    for (let m of Q) V(this.scopeAsValue(e, m));
    f();
    let Qe = r.length;
    for (let m of r) m.treeChunks.totalChunks = Qe;
    return (
      d.debug(this.name, `directly chunked tree into ${r.length} chunks with ${c} total nodes`),
      r
    );
  }
  getNextChunk() {
    if (this.chunkQueue.length === 0) return;
    let e = this.chunkQueue[this.chunkIndex];
    return (
      this.chunkIndex++,
      this.chunkIndex >= this.chunkQueue.length && ((this.chunkQueue = []), (this.chunkIndex = 0)),
      e
    );
  }
  hasMoreChunks() {
    return (
      p(this.chunkIndex >= 0, "Chunk index should not be negative"),
      p(this.chunkIndex <= this.chunkQueue.length, "Chunk index should not exceed queue length"),
      this.chunkIndex < this.chunkQueue.length
    );
  }
  async *drainChunks(e) {
    if (!this.hasMoreChunks()) return;
    let t = this.drainingPromise;
    ((this.drainingPromise = new he()),
      t &&
        (d.debug(this.name, "drainChunks already in progress, waiting for it to finish"), await t),
      d.debug(this.name, "drainChunks started"));
    let r = 0,
      s = performance.now();
    try {
      for (; this.hasMoreChunks();) {
        if (e?.aborted) {
          (d.debug(this.name, "drainChunks aborted, clearing chunk queue"),
            (this.chunkQueue = []),
            (this.chunkIndex = 0));
          return;
        }
        let o = this.getNextChunk();
        (o &&
          (r++,
          d.debug(
            this.name,
            `sending chunk ${o.treeChunks.chunkIndex + 1} of ${o.treeChunks.totalChunks}`
          ),
          yield o),
          await Oe());
      }
    } finally {
      await Oe();
      let o = performance.now() - s,
        i = o > 1e3 ? `${(o / 1e3).toFixed(2)}s` : `${Math.round(o)}ms`;
      (d.debug(this.name, `completed sending ${r} chunks in ${i}`),
        d.debug(this.name, "drainChunks completed"),
        this.drainingPromise?.resolve(),
        (this.drainingPromise = void 0));
    }
  }
  resetScopeBuffer(e) {
    (this.scopeBufferMap.clear(),
      (this.currentScopeId = e ?? ""),
      e && ((this.timelineCursor = void 0), this.scopeBufferMap.set(e, performance.now())));
  }
  updateScopeBuffer(e) {
    if (this.currentScopeId === e) return [void 0, void 0];
    if (e === h) return [void 0, void 0];
    if (((this.currentScopeId = e), this.scopeBufferMap.has(this.currentScopeId)))
      return (this.scopeBufferMap.set(this.currentScopeId, performance.now()), [void 0, void 0]);
    let t;
    if (this.scopeBufferMap.size >= lt) {
      let r = C(),
        s = 1 / 0,
        o;
      for (let [i, a] of this.scopeBufferMap) r.has(i) || (s > a && ((s = a), (o = i)));
      o && (this.scopeBufferMap.delete(o), (t = o));
    }
    return (this.scopeBufferMap.set(this.currentScopeId, performance.now()), [t, e]);
  }
  reset(e) {
    let t = this.treeUpdater.tree;
    if ((this.resetScopeBuffer(e), this.shouldUseChunking(t, e)))
      return (
        (this.chunkQueue = this.serializeTreeChunks(t, e)),
        (this.chunkIndex = 0),
        d.debug(this.name, "initiated direct chunked transfer for tree"),
        null
      );
    let r = this.serializeTree(t, e);
    return ((this.chunkQueue = []), (this.chunkIndex = 0), r);
  }
  update(e) {
    if (!e) return {};
    if (this.hasMoreChunks() || this.drainingPromise) return {};
    this.needsFullResend && ((this.needsFullResend = !1), (this.timelineCursor = void 0));
    let t = this.treeUpdater.tree,
      r = this.treeUpdater.fetchForwardChanges(this.timelineCursor);
    if (
      (r &&
        this.options.omitCollectionItems &&
        (r = r.filter((a) => (dt(t, a) ? (this.recordItemChange(t, a), !1) : !0))),
      !r)
    ) {
      if (this.treeUpdater.invalidatedByLoadCompletedDocument(this.timelineCursor))
        return (
          d.debug(
            this.name,
            "cursor invalidated, sending empty update for load completed document"
          ),
          (this.timelineCursor = this.treeUpdater.getChangeTrackingCursor()),
          {}
        );
      if ((this.resetScopeBuffer(e), this.shouldUseChunking(t, e))) {
        ((this.chunkQueue = this.serializeTreeChunks(t, e)), (this.chunkIndex = 0));
        let c = this.getNextChunk();
        if (c)
          return (
            (this.timelineCursor = this.treeUpdater.getChangeTrackingCursor()),
            d.debug(
              this.name,
              `starting direct chunked resend with ${this.chunkQueue.length} chunks`
            ),
            c
          );
      }
      let a = this.serializeTree(t, e);
      return (
        d.debug(this.name, "cursor invalidated, sending tree with scope:", e),
        (this.timelineCursor = this.treeUpdater.getChangeTrackingCursor()),
        { name: this.name, tree: a, timestamp: Date.now() }
      );
    }
    let [s, o] = this.updateScopeBuffer(e);
    (s && (d.debug(this.name, "deleting scope by diff:", s), ze(s, r)),
      r.length === 0 && (r = void 0));
    let i;
    if (
      (o && (d.debug(this.name, "adding scope by subtree:", o), (i = this.getScopeAsValue(t, o))),
      r)
    ) {
      let a = this.getAffectedScopeIDsAfterCrossScopeMove(t, r);
      for (let c of a) {
        if (c !== this.currentScopeId) {
          this.scopeBufferMap.has(c) &&
            (d.debug(this.name, "deleting scope due to cross-scope move:", c),
            ze(c, r),
            this.scopeBufferMap.delete(c));
          continue;
        }
        i ||
          (d.debug(this.name, "resending tree with scope due to cross-scope move:", c),
          (i = this.getScopeAsValue(t, c)));
      }
    }
    return {
      changes: r?.map((a) => this.changeForLocalesToSend(t, a)),
      scopes: i ? [i] : void 0,
      timestamp: Date.now(),
    };
  }
  changeForLocalesToSend(e, t) {
    if (!(t.added === "CollectionItemNode" || N(e.get(t.id)))) return t;
    let s = z(t.to, this.localesToSend);
    return { ...t, to: { ...t.to, ...s } };
  }
  serializeTree(e, t) {
    let r = C();
    t && r.add(t);
    let s = [];
    for (let c of r) {
      let l = this.getScopeAsValue(e, c);
      l && s.push(l);
    }
    let o = e.root,
      i,
      a = {};
    for (i in o) I.has(i) || (a[i] = o[i]);
    return { version: fe, root: { ...a, __class: "RootNode", id: e.root.id, children: s } };
  }
  getAffectedScopeIDsAfterCrossScopeMove(e, t) {
    let r = new Set();
    for (let s of t) {
      if (!s.previousScope || !s.to.parentid) continue;
      r.add(s.previousScope);
      let o = e.get(s.id),
        i = e.getScopeNodeFor(o);
      i && r.add(i.id);
    }
    return r;
  }
};
function Ue(n, e) {
  return n.children ? { ...n, children: n.children.map(e) } : n;
}
function dt(n, e) {
  let t = "CollectionItemNode";
  return e.added === t || e.removed === t ? !0 : N(n.get(e.id));
}
function ze(n, e) {
  e.push({ id: n, removed: "CanvasNode", to: {} });
}
function C() {
  return new Set([ue, de, se, ae, ie, h, le]);
}
var Ve = class {
  constructor(e, t, r, s) {
    this.getTree = e;
    ((this.reader = new be(e, r, s, ut(r))), (this.serverQueries = new ve(t)));
  }
  getTree;
  reader;
  serverQueries;
  serverQueriesTree;
  markAllCollectionsChanged() {
    this.reader.markAllCollectionsChanged();
  }
  async subscribe(e) {
    return Promise.all(
      e.map(async (t) => {
        if (Se(t)) return this.serverQueries.subscribe(xe(t), t);
        let [r] = await this.reader.subscribe([t]);
        return (p(r, "Every read is answered"), r);
      })
    );
  }
  async unsubscribe(e) {
    (this.serverQueries.unsubscribe(e), await this.reader.unsubscribe(e));
  }
  getChangedReadAnswers(e) {
    let t = { ...this.reader.getChangedReadAnswers(e) },
      r = this.getTree();
    return (
      r !== this.serverQueriesTree &&
        ((this.serverQueriesTree = r), Object.assign(t, this.serverQueries.getChangedAnswers())),
      ne(t) ? void 0 : t
    );
  }
};
function ut(n) {
  return {
    getItemToSlug: (e, t, r) => t.getItemToSlug(r),
    createCollection(e, t, r, s) {
      let o = new Ee(e, n, t, s, r.visibility, "lazy");
      return pt(o);
    },
    serializeRows: (e) => e,
  };
}
function pt(n) {
  return {
    schema: n.schema,
    scannedFields: n.scannedFields,
    indexes: n.indexes,
    scanItems: () => n.scanItems(),
    resolveItems: (e) => n.resolveItems(e),
    compareItems: (e, t) => n.compareItems(e, t),
    resolveRichText: (e) => e,
    resolveVectorSetItem: (e) => e,
  };
}
var j = class {
    constructor(e) {
      this.callbacks = e;
    }
    callbacks;
    experimentListeners = new Map();
    employeesOnlySettingsListeners = new Map();
    projectFeaturesListeners = new Map();
    startUpdatesStream() {
      (Object.keys(R).forEach((e) => {
        let t = (r) => {
          this.callbacks.updateExperiments({ [e]: r });
        };
        (S.addListener(e, t), this.experimentListeners.set(e, t));
      }),
        Object.keys(L).forEach((e) => {
          let t = (r) => {
            this.callbacks.updateEmployeesOnlySettings({ [e]: r });
          };
          (x.addListener(e, t), this.employeesOnlySettingsListeners.set(e, t));
        }));
    }
    getInitialExperiments() {
      let e = {};
      return (
        Object.keys(R).forEach((t) => {
          e[t] = S.get(t);
        }),
        e
      );
    }
    getInitialEmployeesOnlySettings() {
      let e = {};
      return (
        Object.keys(L).forEach((t) => {
          e[t] = x.get(t);
        }),
        e
      );
    }
    initProjectFeatures() {
      g.updated
        .then(() => {
          let e = {};
          (Object.keys(O).forEach((t) => {
            e[t] = g.get(t);
          }),
            this.callbacks.updateProjectFeatures(e),
            this.projectFeaturesListeners.size === 0 &&
              Object.keys(O).forEach((t) => {
                let r = (s) => {
                  this.callbacks.updateProjectFeatures({ [t]: s });
                };
                (g.addListener(t, r), this.projectFeaturesListeners.set(t, r));
              }));
        })
        .catch(X);
    }
    stopUpdatesStream() {
      for (let [e, t] of this.experimentListeners) S.removeListener(e, t);
      for (let [e, t] of this.employeesOnlySettingsListeners) x.removeListener(e, t);
      for (let [e, t] of this.projectFeaturesListeners) g.removeListener(e, t);
      (this.experimentListeners.clear(),
        this.employeesOnlySettingsListeners.clear(),
        this.projectFeaturesListeners.clear());
    }
  },
  Be = class {
    constructor(e, t) {
      this.remoteFlags = e;
      let r = new j(this.remoteFlags);
      (r.startUpdatesStream(),
        this.remoteFlags.updateExperiments(r.getInitialExperiments()),
        this.remoteFlags.updateEmployeesOnlySettings(r.getInitialEmployeesOnlySettings()),
        t?.addEventListener("abort", () => r.stopUpdatesStream(), { once: !0 }));
    }
    remoteFlags;
  };
export {
  A as a,
  et as b,
  tt as c,
  Et as d,
  Re as e,
  Tt as f,
  wt as g,
  Pt as h,
  it as i,
  Rt as j,
  y as k,
  Nt as l,
  It as m,
  Dt as n,
  Ft as o,
  De as p,
  Lt as q,
  Mt as r,
  Ot as s,
  j as t,
  Be as u,
  _e as v,
  Ve as w,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-7ODYKUXR.mjs.map
