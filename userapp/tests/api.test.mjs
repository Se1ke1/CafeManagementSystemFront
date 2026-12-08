import assert from "node:assert/strict";
import test from "node:test";
import { authApi, cartApi, menuApi, orderApi } from "../lib/api.ts";

const success = (data) => Response.json({ success: true, data, error: null });

test("member order streams resync on open, handle valid changes in hidden tabs and close with the page", async t => {
  const orderId = "00000000-0000-4000-8000-000000000010";
  const event = { orderId, orderNo: "00000010", version: 2, status: "PREPARING", occurredAt: "2026-12-09T01:02:03Z" };
  const connections = [];
  class Source extends EventTarget {
    static OPEN = 1;
    static CLOSED = 2;
    readyState = 0;
    constructor(url) { super(); this.url = url; connections.push(this); }
    close() { this.readyState = Source.CLOSED; }
  }
  const tab = new EventTarget();
  const doc = new EventTarget();
  doc.visibilityState = "hidden";
  let tick;
  tab.setInterval = fn => { tick = fn; return 1; };
  tab.clearInterval = () => { tick = null; };
  for (const [key, value] of Object.entries({ EventSource: Source, window: tab, document: doc })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => { if (original) Object.defineProperty(globalThis, key, original); else delete globalThis[key]; });
  }
  const updates = [];
  const stop = orderApi.watch(orderId, change => updates.push(change), () => false);
  await Promise.resolve();
  const [source] = connections;
  assert.equal(source.url, "/api/users/orders/" + orderId + "/stream");
  source.readyState = Source.OPEN;
  source.dispatchEvent(new Event("open"));
  const send = data => source.dispatchEvent(new MessageEvent("order-changed", { data }));
  send('not JSON');
  send(JSON.stringify({ ...event, orderId: "00000000-0000-4000-8000-000000000099" }));
  send(JSON.stringify({ ...event, version: 0 }));
  send(JSON.stringify(event));
  assert.deepEqual(updates, [undefined, undefined, event]);
  doc.visibilityState = "visible";
  tick();
  assert.equal(updates.length, 3);
  source.close();
  tick();
  assert.equal(connections.length, 2);
  assert.equal(updates.length, 4);
  stop();
  assert.equal(connections[1].readyState, Source.CLOSED);
  assert.equal(tick, null);
  const stopHistory = orderApi.watch(undefined, () => {}, () => false);
  assert.equal(connections.at(-1).url, "/api/users/orders/stream");
  stopHistory();
});
const coffeeId = "00000000-0000-4000-8000-000000000005";
const espressoId = "00000000-0000-4000-8000-000000000006";
const latte = {
  id: "00000000-0000-4000-8000-000000000010", categoryId: coffeeId, name: "Latte",
  imageUrl: "https://cafe.example/latte.png", basePrice: 5000, sellPrice: 4500,
  status: "ON_SALE", isPopular: true, displayOrder: 1,
};
const oat = {
  id: "00000000-0000-4000-8000-000000000012", name: "Oat", description: null,
  imageUrl: null, basePrice: 0, sellPrice: -300,
};
const milk = {
  id: "00000000-0000-4000-8000-000000000011", name: "Milk", description: null,
  imageUrl: null, required: true, multiple: false, items: [oat],
};
const detail = { ...latte, description: null, optionGroups: [milk] };

test("uses Spring's username field id and preserves the raw password", async (t) => {
  const account = { id: coffeeId, username: "customer", name: "회원", role: "USER" };
  const credentials = { id: "customer", password: " password " };
  const writes = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/csrf") return success({ headerName: "X-Session-Csrf", token: "example" });
    if (path === "/api/me") return success({ role: "GUEST" });
    assert.equal(init.method, "POST");
    assert.equal(init.headers.get("X-Session-Csrf"), "example");
    writes.push([path, init.body && JSON.parse(init.body)]);
    return success(path === "/api/logout" ? null : account);
  });
  assert.deepEqual(await authApi.me(), { role: "GUEST" });
  assert.deepEqual(await authApi.register({ ...credentials, name: "회원" }), account);
  assert.deepEqual(await authApi.login(credentials), account);
  await authApi.logout();
  assert.deepEqual(writes, [
    ["/api/users/register", { ...credentials, name: "회원" }],
    ["/api/users/login", credentials],
    ["/api/logout", undefined],
  ]);
});

test("a customer switch between preparing and submitting a cart prevents the write", async (t) => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async path => {
    calls.push(path);
    if (path === "/api/csrf") return success({ headerName: "X-CSRF-TOKEN", token: "example" });
    if (path === "/api/me") return success({ id: espressoId, username: "other", name: "다른 회원", role: "USER" });
    assert.fail("Cart write must belong to the currently signed-in member");
  });
  await assert.rejects(cartApi.replace({ expectedVersion: 1, items: [] }, coffeeId), { code: "SESSION_CHANGED" });
  assert.deepEqual(calls, ["/api/csrf", "/api/me"]);
});

