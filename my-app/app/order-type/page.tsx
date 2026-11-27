"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/Shell";
import type { OrderType } from "@/lib/menu";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/i18n";

// CUS-02 주문 방식 선택
export default function OrderTypePage() {
  const router = useRouter();
  const { setOrderType } = useKiosk();
  const t = useT();

  function choose(type: OrderType) {
    setOrderType(type);
    router.push("/menu");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col items-center justify-center gap-10 p-8">
        <h1 className="text-3xl font-bold">{t.chooseOrderType}</h1>
        <div className="flex gap-8">
          <button
            onClick={() => choose("DINE_IN")}
            className="flex h-64 w-72 items-center justify-center rounded-3xl bg-white text-3xl font-bold shadow-md"
          >
            {t.dineIn}
          </button>
          <button
            onClick={() => choose("TAKE_OUT")}
            className="flex h-64 w-72 items-center justify-center rounded-3xl bg-white text-3xl font-bold shadow-md"
          >
            {t.takeOut}
          </button>
        </div>
      </main>
    </div>
  );
}