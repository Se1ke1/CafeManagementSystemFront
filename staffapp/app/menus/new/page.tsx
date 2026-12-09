"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { CategoryList } from "@/dto/catalog";
import { adminMenuApi, ApiError, staffApi } from "@/lib/api";
import { MenuEditor } from "../MenuEditor";

export default function NewMenuPage() {
  return <Suspense><NewMenu /></Suspense>;
}

function NewMenu() {
  const router = useRouter();
  const categoryId = useSearchParams().get("categoryId") ?? "";
  const [categories, setCategories] = useState<CategoryList | null>(null);
  const [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    Promise.all([staffApi.me(signal), adminMenuApi.categories(signal)]).then(([account, list]) => {
      if (signal.aborted) return;
      if (account.role !== "ADMIN") {
        router.replace(account.role === "EMPLOYEE" ? "/orders" : "/login");
        return;
      }
      setError("");
      setCategories(list);
    }).catch(cause => {
      if (signal.aborted) return;
      if (cause instanceof ApiError && cause.status === 401) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "카테고리를 불러올 수 없어요.");
    });
    return () => controller.abort();
  }, [router, reload]);

  return <main className="mx-auto min-h-screen max-w-4xl space-y-6 px-5 py-8 sm:px-10">
    <Link href={categoryId ? "/menus?categoryId=" + encodeURIComponent(categoryId) : "/menus"} className="underline underline-offset-4">← 메뉴 관리</Link>
    <h1 className="text-3xl font-bold">메뉴 등록</h1>
    {error && <p role="alert">{error} <button className="underline" onClick={() => setReload(n => n + 1)}>다시 시도</button></p>}
    {!error && !categories && <p role="status">등록 정보를 불러오고 있어요.</p>}
    {categories?.length === 0 && <p>첫 메뉴를 등록하려면 <Link href="/categories" className="underline">카테고리를 먼저 등록하세요.</Link></p>}
    {!!categories?.length && <MenuEditor menu={null} categories={categories}
      categoryId={categories.some(c => c.id === categoryId) ? categoryId : ""}
      onSave={menu => router.replace("/menus/" + encodeURIComponent(menu.id))} />}
  </main>;
}
