import { c as Mr } from "./chunk-H45YQ23K.mjs";
import { a as ae } from "./chunk-WF6TJE5W.mjs";
import {
  $d as xr,
  Td as br,
  Wd as Rr,
  Xd as Pr,
  je as Ir,
  ke as oe,
  le as ne,
  me as Tr,
  se as Vr,
} from "./chunk-Y7MPCX2M.mjs";
import { a as ie } from "./chunk-JWL3473Q.mjs";
import { a as Ie } from "./chunk-P4KSW2HV.mjs";
import { c as xe } from "./chunk-EZNSZFKE.mjs";
import {
  La as ur,
  Ma as fr,
  Na as Cr,
  Pa as hr,
  Ua as yr,
  Va as gr,
  Wa as vr,
  oa as te,
  x as cr,
} from "./chunk-JQOJKGOC.mjs";
import { $ as D, N as mr, _ as lr, b as sr, f as pr } from "./chunk-DCPM3XK4.mjs";
import {
  Ed as or,
  Jd as nr,
  S as Ge,
  U as Qe,
  db as rr,
  eb as tr,
  qi as ir,
  ri as dr,
  sg as ar,
  si as k,
} from "./chunk-5MRYMCD7.mjs";
import {
  Ok as Ue,
  Pk as je,
  _j as _e,
  ml as re,
  nl as Ze,
  ph as Oe,
  ql as er,
} from "./chunk-E57GDMVZ.mjs";
import {
  Aa as W,
  Ab as Me,
  E as J,
  Ea as Pe,
  Fa as H,
  Ia as x,
  Kq as qe,
  Le as Z,
  Mh as ke,
  Mi as U,
  Nh as De,
  Oh as Fe,
  Ph as Ee,
  Ug as Ne,
  Uq as j,
  fa as be,
  fq as We,
  fr as Ke,
  gr as $e,
  hr as Je,
  jq as He,
  jr as ee,
  lk as ze,
  mr as Xe,
  ni as Ae,
  np as Be,
  nr as Ye,
  pe as Le,
  xa as Re,
  zg as we,
} from "./chunk-URVEOWDR.mjs";
import { d as Te, f as Ve, g as Y, o as Se } from "./chunk-XNBMGWO2.mjs";
import { g as $ } from "./chunk-WCKYYOJP.mjs";
import { a as Sr } from "./chunk-F7276LDB.mjs";
import { a as ge } from "./chunk-5W6CTXDC.mjs";
import { jf as ve } from "./chunk-DPHJW6UJ.mjs";
import { a as X } from "./chunk-YVT73FKN.mjs";
import { a as C } from "./chunk-2FCXHKEL.mjs";
import { a as L } from "./chunk-SWYZG2NI.mjs";
import { m as he } from "./chunk-7TIAP3O4.mjs";
import { j as z } from "./chunk-ZXPZRVKN.mjs";
import { b as P, f as K, g as _, j as B } from "./chunk-ARJ7WQTJ.mjs";
import { b as ye } from "./chunk-4JY5UMT2.mjs";
import { e as c } from "./chunk-WLHSDIGQ.mjs";
var Pt = "groundNodeWrapper",
  xt = "d197x122",
  It = "dpj2ndz",
  Tt = "d1tskyf",
  Vt = "d74qriz",
  St = "dyirmfz",
  Mt = "gh7q592",
  Lt = "c880hsu";
