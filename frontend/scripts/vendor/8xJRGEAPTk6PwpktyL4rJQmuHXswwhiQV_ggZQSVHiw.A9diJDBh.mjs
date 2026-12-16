import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  F as t,
  L as n,
  M as r,
  T as i,
  b as a,
  c as o,
  j as s,
  l as c,
  m as l,
  s as u,
  u as d,
  v as f,
  w as ee,
  x as p,
  z as m,
} from "./react.t9otAuTX.mjs";
import { i as te, o as ne, t as h, w as g } from "./motion.xyzh3XuK.mjs";
import {
  A as _,
  D as v,
  Dt as y,
  E as re,
  G as b,
  Q as x,
  R as S,
  S as C,
  St as w,
  T,
  V as E,
  _t as ie,
  a as D,
  bt as O,
  ct as k,
  dt as ae,
  ft as A,
  gt as j,
  h as oe,
  ht as se,
  i as M,
  j as N,
  k as ce,
  kt as P,
  lt as le,
  m as ue,
  mt as de,
  n as fe,
  o as F,
  pt as pe,
  tt as me,
  u as he,
  ut as ge,
  v as _e,
  wt as ve,
  x as ye,
  y as I,
  z as L,
} from "./framer.BnJ0CnNq.mjs";
import {
  C as be,
  D as xe,
  E as Se,
  O as Ce,
  S as we,
  T as Te,
  a as Ee,
  b as De,
  c as Oe,
  d as ke,
  f as Ae,
  i as je,
  l as Me,
  m as Ne,
  n as Pe,
  o as R,
  p as Fe,
  r as Ie,
  s as Le,
  t as Re,
  u as ze,
  w as Be,
  x as Ve,
  y as He,
} from "./shared-lib.BMiNnFFE.mjs";
import { n as z, t as B } from "./FOfkqOZTU.Di0JcqdR.mjs";
import { i as Ue, n as We, r as V, t as H } from "./zcOhzzkMT.tywceeAX.mjs";
import { i as Ge, n as Ke, r as qe, t as Je } from "./lQFI7o127.A_N21wBq.mjs";
import { i as Ye, n as Xe, r as Ze, t as Qe } from "./aicAc0RKg.NaCYnJtT.mjs";
import { i as $e, n as et, r as tt, t as nt } from "./MP2CtZji5._dAVi72m.mjs";
import { i as rt, n as it, r as at, t as ot } from "./uXKckyOoX.BGJximN2.mjs";
import { i as st, n as ct, r as lt, t as ut } from "./GjluATXF8.D6ejK8xA.mjs";
import { n as dt, t as ft } from "./TeamGlyph.D8Jx41GR.mjs";
import { i as pt, t as mt } from "./nVt2k_li7.CVzNKflf.mjs";
import { n as ht, t as gt } from "./umZAY4oqm.DMxGDrJm.mjs";
import { a as _t, i as vt } from "./MxGGscM1f.DSMBALiW.mjs";
function yt(e) {
  let {
      t1: t,
      x1: n,
      t2: r,
      x2: i,
      t3: o,
      x3: s,
      seconds: c,
      ink: l,
      text: ee,
      muted: te,
      line: ne,
      surface: h,
      night: g,
      deep: _,
      blue: v,
      cyan: y,
      style: re,
    } = e,
    b = [
      { t, x: n },
      { t: r, x: i },
      { t: o, x: s },
    ].filter((e) => e.t),
    x = P.current() === P.canvas,
    [S, C] = f(0),
    [w, T] = f(0),
    [E, ie] = f(!1),
    D = p(null),
    O = p(!1);
  (a(() => {
    let e = D.current;
    if (!e) return;
    let t = new ResizeObserver(() => ie(e.getBoundingClientRect().width < 760));
    if (
      (t.observe(e),
      x || (m.matchMedia && m.matchMedia(`(prefers-reduced-motion: reduce)`).matches))
    )
      return () => t.disconnect();
    let n = !0,
      r = new IntersectionObserver((e) => {
        n = e[0].isIntersecting;
      });
    r.observe(e);
    let i = setInterval(() => {
      n && !O.current && T((e) => e + 0.05 / Math.max(1, c));
    }, 50);
    return () => {
      (t.disconnect(), r.disconnect(), clearInterval(i));
    };
  }, [c]),
    a(() => {
      w >= 1 && (C((e) => (e + 1) % Math.max(1, b.length)), T(0));
    }, [w]));
  let k = b.length ? S % b.length : 0,
    ae = (e) => {
      e !== k && (C(e), T(0));
    },
    A = `cubic-bezier(.22,1,.36,1)`;
  return /*#__PURE__*/ d(`div`, {
    ref: D,
    onMouseEnter: () => {
      O.current = !0;
    },
    onMouseLeave: () => {
      O.current = !1;
    },
    style: {
      ...re,
      width: `100%`,
      display: `flex`,
      flexDirection: E ? `column` : `row`,
      gap: E ? 12 : 16,
      fontFamily: bt,
      textAlign: `left`,
    },
    children: [
      /*#__PURE__*/ u(`style`, {
        children: `@keyframes ps-bar{0%,100%{transform:scaleY(.35)}50%{transform:scaleY(1)}}`,
      }),
      b.map((e, t) => {
        let n = t === k;
        return /*#__PURE__*/ d(
          `button`,
          {
            "aria-expanded": n,
            onMouseEnter: () => {
              E || ae(t);
            },
            onClick: () => ae(t),
            style: {
              position: `relative`,
              overflow: `hidden`,
              cursor: n ? `default` : `pointer`,
              textAlign: `left`,
              flex: E ? `none` : n ? `2.4 1 0px` : `1 1 0px`,
              minWidth: 0,
              minHeight: E ? 0 : 330,
              borderRadius: 24,
              border: `1px solid ` + ne,
              background: h,
              color: n ? `#FFFFFF` : l,
              padding: E ? 22 : 28,
              display: `flex`,
              flexDirection: `column`,
              justifyContent: `space-between`,
              gap: E ? 18 : 24,
              fontFamily: bt,
              boxSizing: `border-box`,
              transition: `flex .65s ` + A + `, color .4s`,
            },
            children: [
              /*#__PURE__*/ u(`span`, {
                style: {
                  position: `absolute`,
                  inset: -1,
                  background:
                    `radial-gradient(130% 100% at 50% 120%, ` +
                    v +
                    ` 0%, ` +
                    _ +
                    ` 52%, ` +
                    g +
                    ` 100%)`,
                  opacity: +!!n,
                  transition: `opacity .5s`,
                },
              }),
              /*#__PURE__*/ d(`span`, {
                style: {
                  position: `relative`,
                  display: `flex`,
                  alignItems: `center`,
                  justifyContent: `space-between`,
                  gap: 12,
                  width: `100%`,
                },
                children: [
                  /*#__PURE__*/ u(`span`, {
                    style: {
                      fontFamily: xt,
                      fontSize: 12,
                      letterSpacing: `0.04em`,
                      color: n ? `rgba(255,255,255,0.75)` : te,
                      transition: `color .4s`,
                    },
                    children: String(t + 1).padStart(2, `0`),
                  }),
                  /*#__PURE__*/ u(`span`, {
                    style: { display: `flex`, alignItems: `center`, gap: 3, height: 30 },
                    children: St.slice(0, E ? 7 : 10).map((e, t) =>
                      /*#__PURE__*/ u(
                        `span`,
                        {
                          style: {
                            width: 3,
                            height: e,
                            borderRadius: 3,
                            background: n ? y : ne,
                            opacity: n ? 1 - Math.abs(t - 4.5) * 0.09 : 1,
                            transformOrigin: `center`,
                            transition: `background .4s`,
                            animation:
                              n && !x
                                ? `ps-bar ` +
                                  (0.9 + (t % 4) * 0.22) +
                                  `s ease-in-out ` +
                                  t * 0.07 +
                                  `s infinite`
                                : void 0,
                          },
                        },
                        t
                      )
                    ),
                  }),
                ],
              }),
              /*#__PURE__*/ d(`span`, {
                style: {
                  position: `relative`,
                  display: `flex`,
                  flexDirection: `column`,
                  width: `100%`,
                },
                children: [
                  /*#__PURE__*/ u(`span`, {
                    style: {
                      fontSize: E ? 20 : 24,
                      fontWeight: 500,
                      letterSpacing: `-0.02em`,
                      lineHeight: 1.2,
                      textWrap: `balance`,
                    },
                    children: e.t,
                  }),
                  /*#__PURE__*/ u(`span`, {
                    style: {
                      display: `grid`,
                      gridTemplateRows: n ? `1fr` : `0fr`,
                      opacity: +!!n,
                      transition:
                        `grid-template-rows .55s ` + A + `, opacity ` + (n ? `.5s .2s` : `.15s`),
                    },
                    children: /*#__PURE__*/ u(`span`, {
                      style: { overflow: `hidden`, minHeight: 0 },
                      children: /*#__PURE__*/ u(`span`, {
                        style: {
                          display: `block`,
                          paddingTop: 10,
                          maxWidth: 460,
                          fontSize: 17,
                          lineHeight: 1.5,
                          color: `rgba(255,255,255,0.84)`,
                          textWrap: `pretty`,
                        },
                        children: e.x,
                      }),
                    }),
                  }),
                ],
              }),
              n && !x
                ? /*#__PURE__*/ u(`span`, {
                    style: {
                      position: `absolute`,
                      left: 0,
                      bottom: 0,
                      height: 3,
                      width: w * 100 + `%`,
                      background: y,
                    },
                  })
                : null,
            ],
          },
          t
        );
      }),
    ],
  });
}
var bt, xt, St;
function Ct() {
  return (Ct = e(() => {
    (n(),
      o(),
      i(),
      b(),
      (bt = `"Hanken Grotesk", sans-serif`),
      (xt = `"JetBrains Mono", monospace`),
      (St = [10, 18, 26, 14, 22, 30, 16, 24, 12, 20]),
      (yt.defaultProps = {
        t1: `Stay in the conversation`,
        x1: `No typing while the other person talks. You listen, ask the next question and catch the pause that matters.`,
        t2: `Follow-ups in minutes`,
        x2: `A follow-up with next steps is drafted in your voice before you hang up.`,
        t3: `Your tools stay current`,
        x3: `Decisions, dates and owners land in the right fields without copy and paste.`,
        seconds: 5,
        ink: `#0A2540`,
        text: `#425466`,
        muted: `#5C6B80`,
        line: `#E3E8EE`,
        surface: `#FFFFFF`,
        night: `#030A1F`,
        deep: `#0A1F4D`,
        blue: `#2459C9`,
        cyan: `#5AD1FF`,
      }),
      re(yt, {
        t1: { type: F.String, title: `Title 1` },
        x1: { type: F.String, title: `Text 1`, displayTextArea: !0 },
        t2: { type: F.String, title: `Title 2` },
        x2: { type: F.String, title: `Text 2`, displayTextArea: !0 },
        t3: { type: F.String, title: `Title 3` },
        x3: { type: F.String, title: `Text 3`, displayTextArea: !0 },
        seconds: { type: F.Number, title: `Seconds`, min: 2, max: 20, step: 0.5 },
        ink: { type: F.Color, title: `Ink` },
        muted: { type: F.Color, title: `Muted` },
        line: { type: F.Color, title: `Line` },
        surface: { type: F.Color, title: `Surface` },
        night: { type: F.Color, title: `Night` },
        deep: { type: F.Color, title: `Deep` },
        blue: { type: F.Color, title: `Blue` },
        cyan: { type: F.Color, title: `Cyan` },
      }));
  }))();
}
function wt(e, t) {
  let [n, r] = f(e),
    i = p(e);
  return (
    a(() => {
      if (t) {
        ((i.current = e), r(e));
        return;
      }
      let n = 0,
        a = () => {
          let t = e - i.current;
          Math.abs(t) < 0.05
            ? ((i.current = e), r(e))
            : ((i.current += t * 0.2), r(i.current), (n = requestAnimationFrame(a)));
        };
      return ((n = requestAnimationFrame(a)), () => cancelAnimationFrame(n));
    }, [e]),
    n
  );
}
function Tt(e) {
  let {
      meetLabel: t,
      peopleLabel: n,
      meetings: r,
      people: i,
      maxMeetings: o,
      maxPeople: s,
      minutes: c,
      noteStart: l,
      noteEnd: ee,
      bigUnit: m,
      bigLabel: te,
      monthLabel: ne,
      daysLabel: h,
      ink: g,
      text: _,
      muted: v,
      line: y,
      surface: re,
      night: b,
      deep: x,
      blue: S,
      cyan: C,
      style: w,
    } = e,
    T = P.current() === P.canvas,
    [E, ie] = f(r),
    [D, O] = f(i),
    [k, ae] = f(!1),
    A = p(null);
  (a(() => {
    ie(r);
  }, [r]),
    a(() => {
      O(i);
    }, [i]),
    a(() => {
      let e = A.current;
      if (!e) return;
      let t = new ResizeObserver(() => ae(e.getBoundingClientRect().width < 760));
      return (t.observe(e), () => t.disconnect());
    }, []));
  let j = (E * D * c) / 60,
    oe = j * 4.33,
    se = wt(j, T),
    M = wt(oe, T),
    N = (o * s * c) / 60,
    ce = Math.min(1, Math.sqrt(j / Math.max(1, N))),
    le = { fontFamily: Dt, fontSize: 12, letterSpacing: `-0.01em`, lineHeight: 1.4 },
    ue = (e, t, n, r) =>
      /*#__PURE__*/ d(`label`, {
        style: { display: `flex`, flexDirection: `column`, gap: 10 },
        children: [
          /*#__PURE__*/ d(`span`, {
            style: {
              display: `flex`,
              alignItems: `center`,
              justifyContent: `space-between`,
              gap: 12,
            },
            children: [
              /*#__PURE__*/ u(`span`, {
                style: { fontSize: 17, fontWeight: 500, letterSpacing: `-0.01em`, color: g },
                children: e,
              }),
              /*#__PURE__*/ u(`span`, {
                style: {
                  ...le,
                  fontSize: 13,
                  minWidth: 44,
                  textAlign: `center`,
                  padding: `6px 10px`,
                  borderRadius: 999,
                  background: `#EAF4FF`,
                  color: S,
                },
                children: t,
              }),
            ],
          }),
          /*#__PURE__*/ u(`input`, {
            className: `tb-r`,
            type: `range`,
            min: 1,
            max: n,
            step: 1,
            value: t,
            "aria-label": e,
            onChange: (e) => r(Number(e.target.value)),
            style: {
              "--tb-p": ((t - 1) / Math.max(1, n - 1)) * 100 + `%`,
              "--tb-on": S,
              "--tb-off": y,
            },
          }),
          /*#__PURE__*/ d(`span`, {
            style: {
              display: `flex`,
              justifyContent: `space-between`,
              ...le,
              fontSize: 11,
              color: v,
            },
            children: [
              /*#__PURE__*/ u(`span`, { children: `1` }),
              /*#__PURE__*/ u(`span`, { children: n }),
            ],
          }),
        ],
      });
  return /*#__PURE__*/ d(`div`, {
    ref: A,
    style: {
      ...w,
      width: `100%`,
      display: `grid`,
      gridTemplateColumns: k ? `minmax(0, 1fr)` : `minmax(0, 1fr) minmax(0, 1fr)`,
      gap: k ? 16 : 24,
      fontFamily: Et,
      textAlign: `left`,
      alignItems: `stretch`,
    },
    children: [
      /*#__PURE__*/ u(`style`, { children: Ot }),
      /*#__PURE__*/ d(`div`, {
        style: {
          background: re,
          border: `1px solid ` + y,
          borderRadius: 28,
          padding: k ? 22 : 36,
          display: `flex`,
          flexDirection: `column`,
          justifyContent: `space-between`,
          gap: 28,
          boxSizing: `border-box`,
        },
        children: [
          /*#__PURE__*/ d(`div`, {
            style: { display: `flex`, flexDirection: `column`, gap: 28 },
            children: [ue(t, E, o, ie), ue(n, D, s, O)],
          }),
          /*#__PURE__*/ d(`p`, {
            style: { margin: 0, fontSize: 14, lineHeight: 1.5, color: v, textWrap: `pretty` },
            children: [l, ` `, c, ` `, ee],
          }),
        ],
      }),
      /*#__PURE__*/ d(`div`, {
        style: {
          position: `relative`,
          overflow: `hidden`,
          borderRadius: 28,
          padding: k ? 22 : 36,
          color: `#FFFFFF`,
          background:
            `radial-gradient(120% 90% at 50% 118%, ` + S + ` 0%, ` + x + ` 50%, ` + b + ` 100%)`,
          display: `flex`,
          flexDirection: `column`,
          justifyContent: `space-between`,
          gap: 28,
          boxSizing: `border-box`,
          minHeight: k ? 0 : 360,
        },
        children: [
          /*#__PURE__*/ d(`div`, {
            children: [
              /*#__PURE__*/ d(`div`, {
                style: { display: `flex`, alignItems: `baseline`, gap: 10, flexWrap: `wrap` },
                children: [
                  /*#__PURE__*/ u(`span`, {
                    style: {
                      fontSize: k ? 64 : 88,
                      fontWeight: 500,
                      letterSpacing: `-0.04em`,
                      lineHeight: 1,
                      fontVariantNumeric: `tabular-nums`,
                    },
                    children: Math.round(se),
                  }),
                  /*#__PURE__*/ u(`span`, {
                    style: { fontSize: k ? 22 : 28, fontWeight: 500, letterSpacing: `-0.02em` },
                    children: m,
                  }),
                ],
              }),
              /*#__PURE__*/ u(`div`, {
                style: {
                  marginTop: 8,
                  fontSize: 17,
                  lineHeight: 1.5,
                  color: `rgba(255,255,255,0.8)`,
                },
                children: te,
              }),
            ],
          }),
          /*#__PURE__*/ u(`div`, {
            style: { display: `flex`, alignItems: `flex-end`, gap: 4, height: 56 },
            "aria-hidden": `true`,
            children: Array.from({ length: 44 }).map((e, t) => {
              let n = t / 44 < ce,
                r = 14 + ((t * 37) % 5) * 6 + (t % 3) * 5;
              return /*#__PURE__*/ u(
                `span`,
                {
                  style: {
                    flex: 1,
                    maxWidth: 10,
                    height: n ? r : 8,
                    borderRadius: 4,
                    background: n ? C : `rgba(255,255,255,0.16)`,
                    transition:
                      `height .45s cubic-bezier(.22,1,.36,1) ` + t * 8 + `ms, background .3s`,
                  },
                },
                t
              );
            }),
          }),
          /*#__PURE__*/ u(`div`, {
            style: { display: `grid`, gridTemplateColumns: `1fr 1fr`, gap: 12 },
            children: [
              [Math.round(M), ne],
              [Math.max(1, Math.round(M / 8)), h],
            ].map((e, t) =>
              /*#__PURE__*/ d(
                `div`,
                {
                  style: {
                    background: `rgba(255,255,255,0.07)`,
                    border: `1px solid rgba(255,255,255,0.14)`,
                    borderRadius: 18,
                    padding: k ? 14 : 18,
                  },
                  children: [
                    /*#__PURE__*/ u(`div`, {
                      style: {
                        fontSize: k ? 26 : 32,
                        fontWeight: 500,
                        letterSpacing: `-0.03em`,
                        lineHeight: 1.1,
                        fontVariantNumeric: `tabular-nums`,
                      },
                      children: e[0],
                    }),
                    /*#__PURE__*/ u(`div`, {
                      style: {
                        marginTop: 4,
                        fontSize: 14,
                        lineHeight: 1.4,
                        color: `rgba(255,255,255,0.76)`,
                        textWrap: `balance`,
                      },
                      children: e[1],
                    }),
                  ],
                },
                t
              )
            ),
          }),
        ],
      }),
    ],
  });
}
var Et, Dt, Ot;
function kt() {
  return (kt = e(() => {
    (o(),
      i(),
      b(),
      (Et = `"Hanken Grotesk", sans-serif`),
      (Dt = `"JetBrains Mono", monospace`),
      (Ot = `.tb-r{-webkit-appearance:none;appearance:none;width:100%;height:28px;margin:0;background:transparent;cursor:pointer;touch-action:pan-y}.tb-r:focus{outline:none}.tb-r::-webkit-slider-runnable-track{height:6px;border-radius:6px;background:linear-gradient(90deg,var(--tb-on) var(--tb-p),var(--tb-off) var(--tb-p))}.tb-r::-moz-range-track{height:6px;border-radius:6px;background:linear-gradient(90deg,var(--tb-on) var(--tb-p),var(--tb-off) var(--tb-p))}.tb-r::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-9px;border-radius:24px;background:#fff;border:2px solid var(--tb-on);box-shadow:0 2px 6px rgba(10,37,64,.16);transition:transform .2s}.tb-r::-moz-range-thumb{width:20px;height:20px;border-radius:24px;background:#fff;border:2px solid var(--tb-on);box-shadow:0 2px 6px rgba(10,37,64,.16)}.tb-r:hover::-webkit-slider-thumb,.tb-r:focus-visible::-webkit-slider-thumb{transform:scale(1.12)}`),
      (Tt.defaultProps = {
        meetLabel: `Meetings per person, each week`,
        peopleLabel: `People on the team`,
        meetings: 10,
        people: 8,
        maxMeetings: 30,
        maxPeople: 50,
        minutes: 12,
        noteStart: `Based on`,
        noteEnd: `minutes of notes and follow-up saved per meeting. Change the numbers to match your team.`,
        bigUnit: `hours`,
        bigLabel: `back for the team, every week.`,
        monthLabel: `hours back each month`,
        daysLabel: `working days each month`,
        ink: `#0A2540`,
        text: `#425466`,
        muted: `#5C6B80`,
        line: `#E3E8EE`,
        surface: `#FFFFFF`,
        night: `#030A1F`,
        deep: `#0A1F4D`,
        blue: `#2459C9`,
        cyan: `#5AD1FF`,
      }),
      re(Tt, {
        meetLabel: { type: F.String, title: `Meetings label` },
        peopleLabel: { type: F.String, title: `People label` },
        meetings: { type: F.Number, title: `Meetings`, min: 1, max: 60, step: 1 },
        people: { type: F.Number, title: `People`, min: 1, max: 500, step: 1 },
        maxMeetings: { type: F.Number, title: `Max meetings`, min: 5, max: 60, step: 1 },
        maxPeople: { type: F.Number, title: `Max people`, min: 5, max: 500, step: 1 },
        minutes: { type: F.Number, title: `Minutes saved`, min: 1, max: 60, step: 1 },
        noteStart: { type: F.String, title: `Note start` },
        noteEnd: { type: F.String, title: `Note end`, displayTextArea: !0 },
        bigUnit: { type: F.String, title: `Unit` },
        bigLabel: { type: F.String, title: `Result label` },
        monthLabel: { type: F.String, title: `Month label` },
        daysLabel: { type: F.String, title: `Days label` },
        ink: { type: F.Color, title: `Ink` },
        muted: { type: F.Color, title: `Muted` },
        line: { type: F.Color, title: `Line` },
        surface: { type: F.Color, title: `Surface` },
        night: { type: F.Color, title: `Night` },
        deep: { type: F.Color, title: `Deep` },
        blue: { type: F.Color, title: `Blue` },
        cyan: { type: F.Color, title: `Cyan` },
      }));
  }))();
}
var At, jt, Mt;
function Nt() {
  return (Nt = e(() => {
    (b(),
      _.loadFonts([`GF;Hanken Grotesk-500`, `Inter-Bold`, `Inter-BoldItalic`, `Inter-Italic`]),
      (At = [
        {
          explicitInter: !0,
          fonts: [
            {
              cssFamilyName: `Hanken Grotesk`,
              openType: !0,
              source: `google`,
              style: `normal`,
              uiFamilyName: `Hanken Grotesk`,
              url: `../../assets/fonts/ieVq2YZDLWuGJpnzaiwFXS9tYvBRzyFLlZg_f_NcgWZa5PpNzXhRKA.woff2`,
              weight: `500`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F`,
              url: `../../assets/fonts/DpPBYI0sL4fYLgAkX8KXOPVt7c.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116`,
              url: `../../assets/fonts/4RAEQdEOrcnDkhHiiCbJOw92Lk.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+1F00-1FFF`,
              url: `../../assets/fonts/1K3W8DizY3v4emK8Mb08YHxTbs.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0370-03FF`,
              url: `../../assets/fonts/tUSCtfYVM1I1IchuyCwz9gDdQ.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF`,
              url: `../../assets/fonts/VgYFWiwsAC5OYxAycRXXvhze58.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2070, U+2074-207E, U+2080-208E, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`,
              url: `../../assets/fonts/syRNPWzAMIrcJ3wIlPIP43KjQs.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `normal`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB`,
              url: `../../assets/fonts/GIryZETIX4IFypco5pYZONKhJIo.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F`,
              url: `../../assets/fonts/H89BbHkbHDzlxZzxi8uPzTsp90.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116`,
              url: `../../assets/fonts/u6gJwDuwB143kpNK1T1MDKDWkMc.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+1F00-1FFF`,
              url: `../../assets/fonts/43sJ6MfOPh1LCJt46OvyDuSbA6o.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0370-03FF`,
              url: `../../assets/fonts/wccHG0r4gBDAIRhfHiOlq6oEkqw.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF`,
              url: `../../assets/fonts/WZ367JPwf9bRW6LdTHN8rXgSjw.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2070, U+2074-207E, U+2080-208E, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`,
              url: `../../assets/fonts/ia3uin3hQWqDrVloC1zEtYHWw.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB`,
              url: `../../assets/fonts/2A4Xx7CngadFGlVV4xrO06OBHY.woff2`,
              weight: `700`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F`,
              url: `../../assets/fonts/CfMzU8w2e7tHgF4T4rATMPuWosA.woff2`,
              weight: `400`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116`,
              url: `../../assets/fonts/867QObYax8ANsfX4TGEVU9YiCM.woff2`,
              weight: `400`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+1F00-1FFF`,
              url: `../../assets/fonts/Oyn2ZbENFdnW7mt2Lzjk1h9Zb9k.woff2`,
              weight: `400`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0370-03FF`,
              url: `../../assets/fonts/cdAe8hgZ1cMyLu9g005pAW3xMo.woff2`,
              weight: `400`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF`,
              url: `../../assets/fonts/DOfvtmE1UplCq161m6Hj8CSQYg.woff2`,
              weight: `400`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2070, U+2074-207E, U+2080-208E, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`,
              url: `../../assets/fonts/pKRFNWFoZl77qYCAIp84lN1h944.woff2`,
              weight: `400`,
            },
            {
              cssFamilyName: `Inter`,
              openType: !0,
              source: `framer`,
              style: `italic`,
              uiFamilyName: `Inter`,
              unicodeRange: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB`,
              url: `../../assets/fonts/tKtBcDnBMevsEEJKdNGhhkLzYo.woff2`,
              weight: `400`,
            },
          ],
        },
      ]),
      (jt = [
        `.framer-WLRav .framer-styles-preset-1p94sqh:not(.rich-text-wrapper), .framer-WLRav .framer-styles-preset-1p94sqh.rich-text-wrapper p { --framer-font-family: "Hanken Grotesk", "Hanken Grotesk Placeholder", sans-serif; --framer-font-family-bold: "Inter", "Inter Placeholder", sans-serif; --framer-font-family-bold-italic: "Inter", "Inter Placeholder", sans-serif; --framer-font-family-italic: "Inter", "Inter Placeholder", sans-serif; --framer-font-open-type-features: 'blwf' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv11' on; --framer-font-size: 30px; --framer-font-style: normal; --framer-font-style-bold: normal; --framer-font-style-bold-italic: italic; --framer-font-style-italic: italic; --framer-font-variation-axes: normal; --framer-font-weight: 500; --framer-font-weight-bold: 700; --framer-font-weight-bold-italic: 700; --framer-font-weight-italic: 400; --framer-letter-spacing: -0.025em; --framer-line-height: 1.3em; --framer-paragraph-spacing: 20px; --framer-text-alignment: start; --framer-text-color: #666666; --framer-text-decoration: none; --framer-text-stroke-color: initial; --framer-text-stroke-width: initial; --framer-text-transform: none; --framer-text-wrap: balance; }`,
        `@media (max-width: 1199px) and (min-width: 810px) { .framer-WLRav .framer-styles-preset-1p94sqh:not(.rich-text-wrapper), .framer-WLRav .framer-styles-preset-1p94sqh.rich-text-wrapper p { --framer-font-family: "Hanken Grotesk", "Hanken Grotesk Placeholder", sans-serif; --framer-font-family-bold: "Inter", "Inter Placeholder", sans-serif; --framer-font-family-bold-italic: "Inter", "Inter Placeholder", sans-serif; --framer-font-family-italic: "Inter", "Inter Placeholder", sans-serif; --framer-font-open-type-features: 'blwf' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv11' on; --framer-font-size: 30px; --framer-font-style: normal; --framer-font-style-bold: normal; --framer-font-style-bold-italic: italic; --framer-font-style-italic: italic; --framer-font-variation-axes: normal; --framer-font-weight: 500; --framer-font-weight-bold: 700; --framer-font-weight-bold-italic: 700; --framer-font-weight-italic: 400; --framer-letter-spacing: -0.025em; --framer-line-height: 1.3em; --framer-paragraph-spacing: 20px; --framer-text-alignment: start; --framer-text-color: #666666; --framer-text-decoration: none; --framer-text-stroke-color: initial; --framer-text-stroke-width: initial; --framer-text-transform: none; --framer-text-wrap: balance; } }`,
        `@media (max-width: 809px) and (min-width: 0px) { .framer-WLRav .framer-styles-preset-1p94sqh:not(.rich-text-wrapper), .framer-WLRav .framer-styles-preset-1p94sqh.rich-text-wrapper p { --framer-font-family: "Hanken Grotesk", "Hanken Grotesk Placeholder", sans-serif; --framer-font-family-bold: "Inter", "Inter Placeholder", sans-serif; --framer-font-family-bold-italic: "Inter", "Inter Placeholder", sans-serif; --framer-font-family-italic: "Inter", "Inter Placeholder", sans-serif; --framer-font-open-type-features: 'blwf' on, 'cv03' on, 'cv04' on, 'cv09' on, 'cv11' on; --framer-font-size: 22px; --framer-font-style: normal; --framer-font-style-bold: normal; --framer-font-style-bold-italic: italic; --framer-font-style-italic: italic; --framer-font-variation-axes: normal; --framer-font-weight: 500; --framer-font-weight-bold: 700; --framer-font-weight-bold-italic: 700; --framer-font-weight-italic: 400; --framer-letter-spacing: -0.025em; --framer-line-height: 1.3em; --framer-paragraph-spacing: 20px; --framer-text-alignment: start; --framer-text-color: #666666; --framer-text-decoration: none; --framer-text-stroke-color: initial; --framer-text-stroke-width: initial; --framer-text-transform: none; --framer-text-wrap: balance; } }`,
      ]),
      (Mt = `framer-WLRav`));
  }))();
}
var Pt,
  Ft,
  It,
  Lt,
  Rt,
  zt,
  Bt,
  Vt,
  Ht,
  U,
  W,
  Ut,
  Wt,
  Gt,
  Kt,
  qt,
  Jt,
  Yt,
  Xt,
  Zt,
  Qt,
  $t,
  en,
  G,
  tn,
  nn,
  rn,
  an,
  on,
  sn,
  cn,
  K,
  q,
  J,
  Y,
  X,
  ln,
  Z,
  Q,
  un,
  dn,
  fn,
  pn,
  mn,
  hn,
  gn,
  _n,
  vn,
  yn,
  bn,
  xn,
  Sn,
  Cn,
  wn,
  Tn,
  En,
  Dn,
  $,
  On;
