"use client";
import { useMemo, useState } from "react";
import { CONTACT_LABEL, CONTACT_STATUSES, TIERS, TIER_LABEL, parseSteps, tierOf } from "@/lib/work/types";

type Row = { id: string; status: string } & Record<string, string>;

/* Stats: a short report on everything in the tracker. Each block answers one question.
   Colours: ink for the main number, lime for the one thing to notice, grey for the rest. */
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const today = () => iso(new Date());
const at = (s: string) => new Date(s + "T12:00:00");
const addDays = (s: string, n: number) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const monday = (s: string) => { const d = at(s); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return iso(d); };
const short = (s: string) => at(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const localDay = (stamp: string) => (stamp ? iso(new Date(stamp)) : "");
const APPLIED = ["applied", "interview", "offer", "rejected"];

export function Stats({ jobs, contacts, emails, events }: { jobs: Row[]; contacts: Row[]; emails: Row[]; events: Row[]; stats?: unknown }) {
  const [weeks, setWeeks] = useState(8);
  const t = today();

  const r = useMemo(() => {
    const applied = jobs.filter((j) => APPLIED.includes(j.status) || j.appliedAt);
    const interview = jobs.filter((j) => j.status === "interview" || j.status === "offer");
    const offers = jobs.filter((j) => j.status === "offer");
    const rejected = jobs.filter((j) => j.status === "rejected");
    const waiting = jobs.filter((j) => j.status === "applied");
    const answered = interview.length + rejected.length;
    /* Calendar weeks (Monday to Sunday), the same as the weekly chart. */
    const mon = monday(t), prevMon = addDays(mon, -7);
    const thisWeek = applied.filter((j) => j.appliedAt >= mon).length;
    const lastWeek = applied.filter((j) => j.appliedAt >= prevMon && j.appliedAt < mon).length;

    /* Applications per week, Monday to Sunday. */
    const start = monday(addDays(t, -7 * (weeks - 1)));
    const weekly = Array.from({ length: weeks }, (_, i) => {
      const from = addDays(start, i * 7), to = addDays(from, 6);
      const a = applied.filter((j) => j.appliedAt >= from && j.appliedAt <= to);
      return { from, n: a.length, interviews: a.filter((j) => j.status === "interview" || j.status === "offer").length };
    });

    /* Which sources and which kinds of role lead to interviews. */
    const group = (key: (j: Row) => string) => {
      const m = new Map<string, { applied: number; interview: number }>();
      for (const j of applied) { const k = key(j) || "Other"; const v = m.get(k) ?? { applied: 0, interview: 0 }; v.applied++; if (j.status === "interview" || j.status === "offer") v.interview++; m.set(k, v); }
      return [...m.entries()].map(([k, v]) => ({ k, ...v })).sort((a, b) => b.applied - a.applied);
    };
    const bySource = group((j) => (j.source || "").replace(/\s*\(.*\)|·.*$/g, "").trim() || "Other").slice(0, 6);
    const byTier = TIERS.map((tier) => { const a = applied.filter((j) => tierOf(j) === tier); return { k: TIER_LABEL[tier], applied: a.length, interview: a.filter((j) => j.status === "interview" || j.status === "offer").length }; });

    /* Interview steps reached and your own ratings. */
    const steps = interview.map((j) => parseSteps(j.steps));
    const reached = [1, 2, 3, 4, 5].map((n) => steps.filter((s) => s.filter((x) => x.state === "done").length >= n).length);
    const ratings = steps.flatMap((s) => s.filter((x) => x.rating > 0).map((x) => x.rating));
    const missed = steps.flatMap((s) => s.filter((x) => x.state === "missed")).length;

    /* Outreach: people and cold emails together. */
    const out = [...contacts, ...emails];
    const outreach = CONTACT_STATUSES.map((s) => ({ k: CONTACT_LABEL[s], n: out.filter((c) => c.status === s).length }));
    const reached2 = out.filter((c) => c.sentAt || ["sent", "replied", "call"].includes(c.status)).length;
    const replied = out.filter((c) => c.status === "replied" || c.status === "call").length;

    const next7 = events.filter((e) => e.date >= t && e.date <= addDays(t, 7)).length;
    const due = [...jobs.filter((j) => j.status !== "rejected"), ...out.filter((c) => c.status !== "closed")].filter((j) => j.nextDate && j.nextDate < t).length;
    const added7 = jobs.filter((j) => localDay(j.createdAt) > addDays(t, -7)).length;

    return { applied, interview, offers, rejected, waiting, answered, thisWeek, lastWeek, weekly, bySource, byTier, reached, ratings, missed, outreach, reached2, replied, next7, due, added7, toApply: jobs.filter((j) => j.status === "saved").length, human: jobs.filter((j) => j.status === "human").length };
  }, [jobs, contacts, emails, events, weeks, t]);

  const funnel = [
    { k: "Found", n: jobs.length, note: `${r.added7} added this week` },
    { k: "Applied", n: r.applied.length, note: `${pct(r.applied.length, jobs.length)}% of found` },
    { k: "Heard back", n: r.answered, note: `${pct(r.answered, r.applied.length)}% of applied` },
    { k: "Interview", n: r.interview.length, note: `${pct(r.interview.length, r.applied.length)}% of applied` },
    { k: "Offer", n: r.offers.length, note: r.offers.length ? `${pct(r.offers.length, r.interview.length)}% of interviews` : "none yet" },
  ];
  const avg = r.ratings.length ? (r.ratings.reduce((a, b) => a + b, 0) / r.ratings.length).toFixed(1) : "–";
  const maxWeek = Math.max(1, ...r.weekly.map((w) => w.n));
  const delta = r.thisWeek - r.lastWeek;

  return (
    <section className="r-wrap">
      <div className="r-kpis">
        <Kpi k="Applications" v={r.applied.length} sub={<><b>{r.thisWeek}</b> this week · {delta >= 0 ? "+" : ""}{delta} vs last</>} />
        <Kpi k="Response rate" v={`${pct(r.answered, r.applied.length)}%`} sub={`${r.answered} of ${r.applied.length} heard back`} />
        <Kpi k="Interview rate" v={`${pct(r.interview.length, r.applied.length)}%`} sub={`${r.interview.length} in interviews`} accent />
        <Kpi k="Outreach replies" v={`${pct(r.replied, r.reached2)}%`} sub={`${r.replied} of ${r.reached2} people`} />
      </div>

      <div className="r-grid">
        <Card title="Funnel" q="How far do applications get?">
          <ol className="r-funnel">
            {funnel.map((f, i) => (
              <li key={f.k}>
                <span className="r-fk">{f.k}</span>
                <span className="r-bar"><i style={{ width: `${Math.max(2, pct(f.n, funnel[0].n || 1))}%` }} data-hi={i === 3} /></span>
                <b>{f.n}</b><small>{f.note}</small>
              </li>
            ))}
          </ol>
        </Card>

        <Card title="Applications per week" q="Am I keeping the pace?" extra={
          <div className="r-seg">{[4, 8, 12].map((w) => <button key={w} data-active={weeks === w} onClick={() => setWeeks(w)}>{w}w</button>)}</div>}>
          <div className="r-weeks" role="img" aria-label={r.weekly.map((w) => `Week of ${short(w.from)}: ${w.n} applications, ${w.interviews} led to interviews`).join("; ")}>
            {r.weekly.map((w) => (
              <div key={w.from} className="r-week" title={`Week of ${short(w.from)}: ${w.n} applied, ${w.interviews} interviews`}>
                <b>{w.n || ""}</b>
                <span style={{ height: `${(w.n / maxWeek) * 100}%` }} data-now={w.from === monday(t)}>{w.interviews > 0 && <i style={{ height: `${(w.interviews / Math.max(1, w.n)) * 100}%` }} />}</span>
                <small>{short(w.from)}</small>
              </div>
            ))}
          </div>
          <p className="r-legend"><i className="r-k-ink" />Applied <i className="r-k-lime" />Led to an interview <i className="r-k-now" />This week</p>
        </Card>

        <Card title="Where applications stand" q="What happened to what I sent?">
          <Stack parts={[{ k: "Waiting", n: r.waiting.length }, { k: "Interview", n: r.interview.length - r.offers.length, hi: true }, { k: "Offer", n: r.offers.length, hi: true }, { k: "Closed", n: r.rejected.length }]} />
          <ul className="r-list">
            <li><span>Still to apply</span><b>{r.toApply}</b></li>
            <li><span>Needs your own step (account, video, own story)</span><b>{r.human}</b></li>
            <li><span>Follow-ups overdue</span><b data-warn={r.due > 0}>{r.due}</b></li>
            <li><span>Booked in the next 7 days</span><b>{r.next7}</b></li>
          </ul>
        </Card>

        <Card title="What works" q="Which sources and role types lead to interviews?">
          <Table rows={r.bySource} head="Source" />
          <Table rows={r.byTier} head="Role type" />
        </Card>

        <Card title="Interview progress" q="How far do my interviews get, and how do I think they went?">
          <ol className="r-steps">
            {r.reached.map((n, i) => <li key={i}><span>Step {i + 1} done</span><span className="r-bar"><i style={{ width: `${pct(n, Math.max(1, r.interview.length))}%` }} data-hi={i === 0} /></span><b>{n}</b></li>)}
          </ol>
          <ul className="r-list">
            <li><span>Your average rating</span><b>{avg}{r.ratings.length ? " / 5" : ""}</b></li>
            <li><span>Steps you rated</span><b>{r.ratings.length}</b></li>
            <li><span>Missed steps</span><b data-warn={r.missed > 0}>{r.missed}</b></li>
          </ul>
        </Card>

        <Card title="Outreach" q="Are people answering?">
          <ol className="r-funnel r-small">
            {r.outreach.map((o) => <li key={o.k}><span className="r-fk">{o.k}</span><span className="r-bar"><i style={{ width: `${Math.max(2, pct(o.n, Math.max(1, contacts.length + emails.length)))}%` }} data-hi={o.k === "Replied" || o.k === "Call booked"} /></span><b>{o.n}</b><small /></li>)}
          </ol>
          <p className="r-note">People and cold emails together: {contacts.length} people, {emails.length} emails.</p>
        </Card>
      </div>
    </section>
  );
}

function Kpi({ k, v, sub, accent }: { k: string; v: number | string; sub: React.ReactNode; accent?: boolean }) {
  return <div className="r-kpi" data-accent={accent}><span>{k}</span><b>{v}</b><small>{sub}</small></div>;
}
function Card({ title, q, extra, children }: { title: string; q: string; extra?: React.ReactNode; children: React.ReactNode }) {
  return <article className="r-card"><header><div><h3>{title}</h3><p>{q}</p></div>{extra}</header>{children}</article>;
}
function Stack({ parts }: { parts: { k: string; n: number; hi?: boolean }[] }) {
  const total = parts.reduce((a, p) => a + p.n, 0) || 1;
  return (
    <div className="r-stack">
      <div className="r-stackbar">{parts.filter((p) => p.n).map((p) => <i key={p.k} style={{ width: `${(p.n / total) * 100}%` }} data-hi={p.hi} data-k={p.k} title={`${p.k}: ${p.n}`} />)}</div>
      <ul>{parts.map((p) => <li key={p.k}><i data-hi={p.hi} data-k={p.k} />{p.k}<b>{p.n}</b><small>{pct(p.n, total)}%</small></li>)}</ul>
    </div>
  );
}
function Table({ rows, head }: { rows: { k: string; applied: number; interview: number }[]; head: string }) {
  return (
    <table className="r-table">
      <thead><tr><th>{head}</th><th>Applied</th><th>Interviews</th><th>Rate</th></tr></thead>
      <tbody>{rows.filter((x) => x.applied).map((x) => <tr key={x.k}><td>{x.k}</td><td>{x.applied}</td><td>{x.interview}</td><td><span className="r-rate"><i style={{ width: `${pct(x.interview, x.applied)}%` }} /></span>{pct(x.interview, x.applied)}%</td></tr>)}</tbody>
    </table>
  );
}