function Dt(e, r, t, o, n, a, d, p, s) {
  let { combinedVariableValueMap: i, combinedVariableControlMap: m } =
    e.combineVariableValueAndControlMaps(r, t, o, n, a, d, p, s);
  if (t) {
    let l = Je(t, i, a);
    ((i = ee(i, void 0, l, Xe, t.getPrimaryId())), (m = ee(m, void 0, l, Ye, t.getPrimaryId())));
  }
  return { combinedValueMap: i, combinedControlMap: m };
}
function Ft(e, r, t, o, n, a, d) {
  let p = new Map(t);
  return (p.set(e.getPrimaryId(), j(r, o, n, a, d)), p);
}
var de = c(C(), 1);
function Ht({ tree: e, componentLoader: r, node: t, richTextProps: o, children: n }) {
  let a = t.getComponentPresets(),
    d = {},
    p = Vr();
  for (let [s, i] of a) {
    let m = e.get(i);
    if (!m) continue;
    m.linkTo(t.id);
    let l = r.reactComponentForIdentifier(m.componentIdentifier);
    if (((m.cache.isComponentLoaded = !!l), !l)) continue;
    let u = m.getRawControlProps(),
      f = sr(l, "onlyPresets"),
      h = _e(f, u);
    d[s] = Ge(
      f,
      h,
      Qe({
        assetResolverWithHash: p,
        variableValueResolver: m.cache,
        getVariableControlByReference: (y) => m.cache.getVariableControlByReference(y),
        getResolvedFetchDataValue: void 0,
        getCanvasTree: () => e,
        componentLoader: r,
        fontPreview: m.cache.fontPreview,
      })
    );
  }
  return (0, de.jsx)(mr, { presets: d, children: (0, de.jsx)(hr, { ...o, children: n }) });
}
function G(e) {
  return !(
    e.hasAttribute("data-debug") ||
    e.hasAttribute("data-frame-border") ||
    e.hasAttribute("data-empty-state") ||
    e.hasAttribute("data-framer-background-image-wrapper")
  );
}
function Lr(e) {
  if (!e) return [];
  let r = Array.from(e.children),
    t = r.length;
  if (t === 0) return [];
  let o = r.map((d) => Array.from(d.children).filter(G)),
    n = o.reduce((d, p) => d + p.length, 0),
    a = [];
  for (let d = 0; a.length < n; d++) {
    let p = ur(t, d),
      s = o[p];
    if (s && s.length > 0) {
      let i = s.shift();
      if (!i) continue;
      a.push(i);
    }
  }
  return a;
}
var se = c(L(), 1),
  pe = c(C(), 1);
function wr(e, r) {
  let o = se.default.Children.toArray(e).filter(
    (n) => se.default.isValidElement(n) && (n.props.visible ?? !0)
  );
  if (r) {
    let n = 0;
    for (let {
      index: a,
      attributes: { width: d, height: p, style: s },
    } of r) {
      let i = (0, pe.jsx)(Qr, { width: d, height: p, style: s }, n);
      ((n += 1), o.splice(a, 0, i));
    }
  }
  return o;
}
function Qr({ width: e, height: r, style: t }) {
  return (0, pe.jsx)(x, {
    width: e,
    height: r,
    style: { position: "relative", ...t },
    background: Sr.tint,
    opacity: 0.1,
  });
}
var w = c(L(), 1);
var F = c(C(), 1),
  qr = fr(x),
  po = w.default.forwardRef(function (r, t) {
    let {
        visible: o,
        placeholders: n,
        children: a,
        _needsMeasure: d,
        isRepeater: p = !1,
        style: s,
        ...i
      } = r,
      m = w.default.useContext(W),
      l = w.default.useRef(null),
      u = t ?? l,
      f = r.node && Z(r.node) ? Lr : Kr;
    H(r, u, f);
    let h = wr(a, n);
    if ((he() && ((h = $r(h)), Nr(s || {})), o === !1)) return null;
    let y = r.node && Z(r.node) ? qr : x;
    return m
      ? (0, F.jsx)(J, {
          parentSize: 1,
          children: (0, F.jsx)(y, { ...i, style: s, ref: u, children: h }),
        })
      : (0, F.jsx)(J, {
          parentSize: p ? 1 : 2,
          children: (0, F.jsx)(y, { ...i, style: s, ref: u, children: h }),
        });
  });
