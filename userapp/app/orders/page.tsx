"use client";

import Link from "next/link";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { CatalogPrice } from "@/components/CatalogPrice";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";
import type { OrderChanged, OrderHistory } from "@/dto/order";
import { ApiError, orderApi } from "@/lib/api";
import { selectionKey } from "@/lib/cart";
import { useCustomerSession } from "@/lib/customer-session";
import { useKiosk, useT } from "@/lib/store";

export default function OrdersPage() {
  const { lang, memberId } = useKiosk();
  const { error, loading } = useCustomerSession();
  const t = useT();
  const ko = lang === "ko";

  return <main className="mx-auto min-h-dvh max-w-4xl">
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5">
      <Link href="/menu" className="text-xl text-latte">← {t("menu")}</Link>
      <h1 className="font-serif text-4xl">{ko ? "내 주문" : "My orders"}</h1>
      <CustomerAccountControls />
    </header>
    <section className="space-y-5 p-6 sm:p-10">
      {memberId ? <MemberOrders key={memberId} memberId={memberId} />
        : loading ? <p>{t("loading")}</p>
        : error ? <p role="alert">{ko ? "계정을 확인할 수 없어요. 계정 확인을 다시 시도해 주세요." : "Could not verify your account. Retry the session check."}</p>
        : <p>{ko ? "주문 이력을 보려면 고객 계정으로 로그인해 주세요." : "Sign in with a customer account to see your orders."}</p>}
    </section>
  </main>;
}

function MemberOrders({ memberId }: { memberId: string }) {
  const { lang } = useKiosk();
  const { refresh } = useCustomerSession();
  const ko = lang === "ko";
  const t = useT();
  const [page, setPage] = useState<OrderHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState<{ cursor?: string } | null>(null);
  const displayed = useRef<OrderHistory | null>(null);
  const sequence = useRef(0);
  const inFlight = useRef(false);
  const refreshPending = useRef(false);
  const nextRequest = useCallback(() => ++sequence.current, []);

  const load = useCallback(async (cursor?: string, background = false) => {
    // An event during "load more" must refresh the expanded list once that page is appended.
    if (inFlight.current) {
      refreshPending.current = true;
      if (background) return;
    }
    const request = nextRequest();
    inFlight.current = true;
    if (!background) setLoading(true);
    try {
      do {
        if (!cursor) refreshPending.current = false;
        const previous = displayed.current;
        const next = !cursor && previous
          ? await orderApi.recentHistory(memberId, previous.items.length)
          : await orderApi.history(memberId, cursor);
        if (sequence.current !== request) return;
        displayed.current = cursor && previous
          ? { items: [...previous.items, ...next.items], nextCursor: next.nextCursor } : next;
        setPage(displayed.current);
        cursor = undefined;
      } while (refreshPending.current);
      setFailed(null);
    } catch (cause) {
      if (sequence.current !== request) return;
      setFailed({ cursor });
      if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
        displayed.current = null;
        setPage(null);
        void refresh().catch(() => {});
      }
    } finally {
      if (sequence.current === request) {
        inFlight.current = false;
        setLoading(false);
      }
    }
  }, [memberId, nextRequest, refresh]);

  const sync = useEffectEvent((change?: OrderChanged) => {
    if (change) {
      const current = displayed.current?.items.find(item => item.id === change.orderId);
      if (current && current.version >= change.version) return;
    }
    void load(undefined, true);
  });
  const needsRetry = useEffectEvent(() => failed !== null);

  useEffect(() => {
    const stop = orderApi.watch(undefined, change => sync(change), () => needsRetry());
    return () => {
      stop();
      nextRequest();
      inFlight.current = false;
      refreshPending.current = false;
    };
  }, [memberId, nextRequest]);

  return <>
    {page?.items.length === 0 && <p>{ko ? "주문 이력이 없어요." : "No orders yet."}</p>}
    <ol className="space-y-5">
      {page?.items.map(order => <li key={order.id} className="space-y-4 rounded-3xl border border-line bg-paper p-5 sm:p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="text-xl font-bold">{t("orderNumber")} {order.orderNo}</h2>
          <span className="text-clay">{t(`step${order.status}`)}</span>
        </div>
        <p className="text-latte">
          <time dateTime={order.createdAt}>{new Date(order.createdAt).toLocaleString(ko ? "ko-KR" : "en-US")}</time>
          {" · "}{t(order.orderType === "DINE_IN" ? "badgeDineIn" : "badgeTakeOut")}
        </p>
        <ul className="space-y-2">
          {order.items.map(item => <li key={selectionKey({ menuId: item.menuId, optionItemIds: item.selectedOptions.map(o => o.optionItemId) })}>
            <p className="flex flex-wrap justify-between gap-2">
              <span>{item.menuName} × {item.quantity}</span>
              <CatalogPrice lang={lang} basePrice={item.lineBaseAmount} sellPrice={item.lineSellAmount} />
            </p>
            {item.selectedOptions.length > 0 && <p className="text-sm text-latte">
              {item.selectedOptions.map(option => option.optionItemName).join(", ")}
            </p>}
          </li>)}
        </ul>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line pt-4">
          <strong>{t("total")} · <CatalogPrice lang={lang} basePrice={order.totalBaseAmount} sellPrice={order.totalSellAmount} /></strong>
          <Link href={"/order/" + order.id} className="font-bold text-clay underline underline-offset-4">{ko ? "영수증 보기" : "View receipt"}</Link>
        </div>
      </li>)}
    </ol>
    {loading && <p role="status">{t("loading")}</p>}
    {failed && <p role="alert">{t("orderLoadFailed")}</p>}
    {!loading && (failed || page?.nextCursor) && (
      <button onClick={() => void load(failed ? failed.cursor : page?.nextCursor ?? undefined)} className="rounded-xl border border-line px-5 py-3">
        {failed ? t("retry") : ko ? "더 보기" : "Load more"}
      </button>
    )}
  </>;
}
