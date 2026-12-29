"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { SkincareItem, WorkoutCategory } from "@/generated/prisma/enums";
import { workoutMaxMinutes } from "@/lib/challenge";
import { fromDateKey, isDateKey } from "@/lib/dates";
import { database } from "@/lib/db";
import { canLog, getChallenge } from "@/lib/tracker";

function optionalInteger(maximum: number, label: string, minimum = 0) {
  return z.union([
    z.literal("").transform(() => null),
    z.string().regex(/^\d+$/, `${label} must be a whole number.`)
      .transform(Number).pipe(z.number().int()
        .min(minimum, `${label} must be at least ${minimum}.`)
        .max(maximum, `${label} must be at most ${maximum}.`)),
  ], { error: `${label} must be a whole number or left blank.` });
}

const dailyEntry = z.object({
  date: z.string().refine(isDateKey, "Choose a valid date."),
  steps: optionalInteger(100_000, "Steps"),
  workoutCategories: z.array(z.enum(WorkoutCategory)).transform((items) => [...new Set(items)]),
  workoutMinutes: optionalInteger(1_440, "Workout minutes", 1),
  amlaJuice: z.boolean(),
  oatsAndEggs: z.boolean(),
  proteinGrams: optionalInteger(1_000, "Protein grams"),
  fiberTargetMet: z.boolean(),
  probiotic: z.boolean(),
  skincareItems: z.array(z.enum(SkincareItem)).transform((items) => [...new Set(items)]),
  faceMask: z.boolean(),
  hairWash: z.boolean(),
  hairMask: z.boolean(),
  hairCombed: z.boolean(),
  hairOil: z.boolean(),
  hairSerum: z.boolean(),
}).refine(
  (entry) => (entry.workoutCategories.length > 0) === (entry.workoutMinutes !== null),
  "Enter both workout categories and positive minutes, or leave both blank.",
);

export type SaveState = { status: "idle" } | { status: "error" | "saved"; message: string };

export async function saveDailyEntry(_previous: SaveState, form: FormData): Promise<SaveState> {
  const checked = (name: string) => form.get(name) === "on";
  const parsed = dailyEntry.safeParse({
    date: form.get("date"),
    steps: form.get("steps"),
    workoutCategories: form.getAll("workoutCategories"),
    workoutMinutes: form.get("workoutMinutes"),
    amlaJuice: checked("amlaJuice"),
    oatsAndEggs: checked("oatsAndEggs"),
    proteinGrams: form.get("proteinGrams"),
    fiberTargetMet: checked("fiberTargetMet"),
    probiotic: checked("probiotic"),
    skincareItems: form.getAll("skincareItems"),
    faceMask: checked("faceMask"),
    hairWash: checked("hairWash"),
    hairMask: checked("hairMask"),
    hairCombed: checked("hairCombed"),
    hairOil: checked("hairOil"),
    hairSerum: checked("hairSerum"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check your entry and try again." };
  }

  const { date, ...entry } = parsed.data;
  const challenge = await getChallenge();
  if (!canLog(date, challenge)) {
    return { status: "error", message: "Only dates within the challenge can be logged." };
  }

  const day = fromDateKey(date);
  const where = { challengeId_date: { challengeId: challenge.id, date: day } };
  if (entry.workoutMinutes !== null && entry.workoutMinutes > workoutMaxMinutes) {
    const saved = await database().dailyLog.findUnique({ where, select: { workoutMinutes: true } });
    if (saved?.workoutMinutes !== entry.workoutMinutes) {
      return { status: "error", message: `Workout minutes must be at most ${workoutMaxMinutes}.` };
    }
  }
  await database().dailyLog.upsert({
    where,
    update: entry,
    create: { ...entry, challengeId: challenge.id, date: day },
  });

  revalidatePath("/");
  revalidatePath("/today");
  revalidatePath("/history");
  return { status: "saved", message: "Your entry was saved." };
}