function Kr(e) {
  return e ? Array.from(e.children).filter(G) : [];
}
function Nr(e) {
  (!("rotate" in e) || e.rotate === 0) && (e.rotate = "0deg");
}
function $r(e) {
  return e.map((r) => {
    if (!w.default.isValidElement(r)) return r;
    let t = r.props.style || {};
    return (Nr(t), w.default.cloneElement(r, { style: t }));
  });
}
var kr = c(L(), 1);
function ho() {
  return { selectorCache: new Map(), breakpointCache: new Map() };
}
function Jr(e, r, t) {
  if (!r) return [];
  if (!e) return [];
  let o = t.get(e) ?? JSON.parse(e);
  return (t.set(e, o), o[r]);
}
function Xr(e, r) {
  if (!e) return;
  let t = r.get(e) ?? JSON.parse(e);
  if (Ae(t)) return (r.set(e, t), t);
}
function yo(e, r, t, o) {
  let n = e.componentForIdentifier(r)?.annotations,
    a = n?.framerBreakpoints,
    d = n?.framerDefaultVariant,
    p = n?.framerHitTargets;
  return (0, kr.useMemo)(() => {
    if (t === void 0) return;
    let s = Xr(a, o.breakpointCache),
      i = we(s, t) ?? d;
    if (i)
      return {
        activeVariant: i,
        selectors: Jr(p, i, o.selectorCache),
        className: s?.[i]?.canvasClassName,
        minHeight: s?.[i]?.minHeight ?? 1e3,
        rootFontSize: s?.[i]?.rootFontSize ?? Ee,
      };
  }, [a, p, d, t, o]);
}
var S = c(L(), 1);
var Q = c(L(), 1);
var E = c(C(), 1),
  Yr = z("SandboxComponentError");
function Zr(e, r) {
  let t = Se(e);
  return Te(t)
    ? pr(t)
      ? !0
      : r === "canvasComponent"
    : !!(Ve(t) && (t.type === "canvasComponent" || t.type === "screen"));
}
var et = /\s*(?:at|in) (\S+)/;
function rt(e, r) {
  let t = [];
  for (let o of e.split(`
`)) {
    if (!o) continue;
    if (o.match(et)?.[1] === r.name) break;
    t.push(o);
  }
  return t;
}
function Dr(e) {
  class r extends Q.default.Component {
    logsToSentry = !1;
    lastComponentIdentifier;
    state = { isOverBudget: !1 };
    shouldLogToSentry(o, n) {
      return this.lastComponentIdentifier === o
        ? this.logsToSentry
        : ((this.lastComponentIdentifier = o), (this.logsToSentry = Zr(o, n)));
    }
    scheduledTimer;
    scheduleRerenderDueToBudget() {
      this.scheduledTimer ||
        (this.scheduledTimer = window.setTimeout(() => {
          ((this.scheduledTimer = void 0), this.setState({ isOverBudget: !1 }));
        }, 0));
    }
    static getDerivedStateFromError(o) {
      return { lastError: { error: o } };
    }
    componentDidCatch(o, n) {
      if (o instanceof Ie) {
        (this.setState({ isOverBudget: !0 }), this.scheduleRerenderDueToBudget());
        return;
      }
      let a = n.componentStack ? rt(n.componentStack, this.constructor) : void 0;
      this.setState({ lastError: { error: o, stack: a } });
    }
    renderErrorPlaceholder(o) {
      let n = {};
      return (
        this.props.widthType === 2 && ((n.width = 200), (n.widthType = 0)),
        this.props.heightType === 2 && ((n.height = 200), (n.heightType = 0)),
        (0, E.jsx)(x, {
          ...this.props,
          layoutId: void 0,
          layoutIdKey: void 0,
          ...n,
          background: null,
          children: (0, E.jsx)(xe, { error: o }),
        })
      );
    }
    componentDidUpdate(o, n) {
      (this.props.__rendering?.setLastRenderingError(this.state.lastError?.error ?? null),
        this.state.lastError !== void 0 &&
          n.lastError === this.state.lastError &&
          this.setState({ lastError: void 0 }));
    }
    render() {
      let {
          componentLoader: o,
          __logger: n = Yr,
          __externalModuleType: a,
          __rendering: d,
          forwardedRef: p,
          ...s
        } = this.props,
        i = this.props.componentIdentifier,
        { lastError: m } = this.state;
      if (tt(this.props.children)) {
        let l = o.errorForIdentifier(i);
        if (l) {
          let u = ie(l, void 0);
          return this.renderErrorPlaceholder(u);
        }
      }
      if (this.state.isOverBudget) return this.renderErrorPlaceholder({ message: "", title: "" });
      if (m) {
        let l = o.componentForIdentifier(i),
          u = ie(l, m.error);
        if (this.shouldLogToSentry(i, a)) {
          let f = l ? l.file : "???";
          n.reportErrorOncePerMinute(m.error, { file: f, stack: m.stack });
        }
        return this.renderErrorPlaceholder(u);
      }
      return (0, E.jsx)(e, { ...s, ref: p });
    }
  }
  return Q.default.forwardRef((t, o) => (0, E.jsx)(r, { ...t, forwardedRef: o }));
}
function tt(e) {
  if (!e) return !0;
  if (Array.isArray(e)) {
    let r = Q.default.Children.count(e);
    if (r === 0) return !0;
    let [t] = e;
    if (t === null && r === 1) return !0;
  }
  return !1;
}
var me = c(L(), 1),
  Er = c(C(), 1),
  Fr = (e) =>
    me.default.forwardRef((r, t) => {
      let { innerRef: o, ...n } = r,
        a = me.default.useRef(null),
        d = o ?? a;
      return (H(n, d, Pe), (0, Er.jsx)(e, { ...r, innerRef: d, ref: t }));
    });
