import type { components } from "../userapp/dto/generated";

type NotificationChoice = components["schemas"]["NotificationChoice"];
export type NotificationChannel = NotificationChoice["channel"];

export const pickupChannels = ["ORDER_NUMBER", "SMS", "KAKAO_ALIMTALK"] as const;
export const pickupPhonePattern = "\\+[1-9][0-9]{7,14}";

const labels = {
  ko: { ORDER_NUMBER: "호출번호", SMS: "문자 (모의)", KAKAO_ALIMTALK: "카카오 알림톡 (모의)" },
  en: { ORDER_NUMBER: "Order number", SMS: "SMS (simulated)", KAKAO_ALIMTALK: "Kakao Alimtalk (simulated)" },
};

export function pickupChannelLabel(lang: "ko" | "en", channel: NotificationChannel) {
  return labels[lang][channel];
}

export function pickupNotification(channel: NotificationChannel, phone: string): NotificationChoice {
  return channel === "ORDER_NUMBER" ? { channel } : { channel, phoneNumber: phone.trim() };
}

export function readyOrderNumber(lang: "ko" | "en", orderNo: string) {
  return lang === "ko" ? `호출번호 ${orderNo}번 주문이 준비됐어요.` : `Order ${orderNo} is ready for pickup.`;
}
