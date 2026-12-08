// 기존 회사 홈페이지(jeilbrush.com)에서 옮긴 제품 (2026-12-08)
// 기존 제품 151건 중 새 홈페이지에 없던 것을 같은 제품끼리 묶었다. 분류는 기존 홈페이지 그대로 따른다.
// 사진 속 사람 얼굴·차량·다른 회사 글자는 가렸고, 출처를 확인하지 못한 카탈로그 사진은 옮기지 않았다.
// TODO: COMPANY EXPERT REVIEW REQUIRED — 제품명·설명·묶음은 사진을 보고 추정한 것. 소재·치수는 적지 않는다.
import type { CatalogImage, CatalogProduct } from "./catalog";

export const legacyProducts: CatalogProduct[] = [
  {
    id: "abrasive-wheel-set",
    category: "abrasive",
    name: "연마사 휠 브러쉬 (여러 규격)",
    summary: "크기와 허브, 모 색상을 달리해 만든 연마사 휠 브러쉬",
    images: [
      { id: "old-90-679135-1", alt: "크기와 색이 다른 연마사 휠 브러쉬와 축 부착형 브러쉬를 흰 배경에 배열한 모습", ratio: 1.501 },
      { id: "old-90-194366-1", alt: "책상 위에 겹쳐 놓은 여러 크기의 연마사 휠 브러쉬", ratio: 0.563 },
    ],
  },
  {
    id: "abrasive-wheel-plate",
    category: "abrasive",
    name: "연마사 휠 브러쉬 (원판형)",
    summary: "금속 원판에 연마사 모를 방사형으로 고정한 휠 브러쉬",
    images: [
      { id: "old-90-193595-1", alt: "흰색 원판에 회색 모를 방사형으로 고정한 휠 브러쉬", ratio: 0.563 },
      { id: "old-90-194207-1", alt: "HANGDO JEIL BRUSH BUSAN KOREA 각인이 있는 휠 브러쉬 원판을 가까이서 본 모습", ratio: 1.212 },
      { id: "old-90-193399-1", alt: "줄자를 대어 본 회색 모 휠 브러쉬", ratio: 0.563 },
      { id: "old-90-193399-2", alt: "상자에 담긴 회색 모 휠 브러쉬 여러 묶음과 줄자", ratio: 1.776 },
      { id: "old-90-193819-1", alt: "원판 모양이 다른 회색 모 휠 브러쉬 2개", ratio: 0.563 },
      { id: "old-90-193939-1", alt: "회색 모와 밝은색 모 휠 브러쉬 2개", ratio: 0.563 },
      { id: "old-90-194187-1", alt: "가운데 홈이 있는 원판의 회색 모 휠 브러쉬", ratio: 1.165 },
      { id: "old-90-194305-1", alt: "공장 바닥에 쌓아 둔 연마사 휠 브러쉬 여러 묶음", ratio: 0.563 },
    ],
  },
  {
    id: "abrasive-wheel-ring",
    category: "abrasive",
    name: "연마사 휠 브러쉬 (링형)",
    summary: "가운데가 넓게 뚫린 링에 연마사 모를 두른 브러쉬",
    images: [
      { id: "old-90-194233-1", alt: "크기가 다른 링형 연마사 브러쉬 4개", ratio: 0.75 },
    ],
  },
  {
    id: "abrasive-wheel-hub",
    category: "abrasive",
    name: "연마사 휠 브러쉬 (허브 결합형)",
    summary: "두꺼운 금속 허브에 연마사 모를 두른 브러쉬",
    images: [
      { id: "old-90-194500-1", alt: "금속 허브에 회색 모를 두른 원통형 브러쉬 3개", ratio: 0.563 },
      { id: "old-90-194645-1", alt: "볼트 구멍이 많은 금속 허브의 회색 모 휠 브러쉬", ratio: 0.563 },
    ],
  },
  {
    id: "abrasive-cup",
    category: "abrasive",
    name: "연마사 컵 브러쉬",
    summary: "금속 컵에 검정 연마사 모를 고정한 브러쉬",
    images: [
      { id: "old-90-193437-1", alt: "상자 위에 놓인 검정 모 컵 브러쉬의 앞면과 뒷면", ratio: 0.563 },
      { id: "old-90-193459-1", alt: "상자에 줄지어 담긴 검정 모 컵 브러쉬", ratio: 0.563 },
      { id: "old-90-194096-1", alt: "검정 모 컵 브러쉬를 정면에서 가까이 본 모습", ratio: 0.391 },
    ],
  },
  {
    id: "abrasive-disc",
    category: "abrasive",
    name: "연마사 디스크 브러쉬",
    summary: "원판 위에 연마사 모 다발을 세워 심은 브러쉬",
    images: [
      { id: "old-90-194388-1", alt: "회색 모 다발을 여러 줄로 심은 원형 디스크 브러쉬", ratio: 1.778 },
      { id: "old-90-193293-1", alt: "파란색·빨간색·흰색 원판에 회색 모 다발을 심은 디스크 브러쉬들", ratio: 1.776 },
    ],
  },
  {
    id: "abrasive-end",
    category: "abrasive",
    name: "연마사 엔드 브러쉬 (축 부착형)",
    summary: "금속 컵 끝에 연마사 모를 촘촘히 모은 소형 브러쉬",
    images: [
      { id: "old-90-193208-1", alt: "금속 컵에 회색 모를 채운 원통형 엔드 브러쉬 5개", ratio: 0.563 },
      { id: "old-90-193270-1", alt: "금속 컵에 갈색 모 다발을 심은 축 부착형 브러쉬 5개", ratio: 1.776 },
      { id: "old-90-194069-1", alt: "모가 네 갈래로 나뉜 회색 브러쉬와 흰색 모 엔드 브러쉬", ratio: 2.057 },
      { id: "old-90-194261-1", alt: "가운데가 빈 청회색 모 엔드 브러쉬", ratio: 0.692 },
      { id: "old-90-194431-1", alt: "모 다발을 둥글게 심은 금속 축 부착형 브러쉬 여러 개", ratio: 1.778 },
      { id: "old-90-193497-1", alt: "엔드 브러쉬 2개와 파란 원판 디스크 브러쉬", ratio: 1.776 },
    ],
  },
  {
    id: "abrasive-roll-hollow",
    category: "abrasive",
    name: "연마사 롤 브러쉬 (중공형)",
    summary: "가운데가 뚫려 축에 끼워 쓰는 원통형 연마사 브러쉬",
    images: [
      { id: "old-90-193573-1", alt: "공장에 세워 둔 중공형 연마사 롤 브러쉬 2개", ratio: 1.776 },
      { id: "old-90-194622-1", alt: "금속 마감 링이 달린 회색 모 롤 브러쉬 4개", ratio: 0.563 },
      { id: "old-90-194342-1", alt: "연마사 모 띠를 원통에 나선형으로 감고 있는 제작 과정", ratio: 1.778 },
      { id: "old-90-194152-1", alt: "설비에 물려 가공 중인 롤 브러쉬", ratio: 0.486 },
    ],
  },
  {
    id: "abrasive-roll-tuft",
    category: "abrasive",
    name: "연마사 롤 브러쉬 (다발 식모형)",
    summary: "원통 몸체에 연마사 모 다발을 일정한 간격으로 심은 브러쉬",
    images: [
      { id: "old-90-193960-1", alt: "파란 마감 링이 있는 원통에 모 다발을 촘촘히 심은 롤 브러쉬", ratio: 2.222 },
      { id: "old-90-194014-1", alt: "설비에 물린 다발 식모형 연마사 롤 브러쉬", ratio: 2.222 },
    ],
  },
  {
    id: "knot-wheel-plate",
    category: "knot",
    name: "놋트형 휠 브러쉬 (원판형)",
    summary: "금속 원판 둘레에 꼬임 와이어 다발을 촘촘히 심은 휠 브러쉬",
    images: [
      { id: "old-10-195119-1", alt: "허브 구멍 크기가 다른 놋트형 휠 브러쉬 2개와 줄자", ratio: 0.486 },
      { id: "old-10-194956-1", alt: "줄자를 대어 본 놋트형 휠 브러쉬", ratio: 1.334 },
      { id: "old-10-194851-1", alt: "금속 원판의 놋트형 휠 브러쉬와 줄자", ratio: 0.563 },
      { id: "old-10-194851-2", alt: "볼트 구멍이 있는 놋트형 휠 브러쉬와 줄자", ratio: 0.563 },
      { id: "old-10-260642-1", alt: "공장 바닥에 놓인 대형 놋트형 휠 브러쉬", ratio: 1 },
    ],
  },
  {
    id: "knot-wheel-small",
    category: "knot",
    name: "놋트형 휠 브러쉬 (소형)",
    summary: "굵은 꼬임 와이어 다발을 간격을 두고 심은 소형 휠 브러쉬",
    images: [
      { id: "old-10-194974-1", alt: "굵은 꼬임 와이어 다발의 소형 휠 브러쉬를 정면에서 본 모습", ratio: 1.333 },
      { id: "old-10-195089-1", alt: "책상 위에 놓인 소형 놋트형 휠 브러쉬", ratio: 0.486 },
    ],
  },
  {
    id: "knot-wheel-stack",
    category: "knot",
    name: "놋트형 휠 브러쉬 (적층형)",
    summary: "여러 장을 겹쳐 쓰는 놋트형 휠 브러쉬",
    images: [
      { id: "old-10-195145-1", alt: "여러 장 겹쳐 쌓은 놋트형 휠 브러쉬 두 묶음", ratio: 2.057 },
      { id: "old-10-195163-1", alt: "상자에 나누어 담은 놋트형 휠 브러쉬", ratio: 2.057 },
    ],
  },
  {
    id: "knot-wheel-hub",
    category: "knot",
    name: "놋트형 휠 브러쉬 (허브 일체형)",
    summary: "두꺼운 허브 둘레에 꼬임 와이어를 심은 브러쉬",
    images: [
      { id: "old-10-194811-1", alt: "가운데 축 구멍이 있는 허브 일체형 놋트 브러쉬 2개", ratio: 0.563 },
    ],
  },
  {
    id: "knot-cup-small",
    category: "knot",
    name: "놋트형 컵 브러쉬 (소형)",
    summary: "금속 컵 둘레에 꼬임 와이어를 심은 소형 브러쉬",
    images: [
      { id: "old-10-194830-1", alt: "은색과 금색 꼬임 와이어 컵 브러쉬 3개를 정면에서 본 모습", ratio: 0.563 },
      { id: "old-10-194830-2", alt: "체결부가 보이게 엎어 놓은 놋트형 컵 브러쉬 3개", ratio: 0.563 },
    ],
  },
  {
    id: "knot-arc",
    category: "knot",
    name: "놋트형 곡면 브러쉬",
    summary: "휘어진 판에 꼬임 와이어 다발을 여러 줄로 심은 브러쉬",
    images: [
      { id: "old-10-195022-2", alt: "나무 상자에 담긴 활 모양 놋트형 브러쉬", ratio: 0.486 },
      { id: "old-10-195063-1", alt: "곡면 판에 일정한 간격으로 심은 와이어 다발을 옆에서 본 모습", ratio: 2.057 },
      { id: "old-10-195022-3", alt: "볼트 구멍이 있는 판 위의 와이어 다발을 가까이서 본 모습", ratio: 0.486 },
      { id: "old-10-195022-1", alt: "판에 여러 줄로 심은 와이어 다발", ratio: 0.486 },
    ],
  },
  {
    id: "knot-disc",
    category: "knot",
    name: "놋트형 디스크 브러쉬",
    summary: "원판 위에 꼬임 와이어 다발을 세워 심은 브러쉬",
    images: [
      { id: "old-10-194688-1", alt: "파란색과 회색 원판에 꼬임 와이어 다발을 심은 디스크 브러쉬 3개", ratio: 1.778 },
    ],
  },
  {
    id: "wire-tuft-disc",
    category: "knot",
    name: "와이어 다발 디스크 브러쉬",
    summary: "흰색 원판에 가는 와이어 다발을 비스듬히 심은 브러쉬",
    images: [
      { id: "old-10-194876-1", alt: "흰색 원판에 와이어 다발을 여러 줄로 심은 디스크 브러쉬 2개", ratio: 1.334 },
    ],
  },
  {
    id: "knot-roll-hollow",
    category: "knot",
    name: "놋트형 롤 브러쉬 (중공형)",
    summary: "축 구멍이 있는 원통에 꼬임 와이어를 촘촘히 심은 브러쉬",
    images: [
      { id: "old-10-194788-1", alt: "축 구멍이 있는 원통형 놋트 롤 브러쉬 2개", ratio: 1.778 },
    ],
  },
  {
    id: "knot-roll-shaft",
    category: "knot",
    name: "놋트형 롤 브러쉬 (축 장착형)",
    summary: "축에 놋트형 브러쉬를 조립한 굵은 롤 브러쉬",
    images: [
      { id: "old-10-260593-2", alt: "축에 조립해 세워 둔 놋트형 롤 브러쉬 2개", ratio: 0.743 },
      { id: "old-10-260644-1", alt: "설비에 장착한 놋트형 롤 브러쉬를 옆에서 본 모습", ratio: 1 },
    ],
  },
  {
    id: "knot-roll-long",
    category: "knot",
    name: "놋트형 롤 브러쉬 (장축형)",
    summary: "놋트형 브러쉬를 긴 축 전체에 조립한 롤 브러쉬",
    images: [
      { id: "old-10-260590-2", alt: "공장 바닥에 나란히 놓인 긴 놋트형 롤 브러쉬 3개", ratio: 0.743 },
      { id: "old-10-260589-2", alt: "설비에 나란히 장착된 긴 놋트형 롤 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "spiral-black",
    category: "spiral",
    name: "스파이럴 롤 브러쉬 (검정 모)",
    summary: "검정 모를 긴 축에 나선형으로 감은 롤 브러쉬",
    images: [
      { id: "old-20-260610-2", alt: "긴 축에 검정 모를 감은 롤 브러쉬 2개", ratio: 0.743 },
    ],
  },
  {
    id: "spiral-gold-shaft",
    category: "spiral",
    name: "스파이럴 롤 브러쉬 (금색 와이어)",
    summary: "금색 와이어를 축에 나선형으로 감은 롤 브러쉬",
    images: [
      { id: "old-20-260609-2", alt: "설비에 물린 긴 금색 와이어 롤 브러쉬", ratio: 1.341 },
      { id: "old-20-260601-2", alt: "설비에 물린 굵은 금색 와이어 롤 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "spiral-wire-shaft",
    category: "spiral",
    name: "와이어 스파이럴 롤 브러쉬 (축 장착형)",
    summary: "와이어 모를 축에 촘촘히 감은 롤 브러쉬",
    images: [
      { id: "old-20-260606-2", alt: "축에 와이어 모를 감은 롤 브러쉬 2개", ratio: 0.743 },
      { id: "old-20-260605-2", alt: "출고용으로 포장한 축 장착형 롤 브러쉬 3개", ratio: 1.341 },
    ],
  },
  {
    id: "spiral-yellow",
    category: "spiral",
    name: "스파이럴 롤 브러쉬 (노란 모)",
    summary: "노란 모를 원통에 나선형으로 감은 브러쉬",
    images: [
      { id: "old-20-260603-2", alt: "나란히 놓인 노란 모 롤 브러쉬 4개", ratio: 1.341 },
      { id: "old-20-260600-2", alt: "노란 모 띠를 굵은 축에 감고 있는 제작 과정", ratio: 1.341 },
    ],
  },
  {
    id: "spiral-white",
    category: "spiral",
    name: "스파이럴 브러쉬 (흰색 모)",
    summary: "흰색 모 띠를 코일처럼 감은 브러쉬",
    images: [
      { id: "old-20-260578-2", alt: "금속 코일에 흰색 모가 퍼져 있는 스파이럴 브러쉬", ratio: 1.341 },
      { id: "old-20-260598-2", alt: "흰색 모 띠를 축에 감고 있는 제작 과정", ratio: 1.341 },
    ],
  },
  {
    id: "spiral-green",
    category: "spiral",
    name: "스파이럴 브러쉬 (초록 모)",
    summary: "긴 초록 모를 링 모양으로 감은 브러쉬",
    images: [
      { id: "old-20-260607-2", alt: "금속 링에 긴 초록 모가 퍼져 있는 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "strip-cutout",
    category: "strip",
    name: "스트립 브러쉬 (곡선 가공형)",
    summary: "일자 채널에 심은 흰색 모를 곡선으로 깎아 낸 브러쉬",
    images: [
      { id: "old-30-260624-2", alt: "흰색 모를 둥글게 파낸 모양으로 깎은 스트립 브러쉬", ratio: 1.85 },
    ],
  },
  {
    id: "strip-roll-white",
    category: "strip",
    name: "롤형 스트립 브러쉬 (흰색 모)",
    summary: "스트립을 원통 모양으로 감은 흰색 모 브러쉬",
    images: [
      { id: "old-30-260639-1", alt: "공장에 세워 둔 흰색 원통형 브러쉬 8개", ratio: 1 },
    ],
  },
  {
    id: "strip-roll-shaft",
    category: "strip",
    name: "롤형 스트립 브러쉬 (축 장착형)",
    summary: "스트립을 긴 축에 감은 롤 브러쉬",
    images: [
      { id: "old-30-260638-1", alt: "금속 축에 장착한 롤형 브러쉬의 끝부분", ratio: 1 },
      { id: "old-30-260636-1", alt: "밝은색과 검은색 모 롤 브러쉬를 쌓아 둔 모습", ratio: 1 },
    ],
  },
  {
    id: "carwash-mint",
    category: "carwash",
    name: "세차 브러쉬 (파랑·민트)",
    summary: "파란색과 민트색 모를 번갈아 감은 대형 세차 브러쉬",
    images: [
      { id: "old-40-058651-1", alt: "공장에서 파란색과 민트색 모를 번갈아 감아 만드는 대형 세차 브러쉬", ratio: 1.778 },
      { id: "old-40-260658-2", alt: "파란색과 민트색 모가 번갈아 놓인 세차 브러쉬 표면", ratio: 1 },
    ],
  },
  {
    id: "carwash-lime",
    category: "carwash",
    name: "세차 브러쉬 (파랑·연두)",
    summary: "파란색과 연두색 모를 나선으로 감은 세차 브러쉬",
    images: [
      { id: "old-40-260660-2", alt: "파란색과 연두색 모가 나선으로 감긴 대형 세차 브러쉬", ratio: 1 },
    ],
  },
  {
    id: "carwash-purple",
    category: "carwash",
    name: "세차 브러쉬 (보라)",
    summary: "긴 보라색 모를 사용한 세차 브러쉬",
    images: [
      { id: "old-40-058580-1", alt: "공장 바닥에 놓인 보라색 모 세차 브러쉬 2개", ratio: 0.562 },
    ],
  },
  {
    id: "carwash-blue-long",
    category: "carwash",
    name: "세차 브러쉬 (파랑)",
    summary: "길고 부드럽게 늘어지는 파란 모의 세차 브러쉬",
    images: [
      { id: "old-40-260577-2", alt: "공장에 나란히 쌓아 둔 긴 파란 모 세차 브러쉬", ratio: 1.341 },
      { id: "old-40-260597-2", alt: "축이 보이게 쌓아 둔 파란 모 세차 브러쉬", ratio: 1.341 },
      { id: "old-40-260596-2", alt: "설비 옆에 놓인 긴 파란 모 세차 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "carwash-green",
    category: "carwash",
    name: "세차 브러쉬 (초록)",
    summary: "긴 초록 모를 축에 두른 세차 브러쉬",
    images: [
      { id: "old-40-260594-2", alt: "축 끝에서 본 긴 초록 모 세차 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "snow-brush",
    category: "carwash",
    name: "스노우 브러쉬",
    summary: "제설 장비에 장착하는 파란 모 롤 브러쉬",
    images: [
      { id: "old-40-260677-2", alt: "장비에 장착한 파란 모 스노우 브러쉬", ratio: 1.255 },
    ],
  },
  {
    id: "punch-rows-blue",
    category: "punching",
    name: "펀칭 롤 브러쉬 (띄움 배열)",
    summary: "파란 모를 구역별로 띄워 심은 대형 롤 브러쉬",
    images: [
      { id: "old-50-252594-1", alt: "흰색 원통에 파란 모를 구역별로 띄워 심은 롤 브러쉬 2개", ratio: 1.776 },
      { id: "old-50-058216-1", alt: "설비에서 흰색 원통에 파란 모를 심고 있는 모습", ratio: 1.776 },
    ],
  },
  {
    id: "punch-rows-green",
    category: "punching",
    name: "펀칭 롤 브러쉬 (초록 모 사선 배열)",
    summary: "대형 원통에 초록 모를 사선으로 심은 브러쉬",
    images: [
      { id: "old-50-059690-1", alt: "초록 모를 사선으로 심은 대형 원통 브러쉬 4개", ratio: 1.776 },
    ],
  },
  {
    id: "punch-white-long",
    category: "punching",
    name: "펀칭 롤 브러쉬 (흰색 모 장축형)",
    summary: "긴 원통에 흰색 모를 촘촘히 심은 롤 브러쉬",
    images: [
      { id: "old-50-252403-1", alt: "설비에 걸린 긴 흰색 모 펀칭 롤 브러쉬", ratio: 1.778 },
      { id: "old-50-252493-1", alt: "자동 설비가 긴 원통에 흰색 모를 심고 있는 모습", ratio: 1.778 },
    ],
  },
  {
    id: "punch-white-line",
    category: "punching",
    name: "펀칭 롤 브러쉬 (흰색 모 일자 배열)",
    summary: "검정 원통에 흰색 모를 일자 줄로 심은 브러쉬",
    images: [
      { id: "old-50-059029-1", alt: "검정 원통에 흰색 모를 줄지어 심은 브러쉬 3개", ratio: 1.776 },
    ],
  },
  {
    id: "punch-black-helix",
    category: "punching",
    name: "펀칭 브러쉬 (검정 모 나선 배열)",
    summary: "흰색 원통에 긴 검정 모를 나선 줄로 심은 브러쉬",
    images: [
      { id: "old-50-252576-1", alt: "흰색 원통에 긴 검정 모를 나선으로 심은 브러쉬", ratio: 1.776 },
    ],
  },
  {
    id: "punch-vee",
    category: "punching",
    name: "펀칭 롤 브러쉬 (V자 배열)",
    summary: "축 일체형 원통에 모 다발을 규칙적인 무늬로 심은 롤 브러쉬",
    images: [
      { id: "old-50-252612-1", alt: "밝은색 원통에 검정 모 다발을 V자 무늬로 심은 긴 롤 브러쉬", ratio: 0.563 },
      { id: "old-50-252612-2", alt: "모 다발이 일정하게 배열된 롤 브러쉬의 끝부분", ratio: 1.776 },
    ],
  },
  {
    id: "punch-helix-long",
    category: "punching",
    name: "펀칭 롤 브러쉬 (장축 나선형)",
    summary: "긴 축에 검정 모를 굵은 나선 띠로 심은 브러쉬",
    images: [
      { id: "old-50-260612-2", alt: "긴 축에 검정 모를 굵은 나선으로 심은 롤 브러쉬", ratio: 0.743 },
    ],
  },
  {
    id: "punch-color-drum",
    category: "punching",
    name: "펀칭 드럼 브러쉬 (색상별)",
    summary: "원통에 초록·흰색·파란 모 다발을 심은 대형 브러쉬",
    images: [
      { id: "old-50-252552-1", alt: "팔레트 위에 놓인 초록·흰색·파란 모 드럼 브러쉬", ratio: 0.45 },
    ],
  },
  {
    id: "punch-yellow-drum",
    category: "punching",
    name: "펀칭 드럼 브러쉬 (노란 모)",
    summary: "굵은 원통에 긴 노란 모를 심은 대형 브러쉬",
    images: [
      { id: "old-50-252535-1", alt: "세워 둔 노란 모 대형 드럼 브러쉬", ratio: 0.486 },
    ],
  },
  {
    id: "punch-color-core",
    category: "punching",
    name: "펀칭 롤 브러쉬 (빨강·주황)",
    summary: "흰색 코어에 빨간색과 주황색 모를 심은 브러쉬",
    images: [
      { id: "old-50-260579-2", alt: "흰색 코어에 빨간색과 주황색 모를 심은 브러쉬 2개", ratio: 1.341 },
    ],
  },
  {
    id: "punch-wood-yellow",
    category: "punching",
    name: "목재 펀칭 롤 브러쉬 (노란 모)",
    summary: "나무 몸체에 노란 모를 심은 롤 브러쉬",
    images: [
      { id: "old-50-252469-1", alt: "나무 몸체에 노란 모를 심은 롤 브러쉬 4개", ratio: 1.778 },
    ],
  },
  {
    id: "punch-wood-shaft",
    category: "punching",
    name: "목재 펀칭 롤 브러쉬 (축 장착형)",
    summary: "나무 원통에 모를 여러 줄로 심고 축을 끼운 브러쉬",
    images: [
      { id: "old-50-260574-2", alt: "나무 원통에 모를 줄지어 심은 축 장착형 롤 브러쉬 3개", ratio: 1.341 },
    ],
  },
  {
    id: "punch-wood-wheel",
    category: "punching",
    name: "목재 휠 브러쉬",
    summary: "나무 원판 둘레에 모 다발을 심은 브러쉬",
    images: [
      { id: "old-50-260654-1", alt: "나무 원판 둘레에 갈색 모를 심은 휠 브러쉬 2개", ratio: 1 },
    ],
  },
  {
    id: "punch-stepped",
    category: "punching",
    name: "펀칭 브러쉬 (계단형)",
    summary: "지름이 단계적으로 달라지는 몸체에 흰색 모를 심은 브러쉬",
    images: [
      { id: "old-50-260619-2", alt: "위로 갈수록 가늘어지는 계단형 흰색 펀칭 브러쉬 2개", ratio: 0.743 },
    ],
  },
  {
    id: "punch-wing",
    category: "punching",
    name: "펀칭 브러쉬 (날개형)",
    summary: "원통 둘레에 모 줄을 날개처럼 세운 브러쉬",
    images: [
      { id: "old-50-260586-2", alt: "원통 둘레에 모 줄을 날개처럼 세운 브러쉬 2개", ratio: 1.341 },
    ],
  },
  {
    id: "punch-disc-floor",
    category: "punching",
    name: "펀칭 디스크 브러쉬",
    summary: "원판에 흰색 모 다발을 여러 겹으로 심은 브러쉬",
    images: [
      { id: "old-50-260622-2", alt: "검정 원판에 흰색 모를 여러 겹으로 심은 디스크 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "punch-disc-cut",
    category: "punching",
    name: "펀칭 판 브러쉬 (한쪽 절단형)",
    summary: "한쪽을 잘라 낸 원판에 검정 모 다발을 심은 브러쉬",
    images: [
      { id: "old-50-260613-2", alt: "한쪽이 잘린 검정 원판에 모 다발을 심은 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "punch-frame",
    category: "punching",
    name: "펀칭 판 브러쉬 (사각 틀형)",
    summary: "사각 틀 모양 판 둘레에 흰색 모를 심은 브러쉬",
    images: [
      { id: "old-50-260621-2", alt: "볼트 구멍이 있는 사각 틀 둘레에 흰색 모를 심은 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "punch-block",
    category: "punching",
    name: "펀칭 블록 브러쉬",
    summary: "작은 블록에 흰색 모를 촘촘히 심은 브러쉬",
    images: [
      { id: "old-50-260615-2", alt: "흰색 모를 촘촘히 심은 작은 블록 브러쉬 여러 개", ratio: 1.341 },
    ],
  },
  {
    id: "punch-wire-row",
    category: "punching",
    name: "다발 브러쉬 (일렬형)",
    summary: "받침에 긴 모 다발을 한 줄로 세운 브러쉬",
    images: [
      { id: "old-50-260618-2", alt: "검정 받침에 은색 모 다발을 한 줄로 세운 브러쉬", ratio: 1.341 },
      { id: "old-50-260616-2", alt: "받침에 곧은 와이어 다발을 한 줄로 세운 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "wire-wheel-plate",
    category: "wire",
    name: "와이어 휠 브러쉬 (원판형)",
    summary: "금속 원판에 와이어를 방사형으로 고정한 휠 브러쉬",
    images: [
      { id: "old-60-251996-1", alt: "팔레트 위에 여러 층으로 쌓은 와이어 휠 브러쉬", ratio: 0.562 },
    ],
  },
  {
    id: "wire-wheel-gold",
    category: "wire",
    name: "와이어 휠 브러쉬 (금색 와이어)",
    summary: "금색 와이어를 방사형으로 고정한 휠 브러쉬",
    images: [
      { id: "old-60-252222-1", alt: "금속 원판이 있는 금색 와이어 휠 브러쉬 네 묶음", ratio: 0.858 },
      { id: "old-60-252019-1", alt: "상자에 가득 담긴 금색 와이어 휠 브러쉬", ratio: 2.043 },
    ],
  },
  {
    id: "wire-wheel-wide",
    category: "wire",
    name: "와이어 휠 브러쉬 (광폭형)",
    summary: "넓은 폭의 허브에 와이어를 두른 브러쉬",
    images: [
      { id: "old-60-252197-1", alt: "축 구멍과 키홈이 있는 광폭 금색 와이어 브러쉬", ratio: 1.165 },
      { id: "old-60-252382-1", alt: "상자에 담긴 광폭 와이어 브러쉬 5개", ratio: 1.776 },
    ],
  },
  {
    id: "wire-wheel-large",
    category: "wire",
    name: "대형 와이어 휠 브러쉬",
    summary: "노란 원판에 긴 와이어를 두른 대형 휠 브러쉬",
    images: [
      { id: "old-60-260665-2", alt: "노란 원판에 긴 금색 와이어를 두른 대형 휠 브러쉬", ratio: 1 },
    ],
  },
  {
    id: "wire-cup",
    category: "wire",
    name: "와이어 컵 브러쉬",
    summary: "금속 컵에 와이어 모를 고정한 브러쉬",
    images: [
      { id: "old-60-260681-2", alt: "크기가 다른 와이어 컵 브러쉬 5개", ratio: 1 },
      { id: "old-60-260679-2", alt: "은색 와이어 휠 브러쉬와 컵 브러쉬 2개", ratio: 1 },
      { id: "old-60-252077-1", alt: "금색 와이어 컵 브러쉬 1개를 옆에서 본 모습", ratio: 1.778 },
    ],
  },
  {
    id: "wire-end",
    category: "wire",
    name: "와이어 엔드 브러쉬",
    summary: "짧은 축 끝에 와이어를 묶은 소형 브러쉬",
    images: [
      { id: "old-60-252052-1", alt: "상자에 줄지어 담긴 금색 와이어 엔드 브러쉬", ratio: 0.562 },
    ],
  },
  {
    id: "wire-rod",
    category: "wire",
    name: "와이어 봉 브러쉬",
    summary: "긴 금속 봉 끝에 와이어를 단 브러쉬",
    images: [
      { id: "old-60-058779-1", alt: "끝에 와이어가 달린 긴 금속 봉 브러쉬 여러 개", ratio: 0.563 },
    ],
  },
  {
    id: "wire-helix-rod",
    category: "wire",
    name: "와이어 나선 브러쉬 (축형)",
    summary: "금속 축에 와이어를 나선으로 두른 브러쉬",
    images: [
      { id: "old-60-260662-2", alt: "금속 축에 와이어를 나선으로 두른 브러쉬 4개", ratio: 0.842 },
    ],
  },
  {
    id: "wire-roll-small",
    category: "wire",
    name: "와이어 롤 브러쉬 (소형)",
    summary: "와이어를 촘촘히 두른 작은 원통형 브러쉬",
    images: [
      { id: "old-60-252241-1", alt: "작업대에 쌓아 둔 소형 와이어 롤 브러쉬 수십 개", ratio: 0.486 },
    ],
  },
  {
    id: "wire-roll-keyway",
    category: "wire",
    name: "와이어 롤 브러쉬 (중공형)",
    summary: "키홈이 있는 허브에 와이어를 두른 원통형 브러쉬",
    images: [
      { id: "old-60-251132-1", alt: "키홈이 있는 원통형 와이어 롤 브러쉬 여러 개", ratio: 1.778 },
    ],
  },
  {
    id: "wire-roll-large",
    category: "wire",
    name: "대형 와이어 롤 브러쉬",
    summary: "노란 마감판이 있는 굵은 와이어 롤 브러쉬",
    images: [
      { id: "old-60-260663-2", alt: "노란 마감판이 있는 굵은 와이어 롤 브러쉬 2개", ratio: 1.392 },
    ],
  },
  {
    id: "sweeper-main-yellow",
    category: "sweeper",
    name: "메인 브러쉬 (노란 모)",
    summary: "노면 청소 장비에 장착하는 노란 모 롤 브러쉬",
    images: [
      { id: "old-70-260671-2", alt: "바닥에 나란히 놓인 노란 모 메인 브러쉬 2개", ratio: 0.8 },
      { id: "old-70-260673-2", alt: "장비 앞에 장착한 노란 모 메인 브러쉬", ratio: 1.255 },
    ],
  },
  {
    id: "sweeper-main-orange",
    category: "sweeper",
    name: "메인 브러쉬 (주황 모)",
    summary: "사각 축 구멍이 있는 주황 모 롤 브러쉬",
    images: [
      { id: "old-70-260674-2", alt: "사각 축 구멍이 있는 주황 모 메인 브러쉬 2개", ratio: 1.255 },
    ],
  },
  {
    id: "sweeper-main-red",
    category: "sweeper",
    name: "메인 브러쉬 (나선 배열)",
    summary: "원통에 붉은 모를 나선 줄로 심은 브러쉬",
    images: [
      { id: "old-70-260676-2", alt: "원통에 붉은 모를 나선으로 심은 메인 브러쉬들", ratio: 1.255 },
    ],
  },
  {
    id: "sweeper-side-black",
    category: "sweeper",
    name: "사이드 브러쉬 (검정 모)",
    summary: "링에 굵은 검정 모를 바깥으로 펼쳐 심은 브러쉬",
    images: [
      { id: "old-70-260651-2", alt: "흰색 링에 검정 모를 펼쳐 심은 사이드 브러쉬 3개", ratio: 1.294 },
      { id: "old-70-260583-2", alt: "검정 모 사이드 브러쉬를 정면에서 본 모습", ratio: 1.341 },
      { id: "old-70-260670-2", alt: "검정 모 사이드 브러쉬 2개와 노란 모 메인 브러쉬 2개", ratio: 1 },
    ],
  },
  {
    id: "sweeper-side-yellow",
    category: "sweeper",
    name: "사이드 브러쉬 (노란 모)",
    summary: "링에 굵은 노란 모를 바깥으로 펼쳐 심은 브러쉬",
    images: [
      { id: "old-70-260626-2", alt: "넓은 링에 노란 모를 펼쳐 심은 사이드 브러쉬", ratio: 1.341 },
    ],
  },
  {
    id: "sweeper-side-cone",
    category: "sweeper",
    name: "사이드 브러쉬 (원뿔형)",
    summary: "나무 원판에 모를 원뿔 모양으로 세워 심은 브러쉬",
    images: [
      { id: "old-70-260668-2", alt: "나무 원판에 노란색과 검은색 모를 세워 심은 사이드 브러쉬 3개", ratio: 1.457 },
    ],
  },
  {
    id: "sweeper-side-disc",
    category: "sweeper",
    name: "사이드 브러쉬 (원판형)",
    summary: "원판에 모 다발을 여러 겹으로 심은 브러쉬",
    images: [
      { id: "old-70-260580-2", alt: "흰색 원판에 노란 모와 회색 모를 심은 사이드 브러쉬 2개", ratio: 2.027 },
      { id: "old-70-260667-2", alt: "검정 원판에 흰색 모를 여러 줄로 심은 사이드 브러쉬", ratio: 1 },
    ],
  },
  {
    id: "special-cup",
    category: "special",
    name: "대형 꼬임 와이어 컵 브러쉬",
    summary: "금속 몸체에 꼬임 와이어를 둥글게 심은 대형 브러쉬",
    images: [
      { id: "old-80-260584-2", alt: "축과 볼트가 있는 금속 몸체의 대형 꼬임 와이어 컵 브러쉬", ratio: 1.341 },
      { id: "old-80-260632-2", alt: "모가 위로 향하게 놓은 대형 꼬임 와이어 컵 브러쉬", ratio: 1.578 },
    ],
  },
  {
    id: "special-roll-hollow",
    category: "special",
    name: "특수 롤 브러쉬 (중공형)",
    summary: "두꺼운 원통에 회색 모를 촘촘히 두른 롤 브러쉬",
    images: [
      { id: "old-80-260634-2", alt: "가운데가 뚫린 회색 롤 브러쉬", ratio: 0.743 },
    ],
  },
  {
    id: "special-roll-shaft",
    category: "special",
    name: "특수 롤 브러쉬 (금속 축형)",
    summary: "가공한 금속 축에 모를 촘촘히 두른 긴 롤 브러쉬",
    images: [
      { id: "old-80-260631-2", alt: "가공한 금속 축이 달린 긴 롤 브러쉬", ratio: 0.743 },
    ],
  },
  {
    id: "special-roll-large",
    category: "special",
    name: "대형 특수 롤 브러쉬",
    summary: "큰 축에 모를 두르고 보호재로 감싸 출고하는 롤 브러쉬",
    images: [
      { id: "old-80-260629-2", alt: "보호재를 걷어 대형 롤 브러쉬의 모를 확인하는 모습", ratio: 1.341 },
      { id: "old-80-260627-2", alt: "노란 보호 필름으로 감싼 대형 롤 브러쉬", ratio: 1.341 },
    ],
  },
];

/** 새 홈페이지에 이미 있던 제품에 더하는 사진 */
export const legacyExtraImages: Record<string, CatalogImage[]> = {
  "abrasive-roll": [
    { id: "old-90-678853-1", alt: "회색 연마사 롤 브러쉬 7개를 비스듬히 본 모습", ratio: 1.501 },
    { id: "old-90-678853-2", alt: "회색 연마사 롤 브러쉬 7개를 위에서 본 모습", ratio: 1.501 },
    { id: "old-90-678853-4", alt: "회색 연마사 롤 브러쉬의 모와 축을 가까이서 본 모습", ratio: 1.501 },
  ],
  "knot-wheel-set": [
    { id: "old-10-194997-1", alt: "설비가 원판에 꼬임 와이어를 차례로 심고 있는 모습", ratio: 1.165 },
  ],
  "punch-black": [
    { id: "old-50-059551-1", alt: "자동 설비가 검정 원통에 구멍을 내고 모를 심고 있는 모습", ratio: 1.776 },
    { id: "old-50-058856-1", alt: "펀칭 롤 브러쉬의 몸체가 되는 검정 봉과 생산 설비", ratio: 0.563 },
  ],
};
