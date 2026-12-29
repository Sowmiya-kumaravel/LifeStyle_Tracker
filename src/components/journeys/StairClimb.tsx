import { goals } from "@/lib/challenge";
import { Climber, VictoryClimber } from "./Climber";
import { NightSky, VictoryFireworks } from "./VictoryFireworks";

const cx = 210;
const ground = 262;
const climbHeight = 180;
const bottomWidth = 250;
const topWidth = 150;
const rise = climbHeight / goals.stairs;
const milestoneEvery = 30;

// Front view: every one of the stairs is drawn as a thin step; the staircase narrows toward the summit.
const stairY = (n: number) => ground - n * rise;
const stairWidth = (n: number) => bottomWidth - (bottomWidth - topWidth) * n / goals.stairs;
const summit = { y: stairY(goals.stairs) };
const stairNumbers = Array.from({ length: goals.stairs }, (_, i) => i + 1);
const milestones = [...stairNumbers.filter((n) => n % milestoneEvery === 0 && goals.stairs - n >= milestoneEvery / 2), goals.stairs];
const trapezoid = (from: number, to: number) =>
  `M${cx - stairWidth(from) / 2} ${stairY(from)}L${cx - stairWidth(to) / 2} ${stairY(to)}H${cx + stairWidth(to) / 2}L${cx + stairWidth(from) / 2} ${stairY(from)}Z`;
const treadLines = (numbers: number[]) =>
  numbers.map((n) => `M${cx - stairWidth(n) / 2 + 1} ${stairY(n)}H${cx + stairWidth(n) / 2 - 1}`).join("");
const wall = 26;
const sparkles = [[-53, -46, 5], [-44, -21, 3], [-38, -66, 4], [-17, -70, 2],
  [15, -72, 3], [40, -62, 4], [53, -40, 4], [45, -17, 2]];

function Moss({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity=".9">
      <ellipse cx="6" cy="0" rx="7" ry="2.6" fill="#6f8a34" />
      <ellipse cx="3" cy="-.6" rx="3" ry="2" fill="#8fae45" />
      <ellipse cx="9" cy="-.4" rx="2.6" ry="1.7" fill="#8fae45" />
      <ellipse cx="4" cy="2.6" rx="1.4" ry="2.2" fill="#6f8a34" />
    </g>
  );
}

