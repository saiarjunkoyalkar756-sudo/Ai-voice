import {
  B as Be,
  b as Fe,
  bc as Ne,
  cc as Oe,
  n as We,
  vb as Ge,
  wb as ze,
} from "./chunk-6JI63KXR.mjs";
import { r as Ve, u as $e } from "./chunk-UIJ6ZDQT.mjs";
import { x as De } from "./chunk-Z3BZ4FB6.mjs";
import { a as te } from "./chunk-XUYCPFVD.mjs";
import { da as xe } from "./chunk-3PT373L4.mjs";
import { a as Re } from "./chunk-3TSJGKZO.mjs";
import { a as Le, b as Ue, c as qe, d as Te, e as Ee } from "./chunk-R5B6UBBR.mjs";
import { y as B, z as Ce } from "./chunk-R2CSXCNU.mjs";
import { W as ge, hm as W, tl as Me } from "./chunk-ML2TCIPN.mjs";
import { b as ke, c as je } from "./chunk-WEGW22EL.mjs";
import {
  $d as x,
  Ap as ye,
  Dp as Pe,
  Rp as D,
  dj as A,
  hj as ue,
  ij as me,
  kb as ae,
  kd as de,
  kj as he,
  se as pe,
  te as b,
} from "./chunk-URVEOWDR.mjs";
import { A as le } from "./chunk-XNBMGWO2.mjs";
import { a as He } from "./chunk-I3W65GJU.mjs";
import { ka as $ } from "./chunk-HD7ADGLN.mjs";
import { q as we } from "./chunk-HNNMYLNO.mjs";
import { c as Se } from "./chunk-FQ7QXIWO.mjs";
import { a as Ae } from "./chunk-VHM6VGZB.mjs";
import { a as i } from "./chunk-B6DPCWXW.mjs";
import { a as Ie } from "./chunk-5THC5LPC.mjs";
import { f as F } from "./chunk-HWM4VY5Q.mjs";
import { b as ve } from "./chunk-IQHFL3FP.mjs";
import { a as V } from "./chunk-F7276LDB.mjs";
import { k as ce } from "./chunk-5W6CTXDC.mjs";
import { a as L } from "./chunk-7YPPWLDH.mjs";
import { b as fe } from "./chunk-UF2F6AK6.mjs";
import { a as ie, b as E } from "./chunk-WRBBN7SY.mjs";
import { a as M } from "./chunk-RNHTTH2C.mjs";
import { j as ne } from "./chunk-G2VRQIW6.mjs";
import { b as be } from "./chunk-TZKD73DV.mjs";
import { a as re } from "./chunk-2FCXHKEL.mjs";
import { a as T } from "./chunk-SWYZG2NI.mjs";
import { b as S } from "./chunk-6IU4XTYT.mjs";
import { j as ee } from "./chunk-ZXPZRVKN.mjs";
import { b as k, p as j } from "./chunk-ARJ7WQTJ.mjs";
import { b as se, c as oe } from "./chunk-4JY5UMT2.mjs";
import { a as Z } from "./chunk-GLASEPUO.mjs";
import { e as w } from "./chunk-WLHSDIGQ.mjs";
function Rt(n) {
  let e = be(),
    t = new URL(e.app);
  return (
    (t.protocol = t.protocol === "http:" ? "ws:" : "wss:"),
    (t.pathname = `/projects/${n}/socket`),
    t.href
  );
}
function _e() {
  Ae("https://www.framer.com/downloads/");
}
var Ke = w(T(), 1),
  lt = {
    type: "add",
    variant: "info",
    action: { title: "Install", onClick: _e },
    primaryText: "Use latest desktop app",
    secondaryText: "to sample colors.",
    key: "install-desktop-app",
    duration: 5e3,
    showCloseButton: "never",
  };
