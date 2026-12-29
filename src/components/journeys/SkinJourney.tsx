import { useId } from "react";
import { goals } from "@/lib/challenge";
import { VictoryFireworks } from "./VictoryFireworks";

export const skinStages = 12;
export const daysPerSkinStage = goals.skincareDays / skinStages;
export const skinStage = (days: number) => Math.min(skinStages, Math.floor(days / daysPerSkinStage));

type Point = { x: number; y: number };
type Landing = Point & { halfWidth: number };
type Paint = (name: string) => string;

const sceneTop = -59;
const entrance = { x: 87, y: 354, halfWidth: 92 };
const landing = { x: 523, y: 101, halfWidth: 60 };
const landingDrop = 243 - landing.y;
const steps = Array.from({ length: skinStages }, (_, i) => {
  const depth = (1 - .965 ** i) / (1 - .965 ** (skinStages - 1));
  return { x: 147 + depth * 328, y: 320 - depth * 196, halfWidth: 86 - depth * 22, rise: 12 - depth * 4 };
});
const dayBoundary = (flight: number) => Math.floor(flight * goals.skincareDays / skinStages);
const climberRoute = [entrance, ...steps, landing].slice(0, -1).map((step, index) => {
  const after = steps[index] ?? landing;
  return { x: step.x + (after.x - step.x) * .45, y: step.y + (after.y - step.y) * .32 };
});

const coords = ({ x, y }: Point) => `${x},${y}`;
const points = (...vertices: Point[]) => vertices.map(coords).join(" ");
const edge = (center: Landing, side: number, drop = 0): Point => ({
  x: center.x + center.halfWidth * side,
  y: center.y + center.halfWidth * side * .24 + drop,
});
const rug = .77;
const star = "M0-6 1.3-1.3 6 0 1.3 1.3 0 6-1.3 1.3-6 0-1.3-1.3Z";

function Carpet({ front, back, drop = 0, paint, reached }: {
  front: Landing; back: Landing; drop?: number; paint: Paint; reached: boolean;
}) {
  const corners = (width: number) => points(edge(front, -width), edge(front, width), edge(back, width, drop), edge(back, -width, drop));
  return (
    <>
      <polygon points={corners(rug)} fill={paint(reached ? "velvet-lit" : "velvet")} />
      {[-1, 1].map((side) => (
        <polyline key={side} points={points(edge(front, .72 * side), edge(back, .72 * side, drop))}
          fill="none" stroke="#eba269" strokeOpacity={reached ? ".73" : ".45"} strokeWidth=".65" />
      ))}
    </>
  );
}

// Each monthly flight is split into one thin carpeted step per full-routine day, giving 365 steps in total.
function DailySteps({ front, back, drop, first, last, days }: {
  front: Landing; back: Landing; drop: number; first: number; last: number; days: number;
}) {
  const count = last - first;
  const line = (k: number) => {
    const t = (k + 1) / (count + 1);
    const at = (side: number) => {
      const a = edge(front, side);
      const b = edge(back, side, drop);
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
    };
    return `M${coords(at(-rug))}L${coords(at(rug))}`;
  };
  const indexes = Array.from({ length: count }, (_, k) => k);
  const lit = indexes.filter((k) => first + k < days);
  const dim = indexes.filter((k) => first + k >= days);
  return (
    <g aria-hidden="true" strokeLinecap="round">
      {dim.length > 0 && <path d={dim.map(line).join("")} stroke="#2a0612" strokeOpacity=".5" strokeWidth=".32" />}
      {lit.length > 0 && <path d={lit.map(line).join("")} stroke="#ffd9a8" strokeOpacity=".8" strokeWidth=".32" />}
    </g>
  );
}

