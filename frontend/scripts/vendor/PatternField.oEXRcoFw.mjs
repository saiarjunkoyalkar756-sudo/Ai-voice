import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import { L as t, T as n, b as r, c as i, s as a, x as o, z as s } from "./react.t9otAuTX.mjs";
import { E as c, G as l, kt as u, o as d } from "./framer.BnJ0CnNq.mjs";
function f(e, t) {
  let n = e.match(/rgba?\(([^)]+)\)/);
  if (n) {
    let e = n[1].split(`,`).map((e) => parseFloat(e));
    return `rgba(` + e[0] + `,` + e[1] + `,` + e[2] + `,` + t + `)`;
  }
  let r = e.replace(`#`, ``);
  r.length === 3 &&
    (r = r
      .split(``)
      .map((e) => e + e)
      .join(``));
  let i = parseInt(r.slice(0, 6), 16);
  return `rgba(` + ((i >> 16) & 255) + `,` + ((i >> 8) & 255) + `,` + (i & 255) + `,` + t + `)`;
}
function p(e) {
  let { color: t, highlight: n, gap: i, fade: c, speed: l, interactive: d, style: p } = e,
    h = o(null);
  r(() => {
    let e = h.current;
    if (!e) return;
    let r = e.getContext(`2d`);
    if (!r) return;
    let a =
        u.current() === u.canvas ||
        (!!s.matchMedia && s.matchMedia(`(prefers-reduced-motion: reduce)`).matches),
      o = Math.min(s.devicePixelRatio || 1, 2),
      c = Math.max(8, i || 14),
      p = 1,
      m = 1,
      g = 0,
      _ = !1,
      v = -9999,
      y = -9999,
      b = 0,
      x = 0,
      S = 0,
      C = 4,
      w = () => {
        let t = e.getBoundingClientRect();
        ((p = Math.max(1, t.width)),
          (m = Math.max(1, t.height)),
          (e.width = Math.ceil(p * o)),
          (e.height = Math.ceil(m * o)));
      },
      T = (e, t, n, i) => {
        let a = r;
        a.roundRect
          ? (r.beginPath(), a.roundRect(e, t, n, i, 1), r.fill())
          : r.fillRect(e, t, n, i);
      },
      E = () => {
        (r.setTransform(o, 0, 0, o, 0, 0), r.clearRect(0, 0, p, m));
        let e = Math.ceil(p / c),
          i = Math.max(1, Math.ceil(m / c)),
          a = Math.max(4, c * 0.5);
        for (let o = 0; o < e; o++) {
          let e = o * c + c / 2,
            s =
              0.42 +
              0.26 * Math.sin(o * 0.37 + C * 0.9) +
              0.2 * Math.sin(o * 0.11 - C * 0.55 + 1.7) +
              0.1 * Math.sin(o * 1.3 + C * 1.6);
          if (b > 0.01) {
            let t = Math.abs(e - v) / 170;
            t < 1 && (s += (1 - t) * (1 - t) * 0.45 * b);
          }
          s = Math.max(0.06, Math.min(1, s));
          for (let o = 0; o < i; o++) {
            let l = m - (o + 0.5) * c,
              u = (o + 0.5) / i,
              d = u <= s,
              p = d ? 0.16 + (u / s) * 0.42 : 0.07,
              h = t;
            if ((d && u > s - 1.1 / i && ((h = n), (p = 0.95)), b > 0.01)) {
              let t = Math.hypot(e - v, l - y);
              t < 120 && ((p = Math.min(1, p + (1 - t / 120) * 0.45 * b)), d && (h = n));
            }
            ((r.fillStyle = f(h, p)), T(e - 1, l - a / 2, 2, a));
          }
        }
      },
      D = (e) => {
        if (((g = 0), !_)) return;
        let t = S ? Math.min(0.05, (e - S) / 1e3) : 0.016;
        ((S = e),
          (C += t * (l || 0.6)),
          (b += (x - b) * Math.min(1, t * 8)),
          E(),
          (g = requestAnimationFrame(D)));
      };
    (w(), E());
    let O = new ResizeObserver(() => {
      (w(), E());
    });
    if ((O.observe(e), a)) return () => O.disconnect();
    let k = new IntersectionObserver(
      (e) => {
        ((_ = e[0].isIntersecting), _ && !g && ((S = 0), (g = requestAnimationFrame(D))));
      },
      { threshold: 0 }
    );
    k.observe(e);
    let A = (t) => {
      if (!_ || t.pointerType === `touch`) return;
      let n = e.getBoundingClientRect(),
        r = t.clientX - n.left,
        i = t.clientY - n.top;
      r >= 0 && i >= 0 && r <= n.width && i <= n.height ? ((v = r), (y = i), (x = 1)) : (x = 0);
    };
    return (
      d && s.addEventListener(`pointermove`, A, { passive: !0 }),
      () => {
        (O.disconnect(),
          k.disconnect(),
          g && cancelAnimationFrame(g),
          s.removeEventListener(`pointermove`, A));
      }
    );
  }, [t, n, i, l, d]);
  let g = m[c];
  return /*#__PURE__*/ a(`div`, {
    "aria-hidden": `true`,
    style: {
      ...p,
      position: `relative`,
      width: `100%`,
      height: `100%`,
      overflow: `hidden`,
      pointerEvents: `none`,
      WebkitMaskImage: g,
      maskImage: g,
    },
    children: /*#__PURE__*/ a(`canvas`, {
      ref: h,
      style: { display: `block`, width: `100%`, height: `100%` },
    }),
  });
}
var m;
function h() {
  return (h = e(() => {
    (t(),
      i(),
      n(),
      l(),
      (m = {
        left: `linear-gradient(to left, #000 0%, #000 25%, transparent 100%)`,
        right: `linear-gradient(to right, #000 0%, #000 25%, transparent 100%)`,
        top: `linear-gradient(to top, #000 0%, #000 25%, transparent 100%)`,
        bottom: `linear-gradient(to bottom, #000 0%, #000 25%, transparent 100%)`,
      }),
      (p.defaultProps = {
        color: `#2459C9`,
        highlight: `#5AD1FF`,
        gap: 14,
        fade: `left`,
        speed: 0.6,
        interactive: !0,
      }),
      c(p, {
        color: { type: d.Color, title: `Bars`, defaultValue: `#2459C9` },
        highlight: { type: d.Color, title: `Peaks`, defaultValue: `#5AD1FF` },
        gap: {
          type: d.Number,
          title: `Spacing`,
          defaultValue: 14,
          min: 8,
          max: 40,
          step: 1,
          displayStepper: !0,
        },
        fade: {
          type: d.Enum,
          title: `Fade out`,
          options: [`none`, `left`, `right`, `top`, `bottom`],
          optionTitles: [`None`, `To the left`, `To the right`, `To the top`, `To the bottom`],
          defaultValue: `left`,
        },
        speed: { type: d.Number, title: `Speed`, defaultValue: 0.6, min: 0, max: 3, step: 0.1 },
        interactive: { type: d.Boolean, title: `React to pointer`, defaultValue: !0 },
      }));
  }))();
}
export { h as n, p as t };
//# sourceMappingURL=PatternField.oEXRcoFw.mjs.map
