"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ApiError, staffApi } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const [admin, setAdmin] = useState(false);
  const [loginId, setLoginId] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const login = admin ? staffApi.loginAdmin : staffApi.login;
      await login({ id: loginId, password });
      router.replace(admin ? "/menus" : "/orders");
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setError("아이디 또는 비밀번호를 확인해 주세요.");
      } else {
        setError(e instanceof ApiError ? e.message : "로그인 서버에 연결할 수 없어요.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#17201C] p-6 text-[#F4EEE1]">
      <form onSubmit={submit} className="flex w-full max-w-md flex-col gap-5 rounded-[20px] bg-[#1F2B25] p-8">
        <div>
          <h1 className="text-3xl font-bold">{admin ? "관리자 로그인" : "직원 로그인"}</h1>
        </div>
        <fieldset disabled={busy} className="flex gap-5">
          <legend className="sr-only">로그인 역할</legend>
          <label><input type="radio" name="role" checked={!admin} onChange={() => { setAdmin(false); setError(null); }} /> 직원</label>
          <label><input type="radio" name="role" checked={admin} onChange={() => { setAdmin(true); setError(null); }} /> 관리자</label>
        </fieldset>

        <label className="flex flex-col gap-2 text-lg">
          아이디
          <input
            value={loginId}
            onChange={(e) => setLoginId(e.target.value)}
            autoComplete="username"
            className="rounded-[12px] bg-[#F4EEE1] px-4 py-4 text-xl text-[#1C2620]"
          />
        </label>

        <label className="flex flex-col gap-2 text-lg">
          비밀번호
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            className="rounded-[12px] bg-[#F4EEE1] px-4 py-4 text-xl text-[#1C2620]"
          />
        </label>

        {error && (
          <p className="rounded-[12px] bg-[#D4664F] px-4 py-3 text-lg font-medium text-[#1C1510]">{error}</p>
        )}

        <button
          type="submit"
          disabled={busy || !loginId || !password}
          className="min-h-[72px] rounded-[14px] bg-[#E9A23B] text-2xl font-bold text-[#1C1510] disabled:opacity-40"
        >
          {busy ? "확인 중..." : "로그인"}
        </button>
      </form>
    </main>
  );
}
