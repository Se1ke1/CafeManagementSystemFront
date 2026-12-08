import assert from "node:assert/strict";
import test from "node:test";
import { priceCart, putLine, selectionKey, withQuantity } from "../lib/cart.ts";

function line(optionItemIds, quantity, unitBaseAmount, unitSellAmount) {
  const selection = { menuId: "latte", optionItemIds, quantity };
  return {
    selection, availability: "AVAILABLE",
    pricing: {
      menuId: "latte", menuName: "Latte", quantity, basePrice: 3500, sellPrice: 3000,
      selectedOptions: optionItemIds.map(id => ({
        groupId: id, groupName: id, optionItemId: id, optionItemName: id, basePrice: 0, sellPrice: 0,
      })),
      unitBaseAmount, unitSellAmount,
      lineBaseAmount: quantity * unitBaseAmount, lineSellAmount: quantity * unitSellAmount,
    },
  };
}

test("editing quantity replaces the previous line, even if option IDs change order", () => {
  const old = line(["oat", "ice"], 3, 4000, 3500);
  const updated = line(["ice", "oat"], 2, 4200, 3700);
  const items = putLine([old], updated, selectionKey(old.selection));
  assert.deepEqual(items, [updated]);
  assert.deepEqual(priceCart(items, 3), { version: 3, items, totalBaseAmount: 8400, totalSellAmount: 7400 });
});

test("changing options to match another line merges quantities and recalculates both prices", () => {
  const old = line(["shot"], 4, 4000, 3600);
  const other = line(["ice", "oat"], 2, 3700, 3200);
  const changed = line(["oat", "ice"], 3, 4100, 3550);
  const items = putLine([old, other], changed, selectionKey(old.selection));
  assert.deepEqual(items, [withQuantity(changed, 5)]);
  assert.equal(items[0].pricing.lineBaseAmount, 20500);
  assert.equal(items[0].pricing.lineSellAmount, 17750);
});

test("a retained unavailable line suppresses totals until it is edited or removed", () => {
  const old = { selection: { menuId: "latte", optionItemIds: ["gone"], quantity: 2 },
    availability: "OPTIONS_CHANGED", pricing: null, lastSelectionLabel: "Latte · old option" };
  const other = line([], 1, 3500, 3000);
  const before = priceCart([old, other], 1);
  assert.equal(before.totalBaseAmount, null);
  assert.equal(before.totalSellAmount, null);
  const after = putLine(before.items, line(["oat"], 2, 4000, 3600), selectionKey(old.selection));
  assert.equal(priceCart(after, 2).totalSellAmount, 10200);
  assert.equal(priceCart([other], 2).totalSellAmount, 3000);
  assert.equal(priceCart([], 2).totalSellAmount, 0);
});
