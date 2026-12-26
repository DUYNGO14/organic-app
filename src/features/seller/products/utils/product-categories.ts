import type { SellerCategory } from '@/features/seller/products/schemas/seller-product.schema';
const searchText = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLocaleLowerCase('vi').trim();
export function visibleProductCategories(categories: SellerCategory[], search: string) {
  const query = searchText(search);
  return categories.filter(category => searchText(`${category.path.join(' ')} ${category.name}`).includes(query))
    .sort((a, b) => [...a.path, a.name].join(' / ').localeCompare([...b.path, b.name].join(' / '), 'vi'));
}
export function canSelectProductCategory(category: SellerCategory) {
  return category.isLeaf && category.canCreateProduct && category.hasInputFields !== false;
}

export type ProductCategoryTreeRow = { category: SellerCategory; depth: number; childCount: number; expanded: boolean; searchResult: boolean };

export function categoryAncestorIds(categories: SellerCategory[], id?: string) {
  const byId = new Map(categories.map(category => [category.id, category]));
  const ancestors: string[] = [], visited = new Set<string>(id ? [id] : []);
  let parent = id ? byId.get(id)?.parentId : undefined;
  while (parent && byId.has(parent) && !visited.has(parent)) {
    ancestors.unshift(parent); visited.add(parent); parent = byId.get(parent)?.parentId;
  }
  return ancestors;
}

export function initialCategoryExpansion(categories: SellerCategory[], selectedId?: string) {
  const ids = new Set(categories.map(category => category.id));
  const roots = categories.filter(category => !category.parentId || !ids.has(category.parentId));
  return new Set([...categoryAncestorIds(categories, selectedId), ...(roots.length === 1 ? [roots[0].id] : [])]);
}

export function productCategoryTreeRows(categories: SellerCategory[], expanded: Set<string>, search = ''): ProductCategoryTreeRow[] {
  const ids = new Set(categories.map(category => category.id));
  const children = new Map<string | null, SellerCategory[]>();
  for (const category of categories) {
    const parent = category.parentId && ids.has(category.parentId) && category.parentId !== category.id ? category.parentId : null;
    children.set(parent, [...(children.get(parent) ?? []), category]);
  }
  for (const siblings of children.values()) siblings.sort((a, b) => Number(a.isLeaf) - Number(b.isLeaf) || a.name.localeCompare(b.name, 'vi'));
  const row = (category: SellerCategory, depth: number, searchResult = false) => ({ category, depth, childCount: children.get(category.id)?.length ?? 0, expanded: expanded.has(category.id), searchResult });
  if (search.trim()) return visibleProductCategories(categories, search).map(category => row(category, 0, true));
  const rows: ProductCategoryTreeRow[] = [], visited = new Set<string>();
  const visit = (category: SellerCategory, depth: number, visible: boolean) => {
    if (visited.has(category.id)) return;
    visited.add(category.id);
    if (visible) rows.push(row(category, depth));
    for (const child of children.get(category.id) ?? []) visit(child, depth + 1, visible && expanded.has(category.id));
  };
  for (const root of children.get(null) ?? []) visit(root, 0, true);
  // Keep malformed/disconnected branches reachable without duplicating collapsed children.
  for (const category of categories) if (!visited.has(category.id)) visit(category, 0, true);
  return rows;
}
