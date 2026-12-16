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
  yt as w,
  z as T,
} from "./framer.BnJ0CnNq.mjs";
import { A as E, M as D, j as O, k } from "./shared-lib.BMiNnFFE.mjs";
function A(e, ...t) {
  let n = {};
  return (t?.forEach((t) => t && Object.assign(n, e[t])), n);
}
var j, M, N, P, F, I, L, R, z, B, V, H;
function U() {
  return (U = e(() => {
    (i(),
      g(),
      p(),
      r(),
      D(),
      (j = [`q9JOBxGNf`, `IaTWypC0w`, `eLmozlqSx`]),
      (M = `framer-t0vi5`),
      (N = {
        eLmozlqSx: `framer-v-12uwzdj`,
        IaTWypC0w: `framer-v-11j27kb`,
        q9JOBxGNf: `framer-v-xsyzv0`,
      }),
      (P = { bounce: 0.2, delay: 0, duration: 0.4, type: `spring` }),
      (F = ({ value: e, children: t }) => {
        let r = a(f),
          i = e ?? r.transition,
          o = n(() => ({ ...r, transition: i }), [JSON.stringify(i)]);
        return /*#__PURE__*/ s(f.Provider, { value: o, children: t });
      }),
      (I = { Default: `q9JOBxGNf`, Night: `eLmozlqSx`, Sky: `IaTWypC0w` }),
      (L = m.create(t)),
      (R = ({ height: e, id: t, label: n, width: r, ...i }) => ({
        ...i,
        LA7ZHmKZZ: n ?? i.LA7ZHmKZZ ?? `The product`,
        variant: I[i.variant] ?? i.variant ?? `q9JOBxGNf`,
      })),
      (z = (e, t) => (e.layoutDependency ? t.join(`-`) + e.layoutDependency : t.join(`-`))),
      (B = /*#__PURE__*/ o(function (e, n) {
        let r = u(null),
          i = n ?? r,
          a = l(),
          { activeLocale: o, contentLocale: f, setLocale: p } = C();
        b();
        let { style: h, className: g, layoutId: v, variant: y, LA7ZHmKZZ: S, ...T } = R(e),
          {
            baseVariant: E,
            classNames: D,
            clearLoadingGesture: O,
            gestureHandlers: I,
            gestureVariant: B,
            isLoading: V,
            setGestureState: H,
            setVariant: U,
            variants: W,
          } = w({
            cycleOrder: j,
            defaultVariant: `q9JOBxGNf`,
            ref: i,
            variant: y,
            variantClassNames: N,
          }),
          G = z(e, W),
          K = x(M, k);
        return /*#__PURE__*/ s(d, {
          id: v ?? a,
          children: /*#__PURE__*/ s(L, {
            animate: W,
            initial: !1,
            children: /*#__PURE__*/ s(F, {
              value: P,
              children: /*#__PURE__*/ c(m.div, {
                ...T,
                ...I,
                className: x(K, `framer-xsyzv0`, g, D),
                "data-border": !0,
                "data-framer-name": `Default`,
                layoutDependency: G,
                layoutId: `q9JOBxGNf`,
                ref: i,
                style: {
                  "--border-bottom-width": `1px`,
                  "--border-color": `var(--token-gX1Ha49sf)`,
                  "--border-left-width": `1px`,
                  "--border-right-width": `1px`,
                  "--border-style": `solid`,
                  "--border-top-width": `1px`,
                  backgroundColor: `var(--token-RYa_TaHAU)`,
                  borderBottomLeftRadius: 999,
                  borderBottomRightRadius: 999,
                  borderTopLeftRadius: 999,
                  borderTopRightRadius: 999,
                  ...h,
                },
                variants: {
                  eLmozlqSx: {
                    "--border-color": `rgba(255, 255, 255, 0.24)`,
                    backgroundColor: `var(--token-NxJ3xSBW4)`,
                  },
                },
                ...A(
                  {
                    eLmozlqSx: { "data-framer-name": `Night` },
                    IaTWypC0w: { "data-framer-name": `Sky` },
                  },
                  E,
                  B
                ),
                children: [
                  /*#__PURE__*/ c(m.div, {
                    className: `framer-1h5r08r`,
                    "data-framer-name": `Wave glyph`,
                    layoutDependency: G,
                    layoutId: `khsXqgHd4`,
                    children: [
                      /*#__PURE__*/ s(m.div, {
                        className: `framer-xdu10g`,
                        "data-framer-name": `Bar`,
                        layoutDependency: G,
                        layoutId: `gceEWZ38K`,
                        style: {
                          backgroundColor: `var(--token-WXB4Z2Pz0)`,
                          borderBottomLeftRadius: 1,
                          borderBottomRightRadius: 1,
                          borderTopLeftRadius: 1,
                          borderTopRightRadius: 1,
                        },
                        variants: { eLmozlqSx: { backgroundColor: `var(--token-gX1Ha49sf)` } },
                      }),
                      /*#__PURE__*/ s(m.div, {
                        className: `framer-19kzdoy`,
                        "data-framer-name": `Bar`,
                        layoutDependency: G,
                        layoutId: `GgoFd8l1s`,
                        style: {
                          backgroundColor: `var(--token-WXB4Z2Pz0)`,
                          borderBottomLeftRadius: 1,
                          borderBottomRightRadius: 1,
                          borderTopLeftRadius: 1,
                          borderTopRightRadius: 1,
                        },
                        variants: { eLmozlqSx: { backgroundColor: `var(--token-gX1Ha49sf)` } },
                      }),
                      /*#__PURE__*/ s(m.div, {
                        className: `framer-1f5of7n`,
                        "data-framer-name": `Bar`,
                        layoutDependency: G,
                        layoutId: `hB0Dl8HBH`,
                        style: {
                          backgroundColor: `var(--token-WXB4Z2Pz0)`,
                          borderBottomLeftRadius: 1,
                          borderBottomRightRadius: 1,
                          borderTopLeftRadius: 1,
                          borderTopRightRadius: 1,
                        },
                        variants: { eLmozlqSx: { backgroundColor: `var(--token-gX1Ha49sf)` } },
                      }),
                      /*#__PURE__*/ s(m.div, {
                        className: `framer-1cym9kl`,
                        "data-framer-name": `Bar`,
                        layoutDependency: G,
                        layoutId: `TxjDipWdY`,
                        style: {
                          backgroundColor: `var(--token-WXB4Z2Pz0)`,
                          borderBottomLeftRadius: 1,
                          borderBottomRightRadius: 1,
                          borderTopLeftRadius: 1,
                          borderTopRightRadius: 1,
                        },
                        variants: { eLmozlqSx: { backgroundColor: `var(--token-gX1Ha49sf)` } },
                      }),
                    ],
                  }),
                  /*#__PURE__*/ s(_, {
                    __fromCanvasComponent: !0,
                    children: /*#__PURE__*/ s(t, {
                      children: /*#__PURE__*/ s(m.p, {
                        className: `framer-styles-preset-1ctymst`,
                        "data-styles-preset": `p2LM6GuTP`,
                        dir: `auto`,
                        style: {
                          "--framer-text-color": `var(--extracted-r6o4lv, var(--token-WXB4Z2Pz0))`,
                        },
                        children: /*#__PURE__*/ s(m.span, {
                          style: {
                            "--framer-text-color": `var(--extracted-1w3ko1f, var(--token-WXB4Z2Pz0))`,
                          },
                          children: `The product`,
                        }),
                      }),
                    }),
                    className: `framer-nsviwy`,
                    "data-framer-name": `Label`,
                    fonts: [`Inter`],
                    layoutDependency: G,
                    layoutId: `UfsZ217lP`,
                    style: {
                      "--extracted-1w3ko1f": `var(--token-WXB4Z2Pz0)`,
                      "--extracted-r6o4lv": `var(--token-WXB4Z2Pz0)`,
                    },
                    text: S,
                    variants: {
                      eLmozlqSx: {
                        "--extracted-1w3ko1f": `var(--token-Qy4deoQF8)`,
                        "--extracted-r6o4lv": `var(--token-Qy4deoQF8)`,
                      },
                    },
                    verticalAlignment: `top`,
                    withExternalLayout: !0,
                    ...A(
                      {
                        eLmozlqSx: {
                          children: /*#__PURE__*/ s(t, {
                            children: /*#__PURE__*/ s(m.p, {
                              className: `framer-styles-preset-1ctymst`,
                              "data-styles-preset": `p2LM6GuTP`,
                              dir: `auto`,
                              style: {
                                "--framer-text-color": `var(--extracted-r6o4lv, var(--token-Qy4deoQF8))`,
                              },
                              children: /*#__PURE__*/ s(m.span, {
                                style: {
                                  "--framer-text-color": `var(--extracted-1w3ko1f, var(--token-Qy4deoQF8))`,
                                },
                                children: `The product`,
                              }),
                            }),
                          }),
                        },
                      },
                      E,
                      B
                    ),
                  }),
                ],
              }),
            }),
          }),
        });
      })),
      (V = [
        `.framer-t0vi5.framer-lc9f3t, .framer-t0vi5 .framer-lc9f3t { display: block; }`,
        `.framer-t0vi5.framer-xsyzv0 { align-content: center; align-items: center; display: flex; flex-direction: row; flex-wrap: nowrap; gap: 8px; height: min-content; justify-content: flex-start; padding: 6px 12px 6px 10px; position: relative; width: min-content; }`,
        `.framer-t0vi5 .framer-1h5r08r { align-content: center; align-items: center; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 2px; height: 12px; justify-content: flex-start; padding: 0px; position: relative; width: min-content; }`,
        `.framer-t0vi5 .framer-xdu10g { flex: none; height: 6px; position: relative; width: 2px; }`,
        `.framer-t0vi5 .framer-19kzdoy { flex: none; height: 12px; position: relative; width: 2px; }`,
        `.framer-t0vi5 .framer-1f5of7n { flex: none; height: 8px; position: relative; width: 2px; }`,
        `.framer-t0vi5 .framer-1cym9kl { flex: none; height: 4px; position: relative; width: 2px; }`,
        `.framer-t0vi5 .framer-nsviwy { flex: none; height: auto; position: relative; white-space: pre; width: auto; }`,
        ...E,
        `.framer-t0vi5[data-border="true"]::after, .framer-t0vi5 [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
      ]),
      (H = y(B, V, `framer-t0vi5`)),
      (H.displayName = `Section Label`),
      (H.defaultProps = { height: 200, width: 200 }),
      h(H, {
        variant: {
          options: [`q9JOBxGNf`, `IaTWypC0w`, `eLmozlqSx`],
          optionTitles: [`Default`, `Sky`, `Night`],
          title: `Variant`,
          type: S.Enum,
        },
        LA7ZHmKZZ: { defaultValue: `The product`, title: `Label`, type: S.String },
        onLA7ZHmKZZChange: { changes: `LA7ZHmKZZ`, type: S.ChangeHandler },
      }),
      v(
        H,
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
          ...T(O),
        ],
        { supportsExplicitInterCodegen: !0 }
      ));
  }))();
}
export { U as n, H as t };
//# sourceMappingURL=FOfkqOZTU.Di0JcqdR.mjs.map
