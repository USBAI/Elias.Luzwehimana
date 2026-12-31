import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { changesOf } from "@/lib/changes";
import { parseVersion, SLUG } from "@/lib/record";
import { isSignedIn } from "@/lib/work/auth";
import { find, findBy } from "@/lib/work/store";
import "./changed.css";

/* /<id>/changed: what was changed for one job ad, and why. Private: it names the company, so it opens only when signed in. */
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "What changed", robots: { index: false, follow: false } };

const Tags = ({ list, hits }: { list: string[]; hits?: string[] }) => <span className="ch-tags">{list.map((t, i) => <span key={t}>{hits?.includes(t) ? <mark>{t}</mark> : t}{i < list.length - 1 && ", "}</span>)}</span>;
const lines = (t: string) => t.split("\n").filter(Boolean).map((x) => <span key={x} className="ch-line">{x}</span>);

export default async function ChangedPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!SLUG.test(id)) notFound();
  if (!(await isSignedIn())) redirect("/work");
  const v = await findBy("versions", "slug", id);
  if (!v) notFound();
  const job = v.jobId ? await find("jobs", v.jobId) : null;
  const c = changesOf(parseVersion(v.data)), m = c.match;
  const total = m ? m.used.length + m.testing.length + m.fresh.length : 0;
  const gaps = (v.gaps ?? "").split("\n").filter(Boolean);
  return (
    <div className="ch">
      <main>
        <header>
          <a href="/work?tab=versions">← All versions</a>
          <h1>{v.company}</h1>
          <p className="ch-role">{v.role}{job?.postedAt && ` · posted ${job.postedAt}`}{job?.nextDate && ` · apply by ${job.nextDate}`}</p>
          <nav>
            <a href={`/${id}`} target="_blank">Portfolio</a><a href={`/${id}/cv`} target="_blank">CV</a><a href={`/${id}/cover-letter`} target="_blank">Letter</a>
            {v.adUrl && <a href={v.adUrl} target="_blank" rel="noreferrer">Job ad</a>}
          </nav>
        </header>

        {m && (
          <section>
            <h2>Their stack</h2>
            <p className="ch-lead"><b>{m.used.length} of {total}</b> technologies in the ad are in your real experience. The company sees only skills you have. What is new to you is listed only here.</p>
            <table>
              <thead><tr><th>They ask for</th><th>You</th><th>Where</th></tr></thead>
              <tbody>
                {m.used.map((u) => <tr key={u.name}><td>{u.name}</td><td data-ok>Used</td><td>{u.places.join(", ") || u.note}</td></tr>)}
                {m.testing.map((t) => <tr key={t}><td>{t}</td><td>In testing</td><td>Your new agent engines</td></tr>)}
                {m.fresh.map((f) => <tr key={f.name} data-new><td>{f.name}</td><td>New to you</td><td>{f.near ? `Closest: ${f.near}` : "Nothing close yet"}</td></tr>)}
              </tbody>
            </table>
            {m.fresh.length > 0 && <p className="ch-note">Study these before an interview. If you have really used one, say where, and it moves to “Used” in every portfolio.</p>}
          </section>
        )}

        <section>
          <h2>Skills page</h2>
          <p className="ch-lead"><mark>Marked</mark> skills are in the ad and come first.</p>
          <div className="ch-pairs">{c.skills.map((r) => <div key={r.name} className="ch-row ch-two"><b>{r.name}</b><Tags list={r.skills} hits={r.hits} /></div>)}</div>
        </section>

        <section>
          <h2>Technologies</h2>
          <p className="ch-lead">On the CV and in the portfolio. <mark>Marked</mark> words are in the ad.</p>
          <div className="ch-pairs">
            <div className="ch-row ch-headrow"><span /><span>Main</span><span>For {v.company}</span></div>
            {c.tech.map((t) => <div key={t.name} className="ch-row"><b>{t.name}</b><Tags list={t.before} /><Tags list={t.after} hits={t.hits} /></div>)}
          </div>
        </section>

        <section>
          <h2>Their culture, your next move</h2>
          <div className="ch-pairs">
            <div className="ch-row ch-headrow"><span /><span>Main</span><span>For {v.company}</span></div>
            <div className="ch-row"><b>Title</b><span>{c.next.before.title}</span><span>{c.next.after.title}</span></div>
            <div className="ch-row"><b>Why</b><span>{c.next.before.why}</span><span>{c.next.after.why}</span></div>
            <div className="ch-row"><b>Points</b><span>{c.next.before.points.map(([t, x]) => <span key={t} className="ch-line"><b>{t}.</b> {x}</span>)}</span><span>{c.next.after.points.map(([t, x]) => <span key={t} className="ch-line"><b>{t}.</b> {x}</span>)}</span></div>
          </div>
        </section>

        <section>
          <h2>Texts</h2>
          {c.texts.length ? (
            <div className="ch-pairs">
              <div className="ch-row ch-headrow"><span /><span>Main</span><span>For {v.company}</span></div>
              {c.texts.map((t) => <div key={t.name} className="ch-row"><b>{t.name}</b><span>{lines(t.before)}</span><span>{lines(t.after)}</span></div>)}
            </div>
          ) : <p className="ch-lead">No job or project text was changed.</p>}
          <p className="ch-note">Never changed: your CV wording, your cover letter, your photos and your story. Only the link in the CV and letter is this portfolio’s own.</p>
        </section>

        {gaps.length > 0 && <section><h2>Check before you send</h2><ul>{gaps.map((g) => <li key={g}>{g}</li>)}</ul></section>}
        {v.ad && <details><summary>The full ad, as saved</summary><p>{v.ad}</p></details>}
      </main>
    </div>
  );
}
