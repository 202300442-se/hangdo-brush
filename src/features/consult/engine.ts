// 대화형 상담 (순수 함수). 답변은 기술 상담 AI가 직접 쓰고(expertTurn), AI에 연결하지 못하면 규칙으로 이어 간다(nextTurn).
// - 재질을 물으면 사진 없이도 1차 후보부터 답한다(materialAdvice.ts). 최종 결정은 대표.
// - 가격은 회사가 적어 둔 참고 가격표에 있을 때만 말한다. 없으면 지어내지 않고 대표에게 물어볼 글을 만든다.
// - 고객이 가격을 거듭 물으면 더 캐묻지 않고 아는 만큼으로 정리한다.
import { company } from "@/data/company";
import { materials } from "@/data/materials";
import { adviseMaterial, CONCERNS, refineByConcern } from "./materialAdvice";
import { ASKS, FIELDS, type Ask, type ChatMessage, type ConsultState, type ConsultTurn, type ExpertAnswer, type Field, type PhotoFacts, type PriceGuide } from "./types";

const PRICE = /가격|얼마(?!나\s*(걸|오래|빨리|자주))|견적|단가|비용|금액|최저가/;
const MATERIAL = /재질|소재|추천|(무슨|어떤)\s*(모|솔|털|브러쉬|브러시)|(뭐|뭘|무엇|어떤\s*게|어느\s*게)[^.?]*(좋|낫|나은|써야|만들)/;
const UNKNOWN = /모르|몰라|글쎄|아직\s*(안|못)|미정|나중에|없어|없습니다/;
const PHOTO = /사진|샘플|실물|도면/;
const QUANTITY = /(\d[\d,]*)\s*(개|ea|본|롤|세트|장)(?![가-힣]*월)/i;
const SIZE =
  /(?:(?:φ|Ø|파이|외경|지름|길이|폭|내경)\s*)?\d+(?:\.\d+)?\s*[*x×]\s*\d+(?:\.\d+)?(?:\s*(?:mm|cm|m|미터))?|(?:φ|Ø|파이|외경|지름|길이|폭|내경)\s*(?:은|는|이|가)?\s*\d+(?:\.\d+)?\s*(?:mm|cm|미리|센치|센티|미터|m)?|\d+(?:\.\d+)?\s*(?:파이|mm|cm|미리|센치|센티|미터)/gi;

export const asksPrice = (text: string) => PRICE.test(text);
export const asksMaterial = (text: string) => MATERIAL.test(text);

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

