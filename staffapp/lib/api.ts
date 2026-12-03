import type { OrderStatus, StaffOrder } from "./types";

// 백엔드 주소와 직원용 API 경로입니다.
const API_BASE = "http://localhost:8080";
const TOKEN_KEY = "staff.token";

const PATHS = {
  login: "/app/users/login",
  orders: "/api/staff/orders",
  status: (id: number) => `/api/staff/orders/${id}/status`,
  cancel: (id: number) => `/api/staff/orders/${id}/cancel`,
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { ...headers, ...(init.headers as Record<string, string>) },
    cache: "no-store",
  });

  if (!res.ok) throw new ApiError(res.status, `요청 실패 (${res.status})`);

  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const staffApi = {
  // 백엔드는 아이디를 "id"라는 이름으로 받습니다.
  login: (loginId: string, password: string) =>
    request<{ token: string; id: string; name: string; role: string }>(PATHS.login, {
      method: "POST",
      body: JSON.stringify({ id: loginId, password }),
    }),

  orders: () => request<StaffOrder[]>(PATHS.orders),

  // 주소에는 주문 번호(orderNo)가 아니라 숫자 id를 넣습니다.
  changeStatus: (id: number, status: OrderStatus) =>
    request<void>(PATHS.status(id), {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  cancel: (id: number) => request<void>(PATHS.cancel(id), { method: "POST" }),
};