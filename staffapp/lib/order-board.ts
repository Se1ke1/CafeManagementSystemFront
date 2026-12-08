import type { ChangeOrderStatus, OrderStatus } from "@/dto/kitchen";

export const STATUS_LABEL: Record<OrderStatus, string> = {
  RECEIVED: "접수",
  PREPARING: "제조 중",
  READY: "제조 완료",
  COMPLETED: "수령 완료",
  CANCELLED: "취소",
};

// 다음 단계로 넘어갈 때 상태
export const NEXT_STATUS: Partial<Record<OrderStatus, ChangeOrderStatus["status"]>> = {
  RECEIVED: "PREPARING",
  PREPARING: "READY",
  READY: "COMPLETED",
};

// 버튼에 적을 문구
export const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  RECEIVED: "제조 시작",
  PREPARING: "제조 완료",
  READY: "수령 완료",
};
