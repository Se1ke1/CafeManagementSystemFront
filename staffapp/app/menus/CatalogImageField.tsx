"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, type ChangeEvent } from "react";
import { adminMenuApi } from "@/lib/api";

const formats = ["image/jpeg", "image/png", "image/webp"];

export function CatalogImageField({ label, name, initialUrl, onBlocked, onEdit }: {
  label: string; name: string; initialUrl: string | null;
  onBlocked: (name: string, blocked: boolean) => void; onEdit: () => void;
}) {
  const id = useId();
  const active = useRef<AbortController | null>(null);
  const [url, setUrl] = useState(initialUrl);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    active.current?.abort();
    onBlocked(name, false);
  }, [name, onBlocked]);

  function cancelSelection() {
    active.current?.abort();
    active.current = null;
    setUploading(false);
    setError("");
    onBlocked(name, false);
  }

  async function select(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    event.currentTarget.value = "";
    active.current?.abort();
    onBlocked(name, true);
    if (file.size === 0 || file.size > 5 * 1024 * 1024 || (file.type && !formats.includes(file.type))) {
      setUploading(false);
      setError("5 MiB 이하의 JPEG, PNG 또는 WebP 이미지를 선택해 주세요.");
      return;
    }
    const controller = new AbortController();
    active.current = controller;
    setError("");
    setUploading(true);
    try {
      const result = await adminMenuApi.uploadImage(file, controller.signal);
      if (controller.signal.aborted) return;
      setUrl(result.imageUrl);
      onBlocked(name, false);
    } catch (cause) {
      if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "이미지를 업로드할 수 없어요.");
    } finally {
      if (!controller.signal.aborted) {
        active.current = null;
        setUploading(false);
      }
    }
  }

  return <div className="space-y-2 sm:col-span-full">
    <input type="hidden" name={name} value={url ?? ""} />
    <label htmlFor={id} className="block font-medium">{label}</label>
    {url && <Image unoptimized width={72} height={72} src={url} alt={label + " 미리보기"} className="h-18 w-18 rounded-lg object-cover" />}
    <input id={id} type="file" accept={formats.join(",")} onChange={select} className="block max-w-full text-sm file:mr-2 file:rounded-md file:border file:border-[#87958A] file:px-2 file:py-1" />
    {uploading && <span role="status" className="text-sm">업로드 중…</span>}
    {error && <p role="alert" className="text-sm text-[#832D17]">{error}</p>}
    {(uploading || error) ? <button type="button" onClick={cancelSelection} className="text-sm underline">파일 선택 취소</button>
      : url && <button type="button" onClick={() => { setUrl(null); onEdit(); }} className="text-sm underline">{label} 제거</button>}
  </div>;
}
