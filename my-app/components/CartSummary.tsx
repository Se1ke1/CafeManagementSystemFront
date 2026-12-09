"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { MenuDetail } from "@/dto/kiosk";
import { menuApi } from "@/lib/api";
import { MAX_LINE_QUANTITY } from "@/lib/cart";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";
import { cartMenuDetails, catalogCartLine } from "../../shared/catalog-selection";

export function CartSummary({ revision }: { revision: number }) {
  const router = useRouter();
  const t = useT();
  const { lines, changeQty, removeLine, clearCart } = useKiosk();
  const menuIds = [...new Set(lines.map(line => line.menuId))].sort().join(",");
  const [snapshot, setSnapshot] = useState<{ ids: string; revision: number; menus: Map<string, MenuDetail | null> | null }>();
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!menuIds) return;
    const controller = new AbortController();
    cartMenuDetails(menuIds.split(","), id => menuApi.detail(id, controller.signal)).then(menus => {
      if (!controller.signal.aborted) setSnapshot({ ids: menuIds, revision, menus });
    }).catch(() => {
      if (!controller.signal.aborted) setSnapshot({ ids: menuIds, revision, menus: null });
    });
    return () => controller.abort();
  }, [menuIds, revision, retry]);

  const current = snapshot?.ids === menuIds && snapshot.revision === revision ? snapshot : undefined;
  const cart = lines.map(line => ({
    line, item: current?.menus ? catalogCartLine(current.menus.get(line.menuId) ?? null,
      { menuId: line.menuId, optionItemIds: line.optionIds, quantity: line.qty }, line.name) : null,
  }));
  const canQuote = cart.length > 0 && cart.every(({ item }) => item?.availability === "AVAILABLE");
  const total = cart.reduce((sum, { item }) => sum + (item?.pricing?.lineSellAmount ?? 0), 0);

  return (
    <aside className="flex min-h-[70vh] flex-col gap-4 rounded-[20px] bg-cream p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl">{t.cart}</h2>
        {lines.length > 0 && (
          <button type="button" className="min-h-11 px-2 text-sm text-clay underline" onClick={clearCart}>
            {t.clearCart}
          </button>
        )}
      </div>

      {!cart.length ? (
        <p className="py-10 text-center text-latte">{t.cartEmpty}</p>
      ) : (
        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto">
          {cart.map(({ line, item }) => (
            <li key={line.key} className="flex flex-col gap-2 border-b border-sand pb-4">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-medium">{item?.pricing?.menuName ?? line.name}</p>
                  <p className="text-sm text-latte">{item?.pricing?.selectedOptions.map(option => option.optionItemName).join(", ") ?? line.optionText}</p>
                  {item && !item.pricing && <p className="text-sm text-clay">{
                    item.availability === "SOLD_OUT" ? t.soldOut : item.availability === "OPTIONS_CHANGED" ? t.checkOptions : t.unavailable
                  }</p>}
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
                  <button type="button" onClick={() => changeQty(line.key, 1)} disabled={!item?.pricing || line.qty >= MAX_LINE_QUANTITY} className="h-9 w-9 rounded-full border border-sand">
                    +
                  </button>
                </div>
                <span className="font-medium">{item?.pricing ? t.formatWon(item.pricing.lineSellAmount) : "—"}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-baseline justify-between border-t border-sand pt-4">
        <span className="text-latte">{t.total}</span>
        <span className="text-2xl font-medium">{canQuote || !cart.length ? t.formatWon(total) : "—"}</span>
      </div>

      {current?.menus === null && <button className="text-clay underline" onClick={() => setRetry(n => n + 1)}>{t.menuLoadFail} · {t.retry}</button>}
      <button
        type="button"
        onClick={() => router.push("/checkout")}
        disabled={!canQuote}
        className="rounded-[14px] bg-forest py-4 text-lg text-cream disabled:opacity-40"
      >
        {t.checkout}
      </button>
    </aside>
  );
}
