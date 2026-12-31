"use client";
import { Fragment, memo, useCallback, useEffect, useRef, useState } from "react";
import { about, agentStack, ai, education, intro, method, origin, person, pitch, projects, slides, stack, work, type Work } from "@/lib/content";
import { Album } from "./album";
import { track } from "./clarity";
import { useContent } from "./content-provider";
import { Globe } from "./globe";
import type { Match } from "@/lib/match";
import { useStory } from "./story";
import { Logo } from "./logo";
import { SafeImg } from "./safe-img";


type ChapterId = "hero" | "story" | "experience" | "work" | "education" | "projects" | "stack" | "ai" | "method" | "about" | "next" | "contact";
const CHAPTERS: { id: ChapterId; label: string; count: number }[] = [
  { id: "hero", label: "Start", count: 1 },
  { id: "story", label: "My story", count: 1 },
  { id: "experience", label: "Experience", count: 1 },
  { id: "work", label: "Work", count: work.length },
  { id: "education", label: "Studies", count: education.length },
  { id: "projects", label: "Projects", count: projects.length },
  { id: "stack", label: "Skills & stack", count: 2 },
  { id: "ai", label: "AI", count: ai.length },
  { id: "method", label: "How I work", count: method.length },
  { id: "about", label: "About me", count: 2 },
  { id: "next", label: "What's next", count: 1 },
  { id: "contact", label: "Contact", count: 1 },
];
/* The reading order. A company version has one more skills page: the stack its ad asks for. */
const navFor = (extra: number) => {
  const chapters = CHAPTERS.map((c) => (c.id === "stack" ? { ...c, count: c.count + extra } : c));
  const steps = chapters.flatMap((c, ci) => Array.from({ length: c.count }, (_, k) => ({ ci, k })));
  const first = (ci: number) => steps.findIndex((s) => s.ci === ci);
  return { chapters, steps, first, next: first(chapters.findIndex((c) => c.id === "next")) };
};
const NAV = navFor(0), NAV_MATCH = navFor(1);
const pad = (n: number) => String(n).padStart(2, "0");
const state = (i: number, cur: number) => (i < cur ? "past" : i === cur ? "current" : "future");

/* Find a scrollable ancestor that can still scroll in the given direction. */
function canScroll(target: EventTarget | null, dir: number) {
  let el = target instanceof Element ? (target as HTMLElement) : null;
  while (el && !el.classList?.contains("stage")) {
    const style = getComputedStyle(el);
    if (/(auto|scroll)/.test(style.overflowY) && el.scrollHeight > el.clientHeight + 2) {
      if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    el = el.parentElement;
  }
  return false;
}

/* ---------- Top pill: menu toggle (hero only) joined with availability ---------- */
function PillBar({ tone, showMenu, current, onJump }: { tone: "dark" | "light"; showMenu: boolean; current: number; onJump: (ci: number) => void }) {
  const [open, setOpen] = useState<"menu" | "contact" | null>(null);
  const [copied, setCopied] = useState(false);
  const { cv, coverLetter } = useContent();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (!showMenu && open === "menu") setOpen(null); }, [showMenu, open]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(null); };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  const copy = async () => {
    try { await navigator.clipboard.writeText(person.email); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch {}
  };
  const toggle = (which: "menu" | "contact") => setOpen((o) => (o === which ? null : which));

  return (
    <div className="pillbar" ref={ref} data-tone={tone} data-menu={showMenu}>
      <div className="pill-group">
        <button className="pill-seg pill-menu" aria-expanded={open === "menu"} onClick={() => toggle("menu")} tabIndex={showMenu ? 0 : -1} aria-hidden={!showMenu}>
          <span className="burger" data-open={open === "menu"}><i /><i /></span>
          Menu
        </button>
        <span className="pill-divider" aria-hidden />
        <button className="pill-seg" aria-expanded={open === "contact"} onClick={() => toggle("contact")}>
          <span className="dot" aria-hidden />
          {person.availability}
          <svg className="chev" data-open={open === "contact"} viewBox="0 0 12 12" width="11" height="11" aria-hidden><path d="M2.5 4.5L6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </button>
      </div>

      <div className="pill-panel" data-open={open === "menu"} aria-hidden={open !== "menu"} inert={open !== "menu"}>
        {CHAPTERS.map((c, i) => (
          <button key={c.id} className="menu-row" data-current={i === current} aria-current={i === current ? "step" : undefined} onClick={() => { setOpen(null); onJump(i); }}>
            <span>{pad(i)}</span><b>{c.label}</b><em>{i === current ? "You are here" : c.count > 1 ? `${c.count} parts` : ""}</em>
          </button>
        ))}
      </div>
      <div className="pill-panel" data-open={open === "contact"} aria-hidden={open !== "contact"} inert={open !== "contact"}>
        <button className="contact-row" onClick={copy}><span>Email</span><b>{copied ? "Copied" : person.email}</b></button>
        <a className="contact-row" href={person.phoneHref}><span>Phone</span><b>{person.phone}</b></a>
        <a className="contact-row" href={person.linkedin} target="_blank" rel="noreferrer"><span>LinkedIn</span><b>Profile ↗</b></a>
        <a className="contact-row" href={person.github} target="_blank" rel="noreferrer"><span>GitHub</span><b>USBAI ↗</b></a>
        <a className="contact-row" href={cv} target="_blank" rel="noreferrer"><span>CV</span><b>Open ↗</b></a>
        <a className="contact-row" href={coverLetter} target="_blank" rel="noreferrer"><span>Cover letter</span><b>Open ↗</b></a>
      </div>
    </div>
  );
}

