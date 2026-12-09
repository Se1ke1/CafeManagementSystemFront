export const MAX_LINE_QUANTITY = 99;

export interface CartLine {
  key: string;
  menuId: string;
  name: string;
  optionIds: string[];
  optionText: string;
  qty: number;
}

function cartLineKey(menuId: string, optionIds: string[]) {
  return [menuId, ...optionIds.toSorted()].join("|");
}

export function remainingQuantity(lines: CartLine[], menuId: string, optionIds: string[]) {
  const key = cartLineKey(menuId, optionIds);
  const existing = lines.find(line => line.key === key);
  return MAX_LINE_QUANTITY - (existing?.qty ?? 0);
}

export function addCartLine(lines: CartLine[], item: Omit<CartLine, "key">): CartLine[] {
  if (!Number.isSafeInteger(item.qty) || item.qty < 1) return lines;
  const key = cartLineKey(item.menuId, item.optionIds);
  const existing = lines.find(line => line.key === key);
  const qty = Math.min(MAX_LINE_QUANTITY, (existing?.qty ?? 0) + item.qty);
  if (!existing) return [...lines, { ...item, key, qty }];
  if (qty === existing.qty) return lines;
  return lines.map(line => line.key === key ? { ...line, qty } : line);
}
