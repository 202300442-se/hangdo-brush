// HASA(Open AI Service Hub) 채팅 모델 호출 — 서버 전용. 개발키는 내부 시험에만 쓴다.
import type { Extraction } from "@/features/consult/types";

const URL = "https://api.gbcloud.ai/v1/chat/completions";
const MODEL = "exaone-4.0-32b";

/** 모델 답변에서 JSON을 꺼내 문자열 항목만 받는다. 형식이 틀리면 null */
export function parseExtraction(content: string): Extraction | null {
  const raw = content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1);
  try {
    const j = JSON.parse(raw) as Record<string, unknown>;
    const str = (k: string) => (typeof j[k] === "string" || typeof j[k] === "number" ? String(j[k]) : "");
    return { use: str("use"), size: str("size"), quantity: str("quantity"), due: str("due"), problem: str("problem"), reply: str("reply") };
  } catch {
    return null;
  }
}

/** 실패하면 null — 부르는 쪽은 규칙만으로 이어 간다 */
export async function extractWithHasa(system: string, text: string): Promise<Extraction | null> {
  const key = process.env.HASA_API_KEY?.trim();
  if (!key) return null;
  try {
    const r = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0,
        max_tokens: 300,
        messages: [
          { role: "system", content: system },
          { role: "user", content: text },
        ],
      }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) {
      console.error("[consult] HASA 응답", r.status);
      return null;
    }
    const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    return parseExtraction(j.choices?.[0]?.message?.content ?? "");
  } catch (e) {
    console.error("[consult] HASA 호출 실패:", e instanceof Error ? e.name : "unknown");
    return null;
  }
}
