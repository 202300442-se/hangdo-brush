import type { ChatMessage, ConsultResponse, ConsultState } from "@/features/consult/types";
import { BASE_PATH } from "@/lib/asset";

export type ConsultInput = { text: string } | { photo: string } | { drawing: string };

/** message는 화면에 그대로 보여 줘도 되는 안내문이다 */
export class ConsultError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function call<T>(path: string, init: RequestInit, timeout: number): Promise<T> {
  let r: Response;
  try {
    r = await fetch(`${BASE_PATH}/api/consult/${path}`, { ...init, headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(timeout) });
  } catch {
    throw new ConsultError("연결하지 못했습니다. 인터넷 연결을 확인하고 다시 시도해 주세요.", 0);
  }
  const body = (await r.json().catch(() => null)) as (T & { error?: string }) | null;
  if (!r.ok || !body) throw new ConsultError(body?.error ?? "상담 서버가 답하지 않았습니다. 잠시 뒤 다시 시도해 주세요.", r.status);
  return body;
}

export type Access = { ready: boolean; open: boolean };
export const getAccess = () => call<Access>("access/", { method: "GET" }, 15000);
export const enterCode = (code: string) => call<Access>("access/", { method: "POST", body: JSON.stringify({ code }) }, 15000);
export const sendConsult = (input: ConsultInput, state: ConsultState, history: ChatMessage[]) =>
  call<ConsultResponse>("", { method: "POST", body: JSON.stringify({ ...input, state, history }) }, 90000);
