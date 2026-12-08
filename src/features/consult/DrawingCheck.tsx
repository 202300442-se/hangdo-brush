"use client";

import { useEffect, useRef } from "react";
import { decodeMaterial } from "./materialCode";
import type { DrawingFacts, DrawingRow } from "./types";

/** 도면에서 읽은 값을 원본과 나란히 놓고 고객이 확인·수정한다 */
export function DrawingCheck({ image, facts, busy, onChange, onTurn }: { image: string; facts: DrawingFacts; busy: boolean; onChange: (d: DrawingFacts) => void; onTurn: () => void }) {
  const edit = (i: number, patch: Partial<DrawingRow>) => onChange({ ...facts, checked: false, rows: facts.rows.map((r, n) => (n === i ? { ...r, ...patch } : r)) });
  const ref = useRef<HTMLElement>(null);
  // 새 도면을 읽으면 확인할 표부터 보여 준다
  useEffect(() => {
    void ref.current?.scrollIntoView({ block: "start" });
  }, [image]);
  return (
    <section ref={ref} className="drawing" aria-labelledby="drawing-title">
      <div className="drawing__head">
        <h2 id="drawing-title" className="h3">
          도면에서 읽은 값
        </h2>
        <p>AI는 숫자나 위치 이름을 잘못 읽을 수 있습니다. 원본과 하나씩 맞춰 보고, 틀린 값은 칸에서 바로 고쳐 주세요.</p>
      </div>
      <div className="drawing__turn">
        <button type="button" className="btn btn--secondary" onClick={onTurn} disabled={busy}>
          {busy ? "읽는 중…" : "오른쪽으로 돌려 다시 읽기"}
        </button>
        <span className="small muted">도면이 옆으로 누워 있으면 눌러 주세요. 표에서 고친 값은 새로 읽은 값으로 바뀝니다.</span>
      </div>
      <div className="drawing__image" role="region" aria-label="올린 도면 (옆으로 밀어 볼 수 있습니다)" tabIndex={0}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt="올린 도면 원본" width={1600} height={1100} />
      </div>
      <div className="drawing__values">
        <ul role="list" className="drawing__rows">
          {facts.rows.map((r, i) => (
            <li key={i}>
              <input className="input" name={`part-${i}`} autoComplete="off" maxLength={60} aria-label={`${i + 1}번째 항목 이름`} placeholder="예: 전체 길이…" value={r.part} onChange={(e) => edit(i, { part: e.target.value })} />
              <input
                className="input drawing__value"
                name={`value-${i}`}
                autoComplete="off"
                spellCheck={false}
                maxLength={120}
                aria-label={`${r.part || `${i + 1}번째 항목`} 값`}
                placeholder="도면에 없음…"
                value={r.value}
                onChange={(e) => edit(i, { value: e.target.value })}
              />
              {r.part === "모 재질" && decodeMaterial(r.value).length > 0 && (
                <p className="drawing__meaning small">
                  표기 풀이: {decodeMaterial(r.value).join(" / ")}
                </p>
              )}
            </li>
          ))}
        </ul>
        {facts.notes.length > 0 && (
          <div>
            <h3 className="drawing__sub">도면 요구사항</h3>
            <ul className="drawing__notes">
              {facts.notes.map((n, i) => (
                <li key={i}>{n}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="btn-row">
          <button type="button" className="btn btn--primary" aria-pressed={facts.checked} onClick={() => onChange({ ...facts, checked: !facts.checked })}>
            {facts.checked ? "✓ 원본과 확인했습니다" : "원본과 맞습니다"}
          </button>
          {facts.rows.length < 30 && (
            <button type="button" className="btn btn--ghost" onClick={() => onChange({ ...facts, checked: false, rows: [...facts.rows, { part: "", value: "" }] })}>
              빠진 치수 추가
            </button>
          )}
        </div>
        <p className="small" aria-live="polite">
          {facts.checked ? "보낼 글에 ‘고객이 원본과 확인함’으로 적었습니다. 값을 고치면 다시 확인해 주세요." : "확인하기 전에는 보낼 글에 ‘원본과 확인 전’으로 표시됩니다."}
        </p>
      </div>
    </section>
  );
}
