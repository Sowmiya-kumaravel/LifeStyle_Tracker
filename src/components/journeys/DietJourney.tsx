import { goals } from "@/lib/challenge";
import { prizeRules } from "@/lib/progress";

const dietPrizes: Record<number, string> = { 4: "solo-date", 8: "hotel-day", 12: "solo-trip" };
const columns = 4;
const rows = 3;
const settings = [
  "Living room", "Home workout room", "City park", "Lakeside path", "City park",
  "Cardio gym", "Strength gym", "Cardio gym", "Strength gym", "Cardio gym",
  "City park", "Lakeside path",
];

function framePosition(month: number) {
  const index = month - 1;
  return {
    backgroundPosition: `${(index % columns) / (columns - 1) * 100}% ${Math.floor(index / columns) / (rows - 1) * 100}%`,
  };
}

export function DietJourney({ months }: { months: number }) {
  const stage = Math.max(1, months);
  const setting = settings[stage - 1];
  return (
    <div className="diet-journey">
      <div className="diet-stage" style={{ backgroundImage: `url("/diet-stage-${stage}.webp")` }} role="img"
        aria-label={`Diet journey: ${months} of ${goals.dietMonths} months complete. Month ${stage} scene: ${setting}.`}>
        <span className="diet-stage-label" aria-hidden="true">Month {stage} · {setting}</span>
      </div>
      <ol className="diet-strip" aria-label="Monthly stages">
        {Array.from({ length: goals.dietMonths }, (_, i) => {
          const month = i + 1;
          const done = months >= month;
          const gift = prizeRules[dietPrizes[month]];
          return (
            <li key={month} className={done ? "done" : month === months + 1 ? "current" : ""}>
              <span className="diet-frame" style={framePosition(month)} aria-hidden="true" />
              <span>M{month}</span>
              {gift && <em title={`Gift box: ${gift.requirement}`} aria-hidden="true">🎁</em>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
