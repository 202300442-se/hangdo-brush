// 시험용 대화형 상담 API — 개발 서버 전용 (next.config.ts의 pageExtensions 참고). 대화는 저장하지 않는다.
import { readFile } from "node:fs/promises";
import { buildAnswerForm, buildRequest, maskContacts, nextTurn, photoTurn } from "@/features/consult/engine";
import { PHOTO_PROMPT, systemPrompt } from "@/features/consult/prompt";
import { ASKS, emptyState, type ConsultResponse, type ConsultState, type ConsultTurn, type PriceGuide } from "@/features/consult/types";
import { extractWithHasa, readPhotoWithHasa } from "@/services/hasaProvider";

async function loadGuides(): Promise<PriceGuide[]> {
  let raw: string;
  try {
    raw = await readFile("price-guide.local.json", "utf8");
  } catch {
    return []; // 가격표가 아직 없음
  }
  try {
    const list = JSON.parse(raw) as PriceGuide[];
    return list.filter((g) => g.keywords?.length > 0 && g.low > 0 && g.high >= g.low && g.maxQty >= g.minQty && g.basis);
  } catch {
    console.error("[consult] price-guide.local.json 형식 오류 — 가격표 없이 진행");
    return [];
  }
}

function readState(v: unknown): ConsultState {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const str = (k: string) => (typeof o[k] === "string" ? (o[k] as string).slice(0, 80) : "");
  const ph = (o.photo && typeof o.photo === "object" ? o.photo : null) as Record<string, unknown> | null;
  const pstr = (k: string) => (typeof ph?.[k] === "string" ? (ph[k] as string).slice(0, 40) : "");
  const a = (o.asked && typeof o.asked === "object" ? o.asked : {}) as Record<string, unknown>;
  return {
    ...emptyState,
    use: str("use"),
    size: str("size"),
    quantity: str("quantity"),
    material: str("material"),
    due: str("due"),
    problem: str("problem"),
    wantsPrice: o.wantsPrice === true,
    wantsMaterial: o.wantsMaterial === true,
    advice: str("advice"),
    photo: ph ? { shape: pstr("shape"), bristle: pstr("bristle"), mount: pstr("mount"), wear: pstr("wear") } : null,
    asked: Object.fromEntries(ASKS.map((f) => [f, Number(a[f]) || 0])),
    pending: ASKS.find((f) => f === o.pending) ?? "",
  };
}

const reply = (turn: ConsultTurn, mode: ConsultResponse["mode"]) => {
  const out: ConsultResponse = { ...turn, mode, request: buildRequest(turn.state), answerForm: buildAnswerForm(turn.state) };
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
};

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { text?: unknown; photo?: unknown; state?: unknown } | null;
  const prev = readState(body?.state);

  if (body?.photo !== undefined) {
    const url = body.photo;
    if (typeof url !== "string" || url.length > 2_000_000 || !/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(url))
      return Response.json({ error: "사진 형식이 맞지 않습니다." }, { status: 400 });
    const facts = await readPhotoWithHasa(PHOTO_PROMPT, url);
    return reply(photoTurn(prev, facts, await loadGuides()), facts ? "ai" : "rules");
  }

  const text = typeof body?.text === "string" ? maskContacts(body.text.trim()) : "";
  if (!text || text.length > 500) return Response.json({ error: "1~500자로 적어 주세요." }, { status: 400 });
  const ai = await extractWithHasa(systemPrompt(prev), text);
  return reply(nextTurn(prev, text, ai ?? {}, await loadGuides()), ai ? "ai" : "rules");
}
