"use client";

import { useEffect, useState } from "react";
import { menuApi } from "@/lib/api";
import type { MenuDetail, OptionGroup } from "@/dto/kiosk";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

// 옵션 선택 팝업 (CUS-06~08). 필수 옵션을 안 고르면 담지 않습니다.
export function ItemModal({ menuId, onClose }: { menuId: string; onClose: () => void }) {
  const t = useT();
  const { addToCart } = useKiosk();
  const [detail, setDetail] = useState<MenuDetail | null>(null);
  const [selected, setSelected] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    menuApi
      .detail(menuId)
      .then(setDetail)
      .catch(() => setError(t.menuLoadFail));
  }, [menuId, t]);

  function toggle(group: OptionGroup, itemId: string) {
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

  // 고른 옵션 항목들
  function chosenItems() {
    if (!detail) return [];
    const ids = Object.values(selected).flat();
    return detail.optionGroups.flatMap((g) => g.items).filter((i) => ids.includes(i.id));
  }

  function add() {
    if (!detail || detail.status !== "ON_SALE") return;
    const missing = detail.optionGroups.some(
      (g) => g.required && !(selected[g.id]?.length > 0),
    );
    if (missing) {
      setError(t.requiredOption);
      return;
    }
    const items = chosenItems();
    const extra = items.reduce((sum, i) => sum + i.sellPrice, 0);
    addToCart({
      menuId: detail.id,
      name: detail.name,
      optionIds: items.map((i) => i.id),
      optionText: items.map((i) => i.name).join(", "),
      unitPrice: detail.sellPrice + extra,
    });
    onClose();
  }

  const total = detail ? detail.sellPrice + chosenItems().reduce((s, i) => s + i.sellPrice, 0) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-forest/40 p-4"
      onClick={onClose}
    >
      <div role="dialog" aria-modal="true" aria-label={detail?.name ?? t.loading}
        className="w-full max-w-xl rounded-[24px] bg-cream p-6"
        onClick={(e) => e.stopPropagation()}
      >
        {!detail ? (
          <p className="text-latte">{error ?? t.loading}</p>
        ) : (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl">{detail.name}</h2>
                {detail.description && <p className="text-latte">{detail.description}</p>}
              </div>
              <button type="button" onClick={onClose} className="text-latte">
                {t.close}
              </button>
            </div>

            <div className="mt-5 flex max-h-[50vh] flex-col gap-5 overflow-y-auto">
              {detail.optionGroups.map((g) => (
                <div key={g.id}>
                  <p className="mb-2 font-medium">
                    {g.name}
                    {g.required && <span className="ml-2 text-sm text-clay">{t.required}</span>}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((item) => {
                      const on = (selected[g.id] ?? []).includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={on}
                          onClick={() => toggle(g, item.id)}
                          className={`rounded-full px-4 py-2 ${
                            on ? "bg-forest text-cream" : "border border-forest"
                          }`}
                        >
                          {item.name}
                          {item.sellPrice !== 0 && ` (${item.sellPrice > 0 ? "+" : ""}${t.formatWon(item.sellPrice)})`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {error && <p className="mt-3 text-clay">{error}</p>}

            <button
              type="button"
              onClick={add}
              disabled={detail.status !== "ON_SALE"}
              className="mt-6 w-full rounded-[14px] bg-forest py-4 text-lg text-cream"
            >
              {t.addToCart} · {t.formatWon(total)}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
