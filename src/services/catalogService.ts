// 제품 카탈로그 읽기: DB(Supabase) → 실패하거나 설정이 없으면 사이트에 들어 있는 기본 목록(src/data/catalog.ts)
import {
  catalogCategories,
  catalogProducts as fallbackProducts,
  type CatalogCategoryId,
  type CatalogImage,
  type CatalogProduct,
} from "@/data/catalog";
import { publicClient } from "@/lib/supabase";

type ProductRow = {
  id: string;
  category: string;
  name: string;
  summary: string;
  featured: boolean;
  sort: number;
  product_images: { path: string; alt: string; ratio: number; sort: number }[];
};

const isCategory = (c: string): c is CatalogCategoryId => catalogCategories.some((x) => x.id === c);

/** DB 경로 → 화면용 사진 id ('static:x' → 'x', Storage 경로는 그대로) */
export const imageIdFromPath = (path: string) => (path.startsWith("static:") ? path.slice(7) : path);

export function rowsToProducts(rows: ProductRow[]): CatalogProduct[] {
  return rows
    .filter((r) => isCategory(r.category))
    .map((r) => ({
      id: r.id,
      category: r.category as CatalogCategoryId,
      name: r.name,
      summary: r.summary,
      featured: r.featured,
      images: [...r.product_images]
        .sort((a, b) => a.sort - b.sort)
        .map((im): CatalogImage => ({ id: imageIdFromPath(im.path), alt: im.alt, ratio: Number(im.ratio) })),
    }))
    .filter((p) => p.images.length > 0); // 사진 없는 제품은 공개 목록에 내보내지 않음
}

export type CatalogSource = "db" | "fallback";

export async function getCatalog(): Promise<{ products: CatalogProduct[]; source: CatalogSource }> {
  const db = publicClient();
  if (!db) return { products: fallbackProducts, source: "fallback" };
  const { data, error } = await db
    .from("products")
    .select("id, category, name, summary, featured, sort, product_images(path, alt, ratio, sort)")
    .eq("published", true)
    .order("sort", { ascending: true });
  if (error || !data) {
    console.error("[catalog] DB 읽기 실패 — 기본 목록 사용:", error?.message);
    return { products: fallbackProducts, source: "fallback" };
  }
  return { products: rowsToProducts(data as ProductRow[]), source: "db" };
}

export async function getProduct(id: string) {
  const { products } = await getCatalog();
  return { product: products.find((p) => p.id === id), products };
}
