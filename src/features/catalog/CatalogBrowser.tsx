"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { catalogCategories, categoryName, type CatalogCategoryId, type CatalogProduct } from "@/data/catalog";
import { catalogSrc, catalogSrcSet } from "@/lib/asset";
import { filterProducts, paginate, type CatalogFilter } from "./paginate";

const isCategory = (v: string | null): v is CatalogCategoryId => !!v && catalogCategories.some((c) => c.id === v);

/** 분류 탭 + 4×3 격자 + 페이지 번호. 주소(?cat=&page=)와 홈의 #분류 링크를 따른다. */
export function CatalogBrowser({ products: catalogProducts }: { products: CatalogProduct[] }) {
  const [filter, setFilter] = useState<CatalogFilter>("all");
  const [page, setPage] = useState(1);
  const headRef = useRef<HTMLHeadingElement>(null);
  const ready = useRef(false);

  // 처음 열 때 주소에서 분류·페이지 읽기 (홈의 /products/#knot 링크 포함)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const hash = window.location.hash.slice(1);
    const cat = q.get("cat") ?? hash;
    if (isCategory(cat)) setFilter(cat);
    const p = Number(q.get("page"));
    if (p > 1) setPage(p);
    if (isCategory(cat) || p > 1) document.getElementById("all-products")?.scrollIntoView();
    ready.current = true;
  }, []);

  const list = filterProducts(catalogProducts, filter);
  const view = paginate(list, page);

  // 주소에 현재 상태 남기기 (새로고침·공유해도 같은 화면)
  useEffect(() => {
    if (!ready.current) return;
    const q = new URLSearchParams();
    if (filter !== "all") q.set("cat", filter);
    if (view.page > 1) q.set("page", String(view.page));
    const qs = q.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
  }, [filter, view.page]);

  const choose = (f: CatalogFilter) => {
    setFilter(f);
    setPage(1);
  };
  const turn = (p: number) => {
    setPage(p);
    (document.getElementById("all-products") ?? headRef.current)?.scrollIntoView({ block: "start" });
    headRef.current?.focus({ preventScroll: true });
  };

  const current = filter === "all" ? null : catalogCategories.find((c) => c.id === filter);

  return (
    <div className="catalog">
      <h3 className="sr-only" ref={headRef} tabIndex={-1}>
        제품 목록
      </h3>
      <div className="catalog__tabs" role="group" aria-label="브러쉬 분류">
        <button type="button" className="catalog__tab" aria-pressed={filter === "all"} onClick={() => choose("all")}>
          전체 <span className="catalog__n">{catalogProducts.length}</span>
        </button>
        {catalogCategories.map((c) => {
          const n = catalogProducts.filter((p) => p.category === c.id).length;
          return (
            <button key={c.id} type="button" className="catalog__tab" aria-pressed={filter === c.id} onClick={() => choose(c.id)}>
              {c.name} <span className="catalog__n">{n}</span>
            </button>
          );
        })}
      </div>

      <p className="catalog__status small muted" aria-live="polite">
        {current ? `${current.name} — ${current.summary}. ` : ""}
        {view.total > 0 ? `${view.total}개 제품 · ${view.page} / ${view.pageCount}쪽` : ""}
      </p>

      {view.total === 0 ? (
        <div className="catalog__empty">
          <p className="catalog__empty-title">{current?.name} 사진을 준비하고 있습니다.</p>
          <p className="muted">
            이 종류도 제작합니다. 필요한 공정을 알려 주시면 대표가 직접 검토합니다.
          </p>
          <div className="catalog__empty-actions">
            <Link href="/finder/" className="btn btn--primary">
              AI 제작상담으로 문의
            </Link>
            <button type="button" className="btn btn--ghost" onClick={() => choose("all")}>
              전체 제품 보기
            </button>
          </div>
        </div>
      ) : (
        <ul role="list" className="catalog__grid">
          {view.items.map((p) => (
            <li key={p.id}>
              <Link href={`/products/${p.id}/`} className="pcard">
                <span className="pcard__media">
                  <img
                    src={catalogSrc(p.images[0].id, 800)}
                    srcSet={catalogSrcSet(p.images[0].id)}
                    sizes="(min-width: 1100px) 270px, (min-width: 700px) 30vw, 46vw"
                    alt=""
                    width={800}
                    height={800}
                    loading="lazy"
                    decoding="async"
                  />
                  {p.images[1] && (
                    <img
                      className="pcard__alt"
                      src={catalogSrc(p.images[1].id, 800)}
                      alt=""
                      width={800}
                      height={800}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  {p.images.length > 1 && (
                    <span className="pcard__count">
                      <span className="sr-only">사진 </span>
                      {p.images.length}장
                    </span>
                  )}
                </span>
                <span className="pcard__cat">{categoryName(p.category)}</span>
                <span className="pcard__name">{p.name}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {view.pageCount > 1 && (
        <nav className="pager" aria-label="제품 목록 페이지">
          <button
            type="button"
            className="pager__btn"
            onClick={() => turn(view.page - 1)}
            disabled={view.page === 1}
            aria-label="이전 페이지"
          >
            ‹
          </button>
          {Array.from({ length: view.pageCount }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              className="pager__btn"
              aria-current={n === view.page ? "page" : undefined}
              aria-label={`${n}쪽`}
              onClick={() => turn(n)}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            className="pager__btn"
            onClick={() => turn(view.page + 1)}
            disabled={view.page === view.pageCount}
            aria-label="다음 페이지"
          >
            ›
          </button>
        </nav>
      )}
    </div>
  );
}
