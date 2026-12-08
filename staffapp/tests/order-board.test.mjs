import assert from "node:assert/strict";
import test from "node:test";
import { staffApi } from "../lib/api.ts";
import { applyKitchenState, NEXT_STATUS } from "../lib/order-board.ts";

const id = "00000000-0000-4000-8000-000000000010";
const received = {
  id, createdAt: "2026-12-09T01:00:00Z", status: "RECEIVED", version: 1, totalSellAmount: 10600,
  items: [{ menuName: "라테", quantity: 2, optionSummary: "차갑게, 귀리 우유, 샷" }],
};
const other = { ...received, id: "00000000-0000-4000-8000-000000000011" };
const success = (data) => Response.json({ success: true, data, error: null });

test("moves only the acknowledged ticket through the active board and drops it after handoff", () => {
  let board = [received, other];
  for (const [status, version] of [["PREPARING", 2], ["READY", 3], ["COMPLETED", 4]]) {
    assert.equal(NEXT_STATUS[board[0].status], status);
    board = applyKitchenState(board, { orderId: id, status, version, updatedAt: received.createdAt });
    if (status !== "COMPLETED") assert.deepEqual(board, [{ ...received, status, version }, other]);
  }
  assert.deepEqual(board, [other]);
  const newer = { ...received, status: "READY", version: 3 };
  assert.deepEqual(applyKitchenState([newer], { orderId: id, status: "PREPARING", version: 2 }), [newer]);
  assert.deepEqual(applyKitchenState([received], { orderId: id, status: "CANCELLED", version: 2 }), []);
});

test("reads every board page and sends Spring the ticket version and CSRF token when starting preparation", async (t) => {
  const signal = new AbortController().signal;
  const base = "/api/manager/orders";
  const paths = [];
  t.mock.method(globalThis, "fetch", async (path, init) => {
    paths.push(path);
    assert.equal(init.signal, signal);
    assert.equal(init.credentials, "same-origin");
    if (path === base + "?limit=100") return success({ items: [received], nextCursor: "page+2" });
    if (path === base + "?limit=100&cursor=page%2B2") return success({ items: [other], nextCursor: null });
    if (path === "/api/csrf") return success({ headerName: "X-CSRF-TOKEN", token: "sample" });
    assert.equal(path, base + "/" + id + "/status");
    assert.equal(init.method, "PATCH");
    assert.equal(init.headers.get("X-CSRF-TOKEN"), "sample");
    assert.deepEqual(JSON.parse(init.body), { expectedVersion: 1, status: "PREPARING" });
    return success({ orderId: id, status: "PREPARING", version: 2, updatedAt: received.createdAt });
  });
  const [ticket, second] = await staffApi.orders(signal);
  assert.deepEqual([ticket, second], [received, other]);
  const state = await staffApi.changeStatus(ticket.id, { expectedVersion: ticket.version, status: NEXT_STATUS[ticket.status] }, signal);
  assert.deepEqual(applyKitchenState([ticket, second], state), [{ ...received, status: "PREPARING", version: 2 }, other]);
  assert.equal(paths.length, 4);
});
