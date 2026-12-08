import type { CartItemInput, Category, CreateOrder, CurrentAccount, Customer, LoginRequest, MenuDetail, MenuSummary, OrderDetail, OrderReceipt, OrderState, PriceQuote } from "../dto/kiosk";

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) { super(message); this.status = status; this.code = code; }
}

type Envelope<T> = {success: true; data: T} | {success: false; error: {code: string; message: string}};
async function request<T>(url: string, init: RequestInit = {}, expectedOwner?: string | null): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.method === "POST") {
    const csrf = await request<{headerName: string; token: string}>("/api/csrf", { signal: init.signal });
    if (!csrf?.headerName || !csrf.token) throw new ApiError(0, "INVALID_RESPONSE", "CSRF 토큰을 확인해 주세요.");
    headers.set(csrf.headerName, csrf.token);
    if (init.body) headers.set("Content-Type", "application/json");
    if (expectedOwner !== undefined) {
      await confirmOwner(expectedOwner, init.signal);
      if (expectedOwner !== null) headers.set("X-Expected-Member-Id", expectedOwner);
    }
  }
  const response = await fetch(url, { ...init, headers, credentials: "same-origin", cache: "no-store" });
  const body: Envelope<T> | null = await response.json().catch(() => null);
  if (body?.success === false && body.error) throw new ApiError(response.status, body.error.code, body.error.message);
  if (!response.ok || body?.success !== true || !("data" in body)) {
    throw new ApiError(response.status, "INVALID_RESPONSE", "서버 응답을 확인해 주세요.");
  }
  return body.data;
}

function sessionChanged() {
  return new ApiError(401, "SESSION_CHANGED", "주문을 시작한 계정으로 다시 로그인해 주세요.");
}

async function confirmOwner(expected: string | null, signal?: AbortSignal | null) {
  const account = await request<CurrentAccount>("/api/me", { signal });
  if (expected === null ? account?.role !== "GUEST" : account?.role !== "USER" || account.id !== expected) {
    throw sessionChanged();
  }
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<Customer> => {
    const account = await request<Customer>("/api/users/login", { method: "POST", body: JSON.stringify(credentials) });
    if (account?.role !== "USER" || !account.id || !account.username || typeof account.name !== "string") throw sessionChanged();
    await confirmOwner(account.id);
    return account;
  },
};

type SpringCategory = Pick<Category, "id" | "categoryName"> & {parentId?: string | null; upperCategory?: { id: string } | null};
export const menuApi = {
  categories: async (signal?: AbortSignal): Promise<Category[]> => {
    const categories = await request<SpringCategory[]>("/api/category", { signal });
    return categories.map(category => ({
      id: category.id, categoryName: category.categoryName,
      parentId: category.parentId ?? category.upperCategory?.id ?? null,
    }));
  },
  menus: (categoryId: string | null, signal?: AbortSignal) =>
    request<MenuSummary[]>("/api/menu" + (categoryId ? "?categoryId=" + encodeURIComponent(categoryId) : ""), { signal }),
  popular: (signal?: AbortSignal) => request<MenuSummary[]>("/api/menu/popular?limit=5", { signal }),
  detail: (id: string, signal?: AbortSignal) => request<MenuDetail>("/api/menu/" + encodeURIComponent(id), { signal }),
};

const orders = "/api/kiosk/orders";
const path = (id: string) => orders + "/" + encodeURIComponent(id);
export const orderApi = {
  quote: (items: CartItemInput[], expectedOwner: string | null, signal?: AbortSignal) =>
    request<PriceQuote>("/api/orders/quote", { method: "POST", body: JSON.stringify({ items }), signal }, expectedOwner),
  create: (body: CreateOrder, key: string, expectedOwner: string | null) =>
    request<OrderDetail>(orders, { method: "POST", headers: { "Idempotency-Key": key }, body: JSON.stringify(body) }, expectedOwner),
  detail: (id: string, signal?: AbortSignal) => request<OrderDetail>(path(id), { signal }),
  receipt: (id: string, signal?: AbortSignal) => request<OrderReceipt>(path(id) + "/receipt", { signal }),
  cancel: (id: string, expectedVersion: number) =>
    request<OrderState>(path(id) + "/cancel", { method: "POST", body: JSON.stringify({ expectedVersion }) }),
  streamUrl: (id: string) => path(id) + "/stream",
  endSession: () => request<null>("/api/logout", { method: "POST" }),
};
