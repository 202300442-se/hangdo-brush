// HASA(Open AI Service Hub) 모델 호출 — 서버 전용. 개발키는 대고객 서비스에 쓸 수 없어 심사용 코드를 받은 사람만 쓴다.
import { materials } from "@/data/materials";
import { maskContacts } from "@/features/consult/engine";
import { ANSWER_KEYS, type ChatMessage, type DrawingFacts, type ExpertAnswer, type PhotoFacts } from "@/features/consult/types";

const URL = "https://api.gbcloud.ai/v1/chat/completions";
const TEXT_MODEL = "deepseek-v4-flash"; // 2026-12-07 모델 5개에 기술 질문을 던져 비교해 고름
const PHOTO_MODEL = "gemma-4-31b";
const DRAWING_MODEL = "qwen3-vl-32b"; // 2026-12-08 예시 도면 6장(치수 32개)으로 모델 3개를 비교해, 치수를 빠뜨리지 않은 것으로 고름

function readJson(content: string): Record<string, unknown> | null {
  try {
    const j: unknown = JSON.parse(content.slice(content.indexOf("{"), content.lastIndexOf("}") + 1));
    return j && typeof j === "object" ? (j as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

/** 형식이 틀리거나 답변이 비면 null */
export function parseAnswer(content: string): ExpertAnswer | null {
  const j = readJson(content);
  if (!j || typeof j.reply !== "string" || !j.reply.trim()) return null;
  return Object.fromEntries(ANSWER_KEYS.map((k) => [k, typeof j[k] === "string" || typeof j[k] === "number" ? String(j[k]) : ""])) as ExpertAnswer;
}

const ANSWER_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "consult",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ANSWER_KEYS,
      properties: Object.fromEntries(ANSWER_KEYS.map((k) => [k, { type: "string", maxLength: k === "reply" ? 1200 : k === "advice" ? 300 : 80 }])),
    },
  },
};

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

const text60 = { type: "string", maxLength: 60 };
const text120 = { type: "string", maxLength: 120 };
const DRAWING_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "drawing",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["kind", "name", "dims", "material", "quantity", "notes"],
      properties: {
        kind: { type: "string", enum: ["drawing", "photo", "other"] },
        name: text60,
        dims: {
          type: "array",
          maxItems: 24,
          items: { type: "object", additionalProperties: false, required: ["part", "value"], properties: { part: text60, value: text60 } },
        },
        material: text120,
        quantity: text60,
        notes: { type: "array", maxItems: 6, items: text120 },
      },
    },
  },
};

/** 도면 값은 고치거나 계산하지 않고 그대로 옮긴다. 치수가 하나도 없으면 못 읽은 것으로 본다 */
export function parseDrawing(content: string): DrawingFacts | "not-drawing" | null {
  const j = readJson(content);
  if (!j) return null;
  if (j.kind === "photo" || j.kind === "other") return "not-drawing";
  if (j.kind !== "drawing" || !Array.isArray(j.dims)) return null;
  const str = (v: unknown) => (typeof v === "string" || typeof v === "number" ? maskContacts(String(v).trim().slice(0, 120)) : "");
  const dims = (j.dims as Record<string, unknown>[])
    .map((d) => ({ part: str(d?.part) || "위치 확인 필요", value: str(d?.value) }))
    .filter((d) => /\d/.test(d.value))
    .slice(0, 24);
  if (!dims.length) return null;
  return {
    rows: [{ part: "품명", value: str(j.name) }, { part: "모 재질", value: str(j.material) }, { part: "수량", value: str(j.quantity) }, ...dims],
    notes: (Array.isArray(j.notes) ? j.notes : []).map(str).filter(Boolean).slice(0, 6),
    checked: false,
  };
}

/** 실패하면 빈 문자열 — 부르는 쪽은 규칙만으로 이어 간다 */
async function chat(model: string, messages: unknown[], timeout: number, format: object, temperature: number): Promise<string> {
  const key = process.env.HASA_API_KEY?.trim();
  if (!key) return "";
  try {
    const r = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, temperature, max_tokens: 2500, messages, response_format: format }),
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

export const consultWithHasa = async (system: string, messages: ChatMessage[]) =>
  parseAnswer(await chat(TEXT_MODEL, [{ role: "system", content: system }, ...messages], 45000, ANSWER_FORMAT, 0.2));

const readImage = (model: string, prompt: string, dataUrl: string, format: object) =>
  chat(model, [{ role: "user", content: [{ type: "image_url", image_url: { url: dataUrl } }, { type: "text", text: prompt }] }], 30000, format, 0);

export const readPhotoWithHasa = async (prompt: string, dataUrl: string) => parsePhoto(await readImage(PHOTO_MODEL, prompt, dataUrl, PHOTO_FORMAT));
export const readDrawingWithHasa = async (prompt: string, dataUrl: string) => parseDrawing(await readImage(DRAWING_MODEL, prompt, dataUrl, DRAWING_FORMAT));
