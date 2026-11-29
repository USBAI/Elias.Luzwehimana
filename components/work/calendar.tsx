"use client";
import { useEffect, useMemo, useState } from "react";
import { EVENT_KINDS, EVENT_LABEL, EVENT_STATES, EVENT_STATE_LABEL } from "@/lib/work/types";

export type CalItem = { id: string; status: string; createdAt: string; updatedAt: string } & Record<string, string>;
type Source = "jobs" | "contacts" | "emails";
type Kind = (typeof EVENT_KINDS)[number] | "followup" | "applied" | "sent";
/* booked: agreed time · pending: proposed, not confirmed · todo: a next step from the board, nothing booked */
type State = "booked" | "pending" | "todo";
type Entry = { key: string; date: string; time: string; end: string; title: string; sub: string; kind: Kind; state: State; own?: CalItem; from?: { view: Source; item: CalItem } };
const STATE_LABEL: Record<State, string> = { booked: "Booked", pending: "Not confirmed", todo: "To do" };

const KIND_LABEL: Record<Kind, string> = { ...EVENT_LABEL, followup: "Next step", applied: "Applied", sent: "Message sent" };
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const today = () => iso(new Date());
const at = (s: string) => new Date(s + "T12:00:00");
const addDays = (s: string, n: number) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const long = (s: string) => at(s).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
const short = (s: string) => at(s).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
/* "Interview Mon 30 Nov 10:00 on Teams" → "10:00", so next steps land at the right time. */
const timeIn = (s = "") => { const m = s.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/); return m ? `${m[1].padStart(2, "0")}:${m[2]}` : ""; };
const byTime = (a: Entry, b: Entry) => (a.time || "99").localeCompare(b.time || "99") || a.title.localeCompare(b.title);

