"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CONTACT_LABEL, CONTACT_STATUSES, STATUSES, STATUS_LABEL, TIERS, TIER_LABEL, parseSteps, tierOf, type Counts } from "@/lib/work/types";

type Row = { id: string; status: string } & Record<string, string>;
type Snap = { date: string; counts: string };
export type Series = { label: string; color: string; values: number[] };

/* Categorical slots in fixed order for the trend charts. */
export const PALETTE = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#7a5cd6"];
const RANGES = [["14", "14 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All"]] as const;
const label = (s: string) => at(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

/* Stats: trend charts first (activity per day, board and outreach by status), then a short report. Donuts for shares,
   plain numbers for the funnel. Ink for the main series, lime for the one thing to notice, grey for the rest. */
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const today = () => iso(new Date());
const at = (s: string) => new Date(s + "T12:00:00");
const addDays = (s: string, n: number) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = (s: string) => { const d = at(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const short = (s: string) => at(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const localDay = (stamp: string) => (stamp ? iso(new Date(stamp)) : "");
const APPLIED = ["applied", "interview", "offer", "rejected"];
const isInterview = (j: Row) => j.status === "interview" || j.status === "offer";

export function Stats({ jobs, contacts, emails, events, stats = [] }: { jobs: Row[]; contacts: Row[]; emails: Row[]; events: Row[]; stats?: Snap[] }) {
  const weeks = 8;
  const t = today();

  const r = useMemo(() => {
    const applied = jobs.filter((j) => APPLIED.includes(j.status) || j.appliedAt);
    const interview = jobs.filter(isInterview);
    const offers = jobs.filter((j) => j.status === "offer");
    const rejected = jobs.filter((j) => j.status === "rejected");
    const waiting = jobs.filter((j) => j.status === "applied");
    const answered = interview.length + rejected.length;
    const out = [...contacts, ...emails];
    const reached = out.filter((c) => c.sentAt || ["sent", "replied", "call"].includes(c.status));
    const replied = out.filter((c) => c.status === "replied" || c.status === "call");

    /* Calendar weeks (Monday to Sunday). */
    const mon = monday(t), prevMon = addDays(mon, -7);
    const thisWeek = applied.filter((j) => j.appliedAt >= mon).length;
    const lastWeek = applied.filter((j) => j.appliedAt >= prevMon && j.appliedAt < mon).length;

    const start = monday(addDays(t, -7 * (weeks - 1)));
    const wk = Array.from({ length: weeks }, (_, i) => addDays(start, i * 7));
    const inW = (d: string, from: string) => !!d && d >= from && d <= addDays(from, 6);
    const appliedW = wk.map((f) => applied.filter((j) => inW(j.appliedAt, f)).length);
    const interviewW = wk.map((f) => applied.filter((j) => isInterview(j) && inW(j.appliedAt, f)).length);
    const outreachW = wk.map((f) => out.filter((c) => inW(c.sentAt, f)).length);
    const before = (list: Row[], key: string) => list.filter((x) => x[key] && x[key] < start).length;
    const cum = (vals: number[], base: number) => vals.reduce<number[]>((a, v) => [...a, (a.at(-1) ?? base) + v], []);

    const group = (key: (j: Row) => string) => {
      const m = new Map<string, { applied: number; interview: number }>();
      for (const j of applied) { const k = key(j) || "Other"; const v = m.get(k) ?? { applied: 0, interview: 0 }; v.applied++; if (isInterview(j)) v.interview++; m.set(k, v); }
      return [...m.entries()].map(([k, v]) => ({ k, ...v })).sort((a, b) => b.applied - a.applied);
    };
    const bySource = group((j) => (j.source || "").replace(/\s*\(.*\)|·.*$/g, "").trim() || "Other").slice(0, 6);
    const byTier = TIERS.map((tier) => { const a = applied.filter((j) => tierOf(j) === tier); return { k: TIER_LABEL[tier], applied: a.length, interview: a.filter(isInterview).length }; });

    const steps = interview.map((j) => parseSteps(j.steps));
    const stepReach = [1, 2, 3, 4, 5].map((n) => steps.filter((s) => s.filter((x) => x.state === "done").length >= n).length);
    const ratings = steps.flatMap((s) => s.filter((x) => x.rating > 0).map((x) => x.rating));
    const missed = steps.flatMap((s) => s.filter((x) => x.state === "missed")).length;

    return {
      applied, interview, offers, rejected, waiting, answered, reached, replied, thisWeek, lastWeek, wk,
      weekly: { applied: appliedW, interview: interviewW, outreach: outreachW },
      total: { applied: cum(appliedW, before(applied, "appliedAt")), interview: cum(interviewW, applied.filter((j) => isInterview(j) && j.appliedAt && j.appliedAt < start).length), outreach: cum(outreachW, before(out, "sentAt")) },
      bySource, byTier, stepReach, ratings, missed,
      outreach: CONTACT_STATUSES.map((s) => ({ k: CONTACT_LABEL[s], n: out.filter((c) => c.status === s).length, hi: s === "replied" || s === "call" })),
      next7: events.filter((e) => e.date >= t && e.date <= addDays(t, 7)).length,
      due: [...jobs.filter((j) => j.status !== "rejected"), ...out.filter((c) => c.status !== "closed")].filter((j) => j.nextDate && j.nextDate < t).length,
      added7: jobs.filter((j) => localDay(j.createdAt) > addDays(t, -7)).length,
      toApply: jobs.filter((j) => j.status === "saved").length, ready: jobs.filter((j) => j.status === "ready").length, human: jobs.filter((j) => j.status === "human").length,
    };
  }, [jobs, contacts, emails, events, weeks, t]);

  /* Trend charts: activity per day from the dates on every item, status lines from the daily snapshots. */
  const [range, setRange] = useState<string>("30");
  const [total, setTotal] = useState(false);
  const out = useMemo(() => [...contacts, ...emails], [contacts, emails]);
  const first = useMemo(() => {
    const all = [...jobs.map((j) => j.appliedAt || localDay(j.createdAt)), ...out.map((c) => c.sentAt || localDay(c.createdAt))].filter(Boolean).sort();
    return all[0] || t;
  }, [jobs, out, t]);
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
    { label: "Messages sent", color: PALETTE[2], values: perDay(out.map((c) => c.sentAt)) },
    { label: "Replies", color: PALETTE[3], values: perDay(out.filter((c) => c.status === "replied" || c.status === "call").map((c) => localDay(c.updatedAt))) },
    { label: "Interviews and calls", color: PALETTE[4], values: perDay(events.filter((e) => e.kind === "interview" || e.kind === "call").map((e) => e.date)) },
    { label: "Rejections", color: PALETTE[5], values: perDay(jobs.filter((j) => j.status === "rejected").map((j) => localDay(j.updatedAt))) },
  ];
  const snaps = useMemo(() => {
    const m = new Map<string, Counts>();
    for (const x of stats) { try { m.set(x.date, JSON.parse(x.counts)); } catch {} }
    return m;
  }, [stats]);
  const snapDays = useMemo(() => { const known = [...snaps.keys()].sort(); return days.filter((d) => d >= (known[0] ?? t)); }, [snaps, days, t]);
  const fromSnaps = (pickCount: (c: Counts) => number) => { let last = 0; return snapDays.map((d) => { const c = snaps.get(d); if (c) last = pickCount(c); return last; }); };
  const pipeline: Series[] = STATUSES.map((st, i) => ({ label: STATUS_LABEL[st], color: PALETTE[i], values: fromSnaps((c) => c.jobs?.[st] ?? 0) }));
  const people: Series[] = CONTACT_STATUSES.map((st, i) => ({ label: CONTACT_LABEL[st], color: PALETTE[i], values: fromSnaps((c) => (c.contacts?.[st] ?? 0) + (c.emails?.[st] ?? 0)) }));

  const funnel = [
    { k: "Found", n: jobs.length, note: `${r.added7} added this week` },
    { k: "Applied", n: r.applied.length, note: `${pct(r.applied.length, jobs.length)}% of found` },
    { k: "Heard back", n: r.answered, note: `${pct(r.answered, r.applied.length)}% of applied` },
    { k: "Interview", n: r.interview.length, note: `${pct(r.interview.length, r.applied.length)}% of applied`, hi: true },
    { k: "Offer", n: r.offers.length, note: r.offers.length ? `${pct(r.offers.length, r.interview.length)}% of interviews` : "none yet" },
  ];
  const avg = r.ratings.length ? (r.ratings.reduce((a, b) => a + b, 0) / r.ratings.length).toFixed(1) : "–";
  const delta = r.thisWeek - r.lastWeek;

  return (
    <section className="r-wrap">
      <div className="r-kpis">
        <Kpi k="Applications" v={r.applied.length} sub={<><b>{r.thisWeek}</b> this week · {delta >= 0 ? "+" : ""}{delta} vs last</>} />
        <Kpi k="Response rate" v={`${pct(r.answered, r.applied.length)}%`} sub={`${r.answered} of ${r.applied.length} heard back`} />
        <Kpi k="Interview rate" v={`${pct(r.interview.length, r.applied.length)}%`} sub={`${r.interview.length} in interviews`} accent />
        <Kpi k="Outreach replies" v={`${pct(r.replied.length, r.reached.length)}%`} sub={`${r.replied.length} of ${r.reached.length} people`} />
      </div>

      <div className="s-filters" role="group" aria-label="Time range">
        {RANGES.map(([v, l]) => <button key={v} data-active={range === v} onClick={() => setRange(v)}>{l}</button>)}
      </div>
      <Chart title="Activity" sub={total ? "Running total since the start" : "Per day · tap a name to hide it"} days={days} series={activity}
        extra={<div className="s-seg" role="group" aria-label="Show"><button data-active={!total} onClick={() => setTotal(false)}>Per day</button><button data-active={total} onClick={() => setTotal(true)}>Total</button></div>} />
      <div className="s-two">
        <Chart title="Roles by status" sub="How each column on the board changes" days={snapDays} series={pipeline} />
        <Chart title="People and emails by status" sub="Outreach from to contact to call booked" days={snapDays} series={people} />
      </div>
      {snapDays.length < 3 && <p className="s-note">The status trendlines gain one point for every day you open /work. Activity above already goes back to the start.</p>}

      <Card title="Funnel" q="How far do applications get?" wide>
        <ol className="r-flow">
          {funnel.map((f) => <li key={f.k} data-hi={f.hi}><span>{f.k}</span><b>{f.n}</b><small>{f.note}</small></li>)}
        </ol>
      </Card>

      <div className="r-grid">
        <Card title="Where applications stand" q="What happened to what I sent?">
          <Donut total={r.applied.length} label="applied" parts={[
            { k: "Waiting", n: r.waiting.length, tone: "ink" },
            { k: "Interview", n: r.interview.length - r.offers.length, tone: "lime" },
            { k: "Offer", n: r.offers.length, tone: "lime" },
            { k: "Closed", n: r.rejected.length, tone: "grey" },
          ]} />
          <ul className="r-list">
            <li><span>Still to apply</span><b>{r.toApply}</b></li>
            <li><span>Ready to send</span><b>{r.ready}</b></li>
            <li><span>Needs your own step</span><b>{r.human}</b></li>
            <li><span>Follow-ups overdue</span><b data-warn={r.due > 0}>{r.due}</b></li>
            <li><span>Booked in the next 7 days</span><b>{r.next7}</b></li>
          </ul>
        </Card>

        <Card title="Outreach" q="Are people answering?">
          <Donut total={contacts.length + emails.length} label="people" parts={r.outreach.map((o) => ({ k: o.k, n: o.n, tone: o.hi ? "lime" : o.k === "Sent" ? "ink" : "grey" }))} />
          <p className="r-note">{contacts.length} people and {emails.length} cold emails.</p>
        </Card>

        <Card title="Interviews" q="How far do they get, and how do I think they went?">
          <ol className="r-flow r-flow-sm">
            {r.stepReach.map((n, i) => <li key={i} data-hi={i === 0}><span>Step {i + 1}</span><b>{n}</b><small>{pct(n, Math.max(1, r.interview.length))}% of roles</small></li>)}
          </ol>
          <ul className="r-list">
            <li><span>Your average rating</span><b>{avg}{r.ratings.length ? " / 5" : ""}</b></li>
            <li><span>Steps you rated</span><b>{r.ratings.length}</b></li>
            <li><span>Missed steps</span><b data-warn={r.missed > 0}>{r.missed}</b></li>
          </ul>
        </Card>

        <Card title="What works" q="Which sources and role types lead to interviews?" wide>
          <div className="r-tables"><Table rows={r.bySource} head="Source" /><Table rows={r.byTier} head="Role type" /></div>
        </Card>
      </div>
    </section>
  );
}

export function Kpi({ k, v, sub, accent }: { k: string; v: number | string; sub: React.ReactNode; accent?: boolean }) {
  return <div className="r-kpi" data-accent={accent}><span>{k}</span><b>{v}</b><small>{sub}</small></div>;
}
export function Card({ title, q, extra, wide, children }: { title: string; q: string; extra?: React.ReactNode; wide?: boolean; children: React.ReactNode }) {
  return <article className="r-card" data-wide={wide}><header><div><h3>{title}</h3><p>{q}</p></div>{extra}</header>{children}</article>;
}

type Tone = "ink" | "lime" | "grey";
export function Donut({ parts, total, label }: { parts: { k: string; n: number; tone: Tone }[]; total: number; label: string }) {
  const sum = parts.reduce((a, p) => a + p.n, 0); const C = 2 * Math.PI * 42; let off = 0;
  const gap = parts.filter((p) => p.n).length > 1 ? 2 : 0;
  return (
    <div className="r-donut">
      <svg viewBox="0 0 100 100" role="img" aria-label={parts.map((p) => `${p.k}: ${p.n}`).join(", ")}>
        <circle cx="50" cy="50" r="42" className="r-ring" />
        {sum > 0 && parts.filter((p) => p.n).map((p) => { const len = (p.n / sum) * C; const el = <circle key={p.k} cx="50" cy="50" r="42" data-tone={p.tone} className="r-seg-c" strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-off} transform="rotate(-90 50 50)"><title>{`${p.k}: ${p.n}`}</title></circle>; off += len; return el; })}
        <text x="50" y="50" className="r-dn">{total}</text><text x="50" y="63" className="r-dl">{label}</text>
      </svg>
      <ul>{parts.map((p) => <li key={p.k}><i data-tone={p.tone} />{p.k}<b>{p.n}</b><small>{pct(p.n, sum)}%</small></li>)}</ul>
    </div>
  );
}

function Table({ rows, head }: { rows: { k: string; applied: number; interview: number }[]; head: string }) {
  return (
    <table className="r-table">
      <thead><tr><th>{head}</th><th>Applied</th><th>Interviews</th><th>Rate</th></tr></thead>
      <tbody>{rows.filter((x) => x.applied).map((x) => <tr key={x.k}><td>{x.k}</td><td>{x.applied}</td><td>{x.interview}</td><td data-hi={pct(x.interview, x.applied) >= 30}>{pct(x.interview, x.applied)}%</td></tr>)}</tbody>
    </table>
  );
}

export function Chart({ title, sub, days, series, extra }: { title: string; sub: string; days: string[]; series: Series[]; extra?: React.ReactNode }) {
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
            {days.map((d, i) => (i % every === 0 || i === last) && (i === last || x(last) - x(i) >= 58) ? <text key={d} x={x(i)} y={H - 6} className="s-axis" textAnchor={i === 0 && n > 1 ? "start" : i === last && n > 1 ? "end" : "middle"}>{label(d)}</text> : null)}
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
