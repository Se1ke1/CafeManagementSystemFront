import type { Lang } from "./menu";

const ko = {
  appName: "카페 키오스크",
  dineIn: "매장에서",
  takeOut: "포장",
  chooseOrderType: "주문 방식을 골라 주세요",
  menuTitle: "뭐 드릴까요",
  all: "전체",
  popular: "인기 메뉴",
  soldOut: "품절",
  menuLoadFail: "메뉴를 불러오지 못했습니다.",
  cart: "주문 요약",
  cartEmpty: "담은 메뉴가 없어요.",
  total: "합계",
  checkout: "결제하기",
  delete: "삭제",
  back: "뒤로",
  cancel: "취소",
  confirmCancel: "이 주문을 취소할까요?",
  payTitle: "결제 수단 선택",
  payCard: "카드",
  payCash: "현금",
  payMobile: "간편결제",
  payNow: "결제하기",
  paying: "결제하는 중...",
  orderFail: "주문에 실패했습니다. 다시 시도해 주세요.",
  orderConfirm: "주문 내용 확인",
  orderNumber: "주문 번호",
  receipt: "영수증",
  statusReceived: "접수",
  statusPreparing: "제조 중",
  statusReady: "제조 완료",
  statusCompleted: "수령 완료",
  statusCancelled: "취소",
  readyNotice: "주문하신 메뉴가 준비됐어요. 번호를 불러 주세요.",
  home: "처음으로",
  loading: "불러오는 중...",
  orderLoadFail: "주문을 불러오지 못했습니다.",
  cancelFail: "주문을 취소하지 못했습니다.",
  addToCart: "담기",
  required: "필수",
  requiredOption: "필수 옵션을 골라 주세요.",
  close: "닫기",
} as const;

export type TextKey = keyof typeof ko;

const en: Record<TextKey, string> = {
  appName: "Cafe Kiosk",
  dineIn: "Dine in",
  takeOut: "Take out",
  chooseOrderType: "Choose how you'd like your order",
  menuTitle: "What can we get you?",
  all: "All",
  popular: "Popular",
  soldOut: "Sold out",
  menuLoadFail: "Could not load the menu.",
  cart: "Order summary",
  cartEmpty: "Your cart is empty.",
  total: "Total",
  checkout: "Checkout",
  delete: "Remove",
  back: "Back",
  cancel: "Cancel",
  confirmCancel: "Cancel this order?",
  payTitle: "Choose a payment method",
  payCard: "Card",
  payCash: "Cash",
  payMobile: "Mobile pay",
  payNow: "Pay",
  paying: "Paying...",
  orderFail: "Order failed. Please try again.",
  orderConfirm: "Confirm your order",
  orderNumber: "Order number",
  receipt: "Receipt",
  statusReceived: "Received",
  statusPreparing: "Preparing",
  statusReady: "Ready",
  statusCompleted: "Picked up",
  statusCancelled: "Cancelled",
  readyNotice: "Your order is ready. Please listen for your number.",
  home: "Home",
  loading: "Loading...",
  orderLoadFail: "Could not load your order.",
  cancelFail: "Could not cancel the order.",
  addToCart: "Add to cart",
  required: "Required",
  requiredOption: "Please choose the required options.",
  close: "Close",
};

const dict: Record<Lang, Record<TextKey, string>> = { ko, en };

export function t(lang: Lang, key: TextKey): string {
  return dict[lang][key];
}

export function price(lang: Lang, amount: number): string {
  return lang === "en"
    ? `₩${amount.toLocaleString("en-US")}`
    : `${amount.toLocaleString("ko-KR")}원`;
}