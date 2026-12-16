import { a as h } from "./chunk-UZNETSBG.mjs";
import { h as w } from "./chunk-IEX7BYPW.mjs";
import { a as b } from "./chunk-HZLWYBUG.mjs";
import { b as y } from "./chunk-TRW2XYGY.mjs";
import { a as d } from "./chunk-EQBCTBZ3.mjs";
import { b as p, g as m, j as g, v as x } from "./chunk-ARJ7WQTJ.mjs";
function R(e) {
  let t = e.length & 3,
    i = e.length - t,
    r = 0,
    s = 0;
  for (; s < i;) {
    let f =
      (e.charCodeAt(s) & 255) |
      ((e.charCodeAt(++s) & 255) << 8) |
      ((e.charCodeAt(++s) & 255) << 16) |
      ((e.charCodeAt(++s) & 255) << 24);
    (++s,
      (f = ((f & 65535) * 3432918353 + ((((f >>> 16) * 3432918353) & 65535) << 16)) & 4294967295),
      (f = (f << 15) | (f >>> 17)),
      (f = ((f & 65535) * 461845907 + ((((f >>> 16) * 461845907) & 65535) << 16)) & 4294967295),
      (r ^= f),
      (r = (r << 13) | (r >>> 19)));
    let l = ((r & 65535) * 5 + ((((r >>> 16) * 5) & 65535) << 16)) & 4294967295;
    r = (l & 65535) + 27492 + ((((l >>> 16) + 58964) & 65535) << 16);
  }
  let a = 0;
  return (
    t >= 3 && (a ^= (e.charCodeAt(s + 2) & 255) << 16),
    t >= 2 && (a ^= (e.charCodeAt(s + 1) & 255) << 8),
    t >= 1 &&
      ((a ^= e.charCodeAt(s) & 255),
      (a = ((a & 65535) * 3432918353 + ((((a >>> 16) * 3432918353) & 65535) << 16)) & 4294967295),
      (a = (a << 15) | (a >>> 17)),
      (a = ((a & 65535) * 461845907 + ((((a >>> 16) * 461845907) & 65535) << 16)) & 4294967295),
      (r ^= a)),
    (r ^= e.length),
    (r ^= r >>> 16),
    (r = ((r & 65535) * 2246822507 + ((((r >>> 16) * 2246822507) & 65535) << 16)) & 4294967295),
    (r ^= r >>> 13),
    (r = ((r & 65535) * 3266489909 + ((((r >>> 16) * 3266489909) & 65535) << 16)) & 4294967295),
    (r ^= r >>> 16),
    r >>> 0
  );
}
function P(e, n) {
  let o = new Set(e);
  return (o.add("on"), o.add("off"), { variants: [...o], value: n });
}
var C = {};
function Z(e) {
  return C[e];
}
function B(e) {
  let n = {};
  for (let o in e) {
    let t = e[o];
    if (typeof t == "object") ((n[o] = t.value), (C[o] = t.variants));
    else if (typeof t == "string") n[o] = t;
    else throw Error(`Invalid experiment value: ${t}`);
  }
  return n;
}
var S = B({
    addViewBox: "off",
    advancedAgentControls: "off",
    advancedHostingFirewall: "on",
    "agent-2026-w49": "off",
    "agent-2026-w50": "off",
    agentActivationOffers: "off",
    agentAlphaModels: "on",
    agentAsyncCrdtPreload: "off",
    agentBackendStorage: "on",
    agentBranchScriptApi: "on",
    agentChatDesktopNotifications: "off",
    agentChatSuggestions: "off",
    agentComments: "on",
    agentContextRow: "on",
    agentControls: "on",
    agentCRDTChangelog: "on",
    agentCustomCode: "on",
    agentFollow: "off",
    agentFramerConvertTriggers: "off",
    agentGeneratedShaders: "on",
    agentGPT6SolLunaViaOpenRouter: "off",
    agenticAnalyticsV2: "off",
    agentIntegrationProfound: "on",
    agentIntegrations: "on",
    agentLazyEvalExportBase: "on",
    agentLiveSiteSettings: "off",
    agentLocalization: "on",
    agentModelSpecificChecklist: "on",
    agentNewProjectPrompt: "off",
    agentNodeAttributeChangeTracking: "off",
    agentPdfReading: "off",
    agentProjectMembers: "off",
    agentRating: "off",
    agentRichTextFontsFromDocument: "off",
    agentSettingsHosting: "off",
    agentSharedRichTextSchema: "on",
    agentStaticFiles: "off",
    agentStyleOnSelect: "on",
    agentTerraLunaViaOpenRouter: "on",
    agentUseAnthropicServerSideCompaction: "on",
    agentUseOpenAIResponsesAPI: "off",
    agentUseOpenAIResponsesWebSocket: "on",
    agentUseOpenAIServerSideCompaction: "on",
    agentVersionHistory: "off",
    agentVersionHistoryFollowup: "off",
    agentVideoVision: "off",
    agentVisionImagePixelLimit: "on",
    agentWebSearch: "on",
    agentWorkerReleaseRawSnapshot: "off",
    aiCreditsOneTimeWithoutAddOn: "off",
    analyticsFunnelGroupBy: "off",
    apps: "off",
    appShortcutsWhileEditingText: "on",
    ariaProperties: "on",
    automations: "on",
    automationSetupSuggestions: "off",
    bandwidthBillingCycleUsage: "on",
    branchCherryPickChanges: "on",
    branchDiscardChanges: "on",
    bringYourOwnBrowserMcpRelay: "off",
    bulkHierarchyRehydrate: "off",
    canvasPerfImperativeCamera: "off",
    canvasPerfSkipSelectionPostProcess: "off",
    canvasRepeatSelection: "off",
    canvasSwitch: "off",
    canvasTreeCrdtDriver: "off",
    canvasTreeWeakHolding: "off",
    carouselEffect: "on",
    chatGPTPlan: "off",
    checkServerSideRouter: "on",
    clientModuleIds: "off",
    cmsDatabase: "off",
    cmsImageSizeBackfill: "off",
    cmsImageSizeBackfillCatchup: "off",
    cmsMultiplayerCursors: "on",
    cmsSandboxRpc: "off",
    cmsTablePlaceholderRow: "on",
    codeLinkPlugin: "off",
    codingAgentModelSelect: "off",
    collectionLocalModuleImportMapEntries: "off",
    commentsPushEvents: "on",
    componentRichTextContentOverlay: "on",
    componentSlotsAreChildNodes: "off",
    debugEditWhileLoadingRuntimeChecks: "off",
    deferNonVisibleModuleEvaluation: "off",
    disableHoverOnMobile: "off",
    dummyTest: "off",
    editorBarDisableFrameAncestorsSecurity: "off",
    externalVectorIcons: "on",
    fastLargeSelection: "on",
    fastLocalization: "on",
    fastPreview: "off",
    fastPreviewLazy: "off",
    formRequiredFieldSchema: "off",
    granularPermissions: "off",
    harness2: "on",
    hashReplicasByMaster: "on",
    hideNestedLinkWarnings: "on",
    imageGeneration: "off",
    importMapPruning: "off",
    inAppBrowserSignInHelp: "off",
    jsonRichTextStorage: P(["cms", "canvas,cms", "agent,canvas,cms"], "canvas,cms"),
    keepSVGViewBox: "off",
    layersVirtualization: "on",
    layoutScroll: "off",
    lazyAgentModule: "on",
    lazySiteSettings: "off",
    lazyValueUniques: "off",
    liveZoomStepScaleFactor: "on",
    localCacheSyncWorker: "on",
    localizationProgressSummaries: "off",
    localizationTreeControls: "off",
    localizedLinks: "off",
    locationControl: "off",
    locationTriggerConditions: "on",
    manageBandwidthAddOn: "on",
    mcpDocRecipes: "off",
    mobileAgentChat: "off",
    noNodeSetters: "off",
    objectVariables: "off",
    paneEdgeDoubleClickReset: "on",
    passkeys: "off",
    pasteStyleMatching: "off",
    pathRadiusSmoothing: "on",
    phoneDomainsPage: "on",
    phonePlansPage: "on",
    preloadLoaderScheduling: "on",
    preventVariableDeletion: "on",
    previewAgentPanel: "off",
    previewSharing: "off",
    prioritizeFirstInitializedModulesUpdate: "off",
    projectAuditSkill: "off",
    publishingRecoveryProgress: "off",
    publishPopoverBeforeChecks: "off",
    publishStaleModuleErrors: "off",
    quietCanvasImageUploads: "off",
    raindropSelfDiagnostics: "on",
    rebaseBranches: "off",
    recoverStaleModules: P(["withPagesAndTemplates"], "off"),
    richTextVideoModule: "on",
    sanitizeCodeComponentControlValues: "off",
    scopedComponentElementIds: "on",
    scrollRestoration: "on",
    sharedEnums: "off",
    shopifyIntegration: "off",
    siteAuthRoutes: "off",
    skipValueDedupeScan: "off",
    slackChannelInvite: "off",
    smartComponentResolvesOwnDefaults: "on",
    ssgTreeShakeBarrelImports: "off",
    storePropertyControlsBeforePublish: "off",
    textBalanceRequiresWrap: "off",
    transientLocalModuleTreeData: "off",
    translateAllProgressToast: "on",
    translationTransforms: "off",
    treeStateGroundId: "off",
    treeStoreReadsUpdaterTree: "on",
    ultrafastOpenAI: "on",
    unifiedStackActions: "on",
    usdForInitialCheckout: "off",
    warnDeletedCollections: "off",
    workspaceBandwidthProjectView: "off",
    workspaceSkills: "on",
    yieldOnTap: "off",
    yieldThirdPartyScripts: "on",
  }),
  z = [
    "agentIntegrationProfound",
    "agentIntegrations",
    "canvasTreeCrdtDriver",
    "canvasTreeWeakHolding",
    "cmsDatabase",
    "cmsSandboxRpc",
    "deferNonVisibleModuleEvaluation",
    "fastPreview",
    "formRequiredFieldSchema",
    "granularPermissions",
    "jsonRichTextStorage",
    "lazyAgentModule",
    "lazySiteSettings",
    "noNodeSetters",
    "treeStoreReadsUpdaterTree",
  ];
