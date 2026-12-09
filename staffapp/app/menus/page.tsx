"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import type { CategoryList, MenuList } from "@/dto/catalog";
import { adminMenuApi, ApiError, staffApi } from "@/lib/api";
import { menuStatusLabels } from "@/lib/menu-editor";
import { categoryPaths } from "../../../shared/category-paths";

const outline = "rounded-lg border border-[#87958A] px-3 py-2 font-semibold disabled:opacity-35";
const categoryQuery = (id: string) => id ? "?categoryId=" + encodeURIComponent(id) : "";

export default function AdminMenusPage() {
  return <Suspense><CategoryRoute /></Suspense>;
}

function CategoryRoute() {
  const categoryId = useSearchParams().get("categoryId") ?? "";
  return <Menus key={categoryId} categoryId={categoryId} />;
}

function Menus({ categoryId }: { categoryId: string }) {
  const router = useRouter();
  const [catalog, setCatalog] = useState<{ categories: CategoryList; menus: MenuList } | null>(null);
  const [draft, setDraft] = useState<MenuList | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [reload, setReload] = useState(0);
  const [saving, setSaving] = useState(false);
  const sending = useRef(false);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([adminMenuApi.list(signal), adminMenuApi.categories(signal)]).then(([menus, categories]) => {
      if (signal.aborted) return;
      setCatalog({ menus, categories }); setDraft(null); setError("");
    }).catch(cause => {
      if (signal.aborted) return;
      if (cause instanceof ApiError && [401, 403].includes(cause.status)) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "메뉴 목록을 불러올 수 없어요.");
    });
    return () => controller.abort();
  }, [reload, router]);

  const selected = catalog?.categories.find(category => category.id === categoryId);
  const paths = categoryPaths(catalog?.categories ?? []);
  const saved = selected ? catalog?.menus.filter(menu => menu.categoryId === selected.id) : catalog?.menus;
  const rows = draft ?? saved ?? [];
  const dirty = draft?.some((menu, index) => menu.id !== saved?.[index]?.id);

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    const next = [...rows];
    [next[index], next[target]] = [next[target], next[index]];
    setDraft(next); setNotice(""); setError("");
  }
  async function saveOrder() {
    if (!selected || !draft || !dirty || sending.current) return;
    sending.current = true; setSaving(true); setError("");
    try {
      const ordered = await adminMenuApi.reorder({ categoryId: selected.id, menuIds: draft.map(menu => menu.id) });
      setCatalog(current => current && ({ ...current, menus: [...current.menus.filter(menu => menu.categoryId !== selected.id), ...ordered] }));
      setDraft(null); setNotice("진열 순서를 저장했습니다.");
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) router.replace("/login");
      else if (cause instanceof ApiError && cause.status === 409) {
        setNotice("카테고리의 메뉴가 바뀌었습니다. 새 목록에서 순서를 다시 선택해 주세요.");
        setCatalog(null); setDraft(null); setReload(n => n + 1);
      } else setError(cause instanceof Error ? cause.message : "진열 순서를 저장할 수 없어요.");
    } finally { sending.current = false; setSaving(false); }
  }
  async function logout() {
    try { await staffApi.logout(); router.replace("/login"); }
    catch (cause) { setError(cause instanceof Error ? cause.message : "로그아웃할 수 없어요."); }
  }

  return <main className="mx-auto min-h-screen max-w-5xl space-y-7 px-5 py-8 sm:px-10">
    <header className="flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl font-bold">메뉴 관리</h1>
      <nav className="flex flex-wrap items-center gap-5"><Link href="/categories" className="underline underline-offset-4">카테고리 관리</Link>
        <Link href="/accounts" className="underline underline-offset-4">직원 계정 관리</Link>
        <Link href="/orders" className="underline underline-offset-4">주방 보드</Link>
        <button type="button" onClick={logout} className="rounded-xl border border-[#526259] px-4 py-2">로그아웃</button></nav>
    </header>
    {error && <p role="alert">{error} <button className="underline" onClick={() => setReload(n => n + 1)}>목록 다시 불러오기</button></p>}
    {notice && <p role="status">{notice}</p>}
    {!error && !catalog && <p role="status">메뉴를 불러오고 있어요.</p>}
    {catalog && <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="font-medium">카테고리
          <select aria-label="카테고리" className="ml-3 rounded-lg border border-[#87958A] bg-white px-3 py-2 text-[#1C2620]"
            value={selected?.id ?? ""} disabled={saving} onChange={e => router.replace("/menus" + categoryQuery(e.target.value), { scroll: false })}>
            <option value="">전체</option>{catalog.categories.map(c => <option key={c.id} value={c.id}>{paths.get(c.id)}</option>)}
          </select>
        </label>
        <div className="flex gap-3">
          {selected && <button type="button" disabled={!dirty || saving} onClick={saveOrder} className={outline}>진열 순서 저장</button>}
          {catalog.categories.length > 0 && <Link className="rounded-lg bg-[#E9A23B] px-4 py-2 font-bold text-[#1C1510]" href={"/menus/new" + categoryQuery(selected?.id ?? "")}>메뉴 등록</Link>}
        </div>
      </div>
      {!selected && rows.length > 0 && <p>진열 순서를 바꾸려면 카테고리를 선택하세요.</p>}
      {catalog.categories.length === 0 ? <p>첫 메뉴를 등록하려면 <Link href="/categories" className="underline">카테고리를 먼저 등록하세요.</Link></p> :
        rows.length === 0 ? <p>등록된 메뉴가 없습니다.</p> :
        <ol className="divide-y divide-[#CDD0C4] overflow-hidden rounded-2xl bg-[#F4EEE1] text-[#1C2620]">
          {rows.map((menu, index) => <li key={menu.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-7">
            <div><Link href={"/menus/" + menu.id} className="text-xl font-bold underline decoration-[#87958A] underline-offset-4">{menu.name}</Link>
              <p className="mt-1 text-sm text-[#4A5A52]">정가 {menu.basePrice.toLocaleString("ko-KR")}원 · 판매가 {menu.sellPrice.toLocaleString("ko-KR")}원</p></div>
            <div className="flex items-center gap-3"><span className="font-semibold">{menuStatusLabels[menu.status]}</span>
              {selected && <>
                <button type="button" aria-label={menu.name + " 위로"} className={outline} disabled={saving || index === 0} onClick={() => move(index, -1)}>↑</button>
                <button type="button" aria-label={menu.name + " 아래로"} className={outline} disabled={saving || index === rows.length - 1} onClick={() => move(index, 1)}>↓</button>
              </>}
            </div>
          </li>)}
        </ol>}
    </>}
  </main>;
}
