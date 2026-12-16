import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  F as t,
  M as n,
  T as r,
  b as i,
  c as a,
  j as o,
  l as s,
  m as c,
  s as l,
  u,
  v as d,
  w as f,
  x as p,
} from "./react.t9otAuTX.mjs";
import {
  X as m,
  Y as h,
  Z as g,
  i as _,
  m as v,
  o as y,
  t as b,
  w as x,
  z as S,
} from "./motion.xyzh3XuK.mjs";
import {
  B as C,
  Dt as w,
  E as T,
  G as E,
  R as D,
  S as O,
  St as ee,
  T as k,
  a as A,
  bt as j,
  ct as te,
  dt as ne,
  f as re,
  ft as ie,
  gt as ae,
  i as M,
  j as N,
  k as oe,
  kt as P,
  mt as se,
  o as F,
  pt as ce,
  tt as le,
  u as ue,
  ut as de,
  wt as fe,
  y as I,
  yt as pe,
  z as L,
} from "./framer.BnJ0CnNq.mjs";
import {
  a as me,
  d as he,
  f as ge,
  i as _e,
  m as ve,
  n as ye,
  o as be,
  p as xe,
  r as Se,
  t as Ce,
} from "./shared-lib.BMiNnFFE.mjs";
import { n as we, t as R } from "./FOfkqOZTU.Di0JcqdR.mjs";
import { i as Te, n as Ee, r as z, t as B } from "./zcOhzzkMT.tywceeAX.mjs";
import { i as De, n as Oe, r as ke, t as Ae } from "./B49_iyffw.DWFNbVbM.mjs";
import { i as je, n as Me, r as Ne, t as Pe } from "./lQFI7o127.A_N21wBq.mjs";
import { i as Fe, n as Ie, r as Le, t as Re } from "./aicAc0RKg.NaCYnJtT.mjs";
import { i as ze, n as Be, r as Ve, t as He } from "./uXKckyOoX.BGJximN2.mjs";
import { i as Ue, n as We, r as Ge, t as Ke } from "./GjluATXF8.D6ejK8xA.mjs";
import { n as qe, r as Je } from "./VPYFgmReB.iCzkQxzq.mjs";
function Ye(e, ...t) {
  let n = {};
  return (t?.forEach((t) => t && Object.assign(n, e[t])), n);
}
var Xe, Ze, Qe, $e, et, tt, nt, rt, it, at, ot, st, ct, lt, V;
function ut() {
  return (ut = e(() => {
    (a(),
      E(),
      b(),
      r(),
      De(),
      Ue(),
      je(),
      (Xe = { FsWFW1Vgy: { hover: !0 } }),
      (Ze = [`FsWFW1Vgy`, `oK0l2Kzr9`, `RXrP06hGT`]),
      (Qe = `framer-8Z14e`),
      ($e = {
        FsWFW1Vgy: `framer-v-1uk7uxx`,
        oK0l2Kzr9: `framer-v-ygrgl5`,
        RXrP06hGT: `framer-v-prryo8`,
      }),
      (et = { bounce: 0.2, delay: 0, duration: 0.4, type: `spring` }),
      (tt = { delay: 0, duration: 0.45, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (nt = (e) =>
        typeof e == `object` && e && typeof e.src == `string`
          ? e
          : typeof e == `string`
            ? { src: e }
            : void 0),
      (rt = ({ value: e, children: t }) => {
        let r = o(y),
          i = e ?? r.transition,
          a = n(() => ({ ...r, transition: i }), [JSON.stringify(i)]);
        return /*#__PURE__*/ l(y.Provider, { value: a, children: t });
      }),
      (it = { Default: `FsWFW1Vgy`, Phone: `RXrP06hGT`, Touch: `oK0l2Kzr9` }),
      (at = x.create(t)),
      (ot = ({ height: e, hoverNote: t, id: n, name1: r, photo: i, role: a, width: o, ...s }) => ({
        ...s,
        ifSnA_Ly8: t ?? s.ifSnA_Ly8 ?? `Lisbon · UTC+0`,
        kD0LODjLI: i ?? s.kD0LODjLI,
        rNk3TuTaN: r ?? s.rNk3TuTaN ?? `Maya Arden`,
        Uh3oE6GY8: a ?? s.Uh3oE6GY8 ?? `Co-founder, product`,
        variant: it[s.variant] ?? s.variant ?? `FsWFW1Vgy`,
      })),
      (st = (e, t) => (e.layoutDependency ? t.join(`-`) + e.layoutDependency : t.join(`-`))),
      (ct = /*#__PURE__*/ c(function (e, n) {
        let r = p(null),
          i = n ?? r,
          a = f(),
          { activeLocale: o, contentLocale: s, setLocale: c } = ce(),
          d = te(),
          {
            style: m,
            className: h,
            layoutId: g,
            variant: v,
            kD0LODjLI: y,
            rNk3TuTaN: b,
            Uh3oE6GY8: S,
            ifSnA_Ly8: w,
            ...T
          } = ot(e),
          {
            baseVariant: E,
            classNames: D,
            clearLoadingGesture: ee,
            gestureHandlers: k,
            gestureVariant: A,
            isLoading: j,
            setGestureState: ne,
            setVariant: ie,
            variants: ae,
          } = pe({
            cycleOrder: Ze,
            defaultVariant: `FsWFW1Vgy`,
            enabledGestures: Xe,
            ref: i,
            variant: v,
            variantClassNames: $e,
          }),
          M = st(e, ae),
          N = oe(Qe, Ke, Ae, Pe);
        return /*#__PURE__*/ l(_, {
          id: g ?? a,
          children: /*#__PURE__*/ l(at, {
            animate: ae,
            initial: !1,
            children: /*#__PURE__*/ l(rt, {
              value: et,
              ...Ye({ "FsWFW1Vgy-hover": { value: tt } }, E, A),
              children: /*#__PURE__*/ u(x.div, {
                ...T,
                ...k,
                className: oe(N, `framer-1uk7uxx`, h, D),
                "data-border": !0,
                "data-framer-name": `Default`,
                layoutDependency: M,
                layoutId: `FsWFW1Vgy`,
                ref: i,
                style: {
                  "--border-bottom-width": `1px`,
                  "--border-color": `var(--token-oFyYUkmP_)`,
                  "--border-left-width": `1px`,
                  "--border-right-width": `1px`,
                  "--border-style": `solid`,
                  "--border-top-width": `1px`,
                  backgroundColor: `var(--token-E8pxPDkRO)`,
                  borderBottomLeftRadius: 24,
                  borderBottomRightRadius: 24,
                  borderTopLeftRadius: 24,
                  borderTopRightRadius: 24,
                  ...m,
                },
                variants: { "FsWFW1Vgy-hover": { "--border-color": `var(--token-ecaCuAEQX)` } },
                ...Ye(
                  {
                    "FsWFW1Vgy-hover": { "data-framer-name": void 0 },
                    oK0l2Kzr9: { "data-framer-name": `Touch` },
                    RXrP06hGT: { "data-framer-name": `Phone` },
                  },
                  E,
                  A
                ),
                children: [
                  /*#__PURE__*/ u(x.div, {
                    className: `framer-cf3myw`,
                    "data-framer-name": `Photo`,
                    layoutDependency: M,
                    layoutId: `n6sC_Hyfo`,
                    style: {
                      backgroundColor: `var(--token-iTyUB1C1_)`,
                      borderBottomLeftRadius: 14,
                      borderBottomRightRadius: 14,
                      borderTopLeftRadius: 14,
                      borderTopRightRadius: 14,
                    },
                    children: [
                      /*#__PURE__*/ l(re, {
                        background: {
                          alt: ``,
                          fit: `fill`,
                          loading: C((d?.y || 0) + 12),
                          sizes: `calc(${d?.width || `100vw`} - 24px)`,
                          ...nt(y),
                          positionX: `center`,
                          positionY: `top`,
                        },
                        className: `framer-1y9icpw`,
                        "data-framer-name": `Image`,
                        layoutDependency: M,
                        layoutId: `ume_QmGSw`,
                        style: { scale: 1 },
                        variants: { "FsWFW1Vgy-hover": { scale: 1.06 } },
                        ...Ye(
                          {
                            RXrP06hGT: {
                              background: {
                                alt: ``,
                                fit: `fill`,
                                loading: C((d?.y || 0) + 10),
                                sizes: `calc(${d?.width || `100vw`} - 20px)`,
                                ...nt(y),
                                positionX: `center`,
                                positionY: `top`,
                              },
                            },
                          },
                          E,
                          A
                        ),
                      }),
                      /*#__PURE__*/ u(x.div, {
                        className: `framer-1y1nfki`,
                        "data-framer-name": `Hover note`,
                        layoutDependency: M,
                        layoutId: `dgPPlhLs6`,
                        style: {
                          backgroundColor: `var(--token-vyGyUJuKL)`,
                          borderBottomLeftRadius: 12,
                          borderBottomRightRadius: 12,
                          borderTopLeftRadius: 12,
                          borderTopRightRadius: 12,
                          opacity: 0,
                          y: 10,
                        },
                        variants: { "FsWFW1Vgy-hover": { opacity: 1, y: void 0 } },
                        children: [
                          /*#__PURE__*/ l(x.div, {
                            className: `framer-2rzcan`,
                            "data-framer-name": `Dot`,
                            layoutDependency: M,
                            layoutId: `EWTeVZbMA`,
                            style: {
                              backgroundColor: `var(--token-WXB4Z2Pz0)`,
                              borderBottomLeftRadius: 4,
                              borderBottomRightRadius: 4,
                              borderTopLeftRadius: 4,
                              borderTopRightRadius: 4,
                            },
                          }),
                          /*#__PURE__*/ l(O, {
                            __fromCanvasComponent: !0,
                            children: /*#__PURE__*/ l(t, {
                              children: /*#__PURE__*/ l(x.p, {
                                className: `framer-styles-preset-154r4pl`,
                                "data-styles-preset": `GjluATXF8`,
                                dir: `auto`,
                                style: {
                                  "--framer-text-color": `var(--extracted-r6o4lv, var(--token-V4eNXiMEq))`,
                                },
                                children: /*#__PURE__*/ l(x.span, {
                                  style: {
                                    "--framer-text-color": `var(--extracted-1w3ko1f, var(--token-V4eNXiMEq))`,
                                  },
                                  children: `Lisbon · UTC+0`,
                                }),
                              }),
                            }),
                            className: `framer-1t7thbk`,
                            "data-framer-name": `Note`,
                            fonts: [`Inter`],
                            layoutDependency: M,
                            layoutId: `OcawEK00W`,
                            style: {
                              "--extracted-1w3ko1f": `var(--token-V4eNXiMEq)`,
                              "--extracted-r6o4lv": `var(--token-V4eNXiMEq)`,
                            },
                            text: w,
                            verticalAlignment: `top`,
                            withExternalLayout: !0,
                          }),
                        ],
                      }),
                    ],
                  }),
                  /*#__PURE__*/ u(x.div, {
                    className: `framer-107fg99`,
                    "data-framer-name": `Text`,
                    layoutDependency: M,
                    layoutId: `I53cLSUA1`,
                    children: [
                      /*#__PURE__*/ l(O, {
                        __fromCanvasComponent: !0,
                        children: /*#__PURE__*/ l(t, {
                          children: /*#__PURE__*/ l(x.h4, {
                            className: `framer-styles-preset-1em9ujv`,
                            "data-styles-preset": `B49_iyffw`,
                            dir: `auto`,
                            style: {
                              "--framer-text-color": `var(--extracted-1eung3n, var(--token-V4eNXiMEq))`,
                            },
                            children: /*#__PURE__*/ l(x.span, {
                              style: {
                                "--framer-text-color": `var(--extracted-1wi65aa, var(--token-V4eNXiMEq))`,
                              },
                              children: `Maya Arden`,
                            }),
                          }),
                        }),
                        className: `framer-wvm8kc`,
                        "data-framer-name": `Name`,
                        fonts: [`Inter`],
                        layoutDependency: M,
                        layoutId: `RZMz46dG0`,
                        style: {
                          "--extracted-1eung3n": `var(--token-V4eNXiMEq)`,
                          "--extracted-1wi65aa": `var(--token-V4eNXiMEq)`,
                        },
                        text: b,
                        verticalAlignment: `top`,
                        withExternalLayout: !0,
                      }),
                      /*#__PURE__*/ l(O, {
                        __fromCanvasComponent: !0,
                        children: /*#__PURE__*/ l(t, {
                          children: /*#__PURE__*/ l(x.p, {
                            className: `framer-styles-preset-1nmgspq`,
                            "data-styles-preset": `lQFI7o127`,
                            dir: `auto`,
                            style: {
                              "--framer-text-color": `var(--extracted-r6o4lv, var(--token-QPELn7qoo))`,
                            },
                            children: /*#__PURE__*/ l(x.span, {
                              style: {
                                "--framer-text-color": `var(--extracted-1w3ko1f, var(--token-QPELn7qoo))`,
                              },
                              children: `Co-founder, product`,
                            }),
                          }),
                        }),
                        className: `framer-16d94pg`,
                        "data-framer-name": `Role`,
                        fonts: [`Inter`],
                        layoutDependency: M,
                        layoutId: `MqztvAgv8`,
                        style: {
                          "--extracted-1w3ko1f": `var(--token-QPELn7qoo)`,
                          "--extracted-r6o4lv": `var(--token-QPELn7qoo)`,
                        },
                        text: S,
                        verticalAlignment: `top`,
                        withExternalLayout: !0,
                      }),
                    ],
                  }),
                ],
              }),
            }),
          }),
        });
      })),
      (lt = [
        `.framer-8Z14e.framer-1l7fshn, .framer-8Z14e .framer-1l7fshn { display: block; }`,
        `.framer-8Z14e.framer-1uk7uxx { align-content: flex-start; align-items: flex-start; cursor: default; display: flex; flex-direction: column; flex-wrap: nowrap; gap: 16px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 12px 12px 20px 12px; position: relative; width: 266px; will-change: var(--framer-will-change-override, transform); }`,
        `.framer-8Z14e .framer-cf3myw { flex: none; height: 300px; overflow: var(--overflow-clip-fallback, clip); position: relative; width: 100%; will-change: var(--framer-will-change-override, transform); }`,
        `.framer-8Z14e .framer-1y9icpw { flex: none; height: 100%; left: 0px; position: absolute; top: 0px; width: 100%; }`,
        `.framer-8Z14e .framer-1y1nfki { align-content: center; align-items: center; bottom: 12px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 8px; height: min-content; justify-content: flex-start; left: 12px; padding: 10px 14px 10px 14px; position: absolute; right: 12px; }`,
        `.framer-8Z14e .framer-2rzcan { flex: none; height: 8px; position: relative; width: 8px; }`,
        `.framer-8Z14e .framer-1t7thbk { flex: 1 0 0px; height: auto; position: relative; white-space: pre-wrap; width: 1px; word-break: break-word; word-wrap: break-word; }`,
        `.framer-8Z14e .framer-107fg99 { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 4px; height: min-content; justify-content: flex-start; padding: 0px 8px 0px 8px; position: relative; width: 100%; }`,
        `.framer-8Z14e .framer-wvm8kc, .framer-8Z14e .framer-16d94pg { --framer-text-wrap-override: balance; flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-8Z14e.framer-v-prryo8.framer-1uk7uxx { gap: 12px; padding: 10px 10px 16px 10px; }`,
        `.framer-8Z14e.framer-v-prryo8 .framer-cf3myw { height: 190px; }`,
        ...We,
        ...Oe,
        ...Me,
        `.framer-8Z14e[data-border="true"]::after, .framer-8Z14e [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
      ]),
      (V = j(ct, lt, `framer-8Z14e`)),
      (V.displayName = `Team Card`),
      (V.defaultProps = { height: 200, width: 266 }),
      T(V, {
        variant: {
          options: [`FsWFW1Vgy`, `oK0l2Kzr9`, `RXrP06hGT`],
          optionTitles: [`Default`, `Touch`, `Phone`],
          title: `Variant`,
          type: F.Enum,
        },
        kD0LODjLI: { title: `Photo`, type: F.ResponsiveImage },
        rNk3TuTaN: { defaultValue: `Maya Arden`, title: `Name`, type: F.String },
        onrNk3TuTaNChange: { changes: `rNk3TuTaN`, type: F.ChangeHandler },
        Uh3oE6GY8: { defaultValue: `Co-founder, product`, title: `Role`, type: F.String },
        onUh3oE6GY8Change: { changes: `Uh3oE6GY8`, type: F.ChangeHandler },
        ifSnA_Ly8: { defaultValue: `Lisbon · UTC+0`, title: `Hover note`, type: F.String },
        onifSnA_Ly8Change: { changes: `ifSnA_Ly8`, type: F.ChangeHandler },
      }),
      k(
        V,
        [
          {
            explicitInter: !0,
            fonts: [
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F`,
                url: `../../assets/fonts/5vvr9Vy74if2I6bQbJvbw7SY1pQ.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116`,
                url: `../../assets/fonts/EOr0mi4hNtlgWNn9if640EZzXCo.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+1F00-1FFF`,
                url: `../../assets/fonts/Y9k9QrlZAqio88Klkmbd8VoMQc.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0370-03FF`,
                url: `../../assets/fonts/OYrD2tBIBPvoJXiIHnLoOXnY9M.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF`,
                url: `../../assets/fonts/JeYwfuaPfZHQhEG8U5gtPDZ7WQ.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2070, U+2074-207E, U+2080-208E, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`,
                url: `../../assets/fonts/GrgcKwrN6d3Uz8EwcLHZxwEfC4.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB`,
                url: `../../assets/fonts/b6Y37FthZeALduNqHicBT6FutY.woff2`,
                weight: `400`,
              },
            ],
          },
          ...L(Ge),
          ...L(ke),
          ...L(Ne),
        ],
        { supportsExplicitInterCodegen: !0 }
      ));
  }))();
}
function dt(e, t) {
  let [n, r] = d(t);
  return (
    i(() => {
      let t = e.current;
      if (!t || typeof ResizeObserver > `u`) return;
      let n = new ResizeObserver((e) => r(e[0].contentRect.width));
      return (n.observe(t), r(t.getBoundingClientRect().width), () => n.disconnect());
    }, []),
    n
  );
}
function ft({ active: e, color: t }) {
  return /*#__PURE__*/ l(`div`, {
    "aria-hidden": `true`,
    style: { display: `flex`, alignItems: `center`, gap: 3, height: 26 },
    children: [8, 16, 24, 14, 20, 10].map((n, r) =>
      /*#__PURE__*/ l(
        x.span,
        {
          initial: !1,
          animate: e ? { height: [n * 0.4, n, n * 0.55, n * 0.9, n * 0.4] } : { height: n * 0.5 },
          transition: e
            ? { duration: 1.3, repeat: 1 / 0, delay: r * 0.09, ease: `easeInOut` }
            : { duration: 0.3 },
          style: { display: `block`, width: 3, borderRadius: 2, background: t },
        },
        r
      )
    ),
  });
}
function pt(e) {
  let {
      items: t,
      ink: n,
      text: r,
      muted: i,
      line: a,
      surface: o,
      night: s,
      deep: c,
      blue: f,
      light: m,
      onNight: h,
      onNightMuted: g,
      radius: _,
      style: v,
    } = e,
    y = p(null),
    b = dt(y, 1136),
    [S, C] = d(0),
    w = Array.isArray(t) ? t : [],
    T = b < 720 ? 1 : Math.min(3, w.length || 1);
  return /*#__PURE__*/ l(`div`, {
    ref: y,
    style: {
      width: `100%`,
      display: `grid`,
      gridTemplateColumns: `repeat(` + T + `, minmax(0, 1fr))`,
      gap: 1,
      background: a,
      border: `1px solid ` + a,
      borderRadius: _,
      overflow: `hidden`,
      boxSizing: `border-box`,
      ...v,
    },
    children: w.map((e, t) => {
      let a = t === S;
      return /*#__PURE__*/ u(
        `div`,
        {
          onMouseEnter: () => C(t),
          onClick: () => C(t),
          style: {
            position: `relative`,
            background: o,
            padding: b < 720 ? `28px 24px` : `36px 32px 40px 32px`,
            minHeight: T === 1 ? 0 : 280,
            display: `flex`,
            flexDirection: `column`,
            justifyContent: `space-between`,
            gap: 40,
            cursor: `default`,
            overflow: `hidden`,
            minWidth: 0,
          },
          children: [
            /*#__PURE__*/ l(x.div, {
              "aria-hidden": `true`,
              initial: !1,
              animate: { y: a ? `0%` : `101%` },
              transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
              style: {
                position: `absolute`,
                inset: 0,
                background: `linear-gradient(180deg, ` + s + ` 0%, ` + c + ` 62%, ` + f + ` 135%)`,
              },
            }),
            /*#__PURE__*/ u(`div`, {
              style: {
                position: `relative`,
                display: `flex`,
                justifyContent: `space-between`,
                alignItems: `center`,
              },
              children: [
                /*#__PURE__*/ l(ft, { active: a, color: a ? m : f }),
                /*#__PURE__*/ l(x.span, {
                  initial: !1,
                  animate: { color: a ? g : i },
                  style: { fontFamily: ht, fontSize: 12, letterSpacing: `0.04em` },
                  children: `0` + (t + 1),
                }),
              ],
            }),
            /*#__PURE__*/ u(`div`, {
              style: { position: `relative` },
              children: [
                /*#__PURE__*/ l(x.h3, {
                  initial: !1,
                  animate: { color: a ? h : n },
                  transition: { duration: 0.3 },
                  style: {
                    fontFamily: mt,
                    fontWeight: 600,
                    fontSize: 24,
                    lineHeight: 1.25,
                    letterSpacing: `-0.015em`,
                    margin: 0,
                  },
                  children: e.title,
                }),
                /*#__PURE__*/ l(x.p, {
                  initial: !1,
                  animate: { color: a ? g : r },
                  transition: { duration: 0.3 },
                  style: {
                    fontFamily: mt,
                    fontWeight: 400,
                    fontSize: 16,
                    lineHeight: 1.6,
                    margin: `12px 0 0 0`,
                    maxWidth: 320,
                    textWrap: `balance`,
                  },
                  children: e.body,
                }),
              ],
            }),
          ],
        },
        t
      );
    }),
  });
}
var mt, ht;
function gt() {
  return (gt = e(() => {
    (a(),
      r(),
      E(),
      b(),
      (mt = `"Hanken Grotesk", sans-serif`),
      (ht = `"JetBrains Mono", monospace`),
      (pt.defaultProps = {
        items: [
          {
            title: `Quiet by default`,
            body: `Software should not announce itself. The best notetaker is the one nobody notices.`,
          },
          {
            title: `Your words are yours`,
            body: `We do not train on your meetings and we do not sell what was said.`,
          },
          {
            title: `Plain over clever`,
            body: `Notes should read like a careful colleague wrote them, short and clear.`,
          },
        ],
        ink: `#0A2540`,
        text: `#425466`,
        muted: `#5C6B80`,
        line: `#E3E8EE`,
        surface: `#FFFFFF`,
        night: `#030A1F`,
        deep: `#0A1F4D`,
        blue: `#2459C9`,
        light: `#7DB8FF`,
        onNight: `#FFFFFF`,
        onNightMuted: `#B4C6E4`,
        radius: 24,
      }),
      T(pt, {
        items: {
          type: F.Array,
          title: `Cells`,
          maxCount: 6,
          control: {
            type: F.Object,
            controls: {
              title: { type: F.String, title: `Title` },
              body: { type: F.String, title: `Body`, displayTextArea: !0 },
            },
          },
        },
        radius: { type: F.Number, title: `Radius`, min: 0, max: 40, step: 1, unit: `px` },
        ink: { type: F.Color, title: `Ink` },
        text: { type: F.Color, title: `Text` },
        muted: { type: F.Color, title: `Muted` },
        line: { type: F.Color, title: `Line` },
        surface: { type: F.Color, title: `Surface` },
        night: { type: F.Color, title: `Night` },
        deep: { type: F.Color, title: `Deep` },
        blue: { type: F.Color, title: `Blue` },
        light: { type: F.Color, title: `Light` },
        onNight: { type: F.Color, title: `On night` },
        onNightMuted: { type: F.Color, title: `On night muted` },
      }));
  }))();
}
function _t(e, t) {
  let [n, r] = d(t);
  return (
    i(() => {
      let t = e.current;
      if (!t || typeof ResizeObserver > `u`) return;
      let n = new ResizeObserver((e) => r(e[0].contentRect.width));
      return (n.observe(t), r(t.getBoundingClientRect().width), () => n.disconnect());
    }, []),
    n
  );
}
function vt({ children: e, progress: t, range: n, ink: r, faint: i }) {
  let a = g(t, n, [0, 1]);
  return /*#__PURE__*/ u(`span`, {
    style: { position: `relative`, display: `inline-block`, marginRight: `0.26em` },
    children: [
      /*#__PURE__*/ l(`span`, { style: { color: i }, children: e }),
      /*#__PURE__*/ l(x.span, {
        "aria-hidden": `true`,
        style: { position: `absolute`, left: 0, top: 0, color: r, opacity: a },
        children: e,
      }),
    ],
  });
}
function yt(e) {
  let { text: t, ink: n, faint: r, maxSize: i, minSize: a, align: o, style: s } = e,
    c = p(null),
    u = P.current() === P.canvas,
    d = _t(c, 1e3),
    { scrollYProgress: f } = h({ target: c, offset: [`start 0.85`, `end 0.5`] }),
    _ = p(0),
    v = g(f, (e) => ((_.current = Math.max(_.current, e)), _.current)),
    y = m(v, { stiffness: 120, damping: 28, mass: 0.4 }),
    b = String(t || ``)
      .split(/\s+/)
      .filter(Boolean),
    x = Math.max(a, Math.min(i, d / 19)),
    S = {
      fontFamily: bt,
      fontWeight: 500,
      fontSize: x,
      lineHeight: 1.22,
      letterSpacing: `-0.02em`,
      textAlign: o,
      margin: 0,
    };
  return /*#__PURE__*/ l(`div`, {
    ref: c,
    style: { width: `100%`, ...s },
    children: /*#__PURE__*/ l(`p`, {
      style: S,
      children: b.map((e, t) =>
        u
          ? /*#__PURE__*/ l(
              `span`,
              {
                style: {
                  color: t < b.length * 0.55 ? n : r,
                  display: `inline-block`,
                  marginRight: `0.26em`,
                },
                children: e,
              },
              t
            )
          : /*#__PURE__*/ l(
              vt,
              {
                progress: y,
                range: [t / b.length, Math.min(1, (t + 1.5) / b.length)],
                ink: n,
                faint: r,
                children: e,
              },
              t
            )
      ),
    }),
  });
}
var bt;
function xt() {
  return (xt = e(() => {
    (a(),
      r(),
      E(),
      b(),
      (bt = `"Hanken Grotesk", sans-serif`),
      (yt.defaultProps = {
        text: `We wanted the notes without the audience. So we built a recorder that runs on your own device, and a writer that turns the call into something your team can use.`,
        ink: `#0A2540`,
        faint: `#C3CEDD`,
        maxSize: 52,
        minSize: 26,
        align: `left`,
      }),
      T(yt, {
        text: { type: F.String, title: `Text`, displayTextArea: !0 },
        align: {
          type: F.Enum,
          title: `Align`,
          options: [`left`, `center`],
          optionTitles: [`Left`, `Center`],
        },
        maxSize: { type: F.Number, title: `Max size`, min: 24, max: 96, step: 1, unit: `px` },
        minSize: { type: F.Number, title: `Min size`, min: 16, max: 48, step: 1, unit: `px` },
        ink: { type: F.Color, title: `Lit` },
        faint: { type: F.Color, title: `Unlit` },
      }));
  }))();
}
function St(e, t) {
  let [n, r] = d(t);
  return (
    i(() => {
      let t = e.current;
      if (!t || typeof ResizeObserver > `u`) return;
      let n = new ResizeObserver((e) => r(e[0].contentRect.width));
      return (n.observe(t), r(t.getBoundingClientRect().width), () => n.disconnect());
    }, []),
    n
  );
}
function Ct({ to: e, start: t }) {
  let [n, r] = d(t ? e : 0);
  return (
    i(() => {
      if (!t) return;
      let n = v(0, e, {
        duration: 1.4,
        ease: [0.16, 1, 0.3, 1],
        onUpdate: (e) => r(Math.round(e)),
      });
      return () => n.stop();
    }, [t, e]),
    /*#__PURE__*/ l(s, { children: n })
  );
}
function wt(e) {
  let {
      items: t,
      ink: n,
      text: r,
      muted: i,
      line: a,
      surface: o,
      blue: s,
      radius: c,
      style: d,
    } = e,
    f = p(null),
    m = P.current() === P.canvas,
    h = St(f, 1136),
    g = S(f, { once: !0, amount: 0.4 }),
    _ = Array.isArray(t) ? t : [],
    v = h < 300 ? 1 : h < 820 ? 2 : Math.min(4, _.length || 1);
  return /*#__PURE__*/ l(`div`, {
    ref: f,
    style: {
      width: `100%`,
      display: `grid`,
      gridTemplateColumns: `repeat(` + v + `, minmax(0, 1fr))`,
      gap: 1,
      background: a,
      border: `1px solid ` + a,
      borderRadius: c,
      overflow: `hidden`,
      boxSizing: `border-box`,
      ...d,
    },
    children: _.map((e, t) =>
      /*#__PURE__*/ u(
        `div`,
        {
          style: {
            background: o,
            padding: h < 480 ? `22px 18px` : h < 820 ? `28px 24px` : `36px 32px`,
            display: `flex`,
            flexDirection: `column`,
            gap: 14,
            minWidth: 0,
          },
          children: [
            /*#__PURE__*/ u(`div`, {
              style: { display: `flex`, justifyContent: `space-between`, alignItems: `center` },
              children: [
                /*#__PURE__*/ l(`span`, {
                  style: { fontFamily: Et, fontSize: 12, letterSpacing: `0.04em`, color: i },
                  children: `0` + (t + 1),
                }),
                /*#__PURE__*/ l(x.span, {
                  "aria-hidden": `true`,
                  initial: !1,
                  animate: { scaleX: m || g ? 1 : 0 },
                  transition: { duration: 0.9, delay: 0.15 * t, ease: [0.16, 1, 0.3, 1] },
                  style: {
                    display: `block`,
                    width: 36,
                    height: 2,
                    borderRadius: 2,
                    background: s,
                    transformOrigin: `0% 50%`,
                  },
                }),
              ],
            }),
            /*#__PURE__*/ u(`div`, {
              style: {
                fontFamily: Tt,
                fontWeight: 500,
                fontSize: h < 480 ? 38 : h < 820 ? 44 : 60,
                lineHeight: 1,
                letterSpacing: `-0.03em`,
                color: n,
                fontVariantNumeric: `tabular-nums`,
              },
              children: [
                e.prefix,
                /*#__PURE__*/ l(Ct, { to: Number(e.value) || 0, start: m || g }),
                e.suffix,
              ],
            }),
            /*#__PURE__*/ l(`div`, {
              style: { fontFamily: Tt, fontWeight: 400, fontSize: 16, lineHeight: 1.5, color: r },
              children: e.label,
            }),
          ],
        },
        t
      )
    ),
  });
}
var Tt, Et;
function Dt() {
  return (Dt = e(() => {
    (a(),
      r(),
      E(),
      b(),
      (Tt = `"Hanken Grotesk", sans-serif`),
      (Et = `"JetBrains Mono", monospace`),
      (wt.defaultProps = {
        items: [
          { value: 12, prefix: ``, suffix: ``, label: `People on the team` },
          { value: 4, prefix: ``, suffix: ``, label: `Time zones we work across` },
          { value: 0, prefix: ``, suffix: ``, label: `Bots sent into your calls` },
          { value: 100, prefix: ``, suffix: `+`, label: `Languages we transcribe` },
        ],
        ink: `#0A2540`,
        text: `#425466`,
        muted: `#5C6B80`,
        line: `#E3E8EE`,
        surface: `#FFFFFF`,
        blue: `#2459C9`,
        radius: 24,
      }),
      T(wt, {
        items: {
          type: F.Array,
          title: `Numbers`,
          maxCount: 4,
          control: {
            type: F.Object,
            controls: {
              value: { type: F.Number, title: `Value` },
              prefix: { type: F.String, title: `Prefix` },
              suffix: { type: F.String, title: `Suffix` },
              label: { type: F.String, title: `Label` },
            },
          },
        },
        radius: { type: F.Number, title: `Radius`, min: 0, max: 40, step: 1, unit: `px` },
        ink: { type: F.Color, title: `Ink` },
        text: { type: F.Color, title: `Text` },
        muted: { type: F.Color, title: `Muted` },
        line: { type: F.Color, title: `Line` },
        surface: { type: F.Color, title: `Surface` },
        blue: { type: F.Color, title: `Accent` },
      }));
  }))();
}
function Ot(e, t) {
  let [n, r] = d(t);
  return (
    i(() => {
      let t = e.current;
      if (!t || typeof ResizeObserver > `u`) return;
      let n = new ResizeObserver((e) => r(e[0].contentRect.width));
      return (n.observe(t), r(t.getBoundingClientRect().width), () => n.disconnect());
    }, []),
    n
  );
}
function kt({ item: e, i: t, n, progress: r, narrow: i, c: a }) {
  let o = n > 1 ? t / (n - 1) : 0,
    s = g(r, [Math.max(0, o - 0.08), Math.max(0.001, o)], [0, 1]),
    c = g(s, [0, 1], [0.45, 1]);
  return /*#__PURE__*/ u(`div`, {
    style: {
      display: `grid`,
      gridTemplateColumns: i ? `28px 1fr` : `112px 28px 1fr`,
      columnGap: i ? 16 : 28,
      paddingBottom: t === n - 1 ? 0 : i ? 40 : 56,
      position: `relative`,
    },
    children: [
      !i &&
        /*#__PURE__*/ l(x.div, {
          style: {
            fontFamily: Mt,
            fontSize: 13,
            letterSpacing: `0.04em`,
            color: a.muted,
            paddingTop: 5,
            opacity: c,
          },
          children: e.year,
        }),
      /*#__PURE__*/ l(`div`, {
        style: { position: `relative`, display: `flex`, justifyContent: `center` },
        children: /*#__PURE__*/ l(`div`, {
          style: {
            width: 13,
            height: 13,
            borderRadius: 7,
            background: a.page,
            border: `1px solid ` + a.lineStrong,
            marginTop: 6,
            position: `relative`,
            zIndex: 1,
            boxSizing: `border-box`,
          },
          children: /*#__PURE__*/ l(x.div, {
            style: {
              position: `absolute`,
              inset: 2,
              borderRadius: 5,
              background: a.blue,
              opacity: s,
              scale: s,
            },
          }),
        }),
      }),
      /*#__PURE__*/ u(x.div, {
        style: { opacity: c },
        children: [
          i &&
            /*#__PURE__*/ l(`div`, {
              style: {
                fontFamily: Mt,
                fontSize: 12,
                letterSpacing: `0.04em`,
                color: a.muted,
                marginBottom: 8,
                paddingTop: 5,
              },
              children: e.year,
            }),
          /*#__PURE__*/ l(`h3`, {
            style: {
              fontFamily: jt,
              fontWeight: 600,
              fontSize: i ? 20 : 22,
              lineHeight: 1.3,
              letterSpacing: `-0.01em`,
              color: a.ink,
              margin: 0,
            },
            children: e.title,
          }),
          /*#__PURE__*/ l(`p`, {
            style: {
              fontFamily: jt,
              fontWeight: 400,
              fontSize: 17,
              lineHeight: 1.65,
              color: a.text,
              margin: `10px 0 0 0`,
              maxWidth: 520,
              textWrap: `pretty`,
            },
            children: e.body,
          }),
        ],
      }),
    ],
  });
}
function At(e) {
  let {
      items: t,
      ink: n,
      text: r,
      muted: i,
      line: a,
      lineStrong: o,
      page: s,
      blue: c,
      light: d,
      style: f,
    } = e,
    _ = p(null),
    v = P.current() === P.canvas,
    y = Ot(_, 640) < 480,
    { scrollYProgress: b } = h({ target: _, offset: [`start 0.75`, `end 0.55`] }),
    S = p(0),
    C = g(b, (e) => ((S.current = Math.max(S.current, e)), S.current)),
    w = m(C, { stiffness: 90, damping: 24, mass: 0.5 }),
    T = g(b, () => 0.62),
    E = v ? T : w,
    D = { ink: n, text: r, muted: i, line: a, lineStrong: o, page: s, blue: c },
    O = Array.isArray(t) ? t : [],
    ee = y ? 13.5 : 153.5;
  return /*#__PURE__*/ u(`div`, {
    ref: _,
    style: { width: `100%`, position: `relative`, ...f },
    children: [
      /*#__PURE__*/ l(`div`, {
        "aria-hidden": `true`,
        style: { position: `absolute`, left: ee, top: 10, bottom: 10, width: 1, background: a },
        children: /*#__PURE__*/ l(x.div, {
          style: {
            position: `absolute`,
            left: -0.5,
            top: 0,
            width: 2,
            height: `100%`,
            transformOrigin: `50% 0%`,
            scaleY: E,
            background: `linear-gradient(180deg, ` + d + ` 0%, ` + c + ` 100%)`,
            borderRadius: 2,
          },
        }),
      }),
      O.map((e, t) =>
        /*#__PURE__*/ l(kt, { item: e, i: t, n: O.length, progress: E, narrow: y, c: D }, t)
      ),
    ],
  });
}
var jt, Mt;
function Nt() {
  return (Nt = e(() => {
    (a(),
      r(),
      E(),
      b(),
      (jt = `"Hanken Grotesk", sans-serif`),
      (Mt = `"JetBrains Mono", monospace`),
      (At.defaultProps = {
        items: [
          {
            year: `2023`,
            title: `The awkward guest`,
            body: `Two founders sat in a sales call with three notetaker bots already waiting. The customer spent the first five minutes asking who they belonged to.`,
          },
          {
            year: `2024`,
            title: `A recorder with no seat`,
            body: `We wanted the notes without the audience, so we built a recorder that runs on your own device. Nothing joins the call.`,
          },
          {
            year: `2025`,
            title: `A writer for the notes`,
            body: `Next came a writer that turns the call into a summary and action items your team can use the same afternoon.`,
          },
          {
            year: `Today`,
            title: `Every kind of conversation`,
            body: `Undertone is used for sales calls, interviews, stand-ups and plenty of conversations that never touch a video app at all.`,
          },
        ],
        ink: `#0A2540`,
        text: `#425466`,
        muted: `#5C6B80`,
        line: `#E3E8EE`,
        lineStrong: `#C9D3E0`,
        page: `#F6F9FC`,
        blue: `#2459C9`,
        light: `#7DB8FF`,
      }),
      T(At, {
        items: {
          type: F.Array,
          title: `Stops`,
          maxCount: 8,
          control: {
            type: F.Object,
            controls: {
              year: { type: F.String, title: `Year` },
              title: { type: F.String, title: `Title` },
              body: { type: F.String, title: `Body`, displayTextArea: !0 },
            },
          },
        },
        ink: { type: F.Color, title: `Ink` },
        text: { type: F.Color, title: `Text` },
        muted: { type: F.Color, title: `Muted` },
        line: { type: F.Color, title: `Line` },
        lineStrong: { type: F.Color, title: `Dot ring` },
        page: { type: F.Color, title: `Page` },
        blue: { type: F.Color, title: `Blue` },
        light: { type: F.Color, title: `Light` },
      }));
  }))();
}
var Pt,
  Ft,
  It,
  Lt,
  Rt,
  zt,
  Bt,
  Vt,
  H,
  Ht,
  Ut,
  U,
  Wt,
  Gt,
  Kt,
  qt,
  Jt,
  Yt,
  Xt,
  Zt,
  Qt,
  W,
  $t,
  en,
  tn,
  nn,
  rn,
  G,
  K,
  q,
  J,
  Y,
  X,
  Z,
  an,
  on,
  sn,
  cn,
  ln,
  Q,
  un,
  dn,
  fn,
  pn,
  mn,
  hn,
  gn,
  _n,
  vn,
  yn,
  bn,
  $,
  xn;
