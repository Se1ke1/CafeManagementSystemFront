export type Lang = "ko" | "en";
export type OrderType = "DINE_IN" | "TAKE_OUT";
export type PaymentMethod = "CARD" | "CASH" | "MOBILE";
export type OrderStatus = "RECEIVED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";

export interface Category {
  id: number;
  name: string;
}

export interface MenuSummary {
  id: number;
  categoryId: number;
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
  categoryId: number;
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