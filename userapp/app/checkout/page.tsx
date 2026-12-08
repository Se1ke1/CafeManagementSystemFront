"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CartStatus } from "@/components/CartStatus";
import { CatalogPrice } from "@/components/CatalogPrice";
import { CustomerAccountControls } from "@/components/CustomerAccountControls";
import type { CartView, PriceQuote } from "@/dto/cart";
import { ApiError, cartApi } from "@/lib/api";
import { selectionKey } from "@/lib/cart";
import { cartText, type CartTextKey } from "@/lib/cart-text";
import { useKiosk, useT } from "@/lib/store";

interface QuoteResult {
  cart: CartView;
  attempt: number;
  quote?: PriceQuote;
  error?: CartTextKey;
}

export default function CheckoutPage() {
  const t = useT();
  const { lang, cart, status, memberId, guest, reloadCart } = useKiosk();
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<QuoteResult | null>(null);
  const refreshedVersion = useRef<number | null>(null);
  const canQuote = status === "ready" && !!cart?.items.length && cart.totalSellAmount !== null;

  useEffect(() => {
    if (!cart || !canQuote) return;
    let active = true;
    let expiry: ReturnType<typeof setTimeout> | undefined;
    const items = cart.items.map(item => item.selection);
    cartApi.quote(memberId ? { items, cartVersion: cart.version } : { items }, memberId ?? undefined).then(quote => {
      if (!active) return;
      const remaining = Date.parse(quote.expiresAt) - Date.now();
      const expire = () => setResult({ cart, attempt, error: "quoteExpired" });
      if (remaining <= 0) { expire(); return; }
      refreshedVersion.current = null;
      setResult({ cart, attempt, quote });
      expiry = setTimeout(expire, remaining);
    }, (error: unknown) => {
      if (!active) return;
      const conflict = error instanceof ApiError && error.status === 409;
      const invalid = error instanceof ApiError && error.status === 422;
      const message = conflict ? "conflict" : "quoteFailed";
      setResult({ cart, attempt, error: message });
      if (memberId && (conflict || invalid) && refreshedVersion.current !== cart.version) {
        refreshedVersion.current = cart.version;
        reloadCart(message);
      }
    });
    return () => { active = false; clearTimeout(expiry); };
  }, [cart, canQuote, memberId, attempt, reloadCart]);

  const current = canQuote && result?.cart === cart && result.attempt === attempt ? result : null;
  const quote = current?.quote;
  function retry() {
    refreshedVersion.current = null;
    if (memberId) reloadCart();
    else setAttempt(value => value + 1);
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-4xl flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line px-6 py-5">
        <Link href="/menu" className="text-xl text-latte">← {t("menu")}</Link>
        <h1 className="font-serif text-4xl">{cartText(lang, "quote")}</h1>
        <CustomerAccountControls />
      </header>
      <CartStatus />
      <section className="space-y-6 p-6 sm:p-10" aria-live="polite">
        {status === "ready" && cart?.items.length === 0 && <p>{t("emptyCart")}</p>}
        {cart?.totalSellAmount === null && <p className="text-clay">{cartText(lang, "fixCart")}</p>}
        {canQuote && !current && <p>{t("loading")}</p>}
        {current?.error && (
          <div className="space-y-3 text-clay">
            <p>{cartText(lang, current.error)}</p>
            <button onClick={retry} className="underline">{t("retry")}</button>
          </div>
        )}
        {quote && (
          <>
            <ul className="space-y-4">
              {quote.items.map(item => (
                <li key={selectionKey({ ...item, optionItemIds: item.selectedOptions.map(o => o.optionItemId) })}
                  className="flex flex-wrap items-start justify-between gap-4 rounded-3xl bg-paper p-6">
                  <div>
                    <p className="text-2xl font-bold">{item.menuName} × {item.quantity}</p>
                    {item.selectedOptions.map(option => (
                      <p key={option.optionItemId} className="mt-1 text-latte">
                        {option.groupName} · {option.optionItemName}{" "}
                        <CatalogPrice lang={lang} basePrice={option.basePrice} sellPrice={option.sellPrice} adjustment />
                      </p>
                    ))}
                  </div>
                  <span className="text-2xl font-bold"><CatalogPrice lang={lang} basePrice={item.lineBaseAmount} sellPrice={item.lineSellAmount} /></span>
                </li>
              ))}
            </ul>
            <div className="flex items-baseline justify-between gap-3 border-t border-line pt-5">
              <span className="text-xl">{t("total")}</span>
              <strong className="font-serif text-4xl">
                <CatalogPrice lang={lang} basePrice={quote.totalBaseAmount} sellPrice={quote.totalSellAmount} />
              </strong>
            </div>
            <p className="text-latte">{cartText(lang, "validUntil")} · <time dateTime={quote.expiresAt}>
              {new Date(quote.expiresAt).toLocaleTimeString(lang === "ko" ? "ko-KR" : "en-US")}
            </time></p>
            {memberId && <p>{cartText(lang, "paymentPending")}</p>}
          </>
        )}
        {guest && <p>{cartText(lang, "guestCheckout")}{" "}
          <Link className="font-bold text-clay underline" href="/login?next=/checkout">{cartText(lang, "login")}</Link>
        </p>}
      </section>
    </main>
  );
}
