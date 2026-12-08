import type { CartItemInput, CartLine, CartView } from "@/dto/cart";

export const MAX_LINE_QUANTITY = 99;
export const emptyCart: CartView = { version: 0, items: [], totalBaseAmount: 0, totalSellAmount: 0 };
export type AvailableLine = Extract<CartLine, { availability: "AVAILABLE" }>;

export function selectionKey({ menuId, optionItemIds }: Pick<CartItemInput, "menuId" | "optionItemIds">) {
  return `${menuId}:${[...optionItemIds].sort().join(",")}`;
}

export function withQuantity(line: CartLine, quantity: number): CartLine {
  const selection = { ...line.selection, quantity };
  if (line.availability !== "AVAILABLE") return { ...line, selection };
  const { pricing } = line;
  return {
    ...line, selection,
    pricing: {
      ...pricing, quantity,
      lineBaseAmount: pricing.unitBaseAmount * quantity,
      lineSellAmount: pricing.unitSellAmount * quantity,
    },
  };
}

// Editing a line replaces its old selection; matching options share a quantity limit.
export function putLine(items: CartLine[], line: AvailableLine, previousKey?: string): CartLine[] {
  const key = selectionKey(line.selection);
  const existing = items.find(item => selectionKey(item.selection) === key);
  if (existing && key !== previousKey) {
    const merged = withQuantity(line, existing.selection.quantity + line.selection.quantity);
    return items.filter(item => selectionKey(item.selection) !== previousKey)
      .map(item => item === existing ? merged : item);
  }
  if (previousKey) {
    return items.map(item => selectionKey(item.selection) === previousKey ? line : item);
  }
  return [...items, line];
}

export function priceCart(items: CartLine[], version: number): CartView {
  let base = 0;
  let sell = 0;
  for (const item of items) {
    if (item.availability !== "AVAILABLE") {
      return { items, version, totalBaseAmount: null, totalSellAmount: null };
    }
    base += item.pricing.lineBaseAmount;
    sell += item.pricing.lineSellAmount;
  }
  return { items, version, totalBaseAmount: base, totalSellAmount: sell };
}