function Q(e) {
  return z.includes(e);
}
var v = {
    agentAsyncCrdtPreload: "on",
    agentProjectMembers: "on",
    agentRichTextFontsFromDocument: "on",
    agentStaticFiles: "on",
    agentVersionHistory: "on",
    agentVideoVision: "on",
    agentWorkerReleaseRawSnapshot: "on",
    automationSetupSuggestions: "on",
    bulkHierarchyRehydrate: "on",
    canvasPerfImperativeCamera: "on",
    canvasPerfSkipSelectionPostProcess: "on",
    cmsImageSizeBackfill: "on",
    cmsImageSizeBackfillCatchup: "on",
    codeLinkPlugin: "on",
    codingAgentModelSelect: "on",
    debugEditWhileLoadingRuntimeChecks: "on",
    deferNonVisibleModuleEvaluation: "on",
    fastPreview: "on",
    fastPreviewLazy: "on",
    formRequiredFieldSchema: "on",
    jsonRichTextStorage: "agent,canvas,cms",
    layoutScroll: "on",
    localizationTreeControls: "on",
    mcpDocRecipes: "on",
    noNodeSetters: "on",
    pasteStyleMatching: "on",
    prioritizeFirstInitializedModulesUpdate: "on",
    quietCanvasImageUploads: "on",
    recoverStaleModules: "withPagesAndTemplates",
    warnDeletedCollections: "on",
    yieldOnTap: "on",
  },
  T = {
    addViewBox: "on",
    "agent-2026-w49": "on",
    "agent-2026-w50": "on",
    agentChatDesktopNotifications: "on",
    agentFramerConvertTriggers: "on",
    agenticAnalyticsV2: "on",
    agentLiveSiteSettings: "on",
    agentPdfReading: "on",
    agentSettingsHosting: "on",
    agentVersionHistoryFollowup: "on",
    canvasRepeatSelection: "on",
    canvasTreeCrdtDriver: "on",
    clientModuleIds: "on",
    cmsSandboxRpc: "on",
    disableHoverOnMobile: "on",
    imageGeneration: "on",
    localizedLinks: "on",
    mobileAgentChat: "on",
    passkeys: "on",
    projectAuditSkill: "on",
    publishPopoverBeforeChecks: "on",
    textBalanceRequiresWrap: "on",
    translationTransforms: "on",
    workspaceBandwidthProjectView: "on",
  },
  O = {
    agentActivationOffers: { sample: 1, scope: "User", includeEnterprise: !1, variant: "on" },
    agentAsyncCrdtPreload: {
      sample: 1,
      scope: "User",
      includeEnterprise: !0,
      dependencies: ["agentRichTextFontsFromDocument", "agentWorkerReleaseRawSnapshot"],
      variant: "on",
    },
    agentChatSuggestions: { sample: 0.95, scope: "User", includeEnterprise: !1, variant: "on" },
    agentFramerConvertTriggers: {
      sample: 1,
      scope: "Team",
      includeEnterprise: !0,
      channels: ["beta", "stable"],
      variant: "on",
    },
    agenticAnalyticsV2: {
      sample: 1,
      scope: "Team",
      includeEnterprise: !0,
      channels: ["beta", "stable"],
      variant: "on",
    },
    agentNewProjectPrompt: { sample: 0.5, scope: "User", includeEnterprise: !1, variant: "on" },
    aiCreditsOneTimeWithoutAddOn: {
      sample: 0,
      scope: "User",
      includeEnterprise: !1,
      variant: "on",
    },
    bulkHierarchyRehydrate: {
      sample: 0.5,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "on",
    },
    cmsDatabase: {
      sample: 0,
      scope: "Project",
      includeEnterprise: !1,
      dependencies: {
        cmsImageSizeBackfill: "on",
        cmsImageSizeBackfillCatchup: "on",
        cmsSandboxRpc: "on",
        fastPreview: "on",
        warnDeletedCollections: "on",
      },
      variant: "on",
    },
    cmsImageSizeBackfill: {
      sample: 1,
      scope: "Project",
      includeEnterprise: !0,
      channels: ["stable"],
      variant: "on",
    },
    cmsImageSizeBackfillCatchup: {
      sample: 0.1,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      dependencies: { cmsImageSizeBackfill: "on" },
      variant: "on",
    },
    cmsSandboxRpc: {
      sample: 1,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      dependencies: { warnDeletedCollections: "on" },
      variant: "on",
    },
    deferNonVisibleModuleEvaluation: {
      sample: 0.5,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "on",
    },
    imageGeneration: {
      sample: 1,
      scope: "Team",
      includeEnterprise: !0,
      channels: ["beta", "stable"],
      variant: "on",
    },
    inAppBrowserSignInHelp: { sample: 0.5, scope: "Visitor", includeEnterprise: !0, variant: "on" },
    jsonRichTextStorage: {
      sample: 0.1,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "agent,canvas,cms",
    },
    localizationTreeControls: {
      sample: 0.1,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "on",
    },
    mcpDocRecipes: {
      sample: 0.5,
      scope: "User",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "on",
    },
    mobileAgentChat: {
      sample: 1,
      scope: "User",
      includeEnterprise: !1,
      channels: ["beta", "stable"],
      variant: "on",
    },
    noNodeSetters: {
      sample: 0.5,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "on",
    },
    prioritizeFirstInitializedModulesUpdate: {
      sample: 1,
      scope: "User",
      includeEnterprise: !0,
      channels: ["stable"],
      variant: "on",
    },
    slackChannelInvite: { sample: 1, scope: "User", includeEnterprise: !1, variant: "on" },
    ssgTreeShakeBarrelImports: {
      sample: 0.01,
      scope: "Project",
      includeEnterprise: !1,
      channels: ["stable"],
      variant: "on",
    },
    storePropertyControlsBeforePublish: [
      { sample: 1, scope: "Project", includeEnterprise: !1, channels: ["beta"], variant: "on" },
      { sample: 0.5, scope: "Project", includeEnterprise: !1, channels: ["stable"], variant: "on" },
    ],
    usdForInitialCheckout: { sample: 0.5, scope: "User", includeEnterprise: !1, variant: "on" },
    warnDeletedCollections: {
      sample: 1,
      scope: "Project",
      includeEnterprise: !0,
      channels: ["stable"],
      variant: "on",
    },
  };
