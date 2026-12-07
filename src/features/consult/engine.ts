// 대화형 상담 규칙 (순수 함수). 고객 말 이해만 AI가 돕고, 질문 순서·가격 안내·종료는 여기서 정한다.
// - 가격은 회사가 적어 둔 참고 가격표에 있을 때만 말한다. 없으면 지어내지 않고 대표에게 물어볼 글을 만든다.
// - 소재를 묻거나 추천하지 않는다. 고객이 먼저 말한 소재만 기록한다.
// - 질문은 최대 3가지. 고객이 가격을 거듭 물으면 더 캐묻지 않고 아는 만큼으로 정리한다.
import { company } from "@/data/company";
import { materials } from "@/data/materials";
import { FIELDS, type ConsultState, type ConsultTurn, type Extraction, type Field, type PriceGuide } from "./types";

const PRICE = /가격|얼마(?!나\s*(걸|오래|빨리|자주))|견적|단가|비용|금액|최저가/;
const UNKNOWN = /모르|몰라|글쎄|아직\s*(안|못)|미정/;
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
    material: materials.find((m) => text.toLowerCase().includes(m.name.toLowerCase()))?.name ?? "",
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

/** AI 답변은 공감·감사 문장만 내보낸다. 회사를 대신한 약속(제작 가능·확인하겠다), 가격·기간, 소재 추천, 질문은 뺀다 */
export function safeReply(reply: string | undefined): string {
  const names = materials.map((m) => m.name).join("|").replace(/[()]/g, "\\$&");
  const banned = new RegExp(
    `\\d|[?？]|만\\s*원|무료|할인|저렴|비싸|보장|최고|유일|추천|권장|적합|좋습니다|가능|드리|드릴|하겠|할 수|소재|재질|${names}`,
    "i",
  );
  const kept = (reply ?? "").match(/[^.!?？\n]+[.!?？]?/g)?.map((s) => s.trim()).filter((s) => /(군요|네요|감사합니다)[.!]?$/.test(s) && !banned.test(s)) ?? [];
  return kept.slice(0, 2).join(" ").slice(0, 160);
}

const QUESTION: Record<Field, string> = {
  use: "무엇을 닦거나 다듬는 데 쓰시나요? 예: 무 세척, 버스 세차, 철판 녹 제거",
  size: "크기는 어느 정도인가요? 정확하지 않아도 됩니다. 지금 쓰는 브러쉬가 있으면 ‘사진 있음’이라고만 적어 주세요.",
  quantity: "몇 개쯤 필요하신가요?",
};

const won = (n: number) => new Intl.NumberFormat("ko-KR").format(n);

export function findPrice(s: ConsultState, guides: PriceGuide[]): PriceGuide | undefined {
  const qty = Number((s.quantity.match(/\d[\d,]*/)?.[0] ?? "").replace(/,/g, ""));
  if (!qty) return undefined;
  const text = `${s.use} ${s.size} ${s.material}`;
  return guides.find((g) => g.keywords.every((k) => text.includes(k)) && qty >= g.minQty && qty <= g.maxQty);
}

