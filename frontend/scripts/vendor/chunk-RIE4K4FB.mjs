import {
  Ed as pt,
  Fd as fe,
  Gd as J,
  Kd as Ct,
  Ld as vt,
  P as nt,
  Qd as ht,
  Rd as gt,
  Sd as It,
  V as ot,
  Yc as ae,
  Z as it,
  g as et,
  gc as lt,
  hb as at,
  hc as se,
  jc as ct,
  lb as ft,
  p as tt,
  pc as ut,
  rc as G,
  re as Dt,
  sc as mt,
  se as Nt,
  uc as de,
  vc as z,
  wc as B,
} from "./chunk-Y7MPCX2M.mjs";
import { K as rt } from "./chunk-JVAB556L.mjs";
import { da as bt, ea as Pt } from "./chunk-ICGWQY3P.mjs";
import { xb as st } from "./chunk-FN6WTCSS.mjs";
import { c as R, v as F } from "./chunk-4COKSSTX.mjs";
import { c as O, v as $ } from "./chunk-EZNSZFKE.mjs";
import { _ as yt } from "./chunk-DCPM3XK4.mjs";
import { _a as ie, lh as Ze, tl as dt } from "./chunk-5MRYMCD7.mjs";
import {
  $l as Qe,
  Tl as He,
  Ug as We,
  Vl as Xe,
  _l as Ye,
  eh as qe,
  me as re,
  pg as j,
  tb as je,
  u as Ee,
  yg as Ke,
} from "./chunk-E57GDMVZ.mjs";
import {
  Ap as K,
  Bf as A,
  Dp as W,
  Fa as ke,
  Gp as U,
  Ha as Fe,
  Ip as q,
  Sm as $e,
  Uk as Be,
  _j as oe,
  ak as ze,
  el as Je,
  kb as Le,
  pb as _e,
  ta as ne,
  te as x,
  ua as Oe,
  uf as E,
  vj as Ue,
  xm as Yt,
  yf as N,
} from "./chunk-URVEOWDR.mjs";
import { F as Ae, G as Ge, d as Me, g as k } from "./chunk-XNBMGWO2.mjs";
import { xf as te } from "./chunk-DPHJW6UJ.mjs";
import { a as D } from "./chunk-YVT73FKN.mjs";
import { a as _ } from "./chunk-2FCXHKEL.mjs";
import { a as ee } from "./chunk-SWYZG2NI.mjs";
import { b as L, g as Z, p as Ve } from "./chunk-ARJ7WQTJ.mjs";
import { b as g } from "./chunk-4JY5UMT2.mjs";
import { e as P } from "./chunk-WLHSDIGQ.mjs";
var H = P(ee(), 1),
  Qt = (0, H.createContext)(void 0);