/* ---------- Hero ---------- */

/* A line that arrives word by word. Without motion the words are simply there. */
function Words({ text, from = 0, gap = 0.07 }: { text: string; from?: number; gap?: number }) {
  return <>{text.split(" ").map((w, i) => <Fragment key={i}>{i > 0 && " "}<span className="word" style={{ animationDelay: `${(from + i * gap).toFixed(2)}s` }}>{w}</span></Fragment>)}</>;
}

const SLIDE_MS = 6000;
const Hero = memo(function Hero({ active, onStart, onNext }: { active: boolean; onStart: () => void; onNext: () => void }) {
  const { open, isOpen } = useStory();
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [reduce, setReduce] = useState(false);
  const startX = useRef<number | null>(null);
  const count = slides.length, slide = slides[index];
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);
  useEffect(() => { setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches); }, []);
  useEffect(() => { if (!isOpen) setHold(false); }, [isOpen, active]);
  useEffect(() => {
    if (!active || isOpen || hold || reduce) return;
    const id = setTimeout(() => go(index + 1), SLIDE_MS);
    return () => clearTimeout(id);
  }, [index, active, isOpen, hold, reduce, go]);
  /* The photos wait while someone points at or tabs to the links. Anywhere else they keep moving. */
  const wait = { onMouseEnter: () => setHold(true), onMouseLeave: () => setHold(false), onFocus: () => setHold(true), onBlur: () => setHold(false) };

  return (
    <div className="hero" data-active={active} data-first={index === 0}
      onPointerDown={(e) => { startX.current = e.clientX; }}
      onPointerUp={(e) => {
        if (startX.current === null) return;
        const dx = e.clientX - startX.current; startX.current = null;
        if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
      }}>
      <div className="hero-strip" style={{ transform: `translateX(-${index * 100}%)` }}>
        {slides.map((s, i) => (
          <div className="hero-frame" key={s.src} data-active={i === index} aria-hidden={i !== index}>
            <SafeImg src={s.src} alt={s.alt} draggable={false} style={{ "--pos": s.position ?? "50% 50%", "--pos-m": s.mobilePosition ?? s.position ?? "50% 50%" } as React.CSSProperties} fetchPriority={i === 0 ? "high" : "low"} />
          </div>
        ))}
      </div>
      <div className="hero-shade" aria-hidden />
      <div className="hero-copy">
        <h1 className="hero-name"><Words text={intro.hello} from={0.3} gap={0.16} /> <em><Words text={intro.name} from={0.75} /></em></h1>
        {/* The other photos are full of people: the long line steps aside for them */}
        <div className="hero-hello"><p><Words text={intro.text} from={1.2} gap={0.055} /></p></div>
        <p className="hero-line">Elias Luzwehimana&nbsp;· Senior&nbsp;engineer&nbsp;· AI&nbsp;&amp;&nbsp;product&nbsp;· Stockholm</p>
        <div className="hero-caption" {...wait}>
          <span>{pad(index + 1)} / {pad(count)}</span>
          <b key={slide.label}>{slide.label}</b>
          {index === 0
            ? <button onClick={onNext}>What I’m looking for <i aria-hidden>→</i></button>
            : <button onClick={() => open(`moment-${slide.label}`)}>Read more <i aria-hidden>→</i></button>}
        </div>
      </div>
      <div className="hero-dots" {...wait}>
        {slides.map((s, i) => (
          <button key={s.src} aria-label={`Show ${s.label}`} aria-current={i === index} data-active={i === index} onClick={() => go(i)}>
            <i style={{ animationDuration: hold || reduce ? "0s" : `${SLIDE_MS}ms` }} key={i === index ? `a${index}` : "x"} />
          </button>
        ))}
      </div>
      <button className="hero-start" onClick={onStart}>My story <span aria-hidden>↓</span></button>
    </div>
  );
});

