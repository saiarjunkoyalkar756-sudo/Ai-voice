import { j as E } from "./chunk-G5F2SAWJ.mjs";
import { c as L } from "./chunk-4RPZNTN7.mjs";
import { g as y } from "./chunk-GL2E7SLO.mjs";
import { l as T } from "./chunk-5THC5LPC.mjs";
import { c as b, d as C, g as h } from "./chunk-IEX7BYPW.mjs";
import { c as g } from "./chunk-4JY5UMT2.mjs";
function R(e) {
  return e.endsWith("@framer.com") || e.endsWith("@framer.team");
}
var q = ["admin", "editor"];
function O({ role: e, members: t }) {
  return e === "admin" && t.filter((r) => r.role === "admin").length === 1;
}
function S(e) {
  return e.filter((t) => t.role === "editor");
}
function z({ role: e, members: t, hasOtherWorkspaces: r }) {
  return !r || t.length <= 1 ? !1 : O({ role: e, members: t }) ? S(t).length > 0 : !0;
}
function F(e) {
  return e === "viewer" || e === "contentEditor";
}
function X(e, t) {
  return e === "viewer" ? "viewer" : e === "contentEditor" ? "contentEditor" : t;
}
function A(e) {
  return e === "admin" || e === "editor";
}
function B(e) {
  return e === "admin" || e === "editor" || e === "contentEditor";
}
function j(e) {
  return e !== "external" && e !== "externalContent";
}
var u = {
    viewer: "Viewer",
    editor: "Editor",
    contentEditor: "Content editor",
    admin: "Admin",
    external: "Project editor",
    externalContent: "Project content editor",
  },
  f = {
    viewer: "View only access",
    editor: "Edit and publish all projects",
    contentEditor: "Edit content, no design access",
    admin: "Full access to workspace and billing",
    external: "Can only edit projects invited to",
    externalContent: "Can only edit content in projects invited to",
  };
