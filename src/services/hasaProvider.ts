// HASA(Open AI Service Hub) 모델 호출 — 서버 전용. 개발키는 내부 시험에만 쓴다.
import { materials } from "@/data/materials";
import type { Extraction, PhotoFacts } from "@/features/consult/types";

const URL = "https://api.gbcloud.ai/v1/chat/completions";
const TEXT_MODEL = "exaone-4.0-32b";
const PHOTO_MODEL = "gemma-4-31b";

function readJson(content: string): Record<string, unknown> | null {
  try {
    const j: unknown = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
    return j && typeof j === "object" ? (j as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** 모델 답변에서 문자열 항목만 받는다. 형식이 틀리면 null */
export function parseExtraction(content: string): Extraction | null {
  const j = readJson(content);
  if (!j) return null;
  const str = (k: string) => (typeof j[k] === "string" || typeof j[k] === "number" ? String(j[k]) : "");
  return { use: str("use"), size: str("size"), quantity: str("quantity"), due: str("due"), problem: str("problem"), reply: str("reply") };
}

/** 사진 답변 형식을 서버에서 강제한다 (프롬프트만으로는 모델이 항목 이름을 바꾸는 일이 잦았다) */
const short = { type: "string", maxLength: 40 };
const PHOTO_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "photo",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["isBrush", "shape", "bristle", "mount", "wear"],
      properties: { isBrush: { type: "boolean" }, shape: { type: "string", enum: ["roll", "wheel", "cup", "strip", "other"] }, bristle: short, mount: short, wear: short },
    },
  },
};

const SHAPE: Record<string, string> = { roll: "롤(원통) 모양", wheel: "휠(원판) 모양", cup: "컵 모양", strip: "스트립(일자) 모양", other: "그 밖의 모양" };

/** 사진 설명에서 치수(숫자)와 소재 이름이 섞인 항목은 버린다 — 사진으로 판단할 수 없다 */
export function parsePhoto(content: string): PhotoFacts | "not-brush" | null {
  const j = readJson(content);
  if (!j) return null;
  if (j.isBrush === false) return "not-brush";
  if (j.isBrush !== true || typeof j.shape !== "string") return null; // 형식을 지키지 않은 답은 쓰지 않는다
  const names = [...materials.map((m) => m.name.toLowerCase()), "나일론"];
  const str = (k: string) => {
    const v = typeof j[k] === "string" ? (j[k] as string).trim().slice(0, 40) : "";
    return /\d|^없/.test(v) || names.some((n) => v.toLowerCase().includes(n)) ? "" : v;
  };
  return { shape: SHAPE[String(j.shape)] ?? SHAPE.other, bristle: str("bristle"), mount: str("mount"), wear: str("wear") };
}

/** 실패하면 빈 문자열 — 부르는 쪽은 규칙만으로 이어 간다 */
async function chat(model: string, messages: unknown[], timeout: number, format?: object): Promise<string> {
  const key = process.env.HASA_API_KEY?.trim();
  if (!key) return "";
  try {
    const r = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature: 0, max_tokens: 400, messages, response_format: format }),
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(timeout),
    });
    if (!r.ok) {
      console.error("[consult] HASA 응답", model, r.status);
      return "";
    }
    const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
    return j.choices?.[0]?.message?.content ?? "";
  } catch (e) {
    console.error("[consult] HASA 호출 실패:", model, e instanceof Error ? e.name : "unknown");
    return "";
  }
}

export const extractWithHasa = async (system: string, text: string) =>
  parseExtraction(await chat(TEXT_MODEL, [{ role: "system", content: system }, { role: "user", content: text }], 15000));

export const readPhotoWithHasa = async (prompt: string, dataUrl: string) =>
  parsePhoto(
    await chat(
      PHOTO_MODEL,
      [{ role: "user", content: [{ type: "image_url", image_url: { url: dataUrl } }, { type: "text", text: prompt }] }],
      30000,
      PHOTO_FORMAT,
    ),
  );
