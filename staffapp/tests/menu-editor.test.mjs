import assert from "node:assert/strict";
import test from "node:test";
import { adminMenuApi, staffApi } from "../lib/api.ts";
import { groupRow, itemRow, menuWriteAction, menuWriteFromForm } from "../lib/menu-editor.ts";

const milk = { id: "milk", name: "우유", description: "기본", imageUrl: "/milk.jpg", basePrice: 0, sellPrice: 0 };
const removed = { ...milk, id: "removed", name: "두유" };
const group = { id: "milk-group", name: "우유 종류", description: null, imageUrl: "/group.jpg", required: true, multiple: false, items: [milk, removed] };
const menu = { id: "latte", name: "카페라테", categoryId: "coffee", status: "ON_SALE", basePrice: 5000, sellPrice: 4500,
  displayOrder: 3, isPopular: true, description: "라테 설명", imageUrl: "/latte.jpg", optionGroups: [group] };

test("saving one uploaded or cleared image preserves all other images, IDs and prices", () => {
  const fields = new FormData();
  Object.entries({ basePrice: "5000", sellPrice: "4500", status: menu.status,
    "milk-group.name": group.name, "milk-group.required": "on",
    "milk.name": milk.name, "milk.basePrice": "0", "milk.sellPrice": "0",
    "removed.name": removed.name, "removed.basePrice": "0", "removed.sellPrice": "0",
  }).forEach(([key, value]) => fields.set(key, value));
  const original = menuWriteFromForm(menu, [groupRow(group)], fields);
  assert.equal(menuWriteAction(menu, original), "unchanged");
  assert.equal(menuWriteAction(menu, { ...original, status: "SOLD_OUT" }), "status");
  const images = [
    ["imageUrl", body => body],
    ["milk-group.imageUrl", body => body.optionGroups[0]],
    ["milk.imageUrl", body => body.optionGroups[0].items[0]],
  ];
  for (const [field, target] of images) {
    for (const value of ["https://images.example/changed.png", ""]) {
      fields.set(field, value);
      const expected = structuredClone(original);
      target(expected).imageUrl = value || null;
      const updated = menuWriteFromForm(menu, [groupRow(group)], fields);
      assert.deepEqual(updated, expected);
      assert.equal(menuWriteAction(menu, updated), "update");
      assert.equal(menuWriteAction(menu, { ...updated, status: "SOLD_OUT" }), "update");
    }
    fields.delete(field);
  }
});

test("uploads only the selected file with admin session and CSRF and returns the catalog URL", async t => {
  const url = "/api/images/example.png";
  const signal = new AbortController().signal;
  const file = new File(["example"], "sample.png", { type: "image/png" });
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    calls.push(path);
    assert.equal(init.credentials, "same-origin");
    assert.equal(init.signal, signal);
    if (path === "/api/csrf") return Response.json({ success: true, data: { headerName: "X-CSRF-TOKEN", token: "csrf" } });
    assert.equal(init.method, "POST");
    assert.equal(init.headers.get("X-CSRF-TOKEN"), "csrf");
    assert.equal(init.headers.has("Content-Type"), false);
    assert.deepEqual([...init.body.keys()], ["file"]);
    assert.equal(init.body.get("file"), file);
    return Response.json({ success: true, data: { imageUrl: url } });
  });
  assert.deepEqual(await adminMenuApi.uploadImage(file, signal), { imageUrl: url });
  assert.deepEqual(calls, ["/api/csrf", "/api/admin/images"]);
});

test("updates prices and options without erasing existing IDs or unrelated menu metadata", () => {
  const row = groupRow(group);
  const oat = itemRow();
  row.items = [row.items[0], oat];
  const fields = new FormData();
  Object.entries({ basePrice: "5400", sellPrice: "4900", status: "ON_SALE",
    "milk-group.name": "우유 변경", "milk-group.multiple": "on",
    "milk.name": "기본 우유", "milk.basePrice": "10", "milk.sellPrice": "-10",
    [oat.key + ".name"]: "귀리 우유", [oat.key + ".basePrice"]: "600", [oat.key + ".sellPrice"]: "500",
  }).forEach(([key, value]) => fields.set(key, value));
  assert.deepEqual(menuWriteFromForm(menu, [row], fields), {
    categoryId: "coffee", name: "카페라테", imageUrl: "/latte.jpg", description: "라테 설명", isPopular: true, status: "ON_SALE",
    basePrice: 5400, sellPrice: 4900, optionGroups: [{ ...group, name: "우유 변경", required: false, multiple: true,
      items: [{ ...milk, name: "기본 우유", basePrice: 10, sellPrice: -10 },
        { name: "귀리 우유", description: null, imageUrl: null, basePrice: 600, sellPrice: 500 }] }],
  });
});

