import assert from "node:assert/strict";
import test from "node:test";
import { authApi, menuApi, orderApi } from "../lib/api.ts";
import { addCartLine, remainingQuantity } from "../lib/cart.ts";
import { clearVisit, loadAttempt, restoreVisit, saveAttempt, startVisit, turnoverKey, visitKey } from "../lib/visit.ts";
import { pickupNotification, pickupPhonePattern } from "../../shared/pickup-notification.ts";

const success = data => Response.json({ success: true, data, error: null });
const member = { role: "USER", id: "6e6206c6-1dc2-42bc-b7e7-6c27ef0409ff", username: "cafe", name: "회원" };
const guest = { role: "GUEST" };

test("sends only the selected pickup channel and requires an international number for simulated messages", () => {
  const number = "+821012345678";
  assert.deepEqual(pickupNotification("ORDER_NUMBER", number), { channel: "ORDER_NUMBER" });
  for (const channel of ["SMS", "KAKAO_ALIMTALK"]) {
    assert.deepEqual(pickupNotification(channel, number), { channel, phoneNumber: number });
  }
  // An HTML input pattern matches the whole value, like the Spring validator.
  const valid = new RegExp("^(?:" + pickupPhonePattern + ")$");
  assert.ok(valid.test(number));
  for (const invalid of ["", "01012345678", "+012345678", "+82 10 1234 5678", "+1234567890123456"]) {
    assert.equal(valid.test(invalid), false);
  }
});

test("adds the selected quantity and merges an existing line only when all option IDs match", () => {
  const saved = { key: "latte|hot|milk", menuId: "latte", name: "라테", optionIds: ["hot", "milk"], optionText: "뜨겁게, 귀리", qty: 2 };
  const selection = { menuId: "latte", name: "라테", optionIds: ["milk", "hot"], optionText: "귀리, 뜨겁게", qty: 3 };
  const merged = addCartLine([saved], selection);
  assert.deepEqual(merged, [{ ...saved, qty: 5 }]);
  const noMilk = { ...selection, optionIds: ["hot"], optionText: "뜨겁게" };
  assert.deepEqual(addCartLine(merged, noMilk), [...merged, { ...noMilk, key: "latte|hot" }]);
  assert.equal(saved.qty, 2);
});

test("limits each menu and option combination to 99, including repeated additions", () => {
  const item = { menuId: "latte", name: "라테", optionIds: ["hot"], optionText: "뜨겁게", qty: 97 };
  const lines = addCartLine([], item);
  assert.equal(remainingQuantity(lines, "latte", ["hot"]), 2);
  assert.equal(remainingQuantity(lines, "latte", ["ice"]), 99);
  const full = addCartLine(lines, { ...item, qty: 8 });
  assert.equal(full[0].qty, 99);
  assert.equal(remainingQuantity(full, "latte", ["hot"]), 0);
  assert.equal(addCartLine(full, item), full);
});

test("signs in with Spring credentials and verifies the terminal's new member session", async t => {
  const paths = [];
  const credentials = { id: "cafe", password: " password " };
  t.mock.method(globalThis, "fetch", async (url, init) => {
    paths.push(url);
    assert.equal(init.credentials, "same-origin");
    if (url === "/api/csrf") return success({headerName:"X-CSRF-TOKEN",token:"anonymous-token"});
    if (url === "/api/users/login") {
      assert.deepEqual(JSON.parse(init.body), credentials);
      assert.equal(init.headers.get("X-CSRF-TOKEN"), "anonymous-token");
      return success(member);
    }
    return success(member);
  });
  assert.deepEqual(await authApi.login(credentials), member);
  assert.deepEqual(paths, ["/api/csrf", "/api/users/login", "/api/me"]);
});

test("rejects a failed login or a login whose terminal cookie did not rotate", async t => {
  let invalidCredentials = true;
  t.mock.method(globalThis, "fetch", async url => {
    if (url === "/api/csrf") return success({headerName:"X-CSRF-TOKEN",token:"token"});
    if (url === "/api/me") return success(guest);
    if (invalidCredentials) return Response.json({success:false,error:{code:"UNAUTHORIZED",message:"Invalid credentials"}}, {status:401});
    return success(member);
  });
  const credentials = {id:member.username,password:"password"};
  await assert.rejects(authApi.login(credentials), {code:"UNAUTHORIZED"});
  invalidCredentials = false;
  await assert.rejects(authApi.login(credentials), {code:"SESSION_CHANGED"});
});

test("stops member quotes and new or retried payments when the session expires or changes account", async t => {
  let current = guest;
  let submissions = 0;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "/api/csrf") return success({headerName:"X-CSRF-TOKEN",token:"current-token"});
    if (url === "/api/me") return success(current);
    submissions++;
    assert.equal(init.headers.get("X-Expected-Member-Id"), member.id);
    assert.equal(init.headers.get("X-CSRF-TOKEN"), "current-token");
    return success({});
  });
  const body = {quoteId:"first-quote"};
  for (const account of [guest, {...member, id:"second"}, {...member, role:"EMPLOYEE"}]) {
    current = account;
    await assert.rejects(orderApi.quote([], member.id), {code:"SESSION_CHANGED"});
    await assert.rejects(orderApi.create(body, "same-key", member.id), {code:"SESSION_CHANGED"});
  }
  current = member;
  await assert.rejects(orderApi.create(body, "guest-key", null), {code:"SESSION_CHANGED"});
  assert.equal(submissions, 0);
  await orderApi.quote([], member.id);
  await orderApi.create(body, "same-key", member.id);
  assert.equal(submissions, 2);
});

