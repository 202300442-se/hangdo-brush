"use client";

import { useEffect, useRef, useState } from "react";
import { checkFile, processPhoto } from "@/features/admin/imageProcess";
import { sendConsult } from "@/services/consultService";
import { knownOf } from "./engine";
import { emptyState, type ChatMessage, type ConsultResponse } from "./types";

type Line = { id: number; who: "customer" | "company"; text: string; photo?: string };

const HELLO: Line = { id: 0, who: "company", text: "안녕하세요. 브러쉬 기술 상담 AI입니다. 재질, 수명, 세척제, 가격이 달라지는 이유까지 무엇이든 물어보세요." };
const toDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("사진을 읽지 못했습니다."));
    r.readAsDataURL(b);
  });
const EXAMPLES = ["돈모 브러쉬 100개 만들려는데 대략 얼마예요?", "무 씻는 기계 브러쉬는 무슨 재질이 낫죠?", "락스 물로 씻는데 나일론 모가 자꾸 부러져요. 왜 그래요?"];

export function ConsultChat() {
  const [lines, setLines] = useState<Line[]>([HELLO]);
  const [last, setLast] = useState<ConsultResponse | null>(null);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"" | "text" | "photo">("");
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);
  const state = last?.state ?? emptyState;
  // 첫 인사는 빼고 지금까지의 대화를 함께 보낸다
  const history = lines.slice(1).map((l): ChatMessage => ({ role: l.who === "customer" ? "user" : "assistant", content: l.text }));

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, busy]);

  function add(r: ConsultResponse, mine: { text: string; photo?: string }) {
    const added: Line[] = [
      { id: nextId.current++, who: "customer", ...mine },
      ...r.messages.map((m): Line => ({ id: nextId.current++, who: "company", text: m })),
    ];
    setLines((l) => [...l, ...added]);
    setLast(r);
  }

  async function sendPhoto(file: File | undefined) {
    if (!file || busy) return;
    const bad = checkFile(file);
    if (bad) return setError(bad);
    setError("");
    setBusy("photo");
    try {
      // 브라우저에서 줄이고 다시 그려 위치정보를 지운 뒤 보낸다
      const photo = await toDataUrl((await processPhoto(file)).w800);
      add(await sendConsult({ photo }, state, history), { text: "사진을 올렸습니다.", photo });
    } catch (e) {
      setError(e instanceof Error && e.message.startsWith(file.name) ? e.message : "사진을 보내지 못했습니다. 잠시 뒤 다시 올려 주세요.");
    } finally {
      setBusy("");
    }
  }

  async function send(raw: string) {
    const t = raw.trim();
    if (busy) return;
    if (!t) {
      setError("궁금한 점을 한 줄이라도 적어 주세요.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setBusy("text");
    try {
      add(await sendConsult({ text: t }, state, history), { text: t });
      setText("");
    } catch {
      setText(t);
      setError("답변을 받지 못했습니다. 적은 내용은 그대로 있으니 다시 보내 주세요.");
    } finally {
      setBusy("");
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
              {l.photo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="consult__photo" src={l.photo} alt="내가 올린 사진" width={240} height={180} />
              )}
              {l.text}
            </p>
          ))}
          {busy && <p className="consult__line consult__line--company muted">{busy === "photo" ? "사진을 살펴보고 있습니다…" : "답변을 쓰고 있습니다…"}</p>}
        </div>

        {(lines.length === 1 || (last && last.choices.length > 0)) && (
          <ul role="list" className="consult__examples" aria-label={lines.length === 1 ? "질문 예시" : "답변 보기"}>
            {(lines.length === 1 ? EXAMPLES : (last?.choices ?? [])).map((e) => (
              <li key={e}>
                <button type="button" onClick={() => void send(e)} disabled={Boolean(busy)}>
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
            AI 답변은 일반적인 기술 정보라 틀릴 수 있고, 최종 사양은 대표가 정합니다. 적은 내용은 답변을 만들기 위해 외부 AI(HASA)로 보내며, 이 사이트에는 저장하지 않습니다. 이름·연락처는 적지 말고, 회사명이나 서류가 보이는 사진은 올리지 마세요.
          </p>
          <div className="btn-row">
            <button type="submit" className="btn btn--primary" disabled={Boolean(busy)}>
              {busy === "text" ? "보내는 중…" : "메시지 보내기"}
            </button>
            <label className="btn btn--secondary consult__upload" data-busy={Boolean(busy)}>
              <input
                type="file"
                name="photo"
                accept="image/*"
                className="sr-only"
                disabled={Boolean(busy)}
                onChange={(e) => {
                  void sendPhoto(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {busy === "photo" ? "사진 보는 중…" : "사진 올리기"}
            </label>
            {lines.length > 1 && (
              <button type="button" className="btn btn--ghost" onClick={restart} disabled={Boolean(busy)}>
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
