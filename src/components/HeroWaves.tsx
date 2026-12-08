// 회사소개 첫 화면과 대표 인사말의 배경 선. 색은 CSS color를 따른다. 브러쉬 모처럼 가는 선이 물결로 흐르는 모양을 계산해 그린다 (사진·외부 이미지 없음).
const LINES = 44;

const linePath = (i: number) => {
  const t = i / (LINES - 1);
  const y = (a: number, b: number) => Math.round((a + (b - a) * t) * 10) / 10;
  return `M300 ${y(660, 780)} C ${y(560, 700)} ${y(640, 690)}, ${y(700, 900)} ${y(560, 470)}, ${y(900, 1010)} ${y(400, 450)} S ${y(1180, 1330)} ${y(30, 470)}, 1640 ${y(60, 300)}`;
};
const PATHS = Array.from({ length: LINES }, (_, i) => linePath(i));

export function HeroWaves({ id, className }: { id: string; className: string }) {
  return (
    <svg className={className} viewBox="0 0 1600 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" x2="1600" y1="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0.3" stopColor="currentColor" stopOpacity="0" />
          <stop offset="0.6" stopColor="currentColor" stopOpacity="0.24" />
          <stop offset="1" stopColor="currentColor" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${id})`} strokeWidth="0.9">
        {PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
