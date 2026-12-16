import { a as Y } from "./chunk-B53T2HMY.mjs";
import { a as J } from "./chunk-VD6KMVU6.mjs";
import { b as B } from "./chunk-PZ3YXJKU.mjs";
import { a as X } from "./chunk-QFU6OGL3.mjs";
import { a as C } from "./chunk-2FCXHKEL.mjs";
import { a as q } from "./chunk-SWYZG2NI.mjs";
import { r as U } from "./chunk-ARJ7WQTJ.mjs";
import { e as w } from "./chunk-WLHSDIGQ.mjs";
var l = w(q());
var S = w(q());
var Q = w(C()),
  H = S.default.createContext({ smallNudgeIncrement: 1, largeNudgeIncrement: 10 });
H.displayName = "FrescoSettingsContext";
var fe = S.default.memo(function ({
  children: m,
  smallNudgeIncrement: o = 1,
  largeNudgeIncrement: t = 10,
  beginUndoGroup: r,
  endUndoGroup: s,
  mouseTrackerWillStart: p,
  mouseTrackerDidEnd: c,
}) {
  let [E, i] = S.default.useState({
    smallNudgeIncrement: o,
    largeNudgeIncrement: t,
    beginUndoGroup: r,
    endUndoGroup: s,
    mouseTrackerWillStart: p,
    mouseTrackerDidEnd: c,
  });
  return (
    S.default.useEffect(() => {
      i({
        smallNudgeIncrement: o,
        largeNudgeIncrement: t,
        beginUndoGroup: r,
        endUndoGroup: s,
        mouseTrackerWillStart: p,
        mouseTrackerDidEnd: c,
      });
    }, [r, s, p, c, o, t]),
    (0, Q.jsx)(H.Provider, { value: E, children: m })
  );
});
var V = "m1hscir8",
  _ = "m1qod7cs",
  $ = "m9s9u3y";
var N = w(C()),
  G = l.default.forwardRef(function (m, o) {
    let {
        onDrag: t,
        onDragStart: r,
        onDragEnd: s,
        children: p,
        className: c,
        cursor: E,
        enabled: i = !0,
        ignoreSyntheticMouseUpWhileFocused: h,
        ...g
      } = m,
      d = l.default.useRef(null),
      k = J(d, o),
      P = { onDrag: t, onDragEnd: s, onDragStart: r },
      R = l.default.useRef(P);
    R.current = P;
    let b = l.default.useRef(!1),
      T = l.default.useRef(null),
      [u, M] = l.default.useState(null),
      x = l.default.useRef(),
      a = l.default.useContext(H),
      [, ne] = l.default.useState(0),
      z = l.default.useCallback(
        (f) => {
          if (!Y.isOnlyLeftMouseClick(f) || !i) return;
          b.current = !1;
          let y = { x: f.clientX, y: f.clientY },
            L = j(f.nativeEvent, d, y);
          ((T.current = L),
            !(!y || !L) &&
              (a.mouseTrackerWillStart && a.mouseTrackerWillStart(), r && r(L), t(L), M(y)));
        },
        [a, r, t, i]
      );
    l.default.useLayoutEffect(() => {
      if (!u) return;
      if (!i) {
        M(null);
        return;
      }
      let f = !1,
        y = () => {
          ((f = !0), M(null));
        },
        L = (n) => {
          (h && !n.isTrusted && document.hasFocus()) || y();
        },
        F = (n) => {
          n.key === "Escape" && y();
        },
        K = (n) => {
          if ((n.key !== "Shift" && n.key !== "Alt") || !b.current) return;
          let D = T.current;
          if (!D) return;
          let I = { ...D, shiftKey: n.shiftKey, altKey: n.altKey };
          ((T.current = I), R.current.onDrag(I));
        },
        W = (n) => {
          let D = j(n, d, u);
          if ((n.preventDefault(), !D)) {
            M(null);
            return;
          }
          if (!b.current) {
            let I = Math.abs(D.offset.x) > 1 || Math.abs(D.offset.y) > 1;
            ((b.current = I), ne((oe) => oe + 1));
          }
          ((T.current = D), R.current.onDrag(D));
        },
        A = x.current,
        Z = (n) => {
          n.pointerType === "mouse" || n.pointerId !== A || W(n);
        },
        O = (n) => {
          n.pointerType === "mouse" || n.pointerId !== A || y();
        };
      return (
        window.addEventListener("mousemove", W),
        window.addEventListener("mouseup", L, !0),
        window.addEventListener("pointermove", Z),
        window.addEventListener("pointerup", O, !0),
        window.addEventListener("pointercancel", O),
        window.addEventListener("contextmenu", y),
        window.addEventListener("keydown", F),
        window.addEventListener("keyup", F),
        window.addEventListener("keydown", K),
        window.addEventListener("keyup", K),
        () => {
          (window.removeEventListener("mousemove", W),
            window.removeEventListener("mouseup", L, !0),
            window.removeEventListener("pointermove", Z),
            window.removeEventListener("pointerup", O, !0),
            window.removeEventListener("pointercancel", O),
            window.removeEventListener("contextmenu", y),
            window.removeEventListener("keydown", F),
            window.removeEventListener("keyup", F),
            window.removeEventListener("keydown", K),
            window.removeEventListener("keyup", K));
          let n = T.current;
          (f
            ? (R.current.onDragEnd?.(n), a.mouseTrackerDidEnd?.())
            : queueMicrotask(() => {
                (R.current.onDragEnd?.(n), a.mouseTrackerDidEnd?.());
              }),
            (T.current = null),
            (b.current = !1));
        }
      );
    }, [u, a, i, h]);
    let re = l.default.useCallback(
      (f) => {
        f.pointerType === "mouse" || u || (f.preventDefault(), (x.current = f.pointerId), z(f));
      },
      [z, u]
    );
    return (0, N.jsxs)("div", {
      ref: k,
      draggable: !1,
      className: X(c, _, i && $),
      ...g,
      onMouseDown: z,
      onPointerDown: re,
      children: [
        p,
        u && b.current && (0, N.jsx)("div", { style: E ? { cursor: E } : void 0, className: V }),
      ],
    });
  });
