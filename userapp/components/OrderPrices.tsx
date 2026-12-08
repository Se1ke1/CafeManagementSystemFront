import type { PricedLine } from "@/dto/cart";
import type { Lang } from "@/lib/types";
import { selectionKey } from "@/lib/cart";
import { t } from "@/lib/i18n";
import { CatalogPrice } from "./CatalogPrice";

export function OrderPrices({ lang, prices }: {
  lang: Lang;
  prices: { items: PricedLine[]; totalBaseAmount: number; totalSellAmount: number };
}) {
  return <>
    <ul className="space-y-4">
      {prices.items.map(item => (
        <li key={selectionKey({ menuId: item.menuId, optionItemIds: item.selectedOptions.map(o => o.optionItemId) })}
          className="flex flex-wrap items-start justify-between gap-4 rounded-3xl bg-paper p-6">
          <div>
            <p className="text-2xl font-bold">{item.menuName} × {item.quantity}</p>
            {item.selectedOptions.map(option => (
              <p key={option.optionItemId} className="mt-1 text-latte">
                {option.groupName} · {option.optionItemName}{" "}
                <CatalogPrice lang={lang} basePrice={option.basePrice} sellPrice={option.sellPrice} adjustment />
              </p>
            ))}
            <p className="mt-2 text-latte">{lang === "ko" ? "개당" : "Each"}{" "}
              <CatalogPrice lang={lang} basePrice={item.unitBaseAmount} sellPrice={item.unitSellAmount} />
            </p>
          </div>
          <span className="text-2xl font-bold">
            <CatalogPrice lang={lang} basePrice={item.lineBaseAmount} sellPrice={item.lineSellAmount} />
          </span>
        </li>
      ))}
    </ul>
    <div className="flex items-baseline justify-between gap-3 border-t border-line pt-5">
      <span className="text-xl">{t(lang, "total")}</span>
      <strong className="font-serif text-4xl">
        <CatalogPrice lang={lang} basePrice={prices.totalBaseAmount} sellPrice={prices.totalSellAmount} />
      </strong>
    </div>
  </>;
}
