"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCustomerSession } from "@/lib/customer-session";
import { useKiosk } from "@/lib/store";
import { customerReturnPath } from "@/lib/order-display";

export function CustomerAccountControls() {
  const { account, loading, error, logout, refresh } = useCustomerSession();
  const { lang, status } = useKiosk();
  const ko = lang === "ko";
  const pathname = usePathname();
  const next = customerReturnPath(pathname);
  const query = "?next=" + encodeURIComponent(next);
  const [pending, setPending] = useState(false);
  const [failure, setFailure] = useState("");

  async function signOut() {
    setPending(true);
    setFailure("");
    try { await logout(); }
    catch (cause) { setFailure(cause instanceof Error ? cause.message : ko ? "로그아웃에 실패했습니다." : "Sign out failed."); }
    finally { setPending(false); }
  }

  if (loading) return <span role="status" className="text-latte">{ko ? "계정 확인 중…" : "Checking account…"}</span>;
  if (error) return <button onClick={() => void refresh().catch(() => {})} className="text-clay underline">
    {ko ? "계정 확인 다시 시도" : "Retry session check"}
  </button>;

  return <nav aria-label={ko ? "회원 계정" : "Account"} className="flex flex-wrap items-center justify-center gap-4">
    {account && account.role !== "GUEST" ? <>
      <span>{account.name}</span>
      {account.role === "USER" && pathname !== "/orders" && (
        <Link href="/orders" className="font-bold underline underline-offset-4">{ko ? "내 주문" : "My orders"}</Link>
      )}
      <button onClick={signOut} disabled={pending || status === "saving"} className="text-latte underline disabled:opacity-50">{ko ? "로그아웃" : "Sign out"}</button>
      {failure && <span role="alert" className="text-clay">{failure}</span>}
    </> : <>
      <Link href={"/login" + query} className="font-bold underline underline-offset-4">{ko ? "로그인" : "Sign in"}</Link>
      <Link href={"/register" + query} className="text-latte underline underline-offset-4">{ko ? "회원가입" : "Create account"}</Link>
    </>}
  </nav>;
}
