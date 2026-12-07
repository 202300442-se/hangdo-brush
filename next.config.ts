import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";

// Vercel(운영): 서버 렌더링 — 관리자 화면에서 바꾼 제품이 1분 안에 반영된다 (ISR).
// GitHub Pages(중간 MVP 주소): STATIC_EXPORT=1 + basePath /hangdo-brush 로 정적 내보내기 (빌드 시점의 DB 내용으로 고정).
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const pageExtensions = ["tsx", "ts", "jsx", "js"];

export default function config(phase: string): NextConfig {
  // page.dev.tsx · route.dev.ts 는 개발 서버(npm run dev)에만 존재한다. 운영·정적 빌드에는 들어가지 않는다.
  const isDev = phase === PHASE_DEVELOPMENT_SERVER;
  return {
    ...(isStatic ? { output: "export" as const } : {}),
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
    pageExtensions: isDev ? ["dev.tsx", "dev.ts", ...pageExtensions] : pageExtensions,
  };
}
