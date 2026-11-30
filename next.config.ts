import type { NextConfig } from "next";

// Vercel(운영): 서버 렌더링 — 관리자 화면에서 바꾼 제품이 1분 안에 반영된다 (ISR).
// GitHub Pages(중간 MVP 주소): STATIC_EXPORT=1 + basePath /hangdo-brush 로 정적 내보내기 (빌드 시점의 DB 내용으로 고정).
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  ...(isStatic ? { output: "export" as const } : {}),
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