function SummitTrophy({ x, y, scale }: { x: number; y: number; scale: number }) {
  const star = "M0 -6 1.8 -1.9 6 -1.8 2.8 1.1 3.8 5.4 0 3.1 -3.8 5.4 -2.8 1.1 -6 -1.8 -1.8 -1.9Z";

  return (
    <g className="stair-trophy" transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true">
      <defs>
        <linearGradient id="sc-trophy-gold" x2="1" y2="0">
          <stop stopColor="#bf6b10" />
          <stop offset=".3" stopColor="#ffe087" />
          <stop offset=".55" stopColor="#ffba32" />
          <stop offset=".82" stopColor="#b4600c" />
          <stop offset="1" stopColor="#ffcf54" />
        </linearGradient>
        <linearGradient id="sc-trophy-ribbon" x2="1" y2="0">
          <stop stopColor="#8c1632" />
          <stop offset=".48" stopColor="#e53c48" />
          <stop offset="1" stopColor="#aa1b33" />
        </linearGradient>
      </defs>
      <path d="M-33 -23 -25 -33 -14 -29 -16 -19Z M33 -23 25 -33 14 -29 16 -19Z"
        fill="#a71e37" stroke="#f27c62" />
      <path d="M-20 -37 Q0 -29 20 -37 L22 -27 Q0 -17 -22 -27Z"
        fill="url(#sc-trophy-ribbon)" stroke="#ff9a67" />
      <path d="M-17 -49 C-36 -58 -34 -35 -16 -34 M17 -49 C36 -58 34 -35 16 -34"
        fill="none" stroke="#a6590a" strokeWidth="5" strokeLinecap="round" />
      <path d="M-17 -49 C-36 -58 -34 -35 -16 -34 M17 -49 C36 -58 34 -35 16 -34"
        fill="none" stroke="#ffd35d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-3.5 -27 H3.5 Q2 -16 10 -13 H-10 Q-2 -16 -3.5 -27Z"
        fill="url(#sc-trophy-gold)" stroke="#a6590a" />
      <path d="M-19 -52 H19 V-46 C19 -33 10 -25 0 -25 S-19 -33 -19 -46Z"
        fill="url(#sc-trophy-gold)" stroke="#a6590a" />
      <ellipse cx="0" cy="-52" rx="19" ry="3.7" fill="#9e520a" stroke="#ffdf81" strokeWidth="1.5" />
      <path d="M-15 -44 Q0 -40 15 -44" fill="none" stroke="#ffe294" strokeWidth="1.2" />
      <path d="M-11 -13 H11 L15 -3 Q0 1 -15 -3Z" fill="#252c3b" stroke="#636e80" />
      <rect x="-7" y="-11" width="14" height="6" rx="1" fill="url(#sc-trophy-gold)" />
      <g fill="#ffd567" stroke="#b46a16" strokeLinejoin="round">
        <path d={star} transform="translate(0 -38) scale(.8)" />
        <path d={star} transform="translate(-32 -39) scale(.75)" />
        <path d={star} transform="translate(32 -39) scale(.75)" />
        <path d={star} transform="translate(25 -59) scale(.58)" />
        <path d={star} transform="translate(-25 -59) scale(.58)" />
      </g>
    </g>
  );
}

