"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "@/lib/api";
import type { Category, MenuSummary } from "@/lib/menu";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";
import { ItemModal } from "@/components/ItemModal";

// 카드 위에 올리는 색 블록 (순서대로 돌아가며 사용)
const SWATCHES = ["bg-wheat", "bg-sage", "bg-butter", "bg-sand"];

// 메뉴 화면: 카테고리, 인기 메뉴, 품절 표시, 옵션 팝업, 장바구니
export default function MenuPage() {
  const router = useRouter();
  const t = useT();
  const { orderType } = useKiosk();

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [menus, setMenus] = useState<MenuSummary[]>([]);
  const [popular, setPopular] = useState<MenuSummary[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 주문 방식을 아직 고르지 않았으면 첫 화면으로
  useEffect(() => {
    if (!orderType) router.replace("/order-type");
  }, [orderType, router]);

  // 카테고리는 한 번만 불러옴
  useEffect(() => {
    menuApi
      .categories()
      .then((list) => {
        setCategories(list);
        setCategoryError(null);
      })
      .catch((e) => setCategoryError(e instanceof Error ? e.message : t.menuLoadFail));
  }, [t]);

  const loadMenus = useCallback(async () => {
    try {
      setMenus(await menuApi.menus(categoryId ?? undefined));
      setPopular(await menuApi.popular());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.menuLoadFail);
    }
  }, [categoryId, t]);

  useEffect(() => {
    loadMenus();
  }, [loadMenus]);

  // 서버에서 메뉴가 바뀌면 다시 불러옴 (SSE)
  const reloadRef = useRef(loadMenus);
  reloadRef.current = loadMenus;

  useEffect(() => {
    const es = new EventSource(menuApi.streamUrl());
    es.addEventListener("changed", () => {
      reloadRef.current();
    });
    return () => es.close();
  }, []);

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl grid-cols-[minmax(0,1fr)_320px] gap-6 p-6">
      <section className="flex flex-col gap-5">
        <header className="flex items-end justify-between">
          <h1 className="font-display text-4xl">{t.menuTitle}</h1>
          <span className="rounded-full bg-forest px-5 py-2 text-cream">
            {orderType === "TAKE_OUT" ? t.takeOut : t.dineIn}
          </span>
        </header>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          <CategoryChip label={t.all} active={categoryId === null} onClick={() => setCategoryId(null)} />
          {categories.map((c) => (
            <CategoryChip
              key={c.id}
              label={c.name}
              active={categoryId === c.id}
              onClick={() => setCategoryId(c.id)}
            />
          ))}
        </nav>

        {categoryError && <p className="text-clay">{categoryError}</p>}
        {error && error !== categoryError && <p className="text-clay">{error}</p>}

        {categoryId === null && popular.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="font-display text-xl">{t.popular}</p>
            <MenuGrid items={popular} onPick={setSelectedId} />
          </div>
        )}

        <MenuGrid items={menus} onPick={setSelectedId} />
      </section>

      <CartSummary />

      {selectedId !== null && (
        <ItemModal menuId={selectedId} onClose={() => setSelectedId(null)} />
      )}
    </main>
  );
}

function CategoryChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 rounded-full px-5 py-2.5 text-base ${
        active ? "bg-forest text-cream" : "border border-forest"
      }`}
    >
      {label}
    </button>
  );
}

function MenuGrid({ items, onPick }: { items: MenuSummary[]; onPick: (id: number) => void }) {
  const t = useT();

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((m, i) => (
        <button
          key={m.id}
          type="button"
          disabled={m.soldOut}
          onClick={() => onPick(m.id)}
          className="flex flex-col gap-3 rounded-[20px] bg-cream p-4 text-left disabled:opacity-60"
        >
          <div className={`h-16 rounded-[14px] ${SWATCHES[i % SWATCHES.length]}`} />
          <div>
            <p className="text-lg font-medium">{m.name}</p>
            <p className="text-latte">{m.soldOut ? t.soldOut : t.formatWon(m.price)}</p>
          </div>
        </button>
      ))}
    </div>
  );
}

// 장바구니: 담은 메뉴, 수량 조절, 합계, 결제 이동 (언어에 따라 문구 변경)
function CartSummary() {
  const router = useRouter();
  const t = useT();
  const { lines, cartTotal, changeQty, removeLine } = useKiosk();
  const isEmpty = lines.length === 0;

  return (
    <aside className="flex min-h-[70vh] flex-col gap-4 rounded-[20px] bg-cream p-5">
      <p className="font-display text-xl">{t.cart}</p>

      {isEmpty ? (
        <p className="py-10 text-center text-latte">{t.cartEmpty}</p>
      ) : (
        <ul className="flex flex-1 flex-col gap-4 overflow-y-auto">
          {lines.map((line) => (
            <li key={line.key} className="flex flex-col gap-2 border-b border-sand pb-4">
              <div className="flex justify-between gap-2">
                <div>
                  <p className="font-medium">{line.name}</p>
                  {line.optionText && <p className="text-sm text-latte">{line.optionText}</p>}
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
                  <button type="button" onClick={() => changeQty(line.key, 1)} className="h-9 w-9 rounded-full border border-sand">
                    +
                  </button>
                </div>
                <span className="font-medium">{t.formatWon(line.unitPrice * line.qty)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-baseline justify-between border-t border-sand pt-4">
        <span className="text-latte">{t.total}</span>
        <span className="text-2xl font-medium">{t.formatWon(cartTotal)}</span>
      </div>

      <button
        type="button"
        onClick={() => router.push("/checkout")}
        disabled={isEmpty}
        className="rounded-[14px] bg-forest py-4 text-lg text-cream disabled:opacity-40"
      >
        {t.checkout}
      </button>
    </aside>
  );
}
