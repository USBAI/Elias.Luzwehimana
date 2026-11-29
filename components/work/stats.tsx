"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CONTACT_LABEL, CONTACT_STATUSES, STATUSES, STATUS_LABEL, type Counts } from "@/lib/work/types";

type Row = { id: string; status: string } & Record<string, string>;
type Series = { label: string; color: string; values: number[] };

/* Categorical slots in fixed order (validated light-mode palette). Every chart takes colours from the start of this list. */
const PALETTE = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
const RANGES = [["14", "14 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All"]] as const;
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const today = () => iso(new Date());
const at = (s: string) => new Date(s + "T12:00:00");
const addDays = (s: string, n: number) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const localDay = (stamp: string) => (stamp ? iso(new Date(stamp)) : "");
const label = (s: string) => at(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "–");

export function Stats({ jobs, contacts, emails, stats }: { jobs: Row[]; contacts: Row[]; emails: Row[]; stats: { date: string; counts: string }[] }) {
  const [range, setRange] = useState<string>("30");
  const [total, setTotal] = useState(false);
  const t = today();

  /* Activity from the dates already on every item: this history goes back to day one. */
  const first = useMemo(() => {
    const all = [...jobs.map((j) => j.appliedAt || localDay(j.createdAt)), ...contacts.map((c) => c.sentAt || localDay(c.createdAt)), ...emails.map((e) => e.sentAt || localDay(e.createdAt))].filter(Boolean).sort();
    return all[0] || t;
  }, [jobs, contacts, emails, t]);
  const days = useMemo(() => {
    const n = range === "all" ? Math.max(1, Math.round((at(t).getTime() - at(first).getTime()) / 864e5) + 1) : Number(range);
    return Array.from({ length: n }, (_, i) => addDays(t, i - n + 1));
  }, [range, first, t]);
  const perDay = (dates: string[]) => {
    const m = new Map<string, number>(); for (const d of dates) if (d) m.set(d, (m.get(d) ?? 0) + 1);
    let run = dates.filter((d) => d && d < days[0]).length;
    return days.map((d) => (total ? (run += m.get(d) ?? 0) : m.get(d) ?? 0));
  };
  const activity: Series[] = [
    { label: "Applications sent", color: PALETTE[0], values: perDay(jobs.map((j) => j.appliedAt)) },
    { label: "Roles added", color: PALETTE[1], values: perDay(jobs.map((j) => localDay(j.createdAt))) },
    { label: "Messages sent", color: PALETTE[2], values: perDay([...contacts, ...emails].map((c) => c.sentAt)) },
  ];

  /* Pipeline from the daily snapshots: how each status column grows or shrinks. */
  const snaps = useMemo(() => {
    const m = new Map<string, Counts>();
    for (const s of stats) { try { m.set(s.date, JSON.parse(s.counts)); } catch {} }
    return m;
  }, [stats]);
  const snapDays = useMemo(() => {
    const known = [...snaps.keys()].sort();
    return days.filter((d) => d >= (known[0] ?? t));
  }, [snaps, days, t]);
  /* A day without a visit carries the last known count forward. */
  const fromSnaps = (pickCount: (c: Counts) => number) => { let last = 0; return snapDays.map((d) => { const c = snaps.get(d); if (c) last = pickCount(c); return last; }); };
  const pipeline: Series[] = STATUSES.map((s, i) => ({ label: STATUS_LABEL[s], color: PALETTE[i], values: fromSnaps((c) => c.jobs?.[s] ?? 0) }));
  const people: Series[] = CONTACT_STATUSES.map((s, i) => ({ label: CONTACT_LABEL[s], color: PALETTE[i], values: fromSnaps((c) => (c.contacts?.[s] ?? 0) + (c.emails?.[s] ?? 0)) }));

  /* Headline numbers. */
  const applied = jobs.filter((j) => j.appliedAt);
  const week = (from: number, to: number, dates: string[]) => dates.filter((d) => d && d > addDays(t, -from) && d <= addDays(t, -to)).length;
  const thisWeek = week(7, 0, applied.map((j) => j.appliedAt)), lastWeek = week(14, 7, applied.map((j) => j.appliedAt));
  const interviews = jobs.filter((j) => j.status === "interview" || j.status === "offer").length;
  const reached = [...contacts, ...emails].filter((c) => c.sentAt || ["sent", "replied", "call"].includes(c.status));
  const replied = reached.filter((c) => c.status === "replied" || c.status === "call").length;
  const due = [...jobs.filter((j) => j.status !== "rejected"), ...[...contacts, ...emails].filter((c) => c.status !== "closed")].filter((j) => j.nextDate && j.nextDate <= t).length;
  const delta = thisWeek - lastWeek;

  return (
    <section className="s-wrap">
      <div className="s-tiles">
        <Tile k="Applications" v={applied.length} note={<><b data-up={delta > 0} data-down={delta < 0}>{delta > 0 ? "▲" : delta < 0 ? "▼" : "•"} {thisWeek} this week</b> vs {lastWeek} the week before</>} />
        <Tile k="Interviews" v={interviews} note={<>{pct(interviews, applied.length)} of applications</>} />
        <Tile k="People reached" v={reached.length} note={<>{replied} replied · {pct(replied, reached.length)} reply rate</>} />
        <Tile k="Follow-ups due" v={due} note={due ? "Open the calendar to clear them" : "All caught up"} warn={due > 0} />
      </div>

      <div className="s-filters" role="group" aria-label="Time range">
        {RANGES.map(([v, l]) => <button key={v} data-active={range === v} onClick={() => setRange(v)}>{l}</button>)}
      </div>

      <Chart title="Activity" sub={total ? "Running total since the start" : "Per day"} days={days} series={activity}
        extra={<div className="s-seg" role="group" aria-label="Show"><button data-active={!total} onClick={() => setTotal(false)}>Per day</button><button data-active={total} onClick={() => setTotal(true)}>Total</button></div>} />
      <div className="s-two">
        <Chart title="Roles by status" sub="How each column on the board changes" days={snapDays} series={pipeline} />
        <Chart title="People and emails by status" sub="Outreach from to contact to call booked" days={snapDays} series={people} />
      </div>
      {snapDays.length < 3 && <p className="s-note">The status trendlines start {label(snapDays[0] ?? t)} and gain one point for every day you open /work. Activity above already goes back to the start.</p>}
    </section>
  );
}

