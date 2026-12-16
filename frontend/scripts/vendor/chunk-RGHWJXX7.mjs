import { h as di, i as Ee } from "./chunk-JIGM6LMR.mjs";
import {
  a as li,
  b as ci,
  c as E,
  d as oe,
  e as ht,
  f as pi,
  g as ze,
  h as fi,
  i as Wo,
  k as eo,
} from "./chunk-R2CSXCNU.mjs";
import {
  Hb as Ao,
  Ik as ri,
  Lf as ii,
  O as Yn,
  P as Xn,
  Q as Qn,
  Qf as Je,
  S as Jn,
  Sj as ai,
  T as ei,
  Tf as Ct,
  V as Mo,
  Xb as It,
  ca as oi,
  ea as Xe,
  fl as si,
  gl as ui,
  hl as se,
  ka as wo,
  ra as ni,
  ud as Qe,
} from "./chunk-ML2TCIPN.mjs";
import { a as Rn } from "./chunk-DOKOADZK.mjs";
import {
  B as Me,
  Bd as ti,
  C as ko,
  Da as qn,
  J as mt,
  Jd as Eo,
  K as Zn,
  Sc as gt,
  Xd as we,
  n as qe,
  ta as Fo,
  v as ft,
  xd as St,
} from "./chunk-Y7MPCX2M.mjs";
import { g as Ce, j as $n, o as Un, p as _n, s as jn } from "./chunk-JVAB556L.mjs";
import { bd as yt, cb as Ke, fd as Lt, x as On } from "./chunk-FN6WTCSS.mjs";
import {
  N as Se,
  O as vo,
  Pd as Hn,
  Tk as he,
  Uk as Kn,
  _a as Do,
  lk as W,
  mc as Gn,
  rg as ut,
  vk as pt,
} from "./chunk-5MRYMCD7.mjs";
import {
  Gl as F,
  Hj as wn,
  Mg as vn,
  S as fn,
  Tg as xn,
  Zj as xo,
  _j as En,
  a as nn,
  b as an,
  bm as Wn,
  eh as Vn,
  le as ne,
  me as at,
  nb as Cn,
  ne as Tn,
  rb as hn,
  ub as zn,
  vg as rt,
} from "./chunk-E57GDMVZ.mjs";
import { a as Po } from "./chunk-2VUE2QRU.mjs";
import {
  $d as j,
  $k as Bn,
  Af as mn,
  Bf as yn,
  Cf as De,
  Cj as Nn,
  Dg as Pe,
  El as Mn,
  Fl as Be,
  Gj as Dn,
  Ie as sn,
  Jk as Fn,
  Ke as un,
  Le as pn,
  Lf as Ln,
  Nj as Pn,
  Oo as Vo,
  Po as Ie,
  Qg as ke,
  Rb as go,
  Sg as Sn,
  Tk as To,
  Ub as $e,
  Ud as So,
  Uk as Fe,
  Xb as Ue,
  Xf as gn,
  Ya as te,
  Yk as bo,
  Zm as ie,
  _k as dt,
  ab as mo,
  bb as yo,
  ck as kn,
  db as rn,
  dp as Ro,
  el as J,
  ep as An,
  gj as ge,
  gk as ho,
  hb as Lo,
  hk as de,
  ib as ce,
  ic as X,
  ik as je,
  jc as nt,
  jj as bn,
  kb as z,
  kk as ct,
  l as fo,
  le as Io,
  lk as zo,
  me as U,
  nb as ln,
  oe as Co,
  pb as Ne,
  pc as _e,
  qb as _,
  tb as cn,
  te as Q,
  ub as $,
  vb as k,
  vq as No,
  wl as st,
  xh as In,
  xj as lt,
  yb as dn,
} from "./chunk-URVEOWDR.mjs";
import { d as ot, f as on, g as tn, i as tt, o as Re } from "./chunk-XNBMGWO2.mjs";
import { b as Bo } from "./chunk-IQHFL3FP.mjs";
import { g as Ye } from "./chunk-HI5IKVKK.mjs";
import { f as Ze } from "./chunk-UG4USCCD.mjs";
import { a as Le } from "./chunk-7YPPWLDH.mjs";
import { a as Y } from "./chunk-YVT73FKN.mjs";
import { i as I, j as w } from "./chunk-G2VRQIW6.mjs";
import { a as it } from "./chunk-AYNVEX5D.mjs";
import { b as po, j as Qt } from "./chunk-ZXPZRVKN.mjs";
import {
  b as v,
  f as me,
  g as K,
  h as Jo,
  m as ye,
  q as et,
  s as Jt,
  v as en,
} from "./chunk-ARJ7WQTJ.mjs";
import { b as S, c as H } from "./chunk-4JY5UMT2.mjs";
import { p as pe, q as fe } from "./chunk-WLHSDIGQ.mjs";
var mi = [he.video, he.youtube, he.vimeo, he.codeblock, he.twitter, he.embed];
function Xl(e, t) {
  let o = Re(t);
  return on(o)
    ? o.type === "canvasComponent"
    : ot(o)
      ? e.tree.getNodeWithTrait(o.moduleId, _e)?.type === "canvasComponent"
      : !1;
}
async function Ql(e, t) {
  let o = Re(t);
  ot(o) && (await e.stores.modulesStore.addExternalModulesToProject([o], { onTreeUpdate() {} }));
}
var Li = new WeakMap(),
  Go = new WeakMap();
function Ya(e) {
  let t = Xa(e);
  return (
    Go.set(e, t),
    t.catch(() => {
      Go.get(e) === t && Go.delete(e);
    }),
    t
  );
}
async function Xa(e) {
  let { modules: t } = await e.stores.modulesStore.lookUpModules(mi.map(Kn)),
    o = [];
  for (let n = 0; n < t.length; n++) {
    let i = t[n];
    S(i, "Module must exist");
    let a = mi[n];
    (S(a, "Module component must exist"),
      Li.set(a, i),
      S(i.files.module, "Module must have a module file"),
      o.push(tt(i.id, i.saveId, i.files.module, a.exportSpecifier ?? "default")));
  }
  await e.stores.modulesStore.preloadExternalModules(o);
}
async function Jl(e, t) {
  return (await (Go.get(e) ?? Ya(e)), Qa(e.tree, t));
}
function Qa(e, t) {
  let o = Li.get(t);
  S(o, "Preloaded module must exist");
  let n = e.getNodeWithTrait(o.id, _e);
  return n
    ? n.codeComponentIdentifier
    : (S(o.files.module, "Module must have a module file"),
      tt(o.id, o.saveId, o.files.module, t.exportSpecifier ?? "default").value);
}
function rc(e, t, o) {
  let n = t && e.getNode(t);
  if (!n || !De(n)) return o(t, {}, !1);
  let i = hn(e, n) ? {} : { visible: !1 },
    a = o(n.originalid, i, !0);
  if (a === void 0) return;
  let l = Vn.getReplicaForTemplateNode(e, n);
  return l ? (i.visible === !1 && Rn(e, l, a, { visible: !0 }), nn(l.id, a)) : a;
}
function gi(e, t, o = e.id) {
  let n = e.children;
  return sn(e) ? (!n || n.length === 0 ? [] : (t.getChildrenRects(o) ?? [])) : null;
}
var Si = 4,
  Ii = 20;
