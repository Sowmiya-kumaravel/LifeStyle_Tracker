import type { ReactNode } from "react";
import Link from "next/link";
import { DietJourney } from "@/components/journeys/DietJourney";
import { HairGarden, hairGrowth } from "@/components/journeys/HairGarden";
import { MountainClimb } from "@/components/journeys/MountainClimb";
import { SkinJourney, daysPerSkinStage, skinStage, skinStages } from "@/components/journeys/SkinJourney";
import { StairClimb } from "@/components/journeys/StairClimb";
import { goals } from "@/lib/challenge";
import { displayDate, fromDateKey } from "@/lib/dates";
import { walkingCheckpoints } from "@/lib/progress";
import { canLog, getChallenge } from "@/lib/tracker";
import { AppFrame } from "@/components/AppFrame";
import { GiftBoxes, type Gift } from "./gift-boxes";
import { getPreviewPercent, loadJourneyProgress } from "./journey-progress";

export const dynamic = "force-dynamic";

const previewLevels = [0, 10, 25, 50, 75, 100];
const modules = [
  { id: "fitness", label: "Fitness", className: "fitness" },
  { id: "diet", label: "Diet", className: "diet" },
  { id: "hair", label: "Hair care", className: "hair" },
  { id: "skincare", label: "Skincare", className: "skin" },
] as const;
type JourneyModule = typeof modules[number]["id"];
type FitnessView = "walking" | "workouts";

