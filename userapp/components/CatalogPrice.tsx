import { formatPrice, t } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

type Props = { lang: Lang; basePrice: number; sellPrice: number; adjustment?: boolean };

export function CatalogPrice({ lang, basePrice, sellPrice, adjustment = false }: Props) {
  function price(amount: number) {
    return `${adjustment && amount > 0 ? "+" : ""}${formatPrice(lang, amount)}`;
  }
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      {basePrice !== sellPrice && (
        <del className="text-[0.72em] font-normal">
          <span className="sr-only">{t(lang, "basePrice")} </span>{price(basePrice)}
        </del>
      )}
      <span><span className="sr-only">{t(lang, "sellPrice")} </span>{price(sellPrice)}</span>
    </span>
  );
}
