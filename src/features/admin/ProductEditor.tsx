"use client";

import type { SupabaseClient } from "@supabase/supabase-js";
import { useState } from "react";
import { catalogCategories, type CatalogCategoryId } from "@/data/catalog";
import { catalogSrc } from "@/lib/asset";
import { PHOTO_BUCKET } from "@/lib/supabase";
import { imageIdFromPath } from "@/services/catalogService";
import type { AdminImage, AdminProduct } from "./AdminConsole";
import { checkFile, processPhoto } from "./imageProcess";

type Props = {
  db: SupabaseClient;
  product: AdminProduct | null; // null = 새 제품
  nextSort: number;
  onClose: (message?: string) => void;
};

const isStorage = (path: string) => !path.startsWith("static:");
const storageFiles = (path: string) => [`${path}-1600.webp`, `${path}-800.webp`];

export function ProductEditor({ db, product, nextSort, onClose }: Props) {
  const [id, setId] = useState(product?.id ?? "");
  const [name, setName] = useState(product?.name ?? "");
  const [category, setCategory] = useState<CatalogCategoryId>(product?.category ?? "knot");
  const [summary, setSummary] = useState(product?.summary ?? "");
  const [published, setPublished] = useState(product?.published ?? false);
  const [featured, setFeatured] = useState(product?.featured ?? false);
  const [images, setImages] = useState<AdminImage[]>(product?.product_images ?? []);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [upload, setUpload] = useState("");
  const saved = Boolean(id);

  async function reloadImages(pid = id) {
    const { data } = await db
      .from("product_images")
      .select("id, product_id, path, alt, ratio, sort")
      .eq("product_id", pid)
      .order("sort", { ascending: true });
    setImages((data as AdminImage[]) ?? []);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setMsg("");
    const n = name.trim();
    if (!n) return setErr("제품 이름을 입력해 주세요.");
    if (n.length > 80) return setErr("제품 이름은 80자 이내로 입력해 주세요.");
    if (summary.length > 200) return setErr("한 줄 설명은 200자 이내로 입력해 주세요.");
    if (published && images.length === 0) return setErr("사진이 없는 제품은 공개할 수 없습니다. 먼저 저장하고 사진을 올린 뒤 공개해 주세요.");
    setBusy(true);
    const row = { name: n, category, summary: summary.trim(), published, featured };
    if (saved) {
      const { error } = await db.from("products").update(row).eq("id", id);
      setBusy(false);
      if (error) return setErr(`저장하지 못했습니다: ${error.message}`);
      setMsg(published ? "저장했습니다. 홈페이지에는 1분 안에 반영됩니다." : "저장했습니다. (비공개 상태)");
    } else {
      const newId = `${category}-${Date.now().toString(36)}`;
      const { error } = await db.from("products").insert({ id: newId, sort: nextSort, ...row, published: false });
      setBusy(false);
      if (error) return setErr(`만들지 못했습니다: ${error.message}`);
      setId(newId);
      setPublished(false);
      setMsg("제품을 만들었습니다. 이제 아래에서 사진을 올리고, 확인한 뒤 '공개'를 켜고 저장하세요.");
    }
  }

  async function onFiles(files: FileList | null) {
    if (!files?.length || !id) return;
    setErr("");
    const list = [...files];
    let sort = (images.at(-1)?.sort ?? -10) + 10;
    let ok = 0;
    const fails: string[] = [];
    for (const [i, f] of list.entries()) {
      setUpload(`${list.length}장 중 ${i + 1}번째 사진 처리 중…`);
      const bad = checkFile(f);
      if (bad) {
        fails.push(bad);
        continue;
      }
      try {
        const p = await processPhoto(f);
        const path = `products/${id}/${crypto.randomUUID()}`;
        for (const [blob, w] of [
          [p.w1600, 1600],
          [p.w800, 800],
        ] as const) {
          const { error } = await db.storage
            .from(PHOTO_BUCKET)
            .upload(`${path}-${w}.webp`, blob, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
          if (error) throw new Error(`${f.name}: 올리지 못했습니다 (${error.message})`);
        }
        const { error } = await db
          .from("product_images")
          .insert({ product_id: id, path, alt: `${name.trim() || "제품"} 사진`, ratio: p.ratio, sort });
        if (error) {
          await db.storage.from(PHOTO_BUCKET).remove(storageFiles(path));
          throw new Error(`${f.name}: 기록하지 못했습니다 (${error.message})`);
        }
        sort += 10;
        ok += 1;
      } catch (e) {
        fails.push(e instanceof Error ? e.message : `${f.name}: 알 수 없는 오류`);
      }
    }
    setUpload("");
    await reloadImages();
    setMsg(ok ? `사진 ${ok}장을 올렸습니다. 사진 설명(대체 텍스트)을 실제 모습에 맞게 고쳐 주세요.` : "");
    if (fails.length) setErr(fails.join("\n"));
  }

  async function updateAlt(im: AdminImage, alt: string) {
    const a = alt.trim();
    if (a === im.alt) return;
    if (!a) return setErr("사진 설명은 비워 둘 수 없습니다. 사진에 무엇이 보이는지 짧게 적어 주세요.");
    const { error } = await db.from("product_images").update({ alt: a }).eq("id", im.id);
    if (error) return setErr(`설명을 저장하지 못했습니다: ${error.message}`);
    setMsg("사진 설명을 저장했습니다.");
    await reloadImages();
  }

  async function move(index: number, dir: -1 | 1) {
    const a = images[index];
    const b = images[index + dir];
    if (!a || !b) return;
    await db.from("product_images").update({ sort: b.sort }).eq("id", a.id);
    await db.from("product_images").update({ sort: a.sort }).eq("id", b.id);
    await reloadImages();
  }

  async function makeCover(im: AdminImage) {
    const first = images[0];
    if (!first || first.id === im.id) return;
    await db.from("product_images").update({ sort: first.sort - 10 }).eq("id", im.id);
    setMsg("대표 사진을 바꿨습니다.");
    await reloadImages();
  }

  async function removeImage(im: AdminImage) {
    if (images.length === 1 && published) return setErr("공개 중인 제품의 마지막 사진은 지울 수 없습니다. 먼저 비공개로 바꿔 주세요.");
    if (!window.confirm("이 사진을 지울까요? 지운 사진은 되돌릴 수 없습니다.")) return;
    const { error } = await db.from("product_images").delete().eq("id", im.id);
    if (error) return setErr(`지우지 못했습니다: ${error.message}`);
    if (isStorage(im.path)) await db.storage.from(PHOTO_BUCKET).remove(storageFiles(im.path));
    setMsg("사진을 지웠습니다.");
    await reloadImages();
  }

  async function removeProduct() {
    if (!saved) return onClose();
    if (!window.confirm(`'${name}' 제품과 사진 ${images.length}장을 모두 지울까요? 되돌릴 수 없습니다. 잠시 숨기려면 '공개'만 끄세요.`))
      return;
    setBusy(true);
    const files = images.filter((im) => isStorage(im.path)).flatMap((im) => storageFiles(im.path));
    const { error } = await db.from("products").delete().eq("id", id);
    if (error) {
      setBusy(false);
      return setErr(`지우지 못했습니다: ${error.message}`);
    }
    if (files.length) await db.storage.from(PHOTO_BUCKET).remove(files);
    onClose(`'${name}' 제품을 지웠습니다.`);
  }

  return (
    <div className="admin-console">
      <header className="admin-top">
        <div>
          <button type="button" className="btn btn--ghost admin-back" onClick={() => onClose()}>
            ← 목록으로
          </button>
          <h1 className="h2">{product ? "제품 편집" : saved ? "새 제품 · 사진 올리기" : "새 제품 추가"}</h1>
        </div>
        {saved && published && (
          <a className="btn btn--ghost" href={`/products/${id}/`} target="_blank" rel="noopener">
            홈페이지에서 보기 ↗
          </a>
        )}
      </header>

      <form className="admin-form admin-form--wide" onSubmit={save} noValidate>
        <label className="admin-field">
          <span>제품 이름 *</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required />
        </label>
        <label className="admin-field">
          <span>분류 *</span>
          <select className="input" value={category} onChange={(e) => setCategory(e.target.value as CatalogCategoryId)}>
            {catalogCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field">
          <span>한 줄 설명</span>
          <input
            className="input"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            maxLength={200}
            placeholder="예: 축에 검정 모를 촘촘히 심은 긴 펀칭 롤 브러쉬"
          />
          <span className="small muted">사양·고객사 이름은 적지 마세요. 소재는 사용 목적에 따라 대표가 제안합니다.</span>
        </label>
        <div className="admin-checks">
          <label className="check">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} disabled={!saved} />
            <span>홈페이지에 공개</span>
          </label>
          <label className="check">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
            <span>대표 제품 줄에 표시</span>
          </label>
        </div>
        <div className="admin-actions">
          <button className="btn btn--primary" type="submit" disabled={busy}>
            {busy ? "저장 중…" : saved ? "저장" : "제품 만들기"}
          </button>
          {saved && (
            <button type="button" className="btn btn--ghost admin-danger" onClick={() => void removeProduct()} disabled={busy}>
              제품 삭제
            </button>
          )}
        </div>
      </form>

      <p className="admin-msg" aria-live="polite">
        {msg}
      </p>
      {err && (
        <p className="admin-msg admin-msg--error" role="alert">
          {err}
        </p>
      )}

      <section className="admin-photos" aria-labelledby="photos-title">
        <h2 id="photos-title" className="h3">
          사진 {images.length > 0 && <span className="muted">({images.length}장 · 첫 번째가 대표 사진)</span>}
        </h2>
        {!saved ? (
          <p className="muted">먼저 &lsquo;제품 만들기&rsquo;를 누르면 사진을 올릴 수 있습니다.</p>
        ) : (
          <>
            <label className="admin-upload">
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={Boolean(upload)}
                onChange={(e) => {
                  void onFiles(e.target.files);
                  e.target.value = "";
                }}
              />
              <span className="btn btn--secondary">사진 올리기 (여러 장 가능)</span>
              <span className="small muted">
                자동으로 크기를 줄이고 위치정보를 지웁니다. 거래처 이름·로고·서류가 보이는 사진은 올리지 마세요.
              </span>
            </label>
            {upload && (
              <p className="admin-msg" aria-live="polite">
                {upload}
              </p>
            )}
            {images.length === 0 && !upload && <p className="muted">아직 사진이 없습니다.</p>}
            <ol className="admin-photo-list">
              {images.map((im, i) => (
                <li key={im.id} className="admin-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={catalogSrc(imageIdFromPath(im.path), 800)} alt="" width={160} height={120} />
                  <div className="admin-photo__body">
                    <label className="admin-field">
                      <span>
                        {i === 0 ? "대표 사진 · " : ""}사진 설명 (화면낭독기용)
                      </span>
                      <input className="input" defaultValue={im.alt} maxLength={200} onBlur={(e) => void updateAlt(im, e.target.value)} />
                    </label>
                    <div className="admin-photo__btns">
                      <button type="button" className="btn btn--ghost" onClick={() => void move(i, -1)} disabled={i === 0} aria-label={`${i + 1}번째 사진 앞으로`}>
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost"
                        onClick={() => void move(i, 1)}
                        disabled={i === images.length - 1}
                        aria-label={`${i + 1}번째 사진 뒤로`}
                      >
                        ↓
                      </button>
                      {i > 0 && (
                        <button type="button" className="btn btn--ghost" onClick={() => void makeCover(im)}>
                          대표 사진으로
                        </button>
                      )}
                      <button type="button" className="btn btn--ghost admin-danger" onClick={() => void removeImage(im)}>
                        삭제
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}
      </section>
    </div>
  );
}
