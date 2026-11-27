"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Shell";
import { orderApi } from "@/lib/api";
import type { PaymentMethod, QuoteResponse } from "@/lib/menu";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/i18n";

export default function CheckoutPage() {
  const router = useRouter();
  const { lines, orderType, clearCart } = useKiosk();
  const t = useT();
  const [quote, setQuote] = useState<QuoteResponse | null>(null);
  const [payment, setPayment] = useState<PaymentMethod>("CARD");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const PAYMENTS: { value: PaymentMethod; label: string }[] = [
    { value: "CARD", label: t.cardPay },
    { value: "CASH", label: t.cashPay },
    { value: "MOBILE", label: t.mobilePay },
  ];

  const items = lines.map((l) => ({
    menuId: l.menuId,
    quantity: l.quantity,
    optionItemIds: l.options.map((o) => o.id),
  }));
  const itemsKey = JSON.stringify(items);

  // 금액은 서버 quote 결과를 기준으로 보여 줍니다.
  useEffect(() => {
    if (items.length === 0) return;
    let alive = true;
    orderApi
      .quote(items)
      .then((q) => {
        if (!alive) return;
        setQuote(q);
        setError(null);
      })
      .catch((e: Error) => {
        if (!alive) return;
        setQuote(null);
        setError(e.message);
      });
    return () => {
      alive = false;
    };
    // items는 itemsKey로 비교합니다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey]);

  async function submit() {
    if (!orderType || items.length === 0) return;
    setSubmitting(true);
    setError(null);
    try {
      const order = await orderApi.create({ orderType, paymentMethod: payment, items });
      clearCart();
      router.push(`/order/${order.orderNo}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.orderFail);
      setSubmitting(false);
    }
  }

  function cancelCheckout() {
    clearCart();
    router.push("/order-type");
  }

  if (lines.length === 0) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="text-xl">{t.cartEmpty}</p>
          <Link href="/menu" className="rounded-2xl bg-black px-6 py-3 text-white">
            {t.goToMenu}
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 p-8">
        <section className="rounded-3xl bg-white p-6 shadow-md">
          <h2 className="mb-4 text-2xl font-bold">{t.orderSummary}</h2>
          <ul className="space-y-3">
            {(quote?.lines ?? []).map((l) => (
              <li key={`${l.menuId}-${l.optionSummary}`} className="flex justify-between">
                <span>
                  {l.menuName} × {l.quantity}
                  {l.optionSummary && <span className="ml-2 text-sm text-neutral-500">{l.optionSummary}</span>}
                </span>
                <span>{t.formatWon(l.lineAmount)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex justify-between border-t pt-4 text-xl font-bold">
            <span>{t.total}</span>
            <span>{quote ? t.formatWon(quote.totalAmount) : t.calculating}</span>
          </div>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-md">
          <h2 className="mb-4 text-2xl font-bold">{t.paymentMethod}</h2>
          <div className="flex gap-3">
            {PAYMENTS.map((p) => (
              <button
                key={p.value}
                onClick={() => setPayment(p.value)}
                className={`flex-1 rounded-2xl border py-4 text-lg ${payment === p.value ? "bg-black text-white" : ""}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </section>

        {error && <p className="text-red-600">{error}</p>}

        <div className="flex gap-3">s
          <button onClick={cancelCheckout} className="flex-1 rounded-2xl border py-5 text-lg">
            {t.cancel}
          </button>
          <button
            onClick={submit}
            disabled={!quote || submitting || !orderType}
            className="flex-1 rounded-2xl bg-black py-5 text-lg font-bold text-white disabled:bg-neutral-300"
          >
            {submitting ? t.paying : t.pay}
          </button>
        </div>
      </main>
    </div>
  );
}