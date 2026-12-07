"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ApiError, staffApi } from "@/lib/api";
import type { OrderStatus } from "@/dto/kitchen";
import type { LegacyStaffOrder } from "@/dto/legacy-orders";
import { NEXT_LABEL, NEXT_STATUS, ORDER_TYPE_LABEL, STATUS_LABEL } from "@/lib/order-board";

// 칸 구성: 접수 → 제조 중 → 제조 완료
const COLUMNS: { status: OrderStatus; accent: string }[] = [
  { status: "RECEIVED", accent: "bg-[#E9A23B]" },
  { status: "PREPARING", accent: "bg-[#5DB0A0]" },
  { status: "READY", accent: "bg-[#8DBF6A]" },
];

const LATE_MINUTES = 10; // 이 시간이 지나면 티켓을 붉게 표시

export default function OrderBoardPage() {
  const router = useRouter();
  const [isStaff, setIsStaff] = useState(false);
  const [orders, setOrders] = useState<LegacyStaffOrder[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const list = await staffApi.orders(signal);
      if (signal?.aborted) return false;
      setOrders(list);
      setError(null);
    } catch (e) {
      if (signal?.aborted) return false;
      if (e instanceof ApiError && e.status === 401) {
        router.replace("/login");
        return false;
      }
      if (e instanceof ApiError && (e.status === 403 || e.status === 404)) {
        setOrders(null);
        setError("현재 서버에서 직원 주문 목록을 이용할 수 없어요.");
        return false;
      }
      setError(e instanceof ApiError ? e.message : "주문을 불러오지 못했어요. 서버 연결을 확인해 주세요.");
    }
    return true;
  }, [router]);

  // 로그인 확인 + 5초마다 주문 새로고침
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let poll: ReturnType<typeof setTimeout>;
    async function refresh() {
      const keepPolling = await load(signal);
      if (keepPolling && !signal.aborted) poll = setTimeout(refresh, 5000);
    }
    async function checkSession() {
      try {
        const { role } = await staffApi.me(signal);
        if (signal.aborted) return;
        if (role !== "EMPLOYEE" && role !== "ADMIN") {
          router.replace("/login");
          return;
        }
        setIsStaff(true);
        await refresh();
      } catch (e) {
        if (!signal.aborted) setError(e instanceof ApiError ? e.message : "로그인 상태를 확인할 수 없어요.");
      }
    }
    void checkSession();
    const clock = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      controller.abort();
      clearTimeout(poll);
      clearInterval(clock);
    };
  }, [load, router]);

  async function advance(order: LegacyStaffOrder) {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    setBusyId(order.id);
    try {
      await staffApi.changeStatus(order.id, { status: next });
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "상태를 바꾸지 못했어요. 다시 눌러 주세요.");
    } finally {
      setBusyId(null);
    }
  }

  async function cancel(order: LegacyStaffOrder) {
    if (!window.confirm(`${order.orderNo} 주문을 취소할까요?`)) return;
    setBusyId(order.id);
    try {
      await staffApi.cancel(order.id);
      await load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "취소하지 못했어요. 다시 시도해 주세요.");
    } finally {
      setBusyId(null);
    }
  }

  async function logout() {
    try {
      await staffApi.logout();
      router.replace("/login");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "로그아웃하지 못했어요. 서버 연결을 확인해 주세요.");
    }
  }

  if (!isStaff) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#17201C] p-6 text-[#F4EEE1]">
        <p>{error ?? "로그인 상태를 확인하고 있어요."}</p>
      </main>
    );
  }

  const activeCount = orders?.filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED").length;

  return (
    <main className="flex min-h-screen flex-col gap-5 bg-[#17201C] p-6 text-[#F4EEE1]">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">주방 보드</h1>
          {activeCount !== undefined && <p className="text-[#9FB0A6]">진행 중 주문 {activeCount}건</p>}
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-[12px] border border-[#4A5A52] px-5 py-3 text-lg text-[#D9E2DC]"
        >
          로그아웃
        </button>
      </header>

      {error && (
        <p className="rounded-[12px] bg-[#D4664F] px-5 py-3 text-lg font-medium text-[#1C1510]">
          {error}
        </p>
      )}

      <div className="grid flex-1 grid-cols-3 gap-5">
        {orders && COLUMNS.map((col) => {
          const list = orders.filter((o) => o.status === col.status);
          return (
            <section key={col.status} className="flex min-h-[70vh] flex-col gap-4 rounded-[20px] bg-[#1F2B25] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className={`h-4 w-4 rounded-full ${col.accent}`} />
                  <h2 className="text-2xl font-bold">{STATUS_LABEL[col.status]}</h2>
                </div>
                <span className="text-2xl font-bold text-[#9FB0A6]">{list.length}</span>
              </div>

              <div className="flex flex-col gap-4 overflow-y-auto">
                {list.map((order) => {
                  const minutes = Math.floor((now - new Date(order.createdAt).getTime()) / 60000);
                  const late = minutes >= LATE_MINUTES;
                  const busy = busyId === order.id;
                  return (
                    <article
                      key={order.id}
                      className={`flex flex-col gap-4 rounded-[16px] p-5 text-[#1C2620] ${
                        late ? "bg-[#F6D5CB]" : "bg-[#F4EEE1]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-4xl font-extrabold tabular-nums">{order.orderNo}</p>
                          <p className="mt-1 text-lg font-medium text-[#4A5A52]">
                            {ORDER_TYPE_LABEL[order.orderType]}
                          </p>
                        </div>
                        <p className={`text-lg font-bold tabular-nums ${late ? "text-[#A32D2D]" : "text-[#4A5A52]"}`}>
                          {minutes}분 전
                        </p>
                      </div>

                      <ul className="flex flex-col gap-2 border-t border-[#1C2620]/15 pt-3">
                        {order.items.map((item, i) => (
                          <li key={i} className="text-xl">
                            <span className="font-bold">{item.menuName}</span>
                            <span className="ml-2 font-bold">× {item.quantity}</span>
                            {item.optionSummary && (
                              <p className="text-base text-[#4A5A52]">{item.optionSummary}</p>
                            )}
                          </li>
                        ))}
                      </ul>

                      {NEXT_STATUS[order.status] && (
                        <button
                          type="button"
                          onClick={() => advance(order)}
                          disabled={busy}
                          className="min-h-[72px] rounded-[14px] bg-[#17201C] text-2xl font-bold text-[#F4EEE1] disabled:opacity-40"
                        >
                          {busy ? "처리 중..." : NEXT_LABEL[order.status]}
                        </button>
                      )}

                      {order.status === "RECEIVED" && (
                        <button
                          type="button"
                          onClick={() => cancel(order)}
                          disabled={busy}
                          className="rounded-[12px] border-2 border-[#A32D2D] py-3 text-lg font-bold text-[#A32D2D] disabled:opacity-40"
                        >
                          주문 취소
                        </button>
                      )}
                    </article>
                  );
                })}

                {list.length === 0 && (
                  <p className="py-10 text-center text-xl text-[#9FB0A6]">주문이 없어요</p>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}
