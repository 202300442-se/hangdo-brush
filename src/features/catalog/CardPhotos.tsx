"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { CatalogImage } from "@/data/catalog";
import { catalogSrc } from "@/lib/asset";

/**
 * 목록 카드 사진 슬라이드 (지그재그 쇼핑몰 방식)
 * - 옆으로 부드럽게 미끄러지며 넘어감 (갑자기 바뀌지 않도록 다음 사진은 미리 불러 둠)
 * - ‹ › 화살표로 직접 넘김. 화살표는 카드 링크 밖에 있어 눌러도 상세로 이동하지 않음
 * - 화면에 보이는 카드만 자동으로 넘기고, 마우스를 올리면 멈춤
 * - '동작 줄이기' 설정이면 자동으로 넘기지 않고 화살표만
 */
export function CardPhotos({
  images,
  href,
  label,
  offset = 0,
  sizes,
}: {
  images: CatalogImage[];
  href: string;
  label: string;
  offset?: number;
  sizes: string;
}) {
  const list = images.slice(0, 5);
  const many = list.length > 1;
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(true);
  // 현재 + 다음 사진까지 미리 불러 둔다
  const [loaded, setLoaded] = useState(Math.min(2, list.length));

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const go = (n: number) => {
    const next = (n + list.length) % list.length;
    setLoaded((l) => Math.min(list.length, Math.max(l, next + 2)));
    setI(next);
  };

  const run = many && visible && !hover && !reduced;
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(() => go(i + 1), 3600 + (i === 0 ? (offset % 4) * 500 : 0));
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, i, offset]);

  return (
    <div
      ref={ref}
      className="pcard__media card-photos"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <Link href={href} className="card-photos__link" tabIndex={-1} aria-hidden="true">
        <span className="card-photos__track" style={{ transform: `translateX(-${i * 100}%)` }}>
          {list.map((im, n) => (
            <span key={im.id} className="card-photos__slide">
              {n < loaded && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={catalogSrc(im.id, 800)} sizes={sizes} alt="" width={800} height={800} loading={n === 0 ? "lazy" : "eager"} decoding="async" />
              )}
            </span>
          ))}
        </span>
      </Link>
      {many && (
        <>
          <button type="button" className="card-photos__arrow card-photos__arrow--prev" onClick={() => go(i - 1)} aria-label={`${label} 이전 사진`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="card-photos__arrow card-photos__arrow--next" onClick={() => go(i + 1)} aria-label={`${label} 다음 사진`}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <span className="card-photos__dots" aria-hidden="true">
            {list.map((im, n) => (
              <span key={im.id} className={n === i ? "is-on" : undefined} />
            ))}
          </span>
        </>
      )}
    </div>
  );
}
