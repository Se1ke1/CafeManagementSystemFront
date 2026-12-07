// 기존 메뉴·주문 호출이 사용하는 숫자 ID와 단일 가격 형식. Spring 구현 전환 시 교체한다.
import type { Category } from "./catalog";
import type { OrderStatus, OrderType } from "./order";

export type PaymentMethod = "CARD" | "CASH" | "MOBILE";

export interface MenuSummary {
  id: number;
  categoryId: number | Category["id"];
  name: string;
  price: number;
  status: string;
  soldOut: boolean;
  displayOrder: number;
}

export interface OptionItem {
  id: number;
  name: string;
  extraPrice: number;
}

export interface OptionGroup {
  id: number;
  name: string;
  required: boolean;
  multiple: boolean;
  items: OptionItem[];
}

export interface MenuDetail {
  id: number;
  categoryId: number | Category["id"];
  categoryName: string;
  name: string;
  description: string | null;
  price: number;
  status: string;
  optionGroups: OptionGroup[];
}

export interface CartItemRequest {
  menuId: number;
  quantity: number;
  optionItemIds: number[];
}

export interface OrderRequest {
  orderType: OrderType;
  items: CartItemRequest[];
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
