"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";
import { OrderPrices } from "@/components/OrderPrices";
import type { OrderChanged, OrderReceipt } from "@/dto/order";
import { ApiError, orderApi } from "@/lib/api";
import { loadAttempt, storeAttempt } from "@/lib/checkout-attempt";
import { useCustomerSession } from "@/lib/customer-session";
import { formatPrice } from "@/lib/i18n";
import { paymentName } from "@/lib/order-display";
import { useKiosk, useT } from "@/lib/store";
import { pickupChannelLabel, readyOrderNumber } from "../../../../shared/pickup-notification";

export default function ReceiptPage() {
  const t = useT();
  return <Suspense fallback={<p className="p-6">{t("loading")}</p>}><ReceiptRoute /></Suspense>;
}

function ReceiptRoute() {
  const { orderId } = useParams<{ orderId: string }>();
  const { memberId } = useKiosk();
  return <Receipt key={`${memberId}/${orderId}`} orderId={orderId} />;
}

function Receipt({ orderId }: { orderId: string }) {
  const { memberId, lang, status, guest } = useKiosk();
  const { error: sessionError, refresh } = useCustomerSession();
  const t = useT();
  const ko = lang === "ko";
  const [result, setResult] = useState<OrderReceipt | null>(null);
  const [failure, setFailure] = useState<"missing" | "unavailable" | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState<"conflict" | "uncertain" | null>(null);
  const cached = useRef<OrderReceipt | null>(null);
  const sending = useRef(false);
  const mutation = useRef(0);

  useEffect(() => {
    if (!memberId) return;
    let active = true;
    let reading = false;
    let pending = false;
    let failed = false;
    async function read(change?: OrderChanged) {
      if (!memberId || !active || sending.current) return;
      if (change && cached.current && cached.current.order.version >= change.version) return;
      if (reading) {
        pending = true;
        return;
      }
      reading = true;
      const version = mutation.current;
      const current = () => active && mutation.current === version;
      try {
        do {
          pending = false;
          const latest = change?.version ?? (await orderApi.status(orderId, memberId)).version;
          if (!current()) return;
          if (!cached.current || cached.current.order.version < latest) {
            const receipt = await orderApi.receipt(orderId, memberId);
            if (!current()) return;
            cached.current = receipt;
            setResult(receipt);
            if (receipt.order.status !== "RECEIVED") setConfirming(false);
            if (loadAttempt(memberId)?.orderId === receipt.order.id) storeAttempt(memberId, null);
            if (receipt.order.status === "COMPLETED" || receipt.order.status === "CANCELLED") stop();
          }
          // A second change during the fetch may already be newer than this receipt.
          change = undefined;
        } while (pending);
        failed = false;
        setFailure(null);
      } catch (error) {
        if (!current()) return;
        failed = true;
        const missing = error instanceof ApiError && error.status === 404;
        if (missing) {
          stop();
          cached.current = null;
          setResult(null);
        }
        setFailure(missing ? "missing" : "unavailable");
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          void refresh().catch(() => {});
        }
      } finally {
        reading = false;
      }
    }
    const stop = orderApi.watch(orderId, change => { void read(change); }, () => failed);
    return () => {
      active = false;
      stop();
    };
  }, [memberId, orderId, attempt, refresh]);

  async function cancel(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberId || !result || result.order.status !== "RECEIVED" || sending.current) return;
    sending.current = true;
    mutation.current++;
    setCancelling(true);
    setNotice(null);
    try {
      const trimmed = reason.trim();
      await orderApi.cancelMember(orderId, {
        expectedVersion: result.order.version, ...(trimmed ? { reason: trimmed } : {}),
      }, memberId);
    } catch (error) {
      setNotice(error instanceof ApiError && error.status === 409 ? "conflict" : "uncertain");
    } finally {
      // Read the committed receipt, including refunds, even when the response was lost.
      sending.current = false;
      cached.current = null;
      setResult(null);
      setFailure(null);
      setConfirming(false);
      setReason("");
      setCancelling(false);
      setAttempt(n => n + 1);
    }
  }

  const order = result?.order;
  const payment = order?.payment;
  const selection = payment?.selection;
  return <main className="mx-auto flex min-h-dvh max-w-4xl flex-col">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5">
      <Link href="/menu" className="text-xl text-latte">← {t("menu")}</Link>
      <h1 className="font-serif text-4xl">{ko ? "영수증" : "Receipt"}</h1>
      <CustomerAccountControls />
    </header>
    <section className="space-y-6 p-6 sm:p-10" aria-live="polite">
      {notice && <p role="status" className="text-clay">{notice === "conflict"
        ? (ko ? "주문 상태가 변경됐어요. 현재 상태를 확인해 주세요." : "The order changed. Check its current status.")
        : (ko ? "취소 응답을 받지 못했어요. 주문 상태와 환불 내역을 다시 확인해 주세요." : "The cancellation could not be confirmed. Check the order and refund details.")}</p>}
      {!failure && result && order && payment && selection ? <>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-latte">{t("orderNumber")}</p><p className="font-serif text-5xl">{order.orderNo}</p></div>
          <span>{t(order.orderType === "DINE_IN" ? "badgeDineIn" : "badgeTakeOut")} · {pickupChannelLabel(lang, order.notificationChannel)}</span>
        </div>
        {order.status === "READY" && order.notificationChannel === "ORDER_NUMBER" &&
          <p role="status" className="font-semibold">{readyOrderNumber(lang, order.orderNo)}</p>}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-4">
          <p>{ko ? "주문 상태" : "Order status"} · <strong className="text-clay">{t(`step${order.status}`)}</strong></p>
          {order.status === "RECEIVED" && !confirming && (
            <button onClick={() => { setNotice(null); setConfirming(true); }} className="underline underline-offset-4">
              {ko ? "주문 취소" : "Cancel order"}
            </button>
          )}
        </div>
        {order.status === "RECEIVED" && confirming && <form onSubmit={cancel} className="space-y-4 rounded-2xl border border-line bg-paper p-5">
          <p>{ko ? `주문을 취소하고 ${formatPrice(lang, payment.amount)}을 환불할까요?` : `Cancel this order and refund ${formatPrice(lang, payment.amount)}?`}</p>
          <label className="block">{ko ? "취소 사유 (선택)" : "Cancellation reason (optional)"}
            <textarea maxLength={200} value={reason} disabled={cancelling} onChange={e => setReason(e.target.value)}
              rows={2} className="mt-2 block w-full rounded-xl border border-line bg-cream p-3" />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={cancelling} className="rounded-xl bg-clay px-5 py-3 font-bold text-paper disabled:opacity-50">
              {cancelling ? (ko ? "취소 처리 중…" : "Cancelling…") : (ko ? "취소 확정" : "Confirm cancellation")}
            </button>
            <button type="button" disabled={cancelling} onClick={() => setConfirming(false)} className="rounded-xl border border-line px-5 py-3">
              {ko ? "주문 유지" : "Keep order"}
            </button>
          </div>
        </form>}
        <OrderPrices lang={lang} prices={order} />
        <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 rounded-2xl border border-line p-5">
          <dt>{ko ? "모의 결제" : "Mock payment"}</dt>
          <dd>{paymentName(lang, selection.method === "MOBILE_PAY" ? selection.provider : selection.method)}
            {" · "}{payment.status === "REFUNDED" ? (ko ? "환불" : "Refunded") : (ko ? "승인" : "Approved")}
            {payment.status === "PAID" && <> · {formatPrice(lang, payment.amount)}</>}</dd>
          {payment.status === "REFUNDED" && payment.refundedAt && <>
            <dt>{ko ? "환불 금액" : "Refund amount"}</dt><dd className="font-bold">{formatPrice(lang, payment.amount)}</dd>
            <dt>{ko ? "환불 일시" : "Refunded at"}</dt>
            <dd><time dateTime={payment.refundedAt}>{new Date(payment.refundedAt).toLocaleString(ko ? "ko-KR" : "en-US")}</time></dd>
          </>}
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