function Stanchions({ side, paint }: { side: -1 | 1; paint: Paint }) {
  const posts = [entrance, ...steps.filter((_, i) => i % 2 === 0), landing].map((step) => {
    const foot = edge(step, side * .91, -3);
    return { ...foot, top: foot.y - step.halfWidth * .28, s: step.halfWidth / entrance.halfWidth };
  });
  return (
    <g className="dream-stanchions">
      {posts.slice(1).map((b, i) => {
        const a = posts[i];
        const span = b.x - a.x;
        const rope = `M${a.x} ${a.top + 4}Q${a.x + span * .58} ${a.top + 20 * a.s} ${b.x} ${b.top + 4}`;
        return (
          <g key={b.x} fill="none" strokeLinecap="round">
            <path d={rope} stroke="#380c20" strokeWidth={4 * a.s} />
            <path d={rope} stroke={paint("rope")} strokeWidth={2.8 * a.s} />
          </g>
        );
      })}
      {posts.map(({ x, y, top, s }) => (
        <g key={x}>
          <ellipse cx={x + 1} cy={y + 1.5} rx={8 * s} ry={2.5 * s} fill="#160d14" opacity=".7" />
          <ellipse cx={x} cy={y} rx={6.4 * s} ry={2.1 * s} fill={paint("brass")} stroke="#80512f" strokeWidth=".6" />
          <rect x={x - 1.55 * s} y={top} width={3.1 * s} height={y - top} rx="1" fill={paint("brass")} />
          <ellipse cx={x} cy={top + 3.2 * s} rx={3.4 * s} ry={1.35 * s} fill={paint("brass")} />
          <circle cx={x} cy={top} r={3.9 * s} fill={paint("finial")} />
        </g>
      ))}
    </g>
  );
}

function Crown({ x, y, paint, scale = 1 }: Point & { paint: Paint; scale?: number }) {
  return (
    <g className="dream-crown" transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cy="-7" rx="26" ry="20" fill={paint("crystal-glow")} />
      <path d="M-18 1Q-9 0 0-3Q9 0 18 1L17 3Q8 2 0-.5Q-8 2-17 3Z" fill={paint("silver")} stroke="#f8fcff" strokeWidth=".6" />
      <path d="M0-17Q-3-7-9-11Q-8-4 0-3Q8-4 9-11Q3-7 0-17Z" fill="#7e8da5" fillOpacity=".42" stroke="#e8f4ff" strokeWidth=".85" />
      {[-1, 1].map((side) => (
        <g key={side} transform={`scale(${side} 1)`}>
          <path d="M4-2Q8-4 9-11Q13-5 17-8Q18-3 15 1M9-1Q13-3 13-7M15 0Q18-1 19-4" fill="none" stroke={paint("silver")} strokeWidth=".85" />
          <path d="m11-6 1.8 2-1.6 2.1-1.8-2Z" fill="#e2f1ff" stroke="#fff" strokeWidth=".45" />
          <circle cx="9" cy="-11" r="1" fill="#fff" />
          <circle cx="17" cy="-8" r=".85" fill="#fff" />
          <circle cx="19" cy="-4" r=".65" fill="#f3faff" />
        </g>
      ))}
      <path d="M0-13 3.2-8 0-4-3.2-8Z" fill={paint("silver")} stroke="#fff" strokeWidth=".65" />
      <path d="M0-13 0-4-3.2-8Z" fill="#fff" opacity=".8" />
      <circle cy="-17" r="1.2" fill="#fff" />
    </g>
  );
}

function Spotlight({ x, y, width, paint }: Point & { width: number; paint: Paint }) {
  return (
    <g>
      <path d={`M${x - 7} ${sceneTop}h14L${x + width} ${y}H${x - width}Z`} fill={paint("light")} />
      <ellipse cx={x} cy={y} rx={width * 1.16} ry={10} fill={paint("halo")} />
    </g>
  );
}

function GownClimber({ stage, x, y, paint }: Point & { stage: number; paint: Paint }) {
  const complete = stage === skinStages;
  const height = complete ? 160 : 106 + stage * 1.6;
  const tileSize = 384;
  const tile = Math.floor(stage / 2);
  return (
    <g className="dream-climber" transform={`translate(${x} ${y})`}>
      <ellipse rx={complete ? 48 : 25} ry="6" fill="#220b14" opacity=".55" />
      {complete ? (
        <>
          <image href="/skin-princess.webp" x="-54" y={-height} width="108" height={height} preserveAspectRatio="xMidYMax meet" />
          <Crown x={0} y={-height + 4} scale={.52} paint={paint} />
        </>
      ) : (
        <svg x={-height / 2} y={-height} width={height} height={height}
          viewBox={`${tile % 3 * tileSize} ${Math.floor(tile / 3) * tileSize} ${tileSize} ${tileSize}`} overflow="hidden">
          <image href="/skin-wardrobe.webp" width={tileSize * 3} height={tileSize * 2} />
        </svg>
      )}
    </g>
  );
}

