import assert from "node:assert/strict";
import test from "node:test";
import { adminMenuApi } from "../lib/api.ts";
import { parentChoices } from "../lib/category-editor.ts";

test("the parent picker excludes the edited subtree and existing cycles by ID", () => {
  const categories = [
    { id: "coffee", categoryName: "커피", parentId: null },
    { id: "latte", categoryName: "라테", parentId: "coffee" },
    { id: "iced", categoryName: "아이스", parentId: "latte" },
    { id: "tea", categoryName: "차", parentId: null },
    { id: "other-latte", categoryName: "라테", parentId: "tea" },
    { id: "cycle", categoryName: "기존 오류", parentId: "cycle" },
  ];
  assert.deepEqual(parentChoices(categories, "coffee").map(c => c.id), ["tea", "other-latte"]);
  assert.deepEqual(parentChoices(categories, "latte").map(c => c.id), ["coffee", "tea", "other-latte"]);
});

test("category mutations send the Spring DTO and CSRF token with each request", async t => {
  const mutations = [];
  let csrfRequests = 0;
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/csrf") {
      csrfRequests++;
      return Response.json({ success: true, data: { headerName: "X-CSRF-TOKEN", token: String(csrfRequests) } });
    }
    assert.equal(init.headers.get("X-CSRF-TOKEN"), String(mutations.length + 1));
    const body = init.body && JSON.parse(init.body);
    mutations.push([init.method, path, body]);
    return Response.json({ success: true, data: body ? { id: "item", ...body } : null });
  });
  const root = { categoryName: "라테", parentId: null };
  const moved = { categoryName: "우유 커피", parentId: "coffee" };
  assert.deepEqual(await adminMenuApi.createCategory(root), { id: "item", ...root });
  assert.deepEqual(await adminMenuApi.updateCategory("item", moved), { id: "item", ...moved });
  assert.equal(await adminMenuApi.removeCategory("item"), null);
  assert.deepEqual(mutations, [
    ["POST", "/api/admin/category", root], ["PUT", "/api/admin/category/item", moved],
    ["DELETE", "/api/admin/category/item", undefined],
  ]);
});
