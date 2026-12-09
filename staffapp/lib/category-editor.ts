import type { CategoryList } from "@/dto/catalog";

export function parentChoices(categories: CategoryList, editingId?: string): CategoryList {
  const byId = new Map(categories.map(category => [category.id, category]));
  return categories.filter(category => {
    const seen = new Set<string>();
    let ancestor = byId.get(category.id);
    while (ancestor) {
      if (ancestor.id === editingId || seen.has(ancestor.id)) return false;
      seen.add(ancestor.id);
      ancestor = ancestor.parentId === null ? undefined : byId.get(ancestor.parentId);
    }
    return true;
  });
}
