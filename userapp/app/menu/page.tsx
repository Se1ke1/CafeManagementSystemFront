"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "@/lib/api";
import { formatPrice } from "@/lib/i18n";
import { useKiosk, useT } from "@/lib/store";
import { OptionSheet } from "@/components/OptionSheet";
import type { Category } from "@/dto/catalog";

type Tab = "all" | "popular" | Category["id"];

function useMenuList<T>(read: () => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    read().then((data) => {
      if (active) {
        setItems(data);
        setStatus("ready");
      }
    }, () => {
      if (active) setStatus("failed");
    });
    return () => { active = false; };
  }, [read, attempt]);

  function retry() {
    setStatus("loading");
    setAttempt((value) => value + 1);
  }
  return { items, status, retry };
}

export default function MenuPage() {
  const router = useRouter();
  const t = useT();
  const { lang, setLang, orderType, lines, changeQty, removeLine, clear, total } = useKiosk();

  const categories = useMenuList(menuApi.categories);
  const menus = useMenuList(menuApi.menus);
  const popular = useMenuList(menuApi.popular);
  const [tab, setTab] = useState<Tab>("all");
  const [openMenuId, setOpenMenuId] = useState<number | null>(null);

  const list = tab === "popular" ? popular : menus;
  const visible = tab === "all" || tab === "popular" ? list.items : list.items.filter(
    (menu) => typeof menu.categoryId === "string" && menu.categoryId.toLowerCase() === tab.toLowerCase(),
  );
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
          ) : (
            <div className="grid grid-cols-3 gap-5">
              {visible.map((m) => (
                <button
                  key={m.id}
                  disabled={m.soldOut}
                  onClick={() => setOpenMenuId(m.id)}
                  className="relative flex min-h-[190px] flex-col justify-between rounded-[28px] bg-paper p-7 text-left disabled:opacity-55"
                >
                  <span className="font-serif text-4xl leading-tight">{m.name}</span>
                  <span className="text-3xl font-bold text-clay">{formatPrice(lang, m.price)}</span>
                  {m.soldOut && (
                    <span className="absolute right-5 top-5 rounded-full bg-mute px-4 py-1 text-lg">
                      {t("soldOut")}
                    </span>
                  )}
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
        <OptionSheet menuId={openMenuId} onClose={() => setOpenMenuId(null)} />
      )}
    </main>
  );
}