export function nextTurn(prev: ConsultState, text: string, ai: Extraction = {}, guides: PriceGuide[] = []): ConsultTurn {
  const s: ConsultState = { ...prev, asked: { ...prev.asked } };
  const price = asksPrice(text);
  const rule = readByRule(text);
  const found = {
    use: grounded(ai.use, text),
    size: rule.size || grounded(ai.size, text),
    quantity: rule.quantity || grounded(ai.quantity, text),
    due: grounded(ai.due, text),
    problem: grounded(ai.problem, text),
    material: rule.material,
  };
  const isQuestion = /[?？]\s*$/.test(text) || price;

  // 방금 물어본 것에 대한 답을 AI가 못 읽었으면 고객 말을 그대로 적는다
  const p = prev.pending;
  if (p && !found[p] && !isQuestion && !UNKNOWN.test(text) && (p !== "quantity" || /\d|[한두세네열]\s*개/.test(text))) found[p] = text.trim().slice(0, 80);

  const learned = Object.values(found).some(Boolean);
  for (const k of ["use", "size", "quantity", "due", "problem", "material"] as const) if (found[k]) s[k] = found[k];

  const messages: string[] = [];
  const insisting = price && prev.wantsPrice && !learned;
  if (price && !prev.wantsPrice) {
    const what = [s.material, s.quantity].filter(Boolean).join(" ");
    messages.push(
      `대략적인 가격대가 궁금하시군요. 맞춤 제작은 맞춤 정장처럼 치수와 쓰임새에 맞춰 새로 만듭니다. 그래서 ${what ? `같은 ‘${what}’라도` : "이름이 같은 브러쉬라도"} 크기와 모의 양에 따라 가격이 달라집니다. 아는 만큼만 알려 주시면, 대표가 가격대를 바로 가늠할 수 있게 정리해 드립니다.`,
    );
  } else if (!price) {
    const reply = safeReply(ai.reply);
    if (reply) messages.push(reply);
    else if (isQuestion) messages.push("그 부분은 대표가 확인하고 답해야 정확합니다. 문의글을 보낼 때 함께 적어 주세요.");
  }
  if (price) s.wantsPrice = true;

  // 다음 질문: 모르는 항목은 한 번만 묻는다 (되묻거나 다른 이야기로 답한 경우에만 한 번 더)
  const next = insisting
    ? undefined
    : FIELDS.find((f) => !s[f] && ((s.asked[f] ?? 0) === 0 || ((isQuestion || learned) && f === p && s.asked[f] === 1)));
  if (next) {
    s.asked[next] = (s.asked[next] ?? 0) + 1;
    s.pending = next;
    s.done = false;
    messages.push(QUESTION[next]);
    return { state: s, messages };
  }

  s.pending = "";
  s.done = true;
  const g = s.wantsPrice ? findPrice(s, guides) : undefined;
  if (g)
    messages.push(
      `회사 참고 가격대는 개당 ${won(g.low)}~${won(g.high)}원입니다. (기준: ${g.basis}) 조건에 따라 달라지며, 확정 견적은 대표가 확인한 뒤 드립니다.`,
    );
  else if (s.wantsPrice) messages.push("정확한 치수를 몰라도 괜찮습니다. 지금 아는 내용으로 대표에게 대략적인 가격대를 묻는 글을 만들었습니다. 정리된 글을 카카오톡이나 메일로 보내 주세요.");
  else messages.push("상담에 필요한 내용을 정리했습니다. 정리된 글을 카카오톡이나 메일로 보내 주세요.");
  return { state: s, messages };
}

const LABEL: Record<Field | "material" | "due" | "problem", string> = { use: "쓰는 곳", size: "크기", quantity: "수량", material: "고객이 말한 소재", due: "희망 시기", problem: "지금 겪는 문제" };

export const knownOf = (s: ConsultState): [string, string][] =>
  (["use", "size", "quantity", "material", "problem", "due"] as const).filter((k) => s[k]).map((k) => [LABEL[k], s[k]]);
export const missingOf = (s: ConsultState) => FIELDS.filter((f) => !s[f]).map((f) => LABEL[f]);

/** 고객이 회사에 보내는 글 */
export function buildRequest(s: ConsultState): string {
  const missing = missingOf(s);
  return [
    `[${company.nameKo} ${s.wantsPrice ? "가격대 문의" : "제작 문의"}]`,
    ...knownOf(s).map(([k, v]) => `- ${k}: ${v}`),
    ...(missing.length ? [`- 아직 모름: ${missing.join(", ")}`] : []),
    "",
    s.wantsPrice
      ? "확정 견적이 아니라 대략적인 가격대를 알고 싶습니다. 조건에 따라 달라지는 점은 이해하고 있습니다."
      : "제작 상담을 받고 싶습니다.",
    "회신받을 연락처: ",
  ].join("\n");
}

/** 대표가 숫자만 채워 보내는 답장 틀 */
export function buildAnswerForm(s: ConsultState): string {
  const what = [s.material, s.use, s.size, s.quantity].filter(Boolean).join(" / ") || "문의하신 브러쉬";
  const missing = missingOf(s);
  return [
    `안녕하세요, ${company.nameKo}입니다.`,
    `문의 내용: ${what}`,
    "",
    "비슷한 제작 기준으로 개당 약 ______원 ~ ______원 정도입니다.",
    "크기와 모의 양에 따라 달라지며, 확정 견적은 아닙니다.",
    "",
    missing.length ? `정확한 견적을 위해 ${missing[0]}만 먼저 알려 주세요. (사진도 좋습니다)` : "사진이나 도면을 보내 주시면 정확한 견적을 드리겠습니다.",
  ].join("\n");
}
