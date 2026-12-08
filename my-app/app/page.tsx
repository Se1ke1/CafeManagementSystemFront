"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Lang } from "@/lib/menu";
import { useKiosk } from "@/lib/store";

// 첫 화면: 언어 선택 (CUS-01). 버튼 글자는 언어를 고르기 전이라 두 언어로 함께 보여 줍니다.
export default function LanguagePage() {
  const router = useRouter();
  const { ready, newVisit } = useKiosk();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function choose(lang: Lang) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await newVisit(lang);
      router.push("/order-type");
    } catch {
      setError(lang === "ko" ? "새 주문을 시작할 수 없어요. 다시 시도해 주세요." : "Could not start a new order. Please retry.");
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-10 p-10">
      <p className="text-center text-latte">언어를 선택해 주세요 · Please choose a language</p>
      {error && <p role="alert">{error}</p>}
      <div className="grid w-full grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => choose("ko")}
          disabled={!ready || busy}
          className="rounded-[24px] bg-forest py-16 font-display text-4xl text-cream"
        >
          한국어
        </button>
        <button
          type="button"
          onClick={() => choose("en")}
          disabled={!ready || busy}
          className="rounded-[24px] bg-forest py-16 font-display text-4xl text-cream"
        >
          English
        </button>
      </div>
    </main>
  );
}
