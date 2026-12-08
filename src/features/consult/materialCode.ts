// 도면의 모 재질 표기를 쉬운 말로 푼다. 예: "#612N×ø1.2 웨이브" → "나일론 612, 굵기 1.2mm, 물결모"
// 실제 발주 도면에서 쓰는 표기 방식(2026-12-08 확인). 모르는 표기는 풀지 않고 원문만 남긴다.
// TODO: COMPANY EXPERT REVIEW REQUIRED — 다른 재질 기호는 대표 확인 후 추가
const NYLON = /(?<!\d)(612|610|66|12|11|6)\s*N\s*[x×*]\s*[øφ∅⌀]?\s*(\d+(?:\.\d+)?)(?:\s*mm)?\s*(웨이브|wave|물결모?)?/gi;

export const decodeMaterial = (value: string): string[] =>
  [...value.matchAll(NYLON)].map(([, type, thick, wave]) => `나일론 ${type}, 굵기 ${thick}mm${wave ? ", 물결모" : ""}`);
