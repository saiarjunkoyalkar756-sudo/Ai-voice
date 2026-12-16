import { D as v } from "./chunk-Y7MPCX2M.mjs";
import { H as m } from "./chunk-JVAB556L.mjs";
import { be as f } from "./chunk-FN6WTCSS.mjs";
import { A as a, Fh as g } from "./chunk-5MRYMCD7.mjs";
import { _j as d, li as C, vb as k, zp as y } from "./chunk-URVEOWDR.mjs";
import { b as T } from "./chunk-4JY5UMT2.mjs";
function M(t, o, r, e, s) {
  if (!e) return;
  if (e === d) return e;
  let n = t.get(s);
  return k(n)
    ? v(t, n, e)
      ? e
      : d
    : !r || f(t, o, r, s, e) !== void 0
      ? e
      : f(t, o, r, s, d) !== void 0
        ? d
        : e;
}
function L(t) {
  let o = {};
  for (let r of m.getTokenNodes(t)) {
    o[a] || (o[a] = {});
    let e = o[a];
    (T(e, "Tokens entry must exist"), (e[r.id] = r));
  }
  return o;
}
function I(t) {
  let o = {};
  for (let r of m.getAllTokenNodes(t)) o[r.id] = r;
  return o;
}
function E(t, o, r) {
  let e = t.cloneWithIds(),
    s = Object.values(I(o));
  for (let n of e.walk()) n.assign(g(n, s, r));
  return e;
}
function h(t, o, r) {
  if (!o) return;
  let e = Object.values(I(t)),
    s = {};
  for (let n of e) {
    let i = n.colorForMode(r);
    if (!i) return;
    s[n.id] = i;
  }
  for (let [n, i] of o) {
    let l = new y();
    for (let [p, u] of i) {
      let c = C(u, s);
      c ? l.set(p, c) : l.set(p, u);
    }
    o.set(n, l);
  }
}
export { L as a, I as b, E as c, h as d, M as e };
//# sourceMappingURL=https://app.framerstatic.com/chunk-VW26J4UF.mjs.map
