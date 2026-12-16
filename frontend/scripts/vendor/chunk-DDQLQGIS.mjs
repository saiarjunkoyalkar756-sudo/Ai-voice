import { b as g } from "./chunk-TS24LVSZ.mjs";
import { a as n } from "./chunk-QFU6OGL3.mjs";
import { a as c } from "./chunk-2FCXHKEL.mjs";
import { a as R } from "./chunk-SWYZG2NI.mjs";
import { e as l } from "./chunk-WLHSDIGQ.mjs";
var i = l(R());
var d = "t16h59f3",
  p = "ts3kncj",
  f = "t1vycteo",
  u = "tjv5xjt",
  b = "t1fyy6v3",
  m = "t1m48rn5",
  v = "ivaq8i1",
  h = "i1dvpipz",
  k = "tqi8233",
  x = "t1k0aaj0";
var t = l(c());
function L(y) {
  let {
      onChange: a,
      className: w,
      enabled: z = !0,
      readOnly: T,
      value: r,
      tabIndex: C,
      id: O,
      focusOutline: j = !1,
      size: s = "regular",
      monochrome: D = !1,
      "aria-describedby": B,
    } = y,
    q = g(T),
    e = z && !q,
    W = (0, i.useCallback)(
      (o) => {
        if (!e) return;
        let N = o.target;
        a(N.checked);
      },
      [a, e]
    ),
    M = (0, i.useCallback)(
      (o) => {
        e && o.key === "Enter" && (o.repeat || (o.preventDefault(), o.stopPropagation(), a(!r)));
      },
      [e, a, r]
    ),
    E = r === !0 ? b : m,
    I = e ? C : -1;
  return (0, t.jsxs)("div", {
    draggable: !1,
    className: n(w, d, s === "small" && k, s === "tiny" && x, D && u, r && f, !e && E),
    children: [
      (0, t.jsx)("input", {
        id: O,
        type: "checkbox",
        checked: r,
        disabled: !e,
        onChange: W,
        onKeyDown: M,
        tabIndex: I,
        className: n(v, j && h),
        "aria-describedby": B,
      }),
      (0, t.jsx)("div", { className: p }),
    ],
  });
}
export { L as a };
//# sourceMappingURL=https://app.framerstatic.com/chunk-DDQLQGIS.mjs.map
