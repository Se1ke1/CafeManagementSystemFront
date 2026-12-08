import type { NextRequest } from "next/server";

const sessionCookie = "CAFE_KIOSK_SESSION";
const uuid = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const sessionRoutes = new Map([
  ["session/csrf", "GET"], ["session/me", "GET"], ["session/logout", "POST"],
  ["session/orders/quote", "POST"], ["session/users/login", "POST"], ["session/users/register", "POST"],
]);

function orderMethod(parts: string[]) {
  if (parts[0] !== "orders") return;
  if (parts.length === 1) return "POST";
  if (!uuid.test(parts[1])) return;
  if (parts.length === 2) return "GET";
  if (parts.length !== 3) return;
  if (parts[2] === "cancel") return "POST";
  if (["status", "receipt", "stream"].includes(parts[2])) return "GET";
}

function failure(status: number, code: string, message: string) {
  return Response.json({ success: false, data: null, error: { code, message } }, {
    status, headers: { "Cache-Control": "no-store" },
  });
}

async function forward(request: NextRequest, context: RouteContext<"/api/kiosk/[...path]">) {
  const { path } = await context.params;
  const route = path.join("/");
  const isOrder = path[0] === "orders";
  const method = isOrder ? orderMethod(path) : sessionRoutes.get(route);
  if (!method) return failure(404, "NOT_FOUND", "단말 요청 경로를 찾을 수 없습니다.");
  if (request.method !== method) return failure(405, "METHOD_NOT_ALLOWED", "지원하지 않는 요청입니다.");

  const headers = new Headers();
  const forwardedHeaders = ["Accept", "Content-Type", "X-CSRF-TOKEN", "Idempotency-Key"];
  if (route === "session/orders/quote" || route === "orders") forwardedHeaders.push("X-Expected-Member-Id");
  for (const name of forwardedHeaders) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }
  // Ports share browser cookies. Give the physical terminal its own Spring session.
  const session = request.cookies.get(sessionCookie)?.value;
  if (session && /^[A-Za-z0-9._-]+$/.test(session)) headers.set("Cookie", "JSESSIONID=" + session);
  if (isOrder) {
    const key = process.env.CAFE_KIOSK_KEY;
    if (!key?.trim()) return failure(503, "KIOSK_NOT_CONFIGURED", "키오스크 기기 키 설정을 확인해 주세요.");
    headers.set("X-Kiosk-Key", key);
  }
  const base = (process.env.BACKEND_URL || "http://127.0.0.1:18080").replace(/\/+$/, "");
  const endpoint = isOrder ? "/kiosk/" + route : "/" + path.slice(1).join("/");
  let upstream: Response;
  try {
    upstream = await fetch(base + "/app" + endpoint, {
      method, headers, body: method === "POST" ? await request.text() : undefined,
      cache: "no-store", redirect: "error", signal: request.signal,
    });
  } catch {
    return failure(502, "KIOSK_UPSTREAM_UNAVAILABLE", "Spring 서버에 연결할 수 없습니다.");
  }
  const outgoing = new Headers({ "Cache-Control": "no-store, no-transform" });
  for (const name of ["Content-Type", "X-Accel-Buffering"]) {
    const value = upstream.headers.get(name);
    if (value !== null) outgoing.set(name, value);
  }
  const cookieAttributes = "; Path=/api; HttpOnly; SameSite=Lax" + (request.nextUrl.protocol === "https:" ? "; Secure" : "");
  if (endpoint === "/logout" && upstream.ok) {
    outgoing.append("Set-Cookie", sessionCookie + "=; Max-Age=0" + cookieAttributes);
  } else {
    for (const cookie of upstream.headers.getSetCookie()) {
      const match = /^JSESSIONID=([A-Za-z0-9._-]+)(?:;|$)/i.exec(cookie);
      if (match) outgoing.append("Set-Cookie", sessionCookie + "=" + match[1] + cookieAttributes);
    }
  }
  return new Response(upstream.body, { status: upstream.status, headers: outgoing });
}

export { forward as GET, forward as POST };
