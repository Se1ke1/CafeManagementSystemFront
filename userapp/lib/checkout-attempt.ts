import type { CreateOrder } from "@/dto/order";

export interface CheckoutAttempt {
  key: string;
  body: CreateOrder;
  amount: number;
  orderId?: string;
}

export function loadAttempt(memberId: string): CheckoutAttempt | null {
  try {
    const raw = sessionStorage.getItem("cafe.checkout." + memberId);
    if (!raw) return null;
    const value = JSON.parse(raw);
    if (typeof value?.key === "string" && Number.isSafeInteger(value.amount) && typeof value.body?.quoteId === "string"
      && value.body.payment?.method && value.body.notification?.channel) return value;
  } catch { /* In a private context only the mounted checkout may have the attempt. */ }
  return null;
}

export function storeAttempt(memberId: string, attempt: CheckoutAttempt | null) {
  const key = "cafe.checkout." + memberId;
  try {
    if (attempt) sessionStorage.setItem(key, JSON.stringify(attempt));
    else sessionStorage.removeItem(key);
  } catch { /* The checkout keeps its own in-memory copy until the response is known. */ }
}