/** AI 답변은 그대로 내보내되, 회사가 책임질 수 없는 문장(가격 액수·납기·인증)만 뺀다 */
export function cleanReply(reply: string): string {
  return reply
    .replace(/\*\*|__|^#+\s*/gm, "")
    .replace(/^[-*]\s+/gm, "• ")
    .replace(/[^\S\n]+•\s*/g, "\n• ")
    .split("\n")
    .map((line) => {
      const parts = line.match(/.*?(?:[.!?](?=\s|$)|$)/g)?.filter(Boolean) ?? [];
      return parts.filter((x) => !AMOUNT.test(x) && !PROMISE.test(x)).join("").trim();
    })
    .filter((line) => line && line !== "•")
    .join("\n")
    .slice(0, 1500);
}

/** 기술 상담 AI가 답한 차례. 답이 남지 않으면 null → 규칙으로 이어 간다 */
export function expertTurn(prev: ConsultState, text: string, history: ChatMessage[], ai: ExpertAnswer, guides: PriceGuide[] = []): ConsultTurn | null {
  const reply = cleanReply(ai.reply);
  if (!reply) return null;
  const s: ConsultState = { ...prev, asked: { ...prev.asked }, pending: "" };
  const said = [...history.filter((m) => m.role === "user").map((m) => m.content), text].join("\n");
  const rule = readByRule(text);
  const found = {
    use: grounded(ai.use, said),
    size: rule.size || grounded(ai.size, said),
    quantity: rule.quantity || grounded(ai.quantity, said),
    due: grounded(ai.due, said),
    problem: grounded(ai.problem, said),
    material: grounded(ai.material, said),
  };
  for (const k of ["use", "size", "quantity", "due", "problem", "material"] as const) if (found[k]) s[k] = found[k];
  const fixed = prev.photo ? correctedShape(text) : "";
  if (fixed && prev.photo) s.photo = { ...prev.photo, shape: fixed };
  if (ai.advice.trim()) s.advice = ai.advice.trim().slice(0, 60);
  s.wantsPrice ||= asksPrice(text);

  const messages = [reply];
  const g = asksPrice(text) || (s.wantsPrice && !findPrice(prev, guides)) ? findPrice(s, guides) : undefined;
  if (g) messages.push(priceLine(g));
  s.done = s.wantsPrice || knownOf(s).length >= 3;
  return { state: s, messages, choices: [] };
}

const priceLine = (g: PriceGuide) =>
  `회사 참고 가격대는 개당 ${won(g.low)}~${won(g.high)}원입니다. (기준: ${g.basis}) 조건에 따라 달라지며, 확정 견적은 대표가 확인한 뒤 드립니다.`;

/** 사진에서 읽은 내용을 AI에게 전하는 글 */
export const photoNote = (f: PhotoFacts) =>
  `[사진을 올렸습니다] ${[f.shape, f.bristle && `모: ${f.bristle}`, f.mount && `고정 부분: ${f.mount}`, f.wear && `상태: ${f.wear}`].filter(Boolean).join(", ")}`;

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
  problem: "가장 신경 쓰이는 점은 무엇인가요? 여기에 따라 모의 굵기와 촘촘한 정도가 달라집니다.",
  size: "지금 쓰는 브러쉬나 기계가 있으면 ‘사진 올리기’로 보여 주세요. 사진이 없으면 대략적인 크기만 적어도 됩니다.",
  quantity: "몇 개쯤 필요하신가요?",
};
const SIZE_AFTER_PHOTO = "사진만으로는 치수를 알 수 없습니다. 길이와 지름만 대략 알려 주세요. 예: 길이 60cm, 지름 10cm";
const CHOICES: Partial<Record<Ask, string[]>> = { problem: CONCERNS, size: ["크기는 잘 모르겠어요"], quantity: ["수량은 아직 모르겠어요"] };

const won = (n: number) => new Intl.NumberFormat("ko-KR").format(n);

export function findPrice(s: ConsultState, guides: PriceGuide[]): PriceGuide | undefined {
  const qty = Number((s.quantity.match(/\d[\d,]*/)?.[0] ?? "").replace(/,/g, ""));
  if (!qty) return undefined;
  const text = `${s.use} ${s.size} ${s.material}`;
  return guides.find((g) => g.keywords.every((k) => text.includes(k)) && qty >= g.minQty && qty <= g.maxQty);
}

/** 다음 질문을 하나 고르거나, 물을 게 없으면 정리하고 끝낸다 */
function advance(s: ConsultState, messages: string[], guides: PriceGuide[], again: Ask | "" = "", stop = false): ConsultTurn {
  const wanted = ASKS.filter((f) => f !== "problem" || (s.wantsMaterial && s.advice));
  const next = stop ? undefined : wanted.find((f) => !s[f] && ((s.asked[f] ?? 0) === 0 || (f === again && s.asked[f] === 1)));
  if (next) {
    s.asked[next] = (s.asked[next] ?? 0) + 1;
    s.pending = next;
    s.done = false;
    messages.push(next === "size" && s.photo ? SIZE_AFTER_PHOTO : QUESTION[next]);
    return { state: s, messages, choices: CHOICES[next] ?? [] };
  }

  s.pending = "";
  s.done = true;
  const g = s.wantsPrice ? findPrice(s, guides) : undefined;
  if (s.advice)
    messages.push(
      `정리하면 ${[s.use && `‘${s.use}’ 용도`, s.photo?.shape, s.size].filter(Boolean).join(", ")}이고, 1차 소재 후보는 ${s.advice}입니다. 대표가 ${s.photo ? "사진과 " : ""}사용 목적을 보고 최종 소재와 모 굵기를 정합니다.`,
    );
  if (g)
    messages.push(priceLine(g));
  else if (s.wantsPrice)
    messages.push(`${missingOf(s).length ? "모르는 것이 있어도 괜찮습니다. " : ""}지금 아는 내용으로 대표에게 대략적인 가격대를 묻는 글을 만들었습니다. 정리된 글을 ${s.photo ? "사진과 함께 " : ""}카카오톡이나 메일로 보내 주세요.`);
  else messages.push("상담에 필요한 내용을 정리했습니다. 정리된 글을 카카오톡이나 메일로 보내 주세요.");
  return { state: s, messages, choices: [] };
}

