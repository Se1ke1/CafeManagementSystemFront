"use client";

import { useEffect, useState } from "react";
import { menuApi } from "@/lib/api";
import type { MenuDetail, OptionGroup, OptionItem } from "@/lib/menu";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/i18n";

interface Props {
  menuId: number;
  onClose: () => void;
}

// 메뉴 상세 / 옵션 선택 / 담기 팝업 (CUS-04, CUS-07, CUS-08)
export function ItemModal({ menuId, onClose }: Props) {
  const { addLine } = useKiosk();
  const t = useT();
  const [detail, setDetail] = useState<MenuDetail | null>(null);
  const [selected, setSelected] = useState<Record<number, number[]>>({});
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    menuApi
      .detail(menuId)
      .then((d) => {
        if (alive) setDetail(d);
      })
      .catch((e: Error) => {
        if (alive) setError(e.message);
      });
    return () => {
      alive = false;
    };
  }, [menuId]);

  function toggle(group: OptionGroup, item: OptionItem) {
    setSelected((prev) => {
      const current = prev[group.id] ?? [];
      if (group.multiple) {
        const next = current.includes(item.id)
          ? current.filter((id) => id !== item.id)
          : [...current, item.id];
        return { ...prev, [group.id]: next };
      }
      return { ...prev, [group.id]: current[0] === item.id ? [] : [item.id] };
    });
  }

  function add() {
    if (!detail) return;

    for (const group of detail.optionGroups) {
      if (group.required && (selected[group.id]?.length ?? 0) === 0) {
        setError(t.selectRequired(group.name));
        return;
      }
    }

    const chosen = detail.optionGroups.flatMap((g) =>
      g.items.filter((i) => (selected[g.id] ?? []).includes(i.id)),
    );

    addLine({
      menuId: detail.id,
      name: detail.name,
      basePrice: detail.price,
      options: chosen.map((i) => ({ id: i.id, name: i.name, extraPrice: i.extraPrice })),
      quantity,
    });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-6">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 shadow-xl">
        {!detail && !error && <p>{t.loading}</p>}
        {error && !detail && <p className="text-red-600">{error}</p>}

        {detail && (
          <>
            <h2 className="text-2xl font-bold">{detail.name}</h2>
            {detail.description && <p className="mt-1 text-neutral-500">{detail.description}</p>}
            <p className="mt-2 text-lg">{t.formatWon(detail.price)}</p>

            <div className="mt-6 space-y-5">
              {detail.optionGroups.map((g) => (
                <div key={g.id}>
                  <p className="mb-2 font-semibold">
                    {g.name}
                    {g.required && <span className="ml-1 text-red-600">*</span>}
                    <span className="ml-2 text-sm text-neutral-400">
                      {g.multiple ? t.selectMany : t.selectOne}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((i) => {
                      const on = (selected[g.id] ?? []).includes(i.id);
                      return (
                        <button
                          key={i.id}
                          onClick={() => toggle(g, i)}
                          className={`rounded-full border px-4 py-2 ${on ? "bg-black text-white" : ""}`}
                        >
                          {i.name}
                          {i.extraPrice > 0 && ` (+${t.formatWon(i.extraPrice)})`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="h-10 w-10 rounded-full border">
                -
              </button>
              <span className="w-8 text-center text-lg">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(99, q + 1))}
                className="h-10 w-10 rounded-full border"
              >
                +
              </button>
            </div>

            {error && <p className="mt-4 text-red-600">{error}</p>}

            <div className="mt-8 flex gap-3">
              <button onClick={onClose} className="flex-1 rounded-2xl border py-4 text-lg">
                {t.close}
              </button>
              <button
                onClick={add}
                disabled={detail.status === "SOLD_OUT"}
                className="flex-1 rounded-2xl bg-black py-4 text-lg font-bold text-white disabled:bg-neutral-300"
              >
                {detail.status === "SOLD_OUT" ? t.soldOut : t.add}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}