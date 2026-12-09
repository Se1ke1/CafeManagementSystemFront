type Category = { id: string; categoryName: string; parentId: string | null };

/** Label each category with its ancestors so identically named children remain distinguishable. */
export function categoryPaths(categories: readonly Category[]): Map<string, string> {
  const byId = new Map(categories.map(category => [category.id, category]));
  const paths = new Map<string, string>();
  for (const category of categories) {
    const names: string[] = [];
    const visited = new Set<string>();
    let current: Category | undefined = category;
    while (current && !visited.has(current.id)) {
      names.push(current.categoryName);
      visited.add(current.id);
      current = current.parentId === null ? undefined : byId.get(current.parentId);
    }
    paths.set(category.id, names.reverse().join(" › "));
  }
  return paths;
}
