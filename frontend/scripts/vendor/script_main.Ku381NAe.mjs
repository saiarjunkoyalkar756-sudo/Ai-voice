import { t as e } from "./rolldown-runtime.Bi-D_2cA.mjs";
import {
  C as t,
  D as n,
  F as r,
  L as i,
  P as a,
  R as o,
  T as s,
  _ as c,
  b as l,
  f as u,
  g as d,
  i as f,
  k as p,
  n as m,
  o as h,
  r as g,
  t as _,
  v,
  x as y,
  z as b,
} from "./react.t9otAuTX.mjs";
import {
  $ as x,
  G as S,
  J as C,
  K as w,
  L as T,
  Ot as E,
  Tt as D,
  U as O,
  W as k,
  Y as A,
  Z as j,
  _ as M,
  _t as N,
  d as P,
  et as ee,
  g as te,
  it as ne,
  lt as re,
  ot as F,
  p as I,
  pt as L,
  rt as R,
  s as z,
} from "./framer.BnJ0CnNq.mjs";
function B({ routeId: e, pathVariables: t, localeId: n, collectionUtils: r }) {
  return (
    (Z ??= ee({
      routes: W,
      routeId: e,
      pathVariables: t,
      localeId: n,
      locales: G,
      collectionUtils: r,
    })),
    Z
  );
}
async function V({
  routeId: e,
  pathVariables: i,
  canonicalPathVariables: a,
  localeId: o,
  collectionItemId: s,
  contentLocaleId: c,
  shouldResolveInitialRouteContentState: d = !1,
  serverDatabaseClient: m,
}) {
  (ne({
    checkServerSideRouter: !0,
    disableCustomCode: !1,
    disableHoverOnMobile: !1,
    editorBarDisableFrameAncestorsSecurity: !1,
    scrollRestoration: !0,
    yieldOnTap: !1,
  }),
    R(J));
  let h = !Y && W[e].abTestingParentId ? { ...W } : W;
  h !== W && j(h, e);
  let g = q(m),
    _ = W[e].page.preload(),
    x = W[e];
  if (d && s === void 0 && x.collectionId) {
    let t = await B({ routeId: e, pathVariables: i, localeId: o, collectionUtils: g });
    ((c ??= t.contentLocaleId), (a ??= t.canonicalPathVariables));
  }
  let S = u(M, {
      isWebsite: !0,
      environment: `site`,
      routeId: e,
      pathVariables: i,
      canonicalPathVariables: a,
      routes: h,
      collectionUtils: g,
      serverDatabaseClient: m,
      framerSiteId: J,
      formFieldSchemaHashes: Q,
      notFoundPage: w(() => import("./v-f2bktcNc17Fya0o0QF3Ico87WHtBP5hqg6IV8KfI8.CNNqP6HN.mjs")),
      isReducedMotion: void 0,
      localeId: o,
      locales: G,
      preserveQueryParams: void 0,
      siteCanonicalURL: void 0,
      EditorBar:
        b === void 0
          ? void 0
          : (() => {
              if (X) console.log(`[Framer On-Page Editing] Unavailable because navigator is bot`);
              else
                return w(async () => {
                  b.__framer_editorBarDependencies = {
                    __version: 3,
                    framer: {
                      getChainedLocaleIds: T,
                      useCurrentRoute: re,
                      useLocaleInfo: L,
                      useRouter: N,
                    },
                    react: {
                      createElement: u,
                      Fragment: r,
                      memo: t,
                      useCallback: p,
                      useEffect: l,
                      useRef: y,
                      useState: v,
                      useLayoutEffect: n,
                    },
                    "react-dom": { createPortal: f },
                    serverDatabaseClient: m,
                  };
                  let { createEditorBar: e } = await import(
                    `data:text/javascript,export%20const%20createEditorBar=()=>()=>null`
                  );
                  return { default: e() };
                });
            })(),
      adaptLayoutToTextDirection: !0,
      loadSnippetsModule: new I(
        () => import("./MHqMCMnGdqMPUdw4fG0Am1Fe8BGoD-jvcVDFXbNe7x0.4wlFUda8.mjs")
      ),
      initialCollectionItemId: s,
      initialContentLocaleIdOverride: c,
    }),
    C = u(P, { children: S }),
    E = u(te, { children: C, value: { routes: {} } });
  return (await _, E);
}
function H() {
  Y && b.__framer_events.push(arguments);
}
async function U(e, t) {
  function n(e, t, n = !0) {
    if (e.caught || b.__framer_hadFatalError) return;
    let r = t?.componentStack;
    if (n) {
      if (
        (console.warn(
          `Caught a recoverable error. The site is still functional, but might have some UI flickering or degraded page load performance. If you are the author of this website, update external components and check recently added custom code or code overrides to fix the following server/client mismatches:
`,
          e,
          r
        ),
        Math.random() > 0.01)
      )
        return;
    } else
      console.error(
        `Caught a fatal error. Please report the following to the Framer team via https://www.framer.com/contact/:
`,
        e,
        r
      );
    H(n ? `published_site_load_recoverable_error` : `published_site_load_error`, {
      message: String(e),
      componentStack: r,
      stack: r ? void 0 : e instanceof Error && typeof e.stack == `string` ? e.stack : null,
    });
  }
  try {
    let r, i, o, s, c, l, u;
    if (e)
      ((u = JSON.parse(t.dataset.framerHydrateV2)),
        (r = u.routeId),
        (i = u.localeId),
        (o = u.contentLocaleId),
        (s = u.pathVariables),
        (c = u.canonicalPathVariables),
        (l = u.breakpoints),
        (r = j(W, r)));
    else {
      j(W, void 0);
      let e = performance
        .getEntriesByType(`navigation`)[0]
        ?.serverTiming?.find((e) => e.name === `route`)?.description;
      if (e) {
        let t = new URLSearchParams(e);
        ((r = t.get(`id`)), (i = t.get(`locale`)));
        for (let [e, n] of t.entries()) e.startsWith(`var.`) && ((s ??= {}), (s[e.slice(4)] = n));
      }
      if (!r || !i) {
        let e = O(W, decodeURIComponent(location.pathname), !0, G);
        ((r = e.routeId), (i = e.localeId), (s = e.pathVariables));
      }
    }
    let d = K(),
      f = q(d),
      p = V({
        routeId: r,
        localeId: i,
        contentLocaleId: o,
        pathVariables: s,
        canonicalPathVariables: c,
        collectionItemId: e ? u?.collectionItemId : void 0,
        shouldResolveInitialRouteContentState: !e,
        serverDatabaseClient: d,
      });
    b !== void 0 &&
      (async () => {
        let e = W[r],
          t = G.find(({ id: e }) => (i ? e === i : e === "default")).code,
          n;
        n =
          u?.collectionItemId === void 0
            ? e?.collectionId
              ? await (
                  await B({ routeId: r, pathVariables: s, localeId: i, collectionUtils: f })
                ).collectionItemId
              : null
            : u.collectionItemId;
        let a = Intl.DateTimeFormat().resolvedOptions(),
          o = a.timeZone,
          c = a.locale;
        (await new Promise((e) => {
          document.prerendering
            ? document.addEventListener(`prerenderingchange`, e, { once: !0 })
            : e();
        }),
          b.__framer_events.push([
            `published_site_pageview`,
            {
              framerSiteId: J,
              version: 2,
              routePath: e?.path || `/`,
              collectionItemId: n,
              framerLocale: t || null,
              webPageId: e?.abTestingVariantId ?? r,
              abTestId: e?.abTestId,
              referrer: document.referrer || null,
              url: b.location.href,
              hostname: b.location.hostname || null,
              pathname: b.location.pathname || null,
              hash: b.location.hash || null,
              search: b.location.search || null,
              timezone: o,
              locale: c,
            },
            `eager`,
          ]),
          await E({
            priority: `background`,
            ensureContinueBeforeUnload: !0,
            continueAfter: `paint`,
          }),
          document.dispatchEvent(
            new CustomEvent(`framer:pageview`, {
              detail: {
                framerLocale: t || null,
                abTestId: e?.abTestId,
                abTestingVariantId: e?.abTestingVariantId,
                abTestingVariantName: e?.abTestingVariantName,
                webPageId: r,
              },
            })
          ));
      })();
    let m = await p;
    e
      ? (D(`framer-rewrite-breakpoints`, () => {
          (x(l), b.__framer_onRewriteBreakpoints?.(l));
        }),
        (X ? (e) => e() : a)(() => {
          (A(), F(), _(t, m, { onRecoverableError: n }));
        }))
      : (await C(), g(t, { onRecoverableError: n }).render(m));
  } catch (e) {
    throw (n(e, void 0, !1), e);
  }
}
var W, G, K, q, J, Y, X, Z, Q;
function $() {
  return ($ = e(() => {
    if (
      (i(),
      S(),
      s(),
      h(),
      m(),
      (W = {
        JzLiD7c1R: {
          elements: {
            EewXIkIHi: `start`,
            IVAkZDhkO: `how`,
            L0Ypfr6Kd: `product`,
            QgoeqkaNl: `memory`,
            RFB6rXtgP: `teams`,
            rV3q4HlDR: `content`,
            TIS6KGM5z: `hero`,
            vQUSPIz03: `faq`,
          },
          page: w(() => import("./zuL97pISq2njtyvfbHwm3GQpfPZ3UiWGWm2oSX5K3MM.oLo0m4Yx.mjs")),
          path: `/`,
        },
        Z0oMdGxBA: {
          elements: {},
          page: w(() => import("./v-f2bktcNc17Fya0o0QF3Ico87WHtBP5hqg6IV8KfI8.CNNqP6HN.mjs")),
          path: `/404`,
        },
        exJkoJMOW: {
          elements: { ULgs_Up6x: `hero`, yeZcH45sr: `content` },
          page: w(() => import("./uHZppQXdb6bZOPFW6qKkldxvjB-jTB9LAGR5IPEhWfw._dBsc8jG.mjs")),
          path: `/pricing`,
        },
        BAwA9ExDz: {
          elements: { l5tPwwyLp: `hero`, vPYKbesQj: `content` },
          page: w(() => import("./G1jXbT2y85AjkIP-cdeDMMM0TvL_sRoGRJi944uJiNc.CwUjO1BC.mjs")),
          path: `/features`,
        },
        O8QSx0j3A: {
          elements: { BBP55S3p5: `content`, ooZSyeX3Z: `hero` },
          page: w(() => import("./cS4f55OxLt1IssWlIXprY1Snh1fgwe4VXJvq21UiT0A.Fam9LDYH.mjs")),
          path: `/security`,
        },
        VPYFgmReB: {
          elements: { KTzjDsTY7: `hero`, pIshNZZQm: `content` },
          page: w(() => import("./f2IRNBUPrWuLdC2lUUVTcIlsfUUU0SlL8naP1XSO_3M.CC6waQ-t.mjs")),
          path: `/about`,
        },
        FFMpTvRex: {
          elements: { BQzn0Sw14: `content`, TViLixLlD: `hero` },
          page: w(() => import("./uoKCbPSm79_pC7lmgK0Om5zdnzcrRK90CMoj6R4D1SM.B2S0poFh.mjs")),
          path: `/contact`,
        },
        sBjZLOVq4: {
          elements: { R9tgh1X5H: `content`, UhpXbgimg: `hero` },
          page: w(() => import("./z0Xu15u7Ot8YukpHUkzrKmWnQ8ziWOnm0QVzk4E_mGg.B5S_9WVd.mjs")),
          path: `/privacy`,
        },
        IQPi92Spf: {
          elements: { dPXurhp6P: `hero`, fJhA0S0DV: `content` },
          page: w(() => import("./FVdJHV03Rsd72qiHWy4byxadVGU8M2tMsUNs-qfFAVs.EeBQ8zJO.mjs")),
          path: `/terms`,
        },
        fCiGeHvia: {
          elements: { ddzt2YAQn: `hero`, Z20eg8ff1: `content` },
          page: w(() => import("./6_Wp0F610cFvwCSFLp_Kpy4klbXgmI-15qdo3iWq6Z0.34t4YXCk.mjs")),
          path: `/blog`,
        },
        YTWXogfuw: {
          elements: { lJRrNwXww: `hero`, xy8vhk_9h: `content` },
          page: w(() => import("./GIrXB52g8IiU96rd0SNF9-2LsxC6TohMd-QT-PQJ6Nk.CT7t0D7l.mjs")),
          path: `/changelog`,
        },
        DF7s_MPRF: {
          elements: { CRyW3ehty: `hero`, ntfMvPwCj: `content` },
          page: w(() => import("./4--FuucMgtyEQfpwtajm3_Nxbb8j2elKUajA-UmDtLA.CtVyKLWu.mjs")),
          path: `/solutions`,
        },
        tRxXJZtOh: {
          elements: { kyhPrdHuB: `content`, VNBgT42yv: `hero` },
          page: w(() => import("./CyMUfynWSPHhmsez64rZTEc1zP4tfj6HamtqNomWcOQ.BoEcoCE4.mjs")),
          path: `/integrations`,
        },
        Ps6G2f7Op: {
          elements: { Bw67Z0Lag: `hero`, lsL1fW4po: `content` },
          page: w(() => import("./NGS5F7yCQxOKwn6boB8vvNSfGloJ5Fd-dYGvHr2aNuA.V-x-MP1Y.mjs")),
          path: `/download`,
        },
        hJUDP0Sfq: {
          elements: { FAiwCtp0S: `hero`, uixS6SOLj: `content` },
          page: w(() => import("./H4BGbJAU1f6aRy269_-hDhkqqAc_PpWdMxNmRj08OKI.Bfc4mQz7.mjs")),
          path: `/customers`,
        },
        gtdF4umia: {
          elements: { cd8rbFOcO: `hero`, drgAyABbb: `content` },
          page: w(() => import("./AxKrAWp_KI5QZZFL27hCs7kGe5NLgazX48qPfAWN-1A.CeY8MUmq.mjs")),
          path: `/compare`,
        },
        YkHrjG3Cm: {
          collectionId: `aRGKAXcja`,
          elements: { A3BHjyfGd: `hero`, nZUrjGcty: `content` },
          page: w(() => import("./TwiRlz7L2SvVTWMB0mr_iu7THVha8jDHopMukIcQsBI.BVieNLzA.mjs")),
          path: `/blog/:tvoD14luc`,
        },
        MxGGscM1f: {
          collectionId: `nVt2k_li7`,
          elements: { d26efSt7F: `content`, KYQa9fgtA: `hero` },
          page: w(() => import("./8xJRGEAPTk6PwpktyL4rJQmuHXswwhiQV_ggZQSVHiw.A9diJDBh.mjs")),
          path: `/solutions/:nl3c9ghxl`,
        },
      }),
      (G = [{ code: `en`, id: `default`, name: `English`, slug: ``, textDirection: `ltr` }]),
      (K = () => void 0),
      (q = (e) => ({
        aRGKAXcja: async () =>
          (await import("./65xvuP0te6UvgLnD5LjDN51Zhgv-JM8mCRt3MFlI8Bk.DRcWYNYD.mjs"))?.utils,
        nVt2k_li7: async () =>
          (await import("./Uq-mj2fUF7I8Gb7Vhu1M2QYF6wOP0QhxAOv1Q-4P06g.Yh27dCVa.mjs"))?.utils,
      })),
      (J = `ab41640147f78794a71371b9c85a995ff606842d6623cd2c1ee2898ad98125aa`),
      (Y = typeof document < `u`),
      (X = Y && /bot|-google|google-|yandex|ia_archiver|crawl|spider/iu.test(o.userAgent)),
      (Q = void 0),
      Y)
    ) {
      ((b.__framer_importFromPackage = (e, t) => () =>
        u(z, { error: `Package component not supported: "` + t + `" in "` + e + `"` })),
        (b.__framer_events = b.__framer_events || []),
        k());
      let e = document.getElementById(`main`);
      `framerHydrateV2` in e.dataset ? U(!0, e) : U(!1, e);
    }
  }))();
}
$();
export { K as createServerDatabaseClient, V as getPageRoot };
//# sourceMappingURL=script_main.Ku381NAe.mjs.map