function Ci(e, t, o) {
  S(t.length, "childInsertion only works correctly if there are more than 0 child rects");
  let { rect: n, index: i } = fo.closestRect(t, o),
    a = pn(e),
    l = un(e) ? !a : e.resolveValue("stackDirection") === "horizontal",
    c = l ? "x" : "y",
    r = l ? "y" : "x",
    p = l ? "width" : "height",
    d = l ? "height" : "width",
    u = o[c] < n[c] + n[p] / 2,
    s = a && me(e.gridColumnCount) ? Math.max(Math.floor(e.gridColumnCount), 1) : 1,
    f = u ? i - s : i + s,
    m = t[f],
    y = !m || (u ? m[c] >= n[c] : n[c] >= m[c]),
    L = u ? i : Math.min(i + s, t.length);
  if (y) {
    let g = u ? n[c] + Si : n[c] + n[p] - Si;
    return {
      insertionIndex: L,
      localInsertionLine: { a: Oo(c, g, n[r]), b: Oo(c, g, n[r] + Math.max(n[d], Ii)) },
    };
  } else {
    let g = u ? (m[c] + m[p] + n[c]) / 2 : (n[c] + n[p] + m[c]) / 2;
    return {
      insertionIndex: L,
      localInsertionLine: {
        a: Oo(c, g, Math.min(m[r], n[r])),
        b: Oo(c, g, Math.max(m[r] + m[d], n[r] + Math.max(n[d], Ii))),
      },
    };
  }
}
function Oo(e, t, o) {
  return e === "x" ? { x: t, y: o } : { x: o, y: t };
}
var hi = 10;
function Ja(e, t) {
  for (let o of e) if (t.includes(o)) return !0;
  return !1;
}
function er(e, t, o, n, i) {
  let a = e.node;
  if (i.length === 0 || a.stackWrapEnabled || Ln(a) || De(a)) return null;
  let { tree: l } = t,
    { zoom: c } = t.stores.canvasStore,
    r = l.getParent(a.id);
  if (r && yo(r) && (r.stackDirection !== a.stackDirection || r.stackWrapEnabled)) return null;
  let p = Ct(l, e, o),
    d = ii(l, e),
    u = a.stackDirection === "vertical",
    s = u ? "x" : "y",
    f = u ? "y" : "x",
    m = u ? "width" : "height",
    y = u ? "height" : "width",
    L = d[m],
    g = d[y],
    C = L * c,
    h = g * c;
  if (C < 40 || h < 40) return null;
  let V = p[s],
    b = 10 / c,
    B = fo.merge(...i),
    P = B[s],
    M = P + B[m],
    q = Math.max(b, P / 2),
    O = Math.max(b, (L - M) / 2),
    re = V <= q,
    le = V >= L - O;
  if (!re && !le) return null;
  let ue = re ? 0 : 1,
    Ve = n[y],
    so = 4 / c,
    Ge = re ? so : L - so,
    qt = g / 2,
    Kt = Ve / 2,
    Yt = g / 3,
    Xt = p[f],
    Oe = "end";
  Ve > g ? (Oe = "center") : Xt < Yt ? (Oe = "start") : Xt < 2 * Yt && (Oe = "center");
  let uo, He;
  switch (Oe) {
    case "start": {
      ((uo = 0), (He = Ve));
      break;
    }
    case "end": {
      ((He = g), (uo = He - Ve));
      break;
    }
    default: {
      ((uo = qt - Kt), (He = qt + Kt));
      break;
    }
  }
  let ja = { [s]: Ge, [f]: uo },
    Za = { [s]: Ge, [f]: He },
    qa = Je(l, e, ja, { includeNode: !0 }),
    Ka = Je(l, e, Za, { includeNode: !0 });
  return { insertionIndex: ue, insertionLine: { a: qa, b: Ka }, wrap: { wrapAlignment: Oe } };
}
function Ti(e, t, o, n, { allowWrapping: i = !0 } = {}) {
  let a = e.node;
  if (!lt(a)) return { insertionIndex: null, insertionLine: null };
  let l = gi(a, t.stores.layoutCache, e.renderId);
  if (!l) return { insertionIndex: null, insertionLine: null };
  if (i && or(e)) {
    let s = er(e, t, o, n, l);
    if (s) return s;
  }
  let c = t.tree,
    r = Ct(c, e, o);
  if (l.length === 0) return { insertionIndex: 0, insertionLine: null };
  let { insertionIndex: p, localInsertionLine: d } = Ci(a, l, r),
    u = { a: Je(c, e, d.a, { includeNode: !0 }), b: Je(c, e, d.b, { includeNode: !0 }) };
  return { insertionIndex: p, insertionLine: u };
}
function or(e) {
  return yo(e.node);
}
function zi(e) {
  return rn(e.node);
}
function Fc(e, t, o, n, i = {}) {
  return Ti({ node: e, renderId: e.id }, t, o, n, i);
}
function Bc(e, t, o, n, i = !1) {
  return nr(e, t, o, n ? { node: n, renderId: n.id } : null, i, !1)?.node ?? null;
}
var tr = { width: 10, height: 10 };
function nr(e, t, o, n, i = !1, a = !0) {
  S(o.length, "getStackOrGridInRange(): expects at least a single selected node");
  let l = e.stores.scopeStore.active;
  if (o.some(fn)) return null;
  let r = di(a),
    p = On(e.tree, l, t, !1, !1, void 0, r)
      .filter(
        ({ node: s }) =>
          !(
            (Gn(s) && s.locked) ||
            !lt(s) ||
            ai(s) ||
            Cn(e.tree, e.stores.overlayStore.activeOverlays, s)
          )
      )
      .reverse();
  if (n) {
    let s = n.node.id,
      f = p.find((m) => m.node.id === s && m.renderId === n.renderId);
    if (f) return f;
  }
  let d = null,
    u = o.map((s) => s.id);
  for (let s of p) {
    let f = s.node;
    if (!Sn(f) || (i && !gn(f))) continue;
    let m = e.tree.getAncestorIds(f.id);
    if ((m.push(f.id), Ja(m, u) || (d || (d = s), !zi(s)))) continue;
    let { insertionLine: L } = Ti(s, e, t, tr);
    if (!L) continue;
    if (L.a.x === L.b.x) {
      if (Math.abs(t.x - L.a.x) * e.stores.canvasStore.zoom > hi) continue;
    } else if (L.a.y === L.b.y) {
      if (Math.abs(t.y - L.a.y) * e.stores.canvasStore.zoom > hi) continue;
    } else continue;
    if (o.every((C) => gt(e.tree, f, C, l.id, e.componentLoader))) return s;
  }
  if (d && zi(d)) {
    let s = d.node;
    if (o.every((m) => gt(e.tree, s, m, l.id, e.componentLoader))) return d;
  }
  return null;
}
function Mc(e, t, { wrapAlignment: o }) {
  let n = ri.addStack(e, [t]);
  if (!n) return null;
  let i = e.tree.getNode(n);
  return !i || !yo(i)
    ? null
    : (i.set({
        stackDirection: t.stackDirection === "horizontal" ? "vertical" : "horizontal",
        stackAlignment: o,
      }),
      i);
}
function oo(e) {
  return Lo(e) || z(e) || ce(e);
}
function Ac(e) {
  return oo(e) || $(e) || k(e) || te(e) || X(e);
}
function T(e, t = !1) {
  let o = (t ? kn(e) : e).trim();
  return o === "" ? 0 : o.split(/\W+\b/).length;
}
var ir = To((e, t, o, n) =>
  String(
    I(
      Pn({
        webMetadata: e ?? null,
        titleLocalized: t ?? null,
        descriptionLocalized: o ?? null,
        sharedEnumsChecksum: n,
      })
    )
  )
);
function zt(e, t) {
  if (t !== e.root.id) return e.getSubtreeChecksum(t);
  let o = e.has(mt) ? e.getSubtreeChecksum(mt) : null;
  if (o === void 0) return;
  let { webMetadata: n, titleLocalized: i, descriptionLocalized: a } = e.root;
  return ir(n, i, a, o);
}
function Ho(e) {
  return `${e}_html`;
}
function $o(e) {
  return `${e}_fillImageLocalized`;
}
function Te(e, t, o) {
  return `${e}.${t}.${o ?? ""}`;
}
function be(e, t, ...o) {
  let n = {},
    i = !1;
  for (let a of t) {
    let l = e.getSubfield(...o, a.id);
    l !== void 0 && ((n[a.id] = l), (i = !0));
  }
  return i ? n : ho;
}
function G(e, t, o, n, i, a) {
  let l = {};
  for (let c of t) {
    if (i?.[c.id]) {
      l[c.id] = "warning";
      continue;
    }
    let r = a?.(c);
    if (r) {
      l[c.id] = r;
      continue;
    }
    let p = o[c.id];
    if (!p) {
      l[c.id] = Eo(e) ? "done" : "new";
      continue;
    }
    l[c.id] = p.hash !== n || p.needsReview ? "needsReview" : "done";
  }
  return l;
}
function Uo(e, t, o, n, i, a, l) {
  if (!(!U(n) || !Io(n.outputType) || n.outputType !== "string")) {
    for (let c of n.transforms)
      if (So(c)) {
        if (c.name === "convertFromEnum" && c.outputType === "string") {
          S(Array.isArray(c.cases), "expected enum transform cases to be an array");
          let r = Co(n) && No(n.startValue);
          for (let p of r ? [] : c.cases) {
            if (j(p.to) || !v(p.to) || (p.to.length === 0 && !p.toLocalized)) continue;
            let d = I(p.to),
              u = de(p.toLocalized, l);
            e.push({
              type: "convertFromEnum",
              transformId: c.id,
              keyPath: oe(E(i, "cases"), p.id),
              nodeId: t.id,
              scopeId: o,
              caseId: p.id,
              isDefaultCase: !1,
              value: p.to,
              valueWordCount: T(p.to),
              hash: d,
              localizedValues: u,
              localizedValueStatuses: G(p.to, l, u, d),
              managedByPluginButUserEditable: !1,
              controlPropKey: a,
              controlPropName: void 0,
              ancestorControlKeyPath: void 0,
            });
          }
          if (c.default && !j(c.default) && v(c.default)) {
            let p = I(c.default),
              d = de(c.defaultLocalized, l);
            e.push({
              type: "convertFromEnum",
              transformId: c.id,
              keyPath: E(i, "default"),
              nodeId: t.id,
              scopeId: o,
              caseId: null,
              isDefaultCase: !0,
              value: c.default,
              valueWordCount: T(c.default),
              hash: p,
              localizedValues: d,
              localizedValueStatuses: G(c.default, l, d, p),
              managedByPluginButUserEditable: !1,
              controlPropKey: a,
              controlPropName: void 0,
              ancestorControlKeyPath: void 0,
            });
          }
        }
        if (c.name === "convertFromBoolean")
          for (let r of ["truthy", "falsy", "fallback"]) {
            let p = r === "fallback" ? c.fallback : void 0,
              d = p ? p.value : c[r],
              u = p
                ? p.valueLocalized
                : r === "truthy"
                  ? c.truthyLocalized
                  : r === "falsy"
                    ? c.falsyLocalized
                    : void 0;
            if (j(d) || !v(d) || (d.length === 0 && !u)) continue;
            let s = I(d),
              f = de(u, l);
            e.push({
              type: c.name,
              transformId: c.id,
              keyPath: E(i, r),
              nodeId: t.id,
              scopeId: o,
              property: r,
              value: d,
              valueWordCount: T(d),
              hash: s,
              localizedValues: f,
              localizedValueStatuses: G(d, l, f, s),
              managedByPluginButUserEditable: !1,
              controlPropKey: a,
              controlPropName: void 0,
              ancestorControlKeyPath: void 0,
            });
          }
        if (c.name === "prefix" || c.name === "suffix") {
          if (
            j(c.value) ||
            (S(v(c.value), "expected prefix or suffix transform value to be a string"),
            c.value.length === 0 && !c.valueLocalized)
          )
            continue;
          let r = I(c.value),
            p = de(c.valueLocalized, l);
          e.push({
            type: c.name,
            transformId: c.id,
            keyPath: oe(i, c.id),
            nodeId: t.id,
            scopeId: o,
            value: c.value,
            valueWordCount: T(c.value),
            hash: r,
            localizedValues: p,
            localizedValueStatuses: G(c.value, l, p, r),
            managedByPluginButUserEditable: !1,
            controlPropKey: a,
            controlPropName: void 0,
            ancestorControlKeyPath: void 0,
          });
        }
      }
  }
}
function rr(e, t, o, n, i, a, l) {
  let c = I(a);
  e.push({
    type: "FormPlainTextInputNode",
    keyPath: i,
    nodeId: t.id,
    scopeId: o,
    value: a,
    valueWordCount: T(a),
    hash: c,
    localizedValues: l,
    localizedValueStatuses: G(a, n, l, c),
    managedByPluginButUserEditable: !1,
  });
}
function lr(e, t, o, n) {
  let i = t.get("formInputPlaceholder");
  if (Q(i)) {
    if (j(i) || !t.isKeySetAndNotInherited("formInputPlaceholder")) return;
    Uo(e, t, o, i, `${t.id}_placeholder`, t.id, n);
    return;
  }
  !i ||
    !t.isKeySetAndNotInherited("formInputPlaceholder") ||
    rr(e, t, o, n, `${t.id}_placeholder`, i, be(t, n, "formInputPlaceholderLocalized"));
}
function cr(e, t, o, n, i, a) {
  let l = o.get("textContent");
  if (U(l)) {
    if (!o.isKeySetAndNotInherited("textContent")) return;
    Uo(e, o, n, l, o.id, o.id, i);
    return;
  }
  if (Q(o.get("htmlContent")) || Q(l)) return;
  let c = o.isKeySetAndNotInherited("html"),
    r = o.isKeySetAndNotInherited("htmlLocalized");
  if (!c && !r) return;
  let p = o.get("html"),
    d = se(p),
    u = we(p),
    s = a === "canvasHtmlAsTextContentIfPossible" ? u : "rich-text",
    f = Ee(p),
    m = s === "rich-text" ? ie(f) : d,
    y = o.get("originalid");
  if (s === "text" && !r && y && !o.get("replicaInfo")) {
    let V = t.getAccessor(y);
    if (V) {
      let b = V.get("html");
      if (se(b) === d) return;
    }
  }
  let g = oi(u === s ? m : d),
    C = be(o, i, "htmlLocalized"),
    h = G(m, i, C, g);
  e.push({
    type: "RichTextNode",
    keyPath: Ho(o.id),
    nodeId: o.id,
    scopeId: n,
    value: m,
    richTextValue: f,
    valueWordCount: T(m, !0),
    textType: s,
    hash: g,
    localizedValues: C,
    localizedValueStatuses: h,
    managedByPluginButUserEditable: !1,
    inherited: !r,
  });
}
function dr(e, t, o, n) {
  let i = t.get("fillImage");
  if (t.get("fillType") !== "image" || !t.get("fillEnabled") || !v(i) || i.length === 0) return;
  let a = t.isKeySetAndNotInherited("fillImageLocalized"),
    l = t.isKeySetAndNotInherited("altAttributeLocalized");
  if (
    !t.isKeySetAndNotInherited("fillImage") &&
    !a &&
    !t.isKeySetAndNotInherited("altAttribute") &&
    !l
  )
    return;
  let c = t.get("altAttribute") ?? Se,
    r = vo(t.get("altAttribute")),
    p = I(i),
    d = be(t, n, "altAttributeLocalized"),
    u = be(t, n, "fillImageLocalized"),
    s = t.get("fillImagePositionX"),
    f = t.get("fillImagePositionY"),
    m = ke(s) ? s : void 0,
    y = ke(f) ? f : void 0;
  e.push({
    type: "FrameNode",
    keyPath: $o(t.id),
    nodeId: t.id,
    scopeId: o,
    value: c,
    valueWordCount: T(c),
    hash: r,
    localizedValues: d,
    localizedValueStatuses: G(c, n, d, r, void 0, (L) => {
      let g = u[L.id];
      return g ? (g.hash !== p || g.needsReview ? "needsReview" : "done") : null;
    }),
    managedByPluginButUserEditable: !1,
    inherited: !l,
    supportsAlt: !0,
    image: i,
    imageHash: p,
    imageLocalizedValues: u,
    imageInherited: !a,
    positionX: m,
    positionY: y,
    supportsFocalPoint: !0,
  });
}
function bi(e, t, o, n) {
  if (!w.isOn("localizedLinks")) return;
  let i = bn(t.get("link"));
  if (!ge(i)) return;
  let a = i.url,
    l = I(a),
    c = be(t, n, "linkLocalized");
  e.push({
    type: "nodeLink",
    keyPath: `${t.id}_linkLocalized`,
    nodeId: t.id,
    scopeId: o,
    value: a,
    valueWordCount: a ? 1 : 0,
    hash: l,
    localizedValues: c,
    localizedValueStatuses: G(a, n, c, l, void 0, (r) => (c[r.id] ? null : "done")),
    managedByPluginButUserEditable: !1,
    aiTranslationDisabled: !0,
  });
}
function sr(e, t, o, n) {
  let i = t.get("bindingType");
  if ((S(i === "variable" || i === "form", "unexpected form select binding type"), i === "form")) {
    let a = t.get("formSelectOptions");
    if (!a || a.length === 0) return;
    for (let l of a) {
      if (!l.title) continue;
      let c = de(l.titleLocalized, n),
        r = I(l.title),
        p = G(l.title, n, c, r);
      e.push({
        type: "FormSelectNode",
        keyPath: `${t.id}_${l.id}`,
        nodeId: t.id,
        optionId: l.id,
        scopeId: o.id,
        value: l.title,
        valueWordCount: T(l.title),
        hash: r,
        localizedValues: c,
        localizedValueStatuses: p,
        managedByPluginButUserEditable: !1,
      });
    }
  } else if (i === "variable") {
    let a = t.getSubfield("variableBinding", "id");
    if (!a || !Do(o) || !Po(o)) return;
    let l = o.getVariable(a);
    if (!l) return;
    let c = (r) => {
      let d = t.get(r) || vn[r],
        u = be(t, n, `${r}Localized`),
        s = I(d);
      e.push({
        type: "formSelectGenericOption",
        keyPath: `${t.id}_${r}`,
        nodeId: t.id,
        key: r,
        scopeId: o.id,
        value: d,
        valueWordCount: T(d),
        hash: s,
        localizedValues: u,
        localizedValueStatuses: G(d, n, u, s),
        managedByPluginButUserEditable: !1,
      });
    };
    (Vo(l, Ao(o)) && c("allItemsLabel"),
      l.type === "boolean" && (c("booleanTrueLabel"), c("booleanFalseLabel")));
    return;
  }
}
function vi(e) {
  return K(e) && "type" in e;
}
function Tt(e, t, o, n, i, a, l, c, r) {
  if (a.type === "array" && Array.isArray(a.value)) {
    if (l.type !== "array") return;
    for (let s of a.value)
      !vi(s) || !K(s) || !v(s.id) || Tt(e, t, o, n, i, s, l.control, c, oe(r, s.id));
    return;
  }
  if (a.type === "object" && K(a.value)) {
    if (l.type !== "object") return;
    for (let [s, f] of Object.entries(a.value)) {
      if (!vi(f)) continue;
      let m = l.controls[s];
      m && Tt(e, t, o, n, i, f, m, c, E(r, s));
    }
    return;
  }
  let p = Te(t.id, i, r),
    d = de("valueLocalized" in a ? a.valueLocalized : void 0, n),
    u = {
      keyPath: p,
      controlPropKey: i,
      controlPropName: l.title || Le(i),
      ancestorControlKeyPath: r,
      nodeId: t.id,
      scopeId: o,
      localizedValues: d,
      managedByPluginButUserEditable: !1,
    };
  switch (a.type) {
    case "string": {
      if (
        (l.type === "string" && (l.preventLocalization || (l.optional && a.value === null))) ||
        (U(a.value) && Uo(e, t, o, a.value, E(t.id, i), i, n), !v(a.value))
      )
        return;
      let s = I(a.value);
      e.push({
        ...u,
        type: "string",
        value: a.value,
        valueWordCount: T(a.value),
        hash: s,
        localizedValueStatuses: G(a.value, n, d, s),
      });
      return;
    }
    case "link": {
      if (
        !w.isOn("localizedLinks") ||
        (U(a.value) && Uo(e, t, o, a.value, E(t.id, i), i, n), !ge(a.value))
      )
        return;
      let s = a.value,
        f = I(s.url);
      e.push({
        ...u,
        type: "link",
        value: s.url,
        valueWordCount: s.url ? 1 : 0,
        hash: f,
        localizedValueStatuses: G(s.url, n, d, f, void 0, (m) => (d[m.id] ? null : "done")),
        aiTranslationDisabled: !0,
      });
      return;
    }
    case "richtext": {
      if ((l.type === "richtext" && l.preventLocalization) || !J(a.value)) return;
      let s = ie(a.value),
        f = eo(a.value, c);
      e.push({
        ...u,
        type: "richtext",
        richTextValue: a.value,
        value: s,
        valueWordCount: T(s, !0),
        hash: f,
        localizedValueStatuses: G(s, n, Xe(d, a.value, f), f),
        contentType: void 0,
        isCollectionControlProp: !1,
      });
      return;
    }
    case "image": {
      if ((l.type !== "image" && l.type !== "responsiveimage") || !v(a.value)) return;
      let s = l.type === "responsiveimage",
        f = a.alt ?? Se,
        m = I(f),
        y = I(a.value),
        L = s ? de(a.altLocalized, n) : ho,
        g = d;
      e.push({
        ...u,
        type: "image",
        value: f,
        valueWordCount: T(f),
        hash: m,
        localizedValues: L,
        localizedValueStatuses: G(f, n, L, m, void 0, (C) => {
          let h = g[C.id];
          return h ? (h.hash !== y || h.needsReview ? "needsReview" : "done") : null;
        }),
        supportsAlt: s,
        image: a.value,
        imageHash: y,
        imageLocalizedValues: g,
        supportsFocalPoint: s,
        positionX: s ? a.positionX : void 0,
        positionY: s ? a.positionY : void 0,
      });
      return;
    }
  }
}
function ur(e, t, o, n, i, a, l) {
  let c = o.__class === "WebPageNode" ? pr(e, o) : o.get("codeComponentIdentifier");
  if (!c) return;
  let r = a.componentForIdentifier(c);
  if ((Wo(c, r !== null, () => [...o.keys()].filter(at).map((s) => o.get(s)?.type)), !r)) return;
  let p = {};
  for (let s of o.keys()) at(s) && (p[Tn(s)] = o.get(s));
  let d = r.properties,
    u = En(d, p);
  for (let [s, f] of Object.entries(u)) {
    if (!f || !o.isKeySetAndNotInherited(`$control__${s}`)) continue;
    l?.addControlProp(f);
    let m = d[s];
    m && Tt(t, o, n, i, s, f, m, a);
  }
}
function pr(e, t) {
  let o = t.get("layoutTemplateIdentifierOverride");
  if (o !== null) return o ?? e.root.layoutTemplateIdentifier;
}
function fr(e, t, o, n, i, a) {
  let l = n.get("webMetadata"),
    c = n.get("dataIdentifier"),
    r = t.dataForIdentifier(c);
  for (let p of ["title", "description"]) {
    let d = be(n, i, `${p}Localized`);
    if (!l?.[p] && d === ho) continue;
    let u = l?.[p] ?? e.root.webMetadata?.[p] ?? "",
      s = I(u),
      f = {};
    for (let m of i) {
      let y = d[m.id];
      if (!y || !v(y.value) || !y.value) continue;
      let L = Fo({ collectionData: r, componentLoader: t, type: "id", value: y.value });
      L && (f[m.id] = L);
    }
    a.push({
      type: "WebPageNode",
      keyPath: `${n.id}_${p}`,
      nodeId: n.id,
      scopeId: o,
      value: u,
      valueWordCount: T(u),
      hash: s,
      localizedValues: d,
      localizedValueStatuses: G(u, i, d, s, f),
      managedByPluginButUserEditable: !1,
      key: p,
      dataIdentifier: c,
      warnings: f,
    });
  }
}
function Vi(e, t, o, n, i, a, l, c, r) {
  if ((c?.(), n.__class === "CodeComponentNode")) {
    let p = n.get("codeComponentIdentifier");
    r?.addIdentifier(p);
  }
  if (n.get("customCursorType") === "component") {
    let p = n.get("customCursorSmartComponentId");
    r?.addSmartComponentId(p);
  }
  (n.__class === "WebPageNode" && fr(e, t, o.id, n, i, a),
    n.__class === "RichTextNode" && cr(a, e, n, o.id, i, l),
    n.__class === "FrameNode" && (dr(a, n, o.id, i), bi(a, n, o.id, i)),
    (n.__class === "SVGNode" || n.__class === "ShapeContainerNode") && bi(a, n, o.id, i),
    n.__class === "FormPlainTextInputNode" && lr(a, n, o.id, i),
    n.__class === "FormSelectNode" && sr(a, n, o, i),
    (n.__class === "CodeComponentNode" || n.__class === "WebPageNode") &&
      ur(e, a, n, o.id, i, t, r));
}
function vt(e, t) {
  let o = bo(t).getRouteSegmentIdToRawPathMap(t).get(e.id);
  return o ? Ce(o) : "Unknown";
}
function mr(e, t, o) {
  let n = t.root.homePageNodeId,
    i = n && (e.id === n || e.abTestingParentId === n),
    a;
  if (i) a = "Home";
  else {
    let l = Un(t, e);
    if (!l) return "Unknown";
    let c = e.dataIdentifier;
    if (!c) a = Ce(l);
    else {
      let r = o.dataForIdentifier(c);
      a = r ? Ce($n(r, l)) : Ce(l);
    }
  }
  if (e.abTestingParentId) {
    let l = e.resolveValue("name") || Ke(o, e);
    return `${a} \xB7 ${l}`;
  }
  return e.hasAbTestingChildren(t) ? `${a} \xB7 Control` : a;
}
function yr(e, t) {
  let o = t.getParent(e.id);
  return $(o) ? (wo(o, e) ?? "Unknown") : "Unknown";
}
function Hd(e, t, o) {
  if (te(e)) return "Site";
  if (X(e)) return vt(e, t);
  if ($(e)) return e.resolveValue("name") || "Unknown";
  if (k(e)) return yr(e, t) || "Unknown";
  if (z(e)) return mr(e, t, o);
  if (Lo(e)) return e.resolveValue("name") || "Unknown";
  if (ce(e)) return e.resolveValue("name") || "Unknown";
  H(e, "Invalid localization scope");
}
function ve(e, t) {
  return e === void 0 || !Y(e, t) ? t : e;
}
function xt(e, t) {
  return !e || e.includes(t);
}
function Lr(e, t) {
  let o = new Set();
  for (let n of t.values()) xt(n.includedLocaleIds, e) && o.add(n.collectionNodeId);
  return o;
}
function gr(e, t, o, n, i) {
  if (e.abTestingParentId) return i(e.abTestingParentId);
  if (!e.collectionIdentifier) return xt(e.includedLocaleIds, t);
  let a = o.get(e.collectionIdentifier);
  return a ? n.has(a) : !0;
}
function Sr(e, t, o, n) {
  let i = new Map(),
    a = new Set(),
    l = (r) => {
      let p = i.get(r);
      if (p !== void 0) return p;
      if (a.has(r)) return !0;
      let d = t.get(r);
      if (!d) return !0;
      a.add(r);
      let u = gr(d, e, o, n, l);
      return (a.delete(r), i.set(r, u), u);
    },
    c = new Set();
  for (let r of t.keys()) l(r) && c.add(r);
  return c;
}
function Ir(e, t, o) {
  return e ? (t.has(e) ? o.has(e) : !0) : !1;
}
function Cr(e, t) {
  for (let o of e) if (t(o)) return !0;
  return !1;
}
function hr(e, t, o) {
  let n = new Map();
  for (let [r, p] of e) {
    if (!p.parentRouteId) continue;
    let d = n.get(p.parentRouteId) ?? [];
    (d.push(r), n.set(p.parentRouteId, d));
  }
  let i = new Set(),
    a = new Map(),
    l = new Set(),
    c = (r) => {
      let p = a.get(r);
      if (p !== void 0) return p;
      if (l.has(r)) return !0;
      let d = e.get(r);
      if (!d) return !0;
      l.add(r);
      let u = n.get(r) ?? [],
        s = !d.webPageId && u.length === 0,
        f = Ir(d.webPageId, t, o),
        m = Cr(u, c);
      l.delete(r);
      let y = s || f || m;
      return (a.set(r, y), y && i.add(r), y);
    };
  for (let r of e.keys()) c(r);
  return i;
}
function zr(e, t, o, n) {
  let i = n.get(e)?.get(t);
  return i || (o.get(e) ?? []);
}
function Tr(e, t, o, n, i) {
  let a = new Set(),
    l = new Set(),
    c = Array.from(t);
  for (let r of i.values())
    if (xt(r.includedLocaleIds, e))
      for (let p of r.componentIdsByLocaleId.get(e) ?? []) (l.add(p), c.push(p));
  for (; c.length > 0;) {
    let r = c.pop();
    if (!r || a.has(r)) continue;
    a.add(r);
    let p = zr(r, e, o, n);
    for (let d of p) (l.add(d), !a.has(d) && c.push(d));
  }
  return l;
}
function br(e, t, o, n) {
  if (!n || !(n.hasTitleSource || n.hasDescriptionSource)) return !0;
  for (let a of e) {
    let l = t.get(a);
    if (
      !l ||
      (n.hasTitleSource && !l.titleOverrideLocaleIds.has(o)) ||
      (n.hasDescriptionSource && !l.descriptionOverrideLocaleIds.has(o))
    )
      return !0;
  }
  return !1;
}
function _o(e, t, o, n) {
  let i = ve(o, n);
  e.set(t, i);
}
function Ni({
  localeIds: e,
  dependenciesByScopeId: t,
  localizedDependenciesByScopeId: o,
  pageFactsByPageId: n,
  collectionIdentifierById: i,
  itemFactsByItemId: a,
  routeFactsByRouteId: l,
  siteSettingsFact: c,
  previousResult: r,
}) {
  let p = new Map();
  for (let [b, B] of i) p.set(B, b);
  let d = new Map(),
    u = new Map(),
    s = new Map(),
    f = new Map(),
    m = new Map();
  for (let b of e) {
    let B = Lr(b, a),
      P = Sr(b, n, p, B),
      M = hr(l, n, P),
      q = Tr(b, P, t, o, a);
    (_o(u, b, r?.visibleCollectionIdsByLocaleId.get(b), B),
      _o(d, b, r?.visiblePageIdsByLocaleId.get(b), P),
      _o(s, b, r?.visibleRouteIdsByLocaleId.get(b), M),
      _o(f, b, r?.reachableDependencyIdsByLocaleId.get(b), q));
    let O = br(P, n, b, c);
    m.set(b, O);
  }
  let y = ve(r?.localeIds, e),
    L = ve(r?.visiblePageIdsByLocaleId, d),
    g = ve(r?.visibleCollectionIdsByLocaleId, u),
    C = ve(r?.visibleRouteIdsByLocaleId, s),
    h = ve(r?.reachableDependencyIdsByLocaleId, f),
    V = ve(r?.siteSettingsVisibleByLocaleId, m);
  return {
    localeIds: y,
    visiblePageIdsByLocaleId: L,
    visibleCollectionIdsByLocaleId: g,
    visibleRouteIdsByLocaleId: C,
    reachableDependencyIdsByLocaleId: h,
    siteSettingsVisibleByLocaleId: V,
  };
}
var Vt = class {
  constructor(t, o) {
    this.context = t;
    this.checkpoint = o;
  }
  context;
  checkpoint;
  directSmartComponentIds = new Set();
  unlocalizedSmartComponentIds = new Set();
  richTextComponentIdsByLocaleId = new Map();
  componentIdsByRichTextValueByVariant = new Map();
  addIdentifier(t) {
    if (!t) return;
    let o = wi(t);
    o && (this.directSmartComponentIds.add(o), this.unlocalizedSmartComponentIds.add(o));
  }
  addSmartComponentId(t) {
    v(t) && (this.directSmartComponentIds.add(t), this.unlocalizedSmartComponentIds.add(t));
  }
  addControlProp(t) {
    switch (t.type) {
      case "array":
        if (!ye(t.value)) return;
        for (let o of t.value) this.addControlProp(o);
        return;
      case "object":
        if (!K(t.value)) return;
        for (let o of Object.values(t.value)) this.addControlProp(o);
        return;
      case "customcursor":
        if (!Nn(t.value)) return;
        this.addSmartComponentId(t.value.customCursorSmartComponentId);
        return;
      case "richtext":
        this.addRichTextControlProp(t);
    }
  }
  addRichTextControlProp(t) {
    for (let [o, n] of this.context.routerLocaleById) {
      let a = zo(n, t.valueLocalized)?.value,
        l = J(a),
        c = l ? a : t.value,
        r = l ? "collectionControlPropLocalized" : "collectionControlProp",
        p = this.getRichTextComponentIds(c, r);
      if (!p) continue;
      let d = Qe(this.richTextComponentIdsByLocaleId, o, () => new Set());
      for (let u of p) (d.add(u), this.directSmartComponentIds.add(u));
    }
  }
  getRichTextComponentIds(t, o) {
    if (!J(t)) return;
    let n = Qe(this.componentIdsByRichTextValueByVariant, o, () => new Map()),
      i = n.get(t);
    if (i) return i;
    this.checkpoint?.();
    let a = Ei(t, o);
    return (n.set(t, a), a);
  }
};
function ss() {
  return {
    facts: {
      dependenciesByScopeId: new Map(),
      localizedDependenciesByScopeId: new Map(),
      cmsDependenciesByItemId: new Map(),
      pageFactsByPageId: new Map(),
      collectionIdentifierById: new Map(),
      routeFactsByRouteId: new Map(),
      siteSettingsFact: void 0,
    },
    allScopesCached: !0,
  };
}
function ki(e, t) {
  let o = Fe(e, "includeDrafts"),
    n = new Map();
  for (let i of o) n.set(i.id, i);
  return { collection: t, routerLocales: o, routerLocaleById: n };
}
function Rt(e, t) {
  if (e) return new Vt(e, t);
}
function Nt(e) {
  if (e) return Array.from(e.directSmartComponentIds);
}
function Dt(e) {
  if (!e) return;
  let t = new Map();
  for (let o of e.context.routerLocaleById.keys()) {
    let n = new Set(e.unlocalizedSmartComponentIds),
      i = e.richTextComponentIdsByLocaleId.get(o);
    for (let a of i ?? []) n.add(a);
    t.set(o, Array.from(n));
  }
  return t;
}
function Di(e, t, o) {
  if (!z(t) || !Pe(t)) return o;
  let n = pt(t.layoutTemplateIdentifier);
  if (!n) return o;
  let i = e.get(n);
  return !ce(i) || o.includes(n) ? o : [...o, n];
}
function to(e, t, o, n, i, a = t, l) {
  let c = i?.collection;
  if (!c || !o) return;
  let r = c.facts,
    p = Di(e, t, o);
  if ((r.dependenciesByScopeId.set(t.id, p), n)) {
    let u = new Map();
    for (let [s, f] of n) u.set(s, Di(e, t, f));
    r.localizedDependenciesByScopeId.set(t.id, u);
  }
  if (!z(t)) return;
  let d = vr(e, t, a, i, l);
  return (r.pageFactsByPageId.set(t.id, d), d);
}
function vr(e, t, o, n, i) {
  if (i) return i;
  let a = Me(e, o);
  return xr(t, a, n);
}
function Pi(e, t, o) {
  let n = new Set();
  for (let [i, a] of o.routerLocaleById) {
    let c = zo(a, t)?.value != null;
    (!e && !c) || n.add(i);
  }
  return n;
}
function xr(e, t, o) {
  return {
    includedLocaleIds: t,
    abTestingParentId: e.abTestingParentId,
    collectionIdentifier: e.dataIdentifier,
    titleOverrideLocaleIds: Pi(e.webMetadata?.title !== void 0, e.titleLocalized, o),
    descriptionOverrideLocaleIds: Pi(
      e.webMetadata?.description !== void 0,
      e.descriptionLocalized,
      o
    ),
  };
}
function Fi(e, t) {
  t && t.facts.collectionIdentifierById.set(e.id, e.instanceIdentifier);
}
function Bi(e, t, o) {
  if (!o) return;
  let n = { parentRouteId: t, webPageId: e.webPageId };
  o.facts.routeFactsByRouteId.set(e.id, n);
}
function Mi(e, t) {
  t &&
    (t.facts.siteSettingsFact = {
      hasTitleSource: !!(e.webMetadata?.title || e.titleLocalized),
      hasDescriptionSource: !!(e.webMetadata?.description || e.descriptionLocalized),
    });
}
function ee(e, t) {
  return e === void 0 || !Y(e, t) ? t : e;
}
function wi(e) {
  return pt(e, "canvasComponent") ?? void 0;
}
function Ei(e, t) {
  let o = ni(e, t),
    n = new Set(o.customCursorSmartComponentIds);
  for (let i of o.moduleIdentifiers) {
    let a = wi(i);
    a && n.add(a);
  }
  return n;
}
function Vr(e, t) {
  if (e?.type === "richtext" && J(e.value)) return e.value;
  if (J(t.initialValue)) return t.initialValue;
}
function Rr(e, t, o, n, i) {
  function a(c, r) {
    if (r.type !== "richtext") return;
    let p = Vr(c, r);
    if (p)
      for (let d of o) {
        let u = n.get(d.id),
          s = c?.type === "richtext" ? c.valueLocalized : void 0,
          m = zo(u, s)?.value,
          y = J(m),
          L = y ? m : p,
          g = y ? "collectionControlPropLocalized" : "collectionControlProp";
        i(d.id, L, g);
      }
  }
  function l(c, r) {
    if (r.type === "array") {
      if (c?.type !== "array" || Q(c.value)) return;
      for (let p of c.value)
        if (Be(p) && p.value) for (let d of r.itemVariables) Ie(d) && l(p.value[d.id], d);
      return;
    }
    a(c, r);
  }
  for (let c of e.variables) Ie(c) && l(t.getControlProp(c.id), c);
}
function Nr(e, t, o, n) {
  let i = new Map(),
    a = new Map();
  Rr(e, t, o, n.routerLocaleById, (c, r, p) => {
    let d = Qe(a, c, () => new Set()),
      u = Qe(i, p, () => new Map()),
      s = u.get(r),
      f = n.previousDependencies?.componentIdsByRichTextValueByVariant.get(p)?.get(r),
      m = s ?? f;
    m || n.checkpoint?.();
    let y = m ?? Ei(r, p);
    u.set(r, y);
    for (let L of y) d.add(L);
  });
  let l = new Map();
  for (let c of o) l.set(c.id, a.get(c.id) ?? new Set());
  return {
    componentIdsByRichTextValueByVariant: ee(
      n.previousDependencies?.componentIdsByRichTextValueByVariant,
      i
    ),
    componentIdsByLocaleId: ee(n.previousDependencies?.componentIdsByLocaleId, l),
  };
}
function Ai(e, t, o, n, i) {
  let a = Nr(e, t, o, i),
    l = i.previousDependencies;
  if (l) {
    let c = l.collectionNodeId === e.id,
      r = Y(l.includedLocaleIds, n),
      p = l.componentIdsByRichTextValueByVariant === a.componentIdsByRichTextValueByVariant,
      d = l.componentIdsByLocaleId === a.componentIdsByLocaleId;
    if (c && r && p && d) return l;
  }
  return { includedLocaleIds: n, collectionNodeId: e.id, ...a };
}
function us({ locales: e, facts: t, previousUsage: o }) {
  let n = ee(
      o?.localeIds,
      e.map((f) => f.id)
    ),
    i = ee(o?.dependenciesByScopeId, t.dependenciesByScopeId),
    a = ee(o?.localizedDependenciesByScopeId, t.localizedDependenciesByScopeId),
    l = ee(o?.cmsDependenciesByItemId, t.cmsDependenciesByItemId),
    c = ee(o?.pageFactsByPageId, t.pageFactsByPageId),
    r = ee(o?.collectionIdentifierById, t.collectionIdentifierById),
    p = ee(o?.routeFactsByRouteId, t.routeFactsByRouteId),
    d = ee(o?.siteSettingsFact, t.siteSettingsFact);
  if (
    o?.localeIds === n &&
    o.dependenciesByScopeId === i &&
    o.localizedDependenciesByScopeId === a &&
    o.cmsDependenciesByItemId === l &&
    o.pageFactsByPageId === c &&
    o.collectionIdentifierById === r &&
    o.routeFactsByRouteId === p &&
    o.siteSettingsFact === d
  )
    return o;
  let s = Ni({
    localeIds: n,
    dependenciesByScopeId: i,
    localizedDependenciesByScopeId: a,
    pageFactsByPageId: c,
    collectionIdentifierById: r,
    itemFactsByItemId: l,
    routeFactsByRouteId: p,
    siteSettingsFact: d,
    previousResult: o?.visibility,
  });
  return {
    localeIds: n,
    dependenciesByScopeId: i,
    localizedDependenciesByScopeId: a,
    cmsDependenciesByItemId: l,
    pageFactsByPageId: c,
    collectionIdentifierById: r,
    routeFactsByRouteId: p,
    siteSettingsFact: d,
    visibility: s,
    reachableDependencyIdsByLocaleId: s.reachableDependencyIdsByLocaleId,
  };
}
function Wi(e) {
  return e ? (e.abTestingParentId ? !0 : e.collectionIdentifier !== void 0) : !1;
}
function Dr(e, t, o, n) {
  let i = o.visibility;
  switch (e.groupType) {
    case "component":
    case "template":
      return !i.reachableDependencyIdsByLocaleId.get(t)?.has(e.nodeId);
    case "collection":
      return !i.visibleCollectionIdsByLocaleId.get(t)?.has(e.nodeId);
    case "settings":
      return e.nodeId !== n ? !1 : i.siteSettingsVisibleByLocaleId.get(t) === !1;
    case "page": {
      let a = o.pageFactsByPageId.get(e.nodeId);
      return Wi(a) ? !i.visiblePageIdsByLocaleId.get(t)?.has(e.nodeId) : Pr(e.nodeId, t, o);
    }
    case "collectionItem":
      return !1;
  }
}
function Pr(e, t, o) {
  return o && o.routeFactsByRouteId.has(e)
    ? !o.visibility.visibleRouteIdsByLocaleId.get(t)?.has(e)
    : !1;
}
function ps(e, t, o, n) {
  return e.map((i) => {
    let a = t.localeIds.filter((f) => Dr(i, f, t, n)),
      l = o?.get(i.nodeId)?.derivedExcludedLocaleIds,
      c = ee(l, a),
      r = c.length > 0 ? c : void 0,
      p = t.pageFactsByPageId.get(i.nodeId),
      d = i.groupType === "page" && Wi(p),
      u = d ? !1 : i.supportsLocaleVisibility,
      s = d ? void 0 : i.includedLocaleIds;
    return i.derivedExcludedLocaleIds === r &&
      i.supportsLocaleVisibility === u &&
      i.includedLocaleIds === s
      ? i
      : { ...i, supportsLocaleVisibility: u, includedLocaleIds: s, derivedExcludedLocaleIds: r };
  });
}
function Gi(e, t) {
  return e.hash !== t || e.needsReview ? "needsReview" : "done";
}
function kr(e) {
  return en(e) || e === "" || Eo(e);
}
function Pt(e, t, o) {
  return t ? Gi(t, o) : kr(e) ? "done" : "new";
}
function Oi(e) {
  let t = we(e) === "rich-text" ? ie(Ee(e)) : Fr(e);
  return I(t);
}
function Fr(e) {
  return typeof e != "string" ? se(e) : Hi(ti(e));
}
function Hi(e) {
  let t = "";
  for (let o of e.childNodes)
    o.nodeName === "#text" ? (t += o.value) : "childNodes" in o && (t += Hi(o));
  return t;
}
function jo() {
  return w.isOn("fastLocalization");
}
var _u = ["new", "needsReview", "done"],
  Mr = "controlPropKey";
