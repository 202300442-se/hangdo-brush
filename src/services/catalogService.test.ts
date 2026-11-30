import { describe, expect, it } from "vitest";
import { imageIdFromPath, rowsToProducts } from "./catalogService";

describe("카탈로그 DB 변환", () => {
  it("T-C06 'static:' 사진은 사이트 사진 id로, Storage 경로는 그대로", () => {
    expect(imageIdFromPath("static:p-strip-1")).toBe("p-strip-1");
    expect(imageIdFromPath("products/x/abc")).toBe("products/x/abc");
  });
  it("T-C07 사진 순서 정렬, 모르는 분류·사진 없는 제품은 공개 목록에서 제외", () => {
    const out = rowsToProducts([
      { id: "a", category: "knot", name: "A", summary: "", featured: true, sort: 0, product_images: [
        { path: "static:y", alt: "둘째", ratio: 1.5, sort: 10 },
        { path: "static:x", alt: "첫째", ratio: 1.5, sort: 0 },
      ] },
      { id: "b", category: "unknown", name: "B", summary: "", featured: false, sort: 1, product_images: [{ path: "static:z", alt: "z", ratio: 1, sort: 0 }] },
      { id: "c", category: "wire", name: "C", summary: "", featured: false, sort: 2, product_images: [] },
    ]);
    expect(out.map((p) => p.id)).toEqual(["a"]);
    expect(out[0].images.map((i) => i.id)).toEqual(["x", "y"]);
  });
});