export function SkinJourney({ days }: { days: number }) {
  const id = useId();
  const paint: Paint = (name) => `url(#${id}-${name})`;
  const stage = skinStage(days);
  const complete = stage === skinStages;
  const progressStep = Math.min(days, goals.skincareDays);
  const position = progressStep * skinStages / goals.skincareDays;
  const index = Math.floor(position);
  const from = climberRoute[index];
  const to = climberRoute[Math.min(index + 1, skinStages)];
  const x = from.x + (to.x - from.x) * (position - index);
  const y = from.y + (to.y - from.y) * (position - index);
  const crownX = 506;
  const crownY = landing.y + 10;
  const sideWall = [
    ...steps.flatMap((step) => [edge(step, 1, step.rise), edge(step, 1)]),
    edge(landing, 1), edge(landing, 1, landingDrop),
  ];
  const description = complete
    ? "Month 12: the princess wears her crown and an embroidered crimson gown at the summit as red, gold, silver and blue fireworks burst behind her."
    : `${stage ? `Month ${stage} of ${skinStages}` : "Start"}: ${stage < 2 ? "her simple red dress" : "her evolving crimson gown"} is in the spotlight, with the crown waiting at the top.`;

  return (
    <svg viewBox={`0 ${sceneTop} 640 ${392 - sceneTop}`} className="scene dream-glow-up" role="img"
      aria-label={`Skincare Dream Glow-Up. Step ${progressStep} of ${goals.skincareDays}. ${description}`}>
      <defs>
        <radialGradient id={`${id}-room`} cx=".74" cy=".2" r=".84">
          <stop stopColor="#472532" /><stop offset=".58" stopColor="#251824" /><stop offset="1" stopColor="#100d18" />
        </radialGradient>
        <linearGradient id={`${id}-floor`} x2="0" y2="1">
          <stop stopColor="#1c1320" /><stop offset="1" stopColor="#3e222b" />
        </linearGradient>
        <linearGradient id={`${id}-marble`} x2=".22" y2="1">
          <stop stopColor="#fff1de" /><stop offset="1" stopColor="#c39b91" />
        </linearGradient>
        <linearGradient id={`${id}-plinth`} x2=".28" y2="1">
          <stop stopColor="#9b746f" /><stop offset=".55" stopColor="#694850" /><stop offset="1" stopColor="#3c2935" />
        </linearGradient>
        <linearGradient id={`${id}-velvet`}>
          <stop stopColor="#580d24" /><stop offset=".43" stopColor="#97162d" /><stop offset=".82" stopColor="#a32134" /><stop offset="1" stopColor="#6d1026" />
        </linearGradient>
        <linearGradient id={`${id}-velvet-lit`}>
          <stop stopColor="#871332" /><stop offset=".43" stopColor="#c31b38" /><stop offset=".82" stopColor="#df3c4b" /><stop offset="1" stopColor="#89152f" />
        </linearGradient>
        <linearGradient id={`${id}-risers`} x2="0" y2="1">
          <stop stopColor="#ac7978" /><stop offset="1" stopColor="#543942" />
        </linearGradient>
        <linearGradient id={`${id}-rope`} x2="0" y2="1">
          <stop stopColor="#a43c45" /><stop offset="1" stopColor="#74182b" />
        </linearGradient>
        <linearGradient id={`${id}-brass`}>
          <stop stopColor="#84512d" /><stop offset=".33" stopColor="#ffe7a0" /><stop offset=".56" stopColor="#efb95e" /><stop offset="1" stopColor="#955828" />
        </linearGradient>
        <linearGradient id={`${id}-silver`}>
          <stop stopColor="#8c9db8" /><stop offset=".32" stopColor="#faffff" /><stop offset=".66" stopColor="#becde0" /><stop offset="1" stopColor="#edf7ff" />
        </linearGradient>
        <radialGradient id={`${id}-crystal-glow`}>
          <stop stopColor="#e4f2ff" stopOpacity=".5" /><stop offset="1" stopColor="#e4f2ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-finial`} cx=".34" cy=".28" r=".75">
          <stop stopColor="#fff6c1" /><stop offset=".48" stopColor="#e9b55e" /><stop offset="1" stopColor="#9a592e" />
        </radialGradient>
        <linearGradient id={`${id}-light`} x2="0" y2="1">
          <stop stopColor="#fff0ce" stopOpacity=".4" /><stop offset=".55" stopColor="#ffd8a4" stopOpacity=".16" /><stop offset="1" stopColor="#ffd6a0" stopOpacity=".06" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop stopColor="#ffe6aa" stopOpacity=".55" /><stop offset="1" stopColor="#ffe6aa" stopOpacity="0" />
        </radialGradient>
      </defs>

      <rect y={sceneTop} width="640" height={392 - sceneTop} fill={paint("room")} />
      <path d="M0 271 640 217V392H0Z" fill={paint("floor")} />
      <path d="M36 265V43Q36 17 61 17H115Q140 17 140 43V256M174 253V39Q174 17 198 17H258Q282 17 282 39V245M318 241V65a90 90 0 0 1 180 0v163M533 226V39Q533 17 557 17H600Q624 17 624 39V218"
        fill="none" stroke="#d59478" strokeOpacity=".16" />
      <path d="M0 370 641 242M173 392 637 278M400 392 640 305" stroke="#d59478" strokeOpacity=".09" />
      <ellipse cx="360" cy="292" rx="247" ry="28" fill="#140c17" opacity=".68" transform="rotate(-13 360 292)" />
      {complete && <VictoryFireworks scene="skincare" />}

      <polygon points={points(...sideWall)} fill={paint("plinth")} />
      <polyline points={points(edge(steps[0], 1, steps[0].rise), edge(landing, 1, landingDrop))}
        fill="none" stroke="#d7a59a" strokeOpacity=".32" />
      <path d="M0 354 46 328 184 350 110 392H0Z" fill="#7c1028" />
      <path d="M0 363 35 343M86 392 159 358" stroke="#df9560" strokeOpacity=".6" />
      <Carpet front={entrance} back={steps[0]} drop={steps[0].rise} paint={paint} reached />
      {steps.map((front, i) => {
        const next = steps[i + 1];
        const back = next ?? landing;
        const drop = next?.rise ?? 0;
        const reached = i < stage;
        return (
          <g key={i} className="dream-step">
            <polygon points={points(edge(front, -1), edge(front, 1), edge(back, 1, drop), edge(back, -1, drop))} fill={paint("marble")} />
            <Carpet front={front} back={back} drop={drop} paint={paint} reached={reached} />
            <polygon points={points(edge(front, -1), edge(front, 1), edge(front, 1, front.rise), edge(front, -1, front.rise))} fill={paint("risers")} />
            <polygon points={points(edge(front, -rug), edge(front, rug), edge(front, rug, front.rise), edge(front, -rug, front.rise))} fill={reached ? "#90152e" : "#6c0f27"} />
            <polyline points={points(edge(front, -1), edge(front, 1))} stroke="#ffdbc2" strokeOpacity=".45" strokeWidth=".7" />
            <DailySteps front={front} back={back} drop={drop} first={dayBoundary(i)} last={dayBoundary(i + 1)} days={days} />
          </g>
        );
      })}

      {!complete && <Spotlight x={crownX} y={crownY} width={35} paint={paint} />}
      <Spotlight x={x} y={y} width={complete ? 70 : 51} paint={paint} />
      <Stanchions side={-1} paint={paint} />

      {!complete && (
        <g className="dream-crown-display">
          <path d={`M${crownX - 12} ${crownY - 21}h24l-3 20h-18Z`} fill={paint("plinth")} stroke="#b37c53" strokeWidth=".7" />
          <ellipse cx={crownX} cy={crownY - 21} rx="13" ry="4" fill="#811833" stroke="#f1bc73" strokeWidth="1" />
          <Crown x={crownX} y={crownY - 22} paint={paint} />
        </g>
      )}
      <GownClimber stage={stage} x={x} y={y} paint={paint} />
      <Stanchions side={1} paint={paint} />

      <g className="dream-crown-sparkles" fill="#fff" transform={`translate(${complete ? x : crownX} ${complete ? y - 140 : crownY - 35})`}>
        <path d={star} transform="translate(-29 -6)" />
        <path d={star} transform="translate(30 -16) scale(.66)" />
        <path d={star} transform="translate(25 12) scale(.48)" opacity=".8" />
        <path d={star} transform="translate(-14 -19) scale(.45)" />
        <path d={star} transform="translate(15 -21) scale(.4)" />
        <circle cx="-19" cy="8" r="1.1" /><circle cx="21" cy="-6" r="1.2" />
        {complete && <path d={star} transform="translate(-41 19) scale(.65)" />}
      </g>
    </svg>
  );
}
