"use client";

import Link from "next/link";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/i18n";

// 장바구니 패널: 수량 변경(CUS-09), 삭제(CUS-10), 비우기(CUS-11), 실시간 금액(CUS-12)
export function CartPanel() {
  const { lines, changeQuantity, removeLine, clearCart, count, estimatedTotal, orderType } = useKiosk();
  const t = useT();

  return (
    <aside className="flex h-full flex-col rounded-3xl bg-white p-6 shadow-md">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          {t.cart} <span className="text-base text-neutral-500">({count})</span>
        </h2>
        {lines.length > 0 && (
          <button onClick={clearCart} className="text-sm text-neutral-500 underline">
            {t.clear}
          </button>
        )}
      </div>

      {orderType && (
        <p className="mt-2 text-sm text-neutral-500">
          {orderType === "DINE_IN" ? t.dineIn : t.takeOut}
        </p>
      )}

      <ul className="mt-4 flex-1 space-y-3 overflow-y-auto">
        {lines.length === 0 && <li className="text-neutral-400">{t.cartEmpty}</li>}
        {lines.map((l) => {
          const extra = l.options.reduce((s, o) => s + o.extraPrice, 0);
          return (
            <li key={l.key} className="rounded-2xl border p-3">
              <div className="flex items-start justify-between font-semibold">
                <span>{l.name}</span>
                <button onClick={() => removeLine(l.key)} aria-label={t.remove} className="text-neutral-400">
                  ✕
                </button>
              </div>
              {l.options.length > 0 && (
                <p className="text-sm text-neutral-500">{l.options.map((o) => o.name).join(", ")}</p>
              )}
              <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => changeQuantity(l.key, l.quantity - 1)}
                    className="h-8 w-8 rounded-full border"
                  >
                    -
                  </button>
                  <span className="w-6 text-center">{l.quantity}</span>
                  <button
                    onClick={() => changeQuantity(l.key, l.quantity + 1)}
                    className="h-8 w-8 rounded-full border"
                  >
                    +
                  </button>
                </div>
                <span>{t.formatWon((l.basePrice + extra) * l.quantity)}</span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex justify-between border-t pt-4 text-xl font-bold">
        <span>{t.estimated}</span>
        <span>{t.formatWon(estimatedTotal)}</span>
      </div>

      {lines.length > 0 ? (
        <Link href="/checkout" className="mt-4 rounded-2xl bg-black py-4 text-center text-lg font-bold text-white">
          {t.orderButton}
        </Link>
      ) : (
        <div className="mt-4 rounded-2xl bg-neutral-200 py-4 text-center text-lg font-bold text-neutral-400">
          {t.orderButton}
        </div>
      )}
    </aside>
  );
}