"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Header } from "@/components/Shell";
import { orderApi } from "@/lib/api";
import type { Order, Receipt } from "@/lib/menu";
import { useT } from "@/lib/i18n";

export default function OrderPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const orderNo = params.id;
  const t = useT();
  const [order, setOrder] = useState<Order | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setOrder(await orderApi.get(orderNo));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "");
    }
  }, [orderNo]);

  useEffect(() => {
    load();
    orderApi
      .receipt(orderNo)
      .then(setReceipt)
      .catch(() => setReceipt(null));
  }, [orderNo, load]);

  // CUS-20: 상태가 바뀌면 서버가 알려 주고, 그때마다 다시 불러옵니다.
  useEffect(() => {
    const es = new EventSource(orderApi.streamUrl(orderNo));
    es.addEventListener("update", () => {
      load();
    });
    return () => es.close();
  }, [orderNo, load]);

  async function cancel() {
    if (!window.confirm(t.confirmCancel)) return;
    try {
      await orderApi.cancel(orderNo);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : t.cancelFailed);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 p-8">
        {error && <p className="text-red-600">{error}</p>}
        {!order && !error && <p>{t.loading}</p>}

        {order && (
          <>
            <section className="rounded-3xl bg-white p-8 text-center shadow-md">
              <p className="text-neutral-500">{t.orderNumber}</p>
              <p className="mt-2 text-5xl font-bold">{order.orderNo}</p>
              <p className="mt-6 text-xl">{t.status[order.status]}</p>
            </section>

            {order.status !== "CANCELLED" && receipt && (
              <section className="rounded-3xl bg-white p-6 shadow-md">
                <h2 className="mb-4 text-xl font-bold">{t.receipt}</h2>
                <ul className="space-y-2">
                  {receipt.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>
                        {i.menuName} × {i.quantity}
                        {i.optionSummary && (
                          <span className="ml-2 text-sm text-neutral-500">{i.optionSummary}</span>
                        )}
                      </span>
                      <span>{t.formatWon(i.lineAmount)}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between border-t pt-4 font-bold">
                  <span>{t.sum}</span>
                  <span>{t.formatWon(receipt.totalAmount)}</span>
                </div>
                {receipt.approvalCode && (
                  <p className="mt-2 text-sm text-neutral-400">
                    {t.approvalCode} {receipt.approvalCode}
                  </p>
                )}
              </section>
            )}

            <div className="flex gap-3">
              {order.status === "RECEIVED" && (
                <button onClick={cancel} className="flex-1 rounded-2xl border py-4 text-lg">
                  {t.cancelOrder}
                </button>
              )}
              <button
                onClick={() => router.push("/order-type")}
                className="flex-1 rounded-2xl bg-black py-4 text-lg font-bold text-white"
              >
                {t.newOrder}
              </button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}