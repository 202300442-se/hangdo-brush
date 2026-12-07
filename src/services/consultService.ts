import type { ConsultResponse, ConsultState } from "@/features/consult/types";
import { BASE_PATH } from "@/lib/asset";

export async function sendConsult(text: string, state: ConsultState): Promise<ConsultResponse> {
  const r = await fetch(`${BASE_PATH}/api/lab/consult/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, state }),
    signal: AbortSignal.timeout(25000),
  });
  if (!r.ok) throw new Error("상담 서버가 답하지 않았습니다.");
  return (await r.json()) as ConsultResponse;
}