function wr(e) {
  return Mr in e;
}
function ju(e) {
  if (e.collectionItemLocaleInclusion && wr(e)) return e.controlPropName;
}
function Zu(e) {
  return "groups" in e;
}
function Er(e) {
  return e.cmsLocalizationDependencies !== void 0;
}
function $i(e, t) {
  return !(
    !e.directSmartComponentIds ||
    !e.localizedSmartComponentIdsByLocaleId ||
    (z(t) && !e.pageVisibilityFact)
  );
}
function Ar(e, t, o) {
  return o ? (k(t) ? Er(e) : oo(t) || X(t) ? $i(e, t) : $(t) || te(t) ? !0 : H(t)) : !0;
}
var no = Symbol("ignoreWebPageCollection"),
  Wr = "collectionNodeId";
function qu(e) {
  return Wr in e;
}
var Gr = { string: !0, richtext: !0, image: !0, enum: !0, link: !0, slug: !0 };
function Or(e) {
  return e in Gr;
}
function ji(e) {
  return Ie(e) && Or(e.type);
}
var Hr = { string: !0, richtext: !0, image: !0, link: !0 };
function Zi(e) {
  return e in Hr;
}
function qi(e) {
  return e
    ? e.type === "richtext"
      ? !0
      : e.type === "RichTextNode"
        ? e.textType === "rich-text"
        : !1
    : !1;
}
function Ki(e) {
  return e?.type === "richtext";
}
function Ku(e) {
  return e.type === "richtext" || e.type === "RichTextNode"
    ? typeof e.richTextValue == "string"
    : !1;
}
function Ko(e) {
  return e ? e.type === "image" || e.type === "FrameNode" : !1;
}
function Yu(e) {
  return e ? e.type === "nodeLink" || e.type === "link" : !1;
}
function Xu(e) {
  return e ? e.type === "RootNode" || e.type === "WebPageNode" : !1;
}
function Qu(e) {
  return e?.type === "slug" || $r(e);
}
function $r(e) {
  return e?.type === "RouteSegmentNode";
}
function Ju(e, t) {
  if (!e) return !1;
  if (
    e.value.includes(`
`)
  )
    return !0;
  let o = e.localizedValues[t.id];
  return je(o)
    ? !!ct(o, { preserveNewLines: !0 }).includes(`
`)
    : !1;
}
function D(e, t, o, n, i, a) {
  return Object.fromEntries(
    t.map((l) => {
      let c = o[l.id];
      if (i?.[l.id]) return [l.id, "warning"];
      if (a) {
        let r = a(l);
        if (r) return [l.id, r];
      }
      return [l.id, Pt(e, c, n)];
    })
  );
}
function Mt(e) {
  return (t) => (e[t.id] ? null : "done");
}
function wt(e, t, o) {
  return (n) => {
    if (v(e) && t) {
      let i = t[n.id];
      if (i) return Pt(e, i, o);
    }
    return null;
  };
}
var x = {};
Object.freeze(x);
function Ur(e, t, o, n, i, a, l) {
  let c = (r, p, d) => {
    if (j(p) || !v(p) || (p.length === 0 && !d)) return;
    let u = I(p),
      s = d ?? x,
      f = D(p, a, s, u);
    l.push({
      type: e.name,
      transformId: e.id,
      keyPath: E(t, r),
      nodeId: i.id,
      scopeId: n.id,
      property: r,
      value: p,
      controlPropKey: o,
      controlPropName: void 0,
      ancestorControlKeyPath: void 0,
      valueWordCount: T(p),
      hash: u,
      localizedValues: s,
      localizedValueStatuses: f,
      managedByPluginButUserEditable: !1,
    });
  };
  (c("truthy", e.truthy, e.truthyLocalized),
    c("falsy", e.falsy, e.falsyLocalized),
    e.fallback && c("fallback", e.fallback.value, e.fallback.valueLocalized));
}
function _r(e, t, o, n, i, a, l, c) {
  if (t.outputType !== "string") return;
  for (let u of t.cases) {
    if (Co(e) && No(e.startValue)) break;
    if (j(u.to) || !v(u.to) || (u.to.length === 0 && !u.toLocalized)) continue;
    let s = I(u.to),
      f = u.toLocalized ?? x,
      m = D(u.to, l, f, s),
      y = E(o, "cases");
    c.push({
      type: "convertFromEnum",
      transformId: t.id,
      keyPath: oe(y, u.id),
      nodeId: a.id,
      scopeId: i.id,
      caseId: u.id,
      isDefaultCase: !1,
      value: u.to,
      ancestorControlKeyPath: void 0,
      controlPropKey: n,
      controlPropName: void 0,
      valueWordCount: T(u.to),
      hash: s,
      localizedValues: f,
      localizedValueStatuses: m,
      managedByPluginButUserEditable: !1,
    });
  }
  if (!t.default || j(t.default) || !v(t.default)) return;
  let r = I(t.default),
    p = t.defaultLocalized ?? x,
    d = D(t.default, l, p, r);
  c.push({
    type: "convertFromEnum",
    transformId: t.id,
    keyPath: E(o, "default"),
    nodeId: a.id,
    scopeId: i.id,
    caseId: null,
    isDefaultCase: !0,
    ancestorControlKeyPath: void 0,
    value: t.default,
    controlPropKey: n,
    controlPropName: void 0,
    valueWordCount: T(t.default),
    hash: r,
    localizedValues: p,
    localizedValueStatuses: d,
    managedByPluginButUserEditable: !1,
  });
}
function Zo(e, t, o, n, i, a, l) {
  if (!(!Io(o.outputType) || o.outputType !== "string")) {
    for (let c of o.transforms)
      if (So(c))
        switch (c.name) {
          case "convertFromEnum": {
            _r(o, c, n, i, e, t, a, l);
            continue;
          }
          case "convertFromBoolean": {
            Ur(c, n, i, e, t, a, l);
            continue;
          }
          case "prefix":
          case "suffix": {
            if (j(c.value) || (c.value.length === 0 && !c.valueLocalized)) continue;
            let r = I(c.value),
              p = c.valueLocalized ?? x,
              d = D(c.value, a, p, r);
            l.push({
              type: c.name,
              transformId: c.id,
              keyPath: oe(n, c.id),
              controlPropKey: i,
              controlPropName: void 0,
              ancestorControlKeyPath: void 0,
              nodeId: t.id,
              scopeId: e.id,
              value: c.value,
              valueWordCount: T(c.value),
              hash: r,
              localizedValues: p,
              localizedValueStatuses: d,
              managedByPluginButUserEditable: !1,
            });
            continue;
          }
          default:
        }
  }
}
function jr(e, t, o, n, i, a) {
  if (U(o.textContent)) {
    if (!W(e, o, "textContent")) return;
    Zo(t, o, o.textContent, o.id, o.id, n, i);
    return;
  }
  if (Q(o.htmlContent) || Q(o.textContent)) return;
  let l = W(e, o, "html"),
    c = W(e, o, "htmlLocalized");
  if (!l && !c) return;
  let r = o.html,
    p = se(r),
    d = we(r),
    u = a === "canvasHtmlAsTextContentIfPossible" ? d : "rich-text",
    s = Ee(r),
    f = u === "rich-text" ? ie(s) : p;
  if (u === "text" && !c && yn(o)) {
    let g = e.get(o.originalid);
    if (g && se(g.html) === p) return;
  }
  let m = Oi(r),
    y = o.htmlLocalized ?? x,
    L = D(f, n, y, m);
  i.push({
    type: "RichTextNode",
    keyPath: Ho(o.id),
    nodeId: o.id,
    scopeId: t.id,
    value: f,
    richTextValue: s,
    valueWordCount: T(f, !0),
    textType: u,
    hash: m,
    localizedValues: y,
    localizedValueStatuses: L,
    managedByPluginButUserEditable: !1,
    inherited: !c,
  });
}
function Ui(e) {
  if (te(e)) return "RootNode";
  if (z(e)) return "WebPageNode";
  H(e);
}
function _i(e, t, o, n) {
  let i = {};
  for (let a of t) {
    let l = o[a.id];
    if (!l || !v(l.value) || !l.value) continue;
    let c = Fo({ collectionData: n, componentLoader: e, type: "id", value: l.value });
    c && (i[a.id] = c);
  }
  return i;
}
function Yi(e, t, o, n, i, a) {
  let l = null;
  if (
    (z(n) && (l = t.dataForIdentifier(n.dataIdentifier)), n.webMetadata?.title || n.titleLocalized)
  ) {
    let c = n.webMetadata?.title ?? e.root.webMetadata?.title ?? "",
      r = I(c),
      p = n.titleLocalized ?? x,
      d = _i(t, i, p, l),
      u = D(c, i, p, r, d);
    a.push({
      type: Ui(n),
      keyPath: `${n.id}_title`,
      nodeId: n.id,
      scopeId: o.id,
      value: c,
      valueWordCount: T(c),
      hash: r,
      localizedValues: p,
      localizedValueStatuses: u,
      managedByPluginButUserEditable: !1,
      key: "title",
      dataIdentifier: rt(n) ? n.dataIdentifier : void 0,
      warnings: d,
    });
  }
  if (n.webMetadata?.description || n.descriptionLocalized) {
    let c = n.webMetadata?.description ?? e.root.webMetadata?.description ?? "",
      r = I(c),
      p = n.descriptionLocalized ?? x,
      d = _i(t, i, p, l),
      u = D(c, i, p, r, d);
    a.push({
      type: Ui(n),
      keyPath: `${n.id}_description`,
      nodeId: n.id,
      scopeId: o.id,
      value: c,
      valueWordCount: T(c),
      hash: r,
      localizedValues: p,
      localizedValueStatuses: u,
      managedByPluginButUserEditable: !1,
      key: "description",
      dataIdentifier: rt(n) ? n.dataIdentifier : void 0,
      warnings: d,
    });
  }
}
function Zr(e, t, o, n, i) {
  if (!In(o) || !v(o.fillImage) || o.fillImage.length === 0) return;
  let a = W(e, o, "fillImage"),
    l = W(e, o, "fillImageLocalized"),
    c = W(e, o, "altAttribute"),
    r = W(e, o, "altAttributeLocalized");
  if (!a && !l && !c && !r) return;
  let p = o.altAttribute ?? Se,
    d = vo(o.altAttribute),
    u = o.altAttributeLocalized ?? x,
    s = o.fillImage,
    f = I(s),
    m = o.fillImageLocalized ?? x,
    y = D(p, n, u, d, void 0, wt(s, m, f));
  i.push({
    type: "FrameNode",
    keyPath: $o(o.id),
    nodeId: o.id,
    scopeId: t.id,
    value: p,
    valueWordCount: T(p),
    hash: d,
    localizedValues: u,
    localizedValueStatuses: y,
    managedByPluginButUserEditable: !1,
    inherited: !r,
    supportsAlt: !0,
    image: s,
    imageHash: f,
    imageLocalizedValues: m,
    imageInherited: !l,
    positionX: ke(o.fillImagePositionX) ? o.fillImagePositionX : void 0,
    positionY: ke(o.fillImagePositionY) ? o.fillImagePositionY : void 0,
    supportsFocalPoint: !0,
  });
}
function Xi(e, t, o, n) {
  if (!w.isOn("localizedLinks")) return;
  let i = t.getLink();
  if (!ge(i)) return;
  let a = i.url,
    l = I(a),
    c = t.linkLocalized ?? x,
    r = D(a, o, c, l, void 0, Mt(c));
  n.push({
    type: "nodeLink",
    keyPath: `${t.id}_linkLocalized`,
    nodeId: t.id,
    scopeId: e.id,
    value: a,
    valueWordCount: a ? 1 : 0,
    hash: l,
    localizedValues: c,
    localizedValueStatuses: r,
    managedByPluginButUserEditable: !1,
    aiTranslationDisabled: !0,
  });
}
function qr(e, t, o, n, i) {
  (Zr(e, t, o, n, i), Xi(t, o, n, i));
}
function qo(e) {
  return !!(Zi(e) || e === "array" || e === "object");
}
function Kr(e) {
  if (z(e) && Pe(e)) return e.layoutTemplateIdentifier;
  if (_(e)) return e.codeComponentIdentifier;
}
function Yr(e, t, o, n, i, a, l) {
  let c = Kr(n);
  if (!c) return;
  let r = t.componentForIdentifier(c);
  if ((Wo(c, r !== null, () => Object.values(n.getRawControlProps()).map((u) => u?.type)), !r))
    return;
  let p = n.getControlProps(r.properties);
  function d(u, s, f, m) {
    let y = s.type;
    if (y === "array" && ye(s.value)) {
      if (f.type !== "array") return;
      let L = f.control;
      for (let g of s.value) {
        if (!qo(g.type)) continue;
        let C = oe(m, g.id);
        d(u, g, L, C);
      }
    }
    if (y === "object" && K(s.value)) {
      if (f.type !== "object") return;
      for (let L in s.value) {
        let g = s.value[L];
        if (!g || !qo(g.type)) continue;
        let C = E(m, L),
          h = f.controls[L];
        h && d(u, g, h, C);
      }
    }
    if (Zi(y))
      switch (y) {
        case "string": {
          if (
            !W(e, n, ne(u)) ||
            (f.type === "string" && (f.preventLocalization || (f.optional && Jt(s.value)))) ||
            (U(s.value) && Zo(o, n, s.value, E(n.id, u), u, i, a), !v(s.value))
          )
            break;
          let L = s.value,
            g = I(L),
            C = s.valueLocalized ?? x,
            h = D(L, i, C, g);
          a.push({
            type: "string",
            keyPath: Te(n.id, u, m),
            controlPropKey: u,
            controlPropName: f.title || Le(u),
            ancestorControlKeyPath: m,
            nodeId: n.id,
            scopeId: o.id,
            value: L,
            valueWordCount: T(L),
            hash: g,
            localizedValues: C,
            localizedValueStatuses: h,
            managedByPluginButUserEditable: !1,
          });
          break;
        }
        case "link": {
          if (
            !w.isOn("localizedLinks") ||
            !W(e, n, ne(u)) ||
            (U(s.value) && Zo(o, n, s.value, E(n.id, u), u, i, a), !ge(s.value))
          )
            break;
          let L = s.value.url,
            g = I(L),
            C = s.valueLocalized ?? x,
            h = D(L, i, C, g, void 0, Mt(C));
          a.push({
            type: "link",
            keyPath: Te(n.id, u, m),
            controlPropKey: u,
            controlPropName: f.title || Le(u),
            ancestorControlKeyPath: m,
            nodeId: n.id,
            scopeId: o.id,
            value: L,
            valueWordCount: L ? 1 : 0,
            hash: g,
            localizedValues: C,
            localizedValueStatuses: h,
            managedByPluginButUserEditable: !1,
            aiTranslationDisabled: !0,
          });
          break;
        }
        case "richtext": {
          if (
            y !== "richtext" ||
            !J(s.value) ||
            (f.type === "richtext" && f.preventLocalization) ||
            !W(e, n, ne(u))
          )
            break;
          let L = s.value,
            g = ie(L),
            C = eo(L, t),
            h = s.valueLocalized ?? x,
            V = D(g, i, Xe(h, L, C), C);
          a.push({
            type: "richtext",
            keyPath: Te(n.id, u, m),
            controlPropKey: u,
            controlPropName: f.title || Le(u),
            ancestorControlKeyPath: m,
            nodeId: n.id,
            scopeId: o.id,
            richTextValue: L,
            value: g,
            valueWordCount: T(g, !0),
            hash: C,
            localizedValues: h,
            localizedValueStatuses: V,
            managedByPluginButUserEditable: !1,
            contentType: void 0,
            isCollectionControlProp: !1,
          });
          break;
        }
        case "image": {
          if (
            !s ||
            s.type !== "image" ||
            !v(s.value) ||
            (f.type !== "responsiveimage" && f.type !== "image") ||
            !W(e, n, ne(u))
          )
            break;
          let L = f.type === "responsiveimage",
            g = s.alt ?? Se,
            C = I(g),
            h = L ? (s.altLocalized ?? x) : x,
            V = s.value,
            b = I(V),
            B = s.valueLocalized ?? x,
            P = D(g, i, h, C, void 0, wt(V, B, b)),
            M = f.type === "responsiveimage";
          a.push({
            type: "image",
            keyPath: Te(n.id, u, m),
            controlPropKey: u,
            controlPropName: f.title || Le(u),
            ancestorControlKeyPath: m,
            nodeId: n.id,
            scopeId: o.id,
            value: g,
            valueWordCount: T(g),
            hash: C,
            localizedValues: h,
            localizedValueStatuses: P,
            managedByPluginButUserEditable: !1,
            supportsAlt: L,
            image: V,
            imageHash: b,
            imageLocalizedValues: B,
            supportsFocalPoint: M,
            positionX: M ? s.positionX : void 0,
            positionY: M ? s.positionY : void 0,
          });
          break;
        }
        default:
      }
  }
  for (let u in p) {
    let s = p[u];
    if (!s) continue;
    l && W(e, n, ne(u)) && l.addControlProp(s);
    let f = r.properties[u];
    f && d(u, s, f);
  }
}
function Xr(e, t, o, n) {
  switch (t.bindingType) {
    case "form": {
      let i = t.formSelectOptions;
      if (!i || i.length === 0) return;
      for (let a of i) {
        let l = a.title;
        if (!l) continue;
        let c = a.titleLocalized ?? x,
          r = I(l),
          p = D(l, o, c, r);
        n.push({
          type: "FormSelectNode",
          keyPath: `${t.id}_${a.id}`,
          nodeId: t.id,
          optionId: a.id,
          scopeId: e.id,
          value: l,
          valueWordCount: T(l),
          hash: r,
          localizedValues: c,
          localizedValueStatuses: p,
          managedByPluginButUserEditable: !1,
        });
      }
      break;
    }
    case "variable": {
      if (!t.variableBinding || !Do(e) || !Po(e)) return;
      let i = e.getVariable(t.variableBinding.id);
      if (!i) return;
      (Vo(i, Ao(e)) &&
        n.push(kt(t, e, o, "allItemsLabel", t.allItemsLabelWithDefault, t.allItemsLabelLocalized)),
        i.type === "boolean" &&
          (n.push(
            kt(
              t,
              e,
              o,
              "booleanTrueLabel",
              t.booleanTrueLabelWithDefault,
              t.booleanTrueLabelLocalized
            )
          ),
          n.push(
            kt(
              t,
              e,
              o,
              "booleanFalseLabel",
              t.booleanFalseLabelWithDefault,
              t.booleanFalseLabelLocalized
            )
          )));
      break;
    }
    default:
      H(t.bindingType);
  }
}
function kt(e, t, o, n, i, a) {
  let l = a ?? x,
    c = I(i),
    r = D(i, o, l, c);
  return {
    type: "formSelectGenericOption",
    keyPath: `${e.id}_${n}`,
    nodeId: e.id,
    key: n,
    scopeId: t.id,
    value: i,
    valueWordCount: T(i),
    hash: c,
    localizedValues: l,
    localizedValueStatuses: r,
    managedByPluginButUserEditable: !1,
  };
}
function Qr(e, t, o, n, i) {
  let a = `${o.id}_placeholder`;
  if (Q(o.formInputPlaceholder)) {
    if (j(o.formInputPlaceholder) || !W(e, o, "formInputPlaceholder")) return;
    Zo(t, o, o.formInputPlaceholder, a, o.id, n, i);
    return;
  }
  if (!o.formInputPlaceholder || !W(e, o, "formInputPlaceholder")) return;
  let l = I(o.formInputPlaceholder),
    c = o.formInputPlaceholderLocalized ?? x;
  i.push({
    keyPath: a,
    type: "FormPlainTextInputNode",
    nodeId: o.id,
    scopeId: t.id,
    value: o.formInputPlaceholder,
    valueWordCount: T(o.formInputPlaceholder),
    hash: I(o.formInputPlaceholder),
    localizedValues: c,
    localizedValueStatuses: D(o.formInputPlaceholder, n, c, l),
    managedByPluginButUserEditable: !1,
  });
}
function Jr(e, t, o, n, i, a, l, c, r) {
  (c?.(),
    _(n) && r?.addIdentifier(n.codeComponentIdentifier),
    Dn(n) &&
      n.customCursorType === "component" &&
      r?.addSmartComponentId(n.customCursorSmartComponentId),
    z(n) && Yi(e, t, o, n, i, a),
    Ne(n) && jr(e, o, n, i, a, l),
    (_(n) || z(n)) && Yr(e, t, o, n, i, a, r),
    mo(n) && qr(e, o, n, i, a),
    (cn(n) || dn(n)) && Xi(o, n, i, a),
    $e(n) && Qr(e, o, n, i, a),
    Ue(n) && Xr(o, n, i, a));
}
function Qi(e, t) {
  return t
    ? `r:${e.cache.localizationSourceRevision}-${t.cache.localizationSourceRevision}`
    : `r:${e.cache.localizationSourceRevision}`;
}
function Ji(e, t) {
  return t
    ? `t:${e.cache.localizationTranslationRevision}-${t.cache.localizationTranslationRevision}`
    : `t:${e.cache.localizationTranslationRevision}`;
}
function ea(e, t) {
  return t ? `u:${e.update}-${t.update}` : `u:${e.update}`;
}
function oa(e) {
  return e !== "canvasHtmlAsHtml";
}
function ta(e) {
  return jo() && !te(e);
}
function na(e) {
  return w.isOn("localizationProgressSummaries") && e.isDataTree();
}
function Yo(e) {
  return !w.isOn("localizationProgressSummaries") && e.isDataTree();
}
function el(e, t) {
  let o = e.get("originalid");
  if (!o || (t.add(o), an(e.id, o))) return;
  let n = e.get("replicaInfo")?.inheritsFrom;
  n && t.add(n);
}
function ol(e, t) {
  De(e) && (t.add(e.originalid), mn(e) && t.add(e.replicaInfo.inheritsFrom));
}
function tl(e, t, o) {
  if (!o) return [];
  let n = new Set();
  for (let i of o) {
    let a = e.getCanvasScopeNodeFor(e.get(i));
    a && a.id !== t.id && n.add(a.id);
  }
  return Array.from(n);
}
function ia(e, t) {
  let o = [];
  for (let n of t) {
    let i = e.get(n);
    if (!i) return;
    o.push(`${i.cache.localizationSourceRevision}:${i.cache.localizationTranslationRevision}`);
  }
  return o.join(",");
}
function Xo(e, t) {
  return Array.from(t, (o) => [o, e.getDefinitionHash(o)]);
}
var nl = [];
function ae(e, t) {
  if (e) for (let [o, n] of t) e.set(o, n);
}
var Z = Qt("localization:cache");
function il(e, t, o, n, i, a, l, c, r, p, d, u) {
  if (!oa(p) || t.mutable || o?.mutable) return;
  let s = t.cache.localizationSourceGroup;
  if (!s) return;
  let f = ta(t),
    m,
    y;
  if (
    (f
      ? ((m = s.sourceRevision !== Qi(t, o) || s.translationRevision !== Ji(t, o)),
        (y = s.parentSourceOwnRevision !== l))
      : ((m = s.sourceRevision !== ea(t, o)), (y = s.parentVariables !== a)),
    m)
  ) {
    Z.trace("Stale cache for", t.id, "->", "revision changed");
    return;
  }
  if (y) {
    Z.trace("Stale cache for", t.id, "->", "parent revision / variables changed");
    return;
  }
  if (s.locales !== n) {
    Z.trace("Stale cache for", t.id, "->", "Locales changed");
    return;
  }
  if (!Ze(s.subGroups, c)) {
    Z.trace("Stale cache for", t.id, "->", "Subgroups changed");
    return;
  }
  if (!Ze(s.settings, r)) {
    Z.trace("Stale cache for", t.id, "->", "Settings changed");
    return;
  }
  if (s.duplicateSlugLocaleIds !== d) {
    Z.trace("Stale cache for", t.id, "->", "Duplicate slugs changed");
    return;
  }
  if (s.isNotFoundPage !== u) {
    Z.trace("Stale cache for", t.id, "->", "Custom 404 page changed");
    return;
  }
  for (let [L, g] of s.loaderDependencies)
    if (i.getDefinitionHash(L) !== g) {
      Z.trace("Stale cache for", t.id, "->", "Component dependency", L, "changed");
      return;
    }
  if (qe(e, t) && s.localeConfig !== t.localeConfig) {
    Z.trace("Stale cache for", t.id, "->", "Locale config changed");
    return;
  }
  if (na(e)) {
    let L = zt(e, t.id);
    if (L === void 0 || s.scopeChecksum !== L) {
      Z.trace("Stale cache for", t.id, "->", "Scope checksum changed or unavailable");
      return;
    }
    if (o) {
      let g = e.getSubtreeChecksum(o.id);
      if (g === void 0 || s.additionalDependencyChecksum !== g) {
        Z.trace(
          "Stale cache for",
          t.id,
          "->",
          "Additional dependency checksum changed or unavailable"
        );
        return;
      }
    }
  }
  if (
    Yo(e) &&
    (s.replicaSourceScopeIds === void 0 ||
      s.replicaSourceScopeRevision !== ia(e, s.replicaSourceScopeIds))
  ) {
    Z.trace("Stale cache for", t.id, "->", "Replica source scope revision changed or unavailable");
    return;
  }
  return s;
}
function io(e, t, o, n, i, a, l, c, r, p, d, u, s, f) {
  let m = il(e, t, o, n, i, a, l, c, r, p, s, f);
  if (m) {
    let L = Ar(m, t, d),
      g = u === no || m.includesWebPage === u;
    if (L && g) return (fi(m.unresolvedLocalizableCount), m);
  }
  let y = d?.collection;
  y && (y.allScopesCached = !1);
}
function ao(e, t, o) {
  let {
    additionalDependencyNode: n,
    group: i,
    locales: a,
    loaderDependencies: l,
    unresolvedLocalizableCount: c,
    parentVariables: r,
    parentSourceOwnRevision: p,
    subGroups: d,
    settings: u,
    duplicateSlugLocaleIds: s,
    richTextBehavior: f,
    includesWebPage: m,
    pageItems: y,
    slugSource: L,
    isNotFoundPage: g,
    directSmartComponentIds: C,
    localizedSmartComponentIdsByLocaleId: h,
    cmsLocalizationDependencies: V,
    pageVisibilityFact: b,
    replicaSourceNodeIds: B,
  } = o;
  if (!oa(f) || t.mutable || n?.mutable) return;
  let P, M;
  if (Yo(e) && ((P = tl(e, t, B)), (M = ia(e, P)), M === void 0)) return;
  let q, O;
  if (
    na(e) &&
    ((q = zt(e, t.id)), q === void 0 || (n && ((O = e.getSubtreeChecksum(n.id)), O === void 0)))
  )
    return;
  let re = qe(e, t),
    le,
    ue;
  (ta(t) ? ((le = Qi(t, n)), (ue = Ji(t, n))) : ((le = ea(t, n)), (ue = le)),
    (t.cache.localizationSourceGroup = {
      sourceRevision: le,
      translationRevision: ue,
      scopeChecksum: q,
      additionalDependencyChecksum: O,
      replicaSourceScopeIds: P,
      replicaSourceScopeRevision: M,
      locales: a,
      loaderDependencies: l,
      unresolvedLocalizableCount: c,
      parentVariables: r,
      parentSourceOwnRevision: p,
      group: i,
      localeConfig: re ? t.localeConfig : void 0,
      subGroups: d,
      settings: u,
      duplicateSlugLocaleIds: s,
      includesWebPage: m,
      pageItems: y,
      slugSource: L,
      isNotFoundPage: g,
      directSmartComponentIds: C,
      localizedSmartComponentIdsByLocaleId: h,
      cmsLocalizationDependencies: V,
      pageVisibilityFact: b,
    }));
}
function al(e) {
  let t = e.get(Fn);
  return nt(t) && t.parentid === e.root.id;
}
function rl(e) {
  return z(e) ? "page" : ce(e) ? "template" : "component";
}
function ll(e, t, o, n) {
  let i = o.resolveValue("name") ?? "Unknown",
    a = z(o) ? It(e, t, o) : i;
  if (!n) return a;
  let l = o.resolveValue("name") || Ke(t, o);
  return `${a} \xB7 ${l}`;
}
function cl(e, t, o, n, i, a) {
  let l = a.length === 0,
    c = z(o) && al(e);
  if (l && !c) return;
  let r = !n && qe(e, o);
  if (l && !(c && r)) return;
  let d = ll(e, t, o, n),
    u = rl(o);
  return {
    type: "sourceGroup",
    name: d,
    groupType: u,
    nodeId: o.id,
    supportsLocaleVisibility: r,
    supportsLocaleExclusion: ft(e, o),
    includedLocaleIds: Me(e, i),
    fallbackLocaleIds: ko(e, i),
    items: a,
  };
}
function aa(e, t, o, n, i, a, l, c) {
  if (t) {
    let p = e.fastWalk();
    return (d, u, s, f) => {
      let m = p.next();
      return m.done ? !1 : (i && el(m.value, a), Vi(d, u, s, m.value, f, o, n, l, c), !0);
    };
  }
  let r = e.walk();
  return (p, d, u, s) => {
    let f = r.next();
    return f.done ? !1 : (i && ol(f.value, a), Jr(p, d, u, f.value, s, o, n, l, c), !0);
  };
}
function dl(e, t) {
  if (!(!z(t) || t.abTestingParentId === void 0))
    return e.getNodeWithTrait(t.abTestingParentId, z) ?? void 0;
}
function sl(e, t, o, n, i, a, l) {
  let { loaderDependenciesByIdentifier: c, dependencies: r } = l ?? {},
    p = n ?? o,
    d = io(e, o, n, i, t, F, F, void 0, void 0, a, r, no);
  if (d)
    return (
      ae(c, d.loaderDependencies),
      to(
        e,
        o,
        d.directSmartComponentIds,
        d.localizedSmartComponentIdsByLocaleId,
        r,
        p,
        d.pageVisibilityFact
      ),
      d
    );
}
function ul(e, t, o, n, i, a, l, c, r, p, d) {
  let { loaderDependenciesByIdentifier: u, dependencies: s } = d ?? {},
    f = o ?? t,
    m = Nt(p),
    y = Dt(p);
  ae(u, l);
  let L = to(e, t, m, y, s, f);
  ao(e, t, {
    additionalDependencyNode: o,
    group: a,
    locales: n,
    loaderDependencies: l,
    unresolvedLocalizableCount: c,
    parentVariables: F,
    parentSourceOwnRevision: F,
    richTextBehavior: i,
    directSmartComponentIds: m,
    localizedSmartComponentIdsByLocaleId: y,
    pageVisibilityFact: L,
    replicaSourceNodeIds: r,
  });
}
function ra(e, t, o, n, i, a, l, c) {
  var b = [];
  try {
    let { checkpoint: r, dependencies: p } = c ?? {};
    r?.();
    let d = z(o) && o.abTestingParentId !== void 0;
    let u = dl(e, o);
    let s = u ?? o;
    if (Pl(e, o) && !d) return;
    let f = sl(e, t, o, u, n, a, c);
    if (f) {
      f.group && i.push(f.group);
      return;
    }
    let m = [];
    let y;
    let L = Rt(p, r);
    let g = Yo(e);
    let C = new Set();
    let h = new Set();
    let V = pe(b, ze());
    t.trackEntityReads(h, () => {
      let q = aa(o, l, m, a, g, C, r, L),
        O = !0;
      for (; O;) O = q(e, t, o, n);
      ((y = cl(e, t, o, d, s, m)), y && i.push(y));
    });
    ul(e, o, u, n, a, y, Xo(t, h), V.lookups.unresolvedLocalizableCount, C, L, c);
  } catch (B) {
    var P = B,
      M = !0;
  } finally {
    fe(b, P, M);
  }
}
function xe(e, t, o) {
  return o ? `${e}.${t}.${o}` : `${e}.${t}`;
}
function ep(e, t = e.collectionItemId) {
  if (e.type === "collectionField") return xe(t, e.variableId);
  if (e.type === "arrayItemField") {
    let o = oe(void 0, e.arrayItemId),
      n = E(o, e.variableId);
    return xe(t, e.arrayVariableId, n);
  }
  return H(e);
}
function pl(e) {
  return ct(e).length;
}
function Ft(e, t, o) {
  let n = o.required,
    i = o.type === "link" ? void 0 : o.options?.maxLength;
  if (!n && !me(i)) return;
  let a = {};
  for (let l of e) {
    let c = t[l.id];
    if (!je(c)) continue;
    let r = pl(c);
    n && r === 0
      ? (a[l.id] = { message: si(o.name), label: "Required" })
      : me(i) && r > i && (a[l.id] = { message: ui(r, i), label: "Too long" });
  }
  return a;
}
function la(e, t, o) {
  let n = [];
  for (let i of e) {
    let a = t[i.id];
    if (!je(a) || !v(a.value)) continue;
    let c = o[i.id]?.get(a.value);
    c && c > 1 && n.push(i.id);
  }
  return n;
}
function ca(e, t) {
  let o = {};
  for (let n of e) o[n] = { message: t, label: "Duplicate" };
  return o;
}
function fl(e, t, o, n) {
  let i = e.getSlugVariable(),
    a = i ? t.getControlProp(i.id) : void 0;
  return a?.type !== "string" || !a.valueLocalized ? "" : la(o, a.valueLocalized, n).join(",");
}
function ml(e, t, o, n, i, a, l, c, r, p) {
  let d = l.type;
  switch (d) {
    case "string": {
      if (Ro(l)) return;
      let u;
      if (r) {
        if (r.type !== d || !v(r.value)) return;
        u = r.value;
      } else {
        if (An(l)) return;
        u = l.initialValue;
      }
      let s = I(u),
        f = r?.valueLocalized ?? x,
        m = Ft(i, f, l),
        y = D(u, i, f, s, m);
      return {
        type: "string",
        keyPath: xe(n.id, c, a),
        nodeId: n.id,
        scopeId: o,
        controlPropKey: c,
        controlPropName: l.name,
        ancestorControlKeyPath: a,
        value: u,
        valueWordCount: T(u),
        hash: s,
        localizedValues: f,
        localizedValueStatuses: y,
        managedByPluginButUserEditable: l.userEditable ?? !1,
        warnings: m,
      };
    }
    case "link": {
      if (!r || r.type !== d || !ge(r.value) || !w.isOn("localizedLinks")) return;
      let u = r.value.url,
        s = I(u),
        f = r?.valueLocalized ?? x,
        m = Ft(i, f, l),
        y = D(u, i, f, s, m);
      return {
        type: "link",
        keyPath: xe(n.id, c, a),
        nodeId: n.id,
        scopeId: o,
        controlPropKey: c,
        controlPropName: l.name,
        ancestorControlKeyPath: a,
        value: u,
        valueWordCount: u ? 1 : 0,
        hash: s,
        localizedValues: f,
        localizedValueStatuses: y,
        managedByPluginButUserEditable: l.userEditable ?? !1,
        warnings: m,
        aiTranslationDisabled: !0,
      };
    }
    case "slug": {
      if (e.root.translatePagePaths === "no" || !r) return;
      (S(r.type === "string", "expected slug controlType to be a string"),
        S(v(r.value), "expected slug value to be a string"));
      let u = r.value,
        s = I(u),
        f = r?.valueLocalized ?? x,
        m = ca(la(i, f, p), "Each item in the collection must have a unique slug"),
        y = D(u, i, f, s, m, e.root.translatePagePaths === "legacy" ? Mt(f) : void 0);
      return {
        type: "slug",
        keyPath: xe(n.id, c, a),
        controlPropKey: c,
        controlPropName: l.name,
        ancestorControlKeyPath: a,
        nodeId: n.id,
        scopeId: o,
        value: u,
        valueWordCount: T(u),
        hash: s,
        localizedValues: f,
        localizedValueStatuses: y,
        managedByPluginButUserEditable: l.userEditable ?? !1,
        warnings: m,
        aiTranslationDisabled: !e.root.translatePagePathsWithAI,
        collectionItemIsDraft: n.isDraft ?? !1,
      };
    }
    case "richtext": {
      let u;
      if (Ro(l)) return;
      if (r) {
        if (r.type !== d || !J(r.value)) return;
        u = r.value;
      } else u = l.initialValue;
      let s = ie(u),
        f = eo(u, t),
        m = r?.valueLocalized ?? x,
        y = Ft(i, m, l),
        L = D(s, i, Xe(m, u, f), f, y);
      return {
        type: "richtext",
        keyPath: xe(n.id, c, a),
        nodeId: n.id,
        scopeId: o,
        controlPropKey: c,
        controlPropName: l.name,
        ancestorControlKeyPath: a,
        richTextValue: u,
        value: s,
        valueWordCount: T(s, !0),
        hash: f,
        localizedValues: m,
        localizedValueStatuses: L,
        managedByPluginButUserEditable: l.userEditable ?? !1,
        warnings: y,
        contentType: l.type === "richtext" ? l.contentType : void 0,
        isCollectionControlProp: !0,
      };
    }
    case "image": {
      let u;
      if (r) {
        if (r.type !== d || !v(r.value)) return;
        u = r.value;
      } else {
        if (!v(l.initialValue)) return;
        u = l.initialValue;
      }
      let s = I(u),
        f = r?.valueLocalized ?? x,
        m = r?.alt ?? Se,
        y = I(m),
        L = r?.altLocalized ?? x,
        g = D(m, i, L, y, void 0, wt(u, f, s));
      return {
        type: "image",
        keyPath: xe(n.id, c, a),
        nodeId: n.id,
        scopeId: o,
        controlPropKey: c,
        controlPropName: l.name,
        ancestorControlKeyPath: a,
        value: m,
        valueWordCount: T(m),
        hash: y,
        localizedValues: L,
        localizedValueStatuses: g,
        supportsAlt: !0,
        image: u,
        imageHash: s,
        imageLocalizedValues: f,
        managedByPluginButUserEditable: l.userEditable ?? !1,
        supportsFocalPoint: !0,
        positionX: r?.positionX,
        positionY: r?.positionY,
      };
    }
    case "enum":
      return;
    default:
  }
}
function yl(e, t, o, n, i, a, l) {
  let c = n.id;
  function r(p, d, u, s) {
    if (d && d.type === "array") {
      if (u.type !== "array" || Q(d.value)) return;
      for (let m of d.value) {
        if (!qo(m.type) || !Be(m) || !m.value) continue;
        let y = oe(s, m.id);
        for (let L of u.itemVariables) {
          if (!Ie(L)) continue;
          let g = m.value[L.id];
          if (!g || !qo(g.type)) continue;
          let C = E(y, L.id);
          r(p, g, L, C);
        }
      }
    }
    if (!ji(u)) return;
    let f = ml(e, t, c, n, i, s, u, p, d, l);
    f && a.push({ ...f, collectionItemLocaleInclusion: { localeConfig: n.localeConfig } });
  }
  for (let p of o.variables) {
    if (!Ie(p)) continue;
    let d = n.getControlProp(p.id);
    r(p.id, d, p);
  }
}
var da = To((e, t) => ({ translatePagePaths: e, translatePagePathsWithAI: t }));
function sa(e, t, o, n, i, a, l, c) {
  let { checkpoint: r, loaderDependenciesByIdentifier: p, dependencies: d } = c ?? {};
  r?.();
  let u = da(e.root.translatePagePaths, e.root.translatePagePathsWithAI),
    s = n.cache.localizationSourceGroup?.cmsLocalizationDependencies,
    f = fl(o, n, i, a),
    m = io(
      e,
      n,
      void 0,
      i,
      t,
      o.variables,
      o.cache.localizationSourceOwnRevision,
      void 0,
      u,
      void 0,
      d,
      no,
      f
    );
  if (m) {
    ae(p, m.loaderDependencies);
    let V = d?.collection;
    (V &&
      m.cmsLocalizationDependencies &&
      V.facts.cmsDependenciesByItemId.set(n.id, m.cmsLocalizationDependencies),
      m.group && l.push(m.group));
    return;
  }
  let y = Me(e, n),
    { group: L, loaderDependencies: g, unresolvedLocalizableCount: C } = Ll(e, t, o, n, i, y, a);
  L && l.push(L);
  let h;
  if (d) {
    let V = { routerLocaleById: d.routerLocaleById, checkpoint: r, previousDependencies: s };
    h = Ai(o, n, i, y, V);
  }
  (h && d?.collection && d.collection.facts.cmsDependenciesByItemId.set(n.id, h),
    ae(p, g),
    ao(e, n, {
      group: L,
      locales: i,
      loaderDependencies: g,
      unresolvedLocalizableCount: C,
      parentVariables: o.variables,
      parentSourceOwnRevision: o.cache.localizationSourceOwnRevision,
      settings: u,
      duplicateSlugLocaleIds: f,
      cmsLocalizationDependencies: h,
    }));
}
function Ll(e, t, o, n, i, a, l) {
  var s = [];
  try {
    let c = [];
    let r = ko(e, n);
    let p = new Set();
    let d = pe(s, ze());
    t.trackEntityReads(p, () => {
      yl(e, t, o, n, i, c, l);
    });
    let u;
    if (c.length > 0) {
      for (let L of c) L.insetLevel = 1;
      u = {
        type: "sourceGroup",
        groupType: "collectionItem",
        collectionName: o.resolveValue("name") ?? "Unknown",
        collectionNodeId: o.id,
        supportsLocaleVisibility: !0,
        supportsLocaleExclusion: !0,
        includedLocaleIds: a,
        fallbackLocaleIds: r,
        name: wo(o, n) ?? "Unknown",
        nodeId: n.id,
        items: c,
      };
    }
    return {
      group: u,
      loaderDependencies: Xo(t, p),
      unresolvedLocalizableCount: d.lookups.unresolvedLocalizableCount,
    };
  } catch (f) {
    var m = f,
      y = !0;
  } finally {
    fe(s, m, y);
  }
}
function gl(e, t, o, n) {
  let i = o.name,
    a = I(i),
    l = o.nameLocalized ?? x,
    c = D(i, n, l, a);
  return {
    type: "enum",
    keyPath: `${t.id}_${o.id}`,
    nodeId: t.id,
    scopeId: e.root.id,
    variableId: t.id,
    enumCaseId: o.id,
    value: i,
    valueWordCount: T(i),
    hash: a,
    localizedValues: l,
    localizedValueStatuses: c,
    managedByPluginButUserEditable: !1,
  };
}
function ua(e, t, o) {
  let n = Zn.get(e);
  if (!n) return;
  let i = [];
  for (let a of n.children)
    if (!(!go(a) || a.preventLocalization)) for (let l of a.cases) i.push(gl(e, a, l, t));
  i.length !== 0 &&
    o.push({
      type: "sourceGroup",
      groupType: "settings",
      name: "Shared options",
      nodeId: n.id,
      supportsLocaleVisibility: !1,
      supportsLocaleExclusion: !1,
      includedLocaleIds: void 0,
      fallbackLocaleIds: void 0,
      items: i,
    });
}
function Sl(e, t, o, n) {
  let i = o.name,
    a = I(i),
    l = o.nameLocalized ?? x,
    c = D(i, n, l, a);
  return {
    type: "enum",
    keyPath: `${e.id}_${t.id}_${o.id}`,
    nodeId: e.id,
    scopeId: e.id,
    variableId: t.id,
    enumCaseId: o.id,
    value: i,
    valueWordCount: T(i),
    hash: a,
    localizedValues: l,
    localizedValueStatuses: c,
    managedByPluginButUserEditable: !1,
  };
}
function Il(e, t) {
  let o = e.variables.filter(ji),
    n = [];
  for (let i of o) {
    let a = i.type;
    switch (a) {
      case "enum": {
        if (Ro(i)) break;
        for (let l of i.cases) n.push(Sl(e, i, l, t));
        break;
      }
      case "string":
      case "richtext":
      case "image":
      case "link":
      case "slug":
        break;
      default:
    }
  }
  return n;
}
function Cl(e, t, o) {
  if (!(t.length === 0 && o.length === 0))
    return {
      type: "sourceGroup",
      groupType: "collection",
      name: e.resolveValue("name") ?? "Unknown",
      nodeId: e.id,
      supportsLocaleVisibility: !1,
      supportsLocaleExclusion: !1,
      includedLocaleIds: void 0,
      fallbackLocaleIds: void 0,
      items: t,
      groups: o,
    };
}
function pa(e, t, o, n, i, a) {
  let { checkpoint: l, loaderDependenciesByIdentifier: c, dependencies: r } = a ?? {};
  (l?.(), Fi(o, r?.collection));
  let p = [],
    d = fa(n, o);
  for (let m of o.getUnsortedChildren()) sa(e, t, o, m, n, d, p, a);
  let u = io(e, o, void 0, n, t, F, F, p, void 0, void 0, r, no);
  if (u) {
    (ae(c, u.loaderDependencies), u.group && i.push(u.group));
    return;
  }
  let s = Il(o, n),
    f = Cl(o, s, p);
  (ao(e, o, {
    group: f,
    locales: n,
    loaderDependencies: nl,
    unresolvedLocalizableCount: 0,
    parentVariables: F,
    parentSourceOwnRevision: F,
    subGroups: p,
  }),
    f && i.push(f));
}
function fa(e, t) {
  let o = {};
  for (let i of e) o[i.id] = new Map();
  let n = t.getSlugVariable();
  if (!n) return o;
  for (let i of t.getUnsortedChildren())
    for (let [a, l] of hl(i, n)) {
      let c = o[a];
      if (!c) continue;
      let r = (c.get(l) ?? 0) + 1;
      c.set(l, r);
    }
  return o;
}
function hl(e, t) {
  let o = e.getControlProp(t.id);
  if (!o) return [];
  if (
    (S(o.type === "string", "expect slug control type to be be of type string"),
    S(v(o.value), "expected slug control prop value to be string"),
    !o.valueLocalized)
  )
    return [];
  let n = [];
  for (let i in o.valueLocalized) {
    let a = o.valueLocalized[i];
    !v(a?.value) || !a.value || n.push([i, a.value]);
  }
  return n;
}
function ma(e, t, o, n, i, a) {
  var f = [];
  try {
    let l = a?.collection;
    Mi(e.root, l);
    let c = io(e, e.root, void 0, o, t, F, F, void 0, void 0, void 0, a, no);
    if (c) {
      (ae(i, c.loaderDependencies), c.group && n.push(c.group));
      return;
    }
    let r = [];
    let p = new Set();
    let d = pe(f, ze());
    t.trackEntityReads(p, () => {
      Yi(e, t, e.root, e.root, o, r);
    });
    let u =
      r.length > 0
        ? {
            type: "sourceGroup",
            groupType: "settings",
            name: "Site settings",
            nodeId: e.root.id,
            supportsLocaleVisibility: !1,
            supportsLocaleExclusion: !1,
            includedLocaleIds: void 0,
            fallbackLocaleIds: void 0,
            items: r,
          }
        : void 0;
    let s = Xo(t, p);
    ae(i, s);
    ao(e, e.root, {
      group: u,
      locales: o,
      loaderDependencies: s,
      unresolvedLocalizableCount: d.lookups.unresolvedLocalizableCount,
      parentVariables: F,
      parentSourceOwnRevision: F,
    });
    u && n.push(u);
  } catch (m) {
    var y = m,
      L = !0;
  } finally {
    fe(f, y, L);
  }
}
function zl(e, t, o, n, i, a, l) {
  for (let c of o.children) pa(e, t, c, n, i, { checkpoint: a, dependencies: l });
}
function ya(e, t, o, n) {
  let i = t.parentid ? bo(e).getRouteSegmentIdsBySlug(n).get(t.parentid) : void 0,
    a = [];
  for (let l of o) {
    let c = t.segmentLocalized?.[l.id];
    if (!je(c) || !v(c.value)) continue;
    let r = i?.get(l.id)?.get(c.value);
    r && r.length > 1 && a.push(l.id);
  }
  return a;
}
function op(e, t, o, n, i, a) {
  if (!dt(o)) return;
  let l = ya(e, o, n, i);
  a.push(La(e, t, o, n, l));
}
function Tl(e, t, o, n, i, a) {
  if (a.translatePagePaths !== "yes" || !dt(o)) return;
  let l = ya(e, o, n, i),
    c = l.join(","),
    r = o.cache.localizationSourceOwnRevision,
    p = o.cache.localizationTranslationOwnRevision,
    d = o.mutable ? void 0 : o.cache.localizationSlugSource;
  if (
    d?.sourceOwnRevision === r &&
    d.translationOwnRevision === p &&
    d.scopeId === t.id &&
    d.locales === n &&
    Ze(d.settings, a) &&
    d.duplicateSlugLocaleIds === c
  )
    return d.source;
  let u = La(e, t, o, n, l);
  return (
    o.mutable ||
      (o.cache.localizationSlugSource = {
        sourceOwnRevision: r,
        translationOwnRevision: p,
        scopeId: t.id,
        locales: n,
        settings: a,
        duplicateSlugLocaleIds: c,
        source: u,
      }),
    u
  );
}
function La(e, t, o, n, i) {
  let a = Ce(o.segment),
    l = I(o.segment),
    c = o.segmentLocalized ?? x,
    r = ca(i, "Sibling pages must have unique slugs");
  return {
    keyPath: o.id,
    type: "RouteSegmentNode",
    nodeId: o.id,
    scopeId: t.id,
    value: a,
    valueWordCount: T(a),
    hash: I(o.segment),
    localizedValues: c,
    localizedValueStatuses: D(o.segment, n, c, l, r, void 0),
    managedByPluginButUserEditable: !1,
    warnings: r,
    aiTranslationDisabled: !e.root.translatePagePathsWithAI,
  };
}
function bl(e, t, o, n, i, a, l, c) {
  let p = c?.dependencies?.routerLocales ?? Fe(e, "includeDrafts"),
    d = new Set();
  for (let u of o.walk()) X(u) && Bt(e, t, u, n, p, i, a, d, l, c);
}
function vl(e, t, o, n, i) {
  let a = z(n) ? It(e, t, n) : jn(vt(o, e)),
    l = xl(t, i, a);
  return o.segment === "" ? `${l} /` : l;
}
function xl(e, t, o) {
  if (!z(t) || !t.abTestingParentId) return o;
  let n = t.resolveValue("name") || Ke(e, t);
  return `${o} \xB7 ${n}`;
}
function ga(e, t, o, n, i, a) {
  let l = qe(e, t),
    c = l && !a,
    r = n ? [n, ...i] : i;
  if (!(r.length === 0 && !c))
    return {
      type: "sourceGroup",
      name: o,
      groupType: "page",
      nodeId: t.id,
      supportsLocaleVisibility: l,
      supportsLocaleExclusion: ft(e, t),
      includedLocaleIds: l ? Me(e, t) : void 0,
      fallbackLocaleIds: l ? ko(e, t) : void 0,
      items: r,
    };
}
function Vl(e, t, o, n, i, a) {
  let l = o.webPageId ? (e.get(o.webPageId) ?? void 0) : void 0,
    c = z(l) && l.isLoaded() ? l : void 0,
    r = da(e.root.translatePagePaths, e.root.translatePagePathsWithAI),
    p = !!(l && a.has(l.id)),
    d = c || o,
    u = !!(l && !p),
    s = Tl(e, d, o, n, i, r),
    f = vl(e, t, o, l, d),
    m = _n(e, d);
  return {
    scopeNode: d,
    correspondingWebPageNode: l,
    skipWebPageNodeCollection: p,
    includesWebPage: u,
    slugSource: s,
    name: f,
    isNotFoundPage: m,
  };
}
function Rl(e, t, o, n, i, a) {
  let { loaderDependenciesByIdentifier: l, dependencies: c } = a ?? {},
    {
      scopeNode: r,
      skipWebPageNodeCollection: p,
      includesWebPage: d,
      slugSource: u,
      name: s,
      isNotFoundPage: f,
    } = o,
    m = io(e, r, void 0, n, t, F, F, void 0, void 0, i, c, d, void 0, f);
  if (m) {
    if (
      (ae(l, m.loaderDependencies),
      d &&
        z(r) &&
        to(
          e,
          r,
          m.directSmartComponentIds,
          m.localizedSmartComponentIdsByLocaleId,
          c,
          r,
          m.pageVisibilityFact
        ),
      m.slugSource !== u || (m.group && m.group.name !== s))
    ) {
      (S(m.pageItems, "Route group caches keep the page's items"),
        (m.group = ga(e, r, s, u, m.pageItems, p)),
        (m.slugSource = u));
      let y = c?.collection;
      y && (y.allScopesCached = !1);
    }
    return m;
  }
}
function Nl(e, t, o, n, i, a, l, c, r, p) {
  let { loaderDependenciesByIdentifier: d, dependencies: u } = p ?? {},
    {
      scopeNode: s,
      skipWebPageNodeCollection: f,
      includesWebPage: m,
      slugSource: y,
      name: L,
      isNotFoundPage: g,
    } = t,
    C = ga(e, s, L, y, i, f),
    h = Nt(r),
    V = Dt(r);
  ae(d, a);
  let b = m && z(s) ? to(e, s, h, V, u) : void 0;
  return (
    ao(e, s, {
      unresolvedLocalizableCount: l,
      group: C,
      locales: o,
      loaderDependencies: a,
      parentVariables: F,
      parentSourceOwnRevision: F,
      richTextBehavior: n,
      includesWebPage: m,
      pageItems: i,
      slugSource: y,
      isNotFoundPage: g,
      directSmartComponentIds: h,
      localizedSmartComponentIdsByLocaleId: V,
      pageVisibilityFact: b,
      replicaSourceNodeIds: c,
    }),
    C
  );
}
function Bt(e, t, o, n, i, a, l, c, r, p) {
  var re = [];
  try {
    let { checkpoint: d, dependencies: u } = p ?? {};
    d?.();
    let s = e.getParent(o.id);
    let f = X(s) ? s.id : void 0;
    Bi(o, f, u?.collection);
    let m = Vl(e, t, o, n, i, c);
    let {
      scopeNode: y,
      correspondingWebPageNode: L,
      skipWebPageNodeCollection: g,
      includesWebPage: C,
    } = m;
    let h = Rl(e, t, m, n, l, p);
    if (h) {
      (h.group && a.push(h.group), C && L && c.add(L.id));
      return;
    }
    let V = [];
    let b = Rt(u, d);
    let B = Yo(e);
    let P = new Set();
    let M = new Set();
    let q = pe(re, ze());
    t.trackEntityReads(M, () => {
      if (L && !g) {
        let so = aa(L, r, V, l, B, P, d, b),
          Ge = !0;
        for (; Ge;) Ge = so(e, t, y, n);
        c.add(L.id);
      }
    });
    let O = Nl(e, m, n, l, V, Xo(t, M), q.lookups.unresolvedLocalizableCount, P, b, p);
    O && a.push(O);
  } catch (le) {
    var ue = le,
      Ve = !0;
  } finally {
    fe(re, ue, Ve);
  }
}
function tp(e, t, o, n, i, a) {
  let l = [],
    c = o.id,
    r = jo() && e.isDataTree(),
    p = new Map(),
    d = { checkpoint: a, loaderDependenciesByIdentifier: p },
    u = (s) => ({
      canonicalScopeId: s,
      groups: l,
      loaderDependencies: Array.from(p, ([f, m]) => [f, m]),
    });
  if (te(o)) return (ma(e, t, n, l, p), ua(e, n, l), u(o.id));
  if (k(o)) {
    let s = e.getNodeWithTrait(o.parentid, $);
    return (s && sa(e, t, s, o, n, fa(n, s), l, d), u(o.id));
  }
  if ($(o)) return (pa(e, t, o, n, l, d), u(o.id));
  if (X(o)) {
    Bt(e, t, o, n, Fe(e, "includeDrafts"), l, i, new Set(), r, d);
    let s = o.webPageId ? e.get(o.webPageId) : void 0;
    return u(z(s) && s.isLoaded() ? s.id : o.id);
  }
  if (oo(o)) {
    let s = z(o) ? Bn(e, o.id) : void 0,
      f = z(o) && o.abTestingParentId !== void 0;
    return (
      s && o.id !== e.root.homePageNodeId && !f
        ? Bt(e, t, s, n, Fe(e, "includeDrafts"), l, i, new Set(), r, d)
        : ra(e, t, o, n, l, i, r, d),
      u(o.id)
    );
  }
  return u(c);
}
function Sa(e, t, o, n, i, a = jo(), l) {
  let c = [];
  if (!o || o.length === 0) return c;
  let r = l ? ki(e, l) : void 0;
  (ma(e, t, o, c, void 0, r), ua(e, o, c));
  let p = { checkpoint: i, dependencies: r };
  a &&= e.isDataTree();
  for (let d of e.root.children) Dl(e, t, d, o, n, a, c, p);
  return c;
}
function Dl(e, t, o, n, i, a, l, c) {
  let { checkpoint: r, dependencies: p } = c ?? {},
    d = !1;
  (z(o) && ((d = o.abTestingParentId !== void 0), !d && e.root.homePageNodeId !== o.id)) ||
    (oo(o) && (S(o.isLoaded(), "Scope node must be fully loaded"), ra(e, t, o, n, l, i, a, c)),
    ln(o) && (S(o.isLoaded(), "Scope node must be fully loaded"), zl(e, t, o, n, l, r, p)),
    nt(o) && bl(e, t, o, n, l, i, a, c));
}
function Pl(e, t) {
  return z(t) && t.id !== e.root.homePageNodeId;
}
function np(e, t) {
  return Y(e, t);
}
function ip(e, t) {
  return Ze(e, t);
}
var Ia = ["loader", "tree-first", "tree-only"];
function Ca(e) {
  return Ia.find((t) => t === e);
}
var Et =
  typeof window > "u"
    ? void 0
    : Ca(new URLSearchParams(window.location.search).get("__l10nControlMode"));
