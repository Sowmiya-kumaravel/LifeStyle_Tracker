import type { DailyLog } from "../generated/prisma/client";
import { goals } from "./challenge";
import { dateKey } from "./dates";

export const walkingCheckpoints = [
  7,
  15,
  ...Array.from({ length: 12 }, (_, i) => Math.round(((i + 1) * goals.walkingDays) / 12)),
];

const requiredSkinItems = [
  "SUNSCREEN", "MOISTURIZER", "CLEANSER", "SERUM", "BODY_LOTION", "LIP_BALM",
] as const;

export type Progress = ReturnType<typeof computeProgress>;

export const prizeRules: Record<string, { module: string; requirement: string; unlocked: (p: Progress) => boolean }> = {
  watch: { module: "Walking", requirement: "60 walking days", unlocked: (p) => p.walks >= 60 },
  shoes: { module: "Walking", requirement: "120 walking days (halfway)", unlocked: (p) => p.walks >= 120 },
  photoshoot: {
    module: "Fitness", requirement: `Mountain summit + stair ${goals.stairs}`,
    unlocked: (p) => p.walks >= goals.walkingDays && p.stairs >= goals.stairs,
  },
  "solo-date": { module: "Diet", requirement: "Diet month 4", unlocked: (p) => p.dietMonths >= 4 },
  "hotel-day": { module: "Diet", requirement: "Diet month 8", unlocked: (p) => p.dietMonths >= 8 },
  "solo-trip": { module: "Diet", requirement: "Diet month 12", unlocked: (p) => p.dietMonths >= 12 },
  "dream-outfit": {
    module: "Skin & hair", requirement: `${Math.ceil(goals.skincareDays / 2)} skincare days + ${Math.ceil(goals.haircareWeeks / 2)} hair weeks`,
    unlocked: (p) => p.skincare >= Math.ceil(goals.skincareDays / 2) && p.haircare >= Math.ceil(goals.haircareWeeks / 2),
  },
  "beach-reel": {
    module: "Skin & hair", requirement: `${goals.skincareDays} skincare days + ${goals.haircareWeeks} hair weeks`,
    unlocked: (p) => p.skincare >= goals.skincareDays && p.haircare >= goals.haircareWeeks,
  },
};

function workoutStairs(workouts: number) {
  return Math.min(goals.stairs, Math.floor(workouts * goals.stairs / goals.workoutSessions));
}

/** Fake progress at a percentage of every goal, used to preview the artwork. */
export function previewProgress(percent: number): Progress {
  const f = Math.max(0, Math.min(100, percent)) / 100;
  const count = (goal: number) => f === 1 ? goal : Math.min(goal - 1, Math.round(goal * f));
  const workouts = count(goals.workoutSessions);
  return {
    walks: count(goals.walkingDays),
    workouts,
    stairs: workoutStairs(workouts),
    dietMonths: count(goals.dietMonths),
    skincare: count(goals.skincareDays),
    haircare: count(goals.haircareWeeks),
  };
}

export function computeProgress(logs: DailyLog[], startDate: Date) {
  let walks = 0;
  let workouts = 0;
  let skincare = 0;
  const dietDays = new Map<string, number>();
  const hairWeeks = new Map<string, { tuesday: boolean; saturday: boolean; mask: boolean; combed: number }>();
  const challengeStart = startDate.getTime();

  for (const log of logs) {
    const key = dateKey(log.date);
    if (log.steps !== null && log.steps >= goals.dailySteps) walks++;
    if (new Set(log.workoutCategories).size >= 2 && log.workoutMinutes !== null &&
      log.workoutMinutes >= 30 && log.workoutMinutes <= 60) workouts++;
    if (requiredSkinItems.every((item) => log.skincareItems.includes(item))) skincare++;

    if (log.amlaJuice && log.oatsAndEggs && log.fiberTargetMet && log.probiotic &&
      log.proteinGrams !== null && log.proteinGrams >= goals.dailyProteinGrams) {
      const month = key.slice(0, 7);
      dietDays.set(month, (dietDays.get(month) ?? 0) + 1);
    }

    const weekday = log.date.getUTCDay();
    const challengeWeek = Math.floor((log.date.getTime() - challengeStart) / (7 * 24 * 60 * 60 * 1000));
    const week = `week-${challengeWeek}`;
    const hair = hairWeeks.get(week) ?? { tuesday: false, saturday: false, mask: false, combed: 0 };
    if (log.hairWash && weekday === 2) hair.tuesday = true;
    if (log.hairWash && weekday === 6) hair.saturday = true;
    if (log.hairMask) hair.mask = true;
    if (log.hairCombed && log.hairOil && log.hairSerum) hair.combed++;
    hairWeeks.set(week, hair);
  }

  return {
    walks,
    workouts,
    stairs: workoutStairs(workouts),
    dietMonths: [...dietDays.values()].filter((days) => days >= goals.dietDaysPerMonth).length,
    skincare,
    haircare: [...hairWeeks.values()].filter((week) => (
      week.tuesday && week.saturday && week.mask && week.combed >= 5
    )).length,
  };
}
