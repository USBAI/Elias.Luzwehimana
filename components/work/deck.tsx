"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Deck as DeckData, Team } from "@/lib/work/decks";

type Slide = { id: string; group: string; title: string; render: () => React.ReactNode };

function slidesFor(team: Team): Slide[] {
  const s: Slide[] = [];
  s.push({ id: "picture", group: "Start", title: "The picture", render: () => (
    <div className="d-cover">
      <p className="d-kicker">{team.manager}</p>
      <h2>{team.label}</h2>
      <p className="d-lead">{team.oneLiner}</p>
      <ul className="d-big">{team.picture.map((p, i) => <li key={i}>{p}</li>)}</ul>
    </div>
  ) });
  s.push({ id: "owns", group: "Start", title: "What they own", render: () => (
    <div><p className="d-kicker">What they own</p><h2>The areas</h2>
      <div className="d-grid">{team.owns.map((o) => <div key={o.name} className="d-tile"><b>{o.name}</b><span>{o.what}</span></div>)}</div></div>
  ) });
  s.push({ id: "now", group: "Start", title: "Building right now", render: () => (
    <div><p className="d-kicker">From their team page</p><h2>What they are working on now</h2>
      <div className="d-grid">{team.now.map((o) => <div key={o.name} className="d-tile d-tile-now"><b>{o.name}</b><span>{o.what}</span></div>)}</div></div>
  ) });
  team.tools.forEach((t, i) => s.push({ id: `tool-${i}`, group: "Tools", title: t.name, render: () => (
    <div className="d-tool">
      <div className="d-tool-head">
        <p className="d-kicker">{t.kind} · Tool {i + 1} of {team.tools.length}</p>
        <span className="d-tag" data-tag={t.tag}>{t.tag === "named" ? "Named by TV4" : "Not named · common in this kind of team"}</span>
      </div>
      <h2>{t.name}</h2>
      <p className="d-lead">{t.what}</p>
      <div className="d-rows">
        <div><i>Picture it</i><p>{t.picture}</p></div>
        <div><i>In this team</i><p>{t.here}</p></div>
        <div><i>Real example</i><p>{t.example}</p></div>
        <div className="d-say"><i>Say it like this</i><p>“{t.say}”</p></div>
      </div>
    </div>
  ) }));
  team.pains.forEach((p, i) => s.push({ id: `pain-${i}`, group: "Problems", title: p.title, render: () => (
    <div className="d-tool">
      <p className="d-kicker">Real problem {i + 1} of {team.pains.length}</p>
      <h2>{p.title}</h2>
      <div className="d-rows">
        <div className="d-bad"><i>The pain</i><p>{p.problem}</p></div>
        <div><i>Why it happens</i><p>{p.why}</p></div>
        <div className="d-good"><i>The fix</i><p>{p.fix}</p></div>
        <div className="d-say"><i>Your angle</i><p>{p.you}</p></div>
      </div>
    </div>
  ) }));
  s.push({ id: "stories", group: "End", title: "Stories they asked for", render: () => (
    <div><p className="d-kicker">Written on their team page: “come prepared to talk about…”</p><h2>Your three stories</h2>
      <ol className="d-stories">{team.stories.map((x) => <li key={x.q}><b>{x.q}</b><span>{x.hint}</span></li>)}</ol>
      <p className="d-note">Each one: the situation, “I owned…”, what you did, the result. Say “I”, not “we”.</p></div>
  ) });
  s.push({ id: "ask", group: "End", title: "Questions to ask", render: () => (
    <div><p className="d-kicker">Ask {team.manager.split(",")[0]}</p><h2>Your questions</h2>
      <ol className="d-stories">{team.ask.map((q) => <li key={q}><b>{q}</b></li>)}</ol></div>
  ) });
  return s;
}

export function Deck({ deck, backHref }: { deck: DeckData; backHref: string }) {
  const [teamKey, setTeamKey] = useState(deck.teams[0].key);
  const [index, setIndex] = useState(0);
  const team = deck.teams.find((t) => t.key === teamKey) ?? deck.teams[0];
  const slides = useMemo(() => slidesFor(team), [team]);
  const go = useCallback((n: number) => setIndex(Math.max(0, Math.min(slides.length - 1, n))), [slides.length]);

  useEffect(() => {
    const h = new URLSearchParams(window.location.hash.slice(1));
    const t = h.get("team"), n = Number(h.get("s"));
    if (t && deck.teams.some((x) => x.key === t)) setTeamKey(t);
    if (n > 0) setIndex(n - 1);
  }, [deck.teams]);
  useEffect(() => { history.replaceState(null, "", `#team=${teamKey}&s=${index + 1}`); }, [teamKey, index]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "SELECT") return;
      if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); go(index + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1); }
    };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
  }, [go, index]);
  useEffect(() => {
    let x0 = 0;
    const st = (e: TouchEvent) => { x0 = e.touches[0].clientX; };
    const en = (e: TouchEvent) => { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 60) go(index + (dx < 0 ? 1 : -1)); };
    window.addEventListener("touchstart", st, { passive: true }); window.addEventListener("touchend", en);
    return () => { window.removeEventListener("touchstart", st); window.removeEventListener("touchend", en); };
  }, [go, index]);

  const slide = slides[index];
  const groups = Array.from(new Set(slides.map((x) => x.group)));

  return (
    <main className="d-app">
      <header className="d-bar">
        <a className="d-back" href={backHref}>← Prep</a>
        <div className="d-teams" role="tablist">
          {deck.teams.map((t) => (
            <button key={t.key} role="tab" aria-selected={t.key === team.key} data-active={t.key === team.key} onClick={() => { setTeamKey(t.key); setIndex(0); }}>{t.label}</button>
          ))}
        </div>
        <select className="d-jump" aria-label="Jump to slide" value={index} onChange={(e) => go(Number(e.target.value))}>
          {groups.map((g) => <optgroup key={g} label={g}>{slides.map((x, i) => x.group === g && <option key={x.id} value={i}>{i + 1}. {x.title}</option>)}</optgroup>)}
        </select>
      </header>
      <div className="d-progress"><i style={{ width: `${((index + 1) / slides.length) * 100}%` }} /></div>
      <section className="d-stage" key={`${team.key}-${slide.id}`}>{slide.render()}</section>
      <footer className="d-foot">
        <button onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous">←</button>
        <span>{deck.title} · {team.label} · {index + 1} / {slides.length}</span>
        <button onClick={() => go(index + 1)} disabled={index === slides.length - 1} aria-label="Next">→</button>
      </footer>
    </main>
  );
}
