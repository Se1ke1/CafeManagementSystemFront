import Image from "next/image";
import { useState } from "react";

export function CatalogImage({ url, className }: { url: string | null; className: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || failedUrl === url) return null;

  return (
    <Image
      src={url}
      alt=""
      unoptimized
      width={240}
      height={160}
      onError={() => setFailedUrl(url)}
      className={className}
    />
  );
}