/* Where I come from: three countries on a globe, and the way between them. */
const StoryChapter = memo(function StoryChapter({ active, near }: { active: boolean; near: boolean }) {
  return (
    <article className="item item-page item-story">
      <div className="item-main">
        <p className="next-kicker"><b>{origin.kicker}</b></p>
        <h2>{origin.title.map((l, i) => <span className="story-line" key={l}><Words text={l} from={0.35 + i * 0.4} gap={0.1} /></span>)}</h2>
        {origin.lines.map((l, i) => <p className="story-text" key={l} style={{ animationDelay: `${1.3 + i * 0.45}s` }}>{l}</p>)}
        <p className="story-welcome" style={{ animationDelay: "2.8s" }}>{origin.welcome}</p>
      </div>
      <Globe places={origin.places} active={active} near={near} />
    </article>
  );
});

/* Position of item j: in view, waiting on the right, or tucked away on the left. */
function itemStyle(j: number, k: number, _d?: number): React.CSSProperties {
  const rel = j - k;
  return {
    transform: rel > 0 ? "translate3d(102%,0,0)" : rel < 0 ? "translate3d(-22%,0,0)" : "none",
    opacity: rel < 0 ? 0 : 1,
    zIndex: 10 + j,
    pointerEvents: rel === 0 ? "auto" : "none",
  };
}

/* ---------- Chapter content ---------- */
/* Profile header: a framed photo and the logo; the layout places them beside the text. */
function ProfileHead({ banner, logo, name, mark, partner }: { banner?: { src: string; position?: string; credit?: string }; logo?: string; name: string; mark?: string; partner?: { logo: string; name: string; note: string } }) {
  return (
    <>
      <figure className="banner">
        {banner && (
          // eslint-disable-next-line @next/next/no-img-element
          <SafeImg src={banner.src} alt="" style={{ objectPosition: banner.position }} draggable={false} />
        )}
        {banner?.credit && <figcaption>{banner.credit}</figcaption>}
      </figure>
      <div className="avatar-row">
        <Logo src={logo} mark={mark} name={name} />
        {partner && (<><span className="logo-x">{partner.note}</span><Logo src={partner.logo} name={partner.name} /></>)}
      </div>
    </>
  );
}

