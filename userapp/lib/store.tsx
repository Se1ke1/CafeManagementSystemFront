"use client";

import {
  createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode,
} from "react";
import type { CartLine, CartView } from "@/dto/cart";
import type { OrderType } from "@/dto/order";
import { ApiError, cartApi, menuApi } from "./api";
import { cartMenuDetails, catalogCartLine } from "../../shared/catalog-selection";
import { emptyCart, MAX_LINE_QUANTITY, priceCart, putLine, selectionKey, withQuantity, type AvailableLine } from "./cart";
import type { CartTextKey } from "./cart-text";
import { useCustomerSession } from "./customer-session";
import { t as translate, type TextKey } from "./i18n";
import type { Lang } from "./types";

interface Preferences {
  lang: Lang;
  setLang: (lang: Lang) => void;
  orderType: OrderType;
  setOrderType: (type: OrderType) => void;
}

interface CartState {
  cart: CartView | null;
  status: "loading" | "saving" | "ready" | "failed" | "restricted";
  notice: CartTextKey | null;
}

interface KioskValue extends Preferences, CartState {
  memberId: string | null;
  guest: boolean;
  saveLine: (line: AvailableLine, previousKey?: string) => Promise<boolean>;
  changeQty: (key: string, delta: number) => Promise<boolean>;
  removeLine: (key: string) => Promise<boolean>;
  clear: () => Promise<boolean>;
  reloadCart: (notice?: CartTextKey) => void;
  refreshCatalogCart: () => void;
  refreshAfterOrder: () => void;
}

const KioskContext = createContext<KioskValue | null>(null);
const cartChangeKey = "cafe:user-cart-changed";

export function KioskProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("ko");
  const [orderType, setOrderType] = useState<OrderType>("DINE_IN");
  const { account } = useCustomerSession();
  const memberId = account?.role === "USER" ? account.id : null;
  const guest = account?.role === "GUEST";

  return (
    <AccountCart key={memberId ?? account?.role ?? "unknown"} memberId={memberId} guest={guest}
      unknown={!account} preferences={{ lang, setLang, orderType, setOrderType }}>
      {children}
    </AccountCart>
  );
}

