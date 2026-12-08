"use client";

import { useEffect, useRef, useState } from "react";
import { company } from "@/data/company";
import { checkFile, processPhoto } from "@/features/admin/imageProcess";
import { asset } from "@/lib/asset";
import { ConsultError, sendConsult, type ConsultInput } from "@/services/consultService";
import { dataUrlToBlob, drawingToWebp } from "./drawingImage";
import { DrawingCheck } from "./DrawingCheck";
import { PdfError, pdfToImage } from "./pdfToImage";
import { buildRequest, buildReview, knownOf } from "./engine";
import { emptyState, type ChatMessage, type ConsultResponse } from "./types";

type Line = { id: number; who: "customer" | "company"; text: string; image?: string };
type Kind = "text" | "photo" | "drawing";

const HELLO: Line = { id: 0, who: "company", text: "안녕하세요. 도면이 있으면 올려 주세요. 치수를 옮겨 적고 빠진 내용만 여쭤보겠습니다. 도면이 없으면 필요한 브러쉬를 편하게 적어 주세요." };
const SAMPLES = [
  { file: "drawing-roll", name: "롤 브러쉬" },
  { file: "drawing-wheel", name: "휠 브러쉬" },
  { file: "drawing-strip", name: "스트립 브러쉬" },
  { file: "drawing-conveyor", name: "컨베이어 청소 롤 (조립도)" },
];
const EXAMPLES = ["도면은 없고, 무 씻는 기계에 들어갈 브러쉬가 필요해요", "돈모 브러쉬 100개 만들려는데 대략 얼마예요?"];
const WAIT: Record<Kind, string> = { text: "답변을 쓰고 있습니다…", photo: "사진을 살펴보고 있습니다…", drawing: "도면의 치수를 옮겨 적고 있습니다… 10초쯤 걸립니다." };

const toDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.onerror = () => rej(new Error("파일을 읽지 못했습니다."));
    r.readAsDataURL(b);
  });

