import type { MenuDetail, MenuStatus, MenuWrite, OptionGroupWrite, OptionItemWrite } from "../dto/catalog";

export const menuStatusLabels: Record<MenuStatus, string> = {
  ON_SALE: "판매 중", SOLD_OUT: "품절", HIDDEN: "숨김",
};

export function itemRow(item: OptionItemWrite = { name: "", description: null, imageUrl: null, basePrice: 0, sellPrice: 0 }) {
  return { key: item.id ?? crypto.randomUUID(), item };
}

export function groupRow(group: OptionGroupWrite = {
  name: "", description: null, imageUrl: null, required: false, multiple: false, items: [],
}) {
  return { key: group.id ?? crypto.randomUUID(), group, items: group.items.length ? group.items.map(itemRow) : [itemRow()] };
}

export type GroupRow = ReturnType<typeof groupRow>;

export function menuWriteAction(menu: MenuDetail, body: MenuWrite) {
  if (body.imageUrl !== menu.imageUrl || body.basePrice !== menu.basePrice || body.sellPrice !== menu.sellPrice ||
      body.name !== menu.name || body.categoryId !== menu.categoryId || body.description !== menu.description ||
      body.isPopular !== menu.isPopular || JSON.stringify(body.optionGroups) !== JSON.stringify(menu.optionGroups)) {
    return "update";
  }
  return body.status === menu.status ? "unchanged" : "status";
}

export function menuWriteFromForm(menu: MenuDetail | null, groups: GroupRow[], fields: FormData): MenuWrite {
  const name = (key: string) => String(fields.get(key) ?? "").trim();
  const image = (key: string, previous?: string | null) => fields.has(key) ? name(key) || null : previous ?? null;
  const price = (key: string) => {
    const raw = name(key);
    const value = Number(raw);
    if (!raw || !Number.isSafeInteger(value)) throw new Error("가격을 원 단위 정수로 입력해 주세요.");
    return value;
  };
  return {
    categoryId: menu ? menu.categoryId : name("categoryId"), name: menu ? menu.name : name("name"),
    description: menu ? menu.description : name("description") || null, imageUrl: image("imageUrl", menu?.imageUrl),
    isPopular: menu ? menu.isPopular : fields.has("isPopular"), status: name("status") as MenuStatus,
    basePrice: price("basePrice"), sellPrice: price("sellPrice"),
    optionGroups: groups.map(({ key, group, items }) => ({
      ...group, name: name(key + ".name"), imageUrl: image(key + ".imageUrl", group.imageUrl),
      required: fields.has(key + ".required"), multiple: fields.has(key + ".multiple"),
      items: items.map(({ key, item }) => ({
        ...item, name: name(key + ".name"), imageUrl: image(key + ".imageUrl", item.imageUrl),
        basePrice: price(key + ".basePrice"), sellPrice: price(key + ".sellPrice"),
      })),
    })),
  };
}
