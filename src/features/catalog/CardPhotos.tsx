"use client";

import { useEffect, useRef, useState } from "react";
import type { CatalogImage } from "@/data/catalog";
import { catalogSrc } from "@/lib/asset";

/**
 * 목록 카드 사진: 2장 이상이면 저절로 천천히 넘어감 (지그재그 쇼핑몰 방식)
 * - 화면에 보이는 카드만 넘김, 마우스를 올리면 멈춤
 * - 카드마다 시작 시점을 조금씩 달리해 한꺼번에 바뀌지 않게
 * - '동작 줄이기' 설정이면 첫 사진만
 * - 다음 사진은 넘어갈 차례가 됐을 때 불러옴 (처음 로딩을 가볍게)
 */
export function CardPhotos({ images, offset = 0, sizes }: { images: CatalogImage[]; offset?: number; sizes: string }) {
  const list = images.slice(0, 4);
  const ref = useRef<HTMLSpanElement>(null);
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(1);
  const [visible, setVisible] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const run = list.length > 1 && visible && !hover && !reduced;
  useEffect(() => {
    if (!run) return;
    const t = window.setTimeout(
      () => {
        const next = (i + 1) % list.length;
        setLoaded((n) => Math.max(n, next + 1));
        setI(next);
      },
      3200 + (i === 0 ? (offset % 4) * 450 : 0),
    );
    return () => window.clearTimeout(t);
  }, [run, i, list.length, offset]);

  return (
    <span
      ref={ref}
      className="card-photos"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {list.slice(0, loaded).map((im, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={im.id}
          src={catalogSrc(im.id, 800)}
          sizes={sizes}
          alt=""
          width={800}
          height={800}
          loading={n === 0 ? "lazy" : "eager"}
          decoding="async"
          className={n === i ? "is-on" : undefined}
        />
      ))}
      {list.length > 1 && (
        <span className="card-photos__dots" aria-hidden="true">
          {list.map((im, n) => (
            <span key={im.id} className={n === i ? "is-on" : undefined} />
          ))}
        </span>
      )}
    </span>
  );
}
