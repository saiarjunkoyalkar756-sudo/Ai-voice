import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import { T as t, c as n, m as r, s as i } from "./react.t9otAuTX.mjs";
import { w as a } from "./motion.xyzh3XuK.mjs";
import { E as o, G as s, bt as c, k as l, o as u, vt as d } from "./framer.BnJ0CnNq.mjs";
var f, p, m, h, g, _, v;
function y() {
  return (y = e(() => {
    (n(),
      s(),
      t(),
      (f = `var(--framer-icon-mask)`),
      (p = /*#__PURE__*/ r(function (e, t) {
        return /*#__PURE__*/ i(`svg`, { ...e, ref: t, children: e.children });
      })),
      (m = a.create(p)),
      (h = /*#__PURE__*/ r((e, t) => {
        let { animated: n, layoutId: r, children: a, ...o } = e;
        return n
          ? /*#__PURE__*/ i(m, { ...o, layoutId: r, ref: t, children: a })
          : /*#__PURE__*/ i(`svg`, { ...o, ref: t, children: a });
      })),
      (g = `<svg display="block" role="presentation" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M 0 7.5 L 7.5 7.5 L 3.75 0 Z" fill-opacity="var(--1m6trwb, 0)" fill="var(--21h8s6, rgb(0, 0, 0))" height="7.5px" id="CxRJbCFoh" transform="translate(13.5 9.75)" width="7.5px"/><path d="M 3 6.709 C 1.089 5.003 -0.003 2.562 0 0 L 6 0 C 6.003 2.562 4.911 5.003 3 6.709 Z" fill-opacity="var(--1m6trwb, 0)" fill="var(--21h8s6, rgb(0, 0, 0))" height="6.708750000000002px" id="JePWaH7gH" transform="translate(6 5.25)" width="6.0000106536699604px"/><path d="M 10.5 10.5 L 5.25 0 L 0 10.5" fill="transparent" height="10.5px" id="oRSUAVjII" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(11.997 9.75)" width="10.5px"/><path d="M 0 0 L 7.5 0" fill="transparent" height="1px" id="CLafrDtKW" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(13.497 17.25)" width="7.5px"/><path d="M 0 0 L 0 2.25" fill="transparent" height="2.25px" id="xXEeP_chS" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(8.997 3)" width="1px"/><path d="M 0 0 L 12 0" fill="transparent" height="1px" id="Sj2QsMfrV" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(2.997 5.25)" width="12px"/><path d="M 9 0 C 9 4.971 4.971 9 0 9" fill="transparent" height="9px" id="v8b4Cviu_" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(3 5.25)" width="9px"/><path d="M 0 0 C 1.272 3.598 4.674 6.002 8.49 6" fill="transparent" height="6.0000012472308555px" id="MKUde1HrA" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(6.51 8.25)" width="8.490000000000002px"/></svg>`),
      (_ = ({ alpha: e, color: t, height: n, id: r, width: i, width1: a, ...o }) => ({
        ...o,
        ezTt3ayMo: t ?? o.ezTt3ayMo ?? `rgb(0, 0, 0)`,
        lschgej4H: a ?? o.lschgej4H ?? 1.5,
        qxTvv_EBh: e ?? o.qxTvv_EBh,
      })),
      (v = c(
        /* @__PURE__ */ r(function (e, t) {
          let {
              style: n,
              className: r,
              layoutId: a,
              variant: o,
              ezTt3ayMo: s,
              lschgej4H: c,
              qxTvv_EBh: u,
              ...f
            } = _(e),
            p = d(`3526600658`, g);
          return /*#__PURE__*/ i(h, {
            ...f,
            className: l(`framer-A97cn`, r),
            layoutId: a,
            ref: t,
            role: `presentation`,
            style: { "--1m6trwb": u, "--21h8s6": s, "--pgex8v": c, ...n },
            viewBox: `0 0 24 24`,
            children: /*#__PURE__*/ i(`use`, { href: p }),
          });
        }),
        [
          `.framer-A97cn { -webkit-mask: ${f}; aspect-ratio: 1; display: block; mask: ${f}; width: 24px; }`,
        ],
        `framer-A97cn`
      )),
      (v.displayName = `Translate`),
      o(v, {
        ezTt3ayMo: { defaultValue: `rgb(0, 0, 0)`, hidden: !1, title: `Color`, type: u.Color },
        lschgej4H: {
          defaultValue: 1.5,
          displayStepper: !0,
          hidden: !1,
          max: 6,
          min: 0,
          step: 0.5,
          title: `Width`,
          type: u.Number,
        },
        qxTvv_EBh: {
          defaultValue: 0,
          displayStepper: !0,
          hidden: !1,
          max: 1,
          min: 0,
          step: 0.1,
          title: `Alpha`,
          type: u.Number,
        },
      }));
  }))();
}
export { y as n, v as t };
//# sourceMappingURL=m5e39A4lp.Bp-w_H8L.mjs.map
