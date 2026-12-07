import { describe, expect, it } from "vitest";
import { parseExtraction } from "@/services/hasaProvider";
import { asksPrice, buildAnswerForm, buildRequest, grounded, maskContacts, nextTurn, safeReply } from "./engine";
import { emptyState, type PriceGuide } from "./types";

const guide: PriceGuide = { name: "시험", keywords: ["돈모"], minQty: 50, maxQty: 200, low: 1000, high: 2000, basis: "시험용 조건" };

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
    expect(nextTurn(s, "150파이", {}, [guide]).messages.join()).toMatch(/1,000~2,000원.*확정 견적은/);
    expect(nextTurn(s, "150파이", {}, []).messages.join()).not.toMatch(/\d원/);
    expect(nextTurn({ ...s, quantity: "500개" }, "150파이", {}, [guide]).messages.join()).not.toContain("1,000");
  });
  it("T-L06 AI가 지어낸 값과 위험한 답변은 버린다", () => {
    expect(grounded("200개", "100개 필요해요")).toBe("");
    expect(grounded("버스 세차", "무 씻어요")).toBe("");
    expect(grounded("무 세척", "무 씻어요")).toBe("무 세척");
    expect(safeReply("개당 5,000원입니다.")).toBe("");
    expect(safeReply("무 세척용으로 제작해 드리겠습니다. 사진을 확인해 보겠습니다.")).toBe("");
    expect(safeReply("돈모가 적합합니다. 말씀 감사합니다.")).toBe("말씀 감사합니다.");
    expect(safeReply("어떤 재질을 원하세요?")).toBe("");
  });
  it("T-L07 납기 질문은 가격 질문이 아니고, 연락처는 지운다", () => {
    expect(asksPrice("제작은 얼마나 걸려요?")).toBe(false);
    expect(asksPrice("100개면 얼마나 나와요?")).toBe(true);
    expect(maskContacts("010-1234-5678 a@b.com 로 연락")).not.toMatch(/1234|@/);
  });
  it("T-L09 닳는 문제는 쓰는 곳이 아니고, 엉뚱하게 답하면 그 질문만 한 번 더 묻는다", () => {
    const a = nextTurn(emptyState, "브러쉬가 너무 빨리 닳아요", { problem: "빨리 닳음" });
    expect(a.state).toMatchObject({ problem: "빨리 닳음", use: "", pending: "use" });
    const s = { ...emptyState, use: "버스 세차", asked: { use: 1, size: 1, quantity: 1 }, pending: "quantity" as const };
    const b = nextTurn(s, "길이 2미터쯤 되고 굵기는 잘 몰라요");
    expect(b.state).toMatchObject({ size: "길이 2미터", pending: "quantity", done: false });
    expect(nextTurn(b.state, "잘 모르겠어요").state.done).toBe(true);
  });
  it("T-L08 AI 답 형식이 깨지면 null", () => {
    expect(parseExtraction('설명 {"use":"무 세척","quantity":100}')).toMatchObject({ use: "무 세척", quantity: "100" });
    expect(parseExtraction("죄송합니다")).toBeNull();
  });
});