function ha(e) {
  Et = e;
}
function Gt() {
  return w.isOn("harness2");
}
function Ae() {
  return Gt() ? Et || (w.isOn("localizationTreeControls") ? "tree-first" : "loader") : "loader";
}
function za() {
  return Ia;
}
function Ta(e) {
  return Ca(e);
}
var N = {
    treeHits: 0,
    treeMisses: 0,
    loaderFallbacks: 0,
    loaderPreferred: 0,
    kindMismatches: [],
    annotationRefusals: [],
    definitionHashReads: 0,
    treeAnswerMemoDrops: 0,
    treeAnswersResolved: 0,
    treeAnswerResolveMs: { total: 0, controls: 0, moduleFacts: 0, hash: 0 },
  },
  At = new Set(),
  Wt = new Set();
function ba() {
  return {
    ...N,
    kindMismatches: [...N.kindMismatches],
    annotationRefusals: [...N.annotationRefusals],
    treeAnswerResolveMs: { ...N.treeAnswerResolveMs },
  };
}
function va() {
  ((N.treeHits = 0),
    (N.treeMisses = 0),
    (N.loaderFallbacks = 0),
    (N.loaderPreferred = 0),
    (N.kindMismatches.length = 0),
    (N.annotationRefusals.length = 0),
    (N.definitionHashReads = 0),
    (N.treeAnswerMemoDrops = 0),
    (N.treeAnswersResolved = 0),
    (N.treeAnswerResolveMs = { total: 0, controls: 0, moduleFacts: 0, hash: 0 }),
    At.clear(),
    Wt.clear());
}
function xa() {
  N.treeHits++;
}
function Va() {
  N.treeMisses++;
}
function Ra() {
  N.loaderFallbacks++;
}
function Na() {
  N.loaderPreferred++;
}
function Da(e, t) {
  At.has(e) || (At.add(e), N.kindMismatches.push({ identifier: e, loaderType: t }));
}
function Ot(e) {
  Wt.has(e) || (Wt.add(e), N.annotationRefusals.push(e));
}
function Pa() {
  N.definitionHashReads++;
}
function ka() {
  N.treeAnswerMemoDrops++;
}
function Fa(e) {
  (N.treeAnswersResolved++, (N.treeAnswerResolveMs.total += e));
}
function Qo(e, t) {
  let o = performance.now(),
    n = t();
  return ((N.treeAnswerResolveMs[e] += performance.now() - o), n);
}
var Ht = Symbol("annotationRefusal");
function Ba(e) {
  if (!e) return;
  let t = {};
  for (let o in e) {
    let n = e[o];
    n !== void 0 && (t[o] = v(n) ? n : JSON.stringify(n));
  }
  return t;
}
var kl = new Set(["canvasComponent", "layoutTemplate", "collection", "draftCollection", "vector"]);
function Fl(e, t) {
  return e.kind !== "localModuleExport" || e.exportSpecifier !== "default" || !kl.has(e.type)
    ? !1
    : e.type === "canvasComponent"
      ? Qn(e.localId, t)
      : !0;
}
var Ma = new WeakMap();
function Bl(e) {
  let t = 0;
  for (let o = e; o; o = o.base) t += o.length;
  return t;
}
function Ml(e) {
  let t = e.manifest,
    o = Bl(e),
    n = Ma.get(e);
  if (n && n.branchManifest === t && n.rowCount === o) return n.answers;
  n && ka();
  let i = new Map();
  return (Ma.set(e, { branchManifest: t, rowCount: o, answers: i }), i);
}
function ro(e) {
  throw new Error(
    `${e} is not available on the localization tree-controls loader: it is read-only`
  );
}
var $t = class extends ci {
  constructor(o, n, i, a) {
    super();
    this.loader = o;
    this.tree = n;
    this.store = i;
    this.mode = a;
  }
  loader;
  tree;
  store;
  mode;
  componentForIdentifier(o) {
    let n = this.loader.componentForIdentifier(o),
      i = this.treeAnswer(o);
    return (
      i ? xa() : Va(),
      i && n && n.type !== i.definition.type && Da(o, n.type),
      this.mode === "tree-only"
        ? (i?.definition ?? null)
        : i && this.preferTreeAnswer(i, n !== null)
          ? i.definition
          : (i ? Na() : n && Ra(), n)
    );
  }
  getDefinitionHash(o) {
    Pa();
    let n = this.treeAnswer(o);
    if (this.mode === "tree-only") return n?.hash ?? 0;
    let i = this.loader.getDefinitionHash(o);
    return n && this.preferTreeAnswer(n, i !== 0) ? n.hash : i;
  }
  preferTreeAnswer(o, n) {
    return o.derivedFromDocument || !n;
  }
  reactComponentForIdentifier(o) {
    let n = this.loader.componentForIdentifier(o);
    return n && n.type !== "component" ? null : super.reactComponentForIdentifier(o);
  }
  trackEntityReads(o, n) {
    return this.loader.trackEntityReads(o, n);
  }
  dataForIdentifier(o) {
    return this.loader.dataForIdentifier(o);
  }
  getAllEntities() {
    return this.loader.getAllEntities();
  }
  getAllLocalModules() {
    return this.loader.getAllLocalModules();
  }
  getData() {
    return this.loader.getData();
  }
  errorForIdentifier(o) {
    return this.loader.errorForIdentifier(o);
  }
  updateEntity() {
    ro("updateEntity");
  }
  deleteEntity() {
    ro("deleteEntity");
  }
  setModuleRevision() {
    ro("setModuleRevision");
  }
  testing = {
    setEntity: () => ro("testing.setEntity"),
    clearEntities: () => ro("testing.clearEntities"),
  };
  treeAnswer(o) {
    let n = Ml(this.store),
      i = n.get(o);
    if (i === Ht) return (Ot(o), null);
    if (i !== void 0) return i;
    let a = performance.now(),
      l = this.resolveFromTree(o);
    return (Fa(performance.now() - a), n.set(o, l), l === Ht ? (Ot(o), null) : l);
  }
  resolveFromTree(o) {
    let n = Re(o);
    if (!n || !tn(n)) return null;
    let i = w.isOn("harness2"),
      a = Qo("controls", () => Jn({ identifier: n.value }, this.store, { enabled: i }));
    if (a === void 0) return null;
    let l = Qo("moduleFacts", () => this.moduleNodeFacts(n));
    if (l === null) return Ht;
    let { name: c, annotations: r } = l,
      p = Xn(n.value, this.store);
    if (p !== void 0 && p !== "hook" && p !== "component") return null;
    let d = {
        depth: 0,
        file: "",
        identifier: n.value,
        packageIdentifier: "",
        annotations: r,
        update: 0,
      },
      s = (p === "hook"
        ? {
            ...d,
            name: Yn(n.value, this.store) ?? c ?? "Unknown",
            type: "hook",
            properties: Mo(a),
            outputs: Mo(ei({ identifier: n.value }, this.store, { enabled: i }) ?? {}),
          }
        : void 0) ?? { ...d, name: c ?? "Unknown", type: "component", properties: Mo(a) };
    return { hash: Qo("hash", () => li(s)), definition: s, derivedFromDocument: Fl(n, this.store) };
  }
  moduleNodeFacts(o) {
    switch (o.kind) {
      case "localModuleExport": {
        let n = this.tree.getNodeWithTrait(o.localId, Wn),
          i = Ba(n?.save.annotations?.[o.exportSpecifier]);
        if (o.type === "codeFile") return { name: n?.getName(), annotations: i };
        let a = this.store.getObjectKey(o.localIdName, "name");
        return { name: (v(a) && a) || n?.getName(), annotations: i };
      }
      case "externalModuleExport": {
        let n = this.tree.getNodeWithTrait(o.moduleId, _e);
        if (!n) return null;
        let i = Re(n.codeComponentIdentifier);
        return i?.kind === "externalModuleExport" &&
          i.saveId === o.saveId &&
          i.exportSpecifier === o.exportSpecifier
          ? { name: n.getName(), annotations: Ba(n.annotations) }
          : null;
      }
    }
  }
};
function wa(e) {
  return Ae() !== "loader";
}
function Ut(e, t) {
  let o = Ae();
  return o === "loader" ? e : new $t(e, t.getDataTree(), t.updater.store, o);
}
typeof window < "u" &&
  (window.__l10nControlsHooks = {
    mode: Ae,
    setMode(e) {
      let t = Ta(e);
      if (!t)
        throw new Error(
          `Unknown localization tree-controls mode: ${e}. One of ${za().join(", ")}.`
        );
      if (t !== "loader" && !Gt())
        throw new Error(
          `Cannot force ${t}: the harness2 experiment is off, so nothing stores controls.`
        );
      return (ha(t), t);
    },
    stats: ba,
    reset: va,
    wrap: Ut,
    walk: Sa,
    trackLookups: pi,
  });
