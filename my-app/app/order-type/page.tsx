"use client";

import { useRouter } from "next/navigation";
import type { OrderType } from "@/lib/menu";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

// 주문 방식 선택 (CUS-02)
export default function OrderTypePage() {
  const router = useRouter();
  const t = useT();
  const { setOrderType } = useKiosk();

  function choose(type: OrderType) {
    setOrderType(type);
    router.push("/menu");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 p-10">
      <button type="button" onClick={() => router.push("/")} className="self-start text-latte">
        {t.back}
      </button>
      <h1 className="font-display text-4xl">{t.chooseOrderType}</h1>
      <div className="grid flex-1 grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => choose("DINE_IN")}
          className="rounded-[24px] bg-forest font-display text-4xl text-cream"
        >
          {t.dineIn}
        </button>
        <button
          type="button"
          onClick={() => choose("TAKE_OUT")}
          className="rounded-[24px] bg-wheat font-display text-4xl text-forest"
        >
          {t.takeOut}
        </button>
      </div>
    </main>
  );
}