function Sn() {
  return (Sn = e(() => {
    (a(),
      E(),
      b(),
      r(),
      we(),
      ut(),
      Te(),
      ve(),
      ye(),
      Ee(),
      gt(),
      xt(),
      ge(),
      Dt(),
      Nt(),
      Fe(),
      be(),
      ze(),
      qe(),
      (Pt = D(xe)),
      (Ft = w(xe)),
      (It = D(he)),
      (Lt = D(R)),
      (Rt = fe(A)),
      (zt = fe(O)),
      (Bt = D(B)),
      (Vt = D(z)),
      (H = ee(A)),
      (Ht = D(yt)),
      (Ut = D(wt)),
      (U = ee(O)),
      (Wt = D(At)),
      (Gt = D(pt)),
      (Kt = D(V)),
      (qt = D(Ce)),
      (Jt = {
        GHNuWmpU1: `(min-width: 810px) and (max-width: 1199.98px)`,
        Hg9WfNObp: `(max-width: 809.98px)`,
        INdpqlB9N: `(min-width: 1200px)`,
      }),
      (Yt = []),
      (Xt = `framer-Rp2DO`),
      (Zt = {
        GHNuWmpU1: `framer-v-1jav46w`,
        Hg9WfNObp: `framer-v-7v4nn7`,
        INdpqlB9N: `framer-v-30bl7v`,
      }),
      (Qt = (e, t, n) => (e && t ? `position` : n)),
      (W = (...e) => {
        for (let t of e) if (t && typeof t == `string`) return t;
      }),
      ($t = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` },
        x: 0,
        y: 0,
      }),
      (en = {
        opacity: 0.001,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 14,
      }),
      (tn = {
        effect: {
          filter: `blur(10px)`,
          opacity: 0.001,
          rotate: 0,
          scale: 1,
          skewX: 0,
          skewY: 0,
          x: 0,
          y: 22,
        },
        repeat: !1,
        startDelay: 0.18,
        tokenization: `word`,
        transition: { delay: 0.06, duration: 0.9, ease: [0.22, 1, 0.36, 1], type: `tween` },
        trigger: `onMount`,
        type: `appear`,
      }),
      (nn = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0.6, duration: 0.8, ease: [0.22, 1, 0.36, 1], type: `tween` },
        x: 0,
        y: 0,
      }),
      (rn = {
        opacity: 0.001,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 16,
      }),
      (G = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 14,
      }),
      (K = { delay: 0, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (q = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: K,
        x: 0,
        y: 14,
      }),
      (J = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 24,
      }),
      (Y = { delay: 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (X = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: Y,
        x: 0,
        y: 24,
      }),
      (Z = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 18,
      }),
      (an = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: Y,
        x: 0,
        y: 18,
      }),
      (on = { delay: 0.14, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (sn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: on,
        x: 0,
        y: 18,
      }),
      (cn = { delay: 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (ln = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: cn,
        x: 0,
        y: 24,
      }),
      (Q = (e, t) => {
        if (e && typeof e == `object`) return { ...e, alt: t };
      }),
      (un = { delay: 0.16, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (dn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: un,
        x: 0,
        y: 24,
      }),
      (fn = { delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (pn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: fn,
        x: 0,
        y: 24,
      }),
      (mn = { delay: 0.34, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (hn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: mn,
        x: 0,
        y: 24,
      }),
      (gn = { Desktop: `INdpqlB9N`, Phone: `Hg9WfNObp`, Tablet: `GHNuWmpU1` }),
      (_n = ({ value: e }) =>
        ie()
          ? null
          : /*#__PURE__*/ l(`style`, {
              dangerouslySetInnerHTML: { __html: e },
              "data-framer-html-style": ``,
            })),
      (vn = ({ height: e, id: t, width: n, ...r }) => ({
        ...r,
        variant: gn[r.variant] ?? r.variant ?? `INdpqlB9N`,
      })),
      (yn = /*#__PURE__*/ c(function (e, r) {
        let i = p(null),
          a = r ?? i;
        f();
        let { activeLocale: s, contentLocale: c, setLocale: d } = ce(),
          m = te(),
          { style: h, className: g, layoutId: v, variant: b, ...S } = vn(e),
          C = n(() => Je({}, c), [c]);
        se(C);
        let [w, T] = ne(b, Jt, !1),
          E = oe(Xt, He, Se, Re),
          D = o(ue)?.isLayoutTemplate,
          ee = !!o(y)?.transition?.layout,
          k = Qt(D, ee),
          j = p(null),
          re = p(null),
          ie = ae(`KTzjDsTY7`),
          N = ae(`pIshNZZQm`);
        return (
          de({}),
          /*#__PURE__*/ l(ue.Provider, {
            value: {
              activeVariantId: w,
              humanReadableVariantMap: gn,
              primaryVariantId: `INdpqlB9N`,
              variantClassNames: Zt,
            },
            children: /*#__PURE__*/ u(_, {
              id: v ?? `VPYFgmReB`,
              children: [
                /*#__PURE__*/ l(_n, { value: `html body { background: var(--token-d0iWZF0pB); }` }),
                /*#__PURE__*/ u(x.div, {
                  ...S,
                  className: oe(E, `framer-30bl7v`, g),
                  ref: a,
                  style: { ...h },
                  children: [
                    /*#__PURE__*/ l(M, {
                      height: 76,
                      width: m?.width || `100vw`,
                      y: 0,
                      children: /*#__PURE__*/ l(A, {
                        className: `framer-1qpdk7m-container`,
                        "data-framer-name": `Navigation`,
                        layout: k,
                        layoutScroll: !0,
                        name: `Navigation`,
                        nodeId: `TN9tipFHW`,
                        rendersWithMotion: !0,
                        scopeId: `VPYFgmReB`,
                        children: /*#__PURE__*/ l(I, {
                          breakpoint: w,
                          overrides: {
                            Hg9WfNObp: {
                              __framer__targets: [
                                { ref: j, target: `NvVvBCMfi` },
                                { ref: re, target: `ZGJgHSuOC` },
                              ],
                              variant: W(`NvVvBCMfi`),
                            },
                          },
                          children: /*#__PURE__*/ l(Ft, {
                            __framer__animateOnce: !1,
                            __framer__targets: [
                              { ref: j, target: `UREGjD2Lb` },
                              { ref: re, target: `AwJadrElE` },
                            ],
                            __framer__threshold: 0.25,
                            __framer__variantAppearEffectEnabled: !0,
                            height: `100%`,
                            id: `TN9tipFHW`,
                            layoutId: `TN9tipFHW`,
                            name: `Navigation`,
                            style: { width: `100%` },
                            variant: W(`UREGjD2Lb`),
                            width: `100%`,
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(x.section, {
                      className: `framer-1jbaziu`,
                      "data-framer-name": `Page hero`,
                      id: ie,
                      layout: k,
                      ref: j,
                      children: [
                        /*#__PURE__*/ l(`div`, {
                          className: `framer-11hlku1`,
                          "data-framer-name": `Horizon glow`,
                        }),
                        /*#__PURE__*/ l(M, {
                          children: /*#__PURE__*/ l(A, {
                            className: `framer-2mhpx7-container`,
                            "data-framer-name": `Sound field`,
                            isAuthoredByUser: !0,
                            name: `Sound field`,
                            nodeId: `BHSiQ3alx`,
                            scopeId: `VPYFgmReB`,
                            children: /*#__PURE__*/ l(he, {
                              clear: 0.62,
                              color: `rgb(127, 178, 255)`,
                              flip: !1,
                              height: `100%`,
                              highlight: `rgb(255, 255, 255)`,
                              horizon: !0,
                              id: `BHSiQ3alx`,
                              interactive: !0,
                              layoutId: `BHSiQ3alx`,
                              name: `Sound field`,
                              sidesFrom: 1e3,
                              speed: 0.8,
                              step: 15,
                              style: { height: `100%`, width: `100%` },
                              width: `100%`,
                            }),
                          }),
                        }),
                        /*#__PURE__*/ l(`div`, {
                          className: `framer-ek5n3a`,
                          "data-framer-name": `Horizon line`,
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1lax7r7`,
                          "data-framer-name": `Copy`,
                          children: [
                            /*#__PURE__*/ l(I, {
                              breakpoint: w,
                              overrides: {
                                GHNuWmpU1: { y: (m?.y || 0) + 168 },
                                Hg9WfNObp: { y: (m?.y || 0) + 128 },
                              },
                              children: /*#__PURE__*/ l(M, {
                                height: 200,
                                y: (m?.y || 0) + 184,
                                children: /*#__PURE__*/ l(Rt, {
                                  animate: $t,
                                  className: `framer-ctc3bc-container`,
                                  "data-framer-appear-id": `ctc3bc`,
                                  initial: en,
                                  nodeId: `crhnxMNvk`,
                                  optimized: !0,
                                  rendersWithMotion: !0,
                                  scopeId: `VPYFgmReB`,
                                  children: /*#__PURE__*/ l(R, {
                                    height: `100%`,
                                    id: `crhnxMNvk`,
                                    LA7ZHmKZZ: `About`,
                                    layoutId: `crhnxMNvk`,
                                    variant: W(`eLmozlqSx`),
                                    width: `100%`,
                                  }),
                                }),
                              }),
                            }),
                            /*#__PURE__*/ l(O, {
                              __fromCanvasComponent: !0,
                              children: /*#__PURE__*/ l(t, {
                                children: /*#__PURE__*/ l(`h1`, {
                                  className: `framer-styles-preset-144eygn`,
                                  "data-styles-preset": `uXKckyOoX`,
                                  dir: `auto`,
                                  style: {
                                    "--framer-text-alignment": `center`,
                                    "--framer-text-color": `var(--token-E8pxPDkRO)`,
                                  },
                                  children: /*#__PURE__*/ l(`span`, {
                                    style: { "--framer-text-color": `var(--token-E8pxPDkRO)` },
                                    children: `AI voice calling for Indian conversations.`,
                                  }),
                                }),
                              }),
                              className: `framer-xxjpau`,
                              effect: tn,
                              fonts: [`Inter`],
                              verticalAlignment: `top`,
                              withExternalLayout: !0,
                            }),
                            /*#__PURE__*/ l(zt, {
                              __fromCanvasComponent: !0,
                              animate: nn,
                              children: /*#__PURE__*/ l(t, {
                                children: /*#__PURE__*/ l(`p`, {
                                  className: `framer-styles-preset-1cy1re1`,
                                  "data-styles-preset": `h70Vb6ssI`,
                                  dir: `auto`,
                                  style: {
                                    "--framer-text-alignment": `center`,
                                    "--framer-text-color": `var(--token-Qy4deoQF8)`,
                                  },
                                  children: /*#__PURE__*/ l(`span`, {
                                    style: { "--framer-text-color": `var(--token-Qy4deoQF8)` },
                                    children: `Voicely brings multilingual AI calling, workspace CRM tools and transparent rupee billing to Indian businesses.`,
                                  }),
                                }),
                              }),
                              className: `framer-gecsfk`,
                              "data-framer-appear-id": `gecsfk`,
                              fonts: [`Inter`],
                              initial: rn,
                              optimized: !0,
                              verticalAlignment: `top`,
                              withExternalLayout: !0,
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ l(I, {
                      breakpoint: w,
                      overrides: {
                        GHNuWmpU1: { y: (m?.y || 0) + 747.2 },
                        Hg9WfNObp: { y: (m?.y || 0) + 683.2 },
                      },
                      children: /*#__PURE__*/ l(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 779.2,
                        children: /*#__PURE__*/ l(A, {
                          className: `framer-1j869gd-container`,
                          "data-framer-name": `Section Rule`,
                          layout: k,
                          name: `Section Rule`,
                          nodeId: `ZcTINgzzC`,
                          scopeId: `VPYFgmReB`,
                          children: /*#__PURE__*/ l(I, {
                            breakpoint: w,
                            overrides: { Hg9WfNObp: { variant: W(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ l(B, {
                              height: `100%`,
                              id: `ZcTINgzzC`,
                              layoutId: `ZcTINgzzC`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: W(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(x.div, {
                      className: `framer-1o9n42k`,
                      "data-framer-name": `Manifesto`,
                      layout: k,
                      children: [
                        /*#__PURE__*/ l(I, {
                          breakpoint: w,
                          overrides: {
                            GHNuWmpU1: { height: 844, y: (m?.y || 0) + 748.2 },
                            Hg9WfNObp: { height: 772, y: (m?.y || 0) + 684.2 },
                          },
                          children: /*#__PURE__*/ l(M, {
                            height: 884,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 780.2,
                            children: /*#__PURE__*/ l(A, {
                              className: `framer-9twaxr-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `h9LDjKiHd`,
                              scopeId: `VPYFgmReB`,
                              children: /*#__PURE__*/ l(I, {
                                breakpoint: w,
                                overrides: { Hg9WfNObp: { variant: W(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ l(z, {
                                  height: `100%`,
                                  id: `h9LDjKiHd`,
                                  layoutId: `h9LDjKiHd`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: W(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1eu2isw`,
                          "data-framer-name": `Container`,
                          children: [
                            /*#__PURE__*/ u(`div`, {
                              className: `framer-58ug2f`,
                              "data-framer-name": `Statement`,
                              children: [
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: { y: (m?.y || 0) + 812.2 },
                                    Hg9WfNObp: { y: (m?.y || 0) + 724.2 },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    y: (m?.y || 0) + 868.2,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: K },
                                      __framer__animateOnce: !0,
                                      __framer__enter: G,
                                      __framer__exit: q,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.2,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-1sh37a0-container`,
                                      nodeId: `R1KqNym9U`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(R, {
                                        height: `100%`,
                                        id: `R1KqNym9U`,
                                        LA7ZHmKZZ: `Why we exist`,
                                        layoutId: `R1KqNym9U`,
                                        variant: W(`IaTWypC0w`),
                                        width: `100%`,
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ l(M, {
                                  children: /*#__PURE__*/ l(H, {
                                    __framer__animate: { transition: Y },
                                    __framer__animateOnce: !0,
                                    __framer__enter: J,
                                    __framer__exit: X,
                                    __framer__styleAppearEffectEnabled: !0,
                                    __framer__threshold: 0.1,
                                    __perspectiveFX: !1,
                                    __targetOpacity: 1,
                                    className: `framer-10qb0z7-container`,
                                    "data-framer-name": `Scroll words`,
                                    isAuthoredByUser: !0,
                                    name: `Scroll words`,
                                    nodeId: `AlNuXtjOr`,
                                    rendersWithMotion: !0,
                                    scopeId: `VPYFgmReB`,
                                    children: /*#__PURE__*/ l(yt, {
                                      align: `left`,
                                      faint: `rgb(195, 206, 221)`,
                                      height: `100%`,
                                      id: `AlNuXtjOr`,
                                      ink: `rgb(10, 37, 64)`,
                                      layoutId: `AlNuXtjOr`,
                                      maxSize: 52,
                                      minSize: 26,
                                      name: `Scroll words`,
                                      style: { width: `100%` },
                                      text: `Business conversations work better when customers can speak naturally. Voicely brings multilingual AI calling, customer context and useful next steps together for Indian businesses.`,
                                      width: `100%`,
                                    }),
                                  }),
                                }),
                              ],
                            }),
                            /*#__PURE__*/ l(M, {
                              children: /*#__PURE__*/ l(H, {
                                __framer__animate: { transition: Y },
                                __framer__animateOnce: !0,
                                __framer__enter: J,
                                __framer__exit: X,
                                __framer__styleAppearEffectEnabled: !0,
                                __framer__threshold: 0.1,
                                __perspectiveFX: !1,
                                __targetOpacity: 1,
                                className: `framer-14cku6n-container`,
                                "data-framer-name": `Stat cells`,
                                isAuthoredByUser: !0,
                                name: `Stat cells`,
                                nodeId: `KNM_e2whz`,
                                rendersWithMotion: !0,
                                scopeId: `VPYFgmReB`,
                                children: /*#__PURE__*/ l(wt, {
                                  blue: `rgb(36, 89, 201)`,
                                  height: `100%`,
                                  id: `KNM_e2whz`,
                                  ink: `rgb(10, 37, 64)`,
                                  items: [
                                    {
                                      id: `GdLiiZfYo`,
                                      label: `Indian languages`,
                                      prefix: ``,
                                      suffix: ``,
                                      value: 10,
                                    },
                                    {
                                      id: `V4J0yZTB3`,
                                      label: `Always on call`,
                                      prefix: ``,
                                      suffix: `×7`,
                                      value: 24,
                                    },
                                    {
                                      id: `UGmIOCzrn`,
                                      label: `From, per live minute`,
                                      prefix: `₹`,
                                      suffix: ``,
                                      value: 3.99,
                                    },
                                    {
                                      id: `TG2vIC0Ec`,
                                      label: `Typical go-live · website estimate`,
                                      prefix: ``,
                                      suffix: ` weeks`,
                                      value: 2,
                                    },
                                  ],
                                  layoutId: `KNM_e2whz`,
                                  line: `rgb(227, 232, 238)`,
                                  muted: `rgb(92, 107, 128)`,
                                  name: `Stat cells`,
                                  radius: 24,
                                  style: { width: `100%` },
                                  surface: `rgb(255, 255, 255)`,
                                  text: `rgb(66, 84, 102)`,
                                  width: `100%`,
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ l(I, {
                      breakpoint: w,
                      overrides: {
                        GHNuWmpU1: { y: (m?.y || 0) + 1592.2 },
                        Hg9WfNObp: { y: (m?.y || 0) + 1456.2 },
                      },
                      children: /*#__PURE__*/ l(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 1664.2,
                        children: /*#__PURE__*/ l(A, {
                          className: `framer-xa2utz-container`,
                          "data-framer-name": `Section Rule`,
                          layout: k,
                          name: `Section Rule`,
                          nodeId: `b2lO2h9uj`,
                          scopeId: `VPYFgmReB`,
                          children: /*#__PURE__*/ l(I, {
                            breakpoint: w,
                            overrides: { Hg9WfNObp: { variant: W(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ l(B, {
                              height: `100%`,
                              id: `b2lO2h9uj`,
                              layoutId: `b2lO2h9uj`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: W(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(x.section, {
                      className: `framer-13inmrb`,
                      "data-framer-name": `Story`,
                      id: N,
                      layout: k,
                      ref: re,
                      children: [
                        /*#__PURE__*/ l(I, {
                          breakpoint: w,
                          overrides: {
                            GHNuWmpU1: { height: 592.4, y: (m?.y || 0) + 1593.2 },
                            Hg9WfNObp: { height: 784.4, y: (m?.y || 0) + 1457.2 },
                          },
                          children: /*#__PURE__*/ l(M, {
                            height: 624.4,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 1665.2,
                            children: /*#__PURE__*/ l(A, {
                              className: `framer-97qbog-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `LaOtHDqZ5`,
                              scopeId: `VPYFgmReB`,
                              children: /*#__PURE__*/ l(I, {
                                breakpoint: w,
                                overrides: { Hg9WfNObp: { variant: W(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ l(z, {
                                  height: `100%`,
                                  id: `LaOtHDqZ5`,
                                  layoutId: `LaOtHDqZ5`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: W(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ l(`div`, {
                          className: `framer-1g07hq5`,
                          "data-framer-name": `Container`,
                          children: /*#__PURE__*/ u(`div`, {
                            className: `framer-1k5knya`,
                            "data-framer-name": `Story`,
                            children: [
                              /*#__PURE__*/ u(`div`, {
                                className: `framer-1umf965`,
                                "data-framer-name": `Heading`,
                                children: [
                                  /*#__PURE__*/ l(I, {
                                    breakpoint: w,
                                    overrides: {
                                      GHNuWmpU1: { y: (m?.y || 0) + 1673.2 },
                                      Hg9WfNObp: { y: (m?.y || 0) + 1513.2 },
                                    },
                                    children: /*#__PURE__*/ l(M, {
                                      height: 200,
                                      y: (m?.y || 0) + 1761.2,
                                      children: /*#__PURE__*/ l(H, {
                                        __framer__animate: { transition: K },
                                        __framer__animateOnce: !0,
                                        __framer__enter: G,
                                        __framer__exit: q,
                                        __framer__styleAppearEffectEnabled: !0,
                                        __framer__threshold: 0.2,
                                        __perspectiveFX: !1,
                                        __targetOpacity: 1,
                                        className: `framer-1mhsxcw-container`,
                                        nodeId: `nz6Yr9C3v`,
                                        rendersWithMotion: !0,
                                        scopeId: `VPYFgmReB`,
                                        children: /*#__PURE__*/ l(R, {
                                          height: `100%`,
                                          id: `nz6Yr9C3v`,
                                          LA7ZHmKZZ: `Our story`,
                                          layoutId: `nz6Yr9C3v`,
                                          variant: W(`IaTWypC0w`),
                                          width: `100%`,
                                        }),
                                      }),
                                    }),
                                  }),
                                  /*#__PURE__*/ l(U, {
                                    __framer__animate: { transition: Y },
                                    __framer__animateOnce: !0,
                                    __framer__enter: Z,
                                    __framer__exit: an,
                                    __framer__styleAppearEffectEnabled: !0,
                                    __framer__threshold: 0.2,
                                    __fromCanvasComponent: !0,
                                    __perspectiveFX: !1,
                                    __targetOpacity: 1,
                                    children: /*#__PURE__*/ l(t, {
                                      children: /*#__PURE__*/ l(`h2`, {
                                        className: `framer-styles-preset-gmuu0x`,
                                        "data-styles-preset": `aicAc0RKg`,
                                        dir: `auto`,
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: /*#__PURE__*/ l(`span`, {
                                          style: {
                                            "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                          },
                                          children: `Our story, ready to tell in your own words.`,
                                        }),
                                      }),
                                    }),
                                    className: `framer-1urpmya`,
                                    fonts: [`Inter`],
                                    verticalAlignment: `top`,
                                    withExternalLayout: !0,
                                  }),
                                  /*#__PURE__*/ l(U, {
                                    __framer__animate: { transition: on },
                                    __framer__animateOnce: !0,
                                    __framer__enter: Z,
                                    __framer__exit: sn,
                                    __framer__styleAppearEffectEnabled: !0,
                                    __framer__threshold: 0.2,
                                    __fromCanvasComponent: !0,
                                    __perspectiveFX: !1,
                                    __targetOpacity: 1,
                                    children: /*#__PURE__*/ l(t, {
                                      children: /*#__PURE__*/ l(`p`, {
                                        className: `framer-styles-preset-1cy1re1`,
                                        "data-styles-preset": `h70Vb6ssI`,
                                        dir: `auto`,
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: /*#__PURE__*/ l(`span`, {
                                          style: {
                                            "--framer-text-color": `var(--token-QPELn7qoo)`,
                                          },
                                          children: `Placeholder timeline: replace these sample milestones with Voicely’s approved company history.`,
                                        }),
                                      }),
                                    }),
                                    className: `framer-gtsvfe`,
                                    fonts: [`Inter`],
                                    verticalAlignment: `top`,
                                    withExternalLayout: !0,
                                  }),
                                ],
                              }),
                              /*#__PURE__*/ l(`div`, {
                                className: `framer-gn25ml`,
                                "data-framer-name": `Body`,
                                children: /*#__PURE__*/ l(M, {
                                  children: /*#__PURE__*/ l(H, {
                                    __framer__animate: { transition: cn },
                                    __framer__animateOnce: !0,
                                    __framer__enter: J,
                                    __framer__exit: ln,
                                    __framer__styleAppearEffectEnabled: !0,
                                    __framer__threshold: 0.1,
                                    __perspectiveFX: !1,
                                    __targetOpacity: 1,
                                    className: `framer-1vp9wv5-container`,
                                    "data-framer-name": `Story timeline`,
                                    isAuthoredByUser: !0,
                                    name: `Story timeline`,
                                    nodeId: `KvM7Rbgkd`,
                                    rendersWithMotion: !0,
                                    scopeId: `VPYFgmReB`,
                                    children: /*#__PURE__*/ l(At, {
                                      blue: `rgb(36, 89, 201)`,
                                      height: `100%`,
                                      id: `KvM7Rbgkd`,
                                      ink: `rgb(10, 37, 64)`,
                                      items: [
                                        {
                                          body: `Placeholder: add the approved story behind Voicely and the problem you set out to solve.`,
                                          id: `KgGqJ3KRu`,
                                          title: `Your founding story`,
                                          year: `Milestone 01`,
                                        },
                                        {
                                          body: `Placeholder: add a verified product milestone and the date it happened.`,
                                          id: `Bupzu73x3`,
                                          title: `Your first product`,
                                          year: `Milestone 02`,
                                        },
                                        {
                                          body: `Placeholder: add an approved company milestone or customer story.`,
                                          id: `LgnA3js0p`,
                                          title: `Your next chapter`,
                                          year: `Milestone 03`,
                                        },
                                        {
                                          body: `Voicely supports multilingual AI calling, CRM workflows and transparent rupee billing for Indian businesses.`,
                                          id: `lLLXBqkU8`,
                                          title: `Built for Indian conversations`,
                                          year: `Today`,
                                        },
                                      ],
                                      layoutId: `KvM7Rbgkd`,
                                      light: `rgb(125, 184, 255)`,
                                      line: `rgb(227, 232, 238)`,
                                      lineStrong: `rgb(201, 211, 224)`,
                                      muted: `rgb(92, 107, 128)`,
                                      name: `Story timeline`,
                                      page: `rgb(246, 249, 252)`,
                                      style: { width: `100%` },
                                      text: `rgb(66, 84, 102)`,
                                      width: `100%`,
                                    }),
                                  }),
                                }),
                              }),
                            ],
                          }),
                        }),
                      ],
                    }),
                    /*#__PURE__*/ l(I, {
                      breakpoint: w,
                      overrides: {
                        GHNuWmpU1: { y: (m?.y || 0) + 2185.6 },
                        Hg9WfNObp: { y: (m?.y || 0) + 2241.6 },
                      },
                      children: /*#__PURE__*/ l(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 2289.6,
                        children: /*#__PURE__*/ l(A, {
                          className: `framer-j3f156-container`,
                          "data-framer-name": `Section Rule`,
                          layout: k,
                          name: `Section Rule`,
                          nodeId: `lwnYMyKza`,
                          scopeId: `VPYFgmReB`,
                          children: /*#__PURE__*/ l(I, {
                            breakpoint: w,
                            overrides: { Hg9WfNObp: { variant: W(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ l(B, {
                              height: `100%`,
                              id: `lwnYMyKza`,
                              layoutId: `lwnYMyKza`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: W(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(x.section, {
                      className: `framer-3ujq4m`,
                      "data-framer-name": `Values`,
                      layout: k,
                      children: [
                        /*#__PURE__*/ l(I, {
                          breakpoint: w,
                          overrides: {
                            GHNuWmpU1: { height: 840.4, y: (m?.y || 0) + 2186.6 },
                            Hg9WfNObp: { height: 780.4, y: (m?.y || 0) + 2242.6 },
                          },
                          children: /*#__PURE__*/ l(M, {
                            height: 872.4,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 2290.6,
                            children: /*#__PURE__*/ l(A, {
                              className: `framer-skqod1-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `v4SIG70ig`,
                              scopeId: `VPYFgmReB`,
                              children: /*#__PURE__*/ l(I, {
                                breakpoint: w,
                                overrides: { Hg9WfNObp: { variant: W(`o_8H5c3Ce`) } },
                                children: /*#__PURE__*/ l(z, {
                                  height: `100%`,
                                  id: `v4SIG70ig`,
                                  layoutId: `v4SIG70ig`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: W(`BqIWMr96G`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1m3seog`,
                          "data-framer-name": `Container`,
                          children: [
                            /*#__PURE__*/ u(`div`, {
                              className: `framer-17opvjh`,
                              "data-framer-name": `Section header`,
                              children: [
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: { y: (m?.y || 0) + 2266.6 },
                                    Hg9WfNObp: { y: (m?.y || 0) + 2298.6 },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    y: (m?.y || 0) + 2386.6,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: K },
                                      __framer__animateOnce: !0,
                                      __framer__enter: G,
                                      __framer__exit: q,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.2,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-146esvs-container`,
                                      nodeId: `vVCfAjewQ`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(R, {
                                        height: `100%`,
                                        id: `vVCfAjewQ`,
                                        LA7ZHmKZZ: `What we value`,
                                        layoutId: `vVCfAjewQ`,
                                        variant: W(`IaTWypC0w`),
                                        width: `100%`,
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ l(U, {
                                  __framer__animate: { transition: Y },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Z,
                                  __framer__exit: an,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ l(t, {
                                    children: /*#__PURE__*/ l(`h2`, {
                                      className: `framer-styles-preset-gmuu0x`,
                                      "data-styles-preset": `aicAc0RKg`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                      children: /*#__PURE__*/ l(`span`, {
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: `Built around the conversations your business needs.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-1w02spo`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                                /*#__PURE__*/ l(U, {
                                  __framer__animate: { transition: on },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Z,
                                  __framer__exit: sn,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ l(t, {
                                    children: /*#__PURE__*/ l(`p`, {
                                      className: `framer-styles-preset-1cy1re1`,
                                      "data-styles-preset": `h70Vb6ssI`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                      children: /*#__PURE__*/ l(`span`, {
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: `Product principles for multilingual calling, useful customer context and clear next steps.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-153u1bc`,
                                  "data-framer-name": `Sub`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                              ],
                            }),
                            /*#__PURE__*/ l(M, {
                              children: /*#__PURE__*/ l(H, {
                                __framer__animate: { transition: Y },
                                __framer__animateOnce: !0,
                                __framer__enter: J,
                                __framer__exit: X,
                                __framer__styleAppearEffectEnabled: !0,
                                __framer__threshold: 0.1,
                                __perspectiveFX: !1,
                                __targetOpacity: 1,
                                className: `framer-1x2pb7t-container`,
                                "data-framer-name": `Value cells`,
                                isAuthoredByUser: !0,
                                name: `Value cells`,
                                nodeId: `SXMtnpYLQ`,
                                rendersWithMotion: !0,
                                scopeId: `VPYFgmReB`,
                                children: /*#__PURE__*/ l(pt, {
                                  blue: `rgb(36, 89, 201)`,
                                  deep: `rgb(10, 31, 77)`,
                                  height: `100%`,
                                  id: `SXMtnpYLQ`,
                                  ink: `rgb(10, 37, 64)`,
                                  items: [
                                    {
                                      body: `Have conversations in the languages your customers use, including Hindi, Hinglish, Tamil and Marathi.`,
                                      id: `oP5ZL6sHt`,
                                      title: `Speak naturally`,
                                    },
                                    {
                                      body: `Bring call outcomes, CRM records and follow-ups together in your business workflow.`,
                                      id: `AWhlOuYMG`,
                                      title: `Keep context connected`,
                                    },
                                    {
                                      body: `Capture the outcome, arrange the follow-up and hand over to a human when the workflow needs one.`,
                                      id: `rGHB8jTcv`,
                                      title: `Make the next step clear`,
                                    },
                                  ],
                                  layoutId: `SXMtnpYLQ`,
                                  light: `rgb(125, 184, 255)`,
                                  line: `rgb(227, 232, 238)`,
                                  muted: `rgb(92, 107, 128)`,
                                  name: `Value cells`,
                                  night: `rgb(3, 10, 31)`,
                                  onNight: `rgb(255, 255, 255)`,
                                  onNightMuted: `rgb(180, 198, 228)`,
                                  radius: 24,
                                  style: { width: `100%` },
                                  surface: `rgb(255, 255, 255)`,
                                  text: `rgb(66, 84, 102)`,
                                  width: `100%`,
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ l(I, {
                      breakpoint: w,
                      overrides: {
                        GHNuWmpU1: { y: (m?.y || 0) + 3027 },
                        Hg9WfNObp: { y: (m?.y || 0) + 3023 },
                      },
                      children: /*#__PURE__*/ l(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 3163,
                        children: /*#__PURE__*/ l(A, {
                          className: `framer-1sxievs-container`,
                          "data-framer-name": `Section Rule`,
                          layout: k,
                          name: `Section Rule`,
                          nodeId: `Lc0fIRxRD`,
                          scopeId: `VPYFgmReB`,
                          children: /*#__PURE__*/ l(I, {
                            breakpoint: w,
                            overrides: { Hg9WfNObp: { variant: W(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ l(B, {
                              height: `100%`,
                              id: `Lc0fIRxRD`,
                              layoutId: `Lc0fIRxRD`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: W(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(x.section, {
                      className: `framer-a0e8ih`,
                      "data-framer-name": `Team`,
                      layout: k,
                      children: [
                        /*#__PURE__*/ l(I, {
                          breakpoint: w,
                          overrides: {
                            GHNuWmpU1: { height: 1060.4, y: (m?.y || 0) + 3028 },
                            Hg9WfNObp: { height: 1000.4, y: (m?.y || 0) + 3024 },
                          },
                          children: /*#__PURE__*/ l(M, {
                            height: 872.4,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 3164,
                            children: /*#__PURE__*/ l(A, {
                              className: `framer-h7hxq0-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `lfZnYTKEy`,
                              scopeId: `VPYFgmReB`,
                              children: /*#__PURE__*/ l(I, {
                                breakpoint: w,
                                overrides: { Hg9WfNObp: { variant: W(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ l(z, {
                                  height: `100%`,
                                  id: `lfZnYTKEy`,
                                  layoutId: `lfZnYTKEy`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: W(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1b9fprd`,
                          "data-framer-name": `Container`,
                          children: [
                            /*#__PURE__*/ u(`div`, {
                              className: `framer-1br2fqm`,
                              "data-framer-name": `Section header`,
                              children: [
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: { y: (m?.y || 0) + 3108 },
                                    Hg9WfNObp: { y: (m?.y || 0) + 3080 },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    y: (m?.y || 0) + 3260,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: K },
                                      __framer__animateOnce: !0,
                                      __framer__enter: G,
                                      __framer__exit: q,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.2,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-vmij7c-container`,
                                      nodeId: `q7YlpOLhh`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(R, {
                                        height: `100%`,
                                        id: `q7YlpOLhh`,
                                        LA7ZHmKZZ: `The team`,
                                        layoutId: `q7YlpOLhh`,
                                        variant: W(`IaTWypC0w`),
                                        width: `100%`,
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ l(U, {
                                  __framer__animate: { transition: Y },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Z,
                                  __framer__exit: an,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ l(t, {
                                    children: /*#__PURE__*/ l(`h2`, {
                                      className: `framer-styles-preset-gmuu0x`,
                                      "data-styles-preset": `aicAc0RKg`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                      children: /*#__PURE__*/ l(`span`, {
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: `Meet the people behind Voicely.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-vwlml4`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                                /*#__PURE__*/ l(U, {
                                  __framer__animate: { transition: on },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Z,
                                  __framer__exit: sn,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ l(t, {
                                    children: /*#__PURE__*/ l(`p`, {
                                      className: `framer-styles-preset-1cy1re1`,
                                      "data-styles-preset": `h70Vb6ssI`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                      children: /*#__PURE__*/ l(`span`, {
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: `Placeholder team: sample names and stock portraits below are not Voicely employees.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-12j7542`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                              ],
                            }),
                            /*#__PURE__*/ u(`div`, {
                              className: `framer-dmbdc`,
                              "data-framer-name": `People`,
                              children: [
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: {
                                      width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3588.4,
                                    },
                                    Hg9WfNObp: {
                                      width: `max((min(${m?.width || `100vw`} - 40px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3548.4,
                                    },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 60px) / 4, 50px)`,
                                    y: (m?.y || 0) + 3740.4,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: Y },
                                      __framer__animateOnce: !0,
                                      __framer__enter: J,
                                      __framer__exit: X,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.1,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-1jxjkoq-container`,
                                      "data-framer-name": `Maya Arden`,
                                      name: `Maya Arden`,
                                      nodeId: `DO2ZLqfBX`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(I, {
                                        breakpoint: w,
                                        overrides: {
                                          GHNuWmpU1: { variant: W(`oK0l2Kzr9`) },
                                          Hg9WfNObp: { variant: W(`RXrP06hGT`) },
                                        },
                                        children: /*#__PURE__*/ l(V, {
                                          height: `100%`,
                                          id: `DO2ZLqfBX`,
                                          ifSnA_Ly8: `Replace with approved details`,
                                          kD0LODjLI: Q(
                                            {
                                              pixelHeight: 900,
                                              pixelWidth: 900,
                                              src: `../../assets/images/Cu3tOm33Xl5NhtCkhYpeXyV2BIg-917599.jpg`,
                                              srcSet: `../../assets/images/Cu3tOm33Xl5NhtCkhYpeXyV2BIg.jpg 512w,../../assets/images/Cu3tOm33Xl5NhtCkhYpeXyV2BIg-917599.jpg 900w`,
                                            },
                                            ``
                                          ),
                                          layoutId: `DO2ZLqfBX`,
                                          name: `Maya Arden`,
                                          rNk3TuTaN: `Team member 1`,
                                          style: { width: `100%` },
                                          Uh3oE6GY8: `Placeholder profile`,
                                          variant: W(`FsWFW1Vgy`),
                                          width: `100%`,
                                        }),
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: {
                                      width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3588.4,
                                    },
                                    Hg9WfNObp: {
                                      width: `max((min(${m?.width || `100vw`} - 40px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3548.4,
                                    },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 60px) / 4, 50px)`,
                                    y: (m?.y || 0) + 3740.4,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: un },
                                      __framer__animateOnce: !0,
                                      __framer__enter: J,
                                      __framer__exit: dn,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.1,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-13ftljz-container`,
                                      "data-framer-name": `Dev Varga`,
                                      name: `Dev Varga`,
                                      nodeId: `fYZKAXuwH`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(I, {
                                        breakpoint: w,
                                        overrides: {
                                          GHNuWmpU1: { variant: W(`oK0l2Kzr9`) },
                                          Hg9WfNObp: { variant: W(`RXrP06hGT`) },
                                        },
                                        children: /*#__PURE__*/ l(V, {
                                          height: `100%`,
                                          id: `fYZKAXuwH`,
                                          ifSnA_Ly8: `Replace with approved details`,
                                          kD0LODjLI: Q(
                                            {
                                              pixelHeight: 900,
                                              pixelWidth: 900,
                                              src: `../../assets/images/y3UTh6IIscaejOkIzdk90xYsc-3b2d24.jpg`,
                                              srcSet: `../../assets/images/y3UTh6IIscaejOkIzdk90xYsc.jpg 512w,../../assets/images/y3UTh6IIscaejOkIzdk90xYsc-3b2d24.jpg 900w`,
                                            },
                                            ``
                                          ),
                                          layoutId: `fYZKAXuwH`,
                                          name: `Dev Varga`,
                                          rNk3TuTaN: `Team member 2`,
                                          style: { width: `100%` },
                                          Uh3oE6GY8: `Placeholder profile`,
                                          variant: W(`FsWFW1Vgy`),
                                          width: `100%`,
                                        }),
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: {
                                      width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3808.4,
                                    },
                                    Hg9WfNObp: {
                                      width: `max((min(${m?.width || `100vw`} - 40px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3768.4,
                                    },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 60px) / 4, 50px)`,
                                    y: (m?.y || 0) + 3740.4,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: fn },
                                      __framer__animateOnce: !0,
                                      __framer__enter: J,
                                      __framer__exit: pn,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.1,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-11i9t7e-container`,
                                      "data-framer-name": `Priya Raman`,
                                      name: `Priya Raman`,
                                      nodeId: `jNwofAV5w`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(I, {
                                        breakpoint: w,
                                        overrides: {
                                          GHNuWmpU1: { variant: W(`oK0l2Kzr9`) },
                                          Hg9WfNObp: { variant: W(`RXrP06hGT`) },
                                        },
                                        children: /*#__PURE__*/ l(V, {
                                          height: `100%`,
                                          id: `jNwofAV5w`,
                                          ifSnA_Ly8: `Replace with approved details`,
                                          kD0LODjLI: Q(
                                            {
                                              pixelHeight: 900,
                                              pixelWidth: 900,
                                              src: `../../assets/images/7qHcZnRj63yTacgaeve8HLerc-2f0dbc.jpg`,
                                              srcSet: `../../assets/images/7qHcZnRj63yTacgaeve8HLerc.jpg 512w,../../assets/images/7qHcZnRj63yTacgaeve8HLerc-2f0dbc.jpg 900w`,
                                            },
                                            ``
                                          ),
                                          layoutId: `jNwofAV5w`,
                                          name: `Priya Raman`,
                                          rNk3TuTaN: `Team member 3`,
                                          style: { width: `100%` },
                                          Uh3oE6GY8: `Placeholder profile`,
                                          variant: W(`FsWFW1Vgy`),
                                          width: `100%`,
                                        }),
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ l(I, {
                                  breakpoint: w,
                                  overrides: {
                                    GHNuWmpU1: {
                                      width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3808.4,
                                    },
                                    Hg9WfNObp: {
                                      width: `max((min(${m?.width || `100vw`} - 40px, 1136px) - 20px) / 2, 50px)`,
                                      y: (m?.y || 0) + 3768.4,
                                    },
                                  },
                                  children: /*#__PURE__*/ l(M, {
                                    height: 200,
                                    width: `max((min(${m?.width || `100vw`} - 64px, 1136px) - 60px) / 4, 50px)`,
                                    y: (m?.y || 0) + 3740.4,
                                    children: /*#__PURE__*/ l(H, {
                                      __framer__animate: { transition: mn },
                                      __framer__animateOnce: !0,
                                      __framer__enter: J,
                                      __framer__exit: hn,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.1,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-j516ow-container`,
                                      "data-framer-name": `Jonas Olsen`,
                                      name: `Jonas Olsen`,
                                      nodeId: `mqgFWZSHW`,
                                      rendersWithMotion: !0,
                                      scopeId: `VPYFgmReB`,
                                      children: /*#__PURE__*/ l(I, {
                                        breakpoint: w,
                                        overrides: {
                                          GHNuWmpU1: { variant: W(`oK0l2Kzr9`) },
                                          Hg9WfNObp: { variant: W(`RXrP06hGT`) },
                                        },
                                        children: /*#__PURE__*/ l(V, {
                                          height: `100%`,
                                          id: `mqgFWZSHW`,
                                          ifSnA_Ly8: `Replace with approved details`,
                                          kD0LODjLI: Q(
                                            {
                                              pixelHeight: 900,
                                              pixelWidth: 900,
                                              src: `../../assets/images/deFiurPtBCpfCM1JUlHXKQm7FQ-2bee7a.jpg`,
                                              srcSet: `../../assets/images/deFiurPtBCpfCM1JUlHXKQm7FQ.jpg 512w,../../assets/images/deFiurPtBCpfCM1JUlHXKQm7FQ-2bee7a.jpg 900w`,
                                            },
                                            ``
                                          ),
                                          layoutId: `mqgFWZSHW`,
                                          name: `Jonas Olsen`,
                                          rNk3TuTaN: `Team member 4`,
                                          style: { width: `100%` },
                                          Uh3oE6GY8: `Placeholder profile`,
                                          variant: W(`FsWFW1Vgy`),
                                          width: `100%`,
                                        }),
                                      }),
                                    }),
                                  }),
                                }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ l(I, {
                      breakpoint: w,
                      overrides: {
                        GHNuWmpU1: { y: (m?.y || 0) + 4088.4 },
                        Hg9WfNObp: { y: (m?.y || 0) + 4024.4 },
                      },
                      children: /*#__PURE__*/ l(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 4036.4,
                        children: /*#__PURE__*/ l(A, {
                          className: `framer-1jbr9u4-container`,
                          "data-framer-name": `Section Rule`,
                          layout: k,
                          name: `Section Rule`,
                          nodeId: `hgnVUge1k`,
                          scopeId: `VPYFgmReB`,
                          children: /*#__PURE__*/ l(I, {
                            breakpoint: w,
                            overrides: { Hg9WfNObp: { variant: W(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ l(B, {
                              height: `100%`,
                              id: `hgnVUge1k`,
                              layoutId: `hgnVUge1k`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: W(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ l(x.div, {
                      className: `framer-adpm6c`,
                      "data-framer-name": `Spacer`,
                      layout: k,
                    }),
                    /*#__PURE__*/ l(I, {
                      breakpoint: w,
                      overrides: {
                        GHNuWmpU1: { y: (m?.y || 0) + 4090.4 },
                        Hg9WfNObp: { y: (m?.y || 0) + 4026.4 },
                      },
                      children: /*#__PURE__*/ l(M, {
                        height: 885,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 4038.4,
                        children: /*#__PURE__*/ l(A, {
                          className: `framer-1whm5uc-container`,
                          "data-framer-name": `Footer`,
                          layout: k,
                          name: `Footer`,
                          nodeId: `GWVJd1nvD`,
                          scopeId: `VPYFgmReB`,
                          children: /*#__PURE__*/ l(I, {
                            breakpoint: w,
                            overrides: {
                              GHNuWmpU1: { variant: W(`FuUpKsaTg`) },
                              Hg9WfNObp: { variant: W(`N41cuXf4a`) },
                            },
                            children: /*#__PURE__*/ l(Ce, {
                              height: `100%`,
                              id: `GWVJd1nvD`,
                              layoutId: `GWVJd1nvD`,
                              name: `Footer`,
                              style: { width: `100%` },
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                  ],
                }),
                /*#__PURE__*/ l(`div`, { id: `overlay` }),
              ],
            }),
          })
        );
      })),
      (bn = [
        `.framer-Rp2DO.framer-1gw9ubq, .framer-Rp2DO .framer-1gw9ubq { display: block; }`,
        `.framer-Rp2DO.framer-30bl7v { align-content: center; align-items: center; background-color: var(--token-d0iWZF0pB); display: flex; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 0px; position: relative; width: 1200px; }`,
        `.framer-Rp2DO .framer-1qpdk7m-container { flex: none; height: auto; left: 0px; position: fixed; right: 0px; top: 0px; z-index: 10; }`,
        `.framer-Rp2DO .framer-1jbaziu { align-content: center; align-items: center; background: linear-gradient(180deg, var(--token-T4SylIM_f) 0%, var(--token-bMNjTGteQ) 42%, var(--token-WXB4Z2Pz0) 78%, var(--token-ecaCuAEQX) 94%, var(--token-gX1Ha49sf) 100%); display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 184px 32px 136px 32px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-11hlku1 { background: radial-gradient(55.00000000000001% 100% at 50% 100%, rgba(216, 244, 255, 0.85) 0%, rgba(125, 184, 255, 0.4) 38%, rgba(125, 184, 255, 0) 100%); bottom: 0px; flex: none; height: 280px; left: 0px; position: absolute; right: 0px; }`,
        `.framer-Rp2DO .framer-2mhpx7-container { flex: none; height: 100%; left: 0px; position: absolute; top: 0px; width: 100%; }`,
        `.framer-Rp2DO .framer-ek5n3a { background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgb(255, 255, 255) 28.000000000000004%, rgb(255, 255, 255) 72%, rgba(255, 255, 255, 0) 100%); bottom: 0px; flex: none; height: 2px; left: 0px; position: absolute; right: 0px; }`,
        `.framer-Rp2DO .framer-1lax7r7 { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 24px; height: min-content; justify-content: flex-start; max-width: 760px; padding: 0px; position: relative; width: 100%; z-index: 1; }`,
        `.framer-Rp2DO .framer-ctc3bc-container { flex: none; height: auto; position: relative; width: auto; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-Rp2DO .framer-xxjpau, .framer-Rp2DO .framer-1urpmya { --framer-text-wrap-override: balance; flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-gecsfk { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 560px; position: relative; width: 100%; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-Rp2DO .framer-1j869gd-container, .framer-Rp2DO .framer-xa2utz-container, .framer-Rp2DO .framer-j3f156-container, .framer-Rp2DO .framer-1sxievs-container, .framer-Rp2DO .framer-1jbr9u4-container, .framer-Rp2DO .framer-adpm6c { flex: none; height: 1px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1o9n42k { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 88px 32px 96px 32px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-9twaxr-container, .framer-Rp2DO .framer-97qbog-container, .framer-Rp2DO .framer-skqod1-container, .framer-Rp2DO .framer-h7hxq0-container { bottom: 0px; flex: none; left: 0px; pointer-events: none; position: absolute; right: 0px; top: 0px; }`,
        `.framer-Rp2DO .framer-1eu2isw { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 72px; height: min-content; justify-content: flex-start; max-width: 1136px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-58ug2f { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 28px; height: min-content; justify-content: flex-start; max-width: 1000px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1sh37a0-container, .framer-Rp2DO .framer-1mhsxcw-container, .framer-Rp2DO .framer-146esvs-container, .framer-Rp2DO .framer-vmij7c-container { flex: none; height: auto; position: relative; width: auto; }`,
        `.framer-Rp2DO .framer-10qb0z7-container, .framer-Rp2DO .framer-14cku6n-container, .framer-Rp2DO .framer-1vp9wv5-container, .framer-Rp2DO .framer-1x2pb7t-container, .framer-Rp2DO .framer-1whm5uc-container { flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-13inmrb, .framer-Rp2DO .framer-3ujq4m, .framer-Rp2DO .framer-a0e8ih { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 96px 32px 96px 32px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1g07hq5, .framer-Rp2DO .framer-1m3seog, .framer-Rp2DO .framer-1b9fprd { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 48px; height: min-content; justify-content: flex-start; max-width: 1136px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1k5knya { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 64px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1umf965 { align-content: flex-start; align-items: flex-start; display: flex; flex: 1 0 0px; flex-direction: column; flex-wrap: nowrap; gap: 20px; height: min-content; justify-content: flex-start; padding: 0px; position: sticky; width: 1px; }`,
        `.framer-Rp2DO .framer-gtsvfe { --framer-text-wrap-override: pretty; flex: none; height: auto; max-width: 400px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-gn25ml { align-content: flex-start; align-items: flex-start; display: flex; flex: 1 0 0px; flex-direction: column; flex-wrap: nowrap; gap: 18px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 1px; }`,
        `.framer-Rp2DO .framer-17opvjh, .framer-Rp2DO .framer-1br2fqm { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 20px; height: min-content; justify-content: flex-start; max-width: 720px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1w02spo, .framer-Rp2DO .framer-vwlml4 { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 620px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-153u1bc, .framer-Rp2DO .framer-12j7542 { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 520px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-dmbdc { display: grid; flex: none; gap: 20px; grid-auto-rows: minmax(0, 1fr); grid-template-columns: repeat(4, minmax(50px, 1fr)); grid-template-rows: repeat(1, minmax(0, 1fr)); height: min-content; justify-content: start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Rp2DO .framer-1jxjkoq-container, .framer-Rp2DO .framer-13ftljz-container, .framer-Rp2DO .framer-11i9t7e-container, .framer-Rp2DO .framer-j516ow-container { align-self: start; flex: none; height: auto; justify-self: start; position: relative; width: 100%; }`,
        ...Be,
        ..._e,
        ...Ie,
        `@media (min-width: 810px) and (max-width: 1199.98px) { .framer-Rp2DO.framer-30bl7v { width: 810px; } .framer-Rp2DO .framer-1jbaziu { padding: 168px 32px 120px 32px; } .framer-Rp2DO .framer-1o9n42k { padding: 64px 32px 80px 32px; } .framer-Rp2DO .framer-13inmrb, .framer-Rp2DO .framer-3ujq4m, .framer-Rp2DO .framer-a0e8ih { padding: 80px 32px 80px 32px; } .framer-Rp2DO .framer-1k5knya { gap: 40px; } .framer-Rp2DO .framer-dmbdc { grid-template-columns: repeat(2, minmax(50px, 1fr)); }}`,
        `@media (max-width: 809.98px) { .framer-Rp2DO.framer-30bl7v { width: 390px; } .framer-Rp2DO .framer-1jbaziu { padding: 128px 20px 96px 20px; } .framer-Rp2DO .framer-1o9n42k { padding: 40px 20px 56px 20px; } .framer-Rp2DO .framer-1eu2isw { gap: 48px; } .framer-Rp2DO .framer-13inmrb, .framer-Rp2DO .framer-3ujq4m, .framer-Rp2DO .framer-a0e8ih { padding: 56px 20px 56px 20px; } .framer-Rp2DO .framer-1g07hq5, .framer-Rp2DO .framer-1m3seog, .framer-Rp2DO .framer-1b9fprd { gap: 36px; } .framer-Rp2DO .framer-1k5knya { flex-direction: column; gap: 40px; } .framer-Rp2DO .framer-1umf965 { flex: none; position: relative; width: 100%; } .framer-Rp2DO .framer-gn25ml { flex: none; width: 100%; } .framer-Rp2DO .framer-dmbdc { grid-template-columns: repeat(2, minmax(50px, 1fr)); }}`,
      ]),
      ($ = j(yn, bn, `framer-Rp2DO`)),
      ($.displayName = `About`),
      ($.defaultProps = { height: 3648, width: 1200 }),
      k(
        $,
        [
          {
            explicitInter: !0,
            fonts: [
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F`,
                url: `../../assets/fonts/5vvr9Vy74if2I6bQbJvbw7SY1pQ.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116`,
                url: `../../assets/fonts/EOr0mi4hNtlgWNn9if640EZzXCo.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+1F00-1FFF`,
                url: `../../assets/fonts/Y9k9QrlZAqio88Klkmbd8VoMQc.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0370-03FF`,
                url: `../../assets/fonts/OYrD2tBIBPvoJXiIHnLoOXnY9M.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF`,
                url: `../../assets/fonts/JeYwfuaPfZHQhEG8U5gtPDZ7WQ.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2070, U+2074-207E, U+2080-208E, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`,
                url: `../../assets/fonts/GrgcKwrN6d3Uz8EwcLHZxwEfC4.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB`,
                url: `../../assets/fonts/b6Y37FthZeALduNqHicBT6FutY.woff2`,
                weight: `400`,
              },
            ],
          },
          ...Pt,
          ...It,
          ...Lt,
          ...Bt,
          ...Vt,
          ...Ht,
          ...Ut,
          ...Wt,
          ...Gt,
          ...Kt,
          ...qt,
          ...L(Ve),
          ...L(me),
          ...L(Le),
        ],
        { supportsExplicitInterCodegen: !0 }
      ),
      ($.loader = {
        load: (e, t) =>
          le(
            [
              () => N(xe, {}, t),
              () => N(R, {}, t),
              () => N(B, {}, t),
              () => N(z, {}, t),
              () => N(V, {}, t),
              () => N(Ce, {}, t),
            ],
            t
          ),
      }),
      (xn = {
        exports: {
          Props: { type: `tsType`, annotations: { framerContractVersion: `1` } },
          default: {
            type: `reactComponent`,
            name: `FramerVPYFgmReB`,
            slots: [],
            annotations: {
              framerResponsiveScreen: `true`,
              framerScrollSections: `{"KTzjDsTY7":{"pattern":":KTzjDsTY7","name":"hero"},"pIshNZZQm":{"pattern":":pIshNZZQm","name":"content"}}`,
              framerCanvasComponentVariantDetails: `{"propertyName":"variant","data":{"default":{"layout":["fixed","auto"]},"GHNuWmpU1":{"layout":["fixed","auto"]},"Hg9WfNObp":{"layout":["fixed","auto"]}}}`,
              framerResolvesOwnDefaults: `true`,
              framerImmutableVariables: `true`,
              framerAutoSizeImages: `true`,
              framerDisplayContentsDiv: `false`,
              framerLayoutTemplateFlowEffect: `true`,
              framerColorSyntax: `true`,
              framerContractVersion: `1`,
              framerAcceptsLayoutTemplate: `true`,
              framerIntrinsicWidth: `1200`,
              framerComponentViewportWidth: `true`,
              framerIntrinsicHeight: `3648`,
            },
          },
          queryParamNames: { type: `variable`, annotations: { framerContractVersion: `1` } },
          __FramerMetadata__: { type: `variable` },
        },
      }));
  }))();
}
Sn();
export { xn as __FramerMetadata__, $ as default, Yt as queryParamNames };
//# sourceMappingURL=f2IRNBUPrWuLdC2lUUVTcIlsfUUU0SlL8naP1XSO_3M.CC6waQ-t.mjs.map