/** AI에 연결하지 못했을 때: 정해진 안내와 질문으로 이어 간다 */
export function nextTurn(prev: ConsultState, text: string, guides: PriceGuide[] = []): ConsultTurn {
  const s: ConsultState = { ...prev, asked: { ...prev.asked } };
  const price = asksPrice(text);
  const material = asksMaterial(text);
  const rule = readByRule(text);
  const found = {
    use: "",
    size: rule.size,
    quantity: rule.quantity,
    due: "",
    problem: "",
    material: rule.material,
  };
  const isQuestion = /[?？]\s*$/.test(text) || price || material;
  const p = prev.pending;
  // 사진 모양을 잘못 읽었으면 고객 말로 바로잡는다
  const fixed = prev.photo ? correctedShape(text) : "";
  if (fixed && prev.photo) s.photo = { ...prev.photo, shape: fixed };
  const offersPhoto = p === "size" && PHOTO.test(text) && !UNKNOWN.test(text) && !found.size && !prev.photo;

  // 방금 물어본 것에 대한 답을 AI가 못 읽었으면 고객 말을 그대로 적는다
  if (p && !found[p] && !isQuestion && !offersPhoto && !fixed && !UNKNOWN.test(text) && (p !== "quantity" || /\d|[한두세네열]\s*개/.test(text)))
    found[p] = text.trim().slice(0, 80);

  const learned = Object.values(found).some(Boolean);
  for (const k of ["use", "size", "quantity", "due", "problem", "material"] as const) if (found[k]) s[k] = found[k];

  const messages: string[] = [];
  const insisting = price && prev.wantsPrice && !learned && !material;
  if (material) s.wantsMaterial = true;

  // 1) 재질을 물었으면 사진·치수를 묻기 전에 1차 후보부터 답한다
  if (s.wantsMaterial && (material || !s.advice)) {
    const advice = adviseMaterial(`${s.use} ${s.problem} ${text}`, s.material, s.use);
    if (advice) {
      s.advice = advice.names;
      messages.push(advice.message);
    } else if (material)
      messages.push(
        s.use
          ? "이 용도는 일반적인 후보만으로 고르기 어렵습니다. 문의글로 정리해 드리니 대표에게 바로 물어보세요."
          : "재질은 무엇을 닦는지에 따라 달라집니다. 쓰는 곳을 알려 주시면 먼저 볼 만한 재질부터 말씀드립니다.",
      );
  }
  // 2) 가격을 처음 물었으면 왜 달라지는지부터
  if (price && !prev.wantsPrice) {
    const what = [s.material, s.quantity].filter(Boolean).join(" ");
    messages.push(
      `대략적인 가격대가 궁금하시군요. 맞춤 제작은 맞춤 정장처럼 치수와 쓰임새에 맞춰 새로 만듭니다. 그래서 ${what ? `같은 ‘${what}’라도` : "이름이 같은 브러쉬라도"} 크기와 모의 양에 따라 가격이 달라집니다.`,
    );
  }
  if (price) s.wantsPrice = true;
  // 3) 신경 쓰이는 점에 대한 답
  if (s.advice && found.problem && found.problem !== prev.problem) {
    const more = refineByConcern(found.problem);
    if (more) messages.push(more);
  }
  if (fixed) messages.push(`알려 주셔서 감사합니다. ${fixed}으로 고쳐 적었습니다.`);
  if (offersPhoto) messages.push("메시지 칸 아래 ‘사진 올리기’를 눌러 보여 주세요. 지금 올리기 어려우면 대략적인 크기만 적어 주셔도 됩니다.");
  if (!messages.length && !price) {
    if (isQuestion) messages.push("그 부분은 대표가 확인하고 답해야 정확합니다. 문의글을 보낼 때 함께 적어 주세요.");
  }

  // 사진을 올리기를 기다리는 동안에는 같은 질문을 덧붙이지 않는다
  if (offersPhoto && (s.asked.size ?? 0) < 2) {
    s.asked.size = 2;
    return { state: s, messages, choices: CHOICES.size ?? [] };
  }
  return advance(s, messages, guides, isQuestion || learned || fixed ? p : "", insisting);
}

