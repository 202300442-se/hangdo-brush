// 심사용 코드 확인과 횟수 제한 — 서버 전용. 코드는 환경변수(CONSULT_ACCESS_CODE)에만 있다.
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const COOKIE = "consult_access";
export const SESSION_SECONDS = 12 * 60 * 60;

const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

export const codeMatches = (input: unknown, code: string) => typeof input === "string" && code !== "" && same(input.trim(), code);

const sign = (body: string, code: string) => createHmac("sha256", code).update(`consult:${body}`).digest("base64url");

/** 만료 시각 + 임의 값 + 서명. 코드를 바꾸면 이미 나간 쿠키도 모두 무효가 된다 */
export function makeToken(code: string, now = Date.now()): string {
  const body = `${now + SESSION_SECONDS * 1000}.${randomBytes(9).toString("base64url")}`;
  return `${body}.${sign(body, code)}`;
}

export function checkToken(token: string | undefined, code: string, now = Date.now()): boolean {
  const parts = (token ?? "").split(".");
  if (!code || parts.length !== 3) return false;
  return same(parts[2], sign(`${parts[0]}.${parts[1]}`, code)) && Number(parts[0]) > now;
}

const hits = new Map<string, number[]>();
/** 같은 key로 windowMs 안에 max번까지. 서버 인스턴스마다 따로 세므로 대략적인 제한이다 */
export function allow(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  if (hits.size > 2000) hits.clear();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  const ok = recent.length < max;
  if (ok) recent.push(now);
  hits.set(key, recent);
  return ok;
}

export const accessCode = () => process.env.CONSULT_ACCESS_CODE?.trim() ?? "";
export const hasAccess = (req: Request) => {
  const cookie = (req.headers.get("cookie") ?? "").split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  return checkToken(cookie?.slice(COOKIE.length + 1), accessCode());
};
export const json = (body: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store", ...headers } });
