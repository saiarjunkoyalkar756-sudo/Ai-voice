import { a as e } from "./chunk-6TAHZCGD.mjs";
import { a as l } from "./chunk-QFU6OGL3.mjs";
import { a as t } from "./chunk-2FCXHKEL.mjs";
import { a as y } from "./chunk-SWYZG2NI.mjs";
import { e as o } from "./chunk-WLHSDIGQ.mjs";
var u = o(y());
var c = "shr89u9",
  s = "s17ru26r",
  i = "s1i74306",
  n = "sobdcxs",
  a = "c1e16ne2";
var h = o(t());
function D(r) {
  switch (r) {
    case "horizontal":
      return s;
    case "vertical":
      return i;
    case "both":
      return n;
  }
}
var g = u.default.forwardRef(function (
  {
    className: p,
    children: v,
    direction: b = "vertical",
    showScrollbar: f = !1,
    containOverscroll: d,
    ...w
  },
  m
) {
  return (0, h.jsx)("div", {
    ref: m,
    className: l(c, D(b), !f && e, d && a, p),
    ...w,
    children: v,
  });
});
export { g as a };
//# sourceMappingURL=https://app.framerstatic.com/chunk-WJOUPQKG.mjs.map