function MetaCard({ rows, tags }: { rows?: [string, string][]; tags?: string[] }) {
  return (
    <aside className="item-card">
      {rows && <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {tags && <ul className="tags">{tags.map((t) => <li key={t}>{t}</li>)}</ul>}
    </aside>
  );
}

const WorkChapter = memo(function WorkChapter({ k, d, items, prefix }: { k: number; d: number; items: Work[]; prefix: string }) {
  const { open } = useStory();
  return (
    <>
      {items.map((w, j) => (
        <article key={w.name} className="item item-page item-profile" style={itemStyle(j, k, d)} aria-hidden={j !== k} inert={j !== k}>
          <div className="splash" aria-hidden><i /><i /><i /></div>
          <ProfileHead banner={w.banner} logo={w.logo} mark={w.mark} name={w.name} partner={w.partner} />
          <div className="profile-body">
          <div className="item-main">
            <p className="eyebrow">{w.type}{w.status ? <span className="chip">{w.status}</span> : null}</p>
            {w.role ? (<><h2 className="role-title">{w.role}</h2><p className="role-project">{w.name}</p></>) : <h2>{w.name}</h2>}
            <p className="lead">{w.summary}</p>
            {w.facts && <ul className="facts">{w.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
            <div className="item-actions">
              <button className="btn btn-dark" tabIndex={j === k ? 0 : -1} onClick={() => open(`${prefix}-${w.name}`)}>Read the full story <span aria-hidden>→</span></button>
              {w.href && <a className="text-link" tabIndex={j === k ? 0 : -1} href={w.href} target="_blank" rel="noreferrer">{w.href.replace("https://", "")} ↗</a>}
            </div>
          </div>
          </div>
        </article>
      ))}
    </>
  );
});

const EducationChapter = memo(function EducationChapter({ k, d }: { k: number; d: number }) {
  const { education } = useContent();
  const { open } = useStory();
  return (
    <>
      {education.map((e, j) => (
        <article key={e.school} className="item item-page item-profile" style={itemStyle(j, k, d)} aria-hidden={j !== k} inert={j !== k}>
          <div className="splash" aria-hidden><i /><i /><i /></div>
          <ProfileHead banner={e.banner} logo={e.logo} mark={e.mark} name={e.school} />
          <div className="profile-body">
          <div className="item-main">
            <p className="eyebrow">{e.what} · {e.period}</p>
            <h2>{e.school}</h2>
            <p className="lead">{e.text}</p>
            {e.facts && <ul className="facts">{e.facts.map((f) => <li key={f}>{f}</li>)}</ul>}
            <div className="item-actions">
              <button className="btn btn-dark" tabIndex={j === k ? 0 : -1} onClick={() => open(`study-${e.school}`)}>Read the full story <span aria-hidden>→</span></button>
            </div>
          </div>
          </div>
        </article>
      ))}
    </>
  );
});

const MethodChapter = memo(function MethodChapter({ k, d }: { k: number; d: number }) {
  return (
    <>
      {method.map((m, j) => (
        <article key={m.name} className="item item-page item-method" style={itemStyle(j, k, d)} aria-hidden={j !== k} inert={j !== k}>
          <div className="splash" aria-hidden><i /><i /><i /></div>
          <div className="item-main">
            <p className="method-steps">
              {method.map((x, n) => <span key={x.name} data-active={n === j} data-done={n < j}>{x.name}</span>)}
            </p>
            <p className="method-n">{m.n}</p>
            <h2>{m.title}</h2>
            <p className="lead">{m.text}</p>
          </div>
          <aside className="item-card method-card">
            <p className="card-label">The result</p>
            <p className="method-output">{m.output}</p>
            <dl>
              <div><dt>My part</dt><dd>{m.me}</dd></div>
              <div><dt>With the team</dt><dd>{m.team}</dd></div>
            </dl>
          </aside>
        </article>
      ))}
    </>
  );
});

const AboutChapter = memo(function AboutChapter({ k, d, active, near }: { k: number; d: number; active: boolean; near: boolean }) {
  return (
    <>
    <article className="item item-page item-about" style={itemStyle(0, k, d)} aria-hidden={k !== 0} inert={k !== 0}>
      <div className="item-main">
        <p className="eyebrow">{about.kicker}</p>
        <h2>{about.title}</h2>
        <p className="lead">{about.lead}</p>
      </div>
      <aside className="item-card points-card">
        <p className="card-label">{about.label}</p>
        {about.points.map(([t, v]) => <div key={t}><h4>{t}</h4><p>{v}</p></div>)}
      </aside>
    </article>
    <Album style={itemStyle(1, k, d)} active={active && k === 1} near={near} />
    </>
  );
});

const AiChapter = memo(function AiChapter({ k, d }: { k: number; d: number }) {
  return (
    <>
      {ai.map((x, j) => (
        <article key={x.name} className="item item-page item-ai" style={itemStyle(j, k, d)} aria-hidden={j !== k} inert={j !== k}>
          <div className="splash" aria-hidden><i /><i /><i /></div>
          <div className="item-main">
            <p className="method-steps">
              {ai.map((y, n) => <span key={y.name} data-active={n === j} data-done={n < j}>{y.name}</span>)}
            </p>
            <p className="eyebrow">{x.kicker}</p>
            <h2>{x.title}</h2>
            <p className="lead">{x.lead}</p>
          </div>
          <aside className="item-card points-card">
            {x.stat && <p className="stat"><b>{x.stat[0]}</b><span>{x.stat[1]}</span></p>}
            <p className="card-label">{x.label}</p>
            {x.points.map(([t, v]) => <div key={t}><h4>{t}</h4><p>{v}</p></div>)}
          </aside>
        </article>
      ))}
    </>
  );
});

const NextChapter = memo(function NextChapter() {
  const { next } = useContent();
  return (
    <article className="item item-page item-next">
      <div className="item-main">
        <p className="next-kicker">What I’m looking for next</p>
        <h2>{next.title}</h2>
        <p className="next-why">{next.why}</p>
      </div>
      <aside className="next-proof">
        <p className="card-label">{next.label}</p>
        {next.points.map(([t, v], n) => <div key={n}><i>{pad(n + 1)}</i><h4>{t}</h4><p>{v}</p></div>)}
      </aside>
    </article>
  );
});

const ExperienceChapter = memo(function ExperienceChapter() {
  const { experience } = useContent();
  return (
    <article className="item item-wide" data-state="current">
      <div className="chapter-head">
        <h2 className="chapter-title">Experience</h2>
        <p>The short version. Keep scrolling for the detail behind each role.</p>
      </div>
      <ol className="roles">
        {experience.map((r) => (
          <li key={r.company + r.title}>
            <span className="role-period">{r.period}</span>
            <span className="role-company"><Logo src={r.logo} mark={r.mark} name={r.company} size="sm" />{r.company}</span>
            <span className="role-title">{r.title}<small>{r.text}</small></span>
          </li>
        ))}
      </ol>
    </article>
  );
});

/* The stack one ad asks for: what I have used and where, what is in testing, and what is new to me. */
function StackMatch({ match }: { match: Match }) {
  const wide = match.used.length > 7, short = match.used.length < 6;
  const row = (u: Match["used"][number]) => <li key={u.name}><b>{u.name}</b><span>{u.places.length ? <>{u.places.slice(0, 2).join(", ")}{u.places.length > 2 && ` +${u.places.length - 2}`}</> : u.note}</span></li>;
  return (
    <div className="match">
      <div className="match-head">
        <p className="match-kicker">Skills &amp; stack</p>
        <h2>The stack you work with</h2>
        <p>What your ad asks for, and where I have used it.</p>
        {!short && match.also.length > 0 && <p className="match-also"><b>Also useful here</b>{match.also.map((u) => u.name).join(", ")}</p>}
      </div>
      <div className="match-sheets">
        <ul className="match-used" data-wide={wide}>
          {match.used.map(row)}
          {short && match.also.length > 0 && <li className="match-label">Also useful here</li>}
          {short && match.also.map(row)}
        </ul>
        {match.testing.length + match.fresh.length > 0 && (
          <div className="match-new">
            <h3>New to me, and where I start from</h3>
            <ul>
              {match.testing.map((t) => <li key={t}><b>{t}</b><span data-testing>In testing in my own agents</span></li>)}
              {match.fresh.map((f) => <li key={f.name}><b>{f.name}</b><span>{f.near ? `I know ${f.near}` : "Ready to learn"}</span></li>)}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/* For a company version, its stack comes first. Then how I build AI agents, layer by layer, and the product and platform around them. */
const StackChapter = memo(function StackChapter({ k, d }: { k: number; d: number }) {
  const { match } = useContent(), at = match ? 1 : 0;
  const page = (j: number) => ({ className: "item item-page item-stack", style: itemStyle(j, k, d), "aria-hidden": j !== k, inert: j !== k });
  const splash = <div className="splash" aria-hidden><i /><i /><i /></div>;
  return (
    <>
      {match && <article {...page(0)}>{splash}<StackMatch match={match} /></article>}
      <article {...page(at)}>
        {splash}
        <div className="chapter-head">
          <h2 className="chapter-title">{match ? "How I build agents" : <>Skills &amp; stack</>}</h2>
          <p>{match ? "Layer by layer, and where each part runs." : "How I build AI agents, layer by layer."}</p>
        </div>
        <ol className="agent-stack">
          {agentStack.map((l) => (
            <li key={l.name}>
              <h3>{l.name}</h3>
              <p>{l.text}</p>
              <div>
                <p className="agent-tools">{l.tools.join(", ")}</p>
                <small>{l.where}{l.testing && <b>In testing</b>}</small>
              </div>
            </li>
          ))}
        </ol>
      </article>
      <article {...page(at + 1)}>
        {splash}
        <div className="chapter-head">
          <h2 className="chapter-title">{match ? "Everything else" : "The rest of the stack"}</h2>
          <p>What I build products with, and where.</p>
        </div>
        <ol className="agent-stack agent-stack-light">
          {stack.map((g) => {
            const some = (level: string) => g.tools.filter(([, l]) => l === level).map(([n]) => n).join(", ");
            return (
              <li key={g.name}>
                <h3>{g.name}</h3>
                <p>{g.text}</p>
                <div>
                  <p className="agent-tools">{some("Advanced")}</p>
                  {some("Intermediate") && <p className="agent-some">Working knowledge: {some("Intermediate")}</p>}
                  <small>{g.where}</small>
                </div>
              </li>
            );
          })}
        </ol>
      </article>
    </>
  );
});

const ContactChapter = memo(function ContactChapter() {
  return (
    <article className="item item-contact" data-state="current">
      <div>
        <h2>Let’s <em>talk.</em></h2>
        <ul className="pitch">
          {pitch.map(([t, v]) => <li key={t}><b>{t}</b><span>{v}</span></li>)}
        </ul>
      </div>
      <div className="contact-side">
        <p>I’m looking for a senior, product or AI engineering role. Email is the fastest way to reach me.</p>
        <a className="btn btn-black" href={`mailto:${person.email}`}>{person.email}</a>
        <div className="contact-links">
          <a href={person.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href={person.github} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href={person.phoneHref}>{person.phone}</a>
        </div>
      </div>
      <p className="footnote">© {new Date().getFullYear()} Elias Luzwehimana · Stockholm · Visits are measured with Microsoft Clarity, without cookies</p>
    </article>
  );
});

/* ---------- Journey: a guided path, forward or back ---------- */
export function Journey() {
  const [step, setStep] = useState(0);
  const { isOpen } = useStory();
  const content = useContent();
  const stepRef = useRef(0);
  const blocked = useRef(false);
  stepRef.current = step;
  blocked.current = isOpen;

  const nav = useContent().match ? NAV_MATCH : NAV, count = nav.steps.length;
  const { ci, k } = nav.steps[step];
  const chapter = nav.chapters[ci];

  /* Which chapters are read. The first one is not an event: everyone starts there. */
  useEffect(() => { if (chapter.id !== "hero") track(`read-${chapter.id}`); }, [chapter.id]);

  const move = useCallback((d: number) => {
    setStep((s) => Math.min(count - 1, Math.max(0, s + d)));
  }, []);

  /* One deliberate scroll turns one page, straight away. No scroll-following: the browser
     runs the page turn as a single composited CSS transition, so it stays smooth. */
  useEffect(() => {
    const THRESHOLD = 46;   // px of scroll intent before the page turns
    const LOCK = 620;       // ms: one page per gesture
    const GAP = 130;        // ms of silence that ends a trackpad gesture
    let acc = 0, lastT = 0, lockUntil = 0, armed = true, low = 0;
    let touchY = 0, touchX = 0, touchSum = 0, sideways = 0, touchTurned = false;
    const turn = (dir: number) => {
      const n = stepRef.current + dir;
      if (n < 0 || n >= count) return;
      stepRef.current = n; setStep(n);
    };
    const onWheel = (e: WheelEvent) => {
      if (blocked.current) return;
      const dy = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : 0;
      if (!dy || canScroll(e.target, dy)) return;
      const t = performance.now(), abs = Math.abs(dy);
      const notch = e.deltaMode === 1 || (abs >= 60 && Number.isInteger(dy));
      if (t - lastT > GAP) { acc = 0; armed = true; }
      lastT = t;
      if (t < lockUntil) { low = abs; return; }
      if (!armed) {
        // Still the momentum tail of the last swipe: ignore it, unless a clearly new push begins.
        low = Math.min(low, abs);
        if (notch || abs > low + 28) { armed = true; acc = 0; } else return;
      }
      // For a moment after a turn, faint events are the old swipe's momentum, not a new intent.
      if (!notch && t < lockUntil + 700 && abs < 9) return;
      acc = Math.sign(acc) === Math.sign(dy) ? acc + dy : dy;
      if (notch || Math.abs(acc) >= THRESHOLD) {
        turn(Math.sign(dy)); acc = 0; armed = false; low = abs; lockUntil = t + LOCK;
      }
    };
    let touchTarget: EventTarget | null = null;
    let scrolledInside = false;
    const onStart = (e: TouchEvent) => { touchY = e.touches[0].clientY; touchX = e.touches[0].clientX; touchTarget = e.target; touchSum = 0; sideways = 0; touchTurned = false; scrolledInside = false; };
    const onMove = (e: TouchEvent) => {
      if (blocked.current || touchTurned) return;
      const y = e.touches[0].clientY, dy = touchY - y;
      touchY = y;
      // A sideways swipe (the skills cards, the hero photos) never turns the page.
      const x = e.touches[0].clientX; sideways += Math.abs(touchX - x); touchX = x;
      if (!dy || sideways > Math.abs(touchSum + dy) * 1.2 + 10) return;
      // Long pages scroll natively. A swipe that scrolled a page never also turns it: the next one does.
      if (scrolledInside || canScroll(touchTarget, dy)) { scrolledInside = true; return; }
      touchSum += dy;
      if (Math.abs(touchSum) >= 56) { touchTurned = true; turn(Math.sign(touchSum)); }
    };
    const onKey = (e: KeyboardEvent) => {
      if (blocked.current) return;
      const t = e.target as HTMLElement;
      if (t && /INPUT|TEXTAREA/.test(t.tagName)) return;
      if (["ArrowDown", "PageDown", " "].includes(e.key)) { e.preventDefault(); move(1); }
      if (["ArrowUp", "PageUp"].includes(e.key)) { e.preventDefault(); move(-1); }
      if (e.key === "Home") setStep(0);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("keydown", onKey);
    };
  }, [move]);

  // A long page you arrive at starts at its top when moving forward, at its end when coming back.
  const prevStep = useRef(0);
  const jumped = useRef(false);
  useEffect(() => {
    const forward = jumped.current || step >= prevStep.current; prevStep.current = step; jumped.current = false;
    const el = document.querySelector<HTMLElement>('.chapter[data-state="current"] .item[aria-hidden="false"], .chapter[data-state="current"] .item-wide, .chapter[data-state="current"] .item-contact');
    if (el) el.scrollTop = forward ? 0 : el.scrollHeight;
  }, [step]);

  const startStory = useCallback(() => { stepRef.current = 1; setStep(1); }, []);
  const showNext = useCallback(() => { jumped.current = true; stepRef.current = nav.next; setStep(nav.next); }, []);
  /* A link that ends in #next opens on "What I’m looking for next". */
  useEffect(() => { if (location.hash === "#next") showNext(); }, [showNext]);

  const itemIndex = (i: number) => (i === ci ? k : i < ci ? nav.chapters[i].count - 1 : 0);

  return (
    <div className="stage" data-chapter={chapter.id}>
      {nav.chapters.map((c, i) => (
        <section key={c.id} className={`chapter chapter-${c.id}`} data-state={state(i, ci)} data-near={Math.abs(i - ci) <= 1} aria-hidden={i !== ci} inert={i !== ci || isOpen} aria-label={c.label}>
          {c.id !== "hero" && c.id !== "contact" && <div className="splash" aria-hidden><i /><i /><i /></div>}
          {c.id === "hero" && <Hero active={ci === 0} onStart={startStory} onNext={showNext} />}
          {c.id === "story" && <StoryChapter active={i === ci} near={Math.abs(i - ci) <= 1} />}
          {c.id === "work" && <WorkChapter k={itemIndex(i)} d={0} items={content.work} prefix="work" />}
          {c.id === "projects" && <WorkChapter k={itemIndex(i)} d={0} items={content.projects} prefix="project" />}
          {c.id === "education" && <EducationChapter k={itemIndex(i)} d={0} />}
          {c.id === "method" && <MethodChapter k={itemIndex(i)} d={0} />}
          {c.id === "ai" && <AiChapter k={itemIndex(i)} d={0} />}
          {c.id === "about" && <AboutChapter k={itemIndex(i)} d={0} active={i === ci} near={Math.abs(i - ci) <= 1} />}
          {c.id === "experience" && <ExperienceChapter />}
          {c.id === "next" && <NextChapter />}
          {c.id === "stack" && <StackChapter k={itemIndex(i)} d={0} />}
          {c.id === "contact" && <ContactChapter />}
        </section>
      ))}

      <div inert={isOpen}><PillBar tone={ci === 0 ? "dark" : "light"} showMenu current={ci} onJump={(target) => { jumped.current = true; setStep(nav.first(target)); }} /></div>

      <nav className="pager" inert={isOpen || ci === 0} data-visible={ci > 0} data-tone={chapter.id === "contact" ? "lime" : "light"} aria-label="Progress">
        <div className="pager-label">
          <b>{chapter.label}</b>
          {chapter.count > 1 && <span>{pad(k + 1)} / {pad(chapter.count)}</span>}
        </div>
        {chapter.count > 1 && (
          <div className="pager-dots">
            {Array.from({ length: chapter.count }, (_, j) => (
              <button key={j} data-active={j === k} aria-label={`${chapter.label} ${j + 1}`} onClick={() => setStep(nav.first(ci) + j)} />
            ))}
          </div>
        )}
        <div className="pager-arrows">
          <button onClick={() => move(-1)} aria-label="Previous">←</button>
          <button onClick={() => move(1)} aria-label="Next" disabled={step === count - 1}>→</button>
        </div>
      </nav>
    </div>
  );
}
