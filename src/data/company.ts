// 회사 기본 정보 — docs/MASTER_BRIEF.md 13절 "확정" 정보만 기재한다.
// 갱신일: 2026-10-26 (출처: 회사 제공 — 설립일 1992-10-25로 정정)

export const company = {
  nameKo: "항도제일특수브러쉬",
  nameEn: "Hangdo Jeil Special Brush",
  ceo: "김종호",
  bizNo: "605-09-77705",
  founded: 1992,
  foundedDate: "1992-10-25",
  address: "부산광역시 강서구 공항앞길163번길 37", // 도로명 (2026-12-01 회사 확인). 지번: 대저2동 2424-1
  phone: "051-315-4012",
  fax: "051-315-4013", // 출처: 기존 회사 홈페이지 찾아오시는 길 (2026-11-30 확인). TODO: 대표 최종 확인
  email: "hokim18@nate.com",
  kakaoChannel: "https://pf.kakao.com/_qezQn",
  kakaoChat: "https://pf.kakao.com/_qezQn/chat",
  naverMap:
    "https://map.naver.com/p/search/" + encodeURIComponent("부산 강서구 공항앞길163번길 37"),
  // 부산인터넷방송국이 촬영한 회사 설비 영상 (제목은 유튜브 원제, 설명은 영상 장면 기준 — TODO: 대표 확인)
  youtube: [
    { id: "hlAkSl3nWv0", title: "노트형 브러쉬", desc: "설비가 원판 구멍마다 꼬임 와이어를 차례로 심어 노트형 브러쉬를 만듭니다." },
    { id: "AEDFOE5fz-c", title: "펀칭형 롤러 브러쉬", desc: "구멍을 낸 롤 코어에 모를 다발로 심어 롤러 브러쉬를 완성합니다." },
    { id: "V9ke9P5-acE", title: "와이어 브러쉬", desc: "보빈에 감긴 와이어 원자재를 설비로 바로 공급해 와이어 브러쉬를 만듭니다." },
  ],
  dataUpdated: "2026-10-20",
} as const;

export const history = [
  { year: 1992, title: "항도제일특수브러쉬 설립 (10월 25일)" },
  { year: 1999, title: "일본 거래처 대상 수출 시작" },
  { year: 2020, title: "백년소상공인 선정" }, // TODO: 선정 연도·명칭 확인
  { year: 2026, title: "쉴드브러쉬 관련 특허", note: "특허 명칭·번호 확인 후 갱신" },
] as const;

export const yearsInBusiness = (now = new Date()) => now.getFullYear() - company.founded;
