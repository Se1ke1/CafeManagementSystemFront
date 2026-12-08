"use client";

import { useRouter } from "next/navigation";
import { useKiosk } from "@/lib/store";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";

export default function LanguagePage() {
  const router = useRouter();
  const { setLang } = useKiosk();

  function choose(lang: "ko" | "en") {
    setLang(lang);
    router.push("/order-type");
  }

  return (
    <main className="flex h-dvh flex-col items-center justify-center gap-14 p-10">
      <div className="text-center">
        <h1 className="font-serif text-7xl">어서 오세요</h1>
        <p className="mt-4 font-serif text-4xl text-latte">Welcome</p>
      </div>

      <div className="grid w-full max-w-4xl grid-cols-2 gap-8">
        <button
          onClick={() => choose("ko")}
          className="h-56 rounded-[32px] border-2 border-line bg-paper font-serif text-6xl active:bg-espresso active:text-cream"
        >
          한국어
        </button>
        <button
          onClick={() => choose("en")}
          className="h-56 rounded-[32px] border-2 border-line bg-paper font-serif text-6xl active:bg-espresso active:text-cream"
        >
          English
        </button>
      </div>

      <p className="text-2xl text-latte">언어를 선택해 주세요 · Please choose your language</p>
      <CustomerAccountControls />
    </main>
  );
}
