"use client";
import { useMemo, useState } from "react";
import { PAINS, LEAD_LABEL, LEAD_STATUSES, SERVICES, type LeadStatus, type Market, type Signal } from "@/lib/work/types";
import { Card, Chart, PALETTE, type Series } from "./stats";

/* Clarge research: what Swedish small and medium businesses say is hard, counted and ranked,
   so Clarge can pick which subscription software to build and sell. Every signal links back to its source. */
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const at = (s: string) => new Date(s + "T12:00:00");
const addDays = (s: string, n: number) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const short = (s: string) => (s ? at(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "");
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const RANGES = [["14", "14 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All"]] as const;
const KINDS = [["", "All problems"], ["pain", "Businesses"], ["post", "Vendors"], ["job", "Freelance roles"]] as const;
const service = (k: string) => SERVICES.find((s) => s.key === k)?.label ?? "Other";
const pain = (k: string) => PAINS.find((p) => p.key === k);
const day = (s: Signal) => s.postedAt || (s.createdAt ? iso(new Date(s.createdAt)) : "");
const quote = (s: Signal) => { const t = (s.notes || s.title || "").replace(/\s+/g, " "); return t.length > 220 ? t.slice(0, 220).replace(/\s\S*$/, "") + "…" : t; };

export function Clarge({ signals: initial, market = [] }: { signals: Signal[]; market?: Market[] }) {
  const [all, setAll] = useState(initial);
  const [kind, setKind] = useState<string>("");
  const [range, setRange] = useState("30");
  const [total, setTotal] = useState(true);
  const [focus, setFocus] = useState("");
  const [status, setStatus] = useState<"" | LeadStatus>("");
  const signals = useMemo(() => (kind ? all.filter((s) => s.kind === kind) : all.filter((s) => s.kind !== "job")), [all, kind]);
  const roles = kind === "job";
  const t = iso(new Date());

  const r = useMemo(() => {
    const first = signals.map(day).filter(Boolean).sort()[0] || t;
    const n = range === "all" ? Math.max(1, Math.round((at(t).getTime() - at(first).getTime()) / 864e5) + 1) : Number(range);
    const days = Array.from({ length: n }, (_, i) => addDays(t, i - n + 1));
    const inWeek = (s: Signal, from: number, to: number) => { const d = day(s); return d > addDays(t, -from) && d <= addDays(t, -to); };
    const pains = PAINS.filter((p) => p.key !== "other").map((p) => {
      const list = signals.filter((s) => s.pain === p.key).sort((a, b) => day(b).localeCompare(day(a)));
      const owners = list.filter((s) => s.kind === "pain" || s.kind === "request").length, vendors = list.filter((s) => s.kind === "post").length;
      const week = list.filter((s) => inWeek(s, 7, 0)).length, prev = list.filter((s) => inWeek(s, 14, 7)).length;
      /* Businesses saying it themselves count most; vendors show the problem is real but also that others already sell a fix. */
      const score = owners * 3 + vendors + Math.max(0, week - prev);
      const competition = vendors >= 6 ? "High" : vendors >= 3 ? "Medium" : "Low";
      return { ...p, list, n: list.length, week, prev, owners, vendors, score, competition };
    }).filter((p) => p.n).sort((a, b) => b.score - a.score || b.n - a.n);
    const perDay = (list: Signal[]) => {
      const m = new Map<string, number>(); for (const s of list) { const d = day(s); m.set(d, (m.get(d) ?? 0) + 1); }
      let run = list.filter((s) => day(s) < days[0]).length;
      return days.map((d) => (total ? (run += m.get(d) ?? 0) : m.get(d) ?? 0));
    };
    const roleGroups = SERVICES.map((sv) => {
      const list = signals.filter((s) => s.service === sv.key).sort((a, b) => day(b).localeCompare(day(a)));
      const cc = ["SE", "NO", "DK", "FI"].map((c) => ({ c, n: list.filter((s) => s.country === c).length })).sort((a, b) => b.n - a.n);
      return { key: sv.key, label: sv.label, list, n: list.length, remote: list.filter((s) => s.remote === "yes").length, week: list.filter((s) => inWeek(s, 7, 0)).length, prev: list.filter((s) => inWeek(s, 14, 7)).length, top: cc[0].n ? cc[0].c : "", examples: list.slice(0, 3).map((s) => s.title) };
    }).filter((g) => g.n).sort((a, b) => b.n - a.n);
    const series: Series[] = (kind === "job" ? roleGroups : pains).slice(0, 6).map((p, i) => ({ label: p.label, color: PALETTE[i], values: perDay(p.list) }));
    const platforms = [...new Set(signals.map((s) => s.source || "Unknown"))].map((k) => ({ k, n: signals.filter((s) => (s.source || "Unknown") === k).length })).sort((a, b) => b.n - a.n);
    return { roleGroups, pains, days, series, platforms, week: signals.filter((s) => inWeek(s, 7, 0)).length, prev: signals.filter((s) => inWeek(s, 14, 7)).length };
  }, [signals, range, total, t, kind]);

  const evidence = signals.filter((s) => (!focus || (roles ? s.service === focus : s.pain === focus)) && (!status || s.status === status)).sort((a, b) => day(b).localeCompare(day(a)));
  const setLead = async (s: Signal, next: LeadStatus) => {
    setAll((list) => list.map((x) => (x.id === s.id ? { ...x, status: next } : x)));
    await fetch(`/api/work/signals/${s.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: next }) }).catch(() => {});
  };
  const pick = (k: string) => { setFocus(focus === k ? "" : k); document.getElementById("cl-evidence")?.scrollIntoView({ behavior: "smooth" }); };
  const top3 = r.pains.slice(0, 3);
  const skills = useMemo(() => {
    const dates = [...new Set(market.map((m) => m.date))].sort();
    const last = dates[dates.length - 1], prev = dates[dates.length - 2];
    const at = (d: string | undefined, k: string) => Number(market.find((m) => m.date === d && m.keyword === k)?.count ?? NaN);
    return { last, prev, days: dates.length, rows: [...new Set(market.filter((m) => m.date === last).map((m) => m.keyword))].map((k) => ({ k, n: at(last, k), d: at(last, k) - at(prev, k), area: market.find((m) => m.keyword === k)?.area ?? "other", source: market.find((m) => m.keyword === k)?.source ?? "" })).sort((a, b) => b.n - a.n) };
  }, [market]);
  const delta = r.week - r.prev;

  if (!all.length) return (
    <section className="r-wrap"><Card title="What should Clarge build?" q="Problems Swedish businesses talk about on LinkedIn, ranked">
      <p className="r-note">Nothing collected yet. Each problem a business mentions is saved here with a link back to the post.</p>
    </Card></section>
  );

  return (
    <section className="r-wrap cl">
      <div className="cl-bar">
        <div className="s-filters" role="group" aria-label="Source">
          {KINDS.map(([v, l]) => <button key={v || "all"} data-active={kind === v} onClick={() => setKind(v)}>{l}<b>{v ? all.filter((s) => s.kind === v).length : all.filter((s) => s.kind !== "job").length}</b></button>)}
        </div>
        <p className="cl-meta"><b>{signals.length}</b> signals · <b>{r.week}</b> this week <em data-up={delta > 0}>{delta >= 0 ? "+" : ""}{delta}</em> · {r.platforms.map((p) => `${p.k} ${p.n}`).join(" · ")}</p>
      </div>

      {roles && <>
        <div className="cl-kpis">
          <div><span>Open assignments</span><b>{signals.length}</b><small>{r.week} added this week</small></div>
          <div><span>Remote</span><b>{signals.filter((s) => s.remote === "yes").length}</b><small>{pct(signals.filter((s) => s.remote === "yes").length, signals.length)}% marked remote</small></div>
          <div><span>Platforms</span><b>{r.platforms.length}</b><small>{r.platforms.map((p) => p.k).join(", ")}</small></div>
          <div data-accent><span>Most in demand</span><b className="cl-kpi-text">{r.roleGroups[0]?.label ?? "–"}</b><small>{r.roleGroups[0] ? `${r.roleGroups[0].n} assignments` : ""}</small></div>
        </div>
        {skills.rows.length > 0 && <Card title="Demand by skill" q={`Open assignments per skill on ${skills.rows[0].source} · ${skills.days} snapshot${skills.days === 1 ? "" : "s"}, latest ${short(skills.last)}`} wide>
          <div className="cl-skills">{skills.rows.map((x, i) => (
            <div key={x.k} data-top={i < 3}>
              <span>{x.k}</span><b>{x.n}</b>
              <small>{service(x.area)}{Number.isFinite(x.d) && x.d !== 0 ? <em data-up={x.d > 0}> {x.d > 0 ? "+" : ""}{x.d}</em> : null}</small>
            </div>))}</div>
        </Card>}
        <Card title="Trending freelance roles" q="Open B2B assignments in the Nordics. You invoice per assignment, never employed. Tap a row for the list." wide>
          <div className="c-scroll"><table className="cl-table">
            <thead><tr><th>#</th><th>Role area</th><th>Open</th><th>Remote</th><th>7 days</th><th>Most in</th><th>Examples</th></tr></thead>
            <tbody>{r.roleGroups.map((g, i) => (
              <tr key={g.key} data-active={focus === g.key} onClick={() => pick(g.key)}>
                <td className="cl-i">{i + 1}</td>
                <td><b>{g.label}</b></td>
                <td className="cl-big">{g.n}</td>
                <td className="cl-big">{g.remote}</td>
                <td>{g.week}{g.week !== g.prev && <em data-up={g.week > g.prev}>{g.week > g.prev ? " ▲" : " ▼"}</em>}</td>
                <td>{g.top || "–"}</td>
                <td><small>{g.examples.join(" · ")}</small></td>
              </tr>))}</tbody>
          </table></div>
        </Card>
      </>}

      {!roles && <>
      <div className="cl-kpis">
        <div><span>Posts kept</span><b>{signals.length}</b><small>{r.week} this week</small></div>
        <div><span>Problems found</span><b>{r.pains.length}</b><small>of {PAINS.length - 1} tracked</small></div>
        <div><span>Businesses saying it</span><b>{signals.filter((s) => s.kind === "pain" || s.kind === "request").length}</b><small>the strongest signal</small></div>
        <div data-accent><span>Leading problem</span><b className="cl-kpi-text">{top3[0]?.label ?? "–"}</b><small>{top3[0] ? `${top3[0].n} posts` : ""}</small></div>
      </div>

      {top3.length > 0 && <>
        <h2 className="cl-h">What to build</h2>
        <div className="cl-ops">
          {top3.map((p, i) => (
            <article key={p.key} className="cl-op" data-lead={i === 0}>
              <header><span className="cl-rank">#{i + 1}</span><span className="cl-count"><b>{p.n}</b> posts{p.week > 0 && <em> · {p.week} this week</em>}</span></header>
              <p className="cl-problem">{p.label}</p>
              <h3>{p.idea}</h3>
              <p className="cl-price">{p.price}</p>
              <dl className="cl-facts">
                <div><dt>Businesses say it</dt><dd>{p.owners}</dd></div>
                <div><dt>Vendors selling a fix</dt><dd>{p.vendors}</dd></div>
                <div><dt>Competition</dt><dd data-level={p.competition}>{p.competition}</dd></div>
              </dl>
              <ul>{p.list.slice(0, 2).map((s) => <li key={s.id}>“{quote(s).slice(0, 140)}{quote(s).length > 140 ? "…" : ""}”{s.url && <a href={s.url} target="_blank" rel="noreferrer"> ↗</a>}</li>)}</ul>
              <button onClick={() => pick(p.key)}>See all {p.n} →</button>
            </article>
          ))}
        </div>
      </>}

      </>}

      <div className="cl-col">
        {!roles && <Card title="Compare" q="Ranked by businesses saying it themselves, then vendors, then growth. Tap a row for the posts.">
          <div className="c-scroll"><table className="cl-table">
            <thead><tr><th>#</th><th>Problem → what to build</th><th>Businesses</th><th>Vendors</th><th>Competition</th><th>7 days</th><th>Price</th></tr></thead>
            <tbody>{r.pains.map((p, i) => (
              <tr key={p.key} data-active={focus === p.key} onClick={() => pick(p.key)}>
                <td className="cl-i">{i + 1}</td>
                <td><b>{p.label}</b><small>{p.idea}</small></td>
                <td className="cl-big">{p.owners}</td>
                <td className="cl-big">{p.vendors}</td>
                <td><span className="cl-level" data-level={p.competition}>{p.competition}</span></td>
                <td>{p.week}{p.week !== p.prev && <em data-up={p.week > p.prev}>{p.week > p.prev ? " ▲" : " ▼"}</em>}</td>
                <td className="cl-nowrap">{p.price}</td>
              </tr>))}</tbody>
          </table></div>
        </Card>}
        <div className="cl-stack">
          <div className="s-filters" role="group" aria-label="Time range">
            {RANGES.map(([v, l]) => <button key={v} data-active={range === v} onClick={() => setRange(v)}>{l}</button>)}
          </div>
          <Chart title="Trend" sub={roles ? (total ? "Assignments published, running total" : "Assignments per day") : total ? "Mentions over time, running total" : "Mentions per day"} days={r.days} series={r.series}
            extra={<div className="s-seg" role="group" aria-label="Show"><button data-active={!total} onClick={() => setTotal(false)}>Per day</button><button data-active={total} onClick={() => setTotal(true)}>Total</button></div>} />
        </div>
      </div>

      <div id="cl-evidence">
        <Card title="Evidence" q="Every post, with who said it and where to find it" wide extra={
          <div className="r-seg">{(["", ...LEAD_STATUSES] as const).map((s) => <button key={s || "all"} data-active={status === s} onClick={() => setStatus(s)}>{s ? LEAD_LABEL[s] : "All"}</button>)}</div>}>
          {focus && <p className="r-note">{roles ? service(focus) : pain(focus)?.label} · <button className="s-link" onClick={() => setFocus("")}>show all</button></p>}
          <ul className="cl-ev">
            {evidence.slice(0, 120).map((s) => (
              <li key={s.id}>
                <div className="cl-ev-top">
                  {s.pain && <span className="cl-tag">{pain(s.pain)?.label}</span>}{s.kind === "job" && <span className="cl-tag">{service(s.service)}{s.remote === "yes" ? " · Remote" : ""}</span>}
                  <span className="cl-who">{s.contactUrl ? <a href={s.contactUrl} target="_blank" rel="noreferrer">{s.contact || s.company}</a> : s.contact || s.company}{s.city ? ` · ${s.city}` : ""} · {short(day(s))}</span>
                  <select value={s.status} onChange={(e) => setLead(s, e.target.value as LeadStatus)} aria-label="Status">
                    {LEAD_STATUSES.map((x) => <option key={x} value={x}>{LEAD_LABEL[x]}</option>)}
                  </select>
                </div>
                {s.kind === "job" ? <p><b>{s.title}</b></p> : <p>“{quote(s)}”</p>}
                <div className="cl-ev-foot">
                  {s.url && <a href={s.url} target="_blank" rel="noreferrer">Open on {s.source || "source"} ↗</a>}
                  {s.notes && s.notes.length > 220 && <details><summary>Full text</summary><p>{s.notes}</p></details>}
                </div>
              </li>
            ))}
            {!evidence.length && <li className="r-note">Nothing here.</li>}
          </ul>
        </Card>
      </div>
    </section>
  );
}