function dashboardHref(module: JourneyModule, fitness: FitnessView, preview: number | null) {
  const params = new URLSearchParams();
  if (module !== "fitness") params.set("module", module);
  if (module === "fitness" && fitness !== "walking") params.set("fitness", fitness);
  if (preview !== null) params.set("preview", String(preview));
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

function JourneyMeter({ label, count, goal }: { label: string; count: number; goal: number }) {
  const value = Math.min(count, goal);
  const fraction = value / goal;
  const percent = fraction.toLocaleString("en-US", { style: "percent", maximumFractionDigits: 1 });
  return (
    <div className="journey-meter" style={{ gridTemplateColumns: `minmax(0, ${fraction * 100}%) max-content minmax(0, 1fr)` }}>
      <progress aria-label={`${label} goal progress`} aria-valuetext={`${percent} complete`} value={value} max={goal} />
      <span aria-hidden="true">{percent}</span>
    </div>
  );
}

function Journey({ className, label, title, complete, gifts, preview, navigation, stat, progress, milestone, goalProgress, children }: {
  className: string;
  label: string;
  title: string;
  complete: boolean;
  gifts: Gift[];
  preview: number | null;
  navigation?: ReactNode;
  stat: string | number;
  progress: string;
  milestone: string;
  goalProgress?: { count: number; goal: number };
  children: ReactNode;
}) {
  const summary = (
    <div className="journey-progress">
      <p><strong className="stat">{stat}</strong> {progress}</p>
      <p className="detail">{milestone}</p>
    </div>
  );
  const giftBoxes = <GiftBoxes key={preview} gifts={gifts} preview={preview} compact />;

  return (
    <>
      {navigation && <div className="journey-toolbar">{navigation}{summary}</div>}
      <article className={`journey ${className}`}>
        <header className="journey-header">
          <div>
            <p className="eyebrow">{label}</p>
            <h2>{title}</h2>
          </div>
          {!navigation && summary}
          {goalProgress ? (
            <div className="journey-rewards">
              <JourneyMeter label={label} {...goalProgress} />
              {giftBoxes}
            </div>
          ) : giftBoxes}
          {complete && <p className="victory-line"><span className="victory-tag">You won this game!</span></p>}
        </header>
        <div className="journey-art">{children}</div>
      </article>
    </>
  );
}

export default async function Home({ searchParams }: PageProps<"/">) {
  const [challenge, { preview, module, fitness }] = await Promise.all([getChallenge(), searchParams]);
  const previewPercent = getPreviewPercent(preview, challenge);
  const { logs, progress, gifts } = await loadJourneyProgress(challenge, previewPercent);
  const selected = modules.find(({ id }) => id === module) ?? modules[0];
  const fitnessView = fitness === "workouts" ? "workouts" : "walking";
  const nextWalk = walkingCheckpoints.find((day) => day > progress.walks);
  const { stage: hairStage, next: nextHairStage } = hairGrowth(progress.haircare);
  const hairWeeksLeft = nextHairStage ? nextHairStage.week - progress.haircare : 0;
  const sessionsLeft = goals.workoutSessions - progress.workouts;
  const skinLevel = skinStage(progress.skincare);
  const journeyGifts = gifts.filter(({ module, claimed }) => {
    if (claimed) return false;
    if (selected.id === "fitness") return module === "Fitness" || (module === "Walking" && fitnessView === "walking");
    if (selected.id === "diet") return module === "Diet";
    return module === "Skin & hair";
  });
  const fitnessNavigation = (
    <nav className="fitness-nav" aria-label="Fitness journeys">
      <Link href={dashboardHref("fitness", "walking", previewPercent)}
        aria-current={fitnessView === "walking" ? "page" : undefined}>Walking</Link>
      <Link href={dashboardHref("fitness", "workouts", previewPercent)}
        aria-current={fitnessView === "workouts" ? "page" : undefined}>Body recomposition</Link>
    </nav>
  );

  return (
    <AppFrame sidebar={
        <div className="dashboard-sidebar">
          <h1 id="dashboard-heading">Your journeys</h1>
          <nav className="module-nav" aria-label="Journey modules">
            {modules.map(({ id, label, className }) => (
              <Link key={id} href={dashboardHref(id, id === selected.id ? fitnessView : "walking", previewPercent)}
                className={className} aria-current={id === selected.id ? "page" : undefined}>{label}</Link>
            ))}
          </nav>
          {challenge.today < challenge.start && (
            <nav className="preview-bar" aria-label="Preview artwork">
              <span>{previewPercent === null ? "Preview the artwork:" : <strong>Preview at {previewPercent}% — not your real data</strong>}</span>
              {previewLevels.map((level) => (
                <Link key={level} href={dashboardHref(selected.id, fitnessView, level)}
                  aria-current={previewPercent === level ? "true" : undefined}>{level}%</Link>
              ))}
              {previewPercent !== null && <Link href={dashboardHref(selected.id, fitnessView, null)}>Show my progress</Link>}
            </nav>
          )}
          <div className="challenge-info">
            <p>{displayDate(challenge.startDate)} &ndash; {displayDate(challenge.endDate)}</p>
            <p>{logs.length} {logs.length === 1 ? "day" : "days"} logged</p>
            {challenge.today < challenge.start && previewPercent === null && (
              <p>Challenge starts {displayDate(fromDateKey(challenge.start))}.</p>
            )}
            <Link href={previewPercent === null ? "/prizes" : `/prizes?preview=${previewPercent}`}>Prize shelf</Link>
            <Link className="button" href={canLog(challenge.today, challenge) ? "/today" : "/history"}>
              {challenge.today < challenge.start ? "View challenge history" :
                canLog(challenge.today, challenge) ? "Log today" : "Review past logs"}
            </Link>
          </div>
        </div>
      }>
        <section className="journey-main" aria-label={`${selected.label} journey`}>
          {selected.id === "fitness" && fitnessView === "walking" && (
            <Journey className="fitness" label="Fitness · Walking" title="Mountain climb"
              complete={progress.walks >= goals.walkingDays} gifts={journeyGifts} preview={previewPercent} navigation={fitnessNavigation}
              stat={progress.walks} progress={`/ ${goals.walkingDays} days with ${goals.dailySteps.toLocaleString("en-US")}+ steps`}
              milestone={nextWalk ? `${nextWalk - progress.walks} more walking days to the next milestone` : "Summit reached!"}>
              <MountainClimb walks={progress.walks} />
            </Journey>
          )}

          {selected.id === "fitness" && fitnessView === "workouts" && (
            <Journey className="strength" label="Fitness · Body recomposition" title="Staircase climb"
              complete={progress.stairs >= goals.stairs} gifts={journeyGifts} preview={previewPercent} navigation={fitnessNavigation}
              stat={`Step ${progress.stairs}`} progress={`/ ${goals.stairs} · ${progress.workouts} workouts`}
              milestone={sessionsLeft <= 0 ? "Top step reached!" : `${sessionsLeft} more ${sessionsLeft === 1 ? "workout" : "workouts"} to the summit`}>
              <StairClimb stairs={progress.stairs} workouts={progress.workouts} />
            </Journey>
          )}

          {selected.id === "diet" && (
            <Journey className="diet" label="Diet" title="Fat to fit journey"
              complete={progress.dietMonths >= goals.dietMonths} gifts={journeyGifts} preview={previewPercent}
              goalProgress={{ count: progress.dietMonths, goal: goals.dietMonths }}
              stat={`Month ${progress.dietMonths}`} progress={`/ ${goals.dietMonths}`}
              milestone={`${goals.dietDaysPerMonth} on-plan days in a month moves you to the next stage`}>
              <DietJourney months={progress.dietMonths} />
            </Journey>
          )}

          {selected.id === "hair" && (
            <Journey className="hair" label="Hair care" title="Seed to bloom"
              complete={!nextHairStage} gifts={journeyGifts} preview={previewPercent}
              goalProgress={{ count: progress.haircare, goal: goals.haircareWeeks }}
              stat={hairStage.name}
              progress={`· ${progress.haircare} / ${goals.haircareWeeks} care weeks`}
              milestone={nextHairStage
                ? `${hairWeeksLeft} more care ${hairWeeksLeft === 1 ? "week" : "weeks"} to reach ${nextHairStage.name}`
                : "Your flower is in full bloom!"}>
              <HairGarden weeks={progress.haircare} stage={hairStage} />
            </Journey>
          )}

          {selected.id === "skincare" && (
            <Journey className="skin" label="Skincare" title="Dream glow-up"
              complete={skinLevel >= skinStages} gifts={journeyGifts} preview={previewPercent}
              goalProgress={{ count: progress.skincare, goal: goals.skincareDays }}
              stat={`Step ${Math.min(progress.skincare, goals.skincareDays)}`}
              progress={`/ ${goals.skincareDays} · one step per full-routine day`}
              milestone={skinLevel >= skinStages
                ? "Dream gown and crown unlocked!"
                : `${Math.ceil(daysPerSkinStage * (skinLevel + 1)) - progress.skincare} more routine days to month ${skinLevel + 1}`}>
              <SkinJourney days={progress.skincare} />
            </Journey>
          )}
        </section>
    </AppFrame>
  );
}
