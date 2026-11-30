"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CatalogImage } from "@/data/catalog";
import { catalogSrc, catalogSrcSet } from "@/lib/asset";

type Props = {
  images: CatalogImage[];
  /** 화면 읽기용 이름 (예: 제품명) */
  label: string;
  /** 자동 넘김 간격 (ms) */
  interval?: number;
  sizes?: string;
  priority?: boolean;
};

/**
 * 제품 사진 슬라이드
 * - 4초마다 자동으로 넘김. 마우스를 올리거나, 키보드 초점이 들어오거나, 손가락으로 만지면 멈춘다.
 * - 일시정지 버튼 제공 (WCAG 2.2.2: 저절로 움직이는 콘텐츠는 멈출 수 있어야 함)
 * - '동작 줄이기' 설정이면 자동 넘김을 하지 않는다.
 * - 휴대폰은 손가락으로 밀어서 넘김 (CSS scroll-snap)
 * - 사진이 1장이면 화살표·점·버튼을 숨긴다.
 */
export function Carousel({ images, label, interval = 4000, sizes = "100vw", priority = false }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false); // 사용자가 버튼으로 멈춤
  const [hold, setHold] = useState(false); // 마우스·초점·터치로 잠시 멈춤
  const [reduced, setReduced] = useState(false);
  const many = images.length > 1;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const go = useCallback(
    (next: number) => {
      const track = trackRef.current;
      if (!track) return;
      const i = (next + images.length) % images.length;
      track.scrollTo({ left: i * track.clientWidth, behavior: reduced ? "auto" : "smooth" });
    },
    [images.length, reduced],
  );

  // 스크롤 위치 → 현재 번호 (손가락으로 넘겨도 맞게)
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    // 같은 값이면 React가 다시 그리지 않으므로 scroll마다 바로 계산해도 가볍다
    const onScroll = () => setIndex(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  const autoplay = many && !paused && !hold && !reduced;
  useEffect(() => {
    if (!autoplay) return;
    const t = window.setTimeout(() => go(index + 1), interval);
    return () => window.clearTimeout(t);
  }, [autoplay, index, interval, go]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!many) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(index - 1);
    }
  };

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} 사진`}
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHold(false);
      }}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") setHold(true);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="carousel__track" ref={trackRef} tabIndex={many ? 0 : -1} aria-live={autoplay ? "off" : "polite"}>
        {images.map((im, i) => (
          <figure
            key={im.id}
            className="carousel__slide"
            role="group"
            aria-roledescription="slide"
            aria-label={`${images.length}장 중 ${i + 1}번째`}
          >
            <img
              src={catalogSrc(im.id)}
              srcSet={catalogSrcSet(im.id)}
              sizes={sizes}
              alt={im.alt}
              width={1600}
              height={Math.round(1600 / im.ratio)}
              loading={priority && i === 0 ? "eager" : "lazy"}
              fetchPriority={priority && i === 0 ? "high" : undefined}
              decoding="async"
              draggable={false}
            />
          </figure>
        ))}
      </div>

      {many && (
        <>
          <button type="button" className="carousel__arrow carousel__arrow--prev" onClick={() => go(index - 1)} aria-label="이전 사진">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <button type="button" className="carousel__arrow carousel__arrow--next" onClick={() => go(index + 1)} aria-label="다음 사진">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <div className="carousel__bar">
            <div className="carousel__dots">
              {images.map((im, i) => (
                <button
                  key={im.id}
                  type="button"
                  className="carousel__dot"
                  aria-label={`${i + 1}번째 사진 보기`}
                  aria-current={i === index ? "true" : undefined}
                  onClick={() => go(i)}
                />
              ))}
            </div>
            <span className="carousel__count" aria-hidden="true">
              {index + 1} / {images.length}
            </span>
            {!reduced && (
              <button
                type="button"
                className="carousel__pause"
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? "자동 넘김 다시 시작" : "자동 넘김 멈춤"}
                aria-pressed={paused}
              >
                {paused ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14l11-7z" className="fill" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 5v14M16 5v14" />
                  </svg>
                )}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
