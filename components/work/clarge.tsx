"use client";
import { useMemo, useState } from "react";
import { PAINS, COUNTRIES, COUNTRY_LABEL, LEAD_LABEL, LEAD_STATUSES, SERVICES, type LeadStatus, type Signal } from "@/lib/work/types";
import { Card, Chart, Donut, Kpi, PALETTE, type Series } from "./stats";

/* Clarge research: what Scandinavian businesses ask for that can be sold as a fixed-price service from a laptop.
   Every signal is one LinkedIn post or ad. The charts show which services are asked for most, and where. */
const iso = (d: Date) => d.toLocaleDateString("sv-SE");
const at = (s: string) => new Date(s + "T12:00:00");
const addDays = (s: string, n: number) => { const d = at(s); d.setDate(d.getDate() + n); return iso(d); };
const short = (s: string) => (s ? at(s).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "");
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);
const RANGES = [["14", "14 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All"]] as const;
const KINDS = [["", "All"], ["pain", "Problems businesses mention"], ["request", "Asking for help"], ["post", "Vendors describing problems"]] as const;
const label = (k: string) => SERVICES.find((s) => s.key === k)?.label ?? "Other";
const day = (s: Signal) => s.postedAt || (s.createdAt ? iso(new Date(s.createdAt)) : "");

