// 도면 접수·제작 상담 API. 심사용 코드를 넣은 사람만 쓴다. 대화·도면·사진은 저장하지 않는다.
import { asksPrice, DRAWING_NOTE, drawingHello, drawingTurn, expertTurn, maskContacts, nextTurn, photoNote, photoTurn } from "@/features/consult/engine";
import { DRAWING_PROMPT } from "@/features/consult/drawingPrompt";
import { expertPrompt } from "@/features/consult/expertPrompt";
import { PHOTO_PROMPT } from "@/features/consult/photoPrompt";
import { ASKS, emptyState, type ChatMessage, type ConsultResponse, type ConsultState, type ConsultTurn, type DrawingFacts } from "@/features/consult/types";
import { allow, hasAccess, json } from "@/services/consultAccess";
import { consultWithHasa, readDrawingWithHasa, readPhotoWithHasa } from "@/services/hasaProvider";

export const maxDuration = 90;

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const cut = (v: unknown, n: number) => (typeof v === "string" ? maskContacts(v.slice(0, n)) : "");

function readDrawing(v: unknown): DrawingFacts | null {
  if (!v || typeof v !== "object") return null;
  const d = obj(v);
  const rows = (Array.isArray(d.rows) ? d.rows : []).slice(0, 30).map((r) => ({ part: cut(obj(r).part, 60), value: cut(obj(r).value, 60) }));
  return { rows, notes: (Array.isArray(d.notes) ? d.notes : []).slice(0, 6).map((n) => cut(n, 60)).filter(Boolean), checked: d.checked === true };
}

/** 브라우저가 들고 있던 상담 내용을 길이와 형식만 확인해 받는다 */
function readState(v: unknown): ConsultState {
  const o = obj(v);
  const ph = o.photo ? obj(o.photo) : null;
  const asked = obj(o.asked);
  return {
    ...emptyState,
    use: cut(o.use, 80),
    env: cut(o.env, 80),
    size: cut(o.size, 80),
    quantity: cut(o.quantity, 80),
    material: cut(o.material, 80),
    due: cut(o.due, 80),
    problem: cut(o.problem, 80),
    wantsPrice: o.wantsPrice === true,
    advice: cut(o.advice, 300),
    photo: ph ? { shape: cut(ph.shape, 40), bristle: cut(ph.bristle, 40), mount: cut(ph.mount, 40), wear: cut(ph.wear, 40) } : null,
    drawing: readDrawing(o.drawing),
    asked: Object.fromEntries(ASKS.map((f) => [f, Number(asked[f]) || 0])),
    pending: ASKS.find((f) => f === o.pending) ?? "",
    done: o.done === true,
  };
}

/** 앞 대화 (최근 16개). AI가 맥락을 기억하고 답하게 함께 보낸다 */
function readHistory(v: unknown): ChatMessage[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(-16)
    .filter((m): m is ChatMessage => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim() !== "")
    .map((m) => ({ role: m.role, content: maskContacts(m.content.slice(0, 1500)) }));
}

const reply = (turn: ConsultTurn, mode: ConsultResponse["mode"]) => json({ ...turn, mode } satisfies ConsultResponse);
const isImage = (u: unknown): u is string => typeof u === "string" && u.length <= 3_000_000 && /^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(u);

export async function POST(req: Request) {
  if (!hasAccess(req)) return json({ error: "심사용 코드를 다시 넣어 주세요." }, 401);
  // HASA 개발키는 1분에 10번까지다
  if (!allow("turn", 8, 60_000)) return json({ error: "지금 이용이 많습니다. 1분 뒤에 다시 보내 주세요." }, 429);
  const body = obj(await req.json().catch(() => null));
  const prev = readState(body.state);
  const history = readHistory(body.history);

  if (body.drawing !== undefined) {
    if (!isImage(body.drawing)) return json({ error: "도면 파일이 맞지 않습니다. JPG나 PNG로 다시 올려 주세요." }, 400);
    const facts = await readDrawingWithHasa(DRAWING_PROMPT, body.drawing);
    if (!facts || facts === "not-drawing") return reply(drawingTurn(prev, facts), facts ? "ai" : "rules");
    const seen = { ...prev, drawing: facts };
    const ai = await consultWithHasa(expertPrompt(seen), [...history, { role: "user", content: DRAWING_NOTE }]);
    const turn = ai && expertTurn(seen, "", history, ai);
    return turn ? reply({ ...turn, messages: [drawingHello(facts), ...turn.messages], newDrawing: true }, "ai") : reply(drawingTurn(prev, facts), "rules");
  }

  if (body.photo !== undefined) {
    if (!isImage(body.photo)) return json({ error: "사진 형식이 맞지 않습니다. JPG나 PNG로 다시 올려 주세요." }, 400);
    const facts = await readPhotoWithHasa(PHOTO_PROMPT, body.photo);
    if (!facts || facts === "not-brush") return reply(photoTurn(prev, facts), facts ? "ai" : "rules");
    const seen = { ...prev, photo: facts };
    const ai = await consultWithHasa(expertPrompt(seen), [...history, { role: "user", content: photoNote(facts) }]);
    // 사진 설명은 고객이 한 말이 아니므로 정리 항목의 근거로 쓰지 않는다
    const turn = ai && expertTurn(seen, "", history, ai);
    return turn ? reply(turn, "ai") : reply(photoTurn(prev, facts), "rules");
  }

  const text = typeof body.text === "string" ? maskContacts(body.text.trim()) : "";
  if (!text || text.length > 500) return json({ error: "1~500자로 적어 주세요." }, 400);
  const ai = await consultWithHasa(expertPrompt(prev, asksPrice(text)), [...history, { role: "user", content: text }]);
  const turn = ai && expertTurn(prev, text, history, ai);
  return turn ? reply(turn, "ai") : reply(nextTurn(prev, text), "rules");
}
