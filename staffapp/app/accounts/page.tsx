"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import type { Account, AccountPage, StaffRole } from "@/dto/auth";
import { adminAccountsApi, ApiError, staffApi } from "@/lib/api";

const primary = "rounded-lg bg-[#E9A23B] px-4 py-2 font-bold text-[#1C1510] disabled:opacity-50";
const outline = "rounded-lg border border-[#87958A] px-3 py-2 font-semibold disabled:opacity-50";
const field = "mt-1 block w-full rounded-lg border border-[#87958A] bg-white px-3 py-2 text-[#1C2620]";

type Editor = { kind: "register" } | { kind: "edit" | "deactivate"; account: Account };
type Query = { role: StaffRole | ""; cursors: (string | null)[] };

function roleName(role: Account["role"]) {
  return role === "ADMIN" ? "관리자" : "직원";
}

function AccountForm({ editor, busy, error, onCancel, onSave }: {
  editor: Editor;
  busy: boolean;
  error: string;
  onCancel: () => void;
  onSave: (mutation: () => Promise<unknown>, message: string) => void;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  const account = editor.kind === "register" ? null : editor.account;
  const title = editor.kind === "register" ? "직원 등록" : editor.kind === "edit" ? "계정 수정" : "계정 비활성화";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editor.kind === "deactivate") {
      onSave(() => adminAccountsApi.deactivate(editor.account.id), editor.account.username + " 계정을 비활성화했습니다.");
      return;
    }
    const values = new FormData(event.currentTarget);
    const name = String(values.get("name")).trim();
    const password = String(values.get("password"));
    if (editor.kind === "register") {
      const id = String(values.get("id")).trim();
      const role = values.get("role") === "ADMIN" ? "ADMIN" : "EMPLOYEE";
      onSave(() => adminAccountsApi.create({ id, name, password, role }), id + " 계정을 등록했습니다.");
    } else {
      const update = {
        ...(name !== editor.account.name && { name }),
        ...(password !== "" && { password }),
      };
      onSave(() => adminAccountsApi.update(editor.account.id, update), editor.account.username + " 계정을 수정했습니다.");
    }
  }

  return <section aria-labelledby="editor-title" className="rounded-2xl bg-[#F4EEE1] p-5 text-[#1C2620] sm:p-7">
    <h2 id="editor-title" ref={heading} tabIndex={-1} className="text-xl font-bold">{title}</h2>
    <form onSubmit={submit}>
      <fieldset disabled={busy} className="mt-4 space-y-4">
        {account && <p><strong>{account.username}</strong> · {roleName(account.role)}{editor.kind === "deactivate" && " · " + account.name}</p>}
        {editor.kind === "deactivate" ? <p>이 계정을 비활성화하면 로그인 중인 직원도 주문 보드에 접근할 수 없습니다.</p> : <>
          <div className="grid gap-4 sm:grid-cols-2">
            {editor.kind === "register" && <label>아이디
              <input className={field} name="id" autoComplete="off" maxLength={100} required />
            </label>}
            <label>이름
              <input className={field} name="name" autoComplete="off" maxLength={100} defaultValue={account?.name} required />
            </label>
            <label>{account ? "새 비밀번호" : "비밀번호"}
              <input className={field} name="password" type="password" autoComplete="new-password" required={!account}
                aria-describedby={account ? "password-hint" : undefined} />
            </label>
            {editor.kind === "register" && <label>계정 역할
              <select className={field} name="role" defaultValue="EMPLOYEE">
                <option value="EMPLOYEE">직원</option><option value="ADMIN">관리자</option>
              </select>
            </label>}
          </div>
          {account && <p id="password-hint" className="text-sm">비밀번호 변경 시에만 입력하세요.</p>}
        </>}
        {error && <p role="alert">{error}</p>}
        <div className="flex gap-2">
          <button className={editor.kind === "deactivate" ? "rounded-lg bg-[#8C3028] px-4 py-2 font-bold text-white" : primary} type="submit">
            {editor.kind === "register" ? "등록" : editor.kind === "edit" ? "변경 저장" : "비활성화 확인"}
          </button>
          <button className={outline} type="button" onClick={onCancel}>취소</button>
        </div>
      </fieldset>
    </form>
  </section>;
}

