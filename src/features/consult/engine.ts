// 대화형 상담 (순수 함수). 답변은 AI가 쓰고(expertTurn), AI에 연결하지 못하면 정해진 질문으로 이어 간다(nextTurn).
// - 도면에 있는 값은 묻지 않고, 빠진 것만 묻는다. 읽은 값은 고객이 원본과 확인한다.
// - 재질은 대표가 정한다. AI의 재질 의견은 '대표 검토용 초안'에만 남긴다.
// - 가격 액수·납기·인증은 말하지 않는다. 가격을 거듭 물으면 더 캐묻지 않고 대표에게 물어볼 글로 정리한다.
import { company } from "@/data/company";
import { materials } from "@/data/materials";
import { CONCERNS, draftMaterial, refineByConcern } from "./materialAdvice";
import { decodeMaterial } from "./materialCode";
import { ASKS, type Ask, type ChatMessage, type ConsultState, type ConsultTurn, type DrawingFacts, type ExpertAnswer, type PhotoFacts } from "./types";

const PRICE = /가격|얼마(?!나\s*(걸|오래|빨리|자주))|견적|단가|비용|금액|최저가/;
const MATERIAL = /재질|소재|추천|(무슨|어떤)\s*(모|솔|털|브러쉬|브러시)|(뭐|뭘|무엇|어떤\s*게|어느\s*게)[^.?]*(좋|낫|나은|써야|만들)/;
const UNKNOWN = /모르|몰라|글쎄|아직\s*(안|못)|미정|나중에|없어|없습니다/;
const QUANTITY = /(\d[\d,]*)\s*(개|ea|본|롤|세트|장)(?![가-힣]*월)/i;
const SIZE =
  /(?:(?:φ|Ø|파이|외경|지름|길이|폭|내경)\s*)?\d+(?:\.\d+)?\s*[*x×]\s*\d+(?:\.\d+)?(?:\s*(?:mm|cm|m|미터))?|(?:φ|Ø|파이|외경|지름|길이|폭|내경)\s*(?:은|는|이|가)?\s*\d+(?:\.\d+)?\s*(?:mm|cm|미리|센치|센티|미터|m)?|\d+(?:\.\d+)?\s*(?:파이|mm|cm|미리|센치|센티|미터)/gi;

export const asksPrice = (text: string) => PRICE.test(text);

/** 연락처는 AI에 보내기 전에 지운다 */
export const maskContacts = (text: string) =>
  text.replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "(메일 삭제)").replace(/(?:\+82[-\s]?|0)\d{1,2}[-.\s]?\d{3,4}[-.\s]?\d{4}/g, "(전화번호 삭제)");

function readByRule(text: string) {
  const q = text.match(QUANTITY);
  return {
    quantity: q ? `${q[1]}${/ea/i.test(q[2]) ? "개" : q[2]}` : "",
    size: [...text.matchAll(SIZE)].map((m) => m[0].trim()).join(", "),
    material: materials.find((m) => text.toLowerCase().includes(m.name.toLowerCase()) || (m.id === "nylon" && text.includes("나일론")))?.name ?? "",
  };
}

/** AI가 고객이 하지 않은 말을 채워 넣지 못하게: 숫자는 모두, 낱말은 하나라도 고객 말에 있어야 받는다 */
export function grounded(value: string | undefined, text: string): string {
  const v = (value ?? "").trim().slice(0, 80);
  if (!v || UNKNOWN.test(v)) return "";
  const said: string[] = text.match(/\d+/g) ?? [];
  if ((v.match(/\d+/g) ?? []).some((n) => !said.includes(n))) return "";
  const words = v.split(/[\s,·]+/).filter(Boolean);
  return words.some((w) => text.includes(w) || (w.length >= 2 && text.includes(w.slice(0, 2)))) ? v : "";
}

