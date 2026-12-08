import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { catalogCategories, catalogProducts } from "@/data/catalog";
import { filterProducts, PAGE_SIZE, paginate } from "./paginate";

describe("제품 카탈로그", () => {
  it("T-C01 제품 id 중복 없음, 분류는 9가지 중 하나, 사진 1장 이상", () => {
    const ids = catalogProducts.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    const cats = new Set(catalogCategories.map((c) => c.id));
    for (const p of catalogProducts) {
      expect(cats.has(p.category)).toBe(true);
      expect(p.images.length).toBeGreaterThan(0);
    }
  });

  it("T-C02 모든 사진 파일(800·1600)이 실제로 있고 대체 텍스트가 있음", () => {
    for (const im of catalogProducts.flatMap((p) => p.images)) {
      expect(im.alt.length).toBeGreaterThan(5);
      for (const w of [800, 1600]) {
        expect(existsSync(path.resolve("public/images/photos", `${im.id}-${w}.webp`)), `${im.id}-${w}`).toBe(true);
      }
    }
  });

  it("T-C03 사진 파일 이름·설명에 거래처명이 들어가지 않음", () => {
    const text = JSON.stringify(catalogProducts);
    for (const banned of ["금오", "KTX", "코레일"]) expect(text).not.toContain(banned);
  });

  it("T-C04 한 쪽 12개, 마지막 쪽은 남은 개수, 범위를 벗어난 쪽은 가까운 쪽으로", () => {
    const items = Array.from({ length: 25 }, (_, i) => i);
    expect(paginate(items, 1).items).toHaveLength(PAGE_SIZE);
    expect(paginate(items, 3)).toMatchObject({ page: 3, pageCount: 3, items: [24] });
    expect(paginate(items, 99).page).toBe(3);
    expect(paginate(items, -1).page).toBe(1);
    expect(paginate(items, Number.NaN).page).toBe(1);
  });

  it("T-C05 빈 목록은 0개·1쪽 — 빈 결과 안내로 이어짐", () => {
    expect(paginate(filterProducts([], "sweeper"), 1)).toMatchObject({ total: 0, page: 1, pageCount: 1, items: [] });
    expect(filterProducts(catalogProducts, "all")).toHaveLength(catalogProducts.length);
  });

  it("T-C06 기존 홈페이지 제품을 옮긴 뒤 9개 분류 모두 제품이 있고, 같은 사진이 두 번 들어가지 않음", () => {
    for (const c of catalogCategories) expect(filterProducts(catalogProducts, c.id).length, c.name).toBeGreaterThan(0);
    const ids = catalogProducts.flatMap((p) => p.images.map((i) => i.id));
    expect(new Set(ids).size).toBe(ids.length);
  });
});
