"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { menuApi } from "@/lib/api";
import type { Category, MenuSummary } from "@/dto/kiosk";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";
import { CartSummary } from "@/components/CartSummary";
import { CatalogImage } from "@/components/CatalogImage";
import { ItemModal } from "@/components/ItemModal";
import { EndVisitButton } from "@/components/EndVisitButton";
import { Price } from "@/components/OrderPrices";
import { watchCatalogChanges } from "../../../shared/catalog-events";
import { categoryPaths } from "../../../shared/category-paths";

// 카드 위에 올리는 색 블록 (순서대로 돌아가며 사용)
const SWATCHES = ["bg-wheat", "bg-sage", "bg-butter", "bg-sand"];

// 메뉴 화면: 카테고리, 인기 메뉴, 품절 표시, 옵션 팝업, 장바구니
export default function MenuPage() {
  const router = useRouter();
  const t = useT();
  const { orderType, ready, member } = useKiosk();

  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [menus, setMenus] = useState<MenuSummary[]>([]);
  const [popular, setPopular] = useState<MenuSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => watchCatalogChanges(() => setRevision(value => value + 1)), []);

  // 주문 방식을 아직 고르지 않았으면 첫 화면으로
  useEffect(() => {
    if (ready && !orderType) router.replace("/order-type");
  }, [orderType, ready, router]);

  useEffect(() => {
    const controller = new AbortController();
    menuApi.categories(controller.signal).then(items => {
      if (controller.signal.aborted) return;
      setCategories(items);
      setCategoryId(current => current !== null && !items.some(category => category.id === current) ? null : current);
      setCategoryError(null);
    }).catch(error => {
      if (!controller.signal.aborted) setCategoryError(error.message);
    });
    return () => controller.abort();
  }, [revision]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([menuApi.menus(categoryId, signal), categoryId ? [] : menuApi.popular(signal)]).then(([list, best]) => {
      if (signal.aborted) return;
      setMenus(list);
      setPopular(best);
      setError(null);
    }).catch(error => { if (!signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, [categoryId, revision]);

  return (
    <main className="mx-auto grid min-h-screen max-w-6xl grid-cols-[minmax(0,1fr)_320px] gap-6 p-6">
      <section className="flex flex-col gap-5">
        <header className="flex items-end justify-between">
          <h1 className="font-display text-4xl">{t.menuTitle}</h1>
          {member && <div className="text-right">{t.memberOrder} · {member.name}<EndVisitButton /></div>}
          <span className="rounded-full bg-forest px-5 py-2 text-cream">
            {orderType === "TAKE_OUT" ? t.takeOut : t.dineIn}
          </span>
        </header>

        <nav className="flex gap-2 overflow-x-auto pb-1">
          <CategoryChip label={t.all} active={categoryId === null} onClick={() => setCategoryId(null)} />
          {Array.from(categoryPaths(categories), ([id, label]) => (
            <CategoryChip
              key={id}
              label={label}
              active={categoryId === id}
              onClick={() => setCategoryId(id)}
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

      <CartSummary revision={revision} />

      {selectedId !== null && (
        <ItemModal key={selectedId} menuId={selectedId} revision={revision} onClose={() => setSelectedId(null)} />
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

function MenuGrid({ items, onPick }: { items: MenuSummary[]; onPick: (id: string) => void }) {
  const t = useT();

  return (
    <div className="grid grid-cols-2 gap-3">
      {items.map((m, i) => (
        <button
          key={m.id}
          type="button"
          disabled={m.status !== "ON_SALE"}
          onClick={() => onPick(m.id)}
          className="flex flex-col gap-3 rounded-[20px] bg-cream p-4 text-left disabled:opacity-60"
        >
          <div className={`h-24 overflow-hidden rounded-[14px] ${SWATCHES[i % SWATCHES.length]}`}>
            <CatalogImage url={m.imageUrl} className="h-full w-full object-cover" />
          </div>
          <div>
            <p className="text-lg font-medium">{m.name}</p>
            <p className="text-latte">{m.status !== "ON_SALE" && <span className="mr-2">{t.soldOut}</span>}
              <Price base={m.basePrice} sell={m.sellPrice} /></p>
          </div>
        </button>
      ))}
    </div>
  );
}
