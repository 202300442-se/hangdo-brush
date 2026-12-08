# 항도제일특수브러쉬 홈페이지 — 작업 규칙

## 문서
- 전체 기획: docs/MASTER_BRIEF.md
- 중간고사 실행 계획(우선): docs/PLAN.md — 마감 2026-10-21 11:59 KST
- 저장소: 202300442-se/hangdo-brush → https://202300442-se.github.io/hangdo-brush/

## 우선순위
중간고사 핵심 흐름(홈 → AI 개발 의뢰서 → 결과 → 의뢰서 복사·전달)이 끝까지 작동하는 것이 최우선. 장식·부가 기능 때문에 이를 희생하지 않는다.

## 사실 규칙
- docs/MASTER_BRIEF.md 13절의 "확정" 정보만 사실로 쓴다. 나머지는 TODO 또는 "확인 중"으로 표시.
- 회사 업력은 "1992년 10월 25일 설립 / 30년 이상". "40년" 금지. (2026-10-26 정정: 1995 → 1992)
- "국내 1위/최고/유일/세계 최고" 금지. 제품 사양·인증·고객사·수치를 지어내지 않는다.
- 브러쉬 형태·소재를 추천하지 않는다. 소재·구조는 "사용 목적에 따라 대표가 직접 제안"으로 안내한다 (2026-10-20 대표 인터뷰, 2026-12-01 문구 수정). AI 상담(`/consult`)도 같다: 소재 의견은 '대표 검토용 초안'에만 남기고 고객 답변과 보낼 글에는 넣지 않는다 (2026-12-08).
- 회사 포지셔닝: 기성품 판매가 아닌 맞춤 개발. 적용 분야는 src/data/applications.ts(대표 확인분)만 사용.

## 기술
- Next.js (App Router) + TypeScript. 운영 주소 https://hangdo-brush.vercel.app (Vercel CLI 배포, sieun-ops 계정).
- 일반 CSS + 토큰(src/styles/tokens.css), Pretendard.
- 관리자: /admin (바닥글 "관리자용 접속하기"). 비밀번호 + 인증앱 2단계. 데이터 보호는 Supabase RLS(admins 허용 목록 + aal2)가 맡는다. 화면 쪽 확인은 안내용일 뿐 보안 장치로 보지 않는다. (2026-11-30 결정)
- 배포: Vercel(운영)은 서버 렌더링 + 60초 ISR. GitHub Pages는 STATIC_EXPORT=1 정적 사본(DB 없이 src/data/catalog.ts 기본 목록).
- 브라우저에는 publishable 키만. service_role/secret 키는 쓰지 않는다.
- AI 도면 접수(`/consult`, 시험 운영): HASA 개발키는 대고객 서비스에 쓸 수 없어 심사용 코드(CONSULT_ACCESS_CODE)를 서버에서 확인한다. 키·코드는 Vercel 환경변수에만. 실제 거래처 도면으로 시험하지 않는다. `page.live.tsx`·`route.live.ts`는 정적 사본에서 빠진다.
- UI → services/* → engine/provider 구조. UI에 추천 로직을 넣지 않는다.
- 추가 의존성은 꼭 필요할 때만. UI 컴포넌트 라이브러리 사용 금지.
- API 키·비밀값을 저장소에 넣지 않는다. 개인정보를 수집·저장하지 않는다.

## UI 규칙
- 화면·컴포넌트를 바꿀 때는 `.claude/skills/web-interface-guidelines` 스킬(Vercel Web Interface Guidelines)을 따른다.
- 인위적인 효과(입자·눈송이·과한 빛줄기) 금지. 모션은 transform/opacity 위주, 동작 줄이기 설정 존중.
- 브랜드 기준: docs/BRAND.md (캐치프레이즈 "산업 현장의 문제를 해결하는 Brush Solution Company")

## 품질
- 상태: 로딩 / 정상 / 빈 결과 / 오류 / 잘못된 입력 — 각각 이유와 할 일을 안내
- 접근성: 키보드 초점 표시, aria-live 상태 안내, 레이블, prefers-reduced-motion
- 360~390px 폭에서 가로 넘침 없음
- 커밋 전: npm run build, npm test 통과

## git
- 이 폴더는 독립 저장소. 상위 폴더(C:\Users\김시은)의 git 저장소를 건드리지 않는다.
- 테스트를 통과하지 않았거나 배포 URL을 확인하지 않았으면 완료라고 말하지 않는다.
