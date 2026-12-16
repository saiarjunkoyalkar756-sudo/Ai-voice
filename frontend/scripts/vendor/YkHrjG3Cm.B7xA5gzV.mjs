import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import { G as t, V as n, b as r } from "./framer.BnJ0CnNq.mjs";
import { i, t as a } from "./aRGKAXcja.hY4mBE42.mjs";
function o(e, t) {
  let n = e?.ietEqlSKr,
    r = e?.Jff99EaIN;
  return {
    breakpoints: [
      { hash: `1ejrcej`, mediaQuery: `(min-width: 1200px)` },
      { hash: `11ex39s`, mediaQuery: `(min-width: 810px) and (max-width: 1199.98px)` },
      { hash: `oed9zh`, mediaQuery: `(max-width: 809.98px)` },
    ],
    description: `${r === void 0 ? `{{Jff99EaIN}}` : l(r)}`,
    elements: { A3BHjyfGd: `hero`, nZUrjGcty: `content` },
    robots: `max-image-preview:large`,
    serializationId: `framer-1fYxv`,
    socialImage: `../../assets/misc/Dnb0lsI9ePXSMd7fZb7IZX5FJQ.png`,
    title: `${n === void 0 ? `{{ietEqlSKr}}` : l(n)}`,
    viewport: `width=device-width`,
  };
}
async function s(e, t) {
  let i = new r(),
    s = {
      from: { alias: `YkHrjG3Cm`, data: a, type: `Collection` },
      select: [
        { collection: `YkHrjG3Cm`, name: `ietEqlSKr`, type: `Identifier` },
        { collection: `YkHrjG3Cm`, name: `Jff99EaIN`, type: `Identifier` },
      ],
      where: n(e, `YkHrjG3Cm`),
    },
    c = await i.query(s, t);
  if (c.length === 0) throw Error(`No data matches pathVariables`);
  let l = c[0];
  return o(l, t);
}
async function c(e, t) {
  let n = new r(),
    i = {
      from: { alias: `YkHrjG3Cm`, data: a, type: `Collection` },
      select: [
        { collection: `YkHrjG3Cm`, name: `ietEqlSKr`, type: `Identifier` },
        { collection: `YkHrjG3Cm`, name: `Jff99EaIN`, type: `Identifier` },
      ],
    };
  for (let t of e) i.select.push({ collection: `YkHrjG3Cm`, name: t, type: `Identifier` });
  return (await n.query(i, t)).map((n) => ({
    metadata: o(n, t),
    pathVariables: Object.fromEntries(e.map((e) => [e, n[e]])),
  }));
}
var l, u, d;
function f() {
  return (f = e(() => {
    (t(),
      i(),
      (l = (e) => (typeof e == `string` ? e : String(e))),
      (u = 1),
      (d = {
        exports: {
          metadataVersion: { type: `variable`, annotations: { framerContractVersion: `1` } },
          default: { type: `function`, annotations: { framerContractVersion: `1` } },
          fetchAllMetadata: {
            type: `function`,
            isAsync: !0,
            annotations: { framerContractVersion: `1` },
          },
          fetchMetadata: {
            type: `function`,
            isAsync: !0,
            annotations: { framerContractVersion: `1` },
          },
          __FramerMetadata__: { type: `variable` },
        },
      }));
  }))();
}
export { o as a, f as i, c as n, u as o, s as r, d as t };
//# sourceMappingURL=YkHrjG3Cm.B7xA5gzV.mjs.map
