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

// 백엔드 주소. .env.local 에 NEXT_PUBLIC_API_URL=http://localhost:8080 으로 바꿀 수 있습니다.
export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });

  if (!res.ok) {
    let code = "UNKNOWN";
    let message = "요청에 실패했습니다.";
    try {
      const body = await res.json();
      code = body.code ?? code;
      message = body.message ?? message;
    } catch {
      // 본문이 JSON이 아니면 기본 메시지를 씁니다.
    }
    throw new ApiError(res.status, code, message);
  }

  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

// 메뉴 (CUS-03 ~ CUS-06)
export const menuApi = {
  categories: () => request<Category[]>("/api/categories"),
  menus: (categoryId?: number) =>
    request<MenuSummary[]>(categoryId ? `/api/menus?categoryId=${categoryId}` : "/api/menus"),
  popular: (limit = 5) => request<MenuSummary[]>(`/api/menus/popular?limit=${limit}`),
  detail: (id: number) => request<MenuDetail>(`/api/menus/${id}`),
  streamUrl: () => `${API_BASE}/api/menus/stream`,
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
  streamUrl: (orderNo: string) => `${API_BASE}/api/orders/${orderNo}/stream`,
};