import Link from "next/link";
import type { ReactNode } from "react";
import { company } from "@/data/company";

// 바닥글: 풍산 홈페이지처럼 바로가기 칸(2×3) + 회사 정보 한 블록. 모든 페이지에서 같은 크기.
const icon = (d: ReactNode) => (
  <svg className="ft-link__icon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
    {d}
  </svg>
);

const links: { href: string; label: string; external?: boolean; icon: ReactNode }[] = [
  { href: "/finder/", label: "AI 제작상담", icon: icon(<path d="M4 5h16v11H8l-4 4zM8 10h8M8 13h5" />) },
  { href: "/products/", label: "브러쉬·제품", icon: icon(<path d="M4 7h16v4H4zM6 11v8M18 11v8M9 15h6" />) },
  { href: "/order/", label: "주문조회", icon: icon(<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5zM12 15v2" />) },
  { href: "/resources/", label: "자료실", icon: icon(<path d="M4 6h6l2 2h8v11H4zM9 13h6" />) },
  { href: "/contact/", label: "고객센터", icon: icon(<path d="M5 13a7 7 0 0 1 14 0v4h-3v-5h3M5 12h3v5H5zM19 17a3 3 0 0 1-3 3h-3" />) },
  {
    href: company.kakaoChannel,
    label: "카카오톡 채널",
    external: true,
    icon: icon(<path d="M12 5c4.4 0 8 2.7 8 6s-3.6 6-8 6l-4 3v-3.6C5.6 15.4 4 13.4 4 11c0-3.3 3.6-6 8-6z" />),
  },
];

export function Footer() {
  return (
    <footer className="site-footer on-dark">
      <div className="container">
        <nav aria-label="바로가기">
          <ul role="list" className="ft-links">
            {links.map((l) => (
              <li key={l.label}>
                {l.external ? (
                  <a className="ft-link" href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.icon}
                    <span>{l.label}</span>
                    <span className="sr-only"> (새 창)</span>
                  </a>
                ) : (
                  <Link className="ft-link" href={l.href}>
                    {l.icon}
                    <span>{l.label}</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="ft-info">
          <div>
            <p className="ft-name">
              {company.nameKo} <span translate="no">{company.nameEn}</span>
            </p>
            <address className="ft-address">
              <dl>
                <div>
                  <dt>address</dt>
                  <dd>{company.address}</dd>
                </div>
                <div>
                  <dt>tel</dt>
                  <dd>
                    <a href={`tel:${company.phone}`}>{company.phone}</a>
                  </dd>
                </div>
                <div>
                  <dt>fax</dt>
                  <dd>{company.fax}</dd>
                </div>
                <div>
                  <dt>email</dt>
                  <dd>
                    <a href={`mailto:${company.email}`}>{company.email}</a>
                  </dd>
                </div>
              </dl>
            </address>
            <p className="ft-meta">
              대표 {company.ceo} · 사업자등록번호 <span className="tnum">{company.bizNo}</span>
            </p>
          </div>
          <div className="ft-side">
            <p className="ft-policy">
              <Link href="/contact/#privacy">개인정보 안내</Link>
              <span aria-hidden="true">|</span>
              <Link href="/admin/" rel="nofollow">
                관리자용 접속하기
              </Link>
            </p>
            <p className="ft-copy">
              © {new Date().getFullYear()} <span translate="no">{company.nameEn}</span>. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
