import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// 브라우저에 노출돼도 되는 공개용(publishable) 키만 쓴다.
// 데이터 보호는 DB의 RLS 정책이 맡는다: 비공개 제품·쓰기는 관리자(2단계 인증 완료)만 가능.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const PHOTO_BUCKET = "product-photos";

export const supabaseConfigured = () => Boolean(SUPABASE_URL && KEY);

/** 서버(빌드·ISR)에서 공개 데이터 읽기용 — 세션 저장 안 함 */
export function publicClient(): SupabaseClient | null {
  if (!supabaseConfigured()) return null;
  return createClient(SUPABASE_URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

let browser: SupabaseClient | null = null;
/** 관리자 화면(브라우저)용 — 로그인 세션 유지 */
export function browserClient(): SupabaseClient {
  if (!supabaseConfigured()) throw new Error("Supabase 환경변수가 설정되지 않았습니다.");
  browser ??= createClient(SUPABASE_URL, KEY, {
    auth: { persistSession: true, autoRefreshToken: true, storageKey: "hangdo-admin" },
  });
  return browser;
}

/** Storage에 올린 사진 주소 (경로 뒤에 -800/-1600.webp) */
export const storagePhotoUrl = (path: string, w: 800 | 1600) =>
  `${SUPABASE_URL}/storage/v1/object/public/${PHOTO_BUCKET}/${path}-${w}.webp`;
