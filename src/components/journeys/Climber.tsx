import { useId } from "react";

const poses = {
  standing: { width: 134, anchorX: .5, anchorY: 1 },
  rope: { width: 139, anchorX: .77, anchorY: .027 },
};

/** Positions the hiker by her boots or, on the rope, by her upper hand. */
export function Climber({ x, y, height, pose = "standing", rotation = 0 }: {
  x: number;
  y: number;
  height: number;
  pose?: keyof typeof poses;
  rotation?: number;
}) {
  const { width: spriteWidth, anchorX, anchorY } = poses[pose];
  const width = height * spriteWidth / 320;
  return (
    <image
      href={`/climber-${pose}.webp`}
      x={x - width * anchorX}
      y={y - height * anchorY}
      width={width}
      height={height}
      transform={rotation ? `rotate(${rotation} ${x} ${y})` : undefined}
      aria-hidden="true"
    />
  );
}

function RaisedArm({ mirrored = false }: { mirrored?: boolean }) {
  return (
    <g transform={mirrored ? "translate(108) scale(-1 1)" : undefined}>
      <path d="M9 51 Q5 21 13 -6" fill="none" stroke="#984b2c" strokeWidth="16" strokeLinecap="round" />
      <path d="M9 51 Q5 21 13 -6" fill="none" stroke="#efac76" strokeWidth="12" strokeLinecap="round" />
      <path d="M12 43 Q9 19 15 -3" fill="none" stroke="#ffd19e" strokeWidth="3" strokeLinecap="round" />
      <path d="M24 89 C11 82 2 65 0 52 L17 47 Q25 66 36 73Z"
        fill="#f3e5cd" stroke="#9e8e70" strokeWidth="2" strokeLinejoin="round" />
      <path d="M3 53 17 49 M9 60 Q13 70 23 77" fill="none" stroke="#c3b293" strokeWidth="3" strokeLinecap="round" />
      <g transform="translate(0 -18)">
        <path d="M8 16 C3 13 5 2 11 1 C17 -2 23 3 22 7 L18 9 Q22 13 17 16Z"
          fill="#efac76" stroke="#984b2c" strokeWidth="2" />
        <path d="M11 5 Q16 3 19 6" fill="none" stroke="#ffd19e" strokeWidth="2" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function VictoryClimber({ x, y, height, twoHands = false }: {
  x: number;
  y: number;
  height: number;
  twoHands?: boolean;
}) {
  const clip = useId();
  return (
    <g className="victory-climber" transform={`translate(${x} ${y}) scale(${height / 320}) translate(-54 -320)`} aria-hidden="true">
      <defs>
        {/* Mask the lowered sleeves and hands from the standing sprite before adding the raised arms. */}
        <clipPath id={clip}>
          <path d={`M0 0 H134 V68 H80 L86 81 87 108 90 132 98 157 98 178 104 193 H134 V320 H0
            ${twoHands ? "V196 H26 L23 166 24 141 31 119 35 97 30 75 H0" : ""}Z`} />
        </clipPath>
      </defs>
      {twoHands && <RaisedArm />}
      <RaisedArm mirrored />
      <image href="/climber-standing.webp" width="134" height="320" clipPath={`url(#${clip})`} />
    </g>
  );
}
