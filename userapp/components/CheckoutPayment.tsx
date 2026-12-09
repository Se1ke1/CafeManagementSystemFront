"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { PriceQuote } from "@/dto/cart";
import type { NotificationChannel } from "@/dto/order";
import { ApiError, orderApi } from "@/lib/api";
import { storeAttempt, type CheckoutAttempt } from "@/lib/checkout-attempt";
import { formatPrice } from "@/lib/i18n";
import { useCustomerSession } from "@/lib/customer-session";
import { paymentChoices, paymentName, paymentSelection, type PaymentChoice } from "@/lib/order-display";
import { useKiosk } from "@/lib/store";
import { pickupChannelLabel, pickupChannels, pickupNotification, pickupPhonePattern } from "../../shared/pickup-notification";

export function CheckoutPayment({ memberId, quote, refreshQuote, pending, setPending }: {
  memberId: string;
  quote?: PriceQuote;
  refreshQuote: () => void;
  pending: CheckoutAttempt | null;
  setPending: (attempt: CheckoutAttempt | null) => void;
}) {
  const router = useRouter();
  const { lang, orderType, refreshAfterOrder } = useKiosk();
  const { refresh } = useCustomerSession();
  const ko = lang === "ko";
  const [method, setMethod] = useState<PaymentChoice>("DEBIT_CARD");
  const [channel, setChannel] = useState<NotificationChannel>("ORDER_NUMBER");
  const [phone, setPhone] = useState("");
  const [mock, setMock] = useState<"APPROVED" | "DECLINED">("APPROVED");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const sending = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    if (pending?.orderId) {
      router.replace("/order/" + pending.orderId);
      return;
    }
    let attempt: CheckoutAttempt | null = pending;
    if (!attempt) {
      if (!quote) return;
      if (Date.parse(quote.expiresAt) <= Date.now()) {
        setNotice(ko ? "견적이 만료됐어요. 새 금액을 확인해 주세요." : "This quote expired. Review the new prices.");
        refreshQuote();
        return;
      }
      attempt = { key: crypto.randomUUID(), amount: quote.totalSellAmount, body: {
        quoteId: quote.quoteId, orderType, payment: paymentSelection(method),
        notification: pickupNotification(channel, phone),
        mockResult: mock,
      } };
      storeAttempt(memberId, attempt);
      setPending(attempt);
    }
    sending.current = true;
    setBusy(true);
    setNotice("");
    try {
      const order = await orderApi.create(attempt.body, attempt.key, memberId);
      if (!mounted.current) return;
      storeAttempt(memberId, { ...attempt, orderId: order.id });
      refreshAfterOrder();
      router.replace("/order/" + order.id);
      // Keep the button locked while Next is fetching the receipt route.
    } catch (error) {
      if (!mounted.current) return;
      sending.current = false;
      setBusy(false);
      if (!(error instanceof ApiError) || error.code === "INVALID_RESPONSE" || !error.status
        || error.status >= 500 || [401, 403, 408, 429].includes(error.status)) {
        setNotice(ko ? "주문 결과를 확인하지 못했어요. 같은 요청으로 다시 확인해 주세요." : "The order result is unknown. Retry the same request.");
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) void refresh().catch(() => {});
        return;
      }
      storeAttempt(memberId, null);
      setPending(null);
      if (error.code === "PAYMENT_DECLINED") {
        setNotice(ko ? "모의 결제가 거절됐어요. 장바구니를 유지했어요." : "Mock payment declined. Your cart is saved.");
      } else {
        setNotice(error.message);
        if ([404, 409, 410, 422].includes(error.status)) refreshQuote();
      }
    }
  }

  const field = "mt-2 block w-full rounded-xl border border-line bg-cream p-3 text-espresso focus:border-clay";
  if (!quote && !pending && !notice) return null;
  return <form onSubmit={submit} className="space-y-5 rounded-3xl border border-line bg-paper p-6">
    <h2 className="font-serif text-3xl">{ko ? "모의 결제" : "Mock payment"}</h2>
    {pending && <p>{ko ? "요청한 주문 금액" : "Submitted order total"} · {formatPrice(lang, pending.amount)}</p>}
    {!pending && quote && <>
      <p className="text-latte">{orderType === "DINE_IN" ? (ko ? "매장 주문" : "Dine in") : (ko ? "포장 주문" : "Take away")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label>{ko ? "결제 수단" : "Payment method"}
          <select className={field} value={method} onChange={e => setMethod(e.target.value as PaymentChoice)}>
            {paymentChoices.map(choice => <option key={choice} value={choice}>{paymentName(lang, choice)}</option>)}
          </select>
        </label>
        <div>
          <label htmlFor="pickup-channel">{ko ? "수령 알림" : "Pickup notification"}</label>
          <select id="pickup-channel" className={field} value={channel} onChange={e => {
            const next = e.target.value as NotificationChannel;
            setChannel(next);
            if (next === "ORDER_NUMBER") setPhone("");
          }}>
            {pickupChannels.map(value => <option key={value} value={value}>{pickupChannelLabel(lang, value)}</option>)}
          </select>
        </div>
        {channel !== "ORDER_NUMBER" && <label>{ko ? "휴대전화 번호 (국가번호 포함)" : "Phone number with country code"}
          <input className={field} type="tel" autoComplete="tel" placeholder="+821012345678" required
            pattern={pickupPhonePattern} value={phone} onChange={e => setPhone(e.target.value)} />
        </label>}
        <label>{ko ? "모의 결제 결과" : "Simulated result"}
          <select className={field} value={mock} onChange={e => setMock(e.target.value as typeof mock)}>
            <option value="APPROVED">{ko ? "승인" : "Approved"}</option>
            <option value="DECLINED">{ko ? "거절" : "Declined"}</option>
          </select>
        </label>
      </div>
    </>}
    {notice && <p role="alert" className="text-clay">{notice}</p>}
    {(pending || quote) && <button disabled={busy}
      className="w-full rounded-xl bg-clay px-5 py-4 text-xl font-bold text-cream disabled:opacity-50">
      {busy ? (ko ? "주문 확인 중…" : "Confirming…") : pending ? (ko ? "이전 주문 결과 확인" : "Check previous order")
        : (ko ? "주문 확정 · 모의 결제" : "Place order · mock payment")}
    </button>}
  </form>;
}