export default function AccountsPage() {
  const router = useRouter();
  const [query, setQuery] = useState<Query>({ role: "", cursors: [null] });
  const [page, setPage] = useState<AccountPage | null>(null);
  const [listError, setListError] = useState("");
  const [editor, setEditor] = useState<Editor | null>(null);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const writing = useRef(false);
  const trigger = useRef<HTMLButtonElement | null>(null);

  const handleAccessError = useCallback((cause: unknown) => {
    if (!(cause instanceof ApiError) || (cause.status !== 401 && cause.status !== 403)) return false;
    setEditor(null);
    setPage(null);
    setNotice("");
    void staffApi.me().then(account => router.replace(account.role === "EMPLOYEE" ? "/orders" : "/login"))
      .catch(() => router.replace("/login"));
    return true;
  }, [router]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    adminAccountsApi.list(query.role, query.cursors[query.cursors.length - 1], signal)
      .then(result => { if (!signal.aborted) setPage(result); })
      .catch(cause => {
        if (signal.aborted || handleAccessError(cause)) return;
        setListError(cause instanceof Error ? cause.message : "직원 목록을 불러올 수 없습니다.");
      });
    return () => controller.abort();
  }, [query, handleAccessError]);

  function changePage(next: Query) {
    setListError("");
    setPage(null);
    setEditor(null);
    setQuery(next);
  }

  function openEditor(next: Editor, button: HTMLButtonElement) {
    trigger.current = button;
    setFormError("");
    setNotice("");
    setEditor(next);
  }

  async function save(mutation: () => Promise<unknown>, message: string) {
    if (writing.current) return;
    writing.current = true;
    setBusy(true);
    setFormError("");
    try {
      await mutation();
      setNotice(message);
      changePage({ role: query.role, cursors: [null] });
    } catch (cause) {
      if (!handleAccessError(cause)) setFormError(cause instanceof Error ? cause.message : "계정 변경에 실패했습니다.");
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-5 py-8 sm:px-10">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold">직원 계정 관리</h1>
      <nav className="flex gap-5">
        <Link href="/menus" className="underline underline-offset-4">메뉴 관리</Link>
        <Link href="/orders" className="underline underline-offset-4">주방 보드</Link>
      </nav>
    </header>
    {notice && <p role="status">{notice}</p>}
    {editor && <AccountForm key={editor.kind + (editor.kind === "register" ? "" : editor.account.id)}
      editor={editor} error={formError} busy={busy} onSave={save} onCancel={() => { setEditor(null); trigger.current?.focus(); }} />}
    {listError ? <p role="alert">{listError} <button type="button" className="underline" onClick={() => changePage({ ...query })}>목록 다시 불러오기</button></p>
      : !page ? <p role="status">직원 목록을 불러오는 중입니다.</p> : <section aria-label="활성 계정" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <label>역할 필터
            <select className={field} value={query.role} disabled={busy} onChange={event => {
              const role = event.target.value as Query["role"];
              changePage({ role, cursors: [null] });
            }}>
              <option value="">전체</option><option value="EMPLOYEE">직원</option><option value="ADMIN">관리자</option>
            </select>
          </label>
          <button type="button" className={primary} disabled={busy} onClick={e => openEditor({ kind: "register" }, e.currentTarget)}>직원 등록</button>
        </div>
        {page.items.length === 0 ? <p>해당하는 활성 계정이 없습니다.</p> :
          <ul className="divide-y divide-[#CDD0C4] rounded-2xl bg-[#F4EEE1] text-[#1C2620]">
            {page.items.map(account => <li key={account.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
              <div>
                <p className="text-xl font-bold">{account.name}</p>
                <p>{account.username} · {roleName(account.role)} · 활성</p>
              </div>
              <div className="flex gap-2">
                <button type="button" className={outline} disabled={busy} aria-label={account.username + " 수정"}
                  onClick={e => openEditor({ kind: "edit", account }, e.currentTarget)}>수정</button>
                <button type="button" className={outline} disabled={busy} aria-label={account.username + " 비활성화"}
                  onClick={e => openEditor({ kind: "deactivate", account }, e.currentTarget)}>비활성화</button>
              </div>
            </li>)}
          </ul>}
        {(query.cursors.length > 1 || page.nextCursor !== null) && <nav aria-label="직원 목록 페이지" className="flex items-center gap-3">
          <button type="button" className={outline} disabled={busy || query.cursors.length === 1}
            onClick={() => changePage({ ...query, cursors: query.cursors.slice(0, -1) })}>이전 페이지</button>
          <span>{query.cursors.length}페이지</span>
          <button type="button" className={outline} disabled={busy || page.nextCursor === null}
            onClick={() => changePage({ ...query, cursors: [...query.cursors, page.nextCursor] })}>다음 페이지</button>
        </nav>}
      </section>}
  </main>;
}