function AccountCart({ children, memberId, guest, unknown, preferences }: {
  children: ReactNode; memberId: string | null; guest: boolean; unknown: boolean; preferences: Preferences;
}) {
  const { refresh } = useCustomerSession();
  const [state, setState] = useState<CartState>({
    cart: guest ? emptyCart : null,
    status: guest ? "ready" : memberId || unknown ? "loading" : "restricted",
    notice: null,
  });
  // Event handlers may run twice before React paints. Claim each operation synchronously.
  const current = useRef(state);
  const sequence = useRef(0);
  const reloadAfterSave = useRef(false);
  const publish = useCallback((next: CartState) => {
    current.current = next;
    setState(next);
  }, []);

  const readCart = useCallback(async (notice: CartTextKey | null = null, reportChanges = true, background = false) => {
    if (!memberId) return;
    if (current.current.status === "saving") {
      reloadAfterSave.current = true;
      return;
    }
    reloadAfterSave.current = false;
    const request = ++sequence.current;
    const previous = current.current.cart;
    if (!background) publish({ cart: null, status: "loading", notice });
    try {
      const cart = await cartApi.get(memberId);
      if (sequence.current === request) {
        const changed = reportChanges && previous && previous.version !== cart.version;
        publish({ cart, status: "ready", notice: notice ?? (changed ? "conflict" : null) });
      }
    } catch (error) {
      if (sequence.current !== request) return;
      publish({ cart: null, status: "failed", notice: "cartFailed" });
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        void refresh().catch(() => {});
      }
    }
  }, [memberId, publish, refresh]);

  useEffect(() => {
    if (!memberId) return;
    let active = true;
    const invalidate = () => { sequence.current++; };
    void Promise.resolve().then(() => { if (active) void readCart(); });
    function externalChange(event: StorageEvent) {
      if (event.key === cartChangeKey && event.newValue?.startsWith(memberId + ":")) void readCart();
    }
    function focus() { void readCart(null, true, true); }
    window.addEventListener("storage", externalChange);
    window.addEventListener("focus", focus);
    return () => {
      active = false;
      invalidate();
      window.removeEventListener("storage", externalChange);
      window.removeEventListener("focus", focus);
    };
  }, [memberId, readCart]);

  async function change(edit: (items: CartLine[]) => CartLine[]) {
    const { cart, status } = current.current;
    if (!cart || status !== "ready") return false;
    const items = edit(cart.items);
    if (items.some(item => item.selection.quantity > MAX_LINE_QUANTITY || item.selection.quantity < 1)) {
      publish({ cart, status, notice: "quantityLimit" });
      return false;
    }
    const next = priceCart(items, memberId ? cart.version : cart.version + 1);
    if ([next.totalBaseAmount, next.totalSellAmount].some(amount => amount !== null && !Number.isSafeInteger(amount))) {
      publish({ cart, status, notice: "invalidPrice" });
      return false;
    }
    if (!memberId) {
      publish({ cart: next, status: "ready", notice: null });
      return true;
    }

    const request = ++sequence.current;
    publish({ cart: next, status: "saving", notice: null });
    try {
      const saved = await cartApi.replace({ expectedVersion: cart.version, items: items.map(item => item.selection) }, memberId);
      if (request !== sequence.current) return false;
      publish({ cart: saved, status: "ready", notice: null });
      try {
        window.localStorage.setItem(cartChangeKey, memberId + ":" + saved.version);
      } catch { /* Storage may be disabled; focus and version checks still refresh other tabs. */ }
      if (reloadAfterSave.current) await readCart();
      return true;
    } catch (error) {
      if (request !== sequence.current) return false;
      const notice = error instanceof ApiError && error.status === 409 ? "conflict" : "saveFailed";
      publish({ cart: null, status: "loading", notice });
      await readCart(notice);
      return false;
    }
  }

  const value: KioskValue = {
    ...preferences, ...state, memberId, guest,
    reloadCart: readCart,
    refreshCatalogCart: () => {
      const cart = current.current.cart;
      if (!cart?.items.length) return;
      if (memberId) { void readCart(null, true, true); return; }
      const request = ++sequence.current;
      void cartMenuDetails(cart.items.map(item => item.selection.menuId), menuApi.detail).then(menus => {
        if (request !== sequence.current || current.current.cart !== cart) return;
        const lines = cart.items.map(line => catalogCartLine(menus.get(line.selection.menuId) ?? null,
          line.selection, line.availability === "AVAILABLE" ? line.pricing.menuName : line.lastSelectionLabel));
        publish({ cart: priceCart(lines, cart.version), status: "ready", notice: null });
      }).catch(() => { /* The preview remains editable. The server validates every quote. */ });
    },
    refreshAfterOrder: () => {
      void readCart(null, false);
      try {
        localStorage.setItem(cartChangeKey, memberId + ":" + crypto.randomUUID());
      } catch { /* Other tabs also reload the cart on focus. */ }
    },
    saveLine: (line, previousKey) => change(items => putLine(items, line, previousKey)),
    changeQty: (key, delta) => change(items => items.flatMap(item => {
      if (selectionKey(item.selection) !== key) return [item];
      const quantity = item.selection.quantity + delta;
      return quantity <= 0 ? [] : [withQuantity(item, quantity)];
    })),
    removeLine: key => change(items => items.filter(item => selectionKey(item.selection) !== key)),
    clear: () => change(() => []),
  };
  return <KioskContext.Provider value={value}>{children}</KioskContext.Provider>;
}

export function useKiosk() {
  const ctx = useContext(KioskContext);
  if (!ctx) throw new Error("KioskProvider 안에서 사용해 주세요.");
  return ctx;
}

export function useT() {
  const { lang } = useKiosk();
  return (key: TextKey) => translate(lang, key);
}
