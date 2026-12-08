import type { Metadata } from "next";
import { BrushFinder } from "@/features/finder/BrushFinder";
import { BASE_PATH } from "@/lib/asset";
import "@/styles/consult.css";
import "@/styles/finder.css";

export const metadata: Metadata = {
  title: "AI 제작상담 — 브러쉬 이름을 몰라도 괜찮습니다",
  description:
    "해결하려는 문제와 작업 환경을 단계별로 답하면, 대표가 바로 검토할 수 있는 브러쉬 개발 의뢰서를 정리해 드립니다.",
};

// AI 상담은 서버가 필요하다. 정적 사본(GitHub Pages)에서는 운영 주소로 보낸다
const CONSULT_URL = BASE_PATH ? "https://hangdo-brush.vercel.app/consult/" : "/consult/";

export default function FinderPage() {
  return (
    <>
      <section className="page-head finder-head">
        <div className="container page-head__inner">
          <p className="eyebrow">AI 제작상담 · 개발 의뢰서 작성</p>
          <h1 className="h1">브러쉬 이름을 모르셔도 괜찮습니다.</h1>
          <p className="lead">
            무엇을, 어떤 상태로 만들고 싶은지만 알려주세요. 상담에 필요한 정보를 개발 의뢰서로 정리해 드립니다. 약
            2분이면 끝나며, 기술 질문은 모두 &lsquo;잘 모르겠습니다&rsquo;로 넘어갈 수 있습니다.
          </p>
          <ul role="list" className="finder-facts small">
            <li>이 단계별 상담은 정해진 규칙으로 정리합니다 (외부 AI 미사용)</li>
            <li>입력 내용은 저장·전송되지 않습니다</li>
            <li>소재와 구조는 사용 목적에 따라 대표가 직접 제안합니다</li>
          </ul>
        </div>
      </section>
      <section className="section finder-section">
        <div className="container">
          <div className="consult-link">
            <div>
              <h2 className="h3">도면이 있으신가요?</h2>
              <p className="muted">AI가 도면의 치수를 옮겨 적고 빠진 내용만 묻습니다. 시험 운영 중이라 심사용 코드가 필요합니다.</p>
            </div>
            <a className="btn btn--secondary" href={CONSULT_URL}>
              AI 도면 접수 열기
            </a>
          </div>
          <BrushFinder />
        </div>
      </section>
    </>
  );
}