function kn() {
  return (kn = e(() => {
    (o(),
      b(),
      h(),
      i(),
      ht(),
      z(),
      Be(),
      Ue(),
      Ne(),
      Pe(),
      We(),
      Ct(),
      Ae(),
      dt(),
      kt(),
      pt(),
      Ye(),
      st(),
      ze(),
      R(),
      Ce(),
      Ge(),
      $e(),
      Nt(),
      we(),
      rt(),
      vt(),
      (Pt = S(Fe)),
      (Ft = y(Fe)),
      (It = S(ke)),
      (Lt = S(B)),
      (Rt = ve(D)),
      (zt = ve(C)),
      (Bt = S(be)),
      (Vt = S(H)),
      (Ht = S(V)),
      (U = w(D)),
      (W = w(C)),
      (Ut = S(yt)),
      (Wt = w(g.div)),
      (Gt = S(Tt)),
      (Kt = S(gt)),
      (qt = S(ft)),
      (Jt = w(g.a)),
      (Yt = S(Re)),
      (Xt = {
        NcLWKfWne: `(min-width: 1200px)`,
        T9he5vTF0: `(max-width: 809.98px)`,
        WPTfkuDmv: `(min-width: 810px) and (max-width: 1199.98px)`,
      }),
      (Zt = []),
      (Qt = `framer-Wenjb`),
      ($t = {
        NcLWKfWne: `framer-v-1gsrajf`,
        T9he5vTF0: `framer-v-1c14zv9`,
        WPTfkuDmv: `framer-v-1true3l`,
      }),
      (en = (e, t, n) => (e && t ? `position` : n)),
      (G = (...e) => {
        for (let t of e) if (t && typeof t == `string`) return t;
      }),
      (tn = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` },
        x: 0,
        y: 0,
      }),
      (nn = {
        opacity: 0.001,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 14,
      }),
      (rn = {
        effect: {
          filter: `blur(10px)`,
          opacity: 0.001,
          rotate: 0,
          scale: 1,
          skewX: 0,
          skewY: 0,
          x: 0,
          y: 22,
        },
        repeat: !1,
        startDelay: 0.18,
        tokenization: `word`,
        transition: { delay: 0.06, duration: 0.9, ease: [0.22, 1, 0.36, 1], type: `tween` },
        trigger: `onMount`,
        type: `appear`,
      }),
      (an = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0.6, duration: 0.8, ease: [0.22, 1, 0.36, 1], type: `tween` },
        x: 0,
        y: 0,
      }),
      (on = {
        opacity: 0.001,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 16,
      }),
      (sn = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0.78, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` },
        x: 0,
        y: 0,
      }),
      (cn = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0.88, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` },
        x: 0,
        y: 0,
      }),
      (K = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 14,
      }),
      (q = { delay: 0, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (J = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: q,
        x: 0,
        y: 14,
      }),
      (Y = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 18,
      }),
      (X = { delay: 0.07, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (ln = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: X,
        x: 0,
        y: 18,
      }),
      (Z = { delay: 0.14, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (Q = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: Z,
        x: 0,
        y: 18,
      }),
      (un = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 24,
      }),
      (dn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: X,
        x: 0,
        y: 24,
      }),
      (fn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 28,
      }),
      (pn = { delay: 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (mn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: pn,
        x: 0,
        y: 28,
      }),
      (hn = { delay: 0, duration: 1.2, ease: [0.42, 0, 0.58, 1], type: `tween` }),
      (gn = {
        opacity: 0.35,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        x: 0,
        y: 0,
      }),
      (_n = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: q,
        x: 0,
        y: 28,
      }),
      (vn = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: q,
        x: 0,
        y: 24,
      }),
      (yn = {
        opacity: 1,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: { delay: 0, duration: 0.35, ease: [0.22, 1, 0.36, 1], type: `tween` },
        y: -4,
      }),
      (bn = () => ({
        from: { alias: `HH23LqDcY`, data: mt, type: `Collection` },
        limit: { type: `LiteralValue`, value: 5001 },
        select: [
          { collection: `HH23LqDcY`, name: `nl3c9ghxl`, type: `Identifier` },
          { collection: `HH23LqDcY`, name: `b9zYSqHs6`, type: `Identifier` },
          { collection: `HH23LqDcY`, name: `Zla0Mteiw`, type: `Identifier` },
          { collection: `HH23LqDcY`, name: `qMBeXdwXr`, type: `Identifier` },
          { collection: `HH23LqDcY`, name: `EAtjKhSZx`, type: `Identifier` },
          { collection: `HH23LqDcY`, name: `id`, type: `Identifier` },
        ],
      })),
      (xn = ({ query: e, pageSize: t, children: n }) => n(se(e))),
      (Sn = { Desktop: `NcLWKfWne`, Phone: `T9he5vTF0`, Tablet: `WPTfkuDmv` }),
      (Cn = ({ value: e }) =>
        A()
          ? null
          : /*#__PURE__*/ u(`style`, {
              dangerouslySetInnerHTML: { __html: e },
              "data-framer-html-style": ``,
            })),
      (wn = (e) => ({
        from: { alias: `MxGGscM1f`, data: mt, type: `Collection` },
        select: [
          { collection: `MxGGscM1f`, name: `b9zYSqHs6`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `qMBeXdwXr`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `VqxFR9n77`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `EAtjKhSZx`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `l7gfftjrM`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `hlJv_UGt2`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `oE5kYMzI_`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `PQFLy1Nnq`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `XBCsfUp2y`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `H1Ldtoh6h`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `aRVW5ncn8`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `D2iwdburS`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `K893Q9Ccx`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `QLlIormxT`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `tPcxgsLyw`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `JreIloR98`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `TfoFGrCZJ`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `BrtGyciif`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `ZfdHVdhPL`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `Zla0Mteiw`, type: `Identifier` },
          { collection: `MxGGscM1f`, name: `VTR4nI44B`, type: `Identifier` },
        ],
        where: e,
      })),
      (Tn = ({ height: e, id: t, width: n, ...r }) => ({
        ...r,
        variant: Sn[r.variant] ?? r.variant ?? `NcLWKfWne`,
      })),
      (En = /*#__PURE__*/ l(function (e, n) {
        let i = p(null),
          a = n ?? i;
        ee();
        let { activeLocale: o, contentLocale: l, setLocale: f } = pe(),
          m = k(),
          h = le()?.pathVariables,
          [_] = se(wn(E(h, `MxGGscM1f`)));
        if (!_) throw new oe(`No data matches path variables: ${JSON.stringify(h)}`);
        let {
            style: y,
            className: re,
            layoutId: b,
            variant: x,
            b9zYSqHs6: S = _.b9zYSqHs6 ?? ``,
            qMBeXdwXr: w = _.qMBeXdwXr ?? ``,
            VqxFR9n77: T = _.VqxFR9n77 ?? ``,
            EAtjKhSZx: O = _.EAtjKhSZx ?? ``,
            l7gfftjrM: A = _.l7gfftjrM ?? ``,
            hlJv_UGt2: N = _.hlJv_UGt2 ?? ``,
            oE5kYMzI_: P = _.oE5kYMzI_ ?? ``,
            PQFLy1Nnq: F = _.PQFLy1Nnq ?? ``,
            XBCsfUp2y: me = _.XBCsfUp2y ?? ``,
            H1Ldtoh6h: ve = _.H1Ldtoh6h ?? ``,
            aRVW5ncn8: L = _.aRVW5ncn8 ?? ``,
            D2iwdburS: xe = _.D2iwdburS ?? ``,
            K893Q9Ccx: Se = _.K893Q9Ccx ?? ``,
            QLlIormxT: Ce = _.QLlIormxT ?? ``,
            tPcxgsLyw: we = _.tPcxgsLyw ?? ``,
            JreIloR98: Ee = _.JreIloR98 ?? ``,
            TfoFGrCZJ: De = _.TfoFGrCZJ ?? ``,
            BrtGyciif: Oe = _.BrtGyciif ?? ``,
            ZfdHVdhPL: Ae = _.ZfdHVdhPL ?? ``,
            Zla0Mteiw: je = _.Zla0Mteiw ?? `#09F`,
            VTR4nI44B: Me = _.VTR4nI44B ?? ``,
            ...Ne
          } = Tn(e),
          Pe = r(() => _t({ b9zYSqHs6: S, VTR4nI44B: Me }, l), [S, Me, l]);
        de(Pe);
        let [R, Fe] = ae(x, Xt, !1),
          ze = ce(Qt, ot, Ie, Qe, ut, Le, He, Mt, nt, Je, Te),
          Be = s(he)?.isLayoutTemplate,
          Ve = !!s(ne)?.transition?.layout,
          z = en(Be, Ve),
          Ue = p(null),
          We = p(null),
          Ge = j(`KYQa9fgtA`);
        ie();
        let Ke = j(`d26efSt7F`);
        return (
          ge({}),
          /*#__PURE__*/ u(he.Provider, {
            value: {
              activeVariantId: R,
              humanReadableVariantMap: Sn,
              primaryVariantId: `NcLWKfWne`,
              variantClassNames: $t,
            },
            children: /*#__PURE__*/ d(te, {
              id: b ?? `MxGGscM1f`,
              children: [
                /*#__PURE__*/ u(Cn, { value: `html body { background: var(--token-d0iWZF0pB); }` }),
                /*#__PURE__*/ d(g.div, {
                  ...Ne,
                  className: ce(ze, `framer-1gsrajf`, re),
                  ref: a,
                  style: { ...y },
                  children: [
                    /*#__PURE__*/ u(M, {
                      height: 76,
                      width: m?.width || `100vw`,
                      y: 0,
                      children: /*#__PURE__*/ u(D, {
                        className: `framer-143guqn-container`,
                        "data-framer-name": `Navigation`,
                        layout: z,
                        layoutScroll: !0,
                        name: `Navigation`,
                        nodeId: `rRzVsQA_j`,
                        rendersWithMotion: !0,
                        scopeId: `MxGGscM1f`,
                        children: /*#__PURE__*/ u(I, {
                          breakpoint: R,
                          overrides: {
                            T9he5vTF0: {
                              __framer__targets: [
                                { ref: Ue, target: `NvVvBCMfi` },
                                { ref: We, target: `ZGJgHSuOC` },
                              ],
                              variant: G(`NvVvBCMfi`),
                            },
                          },
                          children: /*#__PURE__*/ u(Ft, {
                            __framer__animateOnce: !1,
                            __framer__targets: [
                              { ref: Ue, target: `UREGjD2Lb` },
                              { ref: We, target: `AwJadrElE` },
                            ],
                            __framer__threshold: 0.25,
                            __framer__variantAppearEffectEnabled: !0,
                            height: `100%`,
                            id: `rRzVsQA_j`,
                            layoutId: `rRzVsQA_j`,
                            name: `Navigation`,
                            style: { width: `100%` },
                            variant: G(`UREGjD2Lb`),
                            width: `100%`,
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(g.section, {
                      className: `framer-lxjpa1`,
                      "data-framer-name": `Page hero`,
                      id: Ge,
                      layout: z,
                      ref: Ue,
                      children: [
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1yctcn0`,
                          "data-framer-name": `Horizon glow`,
                        }),
                        /*#__PURE__*/ u(M, {
                          children: /*#__PURE__*/ u(D, {
                            className: `framer-atjh05-container`,
                            "data-framer-name": `Sound field`,
                            isAuthoredByUser: !0,
                            name: `Sound field`,
                            nodeId: `mjsJD1ade`,
                            scopeId: `MxGGscM1f`,
                            children: /*#__PURE__*/ u(ke, {
                              clear: 0.62,
                              color: `rgb(127, 178, 255)`,
                              flip: !1,
                              height: `100%`,
                              highlight: `rgb(255, 255, 255)`,
                              horizon: !0,
                              id: `mjsJD1ade`,
                              interactive: !0,
                              layoutId: `mjsJD1ade`,
                              name: `Sound field`,
                              sidesFrom: 1e3,
                              speed: 0.8,
                              step: 15,
                              style: { height: `100%`, width: `100%` },
                              width: `100%`,
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-cta4rv`,
                          "data-framer-name": `Horizon line`,
                        }),
                        /*#__PURE__*/ d(`div`, {
                          className: `framer-1rwbmoa`,
                          "data-framer-name": `Copy`,
                          children: [
                            /*#__PURE__*/ u(I, {
                              breakpoint: R,
                              overrides: {
                                T9he5vTF0: { y: (m?.y || 0) + 128 },
                                WPTfkuDmv: { y: (m?.y || 0) + 168 },
                              },
                              children: /*#__PURE__*/ u(M, {
                                height: 200,
                                y: (m?.y || 0) + 184,
                                children: /*#__PURE__*/ u(Rt, {
                                  animate: tn,
                                  className: `framer-j4mql0-container`,
                                  "data-framer-appear-id": `j4mql0`,
                                  initial: nn,
                                  nodeId: `SuOomG9rd`,
                                  optimized: !0,
                                  rendersWithMotion: !0,
                                  scopeId: `MxGGscM1f`,
                                  children: /*#__PURE__*/ u(B, {
                                    height: `100%`,
                                    id: `SuOomG9rd`,
                                    LA7ZHmKZZ: w,
                                    layoutId: `SuOomG9rd`,
                                    variant: G(`eLmozlqSx`),
                                    width: `100%`,
                                  }),
                                }),
                              }),
                            }),
                            /*#__PURE__*/ u(C, {
                              __fromCanvasComponent: !0,
                              children: /*#__PURE__*/ u(t, {
                                children: /*#__PURE__*/ u(`h1`, {
                                  className: `framer-styles-preset-144eygn`,
                                  "data-styles-preset": `uXKckyOoX`,
                                  dir: `auto`,
                                  style: {
                                    "--framer-text-alignment": `center`,
                                    "--framer-text-color": `var(--token-E8pxPDkRO)`,
                                  },
                                  children: /*#__PURE__*/ u(`span`, {
                                    style: { "--framer-text-color": `var(--token-E8pxPDkRO)` },
                                    children: `Headline`,
                                  }),
                                }),
                              }),
                              className: `framer-mfkjab`,
                              effect: rn,
                              fonts: [`Inter`],
                              text: T,
                              verticalAlignment: `top`,
                              withExternalLayout: !0,
                            }),
                            /*#__PURE__*/ u(zt, {
                              __fromCanvasComponent: !0,
                              animate: an,
                              children: /*#__PURE__*/ u(t, {
                                children: /*#__PURE__*/ u(`p`, {
                                  className: `framer-styles-preset-1cy1re1`,
                                  "data-styles-preset": `h70Vb6ssI`,
                                  dir: `auto`,
                                  style: {
                                    "--framer-text-alignment": `center`,
                                    "--framer-text-color": `var(--token-Qy4deoQF8)`,
                                  },
                                  children: /*#__PURE__*/ u(`span`, {
                                    style: { "--framer-text-color": `var(--token-Qy4deoQF8)` },
                                    children: `Intro`,
                                  }),
                                }),
                              }),
                              className: `framer-11ldwnc`,
                              "data-framer-appear-id": `11ldwnc`,
                              fonts: [`Inter`],
                              initial: on,
                              optimized: !0,
                              text: O,
                              verticalAlignment: `top`,
                              withExternalLayout: !0,
                            }),
                            /*#__PURE__*/ d(`div`, {
                              className: `framer-1m6rabs`,
                              "data-framer-name": `Buttons`,
                              children: [
                                /*#__PURE__*/ u(ye, {
                                  links: [
                                    {
                                      href: { hash: `:EewXIkIHi`, webPageId: `JzLiD7c1R` },
                                      implicitPathVariables: void 0,
                                    },
                                    {
                                      href: { hash: `:EewXIkIHi`, webPageId: `JzLiD7c1R` },
                                      implicitPathVariables: void 0,
                                    },
                                  ],
                                  children: (e) =>
                                    /*#__PURE__*/ u(I, {
                                      breakpoint: R,
                                      overrides: {
                                        T9he5vTF0: { y: (m?.y || 0) + 619.2 },
                                        WPTfkuDmv: { y: (m?.y || 0) + 659.2 },
                                      },
                                      children: /*#__PURE__*/ u(M, {
                                        height: 46,
                                        y: (m?.y || 0) + 675.2,
                                        children: /*#__PURE__*/ u(Rt, {
                                          animate: sn,
                                          className: `framer-1vsg22y-container`,
                                          "data-framer-appear-id": `1vsg22y`,
                                          initial: nn,
                                          nodeId: `k6vzyRKkO`,
                                          optimized: !0,
                                          rendersWithMotion: !0,
                                          scopeId: `MxGGscM1f`,
                                          children: /*#__PURE__*/ u(I, {
                                            breakpoint: R,
                                            overrides: {
                                              T9he5vTF0: {
                                                variant: G(`SEsJPBClp`),
                                                zfXNHn4LW: e[1],
                                              },
                                              WPTfkuDmv: { zfXNHn4LW: e[0] },
                                            },
                                            children: /*#__PURE__*/ u(be, {
                                              height: `100%`,
                                              id: `k6vzyRKkO`,
                                              layoutId: `k6vzyRKkO`,
                                              variant: G(`FF23sKtue`),
                                              we7f9oCkl: `Book a demo`,
                                              width: `100%`,
                                              zfXNHn4LW: `https://voicelyai.in/contact`,
                                            }),
                                          }),
                                        }),
                                      }),
                                    }),
                                }),
                                /*#__PURE__*/ u(ye, {
                                  links: [
                                    {
                                      href: { webPageId: `FFMpTvRex` },
                                      implicitPathVariables: void 0,
                                    },
                                    {
                                      href: { webPageId: `FFMpTvRex` },
                                      implicitPathVariables: void 0,
                                    },
                                    {
                                      href: { webPageId: `FFMpTvRex` },
                                      implicitPathVariables: void 0,
                                    },
                                  ],
                                  children: (e) =>
                                    /*#__PURE__*/ u(I, {
                                      breakpoint: R,
                                      overrides: {
                                        T9he5vTF0: { y: (m?.y || 0) + 619.2 },
                                        WPTfkuDmv: { y: (m?.y || 0) + 659.2 },
                                      },
                                      children: /*#__PURE__*/ u(M, {
                                        height: 46,
                                        y: (m?.y || 0) + 675.2,
                                        children: /*#__PURE__*/ u(Rt, {
                                          animate: cn,
                                          className: `framer-1u7sugq-container`,
                                          "data-framer-appear-id": `1u7sugq`,
                                          initial: nn,
                                          nodeId: `cWsYLstKx`,
                                          optimized: !0,
                                          rendersWithMotion: !0,
                                          scopeId: `MxGGscM1f`,
                                          children: /*#__PURE__*/ u(I, {
                                            breakpoint: R,
                                            overrides: {
                                              T9he5vTF0: {
                                                variant: G(`cDmt2dgvk`),
                                                zfXNHn4LW: e[2],
                                              },
                                              WPTfkuDmv: { zfXNHn4LW: e[1] },
                                            },
                                            children: /*#__PURE__*/ u(be, {
                                              height: `100%`,
                                              id: `cWsYLstKx`,
                                              layoutId: `cWsYLstKx`,
                                              variant: G(`bkPmatan3`),
                                              we7f9oCkl: `Talk to sales`,
                                              width: `100%`,
                                              zfXNHn4LW: e[0],
                                            }),
                                          }),
                                        }),
                                      }),
                                    }),
                                }),
                              ],
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 761.2 },
                        WPTfkuDmv: { y: (m?.y || 0) + 825.2 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 857.2,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-128efc3-container`,
                          "data-framer-name": `Section Rule`,
                          layout: z,
                          name: `Section Rule`,
                          nodeId: `EbYSnb4dN`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: { T9he5vTF0: { variant: G(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(H, {
                              height: `100%`,
                              id: `EbYSnb4dN`,
                              layoutId: `EbYSnb4dN`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: G(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(g.section, {
                      className: `framer-cz1vcg`,
                      "data-framer-name": `What changes`,
                      id: Ke,
                      layout: z,
                      ref: We,
                      children: [
                        /*#__PURE__*/ u(I, {
                          breakpoint: R,
                          overrides: {
                            T9he5vTF0: { height: 776.4, y: (m?.y || 0) + 762.2 },
                            WPTfkuDmv: { height: 840.4, y: (m?.y || 0) + 826.2 },
                          },
                          children: /*#__PURE__*/ u(M, {
                            height: 872.4,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 858.2,
                            children: /*#__PURE__*/ u(D, {
                              className: `framer-1m8yxb3-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `okEkgjwFV`,
                              scopeId: `MxGGscM1f`,
                              children: /*#__PURE__*/ u(I, {
                                breakpoint: R,
                                overrides: { T9he5vTF0: { variant: G(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ u(V, {
                                  height: `100%`,
                                  id: `okEkgjwFV`,
                                  layoutId: `okEkgjwFV`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: G(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ d(`div`, {
                          className: `framer-1n16skb`,
                          "data-framer-name": `Container`,
                          children: [
                            /*#__PURE__*/ d(`div`, {
                              className: `framer-2ib20j`,
                              "data-framer-name": `Section header`,
                              children: [
                                /*#__PURE__*/ u(I, {
                                  breakpoint: R,
                                  overrides: {
                                    T9he5vTF0: { y: (m?.y || 0) + 818.2 },
                                    WPTfkuDmv: { y: (m?.y || 0) + 906.2 },
                                  },
                                  children: /*#__PURE__*/ u(M, {
                                    height: 200,
                                    y: (m?.y || 0) + 954.2,
                                    children: /*#__PURE__*/ u(U, {
                                      __framer__animate: { transition: q },
                                      __framer__animateOnce: !0,
                                      __framer__enter: K,
                                      __framer__exit: J,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.2,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-f93eac-container`,
                                      nodeId: `GLSg0Qmmo`,
                                      rendersWithMotion: !0,
                                      scopeId: `MxGGscM1f`,
                                      children: /*#__PURE__*/ u(B, {
                                        height: `100%`,
                                        id: `GLSg0Qmmo`,
                                        LA7ZHmKZZ: `What changes`,
                                        layoutId: `GLSg0Qmmo`,
                                        variant: G(`IaTWypC0w`),
                                        width: `100%`,
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ u(W, {
                                  __framer__animate: { transition: X },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Y,
                                  __framer__exit: ln,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ u(t, {
                                    children: /*#__PURE__*/ u(`h2`, {
                                      className: `framer-styles-preset-gmuu0x`,
                                      "data-styles-preset": `aicAc0RKg`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                      children: /*#__PURE__*/ u(`span`, {
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: `From first conversation to a clear next step.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-1ehevov`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                                /*#__PURE__*/ u(W, {
                                  __framer__animate: { transition: Z },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Y,
                                  __framer__exit: Q,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ u(t, {
                                    children: /*#__PURE__*/ u(`p`, {
                                      className: `framer-styles-preset-1cy1re1`,
                                      "data-styles-preset": `h70Vb6ssI`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                      children: /*#__PURE__*/ u(`span`, {
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: `Explore three ways this calling workflow connects conversations to action.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-npdnp1`,
                                  "data-framer-name": `Sub`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                              ],
                            }),
                            /*#__PURE__*/ u(M, {
                              children: /*#__PURE__*/ u(U, {
                                __framer__animate: { transition: X },
                                __framer__animateOnce: !0,
                                __framer__enter: un,
                                __framer__exit: dn,
                                __framer__styleAppearEffectEnabled: !0,
                                __framer__threshold: 0.1,
                                __perspectiveFX: !1,
                                __targetOpacity: 1,
                                className: `framer-16eqxdj-container`,
                                "data-framer-name": `Point steps`,
                                isAuthoredByUser: !0,
                                name: `Point steps`,
                                nodeId: `U9m7DfUlq`,
                                rendersWithMotion: !0,
                                scopeId: `MxGGscM1f`,
                                children: /*#__PURE__*/ u(yt, {
                                  blue: `rgb(36, 89, 201)`,
                                  cyan: `rgb(90, 209, 255)`,
                                  deep: `rgb(10, 31, 77)`,
                                  height: `100%`,
                                  id: `U9m7DfUlq`,
                                  ink: `rgb(10, 37, 64)`,
                                  layoutId: `U9m7DfUlq`,
                                  line: `rgb(227, 232, 238)`,
                                  muted: `rgb(92, 107, 128)`,
                                  name: `Point steps`,
                                  night: `rgb(3, 10, 31)`,
                                  seconds: 5,
                                  style: { width: `100%` },
                                  surface: `rgb(255, 255, 255)`,
                                  t1: A,
                                  t2: P,
                                  t3: me,
                                  width: `100%`,
                                  x1: N,
                                  x2: F,
                                  x3: ve,
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 1538.6 },
                        WPTfkuDmv: { y: (m?.y || 0) + 1666.6 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 1730.6,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-1p54n20-container`,
                          "data-framer-name": `Section Rule`,
                          layout: z,
                          name: `Section Rule`,
                          nodeId: `zPHZGUPmO`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: { T9he5vTF0: { variant: G(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(H, {
                              height: `100%`,
                              id: `zPHZGUPmO`,
                              layoutId: `zPHZGUPmO`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: G(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(g.section, {
                      className: `framer-1o7zldh`,
                      "data-framer-name": `Template`,
                      layout: z,
                      children: [
                        /*#__PURE__*/ u(I, {
                          breakpoint: R,
                          overrides: {
                            T9he5vTF0: { height: 1412.4, y: (m?.y || 0) + 1539.6 },
                            WPTfkuDmv: { height: 1480.4, y: (m?.y || 0) + 1667.6 },
                          },
                          children: /*#__PURE__*/ u(M, {
                            height: 1040,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 1731.6,
                            children: /*#__PURE__*/ u(D, {
                              className: `framer-1i011ei-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `Yn9Vue6Wz`,
                              scopeId: `MxGGscM1f`,
                              children: /*#__PURE__*/ u(I, {
                                breakpoint: R,
                                overrides: { T9he5vTF0: { variant: G(`o_8H5c3Ce`) } },
                                children: /*#__PURE__*/ u(V, {
                                  height: `100%`,
                                  id: `Yn9Vue6Wz`,
                                  layoutId: `Yn9Vue6Wz`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: G(`BqIWMr96G`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1s2dlsa`,
                          "data-framer-name": `Container`,
                          children: /*#__PURE__*/ d(`div`, {
                            className: `framer-1jeailq`,
                            "data-framer-name": `Split`,
                            children: [
                              /*#__PURE__*/ d(`div`, {
                                className: `framer-44il6o`,
                                "data-framer-name": `Copy`,
                                children: [
                                  /*#__PURE__*/ u(I, {
                                    breakpoint: R,
                                    overrides: {
                                      T9he5vTF0: { y: (m?.y || 0) + 1595.6 },
                                      WPTfkuDmv: { y: (m?.y || 0) + 1747.6 },
                                    },
                                    children: /*#__PURE__*/ u(M, {
                                      height: 200,
                                      y: (m?.y || 0) + 2035.4,
                                      children: /*#__PURE__*/ u(U, {
                                        __framer__animate: { transition: q },
                                        __framer__animateOnce: !0,
                                        __framer__enter: K,
                                        __framer__exit: J,
                                        __framer__styleAppearEffectEnabled: !0,
                                        __framer__threshold: 0.2,
                                        __perspectiveFX: !1,
                                        __targetOpacity: 1,
                                        className: `framer-p3vu75-container`,
                                        nodeId: `Ixsyhv3rt`,
                                        rendersWithMotion: !0,
                                        scopeId: `MxGGscM1f`,
                                        children: /*#__PURE__*/ u(B, {
                                          height: `100%`,
                                          id: `Ixsyhv3rt`,
                                          LA7ZHmKZZ: `Built-in template`,
                                          layoutId: `Ixsyhv3rt`,
                                          variant: G(`IaTWypC0w`),
                                          width: `100%`,
                                        }),
                                      }),
                                    }),
                                  }),
                                  /*#__PURE__*/ u(W, {
                                    __framer__animate: { transition: X },
                                    __framer__animateOnce: !0,
                                    __framer__enter: Y,
                                    __framer__exit: ln,
                                    __framer__styleAppearEffectEnabled: !0,
                                    __framer__threshold: 0.2,
                                    __fromCanvasComponent: !0,
                                    __perspectiveFX: !1,
                                    __targetOpacity: 1,
                                    children: /*#__PURE__*/ u(t, {
                                      children: /*#__PURE__*/ u(`h2`, {
                                        className: `framer-styles-preset-gmuu0x`,
                                        "data-styles-preset": `aicAc0RKg`,
                                        dir: `auto`,
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: /*#__PURE__*/ u(`span`, {
                                          style: {
                                            "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                          },
                                          children: `Customer context, ready for the next conversation.`,
                                        }),
                                      }),
                                    }),
                                    className: `framer-7161fk`,
                                    fonts: [`Inter`],
                                    verticalAlignment: `top`,
                                    withExternalLayout: !0,
                                  }),
                                  /*#__PURE__*/ u(W, {
                                    __framer__animate: { transition: Z },
                                    __framer__animateOnce: !0,
                                    __framer__enter: Y,
                                    __framer__exit: Q,
                                    __framer__styleAppearEffectEnabled: !0,
                                    __framer__threshold: 0.2,
                                    __fromCanvasComponent: !0,
                                    __perspectiveFX: !1,
                                    __targetOpacity: 1,
                                    children: /*#__PURE__*/ u(t, {
                                      children: /*#__PURE__*/ u(`p`, {
                                        className: `framer-styles-preset-1cy1re1`,
                                        "data-styles-preset": `h70Vb6ssI`,
                                        dir: `auto`,
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: /*#__PURE__*/ u(`span`, {
                                          style: {
                                            "--framer-text-color": `var(--token-QPELn7qoo)`,
                                          },
                                          children: `Illustrative workflow: these sample fields show how call outcomes can be captured for your team.`,
                                        }),
                                      }),
                                    }),
                                    className: `framer-19437li`,
                                    fonts: [`Inter`],
                                    verticalAlignment: `top`,
                                    withExternalLayout: !0,
                                  }),
                                ],
                              }),
                              /*#__PURE__*/ u(`div`, {
                                className: `framer-19a8q6n`,
                                "data-framer-name": `Note`,
                                children: /*#__PURE__*/ d(Wt, {
                                  __framer__animate: { transition: pn },
                                  __framer__animateOnce: !0,
                                  __framer__enter: fn,
                                  __framer__exit: mn,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.1,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  className: `framer-1mgdtnm`,
                                  "data-border": !0,
                                  "data-framer-name": `Note card`,
                                  children: [
                                    /*#__PURE__*/ u(`div`, {
                                      className: `framer-6e6pqs`,
                                      "data-framer-name": `Accent`,
                                      style: { "--19hjzwm": v(je), "--lu64xt": je },
                                    }),
                                    /*#__PURE__*/ d(`div`, {
                                      className: `framer-1p984s6`,
                                      "data-framer-name": `Inner`,
                                      children: [
                                        /*#__PURE__*/ d(`div`, {
                                          className: `framer-twjpu2`,
                                          "data-framer-name": `Top`,
                                          children: [
                                            /*#__PURE__*/ u(`div`, {
                                              className: `framer-q5zv9j`,
                                              "data-border": !0,
                                              "data-framer-name": `Template pill`,
                                              children: /*#__PURE__*/ u(C, {
                                                __fromCanvasComponent: !0,
                                                children: /*#__PURE__*/ u(t, {
                                                  children: /*#__PURE__*/ u(`p`, {
                                                    className: `framer-styles-preset-154r4pl`,
                                                    "data-styles-preset": `GjluATXF8`,
                                                    dir: `auto`,
                                                    style: {
                                                      "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                    },
                                                    children: /*#__PURE__*/ u(`span`, {
                                                      style: {
                                                        "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                      },
                                                      children: `Template`,
                                                    }),
                                                  }),
                                                }),
                                                className: `framer-1m2y38l`,
                                                fonts: [`Inter`],
                                                text: L,
                                                verticalAlignment: `top`,
                                                withExternalLayout: !0,
                                              }),
                                            }),
                                            /*#__PURE__*/ d(`div`, {
                                              className: `framer-15s3dek`,
                                              "data-framer-name": `Status`,
                                              children: [
                                                /*#__PURE__*/ u(Wt, {
                                                  __framer__loop: gn,
                                                  __framer__loopEffectEnabled: !0,
                                                  __framer__loopPauseOffscreen: !0,
                                                  __framer__loopRepeatDelay: 0,
                                                  __framer__loopRepeatType: `mirror`,
                                                  __framer__loopTransition: hn,
                                                  __perspectiveFX: !1,
                                                  __targetOpacity: 1,
                                                  className: `framer-1uwv7h7`,
                                                  "data-framer-name": `Live dot`,
                                                }),
                                                /*#__PURE__*/ u(C, {
                                                  __fromCanvasComponent: !0,
                                                  children: /*#__PURE__*/ u(t, {
                                                    children: /*#__PURE__*/ u(`p`, {
                                                      className: `framer-styles-preset-7xwwjp`,
                                                      "data-styles-preset": `GoTgU2iWq`,
                                                      dir: `auto`,
                                                      style: {
                                                        "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                      },
                                                      children: /*#__PURE__*/ u(`span`, {
                                                        style: {
                                                          "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                        },
                                                        children: `Illustrative call outcome`,
                                                      }),
                                                    }),
                                                  }),
                                                  className: `framer-eddjdh`,
                                                  fonts: [`Inter`],
                                                  verticalAlignment: `top`,
                                                  withExternalLayout: !0,
                                                }),
                                              ],
                                            }),
                                          ],
                                        }),
                                        /*#__PURE__*/ d(`div`, {
                                          className: `framer-1nx1gf8`,
                                          "data-border": !0,
                                          "data-framer-name": `Field`,
                                          children: [
                                            /*#__PURE__*/ u(C, {
                                              __fromCanvasComponent: !0,
                                              children: /*#__PURE__*/ u(t, {
                                                children: /*#__PURE__*/ u(`p`, {
                                                  className: `framer-styles-preset-154r4pl`,
                                                  "data-styles-preset": `GjluATXF8`,
                                                  dir: `auto`,
                                                  style: {
                                                    "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                  },
                                                  children: /*#__PURE__*/ u(`span`, {
                                                    style: {
                                                      "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                    },
                                                    children: `Field 1 label`,
                                                  }),
                                                }),
                                              }),
                                              className: `framer-1kcyua1`,
                                              fonts: [`Inter`],
                                              text: xe,
                                              verticalAlignment: `top`,
                                              withExternalLayout: !0,
                                            }),
                                            /*#__PURE__*/ u(C, {
                                              __fromCanvasComponent: !0,
                                              children: /*#__PURE__*/ u(t, {
                                                children: /*#__PURE__*/ u(`p`, {
                                                  className: `framer-styles-preset-119elp2`,
                                                  "data-styles-preset": `UshVjyJja`,
                                                  dir: `auto`,
                                                  style: {
                                                    "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                  },
                                                  children: /*#__PURE__*/ u(`span`, {
                                                    style: {
                                                      "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                    },
                                                    children: `Field 1 value`,
                                                  }),
                                                }),
                                              }),
                                              className: `framer-kbftz9`,
                                              fonts: [`Inter`],
                                              text: Se,
                                              verticalAlignment: `top`,
                                              withExternalLayout: !0,
                                            }),
                                          ],
                                        }),
                                        /*#__PURE__*/ d(`div`, {
                                          className: `framer-zbdsyw`,
                                          "data-border": !0,
                                          "data-framer-name": `Field`,
                                          children: [
                                            /*#__PURE__*/ u(C, {
                                              __fromCanvasComponent: !0,
                                              children: /*#__PURE__*/ u(t, {
                                                children: /*#__PURE__*/ u(`p`, {
                                                  className: `framer-styles-preset-154r4pl`,
                                                  "data-styles-preset": `GjluATXF8`,
                                                  dir: `auto`,
                                                  style: {
                                                    "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                  },
                                                  children: /*#__PURE__*/ u(`span`, {
                                                    style: {
                                                      "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                    },
                                                    children: `Field 2 label`,
                                                  }),
                                                }),
                                              }),
                                              className: `framer-jxyweo`,
                                              fonts: [`Inter`],
                                              text: Ce,
                                              verticalAlignment: `top`,
                                              withExternalLayout: !0,
                                            }),
                                            /*#__PURE__*/ u(C, {
                                              __fromCanvasComponent: !0,
                                              children: /*#__PURE__*/ u(t, {
                                                children: /*#__PURE__*/ u(`p`, {
                                                  className: `framer-styles-preset-119elp2`,
                                                  "data-styles-preset": `UshVjyJja`,
                                                  dir: `auto`,
                                                  style: {
                                                    "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                  },
                                                  children: /*#__PURE__*/ u(`span`, {
                                                    style: {
                                                      "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                    },
                                                    children: `Field 2 value`,
                                                  }),
                                                }),
                                              }),
                                              className: `framer-ib8ker`,
                                              fonts: [`Inter`],
                                              text: we,
                                              verticalAlignment: `top`,
                                              withExternalLayout: !0,
                                            }),
                                          ],
                                        }),
                                        /*#__PURE__*/ d(`div`, {
                                          className: `framer-1q7secw`,
                                          "data-border": !0,
                                          "data-framer-name": `Field`,
                                          children: [
                                            /*#__PURE__*/ u(C, {
                                              __fromCanvasComponent: !0,
                                              children: /*#__PURE__*/ u(t, {
                                                children: /*#__PURE__*/ u(`p`, {
                                                  className: `framer-styles-preset-154r4pl`,
                                                  "data-styles-preset": `GjluATXF8`,
                                                  dir: `auto`,
                                                  style: {
                                                    "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                  },
                                                  children: /*#__PURE__*/ u(`span`, {
                                                    style: {
                                                      "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                    },
                                                    children: `Field 3 label`,
                                                  }),
                                                }),
                                              }),
                                              className: `framer-4jpvjd`,
                                              fonts: [`Inter`],
                                              text: Ee,
                                              verticalAlignment: `top`,
                                              withExternalLayout: !0,
                                            }),
                                            /*#__PURE__*/ u(C, {
                                              __fromCanvasComponent: !0,
                                              children: /*#__PURE__*/ u(t, {
                                                children: /*#__PURE__*/ u(`p`, {
                                                  className: `framer-styles-preset-119elp2`,
                                                  "data-styles-preset": `UshVjyJja`,
                                                  dir: `auto`,
                                                  style: {
                                                    "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                  },
                                                  children: /*#__PURE__*/ u(`span`, {
                                                    style: {
                                                      "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                    },
                                                    children: `Field 3 value`,
                                                  }),
                                                }),
                                              }),
                                              className: `framer-6pfyod`,
                                              fonts: [`Inter`],
                                              text: De,
                                              verticalAlignment: `top`,
                                              withExternalLayout: !0,
                                            }),
                                          ],
                                        }),
                                      ],
                                    }),
                                  ],
                                }),
                              }),
                            ],
                          }),
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 2952 },
                        WPTfkuDmv: { y: (m?.y || 0) + 3148 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 2771.6,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-186mktn-container`,
                          "data-framer-name": `Section Rule`,
                          layout: z,
                          name: `Section Rule`,
                          nodeId: `dq2Sh6Tay`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: { T9he5vTF0: { variant: G(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(H, {
                              height: `100%`,
                              id: `dq2Sh6Tay`,
                              layoutId: `dq2Sh6Tay`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: G(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(g.div, {
                      className: `framer-lm64vs`,
                      "data-framer-name": `Time back`,
                      layout: z,
                      children: [
                        /*#__PURE__*/ u(I, {
                          breakpoint: R,
                          overrides: {
                            T9he5vTF0: { height: 776.4, y: (m?.y || 0) + 2953 },
                            WPTfkuDmv: { height: 840.4, y: (m?.y || 0) + 3149 },
                          },
                          children: /*#__PURE__*/ u(M, {
                            height: 872.4,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 2772.6,
                            children: /*#__PURE__*/ u(D, {
                              className: `framer-nk4jlt-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `pMpUn8YFH`,
                              scopeId: `MxGGscM1f`,
                              children: /*#__PURE__*/ u(I, {
                                breakpoint: R,
                                overrides: { T9he5vTF0: { variant: G(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ u(V, {
                                  height: `100%`,
                                  id: `pMpUn8YFH`,
                                  layoutId: `pMpUn8YFH`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: G(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ d(`div`, {
                          className: `framer-144fvu7`,
                          "data-framer-name": `Container`,
                          children: [
                            /*#__PURE__*/ d(`div`, {
                              className: `framer-16goydd`,
                              "data-framer-name": `Section header`,
                              children: [
                                /*#__PURE__*/ u(I, {
                                  breakpoint: R,
                                  overrides: {
                                    T9he5vTF0: { y: (m?.y || 0) + 3009 },
                                    WPTfkuDmv: { y: (m?.y || 0) + 3229 },
                                  },
                                  children: /*#__PURE__*/ u(M, {
                                    height: 200,
                                    y: (m?.y || 0) + 2868.6,
                                    children: /*#__PURE__*/ u(U, {
                                      __framer__animate: { transition: q },
                                      __framer__animateOnce: !0,
                                      __framer__enter: K,
                                      __framer__exit: J,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.2,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-bnzaee-container`,
                                      nodeId: `FtDOx35y7`,
                                      rendersWithMotion: !0,
                                      scopeId: `MxGGscM1f`,
                                      children: /*#__PURE__*/ u(B, {
                                        height: `100%`,
                                        id: `FtDOx35y7`,
                                        LA7ZHmKZZ: `Do the math`,
                                        layoutId: `FtDOx35y7`,
                                        variant: G(`IaTWypC0w`),
                                        width: `100%`,
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ u(W, {
                                  __framer__animate: { transition: X },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Y,
                                  __framer__exit: ln,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ u(t, {
                                    children: /*#__PURE__*/ u(`h2`, {
                                      className: `framer-styles-preset-gmuu0x`,
                                      "data-styles-preset": `aicAc0RKg`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                      children: /*#__PURE__*/ u(`span`, {
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: `Explore an illustrative workload estimate.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-mecayd`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                                /*#__PURE__*/ u(W, {
                                  __framer__animate: { transition: Z },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Y,
                                  __framer__exit: Q,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ u(t, {
                                    children: /*#__PURE__*/ u(`p`, {
                                      className: `framer-styles-preset-1cy1re1`,
                                      "data-styles-preset": `h70Vb6ssI`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                      children: /*#__PURE__*/ u(`span`, {
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: `Placeholder calculator: sample assumptions, not verified Voicely savings.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-t6bknp`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                              ],
                            }),
                            /*#__PURE__*/ u(M, {
                              children: /*#__PURE__*/ u(U, {
                                __framer__animate: { transition: X },
                                __framer__animateOnce: !0,
                                __framer__enter: un,
                                __framer__exit: dn,
                                __framer__styleAppearEffectEnabled: !0,
                                __framer__threshold: 0.1,
                                __perspectiveFX: !1,
                                __targetOpacity: 1,
                                className: `framer-ihi95n-container`,
                                "data-framer-name": `Time back`,
                                isAuthoredByUser: !0,
                                name: `Time back`,
                                nodeId: `UP7mmH2h0`,
                                rendersWithMotion: !0,
                                scopeId: `MxGGscM1f`,
                                children: /*#__PURE__*/ u(Tt, {
                                  bigLabel: `back for the team, every week.`,
                                  bigUnit: `hours`,
                                  blue: `rgb(36, 89, 201)`,
                                  cyan: `rgb(90, 209, 255)`,
                                  daysLabel: `working days each month`,
                                  deep: `rgb(10, 31, 77)`,
                                  height: `100%`,
                                  id: `UP7mmH2h0`,
                                  ink: `rgb(10, 37, 64)`,
                                  layoutId: `UP7mmH2h0`,
                                  line: `rgb(227, 232, 238)`,
                                  maxMeetings: 30,
                                  maxPeople: 50,
                                  meetings: 10,
                                  meetLabel: `Meetings per person, each week`,
                                  minutes: 12,
                                  monthLabel: `hours back each month`,
                                  muted: `rgb(92, 107, 128)`,
                                  name: `Time back`,
                                  night: `rgb(3, 10, 31)`,
                                  noteEnd: `minutes of notes and follow-up saved per meeting. Change the numbers to match your team.`,
                                  noteStart: `Based on`,
                                  people: 8,
                                  peopleLabel: `People on the team`,
                                  style: { width: `100%` },
                                  surface: `rgb(255, 255, 255)`,
                                  width: `100%`,
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 3729.4 },
                        WPTfkuDmv: { y: (m?.y || 0) + 3989.4 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 3645,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-qh5imf-container`,
                          "data-framer-name": `Section Rule`,
                          layout: z,
                          name: `Section Rule`,
                          nodeId: `VQkyLksz0`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: { T9he5vTF0: { variant: G(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(H, {
                              height: `100%`,
                              id: `VQkyLksz0`,
                              layoutId: `VQkyLksz0`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: G(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(g.section, {
                      className: `framer-ssqzw`,
                      "data-framer-name": `Quote`,
                      layout: z,
                      children: [
                        /*#__PURE__*/ u(I, {
                          breakpoint: R,
                          overrides: {
                            T9he5vTF0: { height: 540, y: (m?.y || 0) + 3730.4 },
                            WPTfkuDmv: { height: 636, y: (m?.y || 0) + 3990.4 },
                          },
                          children: /*#__PURE__*/ u(M, {
                            height: 700,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 3646,
                            children: /*#__PURE__*/ u(D, {
                              className: `framer-1xekhqs-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `PRScu7BKw`,
                              scopeId: `MxGGscM1f`,
                              children: /*#__PURE__*/ u(I, {
                                breakpoint: R,
                                overrides: { T9he5vTF0: { variant: G(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ u(V, {
                                  height: `100%`,
                                  id: `PRScu7BKw`,
                                  layoutId: `PRScu7BKw`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: G(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-fo48pi`,
                          "data-framer-name": `Container`,
                          children: /*#__PURE__*/ d(Wt, {
                            __framer__animate: { transition: q },
                            __framer__animateOnce: !0,
                            __framer__enter: fn,
                            __framer__exit: _n,
                            __framer__styleAppearEffectEnabled: !0,
                            __framer__threshold: 0.1,
                            __perspectiveFX: !1,
                            __targetOpacity: 1,
                            className: `framer-1ru82el`,
                            "data-framer-name": `Quote card`,
                            children: [
                              /*#__PURE__*/ u(gt, {
                                animated: !1,
                                className: `framer-uee9zo`,
                                ezTt3ayMo: !0,
                                layoutId: `hou0_kNK8`,
                                lschgej4H: !0,
                                qxTvv_EBh: !0,
                              }),
                              /*#__PURE__*/ u(C, {
                                __fromCanvasComponent: !0,
                                children: /*#__PURE__*/ u(t, {
                                  children: /*#__PURE__*/ u(`p`, {
                                    className: `framer-styles-preset-1p94sqh`,
                                    "data-styles-preset": `Q5sXee9Yo`,
                                    dir: `auto`,
                                    style: {
                                      "--framer-text-alignment": `center`,
                                      "--framer-text-color": `var(--token-imsV_lZFI)`,
                                    },
                                    children: /*#__PURE__*/ u(`span`, {
                                      style: { "--framer-text-color": `var(--token-imsV_lZFI)` },
                                      children: `Quote`,
                                    }),
                                  }),
                                }),
                                className: `framer-h0ca3v`,
                                fonts: [`Inter`],
                                text: Oe,
                                verticalAlignment: `top`,
                                withExternalLayout: !0,
                              }),
                              /*#__PURE__*/ u(C, {
                                __fromCanvasComponent: !0,
                                children: /*#__PURE__*/ u(t, {
                                  children: /*#__PURE__*/ u(`p`, {
                                    className: `framer-styles-preset-7xwwjp`,
                                    "data-styles-preset": `GoTgU2iWq`,
                                    dir: `auto`,
                                    style: {
                                      "--framer-text-alignment": `center`,
                                      "--framer-text-color": `var(--token-ecaCuAEQX)`,
                                    },
                                    children: /*#__PURE__*/ u(`span`, {
                                      style: { "--framer-text-color": `var(--token-ecaCuAEQX)` },
                                      children: `Quote author`,
                                    }),
                                  }),
                                }),
                                className: `framer-y2oa36`,
                                fonts: [`Inter`],
                                text: Ae,
                                verticalAlignment: `top`,
                                withExternalLayout: !0,
                              }),
                            ],
                          }),
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 4270.4 },
                        WPTfkuDmv: { y: (m?.y || 0) + 4626.4 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 4346,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-1y6ax64-container`,
                          "data-framer-name": `Section Rule`,
                          layout: z,
                          name: `Section Rule`,
                          nodeId: `Qh6XPtYzp`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: { T9he5vTF0: { variant: G(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(H, {
                              height: `100%`,
                              id: `Qh6XPtYzp`,
                              layoutId: `Qh6XPtYzp`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: G(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(g.section, {
                      className: `framer-1qfeedf`,
                      "data-framer-name": `Other teams`,
                      layout: z,
                      children: [
                        /*#__PURE__*/ u(I, {
                          breakpoint: R,
                          overrides: {
                            T9he5vTF0: { height: 2954.6, y: (m?.y || 0) + 4271.4 },
                            WPTfkuDmv: { height: 1819.5, y: (m?.y || 0) + 4627.4 },
                          },
                          children: /*#__PURE__*/ u(M, {
                            height: 1451.8,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 4347,
                            children: /*#__PURE__*/ u(D, {
                              className: `framer-liubpc-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `MiIHcxTht`,
                              scopeId: `MxGGscM1f`,
                              children: /*#__PURE__*/ u(I, {
                                breakpoint: R,
                                overrides: { T9he5vTF0: { variant: G(`o_8H5c3Ce`) } },
                                children: /*#__PURE__*/ u(V, {
                                  height: `100%`,
                                  id: `MiIHcxTht`,
                                  layoutId: `MiIHcxTht`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: G(`BqIWMr96G`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ d(`div`, {
                          className: `framer-t4oyvy`,
                          "data-framer-name": `Container`,
                          children: [
                            /*#__PURE__*/ d(`div`, {
                              className: `framer-1y0kvjy`,
                              "data-framer-name": `Section header`,
                              children: [
                                /*#__PURE__*/ u(I, {
                                  breakpoint: R,
                                  overrides: {
                                    T9he5vTF0: { y: (m?.y || 0) + 4327.4 },
                                    WPTfkuDmv: { y: (m?.y || 0) + 4707.4 },
                                  },
                                  children: /*#__PURE__*/ u(M, {
                                    height: 200,
                                    y: (m?.y || 0) + 4443,
                                    children: /*#__PURE__*/ u(U, {
                                      __framer__animate: { transition: q },
                                      __framer__animateOnce: !0,
                                      __framer__enter: K,
                                      __framer__exit: J,
                                      __framer__styleAppearEffectEnabled: !0,
                                      __framer__threshold: 0.2,
                                      __perspectiveFX: !1,
                                      __targetOpacity: 1,
                                      className: `framer-1jt68l7-container`,
                                      nodeId: `kzxLtWeyk`,
                                      rendersWithMotion: !0,
                                      scopeId: `MxGGscM1f`,
                                      children: /*#__PURE__*/ u(B, {
                                        height: `100%`,
                                        id: `kzxLtWeyk`,
                                        LA7ZHmKZZ: `Solutions`,
                                        layoutId: `kzxLtWeyk`,
                                        variant: G(`IaTWypC0w`),
                                        width: `100%`,
                                      }),
                                    }),
                                  }),
                                }),
                                /*#__PURE__*/ u(W, {
                                  __framer__animate: { transition: X },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Y,
                                  __framer__exit: ln,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ u(t, {
                                    children: /*#__PURE__*/ u(`h2`, {
                                      className: `framer-styles-preset-gmuu0x`,
                                      "data-styles-preset": `aicAc0RKg`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                      children: /*#__PURE__*/ u(`span`, {
                                        style: { "--framer-text-color": `var(--token-V4eNXiMEq)` },
                                        children: `More ways to put your calling team on autopilot.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-j4bl0c`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                                /*#__PURE__*/ u(W, {
                                  __framer__animate: { transition: Z },
                                  __framer__animateOnce: !0,
                                  __framer__enter: Y,
                                  __framer__exit: Q,
                                  __framer__styleAppearEffectEnabled: !0,
                                  __framer__threshold: 0.2,
                                  __fromCanvasComponent: !0,
                                  __perspectiveFX: !1,
                                  __targetOpacity: 1,
                                  children: /*#__PURE__*/ u(t, {
                                    children: /*#__PURE__*/ u(`p`, {
                                      className: `framer-styles-preset-1cy1re1`,
                                      "data-styles-preset": `h70Vb6ssI`,
                                      dir: `auto`,
                                      style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                      children: /*#__PURE__*/ u(`span`, {
                                        style: { "--framer-text-color": `var(--token-QPELn7qoo)` },
                                        children: `Explore another workflow and find the conversations that matter to your business.`,
                                      }),
                                    }),
                                  }),
                                  className: `framer-namrwp`,
                                  "data-framer-name": `Sub`,
                                  fonts: [`Inter`],
                                  verticalAlignment: `top`,
                                  withExternalLayout: !0,
                                }),
                              ],
                            }),
                            /*#__PURE__*/ u(`div`, {
                              className: `framer-1xr18ou`,
                              "data-framer-name": `Solution list`,
                              children: /*#__PURE__*/ u(fe, {
                                children: /*#__PURE__*/ u(xn, {
                                  query: bn(),
                                  children: (e, n, r) => (
                                    e?.length,
                                    /*#__PURE__*/ u(c, {
                                      children: e?.map(
                                        (
                                          {
                                            b9zYSqHs6: e,
                                            EAtjKhSZx: n,
                                            id: r,
                                            nl3c9ghxl: i,
                                            qMBeXdwXr: a,
                                            Zla0Mteiw: o,
                                          },
                                          s
                                        ) => (
                                          (i ??= ``),
                                          (e ??= ``),
                                          (o ??= `#09F`),
                                          (a ??= ``),
                                          (n ??= ``),
                                          /*#__PURE__*/ u(
                                            te,
                                            {
                                              id: `HH23LqDcY-${r}`,
                                              children: /*#__PURE__*/ u(_e.Provider, {
                                                value: { nl3c9ghxl: i },
                                                children: /*#__PURE__*/ u(ue, {
                                                  href: {
                                                    pathVariables: { nl3c9ghxl: i },
                                                    webPageId: `MxGGscM1f`,
                                                  },
                                                  motionChild: !0,
                                                  nodeId: `g2He8FM33`,
                                                  scopeId: `MxGGscM1f`,
                                                  children: /*#__PURE__*/ u(I, {
                                                    breakpoint: R,
                                                    overrides: {
                                                      T9he5vTF0: { whileHover: void 0 },
                                                    },
                                                    children: /*#__PURE__*/ d(Jt, {
                                                      __framer__animate: { transition: q },
                                                      __framer__animateOnce: !0,
                                                      __framer__enter: un,
                                                      __framer__exit: vn,
                                                      __framer__styleAppearEffectEnabled: !0,
                                                      __framer__threshold: 0.1,
                                                      __perspectiveFX: !1,
                                                      __targetOpacity: 1,
                                                      className: `framer-1afdxpj framer-3xpp46`,
                                                      "data-border": !0,
                                                      "data-framer-name": `Solution card`,
                                                      whileHover: yn,
                                                      children: [
                                                        /*#__PURE__*/ d(`div`, {
                                                          className: `framer-h3z6bl`,
                                                          "data-framer-name": `Art`,
                                                          children: [
                                                            /*#__PURE__*/ u(M, {
                                                              children: /*#__PURE__*/ u(D, {
                                                                className: `framer-lofpob-container`,
                                                                "data-framer-name": `Team glyph`,
                                                                isAuthoredByUser: !0,
                                                                name: `Team glyph`,
                                                                nodeId: `isJNrXxJ4`,
                                                                scopeId: `MxGGscM1f`,
                                                                children: /*#__PURE__*/ u(ft, {
                                                                  color: `rgb(36, 89, 201)`,
                                                                  edge: `rgba(125, 184, 255, 0.45)`,
                                                                  height: `100%`,
                                                                  icon: `Auto`,
                                                                  id: `isJNrXxJ4`,
                                                                  layoutId: `isJNrXxJ4`,
                                                                  name: e,
                                                                  radius: 16,
                                                                  style: {
                                                                    height: `100%`,
                                                                    width: `100%`,
                                                                  },
                                                                  tint: `rgb(255, 255, 255)`,
                                                                  width: `100%`,
                                                                }),
                                                              }),
                                                            }),
                                                            /*#__PURE__*/ d(`div`, {
                                                              className: `framer-17r5ab6`,
                                                              "data-framer-name": `Tag`,
                                                              children: [
                                                                /*#__PURE__*/ u(`div`, {
                                                                  className: `framer-16txbgc`,
                                                                  "data-framer-name": `Dot`,
                                                                  style: {
                                                                    "--1jpqrsx": v(o),
                                                                    "--duer8k": o,
                                                                  },
                                                                }),
                                                                /*#__PURE__*/ u(C, {
                                                                  __fromCanvasComponent: !0,
                                                                  children: /*#__PURE__*/ u(t, {
                                                                    children: /*#__PURE__*/ u(`p`, {
                                                                      className: `framer-styles-preset-154r4pl`,
                                                                      "data-styles-preset": `GjluATXF8`,
                                                                      dir: `auto`,
                                                                      style: {
                                                                        "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                                      },
                                                                      children: /*#__PURE__*/ u(
                                                                        `span`,
                                                                        {
                                                                          style: {
                                                                            "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                                          },
                                                                          children: `Tagline`,
                                                                        }
                                                                      ),
                                                                    }),
                                                                  }),
                                                                  className: `framer-16s7l20`,
                                                                  fonts: [`Inter`],
                                                                  text: a,
                                                                  verticalAlignment: `top`,
                                                                  withExternalLayout: !0,
                                                                }),
                                                              ],
                                                            }),
                                                          ],
                                                        }),
                                                        /*#__PURE__*/ d(`div`, {
                                                          className: `framer-1k5t8rk`,
                                                          "data-framer-name": `Text`,
                                                          children: [
                                                            /*#__PURE__*/ u(C, {
                                                              __fromCanvasComponent: !0,
                                                              children: /*#__PURE__*/ u(t, {
                                                                children: /*#__PURE__*/ u(`h3`, {
                                                                  className: `framer-styles-preset-1evjsog`,
                                                                  "data-styles-preset": `MP2CtZji5`,
                                                                  dir: `auto`,
                                                                  style: {
                                                                    "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                                  },
                                                                  children: /*#__PURE__*/ u(
                                                                    `span`,
                                                                    {
                                                                      style: {
                                                                        "--framer-text-color": `var(--token-V4eNXiMEq)`,
                                                                      },
                                                                      children: `Name`,
                                                                    }
                                                                  ),
                                                                }),
                                                              }),
                                                              className: `framer-f88etj`,
                                                              fonts: [`Inter`],
                                                              text: e,
                                                              verticalAlignment: `top`,
                                                              withExternalLayout: !0,
                                                            }),
                                                            /*#__PURE__*/ u(C, {
                                                              __fromCanvasComponent: !0,
                                                              children: /*#__PURE__*/ u(t, {
                                                                children: /*#__PURE__*/ u(`p`, {
                                                                  className: `framer-styles-preset-1nmgspq`,
                                                                  "data-styles-preset": `lQFI7o127`,
                                                                  dir: `auto`,
                                                                  style: {
                                                                    "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                                  },
                                                                  children: /*#__PURE__*/ u(
                                                                    `span`,
                                                                    {
                                                                      style: {
                                                                        "--framer-text-color": `var(--token-QPELn7qoo)`,
                                                                      },
                                                                      children: `Intro`,
                                                                    }
                                                                  ),
                                                                }),
                                                              }),
                                                              className: `framer-pu9iro`,
                                                              fonts: [`Inter`],
                                                              text: n,
                                                              verticalAlignment: `top`,
                                                              withExternalLayout: !0,
                                                            }),
                                                          ],
                                                        }),
                                                        /*#__PURE__*/ u(`div`, {
                                                          className: `framer-1csolbd`,
                                                          "data-framer-name": `Footer`,
                                                          children: /*#__PURE__*/ u(`div`, {
                                                            className: `framer-14yunr`,
                                                            "data-framer-name": `Button`,
                                                            children: /*#__PURE__*/ u(C, {
                                                              __fromCanvasComponent: !0,
                                                              children: /*#__PURE__*/ u(t, {
                                                                children: /*#__PURE__*/ u(`p`, {
                                                                  className: `framer-styles-preset-9x2dyx`,
                                                                  "data-styles-preset": `LFuD1usXn`,
                                                                  dir: `auto`,
                                                                  style: {
                                                                    "--framer-text-color": `var(--token-imsV_lZFI)`,
                                                                  },
                                                                  children: /*#__PURE__*/ u(
                                                                    `span`,
                                                                    {
                                                                      style: {
                                                                        "--framer-text-color": `var(--token-imsV_lZFI)`,
                                                                      },
                                                                      children: `See how it works`,
                                                                    }
                                                                  ),
                                                                }),
                                                              }),
                                                              className: `framer-1kp63i5`,
                                                              fonts: [`Inter`],
                                                              verticalAlignment: `top`,
                                                              withExternalLayout: !0,
                                                            }),
                                                          }),
                                                        }),
                                                      ],
                                                    }),
                                                  }),
                                                }),
                                              }),
                                            },
                                            r
                                          )
                                        )
                                      ),
                                    })
                                  ),
                                }),
                              }),
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 7226 },
                        WPTfkuDmv: { y: (m?.y || 0) + 6446.9 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 5798.8,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-59rrxw-container`,
                          "data-framer-name": `Section Rule`,
                          layout: z,
                          name: `Section Rule`,
                          nodeId: `Jb1ownIhq`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: { T9he5vTF0: { variant: G(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(H, {
                              height: `100%`,
                              id: `Jb1ownIhq`,
                              layoutId: `Jb1ownIhq`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: G(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(I, {
                      breakpoint: R,
                      overrides: {
                        T9he5vTF0: { y: (m?.y || 0) + 7227 },
                        WPTfkuDmv: { y: (m?.y || 0) + 6447.9 },
                      },
                      children: /*#__PURE__*/ u(M, {
                        height: 885,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 5799.8,
                        children: /*#__PURE__*/ u(D, {
                          className: `framer-wftdmn-container`,
                          "data-framer-name": `Footer`,
                          layout: z,
                          name: `Footer`,
                          nodeId: `gfCgGaTos`,
                          scopeId: `MxGGscM1f`,
                          children: /*#__PURE__*/ u(I, {
                            breakpoint: R,
                            overrides: {
                              T9he5vTF0: { variant: G(`N41cuXf4a`) },
                              WPTfkuDmv: { variant: G(`FuUpKsaTg`) },
                            },
                            children: /*#__PURE__*/ u(Re, {
                              height: `100%`,
                              id: `gfCgGaTos`,
                              layoutId: `gfCgGaTos`,
                              name: `Footer`,
                              style: { width: `100%` },
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                  ],
                }),
                /*#__PURE__*/ u(`div`, { id: `overlay` }),
              ],
            }),
          })
        );
      })),
      (Dn = [
        `.framer-Wenjb.framer-3xpp46, .framer-Wenjb .framer-3xpp46 { display: block; }`,
        `.framer-Wenjb.framer-1gsrajf { align-content: center; align-items: center; background-color: var(--token-d0iWZF0pB); display: flex; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 0px; position: relative; width: 1200px; }`,
        `.framer-Wenjb .framer-143guqn-container { flex: none; height: auto; left: 0px; position: fixed; right: 0px; top: 0px; z-index: 10; }`,
        `.framer-Wenjb .framer-lxjpa1 { align-content: center; align-items: center; background: linear-gradient(180deg, var(--token-T4SylIM_f) 0%, var(--token-bMNjTGteQ) 42%, var(--token-WXB4Z2Pz0) 78%, var(--token-ecaCuAEQX) 94%, var(--token-gX1Ha49sf) 100%); display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 184px 32px 136px 32px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1yctcn0 { background: radial-gradient(55.00000000000001% 100% at 50% 100%, rgba(216, 244, 255, 0.85) 0%, rgba(125, 184, 255, 0.4) 38%, rgba(125, 184, 255, 0) 100%); bottom: 0px; flex: none; height: 280px; left: 0px; position: absolute; right: 0px; }`,
        `.framer-Wenjb .framer-atjh05-container { flex: none; height: 100%; left: 0px; position: absolute; top: 0px; width: 100%; }`,
        `.framer-Wenjb .framer-cta4rv { background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgb(255, 255, 255) 28.000000000000004%, rgb(255, 255, 255) 72%, rgba(255, 255, 255, 0) 100%); bottom: 0px; flex: none; height: 2px; left: 0px; position: absolute; right: 0px; }`,
        `.framer-Wenjb .framer-1rwbmoa { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 24px; height: min-content; justify-content: flex-start; max-width: 760px; padding: 0px; position: relative; width: 100%; z-index: 1; }`,
        `.framer-Wenjb .framer-j4mql0-container, .framer-Wenjb .framer-1vsg22y-container, .framer-Wenjb .framer-1u7sugq-container { flex: none; height: auto; position: relative; width: auto; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-Wenjb .framer-mfkjab { --framer-text-wrap-override: balance; flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-11ldwnc { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 560px; position: relative; width: 100%; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-Wenjb .framer-1m6rabs { align-content: center; align-items: center; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 12px; height: min-content; justify-content: flex-start; padding: 8px 0px 0px 0px; position: relative; width: min-content; }`,
        `.framer-Wenjb .framer-128efc3-container, .framer-Wenjb .framer-1p54n20-container, .framer-Wenjb .framer-186mktn-container, .framer-Wenjb .framer-qh5imf-container, .framer-Wenjb .framer-1y6ax64-container, .framer-Wenjb .framer-59rrxw-container { flex: none; height: 1px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-cz1vcg, .framer-Wenjb .framer-1o7zldh, .framer-Wenjb .framer-lm64vs, .framer-Wenjb .framer-ssqzw, .framer-Wenjb .framer-1qfeedf { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 96px 32px 96px 32px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1m8yxb3-container, .framer-Wenjb .framer-1i011ei-container, .framer-Wenjb .framer-nk4jlt-container, .framer-Wenjb .framer-1xekhqs-container, .framer-Wenjb .framer-liubpc-container { bottom: 0px; flex: none; left: 0px; pointer-events: none; position: absolute; right: 0px; top: 0px; }`,
        `.framer-Wenjb .framer-1n16skb, .framer-Wenjb .framer-1s2dlsa, .framer-Wenjb .framer-144fvu7, .framer-Wenjb .framer-fo48pi, .framer-Wenjb .framer-t4oyvy { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 48px; height: min-content; justify-content: flex-start; max-width: 1136px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-2ib20j, .framer-Wenjb .framer-16goydd, .framer-Wenjb .framer-1y0kvjy { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 20px; height: min-content; justify-content: flex-start; max-width: 720px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-f93eac-container, .framer-Wenjb .framer-p3vu75-container, .framer-Wenjb .framer-bnzaee-container, .framer-Wenjb .framer-1jt68l7-container { flex: none; height: auto; position: relative; width: auto; }`,
        `.framer-Wenjb .framer-1ehevov, .framer-Wenjb .framer-7161fk, .framer-Wenjb .framer-mecayd, .framer-Wenjb .framer-j4bl0c { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 620px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-npdnp1, .framer-Wenjb .framer-t6bknp, .framer-Wenjb .framer-namrwp { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 520px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-16eqxdj-container, .framer-Wenjb .framer-ihi95n-container, .framer-Wenjb .framer-wftdmn-container { flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1jeailq { align-content: center; align-items: center; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 64px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-44il6o { align-content: flex-start; align-items: flex-start; display: flex; flex: 1 0 0px; flex-direction: column; flex-wrap: nowrap; gap: 20px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 1px; }`,
        `.framer-Wenjb .framer-19437li { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 430px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-19a8q6n { align-content: flex-start; align-items: flex-start; display: flex; flex: 1 0 0px; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 1px; }`,
        `.framer-Wenjb .framer-1mgdtnm { --border-bottom-width: 1px; --border-color: var(--token-oFyYUkmP_); --border-left-width: 1px; --border-right-width: 1px; --border-style: solid; --border-top-width: 1px; align-content: flex-start; align-items: flex-start; background-color: var(--token-d0iWZF0pB); border-bottom-left-radius: 24px; border-bottom-right-radius: 24px; border-top-left-radius: 24px; border-top-right-radius: 24px; box-shadow: 0px 1px 2px 0px rgba(10, 37, 64, 0.04); display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 0px; position: relative; width: 100%; will-change: var(--framer-will-change-override, transform); }`,
        `.framer-Wenjb .framer-6e6pqs { align-content: flex-start; align-items: flex-start; background-color: var(--1bv2eoh, var(--19hjzwm)); display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: 6px; justify-content: flex-start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1p984s6 { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 4px; height: min-content; justify-content: flex-start; padding: 28px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-twjpu2 { align-content: center; align-items: center; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; height: min-content; justify-content: space-between; padding: 0px 0px 12px 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-q5zv9j { --border-bottom-width: 1px; --border-color: var(--token-oFyYUkmP_); --border-left-width: 1px; --border-right-width: 1px; --border-style: solid; --border-top-width: 1px; align-content: flex-start; align-items: flex-start; background-color: var(--token-E8pxPDkRO); border-bottom-left-radius: 999px; border-bottom-right-radius: 999px; border-top-left-radius: 999px; border-top-right-radius: 999px; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 6px 12px 6px 12px; position: relative; width: min-content; }`,
        `.framer-Wenjb .framer-1m2y38l, .framer-Wenjb .framer-eddjdh, .framer-Wenjb .framer-16s7l20, .framer-Wenjb .framer-1kp63i5 { flex: none; height: auto; position: relative; white-space: pre; width: auto; }`,
        `.framer-Wenjb .framer-15s3dek { align-content: center; align-items: center; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 8px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: min-content; }`,
        `.framer-Wenjb .framer-1uwv7h7 { align-content: flex-start; align-items: flex-start; background-color: var(--token-ecaCuAEQX); border-bottom-left-radius: 4px; border-bottom-right-radius: 4px; border-top-left-radius: 4px; border-top-right-radius: 4px; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: 8px; justify-content: flex-start; padding: 0px; position: relative; width: 8px; }`,
        `.framer-Wenjb .framer-1nx1gf8, .framer-Wenjb .framer-zbdsyw, .framer-Wenjb .framer-1q7secw { --border-bottom-width: 0px; --border-color: var(--token-oFyYUkmP_); --border-left-width: 0px; --border-right-width: 0px; --border-style: solid; --border-top-width: 1px; align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 6px; height: min-content; justify-content: flex-start; padding: 16px 0px 12px 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1kcyua1, .framer-Wenjb .framer-kbftz9, .framer-Wenjb .framer-jxyweo, .framer-Wenjb .framer-ib8ker, .framer-Wenjb .framer-4jpvjd, .framer-Wenjb .framer-6pfyod, .framer-Wenjb .framer-y2oa36, .framer-Wenjb .framer-f88etj { flex: none; height: auto; position: relative; white-space: pre-wrap; width: 100%; word-break: break-word; word-wrap: break-word; }`,
        `.framer-Wenjb .framer-1ru82el { align-content: center; align-items: center; background-color: var(--token-Za6u6ZLT8); border-bottom-left-radius: 28px; border-bottom-right-radius: 28px; border-top-left-radius: 28px; border-top-right-radius: 28px; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 28px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 64px; position: relative; width: 100%; will-change: var(--framer-will-change-override, transform); }`,
        `.framer-Wenjb .framer-uee9zo { --1m6trwb: 0; --21h8s6: var(--token-WXB4Z2Pz0); --pgex8v: 1.5; flex: none; height: auto; position: relative; width: 20px; }`,
        `.framer-Wenjb .framer-h0ca3v { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 820px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1xr18ou { display: grid; flex: none; gap: 20px; grid-auto-rows: minmax(0, 1fr); grid-template-columns: repeat(3, minmax(50px, 1fr)); height: min-content; justify-content: start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1afdxpj { --border-bottom-width: 1px; --border-color: var(--token-oFyYUkmP_); --border-left-width: 1px; --border-right-width: 1px; --border-style: solid; --border-top-width: 1px; align-content: flex-start; align-items: flex-start; align-self: start; background-color: var(--token-E8pxPDkRO); border-bottom-left-radius: 24px; border-bottom-right-radius: 24px; border-top-left-radius: 24px; border-top-right-radius: 24px; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: 100%; justify-content: flex-start; justify-self: start; overflow: var(--overflow-clip-fallback, clip); padding: 12px; position: relative; text-decoration: none; width: 100%; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-Wenjb .framer-h3z6bl { align-content: center; align-items: center; background: linear-gradient(135deg, var(--token-RYa_TaHAU) 0%, var(--token-gX1Ha49sf) 100%); border-bottom-left-radius: 14px; border-bottom-right-radius: 14px; border-top-left-radius: 14px; border-top-right-radius: 14px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; height: min-content; justify-content: space-between; padding: 20px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-lofpob-container { flex: none; height: 56px; position: relative; width: 56px; }`,
        `.framer-Wenjb .framer-17r5ab6 { align-content: center; align-items: center; background-color: var(--token-Ld2dRLrfs); border-bottom-left-radius: 999px; border-bottom-right-radius: 999px; border-top-left-radius: 999px; border-top-right-radius: 999px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 8px; height: min-content; justify-content: flex-start; padding: 6px 12px 6px 12px; position: relative; width: min-content; }`,
        `.framer-Wenjb .framer-16txbgc { align-content: flex-start; align-items: flex-start; background-color: var(--1oxzxy6, var(--1jpqrsx)); border-bottom-left-radius: 4px; border-bottom-right-radius: 4px; border-top-left-radius: 4px; border-top-right-radius: 4px; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: 8px; justify-content: flex-start; padding: 0px; position: relative; width: 8px; }`,
        `.framer-Wenjb .framer-1k5t8rk { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 8px; height: min-content; justify-content: flex-start; padding: 22px 16px 0px 16px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-pu9iro { --framer-text-wrap-override: pretty; flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-1csolbd { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-end; padding: 22px 16px 16px 16px; position: relative; width: 100%; }`,
        `.framer-Wenjb .framer-14yunr { align-content: center; align-items: center; background-color: var(--token-V4eNXiMEq); border-bottom-left-radius: 999px; border-bottom-right-radius: 999px; border-top-left-radius: 999px; border-top-right-radius: 999px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 6px; height: min-content; justify-content: flex-start; padding: 10px 18px 10px 18px; position: relative; width: min-content; }`,
        `@supports (color: color(display-p3 1 1 1)) { .framer-Wenjb .framer-6e6pqs { --1bv2eoh: var(--lu64xt); --1bv2eoh: var(--lu64xt); --1bv2eoh: var(--lu64xt); } .framer-Wenjb .framer-16txbgc { --1oxzxy6: var(--duer8k); --1oxzxy6: var(--duer8k); --1oxzxy6: var(--duer8k); } }`,
        ...it,
        ...je,
        ...Xe,
        ...ct,
        ...Oe,
        ...De,
        ...jt,
        ...et,
        ...Ke,
        ...Se,
        `.framer-Wenjb[data-border="true"]::after, .framer-Wenjb [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
        `@media (min-width: 810px) and (max-width: 1199.98px) { .framer-Wenjb.framer-1gsrajf { width: 810px; } .framer-Wenjb .framer-lxjpa1 { padding: 168px 32px 120px 32px; } .framer-Wenjb .framer-cz1vcg, .framer-Wenjb .framer-1o7zldh, .framer-Wenjb .framer-lm64vs, .framer-Wenjb .framer-ssqzw, .framer-Wenjb .framer-1qfeedf { padding: 80px 32px 80px 32px; } .framer-Wenjb .framer-1jeailq { align-content: flex-start; align-items: flex-start; flex-direction: column; gap: 40px; } .framer-Wenjb .framer-44il6o, .framer-Wenjb .framer-19a8q6n { flex: none; width: 100%; } .framer-Wenjb .framer-t6bknp { max-width: 400px; } .framer-Wenjb .framer-1ru82el { padding: 48px; } .framer-Wenjb .framer-1xr18ou { grid-template-columns: repeat(2, minmax(50px, 1fr)); }}`,
        `@media (max-width: 809.98px) { .framer-Wenjb.framer-1gsrajf { width: 390px; } .framer-Wenjb .framer-lxjpa1 { padding: 128px 20px 96px 20px; } .framer-Wenjb .framer-cz1vcg, .framer-Wenjb .framer-1o7zldh, .framer-Wenjb .framer-lm64vs, .framer-Wenjb .framer-ssqzw, .framer-Wenjb .framer-1qfeedf { padding: 56px 20px 56px 20px; } .framer-Wenjb .framer-1n16skb, .framer-Wenjb .framer-1s2dlsa, .framer-Wenjb .framer-144fvu7, .framer-Wenjb .framer-fo48pi, .framer-Wenjb .framer-t4oyvy { gap: 32px; } .framer-Wenjb .framer-1jeailq { align-content: flex-start; align-items: flex-start; flex-direction: column; gap: 32px; } .framer-Wenjb .framer-44il6o, .framer-Wenjb .framer-19a8q6n { flex: none; width: 100%; } .framer-Wenjb .framer-1p984s6 { padding: 22px; } .framer-Wenjb .framer-1ru82el { gap: 20px; padding: 32px 24px 32px 24px; } .framer-Wenjb .framer-1xr18ou { grid-template-columns: repeat(1, minmax(50px, 1fr)); } .framer-Wenjb .framer-1afdxpj { will-change: var(--framer-will-change-override, transform); }}`,
      ]),
      ($ = O(En, Dn, `framer-Wenjb`)),
      ($.displayName = `Solution`),
      ($.defaultProps = { height: 200, width: 1200 }),
      T(
        $,
        [
          {
            explicitInter: !0,
            fonts: [
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0460-052F, U+1C80-1C88, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F`,
                url: `../../assets/fonts/5vvr9Vy74if2I6bQbJvbw7SY1pQ.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116`,
                url: `../../assets/fonts/EOr0mi4hNtlgWNn9if640EZzXCo.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+1F00-1FFF`,
                url: `../../assets/fonts/Y9k9QrlZAqio88Klkmbd8VoMQc.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0370-03FF`,
                url: `../../assets/fonts/OYrD2tBIBPvoJXiIHnLoOXnY9M.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0100-024F, U+0259, U+1E00-1EFF, U+2020, U+20A0-20AB, U+20AD-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF`,
                url: `../../assets/fonts/JeYwfuaPfZHQhEG8U5gtPDZ7WQ.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2070, U+2074-207E, U+2080-208E, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD`,
                url: `../../assets/fonts/GrgcKwrN6d3Uz8EwcLHZxwEfC4.woff2`,
                weight: `400`,
              },
              {
                cssFamilyName: `Inter`,
                source: `framer`,
                style: `normal`,
                uiFamilyName: `Inter`,
                unicodeRange: `U+0102-0103, U+0110-0111, U+0128-0129, U+0168-0169, U+01A0-01A1, U+01AF-01B0, U+1EA0-1EF9, U+20AB`,
                url: `../../assets/fonts/b6Y37FthZeALduNqHicBT6FutY.woff2`,
                weight: `400`,
              },
            ],
          },
          ...Pt,
          ...It,
          ...Lt,
          ...Bt,
          ...Vt,
          ...Ht,
          ...Ut,
          ...Gt,
          ...Kt,
          ...qt,
          ...Yt,
          ...L(at),
          ...L(Ee),
          ...L(Ze),
          ...L(lt),
          ...L(Me),
          ...L(Ve),
          ...L(At),
          ...L(tt),
          ...L(qe),
          ...L(xe),
        ],
        { supportsExplicitInterCodegen: !0 }
      ),
      ($.loader = {
        load: (e, t) => {
          let n = t.locale,
            r = t.priority,
            i = x.get(bn(), n, r);
          return me(
            [
              () => x.get(wn(E(t.pathVariables, `MxGGscM1f`)), n, r).preload(),
              () => i.preload(),
              () => N(Fe, {}, t),
              () => N(B, {}, t),
              () => N(be, {}, t),
              () => N(H, {}, t),
              () => N(V, {}, t),
              () => N(Re, {}, t),
            ],
            t
          );
        },
      }),
      (On = {
        exports: {
          queryParamNames: { type: `variable`, annotations: { framerContractVersion: `1` } },
          default: {
            type: `reactComponent`,
            name: `FramerMxGGscM1f`,
            slots: [],
            annotations: {
              framerContractVersion: `1`,
              framerLayoutTemplateFlowEffect: `true`,
              framerImmutableVariables: `true`,
              framerResolvesOwnDefaults: `true`,
              framerAutoSizeImages: `true`,
              framerComponentViewportWidth: `true`,
              framerScrollSections: `{"KYQa9fgtA":{"pattern":":KYQa9fgtA","name":"hero"},"d26efSt7F":{"pattern":":d26efSt7F","name":"content"}}`,
              framerDisplayContentsDiv: `false`,
              framerColorSyntax: `true`,
              framerIntrinsicWidth: `1200`,
              framerCanvasComponentVariantDetails: `{"propertyName":"variant","data":{"default":{"layout":["fixed","auto"]},"WPTfkuDmv":{"layout":["fixed","auto"]},"T9he5vTF0":{"layout":["fixed","auto"]}}}`,
              framerAcceptsLayoutTemplate: `true`,
              framerIntrinsicHeight: `200`,
              framerResponsiveScreen: `true`,
            },
          },
          Props: { type: `tsType`, annotations: { framerContractVersion: `1` } },
          __FramerMetadata__: { type: `variable` },
        },
      }));
  }))();
}
kn();
export { On as __FramerMetadata__, $ as default, Zt as queryParamNames };
//# sourceMappingURL=8xJRGEAPTk6PwpktyL4rJQmuHXswwhiQV_ggZQSVHiw.A9diJDBh.mjs.map
