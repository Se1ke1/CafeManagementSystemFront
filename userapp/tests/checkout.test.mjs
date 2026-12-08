import assert from "node:assert/strict";
import test from "node:test";
import { loadAttempt, storeAttempt } from "../lib/checkout-attempt.ts";
import { customerReturnPath, paymentSelection } from "../lib/order-display.ts";

const id = "12345678-1234-4567-8890-123456789abc";

test("recovers the original pending payload and key only for its owner, until the receipt is opened", () => {
  const rows = new Map();
  const original = Object.getOwnPropertyDescriptor(globalThis, "sessionStorage");
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: {
    getItem: key => rows.get(key) ?? null,
    setItem: (key, value) => rows.set(key, value),
    removeItem: key => rows.delete(key),
  } });
  try {
    const body = { quoteId: id, payment: paymentSelection("TOSS_PAY"), notification: { channel: "ORDER_NUMBER" },
      orderType: "TAKE_OUT", mockResult: "APPROVED" };
    const attempt = { body, key: id, amount: 10600 };
    storeAttempt("member-a", attempt);
    assert.deepEqual(loadAttempt("member-a"), attempt);
    assert.equal(loadAttempt("member-b"), null);
    storeAttempt("member-a", { ...attempt, orderId: id });
    assert.equal(loadAttempt("member-a").orderId, id);
    storeAttempt("member-a", null);
    assert.equal(loadAttempt("member-a"), null);
  } finally {
    if (original) Object.defineProperty(globalThis, "sessionStorage", original);
    else delete globalThis.sessionStorage;
  }
});

test("maps card and mobile payment selections and restricts receipt login return links to order UUIDs", () => {
  for (const method of ["DEBIT_CARD", "CREDIT_CARD"]) assert.deepEqual(paymentSelection(method), { method });
  for (const provider of ["KAKAO_PAY", "TOSS_PAY"]) {
    assert.deepEqual(paymentSelection(provider), { method: "MOBILE_PAY", provider });
  }
  assert.equal(customerReturnPath("/order/" + id), "/order/" + id);
  assert.equal(customerReturnPath("/orders"), "/orders");
  for (const path of ["/order/A017", "/order/", "//outside.test", "/order/" + id + "/.."]) {
    assert.equal(customerReturnPath(path), "/order-type");
  }
});