test("reads categories and menus through the same-origin Spring proxy", async (t) => {
  const categories = [
    { id: coffeeId, categoryName: "Coffee", parentId: null },
    { id: espressoId, categoryName: "Espresso", parentId: coffeeId },
  ];
  const soldOut = { ...latte, id: "00000000-0000-4000-8000-000000000013", status: "SOLD_OUT" };
  const hidden = { ...latte, id: "00000000-0000-4000-8000-000000000014", status: "HIDDEN" };
  t.mock.method(globalThis, "fetch", async (path) => {
    if (path === "/api/category") return success(categories);
    if (path === "/api/menu") return success([latte, hidden, soldOut]);
    if (path === `/api/menu?categoryId=${espressoId}`) return success([]);
    if (path === "/api/menu/popular?limit=5") return success([latte, hidden]);
    if (path === `/api/menu/${latte.id}`) return success(detail);
    assert.fail(`Unexpected request ${path}`);
  });
  assert.deepEqual(await menuApi.categories(), categories);
  assert.deepEqual(await menuApi.menus(), [latte, soldOut]);
  assert.deepEqual(await menuApi.menus(espressoId), []);
  assert.deepEqual(await menuApi.popular(), [latte]);
  assert.deepEqual(await menuApi.detail(latte.id), detail);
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

test("rejects malformed menu lists and invalid prices or status", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch");
  fetch.mock.mockImplementation(async () => success({}));
  await assert.rejects(menuApi.menus(), { code: "INVALID_RESPONSE" });
  for (const invalid of [{ id: 1 }, { ...latte, id: 12 }, { ...latte, basePrice: -1 },
    { ...latte, status: "ACTIVE" }, { ...latte, sellPrice: 1.5 }]) {
    fetch.mock.mockImplementation(async () => success([invalid]));
    await assert.rejects(menuApi.menus(), { code: "INVALID_RESPONSE" });
  }
});

test("reads empty option groups and rejects malformed detail before it reaches the sheet", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => success({ ...detail, optionGroups: [] }));
  assert.deepEqual((await menuApi.detail(latte.id)).optionGroups, []);
  for (const invalid of [latte, { ...detail, optionGroups: null }, { ...detail, optionGroups: [
    { ...milk, items: [] },
  ] }, { ...detail, optionGroups: [{ ...milk, items: [{ ...oat, sellPrice: "300" }] }] }]) {
    fetch.mock.mockImplementation(async () => success(invalid));
    await assert.rejects(menuApi.detail(latte.id), { code: "INVALID_RESPONSE" });
  }
});

test("handles a menu becoming sold out or hidden between list and detail", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => success({ ...detail, status: "SOLD_OUT" }));
  assert.equal((await menuApi.detail(latte.id)).status, "SOLD_OUT");
  fetch.mock.mockImplementation(async () => success({ ...detail, status: "HIDDEN" }));
  await assert.rejects(menuApi.detail(latte.id), { status: 404 });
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

const instant = "2026-12-04T05:11:00Z";
const payment = { method: "MOBILE_PAY", provider: "KAKAO_PAY" };
const snapshot = {
  menuId: latte.id, menuName: "Latte", quantity: 2, basePrice: 5000, sellPrice: 4500,
  unitBaseAmount: 5500, unitSellAmount: 4800, lineBaseAmount: 11000, lineSellAmount: 9600,
  selectedOptions: [{ groupId: milk.id, groupName: "Milk", optionItemId: oat.id,
    optionItemName: "Oat", basePrice: 500, sellPrice: 300 }],
};
const summary = {
  id: latte.id, orderNo: "A017", status: "RECEIVED", orderType: "TAKE_OUT", version: 1,
  createdAt: instant, updatedAt: instant, items: [snapshot], totalBaseAmount: 11000, totalSellAmount: 9600,
};
const purchased = {
  ...summary,
  payment: { id: oat.id, status: "PAID", selection: payment, amount: 9600, paidAt: instant, refundedAt: null },
  notificationChannel: "ORDER_NUMBER",
};
const receipt = { receiptId: espressoId, issuedAt: instant, order: purchased };
const member = { id: coffeeId, role: "USER", name: "회원", username: "user" };

test("paginates the current member's order snapshots using the server cursor verbatim", async (t) => {
  const cursor = "2026-12-04T05:11:00.001Z+cursor/=";
  let page = { items: [summary], nextCursor: cursor };
  const paths = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/me") return success(member);
    paths.push(path);
    return success(page);
  });
  assert.deepEqual(await orderApi.history(member.id), page);
  page = { items: [], nextCursor: null };
  assert.deepEqual(await orderApi.history(member.id, cursor, 20), page);
  assert.deepEqual(paths, ["/api/users/orders", "/api/users/orders?" + new URLSearchParams({ cursor, limit: "20" })]);
  page = { items: [{ ...summary, version: 0 }], nextCursor: null };
  await assert.rejects(orderApi.history(member.id), { code: "INVALID_RESPONSE" });
  page = { items: [], nextCursor: null };
  await assert.rejects(orderApi.history(oat.id), { code: "SESSION_CHANGED" });
});

