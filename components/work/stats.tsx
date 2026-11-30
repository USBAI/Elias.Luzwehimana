"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { CONTACT_LABEL, CONTACT_STATUSES, TIERS, TIER_LABEL, parseSteps, tierOf } from "@/lib/work/types";

type Row = { id: string; status: string } & Record<string, string>;
type Snap = { date: string; counts: string };

/* Stats: a short report on everything in the tracker. Line charts for trends, donuts for shares,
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
  const [weeks, setWeeks] = useState(8);
  const [view, setView] = useState<"week" | "total">("week");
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
      toApply: jobs.filter((j) => j.status === "saved").length, human: jobs.filter((j) => j.status === "human").length,
    };
  }, [jobs, contacts, emails, events, weeks, t]);

  /* Board over time from the daily snapshots. */
  const board = useMemo(() => {
    const rows = stats.map((s) => { try { return { date: s.date, c: JSON.parse(s.counts) as Record<string, Record<string, number>> }; } catch { return null; } })
      .filter((x): x is { date: string; c: Record<string, Record<string, number>> } => !!x).sort((a, b) => a.date.localeCompare(b.date)).slice(-60);
    const j = (x: (typeof rows)[number], ks: string[]) => ks.reduce((a, k) => a + (x.c.jobs?.[k] ?? 0), 0);
    return { labels: rows.map((x) => short(x.date)), toApply: rows.map((x) => j(x, ["saved", "human"])), applied: rows.map((x) => j(x, ["applied", "interview", "offer", "rejected"])), interview: rows.map((x) => j(x, ["interview", "offer"])) };
  }, [stats]);

  const funnel = [
    { k: "Found", n: jobs.length, note: `${r.added7} added this week` },
    { k: "Applied", n: r.applied.length, note: `${pct(r.applied.length, jobs.length)}% of found` },
    { k: "Heard back", n: r.answered, note: `${pct(r.answered, r.applied.length)}% of applied` },
    { k: "Interview", n: r.interview.length, note: `${pct(r.interview.length, r.applied.length)}% of applied`, hi: true },
    { k: "Offer", n: r.offers.length, note: r.offers.length ? `${pct(r.offers.length, r.interview.length)}% of interviews` : "none yet" },
  ];
  const avg = r.ratings.length ? (r.ratings.reduce((a, b) => a + b, 0) / r.ratings.length).toFixed(1) : "–";
  const delta = r.thisWeek - r.lastWeek;
  const pace = view === "week" ? r.weekly : r.total;

  return (
    <section className="r-wrap">
      <div className="r-kpis">
        <Kpi k="Applications" v={r.applied.length} sub={<><b>{r.thisWeek}</b> this week · {delta >= 0 ? "+" : ""}{delta} vs last</>} />
        <Kpi k="Response rate" v={`${pct(r.answered, r.applied.length)}%`} sub={`${r.answered} of ${r.applied.length} heard back`} />
        <Kpi k="Interview rate" v={`${pct(r.interview.length, r.applied.length)}%`} sub={`${r.interview.length} in interviews`} accent />
        <Kpi k="Outreach replies" v={`${pct(r.replied.length, r.reached.length)}%`} sub={`${r.replied.length} of ${r.reached.length} people`} />
      </div>

      <Card title="Pace" q="Applications, interviews and outreach over time" wide extra={
        <div className="r-ctl">
          <div className="r-seg">{(["week", "total"] as const).map((v) => <button key={v} data-active={view === v} onClick={() => setView(v)}>{v === "week" ? "Per week" : "Running total"}</button>)}</div>
          <div className="r-seg">{[4, 8, 12].map((w) => <button key={w} data-active={weeks === w} onClick={() => setWeeks(w)}>{w}w</button>)}</div>
        </div>}>
        <Line labels={r.wk.map((w) => short(w))} series={[
          { name: "Applications", values: pace.applied, tone: "ink" },
          { name: "Led to interview", values: pace.interview, tone: "lime" },
          { name: "Outreach sent", values: pace.outreach, tone: "grey" },
        ]} />
      </Card>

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
            <li><span>Needs your own step</span><b>{r.human}</b></li>
            <li><span>Follow-ups overdue</span><b data-warn={r.due > 0}>{r.due}</b></li>
            <li><span>Booked in the next 7 days</span><b>{r.next7}</b></li>
          </ul>
        </Card>

        <Card title="Outreach" q="Are people answering?">
          <Donut total={contacts.length + emails.length} label="people" parts={r.outreach.map((o) => ({ k: o.k, n: o.n, tone: o.hi ? "lime" : o.k === "Sent" ? "ink" : "grey" }))} />
          <p className="r-note">{contacts.length} people and {emails.length} cold emails.</p>
        </Card>

        <Card title="Board over time" q="How the board has moved, day by day">
          {board.labels.length > 1
            ? <Line labels={board.labels} small series={[
                { name: "Applied", values: board.applied, tone: "ink" },
                { name: "In interviews", values: board.interview, tone: "lime" },
                { name: "To apply", values: board.toApply, tone: "grey" },
              ]} />
            : <p className="r-note">Builds up from today, one point per day you open the portal.</p>}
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

function Kpi({ k, v, sub, accent }: { k: string; v: number | string; sub: React.ReactNode; accent?: boolean }) {
  return <div className="r-kpi" data-accent={accent}><span>{k}</span><b>{v}</b><small>{sub}</small></div>;
}
function Card({ title, q, extra, wide, children }: { title: string; q: string; extra?: React.ReactNode; wide?: boolean; children: React.ReactNode }) {
  return <article className="r-card" data-wide={wide}><header><div><h3>{title}</h3><p>{q}</p></div>{extra}</header>{children}</article>;
}

type Tone = "ink" | "lime" | "grey";
function Line({ labels, series, small }: { labels: string[]; series: { name: string; values: number[]; tone: Tone }[]; small?: boolean }) {
  const [hover, setHover] = useState<number | null>(null);
  /* Draw at the real pixel width so text and lines keep their size on every screen. */
  const box = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  const H = small ? 200 : W < 500 ? 220 : 260, L = 30, R = 12, T = 14, B = 26;
  const max = Math.max(1, ...series.flatMap((s) => s.values));
  const nice = max <= 4 ? 4 : Math.ceil(max / 4) * 4;
  const n = labels.length;
  const x = (i: number) => L + (n <= 1 ? 0 : (i * (W - L - R)) / (n - 1));
  const y = (v: number) => T + (H - T - B) * (1 - v / nice);
  const every = Math.ceil(n / Math.max(3, Math.floor(W / 90)));
  const path = (v: number[]) => v.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p).toFixed(1)}`).join("");
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - b.left) / b.width) * W;
    setHover(Math.max(0, Math.min(n - 1, Math.round(((px - L) / (W - L - R)) * (n - 1)))));
  };
  const lime = series.find((s) => s.tone === "lime");
  return (
    <div className="r-line" ref={box}>
      <ul className="r-legend">{series.map((s) => <li key={s.name}><i data-tone={s.tone} />{s.name}<b>{hover !== null ? s.values[hover] : s.values.at(-1)}</b></li>)}<li className="r-when">{hover !== null ? labels[hover] : `latest · ${labels.at(-1) ?? ""}`}</li></ul>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={series.map((s) => `${s.name}: ${s.values.join(", ")}`).join("; ")} onPointerMove={pick} onPointerLeave={() => setHover(null)}>
        {[0, 1, 2, 3, 4].map((g) => { const v = (nice / 4) * g; return <g key={g}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} className="r-grid-l" /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v}</text></g>; })}
        {labels.map((l, i) => ((i % every === 0 && n - 1 - i >= every * 0.75) || i === n - 1) && <text key={i} x={x(i)} y={H - 6} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"}>{l}</text>)}
        {lime && <path d={`${path(lime.values)}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z`} className="r-area" />}
        {[...series].reverse().map((s) => <path key={s.name} d={path(s.values)} className="r-path" data-tone={s.tone} />)}
        {series.map((s) => <circle key={s.name} cx={x(n - 1)} cy={y(s.values.at(-1) ?? 0)} r={4} className="r-dot" data-tone={s.tone} />)}
        {hover !== null && <g><line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} className="r-cross" />{series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r={5} className="r-dot" data-tone={s.tone} />)}</g>}
      </svg>
    </div>
  );
}

function Donut({ parts, total, label }: { parts: { k: string; n: number; tone: Tone }[]; total: number; label: string }) {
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
