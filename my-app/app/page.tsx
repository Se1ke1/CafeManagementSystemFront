"use client";

import { useRouter } from "next/navigation";
import type { Lang } from "@/lib/menu";
import { useKiosk } from "@/lib/store";

// 첫 화면: 언어 선택 (CUS-01). 버튼 글자는 언어를 고르기 전이라 두 언어로 함께 보여 줍니다.
export default function LanguagePage() {
  const router = useRouter();
  const { setLang } = useKiosk();

  function choose(lang: Lang) {
    setLang(lang);
    router.push("/order-type");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-10 p-10">
      <p className="text-center text-latte">언어를 선택해 주세요 · Please choose a language</p>
      <div className="grid w-full grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => choose("ko")}
          className="rounded-[24px] bg-forest py-16 font-display text-4xl text-cream"
        >
          한국어
        </button>
        <button
          type="button"
          onClick={() => choose("en")}
          className="rounded-[24px] bg-forest py-16 font-display text-4xl text-cream"
        >
          English
        </button>
      </div>
    </main>
  );
}