function mockStorage(t, name) {
  const entries = new Map();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, name);
  Object.defineProperty(globalThis, name, {configurable:true, value: {
    setItem: (key, value) => entries.set(key, value),
    removeItem: key => entries.delete(key),
    getItem: key => entries.get(key) ?? null,
  }});
  t.after(() => descriptor ? Object.defineProperty(globalThis, name, descriptor) : delete globalThis[name]);
}

test("discards a previous visit's saved cart and retry on restoration without disrupting the current customer", t => {
  mockStorage(t, "localStorage");
  mockStorage(t, "sessionStorage");
  const first = startVisit();
  const visit = JSON.stringify({member, lines:["previous cart"]});
  sessionStorage.setItem(visitKey, visit);
  saveAttempt({key:"old", memberId:member.id, body:{quoteId:"previous quote"}});
  assert.deepEqual(restoreVisit(first), {generation:first,stale:false});
  assert.equal(sessionStorage.getItem(visitKey),visit);

  localStorage.setItem(turnoverKey,"next");
  assert.deepEqual(restoreVisit(null),{generation:"next",stale:true});
  assert.equal(sessionStorage.getItem(visitKey),null);
  assert.equal(loadAttempt(),null);
  sessionStorage.setItem(visitKey,"current cart");
  assert.deepEqual(restoreVisit(first),{generation:"next",stale:true});
  assert.equal(sessionStorage.getItem(visitKey),"current cart");
  assert.deepEqual(restoreVisit("next"),{generation:"next",stale:false});
});

test("uses Spring's public UUID catalog and the active session for guest pricing", async t => {
  const requests = [];
  const selections = [{ menuId: "menu", quantity: 2, optionItemIds: ["option"] }];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    assert.equal(init.credentials, "same-origin");
    requests.push(url);
    if (url === "/api/category") return success([{ id: "category", categoryName: "커피", upperCategory: {id:"parent"} }]);
    if (url === "/api/csrf") return success({headerName:"X-CSRF-TOKEN", token:"test"});
    if (url === "/api/me") return success(guest);
    if (url === "/api/orders/quote") {
      assert.deepEqual(JSON.parse(init.body), { items: selections });
      assert.equal(init.headers.has("X-Expected-Member-Id"), false);
      assert.equal(init.headers.get("X-CSRF-TOKEN"),"test");
      return success({ quoteId:"quote" });
    }
    return success([]);
  });
  assert.deepEqual(await menuApi.categories(), [{id:"category", categoryName:"커피", parentId:"parent"}]);
  await menuApi.menus("category");
  await menuApi.popular();
  await menuApi.detail("menu");
  assert.deepEqual(await orderApi.quote(selections, null), { quoteId:"quote" });
  assert.deepEqual(requests, ["/api/category","/api/menu?categoryId=category","/api/menu/popular?limit=5","/api/menu/menu","/api/csrf","/api/me","/api/orders/quote"]);
});

test("reuses the payment request after a lost response; checkout, receipt, cancellation and turnover use same-origin sessions", async t => {
  mockStorage(t, "sessionStorage");

  const body = { quoteId:"quote", orderType:"DINE_IN", payment:{method:"DEBIT_CARD"},
    notification:pickupNotification("KAKAO_ALIMTALK", "+821012345678"), mockResult:"APPROVED" };
  const attempt = { key:"repeat-key", amount:10600, body };
  let submissions = 0;
  const paths = [];
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "/api/csrf") return success({headerName:"X-CSRF-TOKEN",token:"token"});
    if (url === "/api/me") return success(guest);
    paths.push(url);
    assert.equal(init.headers.has("X-Kiosk-Key"),false);
    if (init.method === "POST") assert.equal(init.headers.get("X-CSRF-TOKEN"),"token");
    if (url === "/api/kiosk/orders") {
      assert.equal(init.headers.get("Idempotency-Key"),"repeat-key");
      assert.deepEqual(JSON.parse(init.body),body);
      if (++submissions === 1) throw Error("lost response");
    }
    if (url.endsWith("/cancel")) assert.deepEqual(JSON.parse(init.body),{expectedVersion:2});
    return success({ id:"order" });
  });
  saveAttempt(attempt);
  await assert.rejects(orderApi.create(attempt.body,attempt.key,null));
  const saved = loadAttempt();
  assert.deepEqual(await orderApi.create(saved.body,saved.key,null),{id:"order"});
  await orderApi.detail("order");
  await orderApi.receipt("order");
  await orderApi.cancel("order",2);
  assert.equal(orderApi.streamUrl("order"),"/api/kiosk/orders/order/stream");
  await orderApi.endSession();
  sessionStorage.setItem(visitKey,"previous customer");
  clearVisit();
  assert.equal(loadAttempt(),null);
  assert.equal(sessionStorage.getItem(visitKey),null);
  assert.deepEqual(paths,["/api/kiosk/orders","/api/kiosk/orders","/api/kiosk/orders/order","/api/kiosk/orders/order/receipt","/api/kiosk/orders/order/cancel","/api/logout"]);
});