const AMOUNT = /\d[\d,.]*\s*(?:원|만\s*원|천\s*원|백\s*원)|몇\s*(?:백|천|만|십만)\s*원|[일이삼사오육칠팔구십백천]+만\s*원/;
const PROMISE = /(?:납기|제작|배송|납품)[^.\n]*\d+\s*(?:일|주|개월)|\d+\s*(?:일|주|개월)[^.\n]*(?:납품|제작|배송|완성)|인증을?\s*(?:받|보유)/;
const MATERIAL_NAME = /PP|PBT|PA\d|나일론|nylon|돈모|와이어|항균모|연마사/i;
const RECOMMEND = /추천|권해|권합|권장|적합|알맞|제격|좋습니다|낫습니다|유리합니다|쓰시면|쓰세요/;
/** 아직 보내지 않았는데 접수된 것처럼 들리는 말 */
const AS_IF_SENT = /(?:보내|전달해?|접수해?)\s*드리(?:겠|니|며|고)|전달하겠|접수(?:되었|됐|했|하겠)|(?:검토|제작)에\s*(?:들어|반영하겠)/;
/** 회사가 책임질 수 없거나 대표가 정할 일인 문장: 가격 액수, 납기, 인증, 접수 약속, 재질 권유 */
const blocked = (x: string) => AMOUNT.test(x) || PROMISE.test(x) || AS_IF_SENT.test(x) || (MATERIAL_NAME.test(x) && RECOMMEND.test(x));

/** AI 답변에서 막을 문장만 빼고 그대로 내보낸다 */
export function cleanReply(reply: string): string {
  return reply
    .replace(/\*\*|__|^#+\s*/gm, "")
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/[^\S\n]+•\s*/g, "\n• ")
    .split("\n")
    .map((line) => (line.match(/.*?(?:[.!?](?=\s|$)|$)/g) ?? []).filter((x) => x && !blocked(x)).join("").trim())
    .filter((line) => line && line !== "•")
    .join("\n")
    .slice(0, 1500);
}

const rowOf = (d: DrawingFacts | null, part: string) => d?.rows.find((r) => r.part === part)?.value.trim() ?? "";
/** 도면에 적힌 모 재질 기호를 쉬운 말로 푼 것. 모르는 표기면 "" */
export const materialMeaning = (d: DrawingFacts | null) => decodeMaterial(rowOf(d, "모 재질")).join(" / ");
const hasDims = (d: DrawingFacts | null) => Boolean(d?.rows.some((r) => !["품명", "모 재질", "수량"].includes(r.part) && r.value.trim()));
/** 대화나 도면으로 이미 아는가 */
const knows = (s: ConsultState, k: Ask) => Boolean(s[k] || (k === "quantity" && rowOf(s.drawing, "수량")) || (k === "size" && hasDims(s.drawing)));

/** AI가 답한 차례. 답이 남지 않으면 null → 규칙으로 이어 간다 */
export function expertTurn(prev: ConsultState, text: string, history: ChatMessage[], ai: ExpertAnswer): ConsultTurn | null {
  const reply = cleanReply(ai.reply);
  if (!reply) return null;
  const s: ConsultState = { ...prev, asked: { ...prev.asked }, pending: "" };
  const said = [...history.filter((m) => m.role === "user").map((m) => m.content), text].join("\n");
  const rule = readByRule(text);
  const found = {
    use: grounded(ai.use, said),
    env: grounded(ai.env, said),
    size: rule.size || grounded(ai.size, said),
    quantity: rule.quantity || grounded(ai.quantity, said),
    due: grounded(ai.due, said),
    problem: grounded(ai.problem, said),
    material: grounded(ai.material, said),
  };
  for (const k of Object.keys(found) as (keyof typeof found)[]) if (found[k]) s[k] = found[k];
  const fixed = prev.photo ? correctedShape(text) : "";
  if (fixed && prev.photo) s.photo = { ...prev.photo, shape: fixed };
  const advice = ai.advice.trim();
  if (advice && !AMOUNT.test(advice)) s.advice = advice.slice(0, 300);
  s.wantsPrice ||= asksPrice(text);
  s.done = Boolean(s.drawing) || s.wantsPrice || knownOf(s).length >= 3;
  return { state: s, messages: [reply], choices: [] };
}

/** 사진·도면에서 읽은 내용을 AI에게 전하는 글 */
export const photoNote = (f: PhotoFacts) =>
  `[사진을 올렸습니다] ${[f.shape, f.bristle && `모: ${f.bristle}`, f.mount && `고정 부분: ${f.mount}`, f.wear && `상태: ${f.wear}`].filter(Boolean).join(", ")}`;
