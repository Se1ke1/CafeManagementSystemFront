// 언어, 주문 방식, 결제 수단
export type Lang = "ko" | "en";
export type OrderType = "DINE_IN" | "TAKE_OUT";
export type PaymentMethod = "CASH" | "CARD" | "MOBILE"; // 백엔드 Payment.Method

// 카테고리 (백엔드 CategoryResponse)
export interface Category {
  id: number;
  name: string;
}

// 메뉴 목록 (백엔드 MenuSummary)
export interface MenuSummary {
  id: number;
  categoryId: number;
  name: string;
  price: number;
  status: string;
  soldOut: boolean;
  displayOrder: number;
}

// 옵션 (백엔드 OptionItemDto, OptionGroupDto)
export interface OptionItemDto {
  id: number;
  name: string;
  extraPrice: number;
}

export interface OptionGroupDto {
  id: number;
  name: string;
  required: boolean;
  multiple: boolean;
  items: OptionItemDto[];
}

// 메뉴 상세 (백엔드 MenuDetail)
export interface MenuDetail {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  description: string | null;
  price: number;
  status: string;
  optionGroups: OptionGroupDto[];
}

// 장바구니 한 줄을 서버에 보낼 때 (백엔드 CartItemRequest)
export interface CartItemRequest {
  menuId: number;
  quantity: number;
  optionItemIds: number[];
}

// 주문 금액 미리보기 (백엔드 응답에 맞춰 나중에 조정)
export interface QuoteLine {
  menuId: number;
  menuName: string;
  quantity: number;
  unitPrice: number;
  lineAmount: number;
}

export interface QuoteResponse {
  totalAmount: number;
  items: QuoteLine[];
}

// 주문 생성 요청 (백엔드 OrderRequest)
export interface OrderRequest {
  orderType: OrderType;
  items: CartItemRequest[];
  paymentMethod: PaymentMethod;
}

// 주문 안의 한 줄 (백엔드 OrderItemResponse)
export interface OrderItemResponse {
  menuName: string;
  quantity: number;
  unitPrice: number;
  lineAmount: number;
  optionSummary: string | null;
}

// 주문 (백엔드 OrderResponse)
export interface Order {
  id: number;
  orderNo: string;
  orderType: OrderType;
  status: string;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  createdAt: string;
  items: OrderItemResponse[];
}

// 상태 변경 응답 (백엔드 StatusResponse)
export interface StatusResponse {
  orderNo: string;
  status: string;
  message: string;
}

// 영수증 (백엔드 ReceiptResponse) - 지금은 Order와 같은 모양으로 둡니다
export type Receipt = Order;