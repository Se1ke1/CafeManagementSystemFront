// 백엔드 응답/요청 타입 (백엔드 MenuPayloads, OrderPayloads와 일치)

export type MenuStatus = "ON_SALE" | "SOLD_OUT" | "HIDDEN";

export interface Category {
  id: number;
  name: string;
}

export interface MenuSummary {
  id: number;
  categoryId: number;
  name: string;
  price: number;
  status: MenuStatus;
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
  status: MenuStatus;
  optionGroups: OptionGroup[];
}

export interface CartItemRequest {
  menuId: number;
  quantity: number;
  optionItemIds: number[];
}

export interface QuoteLine {
  menuId: number;
  menuName: string;
  quantity: number;
  unitPrice: number;
  lineAmount: number;
  optionSummary: string;
}

export interface QuoteResponse {
  lines: QuoteLine[];
  totalAmount: number;
}

export type OrderType = "DINE_IN" | "TAKE_OUT";
export type PaymentMethod = "CASH" | "CARD" | "MOBILE";
export type OrderStatus = "RECEIVED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED";

export interface OrderRequest {
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  items: CartItemRequest[];
}

export interface OrderItem {
  menuName: string;
  quantity: number;
  unitPrice: number;
  lineAmount: number;
  optionSummary: string;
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

export interface Receipt {
  storeName: string;
  orderNo: string;
  issuedAt: string;
  items: OrderItem[];
  totalAmount: number;
  paymentMethod: PaymentMethod | null;
  approvalCode: string | null;
}