test("refreshes all visible history rows after staff updates, retaining the next page cursor", async (t) => {
  const rows = Array.from({ length: 103 }, (_, i) => ({
    ...summary, id: "00000000-0000-4000-8000-" + String(i).padStart(12, "0"),
    status: i === 100 ? "PREPARING" : "COMPLETED", version: i === 100 ? 2 : 4,
  }));
  t.mock.method(globalThis, "fetch", async (path) => {
    if (path === "/api/me") return success(member);
    if (path === "/api/users/orders?limit=100") return success({ items: rows.slice(0, 100), nextCursor: "page2" });
    assert.equal(path, "/api/users/orders?cursor=page2&limit=2");
    return success({ items: rows.slice(100, 102), nextCursor: "page3" });
  });
  assert.deepEqual(await orderApi.recentHistory(member.id, 102), { items: rows.slice(0, 102), nextCursor: "page3" });
});

test("uses the observed order version, member check and CSRF token for cancellation", async (t) => {
  const base = "/api/users/orders/" + purchased.id;
  const state = { orderId: purchased.id, orderNo: "A017", status: "RECEIVED", version: 1, updatedAt: instant, message: "접수" };
  const cancelled = { ...state, status: "CANCELLED", version: 2, message: "취소 완료" };
  const body = { expectedVersion: 1, reason: "메뉴 변경" };
  const calls = [];
  let result = state;
  t.mock.method(globalThis, "fetch", async (path, init) => {
    calls.push(path);
    if (path === "/api/csrf") return success({ headerName: "X-CSRF-TOKEN", token: "sample" });
    if (path === "/api/me") return success(member);
    if (path === base + "/status") return success(result);
    assert.equal(path, base + "/cancel");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.get("X-CSRF-TOKEN"), "sample");
    assert.deepEqual(JSON.parse(init.body), body);
    return success(cancelled);
  });
  assert.deepEqual(await orderApi.status(purchased.id, member.id), state);
  assert.deepEqual(await orderApi.cancelMember(purchased.id, body, member.id), cancelled);
  assert.deepEqual(calls, [base + "/status", "/api/me", "/api/csrf", "/api/me", base + "/cancel"]);
  result = { ...state, orderId: oat.id };
  await assert.rejects(orderApi.status(purchased.id, member.id), { code: "INVALID_RESPONSE" });
  calls.length = 0;
  await assert.rejects(orderApi.cancelMember(purchased.id, body, oat.id), { code: "SESSION_CHANGED" });
  assert.deepEqual(calls, ["/api/csrf", "/api/me"]);
});

test("places the quoted order with the same body and idempotency key on retry", async (t) => {
  const payload = { quoteId: oat.id, orderType: "TAKE_OUT", payment, notification: { channel: "ORDER_NUMBER" } };
  let writes = 0;
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/csrf") return success({ headerName: "X-CSRF-TOKEN", token: "sample" });
    if (path === "/api/me") return success(member);
    assert.equal(path, "/api/users/orders");
    assert.equal(init.method, "POST");
    assert.equal(init.headers.get("Idempotency-Key"), milk.id);
    assert.equal(init.headers.get("X-CSRF-TOKEN"), "sample");
    assert.deepEqual(JSON.parse(init.body), payload);
    if (++writes === 1) throw new TypeError("Connection closed");
    return success(purchased);
  });
  await assert.rejects(orderApi.create(payload, milk.id, member.id), TypeError);
  assert.deepEqual(await orderApi.create(payload, milk.id, member.id), purchased);
});

test("reads a receipt by order UUID through the member session and rejects inconsistent payments or IDs", async (t) => {
  let body = receipt;
  const responses = t.mock.method(globalThis, "fetch", async path => {
    if (path === "/api/me") return success(member);
    assert.equal(path, "/api/users/orders/" + purchased.id + "/receipt");
    return success(body);
  });
  assert.deepEqual(await orderApi.receipt(purchased.id, member.id), receipt);
  body = { ...receipt, order: { ...purchased, id: oat.id } };
  await assert.rejects(orderApi.receipt(purchased.id, member.id), { code: "INVALID_RESPONSE" });
  body = { ...receipt, order: { ...purchased, payment: { ...purchased.payment, amount: 1 } } };
  await assert.rejects(orderApi.receipt(purchased.id, member.id), { code: "INVALID_RESPONSE" });
  responses.mock.mockImplementation(async path => path === "/api/me" ? success({ role: "GUEST" }) : success(receipt));
  await assert.rejects(orderApi.receipt(purchased.id, member.id), { code: "SESSION_CHANGED" });
});