function Ut({ channel: n, toast: e }) {
  (0, Ke.useEffect)(() => {
    if (!n) return;
    let t,
      s = {
        async sampleColor() {
          if (window.EyeDropper) {
            t?.abort();
            let r = new AbortController();
            t = r;
            let a = new window.EyeDropper();
            try {
              return {
                color: (
                  await a.open({ signal: r.signal }).catch((p) => {
                    if (p?.name === "AbortError") return { sRGBHex: void 0 };
                    throw p;
                  })
                ).sRGBHex,
              };
            } finally {
              t === r && (t = void 0);
            }
          }
          return (e(lt), {});
        },
      },
      o = te.on(n).register(s);
    return () => {
      (t?.abort(), o());
    };
  }, [n, e]);
}
var R = w(T(), 1);
var m = w(re(), 1),
  U = "link",
  Je = ["*"];
function G(n) {
  return `computed-link-${n}`;
}
var hs = R.default.memo(function ({
  control: e,
  controlKey: t,
  controlProp: s,
  onChange: o,
  onContextMenu: r,
  sortable: a,
  traitTypeKeys: d,
  deleteEnabled: p,
  deleteTitle: P,
  onDelete: C,
  supportsVariables: I = !1,
  supportsComputedValues: O = !1,
  supportsFetchDataValues: H = !1,
  nodeIds: _,
}) {
  let u = fe(),
    K = (0, R.useMemo)(() => _ ?? [], [_]),
    Ze = (0, R.useMemo)(() => Be(t || le()), [t]),
    { value: h } = s,
    l = b(h) || A(h) ? h : ie,
    y = (c) => {
      (o(t, (f) => ({ ...f, value: c }), K), Fe(l, c));
    },
    q = (c) => {
      let { defaultValue: f } = e;
      return k(f) ? f : c;
    },
    et = () => {
      let c = q();
      j(c) && y(c);
    },
    tt = () => {
      y(void 0);
    },
    st = u.scheduler.wrapHandler((c) => {
      let f = e.title || L(t),
        pt = k(l) ? l : q("");
      u.beginUndoGroup();
      let X = Me({ engine: u, scopeId: c, type: U, name: f, initialValue: pt });
      (X && y(X), u.endUndoGroup());
    }),
    J = u.scheduler.wrapHandler(() => {
      b(l) && y(void 0);
    }),
    ot = u.scheduler.wrapHandler(() => {
      let c = de({ type: "link", value: A(h) ? h : void 0 }),
        f = pe("link", c, []);
      return (Y(f), f);
    }),
    Y = u.scheduler.wrapHandler((c) => {
      (y(c), xe.navigation.presentPopout(G(t)));
    }),
    rt = a ? void 0 : e.title || L(t),
    Q = q(),
    it = !x(l) && !A(l),
    nt = Ge(u, l),
    at = mt(u, l),
    dt = k(Q) && A(h) && !he(h, me({ url: Q }));
  return (0, m.jsx)(De, {
    title: rt,
    onContextMenu: r,
    onResetToDefault: et,
    resetToDefaultEnabled: dt,
    variableType: W[U],
    allowedFileTypes: Je,
    variableCreationType: U,
    onCreateVariable: st,
    onRemoveDynamicValue: J,
    dynamicValue: b(h) ? h : null,
    onSelectVariable: y,
    traitTypeKeys: d,
    withReorderControl: a,
    reorderColumnCount: 2,
    deleteEnabled: p,
    deleteTitle: P,
    onDelete: C,
    supportsVariables: I,
    supportsComputedValues: O,
    computedValuePopoutId: G(t),
    onSelectComputedValue: Y,
    supportsFetchDataValues: H,
    onSelectFetchDataValue: ot,
    children: b(l)
      ? (0, m.jsx)(We, {
          title: e.title || L(t),
          value: l,
          outputControl: e,
          expectedType: W[U],
          allowedFileTypes: Je,
          popoutId: G(t),
          onRemove: J,
          onChangeDynamicValue: y,
          nodeIds: K,
          supportsComputedValues: O,
          supportsFetchDataValues: H,
          controlReferenceInfo: void 0,
        })
      : (0, m.jsx)($e, {
          id: Ze,
          sortable: a,
          popout: (0, m.jsx)(ze, {
            link: E(l) ? void 0 : l,
            onChange: y,
            supportsVariables: I,
            supportsPageLinks: ut(u),
            supportsSlugVariables: I,
          }),
          navigationTitle: "Link",
          displayDivider: !0,
          title: E(l) ? "Add\u2026" : nt,
          previewWithoutWrapper: !0,
          preview: (0, m.jsx)(ct, { icon: at }),
          onDelete: A(l) ? tt : void 0,
          titleColor: it ? V.inputLabel : void 0,
        }),
  });
});
function ct({ icon: n }) {
  return (0, m.jsx)("span", {
    style: { display: "flex", marginLeft: 3, color: V.popupButtonPreviewIconBackground },
    children: n ?? (0, m.jsx)(Ve, { type: "link" }),
  });
}
function ut(n) {
  if (!ve(n)) return !0;
  let { scopeType: e } = n.stores.scopeStore;
  switch (e) {
    case "CanvasPage":
    case "DesignPage":
      return !1;
    default:
      return !0;
  }
}
function mt(n, e) {
  if (!ue(e)) return;
  let { webPageId: t, pathVariables: s } = e;
  if (!s) return;
  let o = n.tree.getNodeWithTrait(t, ae);
  if (!o) return;
  let r = n.componentLoader.dataForIdentifier(o.dataIdentifier);
  if (!r) return;
  let a = r.annotations?.framerSlug;
  if (!a) return;
  let d = s[a];
  if (!x(d)) return;
  let p = D(ye, a);
  if (d.id === p) return (0, m.jsx)(Oe, {});
  let P = D(Pe, a);
  if (d.id === P) return (0, m.jsx)(Ne, {});
}
function z(n) {
  return `${n.ownerType}::${n.key}`;
}
var Ye = class {
  constructor(e) {
    this.api = e;
    this.assetUpdatesEmitter.emit({});
  }
  api;
  assetUpdatesEmitter = new S();
  currentAssets = new Map();
  lastUpdatedAt = void 0;
  #t = 0;
  #e = 0;
  get latestUpdateTimestamp() {
    return this.lastUpdatedAt;
  }
  #s = new ge({
    delay: 16,
    maxDelay: 64,
    task: async () => {
      let e = ++this.#t,
        t = this.lastUpdatedAt,
        s = await this.api.getAssets({ updatedFrom: t });
      e < this.#e ||
        (t !== void 0 && this.lastUpdatedAt === void 0) ||
        ((this.#e = e),
        t === void 0 ? this.updateAll(s.assets) : this.updatePartial(s.assets),
        s.lastUpdatedAt && (this.lastUpdatedAt = s.lastUpdatedAt));
    },
  });
  assetUpdatesStream = this.assetUpdatesEmitter.newStream;
  async refresh() {
    this.#s.debounce();
  }
  async refreshFully() {
    ((this.lastUpdatedAt = void 0), await this.refresh());
  }
  updateAll(e) {
    ((this.currentAssets = new Map(e.map((t) => [z(t), t]))),
      this.assetUpdatesEmitter.emit({ assets: Array.from(this.currentAssets.values()) }));
  }
  updatePartial(e) {
    for (let t of e) this.currentAssets.set(z(t), t);
    this.assetUpdatesEmitter.emit({ assets: Array.from(this.currentAssets.values()) });
  }
  addAssets(e) {
    this.updatePartial(e);
  }
  deleteProjectAssets(e) {
    let t = !1;
    for (let s of e) t ||= this.currentAssets.delete(z({ ownerType: "project", key: s }));
    t && this.assetUpdatesEmitter.emit({ assets: Array.from(this.currentAssets.values()) });
  }
  uploadAsset = async (e) => {
    if (!this.api.uploadAsset) throw Error("Asset service is read only");
    let t = await this.api.uploadAsset(e);
    return (await this.refresh(), t);
  };
  duplicateAssets = async (e, t) => {
    if (!this.api.duplicateAssets) throw Error("Asset service is read only");
    let s = await this.api.duplicateAssets(e, t);
    return (this.addAssets(s), s);
  };
  async duplicateModuleAssets(e, t, s) {
    if (!this.api.duplicateModuleAssets) throw Error("Asset service is read only");
    let o = await this.api.duplicateModuleAssets(e, t, s);
    return (this.addAssets(o), o);
  }
  async duplicateWorkspaceAssets(e, t) {
    if (!this.api.duplicateWorkspaceAssets) throw Error("Asset service is read only");
    let s = await this.api.duplicateWorkspaceAssets(e, t);
    this.addAssets(s);
  }
  getAssetByFilename(e) {
    for (let t of this.currentAssets.values()) if (ce(t) === e) return t;
  }
};
var Qe = class {
  constructor(e, t) {
    this.api = e;
    this.socket = t;
    t.onMessage(async (s) => {
      if (s.type !== "moduleEvents" || !this.emitter.hasStreams()) return;
      let o = await Promise.all(
        s.value.events.map(async (r) => {
          switch (r.type) {
            case "delete":
              return r;
            case "save":
              return { type: "save", module: await e.getModule({ moduleId: r.id }) };
            default:
              oe(r);
          }
        })
      );
      this.emitter.emit({ events: o });
    });
  }
  api;
  socket;
  emitter = new S();
  notify(e) {
    this.socket.send({ type: "moduleEvents", value: { events: e } });
  }
  async create(e) {
    let t = await this.api.createModule(e);
    return (this.notify([{ type: "save", id: t.id, saveId: t.saveId }]), t);
  }
  async delete(e) {
    (await this.api.deleteModule(e), this.notify([{ type: "delete", id: e.moduleId }]));
  }
  async restore(e) {
    let t = await this.api.restoreModule(e);
    return (this.notify([{ type: "save", id: t.id, saveId: t.saveId }]), t);
  }
  async getModuleDependencies(e) {
    return this.api.getModuleDependencies(e);
  }
  async list(e) {
    return this.api.listModules(e);
  }
  async listNamespaces() {
    return this.api.listNamespaces();
  }
  async listPublishedModules(e) {
    return this.api.listPublishedModules(e);
  }
  async lookUpModules(e) {
    return this.api.lookUpModules(e);
  }
  async publish(e) {
    return this.api.publishModule(e);
  }
  async promoteSaves(e) {
    let t = await this.api.promoteModuleSaves(e);
    return (this.notify(t.data.map((s) => ({ type: "save", id: s.id, saveId: s.saveId }))), t);
  }
  async save(e) {
    let t = await this.api.saveModule(e);
    return (this.notify([{ type: "save", id: t.id, saveId: t.saveId }]), t);
  }
  async saveBatch(e) {
    let t = await this.api.saveModules(e);
    return (this.notify(t.data.map((s) => ({ type: "save", id: s.id, saveId: s.saveId }))), t);
  }
  async update(e) {
    let t = await this.api.updateModule(e);
    return (this.notify([{ type: "save", id: t.id, saveId: t.saveId }]), t);
  }
  moduleEventsStream(e) {
    return this.emitter.newStream(e);
  }
  async createNamespace(e) {
    return this.api.createNamespace(e);
  }
};
var g = w(T(), 1);
async function Xe(n, e, t) {
  let s = `upload${Math.random()}`;
  try {
    t({
      type: "add",
      key: s,
      variant: "progress",
      primaryText: "Uploading remote file\u2026",
      duration: 1 / 0,
      showCloseButton: "never",
    });
    let o = await i.post(n, { url: e });
    return (
      t({
        type: "add",
        key: s,
        variant: "success",
        primaryText: "Your file",
        secondaryText: "has been uploaded.",
        duration: 1e4,
        moveToTop: !0,
      }),
      o
    );
  } catch (o) {
    throw (
      t({
        type: "add",
        key: s,
        variant: "error",
        primaryText: "Error uploading file.",
        secondaryText: "Please try again.",
        duration: 3e4,
        moveToTop: !0,
      }),
      o
    );
  }
}
var v = ee("useAPI"),
  N = class {
    constructor(e, t, s = M) {
      this.socket = e;
      this.projectId = t;
      this.dispatch = s;
    }
    socket;
    projectId;
    dispatch;
    apiBaseURL = Z().api;
    wait(e) {
      i.wait(e);
    }
    getACL() {
      let e = ne.isOn("granularPermissions")
        ? `/web/v2/projects/${this.projectId}/acl`
        : `/web/projects/${this.projectId}/acl/`;
      return i
        .get(e, { contentCollaboratorEnabled: !0 })
        .then(({ users: t, invites: s, accessRequests: o }) => {
          let r = t.map((d) => ({
              ...d,
              kind: "user",
              role: d.role,
              permissions: d.grants ? we(d.grants) : d.permissions,
            })),
            a = s.map((d) => ({ ...d, kind: "invite", role: d.role, permissions: d.permissions }));
          return (
            this.dispatch({
              type: "resetACL",
              acl: [...r, ...a],
              accessRequests: o.map((d) => ({ ...d, kind: "accessRequest" })),
            }),
            r
          );
        })
        .catch((t) => {
          v.error("Failed to get ACL:", t);
        });
    }
    setInitialProject(e) {
      e.then((t) => {
        this.dispatch({ type: "setProject", project: t });
      }).catch((t) => v.error("Failed to set initial project:", t));
    }
    getProject() {
      i.get(`/web/projects/${this.projectId}`, { includeAiCreditLimit: "true" })
        .then((e) => {
          this.dispatch({ type: "setProject", project: e });
        })
        .catch((e) => v.error("Failed to get project:", e));
    }
    async pollProject({ intervalMillis: e, attempts: t, stopCondition: s }) {
      let o = await Re(this.projectId, { intervalMillis: e, attempts: t, stopCondition: s });
      return (
        o.status === 0 &&
          (this.dispatch({ type: "setProject", project: o.project }),
          this.notifyProjectChange("metadata")),
        o
      );
    }
    async invite(e) {
      return this.addInvitee(await Le(this.projectId, e));
    }
    async inviteV2(e) {
      let t = this.addInvitee(await Ue(this.projectId, e));
      return (t.status === 0 && this.getACL(), t);
    }
    addInvitee(e) {
      return (
        e.status === 0 &&
          (this.dispatch({ type: "updateACL", acl: [e.aclEntry] }),
          this.notifyProjectChange("acl")),
        e
      );
    }
    checkInvite(e) {
      return qe(this.projectId, e);
    }
    async removeInvite({ id: e }) {
      (await i.deleteRaw(`/web/projects/${this.projectId}/invites/${e}`),
        this.notifyProjectChange("acl"),
        this.getACL());
    }
    async updateUserPermissions(e) {
      let t = await Te(this.projectId, e);
      return (t.status === 0 && (this.notifyProjectChange("acl"), this.getACL()), t);
    }
    checkUserPermissionsUpdate(e) {
      return Ee(this.projectId, e);
    }
    grantsWrites = new Map();
    updateUserGrants({ userId: e, grants: t, baseRevisionId: s }) {
      let o = this.grantsWrites.get(e);
      if (o) return ((o.pending = t), o.done);
      let r = { pending: t, baseRevisionId: s, done: Promise.resolve() };
      return (
        this.grantsWrites.set(e, r),
        (r.done = this.sendGrants(e, r).finally(() => this.grantsWrites.delete(e))),
        r.done
      );
    }
    async sendGrants(e, t) {
      for (; t.pending;) {
        let s = t.pending;
        t.pending = void 0;
        try {
          let o = await i.put(`/web/v2/projects/${this.projectId}/grants/${e}`, {
            grants: s,
            baseRevisionId: t.baseRevisionId,
          });
          ((t.baseRevisionId = o.revisionId),
            this.dispatch({
              type: "updateUserGrants",
              userId: e,
              grants: o.grants,
              grantsRevisionId: o.revisionId,
            }),
            this.notifyProjectChange("acl"));
        } catch (o) {
          if (!(o instanceof Ie && o.status === 409)) throw o;
          t.pending = void 0;
          let r = await this.getACL();
          t.baseRevisionId = r?.find((a) => a.user.id === e)?.grantsRevisionId ?? null;
        }
      }
    }
    async requestAccess(e) {
      let t = await He(e);
      return (this.notifyProjectChange("acl"), t);
    }
    async grantProjectAccessRequest({ id: e }) {
      let t = await ke(e);
      return (t.status === 0 && (this.notifyProjectChange("acl"), this.getACL()), t);
    }
    async denyProjectAccessRequest({ id: e }) {
      let t = await je(e);
      return (t.status === 0 && (this.notifyProjectChange("acl"), this.getACL()), t);
    }
    async forceRefreshACL() {
      (this.notifyProjectChange("acl"), await this.getACL());
    }
    async removeUserPermissions({ id: e }) {
      (await i.deleteRaw(`/web/projects/${this.projectId}/acl/${e}`),
        this.notifyProjectChange("acl"),
        this.getACL());
    }
    async updateProject(e, t = !0) {
      t && this.dispatch({ type: "updateProject", changes: e });
      try {
        (await Se(this.projectId, e), this.getProject(), this.notifyProjectChange("metadata"));
      } catch (s) {
        throw (v.error("Failed to update project:", s), s);
      }
    }
    async getAssets(e = {}) {
      let { updatedFrom: t } = e,
        s = `/web/v2/projects/${this.projectId}/assets/`;
      if (t) {
        let r = new URLSearchParams({ updatedFrom: t });
        s += `?${r.toString()}`;
      }
      let o = await i.get(s);
      if (!Array.isArray(o.assets)) {
        let r = new Error("malformed /projects/./assets/ response");
        throw (v.reportError(r, o), r);
      }
      return o;
    }
    async uploadAsset(e, { maxFileSize: t, onExceedsCustomMaxSize: s, onToast: o = M } = {}) {
      let r = new URL(`/web/projects/${this.projectId}/assets`, this.apiBaseURL).href,
        a = await $({
          endpoint: r,
          fieldName: "file",
          file: e,
          onToast: o,
          customMaxSize: t,
          onExceedsCustomMaxSize: s,
        });
      return (a && this.notifyProjectChange("assets"), a);
    }
    async uploadUserAsset(e, { maxFileSize: t, onExceedsCustomMaxSize: s, onToast: o = M } = {}) {
      let r = new URL("/web/users/assets", this.apiBaseURL).href;
      return $({
        endpoint: r,
        fieldName: "file",
        file: e,
        onToast: o,
        customMaxSize: t,
        onExceedsCustomMaxSize: s,
      });
    }
    async uploadAssetByURL(e, t = M) {
      let s = await Xe(`/web/projects/${this.projectId}/assets/fetch`, e, t);
      return (s && this.notifyProjectChange("assets"), s);
    }
    async duplicateAssets(e, t) {
      if (this.projectId === t)
        return (v.warn("Attempted to duplicate assets for current project"), []);
      let s = await i.post(`/web/projects/${this.projectId}/assets/duplicate`, {
        sourceProjectId: t,
        keys: e,
      });
      return (s && this.notifyProjectChange("assets"), s.assets);
    }
    async duplicateWorkspaceAssets(e, t) {
      let s = await i.post(`/web/projects/${this.projectId}/assets/duplicate`, {
        sourceTeamId: t,
        keys: e,
      });
      return (s && this.notifyProjectChange("assets"), s.assets);
    }
    async duplicateModuleAssets(e, t, s) {
      let o = { moduleId: e, saveId: t };
      s && s.length > 0 && (o.keys = s);
      let r = await i.post(`/web/projects/${this.projectId}/assets/duplicate-module`, o);
      return (r && this.notifyProjectChange("assets"), r.assets);
    }
    async deleteAssets(e) {
      let t = await i.delete(`/web/projects/${this.projectId}/assets/batch`, { keys: e });
      return (this.notifyProjectChange("assetsInvalidated"), t);
    }
    async createModule(e) {
      let t = new FormData();
      return (
        await this.addModuleRequestToForm(e, t),
        await i.postRaw("/modules/v1/modules/", t).then((o) => o.json())
      );
    }
    async deleteModule({ moduleId: e }) {
      await i.deleteRaw(`/modules/v1/modules/${e}${this.modulesCopyOnWriteParam()}`);
    }
    async restoreModule({ moduleId: e, name: t }) {
      let s = {};
      return (t !== void 0 && (s.name = t), await i.post(`/modules/v1/modules/${e}/restore`, s));
    }
    async getModule({ moduleId: e, saveId: t }) {
      let s;
      return (
        t ? (s = `/modules/v1/modules/${e}/saves/${t}`) : (s = `/modules/v1/modules/${e}`),
        i.get(s)
      );
    }
    async getModuleDependencies({ moduleId: e, saveId: t }) {
      return i.get(`/modules/v1/modules/${e}/saves/${t}/dependencies/`);
    }
    async listModules({ types: e } = {}) {
      let t = new URLSearchParams();
      if (e) for (let o of e) t.append("type", o);
      return await i.get(`/modules/v1/modules/?${t.toString()}`, { projectId: this.projectId });
    }
    async listNamespaces() {
      return await i.get("/modules/v1/namespaces/");
    }
    async createNamespace(e) {
      return await i.post("/modules/v1/namespaces/", e);
    }
    async listPublishedModules({ namespace: e }) {
      let t = `/modules/v1/modules/namespaces/${encodeURIComponent(e)}/published/`;
      return await i.get(t);
    }
    async lookUpModules(e) {
      return i.post("/modules/v1/modules/batch/lookup/?respectIncludeStatus=true", e);
    }
    async publishModule({ namespace: e, name: t, ...s }) {
      let o = `/modules/v1/namespaces/${encodeURIComponent(e)}/published/${encodeURIComponent(t)}`;
      return await i.post(o, s);
    }
    async updateModule({ moduleId: e, ...t }) {
      return await i.post(`/modules/v1/modules/${e}${this.modulesCopyOnWriteParam()}`, t);
    }
    async saveModule(e) {
      let t = new FormData();
      return (
        await this.addModuleRequestToForm(e, t),
        await i
          .postRaw(`/modules/v1/modules/${e.moduleId}/saves/${this.modulesCopyOnWriteParam()}`, t)
          .then((o) => o.json())
      );
    }
    async saveModules({ batch: e }) {
      let t = new FormData();
      for (let o of e) {
        let r = F({ batch: !0 });
        (r && (await r), await this.addModuleRequestToForm(o, t));
      }
      return await i
        .postRaw(`/modules/v1/modules/batch/saves/${this.modulesCopyOnWriteParam()}`, t)
        .then((o) => o.json());
    }
    async promoteModuleSaves({ promotions: e }) {
      return i.post("/modules/v1/modules/batch/promote-saves/", {
        ownerId: this.projectId,
        ownerType: "project",
        promotions: e,
        skipOwnerMismatch: !0,
      });
    }
    async addModuleRequestToForm(e, t) {
      let { files: s, ...o } = e,
        r = t.getAll("metadata").length;
      (B && window.CompressionStream && (o.transferEncoding = "gzip"),
        t.append(
          "metadata",
          JSON.stringify({
            ...o,
            projectId: this.projectId,
            files: s.map(({ content: a, bytes: d, ...p }) => p),
          })
        ));
      for (let a of s) {
        let d = F({ batch: !0 });
        d && (await d);
        let p = a.content ?? a.bytes;
        se(!j(p), "File needs content or bytes");
        let P = p;
        if (B) {
          P = await Ce(p);
          let C = p.length - P.size,
            I = (C / p.length) * 100;
          v.debug("Saved", C, "bytes", `(${I.toFixed(1)}%)`, "compressing", a.name);
        }
        t.append(`files[${r}]`, new File([P], a.name));
      }
    }
    modulesCopyOnWriteParam() {
      return `?copyOnWrite=${this.projectId}`;
    }
    async requestAgentScreenshot(e) {
      return i.post("/web/agents/screenshot", e);
    }
    async getFileList() {
      return i.getRaw(`/web/vekter/projects/${this.projectId}/files`);
    }
    async getFile(e) {
      return i.getRaw(`/web/vekter/projects/${this.projectId}/files/${e}`);
    }
    async saveFile(e, t) {
      let s = new FormData(),
        o = new File([t], e, { type: "text/plain" });
      return (
        s.set("file", o),
        i.postRaw(`/web/vekter/projects/${this.projectId}/files/${e}`, s, void 0)
      );
    }
    async deleteFile(e) {
      return i.deleteRaw(`/web/vekter/projects/${this.projectId}/files/${e}`);
    }
    async getBuildOutput(e) {
      return i.getRaw(`/web/projects/${this.projectId}/files/${e}`);
    }
    async listPhotos(e) {
      return i.get("/web/unsplash/photos", e);
    }
    async searchPhotos(e) {
      return i.get("/web/unsplash/search/photos", e);
    }
    async getRandomPhoto(e) {
      return i.get("/web/unsplash/photos/random", e);
    }
    async downloadPhoto(e) {
      return i.get(`/web/unsplash/photos/${e.id}/download`);
    }
    async checkControlRequest() {
      return i.get("/auth/analysis/account-sharing");
    }
    async takeControl(e) {
      return i.post("/auth/analysis/account-sharing/take-control", e);
    }
    async linkUserAttachmentAssetToProject(e) {
      (await i.post(`/web/projects/${this.projectId}/assets/duplicate-from-user`, { keys: [e] })) &&
        this.notifyProjectChange("assets");
    }
    notifyProjectChange(e) {
      this.socket.send({ type: "notifyProjectChange", value: { scope: e } });
    }
  };
function Qs(n, e, t) {
  let s = (0, g.useMemo)(() => new N(n, e.projectId, t), [n, e.projectId, t]);
  (0, g.useEffect)(() => {
    s.getACL();
  }, [s]);
  let o = (0, g.useRef)(e);
  return (
    (o.current = e),
    (0, g.useEffect)(
      () =>
        n.onMessage((r) => {
          let a = o.current;
          if (r.type === "join") {
            if (a.aclById[r.id]) return;
          } else if (r.type === "welcome") {
            if (a.acl.length === 0) return;
            let d = !1;
            for (let p of a.activeIds)
              if (!a.aclById[p]) {
                d = !0;
                break;
              }
            if (!d) return;
          } else return;
          s.getACL();
        }),
      [s, n]
    ),
    s
  );
}
export { Ut as a, hs as b, Ye as c, Qe as d, N as e, Qs as f, Rt as g };
//# sourceMappingURL=https://app.framerstatic.com/chunk-R5NU4LB7.mjs.map
