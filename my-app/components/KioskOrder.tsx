"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { OrderDetail, OrderReceipt, OrderStatus } from "@/dto/kiosk";
import { ApiError, orderApi } from "@/lib/api";
import type { TextKey } from "@/lib/i18n";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";
import { loadAttempt, saveAttempt } from "@/lib/visit";
import { OrderPrices } from "./OrderPrices";
import { useEndVisit } from "./EndVisitButton";
import { pickupChannelLabel, readyOrderNumber } from "../../shared/pickup-notification";

const statusKeys: Record<OrderStatus, TextKey> = {
  RECEIVED: "statusReceived", PREPARING: "statusPreparing", READY: "statusReady",
  COMPLETED: "statusCompleted", CANCELLED: "statusCancelled",
};

export function KioskOrder({ receipt = false }: { receipt?: boolean }) {
  const { id } = useParams<{ id: string }>();
  return <OrderView key={id} id={id} receipt={receipt} />;
}

function OrderView({ id, receipt }: { id: string; receipt: boolean }) {
  const { lang } = useKiosk();
  const { finish, ending, endError } = useEndVisit();
  const t = useT();
  const ko = lang === "ko";
  const [data, setData] = useState<{ order: OrderDetail; receipt?: OrderReceipt } | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busy, setBusy] = useState(false);
  const [retry, setRetry] = useState(0);
  const sync = useRef<() => void>(() => {});
  const orderUrl = "/order/" + encodeURIComponent(id);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let version = 0;
    let reading = false;
    let queued = false;
    let failed = false;
    let terminal = false;
    let stream: EventSource | undefined;

    async function read() {
      if (signal.aborted) return;
      if (reading) { queued = true; return; }
      reading = true;
      try {
        do {
          queued = false;
          const next = receipt ? await orderApi.receipt(id, signal) : undefined;
          const order = next ? next.order : await orderApi.detail(id, signal);
          if (signal.aborted) return;
          if (order.version >= version) {
            version = order.version;
            setData({order, receipt: next});
          }
          setError("");
          failed = false;
          if (loadAttempt()?.orderId === id) saveAttempt(null);
          if (order.status === "COMPLETED" || order.status === "CANCELLED") {
            terminal = true;
            stream?.close();
          }
        } while (queued);
      } catch (cause) {
        if (signal.aborted) return;
        failed = true;
        if (cause instanceof ApiError && [401, 403, 404].includes(cause.status)) {
          terminal = true;
          stream?.close();
          setData(null);
        }
        setError(cause instanceof Error ? cause.message : t.orderLoadFail);
      } finally { reading = false; }
    }
    function connect() {
      if (terminal || typeof EventSource === "undefined" || (stream && stream.readyState !== EventSource.CLOSED)) return;
      stream = new EventSource(orderApi.streamUrl(id));
      stream.onopen = read;
      stream.addEventListener("order-changed", (event: MessageEvent<string>) => {
        try {
          const change = JSON.parse(event.data);
          if (change.orderId === id && change.version > version) void read();
        } catch { void read(); }
      });
    }
    sync.current = read;
    connect();
    void read();
    const timer = window.setInterval(() => {
      if (terminal) return;
      connect();
      if (!stream || stream.readyState !== EventSource.OPEN || failed) void read();
    }, 5000);
    const visible = () => { if (document.visibilityState === "visible") void read(); };
    document.addEventListener("visibilitychange", visible);
    window.addEventListener("pageshow", visible);
    return () => {
      controller.abort(); stream?.close(); window.clearInterval(timer);
      document.removeEventListener("visibilitychange", visible);
      window.removeEventListener("pageshow", visible);
    };
  }, [id, receipt, retry, t]);

  async function cancel() {
    if (!data || busy || !window.confirm(t.confirmCancel)) return;
    setBusy(true);
    setActionError("");
    try { await orderApi.cancel(id, data.order.version); }
    catch (cause) { setActionError(cause instanceof Error ? cause.message : t.cancelFail); }
    finally { sync.current(); setBusy(false); }
  }
  return <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-5 p-6 sm:p-10">
    <section className="space-y-5 rounded-[24px] bg-cream p-7">
      <h1 className="font-display text-3xl">{receipt ? t.receipt : ko ? "주문 상태" : "Order status"}</h1>
      {error && <p role="alert" className="text-clay">{error} <button className="underline" onClick={() => setRetry(n => n + 1)}>{ko ? "다시 시도" : "Retry"}</button></p>}
      {!error && !data && <p role="status">{t.loading}</p>}
      {data && <>
        <p>{t.orderNumber} <strong className="ml-2 font-display text-4xl">{data.order.orderNo}</strong></p>
        <p role="status" className="font-bold text-2xl">{t[statusKeys[data.order.status]]}</p>
        {data.order.status === "READY" && data.order.notificationChannel === "ORDER_NUMBER" &&
          <p role="status">{readyOrderNumber(lang, data.order.orderNo)}</p>}
        <p>{data.order.orderType === "DINE_IN" ? t.dineIn : t.takeOut}</p>
        <p>{ko ? "수령 알림" : "Pickup notification"} · {pickupChannelLabel(lang, data.order.notificationChannel)}</p>
        <OrderPrices prices={data.order} />
        {data.receipt && <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2 border-t border-sand pt-4">
          <dt>{ko ? "영수증 번호" : "Receipt ID"}</dt><dd className="break-all">{data.receipt.receiptId}</dd>
          <dt>{ko ? "발급 일시" : "Issued"}</dt><dd>{new Date(data.receipt.issuedAt).toLocaleString(ko ? "ko-KR" : "en-US")}</dd>
          <dt>{ko ? "모의 결제" : "Mock payment"}</dt><dd>{data.order.payment.status === "PAID" ? (ko ? "승인" : "Approved") : (ko ? "환불" : "Refunded")} · {t.formatWon(data.order.payment.amount)}</dd>
          {data.order.payment.refundedAt && <><dt>{ko ? "환불 일시" : "Refunded at"}</dt><dd>{new Date(data.order.payment.refundedAt).toLocaleString(ko ? "ko-KR" : "en-US")}</dd></>}
        </dl>}
      </>}
    </section>
    {(actionError || endError) && <p role="alert" className="text-clay">{endError || actionError}</p>}
    <div className="flex flex-wrap items-center gap-5">
      {data && <Link className="rounded-xl bg-forest px-6 py-4 text-cream" href={receipt ? orderUrl : orderUrl + "/receipt"}>
        {receipt ? (ko ? "주문 상태 보기" : "View status") : (ko ? "영수증 보기" : "View receipt")}
      </Link>}
      {data?.order.status === "RECEIVED" && <button disabled={busy || ending} onClick={cancel} className="underline">{ko ? "주문 취소" : "Cancel order"}</button>}
      <button disabled={busy || ending} onClick={finish} className="ml-auto rounded-xl border border-forest px-5 py-4">{t.home}</button>
    </div>
  </main>;
}
