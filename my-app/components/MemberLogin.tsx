"use client";

import { useState, type FormEvent } from "react";
import { ApiError } from "@/lib/api";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

export function MemberLogin({ onSuccess, onCancel }: { onSuccess: () => void; onCancel?: () => void }) {
  const { login, member } = useKiosk();
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const credentials = { id: String(data.get("username")).trim(), password: String(data.get("password")) };
    (form.elements.namedItem("password") as HTMLInputElement).value = "";
    setBusy(true);
    setError("");
    try {
      await login(credentials);
      onSuccess();
    } catch (cause) {
      const code = cause instanceof ApiError ? cause.code : "";
      setError(code === "UNAUTHORIZED" ? t.invalidCredentials : code === "SESSION_CHANGED" ? t.loginAgain
        : code === "PAYMENT_PENDING" ? t.paymentPending : t.loginFail);
      setBusy(false);
    }
  }

  return <form onSubmit={submit} autoComplete="off" className="grid gap-5 rounded-2xl bg-cream p-6">
    <h2 className="text-xl font-bold">{t.memberLogin}</h2>
    <label className="grid gap-1">{t.username}
      <input name="username" required maxLength={100} defaultValue={member?.username ?? ""} readOnly={!!member}
        autoComplete="off" autoCapitalize="none" spellCheck={false} className="rounded-lg border bg-white p-3" />
    </label>
    <label className="grid gap-1">{t.password}
      <input name="password" type="password" required autoComplete="off" className="rounded-lg border bg-white p-3" />
    </label>
    {error && <p role="alert" className="text-clay">{error}</p>}
    <div className="flex items-center gap-6">
      <button type="submit" disabled={busy} className="rounded-xl bg-forest px-7 py-3 text-cream disabled:opacity-50">{t.login}</button>
      {onCancel && <button disabled={busy} type="button" onClick={onCancel} className="underline">{t.cancel}</button>}
    </div>
  </form>;
}
