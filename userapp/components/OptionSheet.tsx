"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiError, menuApi } from "@/lib/api";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import { CatalogImage } from "./CatalogImage";
import { CatalogPrice } from "./CatalogPrice";
import type { MenuDetail, OptionGroup, OptionItem } from "@/dto/catalog";
import type { Id } from "@/dto/common";

export function OptionSheet({ menuId, onClose }: { menuId: Id; onClose: () => void }) {
  const t = useT();
  const { lang, addLine } = useKiosk();
  const [detail, setDetail] = useState<MenuDetail | null>(null);
  const [error, setError] = useState<"unavailable" | "loadFailed" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Record<Id, Id[]>>({});
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let active = true;
    menuApi.detail(menuId).then((menu) => {
      if (active) setDetail(menu);
    }, (cause: unknown) => {
      if (active) setError(cause instanceof ApiError && cause.status === 404 ? "unavailable" : "loadFailed");
    });
    return () => { active = false; };
  }, [menuId, attempt]);

  const chosenItems = useMemo<OptionItem[]>(() => {
    if (!detail) return [];
    return detail.optionGroups.flatMap((g) =>
      g.items.filter((i) => (selected[g.id] ?? []).includes(i.id))
    );
  }, [detail, selected]);

  const unitPrice = (detail?.sellPrice ?? 0) + chosenItems.reduce((sum, i) => sum + i.sellPrice, 0);
  const unitBasePrice = (detail?.basePrice ?? 0) + chosenItems.reduce((sum, i) => sum + i.basePrice, 0);
  const invalidPrice = unitPrice < 0 || unitBasePrice < 0
    || !Number.isSafeInteger(unitPrice * qty) || !Number.isSafeInteger(unitBasePrice * qty);

  const missingRequired =
    !!detail &&
    detail.optionGroups.some((g) => g.required && (selected[g.id] ?? []).length === 0);

  let blockedReason: "soldOut" | "needRequired" | "invalidPrice" | null = null;
  if (detail?.status === "SOLD_OUT") blockedReason = "soldOut";
  else if (missingRequired) blockedReason = "needRequired";
  else if (invalidPrice) blockedReason = "invalidPrice";

  function toggle(group: OptionGroup, itemId: Id) {
    setSelected((prev) => {
      const current = prev[group.id] ?? [];
      if (group.multiple) {
        const next = current.includes(itemId)
          ? current.filter((id) => id !== itemId)
          : [...current, itemId];
        return { ...prev, [group.id]: next };
      }
      // 한 개만 고르는 그룹은 다른 항목을 누르면 바뀝니다.
      return { ...prev, [group.id]: [itemId] };
    });
  }

  function add() {
    if (!detail || detail.status !== "ON_SALE" || blockedReason) return;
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
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="option-title"
        className="flex max-h-[88dvh] w-full max-w-5xl flex-col rounded-t-[40px] bg-cream"
      >
        <div className="flex items-start justify-between p-10 pb-6">
          <div className="flex items-center gap-5">
            <CatalogImage url={detail?.imageUrl ?? null} className="h-24 w-32 rounded-2xl object-cover" />
            <div>
              <h2 id="option-title" className="font-serif text-6xl">{detail?.name ?? t(error ?? "loading")}</h2>
              {detail && (
                <>
                  {detail.description && <p className="mt-2 text-xl text-latte">{detail.description}</p>}
                  <p className="mt-3 text-3xl font-bold text-clay">
                    <CatalogPrice lang={lang} basePrice={detail.basePrice} sellPrice={detail.sellPrice} />
                  </p>
                </>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full border-2 border-espresso px-8 py-4 text-2xl"
          >
            {t("close")}
          </button>
        </div>

        {error === "loadFailed" && (
          <button
            className="self-start px-10 pb-6 text-2xl underline"
            onClick={() => {
              setError(null);
              setAttempt((value) => value + 1);
            }}
          >
            {t("retry")}
          </button>
        )}

        <div className="flex-1 space-y-10 overflow-y-auto px-10 pb-6">
          {detail?.optionGroups.map((g) => (
            <fieldset key={g.id} disabled={detail.status !== "ON_SALE"}>
              <legend className="mb-4 text-3xl font-bold">
                <span className="inline-flex flex-wrap items-center gap-4">
                  <CatalogImage url={g.imageUrl} className="h-16 w-20 rounded-xl object-cover" />
                  {g.name}
                  <span className="rounded-full bg-espresso px-4 py-1 text-lg font-normal text-cream">
                    {g.required ? t("requiredOption") : t("optionalOption")}
                  </span>
                  <span className="text-xl font-normal text-latte">
                    {t(g.multiple ? "chooseMultiple" : "chooseOne")}
                  </span>
                </span>
              </legend>
              {g.description && <p className="mb-4 text-xl text-latte">{g.description}</p>}
              <div className="grid grid-cols-2 gap-5">
                {!g.required && (
                  <button
                    aria-pressed={!selected[g.id]?.length}
                    onClick={() => setSelected((prev) => ({ ...prev, [g.id]: [] }))}
                    className="min-h-[100px] rounded-3xl border-2 border-line bg-paper px-8 text-left text-3xl aria-pressed:border-clay aria-pressed:bg-clay aria-pressed:text-paper"
                  >
                    {t("noSelection")}
                  </button>
                )}
                {g.items.map((i) => {
                  const on = (selected[g.id] ?? []).includes(i.id);
                  return (
                    <button
                      key={i.id}
                      aria-pressed={on}
                      onClick={() => toggle(g, i.id)}
                      className={`flex min-h-[100px] items-center justify-between rounded-3xl border-2 px-8 text-3xl ${
                        on ? "border-clay bg-clay text-paper" : "border-line bg-paper"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <CatalogImage url={i.imageUrl} className="h-16 w-16 rounded-xl object-cover" />
                        <span>
                          {i.name}
                          {i.description && <span className="block text-lg">{i.description}</span>}
                        </span>
                      </span>
                      <span className="text-2xl">
                        <CatalogPrice lang={lang} basePrice={i.basePrice} sellPrice={i.sellPrice} adjustment />
                      </span>
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>

        {detail && (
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
              disabled={blockedReason !== null}
              onClick={add}
              className="h-28 flex-1 rounded-3xl bg-espresso text-4xl font-bold text-cream disabled:bg-mute disabled:text-espresso"
            >
              {blockedReason ? t(blockedReason) : `${t("addToCart")} · ${formatPrice(lang, unitPrice * qty)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