export const DRAWING_NOTE = "[도면을 올렸습니다] 읽은 값은 [도면에서 읽은 값]에 있습니다. 도면에 없는 것 가운데 제작에 가장 필요한 것 하나만 물어 주세요.";

/** 도면을 상담에 붙인다. 도면에 쓰는 곳이 적혀 있으면(지금은 컨베이어만) 다시 묻지 않게 채운다 */
export const withDrawing = (prev: ConsultState, d: DrawingFacts): ConsultState => ({
  ...prev,
  drawing: d,
  use: prev.use || (/컨베이어|conveyor/i.test([rowOf(d, "품명"), ...d.notes].join(" ")) ? "컨베이어 (도면에 적힘)" : ""),
});

export const drawingHello = (d: DrawingFacts) =>
  `도면에서 ${d.rows.filter((r) => r.value).length}가지를 읽었습니다. 위의 ‘도면에서 읽은 값’ 표가 원본과 맞는지 확인해 주세요. 틀린 값은 바로 고칠 수 있습니다.`;

const SHAPE_WORDS: [RegExp, string][] = [
  [/롤|원통/, "롤(원통) 모양"],
  [/휠|원판|바퀴/, "휠(원판) 모양"],
  [/컵/, "컵 모양"],
  [/스트립|일자|막대/, "스트립(일자) 모양"],
];
/** "롤 아니고 휠이에요" → 부정한 모양을 뺀 나머지. 애매하면 "" */
function correctedShape(text: string): string {
  if (!/아니|모양|형태|이에요|예요|입니다/.test(text)) return "";
  const rest = text.replace(/(롤|원통|휠|원판|바퀴|컵|스트립|일자|막대)\S*\s*(모양|형태)?\S*\s*(이|가)?\s*아니\S*/g, "");
  const hits = SHAPE_WORDS.filter(([re]) => re.test(rest));
  return hits.length === 1 ? hits[0][1] : "";
}

const QUESTION: Record<Ask, string> = {
  use: "무엇을 닦거나 다듬는 데 쓰시나요? 예: 무 세척, 버스 세차, 철판 녹 제거",
  env: "물이나 세제, 뜨거운 열이 닿나요? 회전수를 아시면 함께 적어 주세요.",
  problem: "지금 쓰는 브러쉬에서 가장 신경 쓰이는 점은 무엇인가요?",
  size: "도면이나 사진이 있으면 올려 주세요. 없으면 대략적인 크기만 적어도 됩니다.",
  quantity: "몇 개쯤 필요하신가요?",
};
const SIZE_AFTER_PHOTO = "사진만으로는 치수를 알 수 없습니다. 길이와 지름만 대략 알려 주세요. 예: 길이 60cm, 지름 10cm";
const CHOICES: Partial<Record<Ask, string[]>> = {
  env: ["물만 닿아요", "환경은 잘 모르겠어요"],
  problem: CONCERNS,
  size: ["크기는 잘 모르겠어요"],
  quantity: ["수량은 아직 모르겠어요"],
};

/** 다음 질문을 하나 고르거나, 물을 게 없으면 정리하고 끝낸다 */
function advance(s: ConsultState, messages: string[], again: Ask | "" = "", stop = false): ConsultTurn {
  const next = stop ? undefined : ASKS.find((f) => !knows(s, f) && ((s.asked[f] ?? 0) === 0 || (f === again && s.asked[f] === 1)));
  if (next) {
    s.asked[next] = (s.asked[next] ?? 0) + 1;
    s.pending = next;
    s.done = Boolean(s.drawing);
    messages.push(next === "size" && s.photo ? SIZE_AFTER_PHOTO : QUESTION[next]);
    return { state: s, messages, choices: CHOICES[next] ?? [] };
  }
  s.pending = "";
  s.done = true;
  messages.push(
    s.wantsPrice
      ? "모르는 것이 있어도 괜찮습니다. 지금 아는 내용으로 대표에게 대략적인 가격대를 묻는 글을 만들었습니다. 카카오톡이나 메일로 보내 주세요."
      : "제작 검토에 필요한 내용을 정리했습니다. 정리된 글을 카카오톡이나 메일로 보내 주세요.",
  );
  return { state: s, messages, choices: [] };
}

