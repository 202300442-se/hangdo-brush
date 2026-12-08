import { describe, expect, it } from "vitest";
import { allow, checkToken, codeMatches, makeToken, SESSION_SECONDS } from "@/services/consultAccess";
import { parseAnswer, parseDrawing, parsePhoto } from "@/services/hasaProvider";
import { asksPrice, buildRequest, buildReview, cleanReply, drawingTurn, expertTurn, grounded, maskContacts, missingOf, nextTurn, photoTurn } from "./engine";
import { expertPrompt } from "./expertPrompt";
import { decodeMaterial } from "./materialCode";
import { emptyState, type DrawingFacts, type ExpertAnswer } from "./types";

const answer = (p: Partial<ExpertAnswer>): ExpertAnswer => ({ reply: "", use: "", env: "", size: "", quantity: "", due: "", problem: "", material: "", advice: "", ...p });
const drawing: DrawingFacts = {
  rows: [
    { part: "품명", value: "세척 롤 브러쉬" },
    { part: "모 재질", value: "" },
    { part: "수량", value: "4 EA" },
    { part: "브러쉬 외경", value: "φ120" },
  ],
  notes: ["동심도 0.2 이내"],
  checked: false,
};

describe("도면 접수", () => {
  it("T-D01 도면 값은 적힌 그대로 옮기고, 처음에는 확인 전이다", () => {
    const d = parseDrawing('{"kind":"drawing","name":"롤","dims":[{"part":"축","value":"2-φ25 h7"},{"part":"","value":"720"},{"part":"빈칸","value":""}],"material":"","quantity":"4 EA","notes":["문의 010-1234-5678"]}');
    expect(d).toEqual({
      rows: [
        { part: "품명", value: "롤" },
        { part: "모 재질", value: "" },
        { part: "수량", value: "4 EA" },
        { part: "축", value: "2-φ25 h7" },
        { part: "위치 확인 필요", value: "720" },
      ],
      notes: ["문의 (전화번호 삭제)"],
      checked: false,
    });
  });
  it("T-D02 도면이 아니거나 치수를 못 읽으면 지어내지 않는다", () => {
    expect(parseDrawing('{"kind":"photo","dims":[]}')).toBe("not-drawing");
    expect(parseDrawing('{"kind":"drawing","dims":[]}')).toBeNull();
    expect(parseDrawing("읽을 수 없습니다")).toBeNull();
    expect(drawingTurn(emptyState, "not-drawing").messages[0]).toContain("사진 올리기");
    expect(drawingTurn(emptyState, null).state.drawing).toBeNull();
  });
  it("T-D03 도면에 있는 크기·수량은 묻지 않고 빠진 것만 묻는다", () => {
    let t = drawingTurn(emptyState, drawing);
    expect(missingOf(t.state)).toEqual(["쓰는 곳", "사용 환경", "신경 쓰이는 점"]);
    expect(t.state).toMatchObject({ pending: "use", done: true });
    t = nextTurn(t.state, "무 세척이요");
    expect(t.state.pending).toBe("env");
    t = nextTurn(t.state, "물만 닿아요");
    expect(t.state.pending).toBe("problem");
    t = nextTurn(t.state, "잘 모르겠어요");
    expect(t.state).toMatchObject({ use: "무 세척이요", env: "물만 닿아요", pending: "" });
  });
  it("T-D04 보낼 글은 고객 확인 여부를 밝히고 원본 도면을 기준으로 한다", () => {
    const s = { ...emptyState, drawing };
    expect(buildRequest(s)).toMatch(/원본과 확인 전[\s\S]*브러쉬 외경: φ120[\s\S]*원본 도면을 기준으로/);
    expect(buildRequest(s)).not.toContain("모 재질:");
    expect(buildRequest({ ...s, drawing: { ...drawing, checked: true } })).toContain("고객이 원본과 확인함");
  });
  it("T-D05 소재 의견은 대표 검토용 초안에만 있고 고객 글에는 없다", () => {
    const t = expertTurn({ ...emptyState, drawing }, "무 씻어요", [], answer({ reply: "물에 세제도 섞나요?", use: "무 세척", advice: "후보: PP / 이유: 물 흡수가 적음" }));
    expect(buildReview(t!.state)).toContain("후보: PP");
    expect(buildRequest(t!.state)).not.toContain("PP");
  });
  it("T-D06 도면 값은 AI에게 전하고, 이미 있는 것은 '모르는 것'에 넣지 않는다", () => {
    const p = expertPrompt({ ...emptyState, drawing });
    expect(p).toContain("브러쉬 외경: φ120");
    expect(p).toMatch(/\[아직 모르는 것\] 쓰는 곳, 사용 환경, 신경 쓰이는 점\n/);
  });
});