function Tile({ k, v, note, warn }: { k: string; v: number; note: React.ReactNode; warn?: boolean }) {
  return <div className="s-tile" data-warn={warn}><span>{k}</span><b>{v}</b><small>{note}</small></div>;
}

function Chart({ title, sub, days, series, extra }: { title: string; sub: string; days: string[]; series: Series[]; extra?: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(640);
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(260, Math.round(e.contentRect.width)))); ro.observe(el);
    return () => ro.disconnect();
  }, [table]);

  const shown = series.filter((s) => !hidden.has(s.label));
  const H = w < 520 ? 200 : 240, L = 34, R = 12, T = 12, B = 26;
  const max = Math.max(1, ...shown.flatMap((s) => s.values));
  const step = niceStep(max), top = Math.ceil(max / step) * step;
  const n = days.length, x = (i: number) => L + (n <= 1 ? (w - L - R) / 2 : (i / (n - 1)) * (w - L - R)), y = (v: number) => T + (1 - v / top) * (H - T - B);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
  const every = Math.max(1, Math.ceil(n / (w < 520 ? 4 : 7)));
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * w;
    setHover(n <= 1 ? 0 : Math.min(n - 1, Math.max(0, Math.round(((px - L) / (w - L - R)) * (n - 1)))));
  };
  const toggle = (l: string) => setHidden((h) => { const next = new Set(h); if (next.has(l)) next.delete(l); else if (series.length - next.size > 1) next.add(l); return next; });
  const last = n - 1;

  return (
    <article className="s-card">
      <header>
        <div><h3>{title}</h3><p>{sub}</p></div>
        <div className="s-actions">{extra}<button className="s-link" onClick={() => setTable((v) => !v)}>{table ? "Chart" : "Table"}</button></div>
      </header>
      <ul className="s-legend">
        {series.map((s) => (
          <li key={s.label}><button data-off={hidden.has(s.label)} onClick={() => toggle(s.label)} aria-pressed={!hidden.has(s.label)}>
            <i style={{ background: s.color }} />{s.label}<b>{n ? s.values[hover ?? last] : 0}</b>
          </button></li>
        ))}
      </ul>
      {n === 0 ? <p className="s-empty">No data in this range yet.</p> : table ? (
        <div className="s-table"><table>
          <thead><tr><th>Date</th>{series.map((s) => <th key={s.label}>{s.label}</th>)}</tr></thead>
          <tbody>{days.map((d, i) => ({ d, i })).reverse().map(({ d, i }) => <tr key={d}><td>{label(d)}</td>{series.map((s) => <td key={s.label}>{s.values[i]}</td>)}</tr>)}</tbody>
        </table></div>
      ) : (
        <div className="s-plot" ref={box}>
          <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} role="img" aria-label={`${title}: ${series.map((s) => `${s.label} ${s.values[last]}`).join(", ")}`}
            onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
            {ticks.map((v) => <g key={v}><line x1={L} x2={w - R} y1={y(v)} y2={y(v)} className="s-grid" /><text x={L - 8} y={y(v) + 4} className="s-axis" textAnchor="end">{v}</text></g>)}
            {days.map((d, i) => (i % every === 0 || i === last) && (i === last || last - i >= every / 2) ? <text key={d} x={x(i)} y={H - 6} className="s-axis" textAnchor={i === 0 && n > 1 ? "start" : i === last && n > 1 ? "end" : "middle"}>{label(d)}</text> : null)}
            {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="s-cross" />}
            {shown.map((s) => (
              <g key={s.label}>
                {n > 1 && <polyline points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
                {(n <= 1 || hover !== null) && <circle cx={x(hover ?? last)} cy={y(s.values[hover ?? last])} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />}
              </g>
            ))}
          </svg>
          {hover !== null && (
            <div className="s-tip" style={{ left: Math.min(Math.max(x(hover), 90), w - 90) }}>
              <b>{label(days[hover])}</b>
              {shown.map((s) => <span key={s.label}><i style={{ background: s.color }} />{s.label}<em>{s.values[hover]}</em></span>)}
            </div>
          )}
        </div>
      )}
    </article>
  );
}

function niceStep(max: number) {
  const raw = max / 4, mag = Math.pow(10, Math.floor(Math.log10(raw || 1))), r = raw / mag;
  return Math.max(1, (r <= 1 ? 1 : r <= 2 ? 2 : r <= 5 ? 5 : 10) * mag);
}
