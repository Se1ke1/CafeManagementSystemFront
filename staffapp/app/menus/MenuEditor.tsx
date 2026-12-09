"use client";

import { useCallback, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { CategoryList, MenuDetail } from "@/dto/catalog";
import { adminMenuApi, ApiError } from "@/lib/api";
import { groupRow, itemRow, menuStatusLabels, menuWriteAction, menuWriteFromForm } from "@/lib/menu-editor";
import { CatalogImageField } from "./CatalogImageField";
import { categoryPaths } from "../../../shared/category-paths";

const input = "mt-1 block w-full rounded-lg border border-[#87958A] bg-white px-3 py-2 text-base font-normal";
const outline = "rounded-lg border border-[#87958A] px-3 py-2 text-sm font-semibold disabled:opacity-40";
const card = "space-y-5 rounded-2xl bg-[#F4EEE1] p-5 text-[#1C2620] sm:p-7";

function PriceInput({ label, name, amount, adjustment = false }: {
  label: string; name: string; amount: number; adjustment?: boolean;
}) {
  return <label className="block font-medium">{label}
    <input className={input} name={name} type="number" step="1" required defaultValue={amount}
      min={adjustment ? Number.MIN_SAFE_INTEGER : 0} max={Number.MAX_SAFE_INTEGER} />
  </label>;
}

export function MenuEditor({ menu, categories = [], categoryId, onSave, onEdit }: {
  menu: MenuDetail | null; categories?: CategoryList; categoryId?: string;
  onSave: (menu: MenuDetail) => void; onEdit?: () => void;
}) {
  const router = useRouter();
  const [groups, setGroups] = useState(() => (menu?.optionGroups ?? []).map(groupRow));
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [blockedImages, setBlockedImages] = useState(() => new Set<string>());
  const sending = useRef(false);
  const paths = categoryPaths(categories);

  const setImageBlocked = useCallback((name: string, blocked: boolean) => {
    setBlockedImages(previous => {
      if (previous.has(name) === blocked) return previous;
      const next = new Set(previous);
      if (blocked) next.add(name);
      else next.delete(name);
      return next;
    });
  }, []);

  function edited() { onEdit?.(); setError(""); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current || confirmDelete || blockedImages.size) return;
    const fields = new FormData(event.currentTarget);
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      const body = menuWriteFromForm(menu, groups, fields);
      if (!menu) {
        const created = await adminMenuApi.create(body);
        onSave(created);
        return;
      }
      const action = menuWriteAction(menu, body);
      if (action === "unchanged") {
        onSave(menu);
        return;
      }
      const saved = action === "status" ? await adminMenuApi.status(menu.id, { status: body.status })
        : await adminMenuApi.update(menu.id, body);
      onSave(saved);
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "변경사항을 저장할 수 없어요.");
      sending.current = false;
      setBusy(false);
    }
  }

  async function remove() {
    if (!menu || !confirmDelete || sending.current) return;
    sending.current = true;
    setBusy(true);
    setError("");
    try {
      await adminMenuApi.remove(menu.id);
      router.replace("/menus?categoryId=" + encodeURIComponent(menu.categoryId));
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 401) router.replace("/login");
      else setError(cause instanceof Error ? cause.message : "메뉴를 삭제할 수 없어요.");
      setBusy(false); sending.current = false;
    }
  }

  return <><form onSubmit={submit} onChange={edited}>
    <fieldset className="space-y-6" disabled={busy || confirmDelete}>
      {!menu && <section className={card}>
        <h2 className="text-xl font-bold">메뉴 정보</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="font-medium">메뉴명<input className={input} name="name" required maxLength={100} /></label>
          <label className="font-medium">카테고리
            <select className={input} name="categoryId" required defaultValue={categoryId || ""} aria-label="카테고리">
              <option value="" disabled>카테고리 선택</option>
              {categories.map(c => <option key={c.id} value={c.id}>{paths.get(c.id)}</option>)}
            </select>
          </label>
        </div>
        <label className="block font-medium">설명<textarea className={input} name="description" maxLength={255} rows={2} /></label>
        <label><input type="checkbox" name="isPopular" /> 인기 메뉴</label>
      </section>}
      <section className={card}>
        <CatalogImageField name="imageUrl" label="메뉴 이미지" initialUrl={menu?.imageUrl ?? null} onBlocked={setImageBlocked} onEdit={edited} />
        <h2 className="text-xl font-bold">가격 및 판매 상태</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <PriceInput name="basePrice" label="메뉴 정가 (원)" amount={menu?.basePrice ?? 0} />
          <PriceInput name="sellPrice" label="메뉴 판매가 (원)" amount={menu?.sellPrice ?? 0} />
          <label className="block font-medium">판매 상태
            <select className={input} name="status" aria-label="판매 상태" defaultValue={menu?.status ?? "ON_SALE"}>
              {Object.entries(menuStatusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
        </div>
      </section>
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">옵션 그룹</h2>
        <button type="button" className={outline} onClick={() => { setGroups([...groups, groupRow()]); edited(); }}>옵션 그룹 추가</button>
      </div>
      {groups.map(({ key, group, items }) => <fieldset key={key} className={card}>
        <legend className="sr-only">{group.name || "새 옵션 그룹"}</legend>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="grow font-bold">그룹명
            <input className={input} name={key + ".name"} required maxLength={100} defaultValue={group.name} />
          </label>
          <button type="button" className={outline} onClick={() => { setGroups(groups.filter(row => row.key !== key)); edited(); }}>그룹 삭제</button>
        </div>
        <div className="flex flex-wrap gap-5">
          <label><input type="checkbox" name={key + ".required"} defaultChecked={group.required} /> 필수 선택</label>
          <label><input type="checkbox" name={key + ".multiple"} defaultChecked={group.multiple} /> 복수 선택</label>
        </div>
        <CatalogImageField name={key + ".imageUrl"} label="옵션 그룹 이미지" initialUrl={group.imageUrl} onBlocked={setImageBlocked} onEdit={edited} />
        {items.map(({ key: itemKey, item }) => <fieldset key={itemKey} className="grid items-end gap-3 border-t border-[#C2C9BE] pt-4 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <legend className="sr-only">{item.name || "새 선택지"}</legend>
          <label className="font-medium">선택지명
            <input className={input} name={itemKey + ".name"} required maxLength={100} defaultValue={item.name} />
          </label>
          <PriceInput name={itemKey + ".basePrice"} label="정가 증감 (원)" amount={item.basePrice} adjustment />
          <PriceInput name={itemKey + ".sellPrice"} label="판매가 증감 (원)" amount={item.sellPrice} adjustment />
          <button type="button" className={outline} disabled={items.length === 1} onClick={() => {
            setGroups(groups.map(row => row.key === key ? { ...row, items: row.items.filter(item => item.key !== itemKey) } : row)); edited();
          }}>선택지 삭제</button>
          <CatalogImageField name={itemKey + ".imageUrl"} label="선택지 이미지" initialUrl={item.imageUrl} onBlocked={setImageBlocked} onEdit={edited} />
        </fieldset>)}
        <button type="button" className={outline} onClick={() => {
          setGroups(groups.map(row => row.key === key ? { ...row, items: [...row.items, itemRow()] } : row)); edited();
        }}>선택지 추가</button>
      </fieldset>)}
      {error && !confirmDelete && <p role="alert" className="rounded-xl bg-[#F3D4C4] p-4 text-[#58281D]">{error}</p>}
      <button type="submit" disabled={blockedImages.size > 0} className="w-full rounded-xl bg-[#E9A23B] p-4 text-lg font-bold text-[#1C1510] disabled:opacity-50">
        {busy ? "저장 중…" : menu ? "변경 저장" : "등록"}
      </button>
    </fieldset>
  </form>
  {menu && <section className="border-t border-[#526259] pt-5">
    {confirmDelete ? <div className="space-y-3">
      <p><strong>{menu.name}</strong> 메뉴를 삭제할까요? 기존 주문의 영수증은 보존됩니다.</p>
      {error && <p role="alert">{error}</p>}
      <div className="flex gap-3"><button type="button" disabled={busy} onClick={remove} className="rounded-lg bg-[#F3D4C4] px-4 py-2 font-bold text-[#58281D]">삭제 확정</button>
        <button type="button" disabled={busy} className={outline} onClick={() => { setConfirmDelete(false); setError(""); }}>취소</button></div>
    </div> : <button type="button" disabled={busy} className={outline} onClick={() => { edited(); setConfirmDelete(true); }}>메뉴 삭제</button>}
  </section>}</>;
}
