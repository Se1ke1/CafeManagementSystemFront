import type { components } from "../userapp/dto/generated";

type Schema = components["schemas"];
type Detail = Schema["MenuDetail"];
type Selection = Schema["CartItemInput"];

/** Reprice a local cart preview from the public catalog. The checkout still uses a Spring quote. */
export function catalogCartLine(menu: Detail | null, selection: Selection, previousName: string): Schema["CartLine"] {
  const lastSelectionLabel = menu?.name ?? previousName;
  if (!menu || menu.status !== "ON_SALE") {
    return { selection, availability: menu?.status === "SOLD_OUT" ? "SOLD_OUT" : "UNAVAILABLE", pricing: null, lastSelectionLabel };
  }
  const selectedOptions: Schema["OptionPriceSnapshot"][] = [];
  for (const group of menu.optionGroups) {
    const items = group.items.filter(item => selection.optionItemIds.includes(item.id));
    if ((group.required && !items.length) || (!group.multiple && items.length > 1)) {
      return { selection, availability: "OPTIONS_CHANGED", pricing: null, lastSelectionLabel };
    }
    for (const item of items) selectedOptions.push({
      groupId: group.id, groupName: group.name, optionItemId: item.id, optionItemName: item.name,
      basePrice: item.basePrice, sellPrice: item.sellPrice,
    });
  }
  if (selectedOptions.length !== selection.optionItemIds.length) {
    return { selection, availability: "OPTIONS_CHANGED", pricing: null, lastSelectionLabel };
  }
  const unitBaseAmount = selectedOptions.reduce((sum, item) => sum + item.basePrice, menu.basePrice);
  const unitSellAmount = selectedOptions.reduce((sum, item) => sum + item.sellPrice, menu.sellPrice);
  const { quantity } = selection;
  const lineBaseAmount = unitBaseAmount * quantity;
  const lineSellAmount = unitSellAmount * quantity;
  if (unitBaseAmount < 0 || unitSellAmount < 0 || !Number.isSafeInteger(lineBaseAmount) || !Number.isSafeInteger(lineSellAmount)) {
    return { selection, availability: "OPTIONS_CHANGED", pricing: null, lastSelectionLabel };
  }
  return { selection, availability: "AVAILABLE", pricing: {
    menuId: menu.id, menuName: menu.name, quantity, basePrice: menu.basePrice, sellPrice: menu.sellPrice,
    selectedOptions, unitBaseAmount, unitSellAmount, lineBaseAmount, lineSellAmount,
  } };
}

export async function cartMenuDetails(ids: string[], read: (id: string) => Promise<Detail>) {
  const menus = await Promise.all([...new Set(ids)].map(async id => {
    try { return [id, await read(id)] as const; }
    catch (cause) {
      if (cause instanceof Error && "status" in cause && cause.status === 404) return [id, null] as const;
      throw cause;
    }
  }));
  return new Map(menus);
}
