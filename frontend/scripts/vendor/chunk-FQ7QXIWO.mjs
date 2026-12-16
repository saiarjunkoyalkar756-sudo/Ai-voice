import { a as n } from "./chunk-VHM6VGZB.mjs";
import { a as l } from "./chunk-FUQZY6JN.mjs";
import { a as o } from "./chunk-B6DPCWXW.mjs";
import { a as s } from "./chunk-7AP73KYB.mjs";
import { a as i } from "./chunk-HZLWYBUG.mjs";
var p = "/projects/new";
function a(e = {}) {
  let t = new URLSearchParams();
  return (
    e.collectionId &&
      e.collectionId !== "recent" &&
      e.collectionId !== "personal" &&
      e.collectionId !== "favorites" &&
      t.set("folder", e.collectionId),
    e.spaceId && t.set("team", e.spaceId),
    e.duplicateFrom
      ? (t.set("duplicate", e.duplicateFrom),
        e.duplicateVersion && t.set("duplicateVersion", e.duplicateVersion.toString()),
        e.duplicateType && t.set("duplicateType", e.duplicateType))
      : t.set("duplicate", "starter-template-empty-site"),
    i.isLocal && t.get("duplicate") === "starter-template-empty-site" && t.delete("duplicate"),
    e.via && t.set("via", e.via),
    e.startScreen && t.set("startScreen", ""),
    `${p}?${t.toString()}`
  );
}
function b(e, t = {}) {
  let r = e.space.scope !== "user" ? e.space.id : void 0,
    c;
  return (
    s(e) ? (c = "recent") : e.collection && (c = e.collection.id),
    a({ ...t, duplicateFrom: e.id, spaceId: r, collectionId: c })
  );
}
function g(e, t) {
  return o.put(`/web/v2/projects/${e}`, t);
}
function y(e, t, r) {
  return o.put(`/web/projects/${e}/favorite`, t, r);
}
async function w(e, t = !1) {
  let r = a(e);
  t ? n(r) : l(r);
}
async function F(e) {
  return o.delete(`/web/projects/${e}/acl/me`);
}
async function I(e) {
  return o.delete(`/web/projects/${e}`);
}
export { a, b, g as c, y as d, w as e, F as f, I as g };
//# sourceMappingURL=https://app.framerstatic.com/chunk-FQ7QXIWO.mjs.map