describe("심사용 코드", () => {
  it("T-A01 맞는 코드만 통과하고, 코드가 설정되지 않으면 아무것도 통과하지 못한다", () => {
    expect(codeMatches(" right-code-1 ", "right-code-1")).toBe(true);
    expect(codeMatches("Right-code-1", "right-code-1")).toBe(false);
    expect(codeMatches("", "")).toBe(false);
    expect(codeMatches(undefined, "right-code-1")).toBe(false);
  });
  it("T-A02 쿠키는 위조·만료·코드 변경 시 무효가 된다", () => {
    const now = 1_000_000;
    const t = makeToken("right-code-1", now);
    expect(checkToken(t, "right-code-1", now)).toBe(true);
    expect(checkToken(t, "right-code-1", now + SESSION_SECONDS * 1000)).toBe(false);
    expect(checkToken(t, "new-code-2", now)).toBe(false);
    expect(checkToken(t.replace(/^\d+/, "9999999999999"), "right-code-1", now)).toBe(false);
    expect(checkToken(undefined, "right-code-1", now)).toBe(false);
    expect(checkToken(t, "", now)).toBe(false);
  });
  it("T-A03 정한 횟수를 넘으면 막고, 시간이 지나면 다시 연다", () => {
    expect([0, 1, 2].map((i) => allow("t", 2, 1000, i))).toEqual([true, true, false]);
    expect(allow("t", 2, 1000, 1500)).toBe(true);
  });
});

