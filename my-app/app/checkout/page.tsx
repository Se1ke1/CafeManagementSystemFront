"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { OrderPrices } from "@/components/OrderPrices";
import { MemberLogin } from "@/components/MemberLogin";
import { EndVisitButton } from "@/components/EndVisitButton";
import type { CreateOrder, PaymentSelection, PriceQuote } from "@/dto/kiosk";
import { ApiError, orderApi } from "@/lib/api";
import { type CartLine, useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";
import { type Attempt, loadAttempt, saveAttempt } from "@/lib/visit";
import { pickupChannelLabel, pickupChannels, pickupNotification, pickupPhonePattern, type NotificationChannel } from "../../../shared/pickup-notification";

const payments: PaymentSelection[] = [
  { method: "DEBIT_CARD" }, { method: "CREDIT_CARD" }, { method: "MOBILE_PAY", provider: "KAKAO_PAY" }, { method: "MOBILE_PAY", provider: "TOSS_PAY" },
];

export default function CheckoutPage() {
  const { ready } = useKiosk();
  return ready ? <Checkout /> : null;
}

function Checkout() {
  const router = useRouter();
  const { lines, lang, orderType, clearCart, member } = useKiosk();
  const memberId = member?.id ?? null;
  const t = useT();
  const ko = lang === "ko";
  const [payment, setPayment] = useState(0);
  const [channel, setChannel] = useState<NotificationChannel>("ORDER_NUMBER");
  const [phone, setPhone] = useState("");
  const [mock, setMock] = useState<NonNullable<CreateOrder["mockResult"]>>("APPROVED");
  const [attempt, setAttempt] = useState<Attempt | null>(loadAttempt);
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{ lines: CartLine[]; revision: number; memberId: string | null; quote?: PriceQuote; error?: string } | null>(null);
  const [sessionChanged, setSessionChanged] = useState(false);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);
  const amount = result?.lines === lines && result.revision === revision && result.memberId === memberId ? result : undefined;
  const quote = amount?.quote;
  const expiredText = ko ? "견적이 만료됐어요. 금액을 다시 확인해 주세요." : "The quote expired. Check the prices again.";

  useEffect(() => {
    if (attempt || !orderType || !lines.length || sessionChanged) return;
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout>;
    const items = lines.map(line => ({ menuId: line.menuId, quantity: line.qty, optionItemIds: line.optionIds }));
    orderApi.quote(items, memberId, controller.signal).then(quote => {
      if (controller.signal.aborted) return;
      setResult({ lines, revision, memberId, quote });
      timer = setTimeout(() => setResult({ lines, revision, memberId, error: expiredText }), Math.max(0, Date.parse(quote.expiresAt) - Date.now()));
    }).catch((e: Error) => {
      if (controller.signal.aborted) return;
      if (e instanceof ApiError && e.status === 401) setSessionChanged(true);
      else setResult({ lines, revision, memberId, error: e.message });
    });
    return () => { controller.abort(); clearTimeout(timer); };
  }, [lines, orderType, revision, attempt, expiredText, memberId, sessionChanged]);

  async function pay(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || sessionChanged) return;
    let pending = attempt;
    if (!pending) {
      if (!quote || !orderType) return;
      if (Date.parse(quote.expiresAt) <= Date.now()) { setResult({ lines, revision, memberId, error: expiredText }); return; }
      const body: CreateOrder = { quoteId: quote.quoteId, orderType, payment: payments[payment],
        notification: pickupNotification(channel, phone), mockResult: mock };
      pending = { key: crypto.randomUUID(), body, amount: quote.totalSellAmount, memberId };
      saveAttempt(pending);
      setAttempt(pending);
    }
    sending.current = true;
    setBusy(true);
    setNotice("");
    try {
      if ((pending.memberId ?? null) !== memberId) throw new ApiError(401, "SESSION_CHANGED", t.loginAgain);
      const id = pending.orderId ?? (await orderApi.create(pending.body, pending.key, memberId)).id;
      if (!id) throw new Error("Missing order ID");
      saveAttempt({ ...pending, orderId: id });
      clearCart();
      router.replace("/order/" + encodeURIComponent(id));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setSessionChanged(true);
      } else if (e instanceof ApiError && e.code !== "INVALID_RESPONSE" && e.status >= 400 && e.status < 500
        && ![401, 403, 408, 429].includes(e.status)) {
        saveAttempt(null);
        setAttempt(null);
        setNotice(e.message);
        setRevision(n => n + 1);
      } else {
        setNotice(ko ? "결제 결과를 확인할 수 없어요. 같은 주문을 다시 확인해 주세요." : "The payment result is unknown. Check the same order again.");
      }
      sending.current = false;
      setBusy(false);
    }
  }
  const labels = ko ? ["체크카드", "신용카드", "카카오페이", "토스페이"] : ["Debit card", "Credit card", "Kakao Pay", "Toss Pay"];
  return <main className="mx-auto grid min-h-screen max-w-5xl content-center gap-8 p-6 sm:grid-cols-2">
    <section className="flex flex-col gap-4 rounded-2xl bg-cream p-6">
      <h1 className="font-display text-3xl">{t.orderConfirm}</h1>
      {member && <p>{t.memberOrder} · {member.name}</p>}
      {attempt ? <p>{t.total} · {t.formatWon(attempt.amount)}</p>
        : quote ? <OrderPrices prices={quote} /> : !sessionChanged && <p role="status">{amount?.error || (lines.length ? t.loading : t.cartEmpty)}</p>}
      {sessionChanged && <>
        <p role="alert">{member ? t.loginAgain : t.restartGuest}</p>
        {member && <MemberLogin onSuccess={() => { setSessionChanged(false); setRevision(n => n + 1); }} />}
        <EndVisitButton />
      </>}
      {amount?.error && !attempt && <button onClick={() => setRevision(n => n + 1)} className="underline">{ko ? "견적 다시 확인" : "Refresh quote"}</button>}
      {!attempt && <Link href="/menu" className="text-latte underline">{t.back}</Link>}
    </section>
    <form onSubmit={pay} className="flex flex-col gap-6 rounded-2xl bg-cream p-6">
      <h2 className="text-2xl font-bold">{t.payTitle}</h2>
      {!attempt && <><div className="grid grid-cols-2 gap-3">{labels.map((label, i) =>
        <button key={label} type="button" aria-pressed={payment === i} onClick={() => setPayment(i)} className={payment === i ? "rounded-xl bg-forest p-4 text-cream" : "rounded-xl border p-4"}>{label}</button>)}</div>
        <div className="grid gap-2">
          <label htmlFor="pickup-channel">{ko ? "수령 알림" : "Pickup notification"}</label>
          <select id="pickup-channel" className="rounded-lg border p-3" value={channel} onChange={e => {
            const next = e.target.value as NotificationChannel;
            setChannel(next);
            if (next === "ORDER_NUMBER") setPhone("");
          }}>
            {pickupChannels.map(value => <option key={value} value={value}>{pickupChannelLabel(lang, value)}</option>)}
          </select>
        </div>
        {channel !== "ORDER_NUMBER" && <label>{ko ? "휴대전화 번호 (국가번호 포함)" : "Phone number with country code"}
          <input className="mt-2 block w-full rounded-lg border p-3" type="tel" required autoComplete="off"
            placeholder="+821012345678" pattern={pickupPhonePattern} value={phone} onChange={e => setPhone(e.target.value)} />
        </label>}
        <label>{ko ? "모의 결제 결과" : "Simulated result"}
          <select className="ml-3 rounded-lg border p-2" value={mock} onChange={e => setMock(e.target.value === "APPROVED" ? "APPROVED" : "DECLINED")}>
            <option value="APPROVED">{ko ? "승인" : "Approved"}</option><option value="DECLINED">{ko ? "거절" : "Declined"}</option>
          </select>
        </label></>}
      {notice && <p role="alert" className="text-clay">{notice}</p>}
      <button type="submit" disabled={busy || sessionChanged || (!attempt && (!quote || !orderType))}
        className="rounded-xl bg-forest py-5 text-lg font-bold text-cream disabled:opacity-40">
        {busy ? t.paying : attempt ? (ko ? "결제 결과 확인" : "Check payment result") : (ko ? "모의 결제" : "Mock payment")}
      </button>
    </form>
  </main>;
}
