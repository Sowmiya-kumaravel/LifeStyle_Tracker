import Link from "next/link";
import { AppFrame } from "@/components/AppFrame";
import { getChallenge } from "@/lib/tracker";
import { GiftBoxes } from "../gift-boxes";
import { getPreviewPercent, loadJourneyProgress } from "../journey-progress";

export const metadata = { title: "Prize Shelf" };
export const dynamic = "force-dynamic";

export default async function Prizes({ searchParams }: PageProps<"/prizes">) {
  const [challenge, { preview }] = await Promise.all([getChallenge(), searchParams]);
  const previewPercent = getPreviewPercent(preview, challenge);
  const { gifts } = await loadJourneyProgress(challenge, previewPercent);

  return (
    <AppFrame>
      <div className="page-intro">
        <p className="eyebrow">Your challenge rewards</p>
        <h1>Prize Shelf</h1>
        <p>Meet the milestones to unlock your gifts.</p>
        {previewPercent !== null && (
          <>
            <p>Preview at {previewPercent}% &mdash; not your real data.</p>
            <Link href="/prizes">Show my prizes</Link>
          </>
        )}
      </div>
      <GiftBoxes key={previewPercent} gifts={gifts} preview={previewPercent} />
    </AppFrame>
  );
}
