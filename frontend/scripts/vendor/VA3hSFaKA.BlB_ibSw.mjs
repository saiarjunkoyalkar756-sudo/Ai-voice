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
import { i as d, o as f, t as p, w as m } from "./motion.xyzh3XuK.mjs";
import {
  E as h,
  G as g,
  S as _,
  T as v,
  bt as y,
  ct as b,
  k as x,
  o as S,
  pt as C,
  st as w,
  yt as T,
  z as E,
} from "./framer.BnJ0CnNq.mjs";
import { i as D, n as O, r as k, t as A } from "./B49_iyffw.DWFNbVbM.mjs";
import { i as j, n as M, r as N, t as P } from "./lQFI7o127.A_N21wBq.mjs";
function F(e, ...t) {
  let n = {};
  return (t?.forEach((t) => t && Object.assign(n, e[t])), n);
}
var I, L, R, z, B, V, H, U, W, G, K, q;
function J() {
  return (J = e(() => {
    (i(),
      g(),
      p(),
      r(),
      D(),
      j(),
      (I = [`FLBdHJGMY`, `VVqI9VoMu`]),
      (L = `framer-iYyuh`),
      (R = { FLBdHJGMY: `framer-v-z4ctxw`, VVqI9VoMu: `framer-v-as7vkj` }),
      (z = { bounce: 0, delay: 0, duration: 0.4, type: `spring` }),
      (B = ({ value: e, children: t }) => {
        let r = a(f),
          i = e ?? r.transition,
          o = n(() => ({ ...r, transition: i }), [JSON.stringify(i)]);
        return /*#__PURE__*/ s(f.Provider, { value: o, children: t });
      }),
      (V = { Closed: `VVqI9VoMu`, Open: `FLBdHJGMY` }),
      (H = m.create(t)),
      (U = ({ answer: e, height: t, id: n, question: r, width: i, ...a }) => ({
        ...a,
        BD_dKyJGJ: e ?? a.BD_dKyJGJ ?? `Answer`,
        CZ4n1OArh: r ?? a.CZ4n1OArh ?? `Question`,
        variant: V[a.variant] ?? a.variant ?? `FLBdHJGMY`,
      })),
      (W = (e, t) => (e.layoutDependency ? t.join(`-`) + e.layoutDependency : t.join(`-`))),
      (G = /*#__PURE__*/ o(function (e, n) {
        let r = u(null),
          i = n ?? r,
          a = l(),
          { activeLocale: o, contentLocale: f, setLocale: p } = C();
        b();
        let {
            style: h,
            className: g,
            layoutId: v,
            variant: y,
            CZ4n1OArh: S,
            BD_dKyJGJ: E,
            ...D
          } = U(e),
          {
            baseVariant: O,
            classNames: k,
            clearLoadingGesture: j,
            gestureHandlers: M,
            gestureVariant: N,
            isLoading: V,
            setGestureState: G,
            setVariant: K,
            variants: q,
          } = T({
            cycleOrder: I,
            defaultVariant: `FLBdHJGMY`,
            ref: i,
            variant: y,
            variantClassNames: R,
          }),
          J = W(e, q),
          Y = x(L, A, P),
          { activeVariantCallback: X, delay: Z } = w(O),
          Q = X(async (...e) => {
            K(`VVqI9VoMu`);
          }),
          $ = X(async (...e) => {
            K(`FLBdHJGMY`);
          });
        return /*#__PURE__*/ s(d, {
          id: v ?? a,
          children: /*#__PURE__*/ s(H, {
            animate: q,
            initial: !1,
            children: /*#__PURE__*/ s(B, {
              value: z,
              children: /*#__PURE__*/ c(m.div, {
                ...D,
                ...M,
                className: x(Y, `framer-z4ctxw`, g, k),
                "data-border": !0,
                "data-framer-name": `Open`,
                layoutDependency: J,
                layoutId: `FLBdHJGMY`,
                ref: i,
                style: {
                  "--border-bottom-width": `1px`,
                  "--border-color": `var(--token-gNjtbOsaV)`,
                  "--border-left-width": `1px`,
                  "--border-right-width": `1px`,
                  "--border-style": `solid`,
                  "--border-top-width": `1px`,
                  backgroundColor: `var(--token-E8pxPDkRO)`,
                  borderBottomLeftRadius: 20,
                  borderBottomRightRadius: 20,
                  borderTopLeftRadius: 20,
                  borderTopRightRadius: 20,
                  boxShadow: `0px 1px 2px 0px rgba(10, 37, 64, 0.04)`,
                  ...h,
                },
                variants: {
                  VVqI9VoMu: { "--border-color": `var(--token-oFyYUkmP_)`, boxShadow: `none` },
                },
                ...F({ VVqI9VoMu: { "data-framer-name": `Closed` } }, O, N),
                children: [
                  /*#__PURE__*/ c(m.div, {
                    className: `framer-1hnlcqs`,
                    "data-framer-name": `Question row`,
                    "data-highlight": !0,
                    layoutDependency: J,
                    layoutId: `ffWZr89uX`,
                    onTap: Q,
                    ...F({ VVqI9VoMu: { onTap: $ } }, O, N),
                    children: [
                      /*#__PURE__*/ s(_, {
                        __fromCanvasComponent: !0,
                        children: /*#__PURE__*/ s(t, {
                          children: /*#__PURE__*/ s(m.h4, {
                            className: `framer-styles-preset-1em9ujv`,
                            "data-styles-preset": `B49_iyffw`,
                            dir: `auto`,
                            style: {
                              "--framer-text-color": `var(--extracted-1eung3n, var(--token-V4eNXiMEq))`,
                            },
                            children: /*#__PURE__*/ s(m.span, {
                              style: {
                                "--framer-text-color": `var(--extracted-1wi65aa, var(--token-V4eNXiMEq))`,
                              },
                              children: `Question`,
                            }),
                          }),
                        }),
                        className: `framer-9m4jt7`,
                        "data-framer-name": `Question`,
                        fonts: [`Inter`],
                        layoutDependency: J,
                        layoutId: `FadIjBagF`,
                        style: {
                          "--extracted-1eung3n": `var(--token-V4eNXiMEq)`,
                          "--extracted-1wi65aa": `var(--token-V4eNXiMEq)`,
                        },
                        text: S,
                        verticalAlignment: `top`,
                        withExternalLayout: !0,
                      }),
                      /*#__PURE__*/ c(m.div, {
                        className: `framer-1acjjs8`,
                        "data-border": !0,
                        "data-framer-name": `Toggle`,
                        layoutDependency: J,
                        layoutId: `EFCcwI5Ux`,
                        style: {
                          "--border-bottom-width": `1px`,
                          "--border-color": `var(--token-Za6u6ZLT8)`,
                          "--border-left-width": `1px`,
                          "--border-right-width": `1px`,
                          "--border-style": `solid`,
                          "--border-top-width": `1px`,
                          backgroundColor: `var(--token-Za6u6ZLT8)`,
                          borderBottomLeftRadius: 999,
                          borderBottomRightRadius: 999,
                          borderTopLeftRadius: 999,
                          borderTopRightRadius: 999,
                        },
                        variants: {
                          VVqI9VoMu: {
                            "--border-color": `var(--token-oFyYUkmP_)`,
                            backgroundColor: `var(--token-iTyUB1C1_)`,
                          },
                        },
                        children: [
                          /*#__PURE__*/ s(m.div, {
                            className: `framer-1u9c1ng`,
                            "data-framer-name": `Bar`,
                            layoutDependency: J,
                            layoutId: `vB_oVna1s`,
                            style: {
                              backgroundColor: `var(--token-E8pxPDkRO)`,
                              borderBottomLeftRadius: 2,
                              borderBottomRightRadius: 2,
                              borderTopLeftRadius: 2,
                              borderTopRightRadius: 2,
                            },
                            variants: { VVqI9VoMu: { backgroundColor: `var(--token-V4eNXiMEq)` } },
                          }),
                          /*#__PURE__*/ s(m.div, {
                            className: `framer-16i6utc`,
                            "data-framer-name": `Bar`,
                            layoutDependency: J,
                            layoutId: `YBVWYYBIU`,
                            style: {
                              backgroundColor: `var(--token-E8pxPDkRO)`,
                              borderBottomLeftRadius: 2,
                              borderBottomRightRadius: 2,
                              borderTopLeftRadius: 2,
                              borderTopRightRadius: 2,
                              rotate: 0,
                            },
                            variants: {
                              VVqI9VoMu: { backgroundColor: `var(--token-V4eNXiMEq)`, rotate: 90 },
                            },
                          }),
                        ],
                      }),
                    ],
                  }),
                  /*#__PURE__*/ s(m.div, {
                    className: `framer-zbhthu`,
                    "data-framer-name": `Answer`,
                    layoutDependency: J,
                    layoutId: `xgbU7zkXK`,
                    style: { opacity: 1 },
                    variants: { VVqI9VoMu: { opacity: 0 } },
                    children: /*#__PURE__*/ s(_, {
                      __fromCanvasComponent: !0,
                      children: /*#__PURE__*/ s(t, {
                        children: /*#__PURE__*/ s(m.p, {
                          className: `framer-styles-preset-1nmgspq`,
                          "data-styles-preset": `lQFI7o127`,
                          dir: `auto`,
                          style: {
                            "--framer-text-color": `var(--extracted-r6o4lv, var(--token-QPELn7qoo))`,
                          },
                          children: /*#__PURE__*/ s(m.span, {
                            style: {
                              "--framer-text-color": `var(--extracted-1w3ko1f, var(--token-QPELn7qoo))`,
                            },
                            children: `Answer`,
                          }),
                        }),
                      }),
                      className: `framer-15rojoe`,
                      "data-framer-name": `Answer`,
                      fonts: [`Inter`],
                      layoutDependency: J,
                      layoutId: `nQZqfDPZV`,
                      style: {
                        "--extracted-1w3ko1f": `var(--token-QPELn7qoo)`,
                        "--extracted-r6o4lv": `var(--token-QPELn7qoo)`,
                        opacity: 1,
                      },
                      text: E,
                      variants: { VVqI9VoMu: { opacity: 0 } },
                      verticalAlignment: `top`,
                      withExternalLayout: !0,
                    }),
                  }),
                ],
              }),
            }),
          }),
        });
      })),
      (K = [
        `.framer-iYyuh.framer-11j8qd7, .framer-iYyuh .framer-11j8qd7 { display: block; }`,
        `.framer-iYyuh.framer-z4ctxw { align-content: flex-start; align-items: flex-start; display: flex; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 0px 28px 0px 28px; position: relative; width: 640px; will-change: var(--framer-will-change-override, transform); }`,
        `.framer-iYyuh .framer-1hnlcqs { align-content: center; align-items: center; cursor: pointer; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 16px; height: min-content; justify-content: flex-start; padding: 22px 0px 22px 0px; position: relative; width: 100%; }`,
        `.framer-iYyuh .framer-9m4jt7 { --framer-text-wrap-override: balance; -webkit-user-select: none; flex: 1 0 0px; height: auto; position: relative; user-select: none; width: 1px; }`,
        `.framer-iYyuh .framer-1acjjs8 { flex: none; height: 28px; position: relative; width: 28px; }`,
        `.framer-iYyuh .framer-1u9c1ng, .framer-iYyuh .framer-16i6utc { flex: none; height: 2px; left: 8px; position: absolute; top: 13px; width: 12px; }`,
        `.framer-iYyuh .framer-zbhthu { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 0px 56px 26px 0px; position: relative; width: 100%; }`,
        `.framer-iYyuh .framer-15rojoe { --framer-text-wrap-override: pretty; -webkit-user-select: none; flex: none; height: auto; position: relative; user-select: none; width: 100%; }`,
        `.framer-iYyuh.framer-v-as7vkj .framer-zbhthu { height: 0px; padding: 0px 56px 0px 0px; }`,
        ...O,
        ...M,
        `.framer-iYyuh[data-border="true"]::after, .framer-iYyuh [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
      ]),
      (q = y(G, K, `framer-iYyuh`)),
      (q.displayName = `FAQ Item`),
      (q.defaultProps = { height: 200, width: 200 }),
      h(q, {
        variant: {
          options: [`FLBdHJGMY`, `VVqI9VoMu`],
          optionTitles: [`Open`, `Closed`],
          title: `Variant`,
          type: S.Enum,
        },
        CZ4n1OArh: { defaultValue: `Question`, title: `Question`, type: S.String },
        onCZ4n1OArhChange: { changes: `CZ4n1OArh`, type: S.ChangeHandler },
        BD_dKyJGJ: { defaultValue: `Answer`, displayTextArea: !0, title: `Answer`, type: S.String },
        onBD_dKyJGJChange: { changes: `BD_dKyJGJ`, type: S.ChangeHandler },
      }),
      v(
        q,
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
          ...E(k),
          ...E(N),
        ],
        { supportsExplicitInterCodegen: !0 }
      ));
  }))();
}
export { J as n, q as t };
//# sourceMappingURL=VA3hSFaKA.BlB_ibSw.mjs.map
