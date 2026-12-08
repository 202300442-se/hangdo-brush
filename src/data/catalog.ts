// 제품 카탈로그 (같은 제품 사진은 하나로 묶음)
// 분류 기준: 기존 회사 홈페이지(jeilbrush.com) 제품 분류 9가지 + 각 분류의 예시 사진과 대조
// 사진: 회사 제공 실사 (2022~2025 촬영, 2026-10 촬영본 포함). 웹용 변환 시 EXIF·위치정보 제거,
//       날짜 표시 잘라냄, 번호판·화물 스티커·서류는 가림 (원본은 저장소에 넣지 않음)
// TODO: COMPANY EXPERT REVIEW REQUIRED — 분류·제품명은 사진을 보고 추정한 것. 대표 확인 후 관리자 화면에서 고친다.
// 소재·치수·사양은 사진만으로 알 수 없으므로 적지 않는다.

import { legacyExtraImages, legacyProducts } from "./legacyCatalog";

export type CatalogCategoryId =
  | "knot"
  | "spiral"
  | "strip"
  | "carwash"
  | "punching"
  | "wire"
  | "sweeper"
  | "special"
  | "abrasive";

export type CatalogCategory = { id: CatalogCategoryId; name: string; summary: string };

/** 기존 회사 홈페이지 메뉴 순서 그대로 */
export const catalogCategories: CatalogCategory[] = [
  { id: "abrasive", name: "연마사 브러쉬", summary: "연마 입자가 들어간 모로 표면을 다듬는 브러쉬" },
  { id: "knot", name: "놋트형 롤 브러쉬", summary: "와이어를 꼬아 다발로 심은 브러쉬" },
  { id: "spiral", name: "스파이럴 롤 브러쉬", summary: "띠 모양 브러쉬를 축에 나선형으로 감은 롤 브러쉬" },
  { id: "strip", name: "스트립 브러쉬", summary: "일자형 채널에 모를 고정한 브러쉬" },
  { id: "carwash", name: "세차솔 브러쉬", summary: "자동 세차 설비에 장착하는 대형 회전 브러쉬" },
  { id: "punching", name: "펀칭 브러쉬", summary: "몸체에 구멍을 내고 모 다발을 촘촘히 심은 브러쉬" },
  { id: "wire", name: "와이어 브러쉬", summary: "와이어로 만든 휠·롤 브러쉬" },
  { id: "sweeper", name: "청소차 브러쉬", summary: "노면 청소차의 사이드·메인 브러쉬" },
  { id: "special", name: "특수 롤 브러쉬", summary: "공정 조건에 맞춰 처음부터 설계하는 롤 브러쉬" },
];

export type CatalogImage = { id: string; alt: string; ratio: number };

export type CatalogProduct = {
  id: string;
  category: CatalogCategoryId;
  name: string;
  /** 사진으로 확인되는 외형 한 줄 (사양 아님) */
  summary: string;
  images: CatalogImage[];
  /** 대표 제품 줄에 노출 */
  featured?: boolean;
};

const img = (id: string, alt: string, ratio: number): CatalogImage => ({ id, alt, ratio });

