// 주문 API 전환 전까지 사용하는 결제 및 주문 응답 형식.
import type { CartItemInput } from "./cart";
import type { OrderStatus, OrderType } from "./order";

export type PaymentMethod = "CARD" | "CASH" | "MOBILE";

export interface OrderRequest {
  orderType: OrderType;
  items: CartItemInput[];
  paymentMethod: PaymentMethod;
}

export interface OrderItem {
  menuName: string;
  quantity: number;
  unitPrice: number;
  lineAmount: number;
  optionSummary: string | null;
}

export interface Order {
  id: number;
  orderNo: string;
  orderType: OrderType;
  status: OrderStatus;
  totalAmount: number;
  paymentMethod: PaymentMethod | null;
  createdAt: string;
  items: OrderItem[];
}

export interface StatusResponse {
  orderNo: string;
  status: OrderStatus;
  message: string;
}