function We(e) {
  return Ut(e.componentLoader, e.stores.treeStore);
}
async function vp(e, t, o = e.signal) {
  var c = [];
  try {
    let n = wa(e.stores.treeStore);
    o?.throwIfAborted();
    let i = pe(c, ze());
    let a = e.componentLoader.activeBundleHash;
    let l = await t(We(e));
    if (
      !n ||
      Ae() === "tree-only" ||
      i.lookups.unresolvedLocalizableCount === 0 ||
      a === e.componentLoader.activeBundleHash
    )
      return l;
    o?.throwIfAborted();
    return await t(We(e));
  } catch (r) {
    var p = r,
      d = !0;
  } finally {
    fe(c, p, d);
  }
}
function Ea(e) {
  return !Number.isNaN(e.getTime());
}
function Dp(e) {
  return e.match(/^\d{2}:\d{2}$/gu) !== null;
}
function wl(e) {
  return e.toISOString().split("T")[0];
}
function Pp(e) {
  let t = new Date(e);
  return Ea(t) ? wl(t) : "";
}
function kp(e) {
  let t = new Date(e);
  return Ea(t)
    ? `${t.getUTCHours().toString().padStart(2, "0")}:${t.getUTCMinutes().toString().padStart(2, "0")}`
    : "";
}
var Fp = (() => {
    let e = null;
    return () => {
      if (it(e)) return e;
      let t = document.createElement("input"),
        o = "a";
      return (t.setAttribute("type", "date"), t.setAttribute("value", o), (e = t.value !== o), e);
    };
  })(),
  Bp = (() => {
    let e = null;
    return () => {
      if (it(e)) return e;
      let t = document.createElement("input"),
        o = "a";
      return (t.setAttribute("type", "time"), t.setAttribute("value", o), (e = t.value !== o), e);
    };
  })(),
  _t = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})\.(\d{3})Z$/u;
