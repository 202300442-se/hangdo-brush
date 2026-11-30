import type { CatalogCategoryId, CatalogProduct } from "@/data/catalog";

export const PAGE_SIZE = 12; // 4×3 (넓은 화면 기준)

export type CatalogFilter = CatalogCategoryId | "all";

export function filterProducts(items: CatalogProduct[], filter: CatalogFilter) {
  return filter === "all" ? items : items.filter((p) => p.category === filter);
}

/** 페이지 번호가 범위를 벗어나면 가장 가까운 페이지로 맞춘다 (빈 결과면 1쪽, 0개) */
export function paginate<T>(items: T[], page: number, size = PAGE_SIZE) {
  const pageCount = Math.max(1, Math.ceil(items.length / size));
  const current = Math.min(Math.max(1, Math.floor(page) || 1), pageCount);
  const start = (current - 1) * size;
  return { page: current, pageCount, items: items.slice(start, start + size), total: items.length };
}