function le() {
  let e = (0, H.useContext)(Qt);
  return (
    g(
      e,
      "modulesRuntime is not found in the context, make sure ModulesRuntimeContext.Provider is present in the tree."
    ),
    e
  );
}
function Zt(e, t) {
  if (e.master !== t.master || e.inheritsFrom !== t.inheritsFrom) return !1;
  let n = e.overrides,
    o = t.overrides;
  if (n === o) return !0;
  if (!n || !o) return !1;
  let r = Object.keys(n),
    i = Object.keys(o);
  if (r.length !== i.length) return !1;
  for (let d of r) {
    let s = n[d],
      a = o[d];
    if (s !== a && (!s || !a || !en(s, a))) return !1;
  }
  return !0;
}
function en(e, t) {
  let n = Object.keys(e),
    o = Object.keys(t);
  if (n.length !== o.length) return !1;
  for (let r of n) if (!ce(r, e[r], t[r])) return !1;
  return !0;
}
function Rt(e) {
  return e instanceof j ? e.toJS() : e;
}
function tn(e, t) {
  return D(Rt(e), Rt(t));
}
function ce(e, t, n) {
  return t === n
    ? !0
    : !t || !n
      ? t !== t && n !== n
      : e === "replicaInfo"
        ? Zt(t, n)
        : e === "styledText"
          ? tn(t, n)
          : D(t, n);
}
function St(e) {
  return e === "_deleted" ? "__deleted" : e;
}
function X(e) {
  return e === "__deleted" ? "_deleted" : e;
}
function Vt(e, t) {
  let { _deleted: n, ...o } = e,
    r = {};
  for (let i in o) r[X(i)] = o[i];
  for (let i of n ?? []) r[i] = t;
  return r;
}
function nn(e, t) {
  return `override/${e}/${t}`;
}
function Y(e) {
  return e.startsWith("override/");
}
function ue(e) {
  let [t, n, o] = e.split("/");
  return t !== "override" || !n || !o ? [void 0, void 0] : [n, o];
}
function me(e, t, n, o) {
  let r = t.replicaInfo;
  if (!r) return null;
  let i = r.overrides,
    d = i[n],
    s = d ? void 0 : {};
  for (let f in o)
    f !== "_deleted" &&
      (ce(f, d?.[f], o[f]) ||
        (s || (s = { ...d }),
        f === "masks"
          ? (s[X(f)] = B(o[f]))
          : f === "styledText"
            ? (s[X(f)] = z(o[f]))
            : (s[X(f)] = G(o[f]))));
  let a = o._deleted;
  if (a && d) for (let f of a) d[f] !== void 0 && (s || (s = { ...d }), delete s[f]);
  if (!s) return null;
  let l = t.asDraft(e),
    u = { ...i };
  return (
    Ge(s) ? delete u[n] : (u[n] = s),
    l.setProp("replicaInfo", { ...r, overrides: u }),
    (l.cache.rebuildReplica = !0),
    l
  );
}
function Gn(e, t, n) {
  let o = t.replicaInfo;
  if (!o) return;
  let r = o.overrides;
  if (!r?.[n]) return;
  let i = { ...r };
  delete i[n];
  let d = t.asDraft(e);
  return (d.setProp("replicaInfo", { ...o, overrides: i }), (d.cache.rebuildReplica = !0), d);
}
function Tt(e, t) {
  return e === "styledText" && t?.toJS ? t.toJS() : t;
}
function xt(e, t, n, o, r) {
  return t === n || ((t = Tt(e, t)), (n = Tt(e, n)), D(t, n))
    ? !1
    : (t === void 0 ? (o._deleted || (o._deleted = []), o._deleted.push(e)) : (o[St(e)] = t),
      n === void 0 ? (r._deleted || (r._deleted = []), r._deleted.push(e)) : (r[St(e)] = n),
      !0);
}
function wt(e, t, n, o) {
  let r = !1,
    i = {},
    d = {};
  for (let s in o) r = xt(s, n[s], o[s], d, i) || r;
  for (let s in n) s in o || (r = xt(s, n[s], o[s], d, i) || r);
  if (r) return { id: nn(e, t), from: d, to: i };
}
function Ot(e, t, n) {
  if (!(N(t) || N(n))) return;
  let o = t ? t.id : n ? n.id : "",
    r = t?.replicaInfo?.overrides ?? {},
    i = n?.replicaInfo?.overrides ?? {};
  for (let d in i) {
    let s = i[d];
    if (!s) continue;
    let a = wt(o, d, r[d] ?? {}, s);
    a && e.push(a);
  }
  for (let d in r) {
    if (i[d]) continue;
    let s = r[d];
    if (!s) continue;
    let a = wt(o, d, s, {});
    a && e.push(a);
  }
}
function rn(e, t) {
  return !(e.master !== t.master || e.inheritsFrom !== t.inheritsFrom);
}
function kt(e) {
  return e instanceof j ? e.toJS() : e;
}
function on(e, t) {
  return D(kt(e), kt(t));
}
function pe(e, t, n) {
  return t === n
    ? !0
    : !t || !n
      ? t !== t && n !== n
      : e === "replicaInfo"
        ? rn(t, n)
        : e === "styledText"
          ? on(t, n)
          : D(t, n);
}
function ye(e, t) {
  if (e === "replicaInfo") {
    let n = t;
    return (
      n &&
      (n.inheritsFrom ? { master: n.master, inheritsFrom: n.inheritsFrom } : { master: n.master })
    );
  }
  if (e === "styledText") {
    let n = t;
    return n && n.toJS();
  }
  return t;
}
function Ft(e) {
  return e.startsWith("$");
}
function Ce(e) {
  if (e instanceof F) return e;
  if (x(e)) return new F({ ...e });
  if (Array.isArray(e)) return e.map(Ce);
  if (Z(e) && e.constructor === Object) {
    let t = Pt(e) ? bt(e) : e,
      n = {};
    for (let o in t) n[o] = Ce(t[o]);
    return n;
  }
  return e;
}
var sn = ["closure", "save", "transient"];
function dn(e) {
  return sn.some((t) => t === e);
}
function an(e, t) {
  return dn(e) && Z(t) && !(t instanceof F) ? new F(t) : Ce(t);
}
function Mt(e) {
  let t = { ...e };
  for (let n in e) Reflect.set(t, n, an(n, e[n]));
  return t;
}
var Lt = new Set(["html", "textContent", "htmlContent"]);
function Ie(e, t, n, o, r) {
  if (!At(o)) return null;
  let i = e.get(o.parentid);
  if (!i || (ie(i) && !i.isLoaded())) return null;
  let d = Et(e, t, n, o);
  return (e.insertNode(d, o.parentid, r), d);
}
function Et(e, t, n, o) {
  let r = lt(n);
  if (!r) throw new Error("Unknown node class: " + n);
  let i = o.replicaInfo;
  if (i) {
    let d = e.get(i.master);
    if (!d || !E(d)) throw Error("broken diff, replica without master: " + t + " " + i.master);
    let s = de(i);
    return qe.create(e, d, {
      overrides: s?.overrides,
      owner: t,
      inheritsFrom: s?.inheritsFrom,
      duplicatedFrom: o.duplicatedFrom,
      fromDiff: !0,
    });
  }
  return ct(r)
    ? (g(rt(t), "Invalid EntityReferenceNode ID: " + t), new r({ ...he(o), id: t }))
    : new r({ ...he(o), id: t });
}
function At(e) {
  return e != null && typeof e.parentid == "string";
}
function jt(e, t) {
  e.has(t) && e.remove(t);
}
function Kt(e, t) {
  return e === "guidesX" || e === "guidesY"
    ? mt(t)
    : (Ee(e) || e === "formSelectOptions") && Array.isArray(t)
      ? t
      : e === "replicaInfo"
        ? de(t)
        : We(e) || Ke(e) || ut(e)
          ? t
          : e === "masks"
            ? B(t)
            : e === "styledText"
              ? z(t)
              : G(t);
}
function he(e) {
  let t = {};
  for (let n in e) n !== "_deleted" && (t[n] = Kt(n, e[n]));
  return t;
}
function M(e, t, n, o = !1) {
  let r = e.get(t);
  if (!r) return null;
  let i = n.to;
  if (i.parentid && r.parentid !== i.parentid) {
    if (!e.get(i.parentid)) return (e.remove(t), null);
    e.move(t, i.parentid, n.position);
  } else n.position !== n.fromPosition && e.move(t, r.parentid, n.position);
  let d = fn(e, r, i, o);
  return (d && i.replicaInfo && N(d) && (d.cache.rebuildReplica = !0), d);
}
function _t(e, t, n) {
  e.setProp(t, n);
}
function fn(e, t, n, o = !1) {
  let r = null,
    i = Le(t),
    d = !1,
    s = !1;
  for (let l in n) {
    if (l === "_deleted") continue;
    let u = l;
    if (u === "id" || u === "__class") continue;
    let f = n[l];
    if (l === "replicaInfo" && f) {
      let m = t.replicaInfo;
      if (m?.master === f.master && m?.inheritsFrom === f.inheritsFrom) continue;
      f = { ...f, overrides: m?.overrides ?? {} };
    }
    if (pe(l, t[u], f)) continue;
    r || (r = t.asDraft(e));
    let c = ae.reviveProperty(l, f);
    (l.startsWith("$") ? r.setProp(l, c) : _t(r, u, c), (d ||= i && re(l)), (s ||= Lt.has(l)));
  }
  let a = n._deleted;
  if (a)
    for (let l of a) {
      let u = l;
      u === "id" ||
        u === "__class" ||
        (t[u] !== void 0 &&
          (r || (r = t.asDraft(e)),
          Ft(l) ? r.deleteProp(l) : o ? r.resetToDefault(l) : _t(r, u, void 0),
          (d ||= i && re(l)),
          (s ||= Lt.has(l))));
    }
  return (r && s && _e(r) && r.cache.resetContent(), d && t.cache.controlPropVersion++, r);
}
function ge(e, t, n) {
  let o = n.replicaInfo;
  if (o?.master) {
    let i = e.get(o.master);
    if (!i || !E(i)) return !0;
  }
  if (o?.inheritsFrom) {
    let i = e.get(o.inheritsFrom);
    if (!i || !(N(i) || E(i))) return !0;
  }
  if (!n.parentid) return !1;
  let r = n.parentid ? e.get(n.parentid) : void 0;
  return r ? e.isAncestorOfNode(r, t) : !0;
}
function ln(e, t) {
  let n = e.length;
  if (n !== t.length) return !1;
  for (let o = 0; o < n; o++) if (e.at(o).id !== t[o]) return !1;
  return !0;
}
function cn(e, t, n) {
  if (ln(t.children, n)) return;
  let o = [];
  for (let d = 0, s = n.length; d < s; d++) {
    let a = e.get(n[d]);
    a && a.parentid === t.id && o.push(a);
  }
  let r = new Set(n),
    i = t.children;
  for (let d of i) r.has(d.id) || o.push(d);
  un(i, o) || t.asDraft(e).setProp("children", new Ue(o));
}
function un(e, t) {
  return e.length !== t.length ? !1 : e.every((n, o) => t[o] === n);
}
function Q(e, t, n) {
  if (!e) return;
  if (n) for (let i of n) i !== "_deleted" && delete e[i];
  if (!t) return;
  let o = [];
  for (let i of t) e[i] !== void 0 && o.push(i);
  if (o.length === t.length) {
    n || delete e._deleted;
    return;
  }
  let r = new Set(t);
  for (let i of o) r.delete(i);
  if (n) for (let i of n) r.add(i);
  r.size === 0 ? delete e._deleted : (e._deleted = Array.from(r));
}
function Fr(e, t) {
  g(e.id === t.id, "must be the same id");
  let n = e.to._deleted,
    o = t.to._deleted;
  if ((Object.assign(e.to, t.to), Q(e.to, n, o), e.from && t.from)) {
    let r = e.from._deleted,
      i = t.from._deleted;
    (Object.assign(e.from, t.from, { ...e.from }), Q(e.from, i, r));
  }
  (t.diffOverrides && (e.diffOverrides = t.diffOverrides),
    t.toChildren && (e.toChildren = t.toChildren),
    t.position !== void 0 && (e.position = t.position),
    t.fromPosition !== void 0 && e.fromPosition === void 0 && (e.fromPosition = t.fromPosition),
    t.removed
      ? (delete e.added, (e.removed = t.removed))
      : t.added && ((e.added = t.added), delete e.removed),
    t.previousScope && (e.previousScope = t.previousScope));
}
function Mr(e) {
  let t = {},
    n = new Set();
  for (let o of e)
    for (let r of o.changes) {
      let i = t[r.id];
      if (!i)
        ((i = { ...r }),
          (i.to = { ...r.to }),
          (i.from = { ...r.from }),
          (t[r.id] = i),
          r.added && n.add(r.id));
      else {
        let d = i.to?._deleted,
          s = r.to?._deleted;
        (Object.assign(i.to, r.to), Q(i.to, d, s));
        let a = i.from?._deleted,
          l = r.from?._deleted;
        (Object.assign(i.from, r.from, { ...i.from }),
          Q(i.from, l, a),
          r.diffOverrides && (i.diffOverrides = r.diffOverrides),
          !i.fromChildren && r.fromChildren && (i.fromChildren = r.fromChildren),
          r.toChildren && (i.toChildren = r.toChildren),
          r.position !== void 0 && (i.position = r.position),
          i.fromPosition === void 0 &&
            r.fromPosition !== void 0 &&
            (i.fromPosition = r.fromPosition),
          r.removed
            ? n.has(r.id)
              ? delete t[r.id]
              : (delete i.added, (i.removed = r.removed))
            : r.added && ((i.added = r.added), delete i.removed));
      }
    }
  return Object.values(t);
}
function mn(e, t) {
  let n = [];
  for (let o = 0, r = t.length; o < r; o++) {
    let i = t[o];
    if (!i.to.parentid) continue;
    let d = e.get(i.id);
    d && n.push(d.parentid);
  }
  return n;
}
function pn(e, t, n) {
  if (!t.to.parentid) return;
  let o = e.get(t.id);
  if (!o) return;
  let r = n.indexOf(o.parentid);
  r !== -1 && n.splice(r, 1);
}
function Lr(e, t) {
  e.lineage.withoutEditHooks(() => {
    e.applyingDiffs = !0;
    try {
      let n = t,
        o = mn(e, t);
      for (; t.length > 0;) {
        let r = [];
        for (let i = 0, d = t.length; i < d; i++) {
          let s = t[i],
            a = s.id;
          s.added
            ? ge(e, s.id, s.to)
              ? r.push(s)
              : e.has(a)
                ? M(e, a, s)
                : Ie(e, a, s.added, s.to, s.position)
            : s.removed || (ge(e, s.id, s.to) ? r.push(s) : (pn(e, s, o), M(e, a, s)));
        }
        if (r.length === 0 || r.length === t.length) break;
        t = r;
      }
      for (let r = 0, i = n.length; r < i; r++) {
        let d = n[r],
          s = d.toChildren;
        if (!s || s.length === 0) continue;
        let a = e.get(d.id);
        if (a) {
          if (!a.children) throw Error("assertion failure: node has no children");
          cn(e, a, s);
        }
      }
      for (let r = 0, i = n.length; r < i; r++) {
        let d = n[r];
        d.removed && jt(e, d.id);
      }
      for (let r = 0, i = n.length; r < i; r++) {
        let d = n[r];
        if (!Y(d.id)) continue;
        let [s, a] = ue(d.id);
        if (!s || !a) continue;
        let l = e.get(s);
        l && me(e, l, a, d.to);
      }
    } finally {
      e.applyingDiffs = !1;
    }
  });
}
function _r(e, t, n, o = !1) {
  let r = gn(t, n, o);
  return (r && e.push(r), Ot(e, t, n), r);
}
var yn = new Set([...je, "id", "children", "_deleted"]),
  Cn = { parentid: !0, replicaInfo: !0, originalid: !0, duplicatedFrom: !0 };
