"use client";

import { useEffect, useRef, useState } from "react";
import { sendConsult } from "@/services/consultService";
import { knownOf } from "./engine";
import { emptyState, type ConsultResponse } from "./types";

type Line = { id: number; who: "customer" | "company"; text: string };

const HELLO: Line = { id: 0, who: "company", text: "안녕하세요. 어떤 브러쉬가 필요하신가요? 생각나는 대로 적어 주세요." };
const EXAMPLES = ["돈모 브러쉬 100개 만들려는데 대략 얼마예요?", "무 씻는 기계에 들어가는 브러쉬를 바꾸고 싶어요", "브러쉬가 빨리 닳는데 상담받고 싶어요"];

export function ConsultChat() {
  const [lines, setLines] = useState<Line[]>([HELLO]);
  const [last, setLast] = useState<ConsultResponse | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);
  const state = last?.state ?? emptyState;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, busy]);

  async function send(raw: string) {
    const t = raw.trim();
    if (busy) return;
    if (!t) {
      setError("궁금한 점을 한 줄이라도 적어 주세요.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setBusy(true);
    try {
      const r = await sendConsult(t, state);
      setLines((l) => [
        ...l,
        { id: nextId.current++, who: "customer", text: t },
        ...r.messages.map((m): Line => ({ id: nextId.current++, who: "company", text: m })),
      ]);
      setLast(r);
      setText("");
    } catch {
      setText(t);
      setError("답변을 받지 못했습니다. 적은 내용은 그대로 있으니 다시 보내 주세요.");
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  function restart() {
    if (!window.confirm("지금까지의 대화를 지우고 처음부터 시작할까요?")) return;
    setLines([HELLO]);
    setLast(null);
    setText("");
    setError("");
    inputRef.current?.focus();
  }

  const known = knownOf(state);

  return (
    <div className="consult">
      <div className="consult__main">
        <div className="consult__log" ref={logRef} role="log" aria-label="상담 대화" tabIndex={0}>
          {lines.map((l) => (
            <p key={l.id} className={`consult__line consult__line--${l.who}`}>
              <span className="sr-only">{l.who === "customer" ? "나: " : "상담: "}</span>
              {l.text}
            </p>
          ))}
          {busy && <p className="consult__line consult__line--company muted">확인하고 있습니다…</p>}
        </div>

        {lines.length === 1 && (
          <ul role="list" className="consult__examples" aria-label="질문 예시">
            {EXAMPLES.map((e) => (
              <li key={e}>
                <button type="button" onClick={() => void send(e)} disabled={busy}>
                  {e}
                </button>
              </li>
            ))}
          </ul>
        )}

        <form
          className="consult__form"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            void send(text);
          }}
        >
          <label htmlFor="consult-text" className="field__label">
            메시지
          </label>
          <textarea
            id="consult-text"
            name="message"
            ref={inputRef}
            className="input"
            rows={2}
            maxLength={500}
            autoComplete="off"
            placeholder="예: 돈모 100개 대략 얼마예요…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send(text);
              }
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby="consult-note"
          />
          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
          <p id="consult-note" className="small muted">
            적은 내용은 답변을 만들기 위해 외부 AI(HASA)로 보내며, 이 사이트에는 저장하지 않습니다. 이름·연락처는 적지 마세요.
          </p>
          <div className="btn-row">
            <button type="submit" className="btn btn--primary" disabled={busy}>
              {busy ? "보내는 중…" : "메시지 보내기"}
            </button>
            {lines.length > 1 && (
              <button type="button" className="btn btn--ghost" onClick={restart} disabled={busy}>
                처음부터 다시
              </button>
            )}
          </div>
        </form>
      </div>

      <aside className="consult__side" aria-label="정리된 내용">
        <h2 className="h3">지금까지 정리된 내용</h2>
        {known.length ? (
          <dl className="kv">
            {known.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="muted">대화를 시작하면 여기에 정리됩니다.</p>
        )}
        {last?.mode === "rules" && <p className="small muted">AI에 연결하지 못해 정해진 질문으로 진행하고 있습니다.</p>}
        {last?.state.done && (
          <>
            <CopyBox title="회사에 보낼 글" text={last.request} />
            {last.state.wantsPrice && <CopyBox title="대표 답장 틀 (시험 화면에만 표시)" text={last.answerForm} />}
          </>
        )}
      </aside>
    </div>
  );
}

function CopyBox({ title, text }: { title: string; text: string }) {
  const [msg, setMsg] = useState("");
  return (
    <section className="consult__copy" aria-label={title}>
      <h3>{title}</h3>
      <pre>{text}</pre>
      <button
        type="button"
        className="btn btn--secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setMsg("복사했습니다.");
          } catch {
            setMsg("복사하지 못했습니다. 글을 직접 선택해 복사해 주세요.");
          }
        }}
      >
        {title.startsWith("대표") ? "답장 틀 복사" : "문의글 복사"}
      </button>
      <p className="small" aria-live="polite">
        {msg}
      </p>
    </section>
  );
}
