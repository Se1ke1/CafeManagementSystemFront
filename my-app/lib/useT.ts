"use client";

import { useMemo } from "react";
import { useKiosk } from "@/lib/store";
import { t as translate, price, type TextKey } from "@/lib/i18n";

// 화면에서 t.키이름 으로 문구를 꺼내 쓸 수 있게 해 줍니다. 예: t.dineIn, t.formatWon(4500)
export function useT() {
  const { lang } = useKiosk();

  return useMemo(() => {
    const extras = {
      formatWon: (amount: number) => price(lang, amount),
    };

    return new Proxy(extras, {
      get(target, key) {
        if (typeof key !== "string") return undefined;
        if (key === "formatWon") return target.formatWon;
        return translate(lang, key as TextKey);
      },
    }) as typeof extras & Record<TextKey, string>;
  }, [lang]);
}