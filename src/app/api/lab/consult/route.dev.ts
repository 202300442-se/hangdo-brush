// 시험용 대화형 상담 API — 개발 서버 전용 (next.config.ts의 pageExtensions 참고). 대화는 저장하지 않는다.
import { readFile } from "node:fs/promises";
import { buildAnswerForm, buildRequest, maskContacts, nextTurn } from "@/features/consult/engine";
import { systemPrompt } from "@/features/consult/prompt";
import { emptyState, FIELDS, type ConsultResponse, type ConsultState, type PriceGuide } from "@/features/consult/types";
import { extractWithHasa } from "@/services/hasaProvider";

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
    asked: Object.fromEntries(FIELDS.map((f) => [f, Number(a[f]) || 0])),
    pending: FIELDS.find((f) => f === o.pending) ?? "",
  };
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { text?: unknown; state?: unknown } | null;
  const text = typeof body?.text === "string" ? maskContacts(body.text.trim()) : "";
  if (!text || text.length > 500) return Response.json({ error: "1~500자로 적어 주세요." }, { status: 400 });

  const prev = readState(body?.state);
  const ai = await extractWithHasa(systemPrompt(prev), text);
  const turn = nextTurn(prev, text, ai ?? {}, await loadGuides());
  const out: ConsultResponse = { ...turn, mode: ai ? "ai" : "rules", request: buildRequest(turn.state), answerForm: buildAnswerForm(turn.state) };
  return Response.json(out, { headers: { "Cache-Control": "no-store" } });
}