function vn(e, t) {
  let n = e.length;
  if (n !== t.length) return !1;
  for (let o = 0; o < n; o++) if (e.at(o).id !== t.at(o).id) return !1;
  return !0;
}
function hn(e, t, n) {
  (t && n && vn(t, n)) ||
    (t && (e.fromChildren = t.map((o) => o.id)), n && (e.toChildren = n.map((o) => o.id)));
}
function gn(e, t, n = !1) {
  let r = { id: t ? t.id : e ? e.id : "", from: {}, to: {} };
  if (t)
    if (e) {
      if (A(t)) return;
    } else {
      if (A(t)) return;
      let d = t.__class;
      ((e = se(d)), (r.added = d));
    }
  else {
    if (!e) throw Error("assertion failed: at least one node must be given");
    if (A(e)) return;
    let d = e.__class;
    ((t = se(d)), (r.removed = d));
  }
  let i = In(e, t, r);
  if ((n && (delete r.to.parentid, delete r.from.parentid), !!i))
    return (
      (t instanceof Ye ||
        t instanceof Qe ||
        (t instanceof Xe && (r.added || r.removed || !r.to.codeComponentIdentifier)) ||
        t instanceof He ||
        t instanceof ft ||
        (r.added && t instanceof nt) ||
        (r.added && t instanceof et) ||
        (r.added && t instanceof at) ||
        t instanceof ot ||
        t instanceof it) &&
        (r.ignoreInUndo = !0),
      r
    );
}
function In(e, t, n) {
  let o = n.from,
    r = n.to,
    i = N(e) || N(t),
    d = !1,
    s = new Set([...t.keys(), ...e.keys()]);
  for (let a of s) {
    if (i) {
      if (!(a in Cn)) continue;
    } else {
      if (a === "children") {
        (hn(n, e.children, t.children), (n.fromChildren || n.toChildren) && (d = !0));
        continue;
      }
      if (yn.has(a)) continue;
    }
    let l = a,
      u = e[l],
      f = t[l];
    pe(a, u, f) ||
      (u === void 0 ? (o._deleted || (o._deleted = []), o._deleted.push(a)) : (o[a] = ye(a, u)),
      f === void 0 ? (r._deleted || (r._deleted = []), r._deleted.push(a)) : (r[a] = ye(a, f)),
      (d = !0));
  }
  if (!(!d && !n.added && !n.removed)) return n;
}
ae.setGeneric("reviveProperty", Kt);
function ve(e, t, n) {
  if (e.removed) {
    t.remove(e.id);
    return;
  }
  if (e.added) {
    if (!At(e.to)) return;
    if (!t.has(e.id)) {
      let s = Et(t.getCanvasTreeProxy(), e.id, e.added, e.to);
      t.insertNode(s, e.to.parentid, e.position);
      return;
    }
  }
  if (e.to.parentid || e.position !== e.fromPosition) {
    let s = n.getParentId(e.id);
    if (s === R) return;
    let a = e.to.parentid ?? s;
    a && a !== R && n.moveNode(e.id, a, e.position);
  }
  let { _deleted: o, parentid: r, ...i } = e.to,
    d = t.getAnyNode(e.id);
  if (d) {
    for (let s of o ?? []) i[s] = void 0;
    d.set(he(i));
  }
}
function bn(e, t, n, o, r) {
  let i = t.to.parentid;
  if (!i) return !1;
  let d = e.get(i);
  return !d || (ie(d) && !d.isLoaded()) || n.getParentId(t.id) === R
    ? !1
    : be(e, t.id, i, t.position, n, o, t.to, r);
}
function be(e, t, n, o, r, i, d, s) {
  if (e.has(t)) return !0;
  let a = r.getObject(t);
  if (!a || typeof a.__class != "string") return !1;
  let { children: l, parentid: u, id: f, ...c } = a,
    m = { ...c, ...d, ...s?.getEditedNodeFor(t), parentid: n };
  if (!Ie(e, t, a.__class, m, o)) return !1;
  for (let C of r.getChildrenIds(t))
    i.has(C) || (r.getParentId(C) !== R && be(e, C, t, void 0, r, i, void 0, s));
  return !0;
}
function Pn(e, t, n, o) {
  let r = new Set(),
    i = new Set();
  for (let s of t) (i.add(s.id), s.added && (e.has(s.id) || r.add(s.id)));
  let d = (s) => {
    if (!o) return !1;
    let a = o.get(s);
    if (!a) return !1;
    let l = o.getScopeNodeFor(a)?.id;
    if (!l) return !1;
    let u = e.get(l);
    return u != null && !u.isLoaded();
  };
  for (let s of t) {
    if (!s.removed || e.has(s.id) || o?.get(s.id)) continue;
    let a = n.getParentId(s.id);
    a === void 0 || a === R || n.removeNode(s.id);
  }
  for (let s of r)
    for (let a of n.getChildrenIds(s)) i.has(a) || e.has(a) || d(a) || n.removeNode(a);
}
function Dn(e, t, n, o, r) {
  e.applyingDiffs = !0;
  let i = r?.transient === !0;
  n && !i && Pn(e, t, n, o);
  let d = new Set(),
    s = new Set();
  for (let f of t) (f.added && s.add(f.id), (f.added || f.to.parentid) && d.add(f.id));
  let a = t,
    l = new Set(),
    u = t.filter((f) => !Y(f.id));
  for (; u.length > 0;) {
    let f = [];
    for (let c of u) {
      let m = c.id;
      if (l.has(m)) {
        if (!c.added) continue;
        l.delete(m);
      }
      if (n && o && !e.has(m))
        if (c.added) {
          let C = o.get(c.to.parentid);
          if (!C) {
            f.push(c);
            continue;
          }
          let h = o.getScopeNodeFor(C)?.id,
            I = e.get(h);
          if (I && !I.isLoaded()) {
            (s.delete(m), i || ve(c, o, n));
            continue;
          }
        } else if (c.removed) {
          (l.add(m), i || ve(c, o, n));
          continue;
        } else if (c.to.parentid && !e.has(c.to.parentid) && s.has(c.to.parentid)) {
          f.push(c);
          continue;
        } else if (bn(e, c, n, d, o)) {
          M(e, m, c, !0);
          continue;
        } else {
          i || ve(c, o, n);
          continue;
        }
      if (c.removed) {
        (jt(e, m), l.add(m));
        continue;
      }
      if (ge(e, c.id, c.to)) {
        f.push(c);
        continue;
      }
      if (c.added) {
        if ((s.delete(m), e.has(m))) M(e, m, c, !0);
        else if (Ie(e, m, c.added, c.to, c.position) && n && !i)
          for (let h of n.getChildrenIds(m))
            d.has(h) || (n.getParentId(h) !== R && be(e, h, m, void 0, n, d, void 0, o));
      } else M(e, m, c, !0);
    }
    if (f.length === 0 || f.length === u.length) break;
    u = f;
  }
  for (let f of a) {
    if (l.has(f.id) || !Y(f.id)) continue;
    let [c, m] = ue(f.id);
    if (!c || !m) continue;
    let C = e.get(c);
    if (!C && i) continue;
    let h = C ? null : o?.get(c),
      I = C ?? h;
    if (!I) {
      g(n, "Store must be defined to write data-only changes");
      let w = Mt(Vt(f.to, R));
      n.updateNestedObject([c, "replicaInfo", "overrides", m], w);
      continue;
    }
    let S = C ? e : o?.getCanvasTreeProxy();
    (g(S), me(S, I, m, f.to));
  }
  e.applyingDiffs = !1;
}
function Er(e, t, n, o, r) {
  let i = t
    .map((d) => {
      let s = d.id,
        a = d.added,
        l = d.removed,
        u = d.to,
        f = d.from;
      if (!f) throw Error("Changes cannot be reversed if they lack the 'from' field.");
      let c = d.diffOverrides,
        m = d.previousScope,
        C = d.fromPosition,
        h = d.position;
      return {
        id: s,
        added: l,
        removed: a,
        to: f,
        from: u,
        position: C,
        fromPosition: h,
        diffOverrides: c,
        previousScope: m,
      };
    })
    .reverse();
  Dn(e, i, n, o, r);
}
var Pe = P(ee(), 1);
var Wt = P(ee(), 1),
  Ut = P(Yt(), 1);
