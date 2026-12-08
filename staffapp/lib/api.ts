import type { Account, CsrfToken, CurrentAccount, LoginRequest } from "@/dto/auth";
import type { ApiResponse } from "@/dto/http";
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

async function write(path: string, method: "POST" | "PATCH", body?: object, signal?: AbortSignal): Promise<Response> {
  const csrf = await request("/api/csrf", { signal }).then(readData<CsrfToken>);
  const headers = new Headers({ [csrf.headerName]: csrf.token });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  return request(path, { method, headers, body: JSON.stringify(body), signal });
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

export function watchKitchenOrders(sync: () => void, changed: (event: OrderChanged) => void) {
  let stream: EventSource | undefined;
  function connect() {
    if (typeof EventSource === "undefined") return;
    stream = new EventSource(`${ORDER_PATH}/stream`);
    // A fresh snapshot also covers changes missed before connecting or during a reconnect.
    stream.onopen = sync;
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
