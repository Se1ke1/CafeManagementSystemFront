"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ApiError, authApi } from "@/lib/api";
import { useCustomerSession } from "@/lib/customer-session";
import { useKiosk } from "@/lib/store";

export function CustomerAuthForm({ registration = false }: { registration?: boolean }) {
  const { lang } = useKiosk();
  const ko = lang === "ko";
  const router = useRouter();
  const params = useSearchParams();
  const destination = params.get("next");
  const next = destination === "/checkout" || destination === "/menu" ? destination : "/order-type";
  const query = "?next=" + encodeURIComponent(next);
  const { login } = useCustomerSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const signIn = ko ? "로그인" : "Sign in";
  const signUp = ko ? "회원가입" : "Create account";
  const title = registration ? signUp : signIn;
  const inputClass = "mt-2 w-full rounded-xl border border-line bg-cream px-4 py-3 text-xl focus:border-clay focus:outline-none";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const id = String(fields.get("id") ?? "").trim();
    const password = String(fields.get("password") ?? "");
    const name = String(fields.get("name") ?? "").trim();
    setError("");
    setBusy(true);
    try {
      if (registration) {
        if (!password.trim() || new TextEncoder().encode(password).length > 72) {
          setError(ko ? "비밀번호를 공백만으로 입력할 수 없으며 최대 72바이트까지 사용할 수 있습니다." : "Use a nonblank password up to 72 UTF-8 bytes.");
          return;
        }
        await authApi.register({ id, password, name });
        router.replace("/login" + query + "&registered=1");
      } else {
        await login({ id, password });
        router.replace(next);
      }
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) setError(ko ? "아이디 또는 비밀번호를 확인해 주세요." : "Check your username and password.");
      else if (cause instanceof ApiError && cause.status === 409) setError(ko ? "이미 사용 중인 아이디입니다." : "This username is already in use.");
      else setError(cause instanceof Error ? cause.message : ko ? "다시 시도해 주세요." : "Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center gap-5 p-6">
      <Link href={next} className="self-start text-latte">← {ko ? "돌아가기" : "Back"}</Link>
      <h1 className="font-serif text-5xl">{title}</h1>
      {!registration && params.get("registered") === "1" && <p role="status" className="text-latte">
        {ko ? "회원가입이 완료되었습니다. 가입한 아이디로 로그인해 주세요." : "Account created. Sign in with your new username."}
      </p>}
      <form className="flex flex-col gap-5 rounded-3xl border border-line bg-paper p-6" onSubmit={submit}>
        <label>{ko ? "아이디" : "Username"}
          <input className={inputClass} name="id" autoComplete="username" maxLength={100} required />
        </label>
        {registration && <label>{ko ? "이름" : "Name"}
          <input className={inputClass} name="name" autoComplete="name" maxLength={100} required />
        </label>}
        <label>{ko ? "비밀번호" : "Password"}
          <input className={inputClass} type="password" name="password" autoComplete={registration ? "new-password" : "current-password"} required />
        </label>
        {error && <p role="alert" className="text-clay">{error}</p>}
        <button disabled={busy} className="rounded-xl bg-clay px-5 py-4 text-xl font-bold text-cream disabled:opacity-50">
          {busy ? (ko ? "처리 중…" : "Please wait…") : title}
        </button>
      </form>
      <Link className="self-center underline underline-offset-4" href={(registration ? "/login" : "/register") + query}>
        {registration ? signIn : signUp}
      </Link>
    </main>
  );
}