var V = c(C(), 1);
function ot(e) {
  return e ? e === "framer/Page" || e === "framer/Scroll" : !1;
}
var le = class extends S.default.Component {
    shouldComponentUpdate(r) {
      return !X(this.props, r, !0);
    }
    render() {
      return this.props.children;
    }
  },
  ce = class extends S.default.Component {
    shouldComponentUpdate(r) {
      let t = $.current() !== $.canvas;
      return r._needsMeasure || !X(this.props, r, t);
    }
    render() {
      let {
          children: r,
          innerRef: t,
          forwardedRef: o,
          componentIdentifier: n,
          __withWidth: a,
          isSlotContainer: d,
          ...p
        } = this.props,
        s = this.props.layoutId,
        i = be(),
        m = !ot(n),
        { frameProps: l, childProps: u = {} } = at(p, {
          layoutId: s,
          forwardedRef: o,
          onCanvas: i,
        });
      (a && (u.width = p.width), window.__checkComponentBudget__?.());
      let f = r;
      return (
        (!i || a) &&
          (f = S.default.Children.map(r, (h) =>
            S.default.isValidElement(h) ? S.default.cloneElement(h, u) : h
          )),
        i
          ? (f = (0, V.jsx)(le, { children: f }))
          : m &&
            (f = (0, V.jsx)(ve, {
              inherit: !1,
              id: s,
              children: (0, V.jsx)(Re, { enabled: !1, children: f }),
            })),
        (0, V.jsx)(W.Provider, {
          value: !d,
          children: (0, V.jsx)(x, {
            "data-framer-component-container": !0,
            background: null,
            overflow: "visible",
            ref: t,
            ...l,
            "data-framer-component-type": "ComponentContainer",
            style: { ...l.style, pointerEvents: void 0 },
            children: f,
          }),
        })
      );
    }
  },
  nt = S.default.forwardRef((e, r) => (0, V.jsx)(ce, { ...e, forwardedRef: r })),
  Go = Dr(cr(Fr(nt)));
function at(e, { layoutId: r, forwardedRef: t, onCanvas: o }) {
  if (o) return { frameProps: e };
  let {
    opacity: n,
    children: a,
    left: d,
    right: p,
    top: s,
    bottom: i,
    center: m,
    centerX: l,
    centerY: u,
    aspectRatio: f,
    parentSize: h,
    width: y,
    height: T,
    rotation: g,
    visible: M,
    _constraints: b,
    _initialStyle: v,
    name: R,
    positionSticky: Ce,
    positionStickyTop: I,
    positionStickyRight: N,
    positionStickyBottom: A,
    positionStickyLeft: O,
    style: Wr,
    duplicatedFrom: Hr,
    widthType: Ur,
    heightType: jr,
    ...Gr
  } = e;
  return {
    childProps: Object.assign(Gr, { ref: t }),
    frameProps: {
      id: e.id + "-container",
      layoutId: r,
      style: Wr,
      _constraints: b,
      _initialStyle: v,
      left: d,
      right: p,
      top: s,
      bottom: i,
      center: m,
      centerX: l,
      centerY: u,
      aspectRatio: f,
      parentSize: h,
      width: y,
      height: T,
      rotation: g,
      visible: M,
      name: R,
      duplicatedFrom: Hr,
      widthType: Ur,
      heightType: jr,
      positionSticky: Ce,
      positionStickyTop: I,
      positionStickyRight: N,
      positionStickyBottom: A,
      positionStickyLeft: O,
    },
  };
}
var ue = c(C(), 1),
  Ar = "framer-viewport-portal-root";
