import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { ApplicationSearch } from "@/features/applications/ApplicationSearch";
import { CatalogBrowser } from "@/features/catalog/CatalogBrowser";
import { ProductRail } from "@/features/catalog/ProductRail";
import { getCatalog } from "@/services/catalogService";
import "@/styles/catalog.css";
import "@/styles/finder.css";
import "@/styles/home.css";
import "@/styles/pages.css";

export const metadata: Metadata = {
  title: "브러쉬·제품",
  description:
    "연마사·놋트형·스파이럴·스트립·세차솔·펀칭·와이어·청소차·특수 롤 브러쉬 — 항도제일특수브러쉬의 브러쉬 종류별 적용 분야와 개발 사례.",
};

// 관리자 화면에서 바꾼 내용이 1분 안에 반영되도록 다시 만든다
export const revalidate = 60;

export default async function ProductsPage() {
  const { products } = await getCatalog();
  return (
    <>
      <PageHead eyebrow="Brush & Products" title={<>같은 &lsquo;세척&rsquo;도<br />공정마다 다른 브러쉬가 필요합니다.</>}>
        <p className="lead">
          대상의 형상, 표면의 민감도, 물·약품 조건, 라인 속도가 모두 다르기 때문에 브러쉬도 공정에 맞춰 설계합니다. 아래
          종류는 출발점일 뿐, 대부분의 제품은 의뢰마다 새로 개발합니다.
        </p>
      </PageHead>

      <section className="section catalog-section" id="catalog" aria-labelledby="catalog-title">
        <div className="container">
          <div className="catalog__head">
            <p className="eyebrow">Featured</p>
            <h2 id="catalog-title" className="h2">
              대표 제품
            </h2>
          </div>
          <ProductRail products={products.filter((p) => p.featured)} />

          <div className="catalog__head catalog__head--all" id="all-products">
            <p className="eyebrow">All Products</p>
            <h2 className="h2">전체 제품</h2>
            <p className="small muted">사진은 실제 제작품입니다. 제품명·분류는 회사 확인 후 갱신될 수 있습니다.</p>
          </div>
          <CatalogBrowser products={products} />
        </div>
      </section>

      <section className="section section--subtle" aria-labelledby="challenge-title">
        <div className="container">
          <div className="band-head">
            <p className="eyebrow">Process Challenges</p>
            <h2 id="challenge-title" className="h2">
              공정별로 풀어야 할 과제
            </h2>
          </div>
          <ApplicationSearch />
        </div>
      </section>

      <section className="section section--dark on-dark">
        <div className="container contact-cta">
          <h2 className="h2">우리 공정에 맞는 브러쉬가 필요하다면</h2>
          <p className="lead">해결하려는 문제만 알려주세요. 대표가 검토할 수 있는 의뢰서로 정리해 드립니다.</p>
          <Link href="/finder/" className="btn btn--primary btn--lg">
            AI 제작상담 시작
          </Link>
        </div>
      </section>
    </>
  );
}
