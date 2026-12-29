import { useId } from "react";
import { goals } from "@/lib/challenge";
import { VictoryFireworks } from "./VictoryFireworks";

const stages = [
  { week: 0, name: "Seed", description: "A seed rests in the soil." },
  { week: 1, name: "Sprout", description: "A tiny green shoot emerges with two young leaves." },
  { week: Math.ceil(goals.haircareWeeks / 4), name: "Leaves", description: "The plant grows taller and unfurls new leaves." },
  { week: Math.ceil(goals.haircareWeeks * 3 / 4), name: "Buds", description: "Pink buds form on the leafy stems." },
  { week: goals.haircareWeeks, name: "Flower", description: "The flower opens in full bloom." },
] as const;

type Stage = typeof stages[number];

export function hairGrowth(weeks: number) {
  const stage = stages.findLast(({ week }) => weeks >= week) ?? stages[0];
  return { stage, next: stages.find(({ week }) => weeks < week) };
}

const leaves = [
  { week: stages[2].week, at: .31, side: -1, size: 1.16 },
  { week: stages[2].week, at: .48, side: 1, size: 1.3 },
  { week: 22, at: .60, side: -1, size: .94 },
  { week: 28, at: .72, side: 1, size: .87 },
  { week: 35, at: .83, side: -1, size: .73 },
];

const petals = Array.from({ length: 9 }, (_, i) => 40 * i);
const pollen = [[-13, -7], [-4, -14], [7, -12], [14, -3], [11, 9], [1, 14], [-11, 8], [0, 0]];

function Leaf({ fill }: { fill: string }) {
  return (
    <>
      <path d="M0 0C12 -22 35 -31 57 -28C48 -7 28 6 0 0Z" fill={fill} stroke="#246545" strokeWidth="1.2" />
      <path d="M2 0Q29 -7 50 -25M18 -6l7 -12M28 -11l13 -2" fill="none" stroke="#daf3ad" strokeOpacity=".6" strokeWidth="1.2" strokeLinecap="round" />
    </>
  );
}

