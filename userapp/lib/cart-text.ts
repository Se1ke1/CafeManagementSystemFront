import type { Lang } from "./types";

const ko = {
  cart: "장바구니",
  edit: "옵션 수정",
  save: "변경 저장",
  remove: "삭제",
  optionsChanged: "옵션이 바뀌었어요. 다시 선택해 주세요.",
  fixCart: "주문할 수 없는 상품의 옵션을 수정하거나 상품을 삭제해 주세요.",
  cartFailed: "장바구니를 불러오지 못했어요.",
  saveFailed: "변경을 확인할 수 없어요. 다시 불러온 장바구니를 확인해 주세요.",
  conflict: "다른 곳에서 장바구니가 바뀌었어요. 최신 내용에서 다시 선택해 주세요.",
  quantityLimit: "같은 메뉴·옵션은 한 줄에 99개까지 담을 수 있어요.",
  invalidPrice: "이 수량과 옵션의 가격을 확인해 주세요.",
  saving: "장바구니를 저장하는 중이에요.",
  customerOnly: "고객 계정으로 로그인하면 장바구니를 이용할 수 있어요.",
  guestCart: "둘러보기용 장바구니예요. 로그인하면 회원 장바구니를 불러와요.",
  quote: "주문 금액 확인",
  quoteFailed: "현재 가격을 확인할 수 없어요. 장바구니를 확인하고 다시 시도해 주세요.",
  quoteExpired: "견적이 만료됐어요. 현재 가격을 다시 확인해 주세요.",
  validUntil: "견적 유효 시간",
  paymentPending: "현재는 주문 금액 확인까지 이용할 수 있어요.",
  guestCheckout: "웹에서 주문하려면 고객 계정으로 로그인해 주세요.",
  login: "로그인",
};
export type CartTextKey = keyof typeof ko;
const en: Record<CartTextKey, string> = {
  cart: "Cart",
  edit: "Edit options",
  save: "Save changes",
  remove: "Remove",
  optionsChanged: "The options have changed. Please choose again.",
  fixCart: "Edit or remove unavailable items before continuing.",
  cartFailed: "Could not load your cart.",
  saveFailed: "Could not confirm the change. Please check your reloaded cart.",
  conflict: "Your cart changed elsewhere. Review the latest cart and try again.",
  quantityLimit: "You can add up to 99 of the same item and options.",
  invalidPrice: "Check the price for this quantity and selection.",
  saving: "Saving your cart.",
  customerOnly: "Sign in with a customer account to use the cart.",
  guestCart: "This is a preview cart. Signing in opens your saved cart.",
  quote: "Review prices",
  quoteFailed: "Could not confirm current prices. Check your cart and try again.",
  quoteExpired: "This quote has expired. Check current prices again.",
  validUntil: "Quote valid until",
  paymentPending: "Only price review is available right now.",
  guestCheckout: "Sign in with a customer account to order on the web.",
  login: "Sign in",
};

export function cartText(lang: Lang, key: CartTextKey) {
  return (lang === "ko" ? ko : en)[key];
}
