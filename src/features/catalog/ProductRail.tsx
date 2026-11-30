"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryName, type CatalogProduct } from "@/data/catalog";
import { catalogSrc, catalogSrcSet } from "@/lib/asset";

/** 대표 제품 가로 줄 — ‹ › 화살표로 한 화면씩 넘김, 휴대폰은 손가락으로 밀기 */
export function ProductRail({ products }: { products: CatalogProduct[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () =>
      setEdge({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: reduced ? "auto" : "smooth" });
  };

  return (
    <div className="rail">
      <ul role="list" className="rail__track" ref={ref}>
        {products.map((p, i) => (
          <li key={p.id} className="rail__item">
            <Link href={`/products/${p.id}/`} className="rail__link">
              <span className="rail__media">
                <span className="rail__rank" aria-hidden="true">
                  {i + 1}
                </span>
                <img
                  src={catalogSrc(p.images[0].id, 800)}
                  srcSet={catalogSrcSet(p.images[0].id)}
                  sizes="(min-width: 900px) 280px, 70vw"
                  alt=""
                  width={800}
                  height={800}
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="rail__cat">{categoryName(p.category)}</span>
              <span className="rail__name">{p.name}</span>
            </Link>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="carousel__arrow carousel__arrow--prev rail__arrow"
        onClick={() => move(-1)}
        aria-label="이전 대표 제품"
        hidden={edge.start}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <button
        type="button"
        className="carousel__arrow carousel__arrow--next rail__arrow"
        onClick={() => move(1)}
        aria-label="다음 대표 제품"
        hidden={edge.end}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
    </div>
  );
}
