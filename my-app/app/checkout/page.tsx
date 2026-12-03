"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { orderApi } from "@/lib/api";
import type { PaymentMethod } from "@/lib/menu";
import { useKiosk } from "@/lib/store";

const METHODS: { id: PaymentMethod; label: string }[] = [
  { id: "CARD", label: "카드" },
  { id: "CASH", label: "현금" },
  { id: "MOBILE", label: "간편결제" },
];

// 주문 확인(CUS-13), 결제 수단(CUS-14), 결제 실행(CUS-15), 주문 취소(CUS-18)
export default function CheckoutPage() {
  const router = useRouter();
  const { lines, cartTotal, orderType, toRequestItems, clearCart } = useKiosk();
  const [method, setMethod] = useState<PaymentMethod | null>(null);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 담은 메뉴가 없으면 메뉴 화면으로
  useEffect(() => {
    if (lines.length === 0 && !paying) router.replace("/menu");
  }, [lines.length, paying, router]);

  async function pay() {
    if (!method || !orderType) return;
    setPaying(true);
    setError(null);
    try {
      // 금액은 서버가 다시 계산합니다. 화면의 합계는 참고용입니다.
      const order = await orderApi.create({
        orderType,
        items: toRequestItems(),
        paymentMethod: method,
      });
      clearCart();
      router.push(`/order/${order.orderNo}`);
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : "주문에 실패했습니다.");
      setPaying(false);
    }
  }

  function cancel() {
    clearCart();
    router.push("/menu");
  }

  return (
    <div className="mx-auto grid min-h-screen max-w-5xl grid-cols-2 gap-8 p-8">
      <section className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow">
        <h1 className="text-2xl font-bold">주문 내용 확인</h1>
        <p className="text-neutral-600">
          주문 방식: {orderType === "TAKE_OUT" ? "포장" : orderType === "DINE_IN" ? "매장" : "선택 안 함"}
        </p>

        <ul className="flex flex-1 flex-col gap-3 overflow-y-auto border-t pt-4">
          {lines.map((line) => (
            <li key={line.key} className="flex justify-between gap-4">
              <div>
                <p className="font-semibold">
                  {line.name} × {line.qty}
                </p>
                {line.optionText && <p className="text-sm text-neutral-500">{line.optionText}</p>}
              </div>
              <span className="font-semibold">{(line.unitPrice * line.qty).toLocaleString("ko-KR")}원</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between border-t pt-4">
          <span className="text-neutral-500">합계</span>
          <span className="text-2xl font-bold">{cartTotal.toLocaleString("ko-KR")}원</span>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl font-bold">결제 수단 선택</h2>

        <div className="grid grid-cols-3 gap-3">
          {METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={method === m.id}
              onClick={() => setMethod(m.id)}
              className={`rounded-2xl border px-4 py-6 text-lg font-semibold ${
                method === m.id ? "bg-black text-white" : "bg-white"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="mt-auto flex flex-col gap-3">
          <button
            type="button"
            onClick={pay}
            disabled={!method || !orderType || paying}
            className="rounded-xl bg-black py-4 text-lg font-semibold text-white disabled:opacity-40"
          >
            {paying ? "결제하는 중..." : "결제하기"}
          </button>
          <button
            type="button"
            onClick={cancel}
            disabled={paying}
            className="rounded-xl border py-3 font-semibold text-red-600 disabled:opacity-40"
          >
            주문 취소
          </button>
        </div>
      </section>
    </div>
  );
}