"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Header } from "@/components/Shell";
import { CartPanel } from "@/components/CartPanel";
import { ItemModal } from "@/components/ItemModal";
import { menuApi } from "@/lib/api";
import type { Category, MenuSummary } from "@/lib/menu";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/i18n";

export default function MenuPage() {
  const router = useRouter();
  const { orderType } = useKiosk();
  const t = useT();
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [menus, setMenus] = useState<MenuSummary[]>([]);
  const [popular, setPopular] = useState<MenuSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // SSE 알림에서 최신 카테고리를 읽기 위한 ref
  const categoryRef = useRef<number | null>(null);
  useEffect(() => {
    categoryRef.current = categoryId;
  }, [categoryId]);

  useEffect(() => {
    if (!orderType) router.replace("/order-type");
  }, [orderType, router]);

  const loadMenus = useCallback(
    async (cid: number | null) => {
      try {
        setMenus(await menuApi.menus(cid ?? undefined));
        setError(null);
      } catch (e) {
        setError(e instanceof Error && e.message ? e.message : t.menuLoadFail);
      }
    },
    [t],
  );

  const loadPopular = useCallback(async () => {
    try {
      setPopular(await menuApi.popular());
    } catch {
      setPopular([]);
    }
  }, []);

  useEffect(() => {
    menuApi
      .categories()
      .then((cs) => {
        setCategories(cs);
        if (cs.length > 0) setCategoryId(cs[0].id);
      })
      .catch((e: Error) => setError(e.message || t.menuLoadFail));
    loadPopular();
  }, [loadPopular, t]);

  useEffect(() => {
    if (categoryId !== null) loadMenus(categoryId);
  }, [categoryId, loadMenus]);

  // SYS-02: 메뉴가 바뀌면 다시 불러오기. 연결은 화면당 한 번만 만듭니다.
  useEffect(() => {
    const es = new EventSource(menuApi.streamUrl());
    es.addEventListener("update", () => {
      loadMenus(categoryRef.current);
      loadPopular();
    });
    return () => es.close();
  }, [loadMenus, loadPopular]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <div className="flex flex-1 gap-6 p-6">
        <main className="flex-1 space-y-6">
          {error && <p className="text-red-600">{error}</p>}

          {popular.length > 0 && (
            <section>
              <h2 className="mb-3 text-lg font-bold">{t.popular}</h2>
              <div className="flex gap-3 overflow-x-auto">
                {popular.map((m) => (
                  <MenuButton key={m.id} menu={m} onClick={() => setSelectedId(m.id)} />
                ))}
              </div>
            </section>
          )}

          <nav className="flex gap-2">
            {categories.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoryId(c.id)}
                className={`rounded-full border px-5 py-2 ${categoryId === c.id ? "bg-black text-white" : "bg-white"}`}
              >
                {c.name}
              </button>
            ))}
          </nav>

          <section className="grid grid-cols-2 gap-4 xl:grid-cols-3">
            {menus.map((m) => (
              <MenuButton key={m.id} menu={m} onClick={() => setSelectedId(m.id)} />
            ))}
          </section>
        </main>

        <div className="w-96">
          <CartPanel />
        </div>
      </div>

      {selectedId !== null && <ItemModal menuId={selectedId} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function MenuButton({ menu, onClick }: { menu: MenuSummary; onClick: () => void }) {
  const t = useT();
  return (
    <button
      onClick={onClick}
      disabled={menu.soldOut}
      className="flex min-w-40 flex-col rounded-2xl bg-white p-4 text-left shadow disabled:opacity-50"
    >
      <span className="font-semibold">{menu.name}</span>
      <span className="mt-1 text-neutral-600">{t.formatWon(menu.price)}</span>
      {menu.soldOut && <span className="mt-2 text-sm font-bold text-red-600">{t.soldOut}</span>}
    </button>
  );
}