/** 사진을 받은 뒤: 보이는 것을 말하고, 사진으로 알 수 없는 것만 이어서 묻는다 */
export function photoTurn(prev: ConsultState, facts: PhotoFacts | null | "not-brush", guides: PriceGuide[] = []): ConsultTurn {
  const s: ConsultState = { ...prev, asked: { ...prev.asked } };
  if (facts === "not-brush")
    return { state: s, messages: ["사진에서 브러쉬를 찾지 못했습니다. 브러쉬 전체가 보이게 다시 찍어 올려 주세요. 글로 설명하셔도 됩니다."], choices: [] };
  if (!facts)
    return { state: s, messages: ["사진을 읽지 못했습니다. 잠시 뒤 다시 올리거나, 사진은 카카오톡으로 보내고 여기서는 글로 이어 가 주세요."], choices: [] };
  s.photo = facts;
  if (!s.size) s.asked.size = 0;
  const seen = [facts.shape, facts.bristle && `모: ${facts.bristle}`, facts.mount && `고정 부분: ${facts.mount}`, facts.wear && `상태: ${facts.wear}`].filter(Boolean);
  return advance(s, [`사진에서 확인한 내용입니다.\n${seen.map((x) => `• ${x}`).join("\n")}\n다르게 보인 부분이 있으면 말씀해 주세요.`], guides);
}

const LABEL: Record<Field | "material" | "due" | "problem", string> = {
  use: "쓰는 곳",
  size: "크기",
  quantity: "수량",
  material: "고객이 말한 소재",
  due: "희망 시기",
  problem: "신경 쓰이는 점",
};

export const knownOf = (s: ConsultState): [string, string][] => [
  ...(["use", "problem", "size", "quantity", "material", "due"] as const).filter((k) => s[k]).map((k): [string, string] => [LABEL[k], s[k]]),
  ...(s.advice ? [["1차 소재 후보", s.advice] as [string, string]] : []),
  ...(s.photo ? [["사진 확인", [s.photo.shape, s.photo.bristle, s.photo.mount, s.photo.wear].filter(Boolean).join(" / ")] as [string, string]] : []),
];
export const missingOf = (s: ConsultState) => FIELDS.filter((f) => !s[f]).map((f) => LABEL[f]);

/** 고객이 회사에 보내는 글 */
export function buildRequest(s: ConsultState): string {
  const missing = missingOf(s);
  return [
    `[${company.nameKo} ${s.wantsPrice ? "가격대 문의" : "제작 문의"}]`,
    ...knownOf(s).map(([k, v]) => `- ${k}: ${v}${k === "1차 소재 후보" ? " (상담창 안내, 대표 확인 필요)" : ""}`),
    ...(missing.length ? [`- 아직 모름: ${missing.join(", ")}`] : []),
    "",
    s.wantsPrice
      ? "확정 견적이 아니라 대략적인 가격대를 알고 싶습니다. 조건에 따라 달라지는 점은 이해하고 있습니다."
      : "제작 상담을 받고 싶습니다.",
    ...(s.photo ? ["사진은 이 글과 함께 첨부합니다."] : []),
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
    missing.length ? `정확한 견적을 위해 ${missing[0]}만 먼저 알려 주세요. (사진도 좋습니다)` : s.photo ? "보내 주신 사진을 확인한 뒤 정확한 견적을 드리겠습니다." : "사진이나 도면을 보내 주시면 정확한 견적을 드리겠습니다.",
  ].join("\n");
}
