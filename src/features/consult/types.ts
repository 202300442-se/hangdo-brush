/** 물어볼 수 있는 것 전부 (이 순서로 묻는다). 도면에 있는 것은 묻지 않는다 */
export const ASKS = ["use", "env", "problem", "size", "quantity"] as const;
export type Ask = (typeof ASKS)[number];

/** 사진에서 눈으로 확인되는 것만. 치수와 소재 이름은 사진으로 판단하지 않는다 */
export type PhotoFacts = { shape: string; bristle: string; mount: string; wear: string };

/** 도면에서 옮겨 적은 값. checked: 고객이 원본과 맞는지 확인했는가 */
export type DrawingRow = { part: string; value: string };
export type DrawingFacts = { rows: DrawingRow[]; notes: string[]; checked: boolean };

export type ConsultState = {
  use: string;
  /** 물·세제·열·회전수처럼 브러쉬가 놓이는 조건 */
  env: string;
  size: string;
  quantity: string;
  /** 고객이 먼저 말한 소재 */
  material: string;
  due: string;
  /** 지금 겪는 문제 또는 가장 신경 쓰이는 점 */
  problem: string;
  wantsPrice: boolean;
  /** 대표 검토용 소재 의견. 고객 답변과 문의글에는 넣지 않는다 */
  advice: string;
  photo: PhotoFacts | null;
  drawing: DrawingFacts | null;
  /** 질문한 횟수 */
  asked: Partial<Record<Ask, number>>;
  /** 마지막으로 물어본 항목 */
  pending: Ask | "";
  done: boolean;
};

export const emptyState: ConsultState = {
  use: "",
  env: "",
  size: "",
  quantity: "",
  material: "",
  due: "",
  problem: "",
  wantsPrice: false,
  advice: "",
  photo: null,
  drawing: null,
  asked: {},
  pending: "",
  done: false,
};

/** 상담 AI의 답: 고객에게 보낼 글 + 대화에서 정리한 항목 */
export const ANSWER_KEYS = ["reply", "use", "env", "size", "quantity", "due", "problem", "material", "advice"] as const;
export type ExpertAnswer = Record<(typeof ANSWER_KEYS)[number], string>;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** choices: 눌러서 답할 수 있는 보기. newDrawing: 이번 차례에 도면을 새로 읽었는가 */
export type ConsultTurn = { state: ConsultState; messages: string[]; choices: string[]; newDrawing?: boolean };
export type ConsultResponse = ConsultTurn & { mode: "ai" | "rules" };
