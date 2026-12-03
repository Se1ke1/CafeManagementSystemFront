export type OrderStatus = "RECEIVED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";
export type OrderType = "DINE_IN" | "TAKE_OUT";

export interface StaffOrderItem {
  menuName: string;
  quantity: number;
  optionSummary: string | null;
}

export interface StaffOrder {
  id: number;
  orderNo: string;
  orderType: OrderType;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  items: StaffOrderItem[];
}

export const STATUS_LABEL: Record<OrderStatus, string> = {
  RECEIVED: "접수",
  PREPARING: "제조 중",
  READY: "제조 완료",
  COMPLETED: "수령 완료",
  CANCELLED: "취소",
};

export const ORDER_TYPE_LABEL: Record<OrderType, string> = {
  DINE_IN: "매장",
  TAKE_OUT: "포장",
};

// 다음 단계로 넘어갈 때 상태
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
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