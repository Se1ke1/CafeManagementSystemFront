"use client";

import { useRouter } from "next/navigation";
import { Header } from "@/components/Shell";
import { useKiosk, type Lang } from "@/lib/store";

// CUS-01 언어 선택 - 누른 언어를 저장하고 주문 방식 화면으로 이동
export default function LanguagePage() {
  const router = useRouter();
  const { setLang } = useKiosk();

  const boxStyle =
    "flex h-64 w-full items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 text-2xl font-semibold text-stone-500 transition hover:border-amber-700 hover:bg-amber-50 hover:text-amber-800";

  function choose(next: Lang) {
    setLang(next);
    router.push("/order-type");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex flex-1 flex-col gap-8 p-8">
        <h1 className="text-center text-3xl font-bold">
          언어를 선택해 주세요 / Please select a language
        </h1>
        <div className="grid flex-1 grid-cols-2 gap-8">
          <button type="button" className={boxStyle} onClick={() => choose("ko")}>
            한국어
          </button>
          <button type="button" className={boxStyle} onClick={() => choose("en")}>
            English
          </button>
        </div>
      </main>
    </div>
  );
}