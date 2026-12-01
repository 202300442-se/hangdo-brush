import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryName } from "@/data/catalog";
import { company } from "@/data/company";
import { Carousel } from "@/features/catalog/Carousel";
import { catalogSrc } from "@/lib/asset";
import { getCatalog, getProduct } from "@/services/catalogService";
import "@/styles/catalog.css";
import "@/styles/pages.css";

export const revalidate = 60;

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { product: p } = await getProduct(id);
  if (!p) return {};
  return { title: `${p.name} · ${categoryName(p.category)}`, description: `${p.summary}. 항도제일특수브러쉬 맞춤 제작.` };
}

export default async function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { product: p, products } = await getProduct(id);
  if (!p) notFound();

  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4);

  return (
    <>
      <section className="section pdp">
        <div className="container">
          <nav className="pdp__crumbs small" aria-label="현재 위치">
            <Link href="/products/">브러쉬·제품</Link>
            <span aria-hidden="true"> / </span>
            <Link href={`/products/?cat=${p.category}`}>{categoryName(p.category)}</Link>
          </nav>

          <div className="pdp__grid">
            <Carousel images={p.images} label={p.name} sizes="(min-width: 960px) 58vw, 100vw" priority />

            <div className="pdp__info">
              <p className="eyebrow">{categoryName(p.category)}</p>
              <h1 className="h2 pdp__name">{p.name}</h1>
              <p className="lead pdp__summary">{p.summary}</p>

              <dl className="pdp__facts">
                <div>
                  <dt>제작 방식</dt>
                  <dd>주문 제작 — 공정에 맞춰 치수·모 소재·밀도를 정합니다</dd>
                </div>
                <div>
                  <dt>소재·사양</dt>
                  <dd>사용 목적에 따라 대표가 직접 제안합니다</dd>
                </div>
              </dl>

              <div className="pdp__actions">
                <Link href="/finder/" className="btn btn--primary btn--lg">
                  이 제품으로 제작 문의
                </Link>
                <a href={`tel:${company.phone.replace(/[^0-9]/g, "")}`} className="btn btn--ghost btn--lg">
                  전화 {company.phone}
                </a>
              </div>

              <div className="pdp__buyer">
                <p className="pdp__buyer-title">이미 이 제품을 주문하셨나요?</p>
                <p className="small muted">
                  구매 고객 전용 후기 작성 · 비밀 건의 · 같은 제품 재주문 · 치수 변경 주문 기능을 준비하고 있습니다. 지금은
                  전화나 카카오톡 채널로 주문번호와 함께 알려 주세요.
                </p>
              </div>

              <p className="small muted pdp__note">
                사진은 실제 제작품입니다. 제품명·분류는 회사 확인 후 갱신될 수 있습니다.
              </p>
            </div>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="section section--subtle" aria-labelledby="related-title">
          <div className="container">
            <h2 id="related-title" className="h3 band-head">
              같은 분류의 다른 제품
            </h2>
            <ul role="list" className="catalog__grid">
              {related.map((r) => (
                <li key={r.id}>
                  <Link href={`/products/${r.id}/`} className="pcard">
                    <span className="pcard__media">
                      <img
                        src={catalogSrc(r.images[0].id, 800)}
                        alt=""
                        width={800}
                        height={800}
                        loading="lazy"
                        decoding="async"
                      />
                    </span>
                    <span className="pcard__name">{r.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