export function Calendar(props: {
  jobs: CalItem[]; contacts: CalItem[]; emails: CalItem[]; events: CalItem[];
  onSave: (input: Record<string, string>, id?: string) => Promise<void>; onRemove: (id: string) => Promise<void>; onOpen: (view: Source, item: CalItem) => void;
}) {
  const [month, setMonth] = useState(() => today().slice(0, 7));
  const [day, setDay] = useState(today);
  const [activity, setActivity] = useState(false);
  const [only, setOnly] = useState<"all" | "booked" | "pending">("all");
  const [editing, setEditing] = useState<CalItem | { date: string } | null>(null);

  const entries = useMemo(() => {
    const out: Entry[] = [];
    const booked = new Set<string>();
    for (const e of props.events) {
      out.push({ key: `e${e.id}`, date: e.date, time: e.start, end: e.end, title: e.title, sub: e.notes, kind: (e.kind || "task") as Kind, state: e.state === "pending" ? "pending" : "booked", own: e });
      if (e.jobId) booked.add(`${e.jobId}|${e.date}`);
    }
    const lists: [Source, CalItem[], string][] = [["jobs", props.jobs, "rejected"], ["contacts", props.contacts, "closed"], ["emails", props.emails, "closed"]];
    for (const [view, items, closed] of lists) for (const j of items) {
      const name = view === "jobs" ? j.company : j.name || j.company || j.email;
      /* A next step already on the calendar as an event shows once, as the event. */
      if (j.nextDate && j.status !== closed && !booked.has(`${j.id}|${j.nextDate}`)) out.push({ key: `${view}n${j.id}`, date: j.nextDate, time: timeIn(j.nextStep), end: "", title: name, sub: j.nextStep || (view === "jobs" ? j.role : "Follow up"), kind: view === "jobs" && j.status === "interview" ? "interview" : "followup", state: "todo", from: { view, item: j } });
      const done = view === "jobs" ? j.appliedAt : j.sentAt;
      if (activity && done) out.push({ key: `${view}d${j.id}`, date: done, time: "", end: "", title: name, sub: view === "jobs" ? j.role : j.title || j.about, kind: view === "jobs" ? "applied" : "sent", state: "booked", from: { view, item: j } });
    }
    const map = new Map<string, Entry[]>();
    for (const e of out) if (e.date && (only === "all" || e.state === only)) map.set(e.date, [...(map.get(e.date) ?? []), e]);
    map.forEach((l) => l.sort(byTime));
    return map;
  }, [props.events, props.jobs, props.contacts, props.emails, activity, only]);

  /* Six rows, Monday first, padded with the days around the month. */
  const grid = useMemo(() => {
    const first = at(`${month}-01`), lead = (first.getDay() + 6) % 7;
    const start = addDays(`${month}-01`, -lead);
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
  }, [month]);
  const shift = (n: number) => { const d = at(`${month}-01`); d.setMonth(d.getMonth() + n); setMonth(iso(d).slice(0, 7)); };
  const goToday = () => { setMonth(today().slice(0, 7)); setDay(today()); };
  const pick = (d: string) => { setDay(d); if (d.slice(0, 7) !== month) setMonth(d.slice(0, 7)); };
  const confirm = (e: Entry) => e.own && props.onSave({ ...pick7(e.own), state: "booked" }, e.own.id);
  const open = (e: Entry) => (e.own ? setEditing(e.own) : e.from && props.onOpen(e.from.view, e.from.item));

  const upcoming = useMemo(() => {
    const t = today(), out: [string, Entry[]][] = [];
    for (let i = 0; i < 14; i++) { const d = addDays(t, i), l = (entries.get(d) ?? []).filter((e) => e.kind !== "applied" && e.kind !== "sent"); if (l.length) out.push([d, l]); }
    return out;
  }, [entries]);
  const overdue = useMemo(() => {
    const t = today(), out: Entry[] = [];
    entries.forEach((l, d) => { if (d < t) out.push(...l.filter((e) => e.kind === "followup")); });
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }, [entries]);
  const pendingCount = props.events.filter((e) => e.state === "pending" && e.date >= today()).length;
  const monthName = at(`${month}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  const selected = entries.get(day) ?? [];

  return (
    <section className="c-wrap">
      <div className="c-main">
        <header className="c-head">
          <h2>{monthName}</h2>
          <div className="c-nav">
            <button onClick={() => shift(-1)} aria-label="Previous month">‹</button>
            <button className="c-today" onClick={goToday}>Today</button>
            <button onClick={() => shift(1)} aria-label="Next month">›</button>
          </div>
          <div className="c-only" role="group" aria-label="Show">
            {([["all", "All"], ["booked", "Booked"], ["pending", "Not confirmed"]] as const).map(([v, l]) => <button key={v} data-active={only === v} onClick={() => setOnly(v)}>{l}{v === "pending" && pendingCount > 0 && <b>{pendingCount}</b>}</button>)}
          </div>
          <label className="c-toggle"><input type="checkbox" checked={activity} onChange={(e) => setActivity(e.target.checked)} /><span>Show applications and messages sent</span></label>
          <button className="w-btn w-btn-dark c-add" onClick={() => setEditing({ date: day })}>+ Add event</button>
        </header>

        <div className="c-grid" role="grid" aria-label={monthName}>
          {DAYS.map((d) => <div key={d} className="c-dow" role="columnheader">{d}</div>)}
          {grid.map((d) => {
            const list = entries.get(d) ?? [];
            return (
              <div key={d} role="gridcell" className="c-day" data-out={d.slice(0, 7) !== month} data-today={d === today()} data-selected={d === day} data-past={d < today()}
                onClick={() => pick(d)} onDoubleClick={() => setEditing({ date: d })}>
                <span className="c-num">{Number(d.slice(8))}</span>
                <div className="c-chips">
                  {list.slice(0, 3).map((e) => (
                    <button key={e.key} className="c-chip" data-kind={e.kind} data-state={e.state} title={`${STATE_LABEL[e.state]} · ${KIND_LABEL[e.kind]} · ${e.title}${e.sub ? ` · ${e.sub}` : ""}`} onClick={(ev) => { ev.stopPropagation(); open(e); }}>
                      {e.state === "pending" && <span className="c-q" aria-label="Not confirmed">?</span>}{e.time && <b>{e.time}</b>}{e.title}
                    </button>
                  ))}
                  {list.length > 3 && <span className="c-more">+{list.length - 3} more</span>}
                </div>
                {list.length > 0 && <span className="c-dots" aria-label={`${list.length} item${list.length === 1 ? "" : "s"}`}>{list.slice(0, 4).map((e) => <i key={e.key} data-kind={e.kind} data-state={e.state} />)}</span>}
              </div>
            );
          })}
        </div>
        <ul className="c-legend">
          <li className="c-legend-state"><i data-state="booked" />Booked</li>
          <li className="c-legend-state"><i data-state="pending" />Not confirmed</li>
          {(["interview", "call", "deadline", "task", "personal", "followup", "applied", "sent"] as Kind[]).filter((k) => activity || (k !== "applied" && k !== "sent")).map((k) => <li key={k}><i data-kind={k} />{KIND_LABEL[k]}</li>)}
        </ul>
      </div>

      <aside className="c-side">
        <div className="c-panel">
          <header><div><span className="c-eyebrow">{day === today() ? "Today" : short(day)}</span><h3>{long(day)}</h3></div><button className="w-mini" onClick={() => setEditing({ date: day })}>+ Add</button></header>
          {selected.length === 0 ? <p className="c-none">Nothing planned.</p> : <Agenda list={selected} onOpen={open} onConfirm={confirm} />}
        </div>
        {overdue.length > 0 && (
          <div className="c-panel c-late">
            <header><div><span className="c-eyebrow">Overdue</span><h3>{overdue.length} next step{overdue.length === 1 ? "" : "s"} passed</h3></div></header>
            <Agenda list={overdue} onOpen={open} showDate onConfirm={confirm} />
          </div>
        )}
        <div className="c-panel">
          <header><div><span className="c-eyebrow">Next 14 days</span><h3>Coming up</h3></div></header>
          {upcoming.length === 0 ? <p className="c-none">Nothing in the next two weeks.</p> : upcoming.map(([d, l]) => (
            <div key={d} className="c-group"><button className="c-date" onClick={() => pick(d)}>{d === today() ? "Today" : d === addDays(today(), 1) ? "Tomorrow" : short(d)}</button><Agenda list={l} onOpen={open} onConfirm={confirm} /></div>
          ))}
        </div>
      </aside>

      {editing && <EventEditor item={"id" in editing ? editing : null} date={editing.date} onClose={() => setEditing(null)}
        onSave={async (input, id) => { await props.onSave(input, id); setEditing(null); pick(input.date); }}
        onRemove={async (id) => { await props.onRemove(id); setEditing(null); }} />}
    </section>
  );
}

const pick7 = (e: CalItem) => ({ title: e.title, date: e.date, start: e.start ?? "", end: e.end ?? "", kind: e.kind ?? "task", link: e.link ?? "", jobId: e.jobId ?? "", notes: e.notes ?? "" });

function Agenda({ list, onOpen, onConfirm, showDate }: { list: Entry[]; onOpen: (e: Entry) => void; onConfirm: (e: Entry) => void; showDate?: boolean }) {
  return (
    <ul className="c-agenda">
      {list.map((e) => (
        <li key={e.key}>
          <button onClick={() => onOpen(e)} data-kind={e.kind} data-state={e.state}>
            <span className="c-time">{showDate ? short(e.date).replace(/^\w+ /, "") : e.time ? <>{e.time}{e.end && <small>{e.end}</small>}</> : "All day"}</span>
            <span className="c-what"><b>{e.title}</b>{e.sub && <span>{e.sub}</span>}<span className="c-tags"><em data-kind={e.kind}>{KIND_LABEL[e.kind]}</em><em className="c-state" data-state={e.state}>{STATE_LABEL[e.state]}</em></span></span>
          </button>
          {e.state === "pending" && e.own && <button className="c-confirm" onClick={() => onConfirm(e)}>Mark booked</button>}
        </li>
      ))}
    </ul>
  );
}

function EventEditor({ item, date, onClose, onSave, onRemove }: { item: CalItem | null; date: string; onClose: () => void; onSave: (input: Record<string, string>, id?: string) => Promise<void>; onRemove: (id: string) => Promise<void> }) {
  const [form, setForm] = useState<Record<string, string>>(() => ({ title: item?.title ?? "", kind: item?.kind ?? "interview", state: item?.state ?? "booked", date: item?.date ?? date, start: item?.start ?? "", end: item?.end ?? "", link: item?.link ?? "", notes: item?.notes ?? "" }));
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [confirm, setConfirm] = useState(false);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const run = async (fn: () => Promise<void>) => { setBusy(true); setError(""); try { await fn(); } catch (e) { setError((e as Error).message); setBusy(false); } };
  return (
    <div className="w-sheet" role="dialog" aria-modal="true" aria-label={item ? "Edit event" : "Add event"}>
      <button className="w-scrim" aria-label="Close" onClick={onClose} />
      <form className="w-form" onSubmit={(e) => { e.preventDefault(); run(() => onSave({ ...form }, item?.id)); }}>
        <header><h2>{item ? "Edit event" : "Add an event"}</h2><button type="button" className="w-x" onClick={onClose} aria-label="Close">×</button></header>
        <div className="w-fields">
          <label className="w-wide">What<input value={form.title} onChange={set("title")} required autoFocus={!item} placeholder="Interview with dibz" /></label>
          <label>Status<select value={form.state} onChange={set("state")}>{EVENT_STATES.map((k) => <option key={k} value={k}>{EVENT_STATE_LABEL[k]}</option>)}</select></label>
          <label>Type<select value={form.kind} onChange={set("kind")}>{EVENT_KINDS.map((k) => <option key={k} value={k}>{EVENT_LABEL[k]}</option>)}</select></label>
          <label className="w-wide">Date<input type="date" value={form.date} onChange={set("date")} required /></label>
          <label>Starts<input type="time" value={form.start} onChange={set("start")} /></label>
          <label>Ends<input type="time" value={form.end} onChange={set("end")} /></label>
          <label className="w-wide">Meeting link or address<input value={form.link} onChange={set("link")} placeholder="https://teams.microsoft.com/…" /></label>
          <label className="w-wide">Notes<textarea value={form.notes} onChange={set("notes")} rows={4} placeholder="Who you meet, what to prepare…" /></label>
          {item?.link && <a className="c-open" href={/^https?:/.test(item.link) ? item.link : `https://maps.google.com/?q=${encodeURIComponent(item.link)}`} target="_blank" rel="noreferrer">Open {/^https?:/.test(item.link) ? "link" : "map"} ↗</a>}
        </div>
        {error && <p className="w-error" role="alert">{error}</p>}
        <footer>
          {item && (confirm ? <button type="button" className="w-btn w-btn-danger" disabled={busy} onClick={() => run(() => onRemove(item.id))}>Yes, delete it</button>
            : <button type="button" className="w-btn w-btn-ghost" onClick={() => setConfirm(true)}>Delete</button>)}
          <span />
          <button type="button" className="w-btn w-btn-ghost" onClick={onClose}>Cancel</button>
          <button className="w-btn w-btn-dark" disabled={busy}>{busy ? "Saving…" : item ? "Save" : "Add event"}</button>
        </footer>
      </form>
    </div>
  );
}
