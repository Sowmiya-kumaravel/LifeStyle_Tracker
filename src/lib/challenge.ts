export const challengeSetup = {
  slug: "lifestyle-2027",
  title: "Lifestyle 2027",
  start: "2027-01-01",
  end: "2027-12-31",
  timezone: "Asia/Kolkata",
} as const;

export const workoutLabels = {
  ARMS: "Arms & shoulders",
  CHEST: "Chest",
  LEGS: "Legs & glutes",
  CARDIO: "Cardio",
  CORE: "Core & abs",
} as const;

export const skincareLabels = {
  SUNSCREEN: "Sunscreen",
  MOISTURIZER: "Moisturizer",
  CLEANSER: "Cleanser",
  BODY_WASH: "Body wash",
  SERUM: "Serum",
  BODY_LOTION: "Body lotion",
  LIP_BALM: "Lip balm",
} as const;

export const workoutPlan = [
  { weekday: 1, categories: ["LEGS", "CORE"] },
  { weekday: 2, categories: ["ARMS", "CARDIO"] },
  { weekday: 3, categories: ["CHEST", "CORE"] },
  { weekday: 4, categories: ["LEGS", "CARDIO"] },
  { weekday: 5, categories: ["ARMS", "CORE"] },
  { weekday: 6, categories: ["CARDIO", "CORE"] },
] as const;

export const workoutGuides = {
  LEGS: ["Squats", "Wall sit", "Dumbbell Romanian deadlift", "Glute bridges", "Side-lying inner thigh raises", "Standing calf raises"],
  CORE: ["Basic crunches", "Side plank", "Standing cross-body crunch", "Forearm plank", "Bird dog", "Bicycle crunches"],
  ARMS: ["Bicep curls", "Hammer curls", "Overhead triceps", "Triceps kickbacks", "Dumbbell shoulder press", "One-arm dumbbell row", "Lateral raises"],
  CHEST: ["Dumbbell floor chest press", "Incline push-ups", "Dumbbell chest fly", "One-arm dumbbell row", "Bent-over reverse fly", "Dumbbell lateral raises"],
  CARDIO: ["Standing knee raises", "Squat to shoulder press", "Cross-body knee raises", "Skipping", "Stair climbing", "Dance"],
} as const;

export const workoutTime = { warmup: 5, primary: 30, secondary: 20, cooldown: 5 } as const;
export const workoutMaxMinutes = workoutTime.warmup + workoutTime.primary + workoutTime.secondary + workoutTime.cooldown;

export const goals = {
  dailySteps: 7_000,
  walkingDays: 365,
  workoutSessions: 192,
  stairs: 365,
  dietDaysPerMonth: 20,
  dietMonths: 12,
  dailyProteinGrams: 50,
  skincareDays: 365,
  haircareWeeks: 52,
} as const;

export const prizeDefinitions = [
  { key: "watch", title: "Fitness tracker watch" },
  { key: "shoes", title: "Sports shoes" },
  { key: "photoshoot", title: "Professional photo shoot" },
  { key: "solo-date", title: "Solo date" },
  { key: "hotel-day", title: "Luxury self-care day" },
  { key: "solo-trip", title: "Solo trip" },
  { key: "dream-outfit", title: "Dream outfit day" },
  { key: "beach-reel", title: "Beach reel" },
] as const;

export function prizePhoto(key: typeof prizeDefinitions[number]["key"]) {
  return `/prize-photos/${key}.webp`;
}