var k = (e) => {
    let n = document.cookie.match("(^|;) ?" + e + "=([^;]*)(;|$)");
    return n ? n[2] : null;
  },
  ee = (e, n, o, { secure: t, samesite: i, document: r = window.document } = {}) => {
    let s = new Date(Date.now() + 864e5 * o),
      a = [];
    (a.push([encodeURIComponent(e), encodeURIComponent(n)]),
      a.push(["path", "/"]),
      a.push(["expires", s.toUTCString()]),
      t && a.push(["secure", null]),
      i && a.push(["samesite", i]),
      (r.cookie = a.map(([f, l]) => (l === null ? f : `${f}=${l}`)).join(";")));
  };
var F = 4294967296,
  c = {
    ids: { Project: null, Team: null, User: null, Visitor: null },
    isEnterprise: { Project: null, Team: null, User: null, Visitor: null },
    channel: null,
  };
function I(e) {
  let n = e.license.type === "enterpriseSite";
  ((c.isEnterprise.Project = n),
    (c.ids.Project = e.id),
    (c.isEnterprise.Team = e.spaceId ? n : null),
    (c.ids.Team = e.spaceId || null));
}
function A(e) {
  ((c.isEnterprise.User = e.spaces.some((n) => n.license?.type === "enterprise")),
    (c.ids.User = e.id));
}
function j(e) {
  ((c.isEnterprise.Visitor = !1), (c.ids.Visitor = e));
}
function V(e) {
  c.channel = e;
}
function L(e, { sample: n, scope: o, variant: t, includeEnterprise: i, channels: r }) {
  if (r)
    if (c.channel) {
      if (!r.includes(c.channel)) return !1;
    } else return !1;
  let s = c.ids[o],
    a = c.isEnterprise[o];
  if (x(s) || x(a) || (!i && a)) return !1;
  let f = n * F;
  return R(`${e}:${t}:${s}`) < f;
}
function N(e = O) {
  let n = {};
  return (
    Object.keys(e).forEach((o) => {
      if (!e[o]) return;
      let t = g(e[o]) ? e[o] : [e[o]];
      for (let i of t) {
        if (!L(o, i)) continue;
        n[o] = i.variant;
        let r = i.dependencies ?? [];
        if (g(r)) for (let s of r) n[s] = i.variant;
        else Object.assign(n, r);
        break;
      }
    }),
    n
  );
}
if (typeof window < "u") {
  let { framerUser: e } = window;
  e && A(e);
  let n = typeof document < "u" ? k("visitor_id") : null;
  n && j(n);
  let o = d(window);
  o && V(o.channel);
  let t = "framerProject" in window ? window.framerProject : void 0;
  if (m(t) && p(t.id) && t.id && m(t.license)) {
    let { type: i } = t.license;
    if (p(i) && w(i)) {
      let r = m(t.space) && p(t.space.id) ? t.space.id.trim() : void 0;
      I({ id: t.id, license: { type: i }, spaceId: r });
    }
  }
}
var u = new y(J());
u.update(D());
var G = [
  "agentSharedRichTextSchema",
  "agentLazyEvalExportBase",
  "agentWorkerReleaseRawSnapshot",
  "agentRichTextFontsFromDocument",
  "agentAsyncCrdtPreload",
];
function xe() {
  let e = {};
  for (let n of G) e[`experiment_${n}`] = u.isOn(n);
  return e;
}
function E() {
  if (typeof window > "u") return "experiments";
  let e = d(window)?.channel;
  return e ? `experiments-${e}` : "experiments";
}
function U() {
  let e = {};
  if (typeof window > "u") return {};
  let n = d(window);
  if (!n) return e;
  let { channel: o, override: t } = n,
    i = t === "tunnel" && b.isDevelopment;
  return (
    (o === "alpha" || o === "local" || i) && Object.assign(e, v, T),
    o === "beta" && Object.assign(e, v),
    e
  );
}
function W() {
  let e = {};
  try {
    let n = JSON.parse(localStorage[E()] || "{}");
    Object.assign(e, n);
  } catch {}
  return e;
}
function H() {
  if (typeof window > "u") return {};
  if (!q(window)) return {};
  try {
    return JSON.parse(window.experiments);
  } catch {}
  return {};
}
function q(e) {
  return "experiments" in e && p(e.experiments);
}
function K() {
  let e = {};
  if (typeof window > "u") return {};
  for (let n of new URLSearchParams(window?.location.search).getAll("experiment")) {
    let [o, t = "on"] = n.split("=");
    e[o] = t;
  }
  return e;
}
function $() {
  let e = K();
  try {
    let n = { ...JSON.parse(sessionStorage.getItem("experiments") || "{}"), ...e };
    return (
      Object.keys(e).length > 0 && sessionStorage.setItem("experiments", JSON.stringify(n)),
      n
    );
  } catch {
    return e;
  }
}
function J() {
  return { ...S, ...U() };
}
function he({ resetStorage: e, resetSession: n } = {}) {
  if (!(typeof window > "u")) {
    if ((e && localStorage.removeItem(E()), n)) {
      sessionStorage.removeItem("experiments");
      let o = new URL(window.location.href);
      (o.searchParams.delete("experiment"),
        window.history.replaceState(window.history.state, "", o.href));
    }
    u.update({ ...S, ...D() });
  }
}
function D() {
  return { ...N(), ...U(), ...W(), ...H(), ...$() };
}
typeof window < "u" && window.localStorage.removeItem("useThemeLogo");
function Se(e) {
  let n = E(),
    o = {};
  try {
    o = JSON.parse(localStorage[n] || "{}");
  } catch {}
  let t = { ...o, ...e };
  for (let i of h(t)) u.getInitial(i) === t[i] && delete t[i];
  try {
    (Object.keys(t).length === 0
      ? localStorage.removeItem(n)
      : localStorage.setItem(n, JSON.stringify(t)),
      _(h(e)));
  } catch {}
}
function _(e) {
  if (typeof window > "u") return;
  try {
    let t = JSON.parse(sessionStorage.getItem("experiments") || "{}");
    for (let i of e) delete t[i];
    Object.keys(t).length === 0
      ? sessionStorage.removeItem("experiments")
      : sessionStorage.setItem("experiments", JSON.stringify(t));
  } catch {}
  let n = new URL(window.location.href),
    o = n.searchParams.getAll("experiment").filter((t) => !e.some((i) => i === t.split("=")[0]));
  n.searchParams.delete("experiment");
  for (let t of o) n.searchParams.append("experiment", t);
  window.history.replaceState(window.history.state, "", n.href);
}
export {
  Z as a,
  S as b,
  Q as c,
  v as d,
  T as e,
  O as f,
  k as g,
  ee as h,
  R as i,
  u as j,
  xe as k,
  J as l,
  he as m,
  Se as n,
};
//# sourceMappingURL=https://app.framerstatic.com/chunk-G2VRQIW6.mjs.map
