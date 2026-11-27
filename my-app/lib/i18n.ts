"use client";

import { useKiosk, type Lang } from "./store";

export interface Messages {
  appName: string;
  chooseOrderType: string;
  dineIn: string;
  takeOut: string;
  cart: string;
  cartEmpty: string;
  clear: string;
  remove: string;
  estimated: string;
  orderButton: string;
  popular: string;
  loading: string;
  soldOut: string;
  add: string;
  close: string;
  selectOne: string;
  selectMany: string;
  selectRequired: (name: string) => string;
  formatWon: (n: number) => string;
  orderSummary: string;
  total: string;
  paymentMethod: string;
  cardPay: string;
  cashPay: string;
  mobilePay: string;
  cancel: string;
  pay: string;
  paying: string;
  calculating: string;
  goToMenu: string;
  orderNumber: string;
  receipt: string;
  sum: string;
  approvalCode: string;
  cancelOrder: string;
  newOrder: string;
  confirmCancel: string;
  cancelFailed: string;
  orderLoadFail: string;
  menuLoadFail: string;
  orderFail: string;
  status: Record<"RECEIVED" | "PREPARING" | "READY" | "COMPLETED" | "CANCELLED", string>;
}

const ko: Messages = {
  appName: "카페 키오스크",
  chooseOrderType: "주문 방식을 선택해 주세요",
  dineIn: "매장에서 먹기",
  takeOut: "포장하기",
  cart: "장바구니",
  cartEmpty: "담긴 메뉴가 없습니다.",
  clear: "비우기",
  remove: "삭제",
  estimated: "예상 금액",
  orderButton: "주문하기",
  popular: "인기 메뉴",
  loading: "불러오는 중...",
  soldOut: "품절",
  add: "담기",
  close: "닫기",
  selectOne: "하나만 선택",
  selectMany: "여러 개 선택",
  selectRequired: (name) => `${name}을(를) 선택해 주세요.`,
  formatWon: (n) => `${n.toLocaleString("ko-KR")}원`,
  orderSummary: "주문 내용",
  total: "총 결제 금액",
  paymentMethod: "결제 수단",
  cardPay: "카드",
  cashPay: "현금",
  mobilePay: "간편결제",
  cancel: "취소",
  pay: "결제하기",
  paying: "결제 중...",
  calculating: "계산 중...",
  goToMenu: "메뉴 보러 가기",
  orderNumber: "주문번호",
  receipt: "영수증",
  sum: "합계",
  approvalCode: "승인번호",
  cancelOrder: "주문 취소",
  newOrder: "새 주문",
  confirmCancel: "주문을 취소할까요?",
  cancelFailed: "취소하지 못했습니다.",
  orderLoadFail: "주문을 불러오지 못했습니다.",
  menuLoadFail: "메뉴를 불러오지 못했습니다.",
  orderFail: "주문에 실패했습니다.",
  status: {
    RECEIVED: "주문이 접수되었습니다.",
    PREPARING: "음료를 만들고 있습니다.",
    READY: "제조가 완료되었습니다. 주문번호를 불러 주세요.",
    COMPLETED: "수령이 완료되었습니다. 감사합니다.",
    CANCELLED: "주문이 취소되었습니다.",
  },
};

const en: Messages = {
  appName: "Cafe Kiosk",
  chooseOrderType: "Please choose how you'd like to order",
  dineIn: "Dine in",
  takeOut: "Take out",
  cart: "Cart",
  cartEmpty: "Your cart is empty.",
  clear: "Clear",
  remove: "Remove",
  estimated: "Estimated total",
  orderButton: "Order",
  popular: "Popular picks",
  loading: "Loading...",
  soldOut: "Sold out",
  add: "Add to cart",
  close: "Close",
  selectOne: "Choose one",
  selectMany: "Choose any",
  selectRequired: (name) => `Please select ${name}.`,
  formatWon: (n) => `₩${n.toLocaleString("en-US")}`,
  orderSummary: "Order summary",
  total: "Total",
  paymentMethod: "Payment method",
  cardPay: "Card",
  cashPay: "Cash",
  mobilePay: "Mobile pay",
  cancel: "Cancel",
  pay: "Pay",
  paying: "Paying...",
  calculating: "Calculating...",
  goToMenu: "Go to menu",
  orderNumber: "Order number",
  receipt: "Receipt",
  sum: "Total",
  approvalCode: "Approval code",
  cancelOrder: "Cancel order",
  newOrder: "New order",
  confirmCancel: "Cancel this order?",
  cancelFailed: "Could not cancel the order.",
  orderLoadFail: "Could not load the order.",
  menuLoadFail: "Could not load the menu.",
  orderFail: "Could not place the order.",
  status: {
    RECEIVED: "Your order has been received.",
    PREPARING: "Your drink is being prepared.",
    READY: "Your order is ready. Please wait for your number to be called.",
    COMPLETED: "Order picked up. Thank you!",
    CANCELLED: "This order was cancelled.",
  },
};

const messages: Record<Lang, Messages> = { ko, en };

// 화면에서 const t = useT(); 로 쓰고, t.cart 처럼 꺼내 씁니다.
export function useT(): Messages {
  const { lang } = useKiosk();
  return messages[lang];
}