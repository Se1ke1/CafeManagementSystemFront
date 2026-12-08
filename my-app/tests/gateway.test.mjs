import assert from "node:assert/strict";
import test from "node:test";
import { GET, POST } from "../app/api/kiosk/[...path]/route.ts";

function request(method, cookie, body = '{"mockResult":"APPROVED"}') {
  return {
    method, nextUrl: new URL("https://terminal.local/api/"), signal: new AbortController().signal,
    cookies: { get: name => name === "CAFE_KIOSK_SESSION" && cookie ? { value: cookie } : undefined },
    headers: new Headers({ Cookie: "JSESSIONID=web-session", "X-CSRF-TOKEN": "token", "Idempotency-Key": "retry" }),
    text: async () => body,
  };
}
const ctx = (...path) => ({ params: Promise.resolve({ path }) });

function configureDeviceKey(t) {
  const previous = process.env.CAFE_KIOSK_KEY;
  process.env.CAFE_KIOSK_KEY = "fixture-device";
  t.after(() => {
    if (previous === undefined) delete process.env.CAFE_KIOSK_KEY;
    else process.env.CAFE_KIOSK_KEY = previous;
  });
}

test("uses the configured device key only for kiosk orders and preserves the terminal session on retries", async t => {
  configureDeviceKey(t);
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({ route: new URL(url).pathname, headers: options.headers });
    return new Response("{}", { headers: { "Set-Cookie": "JSESSIONID=visit-1; Path=/; HttpOnly" } });
  });
  const token = await GET(request("GET"), ctx("session", "csrf"));
  assert.match(token.headers.get("Set-Cookie"), /^CAFE_KIOSK_SESSION=visit-1;.*HttpOnly/);
  assert.equal(calls[0].headers.get("Cookie"), null);
  assert.equal(calls[0].headers.get("X-Kiosk-Key"), null);
  await POST(request("POST", "visit-1"), ctx("session", "orders", "quote"));
  await POST(request("POST", "visit-1"), ctx("orders"));
  assert.deepEqual(calls.map(c => c.route), ["/app/csrf", "/app/orders/quote", "/app/kiosk/orders"]);
  assert.equal(calls[1].headers.get("X-Kiosk-Key"), null);
  assert.equal(calls[2].headers.get("X-Kiosk-Key"), "fixture-device");
  assert.equal(calls[1].headers.get("X-Expected-Member-Id"), null);
  assert.equal(calls[2].headers.get("X-Expected-Member-Id"), null);
  assert.equal(calls[2].headers.get("Cookie"), "JSESSIONID=visit-1");
  assert.equal(calls[2].headers.get("X-CSRF-TOKEN"), "token");
  assert.equal(calls[2].headers.get("Idempotency-Key"), "retry");
  const logout = await POST(request("POST", "visit-1"), ctx("session", "logout"));
  assert.match(logout.headers.get("Set-Cookie"), /^CAFE_KIOSK_SESSION=; Max-Age=0;/);
});

test("forwards the expected member ID to Spring only for quotes and order creation", async t => {
  configureDeviceKey(t);
  const memberId = "84c0e4ba-c214-4141-863c-f2f40c102e46";
  const orderId = "13905328-cc36-447c-8e2a-f03dfcc0ee48";
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push([new URL(url).pathname, options.headers.get("X-Expected-Member-Id")]);
    return Response.json({});
  });
  const memberRequest = method => {
    const req = request(method, "member-session");
    req.headers.set("X-Expected-Member-Id", memberId);
    return req;
  };
  await POST(memberRequest("POST"), ctx("session", "orders", "quote"));
  await POST(memberRequest("POST"), ctx("orders"));
  await GET(memberRequest("GET"), ctx("session", "me"));
  await POST(memberRequest("POST"), ctx("orders", orderId, "cancel"));
  assert.deepEqual(calls, [
    ["/app/orders/quote", memberId],
    ["/app/kiosk/orders", memberId],
    ["/app/me", null],
    [`/app/kiosk/orders/${orderId}/cancel`, null],
  ]);
});

test("rotates only the kiosk cookie on customer login and ends that member session at handoff", async t => {
  const credentials = JSON.stringify({ id: "customer", password: " cafe " });
  const customer = { id: "c3218780-d176-4bee-95f7-87d9f6eed8dc", username: "customer", name: "회원", role: "USER" };
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const route = new URL(url).pathname;
    calls.push([route, options.headers.get("Cookie")]);
    if (route === "/app/users/login") {
      assert.equal(options.body, credentials);
      assert.equal(options.headers.get("X-CSRF-TOKEN"), "token");
      assert.equal(options.headers.get("X-Kiosk-Key"), null);
      return Response.json({ success: true, data: customer, error: null }, {
        headers: { "Set-Cookie": "JSESSIONID=member-rotated; Path=/; HttpOnly" },
      });
    }
    return Response.json({ success: true, data: null, error: null });
  });

  const login = await POST(request("POST", "guest-session", credentials), ctx("session", "users", "login"));
  assert.deepEqual((await login.json()).data, customer);
  assert.deepEqual(login.headers.getSetCookie(), [
    "CAFE_KIOSK_SESSION=member-rotated; Path=/api; HttpOnly; SameSite=Lax; Secure",
  ]);
  await GET(request("GET", "member-rotated"), ctx("session", "me"));
  const logout = await POST(request("POST", "member-rotated"), ctx("session", "logout"));
  assert.deepEqual(logout.headers.getSetCookie(), [
    "CAFE_KIOSK_SESSION=; Max-Age=0; Path=/api; HttpOnly; SameSite=Lax; Secure",
  ]);
  await GET(request("GET"), ctx("session", "me"));
  assert.deepEqual(calls, [
    ["/app/users/login", "JSESSIONID=guest-session"],
    ["/app/me", "JSESSIONID=member-rotated"],
    ["/app/logout", "JSESSIONID=member-rotated"],
    ["/app/me", null],
  ]);
});
