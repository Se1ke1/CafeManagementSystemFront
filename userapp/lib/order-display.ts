import type { PaymentSelection } from "@/dto/order";
import type { Lang } from "./types";

export type PaymentChoice = "DEBIT_CARD" | "CREDIT_CARD" | "KAKAO_PAY" | "TOSS_PAY";
export const paymentChoices: PaymentChoice[] = ["DEBIT_CARD", "CREDIT_CARD", "KAKAO_PAY", "TOSS_PAY"];

const paymentNames = {
  ko: { DEBIT_CARD: "체크카드", CREDIT_CARD: "신용카드", KAKAO_PAY: "카카오페이", TOSS_PAY: "토스페이" },
  en: { DEBIT_CARD: "Debit card", CREDIT_CARD: "Credit card", KAKAO_PAY: "Kakao Pay", TOSS_PAY: "Toss Pay" },
};

export function paymentName(lang: Lang, choice: PaymentChoice) {
  return paymentNames[lang][choice];
}

export function paymentSelection(choice: PaymentChoice): PaymentSelection {
  return choice === "KAKAO_PAY" || choice === "TOSS_PAY"
    ? { method: "MOBILE_PAY", provider: choice } : { method: choice };
}

export function customerReturnPath(path: string | null) {
  if (path === "/checkout" || path === "/menu" || path === "/orders") return path;
  if (path && /^\/order\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(path)) return path;
  return "/order-type";
}