export function ConsultChat({ onExpired }: { onExpired: () => void }) {
  const [lines, setLines] = useState<Line[]>([HELLO]);
  const [state, setState] = useState(emptyState);
  const [last, setLast] = useState<ConsultResponse | null>(null);
  const [drawingImage, setDrawingImage] = useState("");
  const [text, setText] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState<Kind | "">("");
  const [error, setError] = useState("");
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const agreeRef = useRef<HTMLInputElement>(null);
  const nextId = useRef(1);
  const started = lines.length > 1;

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, busy]);

  useEffect(() => {
    if (!started) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [started]);

  async function turn(input: ConsultInput, mine: { text: string; image?: string }) {
    // 첫 인사는 빼고 지금까지의 대화를 함께 보낸다
    const history = lines.slice(1).map((l): ChatMessage => ({ role: l.who === "customer" ? "user" : "assistant", content: l.text }));
    const r = await sendConsult(input, state, history);
    const added: Line[] = [{ id: nextId.current++, who: "customer", ...mine }, ...r.messages.map((m): Line => ({ id: nextId.current++, who: "company", text: m }))];
    setLines((l) => [...l, ...added]);
    setLast(r);
    // 답을 기다리는 동안 고객이 고친 도면 값은 덮어쓰지 않는다
    const fresh = r.newDrawing === true;
    setState((cur) => ({ ...r.state, drawing: fresh ? r.state.drawing : cur.drawing }));
    if (fresh && mine.image) setDrawingImage(mine.image);
  }

  function fail(e: unknown, fallback: string) {
    if (e instanceof PdfError) return setError(e.message);
    if (e instanceof ConsultError && e.status === 401) onExpired();
    setError(e instanceof ConsultError ? e.message : fallback);
  }

  async function sendFile(kind: "photo" | "drawing", file: File | undefined, sample = false) {
    if (!file || busy) return;
    if (!sample && !agreed) {
      setError("먼저 파일을 외부 AI로 보내는 데 동의해 주세요.");
      agreeRef.current?.focus();
      return;
    }
    const isPdf = file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    if (isPdf && kind === "photo") return setError("PDF는 ‘도면 올리기’로 올려 주세요.");
    const bad = isPdf ? null : checkFile(file);
    if (bad) return setError(bad);
    setError("");
    setBusy(kind);
    try {
      // 브라우저에서 다시 그려 위치정보를 지운 뒤 보낸다. 도면은 작은 숫자가 보이게 크게 보낸다
      const pdf = isPdf ? await pdfToImage(file) : null;
      if (kind === "drawing") {
        const drawing = await toDataUrl(await drawingToWebp(pdf?.image ?? file));
        await turn({ drawing }, { text: sample ? "예시 도면을 올렸습니다." : pdf && pdf.pages > 1 ? `PDF 도면을 올렸습니다. (${pdf.pages}장 중 첫 장만 읽음)` : "도면을 올렸습니다.", image: drawing });
      } else {
        const photo = await toDataUrl((await processPhoto(file)).w800);
        await turn({ photo }, { text: "사진을 올렸습니다.", image: photo });
      }
    } catch (e) {
      fail(e, e instanceof Error && (e.message.startsWith(file.name) || e.message.startsWith("도면")) ? e.message : "파일을 보내지 못했습니다. 잠시 뒤 다시 올려 주세요.");
    } finally {
      setBusy("");
    }
  }

  /** 옆으로 누운 스캔 도면을 돌려 다시 읽는다 */
  async function turnDrawing() {
    if (busy || !drawingImage) return;
    setError("");
    setBusy("drawing");
    try {
      const drawing = await toDataUrl(await drawingToWebp(dataUrlToBlob(drawingImage), true));
      await turn({ drawing }, { text: "도면을 오른쪽으로 돌려 다시 올렸습니다.", image: drawing });
    } catch (e) {
      fail(e, "도면을 다시 읽지 못했습니다. 잠시 뒤 다시 눌러 주세요.");
    } finally {
      setBusy("");
    }
  }

  async function sendSample(file: string) {
    if (busy) return;
    try {
      const r = await fetch(asset(`/images/samples/${file}.webp`));
      if (!r.ok) throw new Error();
      await sendFile("drawing", new File([await r.blob()], `${file}.webp`, { type: "image/webp" }), true);
    } catch {
      setError("예시 도면을 불러오지 못했습니다. 다시 눌러 주세요.");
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
      await turn({ text: t }, { text: t });
      setText("");
    } catch (e) {
      setText(t);
      fail(e, "답변을 받지 못했습니다. 적은 내용은 그대로 있으니 다시 보내 주세요.");
    } finally {
      setBusy("");
      inputRef.current?.focus();
    }
  }

  function restart() {
    if (!window.confirm("지금까지의 대화와 도면을 지우고 처음부터 시작할까요?")) return;
    setLines([HELLO]);
    setState(emptyState);
    setLast(null);
    setDrawingImage("");
    setText("");
    setError("");
    inputRef.current?.focus();
  }

  const known = knownOf(state);
  const choices = started ? (last?.choices ?? []) : EXAMPLES;

  const upload = (kind: "photo" | "drawing", label: string, cls: string) => (
    <label className={`btn ${cls} consult__upload`} data-busy={Boolean(busy)}>
      <input
        type="file"
        name={kind}
        accept={kind === "drawing" ? "image/*,application/pdf" : "image/*"}
        className="sr-only"
        disabled={Boolean(busy)}
        onChange={(e) => {
          void sendFile(kind, e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {busy === kind ? "읽는 중…" : label}
    </label>
  );

  return (
    <div className="consult">
      {state.drawing && drawingImage && <DrawingCheck image={drawingImage} facts={state.drawing} busy={Boolean(busy)} onTurn={() => void turnDrawing()} onChange={(drawing) => setState((s) => ({ ...s, drawing }))} />}
      <div className="consult__main">
        {!started && (
          <section className="consult__samples" aria-labelledby="samples-title">
            <h2 id="samples-title" className="h3">
              예시 도면으로 먼저 해 보기
            </h2>
            <p className="small muted">시험용으로 새로 그린 도면입니다. 실제 거래처 도면이 아닙니다.</p>
            <ul role="list">
              {SAMPLES.map((s) => (
                <li key={s.file}>
                  <button type="button" onClick={() => void sendSample(s.file)} disabled={Boolean(busy)}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(`/images/samples/${s.file}.webp`)} alt="" width={1600} height={1100} />
                    {s.name} 도면 올리기
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className="consult__log" data-started={started} ref={logRef} role="log" aria-label="상담 대화" tabIndex={0}>
          {lines.map((l) => (
            <p key={l.id} className={`consult__line consult__line--${l.who}`}>
              <span className="sr-only">{l.who === "customer" ? "나: " : "상담: "}</span>
              {l.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="consult__photo" src={l.image} alt="내가 올린 파일" width={240} height={165} />
              )}
              {l.text}
            </p>
          ))}
          {busy && <p className="consult__line consult__line--company muted">{WAIT[busy]}</p>}
        </div>

        {choices.length > 0 && (
          <ul role="list" className="consult__examples" aria-label={started ? "답변 보기" : "질문 예시"}>
            {choices.map((e) => (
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
            placeholder="예: 무 씻는 기계에 달아요. 물만 닿습니다…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                void send(text);
              }
            }}
            aria-describedby="consult-note"
          />
          {error && (
            <p className="field__error" role="alert">
              {error}
            </p>
          )}
          <div className="btn-row">
            <button type="submit" className="btn btn--primary" disabled={Boolean(busy)}>
              {busy === "text" ? "보내는 중…" : "메시지 보내기"}
            </button>
            {upload("drawing", "도면 올리기 (PDF·그림)", "btn--secondary")}
            {upload("photo", "사진 올리기", "btn--secondary")}
            {started && (
              <button type="button" className="btn btn--ghost" onClick={restart} disabled={Boolean(busy)}>
                처음부터 다시
              </button>
            )}
          </div>
          <label className="check consult__agree">
            <input ref={agreeRef} type="checkbox" name="agree" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
            <span>내 파일을 외부 AI(HASA)로 보내는 데 동의합니다. 외부로 내보내면 안 되는 도면이 아닙니다.</span>
          </label>
          <p id="consult-note" className="small muted">
            PDF는 첫 장만 읽습니다. 적은 내용도 답변을 만들기 위해 외부 AI로 보냅니다. 이름·연락처는 적지 마세요. 기밀 도면은 올리지 말고 크기만 적은 뒤, 원본은 회사 메일로 보내 주세요.
          </p>
        </form>
      </div>

      <aside className="consult__side" aria-label="정리된 내용">
        <h2 className="h3">대화로 확인한 내용</h2>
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
          <p className="muted">쓰는 곳, 환경, 수량을 말하면 여기에 정리됩니다.</p>
        )}
        {last?.mode === "rules" && (
          <p className="small" role="status">
            AI에 연결하지 못해 정해진 질문으로 이어 가고 있습니다. 정리된 글은 그대로 쓸 수 있습니다.
          </p>
        )}
        {state.done && (
          <>
            <CopyBox title="회사에 보낼 글" button="보낼 글 복사" text={buildRequest(state)}>
              <a className="btn btn--kakao" href={company.kakaoChat} target="_blank" rel="noopener noreferrer">
                카카오톡 열기
              </a>
            </CopyBox>
            <CopyBox title="대표 검토용 초안" button="초안 복사" text={buildReview(state)} note="시험 운영에서만 보입니다. 실제로 공개할 때는 고객에게 보이지 않고 대표에게만 전달합니다." />
          </>
        )}
      </aside>
    </div>
  );
}

function CopyBox({ title, button, text, note, children }: { title: string; button: string; text: string; note?: string; children?: React.ReactNode }) {
  const [copied, setCopied] = useState({ text: "", msg: "" });
  return (
    <section className="consult__copy" aria-label={title}>
      <h3>{title}</h3>
      {note && <p className="small muted">{note}</p>}
      <pre>{text}</pre>
      <div className="btn-row">
        <button
          type="button"
          className="btn btn--secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied({ text, msg: "복사했습니다." });
            } catch {
              setCopied({ text, msg: "복사하지 못했습니다. 글을 직접 선택해 복사해 주세요." });
            }
          }}
        >
          {button}
        </button>
        {children}
      </div>
      <p className="small" aria-live="polite">
        {copied.text === text ? copied.msg : ""}
      </p>
    </section>
  );
}
