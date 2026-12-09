import type { Account, AccountPage, CsrfToken, CurrentAccount, LoginRequest, StaffRegistration, StaffRole, StaffUpdate } from "@/dto/auth";
import type { ApiResponse } from "@/dto/http";
import type { Category, CategoryList, CategoryWrite, ImageUploadResult, MenuCreate, MenuDetail, MenuList, MenuReorder, MenuStatusUpdate, MenuWrite } from "@/dto/catalog";
import type { CancelOrder, ChangeOrderStatus, KitchenBoard, KitchenOrderDetail, KitchenOrderState, KitchenTicket, OrderChanged } from "@/dto/kitchen";

const ORDER_PATH = "/api/manager/orders";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function request(path: string, init?: RequestInit): Promise<Response> {
  return fetch(path, { ...init, credentials: "same-origin", cache: "no-store" });
}

async function readData<T>(res: Response): Promise<T> {
  const envelope: ApiResponse<T> | null = await res.json().catch(() => null);
  if (!res.ok || envelope?.success !== true) {
    throw new ApiError(res.status, envelope?.error?.message ?? `서버 응답을 확인해 주세요. (HTTP ${res.status})`);
  }
  return envelope.data;
}

async function write(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body?: object, signal?: AbortSignal): Promise<Response> {
  const csrf = await request("/api/csrf", { signal }).then(readData<CsrfToken>);
  const headers = new Headers({ [csrf.headerName]: csrf.token });
  const payload = body instanceof FormData ? body : JSON.stringify(body);
  if (typeof payload === "string") headers.set("Content-Type", "application/json");
  return request(path, { method, headers, body: payload, signal });
}

async function orders(signal: AbortSignal): Promise<KitchenTicket[]> {
  const tickets = new Map<string, KitchenTicket>();
  const params = new URLSearchParams({ limit: "100" });
  let page: KitchenBoard;
  do {
    page = await request(`${ORDER_PATH}?${params}`, { signal }).then(readData<KitchenBoard>);
    for (const ticket of page.items) tickets.set(ticket.id, ticket);
    if (page.nextCursor !== null) params.set("cursor", page.nextCursor);
  } while (page.nextCursor !== null);
  return Array.from(tickets.values());
}

export const staffApi = {
  login: (body: LoginRequest) => write("/api/manager/login", "POST", body).then(readData<Account>),
  loginAdmin: (body: LoginRequest) => write("/api/admin/login", "POST", body).then(readData<Account>),
  me: (signal?: AbortSignal) => request("/api/me", { signal }).then(readData<CurrentAccount>),
  logout: () => write("/api/logout", "POST").then(readData<null>),

  orders,
  detail: (id: string, signal: AbortSignal) =>
    request(`${ORDER_PATH}/${encodeURIComponent(id)}`, { signal }).then(readData<KitchenOrderDetail>),
  changeStatus: (id: string, body: ChangeOrderStatus, signal: AbortSignal) =>
    write(`${ORDER_PATH}/${id}/status`, "PATCH", body, signal).then(readData<KitchenOrderState>),
  cancel: (id: string, body: CancelOrder, signal: AbortSignal) =>
    write(`${ORDER_PATH}/${id}/cancel`, "POST", body, signal).then(readData<KitchenOrderState>),
};

const menuPath = (id: string) => "/api/admin/menu/" + encodeURIComponent(id);
const categoryPath = (id: string) => "/api/admin/category/" + encodeURIComponent(id);

const accountsPath = "/api/admin/accounts";
export const adminAccountsApi = {
  list(role: StaffRole | "", cursor: string | null, signal: AbortSignal) {
    const params = new URLSearchParams({ limit: "20" });
    if (role) params.set("role", role);
    if (cursor !== null) params.set("cursor", cursor);
    return request(accountsPath + "?" + params, { signal }).then(readData<AccountPage>);
  },
  create: (body: StaffRegistration) => write(accountsPath, "POST", body).then(readData<Account>),
  update: (id: string, body: StaffUpdate) =>
    write(accountsPath + "/" + encodeURIComponent(id), "PATCH", body).then(readData<Account>),
  deactivate: (id: string) =>
    write(accountsPath + "/" + encodeURIComponent(id), "DELETE").then(readData<null>),
};

export const adminMenuApi = {
  uploadImage(file: File, signal: AbortSignal) {
    const body = new FormData();
    body.append("file", file);
    return write("/api/admin/images", "POST", body, signal).then(readData<ImageUploadResult>);
  },
  categories: (signal: AbortSignal) => request("/api/category", { signal }).then(readData<CategoryList>),
  createCategory: (body: CategoryWrite) => write("/api/admin/category", "POST", body).then(readData<Category>),
  updateCategory: (id: string, body: CategoryWrite) => write(categoryPath(id), "PUT", body).then(readData<Category>),
  removeCategory: (id: string) => write(categoryPath(id), "DELETE").then(readData<null>),
  create: (body: MenuCreate) => write("/api/admin/menu", "POST", body).then(readData<MenuDetail>),
  remove: (id: string) => write(menuPath(id), "DELETE").then(readData<null>),
  reorder: (body: MenuReorder) => write("/api/admin/menu/display-order", "PUT", body).then(readData<MenuList>),
  list: (signal: AbortSignal) => request("/api/admin/menu", { signal }).then(readData<MenuList>),
  detail: (id: string, signal: AbortSignal) => request(menuPath(id), { signal }).then(readData<MenuDetail>),
  update: (id: string, body: MenuWrite) => write(menuPath(id), "PUT", body).then(readData<MenuDetail>),
  status: (id: string, body: MenuStatusUpdate) => write(menuPath(id) + "/status", "PATCH", body).then(readData<MenuDetail>),
};

export function watchKitchenOrders(sync: () => void, changed: (event: OrderChanged) => void) {
  let stream: EventSource | undefined;
  function connect() {
    if (typeof EventSource === "undefined") return;
    stream = new EventSource(`${ORDER_PATH}/stream`);
    // A fresh snapshot also covers changes missed before connecting or during a reconnect.
    stream.onopen = sync;
    // Spring closes an established stream when its staff account loses access.
    stream.onerror = sync;
    stream.addEventListener("order-changed", (message: MessageEvent<string>) => {
      let event: OrderChanged;
      try {
        event = JSON.parse(message.data);
      } catch {
        sync();
        return;
      }
      if (typeof event?.orderId === "string" && Number.isSafeInteger(event.version) && event.version > 0) {
        changed(event);
      } else {
        sync();
      }
    });
  }
  connect();
  const fallback = window.setInterval(() => {
    if (stream && stream.readyState === EventSource.OPEN) return;
    sync();
    if (stream && stream.readyState === EventSource.CLOSED) connect();
  }, 5000);
  return () => {
    window.clearInterval(fallback);
    stream?.close();
  };
}
