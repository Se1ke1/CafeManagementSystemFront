import assert from "node:assert/strict";
import test from "node:test";
import { menuApi, orderApi } from "../lib/api.ts";

const success = (data) => Response.json({ success: true, data, error: null });
const coffeeId = "00000000-0000-4000-8000-000000000005";
const espressoId = "00000000-0000-4000-8000-000000000006";

test("reads categories and menus through the same-origin Spring proxy", async (t) => {
  const categories = [
    { id: coffeeId, categoryName: "Coffee", parentId: null },
    { id: espressoId, categoryName: "Espresso", parentId: coffeeId },
  ];
  const latte = { id: 2, categoryId: coffeeId, name: "Latte", price: 4000, status: "ACTIVE", soldOut: false, displayOrder: 1 };
  const menus = [latte, { ...latte, id: 3, categoryId: 1, name: "Legacy latte" }];
  t.mock.method(globalThis, "fetch", async (path) => {
    if (path === "/api/category") return success(categories);
    if (path === "/api/menu") return success(menus);
    assert.fail(`Unexpected request ${path}`);
  });
  assert.deepEqual(await menuApi.categories(), categories);
  assert.deepEqual(await menuApi.menus(), menus);
});

test("projects the Spring category entity and its nested parent to the contract", async (t) => {
  const coffee = { id: coffeeId, categoryName: "Coffee", upperCategory: null, state: true };
  const espresso = { id: espressoId, categoryName: "Espresso", upperCategory: coffee, state: true };
  t.mock.method(globalThis, "fetch", async () => success([coffee, espresso]));
  assert.deepEqual(await menuApi.categories(), [
    { id: coffeeId, categoryName: "Coffee", parentId: null },
    { id: espressoId, categoryName: "Espresso", parentId: coffeeId },
  ]);
});

test("rejects malformed category identifiers, names and parents", async (t) => {
  const category = { id: coffeeId, categoryName: "Coffee", parentId: null };
  const fetch = t.mock.method(globalThis, "fetch");
  for (const invalid of [
    { id: 1, name: "Coffee" },
    { ...category, id: "1" },
    { ...category, categoryName: "" },
    { ...category, parentId: 1 },
    { ...category, parentId: "all", upperCategory: null },
    { id: coffeeId, categoryName: "Coffee" },
    { id: coffeeId, categoryName: "Coffee", upperCategory: {} },
  ]) {
    fetch.mock.mockImplementation(async () => success([invalid]));
    await assert.rejects(menuApi.categories(), { code: "INVALID_RESPONSE" });
  }
});

test("rejects fieldless menu lists", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch");
  fetch.mock.mockImplementation(async () => success({}));
  await assert.rejects(menuApi.menus(), { code: "INVALID_RESPONSE" });
  fetch.mock.mockImplementation(async () => success([{ id: 1 }]));
  await assert.rejects(menuApi.menus(), { code: "INVALID_RESPONSE" });
});

test("preserves Spring error codes and messages, including failures returned with HTTP 200", async (t) => {
  const error = { code: "FORBIDDEN", message: "Access denied" };
  for (const status of [403, 200]) {
    const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(
      { success: false, data: null, error }, { status },
    ));
    await assert.rejects(menuApi.menus(), { ...error, status });
    fetch.mock.restore();
  }
});

test("rejects malformed responses and preserves a non-JSON proxy error status", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([]));
  await assert.rejects(menuApi.categories(), { code: "INVALID_RESPONSE" });
  fetch.mock.mockImplementation(async () => new Response("Bad gateway", { status: 502 }));
  await assert.rejects(menuApi.categories(), { status: 502 });
});

test("uses the CSRF header and session for order writes through the proxy", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    calls.push(path);
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/csrf") return success({ headerName: "X-CSRF-TOKEN", token: "sample" });
    assert.equal(init.method, "POST");
    assert.equal(new Headers(init.headers).get("X-CSRF-TOKEN"), "sample");
    return Response.json({ success: false, data: null, error: { code: "NOT_FOUND", message: "Missing" } }, { status: 404 });
  });
  await assert.rejects(orderApi.cancel("42"), { code: "NOT_FOUND" });
  assert.deepEqual(calls, ["/api/csrf", "/api/orders/42/cancel"]);
});

test("keeps the existing checkout payload and order number until the order API migrates", async (t) => {
  const payload = { orderType: "TAKE_OUT", items: [{ menuId: 2, quantity: 1, optionItemIds: [4] }], paymentMethod: "MOBILE" };
  const order = {
    id: 10, orderNo: "A017", orderType: "TAKE_OUT", status: "RECEIVED",
    totalAmount: 4000, paymentMethod: "MOBILE", createdAt: "2026-12-04T05:11:00Z",
    items: [{ menuName: "Latte", quantity: 1, unitPrice: 4000, lineAmount: 4000, optionSummary: "Oat" }],
  };
  t.mock.method(globalThis, "fetch", async (path, init) => {
    if (path === "/api/csrf") return success({ headerName: "X-CSRF-TOKEN", token: "sample" });
    assert.equal(path, "/api/orders");
    assert.equal(init.method, "POST");
    assert.deepEqual(JSON.parse(init.body), payload);
    return success(order);
  });
  assert.deepEqual(await orderApi.create(payload), order);
});
