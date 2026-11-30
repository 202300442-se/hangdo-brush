"use client";

import Link from "next/link";
import { useState } from "react";
import type { BrushType } from "@/data/brushTypes";
import { photoById } from "@/data/photos";
import { catalogSrc, catalogSrcSet } from "@/lib/asset";

const EN: Record<string, string> = {
  abrasive: "Abrasive Brush",
  knot: "Knot Roll Brush",
  spiral: "Spiral Roll Brush",
  strip: "Strip Brush",
  carwash: "Car Wash Brush",
  punching: "Punching Brush",
  wire: "Wire Brush",
  sweeper: "Sweeper Brush",
  special: "Special Roll Brush",
};

/**
 * 홈 '브러쉬·제품': 풍산 홈페이지처럼 흰 배경에 제품만 크게.
 * 9가지를 아래로 늘어놓지 않고, 왼쪽 목록에서 고르면 오른쪽이 바뀐다 (한 화면).
 */
export function BrushShowcase({ types }: { types: BrushType[] }) {
  const [i, setI] = useState(0);
  const t = types[i];
  const photo = t.photo ? photoById(t.photo) : null;

  return (
    <div className="showcase">
      <ul role="list" className="showcase__list" aria-label="브러쉬 종류">
        {types.map((x, n) => (
          <li key={x.id}>
            <button
              type="button"
              className="showcase__tab"
              aria-pressed={n === i}
              onClick={() => setI(n)}
              onMouseEnter={() => setI(n)}
              onFocus={() => setI(n)}
            >
              <span className="showcase__num">{String(n + 1).padStart(2, "0")}</span>
              <span className="showcase__name">{x.name}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="showcase__panel" aria-live="polite">
        <div className="showcase__media">
          {photo ? (
            // key로 사진이 바뀔 때마다 부드럽게 나타나게
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={photo.id}
              src={catalogSrc(photo.id, 1600)}
              srcSet={catalogSrcSet(photo.id)}
              sizes="(min-width: 900px) 52vw, 100vw"
              alt={photo.alt}
              width={1600}
              height={Math.round(1600 / photo.ratio)}
              loading="lazy"
              decoding="async"
            />
          ) : (
            <span className="showcase__empty">사진 준비 중</span>
          )}
        </div>
        <div className="showcase__copy">
          <p className="showcase__en" translate="no">
            {EN[t.id] ?? ""}
          </p>
          <h3 className="showcase__title">{t.name}</h3>
          <p className="showcase__uses">{t.uses.join(" · ")}</p>
          <Link href={`/products/?cat=${t.id}`} className="showcase__more">
            {t.name} 제품 보기 <span aria-hidden="true">→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
