import { prizeDefinitions, prizePhoto } from "@/lib/challenge";
import { database } from "@/lib/db";
import { computeProgress, previewProgress, prizeRules } from "@/lib/progress";
import { getChallenge, logsForChallenge } from "@/lib/tracker";
import type { Gift } from "./gift-boxes";

export function getPreviewPercent(
  preview: string | string[] | undefined,
  challenge: Awaited<ReturnType<typeof getChallenge>>,
) {
  if (challenge.today >= challenge.start) return null;
  return typeof preview === "string" && /^\d{1,3}$/.test(preview) ? Math.min(100, Number(preview)) : null;
}

export async function loadJourneyProgress(challenge: Awaited<ReturnType<typeof getChallenge>>, preview: number | null) {
  const [logs, claimedPrizes] = await Promise.all([
    logsForChallenge(challenge),
    preview === null ? database().prize.findMany({
      where: { challengeId: challenge.id, claimedAt: { not: null } },
      select: { key: true, title: true },
    }) : [],
  ]);
  const progress = preview === null ? computeProgress(logs, challenge.startDate) : previewProgress(preview);
  const claimed = new Map(claimedPrizes.map(({ key, title }) => [key, title]));
  const gifts: Gift[] = prizeDefinitions.map(({ key }) => {
    const { module, requirement, unlocked } = prizeRules[key];
    const title = claimed.get(key);
    return {
      key, module, requirement, open: unlocked(progress),
      claimed: title === undefined ? null : { title, photo: prizePhoto(key) },
    };
  });
  return { logs, progress, gifts };
}
