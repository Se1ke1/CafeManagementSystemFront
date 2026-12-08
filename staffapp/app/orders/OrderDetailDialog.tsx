"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { KitchenOrderDetail } from "@/dto/kitchen";
import { ApiError, staffApi } from "@/lib/api";
import { STATUS_LABEL } from "@/lib/order-board";
import { OrderActions, type UpdateOrder } from "./OrderActions";

const money = (amount: number) => amount.toLocaleString("ko-KR") + "원";

export function OrderDetailDialog({ id, revision, busyId, update, onClose, actionError }: {
  id: string; revision: number; busyId: string | null; update: UpdateOrder; onClose: () => void; actionError: string | null;
}) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [order, setOrder] = useState<KitchenOrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    staffApi.detail(id, signal).then(next => {
      if (signal.aborted) return;
      setOrder(previous => previous && previous.version > next.version ? previous : next);
      setError(null);
    }).catch((cause: unknown) => {
      if (signal.aborted) return;
      if (cause instanceof ApiError && (cause.status === 401 || cause.status === 403)) {
        setOrder(null);
        router.replace("/login");
        return;
      }
      if (cause instanceof ApiError && cause.status === 404) setOrder(null);
      setError(cause instanceof ApiError ? cause.message : "주문 상세를 불러오지 못했어요.");
    });
    return () => controller.abort();
  }, [id, revision, retry, router]);

  return <dialog ref={dialog} aria-labelledby="kitchen-detail-title" onCancel={onClose}
    className="fixed inset-0 m-auto max-h-[90dvh] w-[min(36rem,94vw)] rounded-[20px] bg-[#F4EEE1] p-6 text-[#1C2620] shadow-xl backdrop:bg-black/65 sm:p-8">
    <header className="flex items-start justify-between gap-4">
      <div>
        <h2 id="kitchen-detail-title" className="text-xl font-semibold">주문 상세</h2>
        <p className="mt-1 text-4xl font-extrabold tabular-nums">{order && "orderNo" in order ? order.orderNo : id.slice(-8)}</p>
      </div>
      <button type="button" onClick={onClose} className="rounded-xl border border-[#526259] px-4 py-2 font-semibold">닫기</button>
    </header>
    {error && <p role="alert" className="my-4 text-[#A32D2D]">{error}{" "}
      <button type="button" className="underline" onClick={() => setRetry(n => n + 1)}>다시 시도</button></p>}
    {actionError && <p role="alert" className="my-4 text-[#A32D2D]">{actionError}</p>}
    {!order && !error && <p role="status" className="mt-6">주문 상세를 불러오고 있어요.</p>}
    {order && <>
      <p aria-live="polite" className="my-5 font-bold text-[#345D4E]">{STATUS_LABEL[order.status]}</p>
      <ul className="divide-y divide-[#1C2620]/15 border-y border-[#1C2620]/15">
        {order.items.map((item, index) => <li key={index} className="space-y-1 py-4">
          <div className="flex justify-between gap-4 text-xl font-bold"><span>{item.menuName} × {item.quantity}</span>
            {"lineSellAmount" in item && <span>{money(item.lineSellAmount)}</span>}
          </div>
          {"selectedOptions" in item
            ? item.selectedOptions.map(option => <p key={option.optionItemId} className="text-[#4A5A52]">{option.groupName} · {option.optionItemName}</p>)
            : item.optionSummary && <p className="text-[#4A5A52]">{item.optionSummary}</p>}
        </li>)}
      </ul>
      <p className="flex justify-between gap-4 py-5 text-xl font-bold"><span>주문 금액</span><span>{money(order.totalSellAmount)}</span></p>
      <div className="grid gap-3"><OrderActions order={order} update={update} busyId={busyId} /></div>
    </>}
  </dialog>;
}
