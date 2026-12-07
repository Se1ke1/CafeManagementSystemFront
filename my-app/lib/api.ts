import type {
  Category,
  CartItemRequest,
  MenuDetail,
  MenuSummary,
  Order,
  OrderRequest,
  QuoteResponse,
  Receipt,
  StatusResponse,
} from "./menu";

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body != null) headers.set("Content-Type", "application/json");
  if (init.method === "POST") {
    const csrf = await request<unknown>("/api/csrf");
    if (!isObject(csrf) || typeof csrf.headerName !== "string" || !csrf.headerName
        || typeof csrf.token !== "string" || !csrf.token) {
      throw new Error("CSRF 토큰 응답 형식을 확인해 주세요.");
    }
    headers.set(csrf.headerName, csrf.token);
  }
  const res = await fetch(path, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });

  if (res.status === 204) {
    return undefined as T;
  }
  const body: unknown = await res.json().catch(() => null);
  if (!res.ok || (isObject(body) && body.success === false)) {
    const error = isObject(body) && isObject(body.error) ? body.error : {};
    throw new ApiError(
      res.status,
      typeof error.code === "string" ? error.code : `HTTP_${res.status}`,
      typeof error.message === "string" ? error.message : "요청에 실패했습니다.",
    );
  }
  if (!isObject(body) || body.success !== true || !("data" in body)) {
    throw new ApiError(res.status, "INVALID_RESPONSE", "서버 응답 형식을 확인해 주세요.");
  }
  return body.data as T;
}

function isCategory(item: unknown): item is Category {
  return isObject(item) && typeof item.id === "number" && typeof item.name === "string";
}

function isMenuSummary(item: unknown): item is MenuSummary {
  return isObject(item)
    && typeof item.id === "number" && typeof item.categoryId === "number"
    && typeof item.name === "string" && typeof item.price === "number"
    && typeof item.status === "string" && typeof item.soldOut === "boolean"
    && typeof item.displayOrder === "number";
}

async function requestList<T>(path: string, isItem: (item: unknown) => item is T, label: string): Promise<T[]> {
  const data = await request<unknown>(path);
  if (!Array.isArray(data) || !data.every(isItem)) {
    throw new Error(`${label} 목록의 응답 형식이 키오스크와 호환되지 않습니다.`);
  }
  return data;
}

// 메뉴 (CUS-03 ~ CUS-06)
export const menuApi = {
  categories: () => requestList("/api/category", isCategory, "카테고리"),
  menus: async (categoryId?: number) => {
    const menus = await requestList("/api/menu", isMenuSummary, "메뉴");
    return categoryId === undefined ? menus : menus.filter((menu) => menu.categoryId === categoryId);
  },
  popular: (limit = 5) => request<MenuSummary[]>(`/api/menus/popular?limit=${limit}`),
  detail: (id: number) => request<MenuDetail>(`/api/menus/${id}`),
  streamUrl: () => "/api/menus/stream",
};

// 주문 (CUS-12 ~ CUS-20)
export const orderApi = {
  quote: (items: CartItemRequest[]) =>
    request<QuoteResponse>("/api/orders/quote", {
      method: "POST",
      body: JSON.stringify({ items }),
    }),
  create: (body: OrderRequest) =>
    request<Order>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
  get: (orderNo: string) => request<Order>(`/api/orders/${orderNo}`),
  status: (orderNo: string) => request<StatusResponse>(`/api/orders/${orderNo}/status`),
  receipt: (orderNo: string) => request<Receipt>(`/api/orders/${orderNo}/receipt`),
  cancel: (orderNo: string) =>
    request<StatusResponse>(`/api/orders/${orderNo}/cancel`, { method: "POST" }),
  streamUrl: (orderNo: string) => `/api/orders/${orderNo}/stream`,
};
