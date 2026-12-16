import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import { G as t, V as n, b as r } from "./framer.BnJ0CnNq.mjs";
import { i, t as a } from "./nVt2k_li7.CVzNKflf.mjs";
function o(e, t) {
  let n = e?.b9zYSqHs6,
    r = e?.VTR4nI44B;
  return {
    breakpoints: [
      { hash: `1gsrajf`, mediaQuery: `(min-width: 1200px)` },
      { hash: `1true3l`, mediaQuery: `(min-width: 810px) and (max-width: 1199.98px)` },
      { hash: `1c14zv9`, mediaQuery: `(max-width: 809.98px)` },
    ],
    description: `${r === void 0 ? `{{VTR4nI44B}}` : l(r)}`,
    elements: { d26efSt7F: `content`, KYQa9fgtA: `hero` },
    robots: `max-image-preview:large`,
    serializationId: `framer-Wenjb`,
    socialImage: `../../assets/misc/Dnb0lsI9ePXSMd7fZb7IZX5FJQ.png`,
    title: `Voicely for ${n === void 0 ? `{{b9zYSqHs6}}` : l(n)} | AI calling workflows`,
    viewport: `width=device-width`,
  };
}
async function s(e, t) {
  let i = new r(),
    s = {
      from: { alias: `MxGGscM1f`, data: a, type: `Collection` },
      select: [
        { collection: `MxGGscM1f`, name: `b9zYSqHs6`, type: `Identifier` },
        { collection: `MxGGscM1f`, name: `VTR4nI44B`, type: `Identifier` },
      ],
      where: n(e, `MxGGscM1f`),
    },
    c = await i.query(s, t);
  if (c.length === 0) throw Error(`No data matches pathVariables`);
  let l = c[0];
  return o(l, t);
}
async function c(e, t) {
  let n = new r(),
    i = {
      from: { alias: `MxGGscM1f`, data: a, type: `Collection` },
      select: [
        { collection: `MxGGscM1f`, name: `b9zYSqHs6`, type: `Identifier` },
        { collection: `MxGGscM1f`, name: `VTR4nI44B`, type: `Identifier` },
      ],
    };
  for (let t of e) i.select.push({ collection: `MxGGscM1f`, name: t, type: `Identifier` });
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
          fetchMetadata: {
            type: `function`,
            isAsync: !0,
            annotations: { framerContractVersion: `1` },
          },
          default: { type: `function`, annotations: { framerContractVersion: `1` } },
          fetchAllMetadata: {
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
//# sourceMappingURL=MxGGscM1f.DSMBALiW.mjs.map
