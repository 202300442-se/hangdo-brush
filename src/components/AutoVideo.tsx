"use client";

import { useEffect, useState } from "react";

/**
 * 유튜브 설비 영상을 소리 없이 자동·반복 재생한다.
 * - youtube-nocookie 도메인 사용 (시청 기록용 쿠키 최소화)
 * - '동작 줄이기' 설정이면 자동 재생하지 않고 재생 버튼만 보여 준다.
 * - 화면에 들어올 때 불러온다 (loading="lazy").
 */
export function AutoVideo({ id, title }: { id: string; title: string }) {
  const [autoplay, setAutoplay] = useState<boolean | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setAutoplay(!reduced);
  }, []);

  const params = new URLSearchParams({
    autoplay: autoplay ? "1" : "0",
    mute: "1",
    loop: "1",
    playlist: id, // 한 영상 반복 재생에 필요
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
  });

  return (
    <div className="auto-video">
      {autoplay !== null && (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?${params}`}
          title={`${title} · 설비 영상 (소리 없음)`}
          loading="lazy"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      )}
    </div>
  );
}
