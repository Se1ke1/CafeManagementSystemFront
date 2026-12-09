import assert from "node:assert/strict";
import test from "node:test";
import { watchCatalogChanges } from "../../shared/catalog-events.ts";
import { cartMenuDetails, catalogCartLine } from "../../shared/catalog-selection.ts";
import { categoryPaths } from "../../shared/category-paths.ts";

test("category paths keep IDs and distinguish children after a parent is renamed or moved", () => {
  const categories = [
    { id: "a", categoryName: "커피", parentId: null },
    { id: "b", categoryName: "차", parentId: null },
    { id: "left", categoryName: "아이스", parentId: "a" },
    { id: "right", categoryName: "아이스", parentId: "b" },
  ];
  assert.deepEqual([...categoryPaths(categories).values()], ["커피", "차", "커피 › 아이스", "차 › 아이스"]);
  const edited = categories.map(c => c.id === "a" ? { ...c, categoryName: "에스프레소", parentId: "b" } : c);
  assert.equal(categoryPaths(edited).get("left"), "차 › 에스프레소 › 아이스");
  assert.equal(categoryPaths(categories.slice(1)).get("left"), "아이스");
});

test("open catalog refreshes on commits, reconnect and lost streams, and unsubscribes on leaving", t => {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), {visibilityState: "visible"});
  let tick;
  win.setInterval = callback => { tick = callback; return 1; };
  win.clearInterval = () => { tick = null; };
  const connections = [];
  class Source extends EventTarget {
    static OPEN = 1;
    static CLOSED = 2;
    readyState = 0;
    constructor(url) { super(); assert.equal(url, "/api/menu/stream"); connections.push(this); }
    close() { this.readyState = Source.CLOSED; }
  }
  for (const [name, value] of Object.entries({ window: win, document: doc, EventSource: Source })) {
    const original = Object.getOwnPropertyDescriptor(globalThis, name);
    Object.defineProperty(globalThis, name, {configurable:true, value});
    t.after(() => original ? Object.defineProperty(globalThis, name, original) : delete globalThis[name]);
  }
  let changes = 0;
  const stop = watchCatalogChanges(() => { changes++; });
  const [stream] = connections;
  stream.readyState = Source.OPEN;
  stream.dispatchEvent(new Event("open"));
  stream.dispatchEvent(new MessageEvent("changed", {data:'{"scope":"MENU","id":"menu"}'}));
  tick();
  assert.equal(changes, 2);
  stream.close();
  tick();
  assert.equal(connections.length, 2);
  assert.equal(changes, 3);
  doc.visibilityState = "hidden";
  tick();
  assert.equal(changes, 3);
  doc.visibilityState = "visible";
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(changes, 4);
  stop();
  assert.equal(connections[1].readyState, Source.CLOSED);
  connections[1].dispatchEvent(new Event("changed"));
  win.dispatchEvent(new Event("focus"));
  assert.equal(changes, 4);
  assert.equal(tick, null);
});

test("local cart reprices the same selections and blocks sold-out, hidden and removed choices", async () => {
  const menu = {id:"m",name:"Latte",basePrice:6000,sellPrice:5200,status:"ON_SALE",optionGroups:[
    {id:"g",name:"Milk",required:true,multiple:false,items:[{id:"o",name:"Oat",basePrice:700,sellPrice:400}]},
  ]};
  const selection = {menuId:"m",optionItemIds:["o"],quantity:2};
  const line = catalogCartLine(menu, selection, "Latte");
  assert.equal(line.pricing.lineSellAmount, 11200);
  assert.equal(line.pricing.lineBaseAmount, 13400);
  assert.equal(line.pricing.selectedOptions[0].optionItemName, "Oat");
  assert.equal(catalogCartLine({...menu,status:"SOLD_OUT"}, selection, "").availability, "SOLD_OUT");
  assert.equal(catalogCartLine(null, selection, "Latte").availability, "UNAVAILABLE");
  for (const ids of [[], ["removed"], ["o","removed"]]) {
    assert.equal(catalogCartLine(menu, {...selection,optionItemIds:ids}, "Latte").availability, "OPTIONS_CHANGED");
  }
  const calls = [];
  const missing = Object.assign(new Error(), {status:404});
  const read = async id => { calls.push(id); if (id === "missing") throw missing; return menu; };
  const menus = await cartMenuDetails(["m", "m", "missing"], read);
  assert.deepEqual(calls, ["m","missing"]);
  assert.equal(menus.get("missing"), null);
  assert.equal(menus.get("m"), menu);
});
