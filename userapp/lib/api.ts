import type {
  Category,
  CartItemRequest,
  MenuDetail,
  MenuSummary,
  Order,
  OrderRequest,
  StatusResponse,
} from "./types";

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`요청 실패 (${res.status})`);
  }
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const menuApi = {
  categories: () => request<Category[]>("/api/categories"),
  menus: () => request<MenuSummary[]>("/api/menus"),
  popular: (limit = 5) => request<MenuSummary[]>(`/api/menus/popular?limit=${limit}`),
  detail: (id: number) => request<MenuDetail>(`/api/menus/${id}`),
};

export const orderApi = {
  create: (body: OrderRequest) =>
    request<Order>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
  get: (orderNo: string) => request<Order>(`/api/orders/${orderNo}`),
  cancel: (orderNo: string) =>
    request<StatusResponse>(`/api/orders/${orderNo}/cancel`, { method: "POST" }),
};

export type { CartItemRequest };