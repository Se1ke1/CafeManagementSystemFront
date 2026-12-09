"use client";

import { useCallback, useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "@/lib/api";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import { OptionSheet } from "@/components/OptionSheet";
import { CatalogImage } from "@/components/CatalogImage";
import { CatalogPrice } from "@/components/CatalogPrice";
import { CartStatus } from "@/components/CartStatus";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";
import { cartText } from "@/lib/cart-text";
import { MAX_LINE_QUANTITY, selectionKey } from "@/lib/cart";
import type { CartLine } from "@/dto/cart";
import type { Category } from "@/dto/catalog";
import type { Id } from "@/dto/common";
import { watchCatalogChanges } from "../../../shared/catalog-events";
import { categoryPaths } from "../../../shared/category-paths";

type Tab = "all" | "popular" | Category["id"];

function useMenuList<T>(read: () => Promise<T[]>, revision: number, onLoaded?: (items: T[]) => void) {
  const [result, setResult] = useState<{ read: typeof read; items: T[]; failed: boolean } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    read().then((data) => {
      if (active) {
        setResult({ read, items: data, failed: false });
        onLoaded?.(data);
      }
    }, () => {
      if (active) setResult(previous => ({ read, items: previous?.read === read ? previous.items : [], failed: true }));
    });
    return () => { active = false; };
  }, [read, attempt, revision, onLoaded]);

  function retry() {
    setResult(null);
    setAttempt((value) => value + 1);
  }
  if (!result || result.read !== read) return { items: [], status: "loading", retry };
  return { items: result.items, status: result.failed ? "failed" : "ready", retry };
}

