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
      (g = `<svg display="block" role="presentation" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M 18 0 L 1.5 0 C 0.672 0 0 0.672 0 1.5 L 0 15 C 0 15.828 0.672 16.5 1.5 16.5 L 18 16.5 C 18.828 16.5 19.5 15.828 19.5 15 L 19.5 1.5 C 19.5 0.672 18.828 0 18 0 Z" fill-opacity="var(--1m6trwb, 0)" fill="var(--21h8s6, rgb(0, 0, 0))" height="16.5px" id="CcIDqS4bW" transform="translate(2.25 3.75)" width="19.5px"/><path d="M 0 5.25 L 3.75 9 L 12.75 0" fill="transparent" height="9px" id="txP0X4MiU" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(6 7.5)" width="12.75px"/></svg>`),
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
            p = d(`4119102008`, g);
          return /*#__PURE__*/ i(h, {
            ...f,
            className: l(`framer-uMwCf`, r),
            layoutId: a,
            ref: t,
            role: `presentation`,
            style: { "--1m6trwb": u, "--21h8s6": s, "--pgex8v": c, ...n },
            viewBox: `0 0 24 24`,
            children: /*#__PURE__*/ i(`use`, { href: p }),
          });
        }),
        [
          `.framer-uMwCf { -webkit-mask: ${f}; aspect-ratio: 1; display: block; mask: ${f}; width: 24px; }`,
        ],
        `framer-uMwCf`
      )),
      (v.displayName = `Check`),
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
//# sourceMappingURL=rXHCePIVl.1CtjmQXr.mjs.map
