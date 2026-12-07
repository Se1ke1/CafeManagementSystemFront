"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { orderApi } from "@/lib/api";
import { formatPrice, type TextKey } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import type { Order } from "@/dto/legacy";
import type { OrderStatus } from "@/dto/order";

const STEPS: OrderStatus[] = ["RECEIVED", "PREPARING", "READY", "COMPLETED"];

const STATUS_KEY: Record<OrderStatus, TextKey> = {
  RECEIVED: "stepRECEIVED",
  PREPARING: "stepPREPARING",
  READY: "stepREADY",
  COMPLETED: "stepCOMPLETED",
  CANCELLED: "cancelled",
};

const RESET_SECONDS = 20;

export default function OrderPage() {
  const t = useT();
  return (
    <Suspense fallback={<p className="p-10 text-3xl text-latte">{t("loading")}</p>}>
      <OrderStatusPage />
    </Suspense>
  );
}

function OrderStatusPage() {
  const router = useRouter();
  const t = useT();
  const { lang, clear } = useKiosk();
  const { orderNo } = useParams<{ orderNo: string }>();

  const [order, setOrder] = useState<Order | null>(null);
  const [failed, setFailed] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [left, setLeft] = useState(RESET_SECONDS);

  // 주문이 끝났으니 장바구니를 비웁니다.
  useEffect(() => {
    clear();
  }, [clear]);

  // 4초마다 주문 상태를 확인합니다.
  useEffect(() => {
    let alive = true;
    async function poll() {
      try {
        const data = await orderApi.get(orderNo);
        if (alive) {
          setOrder(data);
          setFailed(false);
        }
      } catch {
        if (alive) setFailed(true);
      }
    }
    poll();
    const timer = setInterval(poll, 4000);
    return () => {
      alive = false;
      clearInterval(timer);
    };
  }, [orderNo]);

  const done = order?.status === "COMPLETED" || order?.status === "CANCELLED";

  // 끝난 주문은 잠시 뒤 처음 화면으로 돌아갑니다.
  useEffect(() => {
    if (!done) return;
    if (left <= 0) {
      router.replace("/");
      return;
    }
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [done, left, router]);

  async function cancel() {
    if (!order || cancelling) return;
    if (!window.confirm(t("cancelConfirm"))) return;
    setCancelling(true);
    setMessage(null);
    try {
      const res = await orderApi.cancel(order.orderNo);
      setOrder({ ...order, status: res.status });
    } catch {
      setMessage(t("cancelNotAllowed"));
    } finally {
      setCancelling(false);
    }
  }

  if (!order) {
    return (
      <main className="flex h-dvh items-center justify-center p-10">
        <p className="text-3xl text-latte">{failed ? t("orderLoadFailed") : t("loading")}</p>
      </main>
    );
  }

  const stepIndex = STEPS.indexOf(order.status);
  const cancelled = order.status === "CANCELLED";
  const canCancel = order.status === "RECEIVED";

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center justify-between px-10 py-6">
        <span className="text-2xl text-latte">{t("orderNumber")}</span>
        <button
          onClick={() => router.replace("/")}
          className="rounded-full border-2 border-espresso px-8 py-4 text-2xl"
        >
          {t("startOver")}
        </button>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[1.1fr_1fr] gap-12 px-10 pb-10">
        {/* 주문 번호 */}
        <section className="flex flex-col justify-center">
          <p className="font-serif text-[6.5rem] leading-none tabular-nums">{order.orderNo}</p>
          <p className="mt-8 text-3xl text-latte">{t("waitCall")}</p>

          {cancelled && (
            <p className="mt-10 rounded-3xl bg-clay/15 p-6 text-3xl text-clay">{t("cancelled")}</p>
          )}
          {order.status === "COMPLETED" && (
            <p className="mt-10 font-serif text-5xl">{t("thanks")}</p>
          )}
          {done && (
            <p className="mt-4 text-2xl text-latte">
              {t("autoReset")} ({left})
            </p>
          )}

          {canCancel && (
            <button
              onClick={cancel}
              disabled={cancelling}
              className="mt-12 h-28 w-full max-w-xl rounded-3xl border-2 border-clay text-3xl font-bold text-clay"
            >
              {t("cancelOrder")}
            </button>
          )}
          {message && <p className="mt-4 text-2xl text-clay">{message}</p>}
        </section>

        {/* 진행 상황과 주문 내용 */}
        <section className="flex min-h-0 flex-col rounded-[36px] bg-paper p-10">
          <h2 className="font-serif text-4xl">{t("progress")}</h2>
          <ol className="mt-8 flex flex-col gap-6">
            {STEPS.map((s, i) => {
              const reached = !cancelled && i <= stepIndex;
              const current = !cancelled && i === stepIndex;
              return (
                <li
                  key={s}
                  className={`flex items-center gap-6 text-3xl ${
                    reached ? "text-espresso" : "text-mute"
                  }`}
                >
                  <span
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-2 text-2xl font-bold ${
                      reached ? "border-clay bg-clay text-paper" : "border-mute"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <span className={current ? "font-bold" : ""}>{t(STATUS_KEY[s])}</span>
                </li>
              );
            })}
          </ol>

          <div className="mt-auto space-y-3 border-t border-line pt-6">
            <p className="mb-2 text-2xl text-latte">{t("itemsTitle")}</p>
            {order.items.map((it, i) => (
              <div key={i} className="flex justify-between gap-4 text-2xl">
                <span>
                  {it.menuName} × {it.quantity}
                  {it.optionSummary && (
                    <span className="block text-lg text-latte">{it.optionSummary}</span>
                  )}
                </span>
                <span>{formatPrice(lang, it.lineAmount)}</span>
              </div>
            ))}
            <div className="flex items-end justify-between pt-4">
              <span className="text-2xl text-latte">{t("total")}</span>
              <span className="font-serif text-5xl">{formatPrice(lang, order.totalAmount)}</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
