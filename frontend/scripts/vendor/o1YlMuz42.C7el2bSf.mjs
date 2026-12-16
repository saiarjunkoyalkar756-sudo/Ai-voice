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
      (g = `<svg display="block" role="presentation" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M 15.75 0 L 0.75 0 C 0.336 0 0 0.336 0 0.75 L 0 11.25 C 0 11.664 0.336 12 0.75 12 L 15.75 12 C 16.164 12 16.5 11.664 16.5 11.25 L 16.5 0.75 C 16.5 0.336 16.164 0 15.75 0 Z M 8.25 6.75 C 7.214 6.75 6.375 5.911 6.375 4.875 C 6.375 3.839 7.214 3 8.25 3 C 9.286 3 10.125 3.839 10.125 4.875 C 10.125 5.911 9.286 6.75 8.25 6.75 Z" fill-opacity="var(--1m6trwb, 0)" fill="var(--21h8s6, rgb(0, 0, 0))" height="12px" id="TfH67sxl4" transform="translate(3.75 8.25)" width="16.5px"/><path d="M 0.75 12 C 0.336 12 0 11.664 0 11.25 L 0 0.75 C 0 0.336 0.336 0 0.75 0 L 15.75 0 C 16.164 0 16.5 0.336 16.5 0.75 L 16.5 11.25 C 16.5 11.664 16.164 12 15.75 12 Z" fill="transparent" height="12px" id="u_qL5Ipuy" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(3.75 8.25)" width="16.5px"/><path d="M 0 6.75 L 0 3.75 C 0 1.679 1.679 0 3.75 0 C 5.821 0 7.5 1.679 7.5 3.75 L 7.5 6.75" fill="transparent" height="6.75px" id="R9U5kcF0Z" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(8.25 1.5)" width="7.5px"/><path d="M 0 1.875 C 0 0.839 0.839 0 1.875 0 C 2.911 0 3.75 0.839 3.75 1.875 C 3.75 2.911 2.911 3.75 1.875 3.75 C 0.839 3.75 0 2.911 0 1.875 Z" fill="transparent" height="3.75px" id="DxIjrjDB6" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(10.125 11.25)" width="3.75px"/><path d="M 0 0 L 0 2.25" fill="transparent" height="2.25px" id="PsR8qKhm1" stroke-dasharray="" stroke-linecap="round" stroke-linejoin="round" stroke-width="var(--pgex8v, 1.5)" stroke="var(--21h8s6, rgb(0, 0, 0))" transform="translate(12 15)" width="1px"/></svg>`),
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
            p = d(`2566832247`, g);
          return /*#__PURE__*/ i(h, {
            ...f,
            className: l(`framer-tVXS1`, r),
            layoutId: a,
            ref: t,
            role: `presentation`,
            style: { "--1m6trwb": u, "--21h8s6": s, "--pgex8v": c, ...n },
            viewBox: `0 0 24 24`,
            children: /*#__PURE__*/ i(`use`, { href: p }),
          });
        }),
        [
          `.framer-tVXS1 { -webkit-mask: ${f}; aspect-ratio: 1; display: block; mask: ${f}; width: 24px; }`,
        ],
        `framer-tVXS1`
      )),
      (v.displayName = `Lock Key`),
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
//# sourceMappingURL=o1YlMuz42.C7el2bSf.mjs.map
