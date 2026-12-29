"use client";

import { startTransition, useActionState, type ReactNode } from "react";
import { saveDailyEntry } from "./actions";

export function SaveForm({ date, intro, children }: { date: string; intro: ReactNode; children: ReactNode }) {
  const [state, save, pending] = useActionState(saveDailyEntry, { status: "idle" });

  return (
    <form className="entry-form" action={save} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      startTransition(() => save(data));
    }}>
      <input type="hidden" name="date" value={date} />
      <div className="page-intro entry-intro">
        {intro}
        <div className="entry-actions">
          <button className="button" type="submit" disabled={pending}>
            {pending ? "Saving..." : "Save entry"}
          </button>
          {state.status === "saved" && <p role="status">{state.message}</p>}
          {state.status === "error" && <p role="alert" className="error-text">{state.message}</p>}
        </div>
      </div>
      {children}
    </form>
  );
}
