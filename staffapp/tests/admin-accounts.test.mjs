import assert from "node:assert/strict";
import test from "node:test";
import { adminAccountsApi, ApiError } from "../lib/api.ts";

test("staff lists start without a cursor and reuse the role and opaque cursor on the next page", async t => {
  const signal = new AbortController().signal;
  const cursor = "next+/=&";
  const pages = [{ items: [], nextCursor: cursor }, { items: [], nextCursor: null }];
  let calls = 0;
  t.mock.method(globalThis, "fetch", async (path, init) => {
    const url = new URL(path, "http://localhost");
    assert.equal(url.pathname, "/api/admin/accounts");
    assert.equal(url.searchParams.get("limit"), "20");
    assert.equal(url.searchParams.get("role"), "EMPLOYEE");
    assert.equal(url.searchParams.get("cursor"), calls ? cursor : null);
    assert.equal(init.signal, signal);
    assert.equal(init.cache, "no-store");
    return Response.json({ success: true, data: pages[calls++] });
  });
  const first = await adminAccountsApi.list("EMPLOYEE", null, signal);
  assert.deepEqual(first, pages[0]);
  assert.deepEqual(await adminAccountsApi.list("EMPLOYEE", first.nextCursor, signal), pages[1]);
});

test("staff writes use the account UUID and send Spring DTOs and a fresh CSRF token", async t => {
  const account = { id: "account-uuid", username: "shift-a", name: "오전", role: "EMPLOYEE" };
  const create = { id: account.username, name: account.name, password: "test fixture", role: "EMPLOYEE" };
  const requests = [];
  let tokens = 0;
  t.mock.method(globalThis, "fetch", async (path, init) => {
    assert.equal(init.credentials, "same-origin");
    if (path === "/api/csrf") {
      return Response.json({ success: true, data: { headerName: "X-CSRF-TOKEN", token: String(++tokens) } });
    }
    assert.equal(init.headers.get("X-CSRF-TOKEN"), String(requests.length + 1));
    requests.push([path, init.method, init.body && JSON.parse(init.body)]);
    return Response.json({ success: true, data: init.method === "DELETE" ? null : account });
  });
  assert.deepEqual(await adminAccountsApi.create(create), account);
  await adminAccountsApi.update(account.id, { name: "오후" });
  await adminAccountsApi.update(account.id, { password: "replacement" });
  assert.equal(await adminAccountsApi.deactivate(account.id), null);
  const path = "/api/admin/accounts";
  assert.deepEqual(requests, [
    [path, "POST", create],
    [path + "/account-uuid", "PATCH", { name: "오후" }],
    [path + "/account-uuid", "PATCH", { password: "replacement" }],
    [path + "/account-uuid", "DELETE", undefined],
  ]);
});

test("the unfiltered list surfaces Spring access errors with the HTTP status", async t => {
  t.mock.method(globalThis, "fetch", async path => {
    assert.equal(new URL(path, "http://localhost").searchParams.has("role"), false);
    return Response.json({ success: false, error: { message: "관리자 권한이 필요합니다." } }, { status: 403 });
  });
  await assert.rejects(adminAccountsApi.list("", null, new AbortController().signal),
    err => err instanceof ApiError && err.status === 403 && err.message === "관리자 권한이 필요합니다.");
});
