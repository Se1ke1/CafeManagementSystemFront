"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { t as translate, type TextKey } from "./i18n";
import type { CartItemRequest, Lang, OrderType } from "./types";

export interface CartLine {
  key: string;
  menuId: number;
  name: string;
  optionText: string;
  optionIds: number[];
  unitPrice: number;
  quantity: number;
}

type NewLine = Omit<CartLine, "key" | "quantity">;

interface KioskValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
  lines: CartLine[];
  total: number;
  addLine: (line: NewLine, quantity: number) => void;
  changeQty: (key: string, delta: number) => void;
  removeLine: (key: string) => void;
  clear: () => void;
  toRequestItems: () => CartItemRequest[];
}

const KioskContext = createContext<KioskValue | null>(null);

export function KioskProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [orderType, setOrderType] = useState<OrderType>("DINE_IN");
  const [lines, setLines] = useState<CartLine[]>([]);

  // 같은 메뉴와 같은 옵션이면 한 줄로 합칩니다.
  const addLine = useCallback((line: NewLine, quantity: number) => {
    const key = `${line.menuId}:${[...line.optionIds].sort((a, b) => a - b).join(",")}`;
    setLines((prev) => {
      if (prev.some((l) => l.key === key)) {
        return prev.map((l) => (l.key === key ? { ...l, quantity: l.quantity + quantity } : l));
      }
      return [...prev, { ...line, key, quantity }];
    });
  }, []);

  const changeQty = useCallback((key: string, delta: number) => {
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, quantity: l.quantity + delta } : l))
        .filter((l) => l.quantity > 0)
    );
  }, []);

  const removeLine = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const total = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);

  const toRequestItems = useCallback(
    () =>
      lines.map((l) => ({
        menuId: l.menuId,
        quantity: l.quantity,
        optionItemIds: l.optionIds,
      })),
    [lines]
  );

  const value = useMemo<KioskValue>(
    () => ({
      lang,
      setLang,
      orderType,
      setOrderType,
      lines,
      total,
      addLine,
      changeQty,
      removeLine,
      clear,
      toRequestItems,
    }),
    [lang, orderType, lines, total, addLine, changeQty, removeLine, clear, toRequestItems]
  );

  return <KioskContext.Provider value={value}>{children}</KioskContext.Provider>;
}

export function useKiosk() {
  const ctx = useContext(KioskContext);
  if (!ctx) throw new Error("KioskProvider 안에서 사용해 주세요.");
  return ctx;
}

// 현재 언어로 글자를 꺼내는 훅입니다. 사용법: const t = useT(); t("menu")
export function useT() {
  const { lang } = useKiosk();
  return (key: TextKey) => translate(lang, key);
}