"use client";
import { useState } from "react";
import { RATING_LABEL, parseSteps, type Step, type StepState } from "@/lib/work/types";

type Row = { id: string; status: string } & Record<string, string>;
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const today = () => iso(new Date());
const day = (s: string) => new Date(s + "T12:00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
const STATE_LABEL: Record<StepState, string> = { done: "Done", next: "Up next", todo: "Later", missed: "Missed" };

/* Interviews: every role in Interview or Offer, with its roadmap of up to five steps.
   Upcoming: something is booked or due from today on. In progress: waiting on them. */
export function Interviews({ jobs, events, onPatch }: { jobs: Row[]; events: Row[]; onPatch: (job: Row, change: Record<string, string>) => Promise<void> }) {
  const [editing, setEditing] = useState<string | null>(null);
  const t = today();
  const list = jobs.filter((j) => j.status === "interview" || j.status === "offer");
  const nextOf = (j: Row) => {
    const own = events.filter((e) => e.jobId === j.id && e.date >= t).sort((a, b) => (a.date + (a.start || "")).localeCompare(b.date + (b.start || "")))[0];
    if (own) return { date: own.date, time: own.start || "", what: own.title, pending: own.state === "pending" };
    const up = parseSteps(j.steps).find((s) => s.state === "next");
    const time = ((j.nextStep || "").match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/) || [""])[0].replace(".", ":");
    if (up?.date && up.date >= t) return { date: up.date, time, what: up.name, pending: false };
    /* A booked call written on the role itself (date from today on + a clock time) also counts as upcoming. */
    if (j.nextDate && j.nextDate >= t && time) return { date: j.nextDate, time: time.padStart(5, "0"), what: j.nextStep, pending: false };
    return null;
  };
  /* In progress also shows when they owe you an answer: the follow-up date on the role. */
  const rows = list.map((j) => ({ j, steps: parseSteps(j.steps), next: nextOf(j), follow: j.nextDate && !nextOf(j) ? j.nextDate : "" }));
  const upcoming = rows.filter((r) => r.next).sort((a, b) => (a.next!.date + a.next!.time).localeCompare(b.next!.date + b.next!.time));
  /* In progress: open follow-ups (dated today or later) first, soonest first; then older or undated ones. */
  const rank = (r: { follow: string }) => (r.follow && r.follow >= t ? 0 : r.follow ? 1 : 2);
  const waiting = rows.filter((r) => !r.next).sort((a, b) => rank(a) - rank(b) || (rank(a) === 1 ? b.follow.localeCompare(a.follow) : a.follow.localeCompare(b.follow)) || doneCount(b.steps) - doneCount(a.steps));
  const save = (j: Row, steps: Step[]) => onPatch(j, { steps: JSON.stringify(steps) });
  /* Tap a step: todo → next → done → missed → todo. Only one step is "up next" at a time. */
  const cycle = (j: Row, steps: Step[], i: number) => {
    const order: StepState[] = ["todo", "next", "done", "missed"];
    const nextState = order[(order.indexOf(steps[i].state) + 1) % order.length];
    const out = steps.map((s, k) => (k === i ? { ...s, state: nextState, date: nextState === "done" && !s.date ? t : s.date } : nextState === "next" && s.state === "next" ? { ...s, state: "todo" as StepState } : s));
    save(j, out);
  };
  const advance = (j: Row, steps: Step[]) => {
    const i = steps.findIndex((s) => s.state === "next" || s.state === "todo" || s.state === "missed");
    if (i < 0) return;
    const out = steps.map((s, k) => (k === i ? { ...s, state: "done" as StepState, date: s.date || t } : k === i + 1 && s.state === "todo" ? { ...s, state: "next" as StepState } : s));
    save(j, out);
  };

  return (
    <section className="i-wrap">
      <div className="s-tiles i-tiles">
        <div className="s-tile"><span>Active</span><b>{rows.length}</b><small>roles in Interview or Offer</small></div>
        <div className="s-tile"><span>Upcoming</span><b>{upcoming.length}</b><small>{upcoming[0] ? `next: ${upcoming[0].j.company}, ${day(upcoming[0].next!.date)}${upcoming[0].next!.time ? ` ${upcoming[0].next!.time}` : ""}` : "nothing booked"}</small></div>
        <div className="s-tile"><span>In progress</span><b>{waiting.length}</b><small>waiting on them or not booked</small></div>
        <div className="s-tile"><span>Your rating</span><b>{avgRating(rows) || "–"}</b><small>average of the steps you rated</small></div>
      </div>

      <Group title="Upcoming" hint="Next step is booked, soonest first" rows={upcoming} onCycle={cycle} onAdvance={advance} editing={editing} setEditing={setEditing} onSave={save} />
      <Group title="In progress" hint="Waiting to hear back, or the next step isn't booked yet" rows={waiting} onCycle={cycle} onAdvance={advance} editing={editing} setEditing={setEditing} onSave={save} />
    </section>
  );
}

