import type { ChatMessage, ConsultResponse, ConsultState } from "@/features/consult/types";
import { BASE_PATH } from "@/lib/asset";

export async function sendConsult(input: { text: string } | { photo: string }, state: ConsultState, history: ChatMessage[]): Promise<ConsultResponse> {
  const r = await fetch(`${BASE_PATH}/api/lab/consult/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, state, history }),
    signal: AbortSignal.timeout(90000),
  });
  if (!r.ok) throw new Error("상담 서버가 답하지 않았습니다.");
  return (await r.json()) as ConsultResponse;
}