test("admin login, price replacement and sold-out patch use Spring routes, session and CSRF", async t => {
  const calls = [];
  const ok = data => Response.json({ success: true, data, error: null });
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    assert.equal(init.cache, "no-store");
    calls.push([path, init.method ?? "GET"]);
    if (path === "/api/csrf") return ok({ headerName: "X-CSRF-TOKEN", token: "csrf" });
    if (init.method) assert.equal(init.headers.get("X-CSRF-TOKEN"), "csrf");
    if (path === "/api/admin/login") return ok({ role: "ADMIN" });
    if (path === "/api/admin/menu") return ok([menu]);
    if (path.endsWith("/status")) assert.deepEqual(JSON.parse(init.body), { status: "SOLD_OUT" });
    return ok(menu);
  });
  const signal = new AbortController().signal;
  await staffApi.loginAdmin({ id: "cafe-admin", password: "example" });
  await adminMenuApi.list(signal);
  await adminMenuApi.detail("latte", signal);
  const write = { ...menu };
  delete write.id;
  delete write.displayOrder;
  await adminMenuApi.update(menu.id, write);
  await adminMenuApi.status(menu.id, { status: "SOLD_OUT" });
  assert.deepEqual(calls, [
    ["/api/csrf", "GET"], ["/api/admin/login", "POST"], ["/api/admin/menu", "GET"],
    ["/api/admin/menu/latte", "GET"], ["/api/csrf", "GET"], ["/api/admin/menu/latte", "PUT"],
    ["/api/csrf", "GET"], ["/api/admin/menu/latte/status", "PATCH"],
  ]);
});

test("creates a menu with optional metadata and nested choices without sending editor keys", () => {
  const group = groupRow();
  const choice = group.items[0];
  const fields = new FormData();
  Object.entries({ categoryId: "coffee", name: "  모카  ", description: "", isPopular: "on",
    imageUrl: "/new-menu.png", [group.key + ".imageUrl"]: "/new-group.png", [choice.key + ".imageUrl"]: "/new-choice.png",
    status: "ON_SALE", basePrice: "5200", sellPrice: "4500", [group.key + ".name"]: "우유", [group.key + ".required"]: "on",
    [choice.key + ".name"]: "오트", [choice.key + ".basePrice"]: "600", [choice.key + ".sellPrice"]: "300",
  }).forEach(([key, value]) => fields.set(key, value));
  assert.deepEqual(menuWriteFromForm(null, [group], fields), {
    categoryId: "coffee", name: "모카", description: null, imageUrl: "/new-menu.png", isPopular: true, status: "ON_SALE",
    basePrice: 5200, sellPrice: 4500, optionGroups: [{ name: "우유", required: true, multiple: false, description: null,
      imageUrl: "/new-group.png", items: [{ name: "오트", basePrice: 600, sellPrice: 300, imageUrl: "/new-choice.png", description: null }] }],
  });
});

test("creates, reorders all category menu IDs and deletes through authenticated CSRF writes", async t => {
  const calls = [], category = { id: menu.categoryId, categoryName: "커피", parentId: null };
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/csrf") return Response.json({ success: true, data: { headerName: "X-CSRF-TOKEN", token: "test" } });
    if (path === "/api/category") return Response.json({ success: true, data: [category] });
    assert.equal(init.headers.get("X-CSRF-TOKEN"), "test");
    calls.push([init.method, path, init.body && JSON.parse(init.body)]);
    return Response.json({ success: true, data: init.method === "DELETE" ? null : init.method === "PUT" ? [menu] : menu });
  });
  const create = { name: "모카", categoryId: category.id, basePrice: 5000, sellPrice: 4500, status: "ON_SALE",
    description: null, imageUrl: null, isPopular: false, optionGroups: [] };
  const order = { categoryId: category.id, menuIds: ["sold-out", menu.id, "hidden"] };
  assert.deepEqual(await adminMenuApi.categories(new AbortController().signal), [category]);
  assert.deepEqual(await adminMenuApi.create(create), menu);
  assert.deepEqual(await adminMenuApi.reorder(order), [menu]);
  assert.equal(await adminMenuApi.remove(menu.id), null);
  assert.deepEqual(calls, [["POST", "/api/admin/menu", create], ["PUT", "/api/admin/menu/display-order", order],
    ["DELETE", "/api/admin/menu/latte", undefined]]);
});