function Bud({ x, y, tilt = 0, fill }: { x: number; y: number; tilt?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt})`}>
      <path d="M0 1C-15 -6 -18 -27 0 -35C18 -27 15 -6 0 1Z" fill={fill} stroke="#ac4874" strokeWidth="1.1" />
      <path d="M0 0Q-8 -13 0 -29M2 -11Q6 -19 8 -22" fill="none" stroke="#ffdde4" strokeOpacity=".75" />
      <path d="M0 3Q-14 -4 -13 -13L0 -5 13 -13Q13 -3 0 3Z" fill="#4f9854" stroke="#286546" strokeWidth="1.2" />
    </g>
  );
}

export function HairGarden({ weeks, stage }: { weeks: number; stage: Stage }) {
  const id = useId();
  const paint = (name: string) => `url(#${id}-${name})`;
  const complete = stage.name === "Flower";
  const hasBuds = stage.name === "Buds" || complete;
  const height = 38 + 180 * Math.min(weeks, goals.haircareWeeks) / goals.haircareWeeks;
  // Attach each leaf to the quadratic stem, whose vertical coordinate is linear in t.
  const stemX = (t: number) => -58 * t * (1 - t) + 11 * t ** 2;

  return (
    <svg viewBox="0 0 720 480" className="scene" role="img"
      aria-label={`Hair care garden. ${stage.name}: ${stage.description}`}>
      <defs>
        <linearGradient id={`${id}-sky`} x2="0" y2="1">
          <stop stopColor={complete ? "#201b47" : "#c5b7df"} />
          <stop offset=".63" stopColor={complete ? "#725079" : "#fae5d1"} />
          <stop offset="1" stopColor={complete ? "#e29a92" : "#faecc3"} />
        </linearGradient>
        <linearGradient id={`${id}-meadow`} x2="0" y2="1">
          <stop stopColor={complete ? "#46766f" : "#8fae78"} />
          <stop offset="1" stopColor={complete ? "#264644" : "#476d5c"} />
        </linearGradient>
        <radialGradient id={`${id}-light`}>
          <stop stopColor="#fff2c3" stopOpacity=".78" />
          <stop offset="1" stopColor="#fff2c3" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${id}-clay`}>
          <stop stopColor="#8d4758" /><stop offset=".48" stopColor="#e89678" /><stop offset="1" stopColor="#a4535c" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x2="0" y2="1">
          <stop stopColor="#ffd1ab" /><stop offset="1" stopColor="#b76059" />
        </linearGradient>
        <linearGradient id={`${id}-leaf`} x2=".8" y2=".85">
          <stop stopColor="#b6e588" /><stop offset=".49" stopColor="#63ab58" /><stop offset="1" stopColor="#29704e" />
        </linearGradient>
        <linearGradient id={`${id}-petal`} x2=".4" y2="1">
          <stop stopColor="#ffdfd9" /><stop offset=".47" stopColor="#f59ab3" /><stop offset="1" stopColor="#bb4c82" />
        </linearGradient>
        <radialGradient id={`${id}-pollen`}>
          <stop stopColor="#ffeb9f" /><stop offset="1" stopColor="#dc9547" />
        </radialGradient>
      </defs>

      <rect width="720" height="480" fill={paint("sky")} />
      <circle cx="360" cy="170" r="225" fill={paint("light")} opacity={complete ? ".35" : ".76"} />
      <g fill="#fff1e2" opacity={complete ? ".16" : ".58"}>
        <path d="M43 147c24-14 42-16 66-13 27-20 52-16 78 0 19 0 34 4 47 13Z" />
        <path d="M499 120c22-12 36-13 54-13 20-18 52-17 71 1 20-1 34 3 53 12Z" />
      </g>
      <path d="M0 259C119 218 148 219 235 247S418 259 500 234 632 212 720 247V480H0Z" fill={complete ? "#586a76" : "#a9b4a3"} />
      <path d="M0 304C133 244 206 261 310 283S505 260 567 259 650 266 720 290V480H0Z" fill={paint("meadow")} />
      <path d="M0 391Q175 320 334 393T720 369V480H0Z" fill={complete ? "#203f3d" : "#416b53"} opacity=".54" />
      <g fill="none" stroke={complete ? "#81ac8f" : "#c6dea3"} strokeWidth="2.4" opacity=".56" strokeLinecap="round">
        <path d="M59 389q-1-13-13-20m13 20q2-17 11-24m76 72q-1-14-10-20m10 20q5-17 13-18m28-82q4-10 9-11" />
        <path d="M516 355q-2-14-10-21m10 21q4-10 10-12m61 97q1-22 12-29m-12 29q-2-13-13-18m84-28q4-15 12-19" />
      </g>
      {complete && <VictoryFireworks scene="hair" />}

      <ellipse cx="363" cy="433" rx="130" ry="22" fill="#203833" opacity=".42" />
      <path d="M266 346h188l-20 69q-3 15-18 18-56 13-112 0-15-3-18-18Z" fill={paint("clay")} stroke="#7e4551" strokeWidth="2" />
      <path d="M289 410q71 18 142 0m-140 7q69 17 138 0" fill="none" stroke="#ffd2ae" strokeOpacity=".42" strokeWidth="2" />
      <path d="M263 345h194v12c0 12-43 22-97 22s-97-10-97-22Z" fill={paint("clay")} stroke="#7e4551" strokeWidth="2" />
      <ellipse cx="360" cy="345" rx="97" ry="22" fill={paint("rim")} stroke="#8c4955" strokeWidth="1.5" />
      <ellipse cx="360" cy="346" rx="84" ry="15" fill="#553837" />
      <path d="M286 352q17-9 44-7m55 0q26-2 46 7" fill="none" stroke="#a0735e" strokeOpacity=".68" strokeWidth="1.8" strokeDasharray="2 6" />

      <g transform="translate(360 345)">
        {stage.name === "Seed" ? (
          <g transform="translate(0 -6) rotate(-21)">
            <ellipse cy="5" rx="26" ry="7" fill="#332222" opacity=".53" />
            <path d="M-22 2C-17 -15 4 -19 22 -7C17 7 -9 13 -22 2Z" fill="#e8af6a" stroke="#7a4e42" strokeWidth="2" />
            <path d="M-17 3Q0 -7 17 -7M-9 -6q5-4 10-4" fill="none" stroke="#fff1b6" strokeWidth="1.7" strokeLinecap="round" />
          </g>
        ) : (
          <>
            <path d={`M0 0Q-29 ${-height / 2} 11 ${-height}`} fill="none" stroke="#2d7551" strokeWidth="7" strokeLinecap="round" />
            <path d={`M-1 -2Q-26 ${-height / 2} 10 ${-height}`} fill="none" stroke="#8dc571" strokeWidth="2" strokeLinecap="round" />
            {leaves.filter(({ week }) => week <= weeks).map(({ at, side, size }) => (
              <g key={at} transform={`translate(${stemX(at)} ${-height * at}) scale(${size * side} ${size})`}>
                <Leaf fill={paint("leaf")} />
              </g>
            ))}
            {!hasBuds && (
              <>
                <g transform={`translate(8 ${-height + 2}) scale(-.61 .61) rotate(12)`}><Leaf fill={paint("leaf")} /></g>
                <g transform={`translate(9 ${-height + 2}) scale(.5) rotate(-13)`}><Leaf fill={paint("leaf")} /></g>
              </>
            )}
            {hasBuds && (
              <>
                <path d={`M${stemX(.78)} ${-height * .78}Q-48 ${-height * .81} -72 ${-height * .96}M${stemX(.65)} ${-height * .65}Q49 ${-height * .66} 74 ${-height * .86}`}
                  fill="none" stroke="#3e8456" strokeWidth="4" strokeLinecap="round" />
                <Bud x={-72} y={-height * .96} tilt={-25} fill={paint("petal")} />
                <Bud x={74} y={-height * .86} tilt={28} fill={paint("petal")} />
              </>
            )}
            {stage.name === "Buds" && <Bud x={11} y={-height} fill={paint("petal")} />}
            {complete && (
              <g transform={`translate(11 ${-height - 16})`}>
                <circle r="91" fill={paint("light")} />
                {petals.map((angle) => (
                  <path key={angle} transform={`rotate(${angle})`}
                    d="M0 9C-18 3 -28 -33 -17 -49C-8 -63 13 -63 22 -47C31 -29 16 3 0 9Z"
                    fill={paint("petal")} stroke="#d57299" strokeWidth="1.2" />
                ))}
                <circle r="23" fill={paint("pollen")} stroke="#b27242" strokeWidth="1.6" />
                {pollen.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r="2" fill="#a8643f" opacity=".7" />)}
              </g>
            )}
          </>
        )}
      </g>
    </svg>
  );
}
