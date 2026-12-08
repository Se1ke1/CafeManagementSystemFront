"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MemberLogin } from "@/components/MemberLogin";
import { useEndVisit } from "@/components/EndVisitButton";
import type { OrderType } from "@/dto/kiosk";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

// 주문 방식 선택 (CUS-02)
export default function OrderTypePage() {
  const router = useRouter();
  const t = useT();
  const { setOrderType, member } = useKiosk();
  const [signingIn, setSigningIn] = useState(false);
  const { finish, ending, endError } = useEndVisit();

  function choose(type: OrderType) {
    setOrderType(type);
    router.push("/menu");
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col gap-8 p-10">
      {!signingIn && <button type="button" disabled={ending} onClick={finish} className="self-start text-latte">
        {t.back}
      </button>}
      {endError && <p role="alert">{endError}</p>}
      <h1 className="font-display text-4xl">{t.chooseOrderType}</h1>
      {signingIn ? (
        <MemberLogin onSuccess={() => setSigningIn(false)} onCancel={() => setSigningIn(false)} />
      ) : (
        <>
          {member ? <p role="status">{t.memberOrder} · {member.name}</p> : (
            <button type="button" disabled={ending} onClick={() => setSigningIn(true)}
              className="self-start rounded-xl border border-forest px-6 py-3">{t.memberLogin}</button>
          )}
          <div className="grid flex-1 grid-cols-2 gap-6">
            <button type="button" disabled={ending} onClick={() => choose("DINE_IN")}
              className="rounded-[24px] bg-forest font-display text-4xl text-cream">
              {t.dineIn}
            </button>
            <button type="button" disabled={ending} onClick={() => choose("TAKE_OUT")}
              className="rounded-[24px] bg-wheat font-display text-4xl text-forest">
              {t.takeOut}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