export default function MenuPage() {
  const router = useRouter();
  const t = useT();
  const { lang, setLang, orderType, cart, status, guest, changeQty, removeLine, clear, refreshCatalogCart } = useKiosk();
  const canEdit = status === "ready";

  const [revision, setRevision] = useState(0);
  const invalidate = useEffectEvent(() => {
    setRevision(value => value + 1);
    refreshCatalogCart();
  });
  useEffect(() => watchCatalogChanges(() => invalidate()), []);
  const [tab, setTab] = useState<Tab>("all");
  const keepAvailableTab = useCallback((items: Category[]) => {
    setTab(current => current === "all" || current === "popular" || items.some(category => category.id === current)
      ? current : "all");
  }, []);
  const categories = useMenuList(menuApi.categories, revision, keepAvailableTab);
  const [sheet, setSheet] = useState<{ menuId: Id; existing?: CartLine; version?: number } | null>(null);
  const readMenus = useCallback(() => {
    if (tab === "popular") return menuApi.popular();
    return menuApi.menus(tab === "all" ? undefined : tab);
  }, [tab]);
  const list = useMenuList(readMenus, revision);
  const tabs: { key: Tab; label: string }[] = [
    { key: "all", label: t("all") },
    { key: "popular", label: t("popular") },
    ...Array.from(categoryPaths(categories.items), ([key, label]) => ({ key, label })),
  ];

  return (
    <main className="flex min-h-dvh flex-col lg:h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div className="flex items-center gap-6">
          <button onClick={() => router.push("/order-type")} className="text-2xl text-latte">
            ← {t("back")}
          </button>
          <h1 className="font-serif text-5xl">{t("menu")}</h1>
          <span className="rounded-full bg-espresso px-5 py-2 text-xl text-cream">
            {orderType === "DINE_IN" ? t("badgeDineIn") : t("badgeTakeOut")}
          </span>
        </div>
        <CustomerAccountControls />
        <div className="flex overflow-hidden rounded-full border-2 border-line text-lg">
          <button
            onClick={() => setLang("ko")}
            className={`px-6 py-3 ${lang === "ko" ? "bg-espresso text-cream" : ""}`}
          >
            한국어
          </button>
          <button
            onClick={() => setLang("en")}
            className={`px-6 py-3 ${lang === "en" ? "bg-espresso text-cream" : ""}`}
          >
            English
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(9rem,14%)_1fr_minmax(19rem,30%)]">
        {/* 카테고리 */}
        <nav className="flex gap-3 overflow-x-auto border-r border-line p-5 lg:flex-col lg:overflow-y-auto">
          {tabs.map((tb) => (
            <button
              key={String(tb.key)}
              aria-pressed={tab === tb.key}
              onClick={() => setTab(tb.key)}
              className={`min-h-[96px] rounded-3xl px-4 text-2xl font-bold ${
                tab === tb.key ? "bg-espresso text-cream" : "bg-paper"
              }`}
            >
              {tb.label}
            </button>
          ))}
          {categories.status === "failed" && (
            <div className="space-y-2 text-latte">
              <p>{t("categoriesFailed")}</p>
              <button onClick={categories.retry} className="underline">{t("retry")}</button>
            </div>
          )}
        </nav>

        {/* 메뉴 */}
        <section className="overflow-y-auto p-6">
          {list.status === "failed" ? (
            <div className="flex h-full flex-col items-center justify-center gap-8">
              <p className="text-3xl text-latte">{t("loadFailed")}</p>
              <button
                onClick={list.retry}
                className="h-24 rounded-3xl bg-espresso px-14 text-3xl font-bold text-cream"
              >
                {t("retry")}
              </button>
            </div>
          ) : list.status === "loading" ? (
            <p className="py-20 text-center text-3xl text-latte">{t("loading")}</p>
          ) : list.items.length === 0 ? (
            <p className="py-20 text-center text-3xl text-latte">{t("noMenus")}</p>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 2xl:grid-cols-3">
              {list.items.map((m) => (
                <button
                  key={m.id}
                  disabled={m.status !== "ON_SALE"}
                  onClick={() => setSheet({ menuId: m.id, version: cart?.version })}
                  className="relative flex min-h-[190px] flex-col justify-between rounded-[28px] bg-paper p-7 text-left disabled:opacity-55"
                >
                  <CatalogImage url={m.imageUrl} className="mb-4 h-28 w-full rounded-2xl object-cover" />
                  <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-serif text-4xl leading-tight">{m.name}</span>
                    {m.isPopular && tab !== "popular" && (
                      <span className="text-lg font-bold text-clay">{t("popular")}</span>
                    )}
                    {m.status === "SOLD_OUT" && (
                      <span className="rounded-full bg-mute px-3 py-1 text-lg text-cream">{t("soldOut")}</span>
                    )}
                  </span>
                  <span className="text-3xl font-bold text-clay">
                    <CatalogPrice lang={lang} basePrice={m.basePrice} sellPrice={m.sellPrice} />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* 장바구니 */}
        <aside className="flex min-h-0 flex-col border-l border-line bg-paper">
          <div className="flex items-center justify-between border-b border-line p-6">
            <h2 className="font-serif text-4xl">{cartText(lang, "cart")}</h2>
            {!!cart?.items.length && (
              <button disabled={!canEdit} onClick={clear} className="text-xl text-latte underline">
                {t("clear")}
              </button>
            )}
          </div>

          {guest && <p className="px-6 pt-4 text-latte">{cartText(lang, "guestCart")}</p>}
          <CartStatus />
          <ul className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
            {cart?.items.length === 0 && (
              <li className="py-20 text-center text-2xl text-latte">{t("emptyCart")}</li>
            )}
            {cart?.items.map(line => {
              const key = selectionKey(line.selection);
              const { quantity } = line.selection;
              const { pricing } = line;
              const name = line.availability === "AVAILABLE" ? line.pricing.menuName : line.lastSelectionLabel;
              return (
                <li key={key} className="rounded-3xl bg-cream p-5">
                  <div className="flex justify-between gap-4">
                    <div>
                      <p className="text-2xl font-bold">{name}</p>
                      {pricing && <p className="mt-1 text-lg text-latte">{pricing.selectedOptions.map(i => i.optionItemName).join(", ")}</p>}
                      {line.availability === "SOLD_OUT" && <p className="text-clay">{t("soldOut")}</p>}
                      {line.availability === "UNAVAILABLE" && <p className="text-clay">{t("unavailable")}</p>}
                      {line.availability === "OPTIONS_CHANGED" && <p className="text-clay">{cartText(lang, "optionsChanged")}</p>}
                      {(pricing || line.availability === "OPTIONS_CHANGED") && (
                        <button className="mt-2 text-latte underline" disabled={!canEdit}
                          onClick={() => setSheet({ menuId: line.selection.menuId, existing: line, version: cart.version })}>
                          {cartText(lang, "edit")}
                        </button>
                      )}
                    </div>
                    <button disabled={!canEdit} aria-label={name + " " + cartText(lang, "remove")} onClick={() => removeLine(key)} className="text-2xl text-latte">
                      ✕
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <button disabled={!canEdit || !pricing} className="stepper" onClick={() => changeQty(key, -1)}>
                        −
                      </button>
                      <span className="w-10 text-center text-3xl font-bold">{quantity}</span>
                      <button disabled={!canEdit || !pricing || quantity >= MAX_LINE_QUANTITY} className="stepper" onClick={() => changeQty(key, 1)}>
                        +
                      </button>
                    </div>
                    <span className="text-2xl font-bold">
                      {pricing && formatPrice(lang, pricing.lineSellAmount)}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="space-y-5 border-t border-line p-6">
            <div className="flex items-end justify-between">
              <span className="text-2xl text-latte">{t("total")}</span>
              <span className="font-serif text-5xl">{cart?.totalSellAmount != null ? formatPrice(lang, cart.totalSellAmount) : "—"}</span>
            </div>
            {cart?.totalSellAmount === null && <p className="text-clay">{cartText(lang, "fixCart")}</p>}
            <button
              disabled={!canEdit || !cart?.items.length || cart.totalSellAmount === null}
              onClick={() => router.push("/checkout")}
              className="h-28 w-full rounded-3xl bg-clay text-4xl font-bold text-paper disabled:bg-mute"
            >
              {cartText(lang, "quote")}
            </button>
          </div>
        </aside>
      </div>

      {sheet && sheet.version === cart?.version && (
        <OptionSheet key={sheet.menuId} menuId={sheet.menuId} revision={revision} existing={sheet.existing} onClose={() => setSheet(null)} />
      )}
    </main>
  );
}