export function StairClimb({ stairs, workouts }: { stairs: number; workouts: number }) {
  const done = stairs >= goals.stairs;
  const startY = ground + 8;
  const climberY = startY + (summit.y - startY) * (stairs / goals.stairs);
  const victoryHeight = 48;
  const trophyY = done ? climberY - victoryHeight - 1 : summit.y;
  const trophyScale = done ? .49 : 1;

  return (
    <svg viewBox="0 0 420 280" className="scene stair-scene" role="img"
      aria-label={`Workout staircase with ${goals.stairs} stairs: stair ${stairs} of ${goals.stairs}, ${workouts} sessions${done ? ". The climber lifts the trophy overhead." : ""}`}>
      <defs>
        <radialGradient id="sc-bg" cx=".5" cy=".3" r=".8">
          <stop stopColor="light-dark(#f4ecff, #3f4a55)" />
          <stop offset="1" stopColor="light-dark(#b9a8d8, #1b2229)" />
        </radialGradient>
        <radialGradient id="sc-glow">
          <stop stopColor="#ffd75e" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd75e" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="sc-riser" x2="0" y2="1">
          <stop stopColor="#8293a1" />
          <stop offset="1" stopColor="#4c5c6a" />
        </linearGradient>
        <linearGradient id="sc-wall" x2="1">
          <stop stopColor="#6b7884" />
          <stop offset=".5" stopColor="#8d9aa5" />
          <stop offset="1" stopColor="#5b6874" />
        </linearGradient>
      </defs>

      <rect width="420" height="280" fill="url(#sc-bg)" />
      {done && <NightSky spot={{ x: cx, y: trophyY + 40, r: 120 }} />}
      <ellipse cx={cx} cy={ground + 6} rx="175" ry="12" fill="#10161c" opacity=".35" />
      <circle cx={cx} cy={done ? trophyY - 5 : summit.y - 22} r={done ? 64 : 46} fill="url(#sc-glow)" />
      {done && <VictoryFireworks scene="stairs" />}
      <g className="stair-sparkles" transform={`translate(${cx} ${trophyY}) scale(${trophyScale})`}
        fill="#fff3ba" stroke="#d69b3c" strokeWidth=".7" aria-hidden="true">
        {sparkles.map(([x, y, size]) => (
          <path key={x} transform={`translate(${x} ${y})`}
            d={`M0 ${-size} Q.8 -.8 ${size} 0 Q.8 .8 0 ${size} Q-.8 .8 ${-size} 0 Q-.8 -.8 0 ${-size}Z`} />
        ))}
      </g>

      <g className="stair-flight" aria-hidden="true">
        <path d={trapezoid(0, goals.stairs)} fill="url(#sc-riser)" stroke="#4a5763" strokeWidth=".8" />
        <path d={treadLines(stairNumbers.filter((n) => n > stairs && n % 2))} stroke="#d8e2e8" strokeWidth={rise * .55} strokeOpacity=".75" />
        <path d={treadLines(stairNumbers.filter((n) => n > stairs && !(n % 2)))} stroke="#2f3a44" strokeWidth={rise * .45} strokeOpacity=".45" />
        {stairs > 0 && <path d={trapezoid(0, Math.min(stairs, goals.stairs))} fill="var(--energy)" opacity=".38" />}
        <path d={treadLines(stairNumbers.filter((n) => n <= stairs && n % 2))} stroke="var(--energy)" strokeWidth={rise * .55} />
        {milestones.map((n) => {
          const reached = stairs >= n;
          const left = cx - stairWidth(n) / 2;
          return (
            <g key={n}>
              <path d={`M${left} ${stairY(n)}H${left + stairWidth(n)}`} stroke={reached ? "#fff3ba" : "#eef4f8"} strokeWidth="1.1" />
              <text x={left + 5} y={stairY(n) + 6.2} fontSize="5.6" fontWeight="700"
                fill={reached ? "#fff3ba" : "#e5edf3"} stroke="#24303a" strokeWidth=".9" paintOrder="stroke">{n}</text>
            </g>
          );
        })}
        {milestones.filter((n, i) => i % 3 === 1).map((n) => <Moss key={n} x={cx + stairWidth(n) / 2 - 16} y={stairY(n)} flip />)}
      </g>

      {[-1, 1].map((side) => {
        const outerBase = cx + side * (bottomWidth / 2 + wall);
        const innerBase = cx + side * (bottomWidth / 2);
        const innerTop = cx + side * (topWidth / 2);
        const outerTop = cx + side * (topWidth / 2 + wall * .7);
        const capTop = summit.y - 6;
        return (
          <g key={side}>
            <path d={`M${outerBase} ${ground} L${outerTop} ${capTop} L${innerTop} ${capTop} L${innerBase} ${ground}Z`}
              fill="url(#sc-wall)" stroke="#3f4b56" strokeWidth=".8" />
            {[.2, .4, .6, .8].map((t) => {
              const yy = ground - (ground - capTop) * t;
              const a = outerBase + (outerTop - outerBase) * t;
              const b = innerBase + (innerTop - innerBase) * t;
              return <path key={t} d={`M${a} ${yy} H${b}`} stroke="#3f4b56" strokeOpacity=".6" />;
            })}
            <rect x={Math.min(outerBase, innerBase) - 3} y={ground - 16} width={wall + 6} height="16" rx="2"
              fill="#97a4ae" stroke="#3f4b56" strokeWidth=".8" />
            <rect x={Math.min(outerTop, innerTop) - 3} y={capTop - 12} width={Math.abs(outerTop - innerTop) + 6} height="12" rx="2"
              fill="#a7b3bc" stroke="#3f4b56" strokeWidth=".8" />
            <Moss x={(outerTop + innerTop) / 2 - 6} y={capTop - 12} flip={side > 0} />
            <Moss x={(outerBase + innerBase) / 2 - 6} y={ground - 16} flip={side < 0} />
          </g>
        );
      })}

      <SummitTrophy x={cx} y={trophyY} scale={trophyScale} />
      {done ? <VictoryClimber x={cx} y={climberY} height={victoryHeight} twoHands /> :
        <Climber x={cx} y={climberY} height={64} />}
    </svg>
  );
}
