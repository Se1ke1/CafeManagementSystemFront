"use client";

import { createContext, Fragment, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { Lang } from "./menu";
import type { Customer, LoginRequest, OrderType } from "../dto/kiosk";
import { ApiError, authApi, orderApi } from "./api";
import { clearVisit, loadAttempt, restoreVisit, startVisit, turnoverKey, visitKey } from "./visit";

export interface CartLine {
  key: string;
  menuId: string;
  name: string;
  optionIds: string[];
  optionText: string;
  unitPrice: number;
  qty: number;
}
type Member = Pick<Customer, "id" | "name" | "username">;
type Visit = { lang: Lang; orderType: OrderType | null; lines: CartLine[]; member: Member | null };
const empty: Visit = { lang: "ko", orderType: null, lines: [], member: null };
interface KioskValue extends Visit {
  ready: boolean;
  newVisit: (lang?: Lang) => Promise<void>;
  login: (credentials: LoginRequest) => Promise<void>;
  setOrderType: (type: OrderType) => void;
  cartTotal: number;
  addToCart: (line: Omit<CartLine, "key" | "qty">) => void;
  changeQty: (key: string, delta: number) => void;
  removeLine: (key: string) => void;
  clearCart: () => void;
}
const KioskContext = createContext<KioskValue | null>(null);

export function KioskProvider({ children }: { children: React.ReactNode }) {
  const [visit, setVisit] = useState<Visit>(empty);
  const [generation, setGeneration] = useState<string | null>(null);
  const documentGeneration = useRef<string | null>(null);
  const ready = generation !== null;
  useEffect(() => {
    let active = true;
    let invalidated = false;
    function checkGeneration() {
      if (invalidated) return false;
      const restored = restoreVisit(documentGeneration.current);
      if (restored.stale) {
        invalidated = true;
        document.documentElement.style.visibility = "hidden";
        window.location.replace("/");
        return false;
      }
      documentGeneration.current = restored.generation;
      document.documentElement.style.visibility = "";
      return true;
    }
    queueMicrotask(() => {
      if (!active || !checkGeneration()) return;
      try {
        const saved = JSON.parse(sessionStorage.getItem(visitKey) ?? "null") as Visit | null;
        if (saved && Array.isArray(saved.lines) && (saved.lang === "ko" || saved.lang === "en")) setVisit({ ...empty, ...saved });
      } catch { clearVisit(); }
      setGeneration(documentGeneration.current);
    });
    const changed = (event: StorageEvent) => {
      if (event.key === turnoverKey) checkGeneration();
    };
    // Hide a cached document before navigation so the previous visitor's DOM cannot flash on Back.
    const hide = () => { document.documentElement.style.visibility = "hidden"; };
    const visible = () => { if (document.visibilityState === "visible") checkGeneration(); };
    window.addEventListener("storage", changed);
    window.addEventListener("pageshow", checkGeneration);
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", visible);
    return () => {
      active = false;
      window.removeEventListener("storage", changed);
      window.removeEventListener("pageshow", checkGeneration);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  useEffect(() => {
    if (generation !== null && generation === (localStorage.getItem(turnoverKey) ?? "initial")) {
      sessionStorage.setItem(visitKey, JSON.stringify(visit));
    }
  }, [visit, generation]);
  const newVisit = async (lang: Lang = "ko") => {
    await orderApi.endSession();
    documentGeneration.current = startVisit();
    setGeneration(documentGeneration.current);
    setVisit({ ...empty, lang });
  };
  const login = async (credentials: LoginRequest) => {
    const pending = loadAttempt();
    if (pending && (!visit.member || pending.memberId !== visit.member.id)) {
      throw new ApiError(409, "PAYMENT_PENDING", "진행 중인 결제 결과를 먼저 확인해 주세요.");
    }
    const { id, name, username } = await authApi.login(credentials);
    if (visit.member && id !== visit.member.id) {
      await orderApi.endSession();
      throw new ApiError(401, "SESSION_CHANGED", "같은 회원 계정으로 로그인해 주세요.");
    }
    setVisit(v => ({ ...v, member: { id, name, username } }));
  };
  const clearCart = useCallback(() => setVisit(v => v.lines.length ? { ...v, lines: [] } : v), []);
  const addToCart = (item: Omit<CartLine, "key" | "qty">) => {
    const key = [item.menuId, ...item.optionIds.toSorted()].join("|");
    setVisit(v => ({
      ...v,
      lines: v.lines.some(line => line.key === key)
        ? v.lines.map(line => line.key === key ? { ...line, qty: Math.min(99, line.qty + 1) } : line)
        : [...v.lines, { ...item, key, qty: 1 }],
    }));
  };
  const changeQty = (key: string, delta: number) => setVisit(v => ({
    ...v, lines: v.lines.map(line => line.key === key ? { ...line, qty: Math.min(99, line.qty + delta) } : line).filter(line => line.qty > 0),
  }));
  const removeLine = (key: string) => setVisit(v => ({ ...v, lines: v.lines.filter(line => line.key !== key) }));
  return <KioskContext.Provider value={{ ...visit, ready, newVisit, login, clearCart, addToCart, changeQty, removeLine,
    setOrderType: orderType => setVisit(v => ({ ...v, orderType })),
    cartTotal: visit.lines.reduce((sum, line) => sum + line.unitPrice * line.qty, 0) }}>
    {ready && <Fragment key={generation}>{children}</Fragment>}
  </KioskContext.Provider>;
}

export function useKiosk() {
  const kiosk = useContext(KioskContext);
  if (!kiosk) throw new Error("Missing KioskProvider");
  return kiosk;
}
