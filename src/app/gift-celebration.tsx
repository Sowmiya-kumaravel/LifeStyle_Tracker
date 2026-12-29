const colors = ["#ff525e", "#ffae25", "#3ed979", "#4a8dff", "#bf74ff", "#ff73bc"] as const;
const ribbons = [
  "M0 0 C22 9 23 25 8 24 C-10 23 1 4 16 15 C34 30 4 38 12 53 C16 60 22 63 29 66",
  "M0 0 C27 7 -12 23 8 31 C26 37 26 46 12 51 C2 56 3 62 12 70",
] as const;

const streamers = [
  [42, 87, -32], [81, 166, 27], [42, 263, -28],
  [360, 77, 24], [331, 163, -24], [376, 260, 28],
] as const;

const confetti = [
  [29, 39, -32], [79, 45, 28], [124, 26, -55], [306, 30, 18], [351, 49, -30], [392, 43, 58],
  [17, 146, 18], [105, 117, 65], [308, 110, -23], [394, 137, 12],
  [34, 201, -40], [107, 235, 32], [313, 230, -33], [385, 218, 26],
  [18, 253, 39], [78, 306, -21], [107, 343, 64], [318, 308, -37], [364, 348, 44], [397, 312, -20],
  [45, 363, 34], [77, 396, 60], [124, 417, -41], [300, 410, 18], [349, 392, 52], [389, 381, -39],
] as const;

export function GiftCelebration() {
  return (
    <svg className="gift-celebration" viewBox="0 0 420 450" preserveAspectRatio="none" aria-hidden="true">
      <g className="gift-confetti-burst">
        {streamers.map(([x, y, angle], index) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <g className="gift-confetti-piece" style={{ animationDelay: `${index * 35}ms` }}>
              <path d={ribbons[index % ribbons.length]} transform={`rotate(${angle})`}
                fill="none" stroke={colors[index]} strokeWidth="5" strokeLinecap="round" />
            </g>
          </g>
        ))}
        {confetti.map(([x, y, angle], index) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
            <g className="gift-confetti-piece" style={{ animationDelay: `${(index % 9) * 28}ms` }}>
              <rect x="-4" y="-2" width={index % 3 === 0 ? 11 : 8} height={index % 3 === 0 ? 6 : 4}
                rx="1" transform={`rotate(${angle})`} fill={colors[index % colors.length]} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
