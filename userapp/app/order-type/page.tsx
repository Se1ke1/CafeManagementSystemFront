"use client";

import { useRouter } from "next/navigation";
import { useKiosk, useT } from "@/lib/store";
import type { OrderType } from "@/dto/order";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";

export default function OrderTypePage() {
  const router = useRouter();
  const t = useT();
  const { setOrderType } = useKiosk();

  function choose(type: OrderType) {
    setOrderType(type);
    router.push("/menu");
  }

  return (
    <main className="flex h-dvh flex-col gap-10 p-10">
      <header className="flex items-center justify-between gap-4">
        <button onClick={() => router.back()} className="text-2xl text-latte">
          ← {t("back")}
        </button>
        <CustomerAccountControls />
      </header>

      <h1 className="font-serif text-7xl">{t("orderTypeTitle")}</h1>

      <div className="grid flex-1 grid-cols-2 gap-8 pb-6">
        <button
          onClick={() => choose("DINE_IN")}
          className="flex flex-col items-start justify-between rounded-[36px] border-2 border-line bg-paper p-12 text-left active:bg-espresso active:text-cream"
        >
          <span className="font-serif text-6xl">{t("dineIn")}</span>
          <span className="text-3xl text-latte">{t("dineInDesc")}</span>
        </button>
        <button
          onClick={() => choose("TAKE_OUT")}
          className="flex flex-col items-start justify-between rounded-[36px] border-2 border-line bg-paper p-12 text-left active:bg-espresso active:text-cream"
        >
          <span className="font-serif text-6xl">{t("takeOut")}</span>
          <span className="text-3xl text-latte">{t("takeOutDesc")}</span>
        </button>
      </div>
    </main>
  );
}