function jt(e) {
  return _t.test(e);
}
function Mp(e) {
  if (!e) return;
  if (jt(e)) return e;
  let t = new Date(e).toISOString();
  return (S(jt(t), "Date format is not valid"), t);
}
function El(e) {
  _t.exec(e);
  let t = _t.exec(e);
  S(t, "The provided date cannot have conformed to StandardZuluDateString");
  let [, o, n, i, a, l, c, r] = t;
  return [o, n, i, a, l, c, r];
}
function wp([e, t, o, n, i, a, l]) {
  let c = `${e}-${t}-${o}T${n}:${i}:${a}.${l}Z`;
  return (S(jt(c)), c);
}
function Ep(e) {
  let [t, o, n] = El(e);
  return `${n}/${o}/${t}`;
}
function Aa(e, t, o, { needsReview: n, generatedByAI: i, pluginId: a, pluginMode: l }) {
  let c = { value: e, hash: t, lastEdited: Date.now() };
  n && (c.needsReview = !0);
  let r = Y(o?.value, e);
  return (
    (i || (r && o?.generatedByAI)) && (c.generatedByAI = !0),
    a || et(l)
      ? (S(a && et(l), "Cannot set only pluginId or pluginMode"),
        (c.pluginId = a),
        (c.pluginMode = l))
      : r &&
        o?.pluginId &&
        ((c.pluginId = o.pluginId), o.pluginMode && (c.pluginMode = o.pluginMode)),
    c
  );
}
function R(e, t, o, n) {
  let i = t ? t[e] : void 0,
    a = n(i, o);
  if (!(!t && !a)) {
    if (!a) {
      S(t);
      let l = Object.keys(t),
        c = l.length;
      if (c === 0 || (c === 1 && l[0] === e)) return;
      let r = { ...t };
      return (delete r[e], r);
    }
    return { ...t, [e]: a };
  }
}
function Al(e, t, o) {
  let n = e.reactComponentForIdentifier(t.codeComponentIdentifier);
  if (!n) return;
  let i = n.properties[o.controlPropKey];
  return i ? (xo(i, t.getRawControlProp(o.controlPropKey)) ?? void 0) : void 0;
}
function Wl(e, t, o) {
  if (!Pe(t)) return;
  let n = e.reactComponentForIdentifier(t.layoutTemplateIdentifier);
  if (!n) return;
  let i = n.properties[o.controlPropKey];
  return i ? (xo(i, t.getRawControlProp(o.controlPropKey)) ?? void 0) : void 0;
}
function Gl(e, t, o, n) {
  let l = e.getNodeParent(o).getPropertyControls(e, t)[n.controlPropKey];
  if (!l) return;
  let c = o.getControlProp(n.controlPropKey);
  return xo(l, c) ?? void 0;
}
function Ha(e, t, o, n) {
  if (z(o, !0)) return Wl(t, o, n);
  if (k(o)) return Gl(e, t, o, n);
  if (_(o)) return Al(t, o, n);
}
function lo(e, t, o, n) {
  let i = Ha(e, t, o, n);
  if (!i) return;
  if (!n.ancestorControlKeyPath) return i;
  let a = ht(n.ancestorControlKeyPath);
  for (let l of a) {
    if (!i) return;
    if ((S(i.type === l.type), i.type === "object")) {
      if ((S(l.type === "object"), !K(i.value))) return;
      i = i.value[l.key];
    } else if (i.type === "array") {
      if ((S(l.type === "array"), !ye(i.value))) return;
      i = i.value.find((c) => c.id === l.id);
    } else {
      return;
    }
  }
  return i;
}
function A(e, t) {
  e.set(t, void 0, !1, !1);
}
function Wa(e, t, o) {
  A(e, { [ne(t)]: o });
}
function co(e, t, o, n, i) {
  if (!n.ancestorControlKeyPath) {
    if (xn(o)) {
      let u = !(o.getRawControlProp(n.controlPropKey)?.value !== void 0) && !wn(i.type, void 0),
        { value: s, ...f } = i;
      Wa(o, n.controlPropKey, u ? f : i);
    } else
      k(o)
        ? (S(St(i), "Invalid control prop"), o.setControlProp(n.controlPropKey, i))
        : H(o, "Unsupported node");
    return;
  }
  S(z(o, !0) || _(o) || k(o));
  function a(d) {
    if (d) return d.type === "array" || d.type === "object" ? { ...d } : (S(d.type === i.type), i);
  }
  let l = a(Ha(e, t, o, n));
  if (!l) return;
  let c = ht(n.ancestorControlKeyPath),
    r = l,
    p = o[ne(n.controlPropKey)];
  for (let d of c) {
    if (!r) return;
    if ((S(r.type === d.type), r.type === "object")) {
      if ((S(d.type === "object", "Current control should be of type Object"), !K(r.value))) return;
      let u = r.value[d.key],
        s = a(u);
      if (!s) return;
      let f = st(p) && Be(p) ? p.value : null;
      ((r.value = { ...(f ?? r.value), [d.key]: s }), (p = f?.[d.key]), (r = s));
    } else if (r.type === "array") {
      if ((S(d.type === "array", "Current control should be of type Array"), !ye(r.value))) return;
      let u = r.value.find((y) => y.id === d.id),
        s = a(u);
      if (!s) return;
      let f = st(p) && Mn(p) ? p.value : [],
        m = f.find((y) => y.id === s.id);
      ((r.value = (m ? f : r.value).map((y) => (y.id === s.id ? s : y))), (p = m), (r = s));
    } else {
      return;
    }
  }
  z(o, !0) || _(o)
    ? Wa(o, n.controlPropKey, l)
    : k(o)
      ? (S(St(l), "Invalid control prop"), o.setControlProp(n.controlPropKey, l))
      : H(o, "Unsupported node");
}
function Zt(e, t, o, n, i) {
  function a(l) {
    function c(r) {
      return r.name === n.type;
    }
    return {
      ...l,
      transforms: l.transforms.map((r) => (r.id !== n.transformId || !c(r) ? r : i(r))),
    };
  }
  if (Ne(o) && U(o.textContent)) {
    let l = a(o.textContent);
    A(o, { textContent: l });
    return;
  }
  if ($e(o) && U(o.formInputPlaceholder)) {
    let l = a(o.formInputPlaceholder);
    A(o, { formInputPlaceholder: l });
    return;
  }
  if (_(o)) {
    let l = We(e),
      c = lo(t, l, o, n);
    if (!c || (S(c.type === "string"), !U(c.value))) return;
    let r = { ...c };
    ((r.value = a(c.value)), co(t, l, o, n, r));
  }
}
function $a(e, t, o, n, i, a) {
  e.scheduler.process(() => {
    let l = e.stores.treeStore.getDataTree(),
      c = We(e),
      r = l.get(t.nodeId),
      p = t.type;
    switch (p) {
      case "string":
      case "richtext":
      case "link": {
        if (!k(r) && !_(r) && !z(r)) return;
        let d = lo(l, c, r, t);
        if (!d) break;
        S(p === d.type);
        let u = { ...d },
          s = R(o.id, d.valueLocalized, "default", i);
        ((u.valueLocalized = s), co(l, c, r, t, u));
        break;
      }
      case "slug": {
        if (!k(r)) return;
        let d = lo(l, c, r, t);
        S(d?.type === "string", "expected slug control type to be a ControlType.String");
        let u = { ...d },
          s = R(o.id, d.valueLocalized, "default", i);
        ((u.valueLocalized = s), co(l, c, r, t, u));
        break;
      }
      case "image": {
        if (!k(r) && !_(r) && !z(r)) return;
        let d = lo(l, c, r, t);
        if (!d) break;
        S(p === d.type);
        let u = { ...d };
        if (n === "imageSrc" || n === "all") {
          let s = R(o.id, d.valueLocalized, "imageSrc", i);
          u.valueLocalized = s;
        }
        if (n === "default" || n === "all") {
          let s = R(o.id, d.altLocalized, "default", i);
          u.altLocalized = s;
        }
        co(l, c, r, t, u);
        break;
      }
      case "enum": {
        if (go(r)) {
          let u = r.cases.map((s) => {
            if (s.id !== t.enumCaseId) return s;
            let f = R(o.id, s.nameLocalized, "default", i);
            return { ...s, nameLocalized: f };
          });
          r.set({ cases: u });
          break;
        }
        if (!$(r)) return;
        let d = r.variables.map((u) => {
          if (u.id !== t.variableId) return u;
          S(u.type === t.type);
          let s = u.cases.map((f) => {
            if (f.id !== t.enumCaseId) return f;
            let m = R(o.id, f.nameLocalized, "default", i);
            return { ...f, nameLocalized: m };
          });
          return { ...u, cases: s };
        });
        A(r, { variables: d });
        break;
      }
      case "RootNode":
      case "WebPageNode": {
        if (!qn(r)) return;
        let d = t.key === "title" ? "titleLocalized" : "descriptionLocalized",
          u = r[d],
          s = R(o.id, u, "default", i);
        A(r, { [d]: s });
        break;
      }
      case "RichTextNode": {
        if (!Ne(r)) return;
        let d = R(o.id, r.htmlLocalized, "default", i);
        (A(r, { htmlLocalized: d }), ut(r) && Bo(e) && Lt(e, yt(e, [r.id]), o.id).catch(po));
        break;
      }
      case "FrameNode": {
        if (!mo(r)) return;
        if (n === "imageSrc" || n === "all") {
          let d = R(o.id, r.fillImageLocalized, "imageSrc", i);
          A(r, { fillImageLocalized: d });
        }
        if (n === "default" || n === "all") {
          let d = R(o.id, r.altAttributeLocalized, "default", i);
          A(r, { altAttributeLocalized: d });
        }
        break;
      }
      case "nodeLink": {
        if (!Hn(r)) break;
        let d = R(o.id, r.linkLocalized, "default", i);
        A(r, { linkLocalized: d });
        break;
      }
      case "prefix":
      case "suffix": {
        if (!r) break;
        Zt(e, l, r, t, (d) => {
          let u = { ...d },
            s = R(o.id, d.valueLocalized, "default", i);
          return ((u.valueLocalized = s), u);
        });
        break;
      }
      case "convertFromBoolean": {
        if (!r) break;
        Zt(e, l, r, t, (d) => {
          let u = { ...d };
          return (
            t.property === "truthy" &&
              (u.truthyLocalized = R(o.id, d.truthyLocalized, "default", i)),
            t.property === "falsy" && (u.falsyLocalized = R(o.id, d.falsyLocalized, "default", i)),
            t.property === "fallback" &&
              d.fallback &&
              (u.fallback = {
                ...d.fallback,
                valueLocalized: R(o.id, d.fallback.valueLocalized, "default", i),
              }),
            u
          );
        });
        break;
      }
      case "convertFromEnum": {
        if (!r) break;
        Zt(e, l, r, t, (d) => {
          let u = { ...d };
          return t.isDefaultCase
            ? ((u.defaultLocalized = R(o.id, d.defaultLocalized, "default", i)), u)
            : ((u.cases = d.cases.map((s) => {
                if (s.id !== t.caseId) return s;
                let f = { ...s },
                  m = R(o.id, s.toLocalized, "default", i);
                return ((f.toLocalized = m), f);
              })),
              u);
        });
        break;
      }
      case "FormPlainTextInputNode": {
        if (!$e(r)) return;
        A(r, {
          formInputPlaceholderLocalized: R(o.id, r.formInputPlaceholderLocalized, "default", i),
        });
        break;
      }
      case "FormSelectNode": {
        if (!Ue(r) || !r.formSelectOptions) return;
        let { optionId: d } = t,
          u = r.formSelectOptions.map((s) => {
            if (s.id !== d) return s;
            let f = R(o.id, s.titleLocalized, "default", i);
            return { ...s, titleLocalized: f };
          });
        A(r, { formSelectOptions: u });
        break;
      }
      case "formSelectGenericOption": {
        if (!Ue(r)) return;
        let { key: d } = t;
        switch (d) {
          case "allItemsLabel": {
            let u = R(o.id, r.allItemsLabelLocalized, "default", i);
            A(r, { allItemsLabelLocalized: u });
            break;
          }
          case "booleanTrueLabel": {
            let u = R(o.id, r.booleanTrueLabelLocalized, "default", i);
            A(r, { booleanTrueLabelLocalized: u });
            break;
          }
          case "booleanFalseLabel": {
            let u = R(o.id, r.booleanFalseLabelLocalized, "default", i);
            A(r, { booleanFalseLabelLocalized: u });
            break;
          }
          default:
            H(d);
        }
        break;
      }
      case "RouteSegmentNode": {
        if (!X(r)) return;
        let d = r.segmentLocalized,
          u = R(o.id, d, "default", i);
        A(r, { segmentLocalized: u });
        break;
      }
      default:
    }
  }, a);
}
function Ol(e, t, o, n, i) {
  e.scheduler.process(() => {
    let a = e.stores.treeStore.getDataTree(),
      l = We(e),
      c = a.get(t.nodeId),
      r = t.type;
    if (Ki(t)) {
      if (!k(c) && !_(c) && !z(c)) return;
      let p = lo(a, l, c, t);
      if (!p) return;
      S(p.type === "richtext");
      let d = structuredClone(p);
      ((d.valueLocalized = R(o.id, p.valueLocalized, "default", n)), co(a, l, c, t, d));
    } else {
      (S(r === "RichTextNode"), S(Ne(c)));
      let p = R(o.id, c.htmlLocalized, "default", n);
      (A(c, { htmlLocalized: p }), ut(c) && Bo(e) && Lt(e, yt(e, [c.id]), o.id).catch(po));
    }
  }, i);
}
function Ga(
  e,
  t,
  o,
  n,
  i,
  {
    needsReview: a,
    generatedByAI: l,
    pluginId: c,
    pluginMode: r,
    ignoreTracking: p,
    trackingSource: d,
  }
) {
  let u = Aa(e, Hl(t, o), i, { needsReview: a, generatedByAI: l, pluginId: c, pluginMode: r });
  return (
    p ||
      Ye(i ? "localized_value_update" : "localized_value_create", {
        code: n.code,
        valueLength: typeof e == "string" ? e.length : 0,
        generatedByAI: !!u.generatedByAI,
        source: d,
      }),
    u
  );
}
function Hl(e, t) {
  switch (t) {
    case "default":
      return e.hash;
    case "imageSrc":
      return (S(Ko(e)), e.imageHash);
    default:
      H(t);
  }
}
function $l(e, t) {
  if (!t.draft) return;
  let o = e.stores.localizationStore.progressPerLocale[t.id];
  !me(o) ||
    o === 1 ||
    e.scheduler.runBeforeNextFrame(() => {
      e.stores.localizationStore.getCurrentExactProgressForLocale(e, t.id, {
        recomputeStaleScopes: !0,
      }) === 1 &&
        (e.stores.modalStore.stack.some(({ type: i }) => i === "BatchTranslate") ||
          e.stores.localizationStore.batchTranslationState?.localeIds.has(t.id) ||
          e.stores.modalStore.set({ type: "LocaleReady", activeLocale: t, source: "automatic" }));
    });
}
function Ul(e, t) {
  if (!e.stores.chromeStore.isPreviewingLocaleOnCanvas) return;
  let o = e.stores.treeStore.getDataTree().get(t.nodeId);
  if (!$(o) && !k(o)) return;
  let n = $(o) ? o.id : o.parentid;
  n && e.stores.codeGenerationStore.updateComponent(n).catch(po);
}
function Oa(e, t, o) {
  Bo(e) && ($l(e, o), Ul(e, t));
}
function Ua(e, t, o, n, i) {
  let {
    needsReview: a,
    generatedByAI: l,
    pluginId: c,
    pluginMode: r,
    ignoreTracking: p,
    target: d = "default",
    trackingSource: u,
    preserveExistingTextType: s,
    eventType: f,
  } = i;
  if (t !== null && typeof t != "string") {
    (Ol(
      e,
      o,
      n,
      (m) =>
        Ga(t, o, d, n, m, {
          needsReview: a,
          generatedByAI: l,
          pluginId: c,
          pluginMode: r,
          ignoreTracking: p,
          trackingSource: u,
        }),
      f
    ),
      Oa(e, o, n));
    return;
  }
  ($a(
    e,
    o,
    n,
    d,
    (m) => {
      let y = Ga(t, o, d, n, m, {
        needsReview: a,
        generatedByAI: l,
        pluginId: c,
        pluginMode: r,
        ignoreTracking: p,
        trackingSource: u,
      });
      if (
        (d === "imageSrc" &&
          ("imageFocalPoint" in i
            ? i.imageFocalPoint && (y.imageFocalPoint = i.imageFocalPoint)
            : m?.imageFocalPoint && (y.imageFocalPoint = m.imageFocalPoint)),
        s)
      )
        if (d === "default") {
          let L = o.localizedValues[n.id],
            g = L?.value ?? null;
          (S(g === t, "The text type can only be preserved when the source value is unchanged"),
            L?.type && (y.type = L.type));
        } else d === "imageSrc" || H(d);
      else qi(o) && (y.type = "rich-text");
      return y;
    },
    f
  ),
    Oa(e, o, n));
}
function _a(e, t) {
  let o = e.localizedValues[t.id];
  return o ? o.value : null;
}
function Sf(e, t, o, n) {
  let i = "default",
    a = _a(t, o),
    l = t.localizedValues[o.id];
  if (Ko(t)) {
    let c = t.imageLocalizedValues[o.id];
    c && ((i = "imageSrc"), (a = c.value), (l = c));
  }
  (Ua(e, a, t, o, {
    needsReview: !0,
    ignoreTracking: !0,
    target: i,
    trackingSource: n,
    preserveExistingTextType: !0,
  }),
    Ye("localized_value_request_review", {
      code: o.code,
      valueLength: typeof a == "string" ? a.length : 0,
      generatedByAI: !!l?.generatedByAI,
      source: n,
    }));
}
function If(e, t, o, { trackingSource: n, ignoreTracking: i }) {
  let a = "default",
    l = _a(t, o),
    c = t.localizedValues[o.id];
  if (Ko(t)) {
    let r = t.imageLocalizedValues[o.id];
    r && ((a = "imageSrc"), (l = r.value), (c = r));
  }
  (Ua(e, l, t, o, {
    ignoreTracking: !0,
    target: a,
    trackingSource: n,
    preserveExistingTextType: !0,
  }),
    i ||
      Ye("localized_value_approve", {
        code: o.code,
        valueLength: typeof l == "string" ? l.length : 0,
        generatedByAI: !!c?.generatedByAI,
        source: n,
      }));
}
function Cf(e, t, o, { target: n, ignoreTracking: i, trackingSource: a, eventType: l }) {
  $a(
    e,
    t,
    o,
    n,
    (c) => {
      let r = c?.value;
      i ||
        Ye("localized_value_clear", {
          code: o.code,
          valueLength: typeof r == "string" ? r.length : 0,
          generatedByAI: !!c?.generatedByAI,
          source: a,
        });
    },
    l
  );
}
function vf(e, t) {
  if (e === t) return !0;
  if (e.constructor !== t.constructor) return !1;
  let o = e.keys();
  for (let n of o) {
    switch (n) {
      case "id":
      case "left":
      case "right":
      case "top":
      case "bottom":
      case "widthFactor":
      case "heightFactor":
      case "centerAnchorX":
      case "centerAnchorY":
      case "children":
      case "parentid":
      case "styledText":
      case "isMaster":
      case "originalid":
      case "replicaInfo":
      case "duplicatedFrom":
        continue;
    }
    if (zn(n) || n.startsWith("_")) continue;
    let i = Jo(e, n) ? e[n] : void 0,
      a = Jo(t, n) ? t[n] : void 0;
    if ((n === "rotation" && ((i = i ?? 0), (a = a ?? 0)), !Y(i, a))) return !1;
  }
  return !0;
}
export {
  rc as a,
  gi as b,
  Ja as c,
  Ti as d,
  zi as e,
  Fc as f,
  Bc as g,
  nr as h,
  Mc as i,
  oo as j,
  Ac as k,
  zt as l,
  Ho as m,
  $o as n,
  Te as o,
  Hd as p,
  ss as q,
  us as r,
  Pr as s,
  ps as t,
  Gi as u,
  kr as v,
  Pt as w,
  Oi as x,
  jo as y,
  _u as z,
  wr as A,
  ju as B,
  Zu as C,
  qu as D,
  qi as E,
  Ki as F,
  Ku as G,
  Ko as H,
  Yu as I,
  Xu as J,
  Qu as K,
  $r as L,
  Ju as M,
  Yi as N,
  Jr as O,
  xe as P,
  ep as Q,
  ml as R,
  yl as S,
  Sl as T,
  fa as U,
  zl as V,
  op as W,
  tp as X,
  Sa as Y,
  np as Z,
  ip as _,
  We as $,
  vp as aa,
  vf as ba,
  Xl as ca,
  Ql as da,
  Ya as ea,
  Jl as fa,
  Qa as ga,
  Ea as ha,
  Dp as ia,
  Pp as ja,
  kp as ka,
  Fp as la,
  Bp as ma,
  Mp as na,
  El as oa,
  wp as pa,
  Ep as qa,
  Aa as ra,
  R as sa,
  Ua as ta,
  Sf as ua,
  If as va,
  Cf as wa,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-RGHWJXX7.mjs.map
