"use server";

import { revalidatePath } from "next/cache";
import { prizeDefinitions, prizePhoto } from "@/lib/challenge";
import { database } from "@/lib/db";
import { computeProgress, previewProgress, prizeRules } from "@/lib/progress";
import { getChallenge, logsForChallenge } from "@/lib/tracker";

async function unlockedGift(key: string, preview: number | null) {
  const definition = prizeDefinitions.find((gift) => gift.key === key);
  if (!definition) return { error: "That gift box does not exist." };

  const challenge = await getChallenge();
  if (preview !== null && challenge.today >= challenge.start) {
    return { error: "Progress previews are unavailable after the challenge starts." };
  }
  const progress = preview === null
    ? computeProgress(await logsForChallenge(challenge), challenge.startDate)
    : previewProgress(preview);
  if (!prizeRules[key].unlocked(progress)) return { error: "This gift box is still locked." };

  return { definition, where: { challengeId_key: { challengeId: challenge.id, key } } };
}

export async function revealGift(key: string, preview: number | null) {
  if (preview !== null && (!Number.isInteger(preview) || preview < 0 || preview > 100)) {
    return { error: "Choose a valid preview level." };
  }
  const gift = await unlockedGift(key, preview);
  if (gift.error !== undefined) return { error: gift.error };
  const prize = await database().prize.findUnique({ where: gift.where, select: { title: true } });
  return {
    title: prize?.title ?? gift.definition.title,
    photo: prizePhoto(gift.definition.key),
  };
}

export async function saveGiftClaim(key: string, claimed: boolean) {
  if (typeof claimed !== "boolean") return { error: "Choose a valid claim status." };
  if (claimed) {
    const gift = await unlockedGift(key, null);
    if (gift.error !== undefined) return { error: gift.error };
    const claimedAt = new Date();
    await database().prize.upsert({
      where: gift.where,
      create: { ...gift.where.challengeId_key, title: gift.definition.title, claimedAt },
      update: { claimedAt },
    });
  } else {
    const challenge = await getChallenge();
    const { count } = await database().prize.updateMany({
      where: { challengeId: challenge.id, key, claimedAt: { not: null } },
      data: { claimedAt: null },
    });
    if (!count) return { error: "This prize is not claimed." };
  }
  revalidatePath("/");
  revalidatePath("/prizes");
  return { message: claimed ? "Prize marked as claimed." : "Prize marked as not claimed." };
}
