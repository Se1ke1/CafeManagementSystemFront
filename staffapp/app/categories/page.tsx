"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Category, CategoryList } from "@/dto/catalog";
import { adminMenuApi, ApiError, staffApi } from "@/lib/api";
import { parentChoices } from "@/lib/category-editor";
import { categoryPaths } from "../../../shared/category-paths";

type Action = { type: "create" } | { type: "edit" | "delete"; id: string };
const primary = "rounded-lg bg-[#E9A23B] px-4 py-2 font-bold text-[#1C1510] disabled:opacity-50";
const outline = "rounded-lg border border-[#87958A] px-3 py-2 font-semibold disabled:opacity-50";
const field = "mt-1 block w-full rounded-lg border border-[#87958A] bg-white px-3 py-2 text-[#1C2620]";

export default function AdminCategoriesPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryList | null>(null);
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const sending = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([staffApi.me(signal), adminMenuApi.categories(signal)]).then(([account, list]) => {
      if (signal.aborted) return;
      if (account.role !== "ADMIN") {
        router.replace(account.role === "EMPLOYEE" ? "/orders" : "/login");
        return;
      }
      setCategories(list);
      setError("");
      setAction(previous => previous && previous.type !== "create" && !list.some(c => c.id === previous.id) ? null : previous);
    }).catch(cause => {
      if (signal.aborted) return;
      if (cause instanceof ApiError && cause.status === 401) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "카테고리를 불러올 수 없습니다.");
    });
    return () => controller.abort();
  }, [router, reload]);

  const paths = categoryPaths(categories ?? []);
  const sorted = [...(categories ?? [])].sort((a, b) => paths.get(a.id)!.localeCompare(paths.get(b.id)!, "ko"));
  const selected = action && action.type !== "create" ? categories?.find(c => c.id === action.id) : undefined;

  function choose(next: Action | null) {
    setAction(next);
    setNotice("");
    setError("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action || sending.current) return;
    const fields = new FormData(event.currentTarget);
    sending.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action.type === "delete") {
        await adminMenuApi.removeCategory(action.id);
        setCategories(previous => previous?.filter(c => c.id !== action.id) ?? []);
        setNotice("카테고리를 삭제했습니다.");
      } else {
        const categoryName = String(fields.get("categoryName") ?? "").trim();
        if (!categoryName) throw new Error("카테고리명을 입력하세요.");
        const body = { categoryName, parentId: String(fields.get("parentId") ?? "") || null };
        const saved: Category = action.type === "create"
          ? await adminMenuApi.createCategory(body)
          : await adminMenuApi.updateCategory(action.id, body);
        setCategories(previous => [...(previous ?? []).filter(c => c.id !== saved.id), saved]);
        setNotice(action.type === "create" ? "카테고리를 등록했습니다." : "변경사항을 저장했습니다.");
      }
      setAction(null);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "카테고리를 변경할 수 없습니다.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return <main className="mx-auto min-h-screen max-w-5xl space-y-6 px-5 py-8 sm:px-10">
    <Link href="/menus" className="underline underline-offset-4">← 메뉴 관리</Link>
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold">카테고리 관리</h1>
      {categories && !action && <button type="button" className={primary} onClick={() => choose({ type: "create" })}>카테고리 등록</button>}
    </header>
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error} <button type="button" className="underline" disabled={busy}
      onClick={() => { setError(""); setCategories(null); setReload(n => n + 1); }}>목록 다시 불러오기</button></p>}
    {!categories && !error && <p role="status">카테고리를 불러오고 있어요.</p>}
    {categories && action && <form key={selected?.id + action.type} onSubmit={submit} className="rounded-2xl bg-[#F4EEE1] p-5 text-[#1C2620] sm:p-7">
      <fieldset disabled={busy} className="space-y-5">
        <legend className="text-xl font-bold">{action.type === "delete" ? "카테고리 삭제" : action.type === "edit" ? "카테고리 수정" : "새 카테고리"}</legend>
        {action.type === "delete" ? <p>‘{paths.get(action.id)}’ 카테고리를 삭제할까요? 하위 카테고리나 메뉴가 있으면 삭제할 수 없습니다.</p> :
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="font-medium">카테고리명
              <input className={field} name="categoryName" required maxLength={100} defaultValue={selected?.categoryName ?? ""} autoFocus />
            </label>
            <label className="font-medium">상위 카테고리
              <select className={field} name="parentId" defaultValue={selected?.parentId ?? ""}>
                <option value="">최상위</option>
                {parentChoices(sorted, selected?.id).map(c => <option key={c.id} value={c.id}>{paths.get(c.id)}</option>)}
              </select>
            </label>
          </div>}
        <div className="flex gap-3">
          <button type="submit" className={primary}>{action.type === "delete" ? "삭제 확인" : action.type === "edit" ? "변경 저장" : "등록"}</button>
          <button type="button" className={outline} onClick={() => choose(null)}>취소</button>
        </div>
      </fieldset>
    </form>}
    {categories?.length === 0 && <p>등록된 카테고리가 없습니다.</p>}
    {sorted.length > 0 && <ul className="divide-y divide-[#CDD0C4] overflow-hidden rounded-2xl bg-[#F4EEE1] text-[#1C2620]">
      {sorted.map(category => {
        const path = paths.get(category.id)!;
        return <li key={category.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-7">
          <span className="min-w-0 break-words text-lg font-semibold">{path}</span>
          <div className="flex flex-wrap items-center gap-3">
            <Link href={"/menus/new?categoryId=" + encodeURIComponent(category.id)} aria-label={path + "에 메뉴 등록"} className="underline underline-offset-4">메뉴 등록</Link>
            <button type="button" className={outline} disabled={busy} aria-label={path + " 수정"} onClick={() => choose({ type: "edit", id: category.id })}>수정</button>
            <button type="button" className={outline} disabled={busy} aria-label={path + " 삭제"} onClick={() => choose({ type: "delete", id: category.id })}>삭제</button>
          </div>
        </li>;
      })}
    </ul>}
  </main>;
}