var zt = P(_(), 1);
function Nn(e, t) {
  return { ...ne(e, t), transformTemplate: Oe(e) };
}
function Rn(e) {
  if (!(e.width === "auto" && e.height === "auto")) return e.width ?? "auto";
}
function Sn(e) {
  return { ...e, __fromCanvasComponent: !0, width: Rn(e) };
}
var qt = { [Ze]: !0 };
Object.freeze(qt);
function Gt({
  node: e,
  combinedValueMap: t,
  frameProps: n,
  getCodeComponentProps: o,
  renderVectorWithIdentifier: r,
}) {
  let i = x(e.dynamicVectorSetIdentifier)
      ? e.resolveValue("dynamicVectorSetIdentifier", t)
      : e.codeComponentIdentifier,
    d = J(i) ? i?.identifier : L(i) && k(i) ? i : void 0,
    s = k(d),
    a = n.id ?? Ae(e.id),
    l = e.isVisible(),
    u = (0, Wt.useRef)(null);
  ke({ id: a, _needsMeasure: n._needsMeasure, visible: l }, u);
  let [f] = Fe(Sn(n));
  return !d || !i || !l
    ? null
    : s
      ? r(d, () => ({
          ...qt,
          ...Nn(n.center, f),
          ...o(),
          ref: u,
          id: a,
          style: f,
          "data-framer-component-type": "Frame",
        }))
      : (0, Ut.isValidElementType)(i)
        ? (0, zt.jsx)(i, {
            ...o(),
            ...ne(void 0, f),
            ref: u,
            id: a,
            style: f,
            "data-framer-component-type": "Frame",
          })
        : null;
}
var y = P(_(), 1);
function Bt(e) {
  return Pe.default.forwardRef((t, n) => {
    let o = le(),
      [r, i] = $(o, e);
    switch (r.status) {
      case "loading":
        return (0, y.jsx)("div", {
          className: t.className,
          style: t.style,
          children: (0, y.jsx)(O, {}),
        });
      case "error":
        return (0, y.jsx)("div", {
          className: t.className,
          style: t.style,
          children: (0, y.jsx)(O, { error: { title: r.title, message: r.message } }),
        });
      default: {
        let d = r.definition.class;
        return (0, y.jsx)(i, { children: (0, y.jsx)(d, { ...t, ref: n }) });
      }
    }
  });
}
var Tn = Pe.default.forwardRef(function ({ tracker: t, identifier: n, getProps: o }, r) {
  let [i, d] = $(t.modulesRuntime, n),
    { id: s, style: a, className: l, ...u } = o();
  switch (i.status) {
    case "loading":
      return (
        s && t.trackLoading(s),
        (0, y.jsx)(te.div, { className: l, style: a, children: (0, y.jsx)(O, {}) })
      );
    case "error":
      return (
        s && t.trackLoaded(s),
        (0, y.jsx)(te.div, {
          className: l,
          style: a,
          children: (0, y.jsx)(O, { error: { title: i.title, message: i.message } }),
        })
      );
    default: {
      let f = i.definition.class;
      return (
        s && t.trackLoaded(s),
        (0, y.jsx)(d, {
          children: (0, y.jsx)(f, {
            ref: r,
            ...u,
            id: s,
            style: a,
            "data-framer-component-type": "Frame",
          }),
        })
      );
    }
  }
});
function xn({ identifier: e }) {
  let t = le();
  return ($(t, e), null);
}
function io({ tracker: e, node: t, activeLocale: n, combinedValueMap: o, frameProps: r }) {
  return Gt({
    node: t,
    combinedValueMap: o,
    frameProps: r,
    getCodeComponentProps() {
      return t.getCodeComponentProps(
        e.componentLoader,
        Nt(),
        o,
        n,
        e.createFetchDataValueResolver(t)
      );
    },
    renderVectorWithIdentifier(i, d) {
      let s = x(t.dynamicVectorSetIdentifier)
          ? t.resolveValue("dynamicVectorSetIdentifier", o)
          : t.codeComponentIdentifier,
        a = J(s) ? s.identifier : s;
      return (0, y.jsxs)(y.Fragment, {
        children: [
          a !== t.codeComponentIdentifier &&
          k(t.codeComponentIdentifier) &&
          Me(t.codeComponentIdentifier)
            ? (0, y.jsx)(xn, { identifier: t.codeComponentIdentifier })
            : null,
          (0, y.jsx)(Tn, { tracker: e, getProps: d, identifier: i }),
        ],
      });
    },
  });
}
var De = class {
  constructor(t, n, o, r, i, d = "eager", s, a) {
    this.componentLoader = n;
    this.collectionNode = o;
    this.locale = r;
    this.visibility = i;
    ((this.sharedTypesUpdate = fe(t, o.variables)),
      (this.includeDrafts = a),
      (this.resolvers = s ?? {
        resolveColor: (p) => p,
        resolveFile: (p) => this.assetResolver(p),
        resolveImage: (p, v) => {
          let b = this.assetResolver(p);
          if (!Ve(b)) return { src: b, ...v };
        },
        resolveLink: (p) => st(this.tree, p),
        resolveRichTextPointer: (p) => p,
        resolveVectorSetItemPointer: (p) => p,
      }));
    let l = Ct(o.variables),
      u = o.getSlugVariable(),
      f = pt(t, o.getPropertyControls(t, n)),
      c = Object.entries(f),
      m = {
        id: { type: "string", isNullable: !1 },
        [U]: { type: "date", isNullable: !0 },
        [q]: { type: "date", isNullable: !0 },
        [K]: { type: "string", isNullable: !0 },
        [W]: { type: "string", isNullable: !0 },
      };
    for (let [p, v] of c) {
      let b = It(v);
      b && (m[p] = b);
    }
    this.schema = m;
    let C = ["id", U, q, K, W, ...Object.keys(f)],
      h = o.getSortedChildren(i, "group-drafts"),
      I = a === !1 ? h.filter((p) => p.isDraft !== !0) : h,
      S = r ? I.filter((p) => ze(p, r.id) !== "exclude") : I,
      w = new Map(),
      Ne = new Set();
    for (let p of Be(t, "includeDrafts")) (w.set(p.id, p), Ne.add(p.id));
    for (let p = 0; p < S.length; p++) {
      let v = S.at(p);
      if (!v) continue;
      let b;
      if (r) {
        let T = tt(v, r, oe, Ne);
        b = w.get(T) ?? w.get(oe);
      }
      let Re = S[p - 1],
        Se = S[p + 1],
        Te = (T) => {
          let V = f[T],
            xe = V && vt(T, V, l, f, v);
          if (V && xe) {
            let we = T === u?.id,
              Xt = we ? r : b;
            return (
              gt({
                control: we ? ht(V) : V,
                controlProp: xe,
                resolvers: this.resolvers,
                locale: Xt,
                item: v,
              }) ?? null
            );
          }
          switch (T) {
            case "id":
              return { type: "string", value: v.id };
            case U:
              return v.createdAt
                ? { type: "date", value: new Date(v.createdAt).toISOString() }
                : null;
            case q:
              return v.updatedAt
                ? { type: "date", value: new Date(v.updatedAt).toISOString() }
                : null;
            case K:
              return Re ? { type: "string", value: Re.id } : null;
            case W:
              return Se ? { type: "string", value: Se.id } : null;
          }
        },
        $t = d === "eager" ? wn(C, Te) : Vn(C, Te),
        Ht = { pointer: String(p), data: $t };
      this.items.push(Ht);
    }
    d === "lazy" && (this.scannedFields = { id: this.schema.id });
  }
  componentLoader;
  collectionNode;
  locale;
  visibility;
  schema;
  items = [];
  indexes = [];
  scannedFields;
  assetResolver = Dt();
  usedComponents = new Map();
  sharedTypesUpdate;
  resolvers;
  includeDrafts;
  get tree() {
    let t = this.collectionNode.tree();
    return (g(t, "Collection node must be in a tree"), t);
  }
  resolveRichText(t) {
    return On(t, this.tree, this.componentLoader, this.usedComponents);
  }
  resolveVectorSetItem(t) {
    return t;
  }
  async scanItems() {
    return this.items;
  }
  async resolveItems(t) {
    return t.map((n) => {
      let o = Number(n),
        r = this.items[o];
      return (g(r, "Item must exist"), r);
    });
  }
  compareItems(t, n) {
    return Number(t.pointer) - Number(n.pointer);
  }
};
function wn(e, t) {
  let n = {};
  for (let o of e) {
    let r = t(o);
    r !== void 0 && (n[o] = r);
  }
  return n;
}
function Vn(e, t) {
  let n = {};
  for (let o of e)
    Object.defineProperty(n, o, {
      configurable: !0,
      enumerable: !0,
      get() {
        let r = t(o);
        return (Object.defineProperty(n, o, { value: r, enumerable: !0 }), r);
      },
    });
  return n;
}
function On(e, t, n, o) {
  g(Je(e), "Pointer must be rich text");
  for (let r of kn(e)) {
    let i = n.reactComponentForIdentifier(r);
    i && o.set(r, i);
  }
  return yt(e, { componentLoader: n, resolveVectorSetItem: (r) => Bt(r), tree: t });
}
function kn(e) {
  if (L(e)) return dt(e);
  let t = new Set();
  return (
    $e(e, {
      module(n) {
        t.add(n.identifier);
      },
    }),
    t
  );
}
var Jt = new WeakMap();
function To(e, t, n, o, r) {
  let i = Jt.get(n) ?? [];
  Jt.set(n, i);
  let d = i.findIndex((l) => l.visibility === r && l.locale === o),
    s = i[d];
  if (s && s.sharedTypesUpdate === fe(e, n.variables) && Fn(s, t)) return s;
  let a = new De(e, t, n, o, r);
  return (d >= 0 ? (i[d] = a) : i.push(a), a);
}
function Fn(e, t) {
  for (let [n, o] of e.usedComponents) if (t.reactComponentForIdentifier(n) !== o) return !1;
  return !0;
}
export {
  Vt as a,
  Y as b,
  ue as c,
  me as d,
  Gn as e,
  Ot as f,
  Ft as g,
  an as h,
  Mt as i,
  he as j,
  fn as k,
  Fr as l,
  Mr as m,
  Lr as n,
  _r as o,
  gn as p,
  Dn as q,
  Er as r,
  Qt as s,
  le as t,
  Gt as u,
  Bt as v,
  io as w,
  De as x,
  On as y,
  kn as z,
  To as A,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-RIE4K4FB.mjs.map
