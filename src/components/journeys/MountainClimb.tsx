import { walkingCheckpoints } from "@/lib/progress";
import { Climber, VictoryClimber } from "./Climber";
import { NightSky, VictoryFireworks } from "./VictoryFireworks";

const gate = { x: 211, y: 85 };
const ground = { x: 244, y: 270 };
const reach = ground.y - gate.y;
const bendX = [221, 289];
const rope = `M${gate.x} ${gate.y} C${bendX[0]} ${gate.y + reach / 3} ${bendX[1]} ${gate.y + reach * 2 / 3} ${ground.x} ${ground.y} c-3 6 13 5 26 1`;
const climbingHeight = 58;
const gripSpacing = climbingHeight * 59 / 320;

function SummitSword({ x, y }: { x: number; y: number }) {
  return (
    <g className="summit-sword" transform={`translate(${x} ${y}) rotate(23)`} aria-hidden="true">
      <defs>
        <radialGradient id="summit-sword-glow">
          <stop stopColor="#fff5ac" stopOpacity=".85" />
          <stop offset="1" stopColor="#ffde88" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cy="-15" rx="14" ry="20" fill="url(#summit-sword-glow)" />
      <path d="M0 -30 3.2 -24 2.4 -6H-2.4L-3.2 -24Z" fill="#c6def2" stroke="#45577b" />
      <path d="M0 -29V-6H-2.4L-3.2 -24Z" fill="#fffbed" />
      <path d="M0 -24V-8" stroke="#fff" strokeWidth=".7" />
      <path d="M0 -5V3" stroke="#47324c" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-5 -7Q0 -4 5 -7" fill="none" stroke="#342748" strokeWidth="3" strokeLinecap="round" />
      <path d="M-5 -7Q0 -4 5 -7" fill="none" stroke="#ffd778" strokeWidth="1.7" strokeLinecap="round" />
      <circle cy="3" r="1.9" fill="#ffd778" stroke="#885311" strokeWidth=".8" />
      <g fill="#fffbd7" stroke="#e5a84c" strokeWidth=".5">
        <path d="M0 -4Q.5 -.5 4 0Q.5 .5 0 4Q-.5 .5 -4 0Q-.5 -.5 0 -4Z" transform="translate(-2 -24)" />
        <path d="M0 -3 1 -1 3 0 1 1 0 3 -1 1 -3 0 -1 -1Z" transform="translate(7 -16)" />
        <circle cx="-6" cy="-12" r="1" />
      </g>
    </g>
  );
}

function ropeX(t: number) {
  const u = 1 - t;
  return u ** 3 * gate.x + 3 * u ** 2 * t * bendX[0] + 3 * u * t ** 2 * bendX[1] + t ** 3 * ground.x;
}

export function MountainClimb({ walks }: { walks: number }) {
  const reached = walkingCheckpoints.filter((days) => walks >= days).length;
  const total = walkingCheckpoints.length;
  const done = reached === total;
  const progress = reached / total;
  const t = (1 - climbingHeight / reach) * (1 - progress);
  const handY = gate.y + reach * t;
  const handX = ropeX(t);
  const lowerHandX = ropeX(t + gripSpacing / reach);
  // Match the angle between the two hands in the sprite to their section of rope.
  const rotation = (Math.atan2(3, 59) - Math.atan2(lowerHandX - handX, gripSpacing)) * 180 / Math.PI;

  return (
    <svg viewBox="0 0 420 280" className="scene mountain-scene" role="img"
      aria-label={`Castle rope climb: ${walks} walking days, ${reached} of ${total} milestones reached${done ? ". The climber raises a shining sword at the castle gate." : ""}`}>
      <image href="/castle-mountain.webp" width="420" height="280" preserveAspectRatio="xMidYMid slice" />
      {done && <NightSky spot={{ x: gate.x, y: gate.y - 25, r: 95 }} />}
      <g className="mountain-rope" aria-hidden="true" fill="none" strokeLinecap="round">
        <path d={rope} stroke="#3b241b" strokeWidth="2.8" />
        <path d={rope} stroke="#d7a563" strokeWidth="1.9" />
        <path d={rope} stroke="#80512f" strokeWidth=".7" strokeDasharray=".6 2" />
        <circle cx={gate.x} cy={gate.y} r="2" fill="#e1b273" stroke="#4e2d1f" />
      </g>
      {done ? (
        <>
          <VictoryFireworks scene="mountain" />
          <g transform={`translate(${gate.x} ${gate.y + 1}) scale(.76)`}>
            <ellipse cx="2" rx="9" ry="2" fill="#172322" opacity=".55" />
            <SummitSword x={5.5} y={-45.5} />
            <VictoryClimber x={0} y={0} height={44} />
          </g>
        </>
      ) : reached === 0 ? (
        <Climber x={ground.x - 16} y={ground.y} height={53} />
      ) : (
        <Climber x={handX} y={handY} height={climbingHeight} pose="rope" rotation={rotation} />
      )}
    </svg>
  );
}
