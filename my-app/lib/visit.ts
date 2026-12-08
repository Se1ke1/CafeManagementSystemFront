import type { CreateOrder } from "../dto/kiosk";

const attemptKey = "kiosk.checkout.v1";
export const visitKey = "kiosk.visit.v1";
export const turnoverKey = "kiosk.turnover.v1";
const tabGenerationKey = "kiosk.tab-generation.v1";
export type Attempt = { key: string; body: CreateOrder; amount: number; orderId?: string; memberId?: string | null };

export function loadAttempt(): Attempt | null {
  const raw = sessionStorage.getItem(attemptKey);
  if (!raw) return null;
  try {
    const attempt: Attempt = JSON.parse(raw);
    if (typeof attempt?.key === "string" && typeof attempt.body?.quoteId === "string") return attempt;
  } catch { /* Ignore an incomplete local write. */ }
  return null;
}
export function saveAttempt(attempt: Attempt | null) {
  if (attempt) sessionStorage.setItem(attemptKey, JSON.stringify(attempt));
  else sessionStorage.removeItem(attemptKey);
}
export function clearVisit() {
  saveAttempt(null);
  sessionStorage.removeItem(visitKey);
}

export function startVisit() {
  clearVisit();
  const generation = crypto.randomUUID();
  sessionStorage.setItem(tabGenerationKey, generation);
  localStorage.setItem(turnoverKey, generation);
  return generation;
}

export function restoreVisit(documentGeneration: string | null) {
  const generation = localStorage.getItem(turnoverKey) ?? "initial";
  const tab = sessionStorage.getItem(tabGenerationKey);
  const unboundData = tab === null && (sessionStorage.getItem(visitKey) !== null || sessionStorage.getItem(attemptKey) !== null);
  const staleStorage = unboundData || (tab !== null && tab !== generation);
  if (staleStorage) clearVisit();
  sessionStorage.setItem(tabGenerationKey, generation);
  // A bfcache document can be older than this tab's already-updated sessionStorage.
  const staleDocument = documentGeneration !== null && documentGeneration !== generation;
  return { generation, stale: staleStorage || staleDocument };
}