/** AI에 연결하지 못했을 때: 정해진 안내와 질문으로 이어 간다 */
export function nextTurn(prev: ConsultState, text: string): ConsultTurn {
  const s: ConsultState = { ...prev, asked: { ...prev.asked } };
  const price = asksPrice(text);
  const material = MATERIAL.test(text);
  const found = { use: "", env: "", problem: "", ...readByRule(text) };
  const isQuestion = /[?？]\s*$/.test(text) || price || material;
  const p = prev.pending;
  // 사진 모양을 잘못 읽었으면 고객 말로 바로잡는다
  const fixed = prev.photo ? correctedShape(text) : "";
  if (fixed && prev.photo) s.photo = { ...prev.photo, shape: fixed };

  // 방금 물어본 것에 대한 답이면 고객 말을 그대로 적는다
  if (p && !found[p] && !isQuestion && !fixed && !UNKNOWN.test(text) && (p !== "quantity" || /\d|[한두세네열]\s*개/.test(text)) && (p !== "size" || !/사진|도면/.test(text)))
    found[p] = text.trim().slice(0, 80);

  const learned = Object.values(found).some(Boolean);
  for (const k of Object.keys(found) as (keyof typeof found)[]) if (found[k]) s[k] = found[k];
  s.advice = draftMaterial(`${s.use} ${s.problem} ${text}`) || s.advice;

  const messages: string[] = [];
  if (material) messages.push("재질은 사용 목적과 환경을 보고 대표가 직접 정해 제안합니다. 판단에 필요한 것부터 여쭤보겠습니다.");
  if (price && !prev.wantsPrice)
    messages.push("맞춤 제작은 맞춤 정장처럼 치수와 쓰임새에 맞춰 새로 만듭니다. 그래서 이름이 같은 브러쉬라도 크기와 모의 양에 따라 가격이 달라집니다.");
  const insisting = price && prev.wantsPrice && !learned && !material;
  if (price) s.wantsPrice = true;
  if (found.problem) {
    const more = refineByConcern(found.problem);
    if (more) messages.push(more);
  }
  if (fixed) messages.push(`알려 주셔서 감사합니다. ${fixed}으로 고쳐 적었습니다.`);
  if (!messages.length && isQuestion) messages.push("그 부분은 대표가 확인하고 답해야 정확합니다. 문의글을 보낼 때 함께 적어 주세요.");
  return advance(s, messages, isQuestion || learned || fixed ? p : "", insisting);
}

/** 사진을 받은 뒤(규칙): 보이는 것을 말하고, 사진으로 알 수 없는 것만 이어서 묻는다 */
export function photoTurn(prev: ConsultState, facts: PhotoFacts | null | "not-brush"): ConsultTurn {
  const s: ConsultState = { ...prev, asked: { ...prev.asked } };
  if (facts === "not-brush")
    return { state: s, messages: ["사진에서 브러쉬를 찾지 못했습니다. 브러쉬 전체가 보이게 다시 찍어 올려 주세요. 글로 설명하셔도 됩니다."], choices: [] };
  if (!facts) return { state: s, messages: ["사진을 읽지 못했습니다. 잠시 뒤 다시 올리거나, 사진은 카카오톡으로 보내고 여기서는 글로 이어 가 주세요."], choices: [] };
  s.photo = facts;
  if (!s.size) s.asked.size = 0;
  const seen = [facts.shape, facts.bristle && `모: ${facts.bristle}`, facts.mount && `고정 부분: ${facts.mount}`, facts.wear && `상태: ${facts.wear}`].filter(Boolean);
  return advance(s, [`사진에서 확인한 내용입니다.\n${seen.map((x) => `• ${x}`).join("\n")}\n다르게 보인 부분이 있으면 말씀해 주세요.`]);
}

