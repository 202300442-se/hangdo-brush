"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConsultError, enterCode, getAccess } from "@/services/consultService";
import { ConsultChat } from "./ConsultChat";

type View = "loading" | "locked" | "open" | "off" | "error";

/** 심사용 코드를 확인한 뒤 상담을 연다. 실제 차단은 서버(/api/consult)가 한다 */
export function ConsultGate() {
  const [view, setView] = useState<View>("loading");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const check = useCallback(() => {
    getAccess()
      .then((a) => setView(a.open ? "open" : a.ready ? "locked" : "off"))
      .catch(() => setView("error"));
  }, []);
  useEffect(check, [check]);

  async function submit() {
    if (busy) return;
    if (!code.trim()) {
      setError("받은 코드를 적어 주세요.");
      inputRef.current?.focus();
      return;
    }
    setError("");
    setBusy(true);
    try {
      await enterCode(code);
      setCode("");
      setExpired(false);
      setView("open");
    } catch (e) {
      setError(e instanceof ConsultError ? e.message : "확인하지 못했습니다. 다시 시도해 주세요.");
      inputRef.current?.focus();
    } finally {
      setBusy(false);
    }
  }

  const form = (
    <form
      className="consult-gate"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <h2 className="h3">{expired ? "코드를 다시 넣어 주세요." : "심사용 코드를 넣어 주세요."}</h2>
      <p>{expired ? "이용 시간이 끝났습니다. 아래 대화는 그대로 남아 있습니다." : "시험 운영 중이라 코드를 받은 분만 쓸 수 있습니다."}</p>
      <div className="consult-gate__row">
        <label htmlFor="consult-code" className="field__label">
          심사용 코드
        </label>
        <input
          id="consult-code"
          name="consult-code"
          ref={inputRef}
          className="input"
          type="text"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={100}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "consult-code-error" : undefined}
        />
        {error && (
          <p id="consult-code-error" className="field__error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="btn-row">
        <button type="submit" className="btn btn--primary" disabled={busy}>
          {busy ? "확인하는 중…" : "AI 상담 열기"}
        </button>
        <Link className="btn btn--secondary" href="/finder/">
          코드 없이 제작상담하기
        </Link>
      </div>
    </form>
  );

  if (view === "loading")
    return (
      <p className="muted" role="status">
        상담창을 준비하고 있습니다…
      </p>
    );
  if (view === "locked") return form;
  if (view === "open")
    return (
      <>
        {expired && form}
        <ConsultChat onExpired={() => setExpired(true)} />
      </>
    );
  return (
    <div className="consult-gate" role="alert">
      <h2 className="h3">{view === "off" ? "지금은 AI 상담을 열 수 없습니다." : "상담창을 불러오지 못했습니다."}</h2>
      <p>{view === "off" ? "단계별 제작상담으로 같은 내용을 정리할 수 있습니다." : "인터넷 연결을 확인하고 다시 시도해 주세요."}</p>
      <div className="btn-row">
        {view === "error" && (
          <button
            type="button"
            className="btn btn--primary"
            onClick={() => {
              setView("loading");
              check();
            }}
          >
            다시 불러오기
          </button>
        )}
        <Link className="btn btn--secondary" href="/finder/">
          단계별 제작상담하기
        </Link>
      </div>
    </div>
  );
}
