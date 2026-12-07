import { describe, expect, it } from "vitest";
import { parseAnswer, parsePhoto } from "@/services/hasaProvider";
import { asksPrice, buildAnswerForm, buildRequest, cleanReply, expertTurn, grounded, maskContacts, nextTurn, photoTurn } from "./engine";
import { emptyState, type ExpertAnswer, type PriceGuide } from "./types";

const guide: PriceGuide = { name: "시험", keywords: ["돈모"], minQty: 50, maxQty: 200, low: 1000, high: 2000, basis: "시험용 조건" };

const answer = (p: Partial<ExpertAnswer>): ExpertAnswer => ({ reply: "", use: "", size: "", quantity: "", due: "", problem: "", material: "", advice: "", ...p });

describe("대화형 상담 규칙", () => {
  it("T-L01 '돈모 100개 얼마' → 소재·수량을 읽고, 모른다고 하지 않고 이유 + 질문 하나", () => {
    const r = nextTurn(emptyState, "돈모 100개 제작하려는데 대략 가격 얼마 나와요?");
    expect(r.state).toMatchObject({ material: "돈모", quantity: "100개", wantsPrice: true, pending: "use", done: false });
    expect(r.messages).toHaveLength(2);
    expect(r.messages[0]).toContain("맞춤 정장");
    expect(r.messages.join()).not.toMatch(/\d[\d,]*\s*원/);
  });
  it("T-L02 가격을 거듭 물으면 더 캐묻지 않고 아는 만큼으로 정리", () => {
    const a = nextTurn(emptyState, "돈모 100개 얼마예요?");
    const b = nextTurn(a.state, "아니 그래도 대충이라도 가격대를 알려주세요");
    expect(b.state.done).toBe(true);
    expect(buildRequest(b.state)).toContain("아직 모름: 쓰는 곳, 크기");
    expect(buildAnswerForm(b.state)).toContain("______원");
  });
  it("T-L03 모른다고 해도 같은 질문을 반복하지 않고 끝난다", () => {
    let s = nextTurn(emptyState, "브러쉬 가격 알고 싶어요").state;
    for (let i = 0; i < 3; i++) s = nextTurn(s, "잘 모르겠어요").state;
    expect(s.done).toBe(true);
    expect([s.use, s.size, s.quantity]).toEqual(["", "", ""]);
  });
  it("T-L04 AI가 실패해도 규칙만으로 끝까지 간다", () => {
    let s = nextTurn(emptyState, "돈모 100개 얼마예요?").state;
    s = nextTurn(s, "무 씻는 데 써요").state;
    const r = nextTurn(s, "외경 150 길이 300mm 정도");
    expect(r.state).toMatchObject({ use: "무 씻는 데 써요", done: true });
    expect(r.state.size).toContain("150");
    expect(r.state.size).toContain("300mm");
  });
  it("T-L05 가격은 회사 가격표에 있을 때만, 확정이 아니라고 함께 말한다", () => {
    const s = { ...emptyState, material: "돈모", quantity: "100개", wantsPrice: true, use: "세척", asked: { size: 1 }, pending: "size" as const };
    expect(nextTurn(s, "150파이", [guide]).messages.join()).toMatch(/1,000~2,000원.*확정 견적은/);
    expect(nextTurn(s, "150파이", []).messages.join()).not.toMatch(/\d원/);
    expect(nextTurn({ ...s, quantity: "500개" }, "150파이", [guide]).messages.join()).not.toContain("1,000");
  });
  it("T-L06 고객이 하지 않은 말은 정리 항목에 넣지 않는다", () => {
    expect(grounded("200개", "100개 필요해요")).toBe("");
    expect(grounded("버스 세차", "무 씻어요")).toBe("");
    expect(grounded("무 세척", "무 씻어요")).toBe("무 세척");
  });
  it("T-L07 납기 질문은 가격 질문이 아니고, 연락처는 지운다", () => {
    expect(asksPrice("제작은 얼마나 걸려요?")).toBe(false);
    expect(asksPrice("100개면 얼마나 나와요?")).toBe(true);
    expect(maskContacts("010-1234-5678 a@b.com 로 연락")).not.toMatch(/1234|@/);
  });
  it("T-L09 엉뚱하게 답하면 그 질문만 한 번 더 묻는다", () => {
    const s = { ...emptyState, use: "버스 세차", asked: { use: 1, size: 1, quantity: 1 }, pending: "quantity" as const };
    const b = nextTurn(s, "길이 2미터쯤 되고 굵기는 잘 몰라요");
    expect(b.state).toMatchObject({ size: "길이 2미터", pending: "quantity", done: false });
    expect(nextTurn(b.state, "잘 모르겠어요").state.done).toBe(true);
  });
  it("T-L10 재질을 물으면 사진·크기를 묻기 전에 1차 후보부터 답한다", () => {
    const r = nextTurn(emptyState, "무 씻는 기계에 들어가는 브러쉬 만들려면 무슨 재질이 낫죠?");
    expect(r.messages[0]).toContain("PP와 나일론");
    expect(r.messages[0]).toContain("최종 소재와 모 굵기는 대표가");
    expect(r.state.advice).toBe("PP, 나일론");
    const b = nextTurn({ ...r.state, use: "무 세척", pending: "problem" }, "상처가 나지 않아야 해요");
    expect(b.messages[0]).toContain("부드럽게");
    expect(b.state.pending).toBe("size");
  });
  it("T-L11 쓰는 곳을 모르면 먼저 묻고, 알게 되면 바로 후보를 답한다", () => {
    const a = nextTurn(emptyState, "무슨 재질이 좋아요?");
    expect(a.state).toMatchObject({ advice: "", pending: "use" });
    expect(nextTurn(a.state, "철판 녹 제거요").messages[0]).toContain("스틸 와이어와 스테인리스 와이어");
  });
  it("T-L12 사진은 보이는 것만 쓰고, 치수·소재는 사진으로 단정하지 않는다", () => {
    expect(parsePhoto('```json\n{"isBrush":true,"shape":"roll","bristle":"나일론 검정","mount":"지름 30mm 축","wear":""}\n```')).toEqual({ shape: "롤(원통) 모양", bristle: "", mount: "", wear: "" });
    expect(parsePhoto('{"isBrush":false}')).toBe("not-brush");
    expect(parsePhoto("모르겠습니다")).toBeNull();
    expect(parsePhoto('{"brush":{"color":"black"}}')).toBeNull();
  });
  it("T-L13 사진을 받으면 치수·수량만 더 묻고 종합 정리로 끝난다", () => {
    const facts = { shape: "롤(원통) 모양", bristle: "검정, 촘촘함", mount: "양 끝 금속 축", wear: "" };
    let s = { ...emptyState, use: "무 세척", problem: "상처가 나지 않아야 해요", advice: "PP, 나일론", wantsMaterial: true, asked: { use: 1, problem: 1, size: 1 }, pending: "size" as const };
    const wait = nextTurn(s, "사진 있어요");
    expect(wait.messages).toEqual([expect.stringContaining("사진 올리기")]);
    const a = photoTurn(wait.state, facts);
    expect(a.messages.join()).toMatch(/양 끝 금속 축[\s\S]*길이와 지름/);
    const b = nextTurn(a.state, "길이 60cm 지름 10cm");
    expect(b.state.pending).toBe("quantity");
    const c = nextTurn(b.state, "20개요");
    expect(c.state.done).toBe(true);
    expect(c.messages[0]).toContain("1차 소재 후보는 PP, 나일론");
    expect(buildRequest(c.state)).toMatch(/롤\(원통\) 모양[\s\S]*사진은 이 글과 함께 첨부/);
    expect(photoTurn(s, null).state).toMatchObject({ photo: null, pending: "size" });
  });
  it("T-L14 사진 모양을 고객 말로 바로잡고, 크기로 잘못 적지 않는다", () => {
    const photo = { shape: "롤(원통) 모양", bristle: "", mount: "", wear: "" };
    const s = { ...emptyState, use: "무 세척", photo, asked: { use: 1, size: 1 }, pending: "size" as const };
    expect(nextTurn(s, "롤이 아니고 휠이에요").state).toMatchObject({ photo: { shape: "휠(원판) 모양" }, size: "", pending: "size" });
    expect(nextTurn(s, "지름 10cm예요").state).toMatchObject({ photo, size: "지름 10cm" });
  });
  it("T-L08 AI 답 형식이 깨지거나 비면 null → 규칙으로 이어 간다", () => {
    expect(parseAnswer("죄송합니다")).toBeNull();
    expect(parseAnswer('{"reply":" "}')).toBeNull();
    expect(parseAnswer('{"reply":"네","quantity":100}')).toMatchObject({ reply: "네", quantity: "100", use: "" });
    expect(expertTurn(emptyState, "얼마?", [], answer({ reply: "개당 5,000원입니다." }))).toBeNull();
  });
  it("T-L15 AI 답변은 그대로 내보내고 가격 액수·납기·인증 문장만 뺀다", () => {
    const ok = "PP는 물을 거의 흡수하지 않습니다. 굵기 0.3mm 정도가 일반적입니다.";
    expect(cleanReply(ok)).toBe(ok);
    expect(cleanReply("**PP**를 추천합니다. 개당 몇 천 원 수준입니다. 제작은 7일 안에 됩니다.")).toBe("PP를 추천합니다.");
    expect(cleanReply("비교합니다. • PP: 물에 강함 • 나일론: 질김")).toBe(["비교합니다.", "• PP: 물에 강함", "• 나일론: 질김"].join("\n"));
  });
  it("T-L16 앞 대화를 근거로 정리하고, 추천을 남기며, 되묻는 규칙 문구를 덧붙이지 않는다", () => {
    const h = [{ role: "user" as const, content: "무 씻는 기계 브러쉬 100개요" }];
    const t = expertTurn(emptyState, "아니 여기서 상담해달라고", h, answer({ reply: "죄송합니다. PP를 추천합니다.", use: "무 세척", quantity: "200개", advice: "PP" }));
    expect(t?.messages).toEqual(["죄송합니다. PP를 추천합니다."]);
    expect(t?.state).toMatchObject({ use: "무 세척", quantity: "", advice: "PP" });
  });
});
