import "dotenv/config";
import { challengeSetup, prizeDefinitions, workoutPlan } from "../src/lib/challenge.ts";
import { fromDateKey } from "../src/lib/dates.ts";
import { database, ownerId } from "../src/lib/db.ts";

const db = database();

try {
  const owner = ownerId();
  await db.user.upsert({
    where: { id: owner },
    update: {},
    create: { id: owner, name: "Tracker owner", timezone: challengeSetup.timezone },
  });

  const challenge = await db.challenge.upsert({
    where: { userId_slug: { userId: owner, slug: challengeSetup.slug } },
    update: { startDate: fromDateKey(challengeSetup.start), endDate: fromDateKey(challengeSetup.end) },
    create: {
      userId: owner,
      slug: challengeSetup.slug,
      title: challengeSetup.title,
      startDate: fromDateKey(challengeSetup.start),
      endDate: fromDateKey(challengeSetup.end),
    },
  });

  await db.$transaction([
    db.workoutPlanDay.deleteMany({
      where: { challengeId: challenge.id, weekday: { notIn: workoutPlan.map(({ weekday }) => weekday) } },
    }),
    ...workoutPlan.map(({ weekday, categories }) => db.workoutPlanDay.upsert({
      where: { challengeId_weekday: { challengeId: challenge.id, weekday } },
      update: { categories: [...categories] },
      create: { challengeId: challenge.id, weekday, categories: [...categories] },
    })),
    db.prize.createMany({
      data: prizeDefinitions.map((prize) => ({ ...prize, challengeId: challenge.id })),
      skipDuplicates: true,
    }),
  ]);
  console.log(`Seeded ${challenge.title}. Existing logs were left intact.`);
} finally {
  await db.$disconnect();
}
