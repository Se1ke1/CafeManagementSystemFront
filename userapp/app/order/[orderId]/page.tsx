"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";
import { OrderPrices } from "@/components/OrderPrices";
import type { OrderReceipt } from "@/dto/order";
import { ApiError, orderApi } from "@/lib/api";
import { loadAttempt, storeAttempt } from "@/lib/checkout-attempt";
import { useCustomerSession } from "@/lib/customer-session";
import { formatPrice } from "@/lib/i18n";
import { paymentName } from "@/lib/order-display";
import { useKiosk, useT } from "@/lib/store";

export default function ReceiptPage() {
  const t = useT();
  return <Suspense fallback={<p className="p-6">{t("loading")}</p>}><ReceiptRoute /></Suspense>;
}

function ReceiptRoute() {
  const { orderId } = useParams<{ orderId: string }>();
  return <Receipt key={orderId} orderId={orderId} />;
}

function Receipt({ orderId }: { orderId: string }) {
  const { memberId, lang, status, guest } = useKiosk();
  const { error: sessionError } = useCustomerSession();
  const t = useT();
  const ko = lang === "ko";
  const [result, setResult] = useState<OrderReceipt | null>(null);
  const [failure, setFailure] = useState<"missing" | "unavailable" | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!memberId) return;
    let active = true;
    orderApi.receipt(orderId, memberId).then(receipt => {
      if (active) {
        setResult(receipt);
        if (loadAttempt(memberId)?.orderId === receipt.order.id) storeAttempt(memberId, null);
      }
    }, (error: unknown) => {
      if (active) setFailure(error instanceof ApiError && error.status === 404 ? "missing" : "unavailable");
    });
    return () => { active = false; };
  }, [memberId, orderId, attempt]);

  const order = result?.order;
  const payment = order?.payment;
  const selection = payment?.selection;
  const channels = ko ? { ORDER_NUMBER: "호출번호", SMS: "문자", KAKAO_ALIMTALK: "카카오 알림톡" }
    : { ORDER_NUMBER: "Order number", SMS: "SMS", KAKAO_ALIMTALK: "Kakao message" };
  return <main className="mx-auto flex min-h-dvh max-w-4xl flex-col">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5">
      <Link href="/menu" className="text-xl text-latte">← {t("menu")}</Link>
      <h1 className="font-serif text-4xl">{ko ? "영수증" : "Receipt"}</h1>
      <CustomerAccountControls />
    </header>
    <section className="space-y-6 p-6 sm:p-10" aria-live="polite">
      {result && order && payment && selection ? <>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-latte">{t("orderNumber")}</p><p className="font-serif text-5xl">{order.orderNo}</p></div>
          <span>{t(order.orderType === "DINE_IN" ? "badgeDineIn" : "badgeTakeOut")} · {channels[order.notificationChannel]}</span>
        </div>
        <OrderPrices lang={lang} prices={order} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 rounded-2xl border border-line p-5">
          <dt>{ko ? "모의 결제" : "Mock payment"}</dt>
          <dd>{paymentName(lang, selection.method === "MOBILE_PAY" ? selection.provider : selection.method)}
            {" · "}{payment.status === "REFUNDED" ? (ko ? "환불" : "Refunded") : (ko ? "승인" : "Approved")}
            {" · "}{formatPrice(lang, payment.amount)}</dd>
          <dt>{ko ? "발급 일시" : "Issued"}</dt>
          <dd><time dateTime={result.issuedAt}>{new Date(result.issuedAt).toLocaleString(ko ? "ko-KR" : "en-US")}</time></dd>
          <dt>{ko ? "영수증 번호" : "Receipt ID"}</dt><dd className="break-all">{result.receiptId}</dd>
        </dl>
      </> : sessionError ? <p role="alert">{ko ? "계정을 확인할 수 없어요. 계정 확인을 다시 시도해 주세요." : "Could not verify your account. Retry the session check."}</p>
        : guest || status === "restricted" ? <p>{ko ? "영수증을 보려면 주문한 계정으로 로그인해 주세요." : "Sign in with the account that placed this order."}</p>
        : failure ? <div role="alert" className="space-y-3">
          <p>{failure === "missing" ? (ko ? "영수증을 찾을 수 없어요." : "Receipt not found.") : t("orderLoadFailed")}</p>
          <button className="underline" onClick={() => { setFailure(null); setAttempt(n => n + 1); }}>{t("retry")}</button>
        </div> : <p>{t("loading")}</p>}
    </section>
  </main>;
}
