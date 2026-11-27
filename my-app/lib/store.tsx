"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { OrderType } from "./menu";

// 화면 언어 (CUS-01)
export type Lang = "ko" | "en";

export interface CartLine {
  key: string;
  menuId: number;
  name: string;
  basePrice: number;
  options: { id: number; name: string; extraPrice: number }[];
  quantity: number;
}

interface AddLineInput {
  menuId: number;
  name: string;
  basePrice: number;
  options: { id: number; name: string; extraPrice: number }[];
  quantity: number;
}

interface KioskState {
  lang: Lang;
  setLang: (lang: Lang) => void;
  orderType: OrderType | null;
  setOrderType: (type: OrderType | null) => void;
  lines: CartLine[];
  addLine: (input: AddLineInput) => void;
  changeQuantity: (key: string, quantity: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
  count: number;
  estimatedTotal: number;
}

const KioskContext = createContext<KioskState | null>(null);

function makeKey(menuId: number, optionIds: number[]) {
  return `${menuId}|${[...optionIds].sort((a, b) => a - b).join(",")}`;
}

export function KioskProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [orderType, setOrderType] = useState<OrderType | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);

  const addLine = useCallback((input: AddLineInput) => {
    const key = makeKey(input.menuId, input.options.map((o) => o.id));
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) {
        return prev.map((l) =>
          l.key === key ? { ...l, quantity: Math.min(99, l.quantity + input.quantity) } : l,
        );
      }
      return [
        ...prev,
        {
          key,
          menuId: input.menuId,
          name: input.name,
          basePrice: input.basePrice,
          options: input.options,
          quantity: input.quantity,
        },
      ];
    });
  }, []);

  const changeQuantity = useCallback((key: string, quantity: number) => {
    setLines((prev) =>
      quantity <= 0
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(99, quantity) } : l)),
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setLines([]);
    setOrderType(null);
  }, []);

  const value = useMemo<KioskState>(() => {
    const count = lines.reduce((sum, l) => sum + l.quantity, 0);
    const estimatedTotal = lines.reduce((sum, l) => {
      const extra = l.options.reduce((s, o) => s + o.extraPrice, 0);
      return sum + (l.basePrice + extra) * l.quantity;
    }, 0);
    return {
      lang,
      setLang,
      orderType,
      setOrderType,
      lines,
      addLine,
      changeQuantity,
      removeLine,
      clearCart,
      count,
      estimatedTotal,
    };
  }, [lang, orderType, lines, addLine, changeQuantity, removeLine, clearCart]);

  return <KioskContext.Provider value={value}>{children}</KioskContext.Provider>;
}

export function useKiosk() {
  const ctx = useContext(KioskContext);
  if (!ctx) {
    throw new Error("useKiosk은 KioskProvider 안에서만 쓸 수 있습니다.");
  }
  return ctx;
}