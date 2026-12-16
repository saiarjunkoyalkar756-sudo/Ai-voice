import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  F as t,
  M as n,
  T as r,
  c as i,
  j as a,
  m as o,
  s,
  u as c,
  w as l,
  x as u,
} from "./react.t9otAuTX.mjs";
import { X as d, Y as f, Z as p, i as m, o as h, t as g, w as _ } from "./motion.xyzh3XuK.mjs";
import {
  C as v,
  E as y,
  G as b,
  R as x,
  T as S,
  bt as C,
  ct as w,
  i as ee,
  k as T,
  kt as E,
  o as D,
  pt as O,
  yt as k,
} from "./framer.BnJ0CnNq.mjs";
function te(e, ...t) {
  let n = {};
  return (t?.forEach((t) => t && Object.assign(n, e[t])), n);
}
var A, j, M, N, P, F, I, L, R, z;
function B() {
  return (B = e(() => {
    (i(),
      b(),
      g(),
      r(),
      (A = [`H6eRvvzRG`, `Q3UuK2eed`, `BqIWMr96G`, `o_8H5c3Ce`]),
      (j = `framer-rIRh2`),
      (M = {
        BqIWMr96G: `framer-v-y4wqss`,
        H6eRvvzRG: `framer-v-o7op6x`,
        o_8H5c3Ce: `framer-v-na61zb`,
        Q3UuK2eed: `framer-v-1d19a3q`,
      }),
      (N = { bounce: 0.2, delay: 0, duration: 0.4, type: `spring` }),
      (P = ({ value: e, children: t }) => {
        let r = a(h),
          i = e ?? r.transition,
          o = n(() => ({ ...r, transition: i }), [JSON.stringify(i)]);
        return /*#__PURE__*/ s(h.Provider, { value: o, children: t });
      }),
      (F = {
        "Desktop Fill": `BqIWMr96G`,
        "Phone Fill": `o_8H5c3Ce`,
        Desktop: `H6eRvvzRG`,
        Phone: `Q3UuK2eed`,
      }),
      (I = _.create(t)),
      (L = ({ height: e, id: t, width: n, ...r }) => ({
        ...r,
        variant: F[r.variant] ?? r.variant ?? `H6eRvvzRG`,
      })),
      (R = (e, t) => (e.layoutDependency ? t.join(`-`) + e.layoutDependency : t.join(`-`))),
      (z = C(
        /* @__PURE__ */ o(function (e, t) {
          let n = u(null),
            r = t ?? n,
            i = l(),
            { activeLocale: a, contentLocale: o, setLocale: c } = O();
          w();
          let { style: d, className: f, layoutId: p, variant: h, ...g } = L(e),
            {
              baseVariant: v,
              classNames: y,
              clearLoadingGesture: b,
              gestureHandlers: x,
              gestureVariant: S,
              isLoading: C,
              setGestureState: ee,
              setVariant: E,
              variants: D,
            } = k({
              cycleOrder: A,
              defaultVariant: `H6eRvvzRG`,
              ref: r,
              variant: h,
              variantClassNames: M,
            }),
            F = R(e, D),
            z = T(j);
          return /*#__PURE__*/ s(m, {
            id: p ?? i,
            children: /*#__PURE__*/ s(I, {
              animate: D,
              initial: !1,
              children: /*#__PURE__*/ s(P, {
                value: N,
                children: /*#__PURE__*/ s(_.div, {
                  ...g,
                  ...x,
                  className: T(z, `framer-o7op6x`, f, y),
                  "data-framer-name": `Desktop`,
                  layoutDependency: F,
                  layoutId: `H6eRvvzRG`,
                  ref: r,
                  style: { ...d },
                  ...te(
                    {
                      BqIWMr96G: { "data-framer-name": `Desktop Fill` },
                      o_8H5c3Ce: { "data-framer-name": `Phone Fill` },
                      Q3UuK2eed: { "data-framer-name": `Phone` },
                    },
                    v,
                    S
                  ),
                  children: /*#__PURE__*/ s(_.div, {
                    className: `framer-n6ej97`,
                    "data-border": !0,
                    "data-framer-name": `Rails`,
                    layoutDependency: F,
                    layoutId: `gkhx7qNVP`,
                    style: {
                      "--border-bottom-width": `0px`,
                      "--border-color": `var(--token-MBQU5zdgM)`,
                      "--border-left-width": `1px`,
                      "--border-right-width": `1px`,
                      "--border-style": `solid`,
                      "--border-top-width": `0px`,
                      backgroundColor: `rgba(0, 0, 0, 0)`,
                    },
                    variants: {
                      BqIWMr96G: { backgroundColor: `var(--token-E8pxPDkRO)` },
                      o_8H5c3Ce: { backgroundColor: `var(--token-E8pxPDkRO)` },
                    },
                  }),
                }),
              }),
            }),
          });
        }),
        [
          `.framer-rIRh2.framer-t5ixj, .framer-rIRh2 .framer-t5ixj { display: block; }`,
          `.framer-rIRh2.framer-o7op6x { align-content: center; align-items: center; display: flex; flex-direction: row; flex-wrap: nowrap; gap: 0px; height: 400px; justify-content: center; padding: 0px 16px 0px 16px; position: relative; width: 1200px; }`,
          `.framer-rIRh2 .framer-n6ej97 { flex: 1 0 0px; height: 100%; max-width: 1168px; position: relative; width: 1px; }`,
          `.framer-rIRh2.framer-v-1d19a3q.framer-o7op6x, .framer-rIRh2.framer-v-na61zb.framer-o7op6x { padding: 0px 10px 0px 10px; width: 390px; }`,
          `.framer-rIRh2[data-border="true"]::after, .framer-rIRh2 [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
        ],
        `framer-rIRh2`
      )),
      (z.displayName = `Grid Lines`),
      (z.defaultProps = { height: 400, width: 1200 }),
      y(z, {
        variant: {
          options: [`H6eRvvzRG`, `Q3UuK2eed`, `BqIWMr96G`, `o_8H5c3Ce`],
          optionTitles: [`Desktop`, `Phone`, `Desktop Fill`, `Phone Fill`],
          title: `Variant`,
          type: D.Enum,
        },
      }),
      S(z, [{ explicitInter: !0, fonts: [] }], { supportsExplicitInterCodegen: !0 }));
  }))();
}
function V(e) {
  let { from: t, mid: n, to: r, length: i, thickness: a, smooth: o, style: c } = e,
    l = u(null),
    m = E.current() === E.canvas,
    { scrollYProgress: h } = f({ target: l, offset: [`start end`, `end start`] }),
    g = d(h, { stiffness: 70, damping: 22, mass: 0.6 }),
    v = o ? g : h,
    y = p(v, [0, 1], [`-25%`, `100%`]),
    b = p(v, [0, 0.08, 0.92, 1], [0, 1, 1, 0]),
    x = {
      position: `absolute`,
      top: 0,
      height: `100%`,
      width: i,
      borderRadius: a,
      background:
        `linear-gradient(90deg, ` + r + `00 0%, ` + r + ` 18%, ` + n + ` 55%, ` + t + ` 100%)`,
    };
  return /*#__PURE__*/ s(`div`, {
    ref: l,
    "aria-hidden": `true`,
    style: {
      width: `100%`,
      height: a,
      ...c,
      position: `relative`,
      overflow: `hidden`,
      pointerEvents: `none`,
    },
    children: m
      ? /*#__PURE__*/ s(`div`, { style: { ...x, left: `6%` } })
      : /*#__PURE__*/ s(_.div, { style: { ...x, left: y, opacity: b } }),
  });
}
function H() {
  return (H = e(() => {
    (i(),
      r(),
      b(),
      g(),
      (V.defaultProps = {
        from: `#2459C9`,
        mid: `#7DB8FF`,
        to: `#D8F4FF`,
        length: 260,
        thickness: 2,
        smooth: !0,
      }),
      y(V, {
        from: { type: D.Color, title: `Head` },
        mid: { type: D.Color, title: `Middle` },
        to: { type: D.Color, title: `Tail` },
        length: { type: D.Number, title: `Length`, min: 60, max: 600, step: 10, unit: `px` },
        thickness: { type: D.Number, title: `Thickness`, min: 1, max: 6, step: 1, unit: `px` },
        smooth: { type: D.Boolean, title: `Smooth` },
      }));
  }))();
}
function ne(e, ...t) {
  let n = {};
  return (t?.forEach((t) => t && Object.assign(n, e[t])), n);
}
var U, W, G, K, q, J, Y, X, Z, Q, $;
function re() {
  return (re = e(() => {
    (i(),
      b(),
      g(),
      r(),
      H(),
      (U = x(V)),
      (W = [`WUEcJ77dY`, `BoW8JeWpL`]),
      (G = `framer-5gbWm`),
      (K = { BoW8JeWpL: `framer-v-ep1a85`, WUEcJ77dY: `framer-v-agjnor` }),
      (q = { bounce: 0.2, delay: 0, duration: 0.4, type: `spring` }),
      (J = ({ value: e, children: t }) => {
        let r = a(h),
          i = e ?? r.transition,
          o = n(() => ({ ...r, transition: i }), [JSON.stringify(i)]);
        return /*#__PURE__*/ s(h.Provider, { value: o, children: t });
      }),
      (Y = { Desktop: `WUEcJ77dY`, Phone: `BoW8JeWpL` }),
      (X = _.create(t)),
      (Z = ({ height: e, id: t, width: n, ...r }) => ({
        ...r,
        variant: Y[r.variant] ?? r.variant ?? `WUEcJ77dY`,
      })),
      (Q = (e, t) => (e.layoutDependency ? t.join(`-`) + e.layoutDependency : t.join(`-`))),
      ($ = C(
        /* @__PURE__ */ o(function (e, t) {
          let n = u(null),
            r = t ?? n,
            i = l(),
            { activeLocale: a, contentLocale: o, setLocale: d } = O();
          w();
          let { style: f, className: p, layoutId: h, variant: g, ...y } = Z(e),
            {
              baseVariant: b,
              classNames: x,
              clearLoadingGesture: S,
              gestureHandlers: C,
              gestureVariant: E,
              isLoading: D,
              setGestureState: te,
              setVariant: A,
              variants: j,
            } = k({
              cycleOrder: W,
              defaultVariant: `WUEcJ77dY`,
              ref: r,
              variant: g,
              variantClassNames: K,
            }),
            M = Q(e, j),
            N = T(G);
          return /*#__PURE__*/ s(m, {
            id: h ?? i,
            children: /*#__PURE__*/ s(X, {
              animate: j,
              initial: !1,
              children: /*#__PURE__*/ s(J, {
                value: q,
                children: /*#__PURE__*/ s(_.div, {
                  ...y,
                  ...C,
                  className: T(N, `framer-agjnor`, p, x),
                  "data-framer-name": `Desktop`,
                  layoutDependency: M,
                  layoutId: `WUEcJ77dY`,
                  ref: r,
                  style: { ...f },
                  ...ne({ BoW8JeWpL: { "data-framer-name": `Phone` } }, b, E),
                  children: /*#__PURE__*/ c(_.div, {
                    className: `framer-1cr6rz9`,
                    "data-framer-name": `Track`,
                    layoutDependency: M,
                    layoutId: `mAQTa7hrZ`,
                    style: { backgroundColor: `var(--token-oFyYUkmP_)` },
                    children: [
                      /*#__PURE__*/ s(ee, {
                        children: /*#__PURE__*/ s(v, {
                          className: `framer-1axpsbz-container`,
                          "data-framer-name": `Flow line`,
                          isAuthoredByUser: !0,
                          layoutDependency: M,
                          layoutId: `yydZuDjIW-container`,
                          name: `Flow line`,
                          nodeId: `yydZuDjIW`,
                          rendersWithMotion: !0,
                          scopeId: `zcOhzzkMT`,
                          children: /*#__PURE__*/ s(V, {
                            from: `rgb(36, 89, 201)`,
                            height: `100%`,
                            id: `yydZuDjIW`,
                            layoutId: `yydZuDjIW`,
                            length: 260,
                            mid: `rgb(125, 184, 255)`,
                            name: `Flow line`,
                            smooth: !0,
                            style: { height: `100%`, width: `100%` },
                            thickness: 2,
                            to: `rgb(216, 244, 255)`,
                            width: `100%`,
                          }),
                        }),
                      }),
                      /*#__PURE__*/ s(_.div, {
                        className: `framer-15lw6j0`,
                        "data-border": !0,
                        "data-framer-name": `Mark left`,
                        layoutDependency: M,
                        layoutId: `pVe7xeAV1`,
                        style: {
                          "--border-bottom-width": `1px`,
                          "--border-color": `var(--token-gNjtbOsaV)`,
                          "--border-left-width": `1px`,
                          "--border-right-width": `1px`,
                          "--border-style": `solid`,
                          "--border-top-width": `1px`,
                          backgroundColor: `var(--token-E8pxPDkRO)`,
                          borderBottomLeftRadius: 2,
                          borderBottomRightRadius: 2,
                          borderTopLeftRadius: 2,
                          borderTopRightRadius: 2,
                        },
                      }),
                      /*#__PURE__*/ s(_.div, {
                        className: `framer-onrxgp`,
                        "data-border": !0,
                        "data-framer-name": `Mark right`,
                        layoutDependency: M,
                        layoutId: `oeF1MqY37`,
                        style: {
                          "--border-bottom-width": `1px`,
                          "--border-color": `var(--token-gNjtbOsaV)`,
                          "--border-left-width": `1px`,
                          "--border-right-width": `1px`,
                          "--border-style": `solid`,
                          "--border-top-width": `1px`,
                          backgroundColor: `var(--token-E8pxPDkRO)`,
                          borderBottomLeftRadius: 2,
                          borderBottomRightRadius: 2,
                          borderTopLeftRadius: 2,
                          borderTopRightRadius: 2,
                        },
                      }),
                    ],
                  }),
                }),
              }),
            }),
          });
        }),
        [
          `.framer-5gbWm.framer-17xoto, .framer-5gbWm .framer-17xoto { display: block; }`,
          `.framer-5gbWm.framer-agjnor { align-content: center; align-items: center; display: flex; flex-direction: row; flex-wrap: nowrap; gap: 0px; height: 1px; justify-content: center; overflow: visible; padding: 0px 16px 0px 16px; position: relative; width: 1200px; }`,
          `.framer-5gbWm .framer-1cr6rz9 { flex: 1 0 0px; height: 1px; max-width: 1168px; overflow: visible; position: relative; width: 1px; }`,
          `.framer-5gbWm .framer-1axpsbz-container { flex: none; height: 2px; left: 0px; position: absolute; right: 0px; top: 0px; }`,
          `.framer-5gbWm .framer-15lw6j0 { flex: none; height: 7px; left: -3px; position: absolute; top: -3px; width: 7px; }`,
          `.framer-5gbWm .framer-onrxgp { flex: none; height: 7px; position: absolute; right: -3px; top: -3px; width: 7px; }`,
          `.framer-5gbWm.framer-v-ep1a85.framer-agjnor { padding: 0px 10px 0px 10px; width: 390px; }`,
          `.framer-5gbWm[data-border="true"]::after, .framer-5gbWm [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
        ],
        `framer-5gbWm`
      )),
      ($.displayName = `Section Rule`),
      ($.defaultProps = { height: 1, width: 1200 }),
      y($, {
        variant: {
          options: [`WUEcJ77dY`, `BoW8JeWpL`],
          optionTitles: [`Desktop`, `Phone`],
          title: `Variant`,
          type: D.Enum,
        },
      }),
      S($, [{ explicitInter: !0, fonts: [] }, ...U], { supportsExplicitInterCodegen: !0 }));
  }))();
}
export { B as i, re as n, z as r, $ as t };
//# sourceMappingURL=zcOhzzkMT.tywceeAX.mjs.map
