// 시험용 대화형 상담 API — 개발 서버 전용 (next.config.ts의 pageExtensions 참고). 대화는 저장하지 않는다.
import { readFile } from "node:fs/promises";
import { buildAnswerForm, buildRequest, expertTurn, maskContacts, nextTurn, photoNote, photoTurn } from "@/features/consult/engine";
import { expertPrompt } from "@/features/consult/expertPrompt";
import { PHOTO_PROMPT } from "@/features/consult/photoPrompt";
import { ASKS, emptyState, type ChatMessage, type ConsultResponse, type ConsultState, type ConsultTurn, type PriceGuide } from "@/features/consult/types";
import { consultWithHasa, readPhotoWithHasa } from "@/services/hasaProvider";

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

/** 앞 대화 (최근 16개). AI가 맥락을 기억하고 답하게 함께 보낸다 */
function readHistory(v: unknown): ChatMessage[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(-16)
    .filter((m): m is ChatMessage => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim() !== "")
    .map((m) => ({ role: m.role, content: maskContacts(m.content.slice(0, 1500)) }));
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { text?: unknown; photo?: unknown; state?: unknown; history?: unknown } | null;
  const prev = readState(body?.state);
  const history = readHistory(body?.history);
  const guides = await loadGuides();

  if (body?.photo !== undefined) {
    const url = body.photo;
    if (typeof url !== "string" || url.length > 2_000_000 || !/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(url))
      return Response.json({ error: "사진 형식이 맞지 않습니다." }, { status: 400 });
    const facts = await readPhotoWithHasa(PHOTO_PROMPT, url);
    if (!facts || facts === "not-brush") return reply(photoTurn(prev, facts, guides), facts ? "ai" : "rules");
    const seen = { ...prev, photo: facts };
    const note = photoNote(facts);
    const ai = await consultWithHasa(expertPrompt(seen), [...history, { role: "user", content: note }]);
    // 사진 설명은 고객이 한 말이 아니므로 정리 항목의 근거로 쓰지 않는다
    const turn = ai && expertTurn(seen, "", history, ai, guides);
    return turn ? reply(turn, "ai") : reply(photoTurn(prev, facts, guides), "rules");
  }

  const text = typeof body?.text === "string" ? maskContacts(body.text.trim()) : "";
  if (!text || text.length > 500) return Response.json({ error: "1~500자로 적어 주세요." }, { status: 400 });
  const ai = await consultWithHasa(expertPrompt(prev), [...history, { role: "user", content: text }]);
  const turn = ai && expertTurn(prev, text, history, ai, guides);
  return turn ? reply(turn, "ai") : reply(nextTurn(prev, text, guides), "rules");
}
