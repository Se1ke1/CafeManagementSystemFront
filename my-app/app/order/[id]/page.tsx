"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { orderApi } from "@/lib/api";
import type { Order } from "@/lib/menu";
import type { TextKey } from "@/lib/i18n";
import { useT } from "@/lib/useT";

const STATUS_KEY: Record<string, TextKey> = {
  RECEIVED: "statusReceived",
  PREPARING: "statusPreparing",
  READY: "statusReady",
  COMPLETED: "statusCompleted",
  CANCELLED: "statusCancelled",
};

// 주문 완료 화면: 주문 번호, 상태, 영수증, 취소
export default function OrderPage() {
  const t = useT();
  const params = useParams<{ id: string }>();
  const orderNo = params.id;
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setOrder(await orderApi.get(orderNo));
      setError(null);
    } catch {
      setError(t.orderLoadFail);
    }
  }, [orderNo, t]);

  // 5초마다 상태를 다시 불러옴
  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  async function cancel() {
    if (!order) return;
    if (!window.confirm(t.confirmCancel)) return;
    setBusy(true);
    try {
      await orderApi.cancel(orderNo);
      await load();
    } catch {
      setError(t.cancelFail);
    } finally {
      setBusy(false);
    }
  }

  if (!order) {
    return (
      <main className="grid min-h-screen place-items-center p-8">
        {error ? (
          <div className="text-center">
            <p className="text-clay">{error}</p>
            <Link href="/" className="mt-4 inline-block underline">
              {t.home}
            </Link>
          </div>
        ) : (
          <p className="text-latte">{t.loading}</p>
        )}
      </main>
    );
  }

  return (
    <main className="mx-auto grid min-h-screen max-w-4xl grid-cols-2 gap-8 p-8">
      <section className="flex flex-col items-center justify-center gap-6 rounded-[20px] bg-cream p-6 text-center">
        {order.status === "READY" && (
          <p className="rounded-full bg-sage px-4 py-2 font-medium">{t.readyNotice}</p>
        )}
        <p className="text-latte">{t.orderNumber}</p>
        <p className="font-display text-6xl">{order.orderNo}</p>
        <p className="text-xl font-medium">
          {t[STATUS_KEY[order.status] ?? "statusReceived"]}
        </p>

        <div className="mt-auto flex w-full flex-col gap-3">
          {order.status === "RECEIVED" && (
            <button
              type="button"
              onClick={cancel}
              disabled={busy}
              className="rounded-[14px] border border-clay py-3 font-medium text-clay disabled:opacity-40"
            >
              {t.cancel}
            </button>
          )}
          <Link href="/" className="rounded-[14px] bg-forest py-3 font-medium text-cream">
            {t.home}
          </Link>
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-[20px] bg-cream p-6">
        <h2 className="font-display text-2xl">{t.receipt}</h2>
        <ul className="flex flex-1 flex-col gap-3 border-t border-sand pt-4">
          {order.items.map((item, i) => (
            <li key={i} className="flex justify-between gap-4">
              <div>
                <p className="font-medium">
                  {item.menuName} × {item.quantity}
                </p>
                {item.optionSummary && (
                  <p className="text-sm text-latte">{item.optionSummary}</p>
                )}
              </div>
              <span className="font-medium">{t.formatWon(item.lineAmount)}</span>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between border-t border-sand pt-4">
          <span className="text-latte">{t.total}</span>
          <span className="text-2xl font-medium">{t.formatWon(order.totalAmount)}</span>
        </div>
      </section>
    </main>
  );
}