"use client";

import { useEffect, useMemo, useState } from "react";
import { menuApi } from "@/lib/api";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import type { MenuDetail, OptionGroup, OptionItem } from "@/dto/legacy";

export function OptionSheet({ menuId, onClose }: { menuId: number; onClose: () => void }) {
  const t = useT();
  const { lang, addLine } = useKiosk();
  const [detail, setDetail] = useState<MenuDetail | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<Record<number, number[]>>({});
  const [qty, setQty] = useState(1);

  useEffect(() => {
    menuApi.detail(menuId).then(setDetail).catch(() => setFailed(true));
  }, [menuId]);

  const chosenItems = useMemo<OptionItem[]>(() => {
    if (!detail) return [];
    return detail.optionGroups.flatMap((g) =>
      g.items.filter((i) => (selected[g.id] ?? []).includes(i.id))
    );
  }, [detail, selected]);

  const unitPrice = (detail?.price ?? 0) + chosenItems.reduce((sum, i) => sum + i.extraPrice, 0);

  const missingRequired =
    !!detail &&
    detail.optionGroups.some((g) => g.required && (selected[g.id] ?? []).length === 0);

  function toggle(group: OptionGroup, itemId: number) {
    setSelected((prev) => {
      const current = prev[group.id] ?? [];
      if (group.multiple) {
        const next = current.includes(itemId)
          ? current.filter((id) => id !== itemId)
          : [...current, itemId];
        return { ...prev, [group.id]: next };
      }
      // 한 개만 고르는 그룹은 다른 항목을 누르면 바뀝니다.
      return { ...prev, [group.id]: current.includes(itemId) ? [] : [itemId] };
    });
  }

  function add() {
    if (!detail || missingRequired) return;
    addLine(
      {
        menuId: detail.id,
        name: detail.name,
        optionText: chosenItems.map((i) => i.name).join(", "),
        optionIds: chosenItems.map((i) => i.id),
        unitPrice,
      },
      qty
    );
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/50">
      <div className="flex max-h-[88dvh] w-full max-w-5xl flex-col rounded-t-[40px] bg-cream">
        <div className="flex items-start justify-between p-10 pb-6">
          <div>
            <h2 className="font-serif text-6xl">{detail?.name ?? "..."}</h2>
            {detail && (
              <p className="mt-3 text-3xl font-bold text-clay">{formatPrice(lang, detail.price)}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="rounded-full border-2 border-espresso px-8 py-4 text-2xl"
          >
            {t("close")}
          </button>
        </div>

        {failed && <p className="px-10 text-2xl text-clay">{t("loadFailed")}</p>}

        <div className="flex-1 space-y-10 overflow-y-auto px-10 pb-6">
          {detail?.optionGroups.map((g) => (
            <section key={g.id}>
              <h3 className="mb-5 flex items-center gap-4 text-3xl font-bold">
                {g.name}
                <span className="rounded-full bg-espresso px-4 py-1 text-lg font-normal text-cream">
                  {g.required ? t("requiredOption") : t("optionalOption")}
                </span>
              </h3>
              <div className="grid grid-cols-2 gap-5">
                {g.items.map((i) => {
                  const on = (selected[g.id] ?? []).includes(i.id);
                  return (
                    <button
                      key={i.id}
                      onClick={() => toggle(g, i.id)}
                      className={`flex min-h-[100px] items-center justify-between rounded-3xl border-2 px-8 text-3xl ${
                        on ? "border-clay bg-clay text-paper" : "border-line bg-paper"
                      }`}
                    >
                      <span>{i.name}</span>
                      {i.extraPrice > 0 && (
                        <span className="text-2xl">+{formatPrice(lang, i.extraPrice)}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>

        <div className="flex items-center gap-8 border-t border-line p-10">
          <div className="flex items-center gap-5">
            <button className="stepper" onClick={() => setQty((q) => Math.max(1, q - 1))}>
              −
            </button>
            <span className="w-14 text-center text-5xl font-bold">{qty}</span>
            <button className="stepper" onClick={() => setQty((q) => q + 1)}>
              +
            </button>
          </div>
          <button
            disabled={!detail || missingRequired}
            onClick={add}
            className="h-28 flex-1 rounded-3xl bg-espresso text-4xl font-bold text-cream disabled:bg-mute disabled:text-espresso"
          >
            {missingRequired
              ? t("needRequired")
              : `${t("addToCart")} · ${formatPrice(lang, unitPrice * qty)}`}
          </button>
        </div>
      </div>
    </div>
  );
}