/** 도면을 받은 뒤(규칙) */
export function drawingTurn(prev: ConsultState, facts: DrawingFacts | null | "not-drawing"): ConsultTurn {
  const s: ConsultState = { ...prev, asked: { ...prev.asked } };
  if (facts === "not-drawing") return { state: s, messages: ["치수가 적힌 도면으로 보이지 않습니다. 실물 사진이면 ‘사진 올리기’를 눌러 주세요."], choices: [] };
  if (!facts)
    return { state: s, messages: ["도면을 읽지 못했습니다. 잠시 뒤 다시 올리거나, 크기와 수량을 글로 적어 주세요. 원본 도면은 카카오톡이나 메일로 보내시면 됩니다."], choices: [] };
  return { ...advance(withDrawing(s, facts), [drawingHello(facts)]), newDrawing: true };
}

const LABEL = {
  use: "쓰는 곳",
  env: "사용 환경",
  problem: "신경 쓰이는 점",
  size: "크기",
  quantity: "수량",
  material: "고객이 말한 소재",
  due: "희망 시기",
} as const;

/** 대화와 사진으로 확인한 것 (도면 값은 따로 보여 준다) */
export const knownOf = (s: ConsultState): [string, string][] => [
  ...(Object.keys(LABEL) as (keyof typeof LABEL)[]).filter((k) => s[k]).map((k): [string, string] => [LABEL[k], s[k]]),
  ...(s.photo ? [["사진 확인", [s.photo.shape, s.photo.bristle, s.photo.mount, s.photo.wear].filter(Boolean).join(" / ")] as [string, string]] : []),
];
export const missingOf = (s: ConsultState) => ASKS.filter((f) => !knows(s, f)).map((f) => LABEL[f]);

const list = (rows: [string, string][]) => rows.map(([k, v]) => `- ${k}: ${v}`);

/** 고객이 회사에 보내는 글 */
export function buildRequest(s: ConsultState): string {
  const missing = missingOf(s);
  const known = knownOf(s);
  const d = s.drawing;
  return [
    `[${company.nameKo} ${d ? "도면 제작 검토 의뢰" : s.wantsPrice ? "가격대 문의" : "제작 문의"}]`,
    ...(d
      ? [
          "",
          `■ 도면에서 읽은 값 (${d.checked ? "고객이 원본과 확인함" : "AI가 읽은 값, 원본과 확인 전"})`,
          ...list(d.rows.filter((r) => r.value.trim()).map((r) => [r.part || "항목", r.value])),
          ...(materialMeaning(d) ? [`- 재질 표기 풀이: ${materialMeaning(d)}`] : []),
          ...d.notes.map((n) => `- 도면 요구사항: ${n}`),
        ]
      : []),
    ...(known.length ? ["", "■ 상담에서 확인한 내용", ...list(known)] : []),
    ...(missing.length ? ["", `■ 아직 확인하지 못한 것: ${missing.join(", ")}`] : []),
    "",
    s.wantsPrice ? "확정 견적이 아니라 대략적인 가격대를 알고 싶습니다. 조건에 따라 달라지는 점은 이해하고 있습니다." : "제작 검토를 부탁드립니다.",
    ...(d ? ["원본 도면을 함께 첨부합니다. 제작은 원본 도면을 기준으로 해 주세요."] : s.photo ? ["사진은 이 글과 함께 첨부합니다."] : []),
    "회신받을 연락처: ",
  ].join("\n");
}

/** 대표만 보는 초안: AI 의견과 확인할 것. 고객이 보내는 글에는 들어가지 않는다 */
export function buildReview(s: ConsultState): string {
  const missing = missingOf(s);
  return [
    "[대표 검토용 초안 · AI가 작성, 검토 전]",
    ...(materialMeaning(s.drawing) ? [`- 도면 지정 재질: ${rowOf(s.drawing, "모 재질")} (${materialMeaning(s.drawing)})`] : []),
    `- 소재 의견: ${s.advice || "아직 없음 (쓰는 곳과 환경을 더 들어야 합니다)"}`,
    `- 고객에게 더 확인할 것: ${missing.join(", ") || "없음"}`,
    ...(s.drawing && !s.drawing.checked ? ["- 주의: 도면에서 읽은 값을 고객이 아직 확인하지 않았습니다."] : []),
    ...(s.wantsPrice ? ["- 가격 회신: 비슷한 제작 기준으로 개당 약 ______원 ~ ______원 (확정 견적 아님)"] : []),
    "최종 소재와 구조는 대표가 정합니다.",
  ].join("\n");
}
