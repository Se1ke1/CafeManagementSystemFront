"use client";

import { useEffect, useMemo, useState } from "react";
import { ApiError, menuApi } from "@/lib/api";
import { MAX_LINE_QUANTITY, selectionKey } from "@/lib/cart";
import { cartText } from "@/lib/cart-text";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import { CatalogImage } from "./CatalogImage";
import { CatalogPrice } from "./CatalogPrice";
import type { MenuDetail, OptionGroup } from "@/dto/catalog";
import type { CartLine, OptionPriceSnapshot } from "@/dto/cart";
import type { Id } from "@/dto/common";

export function OptionSheet({ menuId, revision, existing, onClose }: {
  menuId: Id; revision: number; existing?: CartLine; onClose: () => void;
}) {
  const t = useT();
  const { lang, saveLine, status, notice } = useKiosk();
  const [detail, setDetail] = useState<MenuDetail | null>(null);
  const [error, setError] = useState<"unavailable" | "loadFailed" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState<Id[]>(existing?.selection.optionItemIds ?? []);
  const [qty, setQty] = useState(existing?.selection.quantity ?? 1);

  useEffect(() => {
    let active = true;
    menuApi.detail(menuId).then((menu) => {
      if (active) { setDetail(menu); setError(null); }
    }, (cause: unknown) => {
      if (active) {
        setDetail(null);
        setError(cause instanceof ApiError && cause.status === 404 ? "unavailable" : "loadFailed");
      }
    });
    return () => { active = false; };
  }, [menuId, attempt, revision]);

  const chosenItems = useMemo<OptionPriceSnapshot[]>(() => {
    if (!detail) return [];
    return detail.optionGroups.flatMap((g) =>
      g.items.filter(i => selected.includes(i.id)).map(i => ({
        groupId: g.id, groupName: g.name, optionItemId: i.id, optionItemName: i.name,
        basePrice: i.basePrice, sellPrice: i.sellPrice,
      }))
    );
  }, [detail, selected]);

  const unitPrice = (detail?.sellPrice ?? 0) + chosenItems.reduce((sum, i) => sum + i.sellPrice, 0);
  const unitBasePrice = (detail?.basePrice ?? 0) + chosenItems.reduce((sum, i) => sum + i.basePrice, 0);
  const invalidPrice = unitPrice < 0 || unitBasePrice < 0
    || !Number.isSafeInteger(unitPrice * qty) || !Number.isSafeInteger(unitBasePrice * qty);

  const missingRequired =
    !!detail &&
    detail.optionGroups.some(g => g.required && !chosenItems.some(item => item.groupId === g.id));
  const tooMany = detail?.optionGroups.some(g => !g.multiple && chosenItems.filter(item => item.groupId === g.id).length > 1);

  let blockedReason: "soldOut" | "needRequired" | "invalidPrice" | "chooseOne" | null = null;
  if (detail?.status === "SOLD_OUT") blockedReason = "soldOut";
  else if (missingRequired) blockedReason = "needRequired";
  else if (tooMany) blockedReason = "chooseOne";
  else if (invalidPrice) blockedReason = "invalidPrice";

  function toggle(group: OptionGroup, itemId: Id) {
    setSelected(prev => {
      if (!group.multiple) return [...prev.filter(id => !group.items.some(i => i.id === id)), itemId];
      return prev.includes(itemId) ? prev.filter(id => id !== itemId) : [...prev, itemId];
    });
  }

  async function save() {
    if (!detail || detail.status !== "ON_SALE" || blockedReason || status !== "ready") return;
    const saved = await saveLine({
      availability: "AVAILABLE",
      selection: { menuId: detail.id, quantity: qty, optionItemIds: chosenItems.map(i => i.optionItemId).sort() },
      pricing: {
        menuId: detail.id, menuName: detail.name, quantity: qty, basePrice: detail.basePrice, sellPrice: detail.sellPrice,
        selectedOptions: chosenItems, unitBaseAmount: unitBasePrice, unitSellAmount: unitPrice,
        lineBaseAmount: unitBasePrice * qty, lineSellAmount: unitPrice * qty,
      },
    }, existing && selectionKey(existing.selection));
    if (saved) onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-espresso/50">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="option-title"
        className="flex max-h-[88dvh] w-full max-w-5xl flex-col rounded-t-[40px] bg-cream"
      >
        <div className="flex items-start justify-between gap-3 p-4 sm:p-10 sm:pb-6">
          <div className="flex items-center gap-3 sm:gap-5">
            <CatalogImage url={detail?.imageUrl ?? null} className="h-12 w-14 rounded-2xl object-cover sm:h-24 sm:w-32" />
            <div>
              <h2 id="option-title" className="font-serif text-3xl sm:text-6xl">{detail?.name ?? t(error ?? "loading")}</h2>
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
            className="shrink-0 rounded-full border-2 border-espresso px-4 py-2 sm:px-8 sm:py-4 sm:text-2xl"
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

        <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-4 pb-4 sm:px-10 sm:pb-6">
          {detail?.optionGroups.map((g) => (
            <fieldset key={g.id} disabled={detail.status !== "ON_SALE" || status === "saving"}>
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
              <div className="grid gap-3 sm:grid-cols-2 sm:gap-5">
                {!g.required && (
                  <button
                    aria-pressed={!g.items.some(i => selected.includes(i.id))}
                    onClick={() => setSelected(prev => prev.filter(id => !g.items.some(i => i.id === id)))}
                    className="min-h-[100px] rounded-3xl border-2 border-line bg-paper px-8 text-left text-3xl aria-pressed:border-clay aria-pressed:bg-clay aria-pressed:text-paper"
                  >
                    {t("noSelection")}
                  </button>
                )}
                {g.items.map((i) => {
                  const on = selected.includes(i.id);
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

        {notice && <p role="alert" className="px-10 pb-2 text-clay">{cartText(lang, notice)}</p>}
        {detail && (
          <div className="flex flex-wrap items-center gap-3 border-t border-line p-4 sm:gap-8 sm:p-10">
            <div className="flex items-center gap-5">
              <button disabled={qty <= 1 || status === "saving"} className="stepper" onClick={() => setQty(q => Math.max(1, q - 1))}>
                −
              </button>
              <span className="w-14 text-center text-5xl font-bold">{qty}</span>
              <button disabled={qty >= MAX_LINE_QUANTITY || status === "saving"} className="stepper" onClick={() => setQty(q => Math.min(MAX_LINE_QUANTITY, q + 1))}>
                +
              </button>
            </div>
            <button
              disabled={blockedReason !== null || status !== "ready"}
              onClick={save}
              className="min-h-16 min-w-40 flex-1 rounded-3xl bg-espresso px-2 text-xl font-bold text-cream disabled:bg-mute disabled:text-espresso sm:h-28 sm:text-4xl"
            >
              {blockedReason ? t(blockedReason) : `${existing ? cartText(lang, "save") : t("addToCart")} · ${formatPrice(lang, unitPrice * qty)}`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
