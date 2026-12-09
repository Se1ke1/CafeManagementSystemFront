"use client";

import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ApiError, staffApi, watchKitchenOrders } from "@/lib/api";
import type { KitchenTicket, OrderChanged, OrderStatus } from "@/dto/kitchen";
import { applyKitchenState, STATUS_LABEL } from "@/lib/order-board";
import { OrderActions, type UpdateOrder } from "./OrderActions";
import { OrderDetailDialog } from "./OrderDetailDialog";

// 칸 구성: 접수 → 제조 중 → 제조 완료
const COLUMNS: { status: OrderStatus; accent: string }[] = [
  { status: "RECEIVED", accent: "bg-[#E9A23B]" },
  { status: "PREPARING", accent: "bg-[#5DB0A0]" },
  { status: "READY", accent: "bg-[#8DBF6A]" },
];

const LATE_MINUTES = 10; // 이 시간이 지나면 티켓을 붉게 표시

export default function OrderBoardPage() {
  const router = useRouter();
  const [role, setRole] = useState<"ADMIN" | "EMPLOYEE" | null>(null);
  const isStaff = role !== null;
  const [orders, setOrders] = useState<KitchenTicket[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailRevision, setDetailRevision] = useState(0);
  const action = useRef<AbortController | null>(null);
  const reloadBoard = useRef<(() => void) | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const error = loadError ?? actionError;
  const leaveBoard = useCallback(() => {
    action.current?.abort();
    setRole(null);
    setOrders(null);
    setSelectedId(null);
    router.replace("/login");
  }, [router]);
  const refreshDetail = useEffectEvent((id?: string) => {
    if (selectedId && (!id || selectedId === id)) setDetailRevision(n => n + 1);
  });
  const needsTicket = useEffectEvent((event: OrderChanged) => {
    const ticket = orders?.find(order => order.id === event.orderId);
    return !ticket || event.version > ticket.version;
  });

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    async function checkSession() {
      try {
        const { role } = await staffApi.me(signal);
        if (signal.aborted) return;
        if (role !== "EMPLOYEE" && role !== "ADMIN") {
          leaveBoard();
          return;
        }
        setRole(role);
      } catch (e) {
        if (!signal.aborted) setLoadError(e instanceof ApiError ? e.message : "로그인 상태를 확인할 수 없어요.");
      }
    }
    void checkSession();
    const clock = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      controller.abort();
      action.current?.abort();
      clearInterval(clock);
    };
  }, [leaveBoard]);

  useEffect(() => {
    if (!isStaff) return;
    const controller = new AbortController();
    const { signal } = controller;
    let retry: ReturnType<typeof setTimeout>;
    let loading = false;
    let queued = false;
    async function refresh() {
      if (signal.aborted) return;
      if (loading) { queued = true; return; }
      loading = true;
      clearTimeout(retry);
      try {
        const list = await staffApi.orders(signal);
        if (signal.aborted || queued) return;
        setOrders(list);
        setLoadError(null);
      } catch (e) {
        if (signal.aborted) return;
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          leaveBoard();
          return;
        }
        if (e instanceof ApiError && e.status === 404) {
          setOrders(null);
          setSelectedId(null);
          setLoadError("현재 서버에서 직원 주문 목록을 이용할 수 없어요.");
          return;
        }
        setLoadError(e instanceof ApiError ? e.message : "주문을 불러오지 못했어요. 서버 연결을 확인해 주세요.");
        retry = setTimeout(refresh, 5000);
      } finally {
        loading = false;
        if (queued && !signal.aborted) {
          queued = false;
          void refresh();
        }
      }
    }
    function sync() {
      refreshDetail();
      void refresh();
    }
    function refreshWhenVisible() {
      if (document.visibilityState === "visible") sync();
    }
    reloadBoard.current = refresh;
    const unsubscribe = watchKitchenOrders(sync, event => {
      refreshDetail(event.orderId);
      if (needsTicket(event)) void refresh();
    });
    void refresh();
    window.addEventListener("focus", refreshWhenVisible);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      controller.abort();
      reloadBoard.current = null;
      unsubscribe();
      clearTimeout(retry);
      window.removeEventListener("focus", refreshWhenVisible);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [isStaff, leaveBoard]);

  const update: UpdateOrder = async (order, status) => {
    if (action.current) return;
    if (status === "CANCELLED" && !window.confirm(`주문 번호 ${order.id.slice(-8)}를 취소할까요?`)) return;
    const controller = new AbortController();
    action.current = controller;
    setBusyId(order.id);
    setActionError(null);
    try {
      const expectedVersion = order.version;
      const state = status === "CANCELLED"
        ? await staffApi.cancel(order.id, { expectedVersion }, controller.signal)
        : await staffApi.changeStatus(order.id, { expectedVersion, status }, controller.signal);
      if (controller.signal.aborted) return;
      setOrders((tickets) => tickets && applyKitchenState(tickets, state));
    } catch (e) {
      if (controller.signal.aborted) return;
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        leaveBoard();
        return;
      }
      if (e instanceof ApiError && e.status === 409) {
        setActionError("주문 상태가 이미 바뀌었어요. 목록에서 현재 상태를 확인해 주세요.");
      } else {
        setActionError(e instanceof ApiError ? e.message : "주문을 변경하지 못했어요. 다시 시도해 주세요.");
      }
    } finally {
      action.current = null;
      if (!controller.signal.aborted) {
        setBusyId(null);
        reloadBoard.current?.();
        if (selectedId === order.id) setDetailRevision(n => n + 1);
      }
    }
  };

  async function logout() {
    try {
      await staffApi.logout();
      leaveBoard();
    } catch (e) {
      setActionError(e instanceof ApiError ? e.message : "로그아웃하지 못했어요. 서버 연결을 확인해 주세요.");
    }
  }

  if (!isStaff) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#17201C] p-6 text-[#F4EEE1]">
        <p>{error ?? "로그인 상태를 확인하고 있어요."}</p>
      </main>
    );
  }

  const activeCount = orders?.length;

  return (
    <main className="flex min-h-screen flex-col gap-5 bg-[#17201C] p-6 text-[#F4EEE1]">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">주방 보드</h1>
          {activeCount !== undefined && <p className="text-[#9FB0A6]">진행 중 주문 {activeCount}건</p>}
        </div>
        <nav className="flex items-center gap-4">
        {role === "ADMIN" && <Link className="rounded-xl border border-[#4A5A52] px-5 py-3" href="/menus">메뉴 관리</Link>}
        <button
          type="button"
          onClick={logout}
          className="rounded-[12px] border border-[#4A5A52] px-5 py-3 text-lg text-[#D9E2DC]"
        >
          로그아웃
        </button>
        </nav>
      </header>

      {orders === null && !error && <p role="status">주문 목록을 불러오고 있어요.</p>}
      {error && (
        <p role="alert" className="rounded-[12px] bg-[#D4664F] px-5 py-3 text-lg font-medium text-[#1C1510]">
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
                  const minutes = Math.max(0, Math.floor((now - new Date(order.createdAt).getTime()) / 60000));
                  const late = minutes >= LATE_MINUTES;
                  return (
                    <article
                      key={order.id}
                      className={`flex flex-col gap-4 rounded-[16px] p-5 text-[#1C2620] ${
                        late ? "bg-[#F6D5CB]" : "bg-[#F4EEE1]"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-lg font-medium text-[#4A5A52]">주문 번호</p>
                          <p title={order.id} className="text-4xl font-extrabold tabular-nums">{order.id.slice(-8)}</p>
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

                      <button type="button" onClick={() => { setActionError(null); setSelectedId(order.id); }}
                        className="rounded-xl border border-[#526259] px-5 py-3 text-lg font-bold">
                        주문 상세
                      </button>
                      <OrderActions order={order} busyId={busyId} update={update} />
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
      {selectedId && <OrderDetailDialog key={selectedId} id={selectedId} revision={detailRevision} update={update}
        busyId={busyId} onClose={() => setSelectedId(null)} onAccessLost={leaveBoard} actionError={actionError} />}
    </main>
  );
}