function x(e) {
  return u[e];
}
function $(e, t) {
  return e
    ? (t ?? 0) > 0 ||
        (e.license.teamEditors?.contentEditors ?? 0) > 0 ||
        e.members.some((r) => r.role === "contentEditor") ||
        e.invitedUsers.some((r) => r.role === "contentEditor" && !R(r.email))
    : !1;
}
function J(e) {
  let t = x(e.role);
  return !e.isProjectEditor || !F(e.role) ? t : `${t}, ${x("external")}`;
}
function Q(e, t) {
  return e === "external" || e === "externalContent" || F(e)
    ? !1
    : e === "admin"
      ? !0
      : t !== "admin";
}
function Z(e, t) {
  return [
    { label: u.admin, action: "admin", description: f.admin, visible: e === "admin" },
    { label: u.editor, action: "editor", description: f.editor, visible: A(e) },
    {
      label: u.contentEditor,
      action: "contentEditor",
      description: f.contentEditor,
      visible: t && B(e),
    },
    { label: u.viewer, action: "viewer", description: f.viewer, visible: j(e) },
    { label: u.external, action: "external", description: f.external, visible: A(e) },
  ];
}
var w = {
  locale: "Locale",
  advancedAnalytics: "Convert",
  customProxySetup: "Advanced hosting",
  bandwidth: "Bandwidth",
  pages: "Pages",
  cmsCollections: "CMS collections",
  cmsItems: "CMS items",
};
function se(e) {
  return e === "advancedAnalytics" || e === "customProxySetup";
}
var oe = (e) => w[e];
function ie(e) {
  return e ? e in w : !1;
}
var M = { aiCredits: "Monthly credits", contentEditors: "Content editor seat" };
function ae(e) {
  return M[e];
}
function ce(e) {
  return e ? e in M : !1;
}
function le(e) {
  return e === "month" ? "content_editors_monthly" : "content_editors_yearly";
}
function de(e) {
  switch (e) {
    case "aiCredits":
      return !1;
    case "contentEditors":
      return !0;
    default:
      g(e);
  }
}
function P(e, t, r) {
  if (t.pages > (r.maxPages ?? 1 / 0)) return "pages";
  if (t.cmsCollections > (r.maxCmsCollections ?? 1 / 0)) return "cmsCollections";
  if (t.cmsItems > (r.maxCmsItems ?? 1 / 0)) return "cmsItems";
  if (t.locales > (r.maxLocales ?? 1 / 0)) return "locales";
  if (t.editors > (r.maxEditors ?? 1 / 0)) return "editors";
  if (e !== "freeSite" && t.abTests > (r.maxAbTests ?? 1 / 0)) return "abTests";
  let n = r.maxBandwidthInGB ?? 1 / 0,
    { previousMonth: i, twoMonthsAgo: c, currentMonth: s } = t.bandwidthInGB,
    d = i > n && c > n,
    m = i > n && s > n;
  if ((d || m) && !(E === n)) return "bandwidth";
}
var k = {
  pages: "You currently have more pages than this plan allows for.",
  cmsCollections: "You currently have more CMS collections than this plan allows for.",
  cmsItems: "You currently have more CMS items than this plan allows for.",
  locales: "You currently have more locales than this plan allows for.",
  editors: "You currently have more editors in your project than this plan allows for.",
  abTests: "You currently have more A/B tests in your project than this plan allows for.",
  bandwidth: "Your current bandwidth usage exceeds this plan\u2019s limit.",
};
function fe(e) {
  return k[e];
}
function he({ isEnterprise: e, count: t, maxLimit: r, selfServeMax: n }) {
  return e ? 3 : t <= r ? 1 : t <= n ? 0 : 2;
}
var v = ((o) => (
  (o.fileUploadLimitInMB = "fileUploadLimitInMB"),
  (o.pages = "pages"),
  (o.automations = "automations"),
  (o.cmsCollections = "cmsCollections"),
  (o.cmsItems = "cmsItems"),
  (o.localeAddon = "localeAddon"),
  (o.abTests = "abTests"),
  (o.trackingEventsLimit = "trackingEventsLimit"),
  (o.bandwidthInGB = "bandwidthInGB"),
  (o.analyticsRangeInDays = "analyticsRangeInDays"),
  (o.staticFiles = "staticFiles"),
  (o.aiCredits = "aiCredits"),
  (o.canUseFunnels = "canUseFunnels"),
  (o.canUseTriggers = "canUseTriggers"),
  (o.canInviteEditors = "canInviteEditors"),
  (o.canInviteProjectEditors = "canInviteProjectEditors"),
  (o.canPublishToCustomDomain = "canPublishToCustomDomain"),
  (o.canUseBranching = "canUseBranching"),
  (o.canUseCustomCanonicalUrl = "canUseCustomCanonicalUrl"),
  (o.canUseCustomHeaders = "canUseCustomHeaders"),
  (o.canUseFirewall = "canUseFirewall"),
  (o.canUseCustomLocaleRegions = "canUseCustomLocaleRegions"),
  (o.canUseEditorPermissions = "canUseEditorPermissions"),
  (o.canUseInternalRewrites = "canUseInternalRewrites"),
  (o.canUsePasswordProtection = "canUsePasswordProtection"),
  (o.canUseRedirects = "canUseRedirects"),
  (o.canUseStagingEnvironment = "canUseStagingEnvironment"),
  (o.canUseUTMTracking = "canUseUTMTracking"),
  (o.canUseWellKnown = "canUseWellKnown"),
  (o.customDomainRecoverUpsell = "customDomainRecoverUpsell"),
  (o.domainToBuyUpsell = "domainToBuyUpsell"),
  o
))(v || {});
function Ee(e) {
  switch (e) {
    case "abTests":
    case "canUseFunnels":
    case "canUseTriggers":
    case "trackingEventsLimit":
      return ["advancedAnalytics"];
    case "canUseCustomCanonicalUrl":
    case "canUseCustomHeaders":
    case "canUseFirewall":
    case "staticFiles":
      return ["customProxySetup"];
    case "aiCredits":
    case "automations":
    case "bandwidthInGB":
    case "canInviteEditors":
    case "canInviteProjectEditors":
    case "canPublishToCustomDomain":
    case "canUseBranching":
    case "canUseCustomLocaleRegions":
    case "canUseEditorPermissions":
    case "canUseInternalRewrites":
    case "canUsePasswordProtection":
    case "canUseRedirects":
    case "canUseStagingEnvironment":
    case "canUseUTMTracking":
    case "canUseWellKnown":
    case "cmsCollections":
    case "cmsItems":
    case "customDomainRecoverUpsell":
    case "domainToBuyUpsell":
    case "fileUploadLimitInMB":
    case "localeAddon":
    case "pages":
    case "analyticsRangeInDays":
    case null:
      return [];
    default:
      g(e);
  }
}
function Le(e) {
  return e in v;
}
function Re(e, t) {
  return e !== null ? e : t.abTests > 0 ? "abTests" : null;
}
function l(e, t, r) {
  return e.find(({ resourceLimits: n }) => (n[r] ?? 1 / 0) > (t[r] ?? 1 / 0))?.licenseType ?? null;
}
function a(e, t, r) {
  return e.find(({ featureFlags: n }) => n[t] === r)?.licenseType ?? null;
}
function Ae(e, t, r, n, i) {
  let s = r
    .filter(({ licenseType: d }) => h(d, t) && b(d) && d !== "basicSite2025")
    .filter(({ resourceLimits: d, licenseType: m }) => !P(t, i, d) && !C(m));
  switch (e) {
    case "pages":
      return l(s, n, "pages");
    case "fileUploadLimitInMB":
      return l(s, n, "fileUploadLimitInMB");
    case "staticFiles":
      return l(s, n, "staticFiles");
    case "cmsCollections":
      return l(s, n, "cmsCollections");
    case "cmsItems":
      return l(s, n, "cmsItems");
    case "canUseEditorPermissions":
      return a(s, "canUseEditorPermissions", "on");
    case "canPublishToCustomDomain":
    case "customDomainRecoverUpsell":
    case "domainToBuyUpsell":
      return a(s, "canPublishToCustomDomain", "on");
    case "canInviteEditors":
    case "canInviteProjectEditors":
      return l(s, n, "maxEditors");
    case "localeAddon":
      return l(s, n, "maxLocales");
    case "canUseBranching":
      return a(s, "canUseBranching", "on");
    case "canUseUTMTracking":
      return a(s, "canUseUTMTracking", "on");
    case "canUseFunnels":
      return a(s, "canUseFunnels", "upsell");
    case "canUseTriggers":
      return a(s, "canUseTriggers", "upsell");
    case "abTests":
      return l(s, n, "maxAbTests");
    case "trackingEventsLimit":
      return l(s, n, "maxTrackingEventsLimit");
    case "canUseRedirects":
      return a(s, "canUseRedirects", "on");
    case "canUseInternalRewrites":
      return a(s, "canUseInternalRewrites", "on");
    case "canUseCustomHeaders":
      return a(s, "canUseCustomHeaders", "on");
    case "canUseCustomCanonicalUrl":
      return a(s, "canUseCustomCanonicalUrl", "upsell");
    case "canUseFirewall":
      return a(s, "canUseFirewall", "on");
    case "canUseCustomLocaleRegions":
      return a(s, "canUseCustomLocaleRegions", "on");
    case "canUsePasswordProtection":
      return a(s, "canUsePasswordProtection", "on");
    case "canUseStagingEnvironment":
      return a(s, "canUseStagingEnvironment", "on");
    case "canUseWellKnown":
      return a(s, "canUseWellKnown", "on");
    case "analyticsRangeInDays":
      return l(s, n, "analyticsRangeInDays");
    case "bandwidthInGB":
      return l(s, n, "bandwidthInGB");
    case "aiCredits":
      return l(s, n, "aiCredits");
    case "automations":
      return l(s, n, "automations");
  }
}
var U = class extends Error {
  code;
  data;
  constructor(t) {
    let r = "Failed to upload";
    (t?.error?.message && (r = t.error.message),
      super(r),
      typeof t?.code == "number" && (this.code = t.code),
      typeof t?.data == "object" && t.data && (this.data = t.data));
  }
};
async function Pe(e, t = 200, r = "image/png", n) {
  let i = Math.min(t / e.naturalWidth, t / e.naturalHeight);
  if (i >= 1) return null;
  let c = document.createElement("canvas");
  ((c.width = Math.floor(e.naturalWidth * i)), (c.height = Math.floor(e.naturalHeight * i)));
  let s = c.getContext("2d");
  if (!s) throw Error("Failed to create context");
  return (
    s.drawImage(e, 0, 0, c.width, c.height),
    new Promise((d, m) => {
      c.toBlob(
        (p) => {
          if (!p) {
            m(Error("Failed to create Blob"));
            return;
          }
          d(p);
        },
        r,
        n
      );
    })
  );
}
function ve(e) {
  let t = URL.createObjectURL(e),
    r = new Image();
  return new Promise((n, i) => {
    ((r.onerror = (c) => {
      (URL.revokeObjectURL(t), i(c));
    }),
      (r.onload = () => {
        (URL.revokeObjectURL(t), n(r));
      }),
      (r.src = t));
  });
}
function I(e) {
  let t = new FormData();
  for (let [r, n] of Object.entries(e))
    Array.isArray(n) ? t.set(r, ...n) : n instanceof File ? t.set(r, n, n.name) : t.set(r, n);
  return t;
}
function Ie(e, t, r) {
  if (L()) return W(e, t);
  let n = new XMLHttpRequest();
  return (
    (n.withCredentials = !0),
    r && (n.upload.onprogress = (i) => r(i.loaded / i.total)),
    new Promise((i, c) => {
      ((n.onload = () => {
        let s;
        try {
          s = JSON.parse(n.responseText);
        } catch {}
        if (n.status < 200 || n.status > 299 || s?.error) {
          c(new U(s));
          return;
        }
        i(s);
      }),
        (n.onerror = () => {
          c(new U());
        }),
        n.open("POST", e),
        y.withAuthorizationHeader({ headers: T }).then(({ headers: s }) => {
          if (s) {
            let d = typeof s.entries == "function" ? s.entries() : Object.entries(s);
            for (let [m, p] of d) n.setRequestHeader(m, p);
          }
          n.send(I(t));
        }));
    })
  );
}
async function W(e, t) {
  let { headers: r } = await y.withAuthorizationHeader({ headers: T }),
    n = await fetch(e, { method: "POST", body: I(t), headers: r, credentials: "include" }),
    i = await n.json().catch(() => {});
  if (!n.ok || i?.error) throw new U(i);
  return i;
}
export {
  R as a,
  q as b,
  O as c,
  S as d,
  z as e,
  F as f,
  X as g,
  u as h,
  f as i,
  x as j,
  $ as k,
  J as l,
  Q as m,
  Z as n,
  se as o,
  oe as p,
  ie as q,
  ae as r,
  ce as s,
  le as t,
  de as u,
  P as v,
  fe as w,
  he as x,
  Ee as y,
  Le as z,
  Re as A,
  Ae as B,
  U as C,
  Pe as D,
  ve as E,
  Ie as F,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-JAX3KPLY.mjs.map
