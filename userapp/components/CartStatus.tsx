"use client";

import { useCustomerSession } from "@/lib/customer-session";
import { cartText } from "@/lib/cart-text";
import { useKiosk, useT } from "@/lib/store";

export function CartStatus() {
  const { lang, status, notice, reloadCart } = useKiosk();
  const { account, error, refresh } = useCustomerSession();
  const t = useT();
  const retrySession = !account && !!error;
  let message = notice && cartText(lang, notice);
  if (retrySession) message = t("loadFailed");
  else if (status === "restricted") message = cartText(lang, "customerOnly");
  else if (!message && status === "loading") message = t("loading");
  else if (status === "saving") message = cartText(lang, "saving");
  if (!message) return null;
  return (
    <div role="status" className="px-6 py-3 text-lg text-clay">
      <p>{message}</p>
      {(status === "failed" || retrySession) && (
        <button className="mt-1 underline" onClick={() => {
          if (retrySession) void refresh().catch(() => {});
          else reloadCart();
        }}>{t("retry")}</button>
      )}
    </div>
  );
}
