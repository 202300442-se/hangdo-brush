import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { ConsultChat } from "@/features/consult/ConsultChat";
import "@/styles/consult.css";
import "@/styles/finder.css";

export const metadata: Metadata = { title: "대화형 상담 (시험용)", robots: { index: false, follow: false } };

export default function ConsultLabPage() {
  return (
    <>
      <PageHead eyebrow="시험용 · 이 컴퓨터에서만 열립니다" title="편하게 물어보세요.">
        <p className="lead">브러쉬를 몰라도 됩니다. 가격이 궁금하면 가격부터 물어보셔도 됩니다.</p>
      </PageHead>
      <section className="section">
        <div className="container">
          <ConsultChat />
        </div>
      </section>
    </>
  );
}
