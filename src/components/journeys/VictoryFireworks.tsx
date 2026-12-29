type Burst = { sprite: "red" | "gold" | "silver" | "blue"; x: number; y: number; r: number; delay: number };

const scenes: Record<"mountain" | "stairs" | "skincare" | "hair", Burst[]> = {
  mountain: [
    { sprite: "red", x: 56, y: 48, r: 42, delay: 0 },
    { sprite: "silver", x: 365, y: 61, r: 46, delay: 450 },
    { sprite: "gold", x: 81, y: 134, r: 66, delay: 900 },
    { sprite: "blue", x: 322, y: 145, r: 36, delay: 1300 },
  ],
  stairs: [
    { sprite: "red", x: 71, y: 68, r: 55, delay: 0 },
    { sprite: "blue", x: 351, y: 71, r: 56, delay: 450 },
    { sprite: "gold", x: 58, y: 178, r: 54, delay: 900 },
    { sprite: "silver", x: 380, y: 184, r: 30, delay: 1300 },
  ],
  skincare: [
    { sprite: "gold", x: 131, y: 21, r: 102, delay: 0 },
    { sprite: "silver", x: 345, y: 4, r: 53, delay: 350 },
    { sprite: "red", x: 583, y: 10, r: 46, delay: 700 },
    { sprite: "blue", x: 263, y: 118, r: 44, delay: 1050 },
  ],
  hair: [
    { sprite: "red", x: 140, y: 98, r: 53, delay: 0 },
    { sprite: "silver", x: 565, y: 91, r: 48, delay: 350 },
    { sprite: "gold", x: 196, y: 179, r: 44, delay: 700 },
    { sprite: "blue", x: 613, y: 174, r: 52, delay: 1050 },
  ],
};

/** Staggered firework bursts for the 100% victory scenes. */
export function VictoryFireworks({ scene }: { scene: keyof typeof scenes }) {
  return (
    <g className="victory-fireworks" aria-hidden="true">
      {scenes[scene].map(({ sprite, x, y, r, delay }, index) => (
        <g key={index} transform={`translate(${x} ${y})`}>
          <g className="victory-firework-burst" style={{ animationDelay: `${delay}ms` }}>
            <image href={`/firework-${sprite}.webp`} x={-r} y={-r} width={r * 2} height={r * 2} />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Darkens the sky so the fireworks read as a night celebration, keeping a lit spot on the hero. */
export function NightSky({ spot }: { spot: { x: number; y: number; r: number } }) {
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id="fw-night" x2="0" y2="1">
          <stop stopColor="#05030f" stopOpacity=".6" />
          <stop offset=".5" stopColor="#120a2a" stopOpacity=".42" />
          <stop offset="1" stopColor="#120a2a" stopOpacity=".22" />
        </linearGradient>
        <radialGradient id="fw-spot" gradientUnits="userSpaceOnUse" cx={spot.x} cy={spot.y} r={spot.r}>
          <stop stopColor="#000" />
          <stop offset=".55" stopColor="#000" />
          <stop offset="1" stopColor="#fff" />
        </radialGradient>
        <mask id="fw-spot-mask">
          <rect width="420" height="280" fill="url(#fw-spot)" />
        </mask>
      </defs>
      <rect width="420" height="280" fill="url(#fw-night)" mask="url(#fw-spot-mask)" />
    </g>
  );
}
