import type { PriceQuote } from "@/dto/kiosk";
import { useKiosk } from "@/lib/store";
import { useT } from "@/lib/useT";

export function Price({ base, sell, adjustment = false }: { base: number; sell: number; adjustment?: boolean }) {
  const t = useT();
  const { lang } = useKiosk();
  const format = (amount: number) => (adjustment && amount > 0 ? "+" : "") + t.formatWon(amount);
  return <span className="inline-flex flex-wrap items-baseline gap-x-2 tabular-nums">
    {base !== sell && <del className="text-[0.85em] font-normal text-latte">
      <span className="sr-only">{lang === "ko" ? "정가 " : "List price "}</span>{format(base)}
    </del>}
    <span><span className="sr-only">{lang === "ko" ? "판매가 " : "Sale price "}</span>{format(sell)}</span>
  </span>;
}

export function OrderPrices({ prices }: { prices: Pick<PriceQuote, "items" | "totalBaseAmount" | "totalSellAmount"> }) {
  const t = useT();
  const { lang } = useKiosk();
  const ko = lang === "ko";
  return <>
    <ul className="flex flex-col gap-4 divide-y divide-sand border-y border-sand pb-4">
      {prices.items.map((item, index) => <li key={index} className="space-y-1 pt-4">
        <div className="flex justify-between gap-4 font-semibold">
          <span>{item.menuName} × {item.quantity}</span><Price base={item.lineBaseAmount} sell={item.lineSellAmount} />
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-sm text-latte">
          <span>{ko ? "상품 단가" : "Menu price"}</span><Price base={item.basePrice} sell={item.sellPrice} />
        </div>
        {item.selectedOptions.map(choice => <div className="flex flex-wrap justify-between gap-2 text-sm text-latte" key={choice.optionItemId}>
          <span>{choice.groupName} · {choice.optionItemName}</span><Price base={choice.basePrice} sell={choice.sellPrice} adjustment />
        </div>)}
        {item.selectedOptions.length > 0 && <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span>{ko ? "옵션 포함 개당" : "Each with options"}</span><Price base={item.unitBaseAmount} sell={item.unitSellAmount} />
        </div>}
      </li>)}
    </ul>
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <span>{t.total}</span>
      <strong className="text-2xl"><Price base={prices.totalBaseAmount} sell={prices.totalSellAmount} /></strong>
    </div>
  </>;
}
