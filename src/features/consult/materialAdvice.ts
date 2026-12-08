// AI에 연결하지 못했을 때 쓰는 '대표 검토용 초안' (규칙). 고객에게는 보여 주지 않는다.
// TODO: COMPANY EXPERT REVIEW REQUIRED — 쓰임새별 후보 연결은 대표 확인 필요
import { matchApplications } from "@/data/applications";
import { materials } from "@/data/materials";

const has = (re: RegExp) => (t: string) => re.test(t);
const app = (...ids: string[]) => (t: string) => matchApplications(t).some((a) => ids.includes(a.id));

// 위에서부터 먼저 맞는 것을 쓴다
const RULES: { test: (t: string) => boolean; ids: string[] }[] = [
  { test: has(/녹|스케일|용접|슬래그/), ids: ["steel", "sus"] },
  { test: has(/버\s*제거|버\(|burr|디버링|연마|모서리/i), ids: ["abrasive"] },
  { test: has(/알루미늄|구리|황동|신주|비철/), ids: ["brass", "sus"] },
  { test: app("seafood", "produce"), ids: ["pp", "nylon"] },
  { test: app("steel-water"), ids: ["pp", "pbt"] },
  { test: app("railway", "bus", "shoes"), ids: ["pp", "nylon"] },
  { test: has(/먼지|분진|광택|유리|섬세|도장/), ids: ["bristle", "nylon"] },
  { test: has(/세척|세차|씻|닦|청소/), ids: ["pp", "nylon"] },
];

export function draftMaterial(text: string): string {
  const rule = RULES.find((r) => r.test(text));
  if (!rule) return "";
  return rule.ids
    .map((id) => materials.find((m) => m.id === id))
    .map((m) => (m ? `${m.name}: ${m.traits[0]}` : ""))
    .filter(Boolean)
    .join(" / ");
}

/** 가장 신경 쓰이는 점에 따른 다음 방향 */
export function refineByConcern(problem: string): string {
  if (/상처|긁|손상|상하|상한|껍질|부드/.test(problem)) return "상처가 걱정이면 모를 더 가늘고 부드럽게 하는 쪽을 함께 검토합니다.";
  if (/오래|닳|마모|수명/.test(problem)) return "오래 쓰는 게 중요하면 하루에 얼마나 쓰는지도 함께 검토합니다.";
  if (/깨끗|덜|안\s*(씻|닦)|흙|때|남아/.test(problem)) return "더 깨끗하게 닦여야 하면 모의 굵기와 촘촘한 정도를 함께 검토합니다.";
  return "";
}
export const CONCERNS = ["상처가 나지 않아야 해요", "더 깨끗하게 닦여야 해요", "오래 쓸 수 있어야 해요"];
