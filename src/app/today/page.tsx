import Link from "next/link";
import { goals, skincareLabels, workoutGuides, workoutLabels, workoutMaxMinutes, workoutTime } from "@/lib/challenge";
import { displayDate, fromDateKey, isDateKey } from "@/lib/dates";
import { database } from "@/lib/db";
import { canLog, getChallenge } from "@/lib/tracker";
import { AppFrame } from "@/components/AppFrame";
import { SaveForm } from "./save-form";

export const metadata = { title: "Daily entry" };
export const dynamic = "force-dynamic";

const workoutIcons = { LEGS: "🦵", CORE: "🎯", CHEST: "🏋️", CARDIO: "🚴", ARMS: "💪" } as const;

function Check({ name, label, value, checked, icon }: {
  name: string;
  label: string;
  value?: string;
  checked?: boolean;
  icon?: string;
}) {
  return (
    <label className="check">
      <input type="checkbox" name={name} value={value} defaultChecked={checked} />
      {icon && <span className="routine-icon" aria-hidden="true">{icon}</span>}
      {label}
    </label>
  );
}

export default async function Today({ searchParams }: PageProps<"/today">) {
  const [challenge, { date }] = await Promise.all([getChallenge(), searchParams]);
  const selected = date ?? challenge.today;

  if (typeof selected !== "string" || !isDateKey(selected) || !canLog(selected, challenge)) {
    return (
      <AppFrame>
      <section className="panel empty">
        <h1>{date === undefined && challenge.today < challenge.start ? "Your challenge starts soon" : "This date isn't available"}</h1>
        <p>You can log or backfill any date between {challenge.start} and {challenge.end}.</p>
        <Link href="/history">Go to history</Link>
      </section>
      </AppFrame>
    );
  }

  const day = fromDateKey(selected);
  const weekday = day.getUTCDay();
  const [entry, plan] = await Promise.all([
    database().dailyLog.findUnique({
      where: { challengeId_date: { challengeId: challenge.id, date: day } },
    }),
    database().workoutPlanDay.findUnique({
      where: { challengeId_weekday: { challengeId: challenge.id, weekday } },
    }),
  ]);
  const categories = weekday === 0 ? [] : plan?.categories ?? [];
  const extraCategories = entry?.workoutCategories.filter((category) => !categories.includes(category)) ?? [];
  const washDay = weekday === 2 || weekday === 6;
  const workoutTitle = weekday === 0 ? "Rest day" :
    categories.map((category, index) => index === 0 && category === "LEGS" ? "Leg day" : workoutLabels[category]).join(" + ");

  const intro = (
    <div>
      <p className="eyebrow">{selected === challenge.today ? "Today" : "History entry"}</p>
      <h1>{displayDate(day)}</h1>
      {workoutTitle && <p className="routine-day">{workoutTitle}{washDay ? " · Hair wash day" : ""}</p>}
      <p className="detail">{entry ? "Update your saved routine for this day." : "Log what you did. You can leave any section blank."}</p>
      <Link href="/history">Pick another date</Link>
    </div>
  );

  return (
    <AppFrame>
    <SaveForm date={selected} key={selected} intro={intro}>
        <div className="entry-grid">
          <fieldset className="panel entry-fitness">
            <legend>Fitness</legend>
            <fieldset className="routine-walking">
              <legend><span aria-hidden="true">🚶</span> Walking</legend>
              <div className="routine-walking-row">
                <p className="detail">{goals.dailySteps.toLocaleString("en")} steps earns one walking day.</p>
                <label className="field">
                  Steps
                  <input name="steps" type="number" min={0} max={100_000} defaultValue={entry?.steps ?? ""} />
                </label>
              </div>
            </fieldset>
            <fieldset className="routine-workout">
              <legend>Body recomposition</legend>
              {categories.length ? (
                <>
                  <p className="detail">{workoutMaxMinutes} min total, including {workoutTime.warmup} min warm-up and {workoutTime.cooldown} min cool-down.</p>
                  <div className="routine-blocks">
                    {categories.map((category, index) => (
                      <div className="routine-block" key={category}>
                        <Check name="workoutCategories" label={`${workoutLabels[category]} · ${index === 0 ? workoutTime.primary : workoutTime.secondary} min`}
                          value={category} icon={workoutIcons[category]} checked={entry?.workoutCategories.includes(category)} />
                        <ul className="routine-drills">
                          {workoutGuides[category].map((exercise) => <li key={exercise}>{exercise}</li>)}
                        </ul>
                        <p className="detail">About {Math.floor((index === 0 ? workoutTime.primary : workoutTime.secondary) / workoutGuides[category].length * 10) / 10} min each, with rest.</p>
                      </div>
                    ))}
                  </div>
                  <p className="detail">Two checked blocks and 30&ndash;60 minutes count toward the staircase.</p>
                </>
              ) : <p className="detail">{weekday === 0 ? "Sunday is a rest day. No workout is scheduled; you can still log your steps." : "No workout is scheduled."}</p>}
              {extraCategories.length > 0 && (
                <details className="routine-extra">
                  <summary>Other previously logged workout categories</summary>
                  {extraCategories.map((category) => (
                    <Check key={category} name="workoutCategories" label={workoutLabels[category]} value={category} checked />
                  ))}
                </details>
              )}
              {categories.length > 0 || extraCategories.length > 0 ? (
                <label className="field routine-minutes">
                  Total workout minutes
                  <input name="workoutMinutes" type="number" min={1}
                    max={Math.max(workoutMaxMinutes, entry?.workoutMinutes ?? 0)} defaultValue={entry?.workoutMinutes ?? ""} />
                </label>
              ) : <input name="workoutMinutes" type="hidden" value="" />}
            </fieldset>
          </fieldset>
          <fieldset className="panel">
            <legend>Diet</legend>
            <div className="checks">
              <Check name="amlaJuice" label="Amla juice" checked={entry?.amlaJuice} />
              <Check name="oatsAndEggs" label="Oats and eggs" checked={entry?.oatsAndEggs} />
              <Check name="fiberTargetMet" label="Fiber target met" checked={entry?.fiberTargetMet} />
              <Check name="probiotic" label="Probiotic" checked={entry?.probiotic} />
            </div>
            <label className="field">
              Protein (grams)
              <input name="proteinGrams" type="number" min={0} max={1_000} defaultValue={entry?.proteinGrams ?? ""} />
            </label>
          </fieldset>
          <fieldset className="panel">
            <legend>Skincare</legend>
            <div className="checks">
              {Object.entries(skincareLabels).map(([value, label]) => (
                <Check key={value} name="skincareItems" label={label} value={value}
                  checked={entry?.skincareItems.some((item) => item === value)} />
              ))}
              <Check name="faceMask" label="Face mask" checked={entry?.faceMask} />
            </div>
          </fieldset>
          <fieldset className="panel">
            <legend>Hair care</legend>
            <p className="detail">{washDay ? "Wash day: wash, condition and mask, plus daily comb, oil and serum." : "Daily: comb, oil and serum. Wash, condition and mask on Tuesday and Saturday."}</p>
            <div className="checks routine-checks">
              <Check name="hairCombed" label="Comb hair" icon="🪮" checked={entry?.hairCombed} />
              <Check name="hairOil" label="Hair oil" icon="🫙" checked={entry?.hairOil} />
              <Check name="hairSerum" label="Hair serum" icon="💧" checked={entry?.hairSerum} />
              {(washDay || entry?.hairWash) && <Check name="hairWash" label="Wash & condition" icon="🚿" checked={entry?.hairWash} />}
              {(washDay || entry?.hairMask) && <Check name="hairMask" label="Hair mask" icon="🫧" checked={entry?.hairMask} />}
            </div>
          </fieldset>
        </div>
    </SaveForm>
    </AppFrame>
  );
}
