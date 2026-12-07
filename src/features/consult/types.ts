/** 가격대를 가늠하는 데 꼭 필요한 세 가지. 이것만 묻는다. */
export const FIELDS = ["use", "size", "quantity"] as const;
export type Field = (typeof FIELDS)[number];

export type ConsultState = {
  use: string;
  size: string;
  quantity: string;
  /** 고객이 먼저 말한 소재 (묻거나 추천하지 않는다) */
  material: string;
  due: string;
  /** 지금 겪는 문제. 예: 빨리 닳음 */
  problem: string;
  wantsPrice: boolean;
  /** 질문한 횟수 */
  asked: Partial<Record<Field, number>>;
  /** 마지막으로 물어본 항목 */
  pending: Field | "";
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
  asked: {},
  pending: "",
  done: false,
};

/** AI가 고객 말에서 뽑아 온 것. 가격·질문은 AI가 만들지 않는다. */
export type Extraction = { use?: string; size?: string; quantity?: string; due?: string; problem?: string; reply?: string };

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

export type ConsultTurn = { state: ConsultState; messages: string[] };
export type ConsultResponse = ConsultTurn & { mode: "ai" | "rules"; request: string; answerForm: string };
