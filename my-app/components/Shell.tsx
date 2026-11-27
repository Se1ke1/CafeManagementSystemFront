"use client";

import { useT } from "@/lib/i18n";

// 공통 머리글
export function Header() {
  const t = useT();
  return (
    <header className="bg-white px-8 py-5 shadow-sm">
      <span className="text-2xl font-bold">☕ {t.appName}</span>
    </header>
  );
}