// 1차 소재 후보 안내 (규칙). 설명 문구는 src/data/materials.ts(홈페이지 소재·기술 페이지)의 일반 특성만 쓴다.
// TODO: COMPANY EXPERT REVIEW REQUIRED — 쓰임새별 후보 연결은 공개 전에 대표 확인 필요
import { matchApplications } from "@/data/applications";
import { materials } from "@/data/materials";

type Rule = { test: (t: string) => boolean; ids: string[]; when: string };
const has = (re: RegExp) => (t: string) => re.test(t);
const app = (...ids: string[]) => (t: string) => matchApplications(t).some((a) => ids.includes(a.id));

// 위에서부터 먼저 맞는 것을 쓴다
const RULES: Rule[] = [
  { test: has(/녹|스케일|용접|슬래그/), ids: ["steel", "sus"], when: "녹이나 스케일을 벗겨 내는 작업" },
  { test: has(/버\s*제거|버\(|burr|디버링|연마|모서리/i), ids: ["abrasive"], when: "버 제거나 표면을 다듬는 작업" },
  { test: has(/알루미늄|구리|황동|신주|비철/), ids: ["brass", "sus"], when: "비철금속 표면을 정리하는 작업" },
  { test: app("seafood", "produce"), ids: ["pp", "nylon"], when: "먹거리를 물로 씻는 작업" },
  { test: app("steel-water"), ids: ["pp", "pbt"], when: "물기를 걷어 내는 작업" },
  { test: app("railway", "bus", "shoes"), ids: ["pp", "nylon"], when: "물을 쓰면서 씻는 작업" },
  { test: has(/먼지|분진|광택|유리|섬세|도장/), ids: ["bristle", "nylon"], when: "섬세한 표면을 부드럽게 다루는 작업" },
  { test: has(/세척|세차|씻|닦|청소/), ids: ["pp", "nylon"], when: "물을 쓰면서 씻는 작업" },
];

const KO: Record<string, string> = { nylon: "나일론" };
const nameOf = (id: string) => KO[id] ?? materials.find((m) => m.id === id)?.name ?? id;
const traitOf = (id: string) => materials.find((m) => m.id === id)?.traits[0] ?? "";

export function adviseMaterial(text: string, customerMaterial = "", use = ""): { names: string; message: string } | null {
  const rule = RULES.find((r) => r.test(text));
  if (!rule) return null;
  const names = rule.ids.map(nameOf);
  const own = materials.find((m) => m.name === customerMaterial && !rule.ids.includes(m.id));
  return {
    names: names.join(", "),
    message: [
      `${use ? `‘${use}’처럼 ` : ""}${rule.when}이라면 먼저 ${names.length > 1 ? "비교할" : "볼"} 재질은 ${names.join("와 ")}입니다.`,
      ...rule.ids.map((id) => `• ${nameOf(id)}: ${traitOf(id)}`),
      ...(own ? [`• 말씀하신 ${own.name}: ${own.traits[0]}`] : []),
      "일반적인 특성으로 고른 1차 후보입니다. 최종 소재와 모 굵기는 대표가 사용 목적과 사진을 보고 정합니다.",
    ].join("\n"),
  };
}

/** 가장 신경 쓰이는 점에 따른 다음 방향 */
export function refineByConcern(problem: string): string {
  if (/상처|긁|손상|상하|상한|껍질|부드/.test(problem)) return "상처가 걱정이면 모를 더 가늘고 부드럽게 하는 쪽을 함께 검토합니다.";
  if (/오래|닳|마모|수명/.test(problem)) return "오래 쓰는 게 중요하면 반복 접촉에 강한지를 먼저 봅니다. 하루에 얼마나 쓰는지도 문의글에 적어 주시면 좋습니다.";
  if (/깨끗|덜|안\s*(씻|닦)|흙|때|남아/.test(problem)) return "더 깨끗하게 닦여야 하면 모의 굵기와 촘촘한 정도를 함께 검토합니다.";
  return "";
}
export const CONCERNS = ["상처가 나지 않아야 해요", "더 깨끗하게 닦여야 해요", "오래 쓸 수 있어야 해요"];
