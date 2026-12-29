import { challengeSetup } from "./challenge";
import { dateKey, localDate } from "./dates";
import { database, ownerId } from "./db";

export async function getChallenge() {
  const challenge = await database().challenge.findUniqueOrThrow({
    where: { userId_slug: { userId: ownerId(), slug: challengeSetup.slug } },
    include: { user: { select: { timezone: true } } },
  });

  return {
    ...challenge,
    start: dateKey(challenge.startDate),
    end: dateKey(challenge.endDate),
    today: localDate(challenge.user.timezone),
  };
}

export function canLog(date: string, challenge: Awaited<ReturnType<typeof getChallenge>>) {
  return date >= challenge.start && date <= challenge.end;
}

export function logsForChallenge(challenge: Awaited<ReturnType<typeof getChallenge>>) {
  return database().dailyLog.findMany({
    where: { challengeId: challenge.id, date: { gte: challenge.startDate, lte: challenge.endDate } },
    orderBy: { date: "desc" },
  });
}
