import Link from "next/link";
import { dateKey, displayDate } from "@/lib/dates";
import { AppFrame } from "@/components/AppFrame";
import { getChallenge, logsForChallenge } from "@/lib/tracker";

export const metadata = { title: "History" };
export const dynamic = "force-dynamic";

export default async function History() {
  const challenge = await getChallenge();
  const logs = await logsForChallenge(challenge);
  const latest = challenge.today < challenge.start ? challenge.start : challenge.today < challenge.end ? challenge.today : challenge.end;

  return (
    <AppFrame>
      <div className="page-intro">
        <p className="eyebrow">Your challenge journal</p>
        <h1>History</h1>
        <p>Revisit a saved day or fill in a day you missed.</p>
      </div>
      <section className="panel history-panel" aria-labelledby="pick-date">
        <h2 id="pick-date">Open a day</h2>
        {latest >= challenge.start ? (
          <form action="/today" className="date-picker">
            <label className="field">
              Date
              <input type="date" name="date" min={challenge.start} max={challenge.end} defaultValue={latest} required />
            </label>
            <button type="submit" className="button">Open entry</button>
          </form>
        ) : <p>Backfill is available once the challenge starts on {challenge.start}.</p>}
      </section>
      <section className="panel history-panel" aria-labelledby="saved-entries">
        <h2 id="saved-entries">Saved entries</h2>
        {logs.length === 0 ? <p>No entries yet.</p> : (
          <ul className="history-list">
            {logs.map((entry) => (
              <li key={entry.id}>
                <Link href={`/today?date=${dateKey(entry.date)}`}>{displayDate(entry.date)}</Link>
                <span>{entry.steps === null ? "No steps logged" : `${entry.steps.toLocaleString("en")} steps`}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppFrame>
  );
}