const baseProducts: CatalogProduct[] = [
  // ---------- 연마사 ----------
  {
    id: "abrasive-roll",
    category: "abrasive",
    name: "연마사 롤 브러쉬",
    summary: "회색 연마사 모를 축에 촘촘히 심은 축 일체형 롤 브러쉬",
    featured: true,
    images: [img("roll-abrasive-grey", "회색 연마사 모가 촘촘히 심어진 축 일체형 롤 브러쉬 7개", 1.5)],
  },

  // ---------- 놋트형 ----------
  {
    id: "knot-roll",
    category: "knot",
    name: "놋트형 롤 브러쉬",
    summary: "볼트 구멍이 있는 허브에 꼬임 와이어를 심은 원통형 놋트 브러쉬",
    images: [img("p-abrasive-wheel-1", "꼬임 와이어를 촘촘히 심은 놋트형 롤 브러쉬 여러 개가 세워져 있다", 1.776)],
  },
  {
    id: "knot-wide-wheel",
    category: "knot",
    name: "대형 놋트형 휠 브러쉬",
    summary: "넓은 폭의 알루미늄 허브에 꼬임 와이어 다발을 촘촘히 심은 브러쉬",
    featured: true,
    images: [
      img("p-knot-wide-1", "알루미늄 허브에 꼬임 와이어를 심은 폭 넓은 휠 브러쉬", 1.333),
      img("p-knot-wide-2", "폭 넓은 놋트형 휠 브러쉬 2개를 비스듬히 본 모습", 1.333),
      img("p-knot-wide-3", "꼬임 와이어 다발이 촘촘한 놋트형 휠 브러쉬 옆면", 1.333),
      img("p-knot-wide-4", "알루미늄 허브 쪽에서 본 놋트형 휠 브러쉬 2개", 1.333),
      img("p-knot-wide-5", "허브 위에 금속 링을 올려 둔 놋트형 휠 브러쉬", 1.333),
      img("p-knot-wide-6", "놋트형 휠 브러쉬를 위에서 내려다본 모습", 0.75),
    ],
  },
  {
    id: "knot-segment",
    category: "knot",
    name: "놋트형 롤 브러쉬 (조립형)",
    summary: "놋트형 브러쉬 여러 장을 축 방향으로 쌓아 롤로 만드는 형태",
    images: [
      img("p-knot-seg-1", "놋트형 브러쉬를 쌓아 만든 원통형 롤 4개가 세워져 있다", 0.563),
      img("p-knot-seg-2", "공장 안에 세워 둔 놋트형 원통 롤 브러쉬들", 0.563),
    ],
  },
  {
    id: "knot-cylinder",
    category: "knot",
    name: "놋트형 원통 브러쉬",
    summary: "꼬임 와이어 다발을 방사형으로 촘촘히 배열한 원통형 브러쉬",
    images: [
      img("roll-knot-wire-top", "꼬임 와이어 다발이 방사형으로 촘촘하게 배열된 원통형 브러쉬", 1.5),
      img("roll-knot-wire-side", "꼬임 와이어 원통형 브러쉬 2개를 옆에서 본 모습", 1.5),
    ],
  },
  {
    id: "knot-wheel-set",
    category: "knot",
    name: "놋트형 휠 브러쉬",
    summary: "크기와 허브 형태를 달리해 만드는 꼬임 와이어 휠 브러쉬",
    featured: true,
    images: [
      img("wheel-knot-set-b", "꼬임 와이어 휠 브러쉬 7종을 흰 배경에 배열한 모습", 1.5),
      img("wheel-knot-set-a", "크기와 허브 형태가 다른 꼬임 와이어 휠 브러쉬 8종", 1.5),
      img("wheel-knot-hangdo-mark", "HANG DO JE IL 각인이 있는 꼬임 와이어 휠 브러쉬", 1.5),
    ],
  },
  {
    id: "knot-cup",
    category: "knot",
    name: "놋트형 컵 브러쉬",
    summary: "그라인더 등에 장착하는 꼬임 와이어 컵·휠 브러쉬",
    images: [
      img("p-knot-cup-1", "BUSAN KOREA 각인이 있는 꼬임 와이어 컵 브러쉬", 1.456),
      img("p-knot-cup-2", "꼬임 와이어가 넓게 퍼진 컵 브러쉬를 옆에서 본 모습", 2.22),
      img("cup-knot-set", "꼬임 와이어 컵 브러쉬와 휠 브러쉬 6종", 1.5),
    ],
  },

  // ---------- 스파이럴 ----------
  {
    id: "spiral-blue",
    category: "spiral",
    name: "스파이럴 롤 브러쉬 (파란 모)",
    summary: "파란 모를 축에 나선형으로 감아 만든 긴 롤 브러쉬",
    featured: true,
    images: [
      img("p-spiral-blue-1", "파란 모 롤 브러쉬 여러 개가 공장 바닥에 나란히 놓여 있다", 1.498),
      img("p-spiral-blue-2", "거치대에 걸린 파란 모 롤 브러쉬와 뒤편의 생산 설비", 1.498),
      img("p-spiral-blue-3", "거치대 가득 걸린 파란 모 롤 브러쉬", 1.498),
    ],
  },
  {
    id: "spiral-steel",
    category: "spiral",
    name: "와이어 스파이럴 롤 브러쉬",
    summary: "와이어 모를 원통형으로 감은 롤 브러쉬",
    images: [img("roll-steel-wire", "와이어 모가 심어진 원통형 롤 브러쉬 4개가 팔레트 위에 놓여 있다", 1.5)],
  },
  {
    id: "spiral-brass",
    category: "spiral",
    name: "황동 와이어 롤 브러쉬",
    summary: "금색 황동 계열 와이어로 만든 긴 롤 브러쉬",
    images: [img("roll-brass-wire", "금색 황동 계열 와이어로 만든 긴 롤 브러쉬 여러 개가 세워져 있다", 1.5)],
  },

  // ---------- 스트립 ----------
  {
    id: "strip-aluminum",
    category: "strip",
    name: "스트립 브러쉬 (알루미늄 채널)",
    summary: "긴 알루미늄 채널에 검정 모를 일자로 고정한 브러쉬",
    featured: true,
    images: [
      img("p-strip-1", "알루미늄 채널에 검정 모를 심은 긴 스트립 브러쉬 여러 개", 1.333),
      img("p-strip-2", "바닥에 나란히 놓인 스트립 브러쉬를 길게 본 모습", 0.75),
      img("p-strip-3", "알루미늄 채널과 모 고정부를 가까이서 본 모습", 1.333),
      img("p-strip-4", "스트립 브러쉬 열 개 정도가 나란히 놓여 있다", 0.75),
    ],
  },

  // ---------- 세차솔 ----------
  {
    id: "carwash-large",
    category: "carwash",
    name: "대형 세차 브러쉬",
    summary: "긴 파란 모를 사용한 대형 회전 세차 브러쉬",
    featured: true,
    images: [
      img("p-carwash-large-1", "공장 안에 세워 둔 긴 파란 모의 대형 세차 브러쉬", 1.778),
      img("p-carwash-large-2", "공장 바닥에 놓인 파란 세차 브러쉬와 출고 대기 중인 브러쉬들", 1.778),
    ],
  },
  {
    id: "carwash-twotone",
    category: "carwash",
    name: "세차 브러쉬 (파랑·노랑)",
    summary: "파란색과 노란색 모를 번갈아 감은 세차 브러쉬",
    images: [img("p-carwash-truck-1", "포장한 파랑·노랑 세차 브러쉬를 공장 앞에서 화물차에 싣고 있다", 1.333)],
  },

  // ---------- 펀칭 ----------
  {
    id: "punch-white",
    category: "punching",
    name: "펀칭 롤 브러쉬 (흰색 모)",
    summary: "원통 몸체에 흰색 모 다발을 촘촘히 심은 펀칭 브러쉬",
    featured: true,
    images: [
      img("p-punch-white-1", "흰색 모를 심은 원통형 펀칭 브러쉬가 팔레트 위에 쌓여 있다", 1.776),
      img("p-punch-white-2", "출고 전 흰색 펀칭 브러쉬 더미와 원자재 보빈", 1.776),
    ],
  },
  {
    id: "punch-blue-core",
    category: "punching",
    name: "펀칭 롤 브러쉬 (코어형)",
    summary: "흰색 코어에 파란 모를 심어 축에 끼워 쓰는 펀칭 브러쉬",
    images: [
      img("p-punch-blue-core-1", "흰색 코어에 파란 모를 심은 짧은 롤 브러쉬 6개를 피라미드로 쌓은 모습", 1.776),
      img("p-punch-blue-core-2", "파란 모 코어형 브러쉬를 세로로 본 모습", 0.563),
      img("p-punch-blue-core-3", "파란 모 코어형 브러쉬 6개를 다른 각도에서 본 모습", 1.776),
    ],
  },
  {
    id: "punch-black",
    category: "punching",
    name: "펀칭 롤 브러쉬 (축 일체형)",
    summary: "축에 검정 모를 촘촘히 심은 긴 펀칭 롤 브러쉬",
    images: [
      img("p-punch-black-1", "검정 모 롤 브러쉬 수십 개가 나무 받침 위에 쌓여 있다", 1.776),
      img("p-punch-black-2", "검정 모 롤 브러쉬 더미를 세로로 본 모습", 0.563),
      img("p-punch-black-3", "축 끝부분이 보이는 검정 모 롤 브러쉬 더미", 1.776),
      img("p-punch-black-4", "나무 받침에 묶어 둔 검정 모 롤 브러쉬", 1.776),
    ],
  },
  {
    id: "punch-washer",
    category: "punching",
    name: "세척기용 펀칭 롤 브러쉬",
    summary: "과일·무 세척기에 쓰는 검정 모 펀칭 롤 브러쉬",
    images: [img("p-punch-veg-1", "상자 위에 나란히 놓인 세척기용 검정 모 롤 브러쉬", 1.776)],
  },
  {
    id: "punch-blue-roll",
    category: "punching",
    name: "펀칭 롤 브러쉬 (파란 모)",
    summary: "파란색 합성수지 모를 나선 배열로 심은 롤 브러쉬",
    images: [
      img("roll-blue-filament-front", "파란색 합성수지 모가 나선형으로 심어진 롤 브러쉬 4개", 1.5),
      img("roll-blue-filament-stack", "파란색 모 롤 브러쉬 수십 개가 팔레트 위에 쌓여 있다", 1.5),
    ],
  },

  // ---------- 와이어 ----------
  {
    id: "wire-roll-wheel",
    category: "wire",
    name: "와이어 롤 브러쉬 (휠 타입)",
    summary: "와이어 휠 여러 장을 축에 끼워 롤로 쓰는 브러쉬",
    featured: true,
    images: [
      img("p-wire-roll-1", "축 하나에 서로 다른 와이어 휠 브러쉬 2개를 끼운 모습", 1.776),
      img("p-wire-roll-2", "축에 끼운 와이어 휠 브러쉬를 다른 각도에서 본 모습", 1.776),
    ],
  },
  {
    id: "wire-crimped",
    category: "wire",
    name: "웨이브 와이어 휠 브러쉬",
    summary: "물결 모양 와이어를 방사형으로 심은 휠 브러쉬",
    images: [
      img("wheel-crimped-pile", "웨이브 와이어 휠 브러쉬 수십 개가 쌓여 있다", 1.5),
      img("wheel-crimped-box", "상자에 담긴 웨이브 와이어 휠 브러쉬를 위에서 본 모습", 1.5),
    ],
  },
  {
    id: "wire-mixed",
    category: "wire",
    name: "와이어·나일론 휠 브러쉬",
    summary: "황동·스틸 와이어와 합성수지 모로 만든 휠 브러쉬",
    images: [img("wheel-mixed-wire-nylon", "황동·스틸 와이어와 흰색 합성수지 모로 만든 휠 브러쉬 5종", 1.5)],
  },
];

/** 새로 촬영한 제품 + 기존 홈페이지에서 옮긴 제품 (분류 순서대로, 새 제품이 먼저) */
export const catalogProducts: CatalogProduct[] = catalogCategories.flatMap((c) => [
  ...baseProducts
    .filter((p) => p.category === c.id)
    .map((p) => ({ ...p, images: [...p.images, ...(legacyExtraImages[p.id] ?? [])] })),
  ...legacyProducts.filter((p) => p.category === c.id),
]);

export const categoryName = (id: CatalogCategoryId) => catalogCategories.find((c) => c.id === id)?.name ?? id;
export const productById = (id: string) => catalogProducts.find((p) => p.id === id);