describe("대화형 상담 규칙 (AI가 끊겼을 때)", () => {
  it("T-L01 '돈모 100개 얼마' → 소재·수량을 읽고, 이유 + 질문 하나. 금액은 말하지 않는다", () => {
    const r = nextTurn(emptyState, "돈모 100개 제작하려는데 대략 가격 얼마 나와요?");
    expect(r.state).toMatchObject({ material: "돈모", quantity: "100개", wantsPrice: true, pending: "use", done: false });
    expect(r.messages).toHaveLength(2);
    expect(r.messages.join()).not.toMatch(/\d[\d,]*\s*원/);
  });
  it("T-L02 가격을 거듭 물으면 더 캐묻지 않고 아는 만큼으로 정리", () => {
    const a = nextTurn(emptyState, "돈모 100개 얼마예요?");
    const b = nextTurn(a.state, "아니 그래도 대충이라도 가격대를 알려주세요");
    expect(b.state.done).toBe(true);
    expect(buildRequest(b.state)).toMatch(/확인하지 못한 것: 쓰는 곳.*크기/);
    expect(buildReview(b.state)).toContain("______원");
  });
  it("T-L03 모른다고 해도 같은 질문을 반복하지 않고 끝난다", () => {
    let s = nextTurn(emptyState, "브러쉬 가격 알고 싶어요").state;
    for (let i = 0; i < 5; i++) s = nextTurn(s, "잘 모르겠어요").state;
    expect(s.done).toBe(true);
    expect([s.use, s.size, s.quantity]).toEqual(["", "", ""]);
  });
  it("T-L04 AI 없이도 끝까지 간다", () => {
    let s = nextTurn(emptyState, "돈모 100개 얼마예요?").state;
    for (const t of ["무 씻는 데 써요", "물만 닿아요", "상처가 나지 않아야 해요"]) s = nextTurn(s, t).state;
    const r = nextTurn(s, "외경 150 길이 300mm 정도");
    expect(r.state).toMatchObject({ use: "무 씻는 데 써요", env: "물만 닿아요", done: true });
    expect(r.state.size).toContain("300mm");
  });
  it("T-L05 재질을 물으면 대표가 정한다고 안내하고, 후보는 초안에만 남긴다", () => {
    const r = nextTurn(emptyState, "무 씻는 기계에 들어가는 브러쉬 만들려면 무슨 재질이 낫죠?");
    expect(r.messages[0]).toContain("대표가 직접 정해");
    expect(r.messages.join()).not.toMatch(/PP|나일론/);
    expect(buildReview(r.state)).toContain("PP");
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
  it("T-L08 엉뚱하게 답하면 그 질문만 한 번 더 묻는다", () => {
    const s = { ...emptyState, use: "버스 세차", asked: { use: 1, env: 1, problem: 1, size: 1, quantity: 1 }, pending: "quantity" as const };
    const b = nextTurn(s, "길이 2미터쯤 되고 굵기는 잘 몰라요");
    expect(b.state).toMatchObject({ size: "길이 2미터", pending: "quantity", done: false });
    expect(nextTurn(b.state, "잘 모르겠어요").state.done).toBe(true);
  });
  it("T-L09 사진은 보이는 것만 쓰고, 치수·소재는 사진으로 단정하지 않는다", () => {
    expect(parsePhoto('```json\n{"isBrush":true,"shape":"roll","bristle":"나일론 검정","mount":"지름 30mm 축","wear":""}\n```')).toEqual({ shape: "롤(원통) 모양", bristle: "", mount: "", wear: "" });
    expect(parsePhoto('{"isBrush":false}')).toBe("not-brush");
    expect(parsePhoto("모르겠습니다")).toBeNull();
    expect(photoTurn(emptyState, null).state.photo).toBeNull();
  });
  it("T-L10 사진 모양을 고객 말로 바로잡고, 크기로 잘못 적지 않는다", () => {
    const photo = { shape: "롤(원통) 모양", bristle: "", mount: "", wear: "" };
    const s = { ...emptyState, use: "무 세척", photo, asked: { use: 1, env: 1, problem: 1, size: 1 }, pending: "size" as const };
    expect(nextTurn(s, "롤이 아니고 휠이에요").state).toMatchObject({ photo: { shape: "휠(원판) 모양" }, size: "", pending: "size" });
    expect(nextTurn(s, "지름 10cm예요").state).toMatchObject({ photo, size: "지름 10cm" });
  });
});

describe("도면의 재질 기호", () => {
  it("T-D10 612N 같은 나일론 기호를 쉬운 말로 풀고, 모르는 기호는 풀지 않는다", () => {
    expect(decodeMaterial("#612N×ø2.5, #612N×φ1 웨이브, #66N x 0.8")).toEqual(["나일론 612, 굵기 2.5mm", "나일론 612, 굵기 1mm, 물결모", "나일론 66, 굵기 0.8mm"]);
    expect(decodeMaterial("SUS304 ø0.3")).toEqual([]);
    expect(decodeMaterial("#9612N×ø1")).toEqual([]);
  });
  it("T-D11 보낼 글에는 원래 표기와 풀이를 함께 남기고, 도면에 적힌 쓰는 곳은 다시 묻지 않는다", () => {
    const rows = drawing.rows.map((r) => (r.part === "모 재질" ? { ...r, value: "#612N×ø1 웨이브" } : r));
    const t = drawingTurn(emptyState, { ...drawing, rows, notes: ["컨베이어 벨트와 스치며 320RPM으로 회전"] });
    expect(t.state).toMatchObject({ use: "컨베이어 (도면에 적힘)", pending: "env" });
    expect(buildRequest(t.state)).toMatch(/모 재질: #612N×ø1 웨이브[\s\S]*재질 표기 풀이: 나일론 612, 굵기 1mm, 물결모/);
    expect(buildReview(t.state)).toContain("도면 지정 재질: #612N×ø1 웨이브");
  });
});

describe("AI 답변 걸러내기", () => {
  it("T-L11 AI 답 형식이 깨지거나 비면 null → 규칙으로 이어 간다", () => {
    expect(parseAnswer("죄송합니다")).toBeNull();
    expect(parseAnswer('{"reply":" "}')).toBeNull();
    expect(parseAnswer('{"reply":"네","quantity":100}')).toMatchObject({ reply: "네", quantity: "100", use: "" });
    expect(expertTurn(emptyState, "얼마?", [], answer({ reply: "개당 5,000원입니다." }))).toBeNull();
  });
  it("T-L12 가격 액수·납기·재질 권유 문장만 빼고 나머지는 그대로 내보낸다", () => {
    const ok = "나일론은 물을 흡수하면 부드러워집니다. 물에 세제도 섞나요?";
    expect(cleanReply(ok)).toBe(ok);
    expect(cleanReply("세척용이군요. **PP**를 추천합니다. 개당 몇 천 원 수준입니다. 제작은 7일 안에 됩니다.")).toBe("세척용이군요.");
  });
  it("T-L14 아직 보내지 않은 글을 접수된 것처럼 말하지 않는다", () => {
    expect(cleanReply("상처가 중요하군요. 정리해서 대표에게 보내 드리겠습니다. 바로 검토에 들어갑니다.")).toBe("상처가 중요하군요.");
    const ok = "글을 복사해 카카오톡으로 보내 주시면 대표가 검토합니다.";
    expect(cleanReply(ok)).toBe(ok);
  });
  it("T-L15 가격을 묻거나 그만하자고 하면 그 차례의 지시를 더한다", () => {
    expect(expertPrompt(emptyState, "얼마예요?")).toContain("고객이 가격을 물었다");
    expect(expertPrompt(emptyState, "그만 얘기하고 알아서 해줘")).toContain("질문하지 않는다");
    expect(expertPrompt(emptyState, "무 세척이요")).not.toContain("[이번 차례]");
  });
  it("T-L13 앞 대화를 근거로 정리하고, 고객이 말하지 않은 수량은 버린다", () => {
    const h = [{ role: "user" as const, content: "무 씻는 기계 브러쉬 100개요" }];
    const t = expertTurn(emptyState, "물만 닿아요", h, answer({ reply: "알겠습니다.", use: "무 세척", env: "물", quantity: "200개" }));
    expect(t?.state).toMatchObject({ use: "무 세척", env: "물", quantity: "" });
  });
});
