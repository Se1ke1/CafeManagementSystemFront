"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { orderApi } from "@/lib/api";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import type { PaymentMethod } from "@/dto/legacy";

const METHODS: { value: PaymentMethod; key: "card" | "cash" | "mobile" }[] = [
  { value: "CARD", key: "card" },
  { value: "CASH", key: "cash" },
  { value: "MOBILE", key: "mobile" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const t = useT();
  const { lang, lines, total, orderType } = useKiosk();
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 담은 메뉴가 없으면 메뉴 화면으로 돌려보냅니다.
  useEffect(() => {
    if (lines.length === 0) router.replace("/menu");
  }, [lines.length, router]);

  async function placeOrder() {
    if (!method || placing) return;
    setPlacing(true);
    setError(null);
    try {
      const order = await orderApi.create({
        orderType,
        items: lines.map(({ menuId, quantity, optionIds }) => ({
          menuId, quantity, optionItemIds: optionIds,
        })),
        paymentMethod: method,
      });
      // 장바구니는 주문 화면에서 비웁니다.
      router.replace(`/order/${order.orderNo}`);
    } catch {
      setError(t("orderFailed"));
      setPlacing(false);
    }
  }

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center gap-6 border-b border-line px-8 py-5">
        <button onClick={() => router.back()} className="text-2xl text-latte">
          ← {t("back")}
        </button>
        <h1 className="font-serif text-5xl">{t("yourOrder")}</h1>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-10 p-10">
        <section className="flex min-h-0 flex-col gap-4">
          <div className="flex flex-1 flex-col gap-4 overflow-y-auto">
            {lines.map((l) => (
              <div key={l.key} className="flex justify-between gap-4 rounded-3xl bg-paper p-6">
                <div>
                  <p className="text-3xl font-bold">
                    {l.name} <span className="text-2xl text-latte">× {l.quantity}</span>
                  </p>
                  {l.optionText && <p className="mt-1 text-xl text-latte">{l.optionText}</p>}
                </div>
                <span className="text-2xl font-bold">
                  {formatPrice(lang, l.unitPrice * l.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-end justify-between border-t border-line pt-6">
            <span className="text-2xl text-latte">{t("total")}</span>
            <span className="font-serif text-6xl">{formatPrice(lang, total)}</span>
          </div>
        </section>

        <section className="flex min-h-0 flex-col gap-6">
          <h2 className="font-serif text-4xl">{t("payTitle")}</h2>
          <div className="grid gap-5">
            {METHODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setMethod(m.value)}
                className={`h-28 rounded-3xl border-2 text-4xl font-bold ${
                  method === m.value ? "border-clay bg-clay text-paper" : "border-line bg-paper"
                }`}
              >
                {t(m.key)}
              </button>
            ))}
          </div>

          {error && <p className="rounded-3xl bg-clay/15 p-6 text-2xl text-clay">{error}</p>}

          <button
            disabled={!method || placing}
            onClick={placeOrder}
            className="mt-auto h-32 rounded-3xl bg-espresso text-4xl font-bold text-cream disabled:bg-mute disabled:text-espresso"
          >
            {placing ? t("placing") : t("placeOrder")}
          </button>
        </section>
      </div>
    </main>
  );
}
