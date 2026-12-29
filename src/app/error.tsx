"use client";

import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="shell" id="content">
    <section className="panel empty">
      <h1>Could not load the tracker</h1>
      <p>Check that the database is running and that the challenge has been seeded, then try again.</p>
      <div className="form-footer">
        <button className="button" type="button" onClick={reset}>Try again</button>
        <Link href="/">Back to dashboard</Link>
      </div>
    </section>
    </main>
  );
}
