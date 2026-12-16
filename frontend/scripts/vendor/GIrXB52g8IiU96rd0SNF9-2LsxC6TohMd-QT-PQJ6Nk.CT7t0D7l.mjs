import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  F as t,
  M as n,
  T as r,
  c as i,
  f as a,
  h as o,
  j as s,
  l as c,
  m as l,
  s as u,
  u as d,
  w as f,
  x as ee,
} from "./react.t9otAuTX.mjs";
import { i as te, o as ne, t as re, w as p } from "./motion.xyzh3XuK.mjs";
import {
  Dt as m,
  E as ie,
  G as h,
  Ot as g,
  Q as ae,
  R as _,
  S as v,
  St as oe,
  T as y,
  a as b,
  b as se,
  bt as ce,
  ct as le,
  dt as ue,
  ft as de,
  gt as fe,
  ht as pe,
  i as x,
  j as S,
  k as me,
  m as C,
  mt as he,
  n as ge,
  o as w,
  pt as _e,
  r as ve,
  t as ye,
  tt as be,
  u as xe,
  ut as Se,
  v as Ce,
  wt as we,
  y as T,
  z as E,
} from "./framer.BnJ0CnNq.mjs";
import { n as Te, t as D } from "./rXHCePIVl.1CtjmQXr.mjs";
import {
  A as Ee,
  M as De,
  S as Oe,
  a as ke,
  b as Ae,
  c as je,
  d as Me,
  f as Ne,
  i as Pe,
  j as Fe,
  k as Ie,
  l as Le,
  m as Re,
  n as ze,
  o as Be,
  p as O,
  r as Ve,
  s as He,
  t as k,
  u as Ue,
  x as We,
  y as Ge,
} from "./shared-lib.BMiNnFFE.mjs";
import { n as Ke, t as qe } from "./FOfkqOZTU.Di0JcqdR.mjs";
import { i as Je, n as Ye, r as Xe, t as A } from "./zcOhzzkMT.tywceeAX.mjs";
import { i as Ze, n as Qe, r as $e, t as et } from "./lQFI7o127.A_N21wBq.mjs";
import { i as tt, n as nt, r as rt, t as it } from "./MP2CtZji5._dAVi72m.mjs";
import { i as at, n as ot, r as st, t as ct } from "./uXKckyOoX.BGJximN2.mjs";
import { n as lt, r as ut } from "./YTWXogfuw.sVpNNVvR.mjs";
function j(e, t, n) {
  return (
    t in e
      ? Object.defineProperty(e, t, { value: n, enumerable: !0, configurable: !0, writable: !0 })
      : (e[t] = n),
    e
  );
}
function dt(e) {
  return typeof e == `function` ? e() : e;
}
function ft(e, t) {
  return H[e] > H[t];
}
function pt(e) {
  let t;
  for (let n of e) {
    let e = dt(n);
    if (((t === void 0 || ft(e, t)) && (t = e), t === `user-blocking`)) break;
  }
  return t;
}
function mt(e) {
  return new DataView(e.buffer, e.byteOffset, e.byteLength);
}
function M(e, ...t) {
  if (!e) throw Error(`Assertion Error` + (t.length > 0 ? `: ` + t.join(` `) : ``));
}
function N(e) {
  throw Error(`Unexpected value: ${e}`);
}
function P(e) {
  return typeof e == `string`;
}
function F(e) {
  return Number.isFinite(e);
}
function I(e) {
  return e === null;
}
function L(e) {
  if (I(e)) return 0;
  switch (e.type) {
    case `array`:
      return 1;
    case `boolean`:
      return 2;
    case `color`:
      return 3;
    case `date`:
      return 4;
    case `enum`:
      return 5;
    case `file`:
      return 6;
    case `responsiveimage`:
      return 10;
    case `link`:
      return 7;
    case `number`:
      return 8;
    case `object`:
      return 9;
    case `richtext`:
      return 11;
    case `string`:
      return 12;
    case `vectorsetitem`:
      return 13;
    default:
      N(e);
  }
}
function ht(e) {
  let t = e.readUint16(),
    n = [];
  for (let r = 0; r < t; r++) {
    let t = z.read(e);
    n.push(t);
  }
  return { type: `array`, value: n };
}
function gt(e, t) {
  for (let n of (e.writeUint16(t.value.length), t.value)) z.write(e, n);
}
function _t(e, t, n) {
  let r = e.value.length,
    i = t.value.length;
  if (r < i) return -1;
  if (r > i) return 1;
  for (let i = 0; i < r; i++) {
    let r = e.value[i],
      a = t.value[i],
      o = z.compare(r, a, n);
    if (o !== 0) return o;
  }
  return 0;
}
function vt(e) {
  return { type: `boolean`, value: e.readUint8() !== 0 };
}
function yt(e, t) {
  e.writeUint8(+!!t.value);
}
function bt(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function xt(e) {
  return { type: `color`, value: e.readString() };
}
function St(e, t) {
  e.writeString(t.value);
}
function Ct(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function wt(e) {
  let t = e.readInt64();
  return { type: `date`, value: new Date(t).toISOString() };
}
function Tt(e, t) {
  let n = new Date(t.value).getTime();
  e.writeInt64(n);
}
function Et(e, t) {
  let n = new Date(e.value),
    r = new Date(t.value);
  return n < r ? -1 : +(n > r);
}
function Dt(e) {
  return { type: `enum`, value: e.readString() };
}
function Ot(e, t) {
  e.writeString(t.value);
}
function kt(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function At(e) {
  return { type: `file`, value: e.readString() };
}
function jt(e, t) {
  e.writeString(t.value);
}
function Mt(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function Nt(e) {
  return { type: `link`, value: e.readJson() };
}
function Pt(e, t) {
  e.writeJson(t.value);
}
function Ft(e, t) {
  let n = JSON.stringify(e.value),
    r = JSON.stringify(t.value);
  return n < r ? -1 : +(n > r);
}
function It(e) {
  return { type: `number`, value: e.readFloat64() };
}
function Lt(e, t) {
  e.writeFloat64(t.value);
}
function Rt(e, t) {
  return e.value < t.value ? -1 : +(e.value > t.value);
}
function zt(e) {
  let t = e.readUint16(),
    n = {};
  for (let r = 0; r < t; r++) {
    let t = e.readString();
    n[t] = z.read(e);
  }
  return { type: `object`, value: n };
}
function Bt(e, t) {
  let n = Object.entries(t.value);
  for (let [t, r] of (e.writeUint16(n.length), n)) (e.writeString(t), z.write(e, r));
}
function Vt(e, t, n) {
  let r = Object.keys(e.value).sort(),
    i = Object.keys(t.value).sort();
  if (r.length < i.length) return -1;
  if (r.length > i.length) return 1;
  for (let a = 0; a < r.length; a++) {
    let o = r[a],
      s = i[a];
    if (o < s) return -1;
    if (o > s) return 1;
    let c = e.value[o] ?? null,
      l = t.value[s] ?? null,
      u = z.compare(c, l, n);
    if (u !== 0) return u;
  }
  return 0;
}
function Ht(e) {
  return { type: `responsiveimage`, value: e.readJson() };
}
function Ut(e, t) {
  e.writeJson(t.value);
}
function Wt(e, t) {
  let n = JSON.stringify(e.value),
    r = JSON.stringify(t.value);
  return n < r ? -1 : +(n > r);
}
function Gt(e) {
  let t = e.readInt8();
  if (t === 0) return { type: `richtext`, value: e.readUint32() };
  if (t === 1) return { type: `richtext`, value: e.readString() };
  throw Error(`Invalid rich text pointer`);
}
function Kt(e, t) {
  if (F(t.value)) (e.writeInt8(0), e.writeUint32(t.value));
  else if (P(t.value)) (e.writeInt8(1), e.writeString(t.value));
  else throw Error(`Invalid rich text pointer`);
}
function qt(e, t) {
  let n = e.value,
    r = t.value;
  if ((F(n) && F(r)) || (P(n) && P(r))) return n < r ? -1 : +(n > r);
  throw Error(`Invalid rich text pointer`);
}
function Jt(e) {
  return { type: `string`, value: e.readString() };
}
function Yt(e, t) {
  e.writeString(t.value);
}
function Xt(e, t, n) {
  let r = e.value,
    i = t.value;
  return (
    n.type === 0 && ((r = e.value.toLowerCase()), (i = t.value.toLowerCase())),
    r < i ? -1 : +(r > i)
  );
}
function Zt(e) {
  return { type: `vectorsetitem`, value: e.readUint32() };
}
function Qt(e, t) {
  e.writeUint32(t.value);
}
function $t(e, t) {
  let n = e.value,
    r = t.value;
  return n < r ? -1 : +(n > r);
}
async function en(e) {
  let t = Math.floor(hn * (Math.random() + 1) * 2 ** (e - 1));
  await new Promise((e) => {
    setTimeout(e, t);
  });
}
async function tn(e, t) {
  let n = rn(t),
    r = [],
    i = 0;
  for (let e of n) (r.push(`${e.from}-${e.to - 1}`), (i += e.to - e.from));
  let a = new URL(e),
    o = r.join(`,`);
  a.searchParams.set(`range`, o);
  let s = await _n(a);
  if (s.status !== 200) throw Error(`Request failed: ${s.status} ${s.statusText}`);
  let c = await s.arrayBuffer(),
    l = new Uint8Array(c);
  if (l.length !== i) throw Error(`Request failed: Unexpected response length`);
  let u = new vn(),
    d = 0;
  for (let e of n) {
    let t = e.to - e.from,
      n = d + t,
      r = l.subarray(d, n);
    (u.write(e.from, r), (d = n));
  }
  return t.map((e) => u.read(e.from, e.to - e.from));
}
function nn(e, t) {
  let n = e.length + t.length,
    r = new Uint8Array(n);
  return (r.set(e, 0), r.set(t, e.length), r);
}
function rn(e) {
  M(e.length > 0, `Must have at least one range`);
  let t = [...e].sort((e, t) => e.from - t.from),
    n = [];
  for (let e of t) {
    let t = n.length - 1,
      r = n[t];
    r && e.from <= r.to ? (n[t] = { from: r.from, to: Math.max(r.to, e.to) }) : n.push(e);
  }
  return n;
}
function an(e) {
  let t = {},
    n = e.readUint16();
  for (let r = 0; r < n; r++) {
    let n = e.readString();
    t[n] = z.read(e);
  }
  return t;
}
function* on(e) {
  for (let t of e) yield* t.prioritySources;
}
var R, z, sn, B, cn, V, ln, un, dn, fn, pn, mn, H, U, W, G, K, q, J, Y, hn, gn, _n, vn, yn, bn;
function xn() {
  return (xn = e(() => {
    (h(),
      (sn = Object.create),
      (B = Object.defineProperty),
      (cn = Object.getOwnPropertyDescriptor),
      (V = Object.getOwnPropertyNames),
      (ln = Object.getPrototypeOf),
      (un = Object.prototype.hasOwnProperty),
      (dn = (e, t) =>
        function () {
          try {
            return (t || (0, e[V(e)[0]])((t = { exports: {} }).exports, t), t.exports);
          } catch (e) {
            throw ((t = 0), e);
          }
        }),
      (fn = (e, t, n, r) => {
        if ((t && typeof t == `object`) || typeof t == `function`)
          for (let i of V(t))
            un.call(e, i) ||
              i === n ||
              B(e, i, { get: () => t[i], enumerable: !(r = cn(t, i)) || r.enumerable });
        return e;
      }),
      (pn = (e, t, n) => (
        (n = e == null ? {} : sn(ln(e))),
        fn(!t && e && e.__esModule ? n : B(n, `default`, { value: e, enumerable: !0 }), e)
      )),
      (mn = pn(
        dn({
          "../../../node_modules/dataloader/index.js"(e, t) {
            var n,
              r = /* @__PURE__ */ (function () {
                function e(e, t) {
                  if (typeof e != `function`)
                    throw TypeError(
                      `DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but got: ` +
                        e +
                        `.`
                    );
                  ((this._batchLoadFn = e),
                    (this._maxBatchSize = (function (e) {
                      if (e && !1 === e.batch) return 1;
                      var t = e && e.maxBatchSize;
                      if (t === void 0) return 1 / 0;
                      if (typeof t != `number` || t < 1)
                        throw TypeError(`maxBatchSize must be a positive number: ` + t);
                      return t;
                    })(t)),
                    (this._batchScheduleFn = (function (e) {
                      var t = e && e.batchScheduleFn;
                      if (t === void 0) return i;
                      if (typeof t != `function`)
                        throw TypeError(`batchScheduleFn must be a function: ` + t);
                      return t;
                    })(t)),
                    (this._cacheKeyFn = (function (e) {
                      var t = e && e.cacheKeyFn;
                      if (t === void 0)
                        return function (e) {
                          return e;
                        };
                      if (typeof t != `function`)
                        throw TypeError(`cacheKeyFn must be a function: ` + t);
                      return t;
                    })(t)),
                    (this._cacheMap = (function (e) {
                      if (e && !1 === e.cache) return null;
                      var t = e && e.cacheMap;
                      if (t === void 0) return /* @__PURE__ */ new Map();
                      if (t !== null) {
                        var n = [`get`, `set`, `delete`, `clear`].filter(function (e) {
                          return t && typeof t[e] != `function`;
                        });
                        if (n.length !== 0)
                          throw TypeError(`Custom cacheMap missing methods: ` + n.join(`, `));
                      }
                      return t;
                    })(t)),
                    (this._batch = null),
                    (this.name = t && t.name ? t.name : null));
                }
                var t = e.prototype;
                return (
                  (t.load = function (e) {
                    if (e == null)
                      throw TypeError(
                        `The loader.load() function must be called with a value, but got: ` +
                          String(e) +
                          `.`
                      );
                    var t = (function (e) {
                        var t = e._batch;
                        if (t !== null && !t.hasDispatched && t.keys.length < e._maxBatchSize)
                          return t;
                        var n = { hasDispatched: !1, keys: [], callbacks: [] };
                        return (
                          (e._batch = n),
                          e._batchScheduleFn(function () {
                            (function (e, t) {
                              var n;
                              if (((t.hasDispatched = !0), t.keys.length === 0)) o(t);
                              else {
                                try {
                                  n = e._batchLoadFn(t.keys);
                                } catch (n) {
                                  return a(
                                    e,
                                    t,
                                    TypeError(
                                      `DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function errored synchronously: ` +
                                        String(n) +
                                        `.`
                                    )
                                  );
                                }
                                if (!n || typeof n.then != `function`)
                                  return a(
                                    e,
                                    t,
                                    TypeError(
                                      `DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise: ` +
                                        String(n) +
                                        `.`
                                    )
                                  );
                                n.then(function (e) {
                                  if (!s(e))
                                    throw TypeError(
                                      `DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise of an Array: ` +
                                        String(e) +
                                        `.`
                                    );
                                  if (e.length !== t.keys.length)
                                    throw TypeError(
                                      `DataLoader must be constructed with a function which accepts Array<key> and returns Promise<Array<value>>, but the function did not return a Promise of an Array of the same length as the Array of keys.

Keys:
` +
                                        String(t.keys) +
                                        `

Values:
` +
                                        String(e)
                                    );
                                  o(t);
                                  for (var n = 0; n < t.callbacks.length; n++) {
                                    var r = e[n];
                                    r instanceof Error
                                      ? t.callbacks[n].reject(r)
                                      : t.callbacks[n].resolve(r);
                                  }
                                }).catch(function (n) {
                                  a(e, t, n);
                                });
                              }
                            })(e, n);
                          }),
                          n
                        );
                      })(this),
                      n = this._cacheMap,
                      r = this._cacheKeyFn(e);
                    if (n) {
                      var i = n.get(r);
                      if (i) {
                        var c = (t.cacheHits ||= []);
                        return new Promise(function (e) {
                          c.push(function () {
                            e(i);
                          });
                        });
                      }
                    }
                    t.keys.push(e);
                    var l = new Promise(function (e, n) {
                      t.callbacks.push({ resolve: e, reject: n });
                    });
                    return (n && n.set(r, l), l);
                  }),
                  (t.loadMany = function (e) {
                    if (!s(e))
                      throw TypeError(
                        `The loader.loadMany() function must be called with Array<key> but got: ` +
                          e +
                          `.`
                      );
                    for (var t = [], n = 0; n < e.length; n++)
                      t.push(
                        this.load(e[n]).catch(function (e) {
                          return e;
                        })
                      );
                    return Promise.all(t);
                  }),
                  (t.clear = function (e) {
                    var t = this._cacheMap;
                    if (t) {
                      var n = this._cacheKeyFn(e);
                      t.delete(n);
                    }
                    return this;
                  }),
                  (t.clearAll = function () {
                    var e = this._cacheMap;
                    return (e && e.clear(), this);
                  }),
                  (t.prime = function (e, t) {
                    var n = this._cacheMap;
                    if (n) {
                      var r,
                        i = this._cacheKeyFn(e);
                      n.get(i) === void 0 &&
                        (t instanceof Error
                          ? (r = Promise.reject(t)).catch(function () {})
                          : (r = Promise.resolve(t)),
                        n.set(i, r));
                    }
                    return this;
                  }),
                  e
                );
              })(),
              i =
                typeof process == `object` && typeof process.nextTick == `function`
                  ? function (e) {
                      ((n ||= Promise.resolve()),
                        n.then(function () {
                          process.nextTick(e);
                        }));
                    }
                  : typeof setImmediate == `function`
                    ? function (e) {
                        setImmediate(e);
                      }
                    : function (e) {
                        setTimeout(e);
                      };
            function a(e, t, n) {
              o(t);
              for (var r = 0; r < t.keys.length; r++)
                (e.clear(t.keys[r]), t.callbacks[r].reject(n));
            }
            function o(e) {
              if (e.cacheHits) for (var t = 0; t < e.cacheHits.length; t++) e.cacheHits[t]();
            }
            function s(e) {
              return (
                typeof e == `object` &&
                !!e &&
                typeof e.length == `number` &&
                (e.length === 0 ||
                  (e.length > 0 && Object.prototype.hasOwnProperty.call(e, e.length - 1)))
              );
            }
            t.exports = r;
          },
        })(),
        1
      )),
      (H = { background: 0, "user-visible": 1, "user-blocking": 2 }),
      (U = {
        Uint8: 1,
        Uint16: 2,
        Uint32: 4,
        BigUint64: 8,
        Int8: 1,
        Int16: 2,
        Int32: 4,
        BigInt64: 8,
        Float32: 4,
        Float64: 8,
      }),
      (W =
        ((R = class e {
          getOffset() {
            return this.offset;
          }
          ensureLength(e) {
            let t = this.bytes.length;
            if (!(this.offset + e <= t)) throw Error(`Reading out of bounds`);
          }
          readUint8() {
            let e = U.Uint8;
            this.ensureLength(e);
            let t = this.view.getUint8(this.offset);
            return ((this.offset += e), t);
          }
          readUint16() {
            let e = U.Uint16;
            this.ensureLength(e);
            let t = this.view.getUint16(this.offset);
            return ((this.offset += e), t);
          }
          readUint32() {
            let e = U.Uint32;
            this.ensureLength(e);
            let t = this.view.getUint32(this.offset);
            return ((this.offset += e), t);
          }
          readUint64() {
            let e = this.readBigUint64();
            return Number(e);
          }
          readBigUint64() {
            let e = U.BigUint64;
            this.ensureLength(e);
            let t = this.view.getBigUint64(this.offset);
            return ((this.offset += e), t);
          }
          readInt8() {
            let e = U.Int8;
            this.ensureLength(e);
            let t = this.view.getInt8(this.offset);
            return ((this.offset += e), t);
          }
          readInt16() {
            let e = U.Int16;
            this.ensureLength(e);
            let t = this.view.getInt16(this.offset);
            return ((this.offset += e), t);
          }
          readInt32() {
            let e = U.Int32;
            this.ensureLength(e);
            let t = this.view.getInt32(this.offset);
            return ((this.offset += e), t);
          }
          readInt64() {
            let e = this.readBigInt64();
            return Number(e);
          }
          readBigInt64() {
            let e = U.BigInt64;
            this.ensureLength(e);
            let t = this.view.getBigInt64(this.offset);
            return ((this.offset += e), t);
          }
          readFloat32() {
            let e = U.Float32;
            this.ensureLength(e);
            let t = this.view.getFloat32(this.offset);
            return ((this.offset += e), t);
          }
          readFloat64() {
            let e = U.Float64;
            this.ensureLength(e);
            let t = this.view.getFloat64(this.offset);
            return ((this.offset += e), t);
          }
          readBytes(e) {
            let t = this.offset,
              n = t + e,
              r = this.bytes.subarray(t, n);
            return ((this.offset = n), r);
          }
          readString() {
            let t = this.readUint32(),
              n = this.readBytes(t);
            return e.textDecoder.decode(n);
          }
          readJson() {
            let e = this.readString();
            return JSON.parse(e);
          }
          constructor(e) {
            (j(this, `bytes`, void 0),
              j(this, `offset`, 0),
              j(this, `view`, void 0),
              (this.bytes = e),
              (this.view = mt(this.bytes)));
          }
        }),
        j(R, `textDecoder`, new TextDecoder()),
        R)),
      (G = (e) => 2 ** e - 1),
      (K = (e) => -(2 ** (e - 1))),
      (q = (e) => 2 ** (e - 1) - 1),
      K(8),
      K(16),
      K(32),
      -(BigInt(2) ** BigInt(63)),
      G(8),
      G(16),
      G(32),
      BigInt(2) ** BigInt(64) - BigInt(1),
      q(8),
      q(16),
      q(32),
      BigInt(2) ** BigInt(63) - BigInt(1),
      (J = class e {
        static fromString(t) {
          let [n, r, i] = t.split(`/`).map(Number);
          return (
            M(F(n), `Invalid chunkId`),
            M(F(r), `Invalid offset`),
            M(F(i), `Invalid length`),
            new e(n, r, i)
          );
        }
        toString() {
          return `${this.chunkId}/${this.offset}/${this.length}`;
        }
        static read(t) {
          let n = t.readUint16(),
            r = t.readUint32(),
            i = t.readUint32();
          return new e(n, r, i);
        }
        write(e) {
          (e.writeUint16(this.chunkId), e.writeUint32(this.offset), e.writeUint32(this.length));
        }
        compare(e) {
          return this.chunkId < e.chunkId
            ? -1
            : this.chunkId > e.chunkId
              ? 1
              : this.offset < e.offset
                ? -1
                : this.offset > e.offset
                  ? 1
                  : (M(this.length === e.length), 0);
        }
        constructor(e, t, n) {
          (j(this, `chunkId`, void 0),
            j(this, `offset`, void 0),
            j(this, `length`, void 0),
            (this.chunkId = e),
            (this.offset = t),
            (this.length = n));
        }
      }),
      ((e) => {
        ((e.read = function (e) {
          let t = e.readUint8();
          switch (t) {
            case 0:
              return null;
            case 1:
              return ht(e);
            case 2:
              return vt(e);
            case 3:
              return xt(e);
            case 4:
              return wt(e);
            case 5:
              return Dt(e);
            case 6:
              return At(e);
            case 7:
              return Nt(e);
            case 8:
              return It(e);
            case 9:
              return zt(e);
            case 10:
              return Ht(e);
            case 11:
              return Gt(e);
            case 12:
              return Jt(e);
            case 13:
              return Zt(e);
            default:
              N(t);
          }
        }),
          (e.write = function (e, t) {
            let n = L(t);
            if ((e.writeUint8(n), !I(t)))
              switch (t.type) {
                case `array`:
                  return gt(e, t);
                case `boolean`:
                  return yt(e, t);
                case `color`:
                  return St(e, t);
                case `date`:
                  return Tt(e, t);
                case `enum`:
                  return Ot(e, t);
                case `file`:
                  return jt(e, t);
                case `link`:
                  return Pt(e, t);
                case `number`:
                  return Lt(e, t);
                case `object`:
                  return Bt(e, t);
                case `responsiveimage`:
                  return Ut(e, t);
                case `richtext`:
                  return Kt(e, t);
                case `vectorsetitem`:
                  return Qt(e, t);
                case `string`:
                  return Yt(e, t);
                default:
                  N(t);
              }
          }),
          (e.compare = function (e, t, n) {
            let r = L(e),
              i = L(t);
            if (r < i) return -1;
            if (r > i) return 1;
            if (I(e) || I(t)) return 0;
            switch (e.type) {
              case `array`:
                return (M(t.type === `array`), _t(e, t, n));
              case `boolean`:
                return (M(t.type === `boolean`), bt(e, t));
              case `color`:
                return (M(t.type === `color`), Ct(e, t));
              case `date`:
                return (M(t.type === `date`), Et(e, t));
              case `enum`:
                return (M(t.type === `enum`), kt(e, t));
              case `file`:
                return (M(t.type === `file`), Mt(e, t));
              case `link`:
                return (M(t.type === `link`), Ft(e, t));
              case `number`:
                return (M(t.type === `number`), Rt(e, t));
              case `object`:
                return (M(t.type === `object`), Vt(e, t, n));
              case `responsiveimage`:
                return (M(t.type === `responsiveimage`), Wt(e, t));
              case `richtext`:
                return (M(t.type === `richtext`), qt(e, t));
              case `vectorsetitem`:
                return (M(t.type === `vectorsetitem`), $t(e, t));
              case `string`:
                return (M(t.type === `string`), Xt(e, t, n));
              default:
                N(e);
            }
          }));
      })((z ||= {})),
      (Y = 3),
      (hn = 250),
      (gn = [408, 429, 500, 502, 503, 504]),
      (_n = async (e, t) => {
        let n = 0;
        for (;;) {
          try {
            let r = await fetch(e, t);
            if (!gn.includes(r.status) || ++n > Y) return r;
          } catch (e) {
            if (t?.signal?.aborted || ++n > Y) throw e;
          }
          await en(n);
        }
      }),
      (vn = class {
        read(e, t) {
          for (let n of this.chunks) {
            if (e < n.start) break;
            if (e > n.end) continue;
            if (e + t > n.end) break;
            let r = e - n.start,
              i = r + t;
            return n.data.slice(r, i);
          }
          throw Error(`Missing data`);
        }
        write(e, t) {
          let n = e,
            r = n + t.length,
            i = 0,
            a = this.chunks.length;
          for (; i < a; i++) {
            let e = this.chunks[i];
            if ((M(e, `Missing chunk`), !(n > e.end))) {
              if (n > e.start) {
                let r = n - e.start;
                ((t = nn(e.data.subarray(0, r), t)), (n = e.start));
              }
              break;
            }
          }
          for (; a > i; a--) {
            let e = this.chunks[a - 1];
            if ((M(e, `Missing chunk`), !(r < e.start))) {
              if (r < e.end) {
                let n = r - e.start,
                  i = e.data.subarray(n);
                ((t = nn(t, i)), (r = e.end));
              }
              break;
            }
          }
          let o = { start: n, end: r, data: t },
            s = a - i;
          this.chunks.splice(i, s, o);
        }
        constructor() {
          j(this, `chunks`, []);
        }
      }),
      (yn = class {
        scanItems(e) {
          return (
            this.itemsPromise
              ? this.isScanning && e && this.scanPrioritySources.add(e)
              : ((this.isScanning = !0),
                e && this.scanPrioritySources.add(e),
                (this.itemsPromise = _n(this.url)
                  .then(async (e) => {
                    if (!e.ok) throw Error(`Request failed: ${e.status} ${e.statusText}`);
                    let t = await e.arrayBuffer(),
                      n = new W(new Uint8Array(t)),
                      r = [],
                      i = n.readUint32();
                    for (let e = 0; e < i; e++) {
                      let e = pt(this.scanPrioritySources),
                        t = e ? g({ batch: !0, priority: e }) : void 0;
                      t && (await t);
                      let i = n.getOffset(),
                        a = an(n),
                        o = n.getOffset() - i,
                        s = new J(this.id, i, o).toString(),
                        c = { pointer: s, data: a };
                      (this.itemLoader.prime(
                        { pointer: s, prioritySources: /* @__PURE__ */ new Set() },
                        c
                      ),
                        r.push(c));
                    }
                    return r;
                  })
                  .finally(() => {
                    ((this.isScanning = !1), this.scanPrioritySources.clear());
                  }))),
            this.itemsPromise
          );
        }
        resolveItem(e, t) {
          let n = this.itemPrioritySources.get(e);
          (n || ((n = /* @__PURE__ */ new Set()), this.itemPrioritySources.set(e, n)),
            t && n.add(t));
          let r = this.itemLoader.load({ pointer: e, prioritySources: n }),
            i = () => this.itemPrioritySources.delete(e);
          return (r.then(i, i), r);
        }
        constructor(e, t) {
          (j(this, `id`, void 0),
            j(this, `url`, void 0),
            j(this, `itemsPromise`, void 0),
            j(this, `isScanning`, !1),
            j(this, `scanPrioritySources`, /* @__PURE__ */ new Set()),
            j(this, `itemPrioritySources`, /* @__PURE__ */ new Map()),
            j(
              this,
              `itemLoader`,
              new mn.default(
                async (e) => {
                  let t = e.map(({ pointer: e }) => {
                      let t = J.fromString(e);
                      return { from: t.offset, to: t.offset + t.length };
                    }),
                    n = await tn(this.url, t),
                    r = [];
                  for (let t = 0; t < n.length; t++) {
                    let i = pt(on(e)),
                      a = i ? g({ batch: !0, priority: i }) : void 0;
                    a && (await a);
                    let o = n[t];
                    M(o, `Missing range bytes`);
                    let s = an(new W(o)),
                      c = e[t]?.pointer;
                    (M(c, `Missing pointer`), r.push({ pointer: c, data: s }));
                  }
                  return r;
                },
                { maxBatchSize: 250, cacheKeyFn: (e) => e.pointer }
              )
            ),
            (this.id = e),
            (this.url = t));
        }
      }),
      (bn = class {
        async scanItems(e) {
          return (await Promise.all(this.chunks.map(async (t) => t.scanItems(e)))).flat();
        }
        resolveItems(e, t) {
          return Promise.all(
            e.map((e) => {
              let n = J.fromString(e),
                r = this.chunks[n.chunkId];
              return (M(r, `Missing chunk`), r.resolveItem(e, t));
            })
          );
        }
        compareItems(e, t) {
          let n = J.fromString(e.pointer),
            r = J.fromString(t.pointer);
          return n.compare(r);
        }
        compareValues(e, t, n) {
          return z.compare(e, t, n);
        }
        constructor(e) {
          (j(this, `options`, void 0),
            j(this, `id`, void 0),
            j(this, `schema`, void 0),
            j(this, `indexes`, void 0),
            j(this, `resolveRichText`, void 0),
            j(this, `resolveVectorSetItem`, void 0),
            j(this, `chunks`, void 0),
            (this.options = e),
            (this.chunks = this.options.chunks.map((e, t) => new yn(t, e))),
            (this.schema = e.schema),
            (this.indexes = e.indexes),
            (this.resolveRichText = e.resolveRichText),
            (this.resolveVectorSetItem = e.resolveVectorSetItem),
            (this.id = e.id));
        }
      }));
  }))();
}
function Sn(e) {
  return typeof e == `object` && !!e && !(/*#__PURE__*/ o(e)) && Dn in e;
}
function Cn(e, ...t) {
  if (!e) throw Error(`Assertion Error` + (t.length > 0 ? `: ` + t.join(` `) : ``));
}
function wn(e, t, n) {
  for (let [r, i] of Object.entries(t)) {
    let t = e[r];
    typeof i == `number` ? (e[r] = n(i, t)) : Tn(t, i, n);
  }
}
function Tn(e, t, n) {
  if (typeof t != `number`) {
    if (Array.isArray(t)) {
      if (!Array.isArray(e)) return;
      let [r] = t;
      for (let t = 0; t < e.length; t++) {
        let i = e[t];
        typeof r == `number` ? (e[t] = n(r, i)) : Tn(i, r, n);
      }
      return;
    }
    typeof e != `object` || !e || Array.isArray(e) || wn(e, t, n);
  }
}
function En(e) {
  let n = /* @__PURE__ */ new Map();
  return (r) => {
    let i = n.get(r);
    if (i) return i;
    let o = (function n(r) {
      switch (r[0]) {
        case 1: {
          let [, ...e] = r,
            i = e.map(n);
          return /*#__PURE__*/ a(t, void 0, ...i);
        }
        case 2: {
          let [, e, ...t] = r,
            i = t.map(n);
          return /*#__PURE__*/ a(C, e, ...i);
        }
        case 3: {
          let [, t, i, a] = r;
          wn(i, a, (t, r) => {
            if (t === 1) return r && n(r);
            if (typeof r != `string`) return r;
            let i = e[r];
            return i ? (Sn(i) && i.preload(), i) : r;
          });
          let o = e[t];
          return (
            Cn(o, `Module not found`),
            Sn(o) && o.preload(),
            /*#__PURE__*/ u(ve, {
              componentIdentifier: t,
              children: (e) => /*#__PURE__*/ u(ye, { component: o, props: { ...e, ...i } }),
            })
          );
        }
        case 4: {
          let [, e, t, ...i] = r,
            o = i.map(n);
          return a(e === `a` ? p.a : e, t, ...o);
        }
        case 5: {
          let [, e] = r;
          return e;
        }
      }
    })(JSON.parse(r));
    return (n.set(r, o), o);
  };
}
var X, Z, Dn, On, kn;
function An() {
  return (An = e(() => {
    (i(),
      h(),
      r(),
      (Dn = `preload`),
      (On =
        (((X = On || {})[(X.Fragment = 1)] = `Fragment`),
        (X[(X.Link = 2)] = `Link`),
        (X[(X.Module = 3)] = `Module`),
        (X[(X.Tag = 4)] = `Tag`),
        (X[(X.Text = 5)] = `Text`),
        X)),
      (kn =
        (((Z = kn || {})[(Z.RichText = 1)] = `RichText`),
        (Z[(Z.VectorSetItem = 2)] = `VectorSetItem`),
        Z)));
  }))();
}
var jn, Mn, Nn, Pn, Fn;
function In() {
  return (In = e(() => {
    (h(),
      xn(),
      An(),
      (jn = {
        abZuJY6Se: { isNullable: !0, type: w.String },
        Ah6cYQxr_: { isNullable: !0, type: w.String },
        AKEbaJVp4: { isNullable: !0, type: w.String },
        AZi1R2s0E: { isNullable: !0, type: w.String },
        b1MBMR6e7: { isNullable: !0, type: w.String },
        createdAt: { isNullable: !0, type: w.Date },
        GdZOmhLwH: { isNullable: !0, type: w.String },
        id: { isNullable: !1, type: w.String },
        iN_IoYv0u: { isNullable: !0, type: w.String },
        Ju_pqSZsH: { isNullable: !0, type: w.String },
        nextItemId: { isNullable: !0, type: w.String },
        previousItemId: { isNullable: !0, type: w.String },
        updatedAt: { isNullable: !0, type: w.Date },
        XTg1VOGFu: { isNullable: !0, type: w.String },
      }),
      (Mn = []),
      (Nn = (e) => {
        let t = Mn[e];
        if (t) return t().then((e) => e.default);
      }),
      (Pn = En({})),
      new se(),
      (Fn = {
        collectionByLocaleId: {
          default: new bn({
            chunks: [
              new URL(
                `./MKcIiLDZD-chunk-default-0.framercms`,
                `https://framerusercontent.com/modules/8Jyp7mMZzD83CV9DQi6H/HiF5rchXjHYhC9bz9gUK/MKcIiLDZD.js`
              ).href.replace(`/modules/`, `/cms/`),
            ],
            id: `a97fe480-9b09-4f5f-8ab3-fa8fe674ba9adefault`,
            indexes: [],
            resolveRichText: Pn,
            resolveVectorSetItem: Nn,
            schema: jn,
          }),
        },
        displayName: `Changelog`,
        id: `a97fe480-9b09-4f5f-8ab3-fa8fe674ba9a`,
      }),
      ie(Fn, {
        iN_IoYv0u: { defaultValue: ``, title: `Title`, type: w.String },
        Ju_pqSZsH: { preventLocalization: !1, title: `Slug`, type: w.String },
        b1MBMR6e7: { defaultValue: ``, title: `Version`, type: w.String },
        abZuJY6Se: { defaultValue: ``, title: `Released`, type: w.String },
        AZi1R2s0E: { defaultValue: ``, title: `Label`, type: w.String },
        XTg1VOGFu: { defaultValue: ``, title: `Summary`, type: w.String },
        AKEbaJVp4: { defaultValue: ``, title: `Point 1`, type: w.String },
        GdZOmhLwH: { defaultValue: ``, title: `Point 2`, type: w.String },
        Ah6cYQxr_: { defaultValue: ``, title: `Point 3`, type: w.String },
        createdAt: { title: `Created`, type: w.Date },
        updatedAt: { title: `Updated`, type: w.Date },
        previousItemId: {
          dataIdentifier: `local-module:collection/MKcIiLDZD:default`,
          title: `Previous`,
          type: w.CollectionReference,
        },
        nextItemId: {
          dataIdentifier: `local-module:collection/MKcIiLDZD:default`,
          title: `Next`,
          type: w.CollectionReference,
        },
      }));
  }))();
}
var Ln,
  Rn,
  zn,
  Bn,
  Vn,
  Hn,
  Un,
  Wn,
  Gn,
  Kn,
  qn,
  Jn,
  Yn,
  Xn,
  Zn,
  Qn,
  $n,
  Q,
  er,
  tr,
  nr,
  rr,
  ir,
  ar,
  or,
  sr,
  cr,
  lr,
  ur,
  dr,
  fr,
  pr,
  mr,
  hr,
  $,
  gr;
function _r() {
  return (_r = e(() => {
    (i(),
      h(),
      re(),
      r(),
      Te(),
      Ke(),
      Je(),
      Re(),
      ze(),
      Ye(),
      Ne(),
      In(),
      Ue(),
      Be(),
      Ze(),
      tt(),
      De(),
      Oe(),
      at(),
      lt(),
      (Ln = _(O)),
      (Rn = m(O)),
      (zn = _(Me)),
      (Bn = _(qe)),
      (Vn = we(b)),
      (Hn = we(v)),
      (Un = _(A)),
      (Wn = _(Xe)),
      (Gn = _(D)),
      (Kn = oe(p.div)),
      (qn = _(k)),
      (Jn = {
        dCF19oO0a: `(min-width: 1200px)`,
        niQT_Txy_: `(max-width: 809.98px)`,
        wgBNqNoUm: `(min-width: 810px) and (max-width: 1199.98px)`,
      }),
      (Yn = () => typeof document < `u`),
      (Xn = []),
      (Zn = `framer-NV6JK`),
      (Qn = {
        dCF19oO0a: `framer-v-18tuwiq`,
        niQT_Txy_: `framer-v-1f1umwl`,
        wgBNqNoUm: `framer-v-l8974x`,
      }),
      ($n = (e, t, n) => (e && t ? `position` : n)),
      (Q = (...e) => {
        for (let t of e) if (t && typeof t == `string`) return t;
      }),
      (er = {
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
      (tr = {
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
      (nr = {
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
      (rr = {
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
      (ir = {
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
      (ar = {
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
      (or = { delay: 0, duration: 0.7, ease: [0.22, 1, 0.36, 1], type: `tween` }),
      (sr = {
        opacity: 0,
        rotate: 0,
        rotateX: 0,
        rotateY: 0,
        scale: 1,
        skewX: 0,
        skewY: 0,
        transition: or,
        x: 0,
        y: 24,
      }),
      (cr = {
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
      (lr = () => ({
        from: { alias: `idfIKrnQH`, data: Fn, type: `Collection` },
        limit: { type: `LiteralValue`, value: 5001 },
        select: [
          { collection: `idfIKrnQH`, name: `b1MBMR6e7`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `abZuJY6Se`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `AZi1R2s0E`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `iN_IoYv0u`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `XTg1VOGFu`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `AKEbaJVp4`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `GdZOmhLwH`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `Ah6cYQxr_`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `Ju_pqSZsH`, type: `Identifier` },
          { collection: `idfIKrnQH`, name: `id`, type: `Identifier` },
        ],
      })),
      (ur = ({ query: e, pageSize: t, children: n }) => n(pe(e))),
      (dr = { Desktop: `dCF19oO0a`, Phone: `niQT_Txy_`, Tablet: `wgBNqNoUm` }),
      (fr = ({ value: e }) =>
        de()
          ? null
          : /*#__PURE__*/ u(`style`, {
              dangerouslySetInnerHTML: { __html: e },
              "data-framer-html-style": ``,
            })),
      (pr = ({ height: e, id: t, width: n, ...r }) => ({
        ...r,
        variant: dr[r.variant] ?? r.variant ?? `dCF19oO0a`,
      })),
      (mr = /*#__PURE__*/ l(function (e, r) {
        let i = ee(null),
          a = r ?? i;
        f();
        let { activeLocale: o, contentLocale: l, setLocale: re } = _e(),
          m = le(),
          { style: ie, className: h, layoutId: g, variant: ae, ..._ } = pr(e),
          oe = n(() => ut({}, l), [l]);
        he(oe);
        let [y, se] = ue(ae, Jn, !1),
          ce = me(Zn, ct, Ve, Ge, He, Ie, it, et),
          de = s(xe)?.isLayoutTemplate,
          pe = !!s(ne)?.transition?.layout,
          S = $n(de, pe),
          C = ee(null),
          w = ee(null),
          ve = fe(`lJRrNwXww`),
          ye = fe(`xy8vhk_9h`),
          be = () => !Yn() || y !== `niQT_Txy_`;
        return (
          Se({}),
          /*#__PURE__*/ u(xe.Provider, {
            value: {
              activeVariantId: y,
              humanReadableVariantMap: dr,
              primaryVariantId: `dCF19oO0a`,
              variantClassNames: Qn,
            },
            children: /*#__PURE__*/ d(te, {
              id: g ?? `YTWXogfuw`,
              children: [
                /*#__PURE__*/ u(fr, { value: `html body { background: var(--token-d0iWZF0pB); }` }),
                /*#__PURE__*/ d(p.div, {
                  ..._,
                  className: me(ce, `framer-18tuwiq`, h),
                  ref: a,
                  style: { ...ie },
                  children: [
                    /*#__PURE__*/ u(x, {
                      height: 76,
                      width: m?.width || `100vw`,
                      y: 0,
                      children: /*#__PURE__*/ u(b, {
                        className: `framer-1msc8gh-container`,
                        "data-framer-name": `Navigation`,
                        layout: S,
                        layoutScroll: !0,
                        name: `Navigation`,
                        nodeId: `cnU_61qoi`,
                        rendersWithMotion: !0,
                        scopeId: `YTWXogfuw`,
                        children: /*#__PURE__*/ u(T, {
                          breakpoint: y,
                          overrides: {
                            niQT_Txy_: {
                              __framer__targets: [
                                { ref: C, target: `NvVvBCMfi` },
                                { ref: w, target: `ZGJgHSuOC` },
                              ],
                              variant: Q(`NvVvBCMfi`),
                            },
                          },
                          children: /*#__PURE__*/ u(Rn, {
                            __framer__animateOnce: !1,
                            __framer__targets: [
                              { ref: C, target: `UREGjD2Lb` },
                              { ref: w, target: `AwJadrElE` },
                            ],
                            __framer__threshold: 0.25,
                            __framer__variantAppearEffectEnabled: !0,
                            height: `100%`,
                            id: `cnU_61qoi`,
                            layoutId: `cnU_61qoi`,
                            name: `Navigation`,
                            style: { width: `100%` },
                            variant: Q(`UREGjD2Lb`),
                            width: `100%`,
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(p.section, {
                      className: `framer-3epao`,
                      "data-framer-name": `Page hero`,
                      id: ve,
                      layout: S,
                      ref: C,
                      children: [
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-56vx8j`,
                          "data-framer-name": `Horizon glow`,
                        }),
                        /*#__PURE__*/ u(x, {
                          children: /*#__PURE__*/ u(b, {
                            className: `framer-zgh90x-container`,
                            "data-framer-name": `Sound field`,
                            isAuthoredByUser: !0,
                            name: `Sound field`,
                            nodeId: `PAIvpXDyQ`,
                            scopeId: `YTWXogfuw`,
                            children: /*#__PURE__*/ u(Me, {
                              clear: 0.62,
                              color: `rgb(127, 178, 255)`,
                              flip: !1,
                              height: `100%`,
                              highlight: `rgb(255, 255, 255)`,
                              horizon: !0,
                              id: `PAIvpXDyQ`,
                              interactive: !0,
                              layoutId: `PAIvpXDyQ`,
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
                          className: `framer-19vcbb`,
                          "data-framer-name": `Horizon line`,
                        }),
                        /*#__PURE__*/ d(`div`, {
                          className: `framer-1m5sl6k`,
                          "data-framer-name": `Copy`,
                          children: [
                            /*#__PURE__*/ u(T, {
                              breakpoint: y,
                              overrides: {
                                niQT_Txy_: { y: (m?.y || 0) + 128 },
                                wgBNqNoUm: { y: (m?.y || 0) + 168 },
                              },
                              children: /*#__PURE__*/ u(x, {
                                height: 200,
                                y: (m?.y || 0) + 184,
                                children: /*#__PURE__*/ u(Vn, {
                                  animate: er,
                                  className: `framer-9al22-container`,
                                  "data-framer-appear-id": `9al22`,
                                  initial: tr,
                                  nodeId: `SNsgnY8Ey`,
                                  optimized: !0,
                                  rendersWithMotion: !0,
                                  scopeId: `YTWXogfuw`,
                                  children: /*#__PURE__*/ u(qe, {
                                    height: `100%`,
                                    id: `SNsgnY8Ey`,
                                    LA7ZHmKZZ: `Changelog`,
                                    layoutId: `SNsgnY8Ey`,
                                    variant: Q(`eLmozlqSx`),
                                    width: `100%`,
                                  }),
                                }),
                              }),
                            }),
                            /*#__PURE__*/ u(v, {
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
                                    children: `Voicely product updates.`,
                                  }),
                                }),
                              }),
                              className: `framer-1w93e42`,
                              effect: nr,
                              fonts: [`Inter`],
                              verticalAlignment: `top`,
                              withExternalLayout: !0,
                            }),
                            /*#__PURE__*/ u(Hn, {
                              __fromCanvasComponent: !0,
                              animate: rr,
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
                                    children: `Placeholder release history: sample releases below are not actual Voicely product announcements.`,
                                  }),
                                }),
                              }),
                              className: `framer-1jdd8gz`,
                              "data-framer-appear-id": `1jdd8gz`,
                              fonts: [`Inter`],
                              initial: ir,
                              optimized: !0,
                              verticalAlignment: `top`,
                              withExternalLayout: !0,
                            }),
                          ],
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(T, {
                      breakpoint: y,
                      overrides: {
                        niQT_Txy_: { y: (m?.y || 0) + 683.2 },
                        wgBNqNoUm: { y: (m?.y || 0) + 747.2 },
                      },
                      children: /*#__PURE__*/ u(x, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 779.2,
                        children: /*#__PURE__*/ u(b, {
                          className: `framer-1ahu8b7-container`,
                          "data-framer-name": `Section Rule`,
                          layout: S,
                          name: `Section Rule`,
                          nodeId: `nCDbYbIcK`,
                          scopeId: `YTWXogfuw`,
                          children: /*#__PURE__*/ u(T, {
                            breakpoint: y,
                            overrides: { niQT_Txy_: { variant: Q(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(A, {
                              height: `100%`,
                              id: `nCDbYbIcK`,
                              layoutId: `nCDbYbIcK`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: Q(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ d(p.section, {
                      className: `framer-dm55jg`,
                      "data-framer-name": `Releases`,
                      id: ye,
                      layout: S,
                      ref: w,
                      children: [
                        /*#__PURE__*/ u(T, {
                          breakpoint: y,
                          overrides: {
                            niQT_Txy_: { height: 4715.4, y: (m?.y || 0) + 684.2 },
                            wgBNqNoUm: { height: 4575.4, y: (m?.y || 0) + 748.2 },
                          },
                          children: /*#__PURE__*/ u(x, {
                            height: 3288,
                            width: m?.width || `100vw`,
                            y: (m?.y || 0) + 780.2,
                            children: /*#__PURE__*/ u(b, {
                              className: `framer-7w4o49-container`,
                              "data-framer-name": `Grid Lines`,
                              name: `Grid Lines`,
                              nodeId: `XOwNhpR4m`,
                              scopeId: `YTWXogfuw`,
                              children: /*#__PURE__*/ u(T, {
                                breakpoint: y,
                                overrides: { niQT_Txy_: { variant: Q(`Q3UuK2eed`) } },
                                children: /*#__PURE__*/ u(Xe, {
                                  height: `100%`,
                                  id: `XOwNhpR4m`,
                                  layoutId: `XOwNhpR4m`,
                                  name: `Grid Lines`,
                                  style: { height: `100%`, width: `100%` },
                                  variant: Q(`H6eRvvzRG`),
                                  width: `100%`,
                                }),
                              }),
                            }),
                          }),
                        }),
                        /*#__PURE__*/ u(`div`, {
                          className: `framer-1wuff7s`,
                          "data-framer-name": `Container`,
                          children: /*#__PURE__*/ u(`div`, {
                            className: `framer-17zmdam`,
                            "data-framer-name": `Release list`,
                            children: /*#__PURE__*/ u(ge, {
                              children: /*#__PURE__*/ u(ur, {
                                query: lr(),
                                children: (e, n, r) => (
                                  e?.length,
                                  /*#__PURE__*/ u(c, {
                                    children: e?.map(
                                      (
                                        {
                                          abZuJY6Se: e,
                                          Ah6cYQxr_: n,
                                          AKEbaJVp4: r,
                                          AZi1R2s0E: i,
                                          b1MBMR6e7: a,
                                          GdZOmhLwH: o,
                                          id: s,
                                          iN_IoYv0u: c,
                                          Ju_pqSZsH: l,
                                          XTg1VOGFu: f,
                                        },
                                        ee
                                      ) => (
                                        (a ??= ``),
                                        (e ??= ``),
                                        (i ??= ``),
                                        (c ??= ``),
                                        (f ??= ``),
                                        (r ??= ``),
                                        (o ??= ``),
                                        (n ??= ``),
                                        (l ??= ``),
                                        /*#__PURE__*/ u(
                                          te,
                                          {
                                            id: `idfIKrnQH-${s}`,
                                            children: /*#__PURE__*/ u(Ce.Provider, {
                                              value: { Ju_pqSZsH: l },
                                              children: /*#__PURE__*/ d(Kn, {
                                                __framer__animate: { transition: or },
                                                __framer__animateOnce: !0,
                                                __framer__enter: ar,
                                                __framer__exit: sr,
                                                __framer__styleAppearEffectEnabled: !0,
                                                __framer__threshold: 0.1,
                                                __perspectiveFX: !1,
                                                __targetOpacity: 1,
                                                className: `framer-tz0mom`,
                                                "data-framer-name": `Release`,
                                                children: [
                                                  /*#__PURE__*/ d(`div`, {
                                                    className: `framer-15xmz32`,
                                                    "data-framer-name": `Meta`,
                                                    children: [
                                                      /*#__PURE__*/ u(v, {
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
                                                              children: `Version`,
                                                            }),
                                                          }),
                                                        }),
                                                        className: `framer-b5fgmf`,
                                                        "data-framer-name": `Version`,
                                                        fonts: [`Inter`],
                                                        text: a,
                                                        verticalAlignment: `top`,
                                                        withExternalLayout: !0,
                                                      }),
                                                      /*#__PURE__*/ u(v, {
                                                        __fromCanvasComponent: !0,
                                                        children: /*#__PURE__*/ u(t, {
                                                          children: /*#__PURE__*/ u(`p`, {
                                                            className: `framer-styles-preset-7xwwjp`,
                                                            "data-styles-preset": `GoTgU2iWq`,
                                                            dir: `auto`,
                                                            style: {
                                                              "--framer-text-color": `var(--token-FzNTazN8z)`,
                                                            },
                                                            children: /*#__PURE__*/ u(`span`, {
                                                              style: {
                                                                "--framer-text-color": `var(--token-FzNTazN8z)`,
                                                              },
                                                              children: `Released`,
                                                            }),
                                                          }),
                                                        }),
                                                        className: `framer-u0p4yj`,
                                                        "data-framer-name": `Released`,
                                                        fonts: [`Inter`],
                                                        text: e,
                                                        verticalAlignment: `top`,
                                                        withExternalLayout: !0,
                                                      }),
                                                    ],
                                                  }),
                                                  be() &&
                                                    /*#__PURE__*/ d(`div`, {
                                                      className: `framer-1672920 hidden-1f1umwl`,
                                                      "data-framer-name": `Rail`,
                                                      children: [
                                                        /*#__PURE__*/ u(`div`, {
                                                          className: `framer-fxjeqd`,
                                                          "data-framer-name": `Line`,
                                                        }),
                                                        /*#__PURE__*/ u(`div`, {
                                                          className: `framer-j31mql`,
                                                          "data-border": !0,
                                                          "data-framer-name": `Dot`,
                                                        }),
                                                        /*#__PURE__*/ u(`div`, {
                                                          className: `framer-1cakdx2`,
                                                          "data-framer-name": `Line`,
                                                        }),
                                                      ],
                                                    }),
                                                  /*#__PURE__*/ u(`div`, {
                                                    className: `framer-6kzawf`,
                                                    "data-framer-name": `Card wrap`,
                                                    children: /*#__PURE__*/ u(T, {
                                                      breakpoint: y,
                                                      overrides: {
                                                        niQT_Txy_: { whileHover: void 0 },
                                                        wgBNqNoUm: { whileHover: void 0 },
                                                      },
                                                      children: /*#__PURE__*/ d(p.div, {
                                                        className: `framer-qmj5wb`,
                                                        "data-border": !0,
                                                        "data-framer-name": `Release card`,
                                                        whileHover: cr,
                                                        children: [
                                                          /*#__PURE__*/ d(`div`, {
                                                            className: `framer-1ydn8e`,
                                                            "data-framer-name": `Head`,
                                                            children: [
                                                              /*#__PURE__*/ d(`div`, {
                                                                className: `framer-1jjzc21`,
                                                                "data-border": !0,
                                                                "data-framer-name": `Label`,
                                                                children: [
                                                                  /*#__PURE__*/ u(`div`, {
                                                                    className: `framer-1a895le`,
                                                                    "data-framer-name": `Dot`,
                                                                  }),
                                                                  /*#__PURE__*/ u(v, {
                                                                    __fromCanvasComponent: !0,
                                                                    children: /*#__PURE__*/ u(t, {
                                                                      children: /*#__PURE__*/ u(
                                                                        `p`,
                                                                        {
                                                                          className: `framer-styles-preset-1ctymst`,
                                                                          "data-styles-preset": `p2LM6GuTP`,
                                                                          dir: `auto`,
                                                                          style: {
                                                                            "--framer-text-color": `var(--token-WXB4Z2Pz0)`,
                                                                          },
                                                                          children: /*#__PURE__*/ u(
                                                                            `span`,
                                                                            {
                                                                              style: {
                                                                                "--framer-text-color": `var(--token-WXB4Z2Pz0)`,
                                                                              },
                                                                              children: `Label`,
                                                                            }
                                                                          ),
                                                                        }
                                                                      ),
                                                                    }),
                                                                    className: `framer-fyo3dq`,
                                                                    fonts: [`Inter`],
                                                                    text: i,
                                                                    verticalAlignment: `top`,
                                                                    withExternalLayout: !0,
                                                                  }),
                                                                ],
                                                              }),
                                                              /*#__PURE__*/ u(v, {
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
                                                                        children: `Title`,
                                                                      }
                                                                    ),
                                                                  }),
                                                                }),
                                                                className: `framer-q7bwgq`,
                                                                "data-framer-name": `Title`,
                                                                fonts: [`Inter`],
                                                                text: c,
                                                                verticalAlignment: `top`,
                                                                withExternalLayout: !0,
                                                              }),
                                                              /*#__PURE__*/ u(v, {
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
                                                                        children: `Summary`,
                                                                      }
                                                                    ),
                                                                  }),
                                                                }),
                                                                className: `framer-1vz0vk7`,
                                                                "data-framer-name": `Summary`,
                                                                fonts: [`Inter`],
                                                                text: f,
                                                                verticalAlignment: `top`,
                                                                withExternalLayout: !0,
                                                              }),
                                                            ],
                                                          }),
                                                          /*#__PURE__*/ d(`div`, {
                                                            className: `framer-1792wst`,
                                                            "data-framer-name": `Points`,
                                                            children: [
                                                              /*#__PURE__*/ d(`div`, {
                                                                className: `framer-1eqa012`,
                                                                "data-framer-name": `Point`,
                                                                children: [
                                                                  /*#__PURE__*/ u(`div`, {
                                                                    className: `framer-aefysv`,
                                                                    "data-border": !0,
                                                                    "data-framer-name": `Check`,
                                                                    children: /*#__PURE__*/ u(D, {
                                                                      animated: !1,
                                                                      className: `framer-nghijh`,
                                                                      ezTt3ayMo: !0,
                                                                      layoutId: `J6iD1lImg`,
                                                                      lschgej4H: !0,
                                                                      qxTvv_EBh: !0,
                                                                    }),
                                                                  }),
                                                                  /*#__PURE__*/ u(v, {
                                                                    __fromCanvasComponent: !0,
                                                                    children: /*#__PURE__*/ u(t, {
                                                                      children: /*#__PURE__*/ u(
                                                                        `p`,
                                                                        {
                                                                          className: `framer-styles-preset-1nmgspq`,
                                                                          "data-styles-preset": `lQFI7o127`,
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
                                                                              children: `Works on any meeting app, in person and by phone`,
                                                                            }
                                                                          ),
                                                                        }
                                                                      ),
                                                                    }),
                                                                    className: `framer-15jygat`,
                                                                    fonts: [`Inter`],
                                                                    text: r,
                                                                    verticalAlignment: `top`,
                                                                    withExternalLayout: !0,
                                                                  }),
                                                                ],
                                                              }),
                                                              /*#__PURE__*/ d(`div`, {
                                                                className: `framer-n5ta6r`,
                                                                "data-framer-name": `Point`,
                                                                children: [
                                                                  /*#__PURE__*/ u(`div`, {
                                                                    className: `framer-1dw63y8`,
                                                                    "data-border": !0,
                                                                    "data-framer-name": `Check`,
                                                                    children: /*#__PURE__*/ u(D, {
                                                                      animated: !1,
                                                                      className: `framer-l2jun3`,
                                                                      ezTt3ayMo: !0,
                                                                      layoutId: `OopXWmNXA`,
                                                                      lschgej4H: !0,
                                                                      qxTvv_EBh: !0,
                                                                    }),
                                                                  }),
                                                                  /*#__PURE__*/ u(v, {
                                                                    __fromCanvasComponent: !0,
                                                                    children: /*#__PURE__*/ u(t, {
                                                                      children: /*#__PURE__*/ u(
                                                                        `p`,
                                                                        {
                                                                          className: `framer-styles-preset-1nmgspq`,
                                                                          "data-styles-preset": `lQFI7o127`,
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
                                                                              children: `Works on any meeting app, in person and by phone`,
                                                                            }
                                                                          ),
                                                                        }
                                                                      ),
                                                                    }),
                                                                    className: `framer-o5uov4`,
                                                                    fonts: [`Inter`],
                                                                    text: o,
                                                                    verticalAlignment: `top`,
                                                                    withExternalLayout: !0,
                                                                  }),
                                                                ],
                                                              }),
                                                              /*#__PURE__*/ d(`div`, {
                                                                className: `framer-zbn45o`,
                                                                "data-framer-name": `Point`,
                                                                children: [
                                                                  /*#__PURE__*/ u(`div`, {
                                                                    className: `framer-ahcg5c`,
                                                                    "data-border": !0,
                                                                    "data-framer-name": `Check`,
                                                                    children: /*#__PURE__*/ u(D, {
                                                                      animated: !1,
                                                                      className: `framer-924ixs`,
                                                                      ezTt3ayMo: !0,
                                                                      layoutId: `Dsmq5YTgm`,
                                                                      lschgej4H: !0,
                                                                      qxTvv_EBh: !0,
                                                                    }),
                                                                  }),
                                                                  /*#__PURE__*/ u(v, {
                                                                    __fromCanvasComponent: !0,
                                                                    children: /*#__PURE__*/ u(t, {
                                                                      children: /*#__PURE__*/ u(
                                                                        `p`,
                                                                        {
                                                                          className: `framer-styles-preset-1nmgspq`,
                                                                          "data-styles-preset": `lQFI7o127`,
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
                                                                              children: `Works on any meeting app, in person and by phone`,
                                                                            }
                                                                          ),
                                                                        }
                                                                      ),
                                                                    }),
                                                                    className: `framer-st0wag`,
                                                                    fonts: [`Inter`],
                                                                    text: n,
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
                                                  }),
                                                ],
                                              }),
                                            }),
                                          },
                                          s
                                        )
                                      )
                                    ),
                                  })
                                ),
                              }),
                            }),
                          }),
                        }),
                      ],
                    }),
                    /*#__PURE__*/ u(T, {
                      breakpoint: y,
                      overrides: {
                        niQT_Txy_: { y: (m?.y || 0) + 5399.6 },
                        wgBNqNoUm: { y: (m?.y || 0) + 5323.6 },
                      },
                      children: /*#__PURE__*/ u(x, {
                        height: 1,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 4068.2,
                        children: /*#__PURE__*/ u(b, {
                          className: `framer-1fzsi8w-container`,
                          "data-framer-name": `Section Rule`,
                          layout: S,
                          name: `Section Rule`,
                          nodeId: `bYYyQjoNp`,
                          scopeId: `YTWXogfuw`,
                          children: /*#__PURE__*/ u(T, {
                            breakpoint: y,
                            overrides: { niQT_Txy_: { variant: Q(`BoW8JeWpL`) } },
                            children: /*#__PURE__*/ u(A, {
                              height: `100%`,
                              id: `bYYyQjoNp`,
                              layoutId: `bYYyQjoNp`,
                              name: `Section Rule`,
                              style: { height: `100%`, width: `100%` },
                              variant: Q(`WUEcJ77dY`),
                              width: `100%`,
                            }),
                          }),
                        }),
                      }),
                    }),
                    /*#__PURE__*/ u(p.div, {
                      className: `framer-wl1n7b`,
                      "data-framer-name": `Spacer`,
                      layout: S,
                    }),
                    /*#__PURE__*/ u(T, {
                      breakpoint: y,
                      overrides: {
                        niQT_Txy_: { y: (m?.y || 0) + 5401.6 },
                        wgBNqNoUm: { y: (m?.y || 0) + 5325.6 },
                      },
                      children: /*#__PURE__*/ u(x, {
                        height: 885,
                        width: m?.width || `100vw`,
                        y: (m?.y || 0) + 4070.2,
                        children: /*#__PURE__*/ u(b, {
                          className: `framer-14w5hu1-container`,
                          "data-framer-name": `Footer`,
                          layout: S,
                          name: `Footer`,
                          nodeId: `oyEi8SM9F`,
                          scopeId: `YTWXogfuw`,
                          children: /*#__PURE__*/ u(T, {
                            breakpoint: y,
                            overrides: {
                              niQT_Txy_: { variant: Q(`N41cuXf4a`) },
                              wgBNqNoUm: { variant: Q(`FuUpKsaTg`) },
                            },
                            children: /*#__PURE__*/ u(k, {
                              height: `100%`,
                              id: `oyEi8SM9F`,
                              layoutId: `oyEi8SM9F`,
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
      (hr = [
        `.framer-NV6JK.framer-tkatle, .framer-NV6JK .framer-tkatle { display: block; }`,
        `.framer-NV6JK.framer-18tuwiq { align-content: center; align-items: center; background-color: var(--token-d0iWZF0pB); display: flex; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 0px; position: relative; width: 1200px; }`,
        `.framer-NV6JK .framer-1msc8gh-container { flex: none; height: auto; left: 0px; position: fixed; right: 0px; top: 0px; z-index: 10; }`,
        `.framer-NV6JK .framer-3epao { align-content: center; align-items: center; background: linear-gradient(180deg, var(--token-T4SylIM_f) 0%, var(--token-bMNjTGteQ) 42%, var(--token-WXB4Z2Pz0) 78%, var(--token-ecaCuAEQX) 94%, var(--token-gX1Ha49sf) 100%); display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; overflow: var(--overflow-clip-fallback, clip); padding: 184px 32px 136px 32px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-56vx8j { background: radial-gradient(55.00000000000001% 100% at 50% 100%, rgba(216, 244, 255, 0.85) 0%, rgba(125, 184, 255, 0.4) 38%, rgba(125, 184, 255, 0) 100%); bottom: 0px; flex: none; height: 280px; left: 0px; position: absolute; right: 0px; }`,
        `.framer-NV6JK .framer-zgh90x-container { flex: none; height: 100%; left: 0px; position: absolute; top: 0px; width: 100%; }`,
        `.framer-NV6JK .framer-19vcbb { background: linear-gradient(90deg, rgba(255, 255, 255, 0) 0%, rgb(255, 255, 255) 28.000000000000004%, rgb(255, 255, 255) 72%, rgba(255, 255, 255, 0) 100%); bottom: 0px; flex: none; height: 2px; left: 0px; position: absolute; right: 0px; }`,
        `.framer-NV6JK .framer-1m5sl6k { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 24px; height: min-content; justify-content: flex-start; max-width: 760px; padding: 0px; position: relative; width: 100%; z-index: 1; }`,
        `.framer-NV6JK .framer-9al22-container { flex: none; height: auto; position: relative; width: auto; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-NV6JK .framer-1w93e42, .framer-NV6JK .framer-q7bwgq { --framer-text-wrap-override: balance; flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-1jdd8gz { --framer-text-wrap-override: balance; flex: none; height: auto; max-width: 560px; position: relative; width: 100%; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-NV6JK .framer-1ahu8b7-container, .framer-NV6JK .framer-1fzsi8w-container, .framer-NV6JK .framer-wl1n7b { flex: none; height: 1px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-dm55jg { align-content: center; align-items: center; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 72px 32px 96px 32px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-7w4o49-container { bottom: 0px; flex: none; left: 0px; pointer-events: none; position: absolute; right: 0px; top: 0px; }`,
        `.framer-NV6JK .framer-1wuff7s { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 48px; height: min-content; justify-content: flex-start; max-width: 1136px; padding: 0px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-17zmdam { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-tz0mom { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 28px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-15xmz32 { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 4px; height: min-content; justify-content: flex-start; padding: 30px 0px 0px 0px; position: relative; width: 180px; }`,
        `.framer-NV6JK .framer-b5fgmf, .framer-NV6JK .framer-u0p4yj, .framer-NV6JK .framer-fyo3dq { flex: none; height: auto; position: relative; white-space: pre; width: auto; }`,
        `.framer-NV6JK .framer-1672920 { align-content: center; align-items: center; align-self: stretch; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 6px; height: auto; justify-content: flex-start; padding: 0px; position: relative; width: 14px; }`,
        `.framer-NV6JK .framer-fxjeqd { background-color: var(--token-oFyYUkmP_); flex: none; height: 30px; position: relative; width: 1px; }`,
        `.framer-NV6JK .framer-j31mql { --border-bottom-width: 4px; --border-color: var(--token-gX1Ha49sf); --border-left-width: 4px; --border-right-width: 4px; --border-style: solid; --border-top-width: 4px; background-color: var(--token-WXB4Z2Pz0); border-bottom-left-radius: 7px; border-bottom-right-radius: 7px; border-top-left-radius: 7px; border-top-right-radius: 7px; flex: none; height: 14px; position: relative; width: 14px; }`,
        `.framer-NV6JK .framer-1cakdx2 { background-color: var(--token-oFyYUkmP_); flex: 1 0 0px; height: 1px; position: relative; width: 1px; }`,
        `.framer-NV6JK .framer-6kzawf { align-content: flex-start; align-items: flex-start; display: flex; flex: 1 0 0px; flex-direction: column; flex-wrap: nowrap; gap: 0px; height: min-content; justify-content: flex-start; padding: 0px 0px 24px 0px; position: relative; width: 1px; }`,
        `.framer-NV6JK .framer-qmj5wb { --border-bottom-width: 1px; --border-color: var(--token-oFyYUkmP_); --border-left-width: 1px; --border-right-width: 1px; --border-style: solid; --border-top-width: 1px; align-content: flex-start; align-items: flex-start; background-color: var(--token-E8pxPDkRO); border-bottom-left-radius: 24px; border-bottom-right-radius: 24px; border-top-left-radius: 24px; border-top-right-radius: 24px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 40px; height: min-content; justify-content: flex-start; padding: 28px 32px 32px 32px; position: relative; width: 100%; will-change: var(--framer-will-change-effect-override, transform); }`,
        `.framer-NV6JK .framer-1ydn8e { align-content: flex-start; align-items: flex-start; display: flex; flex: 1 0 0px; flex-direction: column; flex-wrap: nowrap; gap: 14px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 1px; }`,
        `.framer-NV6JK .framer-1jjzc21 { --border-bottom-width: 1px; --border-color: var(--token-gX1Ha49sf); --border-left-width: 1px; --border-right-width: 1px; --border-style: solid; --border-top-width: 1px; align-content: center; align-items: center; background-color: var(--token-RYa_TaHAU); border-bottom-left-radius: 999px; border-bottom-right-radius: 999px; border-top-left-radius: 999px; border-top-right-radius: 999px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 8px; height: min-content; justify-content: flex-start; padding: 6px 12px 6px 10px; position: relative; width: min-content; }`,
        `.framer-NV6JK .framer-1a895le { background-color: var(--token-WXB4Z2Pz0); border-bottom-left-radius: 3px; border-bottom-right-radius: 3px; border-top-left-radius: 3px; border-top-right-radius: 3px; flex: none; height: 6px; position: relative; width: 6px; }`,
        `.framer-NV6JK .framer-1vz0vk7 { --framer-text-wrap-override: pretty; flex: none; height: auto; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-1792wst { align-content: flex-start; align-items: flex-start; background-color: var(--token-d0iWZF0pB); border-bottom-left-radius: 16px; border-bottom-right-radius: 16px; border-top-left-radius: 16px; border-top-right-radius: 16px; display: flex; flex: none; flex-direction: column; flex-wrap: nowrap; gap: 12px; height: min-content; justify-content: flex-start; padding: 20px; position: relative; width: 360px; }`,
        `.framer-NV6JK .framer-1eqa012, .framer-NV6JK .framer-n5ta6r, .framer-NV6JK .framer-zbn45o { align-content: flex-start; align-items: flex-start; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 12px; height: min-content; justify-content: flex-start; padding: 0px; position: relative; width: 100%; }`,
        `.framer-NV6JK .framer-aefysv, .framer-NV6JK .framer-1dw63y8, .framer-NV6JK .framer-ahcg5c { --border-bottom-width: 1px; --border-color: var(--token-ecaCuAEQX); --border-left-width: 1px; --border-right-width: 1px; --border-style: solid; --border-top-width: 1px; align-content: center; align-items: center; background: linear-gradient(160deg, var(--token-E8pxPDkRO) 0%, var(--token-gX1Ha49sf) 100%); border-bottom-left-radius: 7px; border-bottom-right-radius: 7px; border-top-left-radius: 7px; border-top-right-radius: 7px; display: flex; flex: none; flex-direction: row; flex-wrap: nowrap; gap: 0px; height: 22px; justify-content: center; padding: 0px; position: relative; width: 22px; }`,
        `.framer-NV6JK .framer-nghijh, .framer-NV6JK .framer-l2jun3, .framer-NV6JK .framer-924ixs { --1m6trwb: 0; --21h8s6: var(--token-V4eNXiMEq); --pgex8v: 1.5; flex: none; height: auto; position: relative; width: 12px; }`,
        `.framer-NV6JK .framer-15jygat, .framer-NV6JK .framer-o5uov4, .framer-NV6JK .framer-st0wag { --framer-text-wrap-override: pretty; flex: 1 0 0px; height: auto; position: relative; width: 1px; }`,
        `.framer-NV6JK .framer-14w5hu1-container { flex: none; height: auto; position: relative; width: 100%; }`,
        ...ot,
        ...Pe,
        ...Ae,
        ...je,
        ...Ee,
        ...nt,
        ...Qe,
        `.framer-NV6JK[data-border="true"]::after, .framer-NV6JK [data-border="true"]::after { content: ""; border-width: var(--border-top-width, 0) var(--border-right-width, 0) var(--border-bottom-width, 0) var(--border-left-width, 0); border-color: var(--border-color, none); border-style: var(--border-style, none); width: 100%; height: 100%; position: absolute; box-sizing: border-box; left: 0; top: 0; border-radius: inherit; corner-shape: inherit; pointer-events: none; }`,
        `@media (min-width: 810px) and (max-width: 1199.98px) { .framer-NV6JK.framer-18tuwiq { width: 810px; } .framer-NV6JK .framer-3epao { padding: 168px 32px 120px 32px; } .framer-NV6JK .framer-dm55jg { padding: 56px 32px 80px 32px; } .framer-NV6JK .framer-tz0mom { gap: 20px; } .framer-NV6JK .framer-15xmz32 { width: 120px; } .framer-NV6JK .framer-qmj5wb { flex-direction: column; gap: 20px; padding: 24px 24px 28px 24px; will-change: unset; } .framer-NV6JK .framer-1ydn8e { flex: none; width: 100%; } .framer-NV6JK .framer-1792wst { padding: 18px; width: 100%; }}`,
        `@media (max-width: 809.98px) { .framer-NV6JK.framer-18tuwiq { width: 390px; } .framer-NV6JK .framer-3epao { padding: 128px 20px 96px 20px; } .framer-NV6JK .framer-dm55jg { padding: 40px 20px 56px 20px; } .framer-NV6JK .framer-1wuff7s { gap: 36px; } .framer-NV6JK .framer-tz0mom { flex-direction: column; gap: 12px; } .framer-NV6JK .framer-15xmz32 { align-content: center; align-items: center; flex-direction: row; gap: 10px; padding: 0px; width: 100%; } .framer-NV6JK .framer-6kzawf, .framer-NV6JK .framer-1ydn8e { flex: none; width: 100%; } .framer-NV6JK .framer-qmj5wb { flex-direction: column; gap: 20px; padding: 22px 20px 24px 20px; will-change: unset; } .framer-NV6JK .framer-1792wst { padding: 18px; width: 100%; }}`,
      ]),
      ($ = ce(mr, hr, `framer-NV6JK`)),
      ($.displayName = `Changelog`),
      ($.defaultProps = { height: 200, width: 1200 }),
      y(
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
          ...Ln,
          ...zn,
          ...Bn,
          ...Un,
          ...Wn,
          ...Gn,
          ...qn,
          ...E(st),
          ...E(ke),
          ...E(We),
          ...E(Le),
          ...E(Fe),
          ...E(rt),
          ...E($e),
        ],
        { supportsExplicitInterCodegen: !0 }
      ),
      ($.loader = {
        load: (e, t) => {
          let n = t.locale,
            r = t.priority,
            i = ae.get(lr(), n, r);
          return be(
            [
              () => i.preload(),
              () => S(O, {}, t),
              () => S(qe, {}, t),
              () => S(A, {}, t),
              () => S(Xe, {}, t),
              () => S(k, {}, t),
            ],
            t
          );
        },
      }),
      (gr = {
        exports: {
          default: {
            type: `reactComponent`,
            name: `FramerYTWXogfuw`,
            slots: [],
            annotations: {
              framerCanvasComponentVariantDetails: `{"propertyName":"variant","data":{"default":{"layout":["fixed","auto"]},"wgBNqNoUm":{"layout":["fixed","auto"]},"niQT_Txy_":{"layout":["fixed","auto"]}}}`,
              framerContractVersion: `1`,
              framerAcceptsLayoutTemplate: `true`,
              framerIntrinsicWidth: `1200`,
              framerDisplayContentsDiv: `false`,
              framerLayoutTemplateFlowEffect: `true`,
              framerImmutableVariables: `true`,
              framerAutoSizeImages: `true`,
              framerResponsiveScreen: `true`,
              framerResolvesOwnDefaults: `true`,
              framerColorSyntax: `true`,
              framerIntrinsicHeight: `200`,
              framerScrollSections: `{"lJRrNwXww":{"pattern":":lJRrNwXww","name":"hero"},"xy8vhk_9h":{"pattern":":xy8vhk_9h","name":"content"}}`,
              framerComponentViewportWidth: `true`,
            },
          },
          queryParamNames: { type: `variable`, annotations: { framerContractVersion: `1` } },
          Props: { type: `tsType`, annotations: { framerContractVersion: `1` } },
          __FramerMetadata__: { type: `variable` },
        },
      }));
  }))();
}
_r();
export { gr as __FramerMetadata__, $ as default, Xn as queryParamNames };
//# sourceMappingURL=GIrXB52g8IiU96rd0SNF9-2LsxC6TohMd-QT-PQJ6Nk.CT7t0D7l.mjs.map
