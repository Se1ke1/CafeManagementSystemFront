"use client";

import { useEffect, useState } from "react";
import { ApiError, menuApi } from "@/lib/api";
import { remainingQuantity } from "@/lib/cart";
import type { MenuDetail, OptionGroup } from "@/dto/kiosk";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";
import { catalogCartLine } from "../../shared/catalog-selection";
import { Price } from "./OrderPrices";
import { CatalogImage } from "./CatalogImage";

// 옵션 선택 팝업 (CUS-06~08). 필수 옵션을 안 고르면 담지 않습니다.
export function ItemModal({ menuId, revision, onClose }: { menuId: string; revision: number; onClose: () => void }) {
  const t = useT();
  const { lines, addToCart } = useKiosk();
  const [detail, setDetail] = useState<MenuDetail | null>(null);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [requestedQuantity, setRequestedQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    menuApi.detail(menuId, controller.signal).then(menu => {
      if (!controller.signal.aborted) { setDetail(menu); setError(null); }
    }).catch((cause: unknown) => {
      if (!controller.signal.aborted) {
        setDetail(null);
        setError(cause instanceof ApiError && cause.status === 404 ? t.unavailable : t.menuLoadFail);
      }
    });
    return () => controller.abort();
  }, [menuId, revision, t]);

  function toggle(group: OptionGroup, itemId: string) {
    setError(null);
    setSelected((prev) => {
      const current = prev[group.id] ?? [];
      if (group.multiple) {
        return {
          ...prev,
          [group.id]: current.includes(itemId)
            ? current.filter((id) => id !== itemId)
            : [...current, itemId],
        };
      }
      return { ...prev, [group.id]: current.includes(itemId) ? [] : [itemId] };
    });
  }

  const items = detail?.optionGroups.flatMap(group =>
    group.items.filter(item => selected[group.id]?.includes(item.id))) ?? [];
  const optionItemIds = items.map(item => item.id);
  const availableQuantity = remainingQuantity(lines, menuId, optionItemIds);
  const quantity = Math.min(requestedQuantity, availableQuantity);
  const pricing = detail && quantity > 0
    ? catalogCartLine(detail, { menuId, optionItemIds, quantity }, detail.name).pricing
    : null;

  function add() {
    if (!detail || detail.status !== "ON_SALE" || quantity < 1) return;
    if (!pricing) {
      setError(t.checkOptions);
      return;
    }
    addToCart({
      menuId: detail.id,
      name: detail.name,
      optionIds: optionItemIds,
      optionText: items.map((i) => i.name).join(", "),
      qty: quantity,
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest/40 p-4"
      onClick={onClose}
    >
      <div role="dialog" aria-modal="true" aria-label={detail?.name ?? error ?? t.loading}
        className="flex max-h-[90dvh] w-full max-w-xl flex-col rounded-[24px] bg-cream p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {!detail ? (
          <div className="flex justify-between"><p className="text-latte">{error ?? t.loading}</p>
            <button type="button" onClick={onClose}>{t.close}</button></div>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <CatalogImage url={detail.imageUrl} className="h-16 w-20 shrink-0 rounded-xl object-cover" />
                <div>
                  <h2 className="font-display text-2xl">{detail.name}</h2>
                  {detail.description && <p className="text-latte">{detail.description}</p>}
                  <Price base={detail.basePrice} sell={detail.sellPrice} />
                </div>
              </div>
              <button type="button" onClick={onClose} className="text-latte">
                {t.close}
              </button>
            </div>

            <div className="mt-5 flex max-h-[50vh] flex-col gap-5 overflow-y-auto">
              {detail.optionGroups.map((g) => (
                <fieldset key={g.id}>
                  <legend className="mb-2 font-medium">
                    <span className="inline-flex items-center gap-2">
                      <CatalogImage url={g.imageUrl} className="h-10 w-12 rounded-lg object-cover" />
                      {g.name}
                      {g.required && <span className="text-sm text-clay">{t.required}</span>}
                    </span>
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {!g.required && (
                      <button type="button" disabled={detail.status !== "ON_SALE"}
                        aria-pressed={!g.items.some(item => selected[g.id]?.includes(item.id))}
                        onClick={() => {
                          setSelected(prev => ({ ...prev, [g.id]: [] }));
                          setError(null);
                        }}
                        className="rounded-full border border-forest px-4 py-2 aria-pressed:bg-forest aria-pressed:text-cream">
                        {t.noSelection}
                      </button>
                    )}
                    {g.items.map((item) => {
                      const on = (selected[g.id] ?? []).includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={detail.status !== "ON_SALE"}
                          aria-pressed={on}
                          onClick={() => toggle(g, item.id)}
                          className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${
                            on ? "bg-forest text-cream" : "border border-forest"
                          }`}
                        >
                          <CatalogImage url={item.imageUrl} className="h-10 w-10 shrink-0 rounded-full object-cover" />
                          <span>{item.name}
                            {(item.basePrice !== 0 || item.sellPrice !== 0) && <> · <Price base={item.basePrice} sell={item.sellPrice} adjustment /></>}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="font-medium">{t.quantity}</span>
              <div className="flex items-center gap-3">
                <button type="button" aria-label={t.decreaseQuantity}
                  disabled={quantity <= 1 || detail.status !== "ON_SALE"}
                  onClick={() => setRequestedQuantity(quantity - 1)}
                  className="h-11 w-11 rounded-full border border-forest disabled:opacity-40">−</button>
                <output aria-label={t.quantity} className="min-w-8 text-center text-xl tabular-nums">{quantity}</output>
                <button type="button" aria-label={t.increaseQuantity}
                  disabled={quantity >= availableQuantity || detail.status !== "ON_SALE"}
                  onClick={() => setRequestedQuantity(quantity + 1)}
                  className="h-11 w-11 rounded-full border border-forest disabled:opacity-40">+</button>
              </div>
            </div>
            {availableQuantity === 0 && <p className="mt-3 text-clay">{t.quantityLimit}</p>}
            {error && <p className="mt-3 text-clay">{error}</p>}

            <button
              type="button"
              onClick={add}
              disabled={detail.status !== "ON_SALE" || quantity < 1}
              className="mt-4 w-full rounded-[14px] bg-forest py-4 text-lg text-cream disabled:opacity-50"
            >
              {detail.status === "SOLD_OUT" ? t.soldOut : t.addToCart}
              {pricing && ` · ${t.formatWon(pricing.lineSellAmount)}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