function j(e, m, o) {
  let t = m.current;
  if (!t) return null;
  let { clientX: r, clientY: s } = e,
    p = { x: r, y: s },
    c = { x: r - o.x, y: s - o.y },
    E = t.getBoundingClientRect(),
    i = r - E.left,
    h = s - E.top,
    g = t.clientWidth || 1,
    d = t.clientHeight || 1;
  ((i = Math.max(0, Math.min(i, g))), (h = Math.max(0, Math.min(h, d))));
  let k = { x: i / g, y: h / d };
  return { client: p, offset: c, progress: k, shiftKey: e.shiftKey, altKey: e.altKey };
}
var v = w(q(), 1);
var te = w(C(), 1),
  ee = "resize-zone",
  xe = v.default.memo(
    ({
      side: e,
      minSize: m,
      defaultSize: o,
      maxSize: t,
      getSize: r,
      setSize: s,
      onResizeStart: p,
      onResizeEnd: c,
    }) => {
      let E = B("paneEdgeDoubleClickReset"),
        [i, h] = v.default.useState("ew-resize"),
        g = v.default.useCallback(
          (u) => {
            let M = U(t) ? t() : t,
              x = ae(u, m, M, e);
            h((a) => (a === x ? a : x));
          },
          [m, t, e]
        );
      v.default.useEffect(() => {
        requestAnimationFrame(() => {
          g(r());
        });
      }, []);
      let d = v.default.useRef(),
        k = v.default.useRef(!1),
        P = v.default.useCallback(() => {
          ((d.current = r()), (k.current = !1), p && p());
        }, [r, p]),
        R = v.default.useCallback(
          (u) => {
            if (d.current === void 0) return;
            let M = e === "left" ? -1 : 1,
              x = e === "top" ? u.offset.y : u.offset.x;
            if (x === 0 && !k.current) return;
            k.current = !0;
            let a = d.current + x * M;
            (Math.abs(a - o) < 10 && (a = o), s(a), g(r()));
          },
          [e, o, s, g, r]
        ),
        b = v.default.useCallback(() => {
          let u = d.current;
          ((d.current = void 0), c && c(k.current, u));
        }, [c]),
        T = v.default.useCallback(() => {
          (s(o), g(r()), c?.(!0));
        }, [o, s, g, r, c]);
      return (0, te.jsx)(G, {
        onDragStart: P,
        onDrag: R,
        onDragEnd: b,
        onDoubleClick: E ? T : void 0,
        cursor: i,
        className: ee,
        style: {
          cursor: i,
          position: "absolute",
          top: ie(e),
          bottom: 0,
          right: ue(e),
          left: ce(e),
          width: e === "top" ? void 0 : 6,
          height: e === "top" ? 6 : void 0,
          zIndex: 29,
          transform: "translate3d(0, 0, 0)",
          opacity: 0.5,
        },
      });
    }
  );
function ie(e) {
  return e === "top" ? -3 : 0;
}
function ce(e) {
  switch (e) {
    case "left":
      return -3;
    case "top":
      return 0;
  }
}
function ue(e) {
  switch (e) {
    case "right":
      return -3;
    case "top":
      return 0;
  }
}
function De(e) {
  return e instanceof HTMLDivElement && e.classList.contains(ee);
}
function ae(e, m, o, t) {
  if (t === "top")
    switch (e) {
      case m:
        return "s-resize";
      case o:
        return "n-resize";
      default:
        return "ns-resize";
    }
  switch (e) {
    case m:
      return t === "right" ? "e-resize" : "w-resize";
    case o:
      return t === "right" ? "w-resize" : "e-resize";
    default:
      return "ew-resize";
  }
}
export { H as a, fe as b, G as c, xe as d, De as e, ae as f };
//# sourceMappingURL=https://app.framerstatic.com/chunk-GMNUIXNN.mjs.map
