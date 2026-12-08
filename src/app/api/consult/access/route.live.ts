import { accessCode, allow, codeMatches, COOKIE, hasAccess, json, makeToken, SESSION_SECONDS } from "@/services/consultAccess";

/** 이미 코드를 넣었는지, 상담이 켜져 있는지 */
export const GET = (req: Request) => json({ ready: Boolean(accessCode()), open: hasAccess(req) });

export async function POST(req: Request) {
  const code = accessCode();
  if (!code) return json({ error: "지금은 AI 상담을 열 수 없습니다. 단계별 제작상담을 이용해 주세요." }, 503);
  const ip = req.headers.get("x-real-ip") ?? "local";
  if (!allow(`code:${ip}`, 10, 10 * 60_000)) return json({ error: "코드를 여러 번 잘못 넣었습니다. 10분 뒤에 다시 시도해 주세요." }, 429);
  const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
  if (!codeMatches(body?.code, code)) return json({ error: "코드가 맞지 않습니다. 받은 코드의 대문자·소문자와 기호를 확인해 주세요." }, 401);
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return json({ ready: true, open: true }, 200, {
    "Set-Cookie": `${COOKIE}=${makeToken(code)}; Path=/api/consult; HttpOnly; SameSite=Strict; Max-Age=${SESSION_SECONDS}${secure}`,
  });
}
