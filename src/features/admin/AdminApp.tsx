"use client";

import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { browserClient, supabaseConfigured } from "@/lib/supabase";
import { AdminConsole } from "./AdminConsole";

/**
 * 관리자 화면 진입
 * 1) 이메일 + 비밀번호 → 2) 인증앱 6자리(처음이면 QR 등록) → 3) 관리자 허용 목록 확인 → 관리 화면
 * 실제 보호는 DB(RLS)가 한다: 허용 목록에 있고 2단계 인증(aal2)까지 마친 세션만 쓰기 가능.
 * 이 화면의 확인은 안내용이다.
 */
type Stage =
  | { k: "loading" }
  | { k: "config" }
  | { k: "login" }
  | { k: "enroll"; factorId: string; qr: string; secret: string }
  | { k: "verify"; factorId: string }
  | { k: "denied"; email: string }
  | { k: "ready"; session: Session };

const LOCK_KEY = "hangdo-admin-fails";
const MAX_FAILS = 5;
const LOCK_MS = 5 * 60 * 1000;
const IDLE_MS = 30 * 60 * 1000;

function readFails(): { n: number; until: number } {
  try {
    return JSON.parse(sessionStorage.getItem(LOCK_KEY) ?? "") as { n: number; until: number };
  } catch {
    return { n: 0, until: 0 };
  }
}
function writeFails(v: { n: number; until: number }) {
  try {
    sessionStorage.setItem(LOCK_KEY, JSON.stringify(v));
  } catch {
    /* 저장 불가 환경은 무시 */
  }
}

