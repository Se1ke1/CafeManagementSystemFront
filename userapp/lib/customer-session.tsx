"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import type { Account, CurrentAccount, LoginRequest } from "@/dto/auth";
import { authApi } from "./api";

interface CustomerSession {
  account: CurrentAccount | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<CurrentAccount>;
  login: (credentials: LoginRequest) => Promise<Account>;
  logout: () => Promise<void>;
}

const CustomerContext = createContext<CustomerSession | null>(null);
const changedKey = "cafe.customer.session.changed";

function announceChange() {
  try {
    localStorage.setItem(changedKey, crypto.randomUUID());
  } catch {
    // Tabs with storage disabled still refresh the session when focused.
  }
}

export function CustomerSessionProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<CurrentAccount | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const revision = useRef(0);
  const nextRevision = useCallback(() => ++revision.current, []);

  const refresh = useCallback(async () => {
    const observed = nextRevision();
    try {
      const current = await authApi.me();
      if (revision.current === observed) {
        setAccount(current);
        setError(null);
      }
      return current;
    } catch (cause) {
      if (revision.current === observed) {
        setAccount(null);
        setError(cause instanceof Error ? cause.message : "세션을 확인할 수 없습니다.");
      }
      throw cause;
    } finally {
      if (revision.current === observed) setLoading(false);
    }
  }, [nextRevision]);

  useEffect(() => {
    function sync() { void refresh().catch(() => {}); }
    function changed(event: StorageEvent) {
      if (event.key === changedKey) {
        setAccount(null);
        setLoading(true);
        sync();
      }
    }
    sync();
    window.addEventListener("focus", sync);
    window.addEventListener("storage", changed);
    return () => {
      nextRevision();
      window.removeEventListener("focus", sync);
      window.removeEventListener("storage", changed);
    };
  }, [refresh, nextRevision]);

  function accept(current: CurrentAccount) {
    nextRevision();
    setAccount(current);
    setError(null);
    setLoading(false);
    announceChange();
  }

  async function login(credentials: LoginRequest) {
    const current = await authApi.login(credentials);
    accept(current);
    return current;
  }

  async function logout() {
    await authApi.logout();
    accept({ role: "GUEST" });
  }

  return <CustomerContext.Provider value={{ account, loading, error, refresh, login, logout }}>{children}</CustomerContext.Provider>;
}

export function useCustomerSession(): CustomerSession {
  const session = useContext(CustomerContext);
  if (!session) throw new Error("CustomerSessionProvider is required");
  return session;
}
