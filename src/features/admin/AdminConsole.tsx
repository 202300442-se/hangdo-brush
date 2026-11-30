"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useState } from "react";
import { catalogCategories, categoryName, type CatalogCategoryId } from "@/data/catalog";
import { catalogSrc } from "@/lib/asset";
import { imageIdFromPath } from "@/services/catalogService";
import { ProductEditor } from "./ProductEditor";

export type AdminImage = { id: string; product_id: string; path: string; alt: string; ratio: number; sort: number };
export type AdminProduct = {
  id: string;
  category: CatalogCategoryId;
  name: string;
  summary: string;
  featured: boolean;
  published: boolean;
  sort: number;
  updated_at: string;
  product_images: AdminImage[];
};
type Audit = { id: number; actor_email: string | null; action: string; target_table: string; target_id: string | null; at: string };

const ACTION: Record<string, string> = { INSERT: "추가", UPDATE: "수정", DELETE: "삭제" };

export function AdminConsole({ db, email, onLogout }: { db: SupabaseClient; email: string; onLogout: () => void }) {
  const [items, setItems] = useState<AdminProduct[] | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<CatalogCategoryId | "all">("all");
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [audit, setAudit] = useState<Audit[]>([]);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setError("");
    const { data, error: err } = await db
      .from("products")
      .select("id, category, name, summary, featured, published, sort, updated_at, product_images(id, product_id, path, alt, ratio, sort)")
      .order("sort", { ascending: true });
    if (err) return setError(`목록을 불러오지 못했습니다: ${err.message}`);
    setItems(
      (data as AdminProduct[]).map((p) => ({ ...p, product_images: [...p.product_images].sort((a, b) => a.sort - b.sort) })),
    );
    const { data: log } = await db
      .from("audit_log")
      .select("id, actor_email, action, target_table, target_id, at")
      .order("at", { ascending: false })
      .limit(12);
    setAudit((log as Audit[]) ?? []);
  }, [db]);

  useEffect(() => {
    void load();
  }, [load]);

  async function toggle(p: AdminProduct, field: "published" | "featured") {
    if (field === "published" && !p.published && p.product_images.length === 0)
      return setNotice(`'${p.name}'은(는) 사진이 없어 공개할 수 없습니다. 사진을 먼저 올려 주세요.`);
    const { error: err } = await db.from("products").update({ [field]: !p[field] }).eq("id", p.id);
    if (err) return setNotice(`바꾸지 못했습니다: ${err.message}`);
    setNotice(
      field === "published"
        ? `'${p.name}'을(를) ${p.published ? "비공개로" : "공개로"} 바꿨습니다. 홈페이지에는 1분 안에 반영됩니다.`
        : `'${p.name}' 대표 제품 표시를 ${p.featured ? "껐" : "켰"}습니다.`,
    );
    void load();
  }

  if (editing) {
    return (
      <ProductEditor
        db={db}
        product={editing === "new" ? null : (items?.find((p) => p.id === editing) ?? null)}
        nextSort={(items?.at(-1)?.sort ?? 0) + 10}
        onClose={(msg) => {
          setEditing(null);
          if (msg) setNotice(msg);
          void load();
        }}
      />
    );
  }

  const list = (items ?? []).filter((p) => filter === "all" || p.category === filter);

  return (
    <div className="admin-console">
      <header className="admin-top">
        <div>
          <p className="eyebrow">Admin</p>
          <h1 className="h2">제품·사진 관리</h1>
        </div>
        <div className="admin-top__me">
          <span className="small muted">{email}</span>
          <button type="button" className="btn btn--ghost" onClick={onLogout}>
            로그아웃
          </button>
        </div>
      </header>

      <div className="admin-bar">
        <label className="admin-field admin-field--inline">
          <span>분류</span>
          <select className="input" value={filter} onChange={(e) => setFilter(e.target.value as CatalogCategoryId | "all")}>
            <option value="all">전체</option>
            {catalogCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className="btn btn--primary" onClick={() => setEditing("new")}>
          + 새 제품 추가
        </button>
      </div>

      <p className="admin-msg" aria-live="polite">
        {notice}
      </p>
      {error && (
        <p className="admin-msg admin-msg--error" role="alert">
          {error}{" "}
          <button type="button" className="btn btn--ghost" onClick={() => void load()}>
            다시 시도
          </button>
        </p>
      )}

      {items === null && !error && <p className="muted">불러오는 중…</p>}
      {items && list.length === 0 && <p className="muted">이 분류에는 아직 제품이 없습니다. &lsquo;새 제품 추가&rsquo;로 만들어 주세요.</p>}

      {list.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <caption className="sr-only">제품 목록</caption>
            <thead>
              <tr>
                <th scope="col">사진</th>
                <th scope="col">제품</th>
                <th scope="col">공개</th>
                <th scope="col">대표</th>
                <th scope="col">
                  <span className="sr-only">편집</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => {
                const cover = p.product_images[0];
                return (
                  <tr key={p.id}>
                    <td>
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img className="admin-thumb" src={catalogSrc(imageIdFromPath(cover.path), 800)} alt="" width={64} height={64} />
                      ) : (
                        <span className="admin-thumb admin-thumb--none">사진 없음</span>
                      )}
                    </td>
                    <td>
                      <strong>{p.name}</strong>
                      <span className="small muted admin-sub">
                        {categoryName(p.category)} · 사진 {p.product_images.length}장
                      </span>
                    </td>
                    <td>
                      <Switch on={p.published} label={`${p.name} 공개`} onClick={() => void toggle(p, "published")} />
                    </td>
                    <td>
                      <Switch on={p.featured} label={`${p.name} 대표 제품`} onClick={() => void toggle(p, "featured")} />
                    </td>
                    <td>
                      <button type="button" className="btn btn--ghost" onClick={() => setEditing(p.id)}>
                        편집
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <section className="admin-audit" aria-labelledby="audit-title">
        <h2 id="audit-title" className="h3">
          최근 변경 기록
        </h2>
        {audit.length === 0 ? (
          <p className="small muted">아직 기록이 없습니다.</p>
        ) : (
          <ul role="list" className="admin-audit__list small">
            {audit.map((a) => (
              <li key={a.id}>
                <time dateTime={a.at}>{new Date(a.at).toLocaleString("ko-KR")}</time> · {a.actor_email ?? "시스템"} ·{" "}
                {a.target_table === "products" ? "제품" : "사진"} {ACTION[a.action] ?? a.action}
                {a.target_table === "products" && a.target_id ? ` (${a.target_id})` : ""}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Switch({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className="admin-switch" onClick={onClick}>
      <span aria-hidden="true">{on ? "켜짐" : "꺼짐"}</span>
    </button>
  );
}
