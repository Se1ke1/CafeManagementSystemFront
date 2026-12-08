"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "@/lib/api";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import { OptionSheet } from "@/components/OptionSheet";
import { CatalogImage } from "@/components/CatalogImage";
import { CatalogPrice } from "@/components/CatalogPrice";
import type { Category } from "@/dto/catalog";
import type { Id } from "@/dto/common";

type Tab = "all" | "popular" | Category["id"];

function useMenuList<T>(read: () => Promise<T[]>) {
  const [result, setResult] = useState<{ read: typeof read; items: T[] | null } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    read().then((data) => {
      if (active) setResult({ read, items: data });
    }, () => {
      if (active) setResult({ read, items: null });
    });
    return () => { active = false; };
  }, [read, attempt]);

  function retry() {
    setResult(null);
    setAttempt((value) => value + 1);
  }
  if (!result || result.read !== read) return { items: [], status: "loading", retry };
  return { items: result.items ?? [], status: result.items ? "ready" : "failed", retry };
}

export default function MenuPage() {
  const router = useRouter();
  const t = useT();
  const { lang, setLang, orderType, lines, changeQty, removeLine, clear, total } = useKiosk();

  const categories = useMenuList(menuApi.categories);
  const [tab, setTab] = useState<Tab>("all");
  const [openMenuId, setOpenMenuId] = useState<Id | null>(null);
  const readMenus = useCallback(() => {
    if (tab === "popular") return menuApi.popular();
    return menuApi.menus(tab === "all" ? undefined : tab);
  }, [tab]);
  const list = useMenuList(readMenus);
  const tabs: { key: Tab; label: string }[] = [
    { key: "all", label: t("all") },
    { key: "popular", label: t("popular") },
    ...categories.items.map((c) => ({ key: c.id, label: c.categoryName })),
  ];

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center justify-between border-b border-line px-8 py-5">
        <div className="flex items-center gap-6">
          <button onClick={() => router.push("/order-type")} className="text-2xl text-latte">
            ← {t("back")}
          </button>
          <h1 className="font-serif text-5xl">{t("menu")}</h1>
          <span className="rounded-full bg-espresso px-5 py-2 text-xl text-cream">
            {orderType === "DINE_IN" ? t("badgeDineIn") : t("badgeTakeOut")}
          </span>
        </div>
        <div className="flex overflow-hidden rounded-full border-2 border-line text-2xl">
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

      <div className="grid min-h-0 flex-1 grid-cols-[200px_1fr_420px]">
        {/* 카테고리 */}
        <nav className="flex flex-col gap-3 overflow-y-auto border-r border-line p-5">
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
            <div className="grid grid-cols-3 gap-5">
              {list.items.map((m) => (
                <button
                  key={m.id}
                  disabled={m.status !== "ON_SALE"}
                  onClick={() => setOpenMenuId(m.id)}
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
            <h2 className="font-serif text-4xl">{t("yourOrder")}</h2>
            {lines.length > 0 && (
              <button onClick={clear} className="text-xl text-latte underline">
                {t("clear")}
              </button>
            )}
          </div>

          <ul className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-6">
            {lines.length === 0 && (
              <li className="py-20 text-center text-2xl text-latte">{t("emptyCart")}</li>
            )}
            {lines.map((l) => (
              <li key={l.key} className="rounded-3xl bg-cream p-5">
                <div className="flex justify-between gap-4">
                  <div>
                    <p className="text-2xl font-bold">{l.name}</p>
                    {l.optionText && <p className="mt-1 text-lg text-latte">{l.optionText}</p>}
                  </div>
                  <button onClick={() => removeLine(l.key)} className="text-2xl text-latte">
                    ✕
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button className="stepper" onClick={() => changeQty(l.key, -1)}>
                      −
                    </button>
                    <span className="w-10 text-center text-3xl font-bold">{l.quantity}</span>
                    <button className="stepper" onClick={() => changeQty(l.key, 1)}>
                      +
                    </button>
                  </div>
                  <span className="text-2xl font-bold">
                    {formatPrice(lang, l.unitPrice * l.quantity)}
                  </span>
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-5 border-t border-line p-6">
            <div className="flex items-end justify-between">
              <span className="text-2xl text-latte">{t("total")}</span>
              <span className="font-serif text-5xl">{formatPrice(lang, total)}</span>
            </div>
            <button
              disabled={lines.length === 0}
              onClick={() => router.push("/checkout")}
              className="h-28 w-full rounded-3xl bg-clay text-4xl font-bold text-paper disabled:bg-mute"
            >
              {t("pay")}
            </button>
          </div>
        </aside>
      </div>

      {openMenuId !== null && (
        <OptionSheet key={openMenuId} menuId={openMenuId} onClose={() => setOpenMenuId(null)} />
      )}
    </main>
  );
}
