import type { Metadata } from "next";
import { ConsultGate } from "@/features/consult/ConsultGate";
import "@/styles/consult.css";
import "@/styles/finder.css";

export const metadata: Metadata = {
  title: "AI 도면 접수 상담 (시험 운영)",
  description: "도면을 올리면 AI가 치수를 옮겨 적고, 제작에 빠진 내용을 물어 대표가 검토할 글로 정리합니다.",
  robots: { index: false, follow: false },
};

export default function ConsultPage() {
  return (
    <>
      <section className="page-head finder-head">
        <div className="container page-head__inner">
          <p className="eyebrow">AI 도면 접수 · 시험 운영</p>
          <h1 className="h1">도면을 올리면, 빠진 것만 묻습니다.</h1>
          <p className="lead">AI가 도면의 치수를 옮겨 적고 제작에 필요한 나머지를 여쭤봅니다. 정리된 글은 대표가 바로 검토할 수 있습니다. 도면이 없으면 말이나 사진으로 시작하세요.</p>
          <ul role="list" className="finder-facts small">
            <li>읽은 값은 원본과 직접 확인합니다</li>
            <li>재질과 구조는 대표가 정합니다</li>
            <li>이 사이트에는 대화와 도면을 저장하지 않습니다</li>
          </ul>
        </div>
      </section>
      <section className="section finder-section">
        <div className="container">
          <ConsultGate />
        </div>
      </section>
    </>
  );
}
