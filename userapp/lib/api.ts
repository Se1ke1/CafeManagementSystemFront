import type { Category, CategoryList, MenuDetail, MenuSummary, OptionGroup, OptionItem } from "@/dto/catalog";
import type { Id } from "@/dto/common";
import type { Account, CurrentAccount, CustomerRegistration, LoginRequest } from "@/dto/auth";
import type { CartItemInput, CartLine, CartReplace, CartView, OptionPriceSnapshot, PricedLine, PriceQuote, QuoteRequest } from "@/dto/cart";
import type {
  Order,
  OrderRequest,
  StatusResponse,
} from "@/dto/legacy";

export class ApiError extends Error {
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

async function request<T>(path: string, init: RequestInit = {}, expectedAccountId?: Id): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body) headers.set("Content-Type", "application/json");
  if (init.method && !["GET", "HEAD", "OPTIONS"].includes(init.method.toUpperCase())) {
    const csrf = await request<unknown>("/api/csrf");
    if (!isObject(csrf) || typeof csrf.headerName !== "string" || typeof csrf.token !== "string") {
      throw new ApiError("INVALID_RESPONSE", "CSRF 토큰 응답 형식을 확인해 주세요.");
    }
    headers.set(csrf.headerName, csrf.token);
    if (expectedAccountId) await confirmCustomer(expectedAccountId);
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

function hasLabelAndImage(value: Record<string, unknown>) {
  return isUuid(value.id) && typeof value.name === "string" && value.name.length > 0
    && (value.imageUrl === null || typeof value.imageUrl === "string");
}

function hasDescription(value: Record<string, unknown>) {
  return value.description === null || typeof value.description === "string";
}

function isNonnegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

function isMenuSummary(value: unknown): value is MenuSummary {
  return isObject(value) && hasLabelAndImage(value) && isUuid(value.categoryId)
    && isNonnegativeInteger(value.basePrice) && isNonnegativeInteger(value.sellPrice)
    && (value.status === "ON_SALE" || value.status === "SOLD_OUT" || value.status === "HIDDEN")
    && typeof value.isPopular === "boolean" && isNonnegativeInteger(value.displayOrder);
}

function isOptionItem(value: unknown): value is OptionItem {
  return isObject(value) && hasLabelAndImage(value) && hasDescription(value)
    && Number.isSafeInteger(value.basePrice) && Number.isSafeInteger(value.sellPrice);
}

function isOptionGroup(value: unknown): value is OptionGroup {
  return isObject(value) && hasLabelAndImage(value) && hasDescription(value)
    && typeof value.required === "boolean" && typeof value.multiple === "boolean"
    && Array.isArray(value.items) && value.items.length > 0 && value.items.every(isOptionItem);
}

function isMenuDetail(value: unknown): value is MenuDetail {
  return isObject(value) && hasDescription(value) && Array.isArray(value.optionGroups)
    && value.optionGroups.every(isOptionGroup) && isMenuSummary(value);
}

async function menus(path: string): Promise<MenuSummary[]> {
  const data = await request<unknown>(path);
  if (!Array.isArray(data) || !data.every(isMenuSummary)) {
    throw new ApiError("INVALID_RESPONSE", `${path} 응답이 화면에서 사용하는 목록 형식과 일치하지 않습니다.`);
  }
  return data.filter((menu) => menu.status !== "HIDDEN");
}

async function detail(id: Id): Promise<MenuDetail> {
  const path = `/api/menu/${encodeURIComponent(id)}`;
  const data = await request<unknown>(path);
  if (!isMenuDetail(data) || data.id.toLowerCase() !== id.toLowerCase()) {
    throw new ApiError("INVALID_RESPONSE", `${path} 메뉴 상세 형식을 확인해 주세요.`);
  }
  if (data.status === "HIDDEN") throw new ApiError("NOT_FOUND", "메뉴를 찾을 수 없습니다.", 404);
  return data;
}

export const menuApi = {
  categories,
  menus: (categoryId?: Id) => menus(categoryId ? `/api/menu?categoryId=${encodeURIComponent(categoryId)}` : "/api/menu"),
  popular: (limit = 5) => menus(`/api/menu/popular?limit=${limit}`),
  detail,
};

function isAccount(value: unknown): value is Account {
  return isObject(value) && isUuid(value.id) && typeof value.username === "string"
    && typeof value.name === "string" && ["USER", "EMPLOYEE", "ADMIN"].includes(String(value.role));
}

async function currentAccount(): Promise<CurrentAccount> {
  const data = await request<unknown>("/api/me");
  if (isObject(data) && data.role === "GUEST") return { role: "GUEST" };
  if (isAccount(data)) return data;
  throw new ApiError("INVALID_RESPONSE", "계정 응답 형식을 확인해 주세요.");
}

async function confirmCustomer(id: Id) {
  const account = await currentAccount();
  if (account.role !== "USER" || account.id !== id) {
    throw new ApiError("SESSION_CHANGED", "로그인 세션이 변경되었습니다. 장바구니를 다시 열어 주세요.", 401);
  }
}

async function submitCredentials(path: string, body: CustomerRegistration | LoginRequest): Promise<Account> {
  const data = await request<unknown>(path, { method: "POST", body: JSON.stringify(body) });
  if (isAccount(data) && data.role === "USER") return data;
  throw new ApiError("INVALID_RESPONSE", "회원 응답 형식을 확인해 주세요.");
}

export const authApi = {
  me: currentAccount,
  register: (body: CustomerRegistration) => submitCredentials("/api/users/register", body),
  login: (body: LoginRequest) => submitCredentials("/api/users/login", body),
  logout: () => request<null>("/api/logout", { method: "POST" }),
};

function isQuantity(value: unknown) {
  return typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 99;
}

function isSelection(value: unknown): value is CartItemInput {
  return isObject(value) && isUuid(value.menuId) && isQuantity(value.quantity)
    && Array.isArray(value.optionItemIds) && value.optionItemIds.every(isUuid);
}

function isOptionSnapshot(value: unknown): value is OptionPriceSnapshot {
  return isObject(value) && isUuid(value.groupId) && typeof value.groupName === "string"
    && isUuid(value.optionItemId) && typeof value.optionItemName === "string"
    && Number.isSafeInteger(value.basePrice) && Number.isSafeInteger(value.sellPrice);
}

function isPricedLine(value: unknown): value is PricedLine {
  return isObject(value) && isUuid(value.menuId) && typeof value.menuName === "string"
    && isQuantity(value.quantity) && Array.isArray(value.selectedOptions) && value.selectedOptions.every(isOptionSnapshot)
    && [value.basePrice, value.sellPrice, value.unitBaseAmount, value.unitSellAmount,
      value.lineBaseAmount, value.lineSellAmount].every(isNonnegativeInteger);
}

function isCartLine(value: unknown): value is CartLine {
  if (!isObject(value) || !isSelection(value.selection)) return false;
  if (value.availability === "AVAILABLE") return isPricedLine(value.pricing);
  return ["SOLD_OUT", "UNAVAILABLE", "OPTIONS_CHANGED"].includes(String(value.availability))
    && value.pricing === null && typeof value.lastSelectionLabel === "string";
}

function readCart(value: unknown): CartView {
  if (isObject(value) && typeof value.version === "number" && isNonnegativeInteger(value.version)
    && Array.isArray(value.items) && value.items.every(isCartLine)) {
    const { version, items, totalBaseAmount, totalSellAmount } = value;
    if (items.some(line => line.availability !== "AVAILABLE")) {
      if (totalBaseAmount === null && totalSellAmount === null) return { version, items, totalBaseAmount, totalSellAmount };
    } else if (isNonnegativeInteger(totalBaseAmount) && isNonnegativeInteger(totalSellAmount)) {
      return { version, items, totalBaseAmount, totalSellAmount };
    }
  }
  throw new ApiError("INVALID_RESPONSE", "장바구니 응답 형식을 확인해 주세요.");
}

export const cartApi = {
  async get(expectedAccountId?: Id): Promise<CartView> {
    const data = await request<unknown>("/api/users/cart");
    if (expectedAccountId) await confirmCustomer(expectedAccountId);
    return readCart(data);
  },
  async replace(body: CartReplace, expectedAccountId?: Id): Promise<CartView> {
    return readCart(await request("/api/users/cart", { method: "PUT", body: JSON.stringify(body) }, expectedAccountId));
  },
  async quote(body: QuoteRequest, expectedAccountId?: Id): Promise<PriceQuote> {
    const data = await request<unknown>("/api/orders/quote", { method: "POST", body: JSON.stringify(body) }, expectedAccountId);
    if (isObject(data) && isUuid(data.quoteId) && typeof data.expiresAt === "string"
      && Number.isFinite(Date.parse(data.expiresAt)) && Array.isArray(data.items) && data.items.every(isPricedLine)
      && isNonnegativeInteger(data.totalBaseAmount) && isNonnegativeInteger(data.totalSellAmount)) {
      const { quoteId, expiresAt, items, totalBaseAmount, totalSellAmount } = data;
      return { quoteId, expiresAt, items, totalBaseAmount, totalSellAmount };
    }
    throw new ApiError("INVALID_RESPONSE", "견적 응답 형식을 확인해 주세요.");
  },
};

export const orderApi = {
  create: (body: OrderRequest) =>
    request<Order>("/api/orders", { method: "POST", body: JSON.stringify(body) }),
  get: (orderNo: string) => request<Order>(`/api/orders/${orderNo}`),
  cancel: (orderNo: string) =>
    request<StatusResponse>(`/api/orders/${orderNo}/cancel`, { method: "POST" }),
};