export function AdminApp() {
  const [stage, setStage] = useState<Stage>({ k: "loading" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const dbRef = useRef<SupabaseClient | null>(null);

  const decide = useCallback(async () => {
    const db = dbRef.current!;
    setError("");
    const { data: s } = await db.auth.getSession();
    if (!s.session) return setStage({ k: "login" });

    const { data: aal } = await db.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.currentLevel !== "aal2") {
      const { data: f } = await db.auth.mfa.listFactors();
      const verified = f?.totp.find((x) => x.status === "verified");
      if (verified) return setStage({ k: "verify", factorId: verified.id });
      // 인증앱이 아직 없으면 등록 (남아 있던 미완료 등록은 정리)
      for (const x of f?.all ?? []) if (x.status !== "verified") await db.auth.mfa.unenroll({ factorId: x.id });
      const { data: en, error: enErr } = await db.auth.mfa.enroll({ factorType: "totp", friendlyName: "항도 관리자" });
      if (enErr || !en) return setError("인증앱 등록을 시작하지 못했습니다. 잠시 뒤 다시 시도해 주세요.");
      return setStage({ k: "enroll", factorId: en.id, qr: en.totp.qr_code, secret: en.totp.secret });
    }

    const { data: me } = await db.from("admins").select("user_id").eq("user_id", s.session.user.id).maybeSingle();
    if (!me) return setStage({ k: "denied", email: s.session.user.email ?? "" });
    setStage({ k: "ready", session: s.session });
  }, []);

  useEffect(() => {
    if (!supabaseConfigured()) return setStage({ k: "config" });
    dbRef.current = browserClient();
    void decide();
  }, [decide]);

  // 30분 동안 아무 조작이 없으면 자동 로그아웃
  useEffect(() => {
    if (stage.k !== "ready") return;
    let t = window.setTimeout(() => void logout("30분 동안 사용하지 않아 로그아웃했습니다."), IDLE_MS);
    const reset = () => {
      window.clearTimeout(t);
      t = window.setTimeout(() => void logout("30분 동안 사용하지 않아 로그아웃했습니다."), IDLE_MS);
    };
    const evs = ["pointerdown", "keydown", "scroll"] as const;
    evs.forEach((e) => window.addEventListener(e, reset, { passive: true }));
    return () => {
      window.clearTimeout(t);
      evs.forEach((e) => window.removeEventListener(e, reset));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage.k]);

  async function logout(msg = "") {
    await dbRef.current?.auth.signOut();
    setStage({ k: "login" });
    setError(msg);
  }

  async function onLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fails = readFails();
    if (fails.until > Date.now()) {
      const min = Math.ceil((fails.until - Date.now()) / 60000);
      return setError(`로그인을 ${MAX_FAILS}번 틀려 잠시 잠겼습니다. ${min}분 뒤 다시 시도해 주세요.`);
    }
    const fd = new FormData(e.currentTarget);
    const email = String(fd.get("email") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    if (!email || !password) return setError("이메일과 비밀번호를 모두 입력해 주세요.");
    setBusy(true);
    const { error: err } = await dbRef.current!.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (err) {
      const n = fails.n + 1;
      writeFails(n >= MAX_FAILS ? { n: 0, until: Date.now() + LOCK_MS } : { n, until: 0 });
      return setError(
        n >= MAX_FAILS
          ? `${MAX_FAILS}번 틀려 5분 동안 로그인할 수 없습니다.`
          : `이메일 또는 비밀번호가 맞지 않습니다. (${n}/${MAX_FAILS})`,
      );
    }
    writeFails({ n: 0, until: 0 });
    await decide();
  }

  async function onCode(e: React.FormEvent<HTMLFormElement>, factorId: string) {
    e.preventDefault();
    const code = String(new FormData(e.currentTarget).get("code") ?? "").replace(/\s/g, "");
    if (!/^\d{6}$/.test(code)) return setError("인증앱에 보이는 숫자 6자리를 입력해 주세요.");
    setBusy(true);
    const { error: err } = await dbRef.current!.auth.mfa.challengeAndVerify({ factorId, code });
    setBusy(false);
    if (err) return setError("인증 번호가 맞지 않거나 시간이 지났습니다. 앱에 보이는 새 번호를 입력해 주세요.");
    await decide();
  }

  return (
    <div className="admin">
      <div className="admin__shell">
        {stage.k === "ready" ? (
          <AdminConsole db={dbRef.current!} email={stage.session.user.email ?? ""} onLogout={() => void logout()} />
        ) : (
          <div className="admin-card">
            <p className="eyebrow">Admin</p>
            <h1 className="h2">관리자 로그인</h1>

            {stage.k === "loading" && <p className="muted" aria-live="polite">확인하고 있습니다…</p>}

            {stage.k === "config" && (
              <p className="admin-msg admin-msg--error" role="alert">
                관리자 기능 설정(환경변수)이 없는 배포본입니다. 운영 주소에서 접속해 주세요.
              </p>
            )}

            {stage.k === "login" && (
              <form className="admin-form" onSubmit={onLogin} noValidate>
                <label className="admin-field">
                  <span>이메일</span>
                  <input className="input" name="email" type="email" autoComplete="username" required spellCheck={false} />
                </label>
                <label className="admin-field">
                  <span>비밀번호</span>
                  <input className="input" name="password" type="password" autoComplete="current-password" required />
                </label>
                <button className="btn btn--primary" type="submit" disabled={busy}>
                  {busy ? "확인 중…" : "다음"}
                </button>
                <p className="small muted">관리자 계정은 대표와 담당자만 있습니다. 회원가입은 받지 않습니다.</p>
              </form>
            )}

            {stage.k === "enroll" && (
              <form className="admin-form" onSubmit={(e) => onCode(e, stage.factorId)} noValidate>
                <p>
                  <strong>처음 한 번만:</strong> 휴대폰의 인증앱(Google Authenticator 등)으로 아래 QR을 찍어 등록하고, 앱에
                  보이는 6자리 번호를 입력해 주세요.
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="admin-qr" src={stage.qr} alt="인증앱 등록용 QR 코드" width={200} height={200} />
                <details className="small">
                  <summary>QR을 찍을 수 없으면</summary>
                  <p className="muted">
                    앱에서 &lsquo;설정 키 입력&rsquo;을 고르고 이 키를 입력하세요: <code className="admin-secret">{stage.secret}</code>
                  </p>
                </details>
                <CodeInput />
                <button className="btn btn--primary" type="submit" disabled={busy}>
                  {busy ? "확인 중…" : "등록하고 들어가기"}
                </button>
              </form>
            )}

            {stage.k === "verify" && (
              <form className="admin-form" onSubmit={(e) => onCode(e, stage.factorId)} noValidate>
                <p>휴대폰 인증앱에 보이는 6자리 번호를 입력해 주세요.</p>
                <CodeInput />
                <button className="btn btn--primary" type="submit" disabled={busy}>
                  {busy ? "확인 중…" : "확인"}
                </button>
                <button type="button" className="btn btn--ghost" onClick={() => void logout()}>
                  다른 계정으로 로그인
                </button>
              </form>
            )}

            {stage.k === "denied" && (
              <div className="admin-form">
                <p className="admin-msg admin-msg--error" role="alert">
                  {stage.email} 계정은 관리자 권한이 없습니다. 대표에게 권한을 요청해 주세요.
                </p>
                <button type="button" className="btn btn--ghost" onClick={() => void logout()}>
                  로그아웃
                </button>
              </div>
            )}

            {error && (
              <p className="admin-msg admin-msg--error" role="alert">
                {error}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CodeInput() {
  return (
    <label className="admin-field">
      <span>인증 번호 6자리</span>
      <input
        className="input admin-code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]*"
        maxLength={6}
        required
        autoFocus
      />
    </label>
  );
}
