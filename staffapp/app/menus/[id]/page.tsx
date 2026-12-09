"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { MenuDetail } from "@/dto/catalog";
import { adminMenuApi, ApiError } from "@/lib/api";
import { MenuEditor } from "../MenuEditor";

export default function AdminMenuPage() {
  const { id } = useParams<{ id: string }>();
  return <MenuPage key={id} id={id} />;
}

function MenuPage({ id }: { id: string }) {
  const router = useRouter();
  const [menu, setMenu] = useState<MenuDetail | null>(null);
  const [revision, setRevision] = useState(0);
  const [saved, setSaved] = useState(false);
  const [reload, setReload] = useState(0);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    adminMenuApi.detail(id, controller.signal).then(detail => {
      if (!controller.signal.aborted) { setMenu(detail); setError(""); }
    }).catch(cause => {
      if (controller.signal.aborted) return;
      if (cause instanceof ApiError && [401, 403].includes(cause.status)) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "메뉴를 불러올 수 없어요.");
    });
    return () => controller.abort();
  }, [id, reload, router]);

  return <main className="mx-auto min-h-screen max-w-4xl space-y-6 px-5 py-8 sm:px-10">
    <Link className="underline underline-offset-4" href={menu ? "/menus?categoryId=" + encodeURIComponent(menu.categoryId) : "/menus"}>← 메뉴 관리</Link>
    <h1 className="text-3xl font-bold">{menu?.name ?? "메뉴 편집"}</h1>
    {error && <p role="alert">{error} <button className="underline" onClick={() => setReload(n => n + 1)}>다시 시도</button></p>}
    {!error && !menu && <p role="status">메뉴를 불러오고 있어요.</p>}
    {saved && <p role="status" className="text-[#ABD99E]">변경사항을 저장했습니다.</p>}
    {menu && <MenuEditor key={revision} menu={menu} onEdit={() => setSaved(false)}
      onSave={next => { setMenu(next); setSaved(true); setRevision(n => n + 1); }} />}
  </main>;
}
