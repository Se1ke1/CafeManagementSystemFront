import type { Category, CategoryList } from "@/dto/catalog";
import type { Id } from "@/dto/common";
import type {
  MenuDetail,
  MenuSummary,
  Order,
  OrderRequest,
  StatusResponse,
} from "@/dto/legacy";

class ApiError extends Error {
  readonly code: string;
  readonly status?: number;

  constructor(code: string, message: string, status?: number) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (init.method === "POST") {
    const csrf = await request<unknown>("/api/csrf");
    if (!isObject(csrf) || typeof csrf.headerName !== "string" || typeof csrf.token !== "string") {
      throw new ApiError("INVALID_RESPONSE", "CSRF 토큰 응답 형식을 확인해 주세요.");
    }
    headers.set(csrf.headerName, csrf.token);
  }
  const res = await fetch(path, {
    ...init,
    headers,
    credentials: "same-origin",
    cache: "no-store",
  });
  const body: unknown = await res.json().catch(() => null);
  if (isObject(body) && body.success === false && isObject(body.error)
    && typeof body.error.code === "string" && typeof body.error.message === "string") {
    throw new ApiError(body.error.code, body.error.message, res.status);
  }
  if (!res.ok) {
    throw new ApiError(`HTTP_${res.status}`, `요청 실패 (${res.status})`, res.status);
  }
  if (!isObject(body) || body.success !== true || !("data" in body) || body.error !== null) {
    throw new ApiError("INVALID_RESPONSE", `${path} 응답 형식을 확인해 주세요.`, res.status);
  }
  return body.data as T;
}

function isUuid(value: unknown): value is Id {
  return typeof value === "string" && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
}

function readCategory(value: unknown): Category {
  if (isObject(value) && isUuid(value.id) && typeof value.categoryName === "string"
      && value.categoryName.length > 0 && [...value.categoryName].length <= 100) {
    let parentId = value.parentId;
    // 현재 Spring 엔티티는 부모를 upperCategory 객체로 직렬화한다.
    if (!("parentId" in value)) {
      const parent = value.upperCategory;
      if (parent === null) parentId = null;
      else if (isObject(parent)) parentId = parent.id;
    }
    if (parentId === null || isUuid(parentId)) {
      return { id: value.id, categoryName: value.categoryName, parentId };
    }
  }
  throw new ApiError("INVALID_RESPONSE", "/api/category 응답의 카테고리 형식을 확인해 주세요.");
}

async function categories(): Promise<CategoryList> {
  const data = await request<unknown>("/api/category");
  if (!Array.isArray(data)) throw new ApiError("INVALID_RESPONSE", "/api/category 목록 형식을 확인해 주세요.");
  return data.map(readCategory);
}

function isMenuSummary(value: unknown): value is MenuSummary {
  return isObject(value) && typeof value.id === "number"
    && (typeof value.categoryId === "number" || isUuid(value.categoryId))
    && typeof value.name === "string" && typeof value.price === "number"
    && typeof value.status === "string" && typeof value.soldOut === "boolean"
    && typeof value.displayOrder === "number";
}

async function list<T>(path: string, isItem: (value: unknown) => value is T): Promise<T[]> {
  const data = await request<unknown>(path);
  if (!Array.isArray(data) || !data.every(isItem)) {
    throw new ApiError("INVALID_RESPONSE", `${path} 응답이 화면에서 사용하는 목록 형식과 일치하지 않습니다.`);
  }
  return data;
}

export const menuApi = {
  categories,
  menus: () => list("/api/menu", isMenuSummary),
  popular: (limit = 5) => list(`/api/menus/popular?limit=${limit}`, isMenuSummary),
  detail: (id: number) => request<MenuDetail>(`/api/menus/${id}`),
};

export const orderApi = {
  create: (body: OrderRequest) =>
    request<Order>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
  get: (orderNo: string) => request<Order>(`/api/orders/${orderNo}`),
  cancel: (orderNo: string) =>
    request<StatusResponse>(`/api/orders/${orderNo}/cancel`, { method: "POST" }),
};