function Ko(e) {
  return e.id.startsWith(Ar);
}
function it(e, r = "none") {
  return `${Ar}-${e}-${r}`;
}
var $o = ({ id: e, viewportHeight: r, type: t }) =>
    (0, ue.jsx)("div", {
      id: it(e, t),
      style: { top: 0, left: 0, right: 0, position: "absolute", height: r, maxHeight: "100%" },
    }),
  dt = "framer-portal-root";
function st(e, r = "none") {
  return `${dt}-${e}-${r}`;
}
var Jo = ({ id: e, type: r }) =>
  (0, ue.jsx)("div", {
    id: st(e, r),
    style: { position: "fixed", width: "100%", height: "100%", top: 0, left: 0, zIndex: Oe },
  });
var pt = z("canvasServerQuery"),
  Or = 50;
function sn(e, r, t, o, n) {
  let a = {
      tree: e,
      componentLoader: r,
      getReferenceValue: (s) => {
        let i = t.cache.getVariableReferenceValue(s, o);
        if (i === void 0 || br(i)) return i;
        ge("A collection list is filtered by a variable whose value is not JSON", t.id, s.id);
      },
      onError: (s, i) => pt.warn(i),
    },
    d = K(t.collectionLimit) ? Math.min(t.collectionLimit, Or) : Or;
  return (
    or(t) && (d = Math.min(d, nr(t))),
    {
      ...{
        collectionId: oe(t),
        columns: ne(ae(e, t)),
        filters: Ir(a, t),
        orderBy: Tr(a, t),
        offset: K(t.collectionStartOffset) ? t.collectionStartOffset : 0,
        limit: d,
      },
      chainedLocaleIds: te(n ?? null),
    }
  );
}
function pn(e, r, t, o) {
  return {
    ...{
      collectionId: oe(r),
      columns: ne(ae(e, r)),
      filters: {
        operator: "all",
        conditions: [{ fieldPath: [], transforms: [{ name: "equals", value: t }] }],
      },
      orderBy: [],
      offset: 0,
      limit: 1,
    },
    chainedLocaleIds: te(o ?? null),
  };
}
var fe = c(C(), 1);
function hn(e) {
  if (!e.__unsafeIsGroundNode()) return;
  let { contentOffsetX: r, contentOffsetY: t } = yr(e.x, e.y);
  return { left: r, top: t };
}
function mt(e, r, t, o, n) {
  let a = n ?? e.getProps(r, t);
  if (Me(e))
    return (0, fe.jsx)(
      vr,
      { ...a, isRootVectorNode: o, children: e.children.map((d) => mt(d, r, t, !1, void 0)) },
      e.id
    );
  if (Ne(e)) return (0, fe.jsx)(gr, { ...a, isRootVectorNode: o }, e.id);
  throw Error(`WARNING: Unknown vector node: ${e.__class}`);
}
function lt({
  tree: e,
  node: r,
  providerId: t,
  componentLoader: o,
  componentLoaderHash: n,
  sandboxRepeaterData: a,
  combinedValueMap: d,
}) {
  if (t === qe)
    return {
      providerControlMap: Ke(),
      providerValueMap: $e(r, d ?? r.cache.getUnsafeInheritedCombinedVariableValueMap()),
    };
  if (We(t)) {
    let i = He(r, t, o, d ?? r.cache.getUnsafeInheritedCombinedVariableValueMap());
    return i ? { providerControlMap: i.controlMap, providerValueMap: i.valueMap } : void 0;
  }
  let p = ir(r, t);
  if (!p) return;
  let s = dr(r, p);
  return {
    providerControlMap: p.getProvidedControlMap(e, s, o, n),
    providerValueMap: p.getProvidedValueMap(e, s, o, a, n),
  };
}
function ct({
  tree: e,
  node: r,
  renderId: t,
  componentLoader: o,
  componentLoaderHash: n,
  sandboxRepeaterData: a,
  combinedValueMap: d,
  combinedControlMap: p,
  trackLoaded: s,
  maxItems: i,
}) {
  let m = De(e, r);
  if (!m) {
    let { controlMap: I } = k(void 0);
    return (a.set(t, void 0, I), null);
  }
  let l = m.providerId;
  ye(l, "Variable must have providerId");
  let u = lt({
    tree: e,
    node: r,
    providerId: l,
    componentLoader: o,
    componentLoaderHash: n,
    sandboxRepeaterData: a,
    combinedValueMap: d,
  });
  if (!u) {
    let { controlMap: I } = k(void 0);
    return (a.set(t, void 0, I), null);
  }
  let { providerControlMap: f, providerValueMap: h } = u,
    y = p?.get(l)?.get(m.id),
    T = f?.get(m.id),
    g = y ?? T,
    { controlMap: M } = k(g);
  s?.(t);
  let b = d?.get(l)?.get(m.id) ?? h?.get(m.id),
    v = r.repeatArrayTransforms?.length ? Fe(e, r) : void 0,
    R = v ? je(v, r.cache, d, g, g, r.cache.activeRouterLocale, { startValue: b }) : b;
  return !B(R) || !R.every(_)
    ? (a.set(t, void 0, M), null)
    : (a.set(t, R, M, v ? "shallow" : "identity"),
      R.length === 0
        ? null
        : {
            items: (i === void 0 ? R : R.slice(0, i)).map((I, N) => {
              let A = Mr(I, N),
                O = Ze(t, r.id, A, N);
              return { id: A, index: N, value: I, parentRenderId: O, renderId: re(O, r.id) };
            }),
            arrayControl: g,
            itemCount: R.length,
          });
}
function wn({
  tree: e,
  node: r,
  itemValue: t,
  itemIndex: o,
  arrayControl: n,
  itemCount: a,
  combinedValueMap: d,
  combinedControlMap: p,
}) {
  let { controlMap: s } = k(n),
    i = new Map(p);
  i.set(r.getPrimaryId(), s);
  let m = new Map(d),
    l = j(e, s, t, o, a);
  return (m.set(r.getPrimaryId(), l), { combinedValueMap: m, combinedControlMap: i });
}
function ut(e, r) {
  return `${e}-${r}`;
}
function Nn({
  tree: e,
  componentNodeId: r,
  componentRenderId: t,
  slotKey: o,
  slotItems: n,
  maxItemCount: a,
  componentLoader: d,
  componentLoaderHash: p,
  sandboxRepeaterData: s,
  combinedValueMap: i,
  combinedControlMap: m,
  trackLoaded: l,
}) {
  let u = [];
  for (let f of n) {
    let h = a === void 0 ? void 0 : a - u.length,
      y = er(t, r, o, f.key),
      T = f.node;
    if (!ke(T)) {
      if (h === 0) continue;
      u.push({
        key: f.key,
        node: T,
        parentRenderId: y,
        renderId: y,
        repeatItem: void 0,
        repeatArrayControl: void 0,
        repeatItemCount: void 0,
      });
      continue;
    }
    let g = T,
      M = re(y, g.id),
      b = ct({
        tree: e,
        node: g,
        renderId: M,
        componentLoader: d,
        componentLoaderHash: p,
        sandboxRepeaterData: s,
        combinedValueMap: i,
        combinedControlMap: m,
        trackLoaded: l,
        maxItems: h,
      });
    if (b)
      for (let v of b.items)
        u.push({
          key: ut(f.key, v.id),
          node: g,
          parentRenderId: v.parentRenderId,
          renderId: v.renderId,
          repeatItem: v,
          repeatArrayControl: b.arrayControl,
          repeatItemCount: b.itemCount,
        });
  }
  return u;
}
function ft(e) {
  let r = e.cache;
  if (
    r.lastUpdate !== e.update &&
    ((r.lastUpdate = e.update), (r.calculatedPaths = null), e.children)
  )
    for (let t of e.children) ft(t);
}
var Br = c(C(), 1),
  zr = new WeakMap();
