import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  L as t,
  T as n,
  b as r,
  c as i,
  l as a,
  s as o,
  u as s,
  v as c,
  x as l,
  z as u,
} from "./react.t9otAuTX.mjs";
import { E as d, G as f, kt as p, o as m } from "./framer.BnJ0CnNq.mjs";
function h(e) {
  let { icon: t, name: n, color: i, tint: d, edge: f, radius: m, style: h } = e,
    v = p.current() === p.canvas,
    y = l(null),
    [b, x] = c(!1);
  r(() => {
    let e = y.current;
    if (!e || v) return;
    let t = e.closest(`a`) || e.parentElement;
    if (!t) return;
    let n = () => x(!0),
      r = () => x(!1);
    return (
      t.addEventListener(`mouseenter`, n),
      t.addEventListener(`mouseleave`, r),
      () => {
        (t.removeEventListener(`mouseenter`, n), t.removeEventListener(`mouseleave`, r));
      }
    );
  }, []);
  let S = t;
  if (!S || S === `Auto`) {
    S = `Sound`;
    for (let [e, t] of g)
      if (e.test(String(n || ``))) {
        S = t;
        break;
      }
  }
  let C = u !== void 0 && u.matchMedia && u.matchMedia(`(prefers-reduced-motion: reduce)`).matches,
    w = b ? 0.9 : 2.6,
    T = (e, t = 0, n = `center`) =>
      v || C
        ? { transformOrigin: n, transformBox: `fill-box` }
        : {
            transformOrigin: n,
            transformBox: `fill-box`,
            animation: e + ` ` + w + `s ease-in-out ` + t * w + `s infinite`,
          },
    E = {
      stroke: i,
      strokeWidth: 1.6,
      strokeLinecap: `round`,
      strokeLinejoin: `round`,
      fill: `none`,
    },
    D = null;
  return (
    (D =
      S === `Sales`
        ? /*#__PURE__*/ s(a, {
            children: [
              /*#__PURE__*/ o(`rect`, {
                x: `5`,
                y: `14`,
                width: `4.5`,
                height: `9`,
                rx: `1.5`,
                fill: i,
                opacity: `.45`,
                style: T(`tg-grow`, 0, `bottom`),
              }),
              /*#__PURE__*/ o(`rect`, {
                x: `11.75`,
                y: `9.5`,
                width: `4.5`,
                height: `13.5`,
                rx: `1.5`,
                fill: i,
                opacity: `.7`,
                style: T(`tg-grow`, 0.15, `bottom`),
              }),
              /*#__PURE__*/ o(`rect`, {
                x: `18.5`,
                y: `5`,
                width: `4.5`,
                height: `18`,
                rx: `1.5`,
                fill: i,
                style: T(`tg-grow`, 0.3, `bottom`),
              }),
            ],
          })
        : S === `Recruiting`
          ? /*#__PURE__*/ s(a, {
              children: [
                /*#__PURE__*/ o(`circle`, { cx: `11`, cy: `9.5`, r: `4`, ...E }),
                /*#__PURE__*/ o(`path`, { d: `M4 23c0-4 3.1-6.3 7-6.3s7 2.3 7 6.3`, ...E }),
                /*#__PURE__*/ s(`g`, {
                  style: T(`tg-pop`),
                  children: [
                    /*#__PURE__*/ o(`circle`, { cx: `21`, cy: `8`, r: `4.6`, fill: i }),
                    /*#__PURE__*/ o(`path`, {
                      d: `M18.9 8.1l1.5 1.5 2.8-3`,
                      stroke: `#FFFFFF`,
                      strokeWidth: `1.5`,
                      strokeLinecap: `round`,
                      strokeLinejoin: `round`,
                      fill: `none`,
                    }),
                  ],
                }),
              ],
            })
          : S === `Founders`
            ? /*#__PURE__*/ s(a, {
                children: [
                  /*#__PURE__*/ o(`circle`, {
                    cx: `14`,
                    cy: `14`,
                    r: `11`,
                    ...E,
                    style: T(`tg-ring`),
                  }),
                  /*#__PURE__*/ o(`circle`, { cx: `14`, cy: `14`, r: `7`, ...E, opacity: `.55` }),
                  /*#__PURE__*/ o(`circle`, { cx: `14`, cy: `14`, r: `3`, fill: i }),
                ],
              })
            : S === `Customer success`
              ? /*#__PURE__*/ o(`path`, {
                  d: `M14 23s-8.5-5-8.5-11.2A4.6 4.6 0 0114 9a4.6 4.6 0 018.5 2.8C22.5 18 14 23 14 23z`,
                  ...E,
                  fill: i,
                  fillOpacity: `.18`,
                  style: T(`tg-beat`),
                })
              : S === `Managers`
                ? /*#__PURE__*/ s(a, {
                    children: [
                      /*#__PURE__*/ o(`path`, {
                        d: `M8 10l12 8`,
                        ...E,
                        opacity: `.4`,
                        strokeDasharray: `2 3`,
                      }),
                      /*#__PURE__*/ o(`circle`, { cx: `8`, cy: `10`, r: `4`, ...E }),
                      /*#__PURE__*/ o(`circle`, { cx: `20`, cy: `18`, r: `4`, ...E }),
                      /*#__PURE__*/ o(`circle`, {
                        cx: `8`,
                        cy: `10`,
                        r: `1.8`,
                        fill: i,
                        style: T(`tg-move`),
                      }),
                    ],
                  })
                : S === `Product`
                  ? /*#__PURE__*/ s(a, {
                      children: [
                        /*#__PURE__*/ o(`path`, {
                          d: `M10 8l-6 6 6 6`,
                          ...E,
                          style: T(`tg-nudge`),
                        }),
                        /*#__PURE__*/ o(`path`, { d: `M18 8l6 6-6 6`, ...E }),
                        /*#__PURE__*/ o(`path`, {
                          d: `M15.6 7l-3.2 14`,
                          ...E,
                          style: T(`tg-blink`),
                        }),
                      ],
                    })
                  : /*#__PURE__*/ o(a, {
                      children: [9, 16, 22, 13, 7].map((e, t) =>
                        /*#__PURE__*/ o(
                          `rect`,
                          {
                            x: 3.5 + t * 4.6,
                            y: 14 - e / 2,
                            width: `2.6`,
                            height: e,
                            rx: `1.3`,
                            fill: i,
                            style: T(`tg-grow`, t * 0.12),
                          },
                          t
                        )
                      ),
                    })),
    /*#__PURE__*/ s(`div`, {
      ref: y,
      style: {
        ...h,
        width: `100%`,
        height: `100%`,
        borderRadius: m,
        background: d,
        border: `1px solid ` + f,
        display: `grid`,
        placeItems: `center`,
        boxSizing: `border-box`,
        transform: b ? `scale(1.06)` : `none`,
        transition: `transform .45s cubic-bezier(.22,1,.36,1)`,
      },
      children: [
        /*#__PURE__*/ o(`style`, { children: _ }),
        /*#__PURE__*/ o(`svg`, {
          width: `50%`,
          height: `50%`,
          viewBox: `0 0 28 28`,
          fill: `none`,
          style: { overflow: `visible` },
          "aria-hidden": `true`,
          children: D,
        }),
      ],
    })
  );
}
var g, _;
function v() {
  return (v = e(() => {
    (t(),
      i(),
      n(),
      f(),
      (g = [
        [/sale|revenue|deal/i, `Sales`],
        [/recruit|hiring|talent|people/i, `Recruiting`],
        [/founder|exec|leader/i, `Founders`],
        [/success|support|customer/i, `Customer success`],
        [/manager|lead/i, `Managers`],
        [/product|engineer|design|research/i, `Product`],
      ]),
      (_ = `@keyframes tg-grow{0%,100%{transform:scaleY(.45)}50%{transform:scaleY(1)}}@keyframes tg-pop{0%,55%,100%{transform:scale(1)}28%{transform:scale(1.28)}}@keyframes tg-ring{0%{transform:scale(.55);opacity:.9}100%{transform:scale(1.15);opacity:0}}@keyframes tg-beat{0%,40%,100%{transform:scale(1)}20%{transform:scale(1.14)}}@keyframes tg-move{0%,10%{transform:translate(0,0)}45%,55%{transform:translate(12px,8px)}90%,100%{transform:translate(0,0)}}@keyframes tg-blink{0%,45%{opacity:1}55%,100%{opacity:.15}}@keyframes tg-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(-1.5px)}}`),
      (h.defaultProps = {
        icon: `Auto`,
        name: ``,
        color: `#2459C9`,
        tint: `#EAF4FF`,
        edge: `rgba(125,184,255,0.45)`,
        radius: 16,
      }),
      d(h, {
        icon: {
          type: m.Enum,
          title: `Icon`,
          options: [
            `Auto`,
            `Sales`,
            `Recruiting`,
            `Founders`,
            `Customer success`,
            `Managers`,
            `Product`,
            `Sound`,
          ],
        },
        name: {
          type: m.String,
          title: `Name`,
          description: `With Icon on Auto, the icon is picked from this name.`,
        },
        color: { type: m.Color, title: `Color` },
        tint: { type: m.Color, title: `Tile` },
        edge: { type: m.Color, title: `Edge` },
        radius: { type: m.Number, title: `Radius`, min: 0, max: 40 },
      }));
  }))();
}
export { v as n, h as t };
//# sourceMappingURL=TeamGlyph.D8Jx41GR.mjs.map
