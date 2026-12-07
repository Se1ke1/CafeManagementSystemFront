import type { Account, CsrfToken, CurrentAccount, LoginRequest } from "@/dto/auth";
import type { ApiResponse } from "@/dto/http";
import type { LegacyStaffOrder, LegacyStatusUpdate } from "@/dto/legacy-orders";

// 주문 컨트롤러가 구현될 때까지 기존 직원 화면의 경로를 유지합니다.
const ORDER_PATH = "/api/staff/orders";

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

async function write(path: string, method: "POST" | "PATCH", body?: object): Promise<Response> {
  const csrf = await request("/api/csrf").then(readData<CsrfToken>);
  const headers = new Headers({ [csrf.headerName]: csrf.token });
  if (body !== undefined) headers.set("Content-Type", "application/json");
  return request(path, { method, headers, body: JSON.stringify(body) });
}

async function finishLegacyOrderAction(res: Response): Promise<void> {
  if (res.status !== 204) await readData(res);
}

export const staffApi = {
  login: (body: LoginRequest) => write("/api/manager/login", "POST", body).then(readData<Account>),
  me: (signal?: AbortSignal) => request("/api/me", { signal }).then(readData<CurrentAccount>),
  logout: () => write("/api/logout", "POST").then(readData<null>),

  orders: (signal?: AbortSignal) => request(ORDER_PATH, { signal }).then(readData<LegacyStaffOrder[]>),
  changeStatus: (id: LegacyStaffOrder["id"], body: LegacyStatusUpdate) =>
    write(`${ORDER_PATH}/${id}/status`, "PATCH", body).then(finishLegacyOrderAction),
  cancel: (id: LegacyStaffOrder["id"]) =>
    write(`${ORDER_PATH}/${id}/cancel`, "POST").then(finishLegacyOrderAction),
};