function _r(e, r) {
  let t = Pr(e),
    o = Rr(t, r, e);
  if (o) return xr(e, o);
}
function Ct(e, r) {
  if (P(e)) return _r(e, r);
  let t = zr.get(e);
  if ((t || ((t = new WeakMap()), zr.set(e, t)), t.has(r))) return t.get(r);
  let o = _r(e, r);
  return (t.set(r, o), o);
}
function Gn(e, r, t) {
  if (e.htmlContent) {
    let a = e.resolveValue("htmlContent", r);
    return P(a) ? D(a) : U(a) ? lr(a) : a;
  }
  let o = ze(t, e.htmlLocalized),
    n = (o && Ct(e.html, o)) ?? e.html;
  return D(n);
}
function Qn(e, r, t) {
  let o = e.textContent;
  if (!Le(o)) return;
  let n = o.transforms[0],
    a = Ue(o, r, e.cache, t);
  if (P(a))
    return (0, Br.jsx)(Cr, {
      date: a,
      dateFormat: n.format,
      dateStyle: n.dateStyle,
      dateCapitalize: n.capitalize,
      locale: n.locale,
    });
}
function qn(e, r) {
  if (!r?.id || !e.textFitViewBoxSize || !e.textFitViewBoxSizeLocalized) return;
  let t = e.textFitViewBoxSizeLocalized[r.id];
  if (t) return ar(t);
}
function q(e, r, t, o) {
  let n = r.getControlPropSourceIdentifier();
  if (!n) return;
  let a = t.getPropertyControlsForIdentifier(n);
  if (!a) return;
  let d = rr(t, n);
  for (let p in a) {
    let s = a[p];
    if (!Be(s)) continue;
    let i = d ? tr(d, p) : p,
      m = e[i],
      l = yt(m, s.control.controls, o);
    l !== m && (e[i] = l);
  }
}
function yt(e, r, t) {
  if (!B(e)) return e;
  let o;
  for (let n = 0; n < e.length; n++) {
    let a = e[n];
    if (!_(a)) continue;
    let d;
    for (let p in r) {
      let s = r[p];
      if (!s) continue;
      let i = a[p],
        m = t(s, i);
      m !== i && ((d ??= { ...a }), (d[p] = m));
    }
    d && ((o ??= [...e]), (o[n] = d));
  }
  return o ?? e;
}
function ea(e, r, t, o) {
  q(e, r, t, (n, a) => (n.type === "vectorsetitem" && P(a) && Y(a) ? o(a) : a));
}
function ra(e, r, t) {
  let o = [];
  return (q(e, r, t, (n, a) => (n.type === "vectorsetitem" && P(a) && Y(a) && o.push(a), a)), o);
}
function sa(e, r, t) {
  q(e, r, t.componentLoader, (o, n) => (o.type === "richtext" ? gt(n, t) : n));
}
function gt(e, r) {
  return !P(e) && !U(e)
    ? e
    : D(
        e,
        {
          componentLoader: r.componentLoader,
          resolveVectorSetItem: r.resolveVectorSetItem,
          tree: r.tree,
        },
        r.cacheKey
      );
}
export {
  Dt as a,
  Ft as b,
  Ht as c,
  Lr as d,
  Qr as e,
  po as f,
  Kr as g,
  ho as h,
  yo as i,
  Dr as j,
  Go as k,
  Ko as l,
  it as m,
  $o as n,
  st as o,
  Jo as p,
  sn as q,
  pn as r,
  hn as s,
  mt as t,
  ct as u,
  wn as v,
  Nn as w,
  ft as x,
  Gn as y,
  Qn as z,
  qn as A,
  ea as B,
  ra as C,
  sa as D,
  gt as E,
  Pt as F,
  xt as G,
  It as H,
  Tt as I,
  Vt as J,
  St as K,
  Mt as L,
  Lt as M,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-UMEMLIPL.mjs.map