const doneCount = (s: Step[]) => s.filter((x) => x.state === "done").length;
const avgRating = (rows: { steps: Step[] }[]) => { const r = rows.flatMap((x) => x.steps.filter((s) => s.rating > 0).map((s) => s.rating)); return r.length ? (r.reduce((a, b) => a + b, 0) / r.length).toFixed(1) : ""; };

type R = { j: Row; steps: Step[]; next: { date: string; time: string; what: string; pending: boolean } | null; follow: string };
function Group({ title, hint, rows, onCycle, onAdvance, editing, setEditing, onSave }: {
  title: string; hint: string; rows: R[]; onCycle: (j: Row, s: Step[], i: number) => void; onAdvance: (j: Row, s: Step[]) => void;
  editing: string | null; setEditing: (id: string | null) => void; onSave: (j: Row, s: Step[]) => Promise<void>;
}) {
  return (
    <div className="i-group">
      <header><h3>{title}<b>{rows.length}</b></h3><p>{hint}</p></header>
      {rows.length === 0 && <p className="s-empty">Nothing here right now.</p>}
      <div className="i-list">
        {rows.map(({ j, steps, next, follow }) => {
          const done = doneCount(steps), current = steps.find((s) => s.state === "next");
          return (
            <article key={j.id} className="i-card" data-status={j.status}>
              <div className="i-top">
                <div className="i-name"><span className="w-company">{j.company}</span><span className="w-role">{j.role}</span></div>
                <span className="i-count" aria-label={`${done} of ${steps.length} steps done`}><b>{done}</b>/{steps.length}</span>
              </div>
              {next && <div className="i-next" data-pending={next.pending}><b>{day(next.date)}{next.time && ` · ${next.time}`}</b><span>{next.what}</span>{next.pending && <em>Not confirmed</em>}</div>}
              {!next && <div className="i-wait"><span>{j.nextStep || "Waiting for their reply"}</span>{follow && <b>Follow up {day(follow)}</b>}</div>}
              <ol className="i-steps" style={{ ["--n" as string]: steps.length }}>
                {steps.map((s, i) => (
                  <li key={i} data-state={s.state}>
                    <button onClick={() => onCycle(j, steps, i)} title={`${s.name}: ${STATE_LABEL[s.state]}. Tap to change.`} aria-label={`Step ${i + 1}, ${s.name}, ${STATE_LABEL[s.state]}`}>
                      <i>{s.state === "done" ? "✓" : s.state === "missed" ? "!" : i + 1}</i>
                    </button>
                    <span>{s.name}</span>
                    {s.date && <small>{day(s.date).replace(/^\w+ /, "")}</small>}
                    {s.rating > 0 && <small className="i-stars" aria-label={`You rated it ${s.rating} of 5`}>{"★".repeat(s.rating)}<em>{"★".repeat(5 - s.rating)}</em></small>}
                  </li>
                ))}
              </ol>
              <Rate steps={steps} onRate={(i, rating, note) => onSave(j, steps.map((x, k) => (k === i ? { ...x, rating, note } : x)))} />
              {editing === j.id ? <StepEditor steps={steps} onCancel={() => setEditing(null)} onSave={async (s) => { await onSave(j, s); setEditing(null); }} /> : (
                <div className="i-foot">
                  <span className="i-now">{current ? <>Now: <b>{current.name}</b></> : done === steps.length ? "All steps done" : "Tap a step to set where you are"}</span>
                  <span className="i-actions">
                    <button className="w-mini w-mini-ghost" onClick={() => setEditing(j.id)}>Edit steps</button>
                    {done < steps.length && <button className="w-mini" onClick={() => onAdvance(j, steps)}>Step done</button>}
                    <a className="w-mini i-prep" href={`/work/interview/${j.id}`}>Prepare →</a>
                  </span>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

/* After a step, rate how you think it went (your prediction). Shows for the latest finished step until it is rated. */
function Rate({ steps, onRate }: { steps: Step[]; onRate: (i: number, rating: number, note: string) => void }) {
  const i = steps.map((s) => s.state === "done" || s.state === "missed").lastIndexOf(true);
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState(i >= 0 ? steps[i].note : "");
  const [hover, setHover] = useState(0);
  if (i < 0) return null;
  const s = steps[i];
  if (s.rating > 0 && !open) return (
    <button className="i-rated" onClick={() => { setNote(s.note); setOpen(true); }}>
      <span>{s.name}: you rated it</span><b>{"★".repeat(s.rating)}<em>{"★".repeat(5 - s.rating)}</em></b><span className="i-rlabel">{RATING_LABEL[s.rating]}</span>
      {s.note && <q>{s.note}</q>}
    </button>
  );
  return (
    <div className="i-rate">
      <span className="i-rq">How do you think <b>{s.name}</b> went?</span>
      <div className="i-starrow" role="radiogroup" aria-label={`Rate ${s.name}`} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} role="radio" aria-checked={s.rating === n} aria-label={`${n}, ${RATING_LABEL[n]}`} data-on={(hover || s.rating) >= n}
            onMouseEnter={() => setHover(n)} onClick={() => { onRate(i, n, note.trim()); setOpen(false); }}>★</button>
        ))}
        <span className="i-rlabel">{RATING_LABEL[hover || s.rating]}</span>
      </div>
      <input className="i-note" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional: what went well, what to fix" maxLength={300}
        onBlur={() => s.rating > 0 && note.trim() !== s.note && onRate(i, s.rating, note.trim())} />
    </div>
  );
}

function StepEditor({ steps, onSave, onCancel }: { steps: Step[]; onSave: (s: Step[]) => Promise<void>; onCancel: () => void }) {
  const [rows, setRows] = useState<Step[]>(() => [...steps, ...Array.from({ length: Math.max(0, 5 - steps.length) }, () => ({ name: "", state: "todo" as StepState, date: "", rating: 0, note: "" }))].slice(0, 5));
  const set = (i: number, k: keyof Step, v: string | number) => setRows((r) => r.map((x, n) => (n === i ? { ...x, [k]: v } : x)));
  return (
    <form className="i-edit" onSubmit={(e) => { e.preventDefault(); onSave(rows.filter((r) => r.name.trim()).map((r) => ({ ...r, name: r.name.trim() }))); }}>
      <p>Up to five steps. Leave a row empty to drop it.</p>
      {rows.map((r, i) => (
        <div key={i} className="i-row">
          <span>{i + 1}</span>
          <input value={r.name} onChange={(e) => set(i, "name", e.target.value)} placeholder={i === 0 ? "Screening" : i === 4 ? "Offer" : "Step"} aria-label={`Step ${i + 1} name`} />
          <select value={r.state} onChange={(e) => set(i, "state", e.target.value)} aria-label={`Step ${i + 1} status`}>{(["todo", "next", "done", "missed"] as StepState[]).map((s) => <option key={s} value={s}>{STATE_LABEL[s]}</option>)}</select>
          <input type="date" value={r.date} onChange={(e) => set(i, "date", e.target.value)} aria-label={`Step ${i + 1} date`} />
          <select value={r.rating} onChange={(e) => set(i, "rating", Number(e.target.value))} aria-label={`Step ${i + 1} your rating`}>{RATING_LABEL.map((l, n) => <option key={n} value={n}>{n ? `${"★".repeat(n)} ${l}` : "No rating"}</option>)}</select>
        </div>
      ))}
      <footer><button type="button" className="w-btn w-btn-ghost" onClick={onCancel}>Cancel</button><button className="w-btn w-btn-dark">Save steps</button></footer>
    </form>
  );
}
