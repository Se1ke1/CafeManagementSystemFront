"use client";

import { useRouter } from "next/navigation";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

export function CartSummary() {
  const router = useRouter();
  const t = useT();
  const { lines, cartTotal, changeQty, removeLine } = useKiosk();
  const isEmpty = lines.length === 0;

  return (
    <aside className="flex min-h-[70vh] flex-col gap-4 rounded-[20px] bg-cream p-5">
      <p className="font-display text-xl">{t.cart}</p>

      {isEmpty ? (
        <p className="py-10 text-center text-latte">{t.cartEmpty}</p>
      ) : (
        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto">
          {lines.map((line) => (
            <li key={line.key} className="flex flex-col gap-2 border-b border-sand pb-4">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-medium">{line.name}</p>
                  {line.optionText && <p className="text-sm text-latte">{line.optionText}</p>}
                </div>
                <button type="button" onClick={() => removeLine(line.key)} className="text-sm text-clay">
                  {t.delete}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => changeQty(line.key, -1)} className="h-9 w-9 rounded-full border border-sand">
                    −
                  </button>
                  <span className="w-6 text-center font-medium">{line.qty}</span>
                  <button type="button" onClick={() => changeQty(line.key, 1)} disabled={line.qty >= 99} className="h-9 w-9 rounded-full border border-sand">
                    +
                  </button>
                </div>
                <span className="font-medium">{t.formatWon(line.unitPrice * line.qty)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-baseline justify-between border-t border-sand pt-4">
        <span className="text-latte">{t.total}</span>
        <span className="text-2xl font-medium">{t.formatWon(cartTotal)}</span>
      </div>

      <button
        type="button"
        onClick={() => router.push("/checkout")}
        disabled={isEmpty}
        className="rounded-[14px] bg-forest py-4 text-lg text-cream disabled:opacity-40"
      >
        {t.checkout}
      </button>
    </aside>
  );
}
