/** 가격대를 가늠하는 데 꼭 필요한 세 가지 */
export const FIELDS = ["use", "size", "quantity"] as const;
export type Field = (typeof FIELDS)[number];
/** 물어볼 수 있는 것 전부. problem(가장 신경 쓰이는 점)은 재질을 물은 고객에게만 묻는다 */
export const ASKS = ["use", "problem", "size", "quantity"] as const;
export type Ask = (typeof ASKS)[number];

/** 사진에서 눈으로 확인되는 것만. 치수와 소재 이름은 사진으로 판단하지 않는다 */
export type PhotoFacts = { shape: string; bristle: string; mount: string; wear: string };

export type ConsultState = {
  use: string;
  size: string;
  quantity: string;
  /** 고객이 먼저 말한 소재 */
  material: string;
  due: string;
  /** 지금 겪는 문제 또는 가장 신경 쓰이는 점 */
  problem: string;
  wantsPrice: boolean;
  wantsMaterial: boolean;
  /** 안내한 1차 소재 후보. 예: "PP, 나일론" */
  advice: string;
  photo: PhotoFacts | null;
  /** 질문한 횟수 */
  asked: Partial<Record<Ask, number>>;
  /** 마지막으로 물어본 항목 */
  pending: Ask | "";
  done: boolean;
};

export const emptyState: ConsultState = {
  use: "",
  size: "",
  quantity: "",
  material: "",
  due: "",
  problem: "",
  wantsPrice: false,
  wantsMaterial: false,
  advice: "",
  photo: null,
  asked: {},
  pending: "",
  done: false,
};

/** 기술 상담 AI의 답: 고객에게 보낼 글 + 대화에서 정리한 항목 */
export const ANSWER_KEYS = ["reply", "use", "size", "quantity", "due", "problem", "material", "advice"] as const;
export type ExpertAnswer = Record<(typeof ANSWER_KEYS)[number], string>;

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** 회사가 정한 참고 가격대 한 줄 (price-guide.local.json) */
export type PriceGuide = {
  name: string;
  /** 고객 말에 모두 들어 있어야 하는 낱말 */
  keywords: string[];
  minQty: number;
  maxQty: number;
  /** 개당 가격(원) */
  low: number;
  high: number;
  /** 이 가격의 기준 조건. 예: "외경 φ100~150, 길이 300mm 이하" */
  basis: string;
};

/** choices: 눌러서 답할 수 있는 보기 */
export type ConsultTurn = { state: ConsultState; messages: string[]; choices: string[] };
export type ConsultResponse = ConsultTurn & { mode: "ai" | "rules"; request: string; answerForm: string };
