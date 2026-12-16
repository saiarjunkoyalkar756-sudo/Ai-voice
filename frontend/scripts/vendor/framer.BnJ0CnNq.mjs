import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  C as t,
  D as n,
  E as r,
  F as i,
  I as a,
  L as o,
  M as s,
  N as c,
  O as l,
  P as u,
  R as d,
  S as f,
  T as p,
  a as m,
  b as h,
  c as g,
  d as _,
  f as v,
  g as y,
  h as b,
  i as x,
  j as S,
  k as C,
  l as w,
  m as T,
  o as E,
  p as D,
  s as O,
  u as k,
  v as A,
  w as j,
  x as M,
  y as N,
  z as P,
} from "./react.t9otAuTX.mjs";
import {
  $ as F,
  A as I,
  B as ee,
  C as te,
  D as ne,
  E as re,
  F as ie,
  G as ae,
  H as oe,
  I as se,
  J as ce,
  K as le,
  L as ue,
  M as de,
  N as fe,
  O as pe,
  P as me,
  Q as L,
  R as he,
  S as ge,
  T as _e,
  U as ve,
  V as R,
  W as ye,
  X as be,
  Y as xe,
  Z as Se,
  _ as Ce,
  a as we,
  b as Te,
  c as Ee,
  d as De,
  f as Oe,
  g as ke,
  h as Ae,
  i as je,
  j as Me,
  k as Ne,
  l as Pe,
  m as Fe,
  n as Ie,
  o as Le,
  p as Re,
  q as ze,
  r as Be,
  s as Ve,
  u as He,
  v as Ue,
  w as We,
  x as Ge,
  y as Ke,
  z as qe,
} from "./motion.xyzh3XuK.mjs";
function Je(e) {
  return `data:image/svg+xml,${e.replaceAll(`#`, `%23`).replaceAll(`'`, `%27`).replaceAll(`"`, `%22`)}`;
}
function Ye(e) {
  return typeof e == `function`;
}
function Xe(e) {
  return typeof e == `boolean`;
}
function z(e) {
  return typeof e == `string`;
}
function B(e) {
  return Number.isFinite(e);
}
function Ze(e) {
  return Array.isArray(e);
}
function V(e) {
  return typeof e == `object` && !!e && !Ze(e);
}
function Qe(e) {
  for (let t in e) return !1;
  return !0;
}
function $e(e) {
  return e === void 0;
}
function et(e) {
  return e === null;
}
function tt(e) {
  return e == null;
}
function nt(e) {
  return e instanceof Date && !Number.isNaN(e.getTime());
}
function rt(e) {
  return V(e) && Ye(e.return);
}
function it(e) {
  return V(e) && Ye(e.then);
}
function at(e) {
  return e instanceof Promise;
}
function ot(e) {
  return `url('${Je(e)}')`;
}
function st(e, t) {
  let n = t instanceof Error ? (t.stack ?? t.message) : t;
  return `${e ? `${e}\n` : ``}In case the issue persists, report this to the Framer team via https://www.framer.com/contact/${n ? `:\n${n}` : `.`}`;
}
function H(e, t) {
  if (e) return;
  if (typeof t == `function`)
    try {
      t = t();
    } catch {
      t = `(assert message threw)`;
    }
  typeof t == `string` && t.length > 2048 && (t = t.slice(0, 2048) + `…`);
  let n = Error(t ? `Assertion Error: ` + t : `Assertion Error`);
  if (n.stack)
    try {
      let e = n.stack.split(`
`);
      e[1]?.includes(`assert`)
        ? (e.splice(1, 1),
          (n.stack = e.join(`
`)))
        : e[0]?.includes(`assert`) &&
          (e.splice(0, 1),
          (n.stack = e.join(`
`)));
    } catch {}
  throw n;
}
function U(e, t) {
  throw t instanceof Error
    ? t
    : Error(
        t === void 0
          ? e
            ? `Unexpected value: ${e}`
            : `Application entered invalid state`
          : String(t)
      );
}
//! Credit to Astro | MIT License
function ct(e, t) {
  if (!e) return;
  if (document.ariaNotify) {
    document.ariaNotify(e, { priority: t });
    return;
  }
  let n = It[t];
  n?.isConnected ||
    ((n = document.createElement(`div`)),
    n.setAttribute(`aria-live`, t === `high` ? `assertive` : `polite`),
    n.setAttribute(`aria-atomic`, `true`),
    Object.assign(n.style, { position: `absolute`, transform: `scale(0)` }),
    document.body.append(n),
    (It[t] = n));
  let r = n;
  ((r.textContent = ``),
    setTimeout(() => {
      let t = Lt.get(r) === e ? `${e}\u00a0` : e;
      ((r.textContent = t), Lt.set(r, t));
    }, 60));
}
function lt() {
  return Ft.location.origin === `https://screenshot.framer.invalid`;
}
function ut(e, t, n = zt) {
  if (e && !n.has(e) && typeof document < `u`) {
    if ((n.add(e), !t)) {
      if (!Bt) {
        let e = document.createElement(`style`);
        if (
          (e.setAttribute(`type`, `text/css`),
          e.setAttribute(`data-framer-css`, `true`),
          !document.head)
        ) {
          console.warn(`not injecting CSS: the document is missing a <head> element`);
          return;
        }
        if ((document.head.appendChild(e), e.sheet)) Bt = e.sheet;
        else {
          console.warn(`not injecting CSS: injected <style> element does not have a sheet`, e);
          return;
        }
      }
      t = Bt;
    }
    try {
      t.insertRule(e, t.cssRules.length);
    } catch {}
  }
}
function dt(e) {
  return /^\p{White_Space}*$/u.test(e);
}
function ft(e) {
  let t = /* @__PURE__ */ new Set();
  for (let n of e.elements)
    pt(n) && !n.disabled && n.name && (n.name.startsWith(`__framer`) || t.add(n.name));
  return Array.from(t);
}
function pt(e) {
  return (
    e instanceof HTMLSelectElement ||
    e instanceof HTMLTextAreaElement ||
    (e instanceof HTMLInputElement &&
      ![`file`, `submit`, `reset`, `button`, `image`].includes(e.type))
  );
}
function mt(e, t) {
  let n = Array.from(t.keys()).filter((t) => !e.includes(t));
  return [...e, ...n].map(encodeURIComponent).join(`,`);
}
function ht(e, t) {
  try {
    let n = t.cookie.match(`(^|;) ?framerFormsUTMTags=([^;]*)(;|$)`);
    if (n !== null && n[2]) {
      let t = JSON.parse(decodeURIComponent(n[2]));
      if (!t || typeof t != `object`) return;
      [`utm_source`, `utm_medium`, `utm_campaign`, `utm_term`, `utm_content`, `gclid`].forEach(
        (n) => {
          typeof t[n] == `string` && e.append(n, t[n]);
        }
      );
    }
  } catch {}
}
function gt(e) {
  return typeof e == `number` ? e : e.startsWith(`--`) ? K.variable(e) : e === `` ? `""` : e;
}
function _t(e) {
  return e !== Zt && e !== Qt;
}
function vt(e) {
  for (let t in e) if (_t(t) && e?.[t] === !0) return !0;
  return !1;
}
function yt(e) {
  return (
    e.required &&
    e.willValidate &&
    e.type !== `checkbox` &&
    e.type !== `radio` &&
    e.value !== `` &&
    dt(e.value)
  );
}
function bt(e) {
  let t = e.ownerDocument.createElement(e.tagName === `SELECT` ? `select` : `input`);
  return ((t.required = !0), t.validationMessage);
}
function xt({ controlRef: e, onValid: t, onInvalid: n, onChange: r, onBlur: i, onFocus: a }) {
  let o = f.useRef(!1),
    s = f.useRef(),
    c = f.useRef(),
    l = f.useId(),
    u = f.useRef(),
    d = f.useCallback((e, t) => {
      let n = u.current;
      if (t) {
        let t = e.getAttribute(`aria-invalid`);
        ((n?.element !== e || t !== `true`) && (u.current = { element: e, value: t }),
          t !== `true` && e.setAttribute(`aria-invalid`, `true`));
      } else
        n &&
          (n.element === e &&
            e.getAttribute(`aria-invalid`) === `true` &&
            (n.value === null
              ? e.removeAttribute(`aria-invalid`)
              : n.value !== `true` && e.setAttribute(`aria-invalid`, n.value)),
          (u.current = void 0));
    }, []),
    p = f.useCallback(
      (e, t) => {
        let n = c.current,
          r = (e.getAttribute(`aria-describedby`) ?? ``).split(/\s+/u).filter((e) => e && e !== l);
        t
          ? (n ||
              ((n = e.ownerDocument.createElement(`div`)),
              (n.id = l),
              (n.hidden = !0),
              e.ownerDocument.body.append(n),
              (c.current = n)),
            n.textContent !== e.validationMessage && (n.textContent = e.validationMessage),
            r.push(l))
          : (n?.remove(), (c.current = void 0));
        let i = r.join(` `);
        i && e.getAttribute(`aria-describedby`) !== i
          ? e.setAttribute(`aria-describedby`, i)
          : !i && e.hasAttribute(`aria-describedby`) && e.removeAttribute(`aria-describedby`);
      },
      [l]
    ),
    m = f.useCallback(
      (e, t = !1) => {
        if (!e.willValidate) return !1;
        let n = s.current,
          r = e.validity.customError && (n?.element !== e || n.message !== e.validationMessage),
          i = o.current,
          a = yt(e);
        if (r) s.current = void 0;
        else {
          let t = a ? bt(e) : ``;
          ((t || e.validity.customError) && e.setCustomValidity(t),
            (s.current = t ? { element: e, message: t } : void 0));
        }
        return (
          (o.current = t || (i && !e.validity.valid)),
          d(e, o.current),
          (i || o.current) && p(e, o.current),
          i && !o.current
        );
      },
      [d, p]
    );
  (f.useEffect(function () {
    return () => {
      (c.current?.remove(), (c.current = void 0));
    };
  }, []),
    f.useEffect(function () {
      let n = e.current;
      n ? m(n) && t?.() : (c.current?.remove(), (c.current = void 0));
    }));
  let h = f.useCallback(
      (e) => {
        let t = e.currentTarget,
          r = t.form ?? t,
          i = e.type === `invalid` && !$t.has(r);
        if (i) {
          $t.add(r);
          let e = (e) => {
              let t = e.target;
              (t instanceof HTMLInputElement ||
                t instanceof HTMLSelectElement ||
                t instanceof HTMLTextAreaElement) &&
                (t.form ?? t) === r &&
                e.preventDefault();
            },
            i = t.ownerDocument;
          (n && (r.addEventListener(`invalid`, e, !0), i.addEventListener(`invalid`, e, !0)),
            setTimeout(() => {
              ($t.delete(r),
                r.removeEventListener(`invalid`, e, !0),
                i.removeEventListener(`invalid`, e, !0));
            }, 0));
        }
        if (!n) return;
        e.preventDefault();
        let a = o.current;
        (m(t, !0),
          i && (t.ownerDocument.activeElement === t && ct(t.validationMessage, `high`), t.focus()),
          !a && n(e));
      },
      [n, m]
    ),
    g = f.useCallback(
      (e) => {
        let n = m(e.currentTarget);
        (r?.(e), n && (e.target.reportValidity(), t?.()));
      },
      [t, r, m]
    ),
    _ = f.useCallback(
      (e) => {
        if (!n) {
          i?.(e);
          return;
        }
        if (o.current) return;
        let t = e.currentTarget.validity;
        vt(t) || yt(e.currentTarget) ? h(e) : i?.(e);
      },
      [h, i, n]
    );
  return f.useMemo(() => ({ onInvalid: h, onChange: g, onBlur: _, onFocus: a }), [h, g, _, a]);
}
function St(e, t, n) {
  let r = e + Math.max(t, 1) - 1;
  switch (n) {
    case `decimal`:
      return Ct(r);
    case `lower-alpha`:
    case `upper-alpha`:
    case `lower-latin`:
    case `upper-latin`:
      return wt(r);
    case `lower-roman`:
    case `upper-roman`:
      return Et(r);
    default:
      return Ct(r);
  }
}
function Ct(e) {
  return String(e).length;
}
function wt(e) {
  let t = 1;
  for (; Tt(t) < e;) t++;
  return t;
}
function Tt(e) {
  let t = 0;
  for (let n = 0; n < e; n++) t += 26 ** (n + 1);
  return t;
}
function Et(e) {
  let t = 0;
  for (let n of an) {
    if (e < n) return t;
    t++;
  }
  let n = Math.floor((e - 888) / 1e3);
  return n >= 1 ? Math.max(t, n + 12) : t;
}
var Dt,
  Ot,
  kt,
  At,
  jt,
  Mt,
  Nt,
  Pt,
  Ft,
  It,
  Lt,
  Rt,
  W,
  zt,
  Bt,
  Vt,
  Ht,
  G,
  Ut,
  Wt,
  Gt,
  Kt,
  K,
  qt,
  Jt,
  Yt,
  Xt,
  Zt,
  Qt,
  $t,
  en,
  tn,
  nn,
  rn,
  an;
function on() {
  return (on = e(() => {
    (o(),
      p(),
      (Dt = () => {}),
      (Ot = P !== void 0),
      (kt =
        Ot &&
        (d.webdriver || /bot|-google|google-|yandex|ia_archiver|crawl|spider/iu.test(d.userAgent))),
      (At = Ot && typeof P.requestIdleCallback == `function`),
      (jt = At ? P.requestIdleCallback : setTimeout),
      (Mt = () => Dt),
      (Nt = () => !0),
      (Pt = () => !1),
      (Ft = Ot
        ? P
        : {
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => !1,
            ResizeObserver: void 0,
            onpointerdown: !1,
            onpointermove: !1,
            onpointerup: !1,
            ontouchstart: !1,
            ontouchmove: !1,
            ontouchend: !1,
            onmousedown: !1,
            onmousemove: !1,
            onmouseup: !1,
            devicePixelRatio: 1,
            scrollX: 0,
            scrollY: 0,
            location: { hash: ``, hostname: ``, href: ``, origin: ``, pathname: ``, search: `` },
            document: { baseURI: ``, cookie: ``, referrer: null },
            setTimeout: () => 0,
            clearTimeout: () => {},
            setInterval: () => 0,
            clearInterval: () => {},
            requestAnimationFrame: () => 0,
            cancelAnimationFrame: () => {},
            requestIdleCallback: () => 0,
            getSelection: () => null,
            matchMedia: (e) => ({
              matches: !1,
              media: e,
              onchange: () => {},
              addEventListener: () => {},
              removeEventListener: () => {},
              addListener: () => {},
              removeListener: () => {},
              dispatchEvent: () => !1,
            }),
            innerHeight: 0,
            innerWidth: 0,
            SVGSVGElement: {},
            open: function (e, t, n) {},
            __framer_events: [],
          }),
      (It = {}),
      (Lt = /* @__PURE__ */ new WeakMap()),
      (Rt = { target: lt() ? `EXPORT` : `PREVIEW`, zoom: 1 }),
      (W = {
        canvas: `CANVAS`,
        export: `EXPORT`,
        thumbnail: `THUMBNAIL`,
        preview: `PREVIEW`,
        current: () => Rt.target,
        hasRestrictions: () => {
          let e = Rt.target;
          return e === `CANVAS` || e === `EXPORT`;
        },
      }),
      (zt = /* @__PURE__ */ new Set()),
      (Vt = `__framer`),
      (Ht = /* @__PURE__ */ (function (e) {
        return (
          (e.Padding = `--framer-input-padding`),
          (e.BorderRadiusTopLeft = `--framer-input-border-radius-top-left`),
          (e.BorderRadiusTopRight = `--framer-input-border-radius-top-right`),
          (e.BorderRadiusBottomRight = `--framer-input-border-radius-bottom-right`),
          (e.BorderRadiusBottomLeft = `--framer-input-border-radius-bottom-left`),
          (e.CornerShape = `--framer-input-corner-shape`),
          (e.BorderColor = `--framer-input-border-color`),
          (e.BorderTopWidth = `--framer-input-border-top-width`),
          (e.BorderRightWidth = `--framer-input-border-right-width`),
          (e.BorderBottomWidth = `--framer-input-border-bottom-width`),
          (e.BorderLeftWidth = `--framer-input-border-left-width`),
          (e.BorderStyle = `--framer-input-border-style`),
          (e.Background = `--framer-input-background`),
          (e.FontFamily = `--framer-input-font-family`),
          (e.FontWeight = `--framer-input-font-weight`),
          (e.FontSize = `--framer-input-font-size`),
          (e.FontColor = `--framer-input-font-color`),
          (e.FontStyle = `--framer-input-font-style`),
          (e.FontLetterSpacing = `--framer-input-font-letter-spacing`),
          (e.FontTextAlignment = `--framer-input-font-text-alignment`),
          (e.FontLineHeight = `--framer-input-font-line-height`),
          (e.FontOpenType = `--framer-input-font-open-type-features`),
          (e.FontVariationAxes = `--framer-input-font-variation-axes`),
          (e.PlaceholderColor = `--framer-input-placeholder-color`),
          (e.BoxShadow = `--framer-input-box-shadow`),
          (e.FocusedBorderColor = `--framer-input-focused-border-color`),
          (e.FocusedBorderWidth = `--framer-input-focused-border-width`),
          (e.FocusedBorderStyle = `--framer-input-focused-border-style`),
          (e.FocusedBackground = `--framer-input-focused-background`),
          (e.FocusedBoxShadow = `--framer-input-focused-box-shadow`),
          (e.FocusedTransition = `--framer-input-focused-transition`),
          (e.BooleanCheckedBackground = `--framer-input-boolean-checked-background`),
          (e.BooleanCheckedBorderColor = `--framer-input-boolean-checked-border-color`),
          (e.BooleanCheckedBorderWidth = `--framer-input-boolean-checked-border-width`),
          (e.BooleanCheckedBorderStyle = `--framer-input-boolean-checked-border-style`),
          (e.BooleanCheckedBoxShadow = `--framer-input-boolean-checked-box-shadow`),
          (e.BooleanCheckedTransition = `--framer-input-boolean-checked-transition`),
          (e.InvalidTextColor = `--framer-input-invalid-text-color`),
          (e.IconBackgroundImage = `--framer-input-icon-image`),
          (e.IconMaskImage = `--framer-input-icon-mask-image`),
          (e.IconColor = `--framer-input-icon-color`),
          (e.IconContent = `--framer-input-icon-content`),
          (e.WrapperHeight = `--framer-input-wrapper-height`),
          e
        );
      })({})),
      (G = Ht),
      (Ut = `framer-form-input`),
      (Wt = `framer-form-input-wrapper`),
      (Gt = `framer-form-input-empty`),
      (Kt = `framer-form-input-forced-focus`),
      (K = /* @__PURE__ */ (() => {
        function e(e, t) {
          let n = ` `;
          for (let e in t) {
            let r = t[e];
            (H(r !== void 0, "Encountered `undefined` in CSSDeclaration"),
              (n += `${e.replace(/([A-Z])/gu, `-$1`).toLowerCase()}: ${gt(r)}; `));
          }
          return e + ` {` + n + `}`;
        }
        return (
          (e.variable = (...e) => {
            let t = e[e.length - 1];
            H(t !== void 0, "Zero variables passed to `css.variable`");
            let n = t.startsWith(`--`) ? `var(${t})` : t;
            for (let t = e.length - 2; t >= 0; t--) n = `var(${e[t]}, ${n})`;
            return n;
          }),
          e
        );
      })()),
      (qt = [
        K(`.${Ut}`, {
          padding: K.variable(G.Padding),
          background: `transparent`,
          fontFamily: K.variable(G.FontFamily),
          fontWeight: K.variable(G.FontWeight),
          fontSize: K.variable(G.FontSize),
          fontStyle: K.variable(G.FontStyle),
          color: K.variable(G.FontColor),
          fontFeatureSettings: K.variable(G.FontOpenType),
          fontVariationSettings: K.variable(G.FontVariationAxes),
          border: `none`,
          textOverflow: `ellipsis`,
          whiteSpace: `nowrap`,
          overflow: `hidden`,
          width: `100%`,
          height: K.variable(G.WrapperHeight, `100%`),
          letterSpacing: K.variable(G.FontLetterSpacing),
          textAlign: K.variable(G.FontTextAlignment),
          lineHeight: K.variable(G.FontLineHeight),
        }),
        K(`.${Ut}:focus-visible`, { outline: `none` }),
      ]),
      (Jt = [K(`.${Wt}`, { overflow: `hidden` })]),
      (Yt = `var(${G.BorderTopWidth}) var(${G.BorderRightWidth}) var(${G.BorderBottomWidth}) var(${G.BorderLeftWidth})`),
      (Xt = [
        `.${Wt}:after {
        content: "";
        pointer-events: none;
        box-sizing: border-box;
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-top-left-radius: var(${G.BorderRadiusTopLeft});
        border-top-right-radius: var(${G.BorderRadiusTopRight});
        border-bottom-right-radius: var(${G.BorderRadiusBottomRight});
        border-bottom-left-radius: var(${G.BorderRadiusBottomLeft});
        corner-shape: var(${G.CornerShape});
        border-color: var(${G.BorderColor});
        border-top-width: var(${G.BorderTopWidth});
        border-right-width: var(${G.BorderRightWidth});
        border-bottom-width: var(${G.BorderBottomWidth});
        border-left-width: var(${G.BorderLeftWidth});
        border-style: var(${G.BorderStyle});
        transition: var(${G.FocusedTransition});
        transition-property: border-color, border-width, border-style, border-top-left-radius, border-top-right-radius, border-bottom-right-radius, border-bottom-left-radius, corner-shape;
    }`,
      ]),
      (Zt = `customError`),
      (Qt = `valid`),
      ($t = /* @__PURE__ */ new WeakSet()),
      (en = {
        backgroundRepeat: `no-repeat`,
        backgroundSize: `16px`,
        maskRepeat: `no-repeat`,
        maskSize: `16px`,
        backgroundColor: K.variable(G.IconColor),
      }),
      (tn = {
        content: ``,
        display: `block`,
        position: `absolute`,
        right: 0,
        top: 0,
        bottom: 0,
        width: `16px`,
        boxSizing: `content-box`,
        padding: K.variable(G.Padding),
        border: `none`,
        pointerEvents: `none`,
        ...en,
      }),
      (nn = { display: `flex`, flexDirection: `column`, justifyContent: `flex-start` }),
      (rn = `--max-list-digits`),
      (an = [1, 2, 3, 8, 18, 28, 38, 88, 188, 288, 388, 888]));
  }))();
}
function sn(e, t, n) {
  if (H_.has(e)) return;
  let r = Promise.resolve()
    .then(t)
    .then((t) => (H_.set(e, t), t))
    .catch((t) => {
      throw (H_.delete(e), console.warn(`Failed to preload lazy module from ${n}`, t), t);
    });
  (r.catch(Dt), H_.set(e, r));
}
function cn(e, t) {
  Ot && (U_.set(e, t), W_.has(e) && sn(e, t, `registered loader ${e}`));
}
function ln() {
  if (!Ot) return;
  let e = document.querySelectorAll(`[rel="modulepreload"][data-framer-lazy]`);
  for (let t of e) {
    let e = t.getAttribute(`data-framer-lazy`),
      n = t.getAttribute(`href`);
    if (!e || !n) continue;
    let r = e.startsWith(G_),
      i = r ? e.slice(1) : e;
    if (!i) continue;
    W_.add(i);
    let a = U_.get(i);
    a
      ? sn(i, a, `registered loader ${i}`)
      : r &&
        sn(
          i,
          () =>
            import(
              /* @vite-ignore */
              n
            ),
          n
        );
  }
}
function un(e) {
  return typeof e == `object` && !!e && !b(e) && q_ in e;
}
function dn(e, t) {
  if (t in e) return e[t];
  throw Error(`Module does not contain export '${t}'`);
}
function fn(e, t = `default`, n) {
  n && cn(n, e);
  let r,
    i,
    a,
    o = () => {
      if (i || !n || !H_.has(n)) return;
      let e = H_.get(n);
      at(e) ? s(() => e) : (i = dn(e, t));
    },
    s = (e) =>
      i
        ? Promise.resolve(i)
        : ((r ||= e()
            .then((e) => {
              let n = dn(e, t);
              return ((i = n), n);
            })
            .catch((e) => {
              a = e;
            })),
          r),
    c = !1,
    l = T(function (t, r) {
      if (
        (h(() => {
          c = !0;
        }, []),
        a)
      )
        throw a;
      if ((o(), n !== void 0 && K_ !== void 0 && K_.add(n), !i)) throw s(e);
      return /* @__PURE__ */ O(i, { ref: r, ...t });
    });
  return (
    (l.preload = () => (o(), s(e))),
    (l.getStatus = () => ({ hasLoaded: i !== void 0, hasRendered: c })),
    l
  );
}
function pn(e, t) {
  return Object.prototype.hasOwnProperty.call(e, t);
}
function mn(e) {
  return e === null || !(Y_ in e) ? !1 : typeof e.equals == `function`;
}
function hn(e, t) {
  return e === t || (e !== e && t !== t);
}
function gn(e, t) {
  let n = e.length;
  if (n !== t.length) return !1;
  for (let r = n; r-- !== 0;) if (!hn(e[r], t[r])) return !1;
  return !0;
}
function _n(e, t) {
  let n = e.length;
  if (n !== t.length) return !1;
  for (let r = n; r-- !== 0;) if (!Cn(e[r], t[r], !0)) return !1;
  return !0;
}
function vn(e, t) {
  if (e.size !== t.size) return !1;
  for (let [n, r] of e.entries()) if (!hn(r, t.get(n))) return !1;
  return !0;
}
function yn(e, t) {
  if (e.size !== t.size) return !1;
  for (let [n, r] of e.entries()) if (!Cn(r, t.get(n), !0)) return !1;
  return !0;
}
function bn(e, t) {
  if (e.size !== t.size) return !1;
  for (let n of e.keys()) if (!t.has(n)) return !1;
  return !0;
}
function xn(e, t) {
  let n = J_(e);
  if (n.length !== J_(t).length) return !1;
  for (let r of n)
    if (!pn(t, r) || (!(r === `_owner` && pn(e, `$$typeof`) && e.$$typeof) && !hn(e[r], t[r])))
      return !1;
  return !0;
}
function Sn(e, t) {
  let n = J_(e);
  if (n.length !== J_(t).length) return !1;
  for (let r of n)
    if (!pn(t, r) || (!(r === `_owner` && pn(e, `$$typeof`) && e.$$typeof) && !Cn(e[r], t[r], !0)))
      return !1;
  return !0;
}
function Cn(e, t, n) {
  if (e === t) return !0;
  if (!e || !t) return e !== e && t !== t;
  let r = typeof e;
  if (r !== typeof t || r !== `object`) return !1;
  let i = Array.isArray(e),
    a = Array.isArray(t);
  if (i && a) return n ? _n(e, t) : gn(e, t);
  if (i !== a) return !1;
  let o = e instanceof Map,
    s = t instanceof Map;
  if (o && s) return n ? yn(e, t) : vn(e, t);
  if (o !== s) return !1;
  let c = e instanceof Set,
    l = t instanceof Set;
  if (c && l) return bn(e, t);
  if (c !== l) return !1;
  let u = e instanceof Date,
    d = t instanceof Date;
  if (u && d) return e.getTime() === t.getTime();
  if (u !== d) return !1;
  let f = e instanceof RegExp,
    p = t instanceof RegExp;
  return f && p
    ? e.toString() === t.toString()
    : f === p
      ? mn(e) && mn(t)
        ? e.equals(t)
        : n
          ? Sn(e, t)
          : xn(e, t)
      : !1;
}
function wn(e, t, n = !0) {
  try {
    return Cn(e, t, n);
  } catch (e) {
    if (e instanceof Error && /stack|recursion/iu.exec(e.message))
      return (
        console.warn(`Warning: isEqual does not handle circular references.`, e.name, e.message),
        !1
      );
    throw e;
  }
}
function Tn(e) {
  return f.useCallback((t) => e[t], [e]);
}
function En({ api: e, children: t }) {
  return /* @__PURE__ */ O(X_.Provider, { value: e, children: t });
}
function Dn() {
  return f.useContext(X_);
}
function On({ routes: e, children: t }) {
  let n = Tn(e),
    r = s(() => ({ getRoute: n }), [n]);
  return /* @__PURE__ */ O(X_.Provider, { value: r, children: t });
}
function kn() {
  let e = Dn(),
    t = S(Z_),
    n = t?.routeId ?? e.currentRouteId,
    r = t?.routeId ? t.pathVariables : e.currentPathVariables,
    i = t?.routeId ? void 0 : e.currentCanonicalPathVariables,
    a = n ? e.getRoute?.(n) : void 0;
  return s(() => {
    if (n && a) return { ...a, id: n, pathVariables: r, canonicalPathVariables: i };
  }, [i, n, r, a]);
}
function An() {
  let e = kn();
  if (e) return `${e.id}-${JSON.stringify(e.pathVariables)}`;
}
function jn(e) {
  let t = kn(),
    n = f.useRef(t);
  !wn(n.current, t) && t && ((n.current = t), e(t));
}
function Mn(e) {
  let t = Dn();
  if (e) return t.getRoute?.(e);
}
function Nn(e, t) {
  if (t && e) return e.elements && t in e.elements ? e.elements[t] : t;
}
function Pn(e) {
  let t = [`pointerdown`, `pointerup`, `keydown`, `keyup`],
    n = (e) => {
      let n = e.type;
      t.includes(n) && performance.mark(`framer-navigation-input`, { detail: { type: n } });
    };
  for (let r = 0; r < t.length; r++) document.addEventListener(t[r], n, { signal: e });
  return () => {
    for (let e = 0; e < t.length; e++) document.removeEventListener(t[e], n);
  };
}
function Fn(e, t) {
  let n = kn(),
    r = Mn(t) ?? n;
  return f.useMemo(() => (r ? Nn(r, e) : e), [e, r]);
}
function In(e) {
  return !(!Number.isInteger(e) || e < 0 || e > rv);
}
function Ln(e) {
  return !(!Number.isInteger(e) || e < 0 || e > nv);
}
function Rn(e) {
  return Uint8Array.fromBase64(e).buffer;
}
function zn(e) {
  return Uint8Array.from(Buffer.from(e, `base64`)).buffer;
}
function Bn(e) {
  let t = atob(e),
    n = t.length,
    r = new Uint8Array(n);
  for (let e = 0; e < n; e++) r[e] = t.charCodeAt(e);
  return r.buffer;
}
function Vn(e, t) {
  if (!t) return e;
  let n = {};
  for (let r of Object.keys(e)) n[r] = t[r] ?? e[r];
  return n;
}
function Hn(e, t, n) {
  return Un(JSON.parse(e), t, n);
}
function Un(e, t, n) {
  let r = Vn(lv, n?.operations);
  if (typeof e == `number`) return s(e, !0);
  if (!Array.isArray(e) || e.length === 0) throw Error(`Invalid input`);
  let i = e,
    a = Array(i.length),
    o = null;
  function s(e, n = !1) {
    if (e === -1) return r.fromPrimitive(void 0);
    if (e === -3) return r.fromPrimitive(NaN);
    if (e === -4) return r.fromPrimitive(1 / 0);
    if (e === -5) return r.fromPrimitive(-1 / 0);
    if (e === -6) return r.fromPrimitive(-0);
    if (n || typeof e != `number`) throw Error(`Invalid input`);
    if (e in a) return a[e];
    if (e >= i.length) throw Error(`Invalid input`);
    let c = i[e];
    if (!c || typeof c != `object`) a[e] = r.fromPrimitive(c);
    else if (Array.isArray(c)) {
      if (typeof c[0] == `string`) {
        let n = c[0],
          l = t && Object.hasOwn(t, n) ? t[n] : void 0;
        if (l) {
          let t = c[1];
          if ((typeof t != `number` && (t = i.push(c[1]) - 1), Object.hasOwn(a, t)))
            return (a[e] = l(a[t]));
          if (((o ??= /* @__PURE__ */ new Set()), o.has(t)))
            throw Error(`Invalid circular reference`);
          return (o.add(t), (a[e] = l(s(t))), o.delete(t), a[e]);
        }
        switch (n) {
          case `Date`:
            a[e] = r.fromISOString(c[1]);
            break;
          case `Set`:
            let t = r.createSet();
            a[e] = t;
            for (let e = 1; e < c.length; e += 1) r.addValue(t, s(c[e]));
            break;
          case `Map`:
            let o = r.createMap();
            a[e] = o;
            for (let e = 1; e < c.length; e += 2) r.addEntry(o, s(c[e]), s(c[e + 1]));
            break;
          case `RegExp`:
            a[e] = r.fromRegExpInfo(c[1], c[2]);
            break;
          case `Object`: {
            let t = c[1];
            if (typeof i[t] == `object` && i[t][0] !== `BigInt`) throw Error(`Invalid input`);
            a[e] = r.box(s(t));
            break;
          }
          case `BigInt`:
            a[e] = r.fromPrimitive(BigInt(c[1]));
            break;
          case `null`:
            let l = r.createNullPrototypeObject();
            a[e] = l;
            for (let e = 1; e < c.length; e += 2) {
              let t = c[e];
              if (typeof t != `string`) throw Error(`Cannot parse an object with a non-string key`);
              if (t === `__proto__`)
                throw Error("Cannot parse an object with a `__proto__` property");
              r.set(l, t, s(c[e + 1]));
            }
            break;
          case `Int8Array`:
          case `Uint8Array`:
          case `Uint8ClampedArray`:
          case `Int16Array`:
          case `Uint16Array`:
          case `Float16Array`:
          case `Int32Array`:
          case `Uint32Array`:
          case `Float32Array`:
          case `Float64Array`:
          case `BigInt64Array`:
          case `BigUint64Array`:
          case `DataView`: {
            if (i[c[1]][0] !== `ArrayBuffer`) throw Error(`Invalid data`);
            let t = s(c[1]);
            a[e] = r.fromViewInfo(n, t, c[2], c[3]);
            break;
          }
          case `ArrayBuffer`: {
            let t = c[1];
            if (typeof t != `string`) throw Error(`Invalid ArrayBuffer encoding`);
            a[e] = r.fromArrayBuffer(ov(t));
            break;
          }
          case `URL`:
          case `URLSearchParams`:
          case `Temporal.Duration`:
          case `Temporal.Instant`:
          case `Temporal.PlainDate`:
          case `Temporal.PlainTime`:
          case `Temporal.PlainDateTime`:
          case `Temporal.PlainMonthDay`:
          case `Temporal.PlainYearMonth`:
          case `Temporal.ZonedDateTime`:
            a[e] = r.fromStringValue(n, c[1]);
            break;
          default:
            throw Error(`Unknown type ${n}`);
        }
      } else if (c[0] === -7) {
        let t = c[1];
        if (!Ln(t)) throw Error(`Invalid input`);
        let n = r.createSparseArray(t);
        a[e] = n;
        for (let e = 2; e < c.length; e += 2) {
          let i = c[e];
          if (!In(i) || i >= t) throw Error(`Invalid input`);
          r.set(n, i, s(c[e + 1]));
        }
      } else {
        let t = r.createArray(c.length);
        a[e] = t;
        for (let e = 0; e < c.length; e += 1) {
          let n = c[e];
          n !== -2 && r.set(t, e, s(n));
        }
      }
    } else {
      let t = r.createObject();
      a[e] = t;
      for (let e of Object.keys(c)) {
        if (e === `__proto__`) throw Error("Cannot parse an object with a `__proto__` property");
        r.set(t, e, s(c[e]));
      }
    }
    return a[e];
  }
  return s(0);
}
function Wn(e, t, n = `lazy`) {
  switch ((Ft.__framer_events?.push([e, Gn(t), n]), e)) {
    case `published_site_click`: {
      let e = t,
        { trackingId: n, href: r } = e;
      n &&
        document.dispatchEvent(
          new CustomEvent(`framer:click`, { detail: { trackingId: n, href: r, ...Kn(e) } })
        );
      break;
    }
    case `published_site_form_submit`: {
      let e = t,
        { trackingId: n } = e;
      n &&
        document.dispatchEvent(
          new CustomEvent(`framer:formsubmit`, { detail: { trackingId: n, ...Kn(e) } })
        );
      break;
    }
    case `published_site_pageview`: {
      let e = t;
      document.dispatchEvent(
        new CustomEvent(`framer:pageview`, { detail: { framerLocale: e.framerLocale, ...Kn(e) } })
      );
      break;
    }
    case `published_site_trigger_invoke`: {
      let e = t,
        { trackingId: n } = e;
      n &&
        document.dispatchEvent(
          new CustomEvent(`framer:triggerinvoke`, { detail: { trackingId: n, ...Kn(e) } })
        );
      break;
    }
  }
}
function Gn(e) {
  if (!(`controlWebPageId` in e) && !(`abTestingVariantName` in e)) return e;
  let { controlWebPageId: t, abTestingVariantName: n, ...r } = e;
  return r;
}
function Kn({ abTestId: e, webPageId: t, controlWebPageId: n, abTestingVariantName: r }) {
  return {
    abTestId: e,
    abTestingVariantId: n === void 0 ? void 0 : (t ?? void 0),
    abTestingVariantName: n === void 0 ? void 0 : r,
    webPageId: n ?? t,
  };
}
function qn(e) {
  return z(e) && (e === `` || uv.test(e));
}
function Jn() {
  return {
    [dv.QueryCache]: /* @__PURE__ */ new Map(),
    [dv.CollectionUtilsCache]: /* @__PURE__ */ new Map(),
  };
}
function Yn() {
  if (!Ot) return;
  if (fv !== void 0) return fv;
  let e = document.getElementById(`__framer__handoverData`);
  if (e) {
    try {
      fv = Hn(e.text) ?? Jn();
    } catch (e) {
      ((fv = Jn()), console.warn(`Failed to parse handover data. Falling back to network.`, e));
    }
    return (
      jt(() => {
        (e?.remove(), (e = null));
      }),
      fv
    );
  }
}
function Xn(e, t) {
  if (
    (console.warn(
      st(
        `Failed to resolve raw query result from DOM during hydration for: ${t}. This might make the page load slightly slower.`
      )
    ),
    Math.random() < 0.01)
  ) {
    let t = e instanceof Error && typeof e.stack == `string` ? e.stack : null;
    Wn(`published_site_load_error`, { message: String(e), stack: t });
  }
}
function Zn(e, t) {
  let n = Yn();
  return n ? n[e].has(t) : !1;
}
function Qn(e, t) {
  let n = Yn();
  if (!n) return;
  let r = n[e];
  if (!r.has(t)) return;
  let i = r.get(t);
  return (r.delete(t), i);
}
function $n(e) {
  return e?.id ?? `default`;
}
function er(e, t, n, r) {
  return `${e}|${t}|${n}|${r}`;
}
function tr(e) {
  return (t) => {
    if (!e) return;
    let n = e[t];
    if (!n) return;
    if (gv.has(n)) return gv.get(n);
    let r = new vv(n, t);
    return (gv.set(n, r), r);
  };
}
function nr({ children: e, collectionUtils: t }) {
  let n = s(() => ({ get: tr(t) }), [t]);
  return /* @__PURE__ */ O(_v.Provider, { value: n, children: e });
}
function rr() {
  return S(_v);
}
function ir({ client: e, children: t }) {
  return /* @__PURE__ */ O(yv.Provider, { value: e, children: t });
}
function ar() {
  return S(yv);
}
function or(e) {
  return new Promise((t) => {
    setTimeout(t, e);
  });
}
function sr() {
  return d === void 0 ? void 0 : d;
}
function cr() {
  let e = sr();
  return e ? xv.test(e.platform) : !1;
}
function lr() {
  let e = sr();
  return e
    ? Sv.test(e.platform)
      ? !0
      : Cv.test(e.platform) && e.maxTouchPoints != null && e.maxTouchPoints > 2
    : !1;
}
function ur() {
  return cr() || lr();
}
function dr() {
  let e = sr();
  return e ? wv.test(e.userAgent) : !1;
}
function fr() {
  let e = sr();
  return e ? Tv.test(e.userAgent) && Ev.test(e.vendor) && !dr() : !1;
}
function pr() {
  let e = sr();
  return e ? Dv.test(e.userAgent) && Ov.test(e.vendor) : !1;
}
function mr() {
  let e = sr();
  return e ? kv.test(e.userAgent) : !1;
}
function hr() {
  return typeof document == `object`;
}
function gr() {
  let e = sr();
  if (!e) return -1;
  let t = Av.exec(e.userAgent);
  return t?.[1] ? parseFloat(t[1]) : -1;
}
function _r() {
  let e = sr();
  return e ? jv.test(e.userAgent) : !1;
}
function vr() {
  return !1;
}
function yr(e) {
  return ur() ? e.metaKey : e.ctrlKey;
}
function br() {}
async function xr() {}
function Sr(e) {
  return typeof e == `function` ? e() : e;
}
function Cr(e, t) {
  return Fv[e] > Fv[t];
}
function wr() {
  if (typeof scheduler < `u`) return scheduler;
}
function Tr(e, t) {
  let n = e?.priority,
    r = wr();
  return n === `background`
    ? (t?.() ?? or(1))
    : r?.yield
      ? r.yield(e).catch(br)
      : r?.postTask
        ? r.postTask(br, e).catch(br)
        : t
          ? t()
          : n === `user-blocking`
            ? Iv
            : or(0);
}
function Er(e, t, n) {
  let r = -1 / 0,
    i,
    a = /* @__PURE__ */ new Set();
  function o() {
    for (let e of a) e();
    a.clear();
  }
  function s() {
    return document.hidden ? (o(), !0) : !1;
  }
  function c() {
    hr() && (document.addEventListener(`visibilitychange`, s), P.addEventListener(`pagehide`, o));
  }
  function l(n) {
    return new Promise((r) => {
      (setTimeout(r, Lv),
        e(() => {
          Tr(n, t).then(r);
        }));
    });
  }
  function u(e) {
    return hr()
      ? new Promise((t) => {
          let n = !0,
            r = () => {
              n && ((n = !1), a.delete(r), t());
            };
          (a.add(r), s() || c(), e.then(r, r));
        })
      : e;
  }
  function d(e, n) {
    let { continueAfter: r, ensureContinueBeforeUnload: i, ...a } = e,
      o = (n ?? r === `paint`) ? l(a) : Tr(a, t);
    return i ? u(o) : o;
  }
  function f(e, t, n) {
    n && e.pendingPaintYieldCount++;
    let a = d(t, n),
      o = t.signal,
      s = !0,
      c = (t) => {
        s &&
          ((s = !1),
          o?.removeEventListener(`abort`, l),
          t && (r = performance.now()),
          n && e.pendingPaintYieldCount--,
          i === e && e.pendingPaintYieldCount === 0 && (i = void 0));
      },
      l = () => c(!1);
    return (
      o?.aborted ? l() : o?.addEventListener(`abort`, l, { once: !0 }),
      a.then(
        () => c(!0),
        () => c(!0)
      ),
      a
    );
  }
  function p(e, t) {
    let a = i;
    if (!a) {
      let n = performance.now(),
        o = t ?? (e.priority === `user-blocking` ? Mv : Nv),
        s = hr() && document.hidden ? Pv : o;
      if (n - r < s) return;
      ((a = { pendingPaintYieldCount: 0 }), (i = a));
    }
    let o = e.continueAfter === `paint` && (a.pendingPaintYieldCount > 0 || n?.() !== !1);
    return f(a, e, o);
  }
  function m(e) {
    let { batch: n, batchDuration: r, ...i } = e ?? {};
    return !hr() && !t ? (n ? void 0 : Iv) : n ? p(i, r) : d(i);
  }
  return m;
}
function Dr(e, t = !1) {
  let n = ``;
  if (P !== void 0) {
    if (t) n = P.location.search;
    else {
      let e = P.history?.state?.queryParamBackAnchorSearch;
      n = e === void 0 ? P.location.search : e === `` ? `` : `?${e}`;
    }
  }
  return n ? Or(n, e) : e;
}
function Or(e, t) {
  let n = t.indexOf(`#`),
    r = n === -1 ? t : t.substring(0, n),
    i = n === -1 ? `` : t.substring(n),
    a = r.indexOf(`?`),
    o = a === -1 ? r : r.substring(0, a),
    s = a === -1 ? `` : r.substring(a),
    c = new URLSearchParams(s),
    l = new URLSearchParams(e);
  for (let [e, t] of l) c.has(e) || (e !== Bv && c.append(e, t));
  let u = c.toString();
  return u === `` ? r + i : o + `?` + u + i;
}
async function kr(e, t, n, r, i, a, o) {
  let s = e,
    c = !1,
    l = { ...a },
    u = Array.from(s.matchAll(Vv)),
    d = await Promise.all(
      u.map(async (e) => {
        let s = e?.[0],
          u = e?.[1];
        if (!s || !u) throw Error(`Failed to replace path variables: unexpected regex match group`);
        let d = a[u];
        if (!d || !z(d)) throw Error(`No slug found for path variable ${u}`);
        let f = o?.get(i);
        if (!f || !t) return d;
        let p = f.getRecordIdBySlug(d, t),
          m = at(p) ? await p : p;
        if (!m) return d;
        let h = f.getSlugByRecordId(m, n),
          g = at(h) ? await h : h;
        if (!g) {
          c = !0;
          let e = f.getSlugByRecordId(m, r),
            t = at(e) ? await e : e;
          return (t && (l[u] = t), t ?? d);
        }
        return ((l[u] = g), g);
      })
    ),
    f = 0,
    p = ``,
    m = !1;
  for (let e = 0; e < u.length; e++) {
    let t = u[e],
      n = d[e];
    t &&
      n &&
      ((p += s.substring(f, t.index)),
      (f = (t.index ?? 0) + (t[0]?.length ?? 0)),
      (p += d[e]),
      (m = !0));
  }
  return (
    m && ((p += s.substring(f)), (s = p)),
    { path: s, pathVariables: l, isMissingInLocale: c }
  );
}
function Ar(e, t) {
  return t ? `/${t}${e}` : e;
}
async function jr({
  currentLocale: e,
  nextLocale: t,
  defaultLocale: n,
  route: r,
  pathVariables: i,
  collectionUtils: a,
  preserveQueryParams: o,
}) {
  let { path: s, pathLocalized: c } = r,
    l = c?.[t.id] ?? s,
    u = { path: l, pathVariables: i, isMissingInLocale: !1 };
  if (!l) return u;
  if (i && r.collectionId)
    try {
      u = await kr(l, e, t, n, r.collectionId, i, a);
    } catch {}
  return (
    u.path !== void 0 && (u.path = Ar(u.path, t.slug)),
    o && u.path && (u.path = Dr(u.path, !0)),
    u
  );
}
async function Mr({ activeLocale: e, collectionUtils: t, currentRoute: n, pathVariables: r }) {
  let i = n?.collectionId;
  if (!i) return;
  let a = t?.get(i);
  if (!a || !r || !n?.path) return;
  let o = Array.from(n.path.matchAll(Vv)).at(-1)?.[1];
  if (!o) return;
  let s = r[o];
  if (z(s)) return a.getRecordIdBySlug(s, e ?? void 0);
}
async function Nr({ activeLocale: e, collectionUtils: t, currentRoute: n, pathVariables: r }) {
  if (!e || e.id === "default") return;
  let i = n?.collectionId;
  if (!i) return;
  let a = t?.get(i);
  if (!a?.getContentLocaleIdByRecordId) return;
  let o = await Mr({ activeLocale: e, collectionUtils: t, currentRoute: n, pathVariables: r });
  if (o) return a.getContentLocaleIdByRecordId(o, e);
}
async function Pr({
  activeLocale: e,
  defaultLocale: t,
  collectionUtilsCache: n,
  locales: r,
  pathVariables: i,
  route: a,
  routeId: o,
}) {
  if (!e || !a) return {};
  let s =
      (await Nr({ activeLocale: e, collectionUtils: n, currentRoute: a, pathVariables: i })) ??
      a.canonicalLocaleIdByLocaleId?.[e.id],
    c = s ? r.find(({ id: e }) => e === s) : void 0;
  if (!c || c.id === e.id) return { contentLocaleId: s };
  let { pathVariables: l } = await jr({
    currentLocale: e,
    nextLocale: c,
    defaultLocale: t,
    route: a,
    routeId: o,
    pathVariables: i,
    collectionUtils: n,
    preserveQueryParams: !1,
  });
  return wn(l ?? {}, i ?? {}, !1)
    ? { contentLocaleId: s }
    : { contentLocaleId: s, canonicalPathVariables: l };
}
function Fr() {
  return f.useContext(Wv);
}
function Ir() {
  return f.useContext(Gv);
}
function Lr() {
  let e = rr(),
    t = ar(),
    { getRoute: n } = Dn(),
    { activeLocale: r, locales: i } = Fr();
  return C(
    (a, o, s) => {
      if (!a || !n) return;
      let c = n(a),
        { pathVariables: l } = o;
      return zr(
        c,
        {
          routeId: a,
          pathVariables: l,
          locale: o.locale ?? r ?? void 0,
          locales: i,
          collectionUtils: e,
          serverDatabaseClient: t,
        },
        s
      );
    },
    [n, e, t, r, i]
  );
}
function Rr(e, t = !0) {
  let n = Lr();
  h(() => {
    if (t && Kv) for (let t of e) n(t, {});
  }, [e, t, n]);
}
async function zr(e, t, n = {}) {
  if (!Kv || !e) return;
  let { priority: r = `background`, yieldBeforePreload: i = !0, shouldLoadRouteData: a = !0 } = n,
    o = e.page;
  if (!o || !un(o)) return;
  let s = a && !!t;
  if (!o.getStatus().hasLoaded || s) {
    i && (await zv({ priority: r }));
    try {
      let n = await o.preload();
      s && t && n && (await Br(n, e, t, r));
    } catch {}
  }
}
async function Br(e, t, n, r) {
  let i = e.loader;
  if (!i?.load) return;
  let { canonicalPathVariables: a } = await Pr({
      activeLocale: n.locale ?? null,
      defaultLocale: n.locales?.find((e) => e.id === $_),
      collectionUtilsCache: n.collectionUtils,
      locales: n.locales ?? [],
      pathVariables: n.pathVariables,
      route: t,
      routeId: n.routeId,
    }),
    o = {
      signal: n.signal ?? new AbortController().signal,
      pathVariables: n.pathVariables ?? {},
      canonicalPathVariables: a,
      routeId: n.routeId,
      locale: n.locale,
      priority: r,
      collectionUtils: n.collectionUtils,
      serverDatabaseClient: n.serverDatabaseClient,
    };
  try {
    await i.load({}, o);
  } catch {}
}
function Vr() {
  if (qv) return;
  qv = !0;
  let e = !1,
    t = () => {
      e = !0;
    };
  (P.addEventListener(`popstate`, t, { once: !0 }),
    queueMicrotask(() => {
      if ((P.removeEventListener(`popstate`, t), e)) {
        let e = `Popstate called synchronously during pushState(). Please report this to the Framer team.`;
        (console.error(e), Wn(`published_site_load_recoverable_error`, { message: e }));
      }
    }));
}
function Hr({ children: e, value: t }) {
  return /* @__PURE__ */ O(Jv.Provider, { value: t, children: e });
}
function Ur() {
  return f.useContext(Jv);
}
function Wr(e, t, { global: n, routes: r }) {
  return r[e]?.[t] || n;
}
function Gr(e) {
  let t = Yv,
    n = e.next(0),
    r = [n.value];
  for (; !n.done && t < Xv;) ((n = e.next(t)), r.push(n.value), (t += Yv));
  return (
    r.length === 1 && r.push(n.value),
    { easing: `linear(${r.join(`,`)})`, duration: t - Yv }
  );
}
function Kr(e) {
  return [parseFloat(e), e.endsWith(`px`) ? `px` : `%`];
}
function qr(e) {
  let { innerWidth: t, innerHeight: n } = P,
    [r, i] = Kr(e.x),
    [a, o] = Kr(e.y);
  return { x: i === `px` ? r : (r / 100) * t, y: o === `px` ? a : (a / 100) * n };
}
function Jr(e) {
  let [t, n] = Kr(e);
  return n === `px` ? `calc(100% - ${t}px)` : `${100 - t}%`;
}
function Yr(e) {
  let { x: t, y: n } = qr(e);
  return Math.hypot(Math.max(t, P.innerWidth - t), Math.max(n, P.innerHeight - n));
}
function Xr(e, t, n, r) {
  let i = `
      opacity: ${e.opacity};
      transform: translate(${e.x}, ${e.y}) scale(${e.scale}) rotateX(${e.rotateX}deg) rotateY(${e.rotateY}deg) rotateZ(${e.rotate}deg);
    `;
  return (e.mask && (i += r?.makeKeyframe?.(e.mask, t, n) || ``), i);
}
function Zr(e) {
  return e ? $v[e] : void 0;
}
function Qr(e, { transition: t, ...n }) {
  let r = `view-transition-` + e,
    i = { duration: `0s`, easing: `linear` };
  if (t.type === `tween`)
    ((i.duration = t.duration + `s`), (i.easing = `cubic-bezier(${t.ease.join(`,`)})`));
  else if ($r(t)) {
    let { easing: e, duration: n } = Gr(
      Me({ keyframes: [0, 1], ...ei(t), restDelta: 0.001, restSpeed: 1e-4 })
    );
    ((i.duration = n + `ms`), (i.easing = e));
  }
  let a = Zr(n?.mask?.type),
    o = Xr(n, `start`, e, a),
    s = Xr({ ...ey, mask: n.mask }, `end`, e, a);
  return (
    e === `exit` && ([o, s] = [s, o]),
    `
        ${n.mask && a?.makePropertyRules ? a.makePropertyRules(n.mask) : ``}

        @keyframes ${r} {
            0% {
                ${o}
            }

            100% {
                ${s}
            }
        }

        ::view-transition-${e === `enter` ? `new` : `old`}(root) {
            animation-name: ${r};
            animation-duration: ${i.duration};
            animation-delay: ${t.delay}s;
            animation-timing-function: ${i.easing};
            animation-fill-mode: both;
            ${n.mask && a?.makeStyles ? a.makeStyles(n.mask, e) : ``}
        }
    `
  );
}
function $r(e) {
  return e.type === `spring`;
}
function ei(e) {
  return e.durationBasedSpring
    ? { duration: e.duration * 1e3, bounce: e.bounce }
    : { stiffness: e.stiffness, damping: e.damping, mass: e.mass };
}
function ti({ exit: e = ny, enter: t }) {
  let n = document.createElement(`style`);
  n.id = ty;
  let r = `
        @media (prefers-reduced-motion) {
            ::view-transition-group(*),
            ::view-transition-old(*),
            ::view-transition-new(*) {
                animation: none !important;
            }
        }
    `;
  ((e.mask || t.mask || e.opacity || t.opacity || e.transition.delay || t.transition.delay) &&
    (r += `
            ::view-transition-old(*),
            ::view-transition-new(*) {
                mix-blend-mode: normal;
            }
        `),
    (r += `
        ::view-transition-old(*),
        ::view-transition-new(*) {
            backface-visibility: hidden;
        }
    `),
    (r += Qr(`exit`, e)),
    (r += Qr(`enter`, t)),
    (n.textContent = r),
    document.head.appendChild(n));
}
function ni() {
  jt(() => {
    Ue.render(() => {
      performance.mark(`framer-vt-remove`);
      let e = document.getElementById(ty);
      e && document.head.removeChild(e);
    });
  });
}
function ri() {
  return !!document.startViewTransition;
}
function ii(e) {
  return new Promise((t) => {
    Ue.render(() => {
      (performance.mark(`framer-vt-style`), ti(e), t());
    });
  });
}
async function ai(e, t, n) {
  if (!ri()) {
    e();
    return;
  }
  if ((await ii(t), n?.aborted)) return;
  performance.mark(`framer-vt`);
  let r = document.startViewTransition(async () => {
    (performance.mark(`framer-vt-freeze`),
      !n?.aborted && (n?.addEventListener(`abort`, () => r.skipTransition()), await e()));
  });
  return (
    r.updateCallbackDone
      .then(() => {
        performance.mark(`framer-vt-unfreeze`);
      })
      .catch(ry),
    Promise.all([r.ready, r.finished])
      .then(() => {
        (performance.mark(`framer-vt-finished`), ni());
      })
      .catch(ry),
    r
  );
}
function oi() {
  let e = Ur(),
    t = M(void 0);
  return (
    h(() => {
      t.current &&= (t.current(), void 0);
    }),
    C(
      (n, r, i, a) => {
        let o = Wr(n, r, e);
        if (o) {
          let e = new Promise((e) => {
            t.current = e;
          });
          return ai(
            async () => {
              (i(), await e);
            },
            o,
            a
          );
        }
        i();
      },
      [e]
    )
  );
}
function si(e, t) {
  jt(() => {
    let n = document.querySelector(`link[rel='canonical']`);
    if (!n) return;
    let r = new URL(e, t);
    ((r.search = ``), n.setAttribute(`href`, r.toString()));
  });
}
function ci(e, t) {
  jt(() => {
    let n = document.querySelector(`link[rel='canonical'][data-framer-generated-canonical]`);
    if (
      !e ||
      document.querySelector(`link[rel='canonical']:not([data-framer-generated-canonical])`)
    ) {
      n?.remove();
      return;
    }
    let r = new URL(e, t ?? document.baseURI);
    ((r.search = ``), (r.hash = ``));
    let i = n ?? document.createElement(`link`);
    (i.setAttribute(`rel`, `canonical`),
      i.setAttribute(`data-framer-generated-canonical`, ``),
      i.setAttribute(`href`, r.toString()),
      document.head.append(i));
  });
}
function li(e) {
  jt(() => {
    let t = Array.from(
      document.querySelectorAll(`link[rel='alternate'][hreflang][data-framer-generated-hreflang]`)
    );
    if (document.querySelector(`link[rel='canonical']:not([data-framer-generated-canonical])`)) {
      for (let e of t) e.remove();
      return;
    }
    let n = /* @__PURE__ */ new Map();
    for (let e of t) {
      let t = e.getAttribute(`hreflang`);
      t && n.set(t, e);
    }
    let r = /* @__PURE__ */ new Set();
    for (let { href: t, hrefLang: i } of e) {
      r.add(i);
      let e = n.get(i) ?? document.createElement(`link`);
      (e.setAttribute(`rel`, `alternate`),
        e.setAttribute(`data-framer-generated-hreflang`, ``),
        e.setAttribute(`href`, t),
        e.setAttribute(`hreflang`, i),
        document.head.append(e));
    }
    for (let e of t) {
      let t = e.getAttribute(`hreflang`);
      (!t || !r.has(t)) && e.remove();
    }
  });
}
function ui(e, t, r, i = n) {
  i(() => {
    let t = async (e) => (await zv({ ...r, continueAfter: `paint` }), e()),
      n = t(e);
    return () => {
      (async () => {
        let e = await n;
        e && t(e);
      })();
    };
  }, t);
}
function di(e) {
  let t = M(/* @__PURE__ */ new Set());
  return (
    ui(
      () => {
        for (let e of t.current) e();
        t.current.clear();
      },
      void 0,
      { priority: `user-blocking` }
    ),
    C(
      (n) => {
        let r,
          i = new Promise((e) => {
            ((r = e), t.current.add(e));
          });
        if (!e) return { promise: i, measureDetail: n, ignore: null };
        let a = `${e}-start`,
          o = `${e}-end`,
          s = !1;
        return (
          performance.mark(a),
          i
            .finally(() => {
              s || (performance.mark(o), performance.measure(e, { start: a, end: o, detail: n }));
            })
            .catch((e) => {
              console.error(e);
            }),
          {
            promise: i,
            measureDetail: n,
            ignore: () => {
              ((s = !0), r && (t.current.delete(r), r()));
            },
          }
        );
      },
      [e]
    )
  );
}
function fi(e) {
  return V(e) && `routeId` in e;
}
function pi(e = P.history.state) {
  return fi(e) ? e : void 0;
}
function mi(e) {
  return e?.entryId;
}
function hi(e) {
  ay = e;
}
function gi() {
  return ay;
}
function _i() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
function vi(e, t) {
  return yi(e, mi(e) ?? mi(t));
}
function yi(e, t = _i()) {
  return { ...e, entryId: t };
}
function bi(e, t) {
  (performance.mark(`framer-history-replace`), hi(vi(e, pi())), t && si(t, P.location.href));
  let n =
    !t || t === P.location.href
      ? P.History.prototype.replaceState.bind(P.history)
      : P.history.replaceState.bind(P.history);
  try {
    n(ay, ``, t);
  } catch {}
}
function xi(e) {
  (performance.mark(`framer-history-replace`),
    hi(yi(e)),
    History.prototype.replaceState.call(P.history, ay, ``, void 0));
}
function Si(e, t) {
  (performance.mark(`framer-history-push`), hi(yi(e)), si(t, P.location.href), Vr());
  try {
    P.history.pushState(ay, ``, t);
  } catch {}
}
function Ci({
  disabled: e,
  routes: t,
  routeId: r,
  initialPathVariables: i,
  initialLocaleId: a,
  initialContentLocaleId: o,
  initialCanonicalPathVariables: s,
}) {
  let c = M(!1),
    l = M();
  return (
    n(() => {
      if (e || c.current) return;
      c.current = !0;
      let n = pi();
      if (n && t[n.routeId]?.page) {
        let e = performance.getEntriesByType?.(`navigation`)[0];
        if (e?.type === `back_forward` && new URL(e.name).pathname !== P.location.pathname) {
          l.current = n;
          return;
        }
      }
      performance.mark(`framer-history-set-initial-state`);
      let u = P.location.hash ? P.location.hash.slice(1) : void 0;
      bi({
        ...n,
        routeId: r,
        hash: u,
        pathVariables: i,
        localeId: a,
        contentLocaleId: o,
        canonicalPathVariables: s,
      });
    }, []),
    l
  );
}
function wi(e, t, r, i) {
  let a = oi(),
    o = di(`framer-route-change`),
    { onHistoryTraversal: s, usesCustomScrollRestoration: c } = e,
    l = c ? `manual` : `after-transition`,
    u = M(void 0),
    d = C(() => {
      (u.current?.resolve(), (u.current = void 0));
    }, []),
    f = C(
      async ({ state: e }) => {
        if (!fi(e)) return;
        let n = o({ popstate: !0 }),
          i = Pn();
        (n.promise.finally(i), mi(gi()) !== (mi(e) ?? mi(pi())) && s(), hi(e));
        let {
            routeId: c,
            hash: u,
            pathVariables: f,
            localeId: p,
            contentLocaleId: m,
            canonicalPathVariables: h,
          } = e,
          g = z(u) ? u : P.location.hash ? P.location.hash.slice(1) : void 0,
          _ = !1,
          v = () => {
            _ ||=
              (r(
                c,
                z(p) ? p : void 0,
                g,
                P.location.pathname + P.location.search + P.location.hash,
                V(f) ? f : void 0,
                m,
                h,
                !0,
                n,
                !1
              ),
              !0);
          },
          y = l === `after-transition`;
        (await Promise.resolve(a(t.current, c, v))
          .then((e) => e?.updateCallbackDone)
          .catch(v)
          .finally(() => {
            y || d();
          }),
          await n.promise,
          y && d(),
          await P.navigation?.transition?.finished.catch(Dt),
          iy(),
          si(P.location.href));
      },
      [t, o, s, d, r, a, l]
    ),
    p = C(
      (e) => {
        if (e.navigationType !== `traverse` || !e.canIntercept) return;
        let t = e.destination?.getState();
        fi(t) &&
          e.intercept({
            async handler() {
              (await new Promise((e, t) => {
                u.current = { resolve: e, reject: t };
              }),
                (u.current = void 0));
            },
            scroll: l,
          });
      },
      [l]
    );
  n(() => {
    if (
      (P.addEventListener(`popstate`, f),
      oy && P.navigation.addEventListener(`navigate`, p),
      i?.current)
    ) {
      let e = i.current;
      ((i.current = void 0), f({ state: e }));
    }
    return () => {
      (P.removeEventListener(`popstate`, f), oy && P.navigation.removeEventListener(`navigate`, p));
    };
  }, [f, i, p]);
}
async function Ti(e) {
  return (
    (await fetch(e, { method: `HEAD`, redirect: `manual` })).type === `opaqueredirect` &&
    ((P.location.href = P.location.origin + e), !0)
  );
}
function Ei() {
  let e = rr();
  return C((t) => Di({ ...t, collectionUtils: e }), [e]);
}
async function Di({ sitePrefix: e, ...t }) {
  let n = await jr(t);
  if (n) {
    try {
      localStorage.preferredLocale = t.nextLocale.code;
    } catch {}
    try {
      if (!z(n.path)) throw Error(`Expected result.path to be a string`);
      if (
        (n.isMissingInLocale ||
          (t.route.includedLocales && !t.route.includedLocales.includes(t.nextLocale.id))) &&
        (await Ti(e + n.path))
      )
        return;
    } catch {}
    return n;
  }
}
function Oi(e) {
  let t = M(Promise.resolve()),
    n = M(),
    r = C(
      (r) => {
        if (r.navigationType === `traverse` || !r.canIntercept) return;
        let i = n.current;
        (i?.signal.addEventListener(`abort`, () => {
          i.abort(`user aborted`);
        }),
          r.intercept({ handler: () => t.current, scroll: e ? `manual` : `after-transition` }));
      },
      [e]
    );
  return C(
    (e, i, a) => {
      oy
        ? ((t.current = e),
          (n.current = i),
          P.navigation.addEventListener(`navigate`, r),
          a?.(),
          e.finally(() => {
            t.current === e &&
              ((n.current = void 0), P.navigation.removeEventListener(`navigate`, r));
          }))
        : a?.();
    },
    [r]
  );
}
function ki(e) {
  let t = 0,
    n = e.length;
  for (; t < n && e[t] === `-`;) t++;
  for (; n > t && e[n - 1] === `-`;) n--;
  return e.slice(t, n);
}
function Ai(e) {
  return ki(e.trim().toLowerCase().replace(sy, `-`));
}
function ji({ children: e, value: t }) {
  return /* @__PURE__ */ O(ly.Provider, { value: t, children: e });
}
function Mi() {
  return S(ly);
}
function Ni(e, t) {
  let n = A(() => ({ inputs: t, result: e() }))[0],
    r = M(!0),
    i = M(n),
    a =
      r.current || (t && i.current.inputs && wn(t, i.current.inputs, !1))
        ? i.current
        : { inputs: t, result: e() };
  return (
    h(() => {
      ((r.current = !1), (i.current = a));
    }, [a]),
    a.result
  );
}
function Pi(e, t) {
  return Ni(() => e, t);
}
function Fi() {
  return P.location.search;
}
function Ii() {
  return ``;
}
function Li(e) {
  return (
    dy.add(e),
    P.addEventListener(`popstate`, e),
    () => {
      (dy.delete(e), P.removeEventListener(`popstate`, e));
    }
  );
}
function Ri() {
  for (let e of dy) e();
}
function zi({ children: e, routerRenderKey: t, currentRouteId: n, isNavigationCommitPending: r }) {
  let i = Mi() === `preview`,
    [a, o] = A({ routeId: n, search: `` });
  i && a.routeId !== n && o({ routeId: n, search: `` });
  let s = a.search,
    c = M(t);
  uy(() => {
    c.current = t;
  }, [t]);
  let d = l(Li, Fi, Ii),
    f = N(d),
    p = t !== N(t),
    m = i ? s : p ? d : f,
    h = C(
      async (e) => {
        if (i) {
          u(() => {
            o((t) =>
              t.routeId === n
                ? { routeId: n, search: e(new URLSearchParams(t.search)).toString() }
                : t
            );
          });
          return;
        }
        let a = r(),
          s = t;
        if ((await zv({ continueAfter: `paint` }), a || r() || c.current !== s)) return;
        let l = pi();
        if (!l) return;
        let d = new URL(P.location.href),
          f = e(d.searchParams).toString();
        d.search = f;
        let p = l.queryParamBackAnchorSearch,
          m = P.location.search.slice(1),
          h = p === void 0 && f !== m,
          g = p !== void 0 && f === p,
          _ = { ...l, queryParamBackAnchorSearch: g ? void 0 : (p ?? (h ? m : void 0)) },
          v = d.toString();
        (h || g ? Si(_, v) : bi(_, v), Ri());
      },
      [n, r, i, t]
    ),
    g = Ni(() => ({ urlSearchParams: new URLSearchParams(m), replaceSearchParams: h }), [m, h]);
  return /* @__PURE__ */ O(fy.Provider, { value: g, children: e });
}
function Bi(e, t) {
  if (!e.startsWith(`/`) || !t.startsWith(`/`))
    throw Error(`from/to paths are expected to be absolute`);
  let [n] = Vi(e),
    [r, i] = Vi(t),
    a = Hi(n, r);
  return (
    a === `` && (a = `.`),
    !a.startsWith(`.`) && !a.startsWith(`/`) && (a = `./` + a),
    a + `/` + i
  );
}
function Vi(e) {
  let t = e.lastIndexOf(`/`);
  return [e.substring(0, t + 1), e.substring(t + 1)];
}
function Hi(e, t) {
  if (e === t || ((e = `/` + Ui(e)), (t = `/` + Ui(t)), e === t)) return ``;
  let n = e.length,
    r = n - 1,
    i = t.length - 1,
    a = r < i ? r : i,
    o = -1,
    s = 0;
  for (; s < a; s++) {
    let n = hy(e, 1 + s);
    if (n !== hy(t, 1 + s)) break;
    n === my && (o = s);
  }
  if (s === a) {
    if (i > a) {
      if (hy(t, 1 + s) === my) return _y(t, 1 + s + 1);
      if (s === 0) return _y(t, 1 + s);
    } else r > a && (hy(e, 1 + s) === my ? (o = s) : s === 0 && (o = 0));
  }
  let c = ``;
  for (s = 1 + o + 1; s <= n; ++s)
    (s === n || hy(e, s) === my) && (c += c.length === 0 ? `..` : `/..`);
  return `${c}${_y(t, 1 + o)}`;
}
function Ui(e) {
  let t = ``,
    n = 0,
    r = -1,
    i = 0,
    a = 0;
  for (let o = 0; o <= e.length; ++o) {
    if (o < e.length) a = hy(e, o);
    else if (yy(a)) break;
    else a = my;
    if (yy(a)) {
      if (r !== o - 1 && i !== 1) {
        if (i === 2) {
          if (t.length < 2 || n !== 2 || hy(t, t.length - 1) !== py || hy(t, t.length - 2) !== py) {
            if (t.length > 2) {
              let e = gy(t, vy);
              (e === -1 ? ((t = ``), (n = 0)) : ((t = _y(t, 0, e)), (n = t.length - 1 - gy(t, vy))),
                (r = o),
                (i = 0));
              continue;
            }
            if (t.length !== 0) {
              ((t = ``), (n = 0), (r = o), (i = 0));
              continue;
            }
          }
        } else
          (t.length > 0 ? (t += `${vy}${_y(e, r + 1, o)}`) : (t = _y(e, r + 1, o)),
            (n = o - r - 1));
      }
      ((r = o), (i = 0));
    } else a === py && i !== -1 ? ++i : (i = -1);
  }
  return t;
}
function Wi(e) {
  if (!e) return ``;
  let t;
  try {
    t = new URL(e);
  } catch {
    return ``;
  }
  return t.pathname === `/` || P.location.origin !== t.origin
    ? ``
    : t.pathname.endsWith(`/`)
      ? t.pathname.slice(0, -1)
      : t.pathname;
}
function Gi(e, t) {
  let n = e.replace(Vv, (e, n) => t[n] ?? e);
  if (!n.includes(`:`)) return n;
}
function Ki(e, t, n) {
  let r = Object.assign({}, t.elements, n);
  if (e.startsWith(`:`)) {
    let n = e.slice(1),
      i = t.elementPatterns?.[n];
    if (i) return Gi(i, r);
  }
  if (e.includes(`:`)) return Gi(e, r);
  let i = t.elements?.[e];
  return i ? Gi(i, r) : e;
}
function qi(
  e,
  {
    currentRoutePath: t,
    currentRoutePathLocalized: n,
    currentPathVariables: r,
    hash: i,
    pathVariables: a,
    hashVariables: o,
    relative: s = !0,
    preserveQueryParams: c,
    onlyHash: l = !1,
    siteCanonicalURL: u,
    localeId: d,
    localeSlug: f,
  }
) {
  let p;
  if ((i && e && (p = Ki(i, e, o)), l)) return p ?? ``;
  let m = t ?? `/`;
  (n && d && (m = n[d] ?? m), r && (m = m.replace(Vv, (e, t) => String(r[t] || e))));
  let h = (d ? e?.pathLocalized?.[d] : void 0) ?? e?.path ?? `/`;
  a && (h = h.replace(Vv, (e, t) => String(a[t] || e)));
  let g = !!(m === h && p),
    _ = !g && a !== void 0 && t !== void 0 && e?.path !== void 0 && t === e.path && m !== h;
  if (s) {
    if (g) return `#${p}`;
    if (by.has(m) && P !== void 0) {
      let e = Wi(u);
      h = Bi(P.location.pathname, e + h);
    } else h = Bi(m, h);
  } else h = Ar(h, f);
  let v = g || _;
  return ((c || v) && (h = Dr(h, v)), p && (h = `${h}#${p}`), h);
}
function Ji(e, t) {
  let n = document.currentScript?.parentElement;
  n &&
    n.addEventListener(`submit`, (r) => {
      n.hasAttribute(e) || (r.preventDefault(), n.setAttribute(t, ``));
    });
}
function Yi() {
  return `(${Ji.toString()})("${Cy}","${wy}")`;
}
function Xi(e, t) {
  h(() => {
    let n = e.current;
    if (!n || (n.setAttribute(Cy, ``), !n.hasAttribute(wy))) return;
    n.removeAttribute(wy);
    let r = !1;
    return (
      queueMicrotask(() => {
        r || (n.reportValidity() && t(n));
      }),
      () => {
        r = !0;
      }
    );
  }, []);
}
function Zi() {
  let e = new Event(`change`, { bubbles: !0 });
  return ((e[xy] = 1), e);
}
function Qi() {
  let e = new MouseEvent(`click`, { bubbles: !0 });
  return ((e[xy] = 1), e);
}
function $i(e) {
  return e instanceof HTMLInputElement && (e.type === `checkbox` || e.type === `radio`)
    ? `checked`
    : `value`;
}
function ea(e) {
  return xy in e && e[xy] === 1;
}
function ta(e) {
  return Sy in e.nativeEvent && e.nativeEvent[Sy] === 1;
}
function na(e) {
  let t = M(!1),
    n = M(null),
    r = l(Mt, Pt, Ty);
  return (
    h(() => {
      if (!r) return;
      let i = n.current;
      if (t.current || !i) return;
      t.current = !0;
      let a = $i(i),
        o = i[a];
      if (o === (a === `checked` ? !!e : e)) return;
      if (i.type === `radio` && o === !0) {
        ((i.checked = !1), i.dispatchEvent(Qi()));
        return;
      }
      if (a === `checked`) {
        let e = Qi();
        ((e[Sy] = 1), i.dispatchEvent(e), i.dispatchEvent(Qi()));
        return;
      }
      if (i.nodeName === `SELECT`) {
        i.dispatchEvent(Zi());
        return;
      }
      let s = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(i), a)?.set;
      if (!s) return;
      s.call(i, ``);
      let c = Zi();
      ((c[Sy] = 1),
        i.dispatchEvent(c),
        queueMicrotask(() => {
          (s.call(i, o), i.dispatchEvent(Zi()));
        }));
    }, [r]),
    n
  );
}
function ra() {
  if (!Ey) return;
  ((Oy = !0), performance.mark(`framer-react-event-handling-start`));
  let e = { capture: !0 },
    t = document.body;
  Ey.forEach((n) => t.addEventListener(n, Dy, e));
}
function ia() {
  return (
    h(() => {
      if (!Oy || !Ey) return;
      let e = { capture: !0 },
        t = document.body;
      (Ey.forEach((n) => t.removeEventListener(n, Dy, e)),
        (Ey = void 0),
        performance.mark(`framer-react-event-handling-end`));
    }, []),
    null
  );
}
function aa(e) {
  let t = !1;
  return function (...n) {
    if (!t) return ((t = !0), e.apply(this, n));
  };
}
function oa(e, t, n) {
  try {
    performance.measure(e, t, n);
  } catch (t) {
    console.warn(`Could not measure ${e}`, t);
  }
}
function sa() {
  ((Ay = new ky()), Ay.render.markStart());
}
function ca() {
  (c(() => {
    Ay?.useInsertionEffects.markRouterStart();
  }, []),
    n(() => {
      Ay?.useLayoutEffects.markRouterStart();
    }, []),
    h(() => {
      Ay?.useEffects.markRouterStart();
    }, []));
}
function la() {
  (c(() => {
    (Ay?.render.markEnd(), Ay?.useInsertionEffects.markStart());
  }, []),
    n(() => {
      (Ay?.useLayoutEffects.markStart(),
        document.visibilityState === `visible`
          ? Ue.read(() => {
              (Ay?.browserRendering.requestAnimationFrame.markStart(),
                Ay?.unattributedHydrationOverhead.measure());
            })
          : (jy = !0));
    }, []),
    h(() => {
      (Ay?.useEffects.markStart(),
        Ay?.browserRendering.hasStarted ||
          (Ay?.mutationEffects.measure(), Ay?.useEffects.markAreSynchronous()));
    }, []));
}
function ua() {
  (c(() => {
    Ay?.useInsertionEffects.markEnd();
  }, []),
    n(() => {
      (Ay?.useLayoutEffects.markEnd(),
        !(jy || document.visibilityState !== `visible`) &&
          Ue.read(() => {
            (Ay?.browserRendering.requestAnimationFrame.markEnd(),
              zv().then(() => {
                Ay?.browserRendering.layoutStylePaint.markEnd();
              }));
          }));
    }, []),
    h(() => {
      Ay?.useEffects.markEnd();
    }, []));
}
function da() {
  return (la(), null);
}
function fa() {
  return (ua(), null);
}
function pa(e, t) {
  let n = { style: t, "data-framer-root": `` };
  return f.isValidElement(e) ? f.cloneElement(e, n) : /* @__PURE__ */ O(e, { ...n });
}
function ma() {
  return Fy;
}
function ha(e) {
  if (Iy?.lastRoutes !== e) {
    let t = {},
      n = {},
      r = [],
      i = {},
      a = e;
    for (let r in e) {
      let i = e[r];
      H(i, `route must be defined`);
      let { path: a, pathLocalized: o } = i;
      if (a && ((t[a] = { path: a, depth: va(a), routeId: r }), o))
        for (let e in o) {
          let t = o[e];
          H(t, `localizedPath must be defined`);
          let i = va(t),
            a = (n[e] ||= {});
          a[t] = { path: t, depth: i, routeId: r };
        }
    }
    ((r = Object.values(t)), r.sort(({ depth: e }, { depth: t }) => t - e));
    for (let e in n) {
      let t = n[e];
      if (!t) continue;
      let r = Object.values(t);
      (r.sort(({ depth: e }, { depth: t }) => t - e), (i[e] = r));
    }
    Iy = { pathRoutes: t, pathRoutesLocalized: n, paths: r, pathsLocalized: i, lastRoutes: a };
  }
  return {
    pathRoutes: Iy.pathRoutes,
    paths: Iy.paths,
    pathRoutesLocalized: Iy.pathRoutesLocalized,
    pathsLocalized: Iy.pathsLocalized,
  };
}
function ga(e, t, n = !0, r = ma()) {
  return _a(e, t, r, n);
}
function _a(e, t, n, r = !0) {
  let { pathRoutes: i, paths: a, pathRoutesLocalized: o, pathsLocalized: s } = ha(e),
    c,
    l,
    u = !1;
  if (n.length > 0) {
    let e = t.split(`/`).find(Boolean);
    if (
      (e &&
        ((c = n.find(({ slug: t }) => t === e)),
        c && ((l = c.id), (t = t.substring(c.slug.length + 1)), (u = !0))),
      !l)
    ) {
      let e = n.find(({ slug: e }) => e === ``);
      e && (l = e.id);
    }
  }
  if (l && u) {
    let e = o[l],
      n = e ? e[t] : void 0;
    if (n) {
      let e = ya(t, n.path);
      if (e.isMatch) return { routeId: n.routeId, localeId: l, pathVariables: e.pathVariables };
    }
  }
  let d = i[t];
  if (d) {
    let e = ya(t, d.path);
    if (e.isMatch) return { routeId: d.routeId, localeId: l, pathVariables: e.pathVariables };
  }
  if (l && u) {
    let e = s[l];
    if (e)
      for (let { path: n, routeId: r } of e) {
        let e = ya(t, n);
        if (e.isMatch) return { routeId: r, localeId: l, pathVariables: e.pathVariables };
      }
  }
  for (let { path: e, routeId: n } of a) {
    let r = ya(t, e);
    if (r.isMatch) return { routeId: n, localeId: l, pathVariables: r.pathVariables };
  }
  if (!r) throw Error(`No exact match found for path`);
  let f = i[`/`];
  if (f) return { routeId: f.routeId, localeId: l };
  let p = Object.keys(e)[0];
  if (!p) throw Error(`Router should not have undefined routes`);
  return { routeId: p, localeId: l };
}
function va(e) {
  let t = e.replace(/^\/|\/$/gu, ``);
  return t === `` ? 0 : t.split(`/`).length;
}
function ya(e, t) {
  let n = [],
    r = ba(t).replace(Vv, (e, t) => (n.push(t), `([^/]+)`)),
    i = RegExp(r + `$`),
    a = e.match(i);
  if (!a) return { isMatch: !1 };
  if (a.length === 1) return { isMatch: !0 };
  let o = {},
    s = a.slice(1);
  for (let e = 0; e < n.length; ++e) {
    let t = n[e];
    if (t === void 0) continue;
    let r = s[e],
      i = o[t];
    if (i) {
      if (i !== r) return { isMatch: !1 };
    } else {
      if (r === void 0) throw Error(`Path variable values cannot be undefined`);
      o[t] = r;
    }
  }
  return { isMatch: !0, pathVariables: o };
}
function ba(e) {
  return e.replace(/[|\\{}()[\]^$+*?.]/gu, `\\$&`).replace(/-/gu, `\\x2d`);
}
async function xa({
  routes: e,
  routeId: t,
  pathVariables: n,
  localeId: r,
  locales: i,
  collectionUtils: a,
}) {
  let o = e[t],
    s = i ?? [],
    c = { get: tr(a) },
    l = s.find(({ id: e }) => e === $_),
    u = s.find(({ id: e }) => e === (r ?? `default`)) ?? null,
    d = (
      o?.collectionId
        ? Mr({ activeLocale: u, collectionUtils: c, currentRoute: o, pathVariables: n })
        : Promise.resolve(void 0)
    )
      .then((e) => e ?? null)
      .catch(
        (e) => (console.error(st(`Failed to resolve the initial collection item id.`, e)), null)
      );
  return {
    ...(await Pr({
      activeLocale: u,
      defaultLocale: l,
      collectionUtilsCache: c,
      locales: s,
      pathVariables: n,
      route: o,
      routeId: t,
    })),
    collectionItemId: d,
  };
}
function Sa(e) {
  return e.startsWith(`"`) && e.endsWith(`"`) ? e.slice(1, -1) : e;
}
function Ca(e) {
  let t = /* @__PURE__ */ new Map();
  if (!e) return t;
  for (let n of e.split(`,`)) {
    let [e, ...r] = n.split(`;`),
      i = e?.trim().toLowerCase();
    if (!i) continue;
    let a = ``;
    for (let e of r) {
      let t = e.indexOf(`=`);
      t !== -1 && e.slice(0, t).trim().toLowerCase() === `desc` && (a = Sa(e.slice(t + 1).trim()));
    }
    t.set(i, a);
  }
  return t;
}
function wa(e, t) {
  let n = e.toLowerCase(),
    r = Ca(t).get(n);
  if (r !== void 0) return { name: n, description: r };
}
function Ta(e) {
  if (P === void 0 || typeof performance > `u` || !(`PerformanceServerTiming` in P)) return;
  let t = performance.getEntriesByType(`navigation`)[0]?.serverTiming;
  if (!t || t.length === 0) return;
  let n = t.find((t) => t.name === e);
  if (n) return { name: n.name, description: n.description };
}
function Ea() {
  let e = Ta(`abtests`);
  return new URLSearchParams(e?.description);
}
function Da(e, t, n) {
  let r = e[n];
  if (!r) return;
  let i = r.abTestingParentId ?? n,
    a = e[i];
  if (!a) return;
  let { abTestingParentId: o, ...s } = r,
    c = a.elements || r.elements ? { ...a.elements, ...r.elements } : void 0,
    l =
      a.elementPatterns || r.elementPatterns
        ? { ...a.elementPatterns, ...r.elementPatterns }
        : void 0;
  e[i] = {
    ...s,
    includedLocales: a.includedLocales,
    elements: c,
    elementPatterns: l,
    abTestingVariantId: n,
    abTestingVariantName: i === n ? `control` : r.abTestingVariantName,
    abTestId: t,
  };
}
function Oa(e, t) {
  for (let [n, r] of t) Da(e, n, r);
}
function ka(e) {
  for (let t in e) e[t]?.abTestingParentId && delete e[t];
}
function Aa(e) {
  let t = /* @__PURE__ */ new Map();
  for (let n in e) {
    let r = e[n]?.abTestingVariantId;
    r && !e[r] && t.set(r, n);
  }
  return (e) => t.get(e) ?? e;
}
function ja(e, t) {
  if (!e[t] || !e[t].abTestingParentId) return;
  let n = e[t].abTestingParentId,
    r = e[n],
    { abTestingParentId: i, ...a } = e[t],
    o = r?.elements || a.elements ? { ...r?.elements, ...a.elements } : void 0,
    s =
      r?.elementPatterns || a.elementPatterns
        ? { ...r?.elementPatterns, ...a.elementPatterns }
        : void 0;
  e[n] = {
    ...a,
    includedLocales: r?.includedLocales,
    elements: o,
    elementPatterns: s,
    abTestingVariantId: t,
  };
}
function Ma(e, t) {
  if ((t && ja(e, t), P === void 0)) return t;
  let n = t;
  if (t) {
    let r = e[t]?.abTestingParentId;
    r && (n = r);
  }
  return (Oa(e, Ea()), ka(e), n);
}
function Na(e) {
  (h(() => {
    if (e.robots) {
      let t = document.querySelector(`meta[name="robots"]`);
      t
        ? t.setAttribute(`content`, e.robots)
        : ((t = document.createElement(`meta`)),
          t.setAttribute(`name`, `robots`),
          t.setAttribute(`content`, e.robots),
          document.head.appendChild(t));
    }
  }, [e.robots]),
    c(() => {
      ((document.title = e.title || ``),
        e.viewport &&
          document.querySelector(`meta[name="viewport"]`)?.setAttribute(`content`, e.viewport));
    }, [e.title, e.viewport]));
}
function Pa(e, ...t) {
  Ly.has(e) || (Ly.add(e), console.warn(e, ...t));
}
function Fa(e, t, n) {
  Pa(`Deprecation warning: ${e} will be removed in version ${t}${n ? `, use ${n} instead` : ``}.`);
}
function Ia(e) {
  return (
    typeof e == `object` &&
    !!e &&
    By in e &&
    e[By] instanceof Function &&
    Vy in e &&
    e[Vy] instanceof Function
  );
}
function La(e, t) {
  return {
    interpolate(e, n) {
      let r = e.get(),
        i = n.get(),
        a = zy(r);
      return (e) => {
        let n = t.interpolate(r, i)(e);
        return (a.set(n), a);
      };
    },
    difference(e, n) {
      let r = e.get();
      return t.difference(r, n.get());
    },
  };
}
function Ra(e, t) {
  let n = 10 ** Math.round(Math.abs(t));
  return Math.round(e * n) / n;
}
function za(e, t) {
  return t === 0 ? Math.round(e) : ((t -= t | 0), t < 0 && (t = 1 - t), Math.round(e - t) + t);
}
function Ba(e) {
  return Math.round(e * 2) / 2;
}
function Va(e, t) {
  return { x: e, y: t };
}
function Ha(e, t, n, r = !1) {
  let [i, a] = t,
    [o, s] = n,
    c = a - i;
  if (c === 0) return (s + o) / 2;
  let l = s - o;
  if (l === 0) return o;
  let u = o + ((e - i) / c) * l;
  if (r === !0) {
    if (o < s) {
      if (u < o) return o;
      if (u > s) return s;
    } else {
      if (u > o) return o;
      if (u < s) return s;
    }
  }
  return u;
}
function Ua(e) {
  return !Number.isNaN(e) && Number.isFinite(e);
}
function Wa(e) {
  let t = Ga(e);
  return t === void 0 ? 0 : e.includes(`%`) ? t / 100 : t;
}
function Ga(e) {
  let t = /\d?\.?\d+/u.exec(e);
  if (t) return Number(t[0]);
}
function Ka(e, t, n) {
  return (
    (Gy.rgb_r = e / 255),
    (Gy.rgb_g = t / 255),
    (Gy.rgb_b = n / 255),
    Gy.rgbToHsluv(),
    { h: Gy.hsluv_h, s: Gy.hsluv_s, l: Gy.hsluv_l }
  );
}
function qa(e, t, n, r = 1) {
  return (
    (Gy.hsluv_h = e),
    (Gy.hsluv_s = t),
    (Gy.hsluv_l = n),
    Gy.hsluvToRgb(),
    { r: Gy.rgb_r * 255, g: Gy.rgb_g * 255, b: Gy.rgb_b * 255, a: r }
  );
}
function Ja(e, t, n, r) {
  let i = Math.round(e),
    a = Math.round(t * 100),
    o = Math.round(n * 100);
  return r === void 0 || r === 1
    ? `hsv(` + i + `, ` + a + `%, ` + o + `%)`
    : `hsva(` + i + `, ` + a + `%, ` + o + `%, ` + r + `)`;
}
function Ya(e, t, n) {
  return {
    r: Ua(e) ? no(e, 255) * 255 : 0,
    g: Ua(t) ? no(t, 255) * 255 : 0,
    b: Ua(n) ? no(n, 255) * 255 : 0,
  };
}
function Xa(e, t, n, r) {
  let i = [
    ao(Math.round(e).toString(16)),
    ao(Math.round(t).toString(16)),
    ao(Math.round(n).toString(16)),
  ];
  return r &&
    i[0].charAt(0) === i[0].charAt(1) &&
    i[1].charAt(0) === i[1].charAt(1) &&
    i[2].charAt(0) === i[2].charAt(1)
    ? i[0].charAt(0) + i[1].charAt(0) + i[2].charAt(0)
    : i.join(``);
}
function Za(e, t, n) {
  let r,
    i,
    a = no(e, 255),
    o = no(t, 255),
    s = no(n, 255),
    c = Math.max(a, o, s),
    l = Math.min(a, o, s),
    u = (i = r = (c + l) / 2);
  if (c === l) u = i = 0;
  else {
    let e = c - l;
    switch (((i = r > 0.5 ? e / (2 - c - l) : e / (c + l)), c)) {
      case a:
        u = (o - s) / e + (o < s ? 6 : 0);
        break;
      case o:
        u = (s - a) / e + 2;
        break;
      case s:
        u = (a - o) / e + 4;
    }
    u /= 6;
  }
  return { h: u * 360, s: i, l: r };
}
function Qa(e, t, n) {
  return (
    n < 0 && (n += 1),
    n > 1 && --n,
    n < 1 / 6 ? e + (t - e) * 6 * n : n < 1 / 2 ? t : n < 2 / 3 ? e + (t - e) * (2 / 3 - n) * 6 : e
  );
}
function $a(e, t, n) {
  let r, i, a;
  if (((e = no(e, 360)), (t = no(t * 100, 100)), (n = no(n * 100, 100)), t === 0)) r = i = a = n;
  else {
    let o = n < 0.5 ? n * (1 + t) : n + t - n * t,
      s = 2 * n - o;
    ((r = Qa(s, o, e + 1 / 3)), (i = Qa(s, o, e)), (a = Qa(s, o, e - 1 / 3)));
  }
  return { r: r * 255, g: i * 255, b: a * 255 };
}
function eo(e, t, n) {
  ((e = no(e, 255)), (t = no(t, 255)), (n = no(n, 255)));
  let r = Math.max(e, t, n),
    i = Math.min(e, t, n),
    a = r - i,
    o = 0,
    s = r === 0 ? 0 : a / r,
    c = r;
  if (r === i) o = 0;
  else {
    switch (r) {
      case e:
        o = (t - n) / a + (t < n ? 6 : 0);
        break;
      case t:
        o = (n - e) / a + 2;
        break;
      case n:
        o = (e - t) / a + 4;
    }
    o /= 6;
  }
  return { h: o, s, v: c };
}
function to(e, t, n) {
  ((e = no(e, 360) * 6), (t = no(t * 100, 100)), (n = no(n * 100, 100)));
  let r = Math.floor(e),
    i = e - r,
    a = n * (1 - t),
    o = n * (1 - i * t),
    s = n * (1 - (1 - i) * t),
    c = r % 6,
    l = [n, o, a, a, s, n][c],
    u = [s, n, n, o, a, a][c],
    d = [a, a, s, n, n, o][c];
  return { r: l * 255, g: u * 255, b: d * 255 };
}
function no(e, t) {
  let n, r;
  if (((n = typeof t == `string` ? parseFloat(t) : t), typeof e == `string`)) {
    ro(e) && (e = `100%`);
    let t = io(e);
    ((r = Math.min(n, Math.max(0, parseFloat(e)))), t && (r = Math.floor(r * n) / 100));
  } else r = e;
  return Math.abs(r - n) < 1e-6 ? 1 : (r % n) / n;
}
function ro(e) {
  return typeof e == `string` && e.includes(`.`) && parseFloat(e) === 1;
}
function io(e) {
  return typeof e == `string` && e.includes(`%`);
}
function ao(e) {
  return e.length === 1 ? `0` + e : `` + e;
}
function oo(e) {
  if (e.includes(`gradient(`) || e.includes(`var(`)) return !1;
  let t = e
      .replace(/^[\s,#]+/u, ``)
      .trimEnd()
      .toLowerCase(),
    n = Uy[t];
  if ((n && (t = n), t === `transparent`)) return { r: 0, g: 0, b: 0, a: 0, format: `name` };
  let r;
  return (r = Ky.rgb.exec(t))
    ? {
        r: parseInt(r[1] ?? ``),
        g: parseInt(r[2] ?? ``),
        b: parseInt(r[3] ?? ``),
        a: 1,
        format: `rgb`,
      }
    : (r = Ky.rgba.exec(t))
      ? {
          r: parseInt(r[1] ?? ``),
          g: parseInt(r[2] ?? ``),
          b: parseInt(r[3] ?? ``),
          a: parseFloat(r[4] ?? ``),
          format: `rgb`,
        }
      : (r = Ky.hsl.exec(t))
        ? { h: parseInt(r[1] ?? ``), s: Wa(r[2] ?? ``), l: Wa(r[3] ?? ``), a: 1, format: `hsl` }
        : (r = Ky.hsla.exec(t))
          ? {
              h: parseInt(r[1] ?? ``),
              s: Wa(r[2] ?? ``),
              l: Wa(r[3] ?? ``),
              a: parseFloat(r[4] ?? ``),
              format: `hsl`,
            }
          : (r = Ky.hsv.exec(t))
            ? { h: parseInt(r[1] ?? ``), s: Wa(r[2] ?? ``), v: Wa(r[3] ?? ``), a: 1, format: `hsv` }
            : (r = Ky.hsva.exec(t))
              ? {
                  h: parseInt(r[1] ?? ``),
                  s: Wa(r[2] ?? ``),
                  v: Wa(r[3] ?? ``),
                  a: parseFloat(r[4] ?? ``),
                  format: `hsv`,
                }
              : (r = Ky.hex8.exec(t))
                ? {
                    r: so(r[1] ?? ``),
                    g: so(r[2] ?? ``),
                    b: so(r[3] ?? ``),
                    a: co(r[4] ?? ``),
                    format: n ? `name` : `hex`,
                  }
                : (r = Ky.hex6.exec(t))
                  ? {
                      r: so(r[1] ?? ``),
                      g: so(r[2] ?? ``),
                      b: so(r[3] ?? ``),
                      a: 1,
                      format: n ? `name` : `hex`,
                    }
                  : (r = Ky.hex4.exec(t))
                    ? {
                        r: so(`${r[1]}${r[1]}`),
                        g: so(`${r[2]}${r[2]}`),
                        b: so(`${r[3]}${r[3]}`),
                        a: co(r[4] + `` + r[4]),
                        format: n ? `name` : `hex`,
                      }
                    : (r = Ky.hex3.exec(t))
                      ? {
                          r: so(`${r[1]}${r[1]}`),
                          g: so(`${r[2]}${r[2]}`),
                          b: so(`${r[3]}${r[3]}`),
                          a: 1,
                          format: n ? `name` : `hex`,
                        }
                      : !1;
}
function so(e) {
  return parseInt(e, 16);
}
function co(e) {
  return so(e) / 255;
}
function lo(e) {
  let t = qy.exec(e);
  if (!t) return null;
  let { r: n = `0`, g: r = `0`, b: i = `0`, a } = t.groups ?? {};
  return { r: parseFloat(n), g: parseFloat(r), b: parseFloat(i), a: a ? parseFloat(a) : 1 };
}
function uo(e = 0) {
  let t = Math.abs(e);
  return t <= 0.04045 ? e / 12.92 : (Math.sign(e) || 1) * ((t + 0.055) / 1.055) ** 2.4;
}
function fo({ r: e, g: t, b: n, a: r }) {
  return { r: uo(e), g: uo(t), b: uo(n), a: r };
}
function po(e = 0) {
  let t = Math.abs(e);
  return t > 0.0031308 ? (Math.sign(e) || 1) * (1.055 * t ** (1 / 2.4) - 0.055) : e * 12.92;
}
function mo({ r: e, g: t, b: n, a: r }) {
  return { r: po(e), g: po(t), b: po(n), a: r };
}
function ho({ r: e, g: t, b: n, a: r }) {
  let i = Math.max(e, t, n),
    a = Math.min(e, t, n),
    o = { h: 0, s: i === 0 ? 0 : 1 - a / i, v: i, a: r };
  return (
    i - a !== 0 &&
      (o.h =
        (i === e
          ? (t - n) / (i - a) + (t < n ? 6 : 0)
          : i === t
            ? (n - e) / (i - a) + 2
            : (e - t) / (i - a) + 4) * 60),
    o
  );
}
function go(e) {
  return (e %= 360) < 0 ? e + 360 : e;
}
function _o({ h: e = 0, s: t = 0, v: n = 0, a: r = 1 }) {
  let i = go(e),
    a = Math.abs(((i / 60) % 2) - 1);
  switch (Math.floor(i / 60)) {
    case 0:
      return { r: n, g: n * (1 - t * a), b: n * (1 - t), a: r };
    case 1:
      return { r: n * (1 - t * a), g: n, b: n * (1 - t), a: r };
    case 2:
      return { r: n * (1 - t), g: n, b: n * (1 - t * a), a: r };
    case 3:
      return { r: n * (1 - t), g: n * (1 - t * a), b: n, a: r };
    case 4:
      return { r: n * (1 - t * a), g: n * (1 - t), b: n, a: r };
    case 5:
      return { r: n, g: n * (1 - t), b: n * (1 - t * a), a: r };
    default:
      return { r: n * (1 - t), g: n * (1 - t), b: n * (1 - t), a: r };
  }
}
function vo(e) {
  return Zy(Xy(e));
}
function yo(e) {
  return Yy(Jy(e));
}
function bo(e) {
  return Qy.srgbFromValue(e);
}
function xo(e, t, n, r = 1) {
  let i;
  return (
    typeof e == `number` &&
    !Number.isNaN(e) &&
    typeof t == `number` &&
    !Number.isNaN(t) &&
    typeof n == `number` &&
    !Number.isNaN(n)
      ? (i = wo({ r: e, g: t, b: n, a: r }))
      : typeof e == `string`
        ? (i = So(e))
        : typeof e == `object` &&
          (i =
            e.hasOwnProperty(`r`) && e.hasOwnProperty(`g`) && e.hasOwnProperty(`b`)
              ? wo(e)
              : To(e)),
    i
  );
}
function So(e) {
  let t = oo(e);
  if (t) return t.format === `hsl` ? To(t) : t.format === `hsv` ? Co(t) : wo(t);
}
function Co(e) {
  let t = to(e.h, e.s, e.v);
  return { ...Za(t.r, t.g, t.b), ...t, format: `rgb`, a: e.a === void 0 ? 1 : Eo(e.a) };
}
function wo(e) {
  let t = Ya(e.r, e.g, e.b);
  return { ...Za(t.r, t.g, t.b), ...t, format: `rgb`, a: e.a === void 0 ? 1 : Eo(e.a) };
}
function To(e) {
  let t,
    n,
    r,
    i = { r: 0, g: 0, b: 0 },
    a = { h: 0, s: 0, l: 0 };
  return (
    (t = Ua(e.h) ? e.h : 0),
    (t = (t + 360) % 360),
    (n = Ua(e.s) ? e.s : 1),
    typeof e.s == `string` && (n = Ga(e.s)),
    (r = Ua(e.l) ? e.l : 0.5),
    typeof e.l == `string` && (r = Ga(e.l)),
    (i = $a(t, n, r)),
    (a = { h: t, s: n, l: r }),
    { ...i, ...a, a: e.a === void 0 ? 1 : e.a, format: `hsl` }
  );
}
function Eo(e) {
  return ((e = parseFloat(e)), e < 0 && (e = 0), (Number.isNaN(e) || e > 1) && (e = 1), e);
}
function Do({ children: e }) {
  if (S(db).top) return e;
  let t = M({
      byId: {},
      byName: {},
      byLastId: {},
      byPossibleId: {},
      byLastName: {},
      byLayoutId: {},
      count: { byId: {}, byName: {} },
    }),
    n = M({ byId: {}, byName: {}, byLastId: {}, byPossibleId: {}, byLastName: {}, byLayoutId: {} }),
    r = M(/* @__PURE__ */ new Set()),
    i = C(({ id: e, name: i, duplicatedFrom: a }) => {
      if (!e) return null;
      let o = r.current,
        s = i ? `byName` : `byId`,
        c = t.current[s][e];
      if (c) return c;
      let l = i || e;
      if (!a && !o.has(l) && (!t.current.byLayoutId[l] || t.current.byLayoutId[l] === l))
        return (
          t.current.count[s][l] === void 0 &&
            ((t.current.count[s][l] = 0), (t.current.byLayoutId[l] = l), (n.current[s][e] = l)),
          o.add(l),
          l
        );
      let u;
      if (a?.length)
        for (let r = a.length - 1; r >= 0; r--) {
          let c = a[r];
          H(!!c, `duplicatedId must be defined`);
          let l = t.current[s][c],
            d = t.current.byLastId[c];
          if (d && !u) {
            let e = t.current.byLayoutId[d],
              n = !e || e === i;
            d && !o.has(d) && (!i || n) && (u = [d, c]);
          }
          let f = l ? t.current.byLayoutId[l] : void 0,
            p = !f || f === i;
          if (l && !o.has(l) && (!i || p))
            return ((n.current[s][e] = l), (n.current.byLastId[c] = l), o.add(l), l);
        }
      let d = t.current.byLastId[e];
      if (d && !o.has(d)) return (o.add(d), (n.current.byId[e] = d), d);
      if (u) {
        let [t, r] = u;
        return ((n.current[s][e] = t), (n.current.byLastId[r] = t), o.add(t), t);
      }
      let f = t.current.byPossibleId[e];
      if (f && !o.has(f)) return (o.add(f), (n.current.byId[e] = f), f);
      let p = a?.[0],
        m = i || p || e,
        { layoutId: h, value: g } = Oo(m, (t.current.count[s][m] ?? -1) + 1, o);
      if (((t.current.count[s][m] = g), (n.current[s][e] = h), a?.length && !i)) {
        let e = a[a.length - 1];
        if ((e && (n.current.byLastId[e] = h), a.length > 1))
          for (let e = 0; e < a.length - 1; e++) {
            let t = a[e];
            t !== void 0 && (n.current.byPossibleId[t] || (n.current.byPossibleId[t] = h));
          }
      }
      return ((n.current.byLayoutId[h] = l), o.add(h), h);
    }, []),
    a = C(() => {
      ((t.current = {
        byId: { ...t.current.byId, ...n.current.byId },
        byLastId: { ...t.current.byLastId, ...n.current.byLastId },
        byPossibleId: { ...t.current.byPossibleId, ...n.current.byPossibleId },
        byName: { ...t.current.byName, ...n.current.byName },
        byLastName: { ...t.current.byLastName, ...n.current.byLastName },
        byLayoutId: { ...t.current.byLayoutId, ...n.current.byLayoutId },
        count: { ...t.current.count, byName: {} },
      }),
        (n.current = {
          byId: {},
          byName: {},
          byLastId: {},
          byPossibleId: {},
          byLastName: {},
          byLayoutId: {},
        }),
        r.current.clear());
    }, []),
    o = M({ getLayoutId: i, persistLayoutIdCache: a, top: !0, enabled: !0 }).current;
  return /* @__PURE__ */ O(db.Provider, { value: o, children: e });
}
function Oo(e, t, n) {
  let r = t,
    i = r ? `${e}-${r}` : e;
  for (; n.has(i);) (r++, (i = `${e}-${r}`));
  return { layoutId: i, value: r };
}
function ko({ enabled: e = !0, ...t }) {
  let n = S(db),
    r = s(() => ({ ...n, enabled: e }), [e]);
  return /* @__PURE__ */ O(db.Provider, { ...t, value: r });
}
function Ao(e) {
  let t = M(null);
  return (t.current === null && (t.current = e()), t.current);
}
function jo(e) {
  let { error: t, file: n } = e,
    r = n ? `Error in ${Mo(n)}` : `Error`,
    i = t instanceof Error ? t.message : `` + t;
  return /* @__PURE__ */ k(`div`, {
    style: pb,
    children: [
      /* @__PURE__ */ O(`div`, { className: `text`, style: hb, children: r }),
      i && /* @__PURE__ */ O(`div`, { className: `text`, style: gb, children: i }),
    ],
  });
}
function Mo(e) {
  return e.startsWith(`./`) ? e.replace(`./`, ``) : e;
}
function No() {
  let e = W.current();
  return e === W.canvas || e === W.export;
}
function Po() {
  let [e] = A(() => No());
  return e;
}
/**
 * @license Emotion v11.0.0
 * MIT License
 *
 * Copyright (c) Emotion team and other contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
function Fo(e) {
  let t = Object.create(Object.prototype);
  return (n) => (t[n] === void 0 && (t[n] = e(n)), t[n]);
}
function Io() {
  return {
    backgroundRepeat: `repeat`,
    backgroundPosition: `left top`,
    backgroundSize: `64px auto`,
    backgroundImage: ot(wb.imagePlaceholderSvg),
  };
}
function Lo(e) {
  switch (e) {
    case `fit`:
      return `contain`;
    case `stretch`:
      return `fill`;
    default:
      return `cover`;
  }
}
function Ro(e, t) {
  let n = e ?? `center`,
    r = t ?? `center`;
  return n === `center` && r === `center` ? `center` : n + ` ` + r;
}
function zo(e) {
  return {
    display: `block`,
    width: `100%`,
    height: `100%`,
    ...Eb,
    objectPosition: Ro(e.positionX, e.positionY),
    objectFit: Lo(e.fit),
  };
}
function Bo(e) {
  let t = f.useRef(e ? `auto` : `async`),
    n = C((e) => {
      ((t.current = `auto`), (e.decoding = `auto`));
    }, []),
    r = C(
      (e) => {
        n(e.currentTarget);
      },
      [n]
    ),
    i = C(
      (e) => {
        e?.complete && n(e);
      },
      [n]
    );
  return { decoding: t.current, onImageLoad: r, onImageMount: i };
}
function Vo({
  image: e,
  containerSize: t,
  nodeId: n,
  alt: r,
  draggable: i,
  avoidAsyncDecoding: a,
}) {
  let o = wb.useImageSource(e, t, n),
    s = zo(e),
    { decoding: c, onImageLoad: l, onImageMount: u } = Bo(a);
  return /* @__PURE__ */ O(`img`, {
    suppressHydrationWarning: !0,
    ref: u,
    decoding: c,
    fetchpriority: e.fetchPriority,
    loading: e.loading,
    width: e.pixelWidth,
    height: e.pixelHeight,
    sizes: e.srcSet ? e.sizes : void 0,
    srcSet: e.srcSet,
    src: o,
    onLoad: l,
    alt: r ?? e.alt ?? ``,
    style: s,
    draggable: i,
  });
}
function Ho({ image: e, containerSize: t, nodeId: n }) {
  let r = f.useRef(null),
    i = wb.useImageElement(e, t, n),
    a = zo(e);
  return (
    f.useLayoutEffect(() => {
      let e = r.current;
      if (e !== null)
        return (
          e.appendChild(i),
          () => {
            e.removeChild(i);
          }
        );
    }, [i]),
    Object.assign(i.style, a),
    /* @__PURE__ */ O(`div`, { ref: r, style: { display: `contents`, ...Eb } })
  );
}
function Uo({ nodeId: e, image: t, containerSize: n }) {
  let r = f.useRef(null),
    i = wb.useImageSource(t, n, e);
  return (
    f.useLayoutEffect(() => {
      let n = r.current;
      if (n === null) return;
      let a = zo(t);
      wb.renderOptimizedCanvasImage(n, i, a, e);
    }, [e, t, i]),
    /* @__PURE__ */ O(`div`, { ref: r, style: { display: `contents`, ...Eb } })
  );
}
function Wo({ layoutId: e, image: t, ...n }) {
  e && (e += `-background`);
  let r = null,
    i = !!e,
    a = null;
  if (z(t.src)) {
    if (t.fit === `tile` && t.pixelWidth && t.pixelHeight) {
      let e = B(t.backgroundSize) ? t.backgroundSize : 1,
        n = { width: Math.round(e * t.pixelWidth), height: Math.round(e * t.pixelHeight) },
        o = Ba(e * (t.pixelWidth / 2)),
        s = wb.useImageSource(t, n);
      ((r = {
        ...Db,
        backgroundImage: `url(${s})`,
        backgroundRepeat: `repeat`,
        backgroundPosition: Ro(t.positionX, t.positionY),
        opacity: void 0,
        border: 0,
        backgroundSize: `${o}px auto`,
      }),
        (a = null),
        (i = !0));
    } else
      a =
        W.current() === W.canvas
          ? wb.canRenderOptimizedCanvasImage(wb.useImageSource(t))
            ? /* @__PURE__ */ O(Uo, { image: t, ...n })
            : /* @__PURE__ */ O(Ho, { image: t, ...n })
          : /* @__PURE__ */ O(Vo, { image: t, avoidAsyncDecoding: W.current() === W.export, ...n });
  }
  let o = a ? Db : (r ?? { ...Db, ...Io() });
  return i
    ? /* @__PURE__ */ O(We.div, {
        layoutId: e,
        style: o,
        "data-framer-background-image-wrapper": !0,
        children: a,
      })
    : /* @__PURE__ */ O(`div`, {
        style: o,
        "data-framer-background-image-wrapper": !0,
        children: a,
      });
}
function Go(e, t, n = !0) {
  let { borderWidth: r, borderStyle: i, borderColor: a } = e;
  if (!r) return;
  let o, s, c, l;
  (typeof r == `number`
    ? (o = s = c = l = r)
    : ((o = r.top || 0), (s = r.bottom || 0), (c = r.left || 0), (l = r.right || 0)),
    (o !== 0 || s !== 0 || c !== 0 || l !== 0) &&
      (n && o === s && o === c && o === l
        ? (t.border = `${o}px ${i} ${a}`)
        : ((t.borderStyle = e.borderStyle),
          (t.borderColor = e.borderColor),
          (t.borderTopWidth = `${o}px`),
          (t.borderBottomWidth = `${s}px`),
          (t.borderLeftWidth = `${c}px`),
          (t.borderRightWidth = `${l}px`))));
}
function Ko(e) {
  let t = e.layoutId ? `${e.layoutId}-border` : void 0;
  if (!e.borderWidth) return null;
  let n = {
    position: `absolute`,
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    ...Eb,
    pointerEvents: `none`,
  };
  return e.border
    ? ((n.border = e.border), /* @__PURE__ */ O(We.div, { style: n }))
    : (Go(e, n, !1), /* @__PURE__ */ O(We.div, { "data-frame-border": !0, style: n, layoutId: t }));
}
function qo(e, t) {
  let { _forwardedOverrideId: n, _forwardedOverrides: r, id: i } = t,
    a = n ?? i,
    o = r && a ? r[a] : void 0;
  return (o && typeof o == `string` && (e = { ...e, src: o }), e);
}
function Jo(e) {
  let { background: t, image: n } = e;
  if (n !== void 0 && t && !kb.isImageObject(t)) return;
  let r = null;
  if (((r = z(n) ? { alt: ``, src: n } : zy.get(t, null)), kb.isImageObject(r))) return qo(r, e);
}
function Yo(e) {
  return !e || (!Object.keys(e).length && e.constructor === Object);
}
function Xo(e) {
  return typeof e != `string` && typeof e != `number`;
}
function Zo(e) {
  return e != null && typeof e != `boolean` && !Yo(e);
}
function q(e) {
  return Number.isFinite(e);
}
function Qo(e) {
  return (Math.PI / 180) * e;
}
function $o(e) {
  return $e(e) ? !1 : e === 2 || e === 5;
}
function es(e) {
  if (typeof e == `string`) {
    let t = e.trim();
    if (t === `auto`) return 2;
    if (t.endsWith(`fr`)) return 3;
    if (t.endsWith(`%`)) return 1;
    if (t.endsWith(`vw`) || t.endsWith(`vh`)) return 4;
  }
  return 0;
}
function ts(e, t, n, r) {
  if (typeof t == `string`) {
    if (t.endsWith(`%`) && n)
      switch (e) {
        case `maxWidth`:
        case `minWidth`:
          return (parseFloat(t) / 100) * n.width;
        case `maxHeight`:
        case `minHeight`:
          return (parseFloat(t) / 100) * n.height;
      }
    if (t.endsWith(`vh`)) {
      if (!r) return ns(e);
      switch (e) {
        case `maxWidth`:
        case `minWidth`:
          return (parseFloat(t) / 100) * r.width;
        case `maxHeight`:
        case `minHeight`:
          return (parseFloat(t) / 100) * r.height;
      }
    }
    return parseFloat(t);
  }
  return t;
}
function ns(e) {
  switch (e) {
    case `minWidth`:
    case `minHeight`:
      return -1 / 0;
    case `maxWidth`:
    case `maxHeight`:
      return 1 / 0;
    default:
      U(e, `unknown constraint key`);
  }
}
function rs(e, t, n, r) {
  return (
    t.minHeight && (e = Math.max(ts(`minHeight`, t.minHeight, n, r), e)),
    t.maxHeight && (e = Math.min(ts(`maxHeight`, t.maxHeight, n, r), e)),
    e
  );
}
function is(e, t, n, r) {
  return (
    t.minWidth && (e = Math.max(ts(`minWidth`, t.minWidth, n, r), e)),
    t.maxWidth && (e = Math.min(ts(`maxWidth`, t.maxWidth, n, r), e)),
    e
  );
}
function as(e, t, n, r, i) {
  let a = is(q(e) ? e : Pb, n, r, i),
    o = rs(q(t) ? t : Fb, n, r, i);
  return (
    q(n.aspectRatio) &&
      n.aspectRatio > 0 &&
      (q(n.left) && q(n.right)
        ? (o = a / n.aspectRatio)
        : (q(n.top) && q(n.bottom)) || n.widthType === 0
          ? (a = o * n.aspectRatio)
          : (o = a / n.aspectRatio)),
    { width: a, height: o }
  );
}
function os(e, t) {
  return !q(e) || !q(t) ? null : e + t;
}
function ss(e) {
  return (
    typeof e.right == `string` ||
    typeof e.bottom == `string` ||
    (typeof e.left == `string` && (!e.center || e.center === `y`)) ||
    (typeof e.top == `string` && (!e.center || e.center === `x`))
  );
}
function cs(e) {
  return !e._constraints || ss(e) ? !1 : e._constraints.enabled;
}
function ls(e) {
  let { size: t } = e,
    { width: n, height: r } = e;
  return (
    q(t) && (n === void 0 && (n = t), r === void 0 && (r = t)),
    q(n) && q(r) ? { width: n, height: r } : null
  );
}
function us(e) {
  let t = ls(e);
  if (t === null) return null;
  let { left: n, top: r } = e;
  return q(n) && q(r) ? { x: n, y: r, ...t } : null;
}
function ds(e, t, n = !0) {
  if (e.positionFixed || e.positionAbsolute) return null;
  let r = t === 1 || t === 2;
  if (!cs(e) || r) return us(e);
  let i = fs(e),
    a = ps(t),
    o = a ? { sizing: a, positioning: a, viewport: null } : null;
  return Nb.toRect(i, o, null, n, null);
}
function fs(e) {
  let { left: t, right: n, top: r, bottom: i, center: a, _constraints: o, size: s } = e,
    { width: c, height: l } = e;
  (c === void 0 && (c = s), l === void 0 && (l = s));
  let { aspectRatio: u, autoSize: d } = o,
    f = Mb.quickfix({
      left: q(t),
      right: q(n),
      top: q(r),
      bottom: q(i),
      widthType: es(c),
      heightType: es(l),
      aspectRatio: u || null,
      fixedSize: d === !0,
    }),
    p = null,
    m = null,
    h = 0,
    g = 0;
  if (f.widthType !== 0 && typeof c == `string`) {
    let e = parseFloat(c);
    c.endsWith(`fr`) ? ((h = 3), (p = e)) : c === `auto` ? (h = 2) : ((h = 1), (p = e / 100));
  } else c !== void 0 && typeof c != `string` && (p = c);
  if (f.heightType !== 0 && typeof l == `string`) {
    let e = parseFloat(l);
    l.endsWith(`fr`)
      ? ((g = 3), (m = e))
      : l === `auto`
        ? (g = 2)
        : ((g = 1), (m = parseFloat(l) / 100));
  } else l !== void 0 && typeof l != `string` && (m = l);
  let _ = 0.5,
    v = 0.5;
  return (
    (a === !0 || a === `x`) && ((f.left = !1), typeof t == `string` && (_ = parseFloat(t) / 100)),
    (a === !0 || a === `y`) && ((f.top = !1), typeof r == `string` && (v = parseFloat(r) / 100)),
    {
      left: f.left ? t : null,
      right: f.right ? n : null,
      top: f.top ? r : null,
      bottom: f.bottom ? i : null,
      widthType: h,
      heightType: g,
      width: p,
      height: m,
      aspectRatio: f.aspectRatio || null,
      centerAnchorX: _,
      centerAnchorY: v,
      minHeight: e.minHeight,
      maxHeight: e.maxHeight,
      minWidth: e.minWidth,
      maxWidth: e.maxWidth,
    }
  );
}
function ps(e) {
  return e === 0 || e === 1 || e === 2 ? null : e;
}
function ms() {
  return f.useContext(Ib).parentSize;
}
function hs(e) {
  return typeof e == `object`;
}
function gs(e) {
  return hs(e) ? e.width : e;
}
function _s(e) {
  return hs(e) ? e.height : e;
}
function vs(e, t) {
  return /* @__PURE__ */ O(Lb, { parentSize: t, children: e });
}
function ys(e) {
  return ds(e, ms(), !0);
}
function bs({ width: e, height: t }) {
  return e === `auto` || e === `min-content` || t === `auto` || t === `min-content`;
}
function xs(e) {
  if (e) {
    if (e.pixelHeight && e.pixelWidth) return { width: e.pixelWidth, height: e.pixelHeight };
    if (e.src === void 0) return { width: 1, height: 1 };
  }
}
function Ss(e) {
  return e && e !== `search` && e !== `slot` && e !== `template` ? We[e] : We.div;
}
function Cs() {
  return !1;
}
function ws() {
  return lt() ? W.preview : W.current();
}
function Ts() {
  return (Gb ??= import("./chunk.Dx7DFzqq.BHtairq9.mjs").then((e) => {
    if (((Kb = e.getCombinedCSSRules), hr())) for (let e of Kb()) ut(e, void 0);
    return e;
  }));
}
function Es() {
  return Kb ? Kb() : (hr() && Ts(), []);
}
function Ds(e) {
  return Hb(e, Es, `framer-lib-combinedCSSRules`);
}
function Os(e, t, n) {
  ((e[`data-framer-layout-hint-center-x`] = t === !0 || t === `x` || void 0),
    (e[`data-framer-layout-hint-center-y`] = t === !0 || t === `y` || void 0),
    (e[`data-framer-layout-hint-x`] = n?.x),
    (e[`data-framer-layout-hint-y`] = n?.y));
}
function ks(e, t) {
  let n = {};
  return (
    W.current() === W.canvas &&
      Os(n, qb ? e : void 0, {
        x: typeof t?.x == `number` ? t.x : void 0,
        y: typeof t?.y == `number` ? t.y : void 0,
      }),
    n
  );
}
function As(e) {
  return e.replace(/^id_/u, ``).replace(/\\/gu, ``);
}
function js(e, t) {
  if (!t && ((t = e.children), !t)) return { props: e, children: t };
  let { _forwardedOverrides: n } = e;
  return (
    n &&
      (t = f.Children.map(t, (e) =>
        f.isValidElement(e) ? f.cloneElement(e, { _forwardedOverrides: n }) : e
      )),
    { props: e, children: t }
  );
}
function Ms(e) {
  return (t, n) =>
    e === !0
      ? `translate(-50%, -50%) ${n}`
      : e === `x`
        ? `translateX(-50%) ${n}`
        : e === `y`
          ? `translateY(-50%) ${n}`
          : n || `none`;
}
function Ns(e, { specificLayoutId: t, postfix: n } = {}) {
  let { name: r, layoutIdKey: i, duplicatedFrom: a, __fromCodeComponentNode: o = !1, drag: c } = e,
    { getLayoutId: l, enabled: u } = S(db);
  return s(() => {
    if (!u) return e.layoutId;
    let s = t || e.layoutId;
    if (!s && (c || !i || o)) return;
    let d = s || l({ id: i, name: r, duplicatedFrom: a });
    if (d) return n ? `${d}-${n}` : d;
  }, [u]);
}
function Ps() {
  let [e, t] = f.useState(0);
  return f.useCallback(() => t((e) => e + 1), []);
}
function Fs(e) {
  let t = Ps();
  h(() => {
    let n = e?.current;
    if (n)
      return (
        Xb?.observeElementWithCallback(e.current, t),
        () => {
          Xb?.unobserve(n);
        }
      );
  }, [e, t]);
}
function Is(e) {
  return [
    ...(e.firstElementChild &&
    e.firstElementChild.hasAttribute(`data-framer-size-compatibility-wrapper`)
      ? e.firstElementChild.children
      : e.children),
  ]
    .filter(Ls)
    .map(Rs);
}
function Ls(e) {
  return e instanceof HTMLBaseElement ||
    e instanceof HTMLHeadElement ||
    e instanceof HTMLLinkElement ||
    e instanceof HTMLMetaElement ||
    e instanceof HTMLScriptElement ||
    e instanceof HTMLStyleElement ||
    e instanceof HTMLTitleElement
    ? !1
    : e instanceof HTMLElement || e instanceof SVGElement;
}
function Rs(e) {
  if (!(e instanceof HTMLElement) || e.children.length === 0 || e.style.display !== `contents`)
    return e;
  let t = [...e.children].find(Ls);
  return t ? Rs(t) : e;
}
function zs(e, t, n = () => [], r = {}) {
  let { id: i, visible: a, _needsMeasure: o } = e,
    { skipHook: s = !1 } = r,
    c = S(Jb),
    l = W.current() === W.canvas;
  uy(() => {
    !l ||
      c ||
      s ||
      (t.current && i && a && o && wb.queueMeasureRequest(As(i), t.current, n(t.current)));
  });
}
function Bs(e) {
  let t = e.closest(`[data-framer-component-container]`);
  t && wb.queueMeasureRequest(As(t.id), t, Is(t));
}
function Vs(e) {
  e.willChange = `transform`;
  let t = W.current() === W.canvas;
  $b && t && (e.translateZ = Zb);
}
function Hs(e) {
  ((e.willChange = `transform`), Us(e, !0));
}
function Us(e, t) {
  let n = W.current() === W.canvas;
  if (!$b || !n) return;
  let r = (z(e.transform) && e.transform) || ``;
  t ? r.includes(Qb) || (e.transform = r + Qb) : (e.transform = r.replace(Qb, ``));
}
function Ws(e, t, n, r = !0) {
  if (!e) return;
  let i = _b(e.style),
    a = n || i[t],
    o = () => {
      Gs(a) && (i[t] = a);
    };
  ((i[t] = null), r ? Promise.resolve().then(o) : setTimeout(o, 0));
}
function Gs(e) {
  return z(e) || B(e) || et(e);
}
function Ks(e, t) {
  if (e.size < t) return;
  let n = Math.round(Math.random());
  for (let t of e.keys()) (++n & 1) != 1 && e.delete(t);
}
function qs(e, t, n, r) {
  let i = t.get(n);
  if (i) return i;
  Ks(t, e);
  let a = r(n);
  return (t.set(n, a), a);
}
function Js(e, t) {
  let n = [e, t];
  return rx.test(e) ? e : qs(1e3, ix, n, () => nx.multiplyAlpha(e, t));
}
function Ys(e, t = 1) {
  let n;
  return (
    (n =
      `stops` in e
        ? e.stops
        : [
            { value: e.start, position: 0 },
            { value: e.end, position: 1 },
          ]),
    t === 1 ? n : n.map((e) => ({ ...e, value: Js(e.value, t) }))
  );
}
function Xs(e, t) {
  let n = 0;
  return (
    Ys(e, t).forEach((e) => {
      n ^= tx(e.value) ^ e.position;
    }),
    n
  );
}
function Zs(e) {
  return ax.every((t) => t in e);
}
function Qs(e) {
  return ox.every((t) => t in e);
}
function $s({ background: e, backgroundColor: t }, n) {
  t
    ? typeof t == `string` || eb(t)
      ? (n.backgroundColor = t)
      : X.isColorObject(e) && (n.backgroundColor = e.initialValue || X.toRgbString(e))
    : e &&
      ((e = zy.get(e, null)),
      typeof e == `string` || eb(e)
        ? (n.background = e)
        : cx.isLinearGradient(e)
          ? (n.background = cx.toCSS(e))
          : ux.isRadialGradient(e)
            ? (n.background = ux.toCSS(e))
            : X.isColorObject(e) && (n.backgroundColor = e.initialValue || X.toRgbString(e)));
}
function J(e, t, n, r) {
  (r === void 0 && (r = t), e[t] !== void 0 && (n[r] = e[t]));
}
function ec(e) {
  return e ? e.left !== void 0 && e.right !== void 0 : !1;
}
function tc(e) {
  return e ? e.top !== void 0 && e.bottom !== void 0 : !1;
}
function nc(e) {
  if (!e) return {};
  let t = {};
  (e.preserve3d === !0
    ? (t.transformStyle = `preserve-3d`)
    : e.preserve3d === !1 && (t.transformStyle = `flat`),
    e.backfaceVisible === !0
      ? (t.backfaceVisibility = `visible`)
      : e.backfaceVisible === !1 && (t.backfaceVisibility = `hidden`),
    t.backfaceVisibility && (t.WebkitBackfaceVisibility = t.backfaceVisibility),
    e.perspective !== void 0 && (t.perspective = t.WebkitPerspective = e.perspective),
    e.__fromCanvasComponent ||
      (e.center === !0
        ? ((t.left = `50%`), (t.top = `50%`))
        : e.center === `x`
          ? (t.left = `50%`)
          : e.center === `y` && (t.top = `50%`)));
  let { cornerShape: n } = e;
  return (
    ge(n)
      ? (t.cornerShape = me(() => `superellipse(${n.get()})`))
      : n !== void 0 && (t.cornerShape = `superellipse(${n})`),
    J(e, `size`, t),
    J(e, `width`, t),
    J(e, `height`, t),
    J(e, `minWidth`, t),
    J(e, `minHeight`, t),
    J(e, `top`, t),
    J(e, `right`, t),
    J(e, `bottom`, t),
    J(e, `left`, t),
    J(e, `position`, t),
    J(e, `overflow`, t),
    J(e, `opacity`, t),
    e._border?.borderWidth || J(e, `border`, t),
    J(e, `borderRadius`, t),
    J(e, `radius`, t, `borderRadius`),
    J(e, `color`, t),
    J(e, `shadow`, t, `boxShadow`),
    J(e, `x`, t),
    J(e, `y`, t),
    J(e, `z`, t),
    J(e, `rotate`, t),
    J(e, `rotateX`, t),
    J(e, `rotateY`, t),
    J(e, `rotateZ`, t),
    J(e, `scale`, t),
    J(e, `scaleX`, t),
    J(e, `scaleY`, t),
    J(e, `skew`, t),
    J(e, `skewX`, t),
    J(e, `skewY`, t),
    J(e, `originX`, t),
    J(e, `originY`, t),
    J(e, `originZ`, t),
    $s(e, t),
    t
  );
}
function rc(e) {
  for (let t in e)
    if (
      t === `drag` ||
      t.startsWith(`while`) ||
      (typeof _b(e)[t] == `function` && t.startsWith(`on`) && !t.includes(`Animation`))
    )
      return !0;
  return !1;
}
function ic(e) {
  if (e.drag) return `grab`;
  for (let t in e) if (fx.has(t)) return `pointer`;
}
function ac(e) {
  return oc(e) ? !0 : e.style ? !!oc(e.style) : !1;
}
function oc(e) {
  return px in e && (e[px] === `scroll` || e[px] === `auto`);
}
function sc(e) {
  let {
      left: t,
      top: n,
      bottom: r,
      right: i,
      width: a,
      height: o,
      center: s,
      _constraints: c,
      size: l,
      widthType: u,
      heightType: d,
      positionFixed: f,
      positionAbsolute: p,
    } = e,
    m = Ne(e.minWidth),
    h = Ne(e.minHeight),
    g = Ne(e.maxWidth),
    _ = Ne(e.maxHeight);
  return {
    top: Ne(n),
    left: Ne(t),
    bottom: Ne(r),
    right: Ne(i),
    width: Ne(a),
    height: Ne(o),
    size: Ne(l),
    center: s,
    _constraints: c,
    widthType: u,
    heightType: d,
    positionFixed: f,
    positionAbsolute: p,
    minWidth: m,
    minHeight: h,
    maxWidth: g,
    maxHeight: _,
  };
}
function cc(e) {
  let t = S(Jb),
    { style: n, _initialStyle: r, __fromCanvasComponent: i, size: a } = e,
    o = sc(e),
    s = ys(o),
    c = {
      display: `block`,
      flex: n?.flex ?? `0 0 auto`,
      userSelect: W.current() === W.preview ? void 0 : `none`,
    };
  e.__fromCanvasComponent ||
    (c.backgroundColor = e.background === void 0 ? `rgba(0, 170, 255, 0.3)` : void 0);
  let l = !rc(e) && !e.__fromCanvasComponent && !ac(e),
    u = !e.style || !(`pointerEvents` in e.style);
  l && u && (c.pointerEvents = `none`);
  let d = f.Children.count(e.children) > 0 &&
      f.Children.toArray(e.children).every((e) => typeof e == `string` || typeof e == `number`) && {
        display: `flex`,
        alignItems: `center`,
        justifyContent: `center`,
        textAlign: `center`,
      },
    p = nc(e);
  (a === void 0 && !i && (ec(p) || (c.width = mx.width), tc(p) || (c.height = mx.height)),
    o.minWidth !== void 0 && (c.minWidth = o.minWidth),
    o.minHeight !== void 0 && (c.minHeight = o.minHeight));
  let m = {};
  (cs(o) &&
    s &&
    !bs(e) &&
    (m = { left: s.x, top: s.y, width: s.width, height: s.height, right: void 0, bottom: void 0 }),
    Object.assign(c, d, r, p, m, n),
    Object.assign(c, {
      overflowX: c.overflowX ?? c.overflow,
      overflowY: c.overflowY ?? c.overflow,
      overflow: void 0,
    }),
    ex.applyWillChange(e, c, !0));
  let h = c;
  c.transform || (h = { x: 0, y: 0, ...c });
  let g = No();
  return (
    e.positionSticky
      ? (!g || wb.isOnPageCanvas || t) &&
        ((h.position = `sticky`),
        (h.willChange = `transform`),
        (h.top = e.positionStickyTop),
        (h.right = e.positionStickyRight),
        (h.bottom = e.positionStickyBottom),
        (h.left = e.positionStickyLeft))
      : g &&
        (e.positionFixed
          ? (h.position = wb.isOnPageCanvas ? `fixed` : `absolute`)
          : e.positionAbsolute && (h.position = `absolute`)),
    `rotate` in h && h.rotate === void 0 && delete h.rotate,
    [h, s]
  );
}
function lc(e) {
  let t = {};
  for (let n in e)
    (te(n) || yb(n)) && !hx.has(n)
      ? (t[n] = _b(e)[n])
      : (n === `positionTransition` || n === `layoutTransition`) &&
        ((t.layout = !0),
        typeof _b(e)[n] != `boolean` && !e.transition && (t.transition = _b(e)[n]));
  return t;
}
function uc(e) {
  return `data-framer-name` in e;
}
function dc(e, t, n, r) {
  if (r) return n ? { width: n.width, height: n.height } : 1;
  let { _usesDOMRect: i } = e,
    { widthType: a = 0, heightType: o = 0, width: s, height: c } = t;
  return n && !i
    ? n
    : a === 0 && o === 0 && typeof s == `number` && typeof c == `number`
      ? { width: s, height: c }
      : i || e.positionFixed || e.positionAbsolute
        ? 2
        : 0;
}
function fc(e) {
  return /* @__PURE__ */ O(We.div, { layoutId: vx, style: xx, children: e.children });
}
function pc(e, t) {
  Ye(e) ? e(t) : mc(e) && (e.current = t);
}
function mc(e) {
  return V(e) && `current` in e;
}
function hc() {
  let e = Ao(() => /* @__PURE__ */ new Set()),
    t = Ao(() => /* @__PURE__ */ new Map());
  return Ao(() => (n, r) => ({
    get current() {
      return n.current;
    },
    set current(i) {
      i !== n.current &&
        ((n.current = i),
        r && r(i),
        t.forEach((e, t) => {
          e ? e() : t(null);
        }),
        i === null
          ? (t.clear(), e.clear())
          : e.forEach((e) => {
              let n = e(i);
              t.set(e, n);
            }));
    },
    observe(r) {
      e.add(r);
      let i = n.current;
      if (i) {
        let e = r(i);
        t.set(r, e);
      }
    },
    unobserve(n) {
      if (!n || (e.delete(n), !t.has(n))) return;
      let r = t.get(n);
      (r ? r() : n(null), t.delete(n));
    },
  }));
}
function gc(e) {
  let t = M(null),
    n = hc();
  return Ao(() => (mc(e) ? n(e) : Ye(e) ? n(t, e) : n(t)));
}
function _c(e, t, n) {
  let r = M(),
    i = M();
  (Ni(
    () => {
      i.current !== void 0 && (i.current = !0);
    },
    n ?? [{}]
  ),
    e &&
      i.current !== !1 &&
      ((i.current = !1), e.unobserve(r.current), e.observe(t), (r.current = t)));
}
function vc(e, t, n, r, i, a, o) {
  let s = e.get(t);
  return (
    (!s || s.root !== r?.current) &&
      ((s = new Sx({ root: r?.current, rootMargin: a, threshold: o })), e.set(t, s)),
    s.observeElementWithCallback(n, i),
    () => {
      s.unobserve(n);
    }
  );
}
function yc(e, t, n) {
  let r = Ao(() => `${n.rootMargin}`),
    i = S(Cx),
    { enabled: a, root: o, rootMargin: s, threshold: c } = n;
  _c(
    e,
    (e) => {
      if (a && e !== null) return vc(i, r, e, o, t, s, c);
    },
    [a, t, o, s, c]
  );
}
function bc(e, t, n) {
  let r = f.useRef({ isInView: !1, hasAnimatedOnce: !1 }),
    { enabled: i, animateOnce: a, threshold: o, rootMargin: s = `0px 0px 0px 0px` } = n,
    c = f.useCallback(
      (e) => {
        let { isInView: n, hasAnimatedOnce: i } = r.current,
          s = Sc(e, o?.y ?? 0);
        if (s && !n) {
          if (a && i) return;
          ((r.current.hasAnimatedOnce = !0), (r.current.isInView = !0), t(!0));
        } else if (!s && n) {
          if (((r.current.isInView = !1), a)) return;
          t(!1);
        }
      },
      [a, o?.y, t]
    );
  wx(e, c, { threshold: Tx, rootMargin: s, enabled: i ?? !0 });
}
function xc(e, t) {
  return t.height === 0 ? 0 : e.height / Math.min(t.height, Ft.innerHeight);
}
function Sc({ boundingClientRect: e, intersectionRect: t, isIntersecting: n }, r) {
  return e.height === 0 ? n : n && xc(t, e) >= r;
}
function Cc() {
  return /* @__PURE__ */ new Map();
}
function wc() {
  return Ao(Cc);
}
function Tc(e, t = []) {
  let { register: n, deregister: r } = S(Ax);
  h(() => {
    if (e) return (n(e), () => r(e));
  }, [n, r, ...t]);
}
function Ec(e, t) {
  return !(
    t.isCurrent === void 0 ||
    e.isCurrent !== t.isCurrent ||
    e.isPrevious !== t.isPrevious ||
    (t.isCurrent && e.isOverlayed !== t.isOverlayed)
  );
}
function Dc(e, t, n) {
  let r = { ...e };
  return (
    t &&
      (q(t.originX) && (r.originX = t.originX),
      q(t.originY) && (r.originY = t.originY),
      q(t.originZ) && (r.originZ = t.originZ)),
    n &&
      (q(n.originX) && (r.originX = n.originX),
      q(n.originY) && (r.originY = n.originY),
      q(n.originZ) && (r.originZ = n.originZ)),
    r
  );
}
function Oc(e) {
  if (!e || !(`rotateX` in e || `rotateY` in e || `z` in e)) return !1;
  let t = e.rotateX !== 0 || e.rotateY !== 0 || e.z !== 0,
    n =
      e?.transition?.rotateX.from !== 0 ||
      e?.transition?.rotateY.from !== 0 ||
      e?.transition?.z.from !== 0;
  return t || n;
}
function kc(e) {
  switch (e?.appearsFrom ? e.appearsFrom : `right`) {
    case `right`:
      return Ix.PushLeft;
    case `left`:
      return Ix.PushRight;
    case `bottom`:
      return Ix.PushUp;
    case `top`:
      return Ix.PushDown;
  }
}
function Ac(e) {
  switch (e?.appearsFrom ? e.appearsFrom : `bottom`) {
    case `right`:
      return Ix.OverlayLeft;
    case `left`:
      return Ix.OverlayRight;
    case `bottom`:
      return Ix.OverlayUp;
    case `top`:
      return Ix.OverlayDown;
  }
}
function jc(e) {
  switch (e?.appearsFrom ? e.appearsFrom : `bottom`) {
    case `right`:
      return Ix.FlipLeft;
    case `left`:
      return Ix.FlipRight;
    case `bottom`:
      return Ix.FlipUp;
    case `top`:
      return Ix.FlipDown;
  }
}
function Mc(e, t) {
  switch (t.type) {
    case `addOverlay`:
      return Pc(e, t.transition, t.component);
    case `removeOverlay`:
      return Fc(e);
    case `add`:
      return Ic(e, t.key, t.transition, t.component);
    case `remove`:
      return zc(e);
    case `update`:
      return Nc(e, t.key, t.component);
    case `back`:
      return Lc(e);
    case `forward`:
      return Rc(e);
    default:
      return;
  }
}
function Nc(e, t, n) {
  return { ...e, containers: { ...e.containers, [t]: n } };
}
function Pc(e, t, n) {
  let r = e.overlayStack[e.currentOverlay];
  if (r && r.component === n) return;
  let i = e.overlayItemId + 1,
    a = [...e.overlayStack, { key: `stack-${i}`, component: n, transition: t }];
  return {
    ...e,
    overlayStack: a,
    overlayItemId: i,
    currentOverlay: Math.max(0, Math.min(e.currentOverlay + 1, a.length - 1)),
    previousOverlay: e.currentOverlay,
  };
}
function Fc(e) {
  return { ...e, overlayStack: [], currentOverlay: -1, previousOverlay: e.currentOverlay };
}
function Ic(e, t, n, r) {
  (e.containers[t] || (e.containers[t] = r),
    (e.history = e.history.slice(0, e.current + 1)),
    (e.visualIndex = Math.max(e.history.length, 0)));
  let i = e.history[e.history.length - 1],
    a = i?.key === t;
  if (((e.overlayStack = []), a && e.currentOverlay > -1))
    return { ...e, currentOverlay: -1, previousOverlay: e.currentOverlay };
  if (a) return;
  let o = e.containerVisualIndex[t],
    s = e.containerIsRemoved[t],
    c = i?.key && n.withMagicMotion ? Wc(t, o, s, e.history) : !0;
  e.history.push({
    key: t,
    transition: n,
    visualIndex: c ? Math.max(e.visualIndex, 0) : e.containerVisualIndex[t],
  });
  let l = e.current + 1,
    u = e.current;
  for (let t in e.containerIndex)
    e.containerIndex[t] === l && (e.containerIndex[t] = Hc(t, e.history));
  e.containerIndex[t] = l;
  let { containerVisualIndex: d, containerIsRemoved: f } = Bc(e, t, c),
    p = Uc(l, u, e.history, e.containerIndex, e.transitionForContainer);
  return {
    ...e,
    current: l,
    previous: u,
    containerVisualIndex: d,
    containerIsRemoved: f,
    transitionForContainer: p,
    previousTransition: null,
    currentOverlay: -1,
    historyItemId: e.historyItemId + 1,
    previousOverlay: e.currentOverlay,
  };
}
function Lc(e) {
  let t = { ...e.containers },
    n = zc(e);
  if (n) return ((n.containers = t), n);
}
function Rc(e) {
  let t = e.history[e.current + 1];
  if (!t) return;
  let { key: n, transition: r, component: i } = t,
    a = [...e.history],
    o = Ic(e, n, r, i);
  if (o) return ((o.history = a), o);
}
function zc(e) {
  let t = e.history.slice(0, e.current + 1);
  if (t.length === 1) return;
  let n = t.pop();
  if (!n) return;
  let r = t[t.length - 1];
  (H(r, `The navigation history must have at least one component`),
    (e.containerIndex[r.key] = t.length - 1),
    t.every((e) => e.key !== n.key) && delete e.containers[n.key]);
  let i = e.current - 1,
    a = e.current,
    {
      containerIsRemoved: o,
      containerVisualIndex: s,
      previousTransition: c,
      visualIndex: l,
    } = Vc(e, r, n),
    u = Uc(i, a, e.history, e.containerIndex, e.transitionForContainer);
  return {
    ...e,
    current: i,
    previous: a,
    containerIsRemoved: o,
    containerVisualIndex: s,
    previousTransition: c,
    visualIndex: l,
    transitionForContainer: u,
  };
}
function Bc(e, t, n) {
  let r = {
    containerVisualIndex: { ...e.containerVisualIndex },
    containerIsRemoved: { ...e.containerIsRemoved },
  };
  if (n) ((r.containerVisualIndex[t] = e.history.length - 1), (r.containerIsRemoved[t] = !1));
  else {
    let n = e.containerVisualIndex[t];
    for (let [t, i] of Object.entries(e.containerVisualIndex))
      n !== void 0 && i > n && (r.containerIsRemoved[t] = !0);
  }
  return r;
}
function Vc(e, t, n) {
  let r = [t.key, n.key],
    i = e.history[e.history.length - 2],
    a = e.previousTransition === null ? null : { ...e.previousTransition },
    o = {
      containerIsRemoved: { ...e.containerIsRemoved },
      containerVisualIndex: { ...e.containerVisualIndex },
      previousTransition: a,
      visualIndex: e.visualIndex,
    };
  i && r.push(i.key);
  let s = e.containerVisualIndex[t.key],
    c = e.containerVisualIndex[n.key],
    l =
      (s !== void 0 && c !== void 0 && s <= c) ||
      (t.visualIndex !== void 0 && t.visualIndex < e.history.length - 1),
    u = t.visualIndex;
  return (
    l
      ? ((o.containerIsRemoved[n.key] = !0),
        (o.containerVisualIndex[t.key] = u === void 0 ? e.history.length - 1 : u))
      : ((o.visualIndex = e.visualIndex + 1), (o.containerVisualIndex[t.key] = e.visualIndex + 1)),
    n.transition.withMagicMotion && (o.previousTransition = n.transition || null),
    (e.containerIsRemoved[t.key] = !1),
    o
  );
}
function Hc(e, t) {
  for (let n = t.length; n > t.length; n--) if (t[n]?.key === e) return n;
  return -1;
}
function Uc(e, t, n, r, i) {
  let a = { ...i };
  for (let [i, o] of Object.entries(r)) {
    let r = Gc(o, { current: e, previous: t, history: n });
    r && (a[i] = r);
  }
  return a;
}
function Wc(e, t, n, r) {
  return n || t === void 0
    ? !0
    : t === 0
      ? !1
      : r.slice(t, r.length).some((t) => t.key === e)
        ? !0
        : !r.slice(0, t - 1).some((t) => t.key === e);
}
function Gc(e, t) {
  let { current: n, previous: r, history: i } = t;
  if (e === n || e === r) {
    if (e === n && n > r) {
      let t = i[e];
      return Kc(`enter`, t?.transition.enter, t?.transition.animation);
    }
    if (e === r && n > r) {
      let t = i[e + 1];
      return Kc(`exit`, t?.transition.exit, t?.transition.animation);
    }
    if (e === n && n < r) {
      let t = i[e + 1];
      return Kc(`enter`, t?.transition.exit, t?.transition.animation);
    }
    if (e === r && n < r) {
      let t = i[e];
      return Kc(`exit`, t?.transition.enter, t?.transition.animation);
    }
  }
}
function Kc(e, t, n) {
  let r = {},
    i = {};
  return (
    Rx.forEach((e) => {
      ((r[e] = Nx[e]), (i[e] = { ...n, from: Nx[e] }));
    }),
    t &&
      J_(t).forEach((a) => {
        if (t[a] === void 0) return;
        let o = t[a],
          s = typeof t[a] == `string` ? `${Nx[a]}%` : Nx[a];
        ((r[a] = e === `enter` ? s : o),
          (i[a] = { ...n, from: e === `enter` ? o : s, velocity: 0 }));
      }),
    { ...r, transition: { ...i } }
  );
}
function qc(e) {
  let t, n;
  return (
    e.current === -1 ? (n = e.history[e.previous]) : (t = e.history[e.current]),
    { currentOverlayItem: t, previousOverlayItem: n }
  );
}
function Jc({ currentOverlayItem: e }) {
  return e?.transition?.exit;
}
function Yc({ currentOverlayItem: e, previousOverlayItem: t }) {
  return e?.transition?.animation
    ? e.transition.animation
    : t?.transition?.animation
      ? t.transition.animation
      : Hx;
}
function Xc({ currentOverlayItem: e, previousOverlayItem: t }) {
  return e ? e.transition.backfaceVisible : t?.transition?.backfaceVisible;
}
function Zc(e) {
  if (e.backdropColor) return e.backdropColor;
  if (e.overCurrentContext) return `rgba(4,4,15,.4)`;
}
function Qc(e, t) {
  let { current: n, history: r } = t;
  if (e === n) {
    let t = r[e];
    return !t?.transition || t.transition.backfaceVisible;
  }
  if (e < n) {
    let t = r[e + 1];
    return !t?.transition || t.transition.backfaceVisible;
  }
  {
    let t = r[e];
    return !t?.transition || t.transition.backfaceVisible;
  }
}
function $c(e, t) {
  let n = t.history[e];
  if (n) return n.transition.enter;
}
function el(e, t) {
  let { current: n, previous: r, history: i } = t;
  return (e === r && n > r) || (e === n && n < r)
    ? i[e + 1]?.transition?.backfaceVisible
    : i[e]?.transition?.backfaceVisible;
}
function tl(e, t) {
  let { current: n, history: r } = t;
  if (e !== n) {
    if (e < n) {
      let t = r[e + 1];
      if (t?.transition) return t.transition.exit;
    } else {
      let t = r[e];
      if (t?.transition) return t.transition.enter;
    }
  }
}
function nl(e, t) {
  let { current: n, previous: r, history: i } = t,
    a = r > n ? r : n;
  if (e < a) {
    let t = i[e + 1];
    if (t?.transition?.animation) return t.transition.animation;
  } else if (e !== a) {
    let t = i[e];
    if (t?.transition?.animation) return t.transition.animation;
  } else {
    let t = i[e];
    if (t?.transition.animation) return t.transition.animation;
  }
  return Hx;
}
function rl(e, t, n) {
  let { current: r, previous: i, history: a } = t;
  return !!((n && a.length > 1) || (e !== i && e !== r) || r === i);
}
function il(e, t) {
  let { current: n, previous: r } = t;
  return e > n && e > r ? !1 : e === n;
}
function al(e) {
  return f.Children.map(e.component, (t) => {
    if (!Zo(t) || !Xo(t) || !t.props) return t;
    let n = { style: t.props.style ?? {} },
      r = e?.transition?.position,
      i = !r || (r.left !== void 0 && r.right !== void 0),
      a = !r || (r.top !== void 0 && r.bottom !== void 0),
      o = `style` in t.props ? V(t.props.style) : !0;
    return (
      i && (`width` in t.props && (n.width = `100%`), o && (n.style.width = `100%`)),
      a && (`height` in t.props && (n.height = `100%`), o && (n.style.height = `100%`)),
      f.cloneElement(t, n)
    );
  });
}
function ol(e, t) {
  if (e.goBackOnTapOutside !== !1) return t;
}
function sl(e, t) {
  let n = ce(),
    r = ee();
  return /* @__PURE__ */ O(Vx, {
    ref: (e) => {
      t && (typeof t == `function` ? t(e) : (t.current = e));
    },
    ...e,
    resetProjection: n,
    skipLayoutAnimation: r,
    children: e.children,
  });
}
/** @license React v16.13.1
 * react-is.production.min.js
 *
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
function cl(e) {
  return V(e) && Gx in e;
}
function ll(e) {
  return V(e) || Ye(e);
}
function ul(e) {
  return !!e && Kx in e && e[Kx] === !0;
}
function dl(e) {
  try {
    switch (e.type) {
      case `string`:
      case `collectionreference`:
      case `color`:
      case `date`:
      case `link`:
      case `boxshadow`:
      case `padding`:
      case `borderradius`:
      case `gap`:
      case `dimension`:
        return z(e.defaultValue) ? e.defaultValue : void 0;
      case `sharedtype`: {
        if (!(`definition` in e) || !cl(e.definition)) return;
        let { definition: t } = e;
        switch (t.kind) {
          case `enum`:
            return z(e.defaultValue) && t.options.includes(e.defaultValue)
              ? e.defaultValue
              : void 0;
          default:
            t.kind;
            return;
        }
      }
      case `boolean`:
        return Xe(e.defaultValue) ? e.defaultValue : void 0;
      case `enum`:
        return $e(e.defaultValue)
          ? void 0
          : e.options.includes(e.defaultValue)
            ? e.defaultValue
            : void 0;
      case `fusednumber`:
      case `number`:
        return B(e.defaultValue) ? e.defaultValue : void 0;
      case `transition`:
        return V(e.defaultValue) ? e.defaultValue : void 0;
      case `border`:
        return V(e.defaultValue) ? e.defaultValue : void 0;
      case `font`:
      case `location`:
        return V(e.defaultValue) ? e.defaultValue : void 0;
      case `linkrelvalues`:
        return Ze(e.defaultValue) ? e.defaultValue : void 0;
      case `multicollectionreference`:
        return Ze(e.defaultValue) ? e.defaultValue : void 0;
      case `object`: {
        let t = V(e.defaultValue) ? e.defaultValue : {};
        return (V(e.controls) && fl(t, e.controls), t);
      }
      case `array`:
        return Ze(e.defaultValue) ? e.defaultValue : void 0;
      case `motionvalue`:
      case `file`:
      case `image`:
      case `richtext`:
      case `pagescope`:
      case `eventhandler`:
      case `changehandler`:
      case `segmentedenum`:
      case `responsiveimage`:
      case `componentinstance`:
      case `slot`:
      case `ref`:
      case `scrollsectionref`:
      case `customcursor`:
      case `cursor`:
      case `trackingid`:
      case `vectorsetitem`:
        return;
      default:
        return;
    }
  } catch {
    return;
  }
}
function fl(e, t) {
  for (let n in t) {
    let r = t[n];
    if (!r) continue;
    let i = e[n];
    if (!$e(i) || ul(r)) continue;
    let a = dl(r);
    $e(a) || (e[n] = a);
  }
}
function pl(e) {
  if (V(e.defaultProps)) return e.defaultProps;
  let t = {};
  return ((e.defaultProps = t), t);
}
function ml(e, t) {
  ll(e) && fl(pl(e), t);
}
function hl(e, t) {
  Object.assign(e, { [qx]: t });
}
function gl(e, t, n) {
  (Object.assign(e, { propertyControls: t }), _l(t), ml(e, t), n !== void 0 && hl(e, n));
}
function _l(e) {
  for (let t of Object.values(e))
    t?.type === `sharedtype` &&
      `definition` in t &&
      cl(t.definition) &&
      Object.isExtensible(t) &&
      Object.defineProperty(t, "options", { value: t.definition.options, configurable: !0 });
}
function vl(e) {
  return e.propertyControls;
}
function yl(e) {
  let t = [];
  if (e && e.length) {
    let n = e.map((e) => `drop-shadow(${e.x}px ${e.y}px ${e.blur}px ${e.color})`);
    t.push(...n);
  }
  return t;
}
function bl(e) {
  return e.map((e) => `${e.x}px ${e.y}px ${e.blur}px ${e.color}`).join(`, `);
}
function xl(e, t) {
  e.shadows && e.shadows.length !== 0 && (t.textShadow = bl(e.shadows));
}
function Sl(e, t) {
  let n = [];
  (q(e.brightness) && n.push(`brightness(${e.brightness / 100})`),
    q(e.contrast) && n.push(`contrast(${e.contrast / 100})`),
    q(e.grayscale) && n.push(`grayscale(${e.grayscale / 100})`),
    q(e.hueRotate) && n.push(`hue-rotate(${e.hueRotate}deg)`),
    q(e.invert) && n.push(`invert(${e.invert / 100})`),
    q(e.saturate) && n.push(`saturate(${e.saturate / 100})`),
    q(e.sepia) && n.push(`sepia(${e.sepia / 100})`),
    q(e.blur) && n.push(`blur(${e.blur}px)`),
    e.dropShadows && n.push(...yl(e.dropShadows)),
    n.length !== 0 && (t.filter = t.WebkitFilter = n.join(` `)));
}
function Cl(e, t) {
  q(e.backgroundBlur) &&
    (t.backdropFilter = t.WebkitBackdropFilter = `blur(${e.backgroundBlur}px)`);
}
function wl(e, t) {
  (Cl(e, t), Sl(e, t));
}
function Tl(e, t) {
  let n,
    r = (...r) => {
      (Ft.clearTimeout(n), (n = Ft.setTimeout(e, t, ...r)));
    };
  return (
    (r.cancel = () => {
      Ft.clearTimeout(n);
    }),
    r
  );
}
function El(...e) {
  return e.filter(Boolean).join(` `);
}
function Dl(e, t) {
  let n = {},
    r = {};
  for (let i in e) {
    let a = Ol(i);
    a && t.has(a) ? (n[a] = e[i]) : (r[i] = e[i]);
  }
  return [n, r];
}
function Ol(e) {
  if (e.startsWith(rS)) return e.substr(iS);
}
function kl(e, t, n) {
  let i = r.map(e, (e) => (b(e) ? a(e, t) : e));
  return n ? i : /* @__PURE__ */ O(w, { children: i });
}
function Al(e) {
  let t = Ao(() => jl(e));
  return (t.useSetup(e), t.cloneAsElement);
}
function jl(e) {
  let t = { forwardedRef: e, childRef: null, ref: null };
  t.ref = Ml(t);
  let n = (e, n) => {
      if (!t.forwardedRef && t.forwardedRef === e) {
        t.ref = n;
        return;
      }
      let r = !1;
      (t.childRef !== n && ((t.childRef = n), (r = !0)),
        t.forwardedRef !== e && ((t.forwardedRef = e), (r = !0)),
        r && (t.ref = Ml(t)));
    },
    i = !1;
  function o(o, s) {
    if (i)
      throw ReferenceError(
        `useCloneChildrenWithPropsAndRef: You should not call cloneChildrenWithPropsAndRef more than once during the render cycle.`
      );
    return (
      (i = !0),
      r.count(o) > 1 && e && ((t.forwardedRef = void 0), (t.ref = t.childRef)),
      r.map(o, (e) => {
        if (b(e)) {
          let r = `ref` in e ? e.ref : void 0;
          n(t.forwardedRef, r);
          let i = Ye(s) ? s(e.props) : s;
          return a(e, t.ref === r ? i : { ...i, ref: t.ref });
        }
        return e;
      })
    );
  }
  let s = function (e, t) {
    return /* @__PURE__ */ O(w, { children: o(e, t) });
  };
  return (
    (s.cloneAsArray = o),
    {
      useSetup: (e) => {
        ((i = !1), n(e, t.childRef));
      },
      cloneAsElement: s,
    }
  );
}
function Ml(e) {
  if (!e.forwardedRef) return e.childRef;
  let { forwardedRef: t, childRef: n } = e;
  return (e) => {
    (pc(n, e), pc(t, e));
  };
}
function Nl(e, t, n, r, i, a, o, s) {
  let c = f.Children.toArray(t),
    l = c[0];
  if (c.length !== 1 || !f.isValidElement(l))
    return (
      console.warn(`PropertyOverrides: expected exactly one React element for a child`, t),
      o(t, n)
    );
  let u = [],
    d = [];
  for (let [t] of Object.entries(r)) {
    if (t === i) continue;
    let n = e[t];
    if (!n || !Ll(l.props, n)) {
      d.push(t);
      continue;
    }
    let r = Il([t], a);
    r.length && u.push({ variants: r, propOverrides: n });
  }
  if (u.length === 0) return o(l, n);
  let p = Il([i, ...d], a);
  p.length && u.unshift({ variants: p });
  let m = [];
  for (let { variants: e, propOverrides: t } of u) {
    if (s && !e.includes(s)) continue;
    let c = s ? `active-branch` : e.join(`+`),
      d = /* @__PURE__ */ O(
        oS.Provider,
        {
          value: { primaryVariantId: i, variants: new Set(e) },
          children: o(l, t ? { ...n, ...t } : n),
        },
        c
      ),
      f = Fl(e, a, r);
    (f.length
      ? (H(u.length > 1, `Must branch out when there are hiddenClassNames`),
        (d = /* @__PURE__ */ O(
          `div`,
          { className: `${sS} ${f.join(` `)}`, suppressHydrationWarning: !0, children: d },
          c
        )))
      : H(u.length === 1, `Cannot branch out when hiddenClassNames is empty`),
      m.push(d));
  }
  return (
    H(!s || m.length === 1, `Must render exactly one branch when activeVariantId is given`),
    s ? m : [...m, /* @__PURE__ */ O(`div`, { className: cS }, `property-overrides-separator`)]
  );
}
function Pl(e) {
  return e.split(`-`)[2];
}
function Fl(e, t, n) {
  let r = [];
  for (let [i, a] of Object.entries(n)) {
    let n = t && !t.has(i);
    e.includes(i) || n || r.push(`hidden-${Pl(a)}`);
  }
  return r;
}
function Il(e, t) {
  return t ? e.filter((e) => t.has(e)) : e;
}
function Ll(e, t) {
  for (let n of Object.keys(t)) if (!wn(e[n], t[n], !0)) return !0;
  return !1;
}
function Rl(e, t, n) {
  return !n || !e ? t : { ...t, ...n[e] };
}
function zl(e) {
  return f.forwardRef(({ optimized: t, ...n }, r) => {
    let i = f.useContext(aS),
      a = f.useContext(oS)?.variants,
      o = n[gS];
    o && !hr() && mS.setAll(o, a, t ? n : null, i);
    let s = vS(n);
    return /* @__PURE__ */ O(e, { ref: r, ...n, ...s });
  });
}
function Bl(e) {
  return z(e) || Array.isArray(e);
}
function Vl(e) {
  return e in xS;
}
function Hl(e, t) {
  let n = Ao(() => ({ values: bS(t ? e : void 0) }));
  return (
    f.useEffect(() => {
      if (!t)
        for (let e of yS) {
          let t = xS[e];
          $e(t) || n.values[e].set(t);
        }
    }, [t, n]),
    n
  );
}
function Ul(
  {
    loopEffectEnabled: e,
    loopRepeatDelay: t,
    loopTransition: n,
    loopRepeatType: r,
    loop: i,
    loopPauseOffscreen: a,
  },
  o
) {
  let c = ze(),
    l = Ao(bS),
    d = M(!1),
    f = TS(),
    p = M(null),
    m = C(async () => {
      if (!i) return;
      let e = n || void 0,
        t = d.current && r === `mirror`,
        a = t ? xS : i,
        o = t ? i : xS;
      return (
        (d.current = !d.current),
        (p.current = Promise.all(
          yS.map((t) => {
            if (!(c && t !== `opacity`))
              return (
                l[t].jump(o[t] ?? xS[t]),
                new Promise((n) => {
                  let r = { ...e, onComplete: () => n() },
                    i = a[t] ?? o[t];
                  typeof i == `number` && Fe(l[t], i, r);
                })
              );
          })
        )),
        p.current
      );
    }, [i, r, n, c, l]),
    [g, _] = A(!1),
    v = M(!1),
    y = C(
      async function n() {
        e && v.current && (await m(), await f(t ?? 0), n());
      },
      [m, f, e, t]
    ),
    b = C(() => {
      v.current || ((v.current = !0), u(() => _(!0)), y());
    }, [y]),
    x = C(
      (e = !0) => {
        (yS.forEach((e) => {
          l[e].stop();
        }),
          yS.forEach((e) => {
            l[e].set(xS[e]);
          }),
          (d.current = !1),
          e && ((v.current = !1), u(() => _(!1))));
      },
      [l]
    ),
    S = e && i,
    w = C(() => {
      document.hidden ? x(!1) : v.current && ((v.current = !1), b());
    }, [b, x]);
  (h(() => {
    if (S)
      return (
        document.addEventListener(`visibilitychange`, w),
        () => {
          document.removeEventListener(`visibilitychange`, w);
        }
      );
  }, [S, w]),
    h(() => {
      (S && a) || (S ? b() : x());
    }, [b, x, a, S]),
    h(() => () => x(), [x]));
  let T = M(!1),
    E = C(async () => {
      p.current && (await p.current, !T.current && x());
    }, [x]),
    D = C(
      (e) => {
        e.isIntersecting ? ((T.current = !0), b()) : ((T.current = !1), E());
      },
      [b, E]
    );
  wx(o, D, { enabled: S && a });
  let O = g || !a;
  return s(() => ({ values: l, style: S && O ? SS : CS }), [S, O, l]);
}
function Wl(e, t, n, r, i) {
  let a = n / 100 - 1;
  return (i ? (t - r) * a : 0) + -e * a;
}
function Gl(e, t, n) {
  let { speed: r = 100, offset: i = 0, adjustPosition: a = !1, parallaxTransformEnabled: o } = e,
    s = f.useRef(null),
    c = ze(),
    l = f.useCallback(
      (e) => (s.current === null || r === 100 ? 0 : Wl(e, s.current, r, i, a)),
      [r, i, a]
    ),
    { scrollY: u } = xe(),
    d = Se(u, l),
    p = ve(a && s.current === null ? `hidden` : n),
    m = ve(0),
    h = S(Cx);
  return (
    _c(
      t,
      (e) => {
        if (e === null || !o) return;
        let t = vc(h, `undefined`, e, null, (e) => {
          ((s.current = e.boundingClientRect.top),
            Ue.update(() => {
              (d.set(l(u.get())), a && p.set(n ?? `initial`));
            }),
            t());
        });
        return t;
      },
      [a, o]
    ),
    jn(() => {
      o && d.set(0);
    }),
    { values: { y: c || !o ? m : d }, style: o ? { ...SS, visibility: p } : CS }
  );
}
function Kl(e) {
  return typeof e == `object` && !!e;
}
function ql(e) {
  if (Kl(e)) return e?.transition;
}
function Jl(e, t, n, r, i, a) {
  let o = ql(e);
  return Promise.all(
    yS.map(
      (s) =>
        new Promise((c) => {
          if (n && s !== `opacity`) return c();
          let l = t.values[s];
          l.stop();
          let u = Kl(e) ? (e?.[s] ?? xS[s]) : xS[s];
          if ((ge(u) && (u = u.get()), !B(u))) return c();
          let d = L.get(r.current);
          d && d.setBaseTarget(s, u);
          let f;
          if (z(i) && !l?.hasAnimated && Ft.MotionHandoffAnimation) {
            let e = Ft.MotionHandoffAnimation(i, s, Ue);
            e && (f = e);
          } else z(i) && Ft.MotionCancelOptimisedAnimation?.(i, s, Ue);
          a ? l.set(u) : Fe(l, u, { ...o, velocity: 0, startTime: f, onComplete: () => c() });
        })
    )
  );
}
function Yl(
  { initial: e, animate: t, exit: n, presenceInitial: r, presenceAnimate: i, presenceExit: a },
  o,
  c,
  l,
  u
) {
  let d = r ?? e,
    f = i ?? t,
    p = a ?? n,
    [m, h] = le(),
    g = M({ lastPresence: !1, lastAnimate: f, hasMounted: !1, running: !1 }),
    _ = Ao(() => {
      let e = d ?? l;
      if (!V(e)) return { values: bS() };
      let t = {};
      for (let n in e) {
        let r = V(e) ? e[n] : void 0;
        B(r) && (t[n] = r);
      }
      return { values: bS(t) };
    });
  _c(
    o,
    (e) => {
      let { hasMounted: t } = g.current;
      if (t && f) return;
      let n = L.get(e);
      if (n) {
        Object.assign(g.current, { hasMounted: !0 });
        for (let e in _.values) {
          if (!Vl(e)) continue;
          let t = l?.[e];
          n.setBaseTarget(e, B(t) ? t : xS[e]);
        }
      }
    },
    [f]
  );
  let v = ze();
  _c(o, (e) => {
    if (!c) {
      h?.();
      return;
    }
    if (e === null) return;
    if (m !== g.current.lastPresence) {
      (Object.assign(g.current, { lastPresence: m }),
        m
          ? d &&
            f &&
            (Object.assign(g.current, { running: !0 }),
            Jl(f, _, v, o, u).then(() => Object.assign(g.current, { running: !1 })))
          : p
            ? (Object.assign(g.current, { running: !0 }),
              Jl(p, _, v, o, u)
                .then(() => Object.assign(g.current, { running: !1 }))
                .then(() => h()))
            : h());
      return;
    }
    let { lastAnimate: t, running: n } = g.current;
    !wn(f, t) &&
      f &&
      (Object.assign(g.current, { lastAnimate: f }),
      Jl(f, _, v, o, u, !n).then(() => Object.assign(g.current, { running: !1 })));
  });
  let y = c && f;
  return s(() => ({ values: _.values, style: y ? SS : CS }), [y, _]);
}
function Xl(e, t) {
  let n = 0,
    r = e;
  for (; r && r !== t && r instanceof HTMLElement;) ((n += r.offsetTop), (r = r.offsetParent));
  return n;
}
function Zl(e, t = 0, n) {
  let r = [];
  for (let n = e.length - 1; n >= 0; n--) {
    let { ref: i, offset: a } = e[n] ?? {},
      o = i?.current;
    if (!o) continue;
    let s = Xl(o, document.documentElement) - OS,
      c = s - (a ?? (parseFloat(getComputedStyle(o).scrollMarginTop) || 0)) - t,
      l = a === void 0 ? s - t : void 0;
    r.push({ index: n, top: c, unadjustedTop: l, height: o.clientHeight });
  }
  let i = [];
  for (let e of r.reverse()) {
    let { top: t } = e,
      n = i[i.length - 2] ?? 0;
    e.unadjustedTop !== void 0 &&
      Math.max(t - 1, 0) < n &&
      e.unadjustedTop - 1 >= n &&
      (t = e.unadjustedTop);
    let r = i.length - 1,
      a = i[r];
    (a !== void 0 && (i[r] = Math.min(a, Math.max(t - 1, 0))),
      i.push(Math.max(t, 0), Math.max(t + e.height, 0)));
  }
  if (n) for (let { index: e } of r.reverse()) n(e);
  return i;
}
function Ql(e, t = 0) {
  return e < t ? `up` : `down`;
}
function $l(e, t, n = {}) {
  let { direction: r, target: i } = e ?? {},
    { repeat: a = !0, enabled: o = !0 } = n,
    s = An();
  f.useEffect(() => {
    if (!r || !o) return;
    let e,
      n = 0,
      s,
      c;
    return I((o, { y: l }) => {
      if ((!a && c === i) || l.current > l.scrollLength || l.current < 0) return;
      let u = Ql(l.current, e);
      e = l.current;
      let d = u !== s;
      if (((s = u), d)) n = l.current;
      else {
        if (Math.abs(l.current - n) < kS) return;
        let e = u === r ? i : void 0;
        (e !== c && t(e), (c = e));
      }
    });
  }, [s, r, a, i, o, t]);
}
function eu(e, t, n) {
  let r = Zl(e, t),
    i = [...jS],
    a = r[0];
  if (!B(a)) return MS;
  if ((a > 1 && (r.unshift(0, a - 1), i.unshift(`initial`, `initial`)), n)) {
    let e = r[r.length - 1];
    if (!B(e)) return MS;
    (r.push(e + 1), i.push(`exit`));
  }
  return { inputRange: r, outputRange: i };
}
function tu(e) {
  return {
    x: e?.x ?? xS.x,
    y: e?.y ?? xS.y,
    scale: e?.scale ?? xS.scale,
    opacity: e?.opacity ?? xS.opacity,
    transformPerspective: e?.transformPerspective ?? xS.transformPerspective,
    rotate: e?.rotate ?? xS.rotate,
    rotateX: e?.rotateX ?? xS.rotateX,
    rotateY: e?.rotateY ?? xS.rotateY,
    skewX: e?.skewX ?? xS.skewX,
    skewY: e?.skewY ?? xS.skewY,
    transition: e?.transition ?? void 0,
  };
}
function nu({ opacity: e, targetOpacity: t, perspective: n, enter: r, exit: i, animate: a, ...o }) {
  return f.useMemo(
    () => ({
      initial: r ?? tu({ ...o, opacity: e ?? t ?? 1, transformPerspective: n }),
      animate: a ?? tu({ opacity: t }),
      exit: i ?? tu(),
    }),
    [a, o, r, i, e, t, n]
  );
}
function ru(e, t) {
  let n = ze(),
    r = nu(e),
    i = e.styleAppearEffectEnabled,
    a = Hl(i ? r.initial : r.animate, i),
    o = f.useRef({
      isPlaying: !1,
      scheduledAppearState: void 0,
      lastAppearState: !e.styleAppearEffectEnabled,
    }),
    c = An(),
    l = f.useRef(),
    u = f.useCallback(async ({ transition: i, ...o }, s) => {
      let c = i ?? r.animate.transition ?? e.transition;
      await l.current;
      let u = L.get(t.current);
      l.current = Promise.all(
        yS.map((e) => {
          s && a.values[e].set(r.initial[e] ?? xS[e]);
          let t = o[e] ?? xS[e];
          return (
            u && typeof t != `object` && u.setBaseTarget(e, t),
            new Promise((r) => {
              if (n && e !== `opacity`) (B(t) && a.values[e].set(t), r());
              else {
                let n = { restDelta: e === `scale` ? 0.001 : void 0, ...c, onComplete: () => r() };
                typeof t == `number` && Fe(a.values[e], t, n);
              }
            })
          );
        })
      );
    }, []),
    d = e.animateOnce && o.current.lastAppearState === !0;
  bc(
    t,
    (e) => {
      let { isPlaying: t, lastAppearState: n } = o.current;
      t
        ? (o.current.scheduledAppearState = e)
        : ((o.current.scheduledAppearState = void 0),
          (o.current.lastAppearState = e),
          n !== e && u(e ? r.animate : r.exit, e));
    },
    {
      enabled: !e.targets && e.styleAppearEffectEnabled && !e.scrollDirection && !d,
      animateOnce: !!e.animateOnce,
      threshold: { y: e.threshold },
    }
  );
  let p = e.targets && i && !e.scrollDirection;
  return (
    f.useEffect(() => {
      if (!p) return;
      let t = { initial: !0 },
        n = `initial`;
      return I((i, { y: a }) => {
        let { targets: o } = e;
        if (!o || !o[0] || (o[0].ref && !o[0].ref.current)) return;
        let { inputRange: s, outputRange: c } = eu(
          o,
          (e.threshold ?? 0) * a.containerLength,
          !!e.exit
        );
        if (s.length === 0 || s.length !== c.length) return;
        let l = fe(a.current, s, c);
        if ((e.animateOnce && t[l]) || ((t[l] = !0), n === l)) return;
        n = l;
        let d = _b(r)[l];
        d && u(d);
      });
    }, [c, p]),
    $l(e.scrollDirection, (e) => void u(e ?? r.animate), { enabled: i, repeat: !e.animateOnce }),
    jn(() => {
      if (i && (e.targets || e.scrollDirection))
        for (let e of yS) a.values[e].set(r.initial?.[e] ?? xS[e]);
    }),
    s(() => ({ values: a.values, style: i ? SS : CS }), [i, a])
  );
}
function iu(e, t) {
  let n = f.useRef({});
  f.useEffect(() => {
    if (t !== void 0)
      for (let r of J_(e)) {
        let i = e[r],
          a,
          o;
        function s() {
          let e = n.current[r];
          (e && e.stop(),
            (n.current[r] = Ae({
              keyframes: [i.get(), o],
              velocity: i.getVelocity(),
              ...t,
              restDelta: 0.001,
              onUpdate: a,
            })));
        }
        i.attach((e, t) => ((o = e), (a = t), Ue.postRender(s), i.get()));
      }
  }, [JSON.stringify(t)]);
}
function au(e, t) {
  let n = FS();
  return {
    inputRange: Zl(e, t, (t) => {
      let r = e[t - 1]?.target,
        i = e[t]?.target;
      for (let e of yS) n[e]?.unshift(r?.[e] ?? 0, i?.[e] ?? 0);
    }),
    effectKeyOutputRange: n,
  };
}
function ou(e) {
  let t = FS();
  for (let { target: n } of e) for (let e of yS) t[e]?.push(n[e]);
  return t;
}
function su(
  {
    transformTrigger: e,
    styleTransformEffectEnabled: t,
    transformTargets: r,
    spring: i,
    transformViewportThreshold: a = 0,
  },
  o
) {
  let s = ze(),
    c = Hl(PS(r, s), t),
    l = !t || !r,
    u = e === `onScrollTarget`,
    d = An();
  return (
    n(() => {
      if (!l && u)
        return I((e, { y: t }) => {
          if (!r[0] || (r[0].ref && !r[0].ref.current)) return;
          let { inputRange: n, effectKeyOutputRange: i } = au(r, a * t.containerLength);
          if (n.length !== 0)
            for (let e of yS)
              (s && e !== `opacity`) ||
                (n.length === i[e].length &&
                  i[e][0] !== void 0 &&
                  c.values[e].set(fe(t.current, n, i[e])));
        });
    }, [s, u, a, r, l, c]),
    _c(
      o,
      (t) => {
        if (l || u || t === null) return;
        let n = ou(r);
        return I(
          (e, { y: t }) => {
            for (let e of yS)
              (s && e !== `opacity`) ||
                (IS.length === n[e].length &&
                  n[e][0] !== void 0 &&
                  c.values[e].set(fe(t.progress, IS, n[e])));
          },
          e === `onInView` ? { target: t ?? void 0, offset: [`start end`, `end end`] } : void 0
        );
      },
      [d, s, e, u, r, l]
    ),
    iu(c.values, i),
    jn(() => {
      if (l) return;
      let e = PS(r, s);
      for (let t of yS) c.values[t].set(e?.[t] ?? xS[t]);
    }),
    f.useMemo(() => ({ values: c.values, style: t ? SS : CS }), [t, c])
  );
}
function cu(e, t, n) {
  return (!(e in n) && t in n) || n[e] === !0;
}
function lu(e) {
  let t = {
    parallax: {},
    styleAppear: {},
    styleTransform: {},
    presence: { animate: e.animate, initial: e.initial, exit: e.exit },
    loop: {},
    forwardedProps: {},
    targetOpacityValue: e.__targetOpacity,
    withPerspective: e.__perspectiveFX,
    inSmartComponent: e.__smartComponentFX,
  };
  for (let n in e) {
    if (n === `__targetOpacity` || n === `__perspectiveFX` || n === `__smartComponentFX`) continue;
    let r = Ol(n);
    if (r) {
      for (let i of RS)
        if (LS[i]?.has(r)) {
          t[i][r] = _b(e)[n];
          break;
        }
    } else t.forwardedProps[n] = _b(e)[n];
  }
  return (
    (t.parallax.parallaxTransformEnabled = cu(`parallaxTransformEnabled`, `speed`, t.parallax)),
    (t.styleAppear.styleAppearEffectEnabled = cu(
      `styleAppearEffectEnabled`,
      `animateOnce`,
      t.styleAppear
    )),
    t
  );
}
function uu(e) {
  return V(e) && VS in e;
}
function du(e, t) {
  if (!e || !V(e)) return t;
  for (let n in e) {
    let r = e[n];
    ge(r) && Vl(n) && B(r.get()) && t[n].push(r);
  }
}
function fu(e) {
  return z(e) || Array.isArray(e);
}
function pu({ componentIdentifier: e, children: t }) {
  return t(S(US)[e] ?? {});
}
function mu() {
  return f.useContext(WS);
}
function hu(e) {
  let t = Ns(e),
    { layoutIdKey: n, duplicatedFrom: r, ...i } = e;
  return { layoutId: t, ...i };
}
function gu(e) {
  return (
    e instanceof Error &&
    (e.message.includes(`A component suspended while responding to synchronous input.`) ||
      e.message.includes(`Minified React error #426`))
  );
}
function _u() {
  if (P === void 0 || XS)
    return /* @__PURE__ */ O(`div`, {
      hidden: !0,
      dangerouslySetInnerHTML: { __html: `<!-- SuspenseThatPreservesDOM fallback rendered -->` },
    });
  throw QS;
}
function vu({ children: e }) {
  return S(eC) ? e : /* @__PURE__ */ O(y, { fallback: $S, children: e });
}
function yu() {
  return /* @__PURE__ */ O(`div`, {
    hidden: !0,
    dangerouslySetInnerHTML: { __html: `<!-- Code boundary fallback rendered -->` },
  });
}
function bu(e, t) {
  if (!Ot || Math.random() > 0.01) return;
  let n = e instanceof Error && typeof e.stack == `string` ? e.stack : null,
    r = t?.componentStack;
  Wn(`published_site_load_recoverable_error`, {
    message: String(e),
    stack: n,
    componentStack: n ? void 0 : r,
  });
}
function xu(...e) {
  console.error(...e);
}
function Su() {
  return W.current() !== W.canvas;
}
function Cu({ getErrorMessage: e, fallback: t, children: n }) {
  return Su()
    ? /* @__PURE__ */ O(wu, {
        fallback: t,
        children: /* @__PURE__ */ O(nC, { fallback: t, getErrorMessage: e, children: n }),
      })
    : n;
}
function wu({ children: e, fallback: t = tC }) {
  return P === void 0
    ? /* @__PURE__ */ O(y, { fallback: t, children: e })
    : /* @__PURE__ */ O(vu, { children: e });
}
function Tu() {
  return /* @__PURE__ */ O(`div`, {
    style: {
      padding: `12px 16px`,
      borderWidth: 1,
      borderRadius: 6,
      borderStyle: `solid`,
      borderColor: `rgba(149, 149, 149, 0.15)`,
      backgroundColor: `rgba(149, 149, 149, 0.1)`,
      fontSize: 12,
      color: `#a5a5a5`,
    },
    children: `Code component disabled`,
  });
}
function Eu() {
  return f.useContext(iC);
}
function Du() {
  let e = Eu();
  return f.useMemo(() => {
    if (!e) return;
    let t = e;
    for (; t.parent && t.parent.level > 0;) t = t.parent;
    return t;
  }, [e]);
}
function Ou({ children: e, scopeId: t, nodeId: n }) {
  let r = Eu(),
    i = f.useMemo(
      () => ({ level: (r?.level ?? 0) + 1, scopeId: t, nodeId: n, parent: r }),
      [t, n, r]
    );
  return /* @__PURE__ */ O(iC.Provider, { value: i, children: e });
}
function ku(e, t) {
  return `${aC}${e}:${t}`;
}
function Au(e, t) {
  return Mu(`component`, e, t);
}
function ju(e, t) {
  return Mu(`override`, e, t);
}
function Mu(e, t, n) {
  return `A code ${e} crashed while rendering due to the error above. To find and fix it, open the project in the editor → open Quick Actions (press Cmd+K or Ctrl+K) → paste this: ${ku(t, n)} → click “Show Layer”.`;
}
function Nu(e, t, n, r, i, a) {
  let o = Fu(e, t, n, a);
  return (o && !i && r) || (o && i);
}
function Pu(e, t, n, r) {
  return Fu(e, t, n, r);
}
function Fu(e, t, n, r) {
  return !!($e(n) || (n === 1 && r && e === t));
}
function Iu(e, t, n, r, i, a) {
  let o = Eu();
  if ($e(t) || $e(n)) return /* @__PURE__ */ O(rC, { children: e });
  let { disableCustomCode: s } = JS();
  return s && r
    ? /* @__PURE__ */ O(Tu, {})
    : (Nu(t, o?.scopeId, o?.level, r ?? !1, i ?? !1, a ?? !1) &&
        (e = /* @__PURE__ */ O(Cu, {
          getErrorMessage: Au.bind(null, t, n),
          fallback: null,
          children: e,
        })),
      i && (e = /* @__PURE__ */ O(Ou, { scopeId: t, nodeId: n, children: e })),
      e);
}
function Lu() {
  if (cC !== void 0 || P === void 0) return;
  let e = Ft.matchMedia(`(any-hover: hover)`);
  ((cC = e.matches),
    e.addEventListener(`change`, function (e) {
      let t = e.matches;
      if (t !== cC) {
        cC = t;
        for (let e of lC) e();
      }
    }));
}
function Ru() {
  return (Lu(), zu());
}
function zu() {
  return cC ?? !1;
}
function Bu(e) {
  return (
    lC.add(e),
    Lu(),
    () => {
      lC.delete(e);
    }
  );
}
function Vu(e = !1) {
  let [t, n] = A(e);
  return (
    uy(function () {
      function e(e = !0) {
        let t = zu();
        e ? u(() => n(t)) : n(t);
      }
      let t = Bu(e);
      return (e(!1), t);
    }, []),
    t
  );
}
function Hu(e, t, n) {
  let r = {};
  for (let [, i] of e)
    for (let e of i) {
      let i = r[e] ?? t[e] ?? n[e];
      i && (r[e] = i);
    }
  return r;
}
function Uu(e) {
  return !(!e || e.placement || e.alignment);
}
function Wu(e) {
  switch (e) {
    case `start`:
      return `0%`;
    case `center`:
      return `-50%`;
    case `end`:
      return `-100%`;
    default:
      U(e);
  }
}
function Gu(e, t = `center`) {
  switch (e) {
    case `top`:
      return `${Wu(t)}, -100%`;
    case `right`:
      return `0%, ${Wu(t)}`;
    case `bottom`:
      return `${Wu(t)}, 0%`;
    case `left`:
      return `-100%, ${Wu(t)}`;
    default:
      return `-50%, -50%`;
  }
}
function Ku(e, t) {
  let n = document.elementFromPoint(e, t);
  for (; n;) {
    if (n === document.body) return;
    let e = n.getAttribute(`data-framer-cursor`);
    if (e) return e;
    n = qu(n);
  }
}
function qu(e) {
  let t = e.getAttribute(gC),
    n = t ? document.getElementById(t) : null;
  return n ? (e.hasAttribute(`data-framer-lightbox-portal`) ? n : qu(n)) : e.parentElement;
}
function Ju(e) {
  let { registerCursors: t } = S(uC),
    r = Ao(() => e),
    i = j();
  n(() => t(r, i), [t, r, i]);
}
function Yu(e) {
  return !!(e && typeof e == `object` && yC in e);
}
function Xu(e) {
  return `${e.scopeId}:${e.nodeId}:${e.furthestExternalComponent?.scopeId}:${e.furthestExternalComponent?.nodeId}`;
}
function Zu() {
  return W.current() === W.canvas;
}
function Qu(e) {
  return e !== void 0 && !!(e.startsWith(`#`) || e.startsWith(`/`) || e.startsWith(`.`));
}
function $u(e) {
  return e.startsWith(`/_framer/`);
}
function ed(e, t) {
  try {
    return !!new URL(e).protocol;
  } catch {}
  return t;
}
function td(e, t, n, r) {
  if (z(e)) {
    let i = Qu(e);
    if (!t.routes || !t.getRoute || !n || !i || $u(e)) return;
    let [a] = e.split(`#`, 2);
    if (a === void 0) return;
    let [o] = a.split(`?`, 2);
    if (o === void 0) return;
    try {
      let { routeId: e } = ga(t.routes, o, o === ``, r);
      return t.getRoute(e);
    } catch {
      return;
    }
  }
  let { webPageId: i } = e;
  return t.getRoute?.(i);
}
function nd(e) {
  return z(e) && e.startsWith(`data:${EC}`);
}
function rd(e) {
  if (nd(e))
    try {
      let t = new URL(e),
        n = t.pathname.substring(17),
        r = t.searchParams,
        i = r.has(SC) ? r.get(SC) : void 0,
        a,
        o = r.get(CC),
        s = r.get(wC),
        c = r.get(TC);
      return (
        o &&
          s &&
          c &&
          (a = {
            collection: o,
            collectionItemId: s,
            pathVariables: Object.fromEntries(new URLSearchParams(c).entries()),
          }),
        { target: n === `none` ? null : n, element: i === `none` ? void 0 : i, collectionItem: a }
      );
    } catch {
      return;
    }
}
function id(e, t, n) {
  let r = t.getAttribute(`data-framer-page-link-target`),
    i,
    a;
  if (r) {
    i = t.getAttribute(`data-framer-page-link-element`) ?? void 0;
    let e = t.getAttribute(`data-framer-page-link-path-variables`);
    e && (a = Object.fromEntries(new URLSearchParams(e).entries()));
  } else {
    let e = t.getAttribute(`href`);
    if (!e) return !1;
    let n = rd(e);
    if (!n?.target) return !1;
    ((r = n.target), (i = n.element ?? void 0), (a = n.collectionItem?.pathVariables));
  }
  let o = i ? t.dataset.framerSmoothScroll !== void 0 : void 0;
  return (e(r, i, Object.assign({}, n, a), o), !0);
}
function ad(e) {
  if (!nd(e)) return e;
  let t = rd(e);
  if (!t) return;
  let { target: n, element: r, collectionItem: i } = t;
  if (n) return { webPageId: n, hash: r ?? void 0, pathVariables: od(i) };
}
function od(e) {
  if (!e) return;
  let t = {};
  for (let n in e.pathVariables) {
    let r = e.pathVariables[n];
    r && (t[n] = r);
  }
  return t;
}
function sd(e, t, n, i, a, o, c) {
  let l = S(DC),
    u = Du(),
    d = s(() => ({ scopeId: t, nodeId: n, furthestExternalComponent: u }), [t, n, u]),
    f = Dn(),
    p = kn(),
    { locales: m } = Fr(),
    h = s(() => {
      let e = Yu(i) ? i : ad(i);
      if (e) return td(e, f, p, m);
    }, [p, i, f, m]),
    g = !!(!Zu() && l?.nodeId && d.nodeId),
    _ = C(
      (e) => {
        let { href: t, rel: n, target: r, navigate: i } = a;
        if (!t) return;
        let s = () => void o?.(t);
        e ? (s(), ud(t, ``, `_blank`)) : h ? i?.(s) : (s(), ud(t, n, r));
      },
      [a, h, o]
    ),
    y = C(
      (e) => {
        a.href && (e.preventDefault(), e.stopPropagation(), _(yr(e)));
      },
      [a, _]
    ),
    b = C(
      (e) => {
        a.href && e.button === 1 && (e.preventDefault(), e.stopPropagation(), _(!0));
      },
      [a, _]
    ),
    x = C(
      (e) => {
        a.href &&
          e.key === `Enter` &&
          (e.preventDefault(), e.stopPropagation(), !e.repeat && _(!1));
      },
      [a, _]
    );
  _c(
    c,
    (e) => {
      e !== null && g && (e.dataset.hydrated = `true`);
    },
    [g]
  );
  let w = e;
  return (
    g &&
      (r.forEach(e, (e) => {
        ld(e) &&
          (H(
            cd(l),
            "outerLink must have nodeId defined at this point; this was verified with `shouldReplaceLink` above"
          ),
          H(
            cd(d),
            "innerLink must have nodeId defined at this point; this was verified with `shouldReplaceLink` above"
          ),
          xC.collectNestedLink(l, d));
      }),
      (w = r.map(e, (e) => {
        if (!ld(e)) return e;
        let t = dd(e.type),
          { children: n, ...r } = e.props,
          i = {
            ...r,
            "data-nested-link": !0,
            role: `link`,
            tabIndex: 0,
            onClick: y,
            onAuxClick: b,
            onKeyDown: x,
            as: r.as && dd(r.as),
          },
          a = `ref` in e ? e.ref : void 0;
        return v(t, { ...i, ref: a }, n);
      }))),
    /* @__PURE__ */ O(DC.Provider, { value: d, children: w })
  );
}
function cd(e) {
  return !$e(e?.nodeId);
}
function ld(e) {
  return b(e) && (dd(e.type) !== e.type || dd(e.props.as) !== e.props.as);
}
function ud(e, t, n) {
  let r = document.createElement(`a`);
  ((r.href = e),
    t && (r.rel = t),
    n && (r.target = n),
    document.body.appendChild(r),
    r.click(),
    r.remove());
}
function dd(e) {
  return e === `a` ? `span` : Ge(e) && ie(e) === `a` ? We.span : e;
}
function fd({ component: e, props: t }) {
  let n = S(aS),
    r = v(e, t);
  if ((`variant` in t && t.variant != null) || !n) return r;
  let { activeVariantId: i, humanReadableVariantMap: a } = n;
  if (!i || !a) return r;
  let o = {};
  for (let [e, t] of Object.entries(a)) o[t] = { variant: e };
  return /* @__PURE__ */ O(uS, { overrides: o, breakpoint: i, children: r });
}
function pd(e) {
  kC = e;
}
function md() {
  return kC;
}
function hd(e, t) {
  return e instanceof HTMLAnchorElement
    ? e
    : e instanceof Element
      ? e === t
        ? null
        : hd(e.parentElement, t)
      : null;
}
function gd({ children: e }) {
  return /* @__PURE__ */ O(vu, { children: e });
}
function _d(e) {
  return T(function (t, n) {
    return /* @__PURE__ */ O(gd, { children: /* @__PURE__ */ O(e, { ...t, ref: n }) });
  });
}
function vd(e, t, n, r, i, a) {
  let { webPageId: o, hash: s, pathVariables: c, hashVariables: l } = n;
  return bd(e, t, o, s, a, c, l, i, r);
}
function yd(e, t, n, r) {
  if (e.routes && e.getRoute && Qu(t) && !$u(t))
    try {
      let [i, a] = t.split(`#`, 2);
      H(i !== void 0, `A href must have a defined pathname.`);
      let [o] = i.split(`?`, 2);
      H(o !== void 0, `A href must have a defined pathname.`);
      let s = o === ``,
        { routeId: c, pathVariables: l, localeId: u } = ga(e.routes, o, s, r),
        d = e.getRoute(c);
      if (d)
        return {
          routeId: c,
          route: d,
          href: t,
          elementId: a,
          pathVariables: Object.assign({}, n, l),
          locale: u ? r?.find(({ id: e }) => e === u) : void 0,
        };
    } catch {}
}
function bd(e, t, n, r, i, a, o, s, c) {
  let l = { ...i, ...a, ...s?.path },
    u = { ...i, ...o, ...s?.hash },
    d = e.getRoute?.(n),
    f = qi(d, {
      currentRoutePath: t?.path,
      currentRoutePathLocalized: t?.pathLocalized,
      currentPathVariables: t?.pathVariables,
      hash: r,
      pathVariables: l,
      hashVariables: u,
      preserveQueryParams: e.preserveQueryParams,
      siteCanonicalURL: e.siteCanonicalURL,
      localeId: c?.id,
    });
  return {
    routeId: n,
    route: d,
    href: f,
    elementId: f.split(`#`, 2)[1],
    pathVariables: l,
    locale: c ?? void 0,
  };
}
function xd() {
  let e = S(jC),
    t = kn()?.pathVariables;
  return e || t;
}
function Sd(e, { webPageId: t, hash: n, pathVariables: r }, i) {
  if (t !== e.id || n) return !1;
  if (e.path && e.pathVariables) {
    let t = Object.assign({}, i, r);
    for (let [, n] of e.path.matchAll(AC)) if (!n || e.pathVariables[n] !== t[n]) return !1;
  }
  return !0;
}
function Cd() {
  return !!Ta(`ss-only-routes`);
}
function wd(e) {
  if (P === void 0) return;
  let t = P.location.href,
    n;
  try {
    n = new URL(e, t);
  } catch {
    return;
  }
  return ((n.hash = ``), n);
}
function Td(e) {
  return wa(`rewrite`, e)?.description === `external`;
}
function Ed() {
  if (!JS().checkServerSideRouter) return !1;
  if (FC === void 0) {
    let e = Cd();
    ((IC = !e && pr() && gr() < 16.4), (FC = e || IC));
  }
  return FC;
}
function Dd(e, t) {
  if (e.type === `opaqueredirect` || !e.ok) return { decision: `server` };
  let n = e.headers.get(`Framer-Location`);
  if (n)
    try {
      return { decision: `server`, redirectUrl: new URL(n, t).href };
    } catch {
      return { decision: `server` };
    }
  let r = e.headers.get(`Framer-Site-Id`);
  return r === null
    ? { decision: Td(e.headers.get(`server-timing`)) ? `server` : `client` }
    : { decision: r === md() ? `client` : `server` };
}
async function Od(e) {
  let t = await fetch(e, {
    method: `HEAD`,
    redirect: `manual`,
    credentials: `same-origin`,
    headers: { "Framer-Navigation": `true` },
  });
  if (
    (IC &&
      t.type !== `opaqueredirect` &&
      t.status !== 0 &&
      t.ok &&
      !t.headers.has(`Framer-Location`) &&
      ((IC = !1), wa(`ss-only-routes`, t.headers.get(`server-timing`)) || (FC = !1)),
    t.status >= 500)
  )
    throw Error(`Transient response status ${t.status}`);
  return Dd(t, e);
}
function kd(e, t) {
  MC.has(e) && MC.set(e, t);
}
async function Ad(e) {
  await or(NC);
  try {
    kd(e, await Od(e));
  } catch {
    MC.delete(e);
  }
}
async function jd(e) {
  try {
    let t = await Od(e);
    return (kd(e, t), t);
  } catch {
    return (Ad(e), { decision: `server` });
  }
}
function Md(e) {
  if (!Ed()) return;
  let t = wd(e);
  if (!t || t.origin !== P.location.origin) return;
  let n = t.href;
  MC.has(n) || MC.set(n, jd(n));
}
function Nd(e) {
  let t = wd(e);
  if (!t) return;
  let n = MC.get(t.href);
  return n && !at(n) ? n : void 0;
}
async function Pd(e) {
  let t = wd(e);
  if (!t) return;
  let n = MC.get(t.href);
  if (n) return at(n) ? Promise.race([n, or(PC).then(() => void 0)]) : n;
}
function Fd() {
  let e = d.connection || d.mozConnection || d.webkitConnection || {},
    t = d.deviceMemory && d.deviceMemory < zC,
    n,
    r,
    i;
  function a() {
    ((n = e.effectiveType || ``),
      (r = e.saveData || n.includes(`2g`)),
      (i = n === `3g` || t ? BC : VC));
  }
  (e.addEventListener?.(`change`, a), a());
  let o = new IntersectionObserver(l, { threshold: RC }),
    s = 0;
  async function c(e, t) {
    if (r) return;
    Md(e.navigationUrl);
    let { id: n, preload: a } = e,
      l = WC.get(n);
    if (!l?.size || UC.has(n)) return;
    if (s >= i) {
      setTimeout(() => c(e, t), LC);
      return;
    }
    (++s, UC.add(n));
    let u = a()?.catch(() => {});
    (o.unobserve(t), HC.delete(t));
    for (let e of l) (o.unobserve(e), HC.delete(e));
    (l.clear(), WC.delete(n), await u, --s);
  }
  function l(e) {
    for (let t of e) {
      let e = t.target,
        n = HC.get(e);
      if (!n || UC.has(n.id)) {
        (o.unobserve(e), HC.delete(e));
        continue;
      }
      let r = n.id,
        i = WC.get(r),
        a = WC.get(r)?.size ?? 0;
      t.isIntersecting
        ? (i ? i.add(e) : WC.set(r, /* @__PURE__ */ new Set([e])), setTimeout(() => c(n, e), LC))
        : (i && i.delete(e), a <= 1 && WC.delete(r));
    }
  }
  return (e, t, n, r) => {
    if (!UC.has(n))
      return (
        HC.set(e, { id: n, preload: t, navigationUrl: r }),
        o.observe(e),
        () => {
          (HC.delete(e), o.unobserve(e));
        }
      );
  };
}
function Id(e, t) {
  let n = Qu(e),
    r = {
      href: e === `` || ed(e, n) ? e : `https://${e}`,
      target: Ld(t?.openInNewTab, n),
      rel: n ? void 0 : t?.rel,
    };
  return (
    t?.preserveParams && ((r.href = Dr(r.href ?? e)), (r[`data-framer-preserve-params`] = !0)),
    t?.trackLinkClick &&
      (r.onClick = () => {
        t.trackLinkClick(e);
      }),
    r
  );
}
function Ld(e, t) {
  return e === void 0 ? (t ? void 0 : `_blank`) : e ? `_blank` : void 0;
}
function Rd(e, t) {
  console.warn(
    st(`Failed to resolve slug: ${e instanceof Error ? e.message : (t ?? `Unknown error`)}`)
  );
}
function zd(e, t, n) {
  try {
    let r = t?.get(e.collectionId);
    if (!r)
      return Rd(void 0, `Couldn't find collection utils for collection id: "${e.collectionId}"`);
    let i = r.getSlugByRecordId(e.collectionItemId, n ?? void 0);
    return at(i) ? i.catch(Rd) : i;
  } catch (e) {
    Rd(e);
  }
}
async function Bd(e, t, n, r) {
  async function i(e) {
    if (!e) return {};
    let t = {};
    for (let i in e) {
      let a = e[i];
      H(a, `unresolvedSlug should be defined`);
      let o = zd(a, r, n),
        s = at(o) ? await o : o;
      s && (t[i] = s);
    }
    return t;
  }
  let [a, o] = await Promise.allSettled([i(e), i(t)]);
  return {
    path: a.status === `fulfilled` ? a.value : void 0,
    hash: o.status === `fulfilled` ? o.value : void 0,
  };
}
function Vd(e, t, n, r, i = []) {
  if (W.current() === W.canvas) return { path: void 0, hash: void 0 };
  function a(e) {
    if (!e) return;
    let t = {};
    for (let a in e) {
      let o = e[a];
      if (!o) continue;
      let s = zd(o, r, n);
      at(s) ? i.push(s) : s && (t[a] = s);
    }
    return t;
  }
  let o = { path: a(e), hash: a(t) };
  return i.length > 0 ? Promise.allSettled(i) : o;
}
function Hd() {
  let e = rr();
  return C((t, n, r, i = []) => Vd(t, n, r, e, i), [e]);
}
function Ud({ nodeId: e, clickTrackingId: t, router: n, href: r, activeLocale: i }) {
  let a = rr();
  return C(
    async (o) => {
      if (!n.pageviewEventData?.current) return;
      let s =
          n.pageviewEventData.current instanceof Promise
            ? await n.pageviewEventData.current
            : n.pageviewEventData.current,
        c = Yu(r) ? r : ad(r);
      if (!Yu(c))
        return Wn(
          `published_site_click`,
          {
            ...s,
            href: o ? Wd(o) : null,
            nodeId: e ?? null,
            trackingId: t || null,
            targetRoutePath: null,
            targetWebPageId: null,
            targetCollectionItemId: null,
          },
          `eager`
        );
      let l = c.webPageId,
        u = n?.getRoute?.(l),
        d = u?.path ?? null,
        f = null;
      if (u?.collectionId && c.pathVariables) {
        let e = a?.get(u.collectionId),
          [t] = Object.values(c.pathVariables);
        if (e && z(t)) {
          let n = e.getRecordIdBySlug(t, i || void 0);
          f = (at(n) ? await n : n) ?? null;
        }
      }
      return Wn(
        `published_site_click`,
        {
          ...s,
          href: o ? Wd(o) : null,
          nodeId: e ?? null,
          trackingId: t ?? null,
          targetRoutePath: d,
          targetWebPageId: l,
          targetCollectionItemId: f,
        },
        `eager`
      );
    },
    [e, t, n, r, i, a]
  );
}
function Wd(e) {
  try {
    let t = new URL(e, Ft.document.baseURI);
    return t.origin === Ft.location.origin ? t.pathname + t.search + t.hash : t.href;
  } catch {
    return e;
  }
}
function Gd(e, t, n, r, i, a, o) {
  (n(), e.navigate?.(t, r, i, a, o));
}
function Kd(e, t, n) {
  return async (r) => {
    let i = yr(r),
      a = hd(r.target),
      o = !a || a.getAttribute(`target`) === `_blank`,
      s = !i && !o,
      c = () => void t(e);
    s
      ? (r.preventDefault(), n(c))
      : (await zv({
          priority: `user-blocking`,
          ensureContinueBeforeUnload: !0,
          continueAfter: `paint`,
        }),
        c());
  };
}
function qd(e, t, n) {
  return async (r) => {
    let i = await Jd(t);
    i.decision === `client` ? n(r) : Yd(t ?? e, r, i.redirectUrl);
  };
}
async function Jd(e) {
  return !e || !Ed()
    ? { decision: `client` }
    : Nd(e) || (Md(e), (await Pd(e)) ?? { decision: `server` });
}
async function Yd(e, t, n) {
  (await zv({ priority: `user-blocking`, ensureContinueBeforeUnload: !0, continueAfter: `paint` }),
    t?.(),
    P.location.assign(Xd(e, n)));
}
function Xd(e, t) {
  if (!t) return e;
  try {
    let n = new URL(e, P.location.href),
      r = new URL(t);
    return (n.hash && !r.hash && (r.hash = n.hash), r.href);
  } catch {
    return t;
  }
}
function Zd(e) {
  let t = Wi(e);
  if (t && P.location.pathname === t) {
    let e = new URL(P.location.href);
    return ((e.pathname = `${t}/`), e.href);
  }
  return P.location.href;
}
function Qd(e, t, n) {
  if (t || P === void 0) return;
  let r = Zd(n),
    i;
  try {
    i = new URL(e, r);
  } catch {
    return;
  }
  let a = new URL(r);
  if (i.origin === a.origin && (i.pathname !== a.pathname || i.search !== a.search)) return i.href;
}
function $d(e, t, n, r, i, a, o, s) {
  if (!n) return Id(e, r);
  let c = yd(t, e, s, o);
  if (!c) return Id(e, r);
  let { routeId: l, route: u, elementId: d, pathVariables: f, locale: p } = c;
  if (!u) return Id(e, r);
  let m = qi(u, {
      currentRoutePath: n.path,
      currentRoutePathLocalized: n.pathLocalized,
      currentPathVariables: n.pathVariables,
      hash: d,
      pathVariables: f,
      preserveQueryParams: t.preserveQueryParams && !kt,
      siteCanonicalURL: t.siteCanonicalURL,
      localeId: a,
    }),
    h = Ld(r.openInNewTab, !0),
    g = h === `_blank`,
    _ = Qd(m, g, t.siteCanonicalURL),
    v = { pathVariables: f, locale: p },
    y = qd(m, _, (e) =>
      Gd(
        t,
        l,
        () =>
          i(l, v, { priority: `user-blocking`, yieldBeforePreload: !1, shouldLoadRouteData: !g }),
        d,
        f,
        r.smoothScroll,
        e
      )
    );
  return {
    href: m,
    target: h,
    onClick: Kd(m, r.trackLinkClick, y),
    navigate: y,
    "data-framer-page-link-current":
      (n && Sd(n, { webPageId: l, hash: d, pathVariables: f }, s)) || void 0,
    preload: () =>
      i(l, v, { priority: `background`, yieldBeforePreload: !0, shouldLoadRouteData: !g }),
    _routeId: l,
    _pathVariables: f,
    _locale: p,
    _navigationUrl: _,
  };
}
function ef(e, t, n) {
  let r = nf(e.style, t.style),
    i = { ...e, ...t, ...(r && { style: r }), ref: n },
    { onTap: a, onClick: o } = t;
  if (!a && !o) return i;
  let { onClick: s, onTap: c } = e;
  return {
    ...i,
    onClick:
      o || s
        ? (e) => {
            (Ye(s) && s?.(e), o?.(e));
          }
        : void 0,
    onTap:
      a || c
        ? (e, t) => {
            (Ye(c) && c?.(e, t), !tf(e.target, n.current) && a?.(e, t));
          }
        : void 0,
  };
}
function tf(e, t) {
  if (!(e instanceof Element)) return !1;
  let n = e.closest(`[data-nested-link][href]`);
  return !!(n && n !== t && t?.contains(n));
}
function nf(e, t) {
  let n = V(e) ? e : void 0,
    r = n && !Qe(n),
    i = t && !Qe(t);
  if (r || i) return { ...n, ...t };
}
function rf(e, t, n) {
  if (!t) return e;
  let { onClick: r, ...i } = e;
  return r ? (n ? { ...i, onTap: r, onClick: af } : { ...i, onTap: r }) : e;
}
function af(e) {
  let t = hd(e.target);
  t && t.getAttribute(`target`) !== `_blank` && e.preventDefault();
}
function of(e, t, n, r, i, a) {
  let o = Yu(e) ? e : ad(e);
  if (!Yu(o)) return z(e) ? Id(e).href : void 0;
  if (!t.getRoute || !t.currentRouteId) return;
  let s = t.getRoute(t.currentRouteId),
    {
      webPageId: c,
      hash: l,
      pathVariables: u,
      hashVariables: d,
      unresolvedHashSlugs: f,
      unresolvedPathSlugs: p,
    } = o,
    m = t.getRoute(c),
    h = p || f ? a?.(p, f) : void 0;
  if (at(h)) return;
  let g = Object.assign({}, t.currentPathVariables, n, u, h?.path),
    _ = Object.assign({}, t.currentPathVariables, n, d, h?.hash);
  return qi(m, {
    currentRoutePath: s?.path,
    currentRoutePathLocalized: s?.pathLocalized,
    currentPathVariables: t.currentPathVariables,
    hash: l,
    pathVariables: g,
    hashVariables: _,
    relative: !1,
    preserveQueryParams: t.preserveQueryParams,
    onlyHash: r,
    siteCanonicalURL: t.siteCanonicalURL,
    localeId: i?.id,
    localeSlug: i?.slug,
  });
}
function sf() {
  return function () {
    async function e(e) {
      let t = new TextEncoder().encode(e),
        n = await crypto.subtle.digest(`SHA-256`, t);
      return Array.from(new Uint8Array(n))
        .map((e) => e.toString(16).padStart(2, `0`))
        .join(``);
    }
    function t(e) {
      let t = ``;
      for (let n = 0; n < e; n++)
        t += `ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789`.charAt(
          Math.floor(Math.random() * 62)
        );
      return t;
    }
    addEventListener(`message`, async (n) => {
      let { salt: r, difficulty: i, tokenLength: a, maxTime: o } = n.data,
        s = `0`.repeat(i),
        c = performance.now(),
        l = !0;
      for (; l;) {
        if (performance.now() - c > o) {
          ((l = !1), postMessage({ success: !1 }));
          return;
        }
        let n = t(a),
          i = `${Date.now()}:${n}`,
          u = await e(r + i);
        if (u.startsWith(s)) {
          postMessage({ success: !0, secret: i, hash: u });
          return;
        }
      }
    });
  }.toString();
}
async function cf() {
  return new Promise((e, t) => {
    let n = URL.createObjectURL(new Blob([`(`, sf(), `)()`], { type: `application/javascript` })),
      r = new Worker(n);
    ((r.onmessage = (t) => {
      (r.terminate(),
        URL.revokeObjectURL(n),
        t.data.success ? e({ secret: t.data.secret, hash: t.data.hash }) : e(void 0));
    }),
      (r.onerror = (e) => {
        (r.terminate(), URL.revokeObjectURL(n), t(e));
      }),
      r.postMessage({ salt: qC, difficulty: JC, tokenLength: YC, maxTime: XC }));
  });
}
function lf(e) {
  return ZC.exec(e)?.[1];
}
function uf(e, t) {
  return JSON.stringify(t === void 0 ? [e] : [e, t]);
}
function df() {
  let e = f.useContext(uw),
    t = f.useMemo(
      () =>
        $C.map((e) => ({
          inputRef: f.createRef(),
          originalName: e,
          methodsUsed: { setAttribute: !1, valueProperty: !1 },
        })),
      []
    );
  return {
    states: t,
    convertHoneypotFieldsForSubmission: f.useCallback(() => {
      t.forEach((e) => {
        let t = e.inputRef.current;
        t && (t.name = `${Vt}_${e.originalName}`);
      });
    }, [t]),
    replaceHoneypotWithMetadata: f.useCallback(
      (n) => {
        let r = t.length,
          i = 0,
          a = [];
        (t.forEach((e) => {
          let t = e.inputRef.current;
          if (t) {
            let r = t.name,
              o = t.value;
            if (o) {
              i++;
              let t = {
                [tw.name]: e.originalName,
                [tw.value]: o,
                [tw.setAttribute]: e.methodsUsed.setAttribute,
                [tw.valueProperty]: e.methodsUsed.valueProperty,
                [tw.isInputEventTrusted]: e.methodsUsed.isInputEventTrusted,
                [tw.inputChangeTimeSinceModuleLoad]: e.methodsUsed.inputChangeTimeSinceModuleLoad,
                [tw.wasFilledBeforeHydration]: e.methodsUsed.wasFilledBeforeHydration,
              };
              a.push(JSON.stringify(t));
            }
            (n.delete(r), (t.name = e.originalName));
          }
        }),
          n.append(`${Vt}_${nw.fieldData}`, `[${a.join(`,`)}]`),
          n.append(`${Vt}_${nw.fieldCount}`, r.toString()),
          n.append(`${Vt}_${nw.fieldFilledCount}`, i.toString()),
          n.append(`${Vt}_${nw.hpVersion}`, QC),
          n.append(`${Vt}_${nw.siteId}`, e || ``),
          n.append(`${Vt}_${nw.timeToSubmissionSinceModuleLoad}`, rw()));
      },
      [t, e]
    ),
  };
}
function ff({ states: e }) {
  return /* @__PURE__ */ O(w, {
    children: e.map((e) => /* @__PURE__ */ O(iw, { inputStateRef: e }, `hp_${e.originalName}`)),
  });
}
function pf({ router: e, nodeId: t, submitTrackingId: n }) {
  e?.pageviewEventData?.current &&
    (e.pageviewEventData.current instanceof Promise
      ? e.pageviewEventData.current.then((e) => {
          mf(e, t, n);
        })
      : mf(e.pageviewEventData.current, t, n));
}
function mf(e, t, n) {
  return Wn(
    `published_site_form_submit`,
    { ...e, nodeId: t ?? null, trackingId: n || null },
    `eager`
  );
}
function hf({ state: e }, { type: t }) {
  switch (t) {
    case `complete`:
      return e === `error` ? lw : cw;
    case `incomplete`:
      return e === `error` ? lw : sw;
    case `submit`:
      return aw;
    case `success`:
      return ow;
    case `error`:
      return lw;
    default:
      U(t);
  }
}
function gf({ state: e }) {
  return e === `incomplete` || e === `complete`;
}
function _f(e) {
  e.preventDefault();
}
function vf(e, t) {
  let n = ed(e, !1) ? e : `https://${e}`,
    r = document.createElement(`a`);
  ((r.href = n),
    (r.target = `_self`),
    (r.style.display = `none`),
    t.current && (t.current.appendChild(r), r.click(), r.remove()));
}
function yf(e) {
  if (e.children.length === 0) return !1;
  for (let t of e.children)
    if (
      t instanceof HTMLInputElement ||
      t instanceof HTMLTextAreaElement ||
      t instanceof HTMLSelectElement
    ) {
      if ((t.required && t.value === ``) || yt(t)) return !0;
    } else if (yf(t)) return !0;
  return !1;
}
async function bf(e, t, n, r, i) {
  let a = await cf();
  if (!a) throw Error(`Failed to calculate proof of work`);
  let o = { "Framer-Site-Id": r, "Framer-POW": a.secret, "Framer-Form-Fields": mt(n, t) };
  i && (o[`Framer-Form-Schema`] = i);
  let s = await fetch(e, { body: t, method: `POST`, headers: o });
  if (s.ok) return s;
  {
    let e = await s.json(),
      t = `Failed to submit form`;
    throw xf(e) ? Error(`${t} - ${e.error.message}`) : Error(t);
  }
}
function xf(e) {
  return (
    typeof e == `object` &&
    !!e &&
    `error` in e &&
    V(e.error) &&
    `message` in e.error &&
    typeof e.error.message == `string`
  );
}
function Sf({ EditorBar: e, fast: t = !1 }) {
  let n = S(uw),
    r = l(Mt, t ? mw : hw, Pt),
    i = JS(),
    a = s(() => {
      let e = {},
        t;
      for (t in i)
        i.hasOwnProperty(t) &&
          (t.startsWith(`editorBar`) || t.startsWith(`onPage`)) &&
          (e[t] = i[t]);
      return e;
    }, [i]);
  return !e || !n || !r
    ? null
    : /* @__PURE__ */ O(pw, {
        children: /* @__PURE__ */ O(y, {
          children: /* @__PURE__ */ O(e, { framerSiteId: n, features: a }),
        }),
      });
}
function Cf(e, t) {
  return e.replace(Vv, (e, n) => {
    let r = t[n];
    return typeof r != `string` || r.length === 0 ? e : encodeURIComponent(r);
  });
}
function wf({ currentRoutePath: e, routerAPI: t, children: n }) {
  let r = M(),
    i = M(),
    a = M(t),
    o = M(null);
  ((a.current = t),
    h(() => {
      e && ((r.current ??= /* @__PURE__ */ new Set()), r.current.add(e), i.current?.(e));
    }, [e]));
  let [s] = A(() => ({
    getInitialState: () => ({
      visitedPages: r.current ?? /* @__PURE__ */ new Set(),
      getCurrentRoutePath: () =>
        a.current ? Ef(a.current, a.current.currentRouteId, a.current.currentPathVariables) : ``,
      resolveRoute: (e) => (a.current ? Ef(a.current, e.webPageId, e.pathVariables) : ``),
      setRouteChangeHandler: (e) => {
        i.current = e;
      },
      sendTrackingEvent: async (e) => {
        a.current && Tf(a.current.pageviewEventData.current, e);
      },
    }),
    triggerStateRef: o,
  }));
  return /* @__PURE__ */ O(gw.Provider, { value: s, children: n });
}
async function Tf(e, t) {
  if (!qn(t.trackingId)) return;
  let n = e instanceof Promise ? await e : e;
  n &&
    Wn(`published_site_trigger_invoke`, { ...n, ...t, trackingId: t.trackingId || null }, `lazy`);
}
function Ef(e, t, n) {
  let r = e.getRoute(t);
  return r?.path ? (n ? Cf(r.path, n) : r.path) : ``;
}
function Df(e, t) {
  if (e.routeId !== t.routeId) return !1;
  if (e.pathVariables === t.pathVariables) return !0;
  let n = e.pathVariables || {},
    r = t.pathVariables || {};
  return n.length === r.length && Object.keys(n).every((e) => n[e] === r[e]);
}
function Of() {
  let e = Intl.DateTimeFormat().resolvedOptions();
  ((_w = e.timeZone), (vw = e.locale));
}
function kf({
  routeId: e,
  url: t,
  pathVariables: n,
  localeId: r,
  contentLocaleId: i,
  canonicalPathVariables: a,
}) {
  Si(
    {
      routeId: e,
      pathVariables: n,
      localeId: r,
      paginationInfo: pi()?.paginationInfo,
      contentLocaleId: i,
      canonicalPathVariables: a,
    },
    t
  );
}
function Af(e, t, n) {
  let { path: r } = t;
  if (!r) return;
  let {
      historyPath: i,
      hash: a,
      pathVariables: o,
      localeId: s,
      currentRoutePath: c,
      contentLocaleId: l,
      canonicalPathVariables: u,
    } = n,
    d = c !== void 0 && c === r,
    f = pi();
  Si(
    {
      routeId: e,
      hash: a,
      pathVariables: o,
      contentLocaleId: l,
      canonicalPathVariables: u,
      localeId: s,
      queryParamBackAnchorSearch: d ? f?.queryParamBackAnchorSearch : void 0,
    },
    i
  );
}
function jf(e, t, n, r) {
  let i = pi();
  t.path &&
    i?.hash !== n.hash &&
    (r?.(),
    Si(
      {
        routeId: e,
        hash: n.hash,
        pathVariables: n.pathVariables,
        localeId: n.localeId,
        queryParamBackAnchorSearch: i?.queryParamBackAnchorSearch,
        paginationInfo: i?.paginationInfo,
        contentLocaleId: i?.contentLocaleId,
        canonicalPathVariables: i?.canonicalPathVariables,
      },
      qi(t, n)
    ));
}
function Mf() {
  return pr() ? (gr() >= 17 ? Sw : xw) : Cw;
}
function Nf(e = zf) {
  let t = (e) => {
    e.persisted && Hf();
  };
  (pr() && P.addEventListener(`pageshow`, t), (bw = Date.now() - Mf()));
  let n = Pf(),
    r = Bf(e);
  return function () {
    (P.removeEventListener(`pageshow`, t), n(), r());
  };
}
function Pf() {
  let e = P.history.scrollRestoration;
  return (
    (P.history.scrollRestoration = `manual`),
    function () {
      P.history.scrollRestoration = e;
    }
  );
}
function Ff(e) {
  return V(e) && typeof e.x == `number` && typeof e.y == `number`;
}
function If() {
  return { x: P.scrollX, y: P.scrollY };
}
function Lf() {
  let e = pi();
  if (!e) return;
  let { scrollPosition: t } = e;
  if (Ff(t)) return t;
}
function Rf(e) {
  let t = pi();
  t && (bi({ ...t, scrollPosition: e }), (bw = Date.now()));
}
function zf(e, t = !1) {
  let n = Lf();
  if (!(n && n.x === e.x && n.y === e.y)) {
    if (!t) {
      let e = Mf();
      if (Date.now() - bw < e) return;
    }
    Rf(e);
  }
}
function Bf(e) {
  let t = () => {
      e(If());
    },
    n = () => {
      e(If(), !0);
    },
    r = () => {
      document.visibilityState === `hidden` && n();
    };
  (document.addEventListener(`visibilitychange`, r), P.addEventListener(`pagehide`, n));
  let i = () => {
    (document.removeEventListener(`visibilitychange`, r), P.removeEventListener(`pagehide`, n));
  };
  if (!(`onscrollend` in P)) {
    let e = Vf(t);
    return function () {
      (i(), e());
    };
  }
  return (
    P.addEventListener(`scrollend`, t),
    function () {
      (i(), P.removeEventListener(`scrollend`, t));
    }
  );
}
function Vf(e) {
  let t, n;
  function r() {
    (clearTimeout(t), (t = void 0), (n = void 0));
  }
  let i = () => {
      let t = n;
      (r(), t !== void 0 && mi(pi()) === t && e());
    },
    a = () => {
      let e = mi(pi());
      e === void 0 ? r() : (clearTimeout(t), (n = e), (t = P.setTimeout(i, Mf())));
    };
  return (
    P.addEventListener(`scroll`, a),
    function () {
      (P.removeEventListener(`scroll`, a), r());
    }
  );
}
function Hf() {
  let e = Lf();
  return e ? (P.scrollTo(e.x, e.y), !0) : !1;
}
function Uf(e, t) {
  let n = t ? { behavior: `smooth`, block: `start`, inline: `nearest` } : void 0;
  e.scrollIntoView(n);
}
function Wf(e, t) {
  let n = e && document.getElementById(e);
  if (n) return (Uf(n, t), !0);
}
function Gf(e, t, n) {
  n !== `preserve-scroll-position` &&
    Ue.render(
      () => {
        (n === `restore-scroll-position` && Hf()) || Wf(e, t) || P.scrollTo(0, 0);
      },
      !1,
      !0
    );
}
function Kf(e, t) {
  Ue.read(() => {
    P.scrollY === 0 &&
      P.scrollX === 0 &&
      Ue.render(
        () => {
          Hf() || Wf(e, t);
        },
        !1,
        !0
      );
  });
}
function qf(e) {
  let t = JS().scrollRestoration,
    r = M(void 0),
    i = M(!1),
    a = !(!t || e),
    o = C(
      (e) => {
        ((r.current = e), a && (i.current = !0));
      },
      [a]
    ),
    s = C((e, t = !1) => {
      i.current || zf(e, t);
    }, []),
    c = C(() => {
      a && (i.current = !0);
    }, [a]),
    l = C(() => r.current !== void 0 || i.current, []),
    u = C((e, t) => {
      let n = r.current;
      n &&
        n.routeId === e &&
        n.remountKey === t &&
        ((r.current = void 0), (i.current = !1), Gf(n.hash, n.shouldSmoothScroll, n.behavior));
    }, []);
  return (
    n(() => {
      if (a) return Nf(s);
    }, [a, s]),
    {
      usesCustomScrollRestoration: a,
      isNavigationCommitPending: l,
      onHistoryTraversal: c,
      scheduleScroll: o,
      commitNavigationScroll: u,
    }
  );
}
function Jf({ currentRouteId: e, remountKey: t, scrollRestoration: r }) {
  let { commitNavigationScroll: i, usesCustomScrollRestoration: a } = r;
  return (
    n(() => {
      i(e, t);
    }),
    h(() => {
      a && Kf(P.location.hash.slice(1) || void 0, !1);
    }, []),
    null
  );
}
function Yf() {
  let [e, t] = f.useState(0);
  return [e, f.useCallback(() => t((e) => e + 1), [])];
}
function Xf({ children: e, loadSnippetsModule: t, serverDatabaseClient: n }) {
  let r = f.useMemo(() => ({ loadSnippetsModule: t, serverDatabaseClient: n }), [t, n]);
  return /* @__PURE__ */ O(Pw.Provider, { value: r, children: e });
}
function Zf() {
  return f.useContext(Pw);
}
function Qf(e) {
  return { start: `<!-- Snippet: ${e} -->`, end: `<!-- SnippetEnd: ${e} -->` };
}
async function $f(e, t, n = `beforeend`) {
  let r, i;
  switch (n) {
    case `beforebegin`:
      (H(t.parentNode, `Can't use 'beforebegin' with a referenceNode at the top level`),
        (r = t.parentNode),
        (i = t));
      break;
    case `afterend`:
      (H(t.parentNode, `Can't use 'afterend' with a referenceNode at the top level`),
        (r = t.parentNode),
        (i = t.nextSibling));
      break;
    case `afterbegin`:
      ((r = t), (i = t.firstChild));
      break;
    case `beforeend`:
      ((r = t), (i = null));
      break;
    default:
      U(n);
  }
  let a = document.createRange();
  (a.selectNodeContents(r), await ep(a.createContextualFragment(e), r, i));
}
async function ep(e, t, n) {
  for (let r = e.firstChild; r; r = r.nextSibling) {
    if (r instanceof HTMLScriptElement) {
      let e = tp(r, t, n);
      e !== void 0 && (await e);
      continue;
    }
    let e = r.cloneNode(!1);
    (t.insertBefore(e, n), r.firstChild && (await ep(r, e, null)));
  }
}
function tp(e, t, n) {
  let r = e.cloneNode(!0);
  if (
    !e.hasAttribute(`src`) ||
    e.hasAttribute(`async`) ||
    e.hasAttribute(`defer`) ||
    e.getAttribute(`type`)?.toLowerCase() === `module`
  )
    t.insertBefore(r, n);
  else return np(r, t, n);
}
function np(e, t, n) {
  return new Promise((r) => {
    ((e.onload = e.onerror = r), t.insertBefore(e, n));
  });
}
function rp(e) {
  let t, n;
  switch (e) {
    case `bodyStart`:
      ((t = Aw), (n = jw));
      break;
    case `bodyEnd`:
      ((t = Mw), (n = Nw));
      break;
    case `headStart`:
      ((t = Ew), (n = Dw));
      break;
    case `headEnd`:
      ((t = Ow), (n = kw));
  }
  let r = e === `bodyStart` || e === `bodyEnd` ? document.body : document.head,
    i = null,
    a = null;
  for (let e of r.childNodes) {
    if (e.nodeType !== Node.COMMENT_NODE) continue;
    let r = `<!--${e.nodeValue}-->`;
    r === t ? (i = e) : r === n && (a = e);
  }
  return { start: i, end: a };
}
function ip(e, t, n) {
  if (!t || !n) return { start: null, end: null };
  let r = null,
    i = null,
    { start: a, end: o } = Qf(e),
    s = t.nextSibling;
  for (; s && s !== n;) {
    if (s.nodeType !== Node.COMMENT_NODE) {
      s = s.nextSibling;
      continue;
    }
    let e = `<!--${s.nodeValue}-->`;
    if (e === a) r = s;
    else if (e === o) {
      i = s;
      break;
    }
    s = s.nextSibling;
  }
  return { start: r, end: i };
}
async function ap(e, t, n) {
  if (t.length === 0) return;
  let { start: r, end: i } = rp(e),
    a = e === `bodyStart` || e === `bodyEnd` ? document.body : document.head;
  for (let e of t) {
    let { start: t, end: o } = ip(e.id, r, i),
      s = t && o;
    if (s && e.loadMode === `once`) continue;
    if ((op(t, o), s)) {
      await $f(e.code, o, `beforebegin`);
      continue;
    }
    let { start: c, end: l } = Qf(e.id),
      u = `${c}\n${e.code}\n${l}`,
      d = cp(e.id, n, r, i);
    d ? await $f(u, d, `afterend`) : await $f(u, r ?? a, r ? `afterend` : `beforeend`);
  }
}
function op(e, t) {
  if (!e || !t) return;
  let n = e.nextSibling;
  for (; n && n !== t;) {
    let e = n.nextSibling;
    (sp(n) && n.remove(), (n = e));
  }
}
function sp(e) {
  if (e.nodeType !== Node.ELEMENT_NODE) return !0;
  if (e.nodeName === `SCRIPT`) {
    let t = e.type;
    if (!t || t === `text/javascript` || t === `module`) return !1;
  }
  return !0;
}
function cp(e, t, n, r) {
  let i = t.indexOf(e) - 1;
  if (i < 0) return null;
  for (let e = i; e >= 0; e--) {
    let i = t[e];
    if (!i) continue;
    let a = ip(i, n, r).end;
    if (a) return a;
  }
  return null;
}
function lp() {
  let { loadSnippetsModule: e, serverDatabaseClient: t } = Zf();
  return C(
    async (n, r, i, a) => {
      if (!e) return;
      let o = document.getElementById(ww)?.dataset[Tw] !== void 0;
      if (a && o) return;
      let { getSnippets: s, snippetsSorting: c } = await e.readMaybeAsync(),
        l = await s(n, r, i, t);
      for (let e in l) {
        let t = e,
          n = l[t],
          r = c[t];
        await ap(t, n, r);
      }
    },
    [e, t]
  );
}
function up(e, t) {
  e.startsWith(`/`) && (e = `.` + e);
  let n = new URL(t);
  return (n.pathname.endsWith(`/`) || (n.pathname += `/`), new URL(e, n).href);
}
async function dp({
  siteCanonicalURL: e,
  activeLocale: t,
  contentLocale: n,
  currentRoute: r,
  currentRouteId: i,
  currentPathVariables: a,
  locales: o,
  collectionUtils: s,
}) {
  if (!e || !t || !n || !r) return;
  let c,
    l = [],
    u = o.find((e) => e.id === $_),
    { path: d } = await jr({
      currentLocale: t,
      nextLocale: n,
      defaultLocale: u,
      route: r,
      routeId: i,
      pathVariables: a,
      collectionUtils: s,
      preserveQueryParams: !1,
    });
  d && (c = up(d, e));
  let f;
  for (let n of o) {
    if (r.includedLocales && !r.includedLocales.includes(n.id)) continue;
    let { path: o, isMissingInLocale: c } = await jr({
      currentLocale: t,
      nextLocale: n,
      defaultLocale: u,
      route: r,
      routeId: i,
      pathVariables: a,
      collectionUtils: s,
      preserveQueryParams: !1,
    });
    if (!o || c) continue;
    let d = up(o, e);
    (l.push({ href: d, hrefLang: n.code }), n.id === "default" && (f = d));
  }
  let p = l.length > 1;
  return (
    f && p && l.push({ href: f, hrefLang: `x-default` }),
    () => {
      (ci(c, P.location.href), li(p ? l : []));
    }
  );
}
function fp({
  activeLocale: e,
  contentLocale: t,
  currentPathVariables: n,
  currentRoute: r,
  currentRouteId: i,
  isInitialNavigation: a,
  locales: o,
  siteCanonicalURL: s,
}) {
  let c = rr(),
    l = lp();
  h(() => {
    let u = !0,
      d = () => void (u = !1);
    return !e || !t
      ? (l(i, n ?? {}, e, a).catch((e) => {
          u && bu(e);
        }),
        d)
      : ((e.id === t.id
          ? /* @__PURE__ */ xr()
          : jr({
              currentLocale: e,
              nextLocale: t,
              defaultLocale: o.find(({ id: e }) => e === $_),
              route: r,
              routeId: i,
              pathVariables: n,
              collectionUtils: c,
              preserveQueryParams: !1,
            })
        )
          .then(async (d) => {
            if (!u) return;
            let f = d ? d.pathVariables : n;
            if ((await l(i, f ?? {}, t, a), !u)) return;
            let p = await dp({
              siteCanonicalURL: s,
              activeLocale: e,
              contentLocale: t,
              currentRoute: r,
              currentRouteId: i,
              currentPathVariables: n,
              locales: o,
              collectionUtils: c,
            });
            u && p?.();
          })
          .catch((e) => {
            u && bu(e);
          }),
        d);
  }, [e, c, t, n, r, i, a, l, o, s]);
}
function pp(e) {
  if (!e) return Dt;
  let t = !1;
  return () => {
    t || ((t = !0), e?.());
  };
}
function mp(e) {
  let t = Oi(e),
    n = M(void 0),
    r = C(() => {
      (n.current?.abort(), (n.current = void 0));
    }, []);
  return {
    startNavigation: C(
      async (e, i, a, o = !0) => {
        r();
        let s = o ? new AbortController() : void 0;
        n.current = s;
        let c = s?.signal,
          l = Pn(c);
        if ((i.promise.finally(l), a === void 0)) return (e(c), i.promise);
        let u,
          d = new Promise((e, t) => {
            ((u = e), c?.addEventListener(`abort`, t));
          }).catch(Dt);
        if ((t(d, s, a), e(c), await i.promise, c?.aborted)) return;
        let f = P.navigation?.transition;
        u();
        try {
          await f?.finished;
        } catch (e) {
          console.error(`Navigation transition failed`, e);
        }
        c?.aborted || iy();
      },
      [r, t]
    ),
    cancelPendingNavigation: r,
  };
}
function hp({
  defaultPageStyle: e,
  disableHistory: t,
  initialPathVariables: r,
  initialRoute: a,
  notFoundPage: o,
  collectionUtils: c,
  routes: l,
  initialLocaleId: d,
  initialCollectionItemId: f,
  initialContentLocaleIdOverride: p,
  locales: m = Q_,
  initialCanonicalPathVariables: g,
  preserveQueryParams: _ = !1,
  LayoutTemplate: v,
  EditorBar: y,
  siteCanonicalURL: b,
  adaptLayoutToTextDirection: x,
}) {
  ca();
  let S = s(() => Aa(l), [l]),
    w = C((e) => l[S(e)], [l, S]),
    T = Ci({
      disabled: t,
      routes: l,
      routeId: a,
      initialPathVariables: r,
      initialLocaleId: d,
      initialContentLocaleId: p,
      initialCanonicalPathVariables: g,
    }),
    E = oi(),
    [D, A] = Yf(),
    j = di(`framer-route-change`),
    N = M(!0),
    F = M(),
    I = M(0),
    ee = M(a),
    te = M(r),
    ne = M(),
    re = M(d),
    ie = qf(t),
    { isNavigationCommitPending: ae, usesCustomScrollRestoration: oe } = ie,
    { startNavigation: se, cancelPendingNavigation: ce } = mp(oe),
    le = rr(),
    ue = ie.scheduleScroll,
    de = re.current,
    fe = ee.current,
    pe = te.current,
    me = l[fe],
    L = me?.path;
  if (!me) throw Error(`Router cannot find route for ${fe}`);
  let he = s(() => m.find(({ id: e }) => e === $_), [m]),
    ge = s(() => m.find(({ id: e }) => (de ? e === de : e === "default")) ?? null, [de, m]),
    {
      contentLocale: _e,
      currentCanonicalPathVariables: ve,
      pageExistsInCurrentLocale: R,
      setRouteContentState: ye,
    } = _p({
      activeLocale: ge,
      currentRoute: me,
      initialCanonicalPathVariables: g,
      initialContentLocaleIdOverride: p,
      locales: m,
      routes: l,
    }),
    be = ge?.textDirection ?? `ltr`,
    xe = x ? be : `ltr`;
  n(() => {
    x && document.documentElement.setAttribute(`dir`, be);
  }, [be, x]);
  let Se = ge?.code;
  n(() => {
    Se && document.documentElement.setAttribute(`lang`, Se);
  }, [Se]);
  let Ce = Ei(),
    we = s(
      () => ({
        activeLocale: ge,
        contentLocale: _e,
        locales: m,
        setLocale: async (e) => {
          let n = ++I.current,
            r = j({ localized: !0 });
          if ((await zv({ priority: `user-blocking`, continueAfter: `paint` }), n !== I.current)) {
            r.ignore?.();
            return;
          }
          let i;
          z(e) ? (i = e) : V(e) && (i = e.id);
          let a = m.find(({ id: e }) => e === i);
          if (!a) {
            r.ignore?.();
            return;
          }
          let o = ee.current,
            s = l[o];
          if (!s) {
            r.ignore?.();
            return;
          }
          let c = Wi(b);
          try {
            let e = await Ce({
              currentLocale: ge,
              nextLocale: a,
              route: s,
              routeId: o,
              defaultLocale: he,
              pathVariables: te.current,
              preserveQueryParams: _,
              sitePrefix: c,
            });
            if (!e || n !== I.current) {
              r.ignore?.();
              return;
            }
            let i = e.path && c + e.path,
              { contentLocaleId: l, canonicalPathVariables: d } = await Pr({
                activeLocale: a,
                defaultLocale: he,
                collectionUtilsCache: le,
                locales: m,
                pathVariables: e.pathVariables,
                route: s,
                routeId: o,
              });
            if (n !== I.current) {
              r.ignore?.();
              return;
            }
            ((N.current = !1),
              (re.current = a.id),
              (F.current = i),
              (te.current = e.pathVariables),
              ye(l, d));
            let f = s.path && e.pathVariables ? Cf(s.path, e.pathVariables) : s.path;
            (ue({
              routeId: o,
              remountKey: `${a.id}${f}`,
              hash: void 0,
              shouldSmoothScroll: !1,
              behavior: `preserve-scroll-position`,
            }),
              se(
                () => {
                  E(o, o, () => u(A));
                },
                r,
                t
                  ? void 0
                  : i
                    ? () => {
                        kf({
                          routeId: o,
                          url: i,
                          pathVariables: e.pathVariables,
                          localeId: a.id,
                          contentLocaleId: l,
                          canonicalPathVariables: d,
                        });
                      }
                    : void 0,
                !1
              ));
          } catch {
            r.ignore?.();
          }
        },
      }),
      [ge, he, _e, t, A, m, _, ye, l, ue, se, E, j, Ce, le, b]
    ),
    Te = C(
      (e, t, n, r, i, a, o, s, c, d, f) => {
        N.current = !1;
        let p = ee.current,
          m = l[e],
          h = Nn(m, n),
          g = m?.path && i ? Cf(m.path, i) : m?.path;
        ((ee.current = e),
          (re.current = t),
          (te.current = i),
          (ne.current = void 0),
          ye(a, o),
          (F.current = r),
          ue({
            routeId: e,
            remountKey: `${t}${g}`,
            hash: h,
            shouldSmoothScroll: d ?? !1,
            behavior: s
              ? oe
                ? `restore-scroll-position`
                : `preserve-scroll-position`
              : `scroll-to-hash-or-top`,
          }),
          s
            ? (ce(), u(A))
            : se(
                (t) => {
                  E(p, e, () => u(A), t);
                },
                c,
                f,
                !0
              ));
      },
      [A, ye, l, oe, ue, se, E, ce]
    );
  (wi(ie, ee, Te, T),
    h(() => {
      if (t) return;
      let e = () => {
        let e = pi(),
          t = P.location.hash === `` ? void 0 : P.location.hash.slice(1);
        (e && Nn(l[e.routeId], e.hash) === t) ||
          xi({
            ...(e ||
              (gi() ?? { routeId: ee.current, pathVariables: te.current, localeId: re.current })),
            hash: t,
            scrollPosition: void 0,
          });
      };
      return (P.addEventListener(`hashchange`, e), () => P.removeEventListener(`hashchange`, e));
    }, [t, l]));
  let Ee = C(
      async (e, n, r, i, a) => {
        let o = S(e),
          s = l[o],
          c = un(s?.page) ? s.page.getStatus() : void 0,
          u = c?.hasRendered,
          d = j({ cached: u, preloaded: u ? void 0 : c?.hasLoaded }),
          f = pp(a);
        if (
          (zv({
            priority: `background`,
            ensureContinueBeforeUnload: !0,
            continueAfter: `paint`,
          }).then(f),
          await zv({ priority: `user-blocking`, continueAfter: `paint` }),
          r)
        ) {
          let e = /* @__PURE__ */ new Set(),
            t = s?.path ?? `/`;
          for (let n of t.matchAll(Vv)) {
            let t = n[1];
            if (t === void 0) throw Error(`A matching path variable should not be undefined`);
            e.add(t);
          }
          r = Object.fromEntries(Object.entries(r).filter(([t]) => e.has(t)));
        }
        let p = Nn(s, n),
          h = te.current,
          g = re.current;
        if (
          ne.current === void 0 &&
          Df({ routeId: ee.current, pathVariables: h }, { routeId: o, pathVariables: r })
        ) {
          let e = ae();
          if (e) {
            let e = s?.path && r ? Cf(s.path, r) : s?.path;
            ue({
              routeId: o,
              remountKey: `${g}${e}`,
              hash: p,
              shouldSmoothScroll: i ?? !1,
              behavior: `scroll-to-hash-or-top`,
            });
          } else ce();
          (d.ignore?.(), !e && oe && Gf(p, i, `scroll-to-hash-or-top`));
          let a = l[o];
          (!t &&
            a &&
            jf(
              o,
              a,
              {
                currentRoutePath: a.path,
                currentRoutePathLocalized: a.pathLocalized,
                currentPathVariables: h,
                pathVariables: r,
                hash: n,
                localeId: g,
                preserveQueryParams: _,
                siteCanonicalURL: b,
              },
              f
            ),
            !e && !oe && Gf(p, i, `scroll-to-hash-or-top`));
          return;
        }
        if (!s) return;
        let v = l[ee.current],
          y =
            Wi(b) +
            qi(s, {
              currentRoutePath: v?.path,
              currentRoutePathLocalized: v?.pathLocalized,
              currentPathVariables: h,
              hash: n,
              pathVariables: r,
              localeId: g,
              localeSlug: m.find(({ id: e }) => e === g)?.slug,
              preserveQueryParams: _,
              relative: !1,
              siteCanonicalURL: b,
            }),
          x = {};
        ne.current = x;
        let { contentLocaleId: C, canonicalPathVariables: w } = await Pr({
          activeLocale: ge,
          defaultLocale: he,
          collectionUtilsCache: le,
          locales: m,
          pathVariables: r,
          route: s,
          routeId: o,
        });
        ne.current === x &&
          Te(
            o,
            g,
            n,
            y,
            r,
            C,
            w,
            !1,
            d,
            i,
            t
              ? void 0
              : () => {
                  (f(),
                    Af(o, s, {
                      historyPath: y,
                      currentRoutePath: v?.path,
                      hash: n,
                      pathVariables: r,
                      contentLocaleId: C,
                      canonicalPathVariables: w,
                      localeId: g,
                    }));
                }
          );
      },
      [ce, S, l, m, Te, t, _, b, j, oe, ae, ue, le, he, ge]
    ),
    De = F.current,
    Oe = yw(me, fe, De, pe, ge, f),
    ke = N.current;
  fp({
    activeLocale: ge,
    contentLocale: _e,
    currentPathVariables: pe,
    currentRoute: me,
    currentRouteId: fe,
    isInitialNavigation: ke,
    locales: m,
    siteCanonicalURL: b,
  });
  let Ae = s(
      () => ({
        navigate: Ee,
        getRoute: w,
        currentRouteId: fe,
        currentPathVariables: pe,
        currentCanonicalPathVariables: ve,
        routes: l,
        collectionUtils: c,
        preserveQueryParams: _,
        pageviewEventData: Oe,
        siteCanonicalURL: b,
        isInitialNavigation: ke,
      }),
      [Ee, w, fe, pe, ve, l, c, _, b, Oe, ke]
    ),
    je = L && pe ? Cf(L, pe) : L,
    Me = `${de}${je}`,
    Ne = Ao(() => ({ ...e, display: `contents` }));
  return /* @__PURE__ */ O(En, {
    api: Ae,
    children: /* @__PURE__ */ O(Wv.Provider, {
      value: we,
      children: /* @__PURE__ */ O(Gv.Provider, {
        value: xe,
        children: /* @__PURE__ */ O(mC, {
          children: /* @__PURE__ */ O(zi, {
            routerRenderKey: D,
            currentRouteId: fe,
            isNavigationCommitPending: ie.isNavigationCommitPending,
            children: /* @__PURE__ */ k(wf, {
              currentRoutePath: je,
              routerAPI: Ae,
              children: [
                y && /* @__PURE__ */ O(Sf, { EditorBar: y, fast: !0 }),
                /* @__PURE__ */ O(ZS, {
                  children: /* @__PURE__ */ k(vu, {
                    children: [
                      /* @__PURE__ */ O(My.Start, {}),
                      /* @__PURE__ */ O(Jf, {
                        currentRouteId: fe,
                        remountKey: Me,
                        scrollRestoration: ie,
                      }),
                      /* @__PURE__ */ O(Py, {
                        notFoundPage: o,
                        defaultPageStyle: e,
                        routerRenderKey: D,
                        children: /* @__PURE__ */ O(gp, {
                          LayoutTemplate: v,
                          webPageId: me?.abTestingVariantId ?? fe,
                          style: e,
                          children: (t) =>
                            /* @__PURE__ */ O(
                              i,
                              { children: R ? pa(me.page, t ? Ne : e) : o && pa(o, e) },
                              Me
                            ),
                        }),
                      }),
                      y && /* @__PURE__ */ O(Sf, { EditorBar: y }),
                      /* @__PURE__ */ O(ia, {}),
                      /* @__PURE__ */ O(My.End, {}),
                    ],
                  }),
                }),
              ],
            }),
          }),
        }),
      }),
    }),
  });
}
function gp({ LayoutTemplate: e, webPageId: t, style: n, children: r }) {
  return e ? /* @__PURE__ */ O(e, { webPageId: t, style: n, children: r }) : r(!1);
}
function _p({
  activeLocale: e,
  currentRoute: t,
  initialCanonicalPathVariables: n,
  initialContentLocaleIdOverride: r,
  locales: i,
  routes: a,
}) {
  let o = M(n),
    c = M(r),
    l = c.current,
    u = !e || !t.includedLocales || t.includedLocales.includes(e.id),
    d = s(() => {
      if (!e) return null;
      let n;
      return (
        (n = u
          ? (l ?? t?.canonicalLocaleIdByLocaleId?.[e.id])
          : Object.values(a).find((e) => e.path && by.has(e.path))?.canonicalLocaleIdByLocaleId?.[
              e.id
            ]),
        n ? (i.find(({ id: e }) => e === n) ?? e) : e
      );
    }, [e, t, i, l, u, a]),
    f = C((e, t) => {
      ((c.current = e), (o.current = t));
    }, []);
  return {
    contentLocale: d,
    currentCanonicalPathVariables: o.current,
    pageExistsInCurrentLocale: u,
    setRouteContentState: f,
  };
}
function vp(e) {
  return new Promise((t, n) => {
    try {
      new URL(e);
      let r = new Image();
      ((r.onload = () => t()), (r.onerror = n), (r.src = e));
    } catch (e) {
      n(e);
    }
  });
}
function yp(e) {
  return typeof e == `object` && !!e;
}
function bp(e, t) {
  if (t === ``) return e;
  let n = t.split(/[.[\]]+/u).filter((e) => e.length > 0),
    r = e;
  for (let e of n) {
    if (!yp(r)) return;
    r = r[e];
  }
  return r;
}
function xp(e) {
  return `${e.credentials}:${e.url}`;
}
function Sp(e) {
  return z(e) && !Number.isNaN(Number(e));
}
function Cp(e, t) {
  switch (e) {
    case `string`:
      return z(t) || B(t);
    case `color`:
      return z(t);
    case `boolean`:
      return Xe(t);
    case `number`:
      return B(t) || Sp(t);
    case `link`:
    case `image`:
      return z(t) && ed(t, !1);
    default:
      return !1;
  }
}
function wp(e, t) {
  if (e.status === `loading`) return t.fallbackValue;
  if (e.status === `error`) throw e.error;
  let n = bp(e.data, t.resultKeyPath);
  if ($e(n)) throw Error(`Key '${t.resultKeyPath}' not found in response`);
  if (!Cp(t.resultOutputType, n))
    throw Error(`Resolved value '${n}' is not valid for type '${t.resultOutputType}'`);
  return n;
}
function Tp(e) {
  return Math.max(e * 1e3, Iw);
}
function Ep(e, t) {
  if (W.current() === W.canvas) return !1;
  let n = Tp(t);
  return Date.now() >= e + n;
}
function Dp(e) {
  let {
    RootComponent: t,
    isWebsite: n,
    environment: r,
    routeId: i,
    framerSiteId: a,
    formFieldSchemaHashes: o,
    pathVariables: s,
    canonicalPathVariables: c,
    routes: l,
    collectionUtils: u,
    serverDatabaseClient: d,
    notFoundPage: p,
    isReducedMotion: m = !1,
    skipAnimations: h = !1,
    includeDataObserver: g = !1,
    localeId: _,
    locales: v,
    preserveQueryParams: y,
    EditorBar: b,
    defaultPageStyle: x,
    disableHistory: S,
    LayoutTemplate: C,
    siteCanonicalURL: w,
    adaptLayoutToTextDirection: T,
    loadSnippetsModule: E,
    initialCollectionItemId: D,
    initialContentLocaleIdOverride: k,
  } = e;
  if (
    (f.useEffect(() => {
      n || lb.start();
    }, []),
    n)
  )
    return /* @__PURE__ */ O(ji, {
      value: r ?? `preview`,
      children: /* @__PURE__ */ O(we, {
        reducedMotion: h ? `always` : m ? `user` : `never`,
        skipAnimations: h,
        children: /* @__PURE__ */ O(nr, {
          collectionUtils: u,
          children: /* @__PURE__ */ O(ir, {
            client: d,
            children: /* @__PURE__ */ O(Vw, {
              children: /* @__PURE__ */ O(uw.Provider, {
                value: a,
                children: /* @__PURE__ */ O(dw.Provider, {
                  value: o,
                  children: /* @__PURE__ */ O(Xf, {
                    loadSnippetsModule: E,
                    serverDatabaseClient: d,
                    children: /* @__PURE__ */ O(hp, {
                      initialRoute: i,
                      initialPathVariables: s,
                      initialCanonicalPathVariables: c,
                      initialLocaleId: _,
                      initialCollectionItemId: D,
                      initialContentLocaleIdOverride: k,
                      routes: l,
                      collectionUtils: u,
                      notFoundPage: p,
                      locales: v,
                      defaultPageStyle: x ?? { minHeight: `100vh`, width: `auto` },
                      preserveQueryParams: y,
                      EditorBar: b,
                      disableHistory: S,
                      LayoutTemplate: C,
                      siteCanonicalURL: w,
                      adaptLayoutToTextDirection: T,
                    }),
                  }),
                }),
              }),
            }),
          }),
        }),
      }),
    });
  {
    let e = g ? nS : f.Fragment;
    return /* @__PURE__ */ O(e, {
      children: /* @__PURE__ */ O(On, {
        routes: l,
        children: /* @__PURE__ */ O(Ux, {
          children: f.isValidElement(t) ? t : f.createElement(t, { key: i }),
        }),
      }),
    });
  }
}
function Op(e, t) {
  let n = Dn(),
    { activeLocale: r } = Fr(),
    i = Hd();
  return Ni(() => {
    let t = [],
      a = (e) => {
        if (e)
          return z(e) || Yu(e)
            ? of(e, n, void 0, void 0, r, o)
            : of(e.href, n, e.implicitPathVariables, e.refKey, r, o);
      };
    function o(e, n) {
      return i(e, n, r, t);
    }
    let s = e(a);
    if (t.length > 0) throw Promise.allSettled(t);
    return s;
  }, [n, r, i, ...t]);
}
function kp(e) {
  return {
    trace(...t) {
      return wb.getLogger(e)?.trace(...t);
    },
    debug(...t) {
      return wb.getLogger(e)?.debug(...t);
    },
    info(...t) {
      return wb.getLogger(e)?.info(...t);
    },
    warn(...t) {
      return wb.getLogger(e)?.warn(...t);
    },
    error(...t) {
      return wb.getLogger(e)?.error(...t);
    },
    get enabled() {
      return wb.getLogger(e) !== void 0;
    },
  };
}
function Ap(e) {
  return Np(e) || Ip(e);
}
function jp(e) {
  return Ze(e) && e.every(V);
}
function Mp(e) {
  return V(e) && Ye(e.read) && Ye(e.preload);
}
function Np(e) {
  return jp(e) || Mp(e);
}
function Pp(e) {
  return V(e) && V(e.schema);
}
function Fp(e) {
  return V(e) && V(e.collectionByLocaleId);
}
function Ip(e) {
  return Pp(e) || Fp(e);
}
function Lp(e) {
  return e.includes(Gw);
}
function Rp(e) {
  if (!Ip(e) || !e.id) return;
  let t = Uw.get(e.id);
  if (!t) return (Uw.set(e.id, new WeakRef(e)), e.id);
  if (t.deref() === e) return e.id;
}
function zp(e) {
  let t = Rp(e);
  if (t) return t;
  let n = Ww.get(e);
  if (n) return n;
  let r = `${Gw}${Math.random().toString(16).slice(2)}`;
  return (Ww.set(e, r), r);
}
function Bp(e) {
  if (e === void 0) return;
  if (typeof e != `function`) return e;
  let t = e();
  return () => e() ?? t;
}
function Vp(e) {
  if (e !== void 0) return Sr(e);
}
function Hp(e) {
  return V(e) && e.type === `Collection`;
}
function Up(e, t) {
  return Hp(t) && Ap(t.data) ? zp(t.data) : t;
}
function Wp(e, t) {
  let n = t?.id ?? `default`;
  return JSON.stringify(e, Up) + n;
}
function Gp() {
  return (
    Symbol.dispose ||
      Object.defineProperty(Symbol, "dispose", {
        value: Symbol.for(`Symbol.dispose`),
        writable: !1,
        enumerable: !1,
        configurable: !1,
      }),
    Symbol.dispose
  );
}
function Kp() {
  var e =
      typeof SuppressedError == `function`
        ? SuppressedError
        : function (e, t) {
            var n = Error();
            return ((n.name = `SuppressedError`), (n.error = e), (n.suppressed = t), n);
          },
    t = {},
    n = [];
  function r(e, t) {
    if (t != null) {
      if (Object(t) !== t)
        throw TypeError(
          `using declarations can only be used with objects, functions, null, or undefined.`
        );
      if (e) var r = t[Symbol.asyncDispose || Symbol.for(`Symbol.asyncDispose`)];
      if (r === void 0 && ((r = t[Symbol.dispose || Symbol.for(`Symbol.dispose`)]), e)) var i = r;
      if (typeof r != `function`) throw TypeError(`Object is not disposable.`);
      (i &&
        (r = function () {
          try {
            i.call(t);
          } catch (e) {
            return Promise.reject(e);
          }
        }),
        n.push({ v: t, d: r, a: e }));
    } else e && n.push({ d: t, a: e });
    return t;
  }
  return {
    e: t,
    u: r.bind(null, !1),
    a: r.bind(null, !0),
    d: function () {
      var r,
        i = this.e,
        a = 0;
      function o() {
        for (; (r = n.pop());)
          try {
            if (!r.a && a === 1) return ((a = 0), n.push(r), Promise.resolve().then(o));
            if (r.d) {
              var e = r.d.call(r.v);
              if (r.a) return ((a |= 2), Promise.resolve(e).then(o, s));
            } else a |= 1;
          } catch (e) {
            return s(e);
          }
        if (a === 1) return i === t ? Promise.resolve() : Promise.reject(i);
        if (i !== t) throw i;
      }
      function s(n) {
        return ((i = i === t ? n : new e(n, i)), o());
      }
      return o();
    },
  };
}
function qp() {
  return Jw.priority;
}
function Jp(e) {
  let t = Jw;
  return (
    (Jw = e),
    {
      [Gp()]() {
        Jw = t;
      },
    }
  );
}
function Yp(e = Jw.priority, t = Jw.canYield) {
  if (!t || e === void 0) return;
  let n = Sr(e);
  return zv({ batch: !0, priority: n });
}
function Xp(e) {
  try {
    var t = Kp();
    t.u(Jp({ priority: Jw.priority, canYield: !1 }));
    let n = e.next();
    return (H(n.done, `Generator must not yield`), n.value);
  } catch (e) {
    t.e = e;
  } finally {
    t.d();
  }
}
async function Zp(e, t, n = Jw.priority, r = Jw.canYield) {
  let i = { priority: n, canYield: r },
    a = t;
  if (a === void 0)
    try {
      var o = Kp();
      (o.u(Jp(i)), (a = e.next()));
    } catch (e) {
      o.e = e;
    } finally {
      o.d();
    }
  for (; !a.done;)
    try {
      var s = Kp();
      let t = await a.value,
        o = Yp(n, r);
      (o && (await o), s.u(Jp(i)), (a = e.next(t)));
    } catch (e) {
      s.e = e;
    } finally {
      s.d();
    }
  return a.value;
}
function Qp(e, t = Jw.priority, n = Jw.canYield) {
  try {
    var r = Kp();
    r.u(Jp({ priority: t, canYield: n }));
    let i = e.next();
    return i.done ? i.value : Zp(e, i, t, n);
  } catch (e) {
    r.e = e;
  } finally {
    r.d();
  }
}
function* $p(e, t = Jw.priority) {
  let n = {},
    r = Object.keys(e),
    i = [];
  for (let a of r) {
    let r = e[a];
    if (rt(r)) {
      let e = r.next();
      e.done
        ? (n[a] = e.value)
        : i.push(
            Zp(r, e, t).then((e) => {
              n[a] = e;
            })
          );
    } else n[a] = r;
  }
  return (i.length > 0 && (yield Promise.all(i)), n);
}
function* em(e, t = Jw.priority) {
  let n = [],
    r = e.keys(),
    i = [];
  for (let a of r) {
    let r = Yp(t);
    r && (yield r);
    let o = e[a];
    if (rt(o)) {
      let e = o.next();
      e.done
        ? (n[a] = e.value)
        : i.push(
            Zp(o, e, t).then((e) => {
              n[a] = e;
            })
          );
    } else n[a] = o;
  }
  return (i.length > 0 && (yield Promise.all(i)), n);
}
function tm(e, t, n) {
  let r = e.value.length,
    i = t.value.length;
  if (r < i) return -1;
  if (r > i) return 1;
  for (let i = 0; i < r; i++) {
    let r = e.value[i],
      a = t.value[i],
      o = jm(r, a, n);
    if (o !== 0) return o;
  }
  return 0;
}
function nm(e, t) {
  switch (t.type) {
    case `array`:
      return rm(e, t);
    case `boolean`:
      return am(e);
    case `color`:
      return cm(e);
    case `date`:
      return um(e);
    case `enum`:
      return fm(e);
    case `file`:
      return mm(e);
    case `link`:
      return gm(e);
    case `number`:
      return vm(e);
    case `object`:
      return xm(e, t);
    case `responsiveimage`:
      return Cm(e);
    case `richtext`:
      return Tm(e);
    case `string`:
      return km(e);
    case `vectorsetitem`:
      return Dm(e);
    case `unknown`:
      return e;
    default:
      U(t, `Unsupported cast`);
  }
}
function rm(e, t) {
  return e?.type === `array`
    ? { type: `array`, value: e.value.map((e) => nm(e, t.definition)) }
    : null;
}
function im(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function am(e) {
  switch (e?.type) {
    case `boolean`:
      return e;
    case `number`:
    case `string`:
      return { type: `boolean`, value: !!e.value };
  }
  return null;
}
function om(e) {
  return am(e)?.value ?? !1;
}
function sm(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function cm(e) {
  return e?.type === `color` ? e : null;
}
function lm(e, t) {
  let n = new Date(e.value),
    r = new Date(t.value);
  return n < r ? -1 : +(n > r);
}
function um(e) {
  switch (e?.type) {
    case `date`:
      return e;
    case `number`:
    case `string`: {
      let t = new Date(e.value);
      return nt(t) ? { type: `date`, value: t.toISOString() } : null;
    }
  }
  return null;
}
function dm(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function fm(e) {
  switch (e?.type) {
    case `enum`:
      return e;
    case `string`:
      return { type: `enum`, value: e.value };
  }
  return null;
}
function pm(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function mm(e) {
  return e?.type === `file` ? e : null;
}
function hm(e, t) {
  let n = JSON.stringify(e.value),
    r = JSON.stringify(t.value);
  return n < r ? -1 : +(n > r);
}
function gm(e) {
  switch (e?.type) {
    case `link`:
      return e;
    case `string`:
      try {
        let { protocol: t } = new URL(e.value);
        return t === `http:` || t === `https:` ? { type: `link`, value: e.value } : null;
      } catch {
        return null;
      }
  }
  return null;
}
function _m(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function vm(e) {
  switch (e?.type) {
    case `number`:
    case `string`: {
      let t = Number(e.value);
      return Number.isFinite(t) ? { type: `number`, value: t } : null;
    }
  }
  return null;
}
function ym(e) {
  return vm(e)?.value ?? null;
}
function bm(e, t, n) {
  let r = Object.keys(e.value).sort(),
    i = Object.keys(t.value).sort();
  if (r.length < i.length) return -1;
  if (r.length > i.length) return 1;
  for (let a = 0; a < r.length; a++) {
    let o = r[a],
      s = i[a];
    if (o < s) return -1;
    if (o > s) return 1;
    let c = jm(e.value[o] ?? null, t.value[s] ?? null, n);
    if (c !== 0) return c;
  }
  return 0;
}
function xm(e, t) {
  if (e?.type === `object`) {
    let n = {},
      r = Object.entries(t.definitions);
    for (let [t, i] of r) n[t] = nm(e.value[t] ?? null, i);
    return { type: `object`, value: n };
  }
  return null;
}
function Sm(e, t) {
  let n = JSON.stringify(e.value),
    r = JSON.stringify(t.value);
  return n < r ? -1 : +(n > r);
}
function Cm(e) {
  return e?.type === `responsiveimage` ? e : null;
}
function wm(e, t) {
  let n = e.value,
    r = t.value;
  return n < r ? -1 : +(n > r);
}
function Tm(e) {
  return e?.type === `richtext` ? e : null;
}
function Em(e, t) {
  let n = e.value,
    r = t.value;
  return n < r ? -1 : +(n > r);
}
function Dm(e) {
  return e?.type === `vectorsetitem` ? e : null;
}
function Om(e, t, n) {
  let r = e.value,
    i = t.value;
  return (
    n.type === 0 && ((r = e.value.toLowerCase()), (i = t.value.toLowerCase())),
    r < i ? -1 : +(r > i)
  );
}
function km(e) {
  switch (e?.type) {
    case `string`:
      return e;
    case `number`:
      return { type: `string`, value: String(e.value) };
  }
  return null;
}
function Am(e) {
  return km(e)?.value ?? null;
}
function jm(e, t, n) {
  if (et(e) || et(t)) return (H(e === t), 0);
  switch (e.type) {
    case `array`:
      return (H(e.type === t.type), tm(e, t, n));
    case `boolean`:
      return (H(e.type === t.type), im(e, t));
    case `color`:
      return (H(e.type === t.type), sm(e, t));
    case `date`:
      return (H(e.type === t.type), lm(e, t));
    case `enum`:
      return (H(e.type === t.type), dm(e, t));
    case `file`:
      return (H(e.type === t.type), pm(e, t));
    case `link`:
      return (H(e.type === t.type), hm(e, t));
    case `number`:
      return (H(e.type === t.type), _m(e, t));
    case `object`:
      return (H(e.type === t.type), bm(e, t, n));
    case `responsiveimage`:
      return (H(e.type === t.type), Sm(e, t));
    case `richtext`:
      return (H(e.type === t.type), wm(e, t));
    case `vectorsetitem`:
      return (H(e.type === t.type), Em(e, t));
    case `string`:
      return (H(e.type === t.type), Om(e, t, n));
    default:
      U(e);
  }
}
async function Mm(e, t) {
  return Mp(e) ? (await e.preload(t), e.read(t)) : e;
}
function Nm(e, t) {
  if (Np(e)) {
    let n = zp(e) + (t?.id ?? `default`),
      r = Qw.get(n);
    if (r) return r;
    let i = new Zw(e, t);
    return (Qw.set(n, i), i);
  }
  if (Pp(e)) return e;
  if (Fp(e)) {
    for (; t;) {
      let n = e.collectionByLocaleId[t.id];
      if (n) return n;
      t = t.fallback;
    }
    return e.collectionByLocaleId.default;
  }
  U(e, `Unsupported collection type`);
}
function Pm(e) {
  return e;
}
function Fm(e) {
  return Ye(e.getHash);
}
function Y(e, ...t) {
  let n = `${e}(`;
  for (let e = 0; e < t.length; e++) {
    e > 0 && (n += `, `);
    let r = t[e];
    V(r) && Fm(r) ? (n += r.getHash()) : (n += JSON.stringify(r) ?? ``);
  }
  return Pm(`${n})`);
}
function Im(e, t) {
  return { collectionId: zp(e), pointer: t };
}
function Lm(e) {
  return V(e) && z(e.collectionId);
}
function Rm(e, t) {
  return { collectionId: zp(e), pointer: t };
}
function zm(e) {
  return V(e) && z(e.collectionId);
}
function Bm(e, t) {
  let n = /* @__PURE__ */ new Map();
  function r(e) {
    if (V(e)) {
      if (e.type === `Collection` && Ap(e.data)) {
        let r = Nm(e.data, t),
          i = zp(r);
        n.set(i, r);
      } else
        for (let t in e) {
          let n = e[t];
          r(n);
        }
    } else if (Ze(e)) for (let t of e) r(t);
  }
  return (r(e), n);
}
function Vm(e) {
  return e;
}
function Hm(e) {
  return e;
}
function Um(e) {
  return e;
}
function Wm() {
  return 25;
}
function Gm() {
  return 12500;
}
function Km(e) {
  let t = { type: `All` };
  return Array.from({ length: e }, () => t);
}
function qm(e) {
  return e;
}
function Jm(e, t) {
  if (e) return;
  if (typeof t == `function`)
    try {
      t = t();
    } catch {
      t = `(assert message threw)`;
    }
  typeof t == `string` && t.length > 2048 && (t = t.slice(0, 2048) + `…`);
  let n = new oE(t ? `Assertion Error: ` + t : `Assertion Error`);
  if (n.stack)
    try {
      let e = n.stack.split(`
`);
      e[1]?.includes(`assert`)
        ? (e.splice(1, 1),
          (n.stack = e.join(`
`)))
        : e[0]?.includes(`assert`) &&
          (e.splice(0, 1),
          (n.stack = e.join(`
`)));
    } catch {}
  throw n;
}
function Ym(e) {
  let t = /* @__PURE__ */ new Set();
  if (!e) return t;
  Jm(e.type === `array`, () => `ScalarIntersection expects an array, got: ${e.type}`);
  for (let n of e.value)
    n &&
      (Jm(
        n.type === `string`,
        () => `ScalarIntersection expects an array of strings, got an array with: ${n.type}`
      ),
      t.add(n.value));
  return t;
}
function Xm(e, t) {
  switch (e?.type) {
    case `array`:
      for (let n of e.value) Xm(n, t);
      return;
    case `object`:
      for (let n in e.value) Xm(e.value[n], t);
      return;
    case `richtext`:
      t.preloadRichTextValue(e);
      return;
    case `vectorsetitem`:
      t.preloadVectorSetItemValue(e);
      return;
  }
}
function Zm(e) {
  return e.collection ? `"${e.collection}"."${e.name}"` : `"${e.name}"`;
}
function Qm(e) {
  return typeof e.value == `string` ? `'${e.value}'` : e.value;
}
function $m(e) {
  return `${e.functionName}(${e.arguments.map((e) => ih(e)).join(`, `)})`;
}
function eh(e) {
  let t = `CASE`;
  e.value && (t += ` ${ih(e.value)}`);
  for (let n of e.conditions) t += ` WHEN ${ih(n.when)} THEN ${ih(n.then)}`;
  return (e.else && (t += ` ELSE ${ih(e.else)}`), (t += ` END`), t);
}
function th(e) {
  let t = ih(e.value);
  return `${e.operator.toUpperCase()} ${t}`;
}
function nh(e) {
  let t = ih(e.left),
    n = ih(e.right);
  return `${t} ${e.operator.toUpperCase()} ${n}`;
}
function rh(e) {
  return `CAST(${ih(e.value)} as ${e.dataType})`;
}
function ih(e) {
  switch (e.type) {
    case `Identifier`:
      return Zm(e);
    case `LiteralValue`:
      return Qm(e);
    case `FunctionCall`:
      return $m(e);
    case `Case`:
      return eh(e);
    case `UnaryOperation`:
      return th(e);
    case `BinaryOperation`:
      return nh(e);
    case `TypeCast`:
      return rh(e);
    case `Select`:
      return `${lh(e)}`;
    default:
      U(e);
  }
}
function ah(e) {
  return Pp(e.data)
    ? `Collection`
    : e.alias
      ? `"${e.data.displayName}" AS "${e.alias}"`
      : `"${e.data.displayName}"`;
}
function oh(e) {
  let t = `${sh(e.left)} LEFT JOIN ${sh(e.right)}`;
  return (e.constraint && (t += ` ON ${ih(e.constraint)}`), t);
}
function sh(e) {
  switch (e.type) {
    case `Collection`:
      return ah(e);
    case `LeftJoin`:
      return oh(e);
    default:
      U(e);
  }
}
function ch(e) {
  let t = ``;
  return (
    e.split(/\s+/u).forEach((e) => {
      e !== `` &&
        ([`SELECT`, `FROM`, `WHERE`, `ORDER`, `LIMIT`, `OFFSET`].includes(e)
          ? (t += `\n${e}`)
          : [`AND`, `OR`].includes(e)
            ? (t += `\n\t${e}`)
            : (t += ` ${e}`));
    }),
    t.trim()
  );
}
function lh(e) {
  let t = ``;
  return (
    (t += `SELECT ${e.select
      .map((e) => {
        let t = ih(e);
        return e.alias ? `${t} AS "${e.alias}"` : t;
      })
      .join(`, `)}`),
    (t += ` FROM ${sh(e.from)}`),
    e.where && (t += ` WHERE ${ih(e.where)}`),
    e.orderBy &&
      (t += ` ORDER BY ${e.orderBy.map((e) => `${ih(e)} ${e.direction ?? `asc`}`).join(`, `)}`),
    e.limit && (t += ` LIMIT ${ih(e.limit)}`),
    e.offset && (t += ` OFFSET ${ih(e.offset)}`),
    ch(t)
  );
}
function uh(e) {
  let t = [];
  for (let { id: n } of dh(e)) n !== "default" && t.push(n);
  return t;
}
function* dh(e) {
  let t = e;
  for (; t;) (yield t, (t = t.fallback));
}
function fh(e) {
  let { activeLocale: t } = Fr();
  return xE.get(e, t).use();
}
function ph(e, t) {
  let n = Object.entries(e ?? {})
    .filter(([, e]) => !($e(e) || V(e)))
    .map(([e, n]) => ({
      type: `BinaryOperation`,
      operator: `==`,
      left: {
        type: `TypeCast`,
        value: { type: `Identifier`, name: e, collection: t },
        dataType: `STRING`,
      },
      right: { type: `LiteralValue`, value: String(n) },
    }));
  return n.length === 0
    ? { type: `LiteralValue`, value: !1 }
    : n.reduce((e, t) => ({ type: `BinaryOperation`, operator: `and`, left: e, right: t }));
}
function mh(e) {
  let t = M(e);
  return (
    c(() => {
      t.current = e;
    }, [e]),
    Pi((...e) => {
      let n = t.current;
      return n(...e);
    }, [])
  );
}
function hh(e, t) {
  (e.forEach((e) => clearTimeout(e)),
    e.clear(),
    t.forEach((e) => e?.(`Callback cancelled by variant change`)),
    t.clear());
}
function gh() {
  return /* @__PURE__ */ new Set();
}
function _h(e) {
  let t = Ao(gh),
    n = Ao(gh);
  return (
    Tc(() => () => hh(n, t)),
    h(() => () => hh(n, t), [n, t]),
    h(() => {
      hh(n, t);
    }, [e]),
    M({
      activeVariantCallback:
        (e) =>
        async (...n) =>
          new Promise((r, i) => {
            (t.add(i), e(...n).then(r));
          }).catch(() => {}),
      delay: async (e, t) => {
        (await new Promise((e) => {
          n.add(globalThis.setTimeout(() => e(!0), t));
        }),
          e());
      },
    }).current
  );
}
function vh(e, t, n) {
  return f.useCallback(
    (r) => (!n || !e ? {} : t ? Object.assign({}, n[e]?.[r], n[t]?.[r]) : n[e]?.[r] || {}),
    [e, t, n]
  );
}
function yh(e) {
  for (let [t, n] of Object.entries(e)) if (Ft.matchMedia(n).matches) return t;
}
function bh(e) {
  let t = [];
  for (let { hash: n, mediaQuery: r } of e) r && Ft.matchMedia(r).matches && t.push(n);
  if (t.length > 0) return t;
  let n = e[0]?.hash;
  if (n) return [n];
}
function xh(e, t, n = !0) {
  let r = S(Bx),
    i = Po(),
    a = lt(),
    o = hr() && (!i || a),
    s = M(o ? (yh(t) ?? e) : e),
    c = M(n && r ? e : s.current),
    l = Ps(),
    d = R(),
    f = C(
      (e) => {
        if (e !== s.current || e !== c.current) {
          function t() {
            ((s.current = c.current = e),
              u(() => {
                l();
              }));
          }
          i
            ? t()
            : d(() => {
                t();
              });
        }
      },
      [d, l, i]
    );
  return (
    uy(() => {
      i && f(a ? (yh(t) ?? e) : e);
    }, [e, a, i, t, f]),
    uy(() => {
      n && r === !0 && f(s.current);
    }, []),
    h(() => {
      if (!o || a) return;
      let e = [];
      for (let [n, r] of Object.entries(t)) {
        let t = Ft.matchMedia(r),
          i = (e) => {
            e.matches && f(n);
          };
        (Sh(t, i), e.push([t, i]));
      }
      let n = yh(t);
      return (n && f(n), () => e.forEach(([e, t]) => Ch(e, t)));
    }, [a, t, f, o]),
    [s.current, c.current]
  );
}
function Sh(e, t) {
  e.addEventListener ? e.addEventListener(`change`, t) : e.addListener(t);
}
function Ch(e, t) {
  e.removeEventListener ? e.removeEventListener(`change`, t) : e.removeListener(t);
}
function wh(e) {
  setTimeout(e, 1);
}
function Th(e) {
  let t = /* @__PURE__ */ new Set(),
    n = bh(e);
  if (n)
    for (let e of n)
      for (let n of document.querySelectorAll(`.hidden-` + e))
        (Eh(n.previousSibling) && t.add(n.previousSibling), n.parentNode?.removeChild(n));
  (At ? Ft.requestIdleCallback : wh)(() => {
    document.querySelector(SE)?.remove();
  });
  for (let e of document.querySelectorAll(`.ssr-variant:empty`))
    (Eh(e.previousSibling) && t.add(e.previousSibling), e.parentNode?.removeChild(e));
  for (let e of t)
    Dh(e.nextSibling) && (e.parentNode?.removeChild(e.nextSibling), e.parentNode?.removeChild(e));
}
function Eh(e) {
  return e?.nodeType === Node.COMMENT_NODE && e.textContent === `$`;
}
function Dh(e) {
  return e?.nodeType === Node.COMMENT_NODE && e.textContent === `/$`;
}
function Oh(e) {
  return V(e) && CE in e && e.page !== void 0;
}
function kh(e, t) {
  return `${e}-${t}`;
}
function Ah(e, t) {
  let n = e.indexOf(t) + 1;
  n >= e.length && (n = 0);
  let r = e[n];
  return (H(r !== void 0, `nextVariant should be defined`), r);
}
function jh(e, t) {
  if (e) {
    if (t) {
      let n = e[t];
      if (n) return n;
    }
    return e.default;
  }
}
function Mh(e, t, n, r, i) {
  let { hover: a, pressed: o, loading: s, error: c } = e || {};
  if (c && i) return `error`;
  if (s && r) return `loading`;
  if (o && n) return `pressed`;
  if (a && t) return `hover`;
}
function Nh(e, t) {
  return t[e] || `framer-v-${e}`;
}
function Ph(e, t, n) {
  return e && n.has(e) ? e : t;
}
function Fh() {
  let e = M(),
    t = M(),
    n = C(() => {
      e.current &&
        (document.removeEventListener(`visibilitychange`, e.current),
        (e.current = void 0),
        (t.current = void 0));
    }, []);
  return (
    h(
      () => () => {
        n();
      },
      [n]
    ),
    C(
      (r) => {
        if (!document.hidden) {
          (r(), n());
          return;
        }
        if (((t.current = r), e.current)) return;
        let i = () => {
          document.hidden || (t.current?.(), n());
        };
        ((e.current = i), document.addEventListener(`visibilitychange`, i));
      },
      [n]
    )
  );
}
function Ih() {
  let e = M(),
    t = M(!1),
    n = M(),
    r = S(Cx);
  return (
    h(
      () => () => {
        (e.current?.(), (n.current = void 0), (e.current = void 0));
      },
      []
    ),
    C(
      (i, a) => {
        if (!a?.current || t.current) {
          i();
          return;
        }
        if (((n.current = i), e.current)) return;
        let o = !1;
        e.current = vc(r, `undefined`, a.current, null, (e) => {
          ((t.current = e.isIntersecting),
            !o &&
              ((o = !0),
              queueMicrotask(() => {
                ((o = !1), t.current && n.current?.());
              })));
        });
      },
      [r]
    )
  );
}
function Lh(e) {
  let t = Fh(),
    n = Ih();
  return C(
    (r, i = !1) => {
      kt ? r() : t(i && e ? () => n(r, e) : r);
    },
    [t, n, e]
  );
}
async function Rh() {
  return new Promise((e) => {
    let t = e;
    (setTimeout(() => {
      t && (performance.mark(`wait-for-click-fallback`), t());
    }, 150),
      (EE = () => {
        (e(), (t = void 0));
      }));
  });
}
function zh(e) {
  e.isTrusted && e.button === 0 && (performance.mark(`pointerdown-listener`), (TE = Rh()));
}
function Bh() {
  (performance.mark(`click-received-listener`), (TE = void 0), EE?.(), (EE = void 0));
}
function Vh(e = !1) {
  h(() => {
    e &&
      (document.addEventListener(`pointerup`, zh, !0),
      document.__proto__.addEventListener.call(document, `click`, Bh, !0));
  }, [e]);
}
function Hh({
  variant: e,
  defaultVariant: t,
  transitions: n,
  enabledGestures: r,
  cycleOrder: i = [],
  variantProps: a = {},
  variantClassNames: o = {},
  ref: c,
}) {
  let l = Ps(),
    d = Zu(),
    f = Ao(() => new Set(i));
  Vh(JS().yieldOnTap);
  let p = Lh(c),
    m = M({
      isHovered: !1,
      isHoveredHasUpdated: !1,
      isPressed: !1,
      isPressedHasUpdated: !1,
      isError: !1,
      hasPressedVariants: !0,
      baseVariant: Ph(e, t, f),
      lastVariant: e,
      gestureVariant: void 0,
      loadedBaseVariant: {},
      defaultVariant: t,
      enabledGestures: r,
      cycleOrder: i,
      transitions: n,
    }),
    h = C(
      (e) => {
        let {
            isHovered: t,
            isPressed: n,
            isError: r,
            enabledGestures: i,
            defaultVariant: a,
          } = m.current,
          o = Ph(e, a, f),
          s = Mh(i?.[o], t, n, !1, r);
        return [o, s ? kh(o, s) : void 0];
      },
      [f]
    ),
    g = C(
      async (e, t, n, r, i = !1, a = !1) => {
        let [o, s] = h(r);
        if (o === e && s === t) return;
        (a && (m.current.isError = !1),
          (m.current.baseVariant = o || n),
          (m.current.gestureVariant = s));
        let c = JS().yieldOnTap && m.current.isPressedHasUpdated;
        (c &&
          TE &&
          (performance.mark(`wait-for-tap-start`),
          await TE,
          performance.measure(`wait-for-tap`, `wait-for-tap-start`)),
          c &&
            (performance.mark(`yield-on-tap-start`),
            await zv({ priority: `user-blocking`, continueAfter: `paint` }),
            performance.measure(`yield-on-tap`, `yield-on-tap-start`)));
        let {
          isHovered: d,
          isPressed: f,
          isHoveredHasUpdated: g,
          isPressedHasUpdated: _,
        } = m.current;
        d || g || f || _ ? u(l) : p(() => u(l), i);
      },
      [h, l, p]
    ),
    _ = C(
      ({ isHovered: e, isPressed: t, isError: n }) => {
        e && !d && JS().disableHoverOnMobile && !Ru() && (e = !1);
        let r = t !== m.current.isPressed,
          i = e !== m.current.isHovered;
        (e !== void 0 && (m.current.isHovered = e),
          t !== void 0 && (m.current.isPressed = t),
          n !== void 0 && (m.current.isError = n));
        let { baseVariant: a, gestureVariant: o, defaultVariant: s } = m.current;
        ((m.current.isPressedHasUpdated = r),
          (m.current.isHoveredHasUpdated = i),
          g(a, o, s, a, !1));
      },
      [g, d]
    ),
    v = C(
      (e, t = !1) => {
        let { defaultVariant: n, cycleOrder: r, baseVariant: i, gestureVariant: a } = m.current,
          o = e === wE ? Ah(r || [], i || n) : e;
        g(i, a, n, o, t, !0);
      },
      [g]
    ),
    y = C(() => {
      let { baseVariant: e } = m.current;
      ((m.current.loadedBaseVariant[e] = !0), p(() => u(l), !0));
    }, [l, p]);
  if (e !== m.current.lastVariant) {
    let [t, n] = h(e);
    ((m.current.lastVariant = t),
      (t !== m.current.baseVariant || n !== m.current.gestureVariant) &&
        ((m.current.baseVariant = t), (m.current.gestureVariant = n)));
  }
  let {
      baseVariant: b,
      gestureVariant: x,
      defaultVariant: S,
      enabledGestures: w,
      isHovered: T,
      isPressed: E,
      isError: D,
      loadedBaseVariant: O,
    } = m.current,
    k = vh(m.current.baseVariant, m.current.gestureVariant, a);
  return s(() => {
    let e = [];
    b !== S && e.push(b);
    let t = w?.[b]?.loading,
      n = !D && !d && !!t && !O[b],
      r = n ? kh(b, `loading`) : x;
    r && e.push(r);
    let i = w?.[b],
      a = { onMouseEnter: () => _({ isHovered: !0 }), onMouseLeave: () => _({ isHovered: !1 }) };
    return (
      i?.pressed &&
        Object.assign(a, {
          onTapStart: () => _({ isPressed: !0 }),
          onTapCancel: () => _({ isPressed: !1 }),
          onTap: () => _({ isPressed: !1 }),
        }),
      {
        variants: e,
        baseVariant: b,
        gestureVariant: r,
        isLoading: n,
        transition: jh(m.current.transitions, b),
        setVariant: v,
        setGestureState: _,
        clearLoadingGesture: y,
        addVariantProps: k,
        gestureHandlers: a,
        classNames: El(Nh(b, o), Mh(i, T, E, n, D)),
      }
    );
  }, [b, x, T, E, O, k, v, S, w, _, y, o]);
}
function Uh(e, { scopeId: t, nodeId: n, override: r, inComponentSlot: i }) {
  if (JS().disableCustomCode) return e;
  if (!Su()) return Gh(e, r, t, n);
  let a = Wh(e, r, t, n),
    o = !1;
  function s(r, s) {
    let c = Eu();
    if (Pu(t, c?.scopeId, c?.level, i ?? !1))
      return a.status === `success`
        ? /* @__PURE__ */ O(cy.Provider, {
            value: n,
            children: /* @__PURE__ */ O(Cu, {
              getErrorMessage: ju.bind(null, t, n),
              fallback: /* @__PURE__ */ O(e, { ...r, ref: s }),
              children: /* @__PURE__ */ O(a.Component, { ...r, ref: s }),
            }),
          })
        : ((o ||= (xu(a.error), xu(ju(t, n)), bu(a.error), !0)),
          /* @__PURE__ */ O(e, { ...r, ref: s }));
    if (a.status === `success`)
      return /* @__PURE__ */ O(cy.Provider, {
        value: n,
        children: /* @__PURE__ */ O(a.Component, { ...r, ref: s }),
      });
    throw a.error;
  }
  return f.forwardRef(s);
}
function Wh(e, t, n, r) {
  try {
    return { status: `success`, Component: Gh(e, t, n, r) };
  } catch (e) {
    return { status: `error`, error: e };
  }
}
function Gh(e, t, n, r) {
  let i = DE.get(t);
  i || ((i = /* @__PURE__ */ new WeakMap()), DE.set(t, i));
  let a = i.get(e);
  a || ((a = /* @__PURE__ */ new Map()), i.set(e, a));
  let o = `${n}:${r}`;
  if (a.has(o)) return a.get(o);
  let s = t(e);
  return (a.set(o, s), s);
}
function Kh(e) {
  let t = [];
  return (
    r.forEach(e, (e) => {
      b(e) && e.type === i ? t.push(...Kh(e.props.children)) : e && t.push(e);
    }),
    t
  );
}
function qh(e, t, n) {
  let r = Math.floor(e / n),
    i = r * n,
    a = 0;
  for (let n = 0; n < t.length; n++) {
    let { end: r } = t[n];
    if (((a = n), r + i > e)) break;
  }
  return a + r * t.length;
}
function Jh(e, t, n, r) {
  if (t.length === 0) return 0;
  let i = t[t.length - 1].end + n,
    a = r ?? e + (t[0]?.end ?? 0),
    o = qh(e, t, i) + 1,
    s = 0,
    c = !1;
  for (; !c;) {
    let { start: e, end: n } = t[F(0, t.length, o)],
      r = Math.floor(o / t.length) * i;
    ((s = e + r), n + r > a ? (c = !0) : o++);
  }
  return s;
}
function Yh(e, t, n, r, i) {
  if (t.length === 0) return 0;
  let a = t[t.length - 1].end + n,
    o = r ?? e - (i ?? 0),
    s = qh(e, t, a),
    c = e,
    l = !1;
  for (; !l;) {
    let { start: r, end: u } = t[F(0, t.length, s)],
      d = u - r,
      f = r + Math.floor(s / t.length) * a;
    o <= f + n || f >= e
      ? ((c = f), s--)
      : o <= f
        ? ((c = f), (l = !0))
        : (((i && d > i) || (c === e && o >= f)) && (c = f), (l = !0));
  }
  return c;
}
function Xh() {
  let e = S(OE);
  return (ug(e, `useTicker must be used within a Ticker component`), e);
}
function Zh() {
  let e = S(kE);
  return (ug(e, `useTickerItem must be used within a TickerItem`), e);
}
function Qh(e, t) {
  return (t?.offsetWidth ?? P.innerWidth) - (e.offsetLeft + e.offsetWidth);
}
function $h(e, t) {
  return e === `y` ? ME : t === `ltr` ? jE : NE;
}
function eg({
  children: e,
  offset: t,
  axis: n,
  listSize: r = 0,
  numItems: i,
  itemIndex: a,
  positionInSet: o,
  cloneIndex: s,
  bounds: c,
  alignItems: l,
  reproject: u = !0,
  size: d = `auto`,
  safeMargin: f,
}) {
  let { start: p, end: m } = c,
    { visibleLength: h, direction: g, inset: _ } = Xh(),
    { sign: v } = $h(n, g),
    y = Se(() => {
      if (!u) return 0;
      let e = t.get();
      if ((!p && !m) || !r) return 0;
      if (e * v + c.end <= -_ - f) return r * v;
      if (f > 0) {
        let t = h - f - _;
        if (e * v + c.start >= t) return -r * v;
      }
      return 0;
    }),
    b = Se(() => {
      let e = t.get(),
        n = y.get();
      return (!p && !m) || !r ? 0 : e * v + p + n * v;
    }),
    x =
      s === void 0
        ? {
            "aria-hidden": !1,
            "aria-posinset": o ?? a + 1,
            "aria-setsize": i,
            "data-item-index": a,
          }
        : { "aria-hidden": !0 },
    S = d === `fill`,
    C = l === `stretch` ? `100%` : `fit-content`,
    w = {
      className: s === void 0 ? `ticker-item` : `clone-item`,
      style: {
        flexGrow: 0,
        flexShrink: 0,
        position: `relative`,
        flexBasis: d === `fill` ? `100%` : void 0,
        display: S ? `grid` : void 0,
        gridTemplateColumns: S ? `1fr` : void 0,
        gridTemplateRows: S ? `1fr` : void 0,
        minWidth: S ? 0 : void 0,
        minHeight: S ? 0 : void 0,
        height: n === `x` ? C : void 0,
        width: n === `y` ? C : void 0,
        x: n === `x` ? y : 0,
        y: n === `y` ? y : 0,
      },
      ...x,
    };
  return /* @__PURE__ */ O(kE.Provider, {
    value: { start: p, end: m, offset: b, projection: y, itemIndex: a, cloneIndex: s, props: w },
    children: d === `manual` ? e : /* @__PURE__ */ O(tg, { children: e }),
  });
}
function tg({ children: e }) {
  let { props: t } = Zh();
  return /* @__PURE__ */ O(We.li, { ...t, children: e });
}
function ng(e, t, n, r, i) {
  let a = M(!1);
  h(() => {
    let o = e.current;
    if (!o) return;
    let s = !1,
      c = new AbortController(),
      l = { signal: c.signal },
      u = { ...l, capture: !0 },
      d = t === `x` ? `scrollLeft` : `scrollTop`,
      f = t === `x` ? `offsetLeft` : `offsetTop`,
      p = t === `x` ? `ArrowLeft` : `ArrowUp`,
      m = t === `x` ? `ArrowRight` : `ArrowDown`,
      h = [],
      g = 0,
      _ = () => {
        let e = h[g];
        e &&
          (e.focus({ preventScroll: !0 }),
          n.set(-e[f]),
          (o[d] = 0),
          Ue.render(() => {
            o[d] = 0;
          }));
      },
      v = (e) => {
        if (e.key === `Tab`) {
          (e.preventDefault(), x());
          let t = Array.from(
            document.querySelectorAll(
              `a, button, input, textarea, select, [tabindex]:not([tabindex="-1"]), [contenteditable="true"]`
            )
          ).filter(ig);
          t.sort(rg);
          let n = t[e.shiftKey ? 0 : t.length - 1],
            r = e.shiftKey ? t.length - 1 : 0;
          if (o.contains(n)) {
            t[r].focus();
            return;
          }
          {
            let n = t.indexOf(h[g]),
              r = e.shiftKey ? -1 : 1;
            for (let e = n; e < t.length && e >= 0; e += r) {
              let n = t[e];
              if (!o.contains(n)) {
                n.focus();
                return;
              }
            }
          }
        } else (e.key === p ? g-- : e.key === m && g++, (g = F(0, h.length, g)), _());
      },
      y = () => {
        a.current ||
          ((h = Array.from(
            o.querySelectorAll(
              `.ticker-item a, .ticker-item button, .ticker-item input, .ticker-item textarea, .ticker-item select, .ticker-item [tabindex]:not([tabindex="-1"]), .ticker-item [contenteditable="true"]`
            )
          ).filter(ig)),
          (g = 0),
          h.length &&
            (i(!0),
            (a.current = !0),
            _(),
            P.addEventListener(`focus`, b, u),
            P.addEventListener(`blur`, b, u),
            o.addEventListener(`keydown`, v, l)));
      },
      b = (e) => {
        (!e.target || !(e.target instanceof HTMLElement) || !o.contains(e.target)) && x();
      },
      x = () => {
        a.current &&
          ((a.current = !1),
          i(!1),
          r.set(n.get()),
          P.removeEventListener(`focus`, b),
          P.removeEventListener(`blur`, b),
          o.removeEventListener(`keydown`, v));
      },
      S = (e) => {
        let { target: t } = e;
        ig(t) && (a.current || y());
      },
      C = () => {
        s || ((s = !0), o.addEventListener(`focus`, S, u), P.addEventListener(`pointermove`, w, l));
      },
      w = () => {
        s &&
          ((s = !1),
          o.removeEventListener(`focus`, S, !0),
          P.removeEventListener(`pointermove`, w, l));
      };
    return (
      P.addEventListener(`keydown`, C, l),
      o.addEventListener(
        `pointerdown`,
        (e) => {
          let t = e.target.closest(`[aria-hidden="true"]`);
          t && t.removeAttribute(`aria-hidden`);
        },
        l
      ),
      o.addEventListener(
        `scroll`,
        () => {
          ((o.scrollLeft = 0), (o.scrollTop = 0));
        },
        l
      ),
      () => {
        (c.abort(), x());
      }
    );
  }, []);
}
function rg(e, t) {
  return e.tabIndex >= 1 && t.tabIndex >= 1
    ? e.tabIndex - t.tabIndex
    : e.tabIndex >= 1 && t.tabIndex <= 0
      ? -1
      : +(t.tabIndex >= 1 && e.tabIndex <= 0);
}
function ig(e) {
  return e instanceof HTMLElement;
}
function ag(e) {
  return e.end - e.start;
}
function og(e) {
  return e[e.length - 1].end - e[0].start;
}
function sg(e, t, n) {
  let r = og(t),
    i = Math.max(...t.map(ag)),
    a = 0,
    o = 0;
  for (; o < e;) ((o = (r + n) * (a + 1) - i), a++);
  return Math.max(a - 1, 0);
}
function cg(
  {
    items: e,
    velocity: t = 50,
    hoverFactor: n = 1,
    gap: r = 10,
    axis: i = `x`,
    align: a = `center`,
    offset: o,
    isStatic: c = !1,
    itemSize: l = `auto`,
    overflow: u = !1,
    loop: d = !0,
    children: f,
    as: p = `div`,
    snap: m,
    safeMargin: h = 0,
    fade: g = 0,
    fadeTransition: _,
    pageTransition: v,
    ...y
  },
  b
) {
  let x = M(null),
    S = he(b, x),
    w = M(null),
    [T, E] = A({
      direction: `ltr`,
      visibleLength: 0,
      inset: 0,
      totalItemLength: 0,
      containerLength: 0,
      itemPositions: [],
      itemBounds: [],
      itemSetPositions: [],
      isMeasured: !1,
      maxInset: null,
    }),
    D = PE[a] || a,
    { sign: k } = $h(i, T.direction);
  if (c) {
    let t = ve(0),
      n = s(() => ({ ...T, gap: r, clampOffset: re, offset: t, renderedOffset: t }), [T, r, t]);
    return /* @__PURE__ */ O(OE.Provider, {
      value: n,
      children: /* @__PURE__ */ O(lg, {
        containerProps: y,
        containerRef: S,
        gap: r,
        axis: i,
        alignItems: D,
        offset: t,
        renderedOffset: t,
        items: e,
        itemSize: l,
        state: T,
        overflow: u,
        safeMargin: h,
        isStatic: !0,
        as: p,
        fade: g,
        sign: k,
        children: f,
      }),
    });
  }
  let [j, N] = A(!1),
    I = ve(1),
    ee = ve(0);
  o ??= ee;
  let te = Se(() =>
      T.direction === `rtl` && i === `x`
        ? F(T.totalItemLength + r + T.inset, T.inset, o.get())
        : F(-T.totalItemLength - r - T.inset, -T.inset, o.get())
    ),
    ne = ve(0),
    ie = j ? ne : d ? te : o,
    se = qe(x, { margin: `100px` }),
    ce = ae(),
    le = se && ce,
    de = ze(),
    fe = () => {
      if (!x.current || !w.current) return;
      let e = P.getComputedStyle(x.current).direction,
        { measureItem: t, lengthProp: n, viewportLengthProp: r, getCumulativeInset: a } = $h(i, e),
        o = i === `x` ? `paddingLeft` : `paddingTop`,
        s = i === `x` ? `paddingRight` : `paddingBottom`,
        c = x.current,
        l = w.current.querySelectorAll(`.ticker-item`);
      if (!l.length) return;
      let f = [],
        p = [],
        m = [];
      for (let e = 0; e < l.length; e++) {
        let n = l[e],
          r = Number(n.dataset.itemIndex),
          i = t(n, c);
        (f.push(i), (p[r] = i), (m[r] = f.length));
      }
      let g = Math.min(c[n], P[r]),
        _ = u ? P[r] : g;
      h > 0 && (_ += h * 2);
      let v = og(f),
        y = P.getComputedStyle(c),
        b = parseInt(y[o] ?? 0),
        S = parseInt(y[s] ?? 0),
        C = u ? a(l[0]) : b,
        T = P[r];
      u && C > T && ((C = T), (_ += T + g));
      let D = d === !1 ? Math.max(0, v - g + b + S) : null;
      E((t) =>
        e === t.direction &&
        _ === t.visibleLength &&
        v === t.totalItemLength &&
        C === t.inset &&
        g === t.containerLength &&
        D === t.maxInset &&
        f.length === t.itemPositions.length &&
        !p.some((e, n) => {
          let r = t.itemBounds[n];
          return e?.start !== r?.start || e?.end !== r?.end;
        })
          ? t
          : {
              direction: e,
              visibleLength: _,
              itemPositions: f,
              itemBounds: p,
              itemSetPositions: m,
              totalItemLength: v,
              inset: C,
              containerLength: g,
              maxInset: D,
              isMeasured: !0,
            }
      );
    };
  oe(() => {
    if (!le || !x.current) return;
    fe();
    let e = u ? pe(fe) : void 0,
      t = pe(x.current, fe);
    return () => {
      (e?.(), t());
    };
  }, [e, le, u]);
  let me = T.totalItemLength > 0;
  ue(
    me && le && o === ee && !de
      ? (e, n) => {
          let r = (n / 1e3) * (t * k * I.get());
          o.set(o.get() - r);
        }
      : re
  );
  let L = s(
      () => (!me || !T.visibleLength ? 0 : sg(T.visibleLength, T.itemPositions, r)),
      [me, T, r]
    ),
    ge = T.totalItemLength === 0 ? 0 : (T.totalItemLength + r) * (L + 1),
    _e = [];
  if (d)
    for (let t = 0; t < L; t++) {
      let n = [];
      e.forEach((a, o) => {
        let s = T.itemBounds[o],
          c = (T.totalItemLength + r) * (t + 1),
          u = s ? { start: s.start + c, end: s.end + c } : IE;
        n.push(
          /* @__PURE__ */ O(
            eg,
            {
              offset: ie,
              axis: i,
              listSize: ge,
              itemIndex: o,
              cloneIndex: o,
              bounds: u,
              alignItems: D,
              size: l,
              safeMargin: h,
              numItems: T.isMeasured ? T.itemPositions.length : e.length,
              children: a,
            },
            `clone-${t}-${o}`
          )
        );
      });
      let a = `ticker-group-${t}`;
      _e.push(/* @__PURE__ */ O(je, { id: a, children: n }, a));
    }
  ng(x, i, ne, o, N);
  let R = C((e) => (T.maxInset === null ? e : Ce(-T.maxInset, 0, e)), [T.maxInset]),
    ye = s(
      () => ({ ...T, gap: r, clampOffset: R, offset: o, renderedOffset: ie }),
      [T, r, R, o, ie]
    );
  return /* @__PURE__ */ O(OE.Provider, {
    value: ye,
    children: /* @__PURE__ */ O(lg, {
      containerProps: y,
      containerRef: S,
      listRef: w,
      gap: r,
      axis: i,
      alignItems: D,
      isMeasured: me,
      isInView: le,
      offset: o,
      renderedOffset: ie,
      items: e,
      itemSize: l,
      clonedItems: _e,
      clampOffset: R,
      snap: m,
      safeMargin: h,
      onPointerEnter: () => {
        Fe(I, n);
      },
      onPointerLeave: () => {
        Fe(I, 1);
      },
      totalListSize: ge,
      state: T,
      overflow: u,
      loop: d,
      as: p,
      fade: g,
      sign: k,
      fadeTransition: _,
      pageTransition: v,
      children: f,
    }),
  });
}
function lg({
  children: e,
  containerProps: t,
  containerRef: n,
  listRef: r,
  gap: i,
  axis: a,
  alignItems: o,
  isMeasured: c,
  isInView: l,
  isStatic: u,
  items: d,
  offset: f,
  clonedItems: p,
  clampOffset: m,
  renderedOffset: h,
  onPointerEnter: g,
  onPointerLeave: _,
  totalListSize: v,
  itemSize: y,
  overflow: b,
  state: x,
  safeMargin: S,
  snap: C,
  loop: T,
  as: E,
  fade: D,
  sign: A,
  fadeTransition: j = zE,
  pageTransition: N,
}) {
  let P = s(() => We.create(E), [E]),
    F = {},
    { maxInset: I } = x;
  I !== null &&
    (F =
      a === `x`
        ? A > 0
          ? { left: I * -1, right: 0 }
          : { right: I, left: 0 }
        : { top: I * -1, bottom: 0 });
  let {
      drag: ee,
      _dragX: te,
      _dragY: ne,
      dragMomentum: re = !1,
      onDragEnd: ie,
      onPointerDown: ae,
      ...oe
    } = t,
    se = ie,
    ce = ae,
    le = a === `x` ? te : ne,
    ue = M(null),
    de = () => {
      ue.current &&= (ue.current.stop(), null);
    };
  !se &&
    ee &&
    le &&
    ((ce = () => {
      (le.jump(f.get()), de());
    }),
    (se = (e, { velocity: t }) => {
      let n = f.get();
      (de(),
        Ue.postRender(() => {
          let e = n + t[a] * (C ? 0.3 : 0.8);
          if (C) {
            if (t[a] < 0) e = -Jh(-n, x.itemPositions, i, -e);
            else if (t[a] > 0) e = -Yh(-n, x.itemPositions, i, -e, x.containerLength);
            else {
              let t = -Jh(-n, x.itemPositions, i, -n),
                r = -Yh(-n, x.itemPositions, i, -n, x.containerLength);
              e = Math.abs(n - t) < Math.abs(n - r) ? t : r;
            }
          }
          let r = T
            ? {}
            : A > 0
              ? { max: 0, min: F[a === `x` ? `left` : `top`] }
              : { min: 0, max: F.right };
          ue.current = Fe(
            le,
            m(e * A) * A,
            C
              ? N
              : {
                  type: `inertia`,
                  velocity: t[a],
                  modifyTarget: () => e,
                  bounceDamping: 40,
                  bounceStiffness: 400,
                  ...r,
                }
          );
        }));
    }));
  let fe = ve(+!T),
    pe = ve(0),
    me = $h(a, x.direction),
    L = typeof D == `number` ? `px` : ``,
    he = Se(
      () =>
        `linear-gradient(to ${me.direction}, rgba(0,0,0,${fe.get()}) 0px, black ${D}${L}, black calc(100% - ${D}${L}), rgba(0,0,0,${pe.get()}) 100%)`
    ),
    ge = D ? { maskImage: he, WebkitMaskImage: he } : {},
    _e = M({ start: !0, end: !1 });
  return (
    ye(h, `change`, (e) => {
      if (I === null) return;
      let t = I * -1;
      ((e *= A),
        e < 0
          ? _e.current.start && (Fe(fe, 0, j), (_e.current.start = !1))
          : _e.current.start || (Fe(fe, 1, j), (_e.current.start = !0)),
        e > t
          ? _e.current.end && (Fe(pe, 0, j), (_e.current.end = !1))
          : _e.current.end || (Fe(pe, 1, j), (_e.current.end = !0)));
    }),
    /* @__PURE__ */ k(w, {
      children: [
        /* @__PURE__ */ O(P, {
          ...oe,
          ref: n,
          style: {
            overflowX: !b && a === `x` ? `clip` : void 0,
            overflowY: !b && a === `y` ? `clip` : void 0,
            ...LE,
            ...t.style,
            ...ge,
          },
          onPointerEnter: g,
          onPointerLeave: _,
          drag: ee,
          _dragX: te,
          _dragY: ne,
          dragConstraints: F,
          dragMomentum: re,
          onPointerDown: ce,
          onDragEnd: se,
          children: /* @__PURE__ */ k(We.ul, {
            ref: r,
            style: {
              ...RE,
              flexDirection: a === `x` ? `row` : `column`,
              gap: `${i}px`,
              x: a === `x` ? h : 0,
              y: a === `y` ? h : 0,
              opacity: c || u ? 1 : 0,
              alignItems: o,
              willChange: c && l ? `transform` : void 0,
              width: `100%`,
              height: `100%`,
              maxHeight: `100%`,
              maxWidth: `100%`,
            },
            children: [
              d.map((e, t) =>
                /* @__PURE__ */ O(
                  eg,
                  {
                    axis: a,
                    offset: h,
                    listSize: v,
                    itemIndex: t,
                    bounds: x.itemBounds[t] ?? IE,
                    alignItems: o,
                    size: y,
                    reproject: T,
                    safeMargin: S,
                    positionInSet: x.itemSetPositions[t],
                    numItems: x.isMeasured ? x.itemPositions.length : d.length,
                    children: e,
                  },
                  `original-` + t
                )
              ),
              p || null,
            ],
          }),
        }),
        ` `,
        e,
      ],
    })
  );
}
function ug(e, t) {
  if (!e) throw Error(t);
}
function dg(e) {
  return -Math.sign(e);
}
function fg(
  e,
  {
    axis: t = `y`,
    onWheel: n,
    onSwipe: r,
    swipeThreshold: i = 100,
    swipeTimeout: a = 150,
    jitterThreshold: o = 2,
    lineHeight: s = 16,
  }
) {
  let c = `IDLE`,
    l = 0,
    u = 0,
    d = 0,
    f = !1,
    p = 0,
    m = !1,
    h = null,
    g = (e) => {
      let g = t === `x` && !e.shiftKey ? e.deltaX : e.deltaY,
        _ = t === `x` && !e.shiftKey ? e.deltaY : e.deltaX;
      if (Math.abs(g) < Math.abs(_)) return;
      (n || r) && e.preventDefault();
      let v = -(e.deltaMode === WheelEvent.DOM_DELTA_LINE ? g * s : g);
      if (v === 0) return;
      (h && clearTimeout(h),
        (h = setTimeout(() => {
          ((c = `IDLE`), (m = !1), (l = 0));
        }, a)),
        c === `IDLE` && (c = `WHEELING`));
      let y = dg(v);
      function b(e, t) {
        ((c = `SWIPING`),
          (m = !0),
          (u = dg(t)),
          (f = !1),
          (p = 0),
          (d = Math.abs(e)),
          r?.(u),
          (l = (Math.abs(t) % i) * u));
      }
      switch (c) {
        case `WHEELING`: {
          let e = l + v;
          r && !m && Math.abs(e) >= i ? b(v, e) : ((l = e), n?.(v));
          break;
        }
        case `SWIPING`: {
          let e = Math.abs(v),
            t = y !== u,
            a = !1;
          if (d > 0) {
            let t = e - d;
            (t < 0 && (f = !0), f && t > o ? (p++, p > 2 && (a = !0)) : (p = 0));
          }
          if (t || a) {
            m = !1;
            let e = v;
            r && !m && Math.abs(e) >= i ? b(v, e) : ((c = `WHEELING`), (l = e), n?.(v));
            break;
          }
          d = e;
          break;
        }
      }
    };
  return (
    e.addEventListener(`wheel`, g, { passive: !1 }),
    () => {
      (h && clearTimeout(h), e.removeEventListener(`wheel`, g));
    }
  );
}
function pg() {
  let e = S(BE);
  return (Cg(!!e, `useCarousel must be used within a Carousel component`), e);
}
function mg(e, t, n) {
  let r = Math.floor(e / n),
    i = r * n,
    a = 0;
  for (let n = 0; n < t.length; n++) {
    let { end: r } = t[n];
    if (((a = n), r + i > e)) break;
  }
  return a + r * t.length;
}
function hg(e, t, n, r, i) {
  if (t.length === 0) return 0;
  let a = t[t.length - 1].end + n,
    o = r ?? e - (i ?? 0),
    s = mg(e, t, a),
    c = e,
    l = !1;
  for (; !l;) {
    let { start: r, end: u } = t[F(0, t.length, s)],
      d = u - r,
      f = r + Math.floor(s / t.length) * a;
    o <= f + n || f >= e
      ? ((c = f), s--)
      : o <= f
        ? ((c = f), (l = !0))
        : (((i && d > i) || (c >= e && o >= f)) && (c = f), (l = !0));
  }
  return c;
}
function gg(e, t, n, r, i) {
  return hg(e, n, r, e - t, i);
}
function _g(e, t, n, r) {
  if (t.length === 0) return 0;
  let i = t[t.length - 1].end + n,
    a = r ?? e + (t[0]?.end ?? 0),
    o = mg(e, t, i) + 1,
    s = 0,
    c = !1;
  for (; !c;) {
    let { start: e, end: n } = t[F(0, t.length, o)],
      r = Math.floor(o / t.length) * i;
    ((s = e + r), n + r > a ? (c = !0) : o++);
  }
  return s;
}
function vg(e, t, n, r) {
  return _g(e, n, r, e + t);
}
function yg(e, t, n, r = !0) {
  let i = { insets: [], visibleLength: t };
  if (e.length === 0) return i;
  let a = [e[0].start];
  for (let r = 1; r < e.length; r++) {
    let { start: i, end: o } = e[r];
    if (a[a.length - 1] + t < o) {
      if (n !== null) {
        if (i <= n) a.push(i);
        else {
          a.push(n);
          break;
        }
      } else a.push(i);
    }
  }
  if (r && n !== null && a.length > 1) {
    let r = a[a.length - 1],
      i = [];
    for (let e = 0; e < a.length - 1; e++) i.push(a[e + 1] - a[e]);
    let o = i.reduce((e, t) => e + t, 0) / i.length;
    if (n - r < o * 0.5) {
      let r = yg(e, t * 0.75, n, !1);
      if (r.insets.length === a.length) return r;
    }
  }
  return { insets: a, visibleLength: t };
}
function bg(e, t, n, r, i) {
  let a = -e;
  if (i) {
    let e = t[0] ?? 0,
      i = a + VE,
      o = r === null && n > 0 ? F(e, e + n, i) : i,
      s = t.findLastIndex((e) => e <= o);
    return Math.max(0, s);
  }
  let o = r === null ? Math.floor(a / n) : 0,
    s = o * n;
  for (let e = t.length - 1; e >= 0; e--) {
    let r = t[e] + s,
      i = F(0, t.length, e - 1),
      c = (e === 0 ? o - 1 : o) * n,
      l = t[i] + c,
      u = (r - l) / 2,
      d = F(0, t.length, e + 1),
      f = (e === t.length - 1 ? o + 1 : o) * n,
      p = t[d] + f;
    if (a < p - (p - r) / 2 && a >= l + u) return e;
  }
  return 0;
}
function xg({
  children: e,
  offset: t,
  targetOffset: n,
  tugOffset: r,
  loop: i = !0,
  transition: a,
  tickerRef: o,
  axis: c = `x`,
  snap: l = `page`,
  page: u,
  wheelSwipeThreshold: d,
}) {
  let f = M(void 0),
    p = ze(),
    {
      clampOffset: m,
      totalItemLength: g,
      itemPositions: _,
      containerLength: v,
      gap: y,
      maxInset: b,
      direction: x,
      isMeasured: S,
    } = Xh(),
    C = g + y,
    { sign: w } = $h(c, x),
    T = i ? C : 0,
    E = s(() => ({ ...yg(_, v, b), itemPositions: _, sign: w, loopLength: T }), [_, v, b, w, T]),
    D = E.insets.length,
    k = M(null),
    j = M(void 0),
    N = M(void 0),
    P = (e) => ({
      current: bg(e * w, E.insets, C, b, N.current === e),
      isNextActive: i ? !0 : e * -w < b,
      isPrevActive: i ? !0 : e * -w > 0,
    }),
    [I, ee] = A(() => P(n.get())),
    te = () => {
      let e = P(n.get());
      (e.current !== I.current ||
        e.isNextActive !== I.isNextActive ||
        e.isPrevActive !== I.isPrevActive) &&
        ee(e);
    };
  (ye(n, `change`, (e) => {
    (N.current !== e && (N.current = void 0), t.set(e), te());
  }),
    oe(() => {
      let e,
        n = () => {
          (e?.stop(), (e = void 0));
        };
      return (
        t.attach((r, i) => {
          n();
          let a = f.current;
          ((f.current = void 0),
            a
              ? (e = new Be({
                  keyframes: [t.get(), r],
                  velocity: Ce(-2e3, 2e3, t.getVelocity()),
                  ...a,
                  duration: a.duration === void 0 ? void 0 : a.duration * 1e3,
                  delay: a.delay === void 0 ? void 0 : a.delay * 1e3,
                  repeatDelay: a.repeatDelay === void 0 ? void 0 : a.repeatDelay * 1e3,
                  onUpdate: i,
                  onComplete: () => {
                    e = void 0;
                  },
                }))
              : i(r));
        }, n),
        n
      );
    }, [t]),
    oe(() => {
      let e = k.current;
      k.current = S && D > 0 ? E : null;
      let r = n.get(),
        i,
        a;
      if (S && D > 0) {
        if (u !== void 0 && j.current !== u) {
          ((j.current = u), (N.current = void 0));
          let e = Ce(0, D - 1, u);
          i = E.insets[e] * -w;
        } else if (e && e !== E) {
          let n = r * -e.sign,
            o = e.loopLength ? Math.floor((n - e.insets[0] + VE) / e.loopLength) : 0,
            s = n - o * e.loopLength;
          if (e.insets.some((e) => Math.abs(s - e) < VE) || N.current === r) {
            let c = Math.max(
                0,
                e.itemPositions.findLastIndex((e) => e.start <= s + VE)
              ),
              l = e.itemPositions[c],
              u = n + (_[Math.min(c, _.length - 1)].start - l.start + o * (T - e.loopLength)),
              d = m(-u) * w;
            if (((N.current = d), d !== r && ((i = d), !p))) {
              let n = t.get() * e.sign + o * (e.loopLength - T);
              a = {
                from: (T ? -u + F(-T / 2, T / 2, n + u) : m(n)) * w,
                velocity: t.getVelocity() * e.sign * w,
              };
            }
          }
        }
      }
      (i !== void 0 &&
        (a &&
          (Math.abs(a.from - t.get()) > VE && t.jump(a.from),
          Math.abs(a.from - i) > VE &&
            (f.current = { ...UE, velocity: Ce(-2e3, 2e3, a.velocity) })),
        n.jump(i),
        a || t.jump(i)),
        (i === void 0 || i === r) && te());
    }, [S, u, E, n, t, C, m, p]));
  let ne = (e) => {
      let t = m(e);
      (n.stop(), (f.current = a), n.set(t * w), (f.current = void 0));
    },
    re = (e, t) => {
      let i = -e(-n.get() * w, E.visibleLength, _, y, v),
        a = m(i);
      a * w === n.get() ? Fe(r, 0, { velocity: t * w * 400, ...WE }) : ne(a);
    },
    ie = () => re(vg, -1),
    ae = () => re(gg, 1),
    se = (e) => {
      let t = (i ? Math.floor((-n.get() * w) / C) : 0) * -C;
      ne(-E.insets[e] + t);
    },
    ce = M({ nextPage: ie, prevPage: ae, clampOffset: m });
  return (
    h(() => {
      ce.current = { nextPage: ie, prevPage: ae, clampOffset: m };
    }, [ie, ae, m]),
    h(() => {
      let e = o.current;
      if (e)
        return fg(e, {
          axis: c,
          swipeThreshold: d,
          onSwipe: l
            ? (e) => {
                let { nextPage: t, prevPage: n } = ce.current;
                e * w === 1 ? t() : n();
              }
            : void 0,
          onWheel: (e) => {
            let { clampOffset: r } = ce.current,
              i = t.get() + e,
              a = w > 0 ? r(i) : Ce(0, b, i);
            n.jump(b ? a : i);
          },
        });
    }, [c, l, t, w]),
    /* @__PURE__ */ O(BE.Provider, {
      value: {
        currentPage: I.current,
        isNextActive: I.isNextActive,
        isPrevActive: I.isPrevActive,
        totalPages: D,
        nextPage: ie,
        prevPage: ae,
        gotoPage: se,
        offset: t,
        targetOffset: n,
      },
      children: e,
    })
  );
}
function Sg({
  children: e,
  loop: t = !0,
  transition: n = HE,
  axis: r = `x`,
  snap: i = `page`,
  page: a,
  wheelSwipeThreshold: o,
  ...s
}) {
  let c = M(null),
    l = ve(0),
    u = ve(0),
    d = ve(0),
    f = Se(() => d.get() + u.get());
  return /* @__PURE__ */ O(FE, {
    role: `region`,
    "aria-roledescription": `carousel`,
    offset: f,
    loop: t,
    ref: c,
    axis: r,
    drag: r,
    _dragX: r === `x` && l,
    _dragY: r === `y` && l,
    snap: i,
    pageTransition: n,
    ...s,
    children: /* @__PURE__ */ O(xg, {
      tickerRef: c,
      loop: t,
      offset: u,
      tugOffset: d,
      targetOffset: l,
      transition: n,
      snap: i,
      axis: r,
      page: a,
      wheelSwipeThreshold: o,
      children: e,
    }),
  });
}
function Cg(e, t) {
  if (!e) throw Error(t);
}
function wg({ intervalSeconds: e }) {
  let { nextPage: t, currentPage: n, isNextActive: r } = pg();
  return (
    h(() => {
      if (!r) return;
      let n = new Be({ keyframes: [0, 1], duration: e * 1e3, ease: `linear`, onComplete: t });
      return () => n.stop();
    }, [e, n, r, t]),
    null
  );
}
function Tg(e, t) {
  if (typeof e == `number` && Number.isFinite(e)) return e;
  if (!z(e)) return;
  let n = e.split(` `),
    r = n[0],
    i = n[1] ?? n[0],
    a = t === `x` ? i : r;
  if (!a) return;
  let o = parseInt(a);
  return Number.isNaN(o) ? void 0 : o;
}
function Eg(e, t) {
  if (q(e)) return e;
  if (!z(e)) return;
  let n = e.split(` `),
    r = n[0],
    i = n[1] ?? n[0];
  if (t === `x` && i) return Dg(parseInt(i));
  if (t === `y` && r) return Dg(parseInt(r));
}
function Dg(e) {
  return Number.isNaN(e) ? void 0 : e;
}
function Og(e) {
  let {
    carouselEffectEnabled: t,
    carouselEffectAlign: n,
    carouselEffectAutoPlay: r,
    carouselEffectControls: i,
    carouselEffectGap: a,
    carouselEffectInterval: o,
    carouselEffectLoop: s,
    carouselEffectOverflow: c,
    carouselEffectSnap: l,
    carouselEffectStackDirection: u,
    carouselEffectTransition: d,
    carouselEffectXOverflow: f,
    carouselEffectYOverflow: p,
    tickerEffectEnabled: m,
    tickerEffectAlign: h,
    tickerEffectDirectionModifier: g,
    tickerEffectDraggable: _,
    tickerEffectGap: v,
    tickerEffectHoverModifier: y,
    tickerEffectIsDataRepeater: b,
    tickerEffectOverflow: x,
    tickerEffectPosition: S,
    tickerEffectStackDirection: C,
    tickerEffectVelocity: w,
    tickerEffectXOverflow: T,
    tickerEffectYOverflow: E,
    ...D
  } = e;
  return {
    carouselEffectProps: {
      carouselEffectAlign: n,
      carouselEffectAutoPlay: r,
      carouselEffectControls: i,
      carouselEffectGap: a,
      carouselEffectInterval: o,
      carouselEffectLoop: s,
      carouselEffectOverflow: c,
      carouselEffectSnap: l,
      carouselEffectStackDirection: u,
      carouselEffectTransition: d,
      carouselEffectXOverflow: f,
      carouselEffectYOverflow: p,
    },
    tickerEffectProps: {
      tickerEffectAlign: h,
      tickerEffectDirectionModifier: g,
      tickerEffectDraggable: _,
      tickerEffectGap: v,
      tickerEffectHoverModifier: y,
      tickerEffectIsDataRepeater: b,
      tickerEffectOverflow: x,
      tickerEffectPosition: S,
      tickerEffectStackDirection: C,
      tickerEffectVelocity: w,
      tickerEffectXOverflow: T,
      tickerEffectYOverflow: E,
    },
    domProps: D,
  };
}
function kg(e, t, n) {
  let r = [],
    i = Zl(e, t, (e) => r.unshift(e, e));
  if (n) {
    let e = i[i.length - 1];
    if (!B(e)) return tD;
    (i.push(e + 1), r.push(-1));
  }
  let a = i[0];
  return B(a)
    ? a <= 1
      ? { inputRange: i, outputRange: r }
      : { inputRange: [0, Math.max(a - 1, 0), ...i], outputRange: [-1, -1, ...r] }
    : tD;
}
function Ag(e, t, n, r = rD) {
  let [i, a] = f.useState(e),
    [o, s] = f.useState(e);
  return (
    t && e !== o && (s(e), a(e)),
    [
      i,
      a,
      f.useCallback(
        (e) => {
          ta(e) ||
            (t && a(r(e)),
            n &&
              f.startTransition(() => {
                n(e);
              }));
        },
        [r, n, t]
      ),
    ]
  );
}
function jg(e, t) {
  return !e || t !== `date` ? e : e.includes(`T`) ? e.split(`T`)[0] : e;
}
function Mg() {
  return /* @__PURE__ */ O(`svg`, {
    xmlns: `http://www.w3.org/2000/svg`,
    width: `8`,
    height: `8`,
    viewBox: `0 0 8 8`,
    "aria-hidden": `true`,
    children: /* @__PURE__ */ O(`path`, {
      d: `m1.5 6.5 5-5M6.5 6.5l-5-5`,
      fill: `none`,
      stroke: `currentColor`,
      strokeWidth: `1.5`,
      strokeLinecap: `round`,
    }),
  });
}
function Ng(e, t) {
  h(() => {
    function n(n) {
      n.key === `Escape` && e && (n.preventDefault(), n.stopPropagation(), t());
    }
    return (P.addEventListener(`keyup`, n), () => P.removeEventListener(`keyup`, n));
  }, [e, t]);
}
function Pg(e, t, n, r) {
  let i = P.innerHeight - r,
    a = Math.min(P.innerWidth - n, t),
    o = i / e;
  return Math.min(a, o);
}
function Fg(e, { width: t, height: n }) {
  if (!e.src || !e.srcSet) return;
  let r = new P.Image();
  return (
    (r.src = e.src),
    (r.srcset = e.srcSet),
    (r.sizes = e.sizes || ``),
    (r.width = t),
    (r.height = n),
    r.decode()
  );
}
function Ig() {
  return (
    document.getElementById(`template-overlay`) ??
    document.getElementById(`overlay`) ??
    document.body
  );
}
function Lg(e, t) {
  return B(e) ? e : (t ?? 0);
}
function Rg(e) {
  return Lg(e?.paddingTop, e?.padding) + Lg(e?.paddingBottom, e?.padding);
}
function zg(e) {
  return Lg(e?.paddingLeft, e?.padding) + Lg(e?.paddingRight, e?.padding);
}
function Bg(e, t) {
  return !e || !t?.src ? t : { ...t, sizes: `min(100vw, ${e.maxWidth - zg(e)}px)`, srcSet: void 0 };
}
function Vg(e) {
  if (!e) return !1;
  for (let t in e) {
    if (!(t in hD)) continue;
    let n = hD[t],
      r = e[t];
    if (B(n) && B(r) && n !== r) return !0;
  }
  return !1;
}
function Hg(e) {
  let t = L.get(e.current);
  if (!t) return !1;
  if (Vg(t.projection?.latestValues)) return !0;
  let n = t.projection?.path;
  if (!n || n.length === 0) return !1;
  for (let e of n) if (Vg(e.latestValues)) return !0;
  return !1;
}
function Ug(e) {
  return T(function ({ lightbox: t, lightboxClassName: n, onClick: r, ...a }, o) {
    let c = S(Le),
      l = S(YE),
      d = !!l,
      f = l?.stop,
      p = M(null),
      m = o ?? p,
      g = M(),
      _ = s(() => Bg(t, a.background), [t, a.background]),
      [v, y] = A(!1),
      [b, T] = A(),
      E = C(() => {
        t &&
          (v
            ? u(() => {
                y(!0);
              })
            : Ue.read(() => {
                if (!m.current) return;
                let e = getComputedStyle(m.current),
                  n =
                    m.current.getAttribute(`data-border`) === `true`
                      ? getComputedStyle(m.current, `::after`)
                      : void 0,
                  r = m.current.offsetWidth ?? 1,
                  i = m.current.offsetHeight ?? 1,
                  a = Hg(m) || d ? { duration: 0 } : t.transition;
                u(() => {
                  (T({
                    borderRadius: e.borderRadius,
                    aspectRatio: r / (i || 1),
                    borderTop: n?.borderTopWidth,
                    borderRight: n?.borderRightWidth,
                    borderBottom: n?.borderBottomWidth,
                    borderLeft: n?.borderLeftWidth,
                    borderStyle: n?.borderStyle,
                    borderColor: n?.borderColor,
                    transition: a,
                    imageRendering: e.imageRendering,
                    filter: e.filter,
                  }),
                    y(!0),
                    f?.());
                });
              }));
      }, [t, v, m, f, d]),
      D = b?.aspectRatio ?? 1,
      N = mh(() => {
        if (!t || !_?.src) return;
        let e = g.current?.[_.src];
        if (e) return e;
        let n = Pg(D, t.maxWidth, zg(t), Rg(t)),
          r = Fg(_, { width: n, height: n * D });
        return ((g.current = { [_.src]: r }), r);
      }),
      P = C(
        async (e) => {
          (r?.(e), !v && t && _ && (await N(), E()));
        },
        [r, E, v, _, t, N]
      ),
      F = C((e) => {
        (e?.stopPropagation(),
          u(() => {
            y(!1);
          }));
      }, []);
    (Ng(v, F),
      h(() => {
        if (!t) return;
        let e;
        function n() {
          e = setTimeout(() => {
            N();
          }, 50);
        }
        function r() {
          clearTimeout(e);
        }
        let i = m.current;
        return (
          i?.addEventListener(`mouseenter`, n),
          i?.addEventListener(`mouseleave`, r),
          i?.addEventListener(`pointerdown`, N),
          () => {
            (r(),
              i?.removeEventListener(`mouseenter`, n),
              i?.removeEventListener(`mouseleave`, r),
              i?.removeEventListener(`pointerdown`, N));
          }
        );
      }, [N, m, t]));
    let I = j(),
      ee = b?.transition ?? a.transition ?? c.transition,
      te = b?.borderRadius,
      ne = b?.imageRendering,
      re = b?.filter,
      ie = b?.borderTop,
      ae = b?.borderRight,
      oe = b?.borderBottom,
      se = b?.borderLeft,
      ce = b?.borderStyle,
      le = b?.borderColor,
      ue = !!(ie || ae || oe || se || ce || le),
      de = ue
        ? {
            "--border-top-width": ie,
            "--border-right-width": ae,
            "--border-bottom-width": oe,
            "--border-left-width": se,
            "--border-style": ce,
            "--border-color": le,
          }
        : void 0,
      fe = { [gC]: a.id, [_C]: `` },
      pe = Lg(t?.paddingTop, t?.padding),
      me = Lg(t?.paddingBottom, t?.padding),
      L = Lg(t?.paddingLeft, t?.padding),
      he = Lg(t?.paddingRight, t?.padding),
      ge = b?.borderRadius ? { ...a.style, borderRadius: b.borderRadius } : a.style,
      _e = v ? (a.layoutDependency ? `${a.layoutDependency}-open` : `open`) : a.layoutDependency,
      ve = d && v ? void 0 : (a.layoutId ?? (t ? I : void 0));
    return /* @__PURE__ */ k(w, {
      children: [
        /* @__PURE__ */ O(e, {
          ...a,
          style: ge,
          onClick: P,
          layoutId: ve,
          ref: m,
          layoutDependency: _e,
          transition: ee,
        }),
        /* @__PURE__ */ O(Ie, {
          onExitComplete: () => {
            u(() => {
              (T(void 0), l?.start());
            });
          },
          children:
            v &&
            t &&
            _ &&
            /* @__PURE__ */ O(
              i,
              {
                children: x(
                  /* @__PURE__ */ k(w, {
                    children: [
                      /* @__PURE__ */ O(We.div, {
                        ...fe,
                        className: n,
                        onClick: F,
                        style: {
                          position: `fixed`,
                          inset: 0,
                          zIndex: t.zIndex,
                          backgroundColor: t.backdrop ?? `transparent`,
                        },
                        transition: ee,
                        initial: gD,
                        animate: _D,
                        exit: gD,
                      }),
                      /* @__PURE__ */ O(We.div, {
                        ...fe,
                        className: n,
                        style: {
                          alignItems: `center`,
                          display: `flex`,
                          inset: `${pe}px ${he}px ${me}px ${L}px`,
                          justifyContent: `center`,
                          pointerEvents: `none`,
                          position: `fixed`,
                          zIndex: t.zIndex,
                        },
                        children: /* @__PURE__ */ O(`div`, {
                          style: {
                            alignItems: `center`,
                            aspectRatio: D,
                            display: `flex`,
                            justifyContent: `center`,
                            maxHeight: `100%`,
                            position: `relative`,
                            width: `100%`,
                            maxWidth: t.maxWidth,
                          },
                          children: /* @__PURE__ */ O(We.div, {
                            layoutId: ve,
                            transition: ee,
                            onClick: E,
                            className: `framer-lightbox-container`,
                            "data-border": ue,
                            style: {
                              aspectRatio: D,
                              borderRadius: te,
                              bottom: 0,
                              position: `absolute`,
                              top: 0,
                              userSelect: `none`,
                              imageRendering: ne,
                              filter: re,
                              ...de,
                            },
                            children: /* @__PURE__ */ O(Wo, {
                              image: _,
                              alt: _.alt,
                              draggable: a.draggable,
                            }),
                          }),
                        }),
                      }),
                    ],
                  }),
                  Ig()
                ),
              },
              `backdrop`
            ),
        }),
      ],
    });
  });
}
function Wg(e) {
  let t = {};
  for (let n in e) (te(n) || yb(n)) && (t[n] = e[n]);
  return t;
}
function Gg(e, t) {
  return bD && !t
    ? Document.parseHTMLUnsafe(e)
    : ((yD ??= new DOMParser()), yD.parseFromString(e, t ?? `text/html`));
}
function Kg(e) {
  return e
    .replaceAll(`&`, `&amp;`)
    .replaceAll(`<`, `&lt;`)
    .replaceAll(`>`, `&gt;`)
    .replaceAll(`"`, `&quot;`)
    .replaceAll(`'`, `&#39;`);
}
function qg(e, t, n, r) {
  return e.replace(xD, (e, i, a, o, s, c, l) => {
    if (a.toLowerCase() !== `a`) return e;
    let u = s || c,
      d = rd(u.replace(/&amp;/gu, `&`));
    if (!d?.target) return e;
    let f = t(d.target);
    if (!Oh(f) || !Oh(n)) return e;
    let p = f.path,
      m = n.path;
    if (!p || !m) return e;
    let h = ` data-framer-page-link-target="${d.target}"`,
      g = Nn(f, d.element ?? void 0);
    g && (h += ` data-framer-page-link-element="${d.element}"`);
    let _ = ad(u);
    if (!_ || z(_)) return e;
    Sd(n, _, r) && (h += ` data-framer-page-link-current`);
    let v = p,
      y = Object.assign({}, r, d.collectionItem?.pathVariables);
    if (
      (Object.keys(y).length > 0 && (v = v.replace(AC, (e, t) => `` + y[t])),
      d.collectionItem?.pathVariables)
    ) {
      let e = new URLSearchParams(d.collectionItem.pathVariables);
      h += ` data-framer-page-link-path-variables="${e}"`;
    }
    return ((v = Bi(m, v)), i + o + `"${Kg(v + (g ? `#${g}` : ``))}"` + h + l);
  });
}
function Jg(e, t) {
  return e.length === t.length && e.every((e, n) => e === t[n]);
}
function Yg(e) {
  switch (e) {
    case `top`:
      return `flex-start`;
    case `center`:
      return `center`;
    case `bottom`:
      return `flex-end`;
  }
}
function Xg(e, t, n) {
  let r = M([]);
  Jg(r.current, e) ||
    ((r.current = e),
    wb.fontStore.loadFonts(e).then(({ newlyLoadedFontCount: e }) => {
      t && n.current && W.current() === W.canvas && e > 0 && Bs(n.current);
    }));
}
function Zg() {
  return { current: null };
}
async function Qg(e, t) {
  let n = e.current;
  if (n) return n;
  let r,
    i = new Promise((e, n) => {
      ((r = e), t.signal.addEventListener(`abort`, () => n()));
    });
  return (
    Object.defineProperty(e, "current", {
      get() {
        return n;
      },
      set(e) {
        ((n = e), e === null ? t.abort() : r(e));
      },
      configurable: !0,
    }),
    i
  );
}
function $g(e) {
  return e in TD;
}
function e_(e, t) {
  let n = {};
  for (let r in e) {
    if (!$g(r)) continue;
    let i = e[r],
      a = TD[r];
    $e(i) || $e(a) || (t && r !== `opacity`) || (n[r] = [i, a]);
  }
  return n;
}
function t_(e, t = `character`, n, r, a) {
  if (r) {
    let t = Zg();
    return (n.add(t), /* @__PURE__ */ O(`span`, { ref: t, style: a, children: e }));
  }
  switch (t) {
    case `character`:
    case `line`: {
      let t = e.split(` `),
        r = t.length - 1;
      return t.map((e, t) => {
        let o = t === r,
          s = e.length <= 12;
        return /* @__PURE__ */ k(
          i,
          {
            children: [
              /* @__PURE__ */ O(`span`, {
                style: { ...DD, whiteSpace: s ? `nowrap` : `unset` },
                children: e.match(ED)?.map((e, t) => {
                  let r = Zg();
                  return (
                    n.add(r),
                    /* @__PURE__ */ O(`span`, { ref: r, style: a, children: e }, e + t)
                  );
                }),
              }),
              o ? null : ` `,
            ],
          },
          e + t + o
        );
      });
    }
    case `word`: {
      let t = e.split(` `),
        r = t.length - 1;
      return t.map((e, t) => {
        let o = t === r,
          s = Zg();
        return (
          n.add(s),
          /* @__PURE__ */ k(
            i,
            {
              children: [
                /* @__PURE__ */ O(`span`, { ref: s, style: a, children: e }),
                o ? null : ` `,
              ],
            },
            e + t + o
          )
        );
      });
    }
    default:
      return e;
  }
}
function n_(e) {
  let t = e.type;
  switch (t) {
    case `appear`:
      return e.tokenization ?? `character`;
    default:
      U(t);
  }
}
function r_(e) {
  let t = [];
  return (
    B(e.x) && t.push(`translateX(${e.x}px)`),
    B(e.y) && t.push(`translateY(${e.y}px)`),
    B(e.scale) && t.push(`scale(${e.scale})`),
    B(e.rotate) && t.push(`rotate(${e.rotate}deg)`),
    B(e.rotateX) && t.push(`rotateX(${e.rotateX}deg)`),
    B(e.rotateY) && t.push(`rotateY(${e.rotateY}deg)`),
    B(e.skewX) && t.push(`skewX(${e.skewX}deg)`),
    B(e.skewY) && t.push(`skewY(${e.skewY}deg)`),
    t.join(` `)
  );
}
function i_(e, t, n, r) {
  if (!n?.effect) return;
  let i = n.type;
  switch (i) {
    case `appear`:
      switch (n.tokenization) {
        case `element`:
          return !e || !t
            ? void 0
            : {
                opacity: n.effect.opacity,
                filter: r ? void 0 : n.effect.filter,
                transform: r ? void 0 : r_(n.effect),
              };
        default:
          return !e || !t
            ? { ...DD, display: `inline-block` }
            : {
                ...DD,
                display: `inline-block`,
                opacity: n.effect.opacity,
                filter: r ? void 0 : n.effect.filter,
                transform: r ? void 0 : r_(n.effect),
              };
      }
    default:
      U(i);
  }
}
function a_(e, t, n) {
  let r = Ao(() => /* @__PURE__ */ new Set()),
    i = No(),
    a = n || !i,
    o = ze(),
    c = M({ hasMounted: !1, hasAnimatedOnce: !1, isAnimating: !1, effect: e });
  c.current.effect = e;
  let l = e?.trigger ?? `onMount`,
    u = e?.target,
    d = e?.threshold;
  h(() => {
    if (!a || n) return;
    c.current.hasMounted = !0;
    function e() {
      let { effect: e } = c.current;
      if (
        !a ||
        !e ||
        (e?.repeat !== !0 && c.current.hasAnimatedOnce) ||
        (e?.type === `appear` && c.current.isAnimating)
      )
        return;
      Object.assign(c.current, { hasAnimatedOnce: !0, isAnimating: !0 });
      let t = e.type;
      switch (t) {
        case `appear`: {
          let { transition: t, startDelay: n, repeat: i, tokenization: a } = e,
            s = { current: void 0 };
          return (
            s_(
              a,
              e.effect,
              r,
              t,
              n,
              i,
              o,
              () => {
                Object.assign(c.current, { isAnimating: !1 });
              },
              s
            ),
            () => s.current?.()
          );
        }
        default:
          U(t);
      }
    }
    switch (l) {
      case `onMount`:
        e();
        return;
      case `onInView`: {
        let n = t?.current;
        return n ? Ke(n, e, { amount: d ?? 0 }) : void 0;
      }
      case `onScrollTarget`: {
        let t = u?.ref?.current;
        return t
          ? Ke(t, e, {
              amount: d ?? 0,
              root: document,
              margin: u?.offset ? `${u.offset}px 0px 0px 0px` : void 0,
            })
          : void 0;
      }
      default:
        U(l);
    }
  }, [a, r, n, t, u, d, l]);
  let f = !!e,
    p = e ? n_(e) : void 0;
  return s(
    () => ({
      getTokenizer: () => {
        if ((r.clear(), !f)) return;
        let { hasMounted: e, hasAnimatedOnce: t, effect: i } = c.current,
          s = i_(a, n || o_(e, t, i), c.current.effect, o);
        return {
          text: (e) => t_(e, p, r, o, s),
          props: (e) => {
            if (i?.tokenization !== `element`) return;
            let t = Zg();
            return (r.add(t), { ref: t, style: { ...e, ...s } });
          },
        };
      },
      play: () => {
        let { effect: e } = c.current;
        if (!e) return;
        let t = e.type;
        switch (t) {
          case `appear`: {
            let { transition: t, startDelay: n } = e;
            s_(p, e.effect, r, t, n, !1, o);
            break;
          }
          default:
            U(t);
        }
      },
    }),
    [a, f, r, n, p]
  );
}
function o_(e, t, n) {
  return !(
    (e && n?.trigger === `onMount`) ||
    (t && !n?.repeat && (n?.trigger === `onInView` || n?.trigger === `onScrollTarget`))
  );
}
async function s_(e = `character`, t, n, r, i = 0, a = !1, o, s, c) {
  let l = e_(t, o),
    u = new AbortController();
  switch ((c && (c.current = () => u.abort()), e)) {
    case `character`:
    case `element`:
    case `word`: {
      let e = await c_(n, u);
      if (
        e === null ||
        (Fe(e, l, { ...r, restDelta: 0.001, delay: de(r?.delay ?? 0, { startDelay: i }) }).then(
          () => s?.()
        ),
        !a || !c)
      )
        return;
      c.current = () => {
        let n = o ? { opacity: t.opacity } : t;
        Fe(e, n, { ...r, restDelta: 0.001, delay: de(r?.delay ?? 0, { startDelay: i }) });
      };
      return;
    }
    case `line`: {
      try {
        for (let e of n) await Qg(e, u);
      } catch {
        return;
      }
      let e;
      if (
        (Ue.read(() => {
          ((e = l_(n)),
            e.length !== 0 &&
              Ue.update(() => {
                let t = e.map((e, t) =>
                  Fe(e, l, { ...r, restDelta: 0.001, delay: i + t * (r?.delay ?? 0) })
                );
                Promise.all(t).then(() => s?.());
              }));
        }),
        !a || !c)
      )
        return;
      c.current = () => {
        if (e.length === 0) return;
        let n = o ? { opacity: t.opacity } : t;
        e.forEach((e, t) => {
          Fe(e, n, { ...r, restDelta: 0.001, delay: i + t * (r?.delay ?? 0) });
        });
      };
      return;
    }
    default:
      U(e);
  }
}
async function c_(e, t) {
  if (e.size === 0) return null;
  let n = [];
  for (let r of e)
    try {
      let e = await Qg(r, t);
      e && n.push(e);
    } catch {
      return null;
    }
  return n;
}
function l_(e) {
  let t = [],
    n = [],
    r = null;
  for (let i of e) {
    if (!i.current) continue;
    let e = i.current.offsetTop,
      a = i.current.offsetHeight;
    (!a || r === null || e === r ? n.push(i.current) : (t.push(n), (n = [i.current])),
      a && (r = e));
  }
  return (t.push(n), t);
}
function u_(e) {
  return e.type === i;
}
function d_(e) {
  return e.type === `br`;
}
function f_(e, t, n, i, o = {}, s, c = u_(e) ? -1 : 0) {
  let l = r.toArray(e.props.children);
  $e(n) || (l = l.slice(0, 1));
  let u = !0;
  l = l.map((e) => {
    if (((!b(e) || !d_(e)) && (u = !1), b(e))) return f_(e, t, n, i, o, s, c + 1);
    let r = $e(n) ? e : n;
    return z(r) && s ? s.text(r) : r;
  });
  let { "data-preset-tag": d, ...f } = e.props;
  if (z(e.type) || Ge(e.type)) {
    let n = ie(e.type) || e.type,
      a = d || n,
      p = z(a) ? t?.[a] : void 0;
    ((f.className = El(`framer-text`, f.className, p)),
      s && c === 0 && !u && Object.assign(f, s.props(f.style)));
    let m = n === `h1` || n === `h2` || n === `h3` || n === `h4` || n === `h5` || n === `h6`,
      h = t?.anchor;
    if (m && h) {
      let e = p_(l, o);
      f.id = e;
      let t = El(`framer-text`, h),
        n = /* @__PURE__ */ O(`a`, { href: `#${e}`, className: t, children: l });
      ((f.style = { ...f.style, scrollMarginTop: i }), (l = [n]));
    }
    a === `ol` &&
      (f.style = {
        ...f.style,
        [rn]: h_(f.start ?? 1, r.count(f.children), f.style?.[`--list-style-type`] ?? ``),
      });
  }
  return a(e, f, ...l);
}
function p_(e, t) {
  let n = Ai(e.map(m_).join(``)),
    r = t[n] ?? 0;
  return (r > 0 && (n += `-${r}`), (t[n] = r + 1), n);
}
function m_(e) {
  return z(e) || B(e)
    ? e.toString()
    : b(e)
      ? m_(e.props.children)
      : Array.isArray(e)
        ? e.map(m_).join(``)
        : ``;
}
function h_(e, t, n) {
  return St(Number(e) || 1, t, n);
}
function g_(e, t) {
  return (h(() => zD.subscribeToTemplate(e), [e]), zD.template(e, t));
}
function __(e) {
  try {
    let t = Gg(e).getElementsByTagName(`svg`)[0];
    if (!t) throw Error(`no svg element found`);
    return t;
  } catch {
    return;
  }
}
function v_(e, t) {
  b_(e, y_(t));
}
function y_(e) {
  return e.replace(/[^\w\-:.]|^[^a-z]+/gi, ``);
}
function b_(e, t) {
  (x_(e, t),
    Array.from(e.children).forEach((e) => {
      b_(e, t);
    }));
}
function x_(e, t) {
  e.getAttributeNames().forEach((n) => {
    let r = e.getAttribute(n);
    if (!r) return;
    if ((n === `id` && e.setAttribute(n, `${t}_${r}`), n === `href` || n === `xlink:href`)) {
      let [i, a] = r.split(`#`);
      if (i) return;
      e.setAttribute(n, `#${t}_${a}`);
      return;
    }
    let i = `url(#`;
    if (r.includes(i)) {
      let a = r.replace(i, `${i}${t}_`);
      e.setAttribute(n, a);
    }
  });
}
function S_(e) {
  if (!e) return;
  let t = /(-?[\d.]+)([a-z%]*)/u.exec(e);
  if (t?.[1] !== void 0 && t?.[2] !== void 0 && !t[2]?.startsWith(`%`))
    return Math.round(parseFloat(t[1]) * (BD[t[2]] || 1));
}
function C_(e) {
  let t = S_(e.getAttribute(`width`)),
    n = S_(e.getAttribute(`height`));
  if (typeof t == `number` && typeof n == `number` && !(t <= 0 || n <= 0))
    return { width: t, height: n };
}
function w_({ height: e, width: t, isCarouselControl: n, children: r }) {
  let i = T_();
  if (n) return null;
  if (!i || !r) return r;
  let { props: a } = i;
  return /* @__PURE__ */ O(We.li, {
    ...a,
    style: {
      ...a.style,
      width: t ?? `fit-content`,
      height: e ?? `fit-content`,
      alignSelf: t === `auto` || e === `auto` ? `stretch` : void 0,
    },
    children: r,
  });
}
function T_() {
  try {
    return Zh();
  } catch {
    return;
  }
}
function E_(e) {
  return e > VD ? `lazy` : void 0;
}
function D_(e, t, n) {
  let r = A_(t);
  (!n?.supportsExplicitInterCodegen &&
    !r.some((e) => e.explicitInter === !1) &&
    r.push({ explicitInter: !1, fonts: [] }),
    Object.assign(e, { fonts: r }));
}
function O_(e) {
  return e ? (e.fonts ?? ma()) : ma();
}
function k_(e) {
  return e.length === 0 ? [{ explicitInter: !1, fonts: [] }] : A_(e);
}
function A_(e) {
  let t = { explicitInter: !1, fonts: [] },
    n = [];
  for (let r of e)
    j_(r)
      ? n.push({ explicitInter: r.explicitInter, fonts: r.fonts.map(M_) })
      : t.fonts.push(M_(r));
  return (t.fonts.length > 0 && n.push(t), n);
}
function j_(e) {
  return UD in e;
}
function M_(e) {
  let t = N_(e) || P_(e) ? e : F_(e);
  return P_(t) ? t : I_(t);
}
function N_(e) {
  return `source` in e;
}
function P_(e) {
  return `cssFamilyName` in e;
}
function F_(e) {
  let t;
  return (
    (t = e.url.startsWith(`https://fonts.gstatic.com/s/`)
      ? `google`
      : e.url.startsWith(`https://framerusercontent.com/third-party-assets/fontshare/`)
        ? `fontshare`
        : `custom`),
    { ...e, source: t }
  );
}
function I_(e) {
  let { family: t, ...n } = e,
    r = e.variationAxes && e.source !== `custom` ? `${t} ${HD}` : t;
  return { ...n, uiFamilyName: t, cssFamilyName: r };
}
function L_(e, t) {
  let n = `${e}-start`;
  (performance.mark(n), t());
  let r = `${e}-end`;
  (performance.mark(r), performance.measure(e, n, r));
}
function R_(e, t) {
  let n = zv({ batch: !0, priority: t.priority, signal: t.signal });
  return n ? n.then(e) : e();
}
async function z_(e, t) {
  let n = [],
    r = !0;
  for (let i of e) {
    if (!r) {
      let e = zv({ batch: !0, priority: t.priority, signal: t.signal });
      e && (await e);
    }
    r = !1;
    try {
      let e = i();
      n.push(
        Promise.resolve(e).then(
          (e) => ({ status: `fulfilled`, value: e }),
          (e) => ({ status: `rejected`, reason: e })
        )
      );
    } catch (e) {
      n.push(Promise.resolve({ status: `rejected`, reason: e }));
    }
  }
  return Promise.all(n);
}
function B_(e) {
  return e.loader;
}
function V_(e, t, n) {
  let r = B_(e);
  return r ? r.load(t, n) : Promise.resolve(void 0);
}
var H_,
  U_,
  W_,
  G_,
  K_,
  q_,
  J_,
  Y_,
  X_,
  Z_,
  Q_,
  $_,
  ev,
  tv,
  nv,
  rv,
  iv,
  av,
  ov,
  sv,
  cv,
  lv,
  uv,
  dv,
  fv,
  pv,
  mv,
  hv,
  gv,
  _v,
  vv,
  yv,
  bv,
  xv,
  Sv,
  Cv,
  wv,
  Tv,
  Ev,
  Dv,
  Ov,
  kv,
  Av,
  jv,
  Mv,
  Nv,
  Pv,
  Fv,
  Iv,
  Lv,
  Rv,
  zv,
  Bv,
  Vv,
  Hv,
  Uv,
  Wv,
  Gv,
  Kv,
  qv,
  Jv,
  Yv,
  Xv,
  Zv,
  Qv,
  $v,
  ey,
  ty,
  ny,
  ry,
  iy,
  ay,
  oy,
  sy,
  cy,
  ly,
  uy,
  dy,
  fy,
  py,
  my,
  hy,
  gy,
  _y,
  vy,
  yy,
  by,
  xy,
  Sy,
  Cy,
  wy,
  Ty,
  Ey,
  Dy,
  Oy,
  ky,
  Ay,
  jy,
  My,
  Ny,
  Py,
  Fy,
  Iy,
  Ly,
  Ry,
  zy,
  By,
  Vy,
  Hy,
  Uy,
  Wy,
  Gy,
  Ky,
  qy,
  Jy,
  Yy,
  Xy,
  Zy,
  Qy,
  $y,
  X,
  eb,
  tb,
  nb,
  rb,
  ib,
  ab,
  ob,
  sb,
  cb,
  lb,
  ub,
  db,
  fb,
  pb,
  mb,
  hb,
  gb,
  _b,
  vb,
  yb,
  bb,
  xb,
  Sb,
  Cb,
  wb,
  Tb,
  Eb,
  Db,
  Ob,
  kb,
  Ab,
  Z,
  jb,
  Mb,
  Nb,
  Pb,
  Fb,
  Ib,
  Lb,
  Rb,
  zb,
  Bb,
  Vb,
  Hb,
  Ub,
  Wb,
  Gb,
  Kb,
  qb,
  Jb,
  Yb,
  Xb,
  Zb,
  Qb,
  $b,
  ex,
  tx,
  nx,
  rx,
  ix,
  ax,
  ox,
  sx,
  cx,
  lx,
  ux,
  dx,
  fx,
  px,
  mx,
  hx,
  gx,
  _x,
  vx,
  yx,
  bx,
  xx,
  Sx,
  Cx,
  wx,
  Tx,
  Ex,
  Dx,
  Ox,
  kx,
  Ax,
  jx,
  Mx,
  Nx,
  Px,
  Fx,
  Ix,
  Lx,
  Rx,
  zx,
  Bx,
  Vx,
  Hx,
  Ux,
  Wx,
  Gx,
  Kx,
  qx,
  Jx,
  Yx,
  Xx,
  Zx,
  Qx,
  $x,
  eS,
  tS,
  nS,
  rS,
  iS,
  aS,
  oS,
  sS,
  cS,
  lS,
  uS,
  dS,
  fS,
  pS,
  mS,
  hS,
  gS,
  _S,
  vS,
  yS,
  bS,
  xS,
  SS,
  CS,
  wS,
  TS,
  ES,
  DS,
  OS,
  kS,
  AS,
  jS,
  MS,
  NS,
  PS,
  FS,
  IS,
  LS,
  RS,
  zS,
  BS,
  VS,
  HS,
  US,
  WS,
  GS,
  KS,
  qS,
  JS,
  YS,
  XS,
  ZS,
  QS,
  $S,
  eC,
  tC,
  nC,
  rC,
  iC,
  aC,
  oC,
  sC,
  cC,
  lC,
  uC,
  dC,
  fC,
  pC,
  mC,
  hC,
  gC,
  _C,
  vC,
  yC,
  bC,
  xC,
  SC,
  CC,
  wC,
  TC,
  EC,
  DC,
  OC,
  kC,
  AC,
  jC,
  MC,
  NC,
  PC,
  FC,
  IC,
  LC,
  RC,
  zC,
  BC,
  VC,
  HC,
  UC,
  WC,
  GC,
  KC,
  qC,
  JC,
  YC,
  XC,
  ZC,
  QC,
  $C,
  ew,
  tw,
  nw,
  rw,
  iw,
  aw,
  ow,
  sw,
  cw,
  lw,
  uw,
  dw,
  fw,
  pw,
  mw,
  hw,
  gw,
  _w,
  vw,
  yw,
  bw,
  xw,
  Sw,
  Cw,
  ww,
  Tw,
  Ew,
  Dw,
  Ow,
  kw,
  Aw,
  jw,
  Mw,
  Nw,
  Pw,
  Fw,
  Iw,
  Lw,
  Rw,
  zw,
  Bw,
  Vw,
  Hw,
  Uw,
  Ww,
  Gw,
  Kw,
  qw,
  Jw,
  Yw,
  Xw,
  Zw,
  Qw,
  $w,
  eT,
  tT,
  nT,
  Q,
  rT,
  iT,
  aT,
  oT,
  sT,
  cT,
  lT,
  uT,
  $,
  dT,
  fT,
  pT,
  mT,
  hT,
  gT,
  _T,
  vT,
  yT,
  bT,
  xT,
  ST,
  CT,
  wT,
  TT,
  ET,
  DT,
  OT,
  kT,
  AT,
  jT,
  MT,
  NT,
  PT,
  FT,
  IT,
  LT,
  RT,
  zT,
  BT,
  VT,
  HT,
  UT,
  WT,
  GT,
  KT,
  qT,
  JT,
  YT,
  XT,
  ZT,
  QT,
  $T,
  eE,
  tE,
  nE,
  rE,
  iE,
  aE,
  oE,
  sE,
  cE,
  lE,
  uE,
  dE,
  fE,
  pE,
  mE,
  hE,
  gE,
  _E,
  vE,
  yE,
  bE,
  xE,
  SE,
  CE,
  wE,
  TE,
  EE,
  DE,
  OE,
  kE,
  AE,
  jE,
  ME,
  NE,
  PE,
  FE,
  IE,
  LE,
  RE,
  zE,
  BE,
  VE,
  HE,
  UE,
  WE,
  GE,
  KE,
  qE,
  JE,
  YE,
  XE,
  ZE,
  QE,
  $E,
  eD,
  tD,
  nD,
  rD,
  iD,
  aD,
  oD,
  sD,
  cD,
  lD,
  uD,
  dD,
  fD,
  pD,
  mD,
  hD,
  gD,
  _D,
  vD,
  yD,
  bD,
  xD,
  SD,
  CD,
  wD,
  TD,
  ED,
  DD,
  OD,
  kD,
  AD,
  jD,
  MD,
  ND,
  PD,
  FD,
  ID,
  LD,
  RD,
  zD,
  BD,
  VD,
  HD,
  UD;
function WD() {
  return (WD = e(() => {
    (o(),
      Te(),
      on(),
      p(),
      g(),
      E(),
      (H_ = /* @__PURE__ */ new Map()),
      (U_ = /* @__PURE__ */ new Map()),
      (W_ = /* @__PURE__ */ new Set()),
      (G_ = `:`),
      (K_ = Ot ? void 0 : /* @__PURE__ */ new Set()),
      (q_ = `preload`),
      (J_ = Object.keys),
      (Y_ = `equals`),
      (X_ = /* @__PURE__ */ f.createContext({})),
      (Z_ = /* @__PURE__ */ f.createContext({})),
      (Q_ = []),
      ($_ = `default`),
      (ev = { Pending: `pending`, Fulfilled: `fulfilled`, Rejected: `rejected` }),
      (tv = class e {
        resolver;
        cacheHash;
        static is(t) {
          return t instanceof e;
        }
        promiseState = ev.Pending;
        preloadPromise;
        value;
        reason;
        get status() {
          return (this.preload(), this.state);
        }
        get state() {
          return this.promiseState;
        }
        constructor(e, t) {
          ((this.resolver = e), (this.cacheHash = t), t !== void 0 && cn(t, e));
        }
        then(e, t) {
          return this.promiseState === ev.Fulfilled
            ? Promise.resolve(this.value).then(e, t)
            : this.promiseState === ev.Rejected
              ? Promise.reject(this.reason).then(e, t)
              : this.readAsync().then(e, t);
        }
        preload() {
          if (this.promiseState !== ev.Pending) return;
          if (this.preloadPromise) return this.preloadPromise;
          this.cacheHash !== void 0 && K_ !== void 0 && K_.add(this.cacheHash);
          let e = (e) => {
              ((this.promiseState = ev.Fulfilled), (this.value = e));
            },
            t = (e) => {
              ((this.promiseState = ev.Rejected), (this.reason = e));
            },
            n;
          try {
            n = this.cacheHash && H_.has(this.cacheHash) ? H_.get(this.cacheHash) : this.resolver();
          } catch (e) {
            t(e);
            return;
          }
          if (!at(n)) {
            e(n);
            return;
          }
          let r = n.then(e, t);
          return ((this.preloadPromise = r), r);
        }
        read = () => {
          if (this.promiseState === ev.Fulfilled) return this.value;
          throw this.promiseState === ev.Rejected
            ? this.reason
            : Error(`Need to call preload() before read()`);
        };
        async readAsync() {
          return this.readMaybeAsync();
        }
        readMaybeAsync() {
          let e = this.preload();
          return e ? e.then(this.read) : this.read();
        }
        use() {
          let e = this.preload();
          if (e) throw e;
          return this.read();
        }
      }),
      (nv = 2 ** 32 - 1),
      (rv = nv - 1),
      (iv = typeof Uint8Array.fromBase64 == `function`),
      (av = typeof process == `object` && process.versions?.node !== void 0),
      (ov = iv ? Rn : av ? zn : Bn),
      (sv = Object.getOwnPropertyDescriptor(ArrayBuffer.prototype, `byteLength`).get),
      (cv =
        typeof SharedArrayBuffer > `u`
          ? void 0
          : Object.getOwnPropertyDescriptor(SharedArrayBuffer.prototype, `byteLength`).get),
      (lv = /* @__PURE__ */ Object.freeze({
        fromPrimitive: (e) => e,
        fromISOString: (e) => new Date(e),
        fromStringValue: (e, t) =>
          e === `URL`
            ? new URL(t)
            : e === `URLSearchParams`
              ? new URLSearchParams(t)
              : Temporal[e.slice(9)].from(t),
        fromArrayBuffer: (e) => e,
        fromRegExpInfo: (e, t) => new RegExp(e, t),
        fromViewInfo: (e, t, n, r) => {
          try {
            sv.call(t);
          } catch (e) {
            if (!cv) throw e;
            cv.call(t);
          }
          let i = globalThis[e];
          return n === void 0 ? new i(t) : new i(t, n, r);
        },
        box: (e) => Object(e),
        createArray: (e) => Array(e),
        createSparseArray: (e) => {
          let t = [];
          return ((t[rv] = void 0), delete t[rv], (t.length = e), t);
        },
        createObject: () => ({}),
        createNullPrototypeObject: () => Object.create(null),
        createSet: () => /* @__PURE__ */ new Set(),
        createMap: () => /* @__PURE__ */ new Map(),
        set: (e, t, n) => {
          e[t] = n;
        },
        addValue: (e, t) => {
          e.add(t);
        },
        addEntry: (e, t, n) => {
          e.set(t, n);
        },
      })),
      (uv = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u),
      (dv = { QueryCache: 0, CollectionUtilsCache: 1 }),
      (pv = class {
        payload = Jn();
        isEmpty = !0;
        set(e, t, n) {
          (this.payload[e].set(t, n), (this.isEmpty = !1));
        }
        has(e, t) {
          return this.payload[e].has(t);
        }
        get(e, t) {
          return this.payload[e].get(t);
        }
        getPayload() {
          return this.isEmpty ? void 0 : this.payload;
        }
        clear() {
          for (let e of Object.values(this.payload)) e.clear();
          this.isEmpty = !0;
        }
      }),
      (mv = Ot ? void 0 : new pv()),
      (hv = dv.CollectionUtilsCache),
      (gv = /* @__PURE__ */ new WeakMap()),
      (_v = /* @__PURE__ */ _(void 0)),
      (vv = class {
        collectionId;
        module;
        cacheMap = /* @__PURE__ */ new Map();
        constructor(e, t) {
          ((this.collectionId = t),
            (this.module = new tv(async () => {
              try {
                let t = await e();
                return (H(t, `Couldn't find CollectionUtils`), t);
              } catch (e) {
                console.error(st(`Failed to import collection module.`, e));
                return;
              }
            })));
        }
        callUtilsMethod(e, t, n) {
          let r = $n(n),
            i = er(e, this.collectionId, r, t);
          if (this.cacheMap.has(i)) {
            let e = this.cacheMap.get(i)?.readMaybeAsync();
            if (mv !== void 0) {
              if (at(e)) return e.then((e) => (mv.set(hv, i, e), e));
              mv.set(hv, i, e);
            }
            return e;
          }
          if (Zn(hv, i)) {
            let e = Qn(hv, i);
            return (this.cacheMap.set(i, new tv(() => e)), e);
          }
          let a = this.module.readMaybeAsync(),
            o = at(a),
            s;
          try {
            s = o ? a.then((r) => r?.[e]?.(t, n)) : a?.[e]?.(t, n);
          } catch (e) {
            (console.error(st(`Failed to call CollectionUtils method.`, e)), (s = void 0));
          }
          if (s === void 0) {
            (mv !== void 0 && mv.set(hv, i, s), this.cacheMap.set(i, s));
            return;
          }
          let c = new tv(async () => {
            try {
              let e = at(s) ? await s : s;
              return (mv !== void 0 && mv.set(hv, i, e), e);
            } catch (e) {
              console.error(st(`Failed to call CollectionUtils method.`, e));
              return;
            }
          });
          return (this.cacheMap.set(i, c), c.readMaybeAsync());
        }
        getSlugByRecordId(e, t) {
          return this.callUtilsMethod(`getSlugByRecordId`, e, t);
        }
        getRecordIdBySlug(e, t) {
          return this.callUtilsMethod(`getRecordIdBySlug`, e, t);
        }
        getContentLocaleIdByRecordId(e, t) {
          return this.callUtilsMethod(`getContentLocaleIdByRecordId`, e, t);
        }
      }),
      (yv = /* @__PURE__ */ (() => {
        let e = _(void 0);
        return ((e.displayName = `ServerDatabaseClientContext`), e);
      })()),
      (bv = `__framer_force_showing_editorbar_since`),
      (xv = /Mac/u),
      (Sv = /iPhone|iPod|iPad/iu),
      (Cv = /MacIntel/iu),
      (wv = /Edg\//u),
      (Tv = /Chrome/u),
      (Ev = /Google Inc/u),
      (Dv = /Safari/u),
      (Ov = /Apple Computer/u),
      (kv = /Firefox\/\d+\.\d+$/u),
      (Av = /Version\/([\d.]+)/u),
      (jv = /FramerX/u),
      (Mv = 1e3 / 60),
      (Nv = 40),
      (Pv = 500),
      (Fv = { background: 0, "user-visible": 1, "user-blocking": 2 }),
      (Iv = /* @__PURE__ */ Promise.resolve()),
      (Lv = 100),
      (Rv = (e) => {
        Ue.read(e, !1, !0);
      }),
      (zv = /* @__PURE__ */ Er(Rv)),
      (Bv = `framer_variant`),
      (Vv = /* @__PURE__ */ RegExp(`:([a-z]\\w*)`, `gi`)),
      (Hv = async () => {}),
      (Uv = { contentLocale: null, activeLocale: null, locales: [], setLocale: Hv }),
      (Wv = /* @__PURE__ */ (() => {
        let e = f.createContext(Uv);
        return ((e.displayName = `LocaleInfoContext`), e);
      })()),
      (Gv = /* @__PURE__ */ (() => {
        let e = f.createContext(`ltr`);
        return ((e.displayName = `LayoutDirectionContext`), e);
      })()),
      (Kv = !kt),
      (qv = !1),
      (Jv = /* @__PURE__ */ f.createContext({ global: void 0, routes: {} })),
      (Yv = 10),
      (Xv = 1e4),
      (Zv = (e) => `--view-transition-${e}`),
      (Qv = {
        makeKeyframe: (e, t, n) => {
          let r = 0;
          return (
            ((n === `exit` && e.angularDirection === `clockwise` && t === `start`) ||
              (n === `exit` && e.angularDirection === `counter-clockwise` && t === `end`) ||
              (n === `enter` && e.angularDirection === `counter-clockwise` && t === `start`) ||
              (n === `enter` && e.angularDirection === `clockwise` && t === `end`)) &&
              (r = (e.sweepAngle / 360) * 100),
            `${Zv(`conic-offset`)}: ${r}%;`
          );
        },
        makeStyles: (e, t) => {
          let n = `var(${Zv(`conic-offset`)})`,
            r =
              (t === `exit` && e.angularDirection === `clockwise`) ||
              (t === `enter` && e.angularDirection === `counter-clockwise`),
            i = r ? `transparent` : `black`,
            a = r ? `black` : `transparent`,
            o = `conic-gradient(from `;
          return (
            (o += `${e.angle}deg at ${e.x} ${e.y}, `),
            (o += `${i} 0%, ${i} ${n}, `),
            (o += `${a} ${n}, ${a} 100%)`),
            `mask-image: ${o}; -webkit-mask-image: ${o};`
          );
        },
        makePropertyRules: () => `
        @property ${Zv(`conic-offset`)} {
            syntax: '<percentage>';
            initial-value: 0%;
            inherits: false;
        }
    `,
      }),
      ($v = {
        circle: {
          makeKeyframe: (e, t) => `${Zv(`circle-progress`)}: ${t === `start` ? 0 : 1};`,
          makeStyles: (e) => {
            let t = `calc(100% * ${`var(${Zv(`circle-progress`)})`})`,
              n = `radial-gradient(circle ${Yr(e)}px at ${e.x} ${e.y}, black ${t}, transparent ${t})`;
            return `mask-image: ${n}; -webkit-mask-image: ${n};`;
          },
          makePropertyRules: () => `
        @property ${Zv(`circle-progress`)} {
            syntax: '<number>';
            initial-value: 0;
            inherits: false;
        }
    `,
        },
        conic: Qv,
        inset: {
          makeKeyframe: (e, t) =>
            t === `start`
              ? `clip-path: inset(${e.y} ${Jr(e.x)} ${Jr(e.y)} ${e.x} round ${e.round}px);`
              : `clip-path: inset(0 round 0);`,
        },
        blinds: {
          makeKeyframe: (e, t, n) => {
            let [, r] = Kr(e.width),
              i = `0${r}`;
            return (
              ((t === `start` && n === `exit`) || (t === `end` && n === `enter`)) && (i = e.width),
              `${Zv(`blinds-width`)}: ${i};`
            );
          },
          makeStyles: (e, t) => {
            let n = `var(${Zv(`blinds-width`)})`,
              r = t === `exit` ? `transparent` : `black`,
              i = t === `exit` ? `black` : `transparent`,
              a = `repeating-linear-gradient(`;
            return (
              (a += e.angle + 90 + `deg, `),
              (a += `${r} 0px, ${r} ${n}, `),
              (a += `${i} ${n}, ${i} ${e.width})`),
              `mask-image: ${a}; -webkit-mask-image: ${a};`
            );
          },
          makePropertyRules: () => `
            @property ${Zv(`blinds-width`)} {
                syntax: '<length-percentage>';
                initial-value: 0px;
                inherits: false;
            }
        `,
        },
        wipe: {
          makeKeyframe: (e, t, n) => {
            let r = +((t === `start` && n === `exit`) || (t === `end` && n === `enter`));
            return `${Zv(`wipe-offset`)}: ${r};`;
          },
          makeStyles: (e, t) => {
            let n = `var(${Zv(`wipe-offset`)})`,
              r = t === `exit` ? `transparent` : `black`,
              i = t === `exit` ? `black` : `transparent`,
              a = `linear-gradient(`;
            return (
              (a += e.angle + 90 + `deg, `),
              (a += `${r} calc(calc(0% - ${e.width}) + calc(calc(100% + ${e.width}) * ${n})), `),
              (a += `${i} calc(calc(100% + ${e.width}) * ${n}))`),
              `mask-image: ${a}; -webkit-mask-image: ${a};`
            );
          },
          makePropertyRules: () => `
            @property ${Zv(`wipe-offset`)} {
                syntax: '<number>';
                initial-value: 0;
                inherits: false;
            }
        `,
        },
      }),
      (ey = {
        opacity: 1,
        x: `0px`,
        y: `0px`,
        scale: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        mask: void 0,
      }),
      (ty = `view-transition-styles`),
      (ny = {
        x: `0px`,
        y: `0px`,
        scale: 1,
        opacity: 1,
        rotate3d: !1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        mask: void 0,
        transition: {
          type: `tween`,
          delay: 0,
          duration: 0.2,
          ease: [0.27, 0, 0.51, 1],
          stiffness: 400,
          damping: 30,
          mass: 1,
        },
      }),
      (ry = () => {}),
      (iy = () => {
        ct(document.title, `high`);
      }),
      (oy =
        Ot &&
        typeof P.navigation?.back == `function` &&
        !(
          /* @__PURE__ */ (() => {
            if (d === void 0) return !1;
            let e = d.userAgent,
              t = e.indexOf(`Chrome/`),
              n = +e.slice(t + 7, e.indexOf(`.`, t));
            return n > 101 && n < 128;
          })()
        ) &&
        !pr()),
      (sy = /[\s?#[\]@!$&'*+,;:="<>%{}|\\^`/]+/gu),
      (cy = /* @__PURE__ */ f.createContext(null)),
      (ly = /* @__PURE__ */ (() => {
        let e = _(`preview`);
        return ((e.displayName = `RenderTargetEnvironmentContext`), e);
      })()),
      (uy = typeof document < `u` ? n : h),
      (dy = /* @__PURE__ */ new Set()),
      (fy = /* @__PURE__ */ (() => {
        let e = _({ urlSearchParams: new URLSearchParams(), replaceSearchParams: async () => {} });
        return ((e.displayName = `URLSearchParamsContext`), e);
      })()),
      (py = 46),
      (my = 47),
      (hy = (e, t) => e.charCodeAt(t)),
      (gy = (e, t) => e.lastIndexOf(t)),
      (_y = (e, t, n) => e.slice(t, n)),
      (vy = `/`),
      (yy = (e) => e === my),
      (by = /* @__PURE__ */ new Set([`/404.html`, `/404`, `/404/`])),
      (xy = `__f_replay`),
      (Sy = `__f_replay_ignore`),
      (Cy = `data-framer-form-hydrated`),
      (wy = `data-framer-form-pending-submit`),
      (Ty = () => Ot),
      (Ey =
        /* @__PURE__ */ `mousedown.mouseup.touchcancel.touchend.touchstart.auxclick.dblclick.pointercancel.pointerdown.pointerup.dragend.dragstart.drop.compositionend.compositionstart.keydown.keypress.keyup.input.textInput.copy.cut.paste.click.change.contextmenu.reset`.split(
          `.`
        )),
      (Dy = (e) => {
        e.target?.closest?.(`#main`) &&
          (ea(e) ||
            (e.stopPropagation(), performance.mark(`framer-react-event-handling-prevented`)));
      }),
      (Oy = !1),
      (ky = class {
        markRenderStart = aa(() => {
          performance.mark(`framer-hydration-start`);
        });
        markRenderEnd = aa(() => {
          (performance.mark(`framer-hydration-render-end`),
            oa(`framer-hydration-render`, `framer-hydration-start`, `framer-hydration-render-end`));
        });
        markUseInsertionEffectsStart = aa(() => {
          performance.mark(`framer-hydration-insertion-effects-start`);
        });
        markUseInsertionEffectRouterStart = aa(() => {
          performance.mark(`framer-hydration-router-insertion-effect`);
        });
        markUseInsertionEffectsEnd = aa(() => {
          (performance.mark(`framer-hydration-insertion-effects-end`),
            oa(
              `framer-hydration-insertion-effects`,
              `framer-hydration-insertion-effects-start`,
              `framer-hydration-insertion-effects-end`
            ));
        });
        markUseLayoutEffectsStart = aa(() => {
          performance.mark(`framer-hydration-layout-effects-start`);
        });
        markRouterUseLayoutEffectStart = aa(() => {
          performance.mark(`framer-hydration-router-layout-effect`);
        });
        markUseLayoutEffectsEnd = aa(() => {
          (performance.mark(`framer-hydration-layout-effects-end`),
            oa(
              `framer-hydration-layout-effects`,
              `framer-hydration-layout-effects-start`,
              `framer-hydration-layout-effects-end`
            ));
        });
        markUseEffectsStart = aa(() => {
          performance.mark(`framer-hydration-effects-start`);
        });
        markUseEffectsRouterStart = aa(() => {
          performance.mark(`framer-hydration-router-effect`);
        });
        markUseEffectsAreSynchronous = aa(() => {
          performance.mark(`framer-hydration-effects-sync`);
        });
        markUseEffectsEnd = aa(() => {
          (performance.mark(`framer-hydration-effects-end`),
            oa(
              `framer-hydration-effects`,
              performance.getEntriesByName(`framer-hydration-first-paint`)[0]?.name ??
                performance.getEntriesByName(`framer-hydration-effects-start`)[0]?.name,
              `framer-hydration-effects-end`
            ));
        });
        markRafStart = aa(() => {
          ((this.browserRendering.hasStarted = !0),
            performance.mark(`framer-hydration-browser-render-start`));
        });
        markRafEnd = aa(() => {
          (performance.mark(`framer-hydration-browser-raf-end`),
            oa(
              `framer-hydration-raf`,
              `framer-hydration-browser-render-start`,
              `framer-hydration-browser-raf-end`
            ));
        });
        markLayoutStylePaintEnd = aa(() => {
          (performance.mark(`framer-hydration-first-paint`),
            oa(
              `framer-hydration-time-to-first-paint`,
              `framer-hydration-start`,
              `framer-hydration-first-paint`
            ),
            oa(
              `framer-hydration-browser-render`,
              `framer-hydration-browser-raf-end`,
              `framer-hydration-first-paint`
            ));
        });
        measureMutationEffects = aa(() => {
          oa(
            `framer-hydration-commit`,
            `framer-hydration-layout-effects-end`,
            `framer-hydration-effects-start`
          );
        });
        measureUnattributedHydrationOverhead = aa(() => {
          oa(
            `framer-hydration-uho`,
            performance.getEntriesByName(`framer-hydration-effects-end`)[0]?.name ??
              performance.getEntriesByName(`framer-hydration-layout-effects-end`)[0]?.name,
            `framer-hydration-browser-render-start`
          );
        });
        render = { markStart: () => this.markRenderStart(), markEnd: () => this.markRenderEnd() };
        mutationEffects = { measure: () => this.measureMutationEffects() };
        useInsertionEffects = {
          markStart: () => this.markUseInsertionEffectsStart(),
          markRouterStart: () => this.markUseInsertionEffectRouterStart(),
          markEnd: () => this.markUseInsertionEffectsEnd(),
        };
        useLayoutEffects = {
          markStart: () => this.markUseLayoutEffectsStart(),
          markRouterStart: () => this.markRouterUseLayoutEffectStart(),
          markEnd: () => this.markUseLayoutEffectsEnd(),
        };
        useEffects = {
          markStart: () => this.markUseEffectsStart(),
          markRouterStart: () => this.markUseEffectsRouterStart(),
          markEnd: () => this.markUseEffectsEnd(),
          markAreSynchronous: () => this.markUseEffectsAreSynchronous(),
        };
        browserRendering = {
          hasStarted: !1,
          requestAnimationFrame: {
            markStart: () => this.markRafStart(),
            markEnd: () => this.markRafEnd(),
          },
          layoutStylePaint: { markEnd: () => this.markLayoutStylePaintEnd() },
        };
        unattributedHydrationOverhead = {
          measure: () => this.measureUnattributedHydrationOverhead(),
        };
      }),
      (jy = !1),
      (My = { Start: da, End: fa }),
      (Ny = class extends Error {}),
      (Py = class extends D {
        constructor(e) {
          (super(e), (this.state = { error: void 0, routerRenderKey: e.routerRenderKey }));
        }
        static getDerivedStateFromError(e) {
          return { error: e };
        }
        static getDerivedStateFromProps(e, t) {
          if (e.routerRenderKey !== t.routerRenderKey) {
            let n = { routerRenderKey: e.routerRenderKey };
            return (t.error && (n.error = void 0), n);
          }
          return null;
        }
        render() {
          if (this.state.error === void 0) return this.props.children;
          if (!(this.state.error instanceof Ny)) throw this.state.error;
          let { notFoundPage: e, defaultPageStyle: t } = this.props;
          if (!e) throw this.state.error;
          return pa(e, t);
        }
      }),
      (Fy = /* @__PURE__ */ Object.freeze([])),
      (Ly = /* @__PURE__ */ new Set()),
      (Ry = class {
        observers = /* @__PURE__ */ new Set();
        transactions = {};
        add(e) {
          this.observers.add(e);
          let t = !1;
          return () => {
            t || ((t = !0), this.remove(e));
          };
        }
        remove(e) {
          this.observers.delete(e);
        }
        notify(e, t) {
          if (t) {
            let n = this.transactions[t] || e;
            ((n.value = e.value), (this.transactions[t] = n));
          } else this.callObservers(e);
        }
        finishTransaction(e) {
          let t = this.transactions[e];
          return (delete this.transactions[e], this.callObservers(t, e));
        }
        callObservers(e, t) {
          let n = [];
          return (
            new Set(this.observers).forEach((r) => {
              typeof r == `function` ? r(e, t) : (r.update(e, t), n.push(r.finish));
            }),
            n
          );
        }
      }),
      (zy = /* @__PURE__ */ (() => {
        function e(e) {
          return (
            Fa(
              `Animatable()`,
              `2.0.0`,
              `the new animation API (https://www.framer.com/api/animation/)`
            ),
            Ia(e) ? e : new Hy(e)
          );
        }
        return (
          (e.transaction = (e) => {
            let t = Math.random(),
              n = /* @__PURE__ */ new Set();
            e((e, r) => {
              (e.set(r, t), n.add(e));
            }, t);
            let r = [];
            (n.forEach((e) => {
              r.push(...e.finishTransaction(t));
            }),
              r.forEach((e) => {
                e(t);
              }));
          }),
          (e.getNumber = (t, n = 0) => e.get(t, n)),
          (e.get = (e, t) => (e == null ? t : Ia(e) ? e.get() : e)),
          (e.objectToValues = (e) => {
            if (!e) return e;
            let t = {};
            for (let n in e) {
              let r = e[n];
              t[n] = Ia(r) ? r.get() : r;
            }
            return t;
          }),
          e
        );
      })()),
      (By = `onUpdate`),
      (Vy = `finishTransaction`),
      (Hy = class {
        value;
        observers = new Ry();
        constructor(e) {
          this.value = e;
        }
        static interpolationFor(e, t) {
          if (Ia(e)) return La(e, t);
        }
        get() {
          return this.value;
        }
        set(e, t) {
          let n = this.value;
          (Ia(e) && (e = e.get()), (this.value = e));
          let r = { value: e, oldValue: n };
          this.observers.notify(r, t);
        }
        finishTransaction(e) {
          return this.observers.finishTransaction(e);
        }
        onUpdate(e) {
          return this.observers.add(e);
        }
      }),
      (function (e) {
        ((e.isQuadrilateralPoints = (e) => e?.length === 4),
          (e.add = (...e) => e.reduce((e, t) => ({ x: e.x + t.x, y: e.y + t.y }), { x: 0, y: 0 })),
          (e.subtract = (e, t) => ({ x: e.x - t.x, y: e.y - t.y })),
          (e.multiply = (e, t) => ({ x: e.x * t, y: e.y * t })),
          (e.divide = (e, t) => ({ x: e.x / t, y: e.y / t })),
          (e.absolute = (e) => ({ x: Math.abs(e.x), y: Math.abs(e.y) })),
          (e.reverse = (e) => ({ x: e.x * -1, y: e.y * -1 })),
          (e.pixelAligned = (e, t = { x: 0, y: 0 }) => ({ x: za(e.x, t.x), y: za(e.y, t.y) })),
          (e.distance = (e, t) => {
            let n = Math.abs(e.x - t.x),
              r = Math.abs(e.y - t.y);
            return Math.sqrt(n * n + r * r);
          }),
          (e.angle = (e, t) => (Math.atan2(t.y - e.y, t.x - e.x) * 180) / Math.PI - 90),
          (e.angleFromX = (e, t) => (Math.atan2(t.y - e.y, t.x - e.x) * 180) / Math.PI),
          (e.isEqual = (e, t) => e.x === t.x && e.y === t.y),
          (e.rotationNormalizer = () => {
            let e;
            return (t) => {
              typeof e != `number` && (e = t);
              let n = e - t,
                r = Math.abs(n) + 180,
                i = Math.floor(r / 360);
              return (n < 180 && (t -= i * 360), n > 180 && (t += i * 360), (e = t), t);
            };
          }));
        function t(e, t) {
          return { x: (e.x + t.x) / 2, y: (e.y + t.y) / 2 };
        }
        e.center = t;
        function n(e) {
          let t = 0,
            n = 0;
          return (
            e.forEach((e) => {
              ((t += e.x), (n += e.y));
            }),
            { x: t / e.length, y: n / e.length }
          );
        }
        e.centroid = n;
        function r(e) {
          let t = Va.centroid(e),
            n = /* @__PURE__ */ new Map();
          for (let r = 0; r < e.length; r++) {
            let i = e[r];
            i && n.set(i, Math.atan2(i.y - t.y, i.x - t.x));
          }
          return e.sort((e, t) => (n.get(e) ?? 0) - (n.get(t) ?? 0));
        }
        e.sortClockwise = r;
      })((Va ||= {})),
      (Uy = {
        aliceblue: `f0f8ff`,
        antiquewhite: `faebd7`,
        aqua: `0ff`,
        aquamarine: `7fffd4`,
        azure: `f0ffff`,
        beige: `f5f5dc`,
        bisque: `ffe4c4`,
        black: `000`,
        blanchedalmond: `ffebcd`,
        blue: `00f`,
        blueviolet: `8a2be2`,
        brown: `a52a2a`,
        burlywood: `deb887`,
        burntsienna: `ea7e5d`,
        cadetblue: `5f9ea0`,
        chartreuse: `7fff00`,
        chocolate: `d2691e`,
        coral: `ff7f50`,
        cornflowerblue: `6495ed`,
        cornsilk: `fff8dc`,
        crimson: `dc143c`,
        cyan: `0ff`,
        darkblue: `00008b`,
        darkcyan: `008b8b`,
        darkgoldenrod: `b8860b`,
        darkgray: `a9a9a9`,
        darkgreen: `006400`,
        darkgrey: `a9a9a9`,
        darkkhaki: `bdb76b`,
        darkmagenta: `8b008b`,
        darkolivegreen: `556b2f`,
        darkorange: `ff8c00`,
        darkorchid: `9932cc`,
        darkred: `8b0000`,
        darksalmon: `e9967a`,
        darkseagreen: `8fbc8f`,
        darkslateblue: `483d8b`,
        darkslategray: `2f4f4f`,
        darkslategrey: `2f4f4f`,
        darkturquoise: `00ced1`,
        darkviolet: `9400d3`,
        deeppink: `ff1493`,
        deepskyblue: `00bfff`,
        dimgray: `696969`,
        dimgrey: `696969`,
        dodgerblue: `1e90ff`,
        firebrick: `b22222`,
        floralwhite: `fffaf0`,
        forestgreen: `228b22`,
        fuchsia: `f0f`,
        gainsboro: `dcdcdc`,
        ghostwhite: `f8f8ff`,
        gold: `ffd700`,
        goldenrod: `daa520`,
        gray: `808080`,
        green: `008000`,
        greenyellow: `adff2f`,
        grey: `808080`,
        honeydew: `f0fff0`,
        hotpink: `ff69b4`,
        indianred: `cd5c5c`,
        indigo: `4b0082`,
        ivory: `fffff0`,
        khaki: `f0e68c`,
        lavender: `e6e6fa`,
        lavenderblush: `fff0f5`,
        lawngreen: `7cfc00`,
        lemonchiffon: `fffacd`,
        lightblue: `add8e6`,
        lightcoral: `f08080`,
        lightcyan: `e0ffff`,
        lightgoldenrodyellow: `fafad2`,
        lightgray: `d3d3d3`,
        lightgreen: `90ee90`,
        lightgrey: `d3d3d3`,
        lightpink: `ffb6c1`,
        lightsalmon: `ffa07a`,
        lightseagreen: `20b2aa`,
        lightskyblue: `87cefa`,
        lightslategray: `789`,
        lightslategrey: `789`,
        lightsteelblue: `b0c4de`,
        lightyellow: `ffffe0`,
        lime: `0f0`,
        limegreen: `32cd32`,
        linen: `faf0e6`,
        magenta: `f0f`,
        maroon: `800000`,
        mediumaquamarine: `66cdaa`,
        mediumblue: `0000cd`,
        mediumorchid: `ba55d3`,
        mediumpurple: `9370db`,
        mediumseagreen: `3cb371`,
        mediumslateblue: `7b68ee`,
        mediumspringgreen: `00fa9a`,
        mediumturquoise: `48d1cc`,
        mediumvioletred: `c71585`,
        midnightblue: `191970`,
        mintcream: `f5fffa`,
        mistyrose: `ffe4e1`,
        moccasin: `ffe4b5`,
        navajowhite: `ffdead`,
        navy: `000080`,
        oldlace: `fdf5e6`,
        olive: `808000`,
        olivedrab: `6b8e23`,
        orange: `ffa500`,
        orangered: `ff4500`,
        orchid: `da70d6`,
        palegoldenrod: `eee8aa`,
        palegreen: `98fb98`,
        paleturquoise: `afeeee`,
        palevioletred: `db7093`,
        papayawhip: `ffefd5`,
        peachpuff: `ffdab9`,
        peru: `cd853f`,
        pink: `ffc0cb`,
        plum: `dda0dd`,
        powderblue: `b0e0e6`,
        purple: `800080`,
        rebeccapurple: `663399`,
        red: `f00`,
        rosybrown: `bc8f8f`,
        royalblue: `4169e1`,
        saddlebrown: `8b4513`,
        salmon: `fa8072`,
        sandybrown: `f4a460`,
        seagreen: `2e8b57`,
        seashell: `fff5ee`,
        sienna: `a0522d`,
        silver: `c0c0c0`,
        skyblue: `87ceeb`,
        slateblue: `6a5acd`,
        slategray: `708090`,
        slategrey: `708090`,
        snow: `fffafa`,
        springgreen: `00ff7f`,
        steelblue: `4682b4`,
        tan: `d2b48c`,
        teal: `008080`,
        thistle: `d8bfd8`,
        tomato: `ff6347`,
        turquoise: `40e0d0`,
        violet: `ee82ee`,
        wheat: `f5deb3`,
        white: `fff`,
        whitesmoke: `f5f5f5`,
        yellow: `ff0`,
        yellowgreen: `9acd32`,
      }),
      (Wy = class e {
        constructor() {
          ((this.hex = `#000000`),
            (this.rgb_r = 0),
            (this.rgb_g = 0),
            (this.rgb_b = 0),
            (this.xyz_x = 0),
            (this.xyz_y = 0),
            (this.xyz_z = 0),
            (this.luv_l = 0),
            (this.luv_u = 0),
            (this.luv_v = 0),
            (this.lch_l = 0),
            (this.lch_c = 0),
            (this.lch_h = 0),
            (this.hsluv_h = 0),
            (this.hsluv_s = 0),
            (this.hsluv_l = 0),
            (this.hpluv_h = 0),
            (this.hpluv_p = 0),
            (this.hpluv_l = 0),
            (this.r0s = 0),
            (this.r0i = 0),
            (this.r1s = 0),
            (this.r1i = 0),
            (this.g0s = 0),
            (this.g0i = 0),
            (this.g1s = 0),
            (this.g1i = 0),
            (this.b0s = 0),
            (this.b0i = 0),
            (this.b1s = 0),
            (this.b1i = 0));
        }
        static fromLinear(e) {
          return e <= 0.0031308 ? 12.92 * e : 1.055 * e ** (1 / 2.4) - 0.055;
        }
        static toLinear(e) {
          return e > 0.04045 ? ((e + 0.055) / 1.055) ** 2.4 : e / 12.92;
        }
        static yToL(t) {
          return t <= e.epsilon ? (t / e.refY) * e.kappa : 116 * (t / e.refY) ** (1 / 3) - 16;
        }
        static lToY(t) {
          return t <= 8 ? (e.refY * t) / e.kappa : e.refY * ((t + 16) / 116) ** 3;
        }
        static rgbChannelToHex(t) {
          let n = Math.round(t * 255),
            r = n % 16,
            i = ((n - r) / 16) | 0;
          return e.hexChars.charAt(i) + e.hexChars.charAt(r);
        }
        static hexToRgbChannel(t, n) {
          let r = e.hexChars.indexOf(t.charAt(n)),
            i = e.hexChars.indexOf(t.charAt(n + 1));
          return (r * 16 + i) / 255;
        }
        static distanceFromOriginAngle(e, t, n) {
          let r = t / (Math.sin(n) - e * Math.cos(n));
          return r < 0 ? 1 / 0 : r;
        }
        static distanceFromOrigin(e, t) {
          return Math.abs(t) / Math.sqrt(e ** 2 + 1);
        }
        static min6(e, t, n, r, i, a) {
          return Math.min(e, Math.min(t, Math.min(n, Math.min(r, Math.min(i, a)))));
        }
        rgbToHex() {
          ((this.hex = `#`),
            (this.hex += e.rgbChannelToHex(this.rgb_r)),
            (this.hex += e.rgbChannelToHex(this.rgb_g)),
            (this.hex += e.rgbChannelToHex(this.rgb_b)));
        }
        hexToRgb() {
          ((this.hex = this.hex.toLowerCase()),
            (this.rgb_r = e.hexToRgbChannel(this.hex, 1)),
            (this.rgb_g = e.hexToRgbChannel(this.hex, 3)),
            (this.rgb_b = e.hexToRgbChannel(this.hex, 5)));
        }
        xyzToRgb() {
          ((this.rgb_r = e.fromLinear(
            e.m_r0 * this.xyz_x + e.m_r1 * this.xyz_y + e.m_r2 * this.xyz_z
          )),
            (this.rgb_g = e.fromLinear(
              e.m_g0 * this.xyz_x + e.m_g1 * this.xyz_y + e.m_g2 * this.xyz_z
            )),
            (this.rgb_b = e.fromLinear(
              e.m_b0 * this.xyz_x + e.m_b1 * this.xyz_y + e.m_b2 * this.xyz_z
            )));
        }
        rgbToXyz() {
          let t = e.toLinear(this.rgb_r),
            n = e.toLinear(this.rgb_g),
            r = e.toLinear(this.rgb_b);
          ((this.xyz_x = 0.41239079926595 * t + 0.35758433938387 * n + 0.18048078840183 * r),
            (this.xyz_y = 0.21263900587151 * t + 0.71516867876775 * n + 0.072192315360733 * r),
            (this.xyz_z = 0.019330818715591 * t + 0.11919477979462 * n + 0.95053215224966 * r));
        }
        xyzToLuv() {
          let t = this.xyz_x + 15 * this.xyz_y + 3 * this.xyz_z,
            n = 4 * this.xyz_x,
            r = 9 * this.xyz_y;
          (t === 0 ? ((n = NaN), (r = NaN)) : ((n /= t), (r /= t)),
            (this.luv_l = e.yToL(this.xyz_y)),
            this.luv_l === 0
              ? ((this.luv_u = 0), (this.luv_v = 0))
              : ((this.luv_u = 13 * this.luv_l * (n - e.refU)),
                (this.luv_v = 13 * this.luv_l * (r - e.refV))));
        }
        luvToXyz() {
          if (this.luv_l === 0) {
            ((this.xyz_x = 0), (this.xyz_y = 0), (this.xyz_z = 0));
            return;
          }
          let t = this.luv_u / (13 * this.luv_l) + e.refU,
            n = this.luv_v / (13 * this.luv_l) + e.refV;
          ((this.xyz_y = e.lToY(this.luv_l)),
            (this.xyz_x = 0 - (9 * this.xyz_y * t) / ((t - 4) * n - t * n)),
            (this.xyz_z = (9 * this.xyz_y - 15 * n * this.xyz_y - n * this.xyz_x) / (3 * n)));
        }
        luvToLch() {
          if (
            ((this.lch_l = this.luv_l),
            (this.lch_c = Math.sqrt(this.luv_u * this.luv_u + this.luv_v * this.luv_v)),
            this.lch_c < 1e-8)
          )
            this.lch_h = 0;
          else {
            let e = Math.atan2(this.luv_v, this.luv_u);
            ((this.lch_h = (e * 180) / Math.PI), this.lch_h < 0 && (this.lch_h = 360 + this.lch_h));
          }
        }
        lchToLuv() {
          let e = (this.lch_h / 180) * Math.PI;
          ((this.luv_l = this.lch_l),
            (this.luv_u = Math.cos(e) * this.lch_c),
            (this.luv_v = Math.sin(e) * this.lch_c));
        }
        calculateBoundingLines(t) {
          let n = (t + 16) ** 3 / 1560896,
            r = n > e.epsilon ? n : t / e.kappa,
            i = r * (284517 * e.m_r0 - 94839 * e.m_r2),
            a = r * (838422 * e.m_r2 + 769860 * e.m_r1 + 731718 * e.m_r0),
            o = r * (632260 * e.m_r2 - 126452 * e.m_r1),
            s = r * (284517 * e.m_g0 - 94839 * e.m_g2),
            c = r * (838422 * e.m_g2 + 769860 * e.m_g1 + 731718 * e.m_g0),
            l = r * (632260 * e.m_g2 - 126452 * e.m_g1),
            u = r * (284517 * e.m_b0 - 94839 * e.m_b2),
            d = r * (838422 * e.m_b2 + 769860 * e.m_b1 + 731718 * e.m_b0),
            f = r * (632260 * e.m_b2 - 126452 * e.m_b1);
          ((this.r0s = i / o),
            (this.r0i = (a * t) / o),
            (this.r1s = i / (o + 126452)),
            (this.r1i = ((a - 769860) * t) / (o + 126452)),
            (this.g0s = s / l),
            (this.g0i = (c * t) / l),
            (this.g1s = s / (l + 126452)),
            (this.g1i = ((c - 769860) * t) / (l + 126452)),
            (this.b0s = u / f),
            (this.b0i = (d * t) / f),
            (this.b1s = u / (f + 126452)),
            (this.b1i = ((d - 769860) * t) / (f + 126452)));
        }
        calcMaxChromaHpluv() {
          let t = e.distanceFromOrigin(this.r0s, this.r0i),
            n = e.distanceFromOrigin(this.r1s, this.r1i),
            r = e.distanceFromOrigin(this.g0s, this.g0i),
            i = e.distanceFromOrigin(this.g1s, this.g1i),
            a = e.distanceFromOrigin(this.b0s, this.b0i),
            o = e.distanceFromOrigin(this.b1s, this.b1i);
          return e.min6(t, n, r, i, a, o);
        }
        calcMaxChromaHsluv(t) {
          let n = (t / 360) * Math.PI * 2,
            r = e.distanceFromOriginAngle(this.r0s, this.r0i, n),
            i = e.distanceFromOriginAngle(this.r1s, this.r1i, n),
            a = e.distanceFromOriginAngle(this.g0s, this.g0i, n),
            o = e.distanceFromOriginAngle(this.g1s, this.g1i, n),
            s = e.distanceFromOriginAngle(this.b0s, this.b0i, n),
            c = e.distanceFromOriginAngle(this.b1s, this.b1i, n);
          return e.min6(r, i, a, o, s, c);
        }
        hsluvToLch() {
          if (this.hsluv_l > 99.9999999) ((this.lch_l = 100), (this.lch_c = 0));
          else if (this.hsluv_l < 1e-8) ((this.lch_l = 0), (this.lch_c = 0));
          else {
            ((this.lch_l = this.hsluv_l), this.calculateBoundingLines(this.hsluv_l));
            let e = this.calcMaxChromaHsluv(this.hsluv_h);
            this.lch_c = (e / 100) * this.hsluv_s;
          }
          this.lch_h = this.hsluv_h;
        }
        lchToHsluv() {
          if (this.lch_l > 99.9999999) ((this.hsluv_s = 0), (this.hsluv_l = 100));
          else if (this.lch_l < 1e-8) ((this.hsluv_s = 0), (this.hsluv_l = 0));
          else {
            this.calculateBoundingLines(this.lch_l);
            let e = this.calcMaxChromaHsluv(this.lch_h);
            ((this.hsluv_s = (this.lch_c / e) * 100), (this.hsluv_l = this.lch_l));
          }
          this.hsluv_h = this.lch_h;
        }
        hpluvToLch() {
          if (this.hpluv_l > 99.9999999) ((this.lch_l = 100), (this.lch_c = 0));
          else if (this.hpluv_l < 1e-8) ((this.lch_l = 0), (this.lch_c = 0));
          else {
            ((this.lch_l = this.hpluv_l), this.calculateBoundingLines(this.hpluv_l));
            let e = this.calcMaxChromaHpluv();
            this.lch_c = (e / 100) * this.hpluv_p;
          }
          this.lch_h = this.hpluv_h;
        }
        lchToHpluv() {
          if (this.lch_l > 99.9999999) ((this.hpluv_p = 0), (this.hpluv_l = 100));
          else if (this.lch_l < 1e-8) ((this.hpluv_p = 0), (this.hpluv_l = 0));
          else {
            this.calculateBoundingLines(this.lch_l);
            let e = this.calcMaxChromaHpluv();
            ((this.hpluv_p = (this.lch_c / e) * 100), (this.hpluv_l = this.lch_l));
          }
          this.hpluv_h = this.lch_h;
        }
        hsluvToRgb() {
          (this.hsluvToLch(), this.lchToLuv(), this.luvToXyz(), this.xyzToRgb());
        }
        hpluvToRgb() {
          (this.hpluvToLch(), this.lchToLuv(), this.luvToXyz(), this.xyzToRgb());
        }
        hsluvToHex() {
          (this.hsluvToRgb(), this.rgbToHex());
        }
        hpluvToHex() {
          (this.hpluvToRgb(), this.rgbToHex());
        }
        rgbToHsluv() {
          (this.rgbToXyz(), this.xyzToLuv(), this.luvToLch(), this.lchToHpluv(), this.lchToHsluv());
        }
        rgbToHpluv() {
          (this.rgbToXyz(), this.xyzToLuv(), this.luvToLch(), this.lchToHpluv(), this.lchToHpluv());
        }
        hexToHsluv() {
          (this.hexToRgb(), this.rgbToHsluv());
        }
        hexToHpluv() {
          (this.hexToRgb(), this.rgbToHpluv());
        }
      }),
      (Wy.hexChars = `0123456789abcdef`),
      (Wy.refY = 1),
      (Wy.refU = 0.19783000664283),
      (Wy.refV = 0.46831999493879),
      (Wy.kappa = 903.2962962),
      (Wy.epsilon = 0.0088564516),
      (Wy.m_r0 = 3.240969941904521),
      (Wy.m_r1 = -1.537383177570093),
      (Wy.m_r2 = -0.498610760293),
      (Wy.m_g0 = -0.96924363628087),
      (Wy.m_g1 = 1.87596750150772),
      (Wy.m_g2 = 0.041555057407175),
      (Wy.m_b0 = 0.055630079696993),
      (Wy.m_b1 = -0.20397695888897),
      (Wy.m_b2 = 1.056971514242878),
      (Gy = /* @__PURE__ */ new Wy()),
      (Ky = /* @__PURE__ */ (() => {
        let e = `(?:[-\\+]?\\d*\\.\\d+%?)|(?:[-\\+]?\\d+%?)`,
          t = `[\\s|\\(]+(` + e + `)[,|\\s]+(` + e + `)[,|\\s]+(` + e + `)\\s*\\)?`,
          n =
            `[\\s|\\(]+(` +
            e +
            `)[,|\\s]+(` +
            e +
            `)[,|\\s]+(` +
            e +
            `)[,|\\s]+(` +
            e +
            `)\\s*\\)?`;
        return {
          rgb: RegExp(`rgb` + t),
          rgba: RegExp(`rgba` + n),
          hsl: RegExp(`hsl` + t),
          hsla: RegExp(`hsla` + n),
          hsv: RegExp(`hsv` + t),
          hsva: RegExp(`hsva` + n),
          hex3: /^([\da-f])([\da-f])([\da-f])$/iu,
          hex6: /^([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu,
          hex4: /^#?([\da-f])([\da-f])([\da-f])([\da-f])$/iu,
          hex8: /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})([\da-f]{2})$/iu,
        };
      })()),
      (qy =
        /^color\(display-p3\s+(?<r>\d+\.\d+|\d+|\.\d+)\s+(?<g>\d+\.\d+|\d+|\.\d+)\s+(?<b>\d+\.\d+|\d+|\.\d+)(?:\s*\/\s*(?<a>\d+\.\d+|\d+|\.\d+))?\)$/u),
      (Jy = (e) => {
        let { r: t, g: n, b: r, a: i } = fo(e);
        return {
          x: 0.486570948648216 * t + 0.265667693169093 * n + 0.1982172852343625 * r,
          y: 0.2289745640697487 * t + 0.6917385218365062 * n + 0.079286914093745 * r,
          z: 0 * t + 0.0451133818589026 * n + 1.043944368900976 * r,
          a: i,
        };
      }),
      (Yy = ({ x: e = 0, y: t = 0, z: n = 0, a: r = 1 }) =>
        mo({
          r: e * 3.2409699419045226 - t * 1.537383177570094 - 0.4986107602930034 * n,
          g: e * -0.9692436362808796 + t * 1.8759675015077204 + 0.0415550574071756 * n,
          b: e * 0.0556300796969936 - t * 0.2039769588889765 + 1.0569715142428784 * n,
          a: r,
        })),
      (Xy = (e) => {
        let { r: t, g: n, b: r, a: i } = fo(e);
        return {
          x: 0.4123907992659593 * t + 0.357584339383878 * n + 0.1804807884018343 * r,
          y: 0.2126390058715102 * t + 0.715168678767756 * n + 0.0721923153607337 * r,
          z: 0.0193308187155918 * t + 0.119194779794626 * n + 0.9505321522496607 * r,
          a: i,
        };
      }),
      (Zy = ({ x: e = 0, y: t = 0, z: n = 0, a: r = 1 }) =>
        mo({
          r: e * 2.4934969119414263 - t * 0.9313836179191242 - 0.402710784450717 * n,
          g: e * -0.8294889695615749 + t * 1.7626640603183465 + 0.0236246858419436 * n,
          b: e * 0.0358458302437845 - t * 0.0761723892680418 + 0.9568845240076871 * n,
          a: r,
        })),
      (Qy = class e {
        format = `p3`;
        r;
        g;
        b;
        a;
        constructor(e) {
          ((this.r = e.r ?? 0), (this.g = e.g ?? 0), (this.b = e.b ?? 0), (this.a = e.a ?? 1));
        }
        hsv() {
          return ho(this);
        }
        rgb() {
          return yo(this);
        }
        hsl() {
          return Za(this.r, this.g, this.b);
        }
        toString(e = `p3`, t) {
          switch (e) {
            case `p3`: {
              let e = t?.r ?? this.r,
                n = t?.g ?? this.g,
                r = t?.b ?? this.b,
                i = t?.a ?? this.a;
              return i === 1
                ? `color(display-p3 ${e} ${n} ${r})`
                : `color(display-p3 ${e} ${n} ${r} / ${i})`;
            }
            case `srgb`: {
              let e = this.rgb(),
                n = Math.round(Math.max(0, Math.min(e.r, 1)) * 100) / 100,
                r = Math.round(Math.max(0, Math.min(e.g, 1)) * 100) / 100,
                i = Math.round(Math.max(0, Math.min(e.b, 1)) * 100) / 100,
                a = t?.r ?? n * 255,
                o = t?.g ?? r * 255,
                s = t?.b ?? i * 255,
                c = t?.a ?? e.a ?? 1;
              return c === 1 ? `rgb(${a}, ${o}, ${s})` : `rgba(${a}, ${o}, ${s}, ${c})`;
            }
          }
        }
        static isP3String(e) {
          return e.startsWith(`color(display-p3`);
        }
        static fromHSV(t, n = `p3`) {
          switch (n) {
            case `p3`:
              return new e(_o(t));
            case `srgb`:
              return new e(vo(_o(t)));
          }
        }
        static fromRGB(t) {
          return new e(
            vo({
              r: Math.round((t.r / 255) * 1e4) / 1e4,
              g: Math.round((t.g / 255) * 1e4) / 1e4,
              b: Math.round((t.b / 255) * 1e4) / 1e4,
              a: t.a ?? 1,
            })
          );
        }
        static fromRGBString(t) {
          let n = X(t);
          if (n) return e.fromRGB(n);
        }
        static fromString(t) {
          if (!e.isP3String(t)) return;
          let n = lo(t);
          if (n) return new e({ r: n.r, g: n.g, b: n.b, a: n.a });
        }
        static srgbFromValue(t) {
          if (!z(t)) return t;
          let n = e.fromString(t);
          return n ? n.toString(`srgb`) : t;
        }
        static multiplyAlpha(t, n) {
          return new e({ r: t.r, g: t.g, b: t.b, a: t.a * n });
        }
      }),
      ($y = /* @__PURE__ */ new Map()),
      (X = /* @__PURE__ */ (() => {
        function e(n, r, i, a) {
          if (typeof n == `string`) {
            let r = $y.get(n);
            return (
              r || ((r = t(n)), r === void 0 ? { ...e(`black`), isValid: !1 } : ($y.set(n, r), r))
            );
          }
          let o = t(n, r, i, a);
          return o === void 0 ? { ...e(`black`), isValid: !1 } : o;
        }
        function t(t, n, r, i) {
          if (t === ``) return;
          let a = xo(t, n, r, i);
          if (a) {
            let n = {
              r: a.r,
              g: a.g,
              b: a.b,
              a: a.a,
              h: a.h,
              s: a.s,
              l: a.l,
              initialValue: typeof t == `string` && a.format !== `hsv` ? t : void 0,
              roundA: Math.round(100 * a.a) / 100,
              format: a.format,
              mix: e.mix,
              toValue: () => e.toRgbString(n),
            };
            return n;
          }
        }
        let n = {
          isRGB(e) {
            return e === `rgb` || e === `rgba`;
          },
          isHSL(e) {
            return e === `hsl` || e === `hsla`;
          },
        };
        ((e.inspect = (e, t) =>
          e.format === `hsl`
            ? `<${e.constructor.name} h:${e.h} s:${e.s} l:${e.l} a:${e.a}>`
            : e.format === `hex` || e.format === `name`
              ? `<${e.constructor.name} "${t}">`
              : `<${e.constructor.name} r:${e.r} g:${e.g} b:${e.b} a:${e.a}>`),
          (e.isColor = (t) => (typeof t == `string` ? e.isColorString(t) : e.isColorObject(t))),
          (e.isColorString = (e) => typeof e == `string` && oo(e) !== !1),
          (e.isColorObject = (e) =>
            V(e) &&
            typeof e.r == `number` &&
            typeof e.g == `number` &&
            typeof e.b == `number` &&
            typeof e.h == `number` &&
            typeof e.s == `number` &&
            typeof e.l == `number` &&
            typeof e.a == `number` &&
            typeof e.roundA == `number` &&
            typeof e.format == `string`),
          (e.toString = (t) => e.toRgbString(t)),
          (e.toHex = (e, t = !1) => Xa(e.r, e.g, e.b, t)),
          (e.toHexString = (t, n = !1) => `#${e.toHex(t, n)}`),
          (e.isP3String = (e) => typeof e == `string` && Qy.isP3String(e)),
          (e.toRgbString = (e) =>
            e.a === 1
              ? `rgb(` + Math.round(e.r) + `, ` + Math.round(e.g) + `, ` + Math.round(e.b) + `)`
              : `rgba(` +
                Math.round(e.r) +
                `, ` +
                Math.round(e.g) +
                `, ` +
                Math.round(e.b) +
                `, ` +
                e.roundA +
                `)`),
          (e.toHusl = (e) => ({ ...Ka(e.r, e.g, e.b), a: e.roundA })),
          (e.toHslString = (t) => {
            let n = e.toHsl(t),
              r = Math.round(n.h),
              i = Math.round(n.s * 100),
              a = Math.round(n.l * 100);
            return t.a === 1
              ? `hsl(` + r + `, ` + i + `%, ` + a + `%)`
              : `hsla(` + r + `, ` + i + `%, ` + a + `%, ` + t.roundA + `)`;
          }),
          (e.toHsv = (e) => {
            let t = eo(e.r, e.g, e.b);
            return { h: t.h * 360, s: t.s, v: t.v, a: e.a };
          }),
          (e.toHsvString = (e) => {
            let t = eo(e.r, e.g, e.b),
              n = Math.round(t.h * 360),
              r = Math.round(t.s * 100),
              i = Math.round(t.v * 100);
            return e.a === 1
              ? `hsv(` + n + `, ` + r + `%, ` + i + `%)`
              : `hsva(` + n + `, ` + r + `%, ` + i + `%, ` + e.roundA + `)`;
          }),
          (e.toName = (e) => {
            if (e.a === 0) return `transparent`;
            if (e.a < 1) return !1;
            let t = Xa(e.r, e.g, e.b, !0);
            for (let e of Object.keys(Uy)) if (Uy[e] === t) return e;
            return !1;
          }),
          (e.toHsl = (e) => ({ h: Math.round(e.h), s: e.s, l: e.l, a: e.a })),
          (e.toRgb = (e) => ({
            r: Math.round(e.r),
            g: Math.round(e.g),
            b: Math.round(e.b),
            a: e.a,
          })),
          (e.brighten = (t, n = 10) => {
            let r = e.toRgb(t);
            return (
              (r.r = Math.max(0, Math.min(255, r.r - Math.round(255 * -(n / 100))))),
              (r.g = Math.max(0, Math.min(255, r.g - Math.round(255 * -(n / 100))))),
              (r.b = Math.max(0, Math.min(255, r.b - Math.round(255 * -(n / 100))))),
              e(r)
            );
          }),
          (e.lighten = (t, n = 10) => {
            let r = e.toHsl(t);
            return ((r.l += n / 100), (r.l = Math.min(1, Math.max(0, r.l))), e(r));
          }),
          (e.darken = (t, n = 10) => {
            let r = e.toHsl(t);
            return ((r.l -= n / 100), (r.l = Math.min(1, Math.max(0, r.l))), e(r));
          }),
          (e.saturate = (t, n = 10) => {
            let r = e.toHsl(t);
            return ((r.s += n / 100), (r.s = Math.min(1, Math.max(0, r.s))), e(r));
          }),
          (e.desaturate = (t, n = 10) => {
            let r = e.toHsl(t);
            return ((r.s -= n / 100), (r.s = Math.min(1, Math.max(0, r.s))), e(r));
          }),
          (e.grayscale = (t) => e.desaturate(t, 100)),
          (e.hueRotate = (t, n) => {
            let r = e.toHsl(t);
            return ((r.h += n), (r.h = r.h > 360 ? r.h - 360 : r.h), e(r));
          }),
          (e.alpha = (t, n = 1) => e({ r: t.r, g: t.g, b: t.b, a: n })),
          (e.transparent = (t) => e.alpha(t, 0)),
          (e.multiplyAlpha = (t, n = 1) => e({ r: t.r, g: t.g, b: t.b, a: t.a * n })),
          (e.alphaComposite = (t, n) => {
            if (t.a === 1) return t;
            if (n.a < 1)
              throw Error(
                "Bottom color must be fully opaque for alpha blending, you should check and determine your own strategy for resolving alpha bottom layers, ie. `Color.alphaComposite(bottom, Color('white'))`"
              );
            return t.a === 0
              ? n
              : e({
                  r: Math.round(t.r * t.a + n.r * (1 - t.a)),
                  g: Math.round(t.g * t.a + n.g * (1 - t.a)),
                  b: Math.round(t.b * t.a + n.b * (1 - t.a)),
                  a: 1,
                });
          }),
          (e.interpolate = (t, n, r = `rgb`) => {
            if (!e.isColorObject(t) || !e.isColorObject(n))
              throw TypeError(`Both arguments for Color.interpolate must be Color objects`);
            return (i) => e.mixAsColor(t, n, i, !1, r);
          }),
          (e.mix = (t, n, { model: r = `rgb` } = {}) => {
            let i = typeof t == `string` ? e(t) : t,
              a = e.interpolate(i, n, r);
            return (t) => e.toRgbString(a(t));
          }),
          (e.mixAsColor = (t, r, i = 0.5, a = !1, o = `rgb`) => {
            let s = null;
            if (n.isRGB(o))
              s = e({
                r: Ha(i, [0, 1], [t.r, r.r], a),
                g: Ha(i, [0, 1], [t.g, r.g], a),
                b: Ha(i, [0, 1], [t.b, r.b], a),
                a: Ha(i, [0, 1], [t.a, r.a], a),
              });
            else {
              let c, l;
              (n.isHSL(o)
                ? ((c = e.toHsl(t)), (l = e.toHsl(r)))
                : ((c = e.toHusl(t)), (l = e.toHusl(r))),
                c.s === 0 ? (c.h = l.h) : l.s === 0 && (l.h = c.h));
              let u = c.h,
                d = l.h,
                f = d - u;
              f > 180 ? (f = d - 360 - u) : f < -180 && (f = d + 360 - u);
              let p = {
                h: Ha(i, [0, 1], [u, u + f], a),
                s: Ha(i, [0, 1], [c.s, l.s], a),
                l: Ha(i, [0, 1], [c.l, l.l], a),
                a: Ha(i, [0, 1], [t.a, r.a], a),
              };
              s = n.isHSL(o) ? e(p) : e(qa(p.h, p.s, p.l, p.a));
            }
            return s;
          }),
          (e.random = (t = 1) => {
            function n() {
              return Math.floor(Math.random() * 255);
            }
            return e(`rgba(` + n() + `, ` + n() + `, ` + n() + `, ` + t + `)`);
          }),
          (e.grey = (t = 0.5, n = 1) => (
            (t = Math.floor(t * 255)),
            e(`rgba(` + t + `, ` + t + `, ` + t + `, ` + n + `)`)
          )),
          (e.gray = e.grey),
          (e.rgbToHsl = (e, t, n) => Za(e, t, n)),
          (e.isValidColorProperty = (t, n) =>
            !(
              (t.toLowerCase().slice(-5) !== `color` && t !== `fill` && t !== `stroke`) ||
              typeof n != `string` ||
              !e.isColorString(n)
            )),
          (e.difference = (e, t) => {
            let n = (e.r + t.r) / 2,
              r = e.r - t.r,
              i = e.g - t.g,
              a = e.b - t.b,
              o = r ** 2,
              s = i ** 2,
              c = a ** 2;
            return Math.sqrt(2 * o + 4 * s + 3 * c + (n * (o - c)) / 256);
          }),
          (e.equal = (e, t, n = 0.1) =>
            !(
              Math.abs(e.r - t.r) >= n ||
              Math.abs(e.g - t.g) >= n ||
              Math.abs(e.b - t.b) >= n ||
              Math.abs(e.a - t.a) * 256 >= n
            )));
        function r(e) {
          e /= 255;
          let t = Math.abs(e);
          return t < 0.04045 ? e / 12.92 : (Math.sign(e) || 1) * ((t + 0.055) / 1.055) ** 2.4;
        }
        return (
          (e.luminance = (t) => {
            let { r: n, g: i, b: a } = e.toRgb(t);
            return 0.2126 * r(n) + 0.7152 * r(i) + 0.0722 * r(a);
          }),
          (e.contrast = (t, n) => {
            let r = e.luminance(t),
              i = e.luminance(n);
            return (Math.max(r, i) + 0.05) / (Math.min(r, i) + 0.05);
          }),
          e
        );
      })()),
      (eb = (e) => e instanceof Ee),
      (tb = /* @__PURE__ */ Oe((e, t) => {
        var n = Object.prototype.hasOwnProperty,
          r = `~`;
        function i() {}
        Object.create && ((i.prototype = Object.create(null)), new i().__proto__ || (r = !1));
        function a(e, t, n) {
          ((this.fn = e), (this.context = t), (this.once = n || !1));
        }
        function o(e, t, n, i, o) {
          if (typeof n != `function`) throw TypeError(`The listener must be a function`);
          var s = new a(n, i || e, o),
            c = r ? r + t : t;
          return (
            e._events[c]
              ? e._events[c].fn
                ? (e._events[c] = [e._events[c], s])
                : e._events[c].push(s)
              : ((e._events[c] = s), e._eventsCount++),
            e
          );
        }
        function s(e, t) {
          --e._eventsCount === 0 ? (e._events = new i()) : delete e._events[t];
        }
        function c() {
          ((this._events = new i()), (this._eventsCount = 0));
        }
        ((c.prototype.eventNames = function () {
          var e = [],
            t,
            i;
          if (this._eventsCount === 0) return e;
          for (i in (t = this._events)) n.call(t, i) && e.push(r ? i.slice(1) : i);
          return Object.getOwnPropertySymbols ? e.concat(Object.getOwnPropertySymbols(t)) : e;
        }),
          (c.prototype.listeners = function (e) {
            var t = r ? r + e : e,
              n = this._events[t];
            if (!n) return [];
            if (n.fn) return [n.fn];
            for (var i = 0, a = n.length, o = Array(a); i < a; i++) o[i] = n[i].fn;
            return o;
          }),
          (c.prototype.listenerCount = function (e) {
            var t = r ? r + e : e,
              n = this._events[t];
            return n ? (n.fn ? 1 : n.length) : 0;
          }),
          (c.prototype.emit = function (e, t, n, i, a, o) {
            var s = r ? r + e : e;
            if (!this._events[s]) return !1;
            var c = this._events[s],
              l = arguments.length,
              u,
              d;
            if (c.fn) {
              switch ((c.once && this.removeListener(e, c.fn, void 0, !0), l)) {
                case 1:
                  return (c.fn.call(c.context), !0);
                case 2:
                  return (c.fn.call(c.context, t), !0);
                case 3:
                  return (c.fn.call(c.context, t, n), !0);
                case 4:
                  return (c.fn.call(c.context, t, n, i), !0);
                case 5:
                  return (c.fn.call(c.context, t, n, i, a), !0);
                case 6:
                  return (c.fn.call(c.context, t, n, i, a, o), !0);
              }
              for (d = 1, u = Array(l - 1); d < l; d++) u[d - 1] = arguments[d];
              c.fn.apply(c.context, u);
            } else {
              var f = c.length,
                p;
              for (d = 0; d < f; d++)
                switch ((c[d].once && this.removeListener(e, c[d].fn, void 0, !0), l)) {
                  case 1:
                    c[d].fn.call(c[d].context);
                    break;
                  case 2:
                    c[d].fn.call(c[d].context, t);
                    break;
                  case 3:
                    c[d].fn.call(c[d].context, t, n);
                    break;
                  case 4:
                    c[d].fn.call(c[d].context, t, n, i);
                    break;
                  default:
                    if (!u) for (p = 1, u = Array(l - 1); p < l; p++) u[p - 1] = arguments[p];
                    c[d].fn.apply(c[d].context, u);
                }
            }
            return !0;
          }),
          (c.prototype.on = function (e, t, n) {
            return o(this, e, t, n, !1);
          }),
          (c.prototype.once = function (e, t, n) {
            return o(this, e, t, n, !0);
          }),
          (c.prototype.removeListener = function (e, t, n, i) {
            var a = r ? r + e : e;
            if (!this._events[a]) return this;
            if (!t) return (s(this, a), this);
            var o = this._events[a];
            if (o.fn) o.fn === t && (!i || o.once) && (!n || o.context === n) && s(this, a);
            else {
              for (var c = 0, l = [], u = o.length; c < u; c++)
                (o[c].fn !== t || (i && !o[c].once) || (n && o[c].context !== n)) && l.push(o[c]);
              l.length ? (this._events[a] = l.length === 1 ? l[0] : l) : s(this, a);
            }
            return this;
          }),
          (c.prototype.removeAllListeners = function (e) {
            var t;
            return (
              e
                ? ((t = r ? r + e : e), this._events[t] && s(this, t))
                : ((this._events = new i()), (this._eventsCount = 0)),
              this
            );
          }),
          (c.prototype.off = c.prototype.removeListener),
          (c.prototype.addListener = c.prototype.on),
          (c.prefixed = r),
          (c.EventEmitter = c),
          t !== void 0 && (t.exports = c));
      })),
      (nb = tb().EventEmitter),
      (rb = class {
        _emitter = new nb();
        eventNames() {
          return this._emitter.eventNames();
        }
        eventListeners() {
          let e = {};
          for (let t of this._emitter.eventNames()) e[t] = this._emitter.listeners(t);
          return e;
        }
        on(e, t) {
          this.addEventListener(e, t, !1, !1, this);
        }
        off(e, t) {
          this.removeEventListeners(e, t);
        }
        once(e, t) {
          this.addEventListener(e, t, !0, !1, this);
        }
        unique(e, t) {
          this.addEventListener(e, t, !1, !0, this);
        }
        addEventListener(e, t, n, r, i) {
          if (r) {
            for (let e of this._emitter.eventNames()) if (t === this._emitter.listeners(e)) return;
          }
          n === !0 ? this._emitter.once(e, t, i) : this._emitter.addListener(e, t, i);
        }
        removeEventListeners(e, t) {
          e ? this._emitter.removeListener(e, t) : this.removeAllEventListeners();
        }
        removeAllEventListeners() {
          this._emitter.removeAllListeners();
        }
        countEventListeners(e) {
          if (e) return this._emitter.listeners(e).length;
          {
            let e = 0;
            for (let t of this._emitter.eventNames()) e += this._emitter.listeners(t).length;
            return e;
          }
        }
        emit(e, ...t) {
          this._emitter.emit(e, ...t);
        }
      }),
      (ib = (e) => {
        setTimeout(e, 1 / 60);
      }),
      (ab = Ft.requestAnimationFrame || ib),
      (ob = (e) => ab(e)),
      (sb = 1 / 60),
      (cb = class extends rb {
        _started = !1;
        _frame = 0;
        _frameTasks = [];
        addFrameTask(e) {
          this._frameTasks.push(e);
        }
        _processFrameTasks() {
          let e = this._frameTasks,
            t = e.length;
          if (t !== 0) {
            for (let n = 0; n < t; n++) e[n]?.();
            e.length = 0;
          }
        }
        static set TimeStep(e) {
          sb = e;
        }
        static get TimeStep() {
          return sb;
        }
        constructor(e = !1) {
          (super(), e && this.start());
        }
        start() {
          return (this._started || ((this._frame = 0), (this._started = !0), ob(this.tick)), this);
        }
        stop() {
          return ((this._started = !1), this);
        }
        get frame() {
          return this._frame;
        }
        get time() {
          return this._frame * sb;
        }
        tick = () => {
          this._started &&
            (ob(this.tick),
            this.emit(`update`, this._frame, sb),
            this.emit(`render`, this._frame, sb),
            this._processFrameTasks(),
            this._frame++);
        };
      }),
      (lb = /* @__PURE__ */ new cb()),
      (ub = (e) => ({
        correct: (t, { projectionDelta: n, treeScale: r }) => {
          if ((typeof t == `string` && (t = parseFloat(t)), t === 0)) return `0px`;
          let i = t;
          return (
            n && r && ((i = Math.round(t / n[e].scale / r[e])), (i = Math.max(i, 1))),
            i + `px`
          );
        },
      })),
      Re({
        borderTopWidth: ub(`y`),
        borderLeftWidth: ub(`x`),
        borderRightWidth: ub(`x`),
        borderBottomWidth: ub(`y`),
      }),
      (db = /* @__PURE__ */ f.createContext({
        getLayoutId: (e) => null,
        persistLayoutIdCache: () => {},
        top: !1,
        enabled: !0,
      })),
      (fb = {
        background: void 0,
        display: `flex`,
        flexDirection: `column`,
        justifyContent: `center`,
        alignItems: `center`,
        lineHeight: `1.4em`,
        textOverflow: `ellipsis`,
        overflow: `hidden`,
        minHeight: 0,
        width: `100%`,
        height: `100%`,
      }),
      (pb = {
        ...fb,
        border: `1px solid rgba(149, 149, 149, 0.15)`,
        borderRadius: 6,
        fontSize: `12px`,
        backgroundColor: `rgba(149, 149, 149, 0.1)`,
        color: `#a5a5a5`,
      }),
      (mb = {
        overflow: `hidden`,
        whiteSpace: `nowrap`,
        textOverflow: `ellipsis`,
        maxWidth: `100%`,
        flexShrink: 0,
        padding: `0 10px`,
      }),
      (hb = { ...mb, fontWeight: 500 }),
      (gb = {
        ...mb,
        whiteSpace: `pre`,
        maxHeight: `calc(50% - calc(20px * var(--framerInternalCanvas-canvasPlaceholderContentScaleFactor, 1)))`,
        WebkitMaskImage: `linear-gradient(to bottom, black 80%, transparent 100%)`,
      }),
      (_b = (e) => e),
      (vb =
        /^(?:children|dangerouslySetInnerHTML|key|ref|autoFocus|defaultValue|defaultChecked|innerHTML|suppressContentEditableWarning|suppressHydrationWarning|valueLink|abbr|accept|acceptCharset|accessKey|action|allow|allowUserMedia|allowPaymentRequest|allowFullScreen|allowTransparency|alt|async|autoComplete|autoPlay|capture|cellPadding|cellSpacing|challenge|charSet|checked|cite|classID|className|cols|colSpan|content|contentEditable|contextMenu|controls|controlsList|coords|crossOrigin|data|dateTime|decoding|default|defer|dir|disabled|disablePictureInPicture|download|draggable|encType|enterKeyHint|form|formAction|formEncType|formMethod|formNoValidate|formTarget|frameBorder|headers|height|hidden|high|href|hrefLang|htmlFor|httpEquiv|id|inputMode|integrity|is|keyParams|keyType|kind|label|lang|list|loading|loop|low|marginHeight|marginWidth|max|maxLength|media|mediaGroup|method|min|minLength|multiple|muted|name|nonce|noValidate|open|optimum|pattern|placeholder|playsInline|poster|preload|profile|radioGroup|readOnly|referrerPolicy|rel|required|reversed|role|rows|rowSpan|sandbox|scope|scoped|scrolling|seamless|selected|shape|size|sizes|slot|span|spellCheck|src|srcDoc|srcLang|srcSet|start|step|style|summary|tabIndex|target|title|translate|type|useMap|value|width|wmode|wrap|about|datatype|inlist|prefix|property|resource|typeof|vocab|autoCapitalize|autoCorrect|autoSave|color|incremental|fallback|inert|itemProp|itemScope|itemType|itemID|itemRef|on|option|results|security|unselectable|accentHeight|accumulate|additive|alignmentBaseline|allowReorder|alphabetic|amplitude|arabicForm|ascent|attributeName|attributeType|autoReverse|azimuth|baseFrequency|baselineShift|baseProfile|bbox|begin|bias|by|calcMode|capHeight|clip|clipPathUnits|clipPath|clipRule|colorInterpolation|colorInterpolationFilters|colorProfile|colorRendering|contentScriptType|contentStyleType|cursor|cx|cy|[dkrxyz]|decelerate|descent|diffuseConstant|direction|display|divisor|dominantBaseline|dur|dx|dy|edgeMode|elevation|enableBackground|end|exponent|externalResourcesRequired|fill|fillOpacity|fillRule|filter|filterRes|filterUnits|floodColor|floodOpacity|focusable|fontFamily|fontSize|fontSizeAdjust|fontStretch|fontStyle|fontVariant|fontWeight|format|from|fr|fx|fy|g1|g2|glyphName|glyphOrientationHorizontal|glyphOrientationVertical|glyphRef|gradientTransform|gradientUnits|hanging|horizAdvX|horizOriginX|ideographic|imageRendering|in|in2|intercept|k1|k2|k3|k4|kernelMatrix|kernelUnitLength|kerning|keyPoints|keySplines|keyTimes|lengthAdjust|letterSpacing|lightingColor|limitingConeAngle|local|markerEnd|markerMid|markerStart|markerHeight|markerUnits|markerWidth|mask|maskContentUnits|maskUnits|mathematical|mode|numOctaves|offset|opacity|operator|order|orient|orientation|origin|overflow|overlinePosition|overlineThickness|panose1|paintOrder|pathLength|patternContentUnits|patternTransform|patternUnits|pointerEvents|points|pointsAtX|pointsAtY|pointsAtZ|preserveAlpha|preserveAspectRatio|primitiveUnits|radius|refX|refY|renderingIntent|repeatCount|repeatDur|requiredExtensions|requiredFeatures|restart|result|rotate|rx|ry|scale|seed|shapeRendering|slope|spacing|specularConstant|specularExponent|speed|spreadMethod|startOffset|stdDeviation|stemh|stemv|stitchTiles|stopColor|stopOpacity|strikethroughPosition|strikethroughThickness|string|stroke|strokeDasharray|strokeDashoffset|strokeLinecap|strokeLinejoin|strokeMiterlimit|strokeOpacity|strokeWidth|surfaceScale|systemLanguage|tableValues|targetX|targetY|textAnchor|textDecoration|textRendering|textLength|to|transform|u1|u2|underlinePosition|underlineThickness|unicode|unicodeBidi|unicodeRange|unitsPerEm|vAlphabetic|vHanging|vIdeographic|vMathematical|values|vectorEffect|version|vertAdvY|vertOriginX|vertOriginY|viewBox|viewTarget|visibility|widths|wordSpacing|writingMode|xHeight|x1|x2|xChannelSelector|xlinkActuate|xlinkArcrole|xlinkHref|xlinkRole|xlinkShow|xlinkTitle|xlinkType|xmlBase|xmlns|xmlnsXlink|xmlLang|xmlSpace|y1|y2|yChannelSelector|zoomAndPan|for|class|autofocus|(?:[Dd][Aa][Tt][Aa]|[Aa][Rr][Ii][Aa]|x)-.*)$/u),
      (yb = /* #__PURE__ */ Fo(
        (e) =>
          vb.test(e) || (e.charCodeAt(0) === 111 && e.charCodeAt(1) === 110 && e.charCodeAt(2) < 91)
      )),
      (bb = (e) => () => {
        Pa(e);
      }),
      (xb = () => () => {}),
      (Sb = {
        imagePlaceholderSvg: `<svg xmlns="http://www.w3.org/2000/svg" width="126" height="126"><path id="a" d="M126 0v21.584L21.584 126H0v-17.585L108.415 0H126Zm0 108.414V126h-17.586L126 108.414Zm0-84v39.171L63.585 126H24.414L126 24.414Zm0 42v39.17L105.584 126h-39.17L126 66.414ZM105.586 0 0 105.586V66.415L66.415 0h39.171Zm-42 0L0 63.586V24.415L24.415 0h39.171Zm-42 0L0 21.586V0h21.586Z" fill="rgb(136, 136, 136, 0.2)" fill-rule="evenodd"/></svg>`,
        useImageSource(e) {
          return e.src ?? ``;
        },
        useImageElement(e, t, n) {
          let r = wb.useImageSource(e, t, n);
          return s(() => {
            let t = new Image();
            return ((t.src = r), e.srcSet && (t.srcset = e.srcSet), t);
          }, [r, e.srcSet]);
        },
        canRenderOptimizedCanvasImage() {
          return !1;
        },
        fontStore: {
          isSelectorLoaded() {
            return !0;
          },
          async loadFonts() {
            return { newlyLoadedFontCount: 0 };
          },
          async loadWebFontsFromSelectors() {
            return [];
          },
          async loadMissingFonts() {},
        },
        isOnPageCanvas: !1,
      }),
      (Cb = !1),
      (wb = /* @__PURE__ */ new Proxy(Sb, {
        get(e, t, n) {
          return Reflect.has(e, t)
            ? Reflect.get(e, t, n)
            : [`getLogger`].includes(String(t))
              ? xb()
              : bb(
                  Cb
                    ? `${String(t)} is not available in this version of Framer.`
                    : `${String(t)} is only available inside of Framer. https://www.framer.com/`
                );
        },
      })),
      (Tb = {
        isSelectorLoaded(e) {
          return wb.fontStore.isSelectorLoaded(e);
        },
        loadFonts(e) {
          return wb.fontStore.loadFonts(e);
        },
        loadWebFontsFromSelectors(e) {
          return wb.fontStore.loadWebFontsFromSelectors(e);
        },
        loadMissingFonts(e, t) {
          return wb.fontStore.loadMissingFonts(e, t);
        },
      }),
      (Eb = { borderRadius: `inherit`, cornerShape: `inherit` }),
      (Db = { position: `absolute`, ...Eb, top: 0, right: 0, bottom: 0, left: 0 }),
      (Ob = `src`),
      (kb = {
        isImageObject: function (e) {
          return !e || typeof e == `string` ? !1 : typeof e == `object` && Ob in e;
        },
      }),
      (Ab = /* @__PURE__ */ (() => {
        function e(e, t) {
          return { a: e, b: t };
        }
        return (
          (e.offset = (t, n) => {
            let r = Qo(Va.angleFromX(t.a, t.b)),
              i = n * Math.sin(r),
              a = n * Math.cos(r);
            return e({ x: t.a.x + i, y: t.a.y - a }, { x: t.b.x + i, y: t.b.y - a });
          }),
          (e.intersection = (e, t, n) => {
            let r = e.a.x,
              i = e.a.y,
              a = e.b.x,
              o = e.b.y,
              s = t.a.x,
              c = t.a.y,
              l = t.b.x,
              u = t.b.y,
              d = (l - s) * (c - i) - (u - c) * (s - r),
              f = (l - s) * (o - i) - (u - c) * (a - r),
              p = (a - r) * (c - i) - (o - i) * (s - r);
            if ((d === 0 && f === 0) || f === 0) return null;
            let m = d / f,
              h = p / f;
            return n && (m < 0 || m > 1 || h < 0 || h > 1)
              ? null
              : { x: r + m * (a - r), y: i + m * (o - i) };
          }),
          (e.intersectionAngle = (e, t) => {
            let n = e.b.x - e.a.x,
              r = e.b.y - e.a.y,
              i = t.b.x - t.a.x,
              a = t.b.y - t.a.y;
            return Math.atan2(n * a - r * i, n * i + r * a) * (180 / Math.PI);
          }),
          (e.isOrthogonal = (e) => e.a.x === e.b.x || e.a.y === e.b.y),
          (e.perpendicular = (t, n) => {
            let r = t.a.x - t.b.x,
              i = t.a.y - t.b.y;
            return e(Va(n.x - i, n.y + r), n);
          }),
          (e.projectPoint = (t, n) => {
            let r = e.perpendicular(t, n);
            return e.intersection(t, r);
          }),
          (e.pointAtPercentDistance = (t, n) => {
            let r = e.distance(t),
              i = (n * r) / r;
            return { x: i * t.b.x + (1 - i) * t.a.x, y: i * t.b.y + (1 - i) * t.a.y };
          }),
          (e.distance = (e) => Va.distance(e.a, e.b)),
          e
        );
      })()),
      (Z = {
        equals: function (e, t) {
          return e === t
            ? !0
            : !e || !t
              ? !1
              : e.x === t.x && e.y === t.y && e.width === t.width && e.height === t.height;
        },
        from: (e) => ({ x: e.x, y: e.y, width: e.width, height: e.height }),
        atOrigin: (e) => ({ x: 0, y: 0, width: e.width, height: e.height }),
        fromTwoPoints: (e, t) => ({
          x: Math.min(e.x, t.x),
          y: Math.min(e.y, t.y),
          width: Math.abs(e.x - t.x),
          height: Math.abs(e.y - t.y),
        }),
        fromRect: (e) => ({
          x: e.left,
          y: e.top,
          width: e.right - e.left,
          height: e.bottom - e.top,
        }),
        multiply: (e, t) => ({ x: e.x * t, y: e.y * t, width: e.width * t, height: e.height * t }),
        divide: (e, t) => Z.multiply(e, 1 / t),
        offset: (e, t) => {
          let n = typeof t.x == `number` ? t.x : 0,
            r = typeof t.y == `number` ? t.y : 0;
          return { ...e, x: e.x + n, y: e.y + r };
        },
        inflate: (e, t) => {
          if (t === 0) return e;
          let n = 2 * t;
          return { x: e.x - t, y: e.y - t, width: e.width + n, height: e.height + n };
        },
        pixelAligned: (e) => {
          let t = Math.round(e.x),
            n = Math.round(e.y),
            r = Math.round(e.x + e.width),
            i = Math.round(e.y + e.height);
          return { x: t, y: n, width: Math.max(r - t, 0), height: Math.max(i - n, 0) };
        },
        halfPixelAligned: (e) => {
          let t = Math.round(e.x * 2) / 2,
            n = Math.round(e.y * 2) / 2,
            r = Math.round((e.x + e.width) * 2) / 2,
            i = Math.round((e.y + e.height) * 2) / 2;
          return { x: t, y: n, width: Math.max(r - t, 1), height: Math.max(i - n, 1) };
        },
        round: (e, t = 0) => ({
          x: Ra(e.x, t),
          y: Ra(e.y, t),
          width: Ra(e.width, t),
          height: Ra(e.height, t),
        }),
        roundToOutside: (e) => {
          let t = Math.floor(e.x),
            n = Math.floor(e.y),
            r = Math.ceil(e.x + e.width),
            i = Math.ceil(e.y + e.height);
          return { x: t, y: n, width: Math.max(r - t, 0), height: Math.max(i - n, 0) };
        },
        minX: (e) => e.x,
        maxX: (e) => e.x + e.width,
        minY: (e) => e.y,
        maxY: (e) => e.y + e.height,
        positions: (e) => ({
          minX: e.x,
          midX: e.x + e.width / 2,
          maxX: Z.maxX(e),
          minY: e.y,
          midY: e.y + e.height / 2,
          maxY: Z.maxY(e),
        }),
        center: (e) => ({ x: e.x + e.width / 2, y: e.y + e.height / 2 }),
        boundingRectFromPoints: (e) => {
          let t = 1 / 0,
            n = -1 / 0,
            r = 1 / 0,
            i = -1 / 0;
          for (let a = 0; a < e.length; a++) {
            let o = e[a];
            ((t = Math.min(t, o.x)),
              (n = Math.max(n, o.x)),
              (r = Math.min(r, o.y)),
              (i = Math.max(i, o.y)));
          }
          return { x: t, y: r, width: n - t, height: i - r };
        },
        fromPoints: (e) => {
          let [t, n, r, i] = e,
            { x: a, y: o } = t;
          return { x: a, y: o, width: Va.distance(t, n), height: Va.distance(t, i) };
        },
        merge: (...e) => {
          let t = { x: Math.min(...e.map(Z.minX)), y: Math.min(...e.map(Z.minY)) },
            n = { x: Math.max(...e.map(Z.maxX)), y: Math.max(...e.map(Z.maxY)) };
          return Z.fromTwoPoints(t, n);
        },
        intersection: (e, t) => {
          let n = Math.max(e.x, t.x),
            r = Math.min(e.x + e.width, t.x + t.width),
            i = Math.max(e.y, t.y),
            a = Math.min(e.y + e.height, t.y + t.height);
          return { x: n, y: i, width: r - n, height: a - i };
        },
        points: (e) => [
          { x: Z.minX(e), y: Z.minY(e) },
          { x: Z.minX(e), y: Z.maxY(e) },
          { x: Z.maxX(e), y: Z.minY(e) },
          { x: Z.maxX(e), y: Z.maxY(e) },
        ],
        pointsAtOrigin: (e) => [
          { x: 0, y: 0 },
          { x: e.width, y: 0 },
          { x: e.width, y: e.height },
          { x: 0, y: e.height },
        ],
        transform: (e, t) => {
          let { x: n, y: r } = t.transformPoint({ x: e.x, y: e.y }),
            { x: i, y: a } = t.transformPoint({ x: e.x + e.width, y: e.y }),
            { x: o, y: s } = t.transformPoint({ x: e.x + e.width, y: e.y + e.height }),
            { x: c, y: l } = t.transformPoint({ x: e.x, y: e.y + e.height }),
            u = Math.min(n, i, o, c),
            d = Math.max(n, i, o, c) - u,
            f = Math.min(r, a, s, l);
          return { x: u, y: f, width: d, height: Math.max(r, a, s, l) - f };
        },
        containsPoint: (e, t) =>
          !(
            t.x < Z.minX(e) ||
            t.x > Z.maxX(e) ||
            t.y < Z.minY(e) ||
            t.y > Z.maxY(e) ||
            Number.isNaN(e.x) ||
            Number.isNaN(e.y)
          ),
        containsRect: (e, t) => {
          for (let n of Z.points(t)) if (!Z.containsPoint(e, n)) return !1;
          return !0;
        },
        toCSS: (e) => ({
          display: `block`,
          transform: `translate(${e.x}px, ${e.y}px)`,
          width: `${e.width}px`,
          height: `${e.height}px`,
        }),
        inset: (e, t) => ({
          x: e.x + t,
          y: e.y + t,
          width: Math.max(0, e.width - 2 * t),
          height: Math.max(0, e.height - 2 * t),
        }),
        intersects: (e, t) =>
          !(t.x >= Z.maxX(e) || Z.maxX(t) <= e.x || t.y >= Z.maxY(e) || Z.maxY(t) <= e.y),
        overlapHorizontally: (e, t) => {
          let n = Z.maxX(e),
            r = Z.maxX(t);
          return n > t.x && r > e.x;
        },
        overlapVertically: (e, t) => {
          let n = Z.maxY(e),
            r = Z.maxY(t);
          return n > t.y && r > e.y;
        },
        doesNotIntersect: (e, t) => !t.some((t) => Z.intersects(t, e)),
        isEqual: (e, t) => Z.equals(e, t),
        cornerPoints: (e) => {
          let t = e.x,
            n = e.x + e.width,
            r = e.y,
            i = e.y + e.height;
          return [
            { x: t, y: r },
            { x: n, y: r },
            { x: n, y: i },
            { x: t, y: i },
          ];
        },
        midPoints: (e) => {
          let t = e.x,
            n = e.x + e.width / 2,
            r = e.x + e.width,
            i = e.y,
            a = e.y + e.height / 2,
            o = e.y + e.height;
          return [
            { x: n, y: i },
            { x: r, y: a },
            { x: n, y: o },
            { x: t, y: a },
          ];
        },
        pointDistance: (e, t) => {
          let n = 0,
            r = 0;
          return (
            t.x < e.x ? (n = e.x - t.x) : t.x > Z.maxX(e) && (n = t.x - Z.maxX(e)),
            t.y < e.y ? (r = e.y - t.y) : t.y > Z.maxY(e) && (r = t.y - Z.maxY(e)),
            Va.distance({ x: n, y: r }, { x: 0, y: 0 })
          );
        },
        delta: (e, t) => {
          let n = { x: Z.minX(e), y: Z.minY(e) },
            r = { x: Z.minX(t), y: Z.minY(t) };
          return { x: n.x - r.x, y: n.y - r.y };
        },
        withMinSize: (e, t) => {
          let { width: n, height: r } = t,
            i = e.width - n,
            a = e.height - r;
          return {
            width: Math.max(e.width, n),
            height: Math.max(e.height, r),
            x: e.width < n ? e.x + i / 2 : e.x,
            y: e.height < r ? e.y + a / 2 : e.y,
          };
        },
        anyPointsOutsideRect: (e, t) => {
          let n = Z.minX(e),
            r = Z.minY(e),
            i = Z.maxX(e),
            a = Z.maxY(e);
          for (let e of t) if (e.x < n || e.x > i || e.y < r || e.y > a) return !0;
          return !1;
        },
        edges: (e) => {
          let [t, n, r, i] = Z.cornerPoints(e);
          return [Ab(t, n), Ab(n, r), Ab(r, i), Ab(i, t)];
        },
        rebaseRectOnto: (e, t, n, r) => {
          let i = { ...e };
          switch (n) {
            case `bottom`:
            case `top`:
              switch (r) {
                case `start`:
                  i.x = t.x;
                  break;
                case `center`:
                  i.x = t.x + t.width / 2 - e.width / 2;
                  break;
                case `end`:
                  i.x = t.x + t.width - e.width;
                  break;
                default:
                  U(r);
              }
              break;
            case `left`:
              i.x = t.x - e.width;
              break;
            case `right`:
              i.x = t.x + t.width;
              break;
            default:
              U(n);
          }
          switch (n) {
            case `left`:
            case `right`:
              switch (r) {
                case `start`:
                  i.y = t.y;
                  break;
                case `center`:
                  i.y = t.y + t.height / 2 - e.height / 2;
                  break;
                case `end`:
                  i.y = t.y + t.height - e.height;
                  break;
                default:
                  U(r);
              }
              break;
            case `top`:
              i.y = t.y - e.height;
              break;
            case `bottom`:
              i.y = t.y + t.height;
              break;
            default:
              U(n);
          }
          return i;
        },
        constrain: (e, t) => {
          if (!t) return e;
          let n = Math.max(e.y, t.y);
          n = Math.min(n, t.y + t.height - e.height);
          let r = Math.max(e.x, t.x);
          return (
            (r = Math.min(r, t.x + t.width - e.width)),
            { x: r, y: n, width: e.width, height: e.height }
          );
        },
        closestEdge: (e, t) => {
          let n = Z.center(e),
            r = Ab(t, n),
            i = Z.edges(e);
          for (let e = 0; e < i.length; e++) {
            let t = i[e];
            if (t && Ab.intersection(r, t, !0)) {
              let n = jb[e];
              return (H(n, () => `Invalid edge name: ${JSON.stringify(jb)}`), { edge: t, name: n });
            }
          }
        },
        closestRect: (e, t) => {
          let n = 0,
            r = e[0];
          H(r, `Rect array is empty`);
          let i = Z.pointDistance(r, t);
          for (let a = 1; a < e.length; a += 1) {
            let o = e[a];
            H(o);
            let s = Z.pointDistance(o, t);
            if ((s < i && ((n = a), (r = o), (i = s)), i === 0)) break;
          }
          return { rect: r, index: n };
        },
      }),
      (jb = [`top`, `right`, `bottom`, `left`]),
      (Mb = {
        quickfix: (e) => (
          ($o(e.widthType) || $o(e.heightType)) && (e.aspectRatio = null),
          q(e.aspectRatio) &&
            (e.left && e.right && (e.widthType = 0),
            e.top && e.bottom && (e.heightType = 0),
            e.left && e.right && e.top && e.bottom && (e.bottom = !1),
            e.widthType !== 0 && e.heightType !== 0 && (e.heightType = 0)),
          e.left &&
            e.right &&
            ((e.fixedSize || $o(e.widthType) || q(e.maxWidth)) && (e.right = !1),
            (e.widthType = 0)),
          e.top &&
            e.bottom &&
            ((e.fixedSize || $o(e.heightType) || q(e.maxHeight)) && (e.bottom = !1),
            (e.heightType = 0)),
          e
        ),
      }),
      (Nb = {
        fromProperties: (e) => {
          let {
              left: t,
              right: n,
              top: r,
              bottom: i,
              width: a,
              height: o,
              centerX: s,
              centerY: c,
              aspectRatio: l,
              autoSize: u,
            } = e,
            d = Mb.quickfix({
              left: q(t) || Ia(t),
              right: q(n) || Ia(n),
              top: q(r) || Ia(r),
              bottom: q(i) || Ia(i),
              widthType: es(a),
              heightType: es(o),
              aspectRatio: l || null,
              fixedSize: u === !0,
            }),
            f = null,
            p = null,
            m = 0,
            h = 0;
          if (d.widthType !== 0 && typeof a == `string`) {
            let e = parseFloat(a);
            a.endsWith(`fr`)
              ? ((m = 3), (f = e))
              : a === `auto`
                ? (m = 2)
                : ((m = 1), (f = e / 100));
          } else a !== void 0 && typeof a != `string` && (f = zy.getNumber(a));
          if (d.heightType !== 0 && typeof o == `string`) {
            let e = parseFloat(o);
            o.endsWith(`fr`)
              ? ((h = 3), (p = e))
              : o === `auto`
                ? (h = 2)
                : ((h = 1), (p = parseFloat(o) / 100));
          } else o !== void 0 && typeof o != `string` && (p = zy.getNumber(o));
          let g = 0.5,
            _ = 0.5;
          return (
            s && (g = parseFloat(s) / 100),
            c && (_ = parseFloat(c) / 100),
            {
              left: d.left ? zy.getNumber(t) : null,
              right: d.right ? zy.getNumber(n) : null,
              top: d.top ? zy.getNumber(r) : null,
              bottom: d.bottom ? zy.getNumber(i) : null,
              widthType: m,
              heightType: h,
              width: f,
              height: p,
              aspectRatio: d.aspectRatio || null,
              centerAnchorX: g,
              centerAnchorY: _,
            }
          );
        },
        toSize: (e, t, n, r) => {
          let i = null,
            a = null,
            o = t?.sizing ? zy.getNumber(t?.sizing.width) : null,
            s = t?.sizing ? zy.getNumber(t?.sizing.height) : null,
            c = os(e.left, e.right);
          if (o && q(c)) i = o - c;
          else if (n && $o(e.widthType)) i = n.width;
          else if (q(e.width))
            switch (e.widthType) {
              case 0:
                i = e.width;
                break;
              case 3:
                i = r ? (r.freeSpaceInParent.width / r.freeSpaceUnitDivisor.width) * e.width : null;
                break;
              case 1:
              case 4:
                o && (i = o * e.width);
                break;
              case 2:
              case 5:
                break;
              default:
                U(e.widthType);
            }
          let l = os(e.top, e.bottom);
          if (s && q(l)) a = s - l;
          else if (n && $o(e.heightType)) a = n.height;
          else if (q(e.height))
            switch (e.heightType) {
              case 0:
                a = e.height;
                break;
              case 3:
                a = r
                  ? (r.freeSpaceInParent.height / r.freeSpaceUnitDivisor.height) * e.height
                  : null;
                break;
              case 1:
              case 4:
                s && (a = s * e.height);
                break;
              case 2:
              case 5:
                break;
              default:
                U(e.heightType);
            }
          return as(i, a, e, { height: s ?? 0, width: o ?? 0 }, t?.viewport);
        },
        toRect: (e, t = null, n = null, r = !1, i = null) => {
          let a = e.left || 0,
            o = e.top || 0,
            { width: s, height: c } = Nb.toSize(e, t, n, i),
            l = t?.positioning ?? null,
            u = l ? zy.getNumber(l.width) : null,
            d = l ? zy.getNumber(l.height) : null;
          (e.left === null
            ? u && e.right !== null
              ? (a = u - e.right - s)
              : u && (a = e.centerAnchorX * u - s / 2)
            : (a = e.left),
            e.top === null
              ? d && e.bottom !== null
                ? (o = d - e.bottom - c)
                : d && (o = e.centerAnchorY * d - c / 2)
              : (o = e.top));
          let f = { x: a, y: o, width: s, height: c };
          return r ? Z.pixelAligned(f) : f;
        },
      }),
      (Pb = 200),
      (Fb = 200),
      (Ib = /* @__PURE__ */ f.createContext({ parentSize: 0 })),
      (Lb = (e) => {
        let t = ms(),
          { parentSize: n, children: r } = e,
          i = f.useMemo(() => ({ parentSize: n }), [gs(n), _s(n)]);
        return t === 1 ? r || null : /* @__PURE__ */ O(Ib.Provider, { value: i, children: r });
      }),
      (Rb = /* @__PURE__ */ f.createContext(void 0)),
      (zb = `style[data-framer-css-ssr-minified]`),
      (Bb = /* #__PURE__ */ (() => {
        if (!hr()) return /* @__PURE__ */ new Set();
        let e = document.querySelector(zb)?.getAttribute(`data-framer-components`);
        return e ? new Set(e.split(` `)) : /* @__PURE__ */ new Set();
      })()),
      (Vb = `data-framer-css-ssr`),
      (Hb = (e, t, n) => (
        Cs() &&
          n !== void 0 &&
          !Ye(t) &&
          (Array.isArray(t)
            ? t
            : t.split(`
`)
          ).filter(Boolean),
        f.forwardRef((r, i) => {
          let { sheet: a, cache: o } = f.useContext(Rb) ?? {},
            s = n;
          if (!hr()) {
            Ye(t) && (t = t(ws(), r));
            let e = Array.isArray(t)
              ? t.join(`
`)
              : t;
            Wb.add(e, s);
          }
          return (
            c(() => {
              (s && Bb.has(s)) ||
                (Ye(t)
                  ? t(ws(), r)
                  : Array.isArray(t)
                    ? t
                    : t.split(`
`)
                ).forEach((e) => e && ut(e, a, o));
            }, []),
            /* @__PURE__ */ O(e, { ...r, ref: i })
          );
        })
      )),
      (Ub = class {
        styles = /* @__PURE__ */ new Set();
        componentIds = /* @__PURE__ */ new Set();
        add(e, t) {
          (this.styles.add(e), t && this.componentIds.add(t));
        }
        getStyles() {
          return this.styles;
        }
        getComponentIds() {
          return this.componentIds;
        }
        clear() {
          (this.styles.clear(), this.componentIds.clear());
        }
      }),
      (Wb = /* @__PURE__ */ new Ub()),
      (qb = /* @__PURE__ */ fr()),
      (Jb = /* @__PURE__ */ f.createContext(!1)),
      (Yb = class {
        sharedResizeObserver;
        callbacks = /* @__PURE__ */ new WeakMap();
        constructor() {
          this.sharedResizeObserver = new ResizeObserver(this.updateResizedElements.bind(this));
        }
        updateResizedElements(e) {
          for (let t of e) {
            let e = this.callbacks.get(t.target);
            e && e(t.contentRect);
          }
        }
        observeElementWithCallback(e, t) {
          (this.sharedResizeObserver.observe(e), this.callbacks.set(e, t));
        }
        unobserve(e) {
          (this.sharedResizeObserver.unobserve(e), this.callbacks.delete(e));
        }
      }),
      (Xb = hr() ? new Yb() : void 0),
      (Zb = `0.000001px`),
      (Qb = ` translateZ(${Zb})`),
      ($b = _r() || pr() || vr()),
      (ex = /* @__PURE__ */ (() => {
        class e extends D {
          static defaultProps = {};
          static applyWillChange(e, t, n) {
            e.willChangeTransform && (n ? Vs(t) : Hs(t));
          }
          layerElement = null;
          setLayerElement = (e) => {
            this.layerElement = e;
          };
          shouldComponentUpdate(e, t) {
            return e._needsMeasure || this.state !== t || !wn(this.props, e);
          }
          componentDidUpdate(e) {
            _b(this.props).clip &&
              _b(this.props).radius === 0 &&
              _b(e).radius !== 0 &&
              Ws(this.layerElement, `overflow`, `hidden`, !1);
          }
        }
        return e;
      })()),
      (tx = (e) => {
        let t = 0,
          n,
          r;
        if (e.length === 0) return t;
        for (n = 0; n < e.length; n++) ((r = e.charCodeAt(n)), (t = (t << 5) - t + r), (t |= 0));
        return t;
      }),
      (nx = {
        hueRotate: (e, t) => X.toHslString(X.hueRotate(X(e), t)),
        setAlpha: (e, t) => X.toRgbString(X.alpha(X(e), t)),
        getAlpha: (e) => {
          let t = oo(e);
          return t ? t.a : 1;
        },
        multiplyAlpha: (e, t) => X.toRgbString(X.multiplyAlpha(X(e), t)),
        toHexValue: (e) => X.toHex(X(e)).toUpperCase(),
        toHex: (e) => X.toHexString(X(e)).toUpperCase(),
        toRgb: (e) => X.toRgb(X(e)),
        toRgbString: (e) => X.toRgbString(X(e)),
        toHSV: (e) => X.toHsv(X(e)),
        toHSL: (e) => X.toHsl(X(e)),
        toHslString: (e) => X.toHslString(X(e)),
        toHsvString: (e) => X.toHsvString(X(e)),
        hsvToHSLString: (e) => X.toHslString(X(Ja(e.h, e.s, e.v, e.a))),
        hsvToHexValue: (e) => X.toHex(X(Ja(e.h, e.s, e.v, e.a))).toUpperCase(),
        hsvToHex: (e) => X.toHexString(X(Ja(e.h, e.s, e.v, e.a))).toUpperCase(),
        hsvToRgbString: (e) => X.toRgbString(X(Ja(e.h, e.s, e.v, e.a))),
        hsvToString: (e) => Ja(e.h, e.s, e.v),
        rgbaToString: (e) => X.toRgbString(X(e)),
        rgbToHexValue: (e) => X.toHex(X(e)),
        rgbToHexString: (e) => X.toHexString(X(e)),
        hslToString: (e) => X.toHslString(X(e)),
        hslToRgbString: (e) => X.toRgbString(X(e)),
        toColorPickerSquare: (e) => X.toRgbString(X({ h: e, s: 1, l: 0.5, a: 1 })),
        isValid: (e) => X(e).isValid !== !1,
        equals: (e, t) =>
          X.isP3String(e) || X.isP3String(t)
            ? e === t
            : (typeof e == `string` && (e = X(e)),
              typeof t == `string` && (t = X(t)),
              X.equal(e, t)),
        toHexOrRgbaString: (e) => {
          let t = X(e);
          return t.a === 1 ? X.toHexString(t) : X.toRgbString(t);
        },
        toFormatString: (e) => (X.isP3String(e) ? e : X.toRgbString(X(e))),
      }),
      (rx = /var\(.+\)/u),
      (ix = /* @__PURE__ */ new Map()),
      (ax = [`stops`]),
      (ox = [`start`, `end`]),
      (sx = [`angle`, `alpha`]),
      (cx = {
        isLinearGradient: (e) => V(e) && sx.every((t) => t in e) && (Qs(e) || Zs(e)),
        hash: (e) => e.angle ^ Xs(e, e.alpha),
        toCSS: (e, t, n) => {
          let r = Ys(e, e.alpha),
            i = t === void 0 ? e.angle : t;
          return `linear-gradient(${Math.round(i)}deg, ${r.map((e) => `${n?.(e.value) ?? e.value} ${e.position * 100}%`).join(`, `)})`;
        },
      }),
      (lx = [`widthFactor`, `heightFactor`, `centerAnchorX`, `centerAnchorY`, `alpha`]),
      (ux = {
        isRadialGradient: (e) => V(e) && lx.every((t) => t in e) && (Qs(e) || Zs(e)),
        hash: (e) =>
          e.centerAnchorX ^ e.centerAnchorY ^ e.widthFactor ^ e.heightFactor ^ Xs(e, e.alpha),
        toCSS: (e, t) => {
          let { alpha: n, widthFactor: r, heightFactor: i, centerAnchorX: a, centerAnchorY: o } = e,
            s = Ys(e, n),
            c = s.map((e, n) => {
              let r = s[n + 1],
                i = e.position === 1 && r?.position === 1 ? e.position - 1e-4 : e.position;
              return `${t?.(e.value) ?? e.value} ${i * 100}%`;
            });
          return `radial-gradient(${r * 100}% ${i * 100}% at ${a * 100}% ${o * 100}%, ${c.join(`, `)})`;
        },
      }),
      (dx = [
        `onClick`,
        `onDoubleClick`,
        `onMouse`,
        `onMouseDown`,
        `onMouseUp`,
        `onTapDown`,
        `onTap`,
        `onTapUp`,
        `onPointer`,
        `onPointerDown`,
        `onPointerUp`,
        `onTouch`,
        `onTouchDown`,
        `onTouchUp`,
      ]),
      (fx = /* @__PURE__ */ new Set([...dx, ...dx.map((e) => `${e}Capture`)])),
      (px = `overflow`),
      (mx = { x: 0, y: 0, width: 200, height: 200 }),
      (hx = /* @__PURE__ */ new Set([
        `width`,
        `height`,
        `opacity`,
        `overflow`,
        `radius`,
        `background`,
        `color`,
        `x`,
        `y`,
        `z`,
        `rotate`,
        `rotateX`,
        `rotateY`,
        `rotateZ`,
        `scale`,
        `scaleX`,
        `scaleY`,
        `skew`,
        `skewX`,
        `skewY`,
        `originX`,
        `originY`,
        `originZ`,
      ])),
      (gx = /* @__PURE__ */ T(function (e, t) {
        let { name: n, center: r, border: i, _border: a, __portal: o } = e,
          { props: s, children: c } = js(e),
          l = lc(s),
          u = Ns(e),
          d = ic(e),
          f = M(null),
          p = t ?? f,
          m = {
            "data-framer-component-type": e.componentType ?? `Frame`,
            "data-framer-cursor": d,
            "data-framer-highlight": d === `pointer` || void 0,
            "data-layoutid": u,
            "data-framer-offset-parent-id": _b(e)[`data-framer-offset-parent-id`],
          };
        !uc(e) && n && (_b(m)[`data-framer-name`] = n);
        let [h, g] = cc(s),
          _ = sc(s),
          v = bs(_),
          y = r && !(g && !v && cs(_)) ? r : void 0;
        (y ? (l.transformTemplate ||= Ms(r)) : (l.transformTemplate ||= void 0),
          Object.assign(m, ks(y, s.style)),
          zs(e, p));
        let b = Jo(e),
          x = dc(s, _, g, S(Jb)),
          C = vs(
            /* @__PURE__ */ k(w, {
              children: [
                b
                  ? /* @__PURE__ */ O(Wo, {
                      alt: e.alt ?? ``,
                      image: b,
                      containerSize: g ?? void 0,
                      nodeId: e.id && As(e.id),
                      layoutId: u,
                    })
                  : null,
                c,
                /* @__PURE__ */ O(Ko, { ...a, border: i, layoutId: u }),
              ],
            }),
            x
          ),
          T = Ss(e.as),
          E = xs(b);
        return (
          e.fitImageDimension &&
            E &&
            ((h[e.fitImageDimension] = `auto`), (h.aspectRatio = E.width / E.height)),
          /* @__PURE__ */ k(T, { ...m, ...l, layoutId: u, style: h, ref: p, children: [C, o] })
        );
      })),
      (_x = /* @__PURE__ */ Ds(
        /* @__PURE__ */ T(function (e, t) {
          let { visible: n = !0 } = e;
          return n ? /* @__PURE__ */ O(gx, { ...e, ref: t }) : null;
        })
      )),
      (vx = `__LAYOUT_TREE_ROOT`),
      (yx = /* @__PURE__ */ f.createContext({
        schedulePromoteTree: () => {},
        scheduleProjectionDidUpdate: () => {},
        initLead: () => {},
      })),
      (bx = class extends D {
        shouldAnimate = !1;
        transition;
        lead;
        follow;
        scheduledPromotion = !1;
        scheduledDidUpdate = !1;
        getSnapshotBeforeUpdate() {
          if (!this.scheduledPromotion || !this.lead || !this.follow) return null;
          let e = this.lead?.layoutMaybeMutated && !this.shouldAnimate;
          return (
            this.lead.projectionNodes.forEach((t) => {
              t?.promote({
                needsReset: e,
                transition: this.shouldAnimate ? this.transition : void 0,
                preserveFollowOpacity:
                  t.options.layoutId === `__LAYOUT_TREE_ROOT` && !this.follow?.isExiting,
              });
            }),
            this.shouldAnimate
              ? (this.follow.layoutMaybeMutated = !0)
              : this.scheduleProjectionDidUpdate(),
            (this.lead.layoutMaybeMutated = !1),
            (this.transition = void 0),
            (this.scheduledPromotion = !1),
            null
          );
        }
        componentDidUpdate() {
          if (!this.lead) return null;
          this.scheduledDidUpdate &&= (this.lead.rootProjectionNode?.root?.didUpdate(), !1);
        }
        scheduleProjectionDidUpdate = () => {
          this.scheduledDidUpdate = !0;
        };
        schedulePromoteTree = (e, t, n) => {
          ((this.follow = this.lead),
            (this.shouldAnimate = n),
            (this.lead = e),
            (this.transition = t),
            (this.scheduledPromotion = !0));
        };
        initLead = (e, t) => {
          ((this.follow = this.lead),
            (this.lead = e),
            this.follow && t && (this.follow.layoutMaybeMutated = !0));
        };
        sharedLayoutContext = {
          schedulePromoteTree: this.schedulePromoteTree,
          scheduleProjectionDidUpdate: this.scheduleProjectionDidUpdate,
          initLead: this.initLead,
        };
        render() {
          return /* @__PURE__ */ O(yx.Provider, {
            value: this.sharedLayoutContext,
            children: this.props.children,
          });
        }
      }),
      (xx = { width: `100%`, height: `100%`, backgroundColor: `none` }),
      (Sx = class {
        sharedIntersectionObserver;
        callbacks = /* @__PURE__ */ new WeakMap();
        constructor(e) {
          this.sharedIntersectionObserver = new IntersectionObserver(
            this.intersectionObserverCallback.bind(this),
            e
          );
        }
        intersectionObserverCallback(e, t) {
          for (let n of e) {
            let e = this.callbacks.get(n.target);
            e && e(n, t);
          }
        }
        observeElementWithCallback(e, t) {
          this.sharedIntersectionObserver &&
            (this.sharedIntersectionObserver.observe(e), this.callbacks.set(e, t));
        }
        unobserve(e) {
          this.sharedIntersectionObserver &&
            (this.sharedIntersectionObserver.unobserve(e), this.callbacks.delete(e));
        }
        get root() {
          return this.sharedIntersectionObserver?.root;
        }
      }),
      (Cx = /* @__PURE__ */ _(/* @__PURE__ */ new Map())),
      (wx = typeof IntersectionObserver > `u` ? Dt : yc),
      (Tx = /* @__PURE__ */ Array(100)
        .fill(void 0)
        .map((e, t) => t * 0.01)),
      (Ex = /* @__PURE__ */ f.createContext(null)),
      (Dx = class extends D {
        layoutMaybeMutated = !1;
        projectionNodes = /* @__PURE__ */ new Map();
        rootProjectionNode;
        isExiting;
        componentDidMount() {
          this.props.isLead &&
            this.props.sharedLayoutContext.initLead(this, !!this.props.animatesLayout);
        }
        shouldComponentUpdate(e) {
          let {
            isLead: t,
            isExiting: n,
            isOverlayed: r,
            animatesLayout: i,
            transition: a,
            sharedLayoutContext: o,
          } = e;
          if (((this.isExiting = n), t === void 0)) return !0;
          let s = !this.props.isLead && t,
            c = this.props.isExiting && !n,
            l = s || c,
            u = !!this.props.isLead && !t,
            d = this.props.isOverlayed !== r;
          return (
            (l || u) && this.projectionNodes.forEach((e) => e?.willUpdate()),
            l ? o.schedulePromoteTree(this, a, !!i) : d && o.scheduleProjectionDidUpdate(),
            !!l && !!i
          );
        }
        shouldPreserveFollowOpacity = (e) =>
          e.options.layoutId === `__LAYOUT_TREE_ROOT` && !this.props.isExiting;
        switchLayoutGroupContext = {
          register: (e) => this.addChild(e),
          deregister: (e) => this.removeChild(e),
          transition:
            this.props.isLead !== void 0 && this.props.animatesLayout
              ? this.props.transition
              : void 0,
          shouldPreserveFollowOpacity: this.shouldPreserveFollowOpacity,
        };
        addChild(e) {
          let t = e.options.layoutId;
          t && (this.projectionNodes.set(t, e), this.setRootChild(e));
        }
        setRootChild(e) {
          if (!this.rootProjectionNode) return (this.rootProjectionNode = e);
          this.rootProjectionNode =
            this.rootProjectionNode.depth < e.depth ? this.rootProjectionNode : e;
        }
        removeChild(e) {
          let t = e.options.layoutId;
          t && this.projectionNodes.delete(t);
        }
        render() {
          return /* @__PURE__ */ O(He.Provider, {
            value: this.switchLayoutGroupContext,
            children: this.props.children,
          });
        }
      }),
      (Ox = (e) => {
        let t = f.useContext(yx);
        return /* @__PURE__ */ O(Dx, { ...e, sharedLayoutContext: t });
      }),
      (kx = /* @__PURE__ */ f.createContext(!0)),
      (Ax = /* @__PURE__ */ _({ register: () => {}, deregister: () => {} })),
      (jx = ({ isCurrent: e, isOverlayed: t, children: n }) => {
        let r = wc(),
          i = C(
            (e) => {
              r.has(e)
                ? console.warn(`NavigationTargetWrapper: already registered`)
                : r.set(e, void 0);
            },
            [r]
          ),
          a = C(
            (e) => {
              (r.get(e)?.(), r.delete(e));
            },
            [r]
          ),
          o = M({ register: i, deregister: a }).current;
        return (
          h(
            () => (
              r.forEach((n, i) => {
                let a = i(e, t);
                r.set(i, Ye(a) ? a : void 0);
              }),
              () => {
                r.forEach((e, t) => {
                  e && (e(), r.set(t, void 0));
                });
              }
            ),
            [e, t, r]
          ),
          /* @__PURE__ */ O(Ax.Provider, { value: o, children: n })
        );
      }),
      (Mx = /* @__PURE__ */ f.memo(function ({
        isLayeredContainer: e,
        isCurrent: t,
        isPrevious: n,
        isOverlayed: r = !1,
        visible: i,
        transitionProps: a,
        children: o,
        backdropColor: s,
        onTapBackdrop: c,
        backfaceVisible: l,
        exitBackfaceVisible: u,
        animation: d,
        exitAnimation: f,
        instant: p,
        initialProps: m,
        exitProps: g,
        position: _ = { top: 0, right: 0, bottom: 0, left: 0 },
        withMagicMotion: v,
        index: y,
        areMagicMotionLayersPresent: b,
        id: x,
        isInitial: C,
      }) {
        let w = se(),
          T = S(Pe),
          { persistLayoutIdCache: E } = S(db),
          D = M({
            wasCurrent: void 0,
            wasPrevious: !1,
            wasBeingRemoved: !1,
            wasReset: !0,
            origins: Dc({}, m, a),
          }),
          A = M(null),
          j = T !== null && !T.isPresent;
        (t && D.current.wasCurrent === void 0 && E(),
          h(() => {
            if (e || !w) return;
            if (j) {
              D.current = { ...D.current, wasBeingRemoved: j };
              return;
            }
            let { wasPrevious: r, wasCurrent: i } = D.current,
              o = (t && !i) || (!j && D.current.wasBeingRemoved && t),
              s = n && !r,
              c = Dc(D.current.origins, m, a),
              l = D.current.wasReset;
            (o || s
              ? (w.stop(), w.start({ zIndex: y, ...c, ...a }), (l = !1))
              : l === !1 && (w.stop(), w.set({ zIndex: y, ...Nx, opacity: 0 }), (l = !0)),
              (D.current = {
                wasCurrent: !!t,
                wasPrevious: !!n,
                wasBeingRemoved: !1,
                wasReset: l,
                origins: c,
              }));
          }, [t, n, j]));
        let N = p ? { type: !1 } : `velocity` in d ? { ...d, velocity: 0 } : d,
          P = p ? { type: !1 } : f || d,
          F = { ..._ };
        ((F.left === void 0 || F.right === void 0) && (F.width = `auto`),
          (F.top === void 0 || F.bottom === void 0) && (F.height = `auto`));
        let I = (Oc(a) || Oc(m)) && (e || t || n) ? 1200 : void 0,
          ee = { ...Nx, ...D.current.origins },
          te = e
            ? {
                initial: { ...ee, ...m },
                animate: { ...ee, ...a, transition: N },
                exit: { ...ee, ...g, transition: d },
              }
            : { animate: w, exit: { ...ee, ...g, transition: P } },
          ne = !(j || b === !1),
          re = !!t && ne,
          ie = t && C;
        return /* @__PURE__ */ k(_x, {
          "data-framer-component-type": `NavigationContainerWrapper`,
          width: `100%`,
          height: `100%`,
          style: {
            position: `absolute`,
            transformStyle: `flat`,
            backgroundColor: `transparent`,
            overflow: `hidden`,
            zIndex: e || j || (t && v) ? y : void 0,
            pointerEvents: void 0,
            visibility: i ? `visible` : `hidden`,
            perspective: I,
          },
          children: [
            e &&
              /* @__PURE__ */ O(_x, {
                width: `100%`,
                height: `100%`,
                "data-framer-component-type": `NavigationContainerBackdrop`,
                transition: d,
                initial: { opacity: p && i ? 1 : 0 },
                animate: { opacity: 1 },
                exit: { opacity: 0 },
                backgroundColor: s || `transparent`,
                onTap: j ? void 0 : c,
              }),
            /* @__PURE__ */ O(_x, {
              ...F,
              ...te,
              transition: {
                default: N,
                originX: { type: !1 },
                originY: { type: !1 },
                originZ: { type: !1 },
              },
              backgroundColor: `transparent`,
              backfaceVisible: j ? u : l,
              "data-framer-component-type": `NavigationContainer`,
              "data-framer-is-current-navigation-target": !!t,
              style: { pointerEvents: void 0, opacity: ie || e || (t && v) ? 1 : 0 },
              "data-is-present": ne ? void 0 : !1,
              ref: A,
              children: /* @__PURE__ */ O(Ex.Provider, {
                value: A,
                children: /* @__PURE__ */ O(kx.Provider, {
                  value: re,
                  children: /* @__PURE__ */ O(jx, {
                    isCurrent: re,
                    isOverlayed: r,
                    children: /* @__PURE__ */ O(Ox, {
                      isLead: t,
                      animatesLayout: !!v,
                      transition: N,
                      isExiting: !ne,
                      isOverlayed: r,
                      id: x,
                      children: o,
                    }),
                  }),
                }),
              }),
            }),
          ],
        });
      }, Ec)),
      (Nx = {
        x: 0,
        y: 0,
        z: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: 0,
        scale: 1,
        scaleX: 1,
        scaleY: 1,
        scaleZ: 1,
        skew: 0,
        skewX: 0,
        skewY: 0,
        originX: 0.5,
        originY: 0.5,
        originZ: 0,
        opacity: 1,
      }),
      (Px = class {
        warning = () => {
          Pa(`The Navigator API is only available inside of Framer: https://www.framer.com/`);
        };
        goBack = () => this.warning();
        instant = () => this.warning();
        fade = () => this.warning();
        push = () => this.warning();
        modal = () => this.warning();
        overlay = () => this.warning();
        flip = () => this.warning();
        customTransition = () => this.warning();
        magicMotion = () => this.warning();
      }),
      (Fx = /* @__PURE__ */ _(/* @__PURE__ */ new Px())),
      (Ix = {
        Fade: { exit: { opacity: 0 }, enter: { opacity: 0 } },
        PushLeft: { exit: { x: `-30%` }, enter: { x: `100%` } },
        PushRight: { exit: { x: `30%` }, enter: { x: `-100%` } },
        PushUp: { exit: { y: `-30%` }, enter: { y: `100%` } },
        PushDown: { exit: { y: `30%` }, enter: { y: `-100%` } },
        Instant: { animation: { type: !1 }, enter: { opacity: 0 } },
        Modal: {
          overCurrentContext: !0,
          goBackOnTapOutside: !0,
          position: { center: !0 },
          enter: { opacity: 0, scale: 1.2 },
        },
        OverlayLeft: {
          overCurrentContext: !0,
          goBackOnTapOutside: !0,
          position: { right: 0, top: 0, bottom: 0 },
          enter: { x: `100%` },
        },
        OverlayRight: {
          overCurrentContext: !0,
          goBackOnTapOutside: !0,
          position: { left: 0, top: 0, bottom: 0 },
          enter: { x: `-100%` },
        },
        OverlayUp: {
          overCurrentContext: !0,
          goBackOnTapOutside: !0,
          position: { bottom: 0, left: 0, right: 0 },
          enter: { y: `100%` },
        },
        OverlayDown: {
          overCurrentContext: !0,
          goBackOnTapOutside: !0,
          position: { top: 0, left: 0, right: 0 },
          enter: { y: `-100%` },
        },
        FlipLeft: { backfaceVisible: !1, exit: { rotateY: -180 }, enter: { rotateY: 180 } },
        FlipRight: { backfaceVisible: !1, exit: { rotateY: 180 }, enter: { rotateY: -180 } },
        FlipUp: { backfaceVisible: !1, exit: { rotateX: 180 }, enter: { rotateX: -180 } },
        FlipDown: { backfaceVisible: !1, exit: { rotateX: -180 }, enter: { rotateX: 180 } },
        MagicMotion: { withMagicMotion: !0 },
      }),
      (Lx = () => ({
        current: -1,
        previous: -1,
        currentOverlay: -1,
        previousOverlay: -1,
        visualIndex: 0,
        overlayItemId: 0,
        historyItemId: 0,
        history: [],
        overlayStack: [],
        containers: {},
        containerIndex: {},
        containerVisualIndex: {},
        containerIsRemoved: {},
        transitionForContainer: {},
        previousTransition: null,
      })),
      (Rx = /* @__PURE__ */ J_(Nx)),
      (zx = /* @__PURE__ */ f.createContext(void 0)),
      (Bx = /* @__PURE__ */ f.createContext(void 0)),
      (Vx = /* @__PURE__ */ (() => {
        class e extends D {
          #e = null;
          state = Lx();
          static defaultProps = { enabled: !0 };
          static contextType = zx;
          constructor(e) {
            super(e);
            let t = this.props.children;
            if (!t || !Zo(t) || !Xo(t)) return;
            let n = { ...Ix.Instant },
              r = {
                type: `add`,
                key: t.key?.toString() || `stack-${this.state.historyItemId + 1}`,
                transition: n,
                component: t,
              },
              i = Mc(this.state, r);
            i && (this.state = i);
          }
          componentDidMount() {
            let e = this.state.history[this.state.current];
            e && this.context?.(e.key);
          }
          UNSAFE_componentWillReceiveProps(e) {
            let t = e.children;
            if (!Zo(t) || !Xo(t)) return;
            let n = t.key?.toString();
            n &&
              (this.state.history.length === 0
                ? this.#i(t, Ix.Instant)
                : this.#r({ type: `update`, key: n, component: t }));
          }
          componentWillUnmount() {
            this.props.resetProjection?.();
          }
          #t(e) {
            let { current: t, previous: n, currentOverlay: r, previousOverlay: i } = this.state;
            return e.overCurrentContext
              ? { current: r, previous: i, history: this.state.overlayStack }
              : { current: t, previous: n, history: this.state.history };
          }
          #n() {
            return globalThis.event ? this.#e === globalThis.event.timeStamp : !1;
          }
          #r = (e) => {
            if (!this.props.enabled && this.state.history.length > 0) return;
            let t = Mc(this.state, e);
            if (!t) return;
            let { skipLayoutAnimation: n } = this.props,
              r = t.history[t.current],
              i =
                (e.type === `add` && e.transition.withMagicMotion) ||
                (e.type === `forward` && r?.transition.withMagicMotion) ||
                (e.type === `remove` && !!t.previousTransition),
              a = () => {
                (this.setState(t), r?.key && this.context?.(r.key));
              };
            n && !i ? n(a) : a();
          };
          #i(e, t, n) {
            if (
              this.#n() ||
              ((this.#e = globalThis.event?.timeStamp || null), !e || !Zo(e) || !Xo(e))
            )
              return;
            let r = { ...t, ...n };
            if (r.overCurrentContext)
              return this.#r({ type: `addOverlay`, transition: r, component: e });
            let i = e.key?.toString() || `stack-${this.state.historyItemId + 1}`;
            this.#r({ type: `add`, key: i, transition: r, component: e });
          }
          goBack = () => {
            if (!this.#n())
              return (
                (this.#e = globalThis.event?.timeStamp || null),
                this.state.currentOverlay === -1
                  ? this.#r({ type: `remove` })
                  : this.#r({ type: `removeOverlay` })
              );
          };
          instant(e) {
            this.#i(e, Ix.Instant, void 0);
          }
          fade(e, t) {
            this.#i(e, Ix.Fade, t);
          }
          push(e, t) {
            this.#i(e, kc(t), t);
          }
          modal(e, t) {
            this.#i(e, Ix.Modal, t);
          }
          overlay(e, t) {
            this.#i(e, Ac(t), t);
          }
          flip(e, t) {
            this.#i(e, jc(t), t);
          }
          magicMotion(e, t) {
            this.#i(e, Ix.MagicMotion, t);
          }
          customTransition(e, t) {
            this.#i(e, t);
          }
          render() {
            let e = this.#t({ overCurrentContext: !1 }),
              t = this.#t({ overCurrentContext: !0 }),
              n = qc(t),
              r = t.current > -1,
              i = this.state.history.length === 1,
              a = [];
            for (let [t, n] of Object.entries(this.state.containers)) {
              let o = this.state.containerIndex[t];
              H(o !== void 0, `Container's index must be registered`);
              let s = this.state.containerVisualIndex[t];
              H(s !== void 0, `Container's visual index must be registered`);
              let c = this.state.containerIsRemoved[t],
                l = this.state.history[o],
                u = this.state.transitionForContainer[t],
                d = o === this.state.current,
                f = o === this.state.previous,
                p = !d && c,
                m = l?.transition?.withMagicMotion || (d && !!this.state.previousTransition);
              a.push(
                /* @__PURE__ */ O(
                  Mx,
                  {
                    id: t,
                    index: s,
                    isInitial: i,
                    isCurrent: d,
                    isPrevious: f,
                    isOverlayed: r,
                    visible: d || f,
                    position: l?.transition?.position,
                    instant: rl(o, e),
                    transitionProps: u,
                    animation: nl(o, e),
                    backfaceVisible: el(o, e),
                    exitAnimation: l?.transition?.animation,
                    exitBackfaceVisible: l?.transition?.backfaceVisible,
                    exitProps: l?.transition?.enter,
                    withMagicMotion: m,
                    areMagicMotionLayersPresent: !p && void 0,
                    children: /* @__PURE__ */ O(fc, {
                      children: al({ component: n, transition: l?.transition }),
                    }),
                  },
                  t
                )
              );
            }
            let o = this.state.overlayStack.map((e, n) =>
              /* @__PURE__ */ O(
                Mx,
                {
                  isLayeredContainer: !0,
                  isCurrent: n === this.state.currentOverlay,
                  position: e.transition.position,
                  initialProps: $c(n, t),
                  transitionProps: tl(n, t),
                  instant: rl(n, t, !0),
                  animation: nl(n, t),
                  exitProps: e.transition.enter,
                  visible: il(n, t),
                  backdropColor: Zc(e.transition),
                  backfaceVisible: Qc(n, t),
                  onTapBackdrop: ol(e.transition, this.goBack),
                  index: this.state.current + 1 + n,
                  children: al({ component: e.component, transition: e.transition }),
                },
                e.key
              )
            );
            return /* @__PURE__ */ O(_x, {
              "data-framer-component-type": `NavigationRoot`,
              top: 0,
              left: 0,
              width: `100%`,
              height: `100%`,
              position: `relative`,
              style: {
                overflow: `hidden`,
                backgroundColor: `unset`,
                pointerEvents: void 0,
                ...this.props.style,
              },
              children: /* @__PURE__ */ O(Fx.Provider, {
                value: this,
                children: /* @__PURE__ */ k(Bx.Provider, {
                  value: i,
                  children: [
                    /* @__PURE__ */ O(Mx, {
                      isLayeredContainer: !0,
                      position: void 0,
                      initialProps: {},
                      instant: !1,
                      transitionProps: Jc(n),
                      animation: Yc(n),
                      backfaceVisible: Xc(n),
                      visible: !0,
                      backdropColor: void 0,
                      onTapBackdrop: void 0,
                      index: 0,
                      children: /* @__PURE__ */ O(Do, {
                        children: /* @__PURE__ */ O(bx, {
                          children: /* @__PURE__ */ O(Ie, {
                            presenceAffectsLayout: !1,
                            children: a,
                          }),
                        }),
                      }),
                    }),
                    /* @__PURE__ */ O(Ie, { children: o }),
                  ],
                }),
              }),
            });
          }
        }
        return e;
      })()),
      (Hx = { stiffness: 500, damping: 50, restDelta: 1, type: `spring` }),
      (Ux = /* @__PURE__ */ Ds(/* @__PURE__ */ f.forwardRef(sl))),
      (Wx = /* @__PURE__ */ (function (e) {
        return (
          (e.Boolean = `boolean`),
          (e.Number = `number`),
          (e.MotionValue = `motionvalue`),
          (e.Dimension = `dimension`),
          (e.String = `string`),
          (e.RichText = `richtext`),
          (e.FusedNumber = `fusednumber`),
          (e.Enum = `enum`),
          (e.SegmentedEnum = `segmentedenum`),
          (e.Color = `color`),
          (e.Image = `image`),
          (e.ResponsiveImage = `responsiveimage`),
          (e.File = `file`),
          (e.ComponentInstance = `componentinstance`),
          (e.Slot = `slot`),
          (e.Array = `array`),
          (e.EventHandler = `eventhandler`),
          (e.ChangeHandler = `changehandler`),
          (e.Transition = `transition`),
          (e.BoxShadow = `boxshadow`),
          (e.Link = `link`),
          (e.Date = `date`),
          (e.Object = `object`),
          (e.Font = `font`),
          (e.PageScope = `pagescope`),
          (e.ScrollSectionRef = `scrollsectionref`),
          (e.Ref = `ref`),
          (e.CustomCursor = `customcursor`),
          (e.Border = `border`),
          (e.Cursor = `cursor`),
          (e.Padding = `padding`),
          (e.BorderRadius = `borderradius`),
          (e.Gap = `gap`),
          (e.CollectionReference = `collectionreference`),
          (e.MultiCollectionReference = `multicollectionreference`),
          (e.TrackingId = `trackingid`),
          (e.VectorSetItem = `vectorsetitem`),
          (e.LinkRelValues = `linkrelvalues`),
          (e.Location = `location`),
          (e.SharedType = `sharedtype`),
          e
        );
      })({})),
      (Gx = /* @__PURE__ */ Symbol.for(`framer.sharedEnum`)),
      (Kx = `optional`),
      (qx = `outputControls`),
      (Jx = (e, t) => Object.prototype.hasOwnProperty.call(e, t)),
      (Yx = /* @__PURE__ */ Symbol(`private`)),
      (Xx = /* @__PURE__ */ (() => {
        function e(e = {}, t = !1, n = !0) {
          let r = {
              [Yx]: {
                makeAnimatables: t,
                observeAnimatables: n,
                observers: new Ry(),
                reset() {
                  for (let t in i)
                    if (Jx(i, t)) {
                      let n = Jx(e, t) ? _b(e)[t] : void 0;
                      n === void 0 ? delete i[t] : (i[t] = n);
                    }
                },
                transactions: /* @__PURE__ */ new Set(),
              },
            },
            i = new Proxy(r, Qx);
          return (Object.assign(i, e), i);
        }
        return (
          (e.resetObject = (e) => e[Yx].reset()),
          (e.addObserver = (e, t) => e[Yx].observers.add(t)),
          e
        );
      })()),
      (Zx = class {
        set = (e, t, n, r) => {
          if (t === Yx) return !1;
          let i = e[Yx],
            a,
            o;
          if (
            (Ia(n) ? ((a = n), (o = a.get())) : (o = n),
            i.makeAnimatables &&
              typeof n != `function` &&
              typeof n != `object` &&
              !a &&
              (a = zy(n)),
            i.observeAnimatables && a)
          ) {
            let e = i.transactions;
            a.onUpdate({
              update: (t, n) => {
                (n && e.add(n), i.observers.notify({ value: r }, n));
              },
              finish: (t) => {
                e.delete(t) && i.observers.finishTransaction(t);
              },
            });
          }
          let s = !1,
            c = !0,
            l = _b(e)[t];
          if (l !== void 0) {
            Ia(l) ? ((c = l.get() !== o), l.set(o)) : ((c = l !== o), (_b(e)[t] = o));
            let n = typeof o == `object` && !!o;
            ((Array.isArray(o) || n) && (c = !0), (s = !0));
          } else (a && (n = a), (s = Reflect.set(e, t, n)));
          return (c && i.observers.notify({ value: r }), s);
        };
        get = (e, t, n) => {
          if (t === Yx) return _b(e)[t];
          let r = Reflect.get(e, t, n);
          return typeof r == `function` ? r.bind(n) : r;
        };
        deleteProperty(e, t) {
          let n = Reflect.deleteProperty(e, t);
          return (e[Yx].observers.notify({ value: e }), n);
        }
        ownKeys(e) {
          let t = Reflect.ownKeys(e),
            n = t.indexOf(Yx);
          return (n !== -1 && t.splice(n, 1), t);
        }
        getOwnPropertyDescriptor(e, t) {
          if (t !== Yx) return Reflect.getOwnPropertyDescriptor(e, t);
        }
      }),
      (Qx = /* @__PURE__ */ new Zx()),
      ($x = /* @__PURE__ */ (() => {
        function e(t = {}) {
          let n = Xx(t, !1, !1);
          return (e.addData(n), n);
        }
        return (
          (e._stores = []),
          (e.addData = (t) => {
            e._stores.push(t);
          }),
          (e.reset = () => {
            e._stores.forEach((e) => Xx.resetObject(e));
          }),
          (e.addObserver = (e, t) => Xx.addObserver(e, t)),
          e
        );
      })()),
      (eS = { update: 0 }),
      (tS = /* @__PURE__ */ f.createContext({ update: NaN })),
      (nS = class extends D {
        observers = [];
        state = eS;
        taskAdded = !1;
        frameTask = () => {
          (this.setState({ update: this.state.update + 1 }), (this.taskAdded = !1));
        };
        observer = () => {
          this.taskAdded || ((this.taskAdded = !0), lb.addFrameTask(this.frameTask));
        };
        componentWillUnmount() {
          (this.observers.map((e) => e()), $x.reset());
        }
        render() {
          let { children: e } = this.props;
          return (
            this.observers.map((e) => e()),
            (this.observers = []),
            $x._stores.forEach((e) => {
              let t = $x.addObserver(e, this.observer);
              this.observers.push(t);
            }),
            /* @__PURE__ */ O(tS.Provider, { value: { ...this.state }, children: e })
          );
        }
      }),
      (rS = `__framer__`),
      (iS = 10),
      (aS = /* @__PURE__ */ f.createContext(void 0)),
      (oS = /* @__PURE__ */ f.createContext(void 0)),
      (sS = `ssr-variant`),
      (cS = `ssr-variant-group-separator`),
      (lS = /* @__PURE__ */ f.forwardRef(function (e, t) {
        let n = Al(t),
          r = f.useContext(oS),
          i = f.useSyncExternalStore(Mt, Pt, Nt),
          a = Ao(() => (i ? (hr() ? 1 : 2) : 0)),
          o = f.useContext(aS);
        return Ni(() => {
          let { breakpoint: t, overrides: i, children: s, ...c } = e;
          if (!o)
            return (
              console.warn(`PropertyOverrides is missing GeneratedComponentContext`),
              n(s, c)
            );
          let { primaryVariantId: l, variantClassNames: u } = o,
            d = r?.primaryVariantId === l ? r?.variants : void 0;
          switch (a) {
            case 0:
              return n(s, Rl(t, c, i));
            case 1:
              return Nl(i, s, c, u, l, d, n, t);
            case 2:
              return Nl(i, s, c, u, l, d, kl, void 0);
            default:
              U(a);
          }
        }, [o, r, n, e, a]);
      })),
      (uS = /* @__PURE__ */ Hb(lS, `.${sS} { display: contents }`, `PropertyOverrides`)),
      (dS = `default`),
      (fS = /* @__PURE__ */ new Set([dS])),
      (pS = class {
        entries = /* @__PURE__ */ new Map();
        set(e, t, n, r) {
          switch (t) {
            case `transformTemplate`:
              (H(typeof n == `string`, `transformTemplate must be a string, received: ${n}`),
                this.setHash(e, r, { transformTemplate: n, legacy: !0 }));
              break;
            case `initial`:
            case `animate`:
              (H(typeof n == `object`, `${t} must be a valid object, received: ${n}`),
                this.setHash(e, r, { [t]: n, legacy: !0 }));
          }
        }
        setHash(e, t = dS, n) {
          let r = this.entries.get(e) ?? {},
            i = r[t] ?? {};
          ((r[t] = n === null ? null : { ...i, ...n }), this.entries.set(e, r));
        }
        #e = {};
        variantHash(e, t) {
          if (e === t?.primaryVariantId) return dS;
          let n = this.#e[e];
          if (n) return n;
          let r = t?.variantClassNames[e];
          return r ? (this.#e[e] = Pl(r)) : dS;
        }
        setAll(e, t = fS, n, r) {
          if (n === null) {
            for (let n of t) this.setHash(e, this.variantHash(n, r), null);
            return;
          }
          let i = Ye(n.transformTemplate) ? n.transformTemplate?.({}, hS) : void 0,
            a = n.__framer__presenceInitial ?? n.initial,
            o = n.__framer__presenceAnimate ?? n.animate,
            s = {
              initial: V(a) ? a : void 0,
              animate: V(o) ? o : void 0,
              transformTemplate: z(i) ? i : void 0,
            };
          for (let n of t) this.setHash(e, this.variantHash(n, r), s);
        }
        clear() {
          this.entries.clear();
        }
        toObject() {
          return Object.fromEntries(this.entries);
        }
      }),
      (mS = /* @__PURE__ */ new pS()),
      (hS = `__Appear_Animation_Transform__`),
      (gS = `data-framer-appear-id`),
      (_S = `data-framer-appear-animation`),
      (vS = (e) => {
        if (No())
          return {
            animate: Bl(e.animate) ? e.animate : void 0,
            initial: Bl(e.initial) ? e.initial : void 0,
            exit: void 0,
          };
      }),
      (yS = [
        `opacity`,
        `x`,
        `y`,
        `scale`,
        `rotate`,
        `rotateX`,
        `rotateY`,
        `skewX`,
        `skewY`,
        `transformPerspective`,
      ]),
      (bS = (e) => ({
        x: _e(e?.x ?? 0),
        y: _e(e?.y ?? 0),
        opacity: _e(e?.opacity ?? 1),
        scale: _e(e?.scale ?? 1),
        rotate: _e(e?.rotate ?? 0),
        rotateX: _e(e?.rotateX ?? 0),
        rotateY: _e(e?.rotateY ?? 0),
        skewX: _e(e?.skewX ?? 0),
        skewY: _e(e?.skewY ?? 0),
        transformPerspective: _e(e?.transformPerspective ?? 0),
      })),
      (xS = {
        x: 0,
        y: 0,
        scale: 1,
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        skewX: 0,
        skewY: 0,
        transformPerspective: 0,
      }),
      (SS = /* @__PURE__ */ Object.freeze({ willChange: `transform` })),
      (CS = /* @__PURE__ */ Object.freeze({})),
      (wS = /* @__PURE__ */ new Set([
        `loopEffectEnabled`,
        `loopTransition`,
        `loop`,
        `loopRepeatType`,
        `loopRepeatDelay`,
        `loopPauseOffscreen`,
      ])),
      (TS = () => {
        let e = M();
        return (
          h(
            () => () => {
              clearTimeout(e.current);
            },
            []
          ),
          async (t) =>
            new Promise((n) => {
              e.current = setTimeout(() => {
                n(!0);
              }, t * 1e3);
            })
        );
      }),
      (ES = /* @__PURE__ */ new Set([
        `speed`,
        `adjustPosition`,
        `offset`,
        `parallaxTransformEnabled`,
      ])),
      (DS = /* @__PURE__ */ new Set([`presenceInitial`, `presenceAnimate`, `presenceExit`])),
      (OS = 1),
      (kS = 4),
      (AS = /* @__PURE__ */ new Set([
        `threshold`,
        `animateOnce`,
        `opacity`,
        `targetOpacity`,
        `x`,
        `y`,
        `scale`,
        `transition`,
        `rotate`,
        `rotateX`,
        `rotateY`,
        `perspective`,
        `enter`,
        `exit`,
        `animate`,
        `styleAppearEffectEnabled`,
        `targets`,
        `scrollDirection`,
      ])),
      (jS = [`animate`, `animate`]),
      (MS = { inputRange: [], outputRange: [] }),
      (NS = /* @__PURE__ */ new Set([
        `transformViewportThreshold`,
        `styleTransformEffectEnabled`,
        `transformTargets`,
        `spring`,
        `transformTrigger`,
      ])),
      (PS = (e, t) => {
        let n = e?.[0]?.target;
        return t ? { opacity: n?.opacity ?? 1 } : n;
      }),
      (FS = () => ({
        opacity: [],
        x: [],
        y: [],
        scale: [],
        rotate: [],
        rotateX: [],
        rotateY: [],
        skewX: [],
        skewY: [],
        transformPerspective: [],
      })),
      (IS = [0, 1]),
      (LS = { parallax: ES, styleAppear: AS, styleTransform: NS, loop: wS, presence: DS }),
      (RS = /* @__PURE__ */ J_(LS)),
      (zS = (e) => e.reduce((e, t) => (e += t), 0)),
      (BS = (e) => e.reduce((e, t) => (e *= t), 1)),
      (VS = `current`),
      (HS = (e) =>
        f.forwardRef((t, n) => {
          let r = !Ge(e);
          if (t.__withFX) {
            let i = { ...t };
            return (
              r || Reflect.deleteProperty(i, `__withFX`),
              /* @__PURE__ */ O(e, { ...i, animate: void 0, initial: void 0, exit: void 0, ref: n })
            );
          }
          let i = vS(t);
          if (i) return /* @__PURE__ */ O(e, { ...lu(t).forwardedProps, ...i, ref: n });
          let {
              parallax: a = {},
              styleAppear: o = {},
              styleTransform: s = {},
              presence: c = {},
              loop: l = {},
              forwardedProps: u,
              targetOpacityValue: d,
              withPerspective: p,
              inSmartComponent: m = !1,
            } = lu(t),
            h = gc(n),
            { values: g, style: _ } = Yl(
              c,
              h,
              m,
              $e(d) ? t.style : { ...t.style, opacity: void 0 },
              t[ne]
            ),
            { values: v, style: y } = Gl(a, h, t.style?.visibility),
            { values: b, style: x } = su(s, h),
            { values: S, style: C } = ru(o, h),
            { values: w, style: T } = Ul(l, h),
            E = f.useMemo(() => {
              let e = new Ee(d ?? 1);
              return {
                scale: [S.scale, w.scale, g.scale, b.scale],
                opacity: [S.opacity, w.opacity, g.opacity, e, b.opacity],
                x: [S.x, w.x, g.x, b.x],
                y: [S.y, w.y, v.y, g.y, b.y],
                rotate: [S.rotate, w.rotate, g.rotate, b.rotate],
                rotateX: [S.rotateX, w.rotateX, g.rotateX, b.rotateX],
                rotateY: [S.rotateY, w.rotateY, g.rotateY, b.rotateY],
                skewX: [S.skewX, w.skewX, g.skewX, b.skewX],
                skewY: [S.skewY, w.skewY, g.skewY, b.skewY],
                transformPerspective: [b.transformPerspective, S.transformPerspective],
              };
            }, [d, b, v, S, w, g]);
          du(t.style, E);
          let D = Se(E.scale, BS),
            k = Se(E.opacity, BS),
            A = Se(E.x, zS),
            j = Se(E.y, zS),
            M = Se(E.rotate, zS),
            N = Se(E.rotateX, zS),
            P = Se(E.rotateY, zS),
            F = Se(E.skewX, zS),
            I = Se(E.skewY, zS),
            ee = Se(E.transformPerspective, zS),
            { drag: te, dragConstraints: re } = u;
          Fs(te && uu(re) ? re : void 0);
          let ie = {
            opacity: k,
            scale: D,
            x: A,
            y: j,
            rotate: M,
            rotateX: N,
            rotateY: P,
            skewX: F,
            skewY: I,
          };
          $e(p) && (ie.transformPerspective = ee);
          let ae = fu(t.animate) ? t.animate : void 0,
            oe = fu(t.initial) ? t.initial : void 0,
            se = fu(t.exit) ? t.exit : void 0,
            ce = m && !c.presenceInitial ? { initial: oe, animate: ae, exit: se } : {},
            le = r ? { __withFX: !0 } : {};
          return /* @__PURE__ */ O(e, {
            ...u,
            ...ce,
            ...le,
            style: { ...t.style, ...y, ...x, ...T, ...ie, ...C, ..._ },
            values: g,
            ref: h,
          });
        })),
      (US = /* @__PURE__ */ _({})),
      (WS = /* @__PURE__ */ f.createContext({})),
      (GS = /* @__PURE__ */ f.forwardRef(function (
        { width: e, height: t, y: n, children: r, ...i },
        a
      ) {
        let o = f.useMemo(() => ({ width: e, height: t, y: n }), [e, t, n]),
          s = Al(a);
        return /* @__PURE__ */ O(WS.Provider, { value: o, children: s(r, i) });
      })),
      (KS = (e) =>
        f.forwardRef((t, n) => {
          let r = hu(t);
          return /* @__PURE__ */ O(e, { ...r, ref: n });
        })),
      (qS = {}),
      (JS = () => qS),
      (YS = (e) => {
        qS = e;
      }),
      (XS = !1),
      (ZS = class extends D {
        state = { error: void 0 };
        static getDerivedStateFromError(e) {
          return { error: e };
        }
        componentDidCatch(e, t) {
          if (!gu(e)) return;
          let n = t?.componentStack;
          console.error(
            `Caught an error in SynchronousSuspenseErrorBoundary:

`,
            e,
            `

Component stack:
`,
            n,
            `

This error indicates a state update wasn’t wrapped with \`startTransition\`. Some of the UI might flash as a result. ` +
              st(
                `If you are the author of this website, update external components and check recently added custom code or code overrides.`
              )
          );
          let r = e instanceof Error && typeof e.stack == `string` ? e.stack : void 0;
          Wn(`published_site_load_recoverable_error`, {
            message: String(e),
            stack: r,
            componentStack: r ? void 0 : n,
          });
        }
        render() {
          let e = this.state.error;
          if (e === void 0) return this.props.children;
          if (!gu(e)) throw e;
          return ((XS = !0), this.props.children);
        }
      }),
      (QS = P === void 0 ? null : new Promise(() => {})),
      ($S = /* @__PURE__ */ O(_u, {})),
      (eC = /* @__PURE__ */ (() => {
        let e = _(!1);
        return ((e.displayName = `DisableSuspenseSuspenseThatPreservesDomContext`), e);
      })()),
      (tC = /* @__PURE__ */ O(yu, {})),
      (nC = class extends D {
        state = { hasError: !1 };
        static getDerivedStateFromError() {
          return { hasError: !0 };
        }
        componentDidCatch(e, t) {
          (xu(this.props.getErrorMessage(), t?.componentStack), bu(e, t));
        }
        render() {
          let { children: e, fallback: t = tC } = this.props,
            { hasError: n } = this.state;
          return n ? t : e;
        }
      }),
      (rC = class extends D {
        state = { hasError: !1 };
        componentDidCatch(e, t) {
          let n = t?.componentStack;
          (console.error(
            `Error in component (see previous log). This component has been hidden. Please check any custom code or code overrides to fix.`,
            n
          ),
            this.setState({ hasError: !0 }),
            bu(e, t));
        }
        render() {
          let { children: e } = this.props,
            { hasError: t } = this.state;
          return t ? null : e;
        }
      }),
      (iC = /* @__PURE__ */ f.createContext(void 0)),
      (aC = `code-crash:`),
      (oC = /* @__PURE__ */ KS(
        /* @__PURE__ */ f.forwardRef(function (
          {
            children: e,
            layoutId: t,
            as: n,
            scopeId: r,
            nodeId: i,
            isAuthoredByUser: a,
            isModuleExternal: o,
            inComponentSlot: s,
            rendersWithMotion: c,
            __withFX: l,
            ...u
          },
          d
        ) {
          let p = Ao(() => (t ? `${t}-container` : void 0)),
            m = Ss(n),
            h = f.useId(),
            g = Iu(
              f.Children.map(e, (e) =>
                f.isValidElement(e) ? f.cloneElement(e, { layoutId: t ?? e.props.layoutId }) : e
              ),
              r,
              i,
              a,
              o,
              s
            );
          return /* @__PURE__ */ O(m, {
            layoutId: p,
            ...u,
            ref: d,
            children: /* @__PURE__ */ O(Jb.Provider, {
              value: !0,
              children: /* @__PURE__ */ O(cy.Provider, {
                value: i ?? null,
                children: /* @__PURE__ */ O(ko, {
                  enabled: !1,
                  children: /* @__PURE__ */ O(je, {
                    id: t ?? (s ? h : ``),
                    inherit: u.layout ? !0 : `id`,
                    children: g,
                  }),
                }),
              }),
            }),
          });
        })
      )),
      (sC = /* @__PURE__ */ f.forwardRef(function (e, t) {
        let {
            as: n,
            children: r,
            scopeId: i,
            nodeId: a,
            isAuthoredByUser: o,
            rendersWithMotion: s,
            isModuleExternal: c,
            inComponentSlot: l,
            ...u
          } = e,
          d = Iu(r, i, a, o, c, l),
          f = e.as ?? `div`;
        if (e.rendersWithMotion) {
          let n = Ss(f);
          return /* @__PURE__ */ O(cy.Provider, {
            value: a ?? null,
            children: /* @__PURE__ */ O(n, { ...u, ref: t, style: e.style, children: d }),
          });
        }
        {
          let n = f,
            { layoutId: r, layoutDependency: i, ...o } = u;
          return /* @__PURE__ */ O(cy.Provider, {
            value: a ?? null,
            children: /* @__PURE__ */ O(n, { ...o, ref: t, style: e.style, children: d }),
          });
        }
      })),
      (lC = /* @__PURE__ */ new Set()),
      (uC = /* @__PURE__ */ _({ onRegisterCursors: () => () => {}, registerCursors: () => {} })),
      (dC = `framer-cursor-none`),
      (fC = `framer-pointer-events-none`),
      (pC = /* @__PURE__ */ t(function ({ children: e }) {
        let t = Ao(() => {
            let e = /* @__PURE__ */ new Set(),
              t = {},
              n = /* @__PURE__ */ new Map();
            return {
              onRegisterCursors: (n) => (n(t), e.add(n), () => e.delete(n)),
              registerCursors: (r, i) => {
                (n.set(i, Object.keys(r)), (t = Hu(n, t, r)));
                for (let n of e) n(t);
                return () => {
                  n.delete(i);
                };
              },
            };
          }),
          n = ze();
        return /* @__PURE__ */ k(uC.Provider, {
          value: t,
          children: [e, !n && /* @__PURE__ */ O(vC, {})],
        });
      })),
      (mC = /* @__PURE__ */ Hb(
        pC,
        [
          `.${dC}, .${dC} * { cursor: none !important; }`,
          `.${fC}, .${fC} * { pointer-events: none !important; }`,
        ],
        `framer-lib-cursors-host`
      )),
      (hC = { position: `fixed`, top: 0, left: 0, zIndex: 13, pointerEvents: `none` }),
      (gC = `data-framer-portal-id`),
      (_C = `data-framer-lightbox-portal`),
      (vC = /* @__PURE__ */ t(function () {
        let { onRegisterCursors: e } = S(uC),
          t = Vu(!1),
          r = ve(0),
          i = ve(0),
          a = ve(0),
          o = M(null),
          s = M({ cursors: {}, cursorHash: void 0 }),
          c = Ps();
        (h(() => {
          if (!t) return;
          let e = 0,
            n = 0;
          function l() {
            (r.set(e), i.set(n), Fe(a, 1, { type: `tween`, duration: 0.2 }));
          }
          let u = () => {
            if (Qe(s.current.cursors)) return;
            let t = Ku(e, n);
            t !== s.current.cursorHash && ((s.current.cursorHash = t), Ue.update(() => c()));
          };
          function d(t) {
            t.pointerType === `touch`
              ? ke(u)
              : (Ue.read(u, !0), (e = t.clientX), (n = t.clientY), Ue.update(l));
          }
          function f(e) {
            if (e.target === o.current || !o.current) return;
            let t = new PointerEvent(e.type, {
              bubbles: !0,
              cancelable: e.cancelable,
              pointerType: e.pointerType,
              pointerId: e.pointerId,
              composed: e.composed,
              isPrimary: e.isPrimary,
              buttons: e.buttons,
              button: e.button,
            });
            Ue.update(() => {
              o.current?.dispatchEvent(t);
            });
          }
          return (
            Ft.addEventListener(`pointermove`, d),
            document.addEventListener(`pointerdown`, f),
            document.addEventListener(`pointerup`, f),
            Ue.read(u, !0),
            () => {
              (Ft.removeEventListener(`pointermove`, d),
                document.removeEventListener(`pointerdown`, f),
                document.removeEventListener(`pointerup`, f),
                ke(u));
            }
          );
        }, [a, r, i, c, t]),
          h(() => {
            if (!t) return;
            function e() {
              Fe(a, 0, { type: `tween`, duration: 0.2 });
            }
            return (
              document.addEventListener(`mouseleave`, e),
              Ft.addEventListener(`blur`, e),
              () => {
                (document.removeEventListener(`mouseleave`, e), Ft.removeEventListener(`blur`, e));
              }
            );
          }, [a, t]),
          n(() => {
            function t(e) {
              ((s.current.cursors = e),
                (s.current.cursorHash = Qe(e) ? null : Ku(r.get(), i.get())),
                c());
            }
            let n = e(t);
            return () => {
              (n(), document.body.classList.toggle(dC, !1));
            };
          }, [r, i, e, c]));
        let { cursors: l, cursorHash: u } = s.current,
          d = u ? l[u] : null,
          f = Uu(d);
        n(() => {
          t && document.body.classList.toggle(dC, f);
        }, [f, t]);
        let p = d?.component,
          m = d?.transition ?? { duration: 0 },
          g = m.duration === void 0 ? m : { ...m, duration: m.duration * 1e3 },
          _ = be(r, g),
          v = be(i, g),
          b = Se(() => _.get() + (d?.offset?.x ?? 0)),
          x = Se(() => v.get() + (d?.offset?.y ?? 0)),
          w = d?.alignment,
          T = d?.placement,
          E = C((e, t) => `translate(${Gu(T, w)}) ${t}`, [w, T]);
        return !t || !d || !p
          ? null
          : /* @__PURE__ */ O(y, {
              children: /* @__PURE__ */ O(p, {
                transformTemplate: E,
                style: { ...hC, x: b, y: x, opacity: a },
                globalTapTarget: !0,
                variant: d?.variant,
                ref: o,
                className: fC,
              }),
            });
      })),
      (yC = `webPageId`),
      (bC = class {
        collectedLinks = /* @__PURE__ */ new Map();
        nestingInfo = /* @__PURE__ */ new Map();
        clear() {
          (this.collectedLinks.clear(), this.nestingInfo.clear());
        }
        getLinks() {
          let e = /* @__PURE__ */ new Map();
          for (let [t, n] of this.nestingInfo) {
            let r = this.collectedLinks.get(t);
            H(r, `Outer link not found: ${t}`);
            let i = Array.from(n).map((e) => {
              let t = this.collectedLinks.get(e);
              return (H(t, `Inner link not found: ${e}`), t);
            });
            e.set(r, i);
          }
          return e;
        }
        collectNestedLink(e, t) {
          if ((Ot && !vr()) || !e.nodeId || !t.nodeId) return;
          (this.collectedLinks.set(Xu(e), e), this.collectedLinks.set(Xu(t), t));
          let n = this.nestingInfo.get(Xu(e)) ?? /* @__PURE__ */ new Set();
          (n.add(Xu(t)), this.nestingInfo.set(Xu(e), n));
        }
      }),
      (xC = /* @__PURE__ */ new bC()),
      (SC = `element`),
      (CC = `collection`),
      (wC = `collectionItemId`),
      (TC = `pathVariables`),
      (EC = `framer/page-link,`),
      (DC = /* @__PURE__ */ _(void 0)),
      (OC = class extends D {
        state = { error: void 0 };
        message = `Made UI non-interactive due to an error.`;
        messageFatal = `Fatal error.`;
        static getDerivedStateFromError(e) {
          return { error: e };
        }
        componentDidCatch(e) {
          if (
            ((P.__framer_hadFatalError = !0),
            `cause` in e && (e = e.cause),
            console.error(st(kt ? this.message : this.messageFatal, e)),
            Math.random() > 0.5)
          )
            return;
          let t = e instanceof Error && typeof e.stack == `string` ? e.stack : null;
          Wn(`published_site_load_error`, { message: String(e), stack: t });
        }
        render() {
          let e = this.state.error;
          if (!e) return this.props.children;
          let t = `cause` in e ? e.cause : e,
            n = /-->/gu,
            r = (kt && document.getElementById(`main`)?.innerHTML) || ``;
          return /* @__PURE__ */ O(`div`, {
            style: { display: `contents` },
            suppressHydrationWarning: !0,
            dangerouslySetInnerHTML: {
              __html:
                `<!-- DOM replaced by GracefullyDegradingErrorBoundary due to "${t.message.replace(n, `--!>`)}". ${st()}: --><!-- Stack: ${e.stack?.replace(n, `--!>`)} -->` +
                r,
            },
          });
        }
      }),
      (AC = /:([a-z]\w*)/gi),
      (jC = /* @__PURE__ */ _(void 0)),
      (MC = /* @__PURE__ */ new Map()),
      (NC = 500),
      (PC = 500),
      (IC = !1),
      (LC = 500),
      (RC = 0.9),
      (zC = 1.7),
      (BC = 4),
      (VC = 1 / 0),
      (HC = /* @__PURE__ */ new WeakMap()),
      (UC = /* @__PURE__ */ new Set()),
      (WC = /* @__PURE__ */ new Map()),
      (GC = !Kv || typeof IntersectionObserver > `u` ? null : /* @__PURE__ */ Fd()),
      (KC = /* @__PURE__ */ _d(
        /* @__PURE__ */ T(function (
          {
            children: e,
            href: t,
            openInNewTab: n,
            smoothScroll: r,
            clickTrackingId: i,
            relValues: a,
            preserveParams: o,
            nodeId: c,
            scopeId: l,
            motionChild: u,
            ...d
          },
          f
        ) {
          let p = Dn(),
            m = kn(),
            h = xd(),
            { activeLocale: g, locales: _ } = Fr(),
            v = Hd(),
            y = Lr(),
            x = Zu(),
            S = Ud({ nodeId: c, clickTrackingId: i, router: p, href: t, activeLocale: g }),
            C = s(() => {
              if (!t) return {};
              let e = Yu(t) ? t : ad(t);
              if (!e) return {};
              if (z(e))
                return $d(
                  e,
                  p,
                  m,
                  {
                    openInNewTab: n,
                    trackLinkClick: S,
                    rel: a?.join(` `),
                    preserveParams: o,
                    smoothScroll: r,
                  },
                  y,
                  g?.id,
                  _,
                  h
                );
              let { unresolvedPathSlugs: i, unresolvedHashSlugs: s } = e,
                c = v(i, s, g);
              if (at(c)) throw c;
              let {
                  routeId: l,
                  href: u,
                  elementId: d,
                  pathVariables: f,
                  locale: b,
                } = vd(p, m, e, g, c, h),
                x = Ld(n, !0),
                C = x === `_blank`,
                w = Qd(u, C, p.siteCanonicalURL),
                T = { pathVariables: f, locale: b },
                E = qd(u, w, (e) =>
                  Gd(
                    p,
                    l,
                    () =>
                      y(l, T, {
                        priority: `user-blocking`,
                        yieldBeforePreload: !1,
                        shouldLoadRouteData: !C,
                      }),
                    d,
                    f,
                    r,
                    e
                  )
                );
              return {
                href: u,
                target: x,
                onClick: Kd(u, S, E),
                "data-framer-page-link-current": (m && Sd(m, e, h)) || void 0,
                navigate: E,
                preload: () =>
                  y(l, T, {
                    priority: `background`,
                    yieldBeforePreload: !0,
                    shouldLoadRouteData: !C,
                  }),
                _routeId: l,
                _pathVariables: f,
                _locale: b,
                _navigationUrl: w,
              };
            }, [t, p, g, h, n, m, r, S, a, _, o, v, y]),
            w = gc(b(e) && `ref` in e ? e.ref : void 0),
            {
              navigate: T,
              preload: E,
              _routeId: D,
              _pathVariables: O,
              _locale: k,
              _navigationUrl: A,
              ...j
            } = C;
          _c(
            w,
            (e) => {
              if (e !== null && D && E && A && !x)
                return GC?.(e, E, `${D}:${k?.id}:${JSON.stringify(O)}`, A);
            },
            [E, D, O, k, A, x]
          );
          let M = !!T,
            N = !!(u && lr());
          return sd(
            Al(f).cloneAsArray(e, (e) => ef(e, { ...d, ...rf(j, N, M) }, w)),
            l,
            c,
            t,
            C,
            N ? void 0 : S,
            w
          );
        })
      )),
      (qC = `framer`),
      (JC = 3),
      (YC = 30),
      (XC = 1e4),
      (ZC = /\/forms\/v1\/forms\/([^/]+)\/submit$/),
      (QC = `3`),
      ($C = [
        `website`,
        `company`,
        `message`,
        `subject`,
        `title`,
        `description`,
        `feedback`,
        `notes`,
        `details`,
        `remarks`,
        `comments`,
      ]),
      (ew = /* @__PURE__ */ Date.now()),
      (tw = {
        name: 0,
        value: 1,
        setAttribute: 2,
        valueProperty: 3,
        isInputEventTrusted: 4,
        inputChangeTimeSinceModuleLoad: 5,
        wasFilledBeforeHydration: 6,
      }),
      (nw = {
        fieldData: 0,
        fieldCount: 1,
        fieldFilledCount: 2,
        hpVersion: 3,
        siteId: 4,
        timeToSubmissionSinceModuleLoad: 5,
      }),
      (rw = () => ((Date.now() - ew) / 1e3).toFixed(2)),
      (iw = ({ inputStateRef: e }) => {
        let { inputRef: t, originalName: n } = e;
        return (
          f.useLayoutEffect(() => {
            let n = t.current;
            if (!n) return;
            let r = e.methodsUsed;
            n.value && (r.wasFilledBeforeHydration = !0);
          }, [t, e]),
          f.useEffect(() => {
            let n = t.current;
            if (!n) return;
            let r = e.methodsUsed,
              i = Element.prototype.setAttribute,
              a = i.bind(n);
            n.setAttribute = function (e, t) {
              (e === `value` && ((r.setAttribute = !0), (r.inputChangeTimeSinceModuleLoad = rw())),
                a(e, t));
            };
            let o = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, `value`);
            o &&
              Object.defineProperty(n, "value", {
                configurable: !0,
                enumerable: !0,
                get: function () {
                  return o.get?.call(this) ?? ``;
                },
                set: function (e) {
                  ((r.valueProperty = !0),
                    (r.inputChangeTimeSinceModuleLoad = rw()),
                    o.set?.call(this, e));
                },
              });
            let s = (e) => {
              ((r.isInputEventTrusted = e.isTrusted), (r.inputChangeTimeSinceModuleLoad = rw()));
            };
            return (
              n.addEventListener(`input`, s),
              () => {
                ((n.setAttribute = i.bind(n)),
                  o && Object.defineProperty(n, "value", o),
                  n.removeEventListener(`input`, s));
              }
            );
          }, [t, e]),
          /* @__PURE__ */ O(`input`, {
            ref: t,
            type: `text`,
            name: n,
            suppressHydrationWarning: !0,
            tabIndex: -1,
            autoComplete: `one-time-code`,
            "aria-hidden": `true`,
            style: { position: `absolute`, transform: `scale(0)` },
            defaultValue: ``,
            "data-1p-ignore": !0,
            "data-lpignore": `true`,
            "data-form-type": `other`,
            "data-bwignore": !0,
          })
        );
      }),
      (aw = { state: `pending` }),
      (ow = { state: `success` }),
      (sw = { state: `incomplete` }),
      (cw = { state: `complete` }),
      (lw = { state: `error` }),
      (uw = /* @__PURE__ */ f.createContext(void 0)),
      (dw = /* @__PURE__ */ f.createContext(void 0)),
      (fw = /* @__PURE__ */ f.forwardRef(function (
        {
          action: e,
          children: t,
          redirectUrl: n,
          onSuccess: r,
          onError: i,
          onLoading: a,
          submitTrackingId: o,
          nodeId: s,
          ...c
        },
        l
      ) {
        let d = f.useRef(null),
          p = he(l, d),
          {
            states: m,
            convertHoneypotFieldsForSubmission: h,
            replaceHoneypotWithMetadata: g,
          } = df(),
          _ = Dn(),
          v = kn(),
          y = xd(),
          b = rr(),
          [x, C] = f.useReducer(hf, sw),
          { activeLocale: w, locales: T } = Fr(),
          E = S(uw),
          D = S(dw),
          A = f.useRef({ onSuccess: r, onError: i, onLoading: a });
        A.current = { onSuccess: r, onError: i, onLoading: a };
        let j = f.useRef(!1),
          M = f.useRef(!1);
        (f.useEffect(
          function () {
            let e = {
              pending: `Submitting form`,
              success: `Form submitted`,
              error: `Form submission failed`,
              incomplete: ``,
              complete: ``,
            }[x.state];
            e && ct(e, `normal`);
          },
          [x.state]
        ),
          f.useEffect(
            function () {
              if (x.state !== `pending` && x.state !== `success` && x.state !== `error`) return;
              let e = M.current;
              M.current = !1;
              let t = d.current;
              if (!e || (x.state === `success` && n) || !t?.isConnected) return;
              let r = document.activeElement;
              function i() {
                if (
                  !t?.isConnected ||
                  (document.activeElement && document.activeElement !== document.body)
                )
                  return;
                let e = Array.from(
                  t.querySelectorAll(`h1, h2, h3, h4, h5, h6, [role=heading]`)
                ).find(
                  (e) =>
                    e.checkVisibility?.({ visibilityProperty: !0 }) ?? e.getClientRects().length > 0
                );
                function n(e) {
                  let t = !e.hasAttribute(`tabindex`),
                    n = e.style.outline;
                  return (
                    t && ((e.tabIndex = -1), (e.style.outline = `none`)),
                    e.focus({ preventScroll: !0 }),
                    document.activeElement === e ||
                      (t && (e.removeAttribute(`tabindex`), (e.style.outline = n)), !1)
                  );
                }
                (!e || !n(e)) && n(t);
              }
              if (!r || r === document.body) {
                i();
                return;
              }
              if (r === t || !t.contains(r)) return;
              let a = new MutationObserver(() => {
                r.isConnected || (o(), i());
              });
              function o() {
                (a.disconnect(), document.removeEventListener(`focusin`, o));
              }
              return (
                a.observe(t, { childList: !0, subtree: !0 }),
                document.addEventListener(`focusin`, o),
                o
              );
            },
            [x.state, n]
          ));
        async function N(e) {
          if (z(e)) {
            let t = yd(_, e, y, T);
            if (!t) {
              vf(e, d);
              return;
            }
            let { routeId: n, elementId: r, pathVariables: i } = t;
            _.navigate?.(n, r, i);
            return;
          }
          H(
            Yu(e),
            () => `Expected link to be either a LinkToWebPage or a string: ${JSON.stringify(e)}`
          );
          let t = await Bd(e.unresolvedPathSlugs, e.unresolvedHashSlugs, w, b),
            { routeId: n, elementId: r, pathVariables: i } = vd(_, v, e, w, t, y);
          _.navigate?.(n, r, i);
        }
        let P = (e) => {
          (e.preventDefault(), F(e.currentTarget));
        };
        async function F(t) {
          if (!e || !E || j.current) return;
          ((j.current = !0), (M.current = t.contains(document.activeElement)), h());
          let r = new FormData(t),
            i = ft(t);
          (await zv({ priority: `user-visible`, continueAfter: `paint` }),
            g(r),
            u(() => C({ type: `submit` })),
            ht(r, Ft.document));
          for (let [e, t] of r) t instanceof File && r.delete(e);
          try {
            (A.current.onLoading?.(),
              pf({ router: _, nodeId: s, submitTrackingId: o, activeLocale: w }));
            let a = lf(e),
              c = a ? D?.[uf(a, s)] : void 0;
            (await bf(e, r, i, E, c),
              (M.current = t.contains(document.activeElement)),
              u(() => C({ type: `success` })),
              A.current.onSuccess?.(),
              n && (await N(n)));
          } catch (e) {
            ((M.current = t.contains(document.activeElement)),
              u(() => C({ type: `error` })),
              A.current.onError?.(),
              console.error(e));
          }
          j.current = !1;
        }
        let I = (e) => {
            let { target: t, currentTarget: n, key: r } = e;
            t instanceof HTMLTextAreaElement ||
              (r === `Enter` && n.checkValidity() && (e.preventDefault(), P(e)));
          },
          ee = async (e) => {
            let t = e.currentTarget;
            (await zv({ priority: `background`, continueAfter: `paint` }),
              u(() => C({ type: yf(t) ? `incomplete` : `complete` })));
          };
        Xi(d, (e) => void F(e));
        let te = f.useMemo(() => t(x), [t, x]);
        return /* @__PURE__ */ k(We.form, {
          ...c,
          method: `post`,
          "data-framer-form": ``,
          "aria-busy": x.state === `pending` || c[`aria-busy`],
          onSubmit: gf(x) ? P : _f,
          onKeyDown: I,
          onChange: ee,
          ref: p,
          children: [
            te,
            /* @__PURE__ */ O(ff, { states: m }),
            /* @__PURE__ */ O(`script`, { dangerouslySetInnerHTML: { __html: Yi() } }),
            /* @__PURE__ */ k(`noscript`, {
              children: [
                /* @__PURE__ */ O(`style`, {
                  children: `[data-framer-form] input[name=framer-noscript] { position: absolute; transform: scale(0); }`,
                }),
                /* @__PURE__ */ O(`input`, {
                  required: !0,
                  pattern: `(?!)`,
                  name: `framer-noscript`,
                  tabIndex: -1,
                  "aria-label": `Enable JavaScript to submit this form`,
                  title: `Enable JavaScript to submit this form`,
                }),
                /* @__PURE__ */ O(`p`, { children: `Enable JavaScript to submit this form.` }),
              ],
            }),
          ],
        });
      })),
      (pw = class extends D {
        state = { error: void 0 };
        static getDerivedStateFromError(e) {
          return { error: e };
        }
        render() {
          return this.state.error ? null : this.props.children;
        }
      }),
      (mw = () => {
        try {
          return !!localStorage[bv];
        } catch {
          return !1;
        }
      }),
      (hw = () => !mw()),
      (gw = /* @__PURE__ */ (() => {
        let e = _(void 0);
        return ((e.displayName = `TriggerStateContext`), e);
      })()),
      (_w = null),
      (vw = null),
      jt(Of),
      (yw = (e, t, n, r, i, a) => {
        let o = S(uw),
          s = M(),
          c = rr(),
          l = M(!0);
        return (
          h(() => {
            function u() {
              (!_w || !vw) && Of();
              let s = n ? new URL(n, Ft.location.href) : Ft.location,
                u = e?.abTestingVariantId,
                d = {
                  version: 2,
                  abTestId: e?.abTestId,
                  framerSiteId: o ?? null,
                  webPageId: u ?? t,
                  routePath: e?.path || `/`,
                  collectionItemId: null,
                  framerLocale: i?.code || null,
                  referrer: null,
                  url: s.href,
                  hostname: s.hostname,
                  pathname: s.pathname,
                  search: s.search || null,
                  hash: s.hash || null,
                  timezone: _w,
                  locale: vw,
                };
              u !== void 0 &&
                ((d.controlWebPageId = t), (d.abTestingVariantName = e?.abTestingVariantName));
              let f = l.current && a !== void 0 ? a : void 0;
              return e?.collectionId && r
                ? (async () => {
                    let t = f ?? null;
                    if (f === void 0) {
                      let n = e.collectionId && c?.get(e.collectionId),
                        [a] = Object.values(r);
                      if (n && z(a)) {
                        let e = n.getRecordIdBySlug(a, i || void 0);
                        t = (at(e) ? await e : e) ?? null;
                      }
                    }
                    return { ...d, collectionItemId: t };
                  })()
                : d;
            }
            (async () => {
              let e = (s.current = u()),
                t = e instanceof Promise ? await e : e;
              ((s.current = t),
                l.current ? (l.current = !1) : Wn(`published_site_pageview`, t, `eager`));
            })();
            let d = async (e) => {
              if (e.persisted) {
                let e = (s.current = u()),
                  t = e instanceof Promise ? await e : e;
                ((s.current = t), Wn(`published_site_pageview`, t, `eager`));
              }
            };
            return (
              P.addEventListener(`pageshow`, d),
              () => {
                P.removeEventListener(`pageshow`, d);
              }
            );
          }, [e, t, n, r, i, o, c, a]),
          s
        );
      }),
      (bw = 0),
      (xw = 500),
      (Sw = 200),
      (Cw = 100),
      (ww = `main`),
      (Tw = `framerGeneratedPage`),
      (Ew = `<!-- Start of headStart -->`),
      (Dw = `<!-- End of headStart -->`),
      (Ow = `<!-- Start of headEnd -->`),
      (kw = `<!-- End of headEnd -->`),
      (Aw = `<!-- Start of bodyStart -->`),
      (jw = `<!-- End of bodyStart -->`),
      (Mw = `<!-- Start of bodyEnd -->`),
      (Nw = `<!-- End of bodyEnd -->`),
      (Pw = /* @__PURE__ */ f.createContext({
        loadSnippetsModule: void 0,
        serverDatabaseClient: void 0,
      })),
      (Fw = { status: `loading`, data: void 0 }),
      (Iw = 5e3),
      (Lw = () => {}),
      (Rw = class e {
        static cacheKey = `framer-fetch-client-cache`;
        responseValues = /* @__PURE__ */ new Map();
        #e = /* @__PURE__ */ new Map();
        #t = /* @__PURE__ */ new Set();
        #n = /* @__PURE__ */ new Map();
        #r = /* @__PURE__ */ new Map();
        #i = /* @__PURE__ */ new Map();
        #a = /* @__PURE__ */ new Map();
        unmount() {
          for (let [e, t] of this.#a) (clearInterval(t), this.#a.delete(e));
        }
        stopQueryRefetching(e) {
          let t = xp(e),
            n = this.#a.get(t);
          n && (clearInterval(n), this.#a.delete(t));
        }
        startQueryRefetching(e) {
          let t = xp(e),
            n = this.#a.get(t),
            r = this.#n.get(t);
          if (n || !r) return;
          let i = Math.min(Tp(r), 2 ** 31 - 1),
            a = Ft.setInterval(() => {
              if (document.visibilityState === `hidden`) return;
              let n = this.#r.get(t);
              r && n && this.fetchWithCache({ ...e, cacheDuration: r });
            }, i);
          this.#a.set(t, a);
        }
        hydrateCache() {
          try {
            let t = localStorage.getItem(e.cacheKey);
            if (!t) return;
            let n = JSON.parse(t);
            if (typeof n != `object`) throw Error(`Invalid cache data`);
            for (let e in n) {
              let t = n[e];
              if (!Array.isArray(t) || t.length !== 3) throw Error(`Invalid cache data`);
              let [r, i, a] = t;
              Ep(r, i) ||
                (this.#r.set(e, r),
                this.#n.set(e, i),
                this.responseValues.set(e, { status: `success`, data: a }));
            }
          } catch {
            try {
              localStorage.removeItem(e.cacheKey);
            } catch {}
          }
        }
        setResponseValue(e, t) {
          (this.responseValues.set(e, t), this.persistCache());
          let n = this.#e.get(e);
          if (n) for (let e of n) e();
        }
        persistCache = Tl(() => {
          let t = {};
          for (let [e, n] of this.responseValues) {
            if (!n || n.status !== `success`) continue;
            let r = this.#n.get(e);
            if (!r || r === 0) continue;
            let i = this.#r.get(e);
            i && ((i && Ep(i, r)) || (t[e] = [i, r, n.data]));
          }
          try {
            localStorage.setItem(e.cacheKey, JSON.stringify(t));
          } catch {}
        }, 500);
        async prefetch(e) {
          if (!hr() || !ed(e.url, !1)) return;
          let t = xp(e);
          (this.#t.add(t), await this.fetchWithCache(e));
          let n = this.getValue(t);
          if (!n || n.status === `loading`) throw Error(`Unexpected result status for prefetch`);
          let r = this.#e.get(t);
          for (let e of r ?? []) e();
          let i = wp(n, e);
          return (e.resultOutputType === `image` && z(i) && (await vp(i).catch(Lw)), i);
        }
        async fetchWithCache(e) {
          if (!hr()) return;
          let t = xp(e),
            n = this.#i.get(t);
          if (n) return n;
          let r = this.#r.get(t),
            i = r && Ep(r, e.cacheDuration);
          if (this.responseValues.has(t) && !i) return;
          this.responseValues.get(t) || this.setResponseValue(t, Fw);
          let a = (async () => {
            try {
              let n = await fetch(e.url, { method: `GET`, credentials: e.credentials });
              if (!n.ok) {
                this.setResponseValue(t, {
                  status: `error`,
                  error: /* @__PURE__ */ Error(`Invalid Response Status`),
                  data: void 0,
                });
                return;
              }
              let r = await n.json();
              (this.setResponseValue(t, { status: `success`, data: r }),
                this.#r.set(t, Date.now()));
            } catch (e) {
              this.setResponseValue(t, { status: `error`, error: e, data: void 0 });
            }
          })();
          return (
            this.#i.set(t, a),
            a.finally(() => {
              this.#i.delete(t);
            }),
            a
          );
        }
        getValue(e, t = !1) {
          if (!t || this.#t.has(e)) return this.responseValues.get(e);
        }
        subscribe(e, t, n = !1) {
          let { url: r, cacheDuration: i } = e;
          if (!ed(r, !1)) return Lw;
          let a = xp(e),
            o = this.#n.get(a);
          ((!o || i < o) && this.#n.set(a, i),
            n || (this.startQueryRefetching(e), this.fetchWithCache(e)));
          let s = this.#e.get(a) ?? /* @__PURE__ */ new Set();
          return (
            s.add(t),
            this.#e.set(a, s),
            () => {
              let n = this.#e.get(a);
              n && (n.delete(t), n.size === 0 && (this.#e.delete(a), this.stopQueryRefetching(e)));
            }
          );
        }
      }),
      (zw = /* @__PURE__ */ _(void 0)),
      (Bw = /* @__PURE__ */ _(!0)),
      (Vw = ({ children: e, client: t }) => {
        let [n] = A(() => t ?? new Rw()),
          [r, i] = A(!0);
        return (
          h(
            () => (
              n.hydrateCache(),
              u(() => {
                i(!1);
              }),
              () => n.unmount()
            ),
            [n]
          ),
          /* @__PURE__ */ O(Bw.Provider, {
            value: r,
            children: /* @__PURE__ */ O(zw.Provider, { value: n, children: e }),
          })
        );
      }),
      (Ve.WillChange = class extends De {
        add(e) {
          e !== `backgroundColor` && super.add(e);
        }
      }),
      (Hw = /* @__PURE__ */ _d(
        /* @__PURE__ */ T(function ({ links: e, children: t, ...n }, r) {
          return Al(r)(t(Op((t) => e.map(t), [e])), n);
        })
      )),
      (Uw = /* @__PURE__ */ new Map()),
      (Ww = /* @__PURE__ */ new WeakMap()),
      (Gw = `$r_`),
      (Kw = dv.QueryCache),
      (qw = class {
        queryEngine;
        maxSize;
        cache = /* @__PURE__ */ new Map();
        serializedCache = mv === void 0 ? void 0 : /* @__PURE__ */ new Map();
        constructor(e, t = 1 / 0) {
          ((this.queryEngine = e), (this.maxSize = t));
        }
        clear() {
          for (let e of this.cache.values()) (clearTimeout(e.eviction), e.unsubscribe?.());
          (this.cache.clear(), this.serializedCache?.clear());
        }
        async scheduleEviction(e, t) {
          (await t.value.preload(),
            clearTimeout(t.eviction),
            (t.eviction = setTimeout(() => {
              this.cache.get(e) !== t ||
                t.listeners?.size ||
                (t.unsubscribe?.(), this.cache.delete(e), this.serializedCache?.delete(e));
            }, 1e3)));
        }
        prune() {
          if (!(this.cache.size <= this.maxSize))
            for (let [e, t] of this.cache) {
              if (this.cache.size <= this.maxSize) break;
              t.value.state === `pending` ||
                t.listeners?.size ||
                (clearTimeout(t.eviction), this.cache.delete(e), this.serializedCache?.delete(e));
            }
        }
        get(e, t, n) {
          return this.getEntry(e, t, Wp(e, t), n).value;
        }
        getEntry(e, t, n, r) {
          let i = this.cache.get(n);
          if (i) {
            let a = Vp(r) ?? `user-visible`,
              o = Vp(i.priority);
            if (o === void 0 && r !== void 0 && i.value.state === `pending`)
              return (this.cache.delete(n), this.getEntry(e, t, n, r));
            if (o !== void 0 && Cr(a, o) && i.value.state === `pending`)
              return (this.cache.delete(n), this.getEntry(e, t, n, a));
            if (
              (this.cache.delete(n),
              this.cache.set(n, i),
              mv !== void 0 &&
                this.serializedCache !== void 0 &&
                !Lp(n) &&
                i.value.state === `fulfilled`)
            ) {
              let e = this.serializedCache.get(n);
              e !== void 0 && mv.set(Kw, n, e);
            }
            return i;
          }
          let a = {
            value: new tv(() => {
              let i = Lp(n),
                o = i ? void 0 : Qn(Kw, n);
              if (o)
                try {
                  return this.queryEngine.resolveSerializableQueryResult(o, e, t);
                } catch (e) {
                  Xn(e, n);
                }
              return (
                (a.rows = void 0),
                a.rows && Promise.resolve().then(() => this.scheduleEviction(n, a)),
                mv !== void 0 && !i
                  ? this.queryEngine
                      .serializeableQuery(e, t, r)
                      .then(([e, t]) => (this.serializedCache?.set(n, t), mv.set(Kw, n, t), e))
                  : this.queryEngine.query(e, t, r, a.rows)
              );
            }),
            priority: r,
          };
          return (this.cache.set(n, a), this.prune(), a);
        }
        getStore(e, t) {
          let n = Wp(e, t),
            r = this.getEntry(e, t, n);
          return (r.store ??= { getSnapshot: () => r.value, subscribe: (e) => () => {} });
        }
      }),
      (Jw = { priority: void 0, canYield: !0 }),
      (Yw = {
        cast: nm,
        parse(e) {
          return Xe(e)
            ? { type: `boolean`, value: e }
            : nt(e)
              ? { type: `date`, value: e.toISOString() }
              : B(e)
                ? { type: `number`, value: e }
                : z(e)
                  ? { type: `string`, value: e }
                  : Ze(e)
                    ? { type: `array`, value: e.map(Yw.parse) }
                    : null;
        },
        equal(e, t, n) {
          return e?.type === t?.type && jm(e, t, n) === 0;
        },
        lessThan(e, t, n) {
          return e?.type === t?.type && jm(e, t, n) < 0;
        },
        lessThanOrEqual(e, t, n) {
          return e?.type === t?.type && jm(e, t, n) <= 0;
        },
        greaterThan(e, t, n) {
          return e?.type === t?.type && jm(e, t, n) > 0;
        },
        greaterThanOrEqual(e, t, n) {
          return e?.type === t?.type && jm(e, t, n) >= 0;
        },
        in(e, t, n) {
          return t?.type === `array` && t.value.some((t) => Yw.equal(t, e, n));
        },
        indexOf(e, t, n) {
          return e?.type === `array` ? e.value.findIndex((e) => Yw.equal(e, t, n)) : -1;
        },
        contains(e, t, n) {
          let r = Am(e),
            i = Am(t);
          return et(r) || et(i)
            ? !1
            : (n.type === 0 && ((r = r.toLowerCase()), (i = i.toLowerCase())), r.includes(i));
        },
        startsWith(e, t, n) {
          let r = Am(e),
            i = Am(t);
          return et(r) || et(i)
            ? !1
            : (n.type === 0 && ((r = r.toLowerCase()), (i = i.toLowerCase())), r.startsWith(i));
        },
        endsWith(e, t, n) {
          let r = Am(e),
            i = Am(t);
          return et(r) || et(i)
            ? !1
            : (n.type === 0 && ((r = r.toLowerCase()), (i = i.toLowerCase())), r.endsWith(i));
        },
        length(e) {
          return e?.type === `array` ? e.value.length : 0;
        },
        stringify(e) {
          if (e === null) return `null`;
          switch (e.type) {
            case `array`:
              return `[${e.value.map(Yw.stringify).join(`, `)}]`;
            case `boolean`:
            case `number`:
              return String(e.value);
            case `string`:
              return `'${e.value}'`;
            case `enum`:
              return `'${e.value}' /* Enum */`;
            case `color`:
              return `'${e.value}' /* Color */`;
            case `date`:
              return `'${e.value}' /* Date */`;
            case `richtext`:
              return `RichText`;
            case `vectorsetitem`:
              return `VectorSetItem`;
            case `responsiveimage`:
              return `ResponsiveImage`;
            case `file`:
              return `File`;
            case `link`:
              return z(e.value) ? `'${e.value}' /* Link */` : `Link`;
            case `object`:
              return `Object`;
            default:
              U(e);
          }
        },
      }),
      (Xw = { type: `unknown`, isNullable: !0 }),
      (Zw = class {
        collection;
        locale;
        schema;
        indexes = [];
        constructor(e, t) {
          ((this.collection = e), (this.locale = t));
          let n = vl(e);
          H(n, `Collection does not have properties`);
          let r = { id: { type: `string`, isNullable: !1 } },
            i = Object.entries(n);
          for (let [e, t] of i) {
            if (!t) continue;
            let n = t.type;
            (H(n !== `array`, `Array properties are not supported`),
              H(n !== `object`, `Object properties are not supported`),
              (r[e] = { type: n, isNullable: !0 }));
          }
          this.schema = r;
        }
        getDatabaseItem(e, t) {
          let n = {},
            r = Number(t);
          for (let t in this.schema) {
            let i = e[t];
            if (tt(i)) continue;
            let a = this.schema[t];
            $e(a) ||
              (H(a.type !== `unknown`, `Invalid definition type`),
              (n[t] =
                a.type === `richtext`
                  ? { type: a.type, value: { itemIndex: r, key: t } }
                  : { type: a.type, value: i }));
          }
          return { pointer: t, data: n };
        }
        async resolveRichText(e) {
          let { itemIndex: t, key: n } = e,
            r = (await Mm(this.collection, this.locale))[t]?.[n];
          return tv.is(r) ? r.readMaybeAsync() : r;
        }
        async scanItems(e) {
          let t = await Mm(this.collection, this.locale),
            n = [];
          for (let r = 0; r < t.length; r++) {
            let i = Yp(e);
            i && (await i);
            let a = t[r];
            H(a, `Can't find collection item`);
            let o = String(r);
            n.push(this.getDatabaseItem(a, o));
          }
          return n;
        }
        async resolveItems(e, t) {
          let n = await Mm(this.collection, this.locale),
            r = [];
          for (let i of e) {
            let e = Yp(t);
            e && (await e);
            let a = n[Number(i)];
            (H(a, `Can't find collection item`), r.push(this.getDatabaseItem(a, i)));
          }
          return r;
        }
        compareItems(e, t) {
          return Number(e.pointer) - Number(t.pointer);
        }
      }),
      (Qw = /* @__PURE__ */ new Map()),
      ($w = class {
        collections;
        priority;
        constructor(e, t, n) {
          ((this.collections = Bm(e, t)), (this.priority = Bp(n)));
        }
        *resolveArrayValue(e) {
          return yield* em(e.value.map((e) => this.resolveValue(e)));
        }
        *resolveObjectValue(e) {
          let t = {};
          for (let n in e.value) {
            let r = e.value[n];
            t[n] = this.resolveValue(r);
          }
          return yield* $p(t);
        }
        richTextCache = /* @__PURE__ */ new WeakMap();
        loadRichTextValue(e) {
          let t = e.value;
          H(Lm(t), `Rich text pointer must be wrapped`);
          let n = this.collections.get(t.collectionId);
          H(n, `Can't find collection for rich text pointer`);
          let r = this.richTextCache.get(n) ?? /* @__PURE__ */ new Map();
          this.richTextCache.set(n, r);
          let i = r.get(t.pointer);
          if (i) return i;
          let a = n.resolveRichText(t.pointer);
          return (r.set(t.pointer, a), a);
        }
        preloadRichTextValue(e) {
          this.loadRichTextValue(e);
        }
        *resolveRichTextValue(e) {
          let t = this.loadRichTextValue(e);
          return it(t) ? yield t : t;
        }
        vectorSetItemCache = /* @__PURE__ */ new WeakMap();
        loadVectorSetItemValue(e) {
          let t = e.value;
          H(zm(t), `Vector set item pointer must be wrapped`);
          let n = this.collections.get(t.collectionId);
          (H(n, `Can't find collection for vector set item pointer`),
            H(n.resolveVectorSetItem, `Can't resolve vector set item pointer`));
          let r = this.vectorSetItemCache.get(n) ?? /* @__PURE__ */ new Map();
          this.vectorSetItemCache.set(n, r);
          let i = r.get(t.pointer);
          if (i) return i;
          let a = n.resolveVectorSetItem(t.pointer);
          return (r.set(t.pointer, a), a);
        }
        preloadVectorSetItemValue(e) {
          this.loadVectorSetItemValue(e);
        }
        *resolveVectorSetItemValue(e) {
          let t = this.loadVectorSetItemValue(e);
          return it(t) ? yield t : t;
        }
        *resolveValue(e) {
          switch (e?.type) {
            case `array`:
              return yield* this.resolveArrayValue(e);
            case `object`:
              return yield* this.resolveObjectValue(e);
            case `richtext`:
              return yield* this.resolveRichTextValue(e);
            case `vectorsetitem`:
              return yield* this.resolveVectorSetItemValue(e);
          }
          return e?.value ?? null;
        }
      }),
      (eT = `index`),
      (tT = class extends Set {
        merge(e) {
          for (let t of e) this.add(t);
        }
        equals(e) {
          if (this === e) return !0;
          if (this.size !== e.size) return !1;
          for (let t of this) if (!e.has(t)) return !1;
          return !0;
        }
        subsetOf(e) {
          if (this === e) return !0;
          if (this.size > e.size) return !1;
          for (let t of this) if (!e.has(t)) return !1;
          return !0;
        }
        getHash() {
          let e = [];
          for (let t of this) e.push(t.id);
          return (e.sort((e, t) => e - t), Y(this.name, ...e));
        }
      }),
      (nT = class extends tT {
        name = `Indexes`;
      }),
      (Q = class extends tT {
        name = `Fields`;
      }),
      (rT = class {
        id;
        name;
        data;
        indexes = new nT();
        fields = new Q();
        fieldByName = /* @__PURE__ */ new Map();
        constructor(e, t, n) {
          ((this.id = e), (this.name = t), (this.data = n));
        }
        addNamedField(e, t) {
          (this.fields.add(t), this.fieldByName.set(e, t));
        }
        getFieldByName(e) {
          return this.fieldByName.get(e);
        }
      }),
      (iT = class {
        id;
        data;
        collection;
        lookupNodes;
        constraint;
        ordering;
        resolvedFields = new Q();
        constructor(e, t, n, r, i, a) {
          ((this.id = e),
            (this.data = t),
            (this.collection = n),
            (this.lookupNodes = r),
            (this.constraint = i),
            (this.ordering = a));
          for (let e in t.schema) {
            let t = n.getFieldByName(e);
            t && this.resolvedFields.add(t);
          }
        }
      }),
      (aT = class {
        id;
        name;
        definition;
        collection;
        constructor(e, t, n, r) {
          ((this.id = e), (this.name = t), (this.definition = n), (this.collection = r));
        }
        isProvidedByScan() {
          let e = this.collection?.data.scannedFields;
          return !e || (this.name !== void 0 && this.name in e);
        }
        getValue(e) {
          H(this.name, `Can only get value of field with a name`);
          let t = e.data[this.name];
          return t ? this.wrapPointers(t) : null;
        }
        wrapPointers(e) {
          switch (e?.type) {
            case `array`:
              return { type: `array`, value: e.value.map((e) => this.wrapPointers(e)) };
            case `object`: {
              let t = {};
              for (let n in e.value) t[n] = this.wrapPointers(e.value[n]);
              return { type: `object`, value: t };
            }
            case `richtext`:
              return (
                H(this.collection, `Rich text field must have a collection`),
                { type: `richtext`, value: Im(this.collection.data, e.value) }
              );
            case `vectorsetitem`:
              return (
                H(this.collection, `Vector set item field must have a collection`),
                { type: `vectorsetitem`, value: Rm(this.collection.data, e.value) }
              );
          }
          return e;
        }
      }),
      (oT = class {
        field;
        direction;
        constructor(e, t = `asc`) {
          ((this.field = e), (this.direction = t));
        }
        getHash() {
          return Y(`OrderingField`, this.field.id, this.direction);
        }
      }),
      (sT = class {
        fields = [];
        constructor(e) {
          e && this.merge(e);
        }
        get length() {
          return this.fields.length;
        }
        getHash() {
          return Y(`Ordering`, ...this.fields);
        }
        push(e) {
          this.fields.push(e);
        }
        merge(e) {
          this.fields.push(...e.fields);
        }
        equals(e) {
          return this === e || (this.length === e.length && this.getHash() === e.getHash());
        }
        providedByFields(e) {
          for (let { field: t } of this.fields) if (!e.has(t) && t.name !== `index`) return !1;
          return !0;
        }
      }),
      (cT = class {
        ordering;
        resolvedFields;
        constructor(e, t) {
          ((this.ordering = e), (this.resolvedFields = t));
        }
        getHash() {
          return Y(`RequiredProps`, this.ordering, this.resolvedFields);
        }
        get isMinimal() {
          return this.ordering.length === 0 && this.resolvedFields.size === 0;
        }
        canProvide(e) {
          return this.canProvideOrdering(e) && this.canProvideResolvedFields(e);
        }
        canProvideOrdering(e) {
          return this.ordering.length === 0 || e.canProvideOrdering(this.ordering);
        }
        canProvideResolvedFields(e) {
          return this.resolvedFields.size === 0 || e.canProvideResolvedFields(this.resolvedFields);
        }
      }),
      (lT = class e {
        parent;
        node;
        takeNode() {
          let e = this.node;
          return (H(e, `Node is missing`), (this.node = void 0), e);
        }
        setNode(e) {
          (H(!this.node, `Node already set`), (this.node = e));
        }
        ordering;
        setOrdering(e) {
          this.ordering = e;
        }
        fields = [];
        fieldsByName = /* @__PURE__ */ new Map();
        constructor(e) {
          this.parent = e;
        }
        push() {
          return new e(this);
        }
        replace() {
          return new e(this.parent);
        }
        addField(e) {
          this.fields.push(e);
          let t = this.fieldsByName.get(e.name);
          t ? t.push(e) : this.fieldsByName.set(e.name, [e]);
        }
        addFieldsFromScope(e) {
          for (let t of e.fields) this.fields.push(t);
          for (let [t, n] of e.fieldsByName) {
            let e = this.fieldsByName.get(t);
            e ? e.push(...n) : this.fieldsByName.set(t, n.slice());
          }
        }
        resolveField(e, t) {
          let n = this.fieldsByName.get(e);
          if (n) {
            let e;
            for (let r of n)
              if (!(t && r.collectionName !== t)) {
                if (e) throw Error(`Ambiguous fields`);
                e = r;
              }
            if (e) return e;
          }
          return this.parent?.resolveField(e, t);
        }
        has(e) {
          return this.fieldsByName.get(e.name)?.includes(e) ? !0 : (this.parent?.has(e) ?? !1);
        }
        getRequiredOrdering() {
          return this.ordering ?? new sT();
        }
        getRequiredResolvedFields() {
          let e = new Q();
          for (let { field: t } of this.fields) t.collection && e.add(t);
          return e;
        }
        getRequiredProps() {
          return new cT(this.getRequiredOrdering(), this.getRequiredResolvedFields());
        }
        getNamedFields() {
          let e = {};
          for (let { name: t, field: n } of this.fields) e[t] = n;
          return e;
        }
        getSingleField() {
          H(this.fields.length === 1, `Scope must contain exactly one field`);
          let e = this.fields[0];
          return (H(e, `Field must exist`), e.field);
        }
      }),
      (uT = 1e3),
      ($ = class e {
        network;
        constructor(e) {
          this.network = e;
        }
        static estimate(t, n) {
          let r = Wm(),
            i = Gm(),
            a = t * r + n / i;
          return new e(a);
        }
        static max(t, n) {
          let r = Math.max(t.network, n.network);
          return new e(r);
        }
        static compare(e, t) {
          return e.network < t.network ? -1 : +(e.network > t.network);
        }
        add(e) {
          return ((this.network += e.network), this);
        }
        toString() {
          return `${this.network}ms`;
        }
      }),
      (dT = class e {
        pointers = /* @__PURE__ */ new Map();
        values = /* @__PURE__ */ new Map();
        static fromItem(t, n, r) {
          let i = new e();
          for (let e of r) {
            let r = e.getValue(n);
            (i.addPointer(t, n.pointer), i.addValue(e, r));
          }
          return i;
        }
        getKey() {
          let e = [];
          for (let [t, n] of this.pointers) e.push(`${t.id}-${n}`);
          return e.sort().join(`-`);
        }
        addValue(e, t) {
          this.values.set(e, t);
        }
        getValue(e) {
          return this.values.get(e) ?? null;
        }
        mergeValues(e) {
          for (let [t, n] of e.values) this.addValue(t, n);
        }
        addPointer(e, t) {
          this.pointers.set(e, t);
        }
        getPointer(e) {
          return this.pointers.get(e);
        }
        mergePointers(e) {
          for (let [t, n] of e.pointers) this.addPointer(t, n);
        }
        merge(e) {
          (this.mergeValues(e), this.mergePointers(e));
        }
      }),
      (fT = class e {
        fields;
        tuples;
        constructor(e, t = []) {
          ((this.fields = e), (this.tuples = t));
        }
        push(e) {
          this.tuples.push(e);
        }
        filter(t) {
          let n = this.tuples.filter(t);
          return new e(this.fields, n);
        }
        map(t, n) {
          let r = this.tuples.map(n);
          return new e(t, r);
        }
        sort(t) {
          let n = Array.from(this.tuples).sort(t);
          return new e(this.fields, n);
        }
        slice(t, n) {
          let r = this.tuples.slice(t, n);
          return new e(this.fields, r);
        }
        union(t) {
          let n = new Q();
          for (let e of this.fields) t.fields.has(e) && n.add(e);
          let r = /* @__PURE__ */ new Set(),
            i = new e(n);
          for (let e of this.tuples) {
            let t = e.getKey();
            (r.add(t), i.push(e));
          }
          for (let e of t.tuples) {
            let t = e.getKey();
            r.has(t) || i.push(e);
          }
          return i;
        }
        intersection(t) {
          let n = new Q();
          for (let e of this.fields) t.fields.has(e) && n.add(e);
          let r = /* @__PURE__ */ new Set(),
            i = new e(n);
          for (let e of this.tuples) {
            let t = e.getKey();
            r.add(t);
          }
          for (let e of t.tuples) {
            let t = e.getKey();
            r.has(t) && i.push(e);
          }
          return i;
        }
      }),
      (pT = class {
        isSynchronous;
        constructor(e) {
          this.isSynchronous = e;
        }
      }),
      (mT = class extends pT {
        group;
        getGroup() {
          return (H(this.group, `Node must be in a group`), this.group);
        }
        setGroup(e) {
          (H(!this.group, `Node is already in a group`), (this.group = e));
        }
        evaluateSync() {
          return Xp(this.evaluate(void 0));
        }
        evaluateAsync(e) {
          return Zp(this.evaluate(void 0), void 0, e);
        }
      }),
      (hT = class {
        input;
        field;
        constructor(e, t) {
          ((this.input = e), (this.field = t));
        }
        getHash() {
          return Y(`ProjectionField`, this.input, this.field.id);
        }
      }),
      (gT = class e extends mT {
        input;
        projections;
        passthrough;
        inputGroup;
        constructor(e, t, n) {
          let r = e.isSynchronous;
          for (let e of t) r &&= e.input.isSynchronous;
          (super(r),
            (this.input = e),
            (this.projections = t),
            (this.passthrough = n),
            (this.inputGroup = e.getGroup()));
        }
        getHash() {
          return Y(`RelationalProject`, this.inputGroup.id, ...this.projections, this.passthrough);
        }
        getOutputFields() {
          let e = new Q();
          e.merge(this.passthrough);
          for (let t of this.projections) e.add(t.field);
          return e;
        }
        canProvideOrdering(e) {
          let t = new Q();
          for (let e of this.projections) t.add(e.field);
          for (let { field: n } of e.fields) if (t.has(n)) return !1;
          return !0;
        }
        canProvideResolvedFields() {
          return !0;
        }
        getInputRequiredProps(e) {
          let t = new Q(e.resolvedFields);
          for (let e of this.projections) (t.merge(e.input.referencedFields), t.delete(e.field));
          return new cT(e.ordering, t);
        }
        optimize(e, t) {
          let n = this.getInputRequiredProps(t),
            r = e.optimizeGroup(this.inputGroup, n),
            i = new $(0);
          for (let t of this.projections) {
            let n = t.input.optimize(e);
            i = $.max(i, n);
          }
          return new $(0).add($.max(r, i));
        }
        getOptimized(t) {
          let n = this.getInputRequiredProps(t),
            r = this.inputGroup.getOptimized(n),
            i = this.projections.map((e) => new hT(e.input.getOptimized(), e.field));
          return new e(r, i, this.passthrough);
        }
        *evaluate(e) {
          let t = this.getOutputFields(),
            n = yield* this.input.evaluate(e),
            r = yield* em(
              n.tuples.map((t) =>
                em(
                  this.projections.map((n) => $p({ field: n.field, value: n.input.evaluate(e, t) }))
                )
              )
            );
          return n.map(t, (e, t) => {
            let n = new dT();
            n.mergePointers(e);
            for (let t of this.passthrough) {
              let r = e.getValue(t);
              n.addValue(t, r);
            }
            let i = r[t];
            H(i, `Projections must exist`);
            for (let { field: e, value: t } of i) n.addValue(e, t);
            return n;
          });
        }
      }),
      (_T = { type: 0 }),
      (vT = class extends pT {
        referencedFields;
        referencedOuterFields;
        isSynchronous;
        constructor(e, t, n) {
          (super(n),
            (this.referencedFields = e),
            (this.referencedOuterFields = t),
            (this.isSynchronous = n));
        }
        evaluateSync() {
          return Xp(this.evaluate(void 0, void 0));
        }
        evaluateAsync() {
          return Zp(this.evaluate(void 0, void 0));
        }
      }),
      (yT = { type: 0 }),
      (bT = class {
        when;
        then;
        constructor(e, t) {
          ((this.when = e), (this.then = t));
        }
        getHash() {
          return Y(`CaseCondition`, this.when, this.then);
        }
      }),
      (xT = class e extends vT {
        input;
        conditions;
        otherwise;
        definition = { type: `unknown`, isNullable: !0 };
        constructor(e, t, n) {
          let r = new Q(),
            i = new Q(),
            a = !0;
          e &&
            (r.merge(e.referencedFields),
            i.merge(e.referencedOuterFields),
            (a &&= e.isSynchronous));
          for (let { when: e, then: n } of t)
            (r.merge(e.referencedFields),
              i.merge(e.referencedOuterFields),
              (a &&= e.isSynchronous),
              r.merge(n.referencedFields),
              i.merge(n.referencedOuterFields),
              (a &&= n.isSynchronous));
          (n &&
            (r.merge(n.referencedFields),
            i.merge(n.referencedOuterFields),
            (a &&= n.isSynchronous)),
            super(r, i, a),
            (this.input = e),
            (this.conditions = t),
            (this.otherwise = n));
        }
        getHash() {
          return Y(`ScalarCase`, this.input, ...this.conditions, this.otherwise);
        }
        optimize(e) {
          this.input?.optimize(e);
          for (let t of this.conditions) (t.when.optimize(e), t.then.optimize(e));
          return (this.otherwise?.optimize(e), new $(0));
        }
        getOptimized() {
          let t = this.input?.getOptimized(),
            n = this.conditions.map((e) => new bT(e.when.getOptimized(), e.then.getOptimized())),
            r = this.otherwise?.getOptimized();
          return new e(t, n, r);
        }
        *evaluate(e, t) {
          let {
            input: n,
            conditions: r,
            otherwise: i,
          } = yield* $p({
            input: this.input?.evaluate(e, t) ?? null,
            conditions: em(
              this.conditions.map((n) =>
                $p({ when: n.when.evaluate(e, t), then: n.then.evaluate(e, t) })
              )
            ),
            otherwise: this.otherwise?.evaluate(e, t) ?? null,
          });
          if (this.input) {
            for (let { when: e, then: t } of r) if (Yw.equal(n, e, yT)) return t;
          } else for (let { when: e, then: t } of r) if (om(e)) return t;
          return i;
        }
      }),
      (ST = class {
        normalizer;
        query;
        locale;
        collectionId = 0;
        indexId = 0;
        fieldId = 0;
        subqueries = [];
        constructor(e, t, n) {
          ((this.normalizer = e), (this.query = t), (this.locale = n));
        }
        build() {
          let e = new lT();
          return this.buildQuery(e, this.query);
        }
        buildQuery(e, t) {
          let n = { type: `Select`, ...t };
          return this.buildSelect(e, n);
        }
        buildSelect(e, t) {
          let n = this.buildFrom(e, t.from),
            r = n.getRequiredOrdering();
          if (t.where) {
            let e = n.takeNode(),
              r = this.buildExpression(n, t.where),
              i = this.normalizer.newRelationalFilter(e, r);
            n.setNode(i);
          }
          let i = [],
            a = new Q(),
            o;
          if (t.orderBy) {
            o = new sT();
            for (let e of t.orderBy)
              if (e.type === `Identifier`) {
                let t = n.resolveField(e.name, e.collection);
                if ($e(t)) continue;
                a.add(t.field);
                let r = new oT(t.field, e.direction);
                o.push(r);
              } else {
                let t = this.buildExpression(n, e),
                  r = new aT(Um(this.fieldId++), void 0, t.definition, void 0),
                  a = new hT(t, r);
                i.push(a);
                let s = new oT(r, e.direction);
                o.push(s);
              }
            o.merge(r);
          } else o = r;
          let s = this.buildSelectList(n, t.select, a, i);
          if ((s.setOrdering(o), t.offset)) {
            let n = s.takeNode(),
              r = this.buildExpression(e, t.offset),
              i = this.normalizer.newRelationalOffset(n, r, o);
            s.setNode(i);
          }
          if (t.limit) {
            let n = s.takeNode(),
              r = this.buildExpression(e, t.limit),
              i = this.normalizer.newRelationalLimit(n, r, o);
            s.setNode(i);
          }
          return s;
        }
        buildSelectList(e, t, n, r) {
          let i = e.push(),
            a = new Q(n),
            o = [...r];
          for (let n of t)
            if (n.type === `Identifier`) {
              let t = e.resolveField(n.name, n.collection);
              if ($e(t)) continue;
              (a.add(t.field), i.addField({ ...t, name: n.alias ?? t.name }));
            } else {
              let t = this.buildExpression(e, n);
              H(n.alias, `Subqueries should have an alias`);
              let r = Um(this.fieldId++),
                a = n.alias,
                s = new aT(r, a, t.definition, void 0),
                c = new hT(t, s);
              (o.push(c), i.addField({ field: s, name: a }));
            }
          let s = e.takeNode(),
            c = this.normalizer.newRelationalProject(s, o, a);
          return (i.setNode(c), i);
        }
        buildFrom(e, t) {
          switch (t.type) {
            case `Collection`:
              return this.buildCollection(e, t);
            case `LeftJoin`:
              return this.buildJoin(e, t);
            default:
              U(t, `Unsupported from type`);
          }
        }
        buildCollection(e, t) {
          let n = e.push(),
            r = Nm(t.data, this.locale),
            i = t.alias,
            a = new rT(Vm(this.collectionId++), i, r);
          for (let [e, t] of Object.entries(r.schema)) {
            let r = new aT(Um(this.fieldId++), e, t, a);
            (n.addField({ field: r, name: e, collectionName: i }), a.addNamedField(e, r));
          }
          {
            let e = new aT(Um(this.fieldId++), eT, { type: `number`, isNullable: !1 }, a);
            n.addField({ field: e, name: eT, collectionName: i });
            let t = new sT(),
              r = new oT(e);
            (t.push(r), n.setOrdering(t));
          }
          for (let e of r.indexes) {
            let t = [];
            for (let r of e.fields) {
              let e = this.buildExpression(n, r);
              t.push(e);
            }
            let r;
            e.where && (r = this.buildExpression(n, e.where));
            let i = new sT(),
              o = new iT(Hm(this.indexId++), e, a, t, r, i);
            a.indexes.add(o);
          }
          let o = this.normalizer.newRelationalScan(a);
          return (n.setNode(o), n);
        }
        buildJoin(e, t) {
          let n = this.buildFrom(e, t.left),
            r = this.buildFrom(e, t.right),
            i = new sT(),
            a = n.getRequiredOrdering();
          i.merge(a);
          let o = r.getRequiredOrdering();
          i.merge(o);
          let s = e.push();
          (s.addFieldsFromScope(n), s.addFieldsFromScope(r), s.setOrdering(i));
          let c = this.buildExpression(s, t.constraint),
            l = n.takeNode(),
            u = r.takeNode(),
            d;
          switch (t.type) {
            case `LeftJoin`:
              d = this.normalizer.newRelationalLeftJoin(l, u, c);
              break;
            default:
              U(t.type, `Unsupported join type`);
          }
          return (s.setNode(d), s);
        }
        buildExpression(e, t) {
          switch (t.type) {
            case `Identifier`:
              return this.buildIdentifier(e, t);
            case `LiteralValue`:
              return this.buildLiteralValue(t);
            case `FunctionCall`:
              return this.buildFunctionCall(e, t);
            case `Case`:
              return this.buildCase(e, t);
            case `UnaryOperation`:
              return this.buildUnaryOperation(e, t);
            case `BinaryOperation`:
              return this.buildBinaryOperation(e, t);
            case `TypeCast`:
              return this.buildTypeCast(e, t);
            case `Select`:
              throw Error(`Subqueries are only supported inside subquery function calls`);
            default:
              U(t, `Unsupported expression`);
          }
        }
        buildIdentifier(e, t) {
          let n = e.resolveField(t.name, t.collection);
          if (n) {
            let e = !1;
            for (let t of this.subqueries)
              e
                ? t.referencedOuterFields.add(n.field)
                : ((e = t.inScope.has(n)), e && t.referencedFields.add(n.field));
            return this.normalizer.newScalarVariable(n.field, e);
          }
          return this.normalizer.newScalarConstant(Xw, null);
        }
        buildLiteralValue(e) {
          let t = Yw.parse(e.value);
          return this.normalizer.newScalarConstant(Xw, t);
        }
        buildFunctionCall(e, t) {
          let n = (n) => {
              let r = t.arguments[n];
              return (H(r, `Missing argument`), this.buildExpression(e, r));
            },
            r = t.functionName;
          switch (r) {
            case `CONTAINS`: {
              let e = n(0),
                t = n(1);
              return this.normalizer.newScalarContains(e, t);
            }
            case `STARTS_WITH`: {
              let e = n(0),
                t = n(1);
              return this.normalizer.newScalarStartsWith(e, t);
            }
            case `ENDS_WITH`: {
              let e = n(0),
                t = n(1);
              return this.normalizer.newScalarEndsWith(e, t);
            }
            case `LENGTH`: {
              let e = n(0);
              return this.normalizer.newScalarLength(e);
            }
            case `INDEX_OF`: {
              let e = n(0),
                t = n(1);
              return this.normalizer.newScalarIndexOf(e, t);
            }
            case `ARRAY`: {
              let n = t.arguments[0];
              return (
                H(n, `Missing argument`),
                H(n.type === `Select`, `Subqueries require a select expression`),
                this.buildSubqueryArray(e, n)
              );
            }
            case `FLAT_ARRAY`: {
              let n = t.arguments[0];
              return (
                H(n, `Missing argument`),
                H(n.type === `Select`, `Subqueries require a select expression`),
                this.buildSubqueryFlatArray(e, n)
              );
            }
            case `INTERSECT`: {
              let e = n(0),
                t = n(1);
              return this.normalizer.newScalarIntersection(e, t);
            }
            default:
              U(r, `Unsupported function name`);
          }
        }
        buildSubqueryArray(e, t) {
          try {
            let n = new CT(e);
            this.subqueries.push(n);
            let r = this.buildSelect(e, t),
              i = r.takeNode(),
              a = r.getNamedFields(),
              o = r.getRequiredOrdering(),
              s = n.referencedFields,
              c = n.referencedOuterFields;
            return this.normalizer.newScalarArray(i, a, o, s, c);
          } finally {
            this.subqueries.pop();
          }
        }
        buildSubqueryFlatArray(e, t) {
          try {
            let n = new CT(e);
            this.subqueries.push(n);
            let r = this.buildSelect(e, t),
              i = r.takeNode(),
              a = r.getSingleField(),
              o = r.getRequiredOrdering(),
              s = n.referencedFields,
              c = n.referencedOuterFields;
            return this.normalizer.newScalarFlatArray(i, a, o, s, c);
          } finally {
            this.subqueries.pop();
          }
        }
        buildCase(e, t) {
          let n;
          t.value && (n = this.buildExpression(e, t.value));
          let r = t.conditions.map(
              (t) => new bT(this.buildExpression(e, t.when), this.buildExpression(e, t.then))
            ),
            i;
          return (
            t.else && (i = this.buildExpression(e, t.else)),
            this.normalizer.newScalarCase(n, r, i)
          );
        }
        buildUnaryOperation(e, t) {
          let n = this.buildExpression(e, t.value);
          switch (t.operator) {
            case `not`:
              return this.normalizer.newScalarNot(n);
            default:
              U(t.operator, `Unsupported unary operator`);
          }
        }
        buildBinaryOperation(e, t) {
          let n = this.buildExpression(e, t.left),
            r = this.buildExpression(e, t.right);
          switch (t.operator) {
            case `and`:
              return this.normalizer.newScalarAnd(n, r);
            case `or`:
              return this.normalizer.newScalarOr(n, r);
            case `==`:
              return this.normalizer.newScalarEquals(n, r);
            case `!=`:
              return this.normalizer.newScalarNotEquals(n, r);
            case `<`:
              return this.normalizer.newScalarLessThan(n, r);
            case `<=`:
              return this.normalizer.newScalarLessThanOrEqual(n, r);
            case `>`:
              return this.normalizer.newScalarGreaterThan(n, r);
            case `>=`:
              return this.normalizer.newScalarGreaterThanOrEqual(n, r);
            case `in`:
              return this.normalizer.newScalarIn(n, r);
            default:
              U(t.operator, `Unsupported binary operator`);
          }
        }
        buildTypeCast(e, t) {
          let n = this.buildExpression(e, t.value);
          switch (t.dataType) {
            case `BOOLEAN`:
              return this.normalizer.newScalarCast(n, { type: `boolean`, isNullable: !0 });
            case `DATE`:
              return this.normalizer.newScalarCast(n, { type: `date`, isNullable: !0 });
            case `NUMBER`:
              return this.normalizer.newScalarCast(n, { type: `number`, isNullable: !0 });
            case `STRING`:
              return this.normalizer.newScalarCast(n, { type: `string`, isNullable: !0 });
            default:
              throw Error(`Unsupported data type`);
          }
        }
      }),
      (CT = class {
        inScope;
        referencedFields = new Q();
        referencedOuterFields = new Q();
        constructor(e) {
          this.inScope = e;
        }
      }),
      (wT = class e extends mT {
        input;
        predicate;
        inputGroup;
        constructor(e, t) {
          (super(e.isSynchronous && t.isSynchronous),
            (this.input = e),
            (this.predicate = t),
            (this.inputGroup = e.getGroup()));
        }
        getHash() {
          return Y(`RelationalFilter`, this.inputGroup.id, this.predicate);
        }
        getOutputFields() {
          return this.inputGroup.relational.outputFields;
        }
        canProvideOrdering() {
          return !0;
        }
        canProvideResolvedFields() {
          return !0;
        }
        getInputRequiredProps(e) {
          let t = new Q(e.resolvedFields);
          return (t.merge(this.predicate.referencedFields), new cT(e.ordering, t));
        }
        optimize(e, t) {
          let n = this.getInputRequiredProps(t),
            r = e.optimizeGroup(this.inputGroup, n),
            i = this.predicate.optimize(e);
          return new $(0).add($.max(r, i));
        }
        getOptimized(t) {
          let n = this.getInputRequiredProps(t),
            r = this.inputGroup.getOptimized(n),
            i = this.predicate.getOptimized();
          return new e(r, i);
        }
        *evaluate(e) {
          let t = yield* this.input.evaluate(e),
            n = yield* em(t.tuples.map((t) => this.predicate.evaluate(e, t)));
          return t.filter((e, t) => om(n[t] ?? null));
        }
      }),
      (TT = class e extends mT {
        index;
        query;
        constructor(e, t) {
          (super(!1), (this.index = e), (this.query = t));
        }
        getHash() {
          return Y(`RelationalIndexLookup`, this.index.id, ...this.query);
        }
        getOutputFields() {
          return this.index.collection.fields;
        }
        canProvideOrdering(e) {
          return e.equals(this.index.ordering);
        }
        canProvideResolvedFields(e) {
          return e.subsetOf(this.index.resolvedFields);
        }
        optimize() {
          let e = this.query.every((e) => e.type === `All`);
          return $.estimate(1, e ? 100 * uT : 50 * uT);
        }
        getOptimized() {
          return new e(this.index, this.query);
        }
        *evaluate() {
          let e = this.index,
            t = e.collection,
            n = this.getOutputFields(),
            r = yield e.data.lookupItems(this.query, qp()),
            i = qp(),
            a = [];
          for (let n of r) {
            let r = Yp(i);
            (r && (yield r), a.push(dT.fromItem(t, n, e.resolvedFields)));
          }
          return new fT(n, a);
        }
      }),
      (ET = class e extends mT {
        index;
        values;
        constructor(e, t) {
          (super(!1), (this.index = e), (this.values = t));
        }
        getHash() {
          return Y(`RelationalIndexLookupIn`, this.index.id, this.values);
        }
        getOutputFields() {
          return this.index.collection.fields;
        }
        canProvideOrdering(e) {
          return e.length === 0;
        }
        canProvideResolvedFields(e) {
          return e.subsetOf(this.index.resolvedFields);
        }
        optimize(e) {
          let t = $.estimate(1, 50 * uT),
            n = this.values.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          return new e(this.index, this.values.getOptimized());
        }
        *evaluate(e) {
          let t = this.index,
            n = t.collection,
            r = this.getOutputFields(),
            i = yield* this.values.evaluate(e, void 0);
          if (i?.type !== `array`) return new fT(r, []);
          let a = i.value.map((e) => {
              let n = Km(t.lookupNodes.length);
              return ((n[0] = { type: `Equals`, value: e }), t.data.lookupItems(n, qp()));
            }),
            o = yield Promise.all(a),
            s = qp(),
            c = /* @__PURE__ */ new Set(),
            l = [];
          for (let e of o)
            for (let r of e) {
              if (c.has(r.pointer)) continue;
              c.add(r.pointer);
              let e = Yp(s);
              (e && (yield e), l.push(dT.fromItem(n, r, t.resolvedFields)));
            }
          return new fT(r, l);
        }
      }),
      (DT = class e extends mT {
        left;
        right;
        leftGroup;
        rightGroup;
        constructor(e, t) {
          (super(e.isSynchronous && t.isSynchronous),
            (this.left = e),
            (this.right = t),
            (this.leftGroup = e.getGroup()),
            (this.rightGroup = t.getGroup()));
        }
        getHash() {
          return Y(`RelationalIntersection`, this.leftGroup.id, this.rightGroup.id);
        }
        getOutputFields() {
          let e = new Q(),
            t = this.leftGroup.relational.outputFields,
            n = this.rightGroup.relational.outputFields;
          for (let r of t) n.has(r) && e.add(r);
          return e;
        }
        canProvideOrdering() {
          return !1;
        }
        canProvideResolvedFields() {
          return !0;
        }
        getChildRequiredProps(e) {
          return new cT(new sT(), e.resolvedFields);
        }
        optimize(e, t) {
          let n = this.getChildRequiredProps(t),
            r = e.optimizeGroup(this.leftGroup, n),
            i = this.getChildRequiredProps(t),
            a = e.optimizeGroup(this.rightGroup, i);
          return $.max(r, a);
        }
        getOptimized(t) {
          let n = this.getChildRequiredProps(t),
            r = this.leftGroup.getOptimized(n),
            i = this.getChildRequiredProps(t),
            a = this.rightGroup.getOptimized(i);
          return new e(r, a);
        }
        *evaluate(e) {
          let { left: t, right: n } = yield* $p({
            left: this.left.evaluate(e),
            right: this.right.evaluate(e),
          });
          return t.intersection(n);
        }
      }),
      (OT = class e extends mT {
        collection;
        constructor(e) {
          (super(!1), (this.collection = e));
        }
        getHash() {
          return Y(`RelationalScan`, this.collection.id);
        }
        getOutputFields() {
          return this.collection.fields;
        }
        canProvideOrdering() {
          return !1;
        }
        getScanFields() {
          return this.collection.data.scannedFields
            ? new Q(Array.from(this.collection.fields).filter((e) => e.isProvidedByScan()))
            : this.collection.fields;
        }
        canProvideResolvedFields(e) {
          return e.subsetOf(this.getScanFields());
        }
        optimize() {
          return $.estimate(1, 200 * uT);
        }
        getOptimized() {
          return new e(this.collection);
        }
        *evaluate() {
          let e = this.collection,
            t = this.getOutputFields(),
            n = this.getScanFields(),
            r = yield e.data.scanItems(qp()),
            i = qp(),
            a = [];
          for (let t of r) {
            let r = Yp(i);
            (r && (yield r), a.push(dT.fromItem(e, t, n)));
          }
          return new fT(t, a);
        }
      }),
      (kT = class e extends mT {
        left;
        right;
        leftGroup;
        rightGroup;
        constructor(e, t) {
          (super(e.isSynchronous && t.isSynchronous),
            (this.left = e),
            (this.right = t),
            (this.leftGroup = e.getGroup()),
            (this.rightGroup = t.getGroup()));
        }
        getHash() {
          return Y(`RelationalUnion`, this.leftGroup.id, this.rightGroup.id);
        }
        getOutputFields() {
          let e = new Q(),
            t = this.leftGroup.relational.outputFields,
            n = this.rightGroup.relational.outputFields;
          for (let r of t) n.has(r) && e.add(r);
          return e;
        }
        canProvideOrdering() {
          return !1;
        }
        canProvideResolvedFields() {
          return !0;
        }
        getChildRequiredProps(e) {
          return new cT(new sT(), e.resolvedFields);
        }
        optimize(e, t) {
          let n = this.getChildRequiredProps(t),
            r = e.optimizeGroup(this.leftGroup, n),
            i = this.getChildRequiredProps(t),
            a = e.optimizeGroup(this.rightGroup, i);
          return $.max(r, a);
        }
        getOptimized(t) {
          let n = this.getChildRequiredProps(t),
            r = this.leftGroup.getOptimized(n),
            i = this.getChildRequiredProps(t),
            a = this.rightGroup.getOptimized(i);
          return new e(r, a);
        }
        *evaluate(e) {
          let { left: t, right: n } = yield* $p({
            left: this.left.evaluate(e),
            right: this.right.evaluate(e),
          });
          return t.union(n);
        }
      }),
      (AT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarAnd`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: om(n) && om(r) };
        }
      }),
      (jT = class extends vT {
        definition;
        value;
        constructor(e, t) {
          let n = new Q(),
            r = new Q();
          (super(n, r, !0), (this.definition = e), (this.value = t));
        }
        getHash() {
          return Y(`ScalarConstant`, this.definition, this.value);
        }
        optimize() {
          return new $(0);
        }
        getOptimized() {
          return this;
        }
        *evaluate() {
          return this.value;
        }
      }),
      (MT = { type: 0 }),
      (NT = class e extends vT {
        source;
        target;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.source = e), (this.target = t));
        }
        getHash() {
          return Y(`ScalarContains`, this.source, this.target);
        }
        optimize(e) {
          let t = this.source.optimize(e),
            n = this.target.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.source.getOptimized(),
            n = this.target.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { source: n, target: r } = yield* $p({
            source: this.source.evaluate(e, t),
            target: this.target.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.contains(n, r, MT) };
        }
      }),
      (PT = { type: 0 }),
      (FT = class e extends vT {
        source;
        target;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.source = e), (this.target = t));
        }
        getHash() {
          return Y(`ScalarEndsWith`, this.source, this.target);
        }
        optimize(e) {
          let t = this.source.optimize(e),
            n = this.target.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.source.getOptimized(),
            n = this.target.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { source: n, target: r } = yield* $p({
            source: this.source.evaluate(e, t),
            target: this.target.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.endsWith(n, r, PT) };
        }
      }),
      (IT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarEquals`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.equal(n, r, _T) };
        }
      }),
      (LT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarGreaterThan`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.greaterThan(n, r, _T) };
        }
      }),
      (RT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarGreaterThanOrEqual`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.greaterThanOrEqual(n, r, _T) };
        }
      }),
      (zT = { type: 0 }),
      (BT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarIn`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.in(n, r, zT) };
        }
      }),
      (VT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarLessThan`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.lessThan(n, r, _T) };
        }
      }),
      (HT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarLessThanOrEqual`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.lessThanOrEqual(n, r, _T) };
        }
      }),
      (UT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarNotEquals`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: !Yw.equal(n, r, _T) };
        }
      }),
      (WT = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarOr`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: om(n) || om(r) };
        }
      }),
      (GT = { type: 0 }),
      (KT = class e extends vT {
        source;
        target;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.source = e), (this.target = t));
        }
        getHash() {
          return Y(`ScalarStartsWith`, this.source, this.target);
        }
        optimize(e) {
          let t = this.source.optimize(e),
            n = this.target.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.source.getOptimized(),
            n = this.target.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { source: n, target: r } = yield* $p({
            source: this.source.evaluate(e, t),
            target: this.target.evaluate(e, t),
          });
          return { type: `boolean`, value: Yw.startsWith(n, r, GT) };
        }
      }),
      (qT = class {
        normalizer;
        memo;
        constructor(e) {
          ((this.normalizer = e), (this.memo = e.memo));
        }
        explore(e) {
          let t = e.getGroup();
          if (e instanceof wT) {
            if (e.predicate instanceof AT) {
              let n = new DT(
                this.normalizer.newRelationalFilter(e.input, e.predicate.left),
                this.normalizer.newRelationalFilter(e.input, e.predicate.right)
              );
              this.memo.addRelational(n, t);
            }
            if (e.predicate instanceof WT) {
              let n = new kT(
                this.normalizer.newRelationalFilter(e.input, e.predicate.left),
                this.normalizer.newRelationalFilter(e.input, e.predicate.right)
              );
              this.memo.addRelational(n, t);
            }
          }
          if (e instanceof OT)
            for (let n of e.collection.indexes) {
              if (n.constraint) continue;
              let e = new TT(n, Km(n.lookupNodes.length));
              this.memo.addRelational(e, t);
            }
          if (e instanceof wT) {
            for (let n of e.inputGroup.nodes)
              if (n instanceof OT)
                for (let r of n.collection.indexes) {
                  if (
                    e.predicate instanceof IT &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right instanceof jT &&
                    r.data.supportedLookupTypes.includes(`Equals`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `Equals`, value: e.predicate.right.value };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof BT &&
                    !r.constraint &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right.referencedFields.size === 0 &&
                    r.data.supportedLookupTypes.includes(`Equals`)
                  ) {
                    let n = new ET(r, e.predicate.right);
                    this.memo.addRelational(n, t);
                  }
                  if (
                    e.predicate instanceof UT &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right instanceof jT &&
                    r.data.supportedLookupTypes.includes(`NotEquals`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `NotEquals`, value: e.predicate.right.value };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof VT &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right instanceof jT &&
                    r.data.supportedLookupTypes.includes(`LessThan`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `LessThan`, value: e.predicate.right.value, inclusive: !1 };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof HT &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right instanceof jT &&
                    r.data.supportedLookupTypes.includes(`LessThan`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `LessThan`, value: e.predicate.right.value, inclusive: !0 };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof LT &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right instanceof jT &&
                    r.data.supportedLookupTypes.includes(`GreaterThan`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `GreaterThan`, value: e.predicate.right.value, inclusive: !1 };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof RT &&
                    e.predicate.left === r.lookupNodes[0] &&
                    e.predicate.right instanceof jT &&
                    r.data.supportedLookupTypes.includes(`GreaterThan`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `GreaterThan`, value: e.predicate.right.value, inclusive: !0 };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof NT &&
                    e.predicate.source === r.lookupNodes[0] &&
                    e.predicate.target instanceof jT &&
                    r.data.supportedLookupTypes.includes(`Contains`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `Contains`, value: e.predicate.target.value };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof KT &&
                    e.predicate.source === r.lookupNodes[0] &&
                    e.predicate.target instanceof jT &&
                    r.data.supportedLookupTypes.includes(`StartsWith`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `StartsWith`, value: e.predicate.target.value };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                  if (
                    e.predicate instanceof FT &&
                    e.predicate.source === r.lookupNodes[0] &&
                    e.predicate.target instanceof jT &&
                    r.data.supportedLookupTypes.includes(`EndsWith`)
                  ) {
                    let n = Km(r.lookupNodes.length);
                    n[0] = { type: `EndsWith`, value: e.predicate.target.value };
                    let i = new TT(r, n);
                    this.memo.addRelational(i, t);
                  }
                }
          }
        }
      }),
      (JT = class {
        id;
        relational;
        nodes = [];
        winners = /* @__PURE__ */ new Map();
        constructor(e, t) {
          ((this.id = e), (this.relational = t));
        }
        addNode(e) {
          (this.nodes.push(e), e.setGroup(this));
        }
        getWinner(e) {
          let t = e.getHash(),
            n = this.winners.get(t);
          if (n) return n;
          let r = new YT();
          return (this.winners.set(t, r), r);
        }
        getOptimized(e) {
          let t = this.getWinner(e);
          H(t.node, `Group not optimized`);
          let n = t.node.getOptimized(e);
          return (n.setGroup(this), n);
        }
      }),
      (YT = class {
        node;
        cost = new $(1 / 0);
        nodes = [];
        update(e, t) {
          (this.nodes.push(e), $.compare(t, this.cost) < 0 && ((this.node = e), (this.cost = t)));
        }
      }),
      (XT = class {
        outputFields;
        constructor(e) {
          this.outputFields = e;
        }
        isCompatible(e) {
          return this.outputFields.equals(e.outputFields);
        }
      }),
      (ZT = class {
        nodes = /* @__PURE__ */ new Map();
        groups = [];
        addGroup(e) {
          let t = new JT(qm(this.groups.length), e);
          return (this.groups.push(t), t);
        }
        addRelational(e, t) {
          let n = e.getHash(),
            r = this.nodes.get(n);
          if (r) return r;
          this.nodes.set(n, e);
          let i = new XT(e.getOutputFields());
          return (
            (t ??= this.addGroup(i)),
            t.addNode(e),
            H(i.isCompatible(t.relational), `Group has inconsistent relational props`),
            e
          );
        }
        addScalar(e) {
          let t = e.getHash();
          return this.nodes.get(t) || (this.nodes.set(t, e), e);
        }
      }),
      (QT = class e extends mT {
        left;
        right;
        constraint;
        leftGroup;
        rightGroup;
        constructor(e, t, n) {
          (super(e.isSynchronous && t.isSynchronous && n.isSynchronous),
            (this.left = e),
            (this.right = t),
            (this.constraint = n),
            (this.leftGroup = e.getGroup()),
            (this.rightGroup = t.getGroup()));
        }
        getHash() {
          return Y(`RelationalLeftJoin`, this.leftGroup.id, this.rightGroup.id, this.constraint);
        }
        getOutputFields() {
          let e = new Q();
          return (
            e.merge(this.leftGroup.relational.outputFields),
            e.merge(this.rightGroup.relational.outputFields),
            e
          );
        }
        canProvideOrdering() {
          return !1;
        }
        canProvideResolvedFields() {
          return !0;
        }
        getChildRequiredProps(e, t) {
          let n = new Q(),
            r = e.relational.outputFields;
          for (let e of t.resolvedFields) r.has(e) && n.add(e);
          for (let e of this.constraint.referencedFields) r.has(e) && n.add(e);
          return new cT(new sT(), n);
        }
        optimize(e, t) {
          let n = this.getChildRequiredProps(this.leftGroup, t),
            r = e.optimizeGroup(this.leftGroup, n),
            i = this.getChildRequiredProps(this.rightGroup, t),
            a = e.optimizeGroup(this.rightGroup, i),
            o = this.constraint.optimize(e);
          return $.max($.max(r, a), o);
        }
        getOptimized(t) {
          let n = this.getChildRequiredProps(this.leftGroup, t),
            r = this.leftGroup.getOptimized(n),
            i = this.getChildRequiredProps(this.rightGroup, t),
            a = this.rightGroup.getOptimized(i),
            o = this.constraint.getOptimized();
          return new e(r, a, o);
        }
        *evaluateScalarEquals(e, t, n, r, i) {
          let a = /* @__PURE__ */ new Map();
          for (let e of t.tuples) {
            let t = yield* r.evaluate(i, e),
              n = JSON.stringify(t?.value ?? null),
              o = a.get(n) ?? [];
            (o.push(e), a.set(n, o));
          }
          let o = new fT(this.getOutputFields());
          for (let t of e.tuples) {
            let e = yield* n.evaluate(i, t),
              r = JSON.stringify(e?.value ?? null),
              s = a.get(r) ?? [];
            if (s.length === 0) o.push(t);
            else
              for (let e of s) {
                let n = new dT();
                (n.merge(t), n.merge(e), o.push(n));
              }
          }
          return o;
        }
        *evaluate(e) {
          let { left: t, right: n } = yield* $p({
            left: this.left.evaluate(e),
            right: this.right.evaluate(e),
          });
          if (this.constraint instanceof IT) {
            if (
              this.constraint.left.referencedFields.subsetOf(
                this.leftGroup.relational.outputFields
              ) &&
              this.constraint.right.referencedFields.subsetOf(
                this.rightGroup.relational.outputFields
              )
            )
              return yield* this.evaluateScalarEquals(
                t,
                n,
                this.constraint.left,
                this.constraint.right,
                e
              );
            if (
              this.constraint.right.referencedFields.subsetOf(
                this.leftGroup.relational.outputFields
              ) &&
              this.constraint.left.referencedFields.subsetOf(
                this.rightGroup.relational.outputFields
              )
            )
              return yield* this.evaluateScalarEquals(
                t,
                n,
                this.constraint.right,
                this.constraint.left,
                e
              );
          }
          let r = new fT(this.getOutputFields());
          for (let i of t.tuples) {
            let t = !1;
            for (let a of n.tuples) {
              let n = new dT();
              (n.merge(i),
                n.merge(a),
                om(yield* this.constraint.evaluate(e, n)) && (r.push(n), (t = !0)));
            }
            t || r.push(i);
          }
          return r;
        }
      }),
      ($T = class e extends mT {
        input;
        limit;
        ordering;
        inputGroup;
        constructor(e, t, n) {
          (super(e.isSynchronous && t.isSynchronous),
            (this.input = e),
            (this.limit = t),
            (this.ordering = n),
            (this.inputGroup = e.getGroup()));
        }
        getHash() {
          return Y(`RelationalLimit`, this.inputGroup.id, this.limit);
        }
        getOutputFields() {
          return this.inputGroup.relational.outputFields;
        }
        canProvideOrdering(e) {
          return e.equals(this.ordering);
        }
        canProvideResolvedFields(e) {
          return Array.from(e).every((e) => e.isProvidedByScan());
        }
        getInputRequiredProps(e) {
          let t = new Q(e.resolvedFields);
          return (t.merge(this.limit.referencedFields), new cT(this.ordering, t));
        }
        optimize(e, t) {
          let n = this.getInputRequiredProps(t),
            r = e.optimizeGroup(this.inputGroup, n),
            i = this.limit.optimize(e);
          return new $(0).add($.max(r, i));
        }
        getOptimized(t) {
          let n = this.getInputRequiredProps(t),
            r = this.inputGroup.getOptimized(n),
            i = this.limit.getOptimized();
          return new e(r, i, this.ordering);
        }
        *evaluate(e) {
          let { input: t, limit: n } = yield* $p({
              input: this.input.evaluate(e),
              limit: this.limit.evaluate(e, void 0),
            }),
            r = ym(n) ?? 1 / 0;
          return r === 1 / 0 ? t : t.slice(0, r);
        }
      }),
      (eE = class e extends mT {
        input;
        offset;
        ordering;
        inputGroup;
        constructor(e, t, n) {
          (super(e.isSynchronous && t.isSynchronous),
            (this.input = e),
            (this.offset = t),
            (this.ordering = n),
            (this.inputGroup = e.getGroup()));
        }
        getHash() {
          return Y(`RelationalOffset`, this.inputGroup.id, this.offset);
        }
        getOutputFields() {
          return this.inputGroup.relational.outputFields;
        }
        canProvideOrdering(e) {
          return e.equals(this.ordering);
        }
        canProvideResolvedFields() {
          return !0;
        }
        getInputRequiredProps(e) {
          let t = new Q(e.resolvedFields);
          return (t.merge(this.offset.referencedFields), new cT(this.ordering, t));
        }
        optimize(e, t) {
          let n = this.getInputRequiredProps(t),
            r = e.optimizeGroup(this.inputGroup, n),
            i = this.offset.optimize(e);
          return new $(0).add($.max(r, i));
        }
        getOptimized(t) {
          let n = this.getInputRequiredProps(t),
            r = this.inputGroup.getOptimized(n),
            i = this.offset.getOptimized();
          return new e(r, i, this.ordering);
        }
        *evaluate(e) {
          let { input: t, offset: n } = yield* $p({
              input: this.input.evaluate(e),
              offset: this.offset.evaluate(e, void 0),
            }),
            r = ym(n) ?? 0;
          return r === 0 ? t : t.slice(r);
        }
      }),
      (tE = class e extends vT {
        input;
        namedFields;
        ordering;
        referencedFields;
        referencedOuterFields;
        inputGroup;
        definition;
        constructor(e, t, n, r, i) {
          (super(r, i, e.isSynchronous),
            (this.input = e),
            (this.namedFields = t),
            (this.ordering = n),
            (this.referencedFields = r),
            (this.referencedOuterFields = i),
            (this.inputGroup = e.getGroup()));
          let a = {},
            o = Object.entries(t);
          for (let [e, t] of o) a[e] = t.definition;
          this.definition = {
            type: `array`,
            isNullable: !1,
            definition: { type: `object`, isNullable: !1, definitions: a },
          };
        }
        getHash() {
          let e = {},
            t = Object.entries(this.namedFields);
          for (let [n, r] of t) e[n] = r.id;
          return Y(
            `ScalarArray`,
            this.inputGroup.id,
            e,
            this.ordering,
            this.referencedFields,
            this.referencedOuterFields
          );
        }
        getInputRequiredProps() {
          let e = new Q(),
            t = Object.values(this.namedFields);
          for (let n of t) $e(n.collection) || e.add(n);
          return new cT(this.ordering, e);
        }
        optimize(e) {
          let t = this.getInputRequiredProps(),
            n = e.optimizeGroup(this.inputGroup, t);
          return new $(0).add(n);
        }
        getOptimized() {
          let t = this.getInputRequiredProps(),
            n = this.inputGroup.getOptimized(t);
          return new e(
            n,
            this.namedFields,
            this.ordering,
            this.referencedFields,
            this.referencedOuterFields
          );
        }
        *evaluate(e, t) {
          let n = new dT();
          (e && n.merge(e), t && n.merge(t));
          let r = yield* this.input.evaluate(n),
            i = Object.entries(this.namedFields);
          return {
            type: `array`,
            value: r.tuples.map((e) => {
              let t = {};
              for (let [n, r] of i) t[n] = e.getValue(r);
              return { type: `object`, value: t };
            }),
          };
        }
      }),
      (nE = class e extends vT {
        input;
        definition;
        constructor(e, t) {
          (super(e.referencedFields, e.referencedOuterFields, e.isSynchronous),
            (this.input = e),
            (this.definition = t),
            H(t.isNullable, `Unsupported non-nullable cast`));
        }
        getHash() {
          return Y(`ScalarCast`, this.input, this.definition);
        }
        optimize(e) {
          return this.input.optimize(e);
        }
        getOptimized() {
          let t = this.input.getOptimized();
          return new e(t, this.definition);
        }
        *evaluate(e, t) {
          let n = yield* this.input.evaluate(e, t);
          return Yw.cast(n, this.definition);
        }
      }),
      (rE = class e extends vT {
        input;
        field;
        ordering;
        referencedFields;
        referencedOuterFields;
        inputGroup;
        definition;
        constructor(e, t, n, r, i) {
          (super(r, i, e.isSynchronous),
            (this.input = e),
            (this.field = t),
            (this.ordering = n),
            (this.referencedFields = r),
            (this.referencedOuterFields = i),
            (this.inputGroup = e.getGroup()),
            (this.definition = { type: `array`, isNullable: !1, definition: t.definition }));
        }
        getHash() {
          return Y(
            `ScalarFlatArray`,
            this.inputGroup.id,
            this.field.id,
            this.ordering,
            this.referencedFields,
            this.referencedOuterFields
          );
        }
        getInputRequiredProps() {
          let e = new Q();
          return ($e(this.field.collection) || e.add(this.field), new cT(this.ordering, e));
        }
        optimize(e) {
          let t = this.getInputRequiredProps(),
            n = e.optimizeGroup(this.inputGroup, t);
          return new $(0).add(n);
        }
        getOptimized() {
          let t = this.getInputRequiredProps(),
            n = this.inputGroup.getOptimized(t);
          return new e(
            n,
            this.field,
            this.ordering,
            this.referencedFields,
            this.referencedOuterFields
          );
        }
        *evaluate(e, t) {
          let n = new dT();
          return (
            e && n.merge(e),
            t && n.merge(t),
            {
              type: `array`,
              value: (yield* this.input.evaluate(n)).tuples.map((e) => e.getValue(this.field)),
            }
          );
        }
      }),
      (iE = { type: 1 }),
      (aE = class e extends vT {
        source;
        target;
        definition = { type: `number`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.source = e), (this.target = t));
        }
        getHash() {
          return Y(`ScalarIndexOf`, this.source, this.target);
        }
        optimize(e) {
          let t = this.source.optimize(e),
            n = this.target.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.source.getOptimized(),
            n = this.target.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { source: n, target: r } = yield* $p({
            source: this.source.evaluate(e, t),
            target: this.target.evaluate(e, t),
          });
          return { type: `number`, value: Yw.indexOf(n, r, iE) };
        }
      }),
      (oE = class extends Error {}),
      (sE = class e extends vT {
        left;
        right;
        definition = {
          type: `array`,
          definition: { type: `string`, isNullable: !1 },
          isNullable: !1,
        };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarIntersection`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
              left: this.left.evaluate(e, t),
              right: this.right.evaluate(e, t),
            }),
            i = Ym(n),
            a = Ym(r),
            o = [],
            s = i.size < a.size ? i : a,
            c = s === i ? a : i;
          for (let e of s) c.has(e) && o.push({ type: `string`, value: e });
          return { type: `array`, value: o };
        }
      }),
      (cE = class e extends vT {
        input;
        definition = { type: `number`, isNullable: !1 };
        constructor(e) {
          (super(e.referencedFields, e.referencedOuterFields, e.isSynchronous), (this.input = e));
        }
        getHash() {
          return Y(`ScalarLength`, this.input);
        }
        optimize(e) {
          return this.input.optimize(e);
        }
        getOptimized() {
          let t = this.input.getOptimized();
          return new e(t);
        }
        *evaluate(e, t) {
          let n = yield* this.input.evaluate(e, t);
          return { type: `number`, value: Yw.length(n) };
        }
      }),
      (lE = class e extends vT {
        input;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e) {
          (super(e.referencedFields, e.referencedOuterFields, e.isSynchronous), (this.input = e));
        }
        getHash() {
          return Y(`ScalarNot`, this.input);
        }
        optimize(e) {
          return this.input.optimize(e);
        }
        getOptimized() {
          let t = this.input.getOptimized();
          return new e(t);
        }
        *evaluate(e, t) {
          return { type: `boolean`, value: !om(yield* this.input.evaluate(e, t)) };
        }
      }),
      (uE = { type: 0 }),
      (dE = class e extends vT {
        left;
        right;
        definition = { type: `boolean`, isNullable: !1 };
        constructor(e, t) {
          let n = new Q();
          (n.merge(e.referencedFields), n.merge(t.referencedFields));
          let r = new Q();
          (r.merge(e.referencedOuterFields), r.merge(t.referencedOuterFields));
          let i = e.isSynchronous && t.isSynchronous;
          (super(n, r, i), (this.left = e), (this.right = t));
        }
        getHash() {
          return Y(`ScalarNotIn`, this.left, this.right);
        }
        optimize(e) {
          let t = this.left.optimize(e),
            n = this.right.optimize(e);
          return $.max(t, n);
        }
        getOptimized() {
          let t = this.left.getOptimized(),
            n = this.right.getOptimized();
          return new e(t, n);
        }
        *evaluate(e, t) {
          let { left: n, right: r } = yield* $p({
            left: this.left.evaluate(e, t),
            right: this.right.evaluate(e, t),
          });
          return { type: `boolean`, value: !Yw.in(n, r, uE) };
        }
      }),
      (fE = class extends vT {
        field;
        isOuterField;
        definition;
        constructor(e, t) {
          H(e.name !== eT, `Invalid field name`);
          let n = new Q(),
            r = new Q();
          (t ? r.add(e) : n.add(e),
            super(n, r, !0),
            (this.field = e),
            (this.isOuterField = t),
            (this.definition = e.definition));
        }
        getHash() {
          return Y(`ScalarVariable`, this.field.id, this.isOuterField);
        }
        optimize() {
          return new $(0);
        }
        getOptimized() {
          return this;
        }
        *evaluate(e, t) {
          return this.isOuterField
            ? (H(e, `Context must exist`), e.getValue(this.field))
            : (H(t, `Tuple must exist`), t.getValue(this.field));
        }
      }),
      (pE = class {
        memo;
        constructor(e) {
          this.memo = e;
        }
        finishRelational(e) {
          return this.memo.addRelational(e);
        }
        newRelationalScan(e) {
          let t = new OT(e);
          return this.finishRelational(t);
        }
        newRelationalIndexLookup(e, t) {
          let n = new TT(e, t);
          return this.finishRelational(n);
        }
        newRelationalLeftJoin(e, t, n) {
          let r = new QT(e, t, n);
          return this.finishRelational(r);
        }
        newRelationalRightJoin(e, t, n) {
          return this.newRelationalLeftJoin(t, e, n);
        }
        newRelationalFilter(e, t) {
          if (t instanceof jT && t.value?.type === `boolean` && t.value.value === !0) return e;
          if (e instanceof QT && t.referencedFields.subsetOf(e.leftGroup.relational.outputFields)) {
            let n = this.newRelationalFilter(e.left, t);
            return this.newRelationalLeftJoin(n, e.right, e.constraint);
          }
          let n = new wT(e, t);
          return this.finishRelational(n);
        }
        newRelationalProject(e, t, n) {
          let r = new gT(e, t, n);
          return this.finishRelational(r);
        }
        newRelationalLimit(e, t, n) {
          if (
            e instanceof gT &&
            t.referencedFields.subsetOf(e.inputGroup.relational.outputFields) &&
            n.providedByFields(e.inputGroup.relational.outputFields)
          ) {
            let r = this.newRelationalLimit(e.input, t, n);
            return this.newRelationalProject(r, e.projections, e.passthrough);
          }
          let r = new $T(e, t, n);
          return this.finishRelational(r);
        }
        newRelationalOffset(e, t, n) {
          let r = new eE(e, t, n);
          return this.finishRelational(r);
        }
        finishScalar(e) {
          if (
            !(e instanceof jT) &&
            e.isSynchronous &&
            e.referencedFields.size === 0 &&
            e.referencedOuterFields.size === 0
          ) {
            let t = e.evaluateSync();
            return this.newScalarConstant(e.definition, t);
          }
          return this.memo.addScalar(e);
        }
        removeUnknown(e, t) {
          if (e.definition.type !== `unknown` || t.type === `unknown`) return e;
          let n = { ...t, isNullable: !0 };
          return this.newScalarCast(e, n);
        }
        newScalarVariable(e, t) {
          let n = new fE(e, t);
          return this.finishScalar(n);
        }
        newScalarConstant(e, t) {
          let n = new jT(e, t);
          return this.finishScalar(n);
        }
        newScalarNot(e) {
          if (e instanceof lE)
            return e.input.definition.type === `boolean`
              ? e.input
              : this.newScalarCast(e.input, { type: `boolean`, isNullable: !0 });
          if (e instanceof IT) return this.newScalarNotEquals(e.left, e.right);
          if (e instanceof UT) return this.newScalarEquals(e.left, e.right);
          if (e instanceof VT) return this.newScalarGreaterThanOrEqual(e.left, e.right);
          if (e instanceof HT) return this.newScalarGreaterThan(e.left, e.right);
          if (e instanceof LT) return this.newScalarLessThanOrEqual(e.left, e.right);
          if (e instanceof RT) return this.newScalarLessThan(e.left, e.right);
          if (e instanceof AT) {
            let t = this.newScalarNot(e.left),
              n = this.newScalarNot(e.right);
            return this.newScalarOr(t, n);
          }
          if (e instanceof WT) {
            let t = this.newScalarNot(e.left),
              n = this.newScalarNot(e.right);
            return this.newScalarAnd(t, n);
          }
          let t = new lE(e);
          return this.finishScalar(t);
        }
        newScalarAnd(e, t) {
          if (t instanceof jT && t.value?.type === `boolean` && t.value.value === !0) return e;
          if (
            (e instanceof jT && e.value?.type === `boolean` && e.value.value === !0) ||
            (t instanceof jT && t.value?.type === `boolean` && t.value.value === !1)
          )
            return t;
          if (e instanceof jT && e.value?.type === `boolean` && e.value.value === !1) return e;
          let n = new AT(e, t);
          return this.finishScalar(n);
        }
        newScalarOr(e, t) {
          if (t instanceof jT && t.value?.type === `boolean` && t.value.value === !0) return t;
          if (
            (e instanceof jT && e.value?.type === `boolean` && e.value.value === !0) ||
            (t instanceof jT && t.value?.type === `boolean` && t.value.value === !1)
          )
            return e;
          if (e instanceof jT && e.value?.type === `boolean` && e.value.value === !1) return t;
          let n = new WT(e, t);
          return this.finishScalar(n);
        }
        newScalarEquals(e, t) {
          let n = e instanceof fE;
          if (t instanceof fE && !n) return this.newScalarEquals(t, e);
          ((e = this.removeUnknown(e, t.definition)), (t = this.removeUnknown(t, e.definition)));
          let r = new IT(e, t);
          return this.finishScalar(r);
        }
        newScalarNotEquals(e, t) {
          let n = e instanceof fE;
          if (t instanceof fE && !n) return this.newScalarNotEquals(t, e);
          ((e = this.removeUnknown(e, t.definition)), (t = this.removeUnknown(t, e.definition)));
          let r = new UT(e, t);
          return this.finishScalar(r);
        }
        newScalarLessThan(e, t) {
          let n = e instanceof fE;
          if (t instanceof fE && !n) return this.newScalarGreaterThan(t, e);
          ((e = this.removeUnknown(e, t.definition)), (t = this.removeUnknown(t, e.definition)));
          let r = new VT(e, t);
          return this.finishScalar(r);
        }
        newScalarLessThanOrEqual(e, t) {
          let n = e instanceof fE;
          if (t instanceof fE && !n) return this.newScalarGreaterThanOrEqual(t, e);
          ((e = this.removeUnknown(e, t.definition)), (t = this.removeUnknown(t, e.definition)));
          let r = new HT(e, t);
          return this.finishScalar(r);
        }
        newScalarGreaterThan(e, t) {
          let n = e instanceof fE;
          if (t instanceof fE && !n) return this.newScalarLessThan(t, e);
          ((e = this.removeUnknown(e, t.definition)), (t = this.removeUnknown(t, e.definition)));
          let r = new LT(e, t);
          return this.finishScalar(r);
        }
        newScalarGreaterThanOrEqual(e, t) {
          let n = e instanceof fE;
          if (t instanceof fE && !n) return this.newScalarLessThanOrEqual(t, e);
          ((e = this.removeUnknown(e, t.definition)), (t = this.removeUnknown(t, e.definition)));
          let r = new RT(e, t);
          return this.finishScalar(r);
        }
        newScalarIn(e, t) {
          t.definition.type === `array` && (e = this.removeUnknown(e, t.definition.definition));
          let n = { type: `array`, isNullable: !0, definition: e.definition };
          t = this.removeUnknown(t, n);
          let r = new BT(e, t);
          return this.finishScalar(r);
        }
        newScalarNotIn(e, t) {
          t.definition.type === `array` && (e = this.removeUnknown(e, t.definition.definition));
          let n = { type: `array`, isNullable: !0, definition: e.definition };
          t = this.removeUnknown(t, n);
          let r = new dE(e, t);
          return this.finishScalar(r);
        }
        newScalarCase(e, t, n) {
          if (e) {
            let n = [];
            for (let { when: r, then: i } of t) {
              let t = new bT(this.removeUnknown(r, e.definition), i);
              n.push(t);
            }
            t = n;
          }
          let r = new xT(e, t, n);
          return this.finishScalar(r);
        }
        newScalarContains(e, t) {
          let n = new NT(e, t);
          return this.finishScalar(n);
        }
        newScalarStartsWith(e, t) {
          let n = new KT(e, t);
          return this.finishScalar(n);
        }
        newScalarEndsWith(e, t) {
          let n = new FT(e, t);
          return this.finishScalar(n);
        }
        newScalarLength(e) {
          let t = new cE(e);
          return this.finishScalar(t);
        }
        newScalarIndexOf(e, t) {
          let n = new aE(e, t);
          return this.finishScalar(n);
        }
        newScalarArray(e, t, n, r, i) {
          let a = new tE(e, t, n, r, i);
          return this.finishScalar(a);
        }
        newScalarFlatArray(e, t, n, r, i) {
          let a = new rE(e, t, n, r, i);
          return this.finishScalar(a);
        }
        newScalarIntersection(e, t) {
          let n = new sE(e, t);
          return this.finishScalar(n);
        }
        newScalarCast(e, t) {
          if (e.definition.type === t.type) return e;
          let n = new nE(e, t);
          return this.finishScalar(n);
        }
      }),
      (mE = class extends mT {}),
      (hE = class e extends mE {
        input;
        fields;
        resolver;
        inputGroup;
        constructor(e, t, n) {
          (super(!1),
            (this.input = e),
            (this.fields = t),
            (this.resolver = n),
            (this.inputGroup = e.getGroup()));
        }
        getHash() {
          return Y(`EnforcerResolve`, this.inputGroup.id, this.fields);
        }
        getOutputFields() {
          return this.inputGroup.relational.outputFields;
        }
        canProvideOrdering() {
          return !0;
        }
        canProvideResolvedFields(e) {
          return e.subsetOf(this.fields);
        }
        getInputRequiredProps(e) {
          let t = new Q();
          return new cT(e.ordering, t);
        }
        optimize(e, t) {
          let n = this.getInputRequiredProps(t),
            r = e.optimizeGroup(this.inputGroup, n);
          return $.estimate(0, 100 * uT).add(r);
        }
        getOptimized(t) {
          let n = this.getInputRequiredProps(t),
            r = this.inputGroup.getOptimized(n);
          return new e(r, this.fields, this.resolver);
        }
        *evaluate(e) {
          let t = yield* this.input.evaluate(e);
          H(this.fields.subsetOf(t.fields), `Fields can't be resolved`);
          let n = /* @__PURE__ */ new Map();
          for (let e of this.fields) {
            H(e.collection, `Collection required to resolve field`);
            let t = n.get(e.collection);
            (t || ((t = new Q()), n.set(e.collection, t)), t.add(e));
          }
          for (let e of t.tuples) for (let t of this.fields) Xm(e.getValue(t), this.resolver);
          let r = yield Promise.all(
            Array.from(n).map(async ([e, n]) => {
              let r = [];
              for (let n of t.tuples) {
                let t = n.getPointer(e);
                t && r.push(t);
              }
              let i = await e.data.resolveItems(r, this.resolver.priority);
              return (
                H(i.length === r.length, `Invalid number of items`),
                { collection: e, fields: n, items: i, nextItemIndex: 0 }
              );
            })
          );
          return t.map(t.fields, (e) => {
            let t = new dT();
            t.merge(e);
            for (let n of r) {
              let { collection: r, fields: i, items: a } = n,
                o = e.getPointer(r);
              if (!o) continue;
              let s = a[n.nextItemIndex++];
              (H(s, `Item not found`), H(s.pointer === o, `Pointer mismatch`));
              for (let e of i) {
                let n = e.getValue(s);
                t.addValue(e, n);
              }
            }
            return t;
          });
        }
      }),
      (gE = { type: 0 }),
      (_E = class e extends mE {
        input;
        ordering;
        inputGroup;
        constructor(e, t) {
          (super(e.isSynchronous),
            (this.input = e),
            (this.ordering = t),
            (this.inputGroup = e.getGroup()));
        }
        getHash() {
          return Y(`EnforcerSort`, this.inputGroup.id, this.ordering);
        }
        getOutputFields() {
          return this.inputGroup.relational.outputFields;
        }
        canProvideOrdering(e) {
          return e.equals(this.ordering);
        }
        canProvideResolvedFields() {
          return !0;
        }
        getInputRequiredProps(e) {
          let t = new Q(e.resolvedFields);
          for (let { field: e } of this.ordering.fields)
            e.name !== `index` && ($e(e.collection) || t.add(e));
          return new cT(new sT(), t);
        }
        optimize(e, t) {
          let n = this.getInputRequiredProps(t),
            r = e.optimizeGroup(this.inputGroup, n);
          return new $(0).add(r);
        }
        getOptimized(t) {
          let n = this.getInputRequiredProps(t),
            r = this.inputGroup.getOptimized(n);
          return new e(r, this.ordering);
        }
        *evaluate(e) {
          return (yield* this.input.evaluate(e)).sort((e, t) => {
            for (let { field: n, direction: r } of this.ordering.fields) {
              let i = r === `asc`;
              if (n.name === `index`) {
                let r = n.collection;
                H(r, `Collection required for sorting`);
                let a = e.getPointer(r);
                H(a, `Pointer required for sorting`);
                let o = { pointer: a, data: {} },
                  s = t.getPointer(r);
                H(s, `Pointer required for sorting`);
                let c = { pointer: s, data: {} },
                  l = r.data.compareItems(o, c);
                return i ? l : -l;
              }
              let a = e.getValue(n),
                o = t.getValue(n);
              if (!Yw.equal(a, o, gE)) {
                if (et(a) || Yw.lessThan(a, o, gE)) return i ? -1 : 1;
                if (et(o) || Yw.greaterThan(a, o, gE)) return i ? 1 : -1;
                throw Error(`Invalid comparison`);
              }
            }
            return 0;
          });
        }
      }),
      (vE = class {
        query;
        locale;
        resolver;
        memo = new ZT();
        normalizer = new pE(this.memo);
        explorer = new qT(this.normalizer);
        constructor(e, t, n) {
          ((this.query = e), (this.locale = t), (this.resolver = n));
        }
        optimize(e) {
          let t = new ST(this.normalizer, this.query, this.locale).build(),
            n = Yp(e);
          return n ? n.then(() => this.optimizeBuiltQuery(t)) : this.optimizeBuiltQuery(t);
        }
        optimizeBuiltQuery(e) {
          let t = e.takeNode().getGroup(),
            n = e.getRequiredProps();
          return (this.optimizeGroup(t, n), [t.getOptimized(n), e.getNamedFields()]);
        }
        optimizeGroup(e, t) {
          let n = e.getWinner(t);
          if (n.node) return n.cost;
          let r = e.nodes[0];
          (H(r, `Normalized node not found`), this.createEnforcer(n, r, t));
          for (let r of e.nodes) {
            if (t.canProvide(r)) {
              let e = r.optimize(this, t);
              n.update(r, e);
            }
            t.isMinimal && this.explorer.explore(r);
          }
          return n.cost;
        }
        createEnforcer(e, t, n) {
          if (n.resolvedFields.size > 0) {
            let r = new hE(t, n.resolvedFields, this.resolver),
              i = r.optimize(this, n);
            e.update(r, i);
          }
          if (n.ordering.length > 0) {
            let r = new _E(t, n.ordering),
              i = r.optimize(this, n);
            e.update(r, i);
          }
        }
      }),
      (yE = /* @__PURE__ */ kp(`query-engine`)),
      (bE = class {
        options;
        constructor(e) {
          this.options = e;
        }
        async evalQuery(e, t, n, r, i) {
          let a = !this.options?.localOnly && void 0;
          if (a) {
            let o = await a;
            if (o) {
              let a = await this.resolveSerializableQueryResult(o.rows, o.query ?? e, t, r, i);
              return n ? [a, o.rows] : a;
            }
          }
          yE.enabled && yE.debug(`Query:\n${lh(e)}`);
          let o = new $w(e, t, r),
            s = new vE(e, t, o),
            c = Yp(o.priority);
          c && (await c);
          let l = s.optimize(r),
            [u, d] = at(l) ? await l : l,
            f = Yp(r);
          f && (await f);
          let p = await u.evaluateAsync(r),
            m = Object.entries(d),
            h = [],
            g = [];
          for (let e of p.tuples) {
            let t = Yp(r);
            t && (await t);
            let i = {},
              a = {};
            for (let [t, r] of m) {
              let s = e.getValue(r);
              ((i[t] = o.resolveValue(s)), n && (a[t] = s));
            }
            (n && h.push(a), g.push($p(i, r)));
          }
          let _ = Qp(em(g, r), r);
          return n ? [at(_) ? await _ : _, h] : _;
        }
        async serializeableQuery(e, t, n) {
          return this.evalQuery(e, t, !0, n);
        }
        async query(e, t, n, r) {
          return this.evalQuery(e, t, !1, n, r);
        }
        resolveSerializableQueryResult(e, t, n, r, i) {
          let a = new $w(t, n, r);
          return Qp(
            em(
              e.map(function* (e) {
                let t = i?.get(e);
                if (t) return t;
                let n = {},
                  r;
                for (r in e) {
                  let t = e[r];
                  n[r] = a.resolveValue(t);
                }
                let o = yield* $p(n);
                return (i?.set(e, o), o);
              })
            ),
            void 0,
            !1
          );
        }
      }),
      (xE = /* @__PURE__ */ new qw(/* @__PURE__ */ new bE())),
      (SE = `style[data-framer-breakpoint-css]`),
      (CE = `page`),
      (wE = /* @__PURE__ */ Symbol(`cycle`)),
      (DE = /* @__PURE__ */ new WeakMap()),
      (OE = /* @__PURE__ */ (() => {
        let e = _(null);
        return ((e.displayName = `TickerContext`), e);
      })()),
      (kE = /* @__PURE__ */ (() => {
        let e = _(void 0);
        return ((e.displayName = `TickerItemContext`), e);
      })()),
      (AE = (e, t, n, r, i) => ({
        sign: 1,
        direction: i,
        lengthProp: t,
        viewportLengthProp: n,
        paddingStartProp: r,
        measureItem: (n) => ({ start: n[e], end: n[e] + n[t] }),
        getCumulativeInset: (t) => {
          let n = 0,
            r = t;
          for (; r;) ((n += r[e]), (r = r.offsetParent));
          return n;
        },
      })),
      (jE = /* @__PURE__ */ AE(`offsetLeft`, `offsetWidth`, `innerWidth`, `paddingLeft`, `right`)),
      (ME = /* @__PURE__ */ AE(`offsetTop`, `offsetHeight`, `innerHeight`, `paddingTop`, `bottom`)),
      (NE = {
        ...jE,
        sign: -1,
        direction: `left`,
        paddingStartProp: `paddingRight`,
        measureItem: (e, t) => {
          let n = e.offsetWidth,
            r = Qh(e, t);
          return { start: r, end: r + n };
        },
        getCumulativeInset: (e) => {
          let t = 0,
            n = e;
          for (; n;) ((t += Qh(n, n.offsetParent)), (n = n.offsetParent));
          return t;
        },
      }),
      (PE = { start: `flex-start`, end: `flex-end` }),
      (FE = /* @__PURE__ */ T(cg)),
      (IE = { start: 0, end: 0 }),
      (LE = { display: `flex`, position: `relative` }),
      (RE = {
        display: `flex`,
        position: `relative`,
        willChange: `transform`,
        listStyleType: `none`,
        padding: 0,
        margin: 0,
        justifyContent: `flex-start`,
      }),
      (zE = { duration: 0.2, ease: `linear` }),
      (BE = /* @__PURE__ */ (() => {
        let e = _(null);
        return ((e.displayName = `CarouselContext`), e);
      })()),
      (VE = 0.001),
      (HE = { type: `spring`, stiffness: 200, damping: 40 }),
      (UE = { type: `spring`, stiffness: 700, damping: 53 }),
      (WE = { type: `spring`, stiffness: 80, damping: 10 }),
      (GE = { height: `100%`, width: `100%` }),
      (KE = /* @__PURE__ */ T(function (e, t) {
        let {
            children: n,
            carouselEffectStackDirection: r,
            carouselEffectAlign: i,
            carouselEffectGap: a,
            carouselEffectXOverflow: o,
            carouselEffectYOverflow: c,
            carouselEffectOverflow: l,
            carouselEffectLoop: u,
            carouselEffectAutoPlay: d,
            carouselEffectInterval: f,
            carouselEffectSnap: p,
            carouselEffectTransition: m,
            carouselEffectControls: h,
            as: g,
            ..._
          } = e,
          v = Po(),
          y = r?.startsWith(`column`) ? `y` : `x`,
          b = (y === `x` ? (o ?? l ?? `visible`) : (c ?? l ?? `visible`)) === `visible`,
          x = Tg(a, y),
          S = p === !0 ? `page` : p,
          C = Kh(n),
          w = s(() => We.create(g), [g]);
        return /* @__PURE__ */ O(w, {
          ..._,
          ref: t,
          children: /* @__PURE__ */ k(Sg, {
            axis: y,
            align: i ?? `center`,
            gap: x,
            isStatic: v,
            itemSize: `manual`,
            overflow: b,
            loop: u,
            snap: S,
            transition: m,
            items: C,
            style: GE,
            children: [d && /* @__PURE__ */ O(wg, { intervalSeconds: f ?? 1.5 }), h],
          }),
        });
      })),
      (qE = /* @__PURE__ */ T(function (e, t) {
        let {
            children: n,
            as: r,
            tickerEffectVelocity: i,
            tickerEffectAlign: a,
            axis: o,
            directionModifier: s,
            hoverModifier: c,
            gap: l,
            overflow: u,
            playState: d,
            ...f
          } = e,
          p = r ?? We.div,
          m = Po(),
          h = (d === `paused` ? 0 : (i ?? 100)) * s;
        return /* @__PURE__ */ O(FE, {
          ref: t,
          as: p,
          ...f,
          gap: l,
          axis: o,
          align: a ?? `center`,
          isStatic: m,
          velocity: h,
          hoverFactor: c,
          itemSize: `manual`,
          overflow: u,
        });
      })),
      (JE = /* @__PURE__ */ T(function (e, t) {
        let {
            children: n,
            as: r,
            tickerEffectVelocity: i,
            tickerEffectAlign: a,
            axis: o,
            directionModifier: s,
            hoverModifier: c,
            gap: l,
            overflow: u,
            playState: d,
            ...f
          } = e,
          p = r ?? We.div,
          m = M(null),
          g = he(t, m),
          _ = qe(m, { margin: `100px` }),
          v = ae(),
          y = _ && v,
          b = Ir() === `rtl` && o === `x` ? -1 : 1,
          x = (d === `paused` ? 0 : (i ?? 100)) * s * b,
          S = ve(0),
          C = M(0),
          w = M(!1),
          T = M(!1),
          E = M(!1),
          D = (e) => {
            E.current &&
              e.target &&
              e.target !== e.currentTarget &&
              (e.preventDefault(), e.stopPropagation());
          };
        return (
          ue(
            y
              ? (e, t) => {
                  let n = Math.abs(S.getVelocity()),
                    r = T.current ? x * c : x;
                  if (performance.now() > C.current && (!w.current || n < Math.abs(r))) {
                    let e = (t / 1e3) * r,
                      n = S.get() - e;
                    ((w.current &&= (S.stop(), !1)), S.set(n));
                  }
                }
              : re
          ),
          h(() => {
            d === `paused` && S.stop();
          }, [d, S]),
          /* @__PURE__ */ O(FE, {
            ref: g,
            as: p,
            ...f,
            gap: l,
            axis: o,
            align: a ?? `center`,
            itemSize: `manual`,
            overflow: u,
            _dragX: o === `x` ? S : void 0,
            _dragY: o === `y` ? S : void 0,
            offset: S,
            drag: o,
            dragMomentum: !0,
            onClickCapture: D,
            onDragStart: () => {
              E.current = !0;
            },
            onDragEnd: () => {
              ((C.current = performance.now()),
                (w.current = !0),
                setTimeout(() => {
                  E.current = !1;
                }, 5));
            },
            onMouseEnter: () => {
              T.current = !0;
            },
            onMouseLeave: () => {
              T.current = !1;
            },
          })
        );
      })),
      (YE = /* @__PURE__ */ (() => {
        let e = _(void 0);
        return ((e.displayName = `TickerContext`), e);
      })()),
      (XE = ({ onPlayStateChange: e, children: t }) => {
        let n = s(
          () => ({ start: () => u(() => e(`running`)), stop: () => u(() => e(`paused`)) }),
          [e]
        );
        return /* @__PURE__ */ O(YE.Provider, { value: n, children: t });
      }),
      (ZE = /* @__PURE__ */ T(function (e, t) {
        let {
            children: n,
            tickerEffectDraggable: r,
            tickerEffectStackDirection: i,
            tickerEffectXOverflow: a,
            tickerEffectYOverflow: o,
            tickerEffectOverflow: s,
            tickerEffectGap: c,
            tickerEffectDirectionModifier: l,
            tickerEffectHoverModifier: u,
            tickerEffectPosition: d,
            tickerEffectIsDataRepeater: f,
            style: p,
            ...m
          } = e,
          h = Po(),
          [g, _] = A(`running`),
          v = i?.startsWith(`column`) ? `y` : `x`,
          y = l === `reverse` ? -1 : 1,
          b = q(u) ? u / 100 : 1,
          x = (v === `x` ? (a ?? s ?? `visible`) : (o ?? s ?? `visible`)) === `visible`,
          S = Eg(c, v),
          C = Kh(n),
          w = { ...p, "--ticker-cms-total-children": f ? C.length : void 0, position: d };
        return h || !r
          ? /* @__PURE__ */ O(XE, {
              onPlayStateChange: _,
              children: /* @__PURE__ */ O(qE, {
                ...m,
                style: w,
                ref: t,
                axis: v,
                gap: S,
                overflow: x,
                directionModifier: y,
                hoverModifier: b,
                items: C,
                playState: g,
              }),
            })
          : /* @__PURE__ */ O(XE, {
              onPlayStateChange: _,
              children: /* @__PURE__ */ O(JE, {
                ...m,
                style: w,
                ref: t,
                axis: v,
                gap: S,
                overflow: x,
                directionModifier: y,
                hoverModifier: b,
                items: C,
                playState: g,
              }),
            });
      })),
      (QE = (e) => (t) => {
        let { carouselEffectProps: n, tickerEffectProps: r, domProps: i } = Og(t);
        return t.carouselEffectEnabled
          ? /* @__PURE__ */ O(KE, { ...n, ...i, as: e })
          : t.tickerEffectEnabled
            ? /* @__PURE__ */ O(ZE, { ...r, ...i, as: e })
            : /* @__PURE__ */ O(e, { ...i });
      }),
      ($E = (e) =>
        f.forwardRef((t, n) => {
          let {
              flowEffectEnabled: r,
              flowEffectTransition: i,
              isNestedFlowEffect: a,
              transition: o,
              ...c
            } = t,
            l = s(() => (i ? { default: o, layout: i } : o), [o, i]);
          if (!r) return /* @__PURE__ */ O(e, { ...c, ref: n, transition: o });
          let u = /* @__PURE__ */ O(e, { ...c, ref: n });
          return (
            i && (u = /* @__PURE__ */ O(we, { transition: l, children: u })),
            a || (u = /* @__PURE__ */ O(je, { children: u })),
            u
          );
        })),
      (eD = /* @__PURE__ */ new Set([
        `visibleVariantId`,
        `obscuredVariantId`,
        `threshold`,
        `animateOnce`,
        `variantAppearEffectEnabled`,
        `targets`,
        `exitTarget`,
        `scrollDirection`,
      ])),
      (tD = { inputRange: [], outputRange: [] }),
      (nD = (e) =>
        f.forwardRef((t, n) => {
          if (W.current() === W.canvas) return /* @__PURE__ */ O(e, { ...t, ref: n });
          let [r, i] = Dl(t, eD),
            {
              visibleVariantId: a,
              obscuredVariantId: o,
              animateOnce: s,
              threshold: c,
              variantAppearEffectEnabled: l,
              targets: u,
              exitTarget: d,
              scrollDirection: p,
            } = r,
            [m, h] = f.useState(o),
            g = f.useRef(!1),
            _ = gc(n);
          bc(
            _,
            (e) => {
              r.targets ||
                r.scrollDirection ||
                (s && g.current === !0) ||
                (g.current !== e &&
                  ((g.current = e),
                  f.startTransition(() => {
                    h(e ? a : o);
                  })));
            },
            { enabled: l, animateOnce: s, threshold: { y: c } }
          );
          let v = An(),
            y = f.useRef(v);
          return (
            f.useEffect(() => {
              if (p || !u) return;
              y.current !== v && ((y.current = v), f.startTransition(() => h(o)));
              let e = {},
                t;
              return I((n, { y: r }) => {
                if (!u[0] || (u[0].ref && !u[0].ref.current)) return;
                let { inputRange: i, outputRange: a } = kg(u, (c ?? 0) * r.containerLength, d);
                if (i.length === 0 || i.length !== a.length) return;
                let o = Math.floor(fe(r.current, i, a));
                if (s && e[o]) return;
                e[o] = !0;
                let l = u[o]?.target ?? void 0;
                l !== t &&
                  ((t = l),
                  f.startTransition(() => {
                    h(l);
                  }));
              });
            }, [v, s, c, u, t.variant, p, d]),
            $l(p, (e) => f.startTransition(() => h(e)), { enabled: l, repeat: !s }),
            jn(() => {
              if (!l) return;
              let e = !r.targets && !r.scrollDirection ? r.obscuredVariantId : void 0;
              f.startTransition(() => h(e));
            }),
            !(`variantAppearEffectEnabled` in r) || l === !0
              ? /* @__PURE__ */ O(e, { ...i, variant: m ?? t.variant, ref: _ })
              : /* @__PURE__ */ O(e, { ...i })
          );
        })),
      (rD = (e) => e.target.value),
      (iD = {
        "data-1p-ignore": !0,
        "data-lpignore": !0,
        "data-form-type": `other`,
        autocomplete: `off`,
      }),
      (aD = /* @__PURE__ */ T(function (e, t) {
        let {
            "aria-label": n,
            "aria-labelledby": r,
            "aria-describedby": i,
            autoFocus: a,
            className: o,
            inputName: s,
            max: c,
            min: l,
            placeholder: d,
            required: f,
            step: p,
            style: h,
            type: g,
            maxLength: _,
            value: v,
            defaultValue: y,
            autofillEnabled: b,
            onChange: x,
            onBlur: S,
            onInvalid: w,
            onFocus: T,
            onValid: E,
            onClear: D,
            ...A
          } = e,
          j = jg(v ?? y, g) ?? ``,
          [M, N, P] = Ag(j, !0, x),
          F = na(j),
          I = C(() => {
            (m(() => N(``)), F.current?.focus(), D && u(() => D()));
          }, [D, N, F]),
          ee = xt({ controlRef: F, onValid: E, onInvalid: w, onChange: P, onBlur: S, onFocus: T }),
          te = C(
            (e) => {
              e.target === e.currentTarget && F.current?.focus();
            },
            [F]
          );
        if (g === `hidden`)
          return /* @__PURE__ */ O(We.input, { type: `hidden`, name: s, defaultValue: y });
        let ne = b === !1 ? iD : void 0,
          re = !!M,
          ie = !!D && re,
          ae = El(oD, Wt, o, g === `text` && sD, g === `textarea` && cD);
        return /* @__PURE__ */ k(We.div, {
          ref: t,
          onClick: te,
          style: h,
          className: ae,
          ...A,
          children: [
            g === `textarea`
              ? /* @__PURE__ */ O(We.textarea, {
                  ref: F,
                  ...ne,
                  ...ee,
                  "aria-label": n,
                  "aria-labelledby": r,
                  "aria-describedby": i,
                  required: f,
                  autoFocus: a,
                  name: s,
                  placeholder: d,
                  className: Ut,
                  value: M,
                  maxLength: _,
                })
              : /* @__PURE__ */ O(We.input, {
                  ref: F,
                  ...ne,
                  ...ee,
                  "aria-label": n,
                  "aria-labelledby": r,
                  "aria-describedby": i,
                  type: g,
                  required: f,
                  autoFocus: a,
                  name: s,
                  placeholder: d,
                  className: El(Ut, !re && `framer-form-input-empty`),
                  value: M,
                  min: l,
                  max: c,
                  step: p,
                  maxLength: _,
                }),
            ie &&
              /* @__PURE__ */ O(`button`, {
                type: `button`,
                className: lD,
                onClick: I,
                "aria-label": `Clear`,
                children: /* @__PURE__ */ O(Mg, {}),
              }),
          ],
        });
      })),
      (oD = `framer-form-text-input`),
      (sD = `framer-form-text-input-type`),
      (cD = `framer-form-textarea-input-type`),
      (lD = `framer-form-text-input-clear`),
      (uD = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14"><path d="m1.5 8 7-7M9 5.5l-3 3" stroke="%23999" stroke-width="1.5" stroke-linecap="round"></path></svg>`),
      (dD = `<svg xmlns="http://www.w3.org/2000/svg" transform="scale(-1, 1)" width="14" height="14"><path d="m1.5 8 7-7M9 5.5l-3 3" stroke="%23999" stroke-width="1.5" stroke-linecap="round"></path></svg>`),
      (fD = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><path fill="rgb(153, 153, 153)" d="M3 5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2H3Z" opacity=".3"/><path fill="transparent" stroke="rgb(153, 153, 153)" stroke-width="1.5" d="M3.25 5.25a2 2 0 0 1 2-2h5.5a2 2 0 0 1 2 2v5.5a2 2 0 0 1-2 2h-5.5a2 2 0 0 1-2-2ZM3 6.75h9.5"/></svg>`),
      (pD = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><path fill="transparent" stroke="rgb(153, 153, 153)" stroke-width="1.5" d="M2.5 8a5.5 5.5 0 1 1 11 0 5.5 5.5 0 1 1-11 0Z"/><path fill="transparent" stroke="rgb(153, 153, 153)" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7.75 8.25v-3m0 3h2"/></svg>`),
      (mD = /* @__PURE__ */ Hb(
        aD,
        [
          ...qt,
          ...Xt,
          ...Jt,
          K(`.${Wt}`, {
            boxShadow: K.variable(`--framer-input-box-shadow`),
            borderTopLeftRadius: K.variable(`--framer-input-border-radius-top-left`),
            borderTopRightRadius: K.variable(`--framer-input-border-radius-top-right`),
            borderBottomRightRadius: K.variable(`--framer-input-border-radius-bottom-right`),
            borderBottomLeftRadius: K.variable(`--framer-input-border-radius-bottom-left`),
            cornerShape: K.variable(`--framer-input-corner-shape`),
            background: K.variable(`--framer-input-background`),
            transition: K.variable(`--framer-input-focused-transition`),
            transitionProperty: `background, box-shadow`,
          }),
          K(`.${oD} .${Ut}::placeholder`, {
            color: K.variable(`--framer-input-placeholder-color`),
          }),
          K(`.${oD}`, {
            display: `flex`,
            alignItems: `center`,
            padding: K.variable(`--framer-input-padding`),
          }),
          K(`.${oD} .${Ut}`, { flex: 1, minWidth: 0, width: `auto`, padding: 0 }),
          K(`.${oD}.${cD}`, { padding: 0 }),
          K(`.${oD}.${cD} textarea.${Ut}`, {
            width: `100%`,
            padding: K.variable(`--framer-input-padding`),
          }),
          K(`.${oD} .${Ut}[type="date"], .${oD} .${Ut}[type="time"]`, {
            "-webkit-appearance": `none`,
            appearance: `none`,
          }),
          K(`.${oD} .${Ut}::-webkit-date-and-time-value`, { textAlign: `start` }),
          K(`.${oD} textarea`, {
            display: `flex`,
            resize: K.variable(`--framer-textarea-resize`),
            overflowY: `auto`,
            minHeight: `inherit`,
            maxHeight: `inherit`,
            whiteSpace: `break-spaces`,
          }),
          K(`.${oD} textarea::-webkit-resizer`, { background: `no-repeat ${ot(uD)}` }),
          K(`.${oD}:dir(rtl) textarea::-webkit-resizer`, { background: `no-repeat ${ot(dD)}` }),
          K(`.${oD} textarea::-webkit-scrollbar`, { cursor: `pointer`, background: `transparent` }),
          K(`.${oD} textarea::-webkit-scrollbar-thumb:window-inactive`, { opacity: 0 }),
          K(`.${oD} textarea::-webkit-scrollbar-corner`, {
            background: `none`,
            backgroundColor: `transparent`,
            outline: `none`,
          }),
          K(`.${oD} .${Ut}::-webkit-datetime-edit`, {
            height: K.variable(`--framer-input-font-line-height`),
          }),
          K(`.${oD} .${Ut}.${Gt}::-webkit-datetime-edit`, {
            color: K.variable(`--framer-input-placeholder-color`),
            "-webkit-text-fill-color": K.variable(`--framer-input-placeholder-color`),
            overflow: `visible`,
          }),
          K(`.${oD}.${sD}::before`, {
            content: K.variable(`--framer-input-icon-content`, `none`),
            display: `block`,
            flexShrink: 0,
            width: `16px`,
            height: `16px`,
            marginRight: `8px`,
            ...en,
            backgroundPosition: `center`,
            maskPosition: `center`,
            maskImage: K.variable(`--framer-input-icon-mask-image`),
            backgroundImage: K.variable(`--framer-input-icon-image`),
          }),
          K(`.${oD} .${Ut}[type="date"]::before, .${oD} .${Ut}[type="time"]::before`, {
            ...tn,
            paddingLeft: `10px`,
            maskPosition: `10px center`,
            backgroundPosition: `10px center`,
          }),
          K(`.${oD} .${Ut}[type="date"]::before`, {
            maskImage: K.variable(`--framer-input-icon-mask-image`, ot(fD)),
            backgroundImage: K.variable(`--framer-input-icon-image`),
          }),
          K(`.${oD} .${Ut}[type="time"]::before`, {
            maskImage: K.variable(`--framer-input-icon-mask-image`, ot(pD)),
            backgroundImage: K.variable(`--framer-input-icon-image`),
          }),
          K(`.${oD} .${Ut}::-webkit-calendar-picker-indicator`, {
            opacity: 0,
            position: `absolute`,
            right: 0,
            top: 0,
            bottom: 0,
            padding: K.variable(`--framer-input-padding`),
            paddingTop: 0,
            paddingBottom: 0,
            width: `16px`,
            height: `100%`,
          }),
          K(`.${oD}:focus-within, .${oD}.${Kt}`, {
            boxShadow: K.variable(`--framer-input-focused-box-shadow`, `--framer-input-box-shadow`),
            background: K.variable(
              `--framer-input-focused-background`,
              `--framer-input-background`
            ),
          }),
          K(`.${oD}:focus-within::after, .${oD}.${Kt}::after`, {
            borderColor: K.variable(
              `--framer-input-focused-border-color`,
              `--framer-input-border-color`
            ),
            borderStyle: K.variable(
              `--framer-input-focused-border-style`,
              `--framer-input-border-style`
            ),
            borderWidth: K.variable(`--framer-input-focused-border-width`, Yt),
          }),
          K(`.${lD}`, {
            display: `flex`,
            order: 2,
            alignItems: `center`,
            justifyContent: `center`,
            flexShrink: 0,
            width: `16px`,
            height: `16px`,
            marginLeft: `8px`,
            padding: 0,
            border: `none`,
            background: `transparent`,
            cursor: `pointer`,
            color: K.variable(`--framer-input-placeholder-color`),
            transition: `color 0.15s ease`,
          }),
          K(`.${lD}:hover, .${lD}:focus-visible`, {
            color: K.variable(`--framer-input-font-color`),
          }),
        ],
        `framer-lib-form-plain-text-input`
      )),
      (hD = {
        x: void 0,
        y: void 0,
        z: 0,
        translateX: void 0,
        translateY: void 0,
        translateZ: 0,
        rotate: void 0,
        rotateX: 0,
        rotateY: 0,
        rotateZ: void 0,
        scale: 1,
        scaleX: 1,
        scaleY: 1,
        scaleZ: 1,
        skew: 0,
        skewX: 0,
        skewY: 0,
        originX: void 0,
        originY: void 0,
        originZ: void 0,
        perspective: 0,
        transformPerspective: 0,
      }),
      (gD = { opacity: 0 }),
      (_D = { opacity: 1 }),
      (vD = /* @__PURE__ */ Ug(
        /* @__PURE__ */ f.forwardRef(function (e, t) {
          let {
              background: n,
              children: r,
              alt: i,
              draggable: a,
              fitImageDimension: o,
              style: c,
              ...l
            } = e,
            d = { ...c },
            p = s(() => xs(n), [n]),
            [m, h] = A();
          f.useEffect(() => {
            if (!n?.src || !o || p) return;
            let e = document.createElement(`img`);
            ((e.onload = () => {
              e.naturalWidth &&
                e.naturalHeight &&
                u(() => h({ width: e.naturalWidth, height: e.naturalHeight }));
            }),
              (e.src = n.src));
          }, [n?.src, o, p]);
          let g = p ?? m;
          (o && g && ((d[o] = `auto`), (d.aspectRatio = g.width / g.height)),
            n && delete d.background);
          let _ = Ss(e.as);
          return /* @__PURE__ */ k(_, {
            ...l,
            style: d,
            ref: t,
            draggable: a,
            children: [n && /* @__PURE__ */ O(Wo, { image: n, alt: i, draggable: a }), r],
          });
        })
      )),
      (bD = !mr() && typeof Document < `u` && typeof Document.parseHTMLUnsafe == `function`),
      (xD =
        /(<([a-z]+)(?:\s+(?!href[\s=])[^=\s]+=(?:'[^']*'|"[^"]*"))*)(?:(\s+href\s*=)(?:'([^']*)'|"([^"]*)"))?((?:\s+[^=\s]+=(?:'[^']*'|"[^"]*"))*>)/gi),
      (SD = `{{ text-placeholder }}`),
      (CD = `rich-text-wrapper`),
      (wD = /* @__PURE__ */ Ds(
        /* @__PURE__ */ T(function (e, t) {
          let {
              id: n,
              name: r,
              html: i,
              htmlFromDesign: a,
              text: o,
              textFromDesign: c,
              fonts: l = [],
              width: u,
              height: d,
              left: f,
              right: p,
              top: m,
              bottom: g,
              center: _,
              className: v,
              stylesPresetsClassName: y,
              visible: b = !0,
              opacity: x,
              rotation: C = 0,
              verticalAlignment: w = `top`,
              isEditable: T = !1,
              environment: E = W.current,
              withExternalLayout: D = !1,
              positionSticky: k,
              positionStickyTop: A,
              positionStickyRight: j,
              positionStickyBottom: N,
              positionStickyLeft: P,
              __htmlStructure: F,
              __fromCanvasComponent: I = !1,
              _forwardedOverrideId: ee,
              _forwardedOverrides: te,
              _usesDOMRect: ne,
              children: re,
              ...ie
            } = e,
            ae = ms(),
            oe = Ns(e),
            se = M(null),
            ce = t ?? se,
            { navigate: le, getRoute: ue } = Dn(),
            de = kn();
          (Rr(e.preload ?? []), zs(e, ce));
          let fe = S(Jb),
            pe = Zu(),
            me = o,
            L = ee ?? n;
          if (L && te) {
            let e = te[L];
            typeof e == `string` && (me = e);
          }
          let he = ``;
          if (me) {
            let e = Kg(me);
            he = F ? F.replace(SD, e) : `<p>${e}</p>`;
          } else if (i) he = i;
          else if (c) {
            let e = Kg(c);
            he = F ? F.replace(SD, e) : `<p>${e}</p>`;
          } else a && (he = a);
          let ge = xd(),
            _e = s(() => (pe || !ue || !de ? he : qg(he, ue, de, ge)), [he, ue, de, ge]);
          if (
            (h(() => {
              let e = ce.current;
              if (e === null) return;
              function t(e) {
                let t = hd(e.target, ce.current);
                !yr(e) &&
                  le &&
                  t &&
                  t.getAttribute(`target`) !== `_blank` &&
                  id(le, t, ge) &&
                  e.preventDefault();
              }
              return (
                e.addEventListener(`click`, t),
                () => {
                  e.removeEventListener(`click`, t);
                }
              );
            }, [le, ge]),
            Xg(l, I, ce),
            !b)
          )
            return null;
          let ve = T && E() === W.canvas,
            R = {
              outline: `none`,
              display: `flex`,
              flexDirection: `column`,
              justifyContent: Yg(w),
              opacity: ve ? 0 : x,
              flexShrink: 0,
            },
            ye = W.hasRestrictions(),
            be = ds(e, ae || 0, !1),
            xe = ne && (u === `auto` || d === `auto`),
            Se = !!e.transformTemplate || !be || !ye || I || xe,
            Ce = Se ? (e.transformTemplate ?? Ms(_)) : void 0;
          if (!D) {
            if (be && ye && !xe) {
              let e = zy.getNumber(C).toFixed(4);
              ((R.transform = `translate(${be.x}px, ${be.y}px) rotate(${e}deg)`),
                (R.width = be.width),
                (R.minWidth = be.width),
                (R.height = be.height));
            } else
              ((R.left = f),
                (R.right = p),
                (R.top = m),
                (R.bottom = g),
                (R.width = u),
                (R.height = d),
                (R.rotate = C));
            k
              ? (!pe || fe) &&
                ((R.position = `sticky`),
                (R.willChange = `transform`),
                (R.top = A),
                (R.right = j),
                (R.bottom = N),
                (R.left = P))
              : pe && (e.positionFixed || e.positionAbsolute) && (R.position = `absolute`);
          }
          return (
            wl(e, R),
            xl(e, R),
            Object.assign(R, e.style),
            /* @__PURE__ */ O(We.div, {
              id: n,
              ref: ce,
              ...Wg(_b(ie)),
              ...ks(Se ? _ : void 0, e.style),
              style: R,
              layoutId: oe,
              "data-framer-name": r,
              "data-framer-component-type": `DeprecatedRichText`,
              "data-center": _,
              className: El(v, y, CD),
              transformTemplate: Ce,
              dangerouslySetInnerHTML: { __html: _e },
            })
          );
        })
      )),
      (TD = {
        opacity: 1,
        y: 0,
        x: 0,
        scale: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        skewX: 0,
        skewY: 0,
        filter: `none`,
      }),
      (ED =
        /\p{Regional_Indicator}{2}|\p{Emoji}\p{Emoji_Modifier}?\p{Variation_Selector}?(?:\u{200d}\p{Emoji}\p{Emoji_Modifier}?\p{Variation_Selector}?)*|./gu),
      (DD = { textDecoration: `inherit` }),
      (OD = /* @__PURE__ */ T(function (e, t) {
        return /* @__PURE__ */ O(`svg`, { ...e, ref: t, children: e.children });
      })),
      (kD = /* @__PURE__ */ We.create(OD)),
      (AD = /* @__PURE__ */ T(function ({ viewBoxScale: e, viewBox: t, children: n, ...r }, i) {
        return /* @__PURE__ */ O(kD, {
          ...r,
          ref: i,
          viewBox: t,
          children: /* @__PURE__ */ O(We.foreignObject, {
            width: `100%`,
            height: `100%`,
            className: `framer-fit-text`,
            transform: `scale(${e})`,
            style: { overflow: `visible`, transformOrigin: `center center` },
            children: n,
          }),
        });
      })),
      (jD = []),
      (MD = `RichTextContainer`),
      (ND = /* @__PURE__ */ T(function (e, t) {
        let {
            __fromCanvasComponent: n = !1,
            _forwardedOverrideId: r,
            _forwardedOverrides: i,
            _usesDOMRect: a,
            anchorLinkOffsetY: o,
            as: c,
            bottom: l,
            center: u,
            children: d,
            environment: f = W.current,
            fonts: p = jD,
            height: m,
            isEditable: h = !1,
            left: g,
            name: _,
            opacity: v,
            positionSticky: y,
            positionStickyBottom: b,
            positionStickyLeft: x,
            positionStickyRight: C,
            positionStickyTop: w,
            right: T,
            rotation: E = 0,
            style: D,
            _initialStyle: k,
            stylesPresetsClassNames: A,
            text: j,
            top: N,
            verticalAlignment: P = `top`,
            visible: F = !0,
            width: I,
            withExternalLayout: ee = !1,
            viewBox: te,
            viewBoxScale: ne = 1,
            effect: re,
            ...ie
          } = e,
          ae = ms(),
          oe = f(),
          se = oe === W.canvas,
          ce = se || oe === W.export,
          le = S(Jb),
          ue = Ns(e),
          de = M(null),
          fe = t ?? de;
        (zs(e, fe), Xg(p, n, fe));
        let pe = a_(re, fe),
          me = s(() => {
            if (d) return f_(d, A, j, o, void 0, pe.getTokenizer());
          }, [d, A, j, o, pe]);
        if (!F) return null;
        let L = { opacity: h && se ? 0 : v },
          he = Yg(P);
        he !== nn.justifyContent && (L.justifyContent = he);
        let ge = {},
          _e = W.hasRestrictions(),
          ve = ds(e, ae || 0, !1),
          R = a && (I === `auto` || m === `auto`),
          ye = !!e.transformTemplate || !ve || !_e || n || R,
          be = ye ? (e.transformTemplate ?? Ms(u)) : void 0;
        (ee ||
          (ve && _e && !R
            ? ((ge.x = ve.x + (B(D?.x) ? D.x : 0)),
              (ge.y = ve.y + (B(D?.y) ? D.y : 0)),
              (ge.left = 0),
              (ge.top = 0),
              (L.rotate = zy.getNumber(E)),
              (L.width = ve.width),
              (L.minWidth = ve.width),
              (L.height = ve.height))
            : ((L.left = g),
              (L.right = T),
              (L.top = N),
              (L.bottom = l),
              (L.width = I),
              (L.height = m),
              (L.rotate = E)),
          y
            ? (!ce || le) &&
              ((L.position = `sticky`),
              (L.willChange = `transform`),
              (L.top = w),
              (L.right = C),
              (L.bottom = b),
              (L.left = x))
            : se && (e.positionFixed || e.positionAbsolute) && (L.position = `absolute`)),
          wl(e, L),
          xl(e, L),
          Object.assign(L, k, D, ge),
          ue && (ie.layout = `preserve-aspect`));
        let xe = Ss(e.as),
          Se = ie[`data-framer-name`] ?? _,
          Ce = Wg(_b(ie)),
          we = ks(ye ? u : void 0, D);
        return z(e.viewBox)
          ? e.as === void 0
            ? /* @__PURE__ */ O(AD, {
                ...Ce,
                ...we,
                ref: fe,
                style: L,
                layoutId: ue,
                viewBox: te,
                viewBoxScale: ne,
                transformTemplate: be,
                "data-framer-name": Se,
                "data-framer-component-type": MD,
                children: me,
              })
            : /* @__PURE__ */ O(xe, {
                ...Ce,
                ...we,
                ref: fe,
                style: L,
                layoutId: ue,
                transformTemplate: be,
                "data-framer-name": Se,
                "data-framer-component-type": MD,
                children: /* @__PURE__ */ O(AD, {
                  viewBox: te,
                  viewBoxScale: ne,
                  style: { width: `100%`, height: `100%` },
                  children: me,
                }),
              })
          : /* @__PURE__ */ O(xe, {
              ...Ce,
              ...we,
              ref: fe,
              style: L,
              layoutId: ue,
              transformTemplate: be,
              "data-framer-name": Se,
              "data-framer-component-type": MD,
              children: me,
            });
      })),
      (PD = /* @__PURE__ */ Ds(
        /* @__PURE__ */ T(function ({ children: e, html: t, htmlFromDesign: n, ...r }, i) {
          let a = t || e || n;
          if (z(a)) {
            !r.stylesPresetsClassName &&
              V(r.stylesPresetsClassNames) &&
              (r.stylesPresetsClassName = Object.values(r.stylesPresetsClassNames).join(` `));
            let e = { [z(t) ? `html` : `htmlFromDesign`]: a };
            return /* @__PURE__ */ O(wD, { ...r, ...e, ref: i });
          }
          if (!r.stylesPresetsClassNames && z(r.stylesPresetsClassName)) {
            let [e, t, n, i, a] = r.stylesPresetsClassName.split(` `);
            e === void 0 || t === void 0 || n === void 0 || i === void 0 || a === void 0
              ? console.warn(
                  `Encountered invalid stylesPresetsClassNames: ${r.stylesPresetsClassNames}`
                )
              : (r.stylesPresetsClassNames = { h1: e, h2: t, h3: n, p: i, a });
          }
          return /* @__PURE__ */ O(ND, { ...r, ref: i, children: b(a) ? a : void 0 });
        })
      )),
      (FD = /* @__PURE__ */ hr()),
      (ID = class {
        id;
        svg;
        innerHTML;
        viewBox;
        count;
        constructor(e, t, n, r, i = 0) {
          ((this.id = e),
            (this.svg = t),
            (this.innerHTML = n),
            (this.viewBox = r),
            (this.count = i));
        }
      }),
      (LD = `position: absolute; overflow: hidden; bottom: 0; left: 0; width: 0; height: 0; z-index: 0; contain: strict`),
      (RD = class {
        entries = /* @__PURE__ */ new Map();
        vectorSetItems = /* @__PURE__ */ new Map();
        debugGetEntries() {
          return this.entries;
        }
        subscribe(e, t, n, r) {
          if (!e || e === ``) return ``;
          let i = this.entries.get(e);
          if (!i) {
            n ||= `svg${String(tx(e))}_${String(e.length)}`;
            let a = e,
              o,
              s = __(e);
            (s &&
              (t && v_(s, n),
              (s.id = n),
              (o = C_(s)),
              s.removeAttribute(`xmlns`),
              s.removeAttribute(`xlink`),
              s.removeAttribute(`xmlns:xlink`),
              (a = s.outerHTML)),
              (i = this.createDOMElementFor(a, n, o, r)),
              this.entries.set(e, i));
          }
          return ((i.count += 1), i.innerHTML);
        }
        getViewBox(e) {
          if (e && e !== ``) return this.entries.get(e)?.viewBox;
        }
        unsubscribe(e) {
          if (!e || e === ``) return;
          let t = this.entries.get(e);
          t && (--t.count, !(t.count > 0) && setTimeout(() => this.maybeRemoveEntry(e), 5e3));
        }
        maybeRemoveEntry(e) {
          let t = this.entries.get(e);
          t && (t.count > 0 || (this.entries.delete(e), this.removeDOMElement(t)));
        }
        removeDOMElement(e) {
          FD && document?.getElementById(e.id)?.remove();
        }
        getOrCreateTemplateContainer() {
          let e = document.getElementById(`svg-templates`);
          if (e) return e;
          let t = document.createElement(`div`);
          return (
            (t.id = `svg-templates`),
            (t.ariaHidden = `true`),
            (t.style.cssText = LD),
            document.body.appendChild(t),
            t
          );
        }
        maybeAppendTemplate(e, t) {
          if (document.getElementById(e)) return;
          let n = document.createElement(`div`);
          n.innerHTML = t;
          let r = n.firstElementChild;
          r && ((r.id = e), this.getOrCreateTemplateContainer().appendChild(r));
        }
        createDOMElementFor(e, t, n, r) {
          FD && this.maybeAppendTemplate(t, e);
          let i = n ? `0 0 ${n.width} ${n.height}` : void 0,
            a = i ? ` viewBox="${i}"` : ``;
          return new ID(
            t,
            e,
            `<svg style="width:100%;height:100%;${r ? `overflow: visible;` : ``}"${a}><use href="#${t}"/></svg>`,
            i
          );
        }
        template(e, t) {
          return (
            this.vectorSetItems.get(e) ||
              (this.vectorSetItems.set(e, { svg: t, count: 0 }), !FD) ||
              this.maybeAppendTemplate(e, t),
            `#${e}`
          );
        }
        subscribeToTemplate(e) {
          let t = this.vectorSetItems.get(e);
          if (t)
            return (
              t.count++,
              () => {
                let t = this.vectorSetItems.get(e);
                t &&
                  (t.count--,
                  !(t.count > 0) &&
                    setTimeout(() => {
                      this.vectorSetItems.get(e)?.count ||
                        (this.vectorSetItems.delete(e),
                        FD && document?.getElementById(e)?.remove());
                    }, 5e3));
              }
            );
        }
        clear() {
          this.entries.clear();
        }
        generateTemplates() {
          let e = [];
          return (
            e.push(`<div id="svg-templates" style="${LD}" aria-hidden="true">`),
            this.entries.forEach((t) => e.push(t.svg)),
            this.vectorSetItems.forEach((t, n) => {
              let r = t.svg;
              e.push(r.includes(`id="${n}"`) ? r : r.replace(/^<svg/u, `<svg id="${n}"`));
            }),
            e.push(`</div>`),
            e.join(`
`)
          );
        }
      }),
      (zD = /* @__PURE__ */ new RD()),
      (BD = {
        cm: 96 / 2.54,
        mm: 96 / 2.54 / 10,
        Q: 96 / 2.54 / 40,
        in: 96,
        pc: 16,
        pt: 96 / 72,
        px: 1,
        em: 16,
        ex: 8,
        ch: 8,
        rem: 16,
      }),
      (VD = 1e3),
      (HD = `Variable`),
      (UD = `explicitInter`),
      (Ee.prototype.addChild = function ({ transformer: e = (e) => e }) {
        let t = _e(e(this.get()));
        return (this.onChange((n) => t.set(e(n))), t);
      }));
  }))();
}
export {
  Th as $,
  Tb as A,
  K as At,
  E_ as B,
  sC as C,
  $E as Ct,
  bo as D,
  nD as Dt,
  gl as E,
  QE as Et,
  hS as F,
  WD as G,
  mv as H,
  Vb as I,
  Ts as J,
  fn as K,
  uh as L,
  _S as M,
  on as Mt,
  mS as N,
  ut as Nt,
  Wb as O,
  zv as Ot,
  gS as P,
  rn as Pt,
  xE as Q,
  O_ as R,
  PD as S,
  HS as St,
  D_ as T,
  L_ as Tt,
  ga as U,
  ph as V,
  ln as W,
  xC as X,
  sa as Y,
  Ma as Z,
  Dp as _,
  Dn as _t,
  oC as a,
  zD as at,
  bE as b,
  Hb as bt,
  fw as c,
  mu as ct,
  OC as d,
  xh as dt,
  xa as et,
  vD as f,
  Zu as ft,
  Hr as g,
  Fn as gt,
  Ny as h,
  fh as ht,
  GS as i,
  YS as it,
  V_ as j,
  nn as jt,
  El as k,
  W as kt,
  mD as l,
  kn as lt,
  KC as m,
  Na as mt,
  gd as n,
  R_ as nt,
  Wx as o,
  ra as ot,
  tv as p,
  Fr as pt,
  K_ as q,
  pu as r,
  pd as rt,
  jo as s,
  _h as st,
  fd as t,
  z_ as tt,
  aS as u,
  Ju as ut,
  jC as v,
  g_ as vt,
  w_ as w,
  zl as wt,
  Hw as x,
  Uh as xt,
  uS as y,
  Hh as yt,
  k_ as z,
};
//# sourceMappingURL=framer.BnJ0CnNq.mjs.map