export function Clarge({ signals: initial }: { signals: Signal[] }) {
  const [all, setAll] = useState(initial);
  const [kind, setKind] = useState<string>("");
  const signals = useMemo(() => (kind ? all.filter((s) => s.kind === kind) : all), [all, kind]);
  const [range, setRange] = useState("30");
  const [total, setTotal] = useState(true);
  const [service, setService] = useState("");
  const [status, setStatus] = useState<"" | LeadStatus>("new");
  const t = iso(new Date());

  const r = useMemo(() => {
    const first = signals.map(day).filter(Boolean).sort()[0] || t;
    const n = range === "all" ? Math.max(1, Math.round((at(t).getTime() - at(first).getTime()) / 864e5) + 1) : Number(range);
    const days = Array.from({ length: n }, (_, i) => addDays(t, i - n + 1));
    const week = (from: number, to: number) => signals.filter((s) => { const d = day(s); return d > addDays(t, -from) && d <= addDays(t, -to); });
    const thisWeek = week(7, 0), lastWeek = week(14, 7);
    const ranked = SERVICES.map((sv) => {
      const all = signals.filter((s) => s.service === sv.key);
      const byCountry = COUNTRIES.map((c) => ({ c, n: all.filter((s) => s.country === c).length })).sort((a, b) => b.n - a.n);
      return { ...sv, n: all.length, week: thisWeek.filter((s) => s.service === sv.key).length, prev: lastWeek.filter((s) => s.service === sv.key).length, top: byCountry[0]?.n ? byCountry[0].c : "", leads: all.filter((s) => s.status === "new").length };
    }).filter((x) => x.n).sort((a, b) => b.n - a.n);
    const perDay = (list: Signal[]) => {
      const m = new Map<string, number>(); for (const s of list) { const d = day(s); m.set(d, (m.get(d) ?? 0) + 1); }
      let run = list.filter((s) => day(s) < days[0]).length;
      return days.map((d) => (total ? (run += m.get(d) ?? 0) : m.get(d) ?? 0));
    };
    const series: Series[] = ranked.slice(0, 6).map((x, i) => ({ label: x.label, color: PALETTE[i], values: perDay(signals.filter((s) => s.service === x.key)) }));
    const countries = COUNTRIES.map((c, i) => ({ k: COUNTRY_LABEL[c], n: signals.filter((s) => s.country === c).length, tone: (i === 0 ? "ink" : i === 1 ? "lime" : "grey") as "ink" | "lime" | "grey" }));
    const platforms = [...new Set(signals.map((s) => s.source || "Unknown"))].map((k) => ({ k, n: signals.filter((s) => (s.source || "Unknown") === k).length, remote: signals.filter((s) => (s.source || "Unknown") === k && s.remote === "yes").length })).sort((a, b) => b.n - a.n);
    const pains = PAINS.map((p) => ({ ...p, n: signals.filter((s) => s.pain === p.key).length, week: thisWeek.filter((s) => s.pain === p.key).length })).filter((p) => p.n).sort((a, b) => b.n - a.n);
    return { pains, days, series, ranked, countries, platforms, thisWeek: thisWeek.length, lastWeek: lastWeek.length };
  }, [signals, range, total, t]);

  const leads = signals.filter((s) => (!service || s.service === service) && (!status || s.status === status)).sort((a, b) => day(b).localeCompare(day(a)));
  const setLead = async (s: Signal, next: LeadStatus) => {
    setAll((list) => list.map((x) => (x.id === s.id ? { ...x, status: next } : x)));
    await fetch(`/api/work/signals/${s.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ status: next }) }).catch(() => {});
  };
  const delta = r.thisWeek - r.lastWeek;
  const top = r.ranked[0];

  if (!all.length) return (
    <section className="r-wrap"><Card title="Clarge research" q="Which laptop services do Scandinavian businesses pay for?">
      <p className="r-note">No signals yet. Signals come from LinkedIn: businesses in Sweden, Norway, Denmark and Finland asking for contract, freelance or project work that can be done remotely. They show up here as they are collected.</p>
    </Card></section>
  );

  return (
    <section className="r-wrap">
      <div className="r-kpis">
        <Kpi k="Signals" v={signals.length} sub={<><b>{r.thisWeek}</b> this week · {delta >= 0 ? "+" : ""}{delta} vs last</>} />
        <Kpi k="Top service" v={top ? top.n : 0} sub={top ? top.label : "–"} accent />
        <Kpi k="Services seen" v={r.ranked.length} sub={`of ${SERVICES.length} tracked`} />
        <Kpi k="Leads to contact" v={signals.filter((s) => s.status === "new").length} sub={`${signals.filter((s) => s.status === "customer").length} customers`} />
      </div>

      <div className="s-filters" role="group" aria-label="Source">
        {KINDS.map(([v, l]) => <button key={v || "all"} data-active={kind === v} onClick={() => setKind(v)}>{l}<b>{v ? all.filter((s) => s.kind === v).length : all.length}</b></button>)}
      </div>
      <div className="s-filters" role="group" aria-label="Time range">
        {RANGES.map(([v, l]) => <button key={v} data-active={range === v} onClick={() => setRange(v)}>{l}</button>)}
      </div>
      <Chart title="Demand by service" sub={total ? "Running total of signals" : "Signals per day · tap a name to hide it"} days={r.days} series={r.series}
        extra={<div className="s-seg" role="group" aria-label="Show"><button data-active={!total} onClick={() => setTotal(false)}>Per day</button><button data-active={total} onClick={() => setTotal(true)}>Total</button></div>} />

      {r.pains.length > 0 && <Card title="Problems ranked" q="What Swedish businesses say is hard, and the service that fixes it" wide>
        <ul className="r-list">{r.pains.map((p) => <li key={p.key}><span>{p.label} <small>→ {label(p.service)}</small></span><b>{p.n} · {pct(p.n, signals.length)}%{p.week ? ` · ${p.week} this week` : ""}</b></li>)}</ul>
      </Card>}

      <Card title="Services ranked" q="What is asked for most, and is it growing?" wide>
        <div className="c-scroll"><table className="r-table c-table">
          <thead><tr><th>Service</th><th>Signals</th><th>Share</th><th>7 days</th><th>Main country</th><th>Price idea</th></tr></thead>
          <tbody>{r.ranked.map((x) => (
            <tr key={x.key} data-active={service === x.key} onClick={() => setService(service === x.key ? "" : x.key)}>
              <td><b>{x.label}</b><small>{x.hint}</small></td><td>{x.n}</td><td>{pct(x.n, signals.length)}%</td>
              <td data-hi={x.week > x.prev}>{x.week}{x.week !== x.prev && <em>{x.week > x.prev ? " ▲" : " ▼"}</em>}</td>
              <td>{x.top ? COUNTRY_LABEL[x.top as keyof typeof COUNTRY_LABEL] : "–"}</td><td>{x.price || "–"}</td>
            </tr>))}</tbody>
        </table></div>
      </Card>

      <div className="r-grid">
        <Card title="Where" q="Signals by country">
          <Donut total={signals.length} label="signals" parts={r.countries.map((c) => ({ ...c }))} />
        </Card>
        <Card title="Platforms" q="Where the signals were found">
          <ul className="r-list">{r.platforms.map((c) => <li key={c.k}><span>{c.k}</span><b>{c.n} · {c.remote} remote</b></li>)}</ul>
        </Card>
      </div>

      <Card title="Leads" q="The businesses behind the signals. Mark them as you reach out." wide extra={
        <div className="r-seg">{(["", ...LEAD_STATUSES] as const).map((s) => <button key={s || "all"} data-active={status === s} onClick={() => setStatus(s)}>{s ? LEAD_LABEL[s] : "All"}</button>)}</div>}>
        {service && <p className="r-note">Showing {label(service)} · <button className="s-link" onClick={() => setService("")}>show all services</button></p>}
        <ul className="c-leads">
          {leads.slice(0, 80).map((s) => (
            <li key={s.id}>
              <div>
                <a href={s.url || undefined} target="_blank" rel="noreferrer">{s.title}</a>
                <small>{[s.company, s.city || COUNTRY_LABEL[s.country as keyof typeof COUNTRY_LABEL], s.pain ? PAINS.find((p) => p.key === s.pain)?.label : "", label(s.service), s.budget, s.remote === "yes" ? "Remote" : s.remote === "no" ? "On site" : "", short(day(s))].filter(Boolean).join(" · ")}</small>
                <small>Source: {s.url ? <a href={s.url} target="_blank" rel="noreferrer">{s.source || "link"} ↗</a> : s.source || "–"}</small>
                {s.notes && <details><summary>Full text</summary><p>{s.notes}</p></details>}
                {s.contact && <small>Contact: {s.contactUrl ? <a href={s.contactUrl} target="_blank" rel="noreferrer">{s.contact}</a> : s.contact}</small>}
              </div>
              <select value={s.status} onChange={(e) => setLead(s, e.target.value as LeadStatus)} aria-label="Lead status">
                {LEAD_STATUSES.map((x) => <option key={x} value={x}>{LEAD_LABEL[x]}</option>)}
              </select>
            </li>
          ))}
          {!leads.length && <li className="r-note">Nothing here.</li>}
        </ul>
      </Card>
    </section>
  );
}
