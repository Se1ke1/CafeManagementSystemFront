"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { CartItemRequest, Lang } from "./menu";

export interface CartLine {
  key: string;
  menuId: number;
  name: string;
  optionIds: number[];
  optionText: string; // 예: "라지 · 아이스"
  unitPrice: number; // 옵션 포함 단가 (화면 표시용, 최종 금액은 서버가 다시 계산)
  qty: number;
}

interface KioskValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  orderType: "DINE_IN" | "TAKE_OUT" | null;
  setOrderType: (type: "DINE_IN" | "TAKE_OUT") => void;
  lines: CartLine[];
  cartCount: number;
  cartTotal: number;
  addToCart: (item: Omit<CartLine, "key" | "qty">) => void;
  changeQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  toRequestItems: () => CartItemRequest[];
}

const KioskContext = createContext<KioskValue | null>(null);

export function KioskProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [orderType, setOrderType] = useState<"DINE_IN" | "TAKE_OUT" | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);

  const addToCart = useCallback((item: Omit<CartLine, "key" | "qty">) => {
    const key = `${item.menuId}|${[...item.optionIds].sort().join(",")}`;
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      return [...prev, { ...item, key, qty: 1 }];
    });
  }, []);

  const changeQty = useCallback((key: string, qty: number) => {
    if (qty <= 0) {
      setLines((prev) => prev.filter((l) => l.key !== key));
      return;
    }
    setLines((prev) => prev.map((l) => (l.key === key ? { ...l, qty } : l)));
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const toRequestItems = useCallback(
    (): CartItemRequest[] =>
      lines.map((l) => ({ menuId: l.menuId, quantity: l.qty, optionItemIds: l.optionIds })),
    [lines],
  );

  const cartCount = lines.reduce((sum, l) => sum + l.qty, 0);
  const cartTotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0);

  const value = useMemo<KioskValue>(
    () => ({
      lang,
      setLang,
      orderType,
      setOrderType,
      lines,
      cartCount,
      cartTotal,
      addToCart,
      changeQty,
      removeLine,
      clearCart,
      toRequestItems,
    }),
    [lang, orderType, lines, cartCount, cartTotal, addToCart, changeQty, removeLine, clearCart, toRequestItems],
  );

  return <KioskContext.Provider value={value}>{children}</KioskContext.Provider>;
}

export function useKiosk(): KioskValue {
  const ctx = useContext(KioskContext);
  if (!ctx) throw new Error("useKiosk는 KioskProvider 안에서만 쓸 수 있습니다.");
  return ctx;
}