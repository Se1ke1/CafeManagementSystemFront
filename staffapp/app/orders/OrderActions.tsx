import type { ChangeOrderStatus, KitchenTicket } from "@/dto/kitchen";
import { NEXT_LABEL, NEXT_STATUS } from "@/lib/order-board";

export type ActionOrder = Pick<KitchenTicket, "id" | "status" | "version">;
export type UpdateOrder = (order: ActionOrder, status: ChangeOrderStatus["status"] | "CANCELLED") => void;

export function OrderActions({ order, busyId, update }: { order: ActionOrder; busyId: string | null; update: UpdateOrder }) {
  const next = NEXT_STATUS[order.status];
  return <>
    {next && <button type="button" onClick={() => update(order, next)} disabled={busyId !== null}
      className="min-h-[72px] rounded-[14px] bg-[#17201C] px-5 text-2xl font-bold text-[#F4EEE1] disabled:opacity-40">
      {busyId === order.id ? "처리 중..." : NEXT_LABEL[order.status]}
    </button>}
    {order.status === "RECEIVED" && <button type="button" onClick={() => update(order, "CANCELLED")} disabled={busyId !== null}
      className="rounded-[12px] border-2 border-[#A32D2D] px-5 py-3 text-lg font-bold text-[#A32D2D] disabled:opacity-40">
      주문 취소
    </button>}
  </>;
}
